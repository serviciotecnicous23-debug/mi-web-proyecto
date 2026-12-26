// La comunidad: lo que la página pide al servidor (server/comunidad.ts y las rutas de siempre de /api/posts) y cómo cambia lo
// que ya está en pantalla sin volver a pedirlo todo (el «Amén» y los comentarios).
import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type InfiniteData, type QueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Invitacion, Muro, Publicacion, TipoPublicacion } from "@shared/comunidad";
import { pedir, type Fallo } from "@/lib/pedir";

export const MURO = "/api/comunidad/muro";
const UNA = "/api/comunidad/publicacion";
const INVITACION = "/api/comunidad/invitacion";

/** El muro: las fijadas arriba y las demás de 15 en 15, de la más nueva a la más vieja (de un tipo o de todos). */
export function useMuro(tipo: TipoPublicacion | null) {
  return useInfiniteQuery<Muro, Fallo, InfiniteData<Muro, number>, (string | null)[], number>({
    queryKey: [MURO, tipo],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => {
      const q = new URLSearchParams();
      if (tipo) q.set("tipo", tipo);
      if (pageParam) q.set("antes", String(pageParam));
      return pedir("GET", `${MURO}?${q}`);
    },
    getNextPageParam: (ultima) => (ultima.mas && ultima.publicaciones.length ? ultima.publicaciones[ultima.publicaciones.length - 1].id : undefined),
    staleTime: 20_000,
  });
}

/** Una sola: la del enlace que alguien compartió (/comunidad?p=12). */
export const usePublicacion = (id: number | null) =>
  useQuery<Publicacion, Fallo>({ queryKey: [UNA, id], queryFn: () => pedir("GET", `${UNA}/${id}`), enabled: !!id, retry: (n, e) => e.estado !== 404 && n < 2 });

/** Cambia una publicación en todo lo que ya está en pantalla: el muro de cada tipo y la del enlace. */
export function cambiarPublicacion(qc: QueryClient, id: number, cambio: (p: Publicacion) => Publicacion) {
  const en = (lista: Publicacion[]) => lista.map((p) => (p.id === id ? cambio(p) : p));
  qc.setQueriesData<InfiniteData<Muro, number>>({ queryKey: [MURO] }, (d) => d && { ...d, pages: d.pages.map((m) => ({ ...m, fijadas: en(m.fijadas), publicaciones: en(m.publicaciones) })) });
  qc.setQueryData<Publicacion>([UNA, id], (p) => p && cambio(p));
}

/** Lo que muestra publicaciones se vuelve a pedir: el muro, la del enlace y la lista del panel (/api/posts). */
const refrescar = (qc: QueryClient) =>
  Promise.all([qc.invalidateQueries({ queryKey: [MURO] }), qc.invalidateQueries({ queryKey: [UNA] }), qc.invalidateQueries({ queryKey: [api.posts.list.path] })]);

export type Nueva = { content: string; tipo: TipoPublicacion; imageUrl: string | null; fileUrl: string | null; fileName: string | null; fileSize: number | null; fileMime: string | null };

export function usePublicar() {
  const qc = useQueryClient();
  return useMutation<unknown, Fallo, Nueva>({ mutationFn: (n) => pedir("POST", api.posts.create.path, n), onSuccess: () => refrescar(qc) });
}

export function useBorrarPublicacion() {
  const qc = useQueryClient();
  return useMutation<unknown, Fallo, number>({ mutationFn: (id) => pedir("DELETE", buildUrl(api.posts.delete.path, { id })), onSuccess: () => refrescar(qc) });
}

/** El «Amén»: se ve al momento y, si el servidor no lo guarda, vuelve a como estaba. */
export function useAmen() {
  const qc = useQueryClient();
  return useMutation<{ amen: number; mio: boolean }, Fallo, Publicacion>({
    mutationFn: (p) => pedir("POST", `/api/comunidad/${p.id}/amen`),
    onMutate: (p) => cambiarPublicacion(qc, p.id, (x) => ({ ...x, mio: !p.mio, amen: Math.max(0, p.amen + (p.mio ? -1 : 1)) })),
    onError: (_e, p) => cambiarPublicacion(qc, p.id, (x) => ({ ...x, mio: p.mio, amen: p.amen })),
    onSuccess: (r, p) => cambiarPublicacion(qc, p.id, (x) => ({ ...x, amen: r.amen, mio: r.mio })),
  });
}

/** Fijarla arriba o soltarla (la Administración). */
export function useFijar() {
  const qc = useQueryClient();
  return useMutation<unknown, Fallo, { id: number; fijada: boolean }>({ mutationFn: ({ id, fijada }) => pedir("POST", `/api/admin/comunidad/${id}/fijar`, { fijada }), onSuccess: () => refrescar(qc) });
}

/** El enlace para invitar de quien entra, y cuántas personas se unieron con él. */
export const useInvitacion = (activo: boolean) => useQuery<Invitacion, Fallo>({ queryKey: [INVITACION], queryFn: () => pedir("GET", INVITACION), enabled: activo, staleTime: 5 * 60_000 });
