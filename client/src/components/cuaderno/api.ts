// Lo que pide el cuaderno al servidor (server/cuaderno.ts). Es el mismo cuaderno en la academia y en la Biblioteca.
// Lo que se escribe se guarda solo, con señal o sin ella: escritorio.ts y guardado.ts.
import { useQuery } from "@tanstack/react-query";
import { type BloqueCuaderno, type CuadernoLista, type NotaCompleta, type NotaResumen, type ResaltadoLeccion } from "@shared/cuaderno";
import { RUTAS } from "@shared/rutas-livianas";
import { ultimaCuenta } from "@/lib/cuaderno-sin-enviar";
import { conInternet } from "@/lib/pedir";
import { queryClient } from "@/lib/queryClient";

export class ErrorCuaderno extends Error {
  status: number;
  datos: any;
  constructor(mensaje: string, status: number, datos: any) {
    super(mensaje);
    this.status = status;
    this.datos = datos;
  }
}

/** La cuenta de la página. Sin señal se abre sin poder preguntarla: es la última que se usó en este equipo. */
export function cuentaDeAqui(): number | null {
  const yo = queryClient.getQueryData<{ id: number } | null>([RUTAS.auth.me]);
  return yo === undefined ? ultimaCuenta() : yo?.id ?? null;
}

export async function pedir<T>(metodo: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", url: string, cuerpo?: unknown, opciones?: Pick<RequestInit, "signal" | "keepalive">): Promise<T> {
  const inicio = performance.now();
  const conMs = <E extends Error>(e: E) => Object.assign(e, { ms: performance.now() - inicio });
  // (el navegador lo dice en inglés; y no es un ErrorCuaderno: así el guardado sabe que fue la conexión)
  const sinConexion = () => conMs(new Error("No se pudo conectar. Revisa tu conexión a internet e inténtalo otra vez."));
  // (27-dic) si en otra pestaña entró otra persona, el servidor no contesta con lo suyo ni le guarda lo de aquí
  const cuenta = cuentaDeAqui();
  const res = await fetch(url, {
    // (lo que se manda no espera para siempre: con una raya de señal, el pedido puede quedar colgado)
    signal: metodo === "GET" ? undefined : AbortSignal.timeout?.(30_000),
    ...opciones,
    method: metodo,
    headers: { ...(cuerpo !== undefined && { "Content-Type": "application/json" }), ...(cuenta && { "X-Cuenta": String(cuenta) }) },
    body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
    credentials: "include",
  }).catch(() => {
    throw sinConexion();
  });
  let datos: any = null;
  try {
    datos = await res.json();
  } catch {
    // (dice que todo está bien y no se puede leer: llegó cortado, o contestó la entrada de un wifi; no llegó. Un «cambió» cortado
    // tampoco sirve: hace falta la nota que trae. Y un «no existe» que no es de la web no quiere decir que la nota se eliminó)
    if (res.ok || res.status === 404 || res.status === 409) throw sinConexion();
  }
  if (!res.ok) throw conMs(new ErrorCuaderno(datos?.message || "No se pudo completar. Inténtalo otra vez.", res.status, datos));
  return datos as T;
}

/** (27-dic) Si falló la conexión o el servidor, se intenta solo dos veces más; si no existe, no le toca, ya tardó en fallar o no hay internet, no. */
export const reintentar = (veces: number, e: Error & { ms?: number }) =>
  veces < 2 && conInternet() && (e.ms ?? 0) < 4000 && !(e instanceof ErrorCuaderno && e.status < 500 && e.status !== 429);

export type FiltrosCuaderno = { q?: string; materia?: string; etiqueta?: string; vista?: "todas" | "fijadas" | "papelera" };

export function useCuaderno(f: FiltrosCuaderno, activo = true) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.materia) p.set("materia", f.materia);
  if (f.etiqueta) p.set("etiqueta", f.etiqueta);
  if (f.vista && f.vista !== "todas") p.set("vista", f.vista);
  return useQuery<CuadernoLista, ErrorCuaderno>({
    queryKey: ["cuaderno", "lista", f.q ?? "", f.materia ?? "", f.etiqueta ?? "", f.vista ?? "todas"],
    queryFn: () => pedir("GET", `/api/cuaderno${p.toString() ? `?${p}` : ""}`),
    enabled: activo,
    retry: reintentar,
  });
}

export function useResaltados(materia?: string, activo = true) {
  return useQuery<ResaltadoLeccion[], ErrorCuaderno>({
    queryKey: ["cuaderno", "resaltados", materia ?? ""],
    queryFn: () => pedir("GET", `/api/cuaderno/resaltados${materia ? `?materia=${encodeURIComponent(materia)}` : ""}`),
    enabled: activo,
    retry: reintentar,
  });
}

/** Con `alVolver` (el panel abierto) se pide otra vez al volver a la página: pudo cambiar en otro equipo. */
export function useCuadernoLeccion(leccionId: string | undefined, activo = true, alVolver = false) {
  return useQuery<{ nota: NotaCompleta | null; resaltados: ResaltadoLeccion[] }, ErrorCuaderno>({
    queryKey: ["cuaderno", "leccion", leccionId],
    queryFn: () => pedir("GET", `/api/cuaderno/leccion/${encodeURIComponent(leccionId!)}`),
    enabled: activo && !!leccionId,
    retry: reintentar,
    refetchOnWindowFocus: alVolver ? "always" : false,
  });
}

export type ApunteBiblia = NotaResumen & { versiculos: { desde: number; hasta: number }[] };
export function useApuntesBiblia(libro: string | undefined, capitulo: number | undefined, activo = true) {
  return useQuery<ApunteBiblia[], ErrorCuaderno>({
    queryKey: ["cuaderno", "biblia", libro, capitulo],
    queryFn: () => pedir("GET", `/api/cuaderno/biblia/${encodeURIComponent(libro!)}/${capitulo}`),
    enabled: activo && !!libro && !!capitulo,
    retry: reintentar,
    staleTime: 30_000,
  });
}

/** El texto de unos versículos de la RV1960 (la misma Biblia de la web). */
export function useTextoBiblico(libro: string | undefined, capitulo: number | undefined) {
  return useQuery<{ verse: number; text: string }[]>({
    queryKey: ["biblia-capitulo", "rv1960", libro, capitulo],
    queryFn: async () => (await pedir<{ verses: { verse: number; text: string }[] }>("GET", `/api/bible/chapter/rv1960/${encodeURIComponent(libro!)}/${capitulo}`)).verses,
    enabled: !!libro && !!capitulo,
    staleTime: 24 * 3600_000,
  });
}

/** Crea una nota desde otra parte de la web (la Biblia, la lectura ampliada); el cuaderno la muestra sin esperar. */
export async function crearNota(cuerpo: { titulo?: string; bloques?: BloqueCuaderno[]; materiaId?: string | null; leccionId?: string | null; plantilla?: string }) {
  const n = await pedir<NotaCompleta>("POST", "/api/cuaderno/notas", cuerpo);
  queryClient.setQueryData(["cuaderno", "nota", n.id], n);
  void queryClient.invalidateQueries({ queryKey: ["cuaderno", "lista"] });
  void queryClient.invalidateQueries({ queryKey: ["cuaderno", "biblia"] });
  return n;
}
export const cambiarNota = (id: number, cuerpo: { fijada?: boolean; color?: string | null; etiquetas?: string[] }) => pedir<NotaCompleta>("PATCH", `/api/cuaderno/notas/${id}`, cuerpo);
export const borrarNota = (id: number, definitiva = false) => pedir<{ papelera?: boolean; borrada?: boolean }>("DELETE", `/api/cuaderno/notas/${id}${definitiva ? "?definitiva=1" : ""}`);
export const restaurarNota = (id: number) => pedir<NotaCompleta>("POST", `/api/cuaderno/notas/${id}/restaurar`);
/** El resaltado queda también en la nota de la lección: la respuesta trae la nota al día. */
export const resaltar = (cuerpo: { leccionId: string; bloque: number; texto: string; color: string }) =>
  pedir<ResaltadoLeccion & { notaLeccion: NotaCompleta | null }>("POST", "/api/cuaderno/resaltados", cuerpo, { signal: AbortSignal.timeout?.(12_000) });
export const cambiarResaltado = (id: number, cuerpo: { color?: string; nota?: string | null }) => pedir<ResaltadoLeccion>("PATCH", `/api/cuaderno/resaltados/${id}`, cuerpo);
export const borrarResaltado = (id: number) => pedir<{ borrado: boolean }>("DELETE", `/api/cuaderno/resaltados/${id}`);
