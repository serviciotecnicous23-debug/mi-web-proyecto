// Amigos (26-dic-2026): lo que la página /amigos pide al servidor. Usa las mismas llaves que Mensajes y el perfil
// (["/api/friends"], ["/api/friends/requests"]…), así lo que cambia aquí se ve allá sin recargar.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { pedir } from "@/lib/pedir";

export type Persona = { id: number; username: string; displayName: string | null; avatarUrl: string | null };
export type Amistad = { id: number; status: string; createdAt: string | null; friend: Persona };
export type SolicitudRecibida = { id: number; status: string; createdAt: string | null; requester: Persona };
export type SolicitudEnviada = { id: number; createdAt: string | null; addressee: Persona };
export type Encontrada = Persona & {
  friendshipStatus: "pending" | "accepted" | "rejected" | null;
  friendshipId: number | null;
  /** quién pidió la amistad: true si fui yo */
  solicitudMia: boolean | null;
};
export type Sugerencia = Persona & { grupo: string | null; iglesia: boolean };

const BASE = "/api/friends";
export const LLAVE_AMIGOS = [BASE] as const;
export const LLAVE_RECIBIDAS = [`${BASE}/requests`] as const;
const LLAVE_ENVIADAS = [`${BASE}/sent`] as const;
const LLAVE_SUGERENCIAS = [`${BASE}/sugerencias`] as const;
const LLAVE_BUSCAR = `${BASE}/search`;

export const useAmigos = (activo = true) =>
  useQuery({ queryKey: LLAVE_AMIGOS, queryFn: () => pedir<Amistad[]>("GET", BASE), enabled: activo });
export const useRecibidas = (activo = true) =>
  useQuery({ queryKey: LLAVE_RECIBIDAS, queryFn: () => pedir<SolicitudRecibida[]>("GET", `${BASE}/requests`), enabled: activo });
export const useEnviadas = (activo = true) =>
  useQuery({ queryKey: LLAVE_ENVIADAS, queryFn: () => pedir<SolicitudEnviada[]>("GET", `${BASE}/sent`), enabled: activo });
export const useSugerencias = (activo = true) =>
  useQuery({ queryKey: LLAVE_SUGERENCIAS, queryFn: () => pedir<Sugerencia[]>("GET", `${BASE}/sugerencias`), enabled: activo });

/** Busca desde 2 letras (lo mismo que pide Mensajes). */
export function useBuscarPersonas(texto: string, activo = true) {
  const q = texto.trim();
  return useQuery({
    queryKey: [LLAVE_BUSCAR, q],
    queryFn: () => pedir<Encontrada[]>("GET", `${LLAVE_BUSCAR}?q=${encodeURIComponent(q)}`),
    enabled: activo && q.length >= 2,
    staleTime: 15_000,
  });
}

function refrescar(qc: ReturnType<typeof useQueryClient>) {
  for (const llave of [LLAVE_AMIGOS, LLAVE_RECIBIDAS, LLAVE_ENVIADAS, LLAVE_SUGERENCIAS]) void qc.invalidateQueries({ queryKey: llave });
  void qc.invalidateQueries({ queryKey: [LLAVE_BUSCAR] });
}

export function usePedirAmistad() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (persona: Persona) => pedir("POST", `${BASE}/request`, { addresseeId: persona.id }),
    onSuccess: () => refrescar(qc),
  });
}

export function useAceptar() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => pedir("PATCH", `${BASE}/${id}/accept`), onSuccess: () => refrescar(qc) });
}

export function useRechazar() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => pedir("PATCH", `${BASE}/${id}/reject`), onSuccess: () => refrescar(qc) });
}

/** Quita una amistad o cancela una solicitud que mandé (el servidor borra la misma fila en los dos casos). */
export function useQuitar() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => pedir("DELETE", `${BASE}/${id}`), onSuccess: () => refrescar(qc) });
}
