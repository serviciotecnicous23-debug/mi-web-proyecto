// Lo que piden las pantallas de la academia al servidor (server/academia.ts y server/academia-examen.ts).
import { useQuery } from "@tanstack/react-query";
import type { EscritoBreveVista, EspecialidadDetalle,
  AcademiaEstado, Apelable, ApelacionVista, BuscadorMateria, CarneVista, DocumentoAcademia, ExamenEstado, IntentoExamen, LeccionVista, MapaAcademia, MateriaDetalle, MatriculaInfo,
  NivelEstado, PasoExamen, RespuestaRepaso, ResultadoExamen, VerificacionAcademia,
} from "@shared/academia-base";
import type { FichaInscripcion, FichaVista, InscripcionEstado } from "@shared/academia-inscripcion";
import type {
  AcompanarPendientes, ActividadItem, AlumnoDetalle, ApelacionItem, DireccionResumen, GestionMateria, HistorialItem, ItemRevision, MateriaSeguimiento,
  ResultadoGestion, ResultadoRevision, RevisionPanel,
} from "@shared/academia-direccion";
import type { PracticaFinalHoja, PracticasFinalesPanel, ResultadoPracticaFinal, RevisarPracticaFinal } from "@shared/academia-practica-final";
import type { MiAvance } from "@shared/academia-mi-avance";
import type { AlumnoTabla } from "@shared/academia-tabla";
import type { ContenidoDetalle, ContenidoLista } from "@shared/academia-calidad";
import type { AsignacionesCurso, MiAsignacion, MisAcompanados } from "@shared/academia-escuela";
import type { DiagnosticoVista } from "@shared/academia-base";
import type { Escrito, Guardada } from "@shared/reflexion";
import { conInternet } from "@/lib/pedir";

export class ErrorAcademia extends Error {
  status: number;
  datos: any;
  /** Cuánto tardó en fallar, en milisegundos. */
  ms: number;
  constructor(mensaje: string, status: number, datos: any, ms = 0) {
    super(mensaje);
    this.status = status;
    this.datos = datos;
    this.ms = ms;
  }
}

export async function pedir<T>(metodo: "GET" | "POST" | "DELETE", url: string, cuerpo?: unknown): Promise<T> {
  const inicio = performance.now();
  // (sin conexión, el navegador avisa en inglés: «Failed to fetch», «Load failed»…; aquí, siempre en español)
  const sinConexion = () => new ErrorAcademia("No se pudo conectar. Revisa tu conexión a internet e inténtalo otra vez.", 0, null, performance.now() - inicio);
  let res: Response;
  try {
    res = await fetch(url, {
      method: metodo,
      headers: cuerpo !== undefined ? { "Content-Type": "application/json" } : {},
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
      credentials: "include",
    });
  } catch {
    throw sinConexion();
  }
  let datos: any = null;
  try {
    datos = await res.json();
  } catch {
    // Dice que todo está bien y no se puede leer: llegó cortado, o contestó la red (la entrada del wifi de un hotel). Si pasara
    // por bueno, se borraría lo que se ve, y un examen o una práctica a medias se cerraría.
    if (res.ok) throw sinConexion();
  }
  if (!res.ok) throw new ErrorAcademia(datos?.message || "No se pudo completar. Inténtalo otra vez.", res.status, datos, performance.now() - inicio);
  return datos as T;
}

/** ¿Falló la conexión o el servidor (y no que no exista o no le toque)? Entonces vale la pena intentarlo otra vez. */
export const esPasajero = (e: ErrorAcademia | null) => !!e && (e.status === 0 || e.status === 429 || e.status >= 500);
/**
 * (27-dic) Lo que pide la academia se intenta solo dos veces más antes de decir que no cargó. Un «no existe», no; y si ya tardó en
 * fallar, tampoco: serían tres esperas seguidas sin decirle nada a la persona. Sin internet, tampoco: quedaría esperando la señal
 * sin datos ni error (y al volver la señal se pide solo).
 */
export const reintentar = (veces: number, e: ErrorAcademia) => veces < 2 && conInternet() && esPasajero(e) && e.ms < 4000;
/**
 * Sin datos: ¿es que no llegaron (y no que no exista o no le toque)? Sin señal, el pedido se queda esperándola: no hay datos ni
 * error. Una página solo dice «no encontramos…» si el servidor lo dijo; si no llegó, dice `NoCargo` (pagina-cerrada.tsx).
 */
export const noLlego = (q: { data?: unknown; error: ErrorAcademia | null }) => !q.data && (!q.error || esPasajero(q.error));

export function useAcademiaEstado() {
  return useQuery<AcademiaEstado, ErrorAcademia>({ queryKey: ["academia", "estado"], queryFn: () => pedir("GET", "/api/academia/estado"), retry: reintentar });
}

/** Una materia con su estado, sin guardarla (para saber cuál es su primera lección al inscribirse). */
export const pedirMateria = (id: string) => pedir<MateriaDetalle>("GET", `/api/academia/materia/${encodeURIComponent(id)}`);

export function useMateria(id: string | undefined) {
  return useQuery<MateriaDetalle, ErrorAcademia>({
    queryKey: ["academia", "materia", id],
    queryFn: () => pedirMateria(id!),
    enabled: !!id,
    retry: reintentar,
  });
}

export function useLeccion(id: string | undefined) {
  return useQuery<LeccionVista, ErrorAcademia>({
    queryKey: ["academia", "leccion", id],
    queryFn: () => pedir("GET", `/api/academia/leccion/${encodeURIComponent(id!)}`),
    enabled: !!id,
    retry: reintentar,
  });
}

/** La ruta de un examen en el servidor: el final de una materia o el integral de un nivel (el mismo motor). */
export const baseExamen = (materiaId: string) => `/api/academia/examen/${encodeURIComponent(materiaId)}`;
export const baseIntegral = (nivel: number | string) => `/api/academia/integral/${encodeURIComponent(String(nivel))}`;

export function useExamen(base: string | undefined) {
  return useQuery<{ estado: ExamenEstado; ultimo: ResultadoExamen | null; apelacion: ApelacionVista | null; apelable: Apelable; historial?: IntentoExamen[] }, ErrorAcademia>({
    queryKey: ["academia", "examen", base],
    queryFn: () => pedir("GET", base!),
    enabled: !!base,
    retry: reintentar,
  });
}

export function useNivel(n: string | undefined) {
  return useQuery<NivelEstado, ErrorAcademia>({
    queryKey: ["academia", "nivel", n],
    queryFn: () => pedir("GET", `/api/academia/nivel/${encodeURIComponent(n!)}`),
    enabled: !!n,
    retry: reintentar,
  });
}

export const aceptarPacto = (n: number) => pedir<NivelEstado>("POST", `/api/academia/nivel/${n}/pacto`, { acepto: true });

/**
 * Lo que las pantallas necesitan saber del catálogo sin bajarlo (server/academia-mapa.ts): solo cambia al publicar, así
 * que se pide una vez por visita (fuera de la clave «academia», que se vuelve a pedir al terminar cada examen).
 */
export function useMapaAcademia() {
  return useQuery<MapaAcademia, ErrorAcademia>({ queryKey: ["academia-mapa"], queryFn: () => pedir("GET", "/api/academia/mapa"), retry: reintentar, staleTime: Infinity });
}

/**
 * Lo que encuentra el buscador del catálogo en cada materia (server/academia-mapa.ts): como el mapa, una vez por visita.
 * Con `activo: false` no se pide (quien solo mira el catálogo no lo baja).
 */
export function useBuscadorAcademia(activo: boolean) {
  return useQuery<Record<string, BuscadorMateria>, ErrorAcademia>({
    queryKey: ["academia-buscador"],
    queryFn: () => pedir("GET", "/api/academia/buscador"),
    enabled: activo,
    retry: reintentar,
    staleTime: Infinity,
  });
}

/** Mis documentos de la academia (con `activo: false` no se piden: por ejemplo, sin sesión). */
export function useCertificados(activo = true) {
  return useQuery<DocumentoAcademia[], ErrorAcademia>({
    queryKey: ["academia", "certificados"],
    queryFn: () => pedir("GET", "/api/academia/certificados"),
    enabled: activo,
    retry: reintentar,
  });
}

export function useCertificado(codigo: string | undefined) {
  return useQuery<DocumentoAcademia, ErrorAcademia>({
    queryKey: ["academia", "certificado", codigo],
    queryFn: () => pedir("GET", `/api/academia/certificado/${encodeURIComponent(codigo!)}`),
    enabled: !!codigo,
    retry: reintentar,
  });
}

/** Mi inscripción en la academia: la ficha, la matrícula, las iglesias aliadas y lo que ya se sabe de mi cuenta. */
export function useInscripcion() {
  return useQuery<InscripcionEstado, ErrorAcademia>({
    queryKey: ["academia", "inscripcion"],
    queryFn: () => pedir("GET", "/api/academia/inscripcion"),
    retry: reintentar,
  });
}

/** `empezarPor`: la primera materia abierta del Nivel 1, para «Tu siguiente paso». */
export type ResultadoInscripcion = { ficha: FichaVista; matricula: MatriculaInfo; nueva: boolean; empezarPor?: { id: string; titulo: string } | null };

/** Inscribirme (con el reglamento y el código de honor, la primera vez) o corregir mi ficha. */
export const inscribirme = (ficha: FichaInscripcion, aceptaciones?: { reglamento: boolean; honor: boolean }) =>
  pedir<ResultadoInscripcion>("POST", "/api/academia/inscripcion", { ficha, ...aceptaciones });

/** La foto de mi carné: la dirección de un archivo ya subido a la web, o null para quitarla. */
export const guardarFotoCarne = (url: string | null) => pedir<{ foto: string | null }>("POST", "/api/academia/foto", { url });

/** Inscribirme en una materia, desde su presentación. */
export const inscribirmeEnMateria = (materiaId: string) =>
  pedir<{ inscrita: string }>("POST", `/api/academia/materia/${encodeURIComponent(materiaId)}/inscripcion`, {});

/** «Avísame cuando abra»: una materia en preparación (activo=false lo quita). */
export const avisarmeMateria = (materiaId: string, activo: boolean) =>
  pedir<{ avisame: boolean }>("POST", `/api/academia/materia/${encodeURIComponent(materiaId)}/avisame`, { activo });

/** El carné del alumno; `activo` en falso no lo pide (quien no está inscrito no tiene carné: el servidor responde 409). */
export function useCarne(activo = true) {
  return useQuery<CarneVista, ErrorAcademia>({ queryKey: ["academia", "carne"], queryFn: () => pedir("GET", "/api/academia/carne"), enabled: activo, retry: reintentar });
}

// ---------------------------------------------------------------- el panel de seguimiento y el expediente

export function useDireccionResumen() {
  return useQuery<DireccionResumen, ErrorAcademia>({ queryKey: ["academia", "direccion", "resumen"], queryFn: () => pedir("GET", "/api/academia/direccion/resumen"), retry: reintentar });
}

export function useDireccionAlumnos(activo = true) {
  return useQuery<{ alumnos: AlumnoTabla[]; puede: { exportar: boolean; contacto: boolean; mensajes: boolean; correos: boolean } }, ErrorAcademia>({
    queryKey: ["academia", "direccion", "alumnos"],
    queryFn: () => pedir("GET", "/api/academia/direccion/alumnos"),
    enabled: activo,
    retry: reintentar,
  });
}

export function useDireccionActividad(activo = true) {
  return useQuery<{ actividad: ActividadItem[] }, ErrorAcademia>({
    queryKey: ["academia", "direccion", "actividad"],
    queryFn: () => pedir("GET", "/api/academia/direccion/actividad"),
    enabled: activo,
    retry: reintentar,
  });
}

export function useDireccionAlumno(id: string | undefined) {
  return useQuery<AlumnoDetalle, ErrorAcademia>({
    queryKey: ["academia", "direccion", "alumno", id],
    queryFn: () => pedir("GET", `/api/academia/direccion/alumno/${encodeURIComponent(id!)}`),
    enabled: !!id,
    retry: reintentar,
  });
}

export function useDireccionMateria(id: string | undefined) {
  return useQuery<MateriaSeguimiento, ErrorAcademia>({
    queryKey: ["academia", "direccion", "materia", id],
    queryFn: () => pedir("GET", `/api/academia/direccion/materia/${encodeURIComponent(id!)}`),
    enabled: !!id,
    retry: reintentar,
  });
}

/** Mi expediente académico (kárdex). */
export function useExpediente() {
  return useQuery<AlumnoDetalle, ErrorAcademia>({ queryKey: ["academia", "expediente"], queryFn: () => pedir("GET", "/api/academia/expediente"), retry: reintentar });
}

/** Mi avance: cómo estudio, mis prácticas, qué me conviene reforzar y lo último que hice (server/academia-vistazo.ts). */
export function useMiAvance(activo = true) {
  return useQuery<MiAvance, ErrorAcademia>({ queryKey: ["academia", "mi-avance"], queryFn: () => pedir("GET", "/api/academia/mi-avance"), enabled: activo, staleTime: 60_000, retry: reintentar });
}

// ---------------------------------------------------------------- la revisión (fase A3)

export function useRevision(activo = true) {
  return useQuery<RevisionPanel, ErrorAcademia>({ queryKey: ["academia", "direccion", "revision"], queryFn: () => pedir("GET", "/api/academia/direccion/revision"), enabled: activo, retry: reintentar });
}

/** Las prácticas finales sin 100 que esperan revisión y las revisadas hace poco (server/academia-practicas-revision.ts). */
export function usePracticasFinales(activo = true) {
  return useQuery<PracticasFinalesPanel, ErrorAcademia>({ queryKey: ["academia", "direccion", "finales"], queryFn: () => pedir("GET", "/api/academia/direccion/finales"), enabled: activo, retry: reintentar });
}
/** Una práctica final con cada actividad: qué respondió y qué se esperaba. */
export const practicaFinal = (id: number) => ({ queryKey: ["academia", "direccion", "finales", id], queryFn: () => pedir<PracticaFinalHoja>("GET", `/api/academia/direccion/finales/${id}`) });
export function usePracticaFinal(id: number) {
  return useQuery<PracticaFinalHoja, ErrorAcademia>({ ...practicaFinal(id), retry: reintentar });
}
/** Dejar la nota de una práctica final o subirla (el servidor recalcula la materia, el nivel y la especialidad). */
export const revisarPracticaFinal = (id: number, cuerpo: RevisarPracticaFinal) => pedir<ResultadoPracticaFinal>("POST", `/api/academia/direccion/finales/${id}`, cuerpo);

export function useEscritasAlumno(id: string | undefined, activo = true) {
  return useQuery<{ escritas: ItemRevision[] }, ErrorAcademia>({
    queryKey: ["academia", "direccion", "escritas", id],
    queryFn: () => pedir("GET", `/api/academia/direccion/alumno/${encodeURIComponent(id!)}/escritas`),
    enabled: !!id && activo,
    retry: reintentar,
  });
}

/** «A quién acompañar» (Nivel 5): quienes lo pidieron y las personas del Nivel 1 sin mentor. */
export function useAcompanar(activo = true) {
  return useQuery<AcompanarPendientes, ErrorAcademia>({ queryKey: ["academia", "direccion", "acompanar"], queryFn: () => pedir("GET", "/api/academia/direccion/acompanar"), enabled: activo, retry: reintentar });
}

export function useHistorial(activo = true) {
  return useQuery<{ historial: HistorialItem[] }, ErrorAcademia>({ queryKey: ["academia", "direccion", "historial"], queryFn: () => pedir("GET", "/api/academia/direccion/historial"), enabled: activo, retry: reintentar });
}

/** Confirmar la nota de una escrita, o cambiarla con su motivo (el servidor recalcula el examen, la materia y el nivel). */
export const revisarEscrita = (id: number, cuerpo: { accion: "confirmar" | "cambiar"; nota?: number; motivo: string }) =>
  pedir<ResultadoRevision>("POST", `/api/academia/direccion/revision/${id}`, cuerpo);
export const responderApelacion = (id: number, respuesta: string) => pedir<ApelacionItem>("POST", `/api/academia/direccion/apelacion/${id}`, { respuesta });
export const accionDocumento = (codigo: string, accion: "revocar" | "restaurar", motivo: string) =>
  pedir<{ codigo: string; revocado: boolean }>("POST", `/api/academia/direccion/documento/${encodeURIComponent(codigo)}/${accion}`, { motivo });
export const corregirNombre = (alumnoId: number, cuerpo: { nombres: string; apellidos: string; motivo: string }) =>
  pedir<{ nombre: string; documentos: number }>("POST", `/api/academia/direccion/alumno/${alumnoId}/nombre`, cuerpo);
export const cambiarApertura = (abierta: boolean) => pedir<{ abierta: boolean }>("POST", "/api/academia/direccion/apertura", { abierta });

// ---------------------------------------------------------------- la gestión del expediente (server/academia-gestion.ts)

const rutaAlumno = (alumnoId: number) => `/api/academia/direccion/alumno/${alumnoId}`;
const rutaMateria = (alumnoId: number, materiaId: string) => `${rutaAlumno(alumnoId)}/materia/${encodeURIComponent(materiaId)}`;

/** Una materia del alumno para gestionarla: su nota por partes, sus lecciones, sus exámenes y su certificado. */
export function useGestionMateria(alumnoId: number, materiaId: string | null) {
  return useQuery<GestionMateria, ErrorAcademia>({
    queryKey: ["academia", "direccion", "gestion", alumnoId, materiaId],
    queryFn: () => pedir("GET", rutaMateria(alumnoId, materiaId!)),
    enabled: !!materiaId,
    retry: reintentar,
  });
}
/** El historial del expediente del alumno. */
export function useHistorialAlumno(alumnoId: number, activo: boolean) {
  return useQuery<{ historial: HistorialItem[] }, ErrorAcademia>({
    queryKey: ["academia", "direccion", "historial-alumno", alumnoId],
    queryFn: () => pedir("GET", `${rutaAlumno(alumnoId)}/historial`),
    enabled: activo,
    retry: reintentar,
  });
}
/** Ajustar la nota de una parte de la materia (nota null: quitar el ajuste). */
export const ajustarComponente = (alumnoId: number, materiaId: string, cuerpo: { componente: string; nota: number | null; motivo: string }) =>
  pedir<ResultadoGestion>("POST", `${rutaMateria(alumnoId, materiaId)}/ajuste`, cuerpo);
/** Aprobar por convalidación (nota null: quitar la convalidación). */
export const convalidarMateria = (alumnoId: number, materiaId: string, cuerpo: { nota: number | null; motivo: string }) =>
  pedir<ResultadoGestion>("POST", `${rutaMateria(alumnoId, materiaId)}/convalidacion`, cuerpo);
export type AccionPrueba = "quitar-espera" | "reiniciar-fallos" | "intento-extra" | "anular-en-curso";
export const accionPrueba = (alumnoId: number, materiaId: string, cuerpo: { clave: string; accion: AccionPrueba; motivo: string }) =>
  pedir<ResultadoGestion>("POST", `${rutaMateria(alumnoId, materiaId)}/prueba`, cuerpo);
/** El examen integral de un nivel o el trabajo final de una especialidad (la clave dice cuál). */
export const accionCierre = (alumnoId: number, cuerpo: { clave: string; accion: AccionPrueba; motivo: string }) =>
  pedir<ResultadoGestion>("POST", `${rutaAlumno(alumnoId)}/prueba`, cuerpo);
export const accionLeccion = (alumnoId: number, materiaId: string, cuerpo: { leccionId: string; accion: "completar" | "abrir"; motivo: string }) =>
  pedir<ResultadoGestion>("POST", `${rutaMateria(alumnoId, materiaId)}/leccion`, cuerpo);
export const inscripcionEnMateria = (alumnoId: number, materiaId: string, cuerpo: { accion: "inscribir" | "baja"; motivo: string }) =>
  pedir<ResultadoGestion>("POST", `${rutaMateria(alumnoId, materiaId)}/inscripcion`, cuerpo);
export const cambiarEstatusAlumno = (alumnoId: number, cuerpo: { estatus: "retirado" | "activo"; motivo: string }) =>
  pedir<ResultadoGestion>("POST", `${rutaAlumno(alumnoId)}/estatus`, cuerpo);
export const cambiarTiempoExtra = (alumnoId: number, cuerpo: { activo: boolean; motivo: string }) =>
  pedir<ResultadoGestion>("POST", `${rutaAlumno(alumnoId)}/tiempo-extra`, cuerpo);
export const escribirAlumno = (alumnoId: number, texto: string) => pedir<ResultadoGestion>("POST", `${rutaAlumno(alumnoId)}/mensaje`, { texto });

// ---------------------------------------------------------------- la calidad del contenido (fase A3)

/** La revisión del contenido: cada materia con su aprobación, sus observaciones abiertas y las alertas del análisis. */
export function useContenido(activo = true) {
  return useQuery<ContenidoLista, ErrorAcademia>({ queryKey: ["academia", "direccion", "contenido"], queryFn: () => pedir("GET", "/api/academia/direccion/contenido"), enabled: activo, retry: reintentar });
}

/** Una materia en la revisión del contenido: lecciones, observaciones, banco con sus respuestas y análisis de preguntas. */
export function useContenidoMateria(id: string | undefined) {
  return useQuery<ContenidoDetalle, ErrorAcademia>({
    queryKey: ["academia", "direccion", "contenido", id],
    queryFn: () => pedir("GET", `/api/academia/direccion/contenido/${encodeURIComponent(id!)}`),
    enabled: !!id,
    retry: reintentar,
  });
}

const baseContenido = (materiaId: string) => `/api/academia/direccion/contenido/${encodeURIComponent(materiaId)}`;
export const observarContenido = (materiaId: string, texto: string, leccionId: string | null) =>
  pedir<{ id: number }>("POST", `${baseContenido(materiaId)}/observacion`, { texto, leccionId });
export const resolverObservacion = (id: number, respuesta: string) =>
  pedir<{ id: number }>("POST", `/api/academia/direccion/contenido/observacion/${id}/resolver`, { respuesta });
export const aprobarContenido = (materiaId: string, notas: string) => pedir<{ aprobada: boolean }>("POST", `${baseContenido(materiaId)}/aprobar`, { notas });
export const desaprobarContenido = (materiaId: string, motivo: string) => pedir<{ aprobada: boolean }>("POST", `${baseContenido(materiaId)}/desaprobar`, { motivo });
/** Retirar una pregunta del banco (ya no sale en los intentos nuevos) o volver a usarla. */
export const accionPregunta = (preguntaId: string, accion: "retirar" | "restaurar", motivo: string) =>
  pedir<{ retirada: boolean }>("POST", `/api/academia/direccion/pregunta/${encodeURIComponent(preguntaId)}/${accion}`, { motivo });

// ---------------------------------------------------------------- la Academia y la Escuela (fase A3)

/** Las asignaciones de la Academia a un curso de la Escuela (el aula): quien lo dirige ve a cada alumno. */
export function useAsignacionesCurso(cursoId: number | undefined, activo = true) {
  return useQuery<AsignacionesCurso, ErrorAcademia>({
    queryKey: ["academia", "asignaciones", "curso", cursoId],
    queryFn: () => pedir("GET", `/api/academia/curso/${cursoId}/asignaciones`),
    enabled: !!cursoId && activo,
    retry: reintentar,
  });
}

/** Las asignaciones de todos mis cursos, con mi avance (la portada de la academia y la página de la materia). */
export function useMisAsignaciones(activo = true) {
  return useQuery<{ asignaciones: MiAsignacion[] }, ErrorAcademia>({
    queryKey: ["academia", "asignaciones", "mias"],
    queryFn: () => pedir("GET", "/api/academia/mis-asignaciones"),
    enabled: activo,
    retry: reintentar,
  });
}

export type CuerpoAsignacion = { obligatoria: boolean; venceAt: string | null; indicaciones: string };
export const asignarMateria = (cursoId: number, cuerpo: CuerpoAsignacion & { materiaId: string }) =>
  pedir<{ id: number }>("POST", `/api/academia/curso/${cursoId}/asignaciones`, cuerpo);
export const cambiarAsignacion = (cursoId: number, id: number, cuerpo: CuerpoAsignacion) =>
  pedir<{ id: number }>("POST", `/api/academia/curso/${cursoId}/asignaciones/${id}`, cuerpo);
export const quitarAsignacion = (cursoId: number, id: number) => pedir<{ quitada: boolean }>("POST", `/api/academia/curso/${cursoId}/asignaciones/${id}/quitar`, {});

/** Las personas que acompaño como mentor (sin notas ni contacto). */
export function useAcompanados(activo = true) {
  return useQuery<MisAcompanados, ErrorAcademia>({ queryKey: ["academia", "acompanados"], queryFn: () => pedir("GET", "/api/academia/acompanados"), enabled: activo, retry: reintentar });
}

export const mandarAnimo = (alumnoId: number, palabra: string) => pedir<{ ok: true }>("POST", `/api/academia/acompanados/${alumnoId}/animo`, { palabra });

export type PersonaBuscada = { id: number; nombre: string; usuario: string; rol: string; iglesia: string | null };
export const buscarPersonas = (q: string) => pedir<{ personas: PersonaBuscada[] }>("GET", `/api/academia/direccion/personas?q=${encodeURIComponent(q)}`);
export const elegirMentor = (alumnoId: number, mentorId: number | null) =>
  pedir<{ mentor: { userId: number; nombre: string } | null }>("POST", `/api/academia/direccion/alumno/${alumnoId}/mentor`, { mentorId });

// ---------------------------------------------------------------- suficiencia, diagnóstica, repaso y declaración (fase A4)

/** El examen de suficiencia de una materia y la prueba diagnóstica: las mismas rutas que el examen final. */
export const baseSuficiencia = (materiaId: string) => `/api/academia/suficiencia/${encodeURIComponent(materiaId)}`;
export const baseMini = (materiaId: string, n: number) => `/api/academia/mini/${encodeURIComponent(materiaId)}/${n}`;

/** El escrito breve de una materia (Nivel 2 en adelante) y entregarlo. */
export function useEscrito(materiaId: string | undefined) {
  return useQuery<EscritoBreveVista, ErrorAcademia>({
    queryKey: ["academia", "escrito", materiaId],
    queryFn: () => pedir("GET", `/api/academia/escrito/${encodeURIComponent(materiaId!)}`),
    enabled: !!materiaId,
    retry: reintentar,
  });
}
export const entregarEscrito = (materiaId: string, texto: string, pegado: boolean) =>
  pedir<EscritoBreveVista>("POST", `/api/academia/escrito/${encodeURIComponent(materiaId)}`, { texto, pegado });

/** La página de una especialidad (sus materias, el trabajo final y el certificado) y entregar su trabajo final. */
export function useEspecialidad(id: string | undefined) {
  return useQuery<EspecialidadDetalle, ErrorAcademia>({
    queryKey: ["academia", "especialidad", id],
    queryFn: () => pedir("GET", `/api/academia/especialidad/${encodeURIComponent(id!)}`),
    enabled: !!id,
    retry: reintentar,
  });
}
export const entregarTrabajo = (especialidadId: string, texto: string, pegado: boolean) =>
  pedir<EspecialidadDetalle>("POST", `/api/academia/especialidad/${encodeURIComponent(especialidadId)}/trabajo`, { texto, pegado });
export const baseDiagnostico = "/api/academia/diagnostico/prueba";

/** Mi última prueba diagnóstica (con la sugerencia de hoy) y cuántas preguntas tiene. */
export function useDiagnostico(activo = true) {
  return useQuery<{ ultimo: DiagnosticoVista | null; preguntas: number; minutos?: number }, ErrorAcademia>({
    queryKey: ["academia", "diagnostico"],
    queryFn: () => pedir("GET", "/api/academia/diagnostico"),
    enabled: activo,
    retry: reintentar,
  });
}

/** Si la declaración de fe ya está aprobada (si no, se muestra como borrador). */
export function useDeclaracion() {
  return useQuery<{ aprobacion: { por: string; fecha: string } | null; cambio: boolean }, ErrorAcademia>({
    queryKey: ["academia", "declaracion"],
    queryFn: () => pedir("GET", "/api/academia/declaracion"),
    retry: reintentar,
  });
}
export const aprobarDeclaracion = (notas: string) => pedir<{ aprobada: boolean }>("POST", "/api/academia/direccion/declaracion/aprobar", { notas });
export const desaprobarDeclaracion = (motivo: string) => pedir<{ aprobada: boolean }>("POST", "/api/academia/direccion/declaracion/desaprobar", { motivo });

/** Pedir la revisión del último intento de un examen (una vez por examen). */
export const pedirRevision = (base: string, mensaje: string) => pedir<{ apelacion: ApelacionVista }>("POST", `${base}/apelacion`, { mensaje });

export type ReporteCsv = "alumnos.csv" | "avance.csv" | "materias.csv";
export const enlaceReporte = (archivo: ReporteCsv) => `/api/academia/direccion/exportar/${archivo}`;

/** La verificación pública de un documento (sin cuenta). */
export const verificarDocumento = (codigo: string) => pedir<VerificacionAcademia>("GET", `/api/academia/verificar/${encodeURIComponent(codigo.trim())}`);

export const responderRepaso = (leccionId: string, preguntaId: string, opcion: number) =>
  pedir<RespuestaRepaso>("POST", "/api/academia/repaso", { leccionId, preguntaId, opcion });

/** Lo visto de corrido del video de la lección (para abrir el repaso). */
export const avanceVideo = (leccionId: string, segundos: number) =>
  pedir<{ visto: number; falta: number }>("POST", `/api/academia/leccion/${encodeURIComponent(leccionId)}/video`, { segundos });

/** `suya`: lo que escribió en «Para la vida», si todavía no se había guardado; `reflexion`, cómo quedó. */
export const completarLeccion = (leccionId: string, suya: (Escrito & { cuenta: number }) | null) =>
  pedir<{ completada: boolean; siguiente: string | null; reflexion: Guardada | null }>(
    "POST",
    `/api/academia/leccion/${encodeURIComponent(leccionId)}/completar`,
    suya ? { suya, cuenta: suya.cuenta } : {},
  );

export type VersiculoEstudio = { ref: string; texto: string; enlace: string | null; aprendido: boolean; puntaje: number | null; intentos: number };
export type VersiculoPractica = { ref: string; fichas: { id: string; t: string }[]; aprendido: boolean; puntaje: number | null; intentos: number };

export const versiculoEstudio = (materiaId: string) => pedir<VersiculoEstudio>("GET", `/api/academia/versiculo/${encodeURIComponent(materiaId)}`);
export const versiculoPractica = (materiaId: string) => pedir<VersiculoPractica>("GET", `/api/academia/versiculo/${encodeURIComponent(materiaId)}?practica=1`);
export const responderVersiculo = (materiaId: string, orden: string[]) =>
  pedir<{ bien: boolean; hasta: number; total: number; puntaje: number | null }>("POST", `/api/academia/versiculo/${encodeURIComponent(materiaId)}`, { orden });

export const empezarExamen = (base: string) => pedir<PasoExamen>("POST", `${base}/empezar`, { compromiso: true });
export const pasoExamen = (base: string) => pedir<PasoExamen>("POST", `${base}/paso`, {});
export const responderExamen = (base: string, opcion: number) => pedir<PasoExamen>("POST", `${base}/respuesta`, { opcion });
export const entregarEscrita = (base: string, texto: string, pegado: boolean) => pedir<PasoExamen>("POST", `${base}/escrita`, { texto, pegado });

/** «45 minutos», «2 horas»: para las esperas. */
export function tiempoTexto(seg: number): string {
  if (seg <= 90) return `${Math.max(1, Math.round(seg))} segundos`;
  const min = Math.ceil(seg / 60);
  if (min < 90) return `${min} minutos`;
  const h = Math.round(min / 60);
  return h === 1 ? "1 hora" : `${h} horas`;
}

// ---------------------------------------------------------------- el salón: el tiempo de estudio (server/academia-salon.ts)

export function useEstudio(activo = true) {
  return useQuery<import("@shared/academia-salon").EstudioVista, ErrorAcademia>({
    queryKey: ["academia", "estudio"],
    queryFn: () => pedir("GET", "/api/academia/estudio"),
    enabled: activo,
    retry: reintentar,
    // (13-dic) el tiempo se cuenta solo mientras estudia: al volver al salón se ve al día
    refetchOnMount: "always",
  });
}
// (13-dic) La cartelera del salón y los mensajes de la academia (server/academia-mensajes.ts)
export function useCartelera(activo = true) {
  return useQuery<import("@shared/academia-mensajes").CarteleraVista, ErrorAcademia>({
    queryKey: ["academia", "cartelera"],
    queryFn: () => pedir("GET", "/api/academia/cartelera"),
    enabled: activo,
    retry: reintentar,
    refetchOnMount: "always",
  });
}
export function useMisMensajes() {
  return useQuery<import("@shared/academia-mensajes").MensajeVista[], ErrorAcademia>({
    queryKey: ["academia", "mensajes"],
    queryFn: () => pedir("GET", "/api/academia/mensajes"),
    retry: reintentar,
    refetchOnMount: "always",
  });
}
export const marcarMensajesLeidos = (ids?: number[]) => pedir<{ ok: true }>("POST", "/api/academia/mensajes/leidos", ids ? { ids } : {});
export function useMensajesPanel(activo = true) {
  return useQuery<import("@shared/academia-mensajes").MensajesPanelVista, ErrorAcademia>({
    queryKey: ["academia", "direccion", "mensajes"],
    queryFn: () => pedir("GET", "/api/academia/direccion/mensajes"),
    enabled: activo,
    retry: reintentar,
  });
}
export type EnvioMensaje = {
  tipo: import("@shared/academia-mensajes").TipoMensaje;
  titulo: string;
  texto: string;
  para?: number[];
  grupo?: import("@shared/academia-mensajes").GrupoMensaje;
  enviarAt?: string | null;
};
export const enviarMensaje = (envio: EnvioMensaje) => pedir<{ ok: true; enviados: number; programado: boolean }>("POST", "/api/academia/direccion/mensajes", envio);
export const quitarMensaje = (id: number, lote = false) => pedir<{ ok: true; quitados: number }>("DELETE", `/api/academia/direccion/mensajes/${id}?lote=${lote ? 1 : 0}`);
export type EnvioAnuncio = {
  tipo: import("@shared/academia-mensajes").TipoAnuncio;
  titulo: string;
  texto: string;
  enlace?: string;
  fijado?: boolean;
  desde?: string | null;
  hasta?: string | null;
};
export const publicarAnuncio = (a: EnvioAnuncio) => pedir<{ ok: true; id: number }>("POST", "/api/academia/direccion/anuncios", a);
export const quitarAnuncio = (id: number) => pedir<{ ok: true }>("DELETE", `/api/academia/direccion/anuncios/${id}`);

export const cambiarMetaEstudio = (meta: number) => pedir<import("@shared/academia-salon").EstudioVista>("POST", "/api/academia/estudio/meta", { meta });

// ---------------------------------------------------------------- las actividades del nivel (Niveles 2 a 5)
type Actividades = import("@shared/academia-actividades").ActividadesNivel;
export function useActividades(nivel: number, activo = true) {
  return useQuery<Actividades, ErrorAcademia>({
    queryKey: ["academia", "actividades", nivel],
    queryFn: () => pedir("GET", `/api/academia/actividades/${nivel}`),
    enabled: activo,
    retry: reintentar,
  });
}
export const registrarActividad = (nivel: number, datos: Record<string, unknown>) => pedir<Actividades>("POST", `/api/academia/actividades/${nivel}`, datos);
export const borrarActividad = (id: number) => pedir<Actividades>("POST", `/api/academia/actividades/item/${id}/borrar`, {});
/** Nivel 5: pedirle a la Administración personas para acompañar como mentor. */
export const pedirAcompanados = (nivel: number) => pedir<{ ok: boolean }>("POST", `/api/academia/actividades/${nivel}/acompanar`, {});
export function useActividadesPanel(activo = true) {
  return useQuery<import("@shared/academia-actividades").ActividadesPanel, ErrorAcademia>({
    queryKey: ["academia", "direccion", "actividades"],
    queryFn: () => pedir("GET", "/api/academia/direccion/actividades"),
    enabled: activo,
    retry: reintentar,
  });
}
/** Confirmar o devolver una actividad: la práctica, también con menos horas (`horas`); el sermón se evalúa con la rúbrica. */
export type RevisionActividad = {
  accion: "confirmar" | "rechazar" | "evaluar" | "programar";
  motivo: string;
  horas?: string;
  /** el sermón: los puntos de cada criterio y el maestro que lo evaluó */
  rubrica?: Record<string, string>;
  evaluador?: string;
  /** el proyecto final: la defensa (cuándo, dónde, ante qué profesores) y, después, sus 2 evaluaciones */
  fecha?: string;
  hora?: string;
  lugar?: string;
  enlace?: string;
  profesores?: string[];
  evaluaciones?: { evaluador: string; rubrica: Record<string, string> }[];
};
export const revisarActividad = (id: number, cuerpo: RevisionActividad) =>
  pedir<{ ok: boolean; estado: string; nivelCompleto: boolean; nota: number | null }>("POST", `/api/academia/direccion/actividad/${id}`, cuerpo);
