// Lo que hace el maestro con sus cursos: sus clases, programar, anunciar, materiales y horario.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { leer, pedir } from "@/components/admin/miembros/api-miembros";
import type { ClaseMaestro } from "@shared/maestro-panel";
import { api, buildUrl } from "@shared/routes";

export const useMisClases = () => useQuery<ClaseMaestro[], Error>({ queryKey: ["maestro", "clases"], queryFn: () => leer("/api/maestro/clases"), staleTime: 30_000 });

export function useDelCurso(curso: number) {
  const cliente = useQueryClient();
  const de = (...claves: unknown[][]) => () => Promise.all(claves.map((queryKey) => cliente.invalidateQueries({ queryKey })));
  const clases = de(["maestro", "clases"], ["admin", "cursos", "panorama"], [api.courseSessions.list.path, curso], [api.coursePlanillas.get.path]);
  const materiales = de([api.courseMaterials.list.path, curso]);
  const anuncios = de([api.courseAnnouncements.list.path, curso]);
  const horario = de([api.courseScheduleEntries.list.path, curso], [api.coursePlanillas.get.path]);
  return {
    programar: useMutation<unknown, Error, Record<string, unknown>>({ mutationFn: (datos) => pedir("POST", `/api/maestro/cursos/${curso}/clases`, datos), onSuccess: clases }),
    cambiarClase: useMutation<unknown, Error, { id: number; datos: Record<string, unknown> }>({ mutationFn: ({ id, datos }) => pedir("PATCH", buildUrl(api.courseSessions.update.path, { id }), datos), onSuccess: clases }),
    borrarClase: useMutation<unknown, Error, number>({ mutationFn: (id) => pedir("DELETE", buildUrl(api.courseSessions.delete.path, { id })), onSuccess: clases }),
    anunciar: useMutation<unknown, Error, Record<string, unknown>>({ mutationFn: (datos) => pedir("POST", `/api/maestro/cursos/${curso}/anuncios`, datos), onSuccess: anuncios }),
    cambiarAnuncio: useMutation<unknown, Error, { id: number; datos: Record<string, unknown> }>({ mutationFn: ({ id, datos }) => pedir("PATCH", buildUrl(api.courseAnnouncements.update.path, { id }), datos), onSuccess: anuncios }),
    borrarAnuncio: useMutation<unknown, Error, number>({ mutationFn: (id) => pedir("DELETE", buildUrl(api.courseAnnouncements.delete.path, { id })), onSuccess: anuncios }),
    agregarMaterial: useMutation<unknown, Error, Record<string, unknown>>({ mutationFn: (datos) => pedir("POST", buildUrl(api.courseMaterials.list.path, { courseId: curso }), datos), onSuccess: materiales }),
    borrarMaterial: useMutation<unknown, Error, number>({ mutationFn: (id) => pedir("DELETE", buildUrl(api.courseMaterials.delete.path, { id })), onSuccess: materiales }),
    agregarHorario: useMutation<unknown, Error, Record<string, unknown>>({ mutationFn: (datos) => pedir("POST", buildUrl(api.courseScheduleEntries.list.path, { courseId: curso }), datos), onSuccess: horario }),
    borrarHorario: useMutation<unknown, Error, number>({ mutationFn: (id) => pedir("DELETE", buildUrl(api.courseScheduleEntries.delete.path, { id })), onSuccess: horario }),
  };
}

const HORA = new Intl.DateTimeFormat("es-US", { hour: "numeric", minute: "2-digit" });
/** «jueves, 7 de enero, 7:00 p. m.», en la hora del teléfono. */
export const cuando = (iso: string | Date) => `${new Date(iso).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" })}, ${HORA.format(new Date(iso))}`;
export const soloHora = (iso: string | Date) => HORA.format(new Date(iso));
/** «19:00» como «7:00 p. m.». */
export const horaDeReloj = (x: string) => { const [h, m] = x.split(":").map(Number); return HORA.format(new Date(2026, 0, 1, h, m || 0)); };
