// Lo que el panel sabe de cada miembro (server/admin-miembros.ts): cuándo vino, sus notas, sus recordatorios y la lista en
// Excel; y el historial de lo que hace la Administración (server/historial.ts).
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { TipoSeguimiento } from "@shared/academia-perfil";
import type { GrupoHistorial, Historial } from "@shared/historial";
import type { ResumenMiembros, SeguimientoMiembro } from "@shared/miembros";

const BASE = "/api/admin/miembros";
const CLAVE = ["admin", "miembros"];

const SE_CERRO = "Tu sesión se cerró. Entra otra vez y vuelve a probar.";
const ACTUALIZANDO = "La página se está actualizando. Espera un minuto y prueba otra vez.";
const MOTIVOS: Record<number, string> = { 401: SE_CERRO, 403: SE_CERRO, 429: "Hiciste muchas cosas seguidas. Espera un minuto.", 502: ACTUALIZANDO, 503: ACTUALIZANDO, 504: ACTUALIZANDO };
export async function pedir(metodo: string, url: string, cuerpo?: unknown): Promise<Response> {
  // sin conexión, el navegador lo dice en inglés («Load failed»)
  const res = await fetch(url, { method: metodo, credentials: "include", ...(cuerpo === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) }) })
    .catch(() => Promise.reject(new Error("No hubo conexión con la página. Revisa tu internet y prueba otra vez.")));
  if (res.ok) return res;
  const datos = await res.json().catch(() => null);
  throw new Error(datos?.message || (MOTIVOS[res.status] ?? "No se pudo. Prueba otra vez."));
}
export const leer = async <T>(url: string): Promise<T> => (await pedir("GET", url)).json();

/** De todas las cuentas: cuándo vino cada una, cuántas notas tiene y qué día toca hablarle. */
export const useResumenMiembros = (activo = true) => useQuery<ResumenMiembros, Error>({ queryKey: [...CLAVE, "resumen"], queryFn: () => leer(`${BASE}/resumen`), enabled: activo, staleTime: 60_000 });

/** De una: los días en que vino y su seguimiento. */
export const useSeguimientoMiembro = (id: number) => useQuery<SeguimientoMiembro, Error>({ queryKey: [...CLAVE, id], queryFn: () => leer(`${BASE}/${id}/seguimiento`), staleTime: 30_000 });

export type NotaNueva = { tipo: TipoSeguimiento; texto: string; hablarle: string | null };
/** Anotar algo de una persona, marcar que ya se le habló y borrar una nota. */
export function useNotasDe(id: number) {
  const cliente = useQueryClient();
  const refrescar = () => Promise.all([cliente.invalidateQueries({ queryKey: [...CLAVE, id] }), cliente.invalidateQueries({ queryKey: [...CLAVE, "resumen"] })]);
  return {
    anotar: useMutation<unknown, Error, NotaNueva>({ mutationFn: (nota) => pedir("POST", `${BASE}/${id}/notas`, nota), onSuccess: refrescar }),
    marcar: useMutation<unknown, Error, { nota: number; hecho: boolean }>({ mutationFn: ({ nota, hecho }) => pedir("POST", `${BASE}/notas/${nota}/hecho`, { hecho }), onSuccess: refrescar }),
    borrar: useMutation<unknown, Error, number>({ mutationFn: (nota) => pedir("DELETE", `${BASE}/notas/${nota}`), onSuccess: refrescar }),
  };
}

export type OrigenNuevo = { categoria: string; porMedioDe: number | null; porMedioTexto: string | null; detalle: string | null };
/** Anotar o quitar cómo llegó una persona (shared/miembros-origen.ts). */
export function useOrigenDe(id: number) {
  const cliente = useQueryClient();
  const refrescar = () => cliente.invalidateQueries({ queryKey: [...CLAVE, "resumen"] });
  return {
    guardar: useMutation<unknown, Error, OrigenNuevo>({ mutationFn: (o) => pedir("PUT", `${BASE}/${id}/origen`, o), onSuccess: refrescar }),
    quitar: useMutation<unknown, Error, void>({ mutationFn: () => pedir("DELETE", `${BASE}/${id}/origen`), onSuccess: refrescar }),
  };
}

/** Descarga la lista de esas personas en un libro de Excel, en el orden en que van. */
export const descargarExcel = async (ids: readonly number[]) => guardarArchivo(await pedir("POST", `${BASE}/excel`, { ids }), "miembros.xlsx");

/** Guarda en el equipo el archivo que mandó el servidor, con el nombre que trae. */
export async function guardarArchivo(res: Response, nombre: string): Promise<void> {
  const url = URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = url;
  a.download = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? nombre;
  document.body.append(a);
  a.click();
  a.remove();
  // el teléfono tarda un momento en tomar el archivo
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** El historial de la Administración, de lo más nuevo a lo más viejo y por tandas. */
export function useHistorial(filtro: { grupo: GrupoHistorial | ""; quien: string; texto: string }) {
  return useInfiniteQuery<Historial, Error, { pages: Historial[] }, readonly unknown[], number>({
    queryKey: ["admin", "historial", filtro.grupo, filtro.quien, filtro.texto],
    queryFn: ({ pageParam }) => {
      const q = new URLSearchParams();
      if (filtro.grupo) q.set("grupo", filtro.grupo);
      if (filtro.quien) q.set("quien", filtro.quien);
      if (filtro.texto) q.set("q", filtro.texto);
      if (pageParam) q.set("antes", String(pageParam));
      return leer(`/api/admin/historial?${q}`);
    },
    initialPageParam: 0,
    getNextPageParam: (ultima) => ultima.siguiente,
  });
}
