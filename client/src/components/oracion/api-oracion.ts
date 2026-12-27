// Oración: lo que la página pide al servidor. El muro de peticiones (server/prayer-wall.ts: pedir oración, «Oré por esto»
// una vez al día, «Dios respondió» y borrar) y las reuniones de oración con su asistencia (server/routes.ts). El servidor
// decide quién puede qué; aquí solo se cambia lo que ya está en pantalla para que responda al momento.
import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { userTimeZone } from "@/hooks/use-club";
import { pedir, type Fallo } from "@/lib/pedir";

export type Motivo = "salud" | "familia" | "trabajo" | "espiritual" | "salvacion" | "otro";
export const MOTIVOS: { id: Motivo; texto: string }[] = [
  { id: "salud", texto: "Salud" },
  { id: "familia", texto: "Familia" },
  { id: "trabajo", texto: "Trabajo y finanzas" },
  { id: "espiritual", texto: "Vida espiritual" },
  { id: "salvacion", texto: "Salvación de un ser querido" },
  { id: "otro", texto: "Otro motivo" },
];
export const esMotivo = (v: unknown): v is Motivo => MOTIVOS.some((m) => m.id === v);

export type Peticion = {
  id: number;
  content: string;
  category: Motivo;
  visibility: "comunidad" | "lideres";
  isAnonymous: boolean;
  status: "abierta" | "respondida";
  answeredNote: string | null;
  answeredAt: string | null;
  createdAt: string;
  author: { displayName: string; avatarUrl: string | null } | null;
  authorId: number | null;
  mine: boolean;
  prayerCount: number;
  prayedToday: boolean;
  canManage: boolean;
};

export type Reunion = {
  id: number;
  userId: number;
  title: string;
  description: string | null;
  meetingUrl: string | null;
  meetingPlatform: string | null;
  scheduledDate: string | null;
  isActive: boolean;
  createdAt: string;
  user?: { username: string; displayName: string | null };
};
export type Asistencia = "confirmado" | "tal_vez" | "no_asistire";
export type Asistente = { id: number; userId: number; status: Asistencia; user: { id: number; username: string | null; displayName: string | null; avatarUrl: string | null } };
export type Asistentes = { attendees: Asistente[]; count: { confirmado: number; tal_vez: number } };

const PETICIONES = "/api/prayer-requests";
const REUNIONES = "/api/prayer-activities";

// ---- el muro de peticiones

export function usePeticiones(activo: boolean) {
  const tz = userTimeZone();
  return useQuery<Peticion[], Fallo>({
    queryKey: [PETICIONES, tz],
    queryFn: () => pedir("GET", `${PETICIONES}?tz=${encodeURIComponent(tz)}`),
    enabled: activo,
  });
}

function cambiarPeticion(qc: QueryClient, id: number, cambio: (p: Peticion) => Peticion) {
  for (const [clave, lista] of qc.getQueriesData<Peticion[]>({ queryKey: [PETICIONES] })) {
    if (lista) qc.setQueryData(clave, lista.map((p) => (p.id === id ? cambio(p) : p)));
  }
}
function refrescarPeticiones(qc: QueryClient) {
  void qc.invalidateQueries({ queryKey: [PETICIONES] });
  // la marca «Hoy oraste por los hermanos» del Inicio (sale del resumen del club de lectura)
  void qc.invalidateQueries({ queryKey: ["/api/club/summary"] });
}

export type NuevaPeticion = { content: string; category: Motivo; visibility: "comunidad" | "lideres"; isAnonymous: boolean };
export function usePedirOracion() {
  const qc = useQueryClient();
  return useMutation<unknown, Fallo, NuevaPeticion>({
    mutationFn: (n) => pedir("POST", PETICIONES, { ...n, tz: userTimeZone() }),
    onSuccess: () => refrescarPeticiones(qc),
  });
}

/** «Oré por esto»: una vez por persona y día; se marca al momento y luego queda la cuenta del servidor. */
export function useOrar() {
  const qc = useQueryClient();
  return useMutation<{ prayedToday: boolean; prayerCount: number }, Fallo, Peticion, { antes: [readonly unknown[], Peticion[] | undefined][] }>({
    mutationFn: (p) => pedir("POST", `${PETICIONES}/${p.id}/pray`, { tz: userTimeZone() }),
    onMutate: async (p) => {
      await qc.cancelQueries({ queryKey: [PETICIONES] });
      const antes = qc.getQueriesData<Peticion[]>({ queryKey: [PETICIONES] });
      cambiarPeticion(qc, p.id, (x) => ({ ...x, prayedToday: true, prayerCount: x.prayerCount + (x.prayedToday ? 0 : 1) }));
      return { antes };
    },
    onError: (_e, _p, ctx) => ctx?.antes.forEach(([clave, lista]) => qc.setQueryData<Peticion[]>(clave, lista)),
    onSuccess: (r, p) => {
      cambiarPeticion(qc, p.id, (x) => ({ ...x, prayedToday: true, prayerCount: r.prayerCount }));
      void qc.invalidateQueries({ queryKey: ["/api/club/summary"] });
    },
  });
}

export function useRespondida() {
  const qc = useQueryClient();
  return useMutation<unknown, Fallo, { id: number; nota: string }>({
    mutationFn: ({ id, nota }) => pedir("POST", `${PETICIONES}/${id}/answered`, { note: nota.trim() || undefined }),
    onSuccess: () => refrescarPeticiones(qc),
  });
}

export function useBorrarPeticion() {
  const qc = useQueryClient();
  return useMutation<unknown, Fallo, number>({
    mutationFn: (id) => pedir("DELETE", `${PETICIONES}/${id}`),
    onSuccess: () => refrescarPeticiones(qc),
  });
}

// ---- las reuniones de oración

export const useReuniones = () => useQuery<Reunion[], Fallo>({ queryKey: [REUNIONES], queryFn: () => pedir("GET", REUNIONES) });

export type DatosReunion = { title: string; description: string | null; meetingUrl: string | null; meetingPlatform: string; scheduledDate: string | null };
export function useGuardarReunion() {
  const qc = useQueryClient();
  return useMutation<Reunion, Fallo, { id: number | null; datos: DatosReunion }>({
    mutationFn: ({ id, datos }) => (id ? pedir("PATCH", `${REUNIONES}/${id}`, datos) : pedir("POST", REUNIONES, datos)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [REUNIONES] });
      void qc.invalidateQueries({ queryKey: ["/api/calendar/events"] }); // el calendario también las muestra
    },
  });
}

export function useBorrarReunion() {
  const qc = useQueryClient();
  return useMutation<unknown, Fallo, number>({
    mutationFn: (id) => pedir("DELETE", `${REUNIONES}/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: [REUNIONES] });
      void qc.invalidateQueries({ queryKey: ["/api/calendar/events"] }); // el calendario también las muestra
    },
  });
}

export const useAsistentes = (id: number) =>
  useQuery<Asistentes, Fallo>({ queryKey: [REUNIONES, id, "asistentes"], queryFn: () => pedir("GET", `${REUNIONES}/${id}/attendees`) });

/** Asistiré, tal vez o no asistiré (null: quitar la respuesta). El servidor le manda a la persona su recordatorio. */
export function useAsistir() {
  const qc = useQueryClient();
  return useMutation<unknown, Fallo, { id: number; estado: Asistencia | null }>({
    mutationFn: ({ id, estado }) => (estado ? pedir("POST", `${REUNIONES}/${id}/attend`, { status: estado }) : pedir("DELETE", `${REUNIONES}/${id}/attend`)),
    onSuccess: (_r, { id }) => void qc.invalidateQueries({ queryKey: [REUNIONES, id, "asistentes"] }),
  });
}
