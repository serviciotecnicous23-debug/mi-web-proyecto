// Lo que el panel hace con los cursos: cuántos hay en cada estado, contestar a quien pide entrar, los certificados y la lista
// en Excel.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { leer, pedir } from "@/components/admin/miembros/api-miembros";
import type { DatosCertificado } from "@/components/certificado/certificado";
import type { AprobadosDeUnaVez, PanoramaCursos } from "@shared/cursos-panel";
import { api, buildUrl } from "@shared/routes";
import type { Course } from "@shared/schema";

export type CursoPanel = Course & { enrolledCount?: number; pendingCount?: number; teacher?: { displayName: string | null; username: string; avatarUrl: string | null } | null };
export type Inscrito = {
  id: number; userId: number; courseId: number; status: "solicitado" | "aprobado" | "completado" | "rechazado"; grade: string | null; observations: string | null; enrolledAt: string | null; completedAt: string | null;
  user: { id: number; username: string; displayName: string | null; role: string; avatarUrl: string | null; email: string | null; country: string | null };
};
export type PideEnsenar = { id: number; userId: number; courseId: number; status: "solicitado" | "aprobado" | "rechazado"; message: string | null; createdAt: string | null; user: { id: number; username: string; displayName: string | null; role: string }; course: { id: number; title: string } };
export type CertificadoGuardado = DatosCertificado & { id: number; userId: number; courseId: number };

export const CUANDO = new Intl.DateTimeFormat("es-US", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
/** Si se puede entrar hoy, y hasta o desde cuándo. */
export function entrada(c: CursoPanel): { texto: string; s: "al-dia" | "mirar" | "pausa" } {
  if (!c.isActive) return { texto: "Oculto", s: "pausa" };
  if (c.enrollmentStatus === "scheduled") return { texto: c.enrollmentOpenDate ? `Abre el ${CUANDO.format(new Date(c.enrollmentOpenDate))}` : "Sin fecha de apertura", s: "mirar" };
  if (c.enrollmentStatus === "closed") return { texto: "Inscripciones cerradas", s: "pausa" };
  return { texto: c.enrollmentCloseDate ? `Abierto hasta el ${CUANDO.format(new Date(c.enrollmentCloseDate))}` : "Inscripciones abiertas", s: "al-dia" };
}

const PANORAMA = ["admin", "cursos", "panorama"];
export const usePanoramaCursos = () => useQuery<PanoramaCursos, Error>({ queryKey: PANORAMA, queryFn: () => leer("/api/admin/cursos/panorama"), staleTime: 30_000 });
export const useInscritos = (curso: number) => useQuery<Inscrito[], Error>({ queryKey: [api.enrollments.listByCourse.path, curso], queryFn: () => leer(buildUrl(api.enrollments.listByCourse.path, { courseId: curso })) });

/** Todo lo que cambia un curso o su gente: al terminar se vuelven a pedir las listas que lo enseñan. */
export function useCursos() {
  const cliente = useQueryClient();
  const refrescar = () =>
    Promise.all([
      PANORAMA, [api.courses.list.path], [api.courses.get.path], [api.enrollments.listByCourse.path], [api.enrollments.list.path], [api.teacherRequests.list.path], [api.teacherRequests.myRequests.path], ["admin", "certificado"], ["maestro", "clases"], [api.coursePlanillas.get.path],
    ].map((queryKey) => cliente.invalidateQueries({ queryKey })));
  return {
    crear: useMutation<Course, Error, Record<string, unknown>>({ mutationFn: async (datos) => (await pedir("POST", api.courses.create.path, datos)).json(), onSuccess: refrescar }),
    cambiar: useMutation<Course, Error, { id: number; datos: Record<string, unknown> }>({ mutationFn: async ({ id, datos }) => (await pedir("PATCH", buildUrl(api.courses.update.path, { id }), datos)).json(), onSuccess: refrescar }),
    borrar: useMutation<{ resultado?: "borrado" | "desactivado" }, Error, number>({ mutationFn: async (id) => (await pedir("DELETE", buildUrl(api.courses.delete.path, { id }))).json().catch(() => ({})), onSuccess: refrescar }),
    contestar: useMutation<unknown, Error, { id: number; status: Inscrito["status"] }>({ mutationFn: ({ id, status }) => pedir("PATCH", buildUrl(api.enrollments.update.path, { id }), { status }), onSuccess: refrescar }),
    calificar: useMutation<unknown, Error, { id: number; grade: string | null; observations: string | null }>({ mutationFn: ({ id, ...datos }) => pedir("PATCH", buildUrl(api.enrollments.update.path, { id }), datos), onSuccess: refrescar }),
    aprobarTodos: useMutation<AprobadosDeUnaVez, Error, number>({ mutationFn: async (id) => (await pedir("POST", `/api/admin/cursos/${id}/aprobar-todos`)).json(), onSuccess: refrescar }),
    maestro: useMutation<unknown, Error, { id: number; status: PideEnsenar["status"] }>({ mutationFn: ({ id, status }) => pedir("PATCH", buildUrl(api.teacherRequests.update.path, { id }), { status }), onSuccess: refrescar }),
    quitarPedido: useMutation<unknown, Error, number>({ mutationFn: (id) => pedir("DELETE", buildUrl(api.teacherRequests.delete.path, { id })), onSuccess: refrescar }),
    certificadosQueFaltan: useMutation<{ message: string }, Error, void>({ mutationFn: async () => (await pedir("POST", "/api/certificates/backfill")).json(), onSuccess: refrescar }),
    corregirCertificado: useMutation<CertificadoGuardado, Error, { id: number; datos: Record<string, string | null> }>({ mutationFn: async ({ id, datos }) => (await pedir("PUT", `/api/certificates/${id}`, datos)).json(), onSuccess: refrescar }),
  };
}
export const useCertificadoDe = (inscripcion: number) => useQuery<CertificadoGuardado, Error>({ queryKey: ["admin", "certificado", inscripcion], queryFn: () => leer(`/api/certificates/by-enrollment/${inscripcion}`), retry: false });

/** La imagen de la firma: va aparte de las demás fotos (solo la sube la Administración). */
export async function subirFirma(archivo: File): Promise<string> {
  const datos = new FormData();
  datos.append("signature", archivo);
  const r = await fetch("/api/upload/signature", { method: "POST", credentials: "include", body: datos });
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.message ?? "No se pudo subir la firma.");
  return (await r.json()).url;
}
