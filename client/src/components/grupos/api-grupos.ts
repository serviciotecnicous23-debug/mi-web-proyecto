// Los grupos pequeños (26-dic-2026): la lista, los míos, y de cada grupo sus miembros, sus reuniones y su conversación. Las
// mismas rutas y permisos de siempre (server/routes.ts): abrir y cambiar un grupo o programar una reunión, los maestros y la
// Administración; borrarlo, la Administración; unirse, cualquier cuenta aprobada; escribir, los miembros del grupo.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { SmallGroup, SmallGroupMeeting } from "@shared/schema";
import { pedir } from "@/lib/pedir";

const GRUPOS = "/api/small-groups";

export type Persona = { id: number; username: string | null; displayName: string | null; avatarUrl: string | null };
/** `meetingUrl` solo llega a los miembros del grupo (y a la Administración); a los demás, `tieneEnlace` dice si lo hay. */
export type Grupo = SmallGroup & { leader: { username: string; displayName: string | null }; memberCount: number; tieneEnlace?: boolean };
export type MiembroGrupo = { id: number; groupId: number; userId: number; role: string; joinedAt: string | null; user: Persona };
export type ReunionGrupo = SmallGroupMeeting;
export type MensajeGrupo = { id: number; groupId: number; userId: number; content: string; createdAt: string | null; user: Persona };
export type DatosGrupo = {
  name: string;
  description: string | null;
  meetingDay: number | null;
  meetingTime: string | null;
  meetingLocation: string | null;
  meetingUrl: string | null;
  maxMembers: number | null;
};

export function useGrupos() {
  return useQuery({ queryKey: [GRUPOS], queryFn: () => pedir<Grupo[]>("GET", GRUPOS) });
}

/** Los números de los grupos de quien mira (sin cuenta, ninguno). */
export function useMisGrupos(conCuenta: boolean) {
  return useQuery({ queryKey: [GRUPOS, "mine"], queryFn: () => pedir<number[]>("GET", `${GRUPOS}/mine`), enabled: conCuenta });
}

export function useMiembros(id: number) {
  return useQuery({ queryKey: [GRUPOS, id, "members"], queryFn: () => pedir<MiembroGrupo[]>("GET", `${GRUPOS}/${id}/members`) });
}

export function useReunionesGrupo(id: number) {
  return useQuery({ queryKey: [GRUPOS, id, "meetings"], queryFn: () => pedir<ReunionGrupo[]>("GET", `${GRUPOS}/${id}/meetings`) });
}

/** La conversación: solo para los miembros; se pone al día cada 5 segundos mientras la página está a la vista. */
export function useMensajesGrupo(id: number, activo: boolean) {
  return useQuery({
    queryKey: [GRUPOS, id, "messages"],
    queryFn: () => pedir<MensajeGrupo[]>("GET", `${GRUPOS}/${id}/messages`),
    enabled: activo,
    refetchInterval: activo ? 5000 : false,
    staleTime: 0,
  });
}

/** Después de entrar o salir de un grupo: la lista (cuántos son), los míos y sus miembros. */
function alCambiarMiembros(qc: ReturnType<typeof useQueryClient>, id: number) {
  void qc.invalidateQueries({ queryKey: [GRUPOS] });
  void qc.invalidateQueries({ queryKey: [GRUPOS, "mine"] });
  void qc.invalidateQueries({ queryKey: [GRUPOS, id, "members"] });
}

export function useUnirme() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => pedir("POST", `${GRUPOS}/${id}/join`), onSuccess: (_r, id) => alCambiarMiembros(qc, id) });
}

export function useSalir() {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: number) => pedir("DELETE", `${GRUPOS}/${id}/leave`), onSuccess: (_r, id) => alCambiarMiembros(qc, id) });
}

/** Abrir un grupo (`id` null, con quien lo abre como líder) o cambiarlo. */
export function useGuardarGrupo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, datos, lider }: { id: number | null; datos: DatosGrupo; lider: number }) =>
      id ? pedir<SmallGroup>("PATCH", `${GRUPOS}/${id}`, datos) : pedir<SmallGroup>("POST", GRUPOS, { ...datos, leaderId: lider }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [GRUPOS] });
      void qc.invalidateQueries({ queryKey: [GRUPOS, "mine"] });
    },
  });
}

export function useBorrarGrupo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => pedir("DELETE", `${GRUPOS}/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [GRUPOS] });
      void qc.invalidateQueries({ queryKey: [GRUPOS, "mine"] });
    },
  });
}

export function useProgramarReunion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, titulo, fecha, notas }: { id: number; titulo: string; fecha: string; notas: string | null }) =>
      pedir("POST", `${GRUPOS}/${id}/meetings`, { title: titulo, meetingDate: fecha, notes: notas }),
    onSuccess: (_r, { id }) => qc.invalidateQueries({ queryKey: [GRUPOS, id, "meetings"] }),
  });
}

export function useEnviarMensaje() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, texto }: { id: number; texto: string }) => pedir<MensajeGrupo>("POST", `${GRUPOS}/${id}/messages`, { content: texto }),
    onSuccess: (_r, { id }) => qc.invalidateQueries({ queryKey: [GRUPOS, id, "messages"] }),
  });
}

/** Borrar un mensaje: quien lo escribió, quien dirige el grupo o la Administración (lo decide el servidor). */
export function useBorrarMensaje() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ mensaje }: { id: number; mensaje: number }) => pedir("DELETE", `/api/small-group-messages/${mensaje}`),
    onMutate: async ({ id, mensaje }) => {
      await qc.cancelQueries({ queryKey: [GRUPOS, id, "messages"] });
      const antes = qc.getQueryData<MensajeGrupo[]>([GRUPOS, id, "messages"]);
      qc.setQueryData<MensajeGrupo[]>([GRUPOS, id, "messages"], (l) => l?.filter((m) => m.id !== mensaje));
      return { antes };
    },
    onError: (_e, { id }, ctx) => ctx?.antes && qc.setQueryData([GRUPOS, id, "messages"], ctx.antes),
    onSettled: (_d, _e, { id }) => qc.invalidateQueries({ queryKey: [GRUPOS, id, "messages"] }),
  });
}
