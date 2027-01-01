/**
 * El historial del panel general (25-dic-2026): qué hizo la Administración en la web, quién y cuándo.
 *
 * `anotarEnElHistorial` mira pasar cada petición de quien administra: si la ruta está en `REGLAS` y el cambio salió bien,
 * deja una línea en `audit_log` (entity_type = 'panel', action = 'grupo.accion', details = {texto}). Así ninguna pantalla
 * tiene que acordarse de anotar. Los nombres de las cuentas no se guardan: va {persona} y su número, y el nombre se busca
 * al leer (si la cuenta se borra, su nombre se va con ella). La prueba `historial.test.ts` falla si aparece una ruta nueva
 * de /api/admin que cambia algo y nadie la puso aquí ni en `SIN_ANOTAR`.
 *
 * Lo de la academia lo anota ella misma (`registrar`, server/academia-revision.ts) y aquí solo se lee.
 */
import type { Express, NextFunction, Request, Response } from "express";
import { pool } from "./db";
import { rolAcademia } from "@shared/academia-permisos";
import { plantillaDe } from "@shared/correos";
import { textoCategoria } from "@shared/miembros-origen";
import { PERSONA, esGrupoHistorial, type GrupoHistorial, type Historial, type LineaHistorial } from "@shared/historial";
import { ROLES, administraWeb, type RolId } from "@shared/roles";
import { nombreDelTexto } from "@shared/textos-panel";

type Antes = { nombre?: string | null; persona?: number | null; /** De una inscripción: cómo estaba. */ estado?: string | null };
type Contexto = { antes: Antes; cuerpo: any; r: any };
type Regla = {
  metodo: "POST" | "PATCH" | "PUT" | "DELETE";
  ruta: RegExp;
  accion: `${GrupoHistorial}.${string}`;
  /** Lo que hay que mirar antes del cambio ($1 = lo que captura la ruta): el nombre de la cosa y de quién es. */
  antes?: string;
  /** Lo que captura la ruta es una cuenta. */
  persona?: true;
  /** Borrar lo propio lo hace cualquiera: solo se anota si era de otra persona. */
  deOtro?: true;
  /** La frase, después del nombre de quien lo hizo; null: no hay nada que anotar. */
  texto: (c: Contexto) => string | null;
};

const c = (t: unknown) => `«${String(t ?? "").replace(/\s+/g, " ").trim().slice(0, 90) || "sin nombre"}»`;
const personas = (n: number) => (n === 1 ? "1 persona" : `${n} personas`);
const con = (tabla: string, columna = "title") => `SELECT ${columna} AS nombre FROM ${tabla} WHERE id = $1`;
const deQuien = (tabla: string) => `SELECT user_id AS persona FROM ${tabla} WHERE id = $1`;
const INSCRIPCION = `SELECT c.title AS nombre, e.user_id AS persona, e.status AS estado FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE e.id = $1`;
const PIDE_ENSENAR = `SELECT c.title AS nombre, t.user_id AS persona FROM teacher_requests t JOIN courses c ON c.id = t.course_id WHERE t.id = $1`;
const NOTA = `SELECT user_id AS persona FROM miembros_notas WHERE id = $1`;
const PLATAFORMA: Record<string, string> = { youtube: "YouTube", facebook: "Facebook", tiktok: "TikTok", restream: "Restream", hls: "una señal propia", custom: "otra plataforma" };

/** Crear, cambiar y borrar algo que tiene nombre: «Creó el evento «Vigilia»». */
function deLista(grupo: GrupoHistorial, ruta: string, tabla: string, cosa: string, columna = "title"): Regla[] {
  const accion = ruta.replace(/^\/api\//, "");
  const uno = new RegExp(`^${ruta}/(\\d+)$`);
  return [
    { metodo: "POST", ruta: new RegExp(`^${ruta}$`), accion: `${grupo}.${accion}.crear`, texto: ({ cuerpo }) => `Creó ${cosa} ${c(cuerpo?.[columna])}` },
    { metodo: "PATCH", ruta: uno, accion: `${grupo}.${accion}.cambiar`, antes: con(tabla, columna), texto: ({ antes }) => `Cambió ${cosa} ${c(antes.nombre)}` },
    { metodo: "DELETE", ruta: uno, accion: `${grupo}.${accion}.borrar`, antes: con(tabla, columna), texto: ({ antes }) => `Borró ${cosa} ${c(antes.nombre)}` },
  ];
}
const borrarDeOtro = (ruta: string, tabla: string, frase: string): Regla => ({ metodo: "DELETE", ruta: new RegExp(`^${ruta}/(\\d+)$`), accion: `comunidad.${ruta.replace(/^\/api\//, "")}.borrar`, antes: deQuien(tabla), deOtro: true, texto: () => frase });

export const REGLAS: Regla[] = [
  // ---- las cuentas
  { metodo: "PATCH", ruta: /^\/api\/admin\/users\/(\d+)\/toggle-active$/, accion: "cuentas.activar", persona: true, texto: ({ r }) => (r?.isActive ? `Activó la cuenta de ${PERSONA}` : `Desactivó la cuenta de ${PERSONA}`) },
  { metodo: "PATCH", ruta: /^\/api\/admin\/users\/(\d+)\/aprobar$/, accion: "cuentas.aprobar", persona: true, texto: ({ r }) => `Aprobó la cuenta de ${PERSONA} como ${c(ROLES[r?.role as RolId] ?? r?.role)}` },
  { metodo: "POST", ruta: /^\/api\/admin\/users\/aprobar-miembros$/, accion: "cuentas.aprobar-varias", texto: ({ r }) => (r?.aprobadas ? `Aprobó de una vez a ${personas(r.aprobadas)}` : null) },
  { metodo: "PATCH", ruta: /^\/api\/admin\/users\/(\d+)\/role$/, accion: "cuentas.rol", persona: true, texto: ({ r }) => `Le dio a ${PERSONA} el rol ${c(ROLES[r?.role as RolId] ?? r?.role)}` },
  { metodo: "PATCH", ruta: /^\/api\/admin\/users\/(\d+)\/info$/, accion: "cuentas.datos", persona: true, texto: () => `Cambió el cargo o el país de ${PERSONA}` },
  { metodo: "DELETE", ruta: /^\/api\/admin\/users\/(\d+)$/, accion: "cuentas.eliminar", antes: `SELECT COALESCE(NULLIF(display_name, ''), username) AS nombre FROM users WHERE id = $1`, texto: ({ antes }) => `Eliminó la cuenta de ${antes.nombre ?? "una persona"}` },
  { metodo: "POST", ruta: /^\/api\/admin\/miembros\/(\d+)\/notas$/, accion: "cuentas.nota", persona: true, texto: () => `Anotó algo en el seguimiento de ${PERSONA}` },
  { metodo: "POST", ruta: /^\/api\/admin\/miembros\/notas\/(\d+)\/hecho$/, accion: "cuentas.recordatorio", antes: NOTA, texto: ({ cuerpo }) => (cuerpo?.hecho === false ? `Volvió a dejar pendiente hablarle a ${PERSONA}` : `Marcó que ya le habló a ${PERSONA}`) },
  { metodo: "DELETE", ruta: /^\/api\/admin\/miembros\/notas\/(\d+)$/, accion: "cuentas.nota-borrar", antes: NOTA, texto: () => `Borró una nota del seguimiento de ${PERSONA}` },
  { metodo: "PUT", ruta: /^\/api\/admin\/miembros\/(\d+)\/origen$/, accion: "cuentas.origen", persona: true, texto: ({ r }) => `Anotó que ${PERSONA} llegó como ${c(textoCategoria(r?.categoria))}` },
  { metodo: "DELETE", ruta: /^\/api\/admin\/miembros\/(\d+)\/origen$/, accion: "cuentas.origen-quitar", persona: true, texto: () => `Quitó lo anotado de cómo llegó ${PERSONA}` },
  { metodo: "POST", ruta: /^\/api\/admin\/miembros\/excel$/, accion: "cuentas.excel", texto: ({ cuerpo }) => `Descargó en Excel los datos de ${personas(Array.isArray(cuerpo?.ids) ? cuerpo.ids.length : 0)}` },
  { metodo: "POST", ruta: /^\/api\/admin\/actividad\/excel$/, accion: "cuentas.actividad", texto: () => "Descargó en Excel quién entró a la web y cuánto tiempo estuvo" },
  { metodo: "PUT", ruta: /^\/api\/admin\/app$/, accion: "sitio.aplicacion", texto: ({ r }) => (r?.estado === "apagada" ? "Dejó de ofrecer la aplicación en la web" : "Volvió a ofrecer la aplicación en la web") },
  { metodo: "PUT", ruta: /^\/api\/admin\/app\/abierta$/, accion: "sitio.aplicacion", texto: ({ r }) => (r?.abierta ? "Marcó que Google ya aprobó la prueba de la aplicación" : "Marcó que Google todavía no aprueba la prueba de la aplicación") },
  { metodo: "PUT", ruta: /^\/api\/admin\/app\/doce$/, accion: "sitio.aplicacion", texto: ({ r }) => (r?.doce ? "Marcó que Google ya contó a las 12 personas que prueban la aplicación" : "Marcó que Google todavía no cuenta a las 12 personas que prueban la aplicación") },
  { metodo: "POST", ruta: /^\/api\/admin\/fallos\/(\d+)\/arreglado$/, accion: "sitio.fallos", texto: ({ r }) => (r?.si ? "Marcó como arreglado un fallo de la web" : "Volvió a dejar pendiente un fallo de la web") },
  { metodo: "POST", ruta: /^\/api\/admin\/app\/sumar$/, accion: "sitio.aplicacion", texto: ({ r }) => (r?.ids?.length ? `Sumó a ${personas(r.ids.length)} a la prueba de la aplicación` : null) },
  { metodo: "POST", ruta: /^\/api\/admin\/app\/agregados$/, accion: "sitio.aplicacion", texto: ({ r }) => (r?.ids?.length ? `Agregó a ${personas(r.ids.length)} a la prueba de la aplicación` : null) },
  { metodo: "DELETE", ruta: /^\/api\/admin\/app\/probadores\/(\d+)$/, accion: "sitio.aplicacion", persona: true, texto: () => `Quitó a ${PERSONA} de la prueba de la aplicación` },
  { metodo: "POST", ruta: /^\/api\/admin\/correos\/enviar$/, accion: "cuentas.correo", texto: ({ cuerpo }) => `Envió el correo ${c(plantillaDe(cuerpo?.plantilla)?.nombre)} a ${personas(Array.isArray(cuerpo?.para) ? cuerpo.para.length : 1)}` },
  { metodo: "PATCH", ruta: /^\/api\/alliance-requests\/(\d+)$/, accion: "cuentas.alianza", antes: con("alliance_requests", "church_name"), texto: ({ antes, r, cuerpo }) => `${cuerpo?.reviewNotes !== undefined ? "Anotó algo de" : r?.status === "aprobada" ? "Aprobó" : r?.status === "rechazada" ? "Rechazó" : "Revisó"} la alianza con ${c(antes.nombre)}` },
  { metodo: "POST", ruta: /^\/api\/admin\/alianzas\/(\d+)\/aprobar$/, accion: "cuentas.alianza-aprobar", antes: con("alliance_requests", "church_name"), texto: ({ antes }) => `Aprobó la alianza con ${c(antes.nombre)} y la puso en el directorio de iglesias` },
  // ---- los cursos
  { metodo: "POST", ruta: /^\/api\/courses$/, accion: "cursos.crear", texto: ({ cuerpo }) => `Creó el curso ${c(cuerpo?.title)}` },
  { metodo: "PATCH", ruta: /^\/api\/courses\/(\d+)$/, accion: "cursos.cambiar", antes: con("courses"), texto: ({ antes }) => `Cambió el curso ${c(antes.nombre)}` },
  { metodo: "DELETE", ruta: /^\/api\/courses\/(\d+)$/, accion: "cursos.borrar", antes: con("courses"), texto: ({ antes, r }) => `${r?.resultado === "desactivado" ? "Desactivó" : "Borró"} el curso ${c(antes.nombre)}` },
  {
    metodo: "PATCH", ruta: /^\/api\/enrollments\/(\d+)$/, accion: "cursos.inscripcion", antes: INSCRIPCION,
    texto: ({ antes, cuerpo }) => {
      const curso = c(antes.nombre);
      if (cuerpo?.status === "aprobado") return `Aprobó la inscripción de ${PERSONA} en ${curso}`;
      if (cuerpo?.status === "rechazado") return antes.estado === "aprobado" ? `Sacó a ${PERSONA} de ${curso}: dejó el curso` : `Rechazó la inscripción de ${PERSONA} en ${curso}`;
      if (cuerpo?.status === "completado") return `Dio por completado ${curso} a ${PERSONA}, con su certificado`;
      if (cuerpo?.status === "solicitado") return `Volvió a dejar por aprobar la inscripción de ${PERSONA} en ${curso}`;
      return `Cambió la nota o las observaciones de ${PERSONA} en ${curso}`;
    },
  },
  { metodo: "POST", ruta: /^\/api\/admin\/cursos\/(\d+)\/aprobar-todos$/, accion: "cursos.inscripcion-varias", antes: con("courses"), texto: ({ antes, r }) => (r?.aprobados ? `Aprobó de una vez a ${personas(r.aprobados)} en ${c(antes.nombre)}` : null) },
  { metodo: "DELETE", ruta: /^\/api\/enrollments\/(\d+)$/, accion: "cursos.inscripcion-borrar", antes: INSCRIPCION, deOtro: true, texto: ({ antes }) => `Quitó la inscripción de ${PERSONA} en ${c(antes.nombre)}` },
  { metodo: "PATCH", ruta: /^\/api\/teacher-requests\/(\d+)$/, accion: "cursos.maestro", antes: PIDE_ENSENAR, texto: ({ antes, cuerpo }) => (cuerpo?.status === "aprobado" ? `Puso a ${PERSONA} como maestro de ${c(antes.nombre)}` : `Rechazó el pedido de ${PERSONA} para enseñar ${c(antes.nombre)}`) },
  { metodo: "DELETE", ruta: /^\/api\/teacher-requests\/(\d+)$/, accion: "cursos.maestro-borrar", antes: PIDE_ENSENAR, texto: ({ antes }) => `Borró el pedido de ${PERSONA} para enseñar ${c(antes.nombre)}` },
  { metodo: "POST", ruta: /^\/api\/teacher-profiles\/(\d+)\/approve$/, accion: "cursos.ficha", persona: true, texto: () => `Aprobó la ficha ministerial de ${PERSONA}` },
  { metodo: "POST", ruta: /^\/api\/certificates\/backfill$/, accion: "cursos.certificados", texto: () => "Generó los certificados que faltaban" },
  { metodo: "PUT", ruta: /^\/api\/certificates\/(\d+)$/, accion: "cursos.certificado", antes: deQuien("certificates"), texto: () => `Cambió el certificado de ${PERSONA}` },
  // ---- la comunidad
  borrarDeOtro("/api/posts", "member_posts", `Borró una publicación de ${PERSONA}`),
  borrarDeOtro("/api/post-comments", "post_comments", `Borró un comentario de ${PERSONA}`),
  borrarDeOtro("/api/region-posts", "region_posts", `Borró una publicación de ${PERSONA} en las regiones`),
  borrarDeOtro("/api/church-posts", "church_posts", `Borró una publicación de ${PERSONA} en las iglesias`),
  borrarDeOtro("/api/reading-club", "reading_club_posts", `Borró una publicación de ${PERSONA} en el club de lectura`),
  borrarDeOtro("/api/reading-club-comments", "reading_club_comments", `Borró un comentario de ${PERSONA} en el club de lectura`),
  borrarDeOtro("/api/small-group-messages", "small_group_messages", `Borró un mensaje de ${PERSONA} en un grupo`),
  { metodo: "DELETE", ruta: /^\/api\/prayer-requests\/(\d+)$/, accion: "comunidad.oracion.borrar", antes: deQuien("prayer_requests"), deOtro: true, texto: () => "Borró una petición de oración" },
  { metodo: "DELETE", ruta: /^\/api\/admin\/messages\/(\d+)$/, accion: "comunidad.mensaje.borrar", texto: () => "Borró un mensaje de contacto" },
  { metodo: "POST", ruta: /^\/api\/admin\/messages\/(\d+)\/responder$/, accion: "comunidad.mensaje.responder", texto: () => "Contestó un mensaje de contacto" },
  { metodo: "POST", ruta: /^\/api\/admin\/avisos$/, accion: "comunidad.aviso", texto: ({ cuerpo, r }) => `Mandó el aviso ${c(cuerpo?.titulo)} a ${r?.personas === 1 ? "1 persona" : `${r?.personas ?? 0} personas`}` },
  { metodo: "POST", ruta: /^\/api\/admin\/comunidad\/(\d+)\/fijar$/, accion: "comunidad.fijar", texto: ({ cuerpo }) => (cuerpo?.fijada === false ? "Soltó una publicación fijada de la comunidad" : "Fijó arriba una publicación de la comunidad") },
  { metodo: "PATCH", ruta: /^\/api\/admin\/reports\/(\d+)$/, accion: "comunidad.denuncia", texto: ({ cuerpo }) => (cuerpo?.status === "descartada" ? "Descartó una denuncia" : "Resolvió una denuncia") },
  ...deLista("comunidad", "/api/cartelera/announcements", "cartelera_announcements", "el anuncio de la cartelera"),
  ...deLista("comunidad", "/api/small-groups", "small_groups", "el grupo", "name"),
  ...deLista("comunidad", "/api/prayer-activities", "prayer_activities", "la reunión de oración"),
  // ---- el sitio
  ...deLista("sitio", "/api/events", "events", "el evento"),
  {
    metodo: "PUT", ruta: /^\/api\/admin\/textos\/([\w-]+)$/, accion: "sitio.texto",
    texto: ({ cuerpo, r }) => {
      const clave = String(r?.clave ?? "");
      if (clave === "anuncio_general") return r?.quitado ? "Quitó el anuncio de la portada" : `Puso un anuncio en la portada: ${c(cuerpo?.titulo)}`;
      if (clave === "whatsapp_group_link") return r?.quitado ? "Quitó el enlace del grupo de WhatsApp" : "Cambió el enlace del grupo de WhatsApp";
      return `${r?.quitado ? "Volvió a dejar como siempre" : "Cambió"} un texto de la web: ${c(nombreDelTexto(clave))}`;
    },
  },
  ...deLista("sitio", "/api/ministry-regions", "ministry_regions", "la región", "name"),
  ...deLista("sitio", "/api/ministry-churches", "ministry_churches", "la iglesia", "name"),
  ...deLista("sitio", "/api/team-members", "team_members", "del equipo a", "name"),
  ...deLista("sitio", "/api/sermons", "sermons", "la prédica"),
  ...deLista("sitio", "/api/library-resources", "library_resources", "de la biblioteca"),
  { metodo: "POST", ruta: /^\/api\/admin\/backups$/, accion: "sitio.copia", texto: () => "Hizo una copia de seguridad" },
  // ---- la radio y el en vivo
  { metodo: "PATCH", ruta: /^\/api\/admin\/live-stream$/, accion: "radio.en-vivo", texto: ({ r }) => (r?.horario ? "Cambió el horario de la semana" : r?.isLive ? `Puso la web en vivo por ${PLATAFORMA[r.sourceType] ?? "otra plataforma"}${r.title ? `: ${c(r.title)}` : ""}` : "Dejó la web con la radio") },
  // ---- las finanzas
  { metodo: "POST", ruta: /^\/api\/admin\/finanzas\/entradas$/, accion: "finanzas.anotar", texto: ({ r }) => (r?.repetido ? null : "Anotó una ofrenda") },
  { metodo: "PATCH", ruta: /^\/api\/admin\/finanzas\/entradas\/(\d+)$/, accion: "finanzas.corregir", texto: () => "Corrigió una ofrenda" },
  { metodo: "POST", ruta: /^\/api\/admin\/finanzas\/entradas\/(\d+)\/confirmar$/, accion: "finanzas.confirmar", texto: () => "Confirmó una ofrenda anunciada" },
  { metodo: "DELETE", ruta: /^\/api\/admin\/finanzas\/entradas\/(\d+)$/, accion: "finanzas.borrar", texto: () => "Borró una ofrenda anotada" },
  { metodo: "POST", ruta: /^\/api\/admin\/finanzas\/gastos$/, accion: "finanzas.gasto", texto: ({ cuerpo, r }) => (r?.repetido ? null : `Anotó un gasto: ${c(cuerpo?.nombre)}`) },
  { metodo: "PATCH", ruta: /^\/api\/admin\/finanzas\/gastos\/(\d+)$/, accion: "finanzas.gasto.corregir", texto: ({ cuerpo }) => `Corrigió un gasto: ${c(cuerpo?.nombre)}` },
  { metodo: "DELETE", ruta: /^\/api\/admin\/finanzas\/gastos\/(\d+)$/, accion: "finanzas.gasto.borrar", texto: () => "Borró un gasto anotado" },
  { metodo: "POST", ruta: /^\/api\/admin\/finanzas\/suscripciones$/, accion: "finanzas.suscripcion", texto: ({ cuerpo }) => `Anotó un pago que se repite: ${c(cuerpo?.nombre)}` },
  { metodo: "PATCH", ruta: /^\/api\/admin\/finanzas\/suscripciones\/(\d+)$/, accion: "finanzas.suscripcion.cambiar", texto: ({ cuerpo }) => `Cambió un pago que se repite: ${c(cuerpo?.nombre)}` },
  { metodo: "DELETE", ruta: /^\/api\/admin\/finanzas\/suscripciones\/(\d+)$/, accion: "finanzas.suscripcion.borrar", antes: con("suscripciones", "concepto"), texto: ({ antes }) => `Borró un pago que se repite: ${c(antes.nombre)}` },
];

/** Rutas de /api/admin que cambian algo y no hace falta anotar: leer un mensaje, o lo que ya queda anotado en su lista. */
export const SIN_ANOTAR = ["/api/admin/messages/:id/toggle-read", "/api/admin/correos/whatsapp", "/api/admin/correos/reintentar"];

export function reglaDe(metodo: string, ruta: string): { regla: Regla; dato: string | undefined } | null {
  for (const regla of REGLAS) {
    const m = regla.metodo === metodo ? regla.ruta.exec(ruta) : null;
    if (m) return { regla, dato: m[1] };
  }
  return null;
}

/** La línea que queda anotada de un cambio, o null si no hay nada que decir. */
export function lineaDe(regla: Regla, { dato, yo, ...ctx }: Contexto & { dato?: string; yo: number }): { texto: string; persona: number | null } | null {
  const persona = regla.persona ? Number(dato) : ctx.antes.persona != null ? Number(ctx.antes.persona) : null;
  if (regla.deOtro && (persona == null || persona === yo)) return null;
  const texto = regla.texto(ctx);
  return texto ? { texto: texto.replace(/^(Creó|Cambió|Borró) del equipo a/, (_, v) => ({ Creó: "Sumó al equipo a", Cambió: "Cambió en el equipo a", Borró: "Quitó del equipo a" })[v as string]!).replace(/^Creó de la biblioteca/, "Subió a la biblioteca"), persona } : null;
}

/** Va antes de todas las rutas: anota lo que cambia quien administra, cuando el cambio salió bien. */
export async function anotarEnElHistorial(req: Request, res: Response, next: NextFunction) {
  if (req.method === "GET" || req.method === "HEAD" || !req.isAuthenticated?.() || !administraWeb(req.user!.role)) return next();
  const hallada = reglaDe(req.method, req.path);
  if (!hallada) return next();
  const { regla, dato } = hallada;
  const yo = req.user!.id;
  const antes: Antes = regla.antes ? await pool.query(regla.antes, [Number(dato)]).then((q) => q.rows[0] ?? {}, () => ({})) : {};
  let respuesta: unknown;
  const json = res.json.bind(res);
  res.json = (cuerpo: unknown) => {
    respuesta = cuerpo;
    return json(cuerpo);
  };
  res.on("finish", () => {
    if (res.statusCode >= 400) return;
    try {
      const linea = lineaDe(regla, { antes, cuerpo: req.body, r: respuesta, dato, yo });
      if (!linea) return;
      pool
        .query(`INSERT INTO audit_log (user_id, action, entity_type, entity_id, details) VALUES ($1, $2, 'panel', $3, $4)`, [yo, regla.accion, linea.persona, JSON.stringify({ texto: linea.texto })])
        .catch((err) => console.error("[historial] anotar:", err));
    } catch (err) {
      console.error("[historial] describir:", err);
    }
  });
  next();
}

// ---------------------------------------------------------------- leerlo

/** Lo que se anotaba antes del 25-dic, sin frase: qué quería decir cada cosa y en qué grupo va. */
const DE_ANTES: Record<string, { grupo: GrupoHistorial; texto: (detalle: string) => string }> = {
  "teacher_profile.create": { grupo: "cursos", texto: () => "Envió su ficha ministerial" },
  "teacher_profile.approve": { grupo: "cursos", texto: () => "Aprobó una ficha ministerial" },
  "alliance_request.review_alliance": { grupo: "cuentas", texto: (d) => (d === "aprobada" ? "Aprobó una alianza" : d === "rechazada" ? "Rechazó una alianza" : "Revisó una alianza") },
  "church_permission.set_permission": { grupo: "cuentas", texto: () => "Cambió los permisos de una iglesia aliada" },
  "member_channeling.request_channeling": { grupo: "cuentas", texto: () => "Pidió recibir a un miembro en su iglesia" },
  "member_channeling.resolve_channeling": { grupo: "cuentas", texto: () => "Respondió el pedido de una iglesia para recibir a un miembro" },
};
const TIPOS_DE_ANTES = (g: GrupoHistorial) => [...new Set(Object.entries(DE_ANTES).filter(([, x]) => x.grupo === g).map(([k]) => k.split(".")[0]))];

type FilaHistorial = { id: number; action: string; entity_type: string; details: string | null; t: number; user_id: number | null; quien: string | null; foto: string | null; persona_id: number | null; persona: string | null };

export function leerFila(f: FilaHistorial): LineaHistorial | null {
  let detalle: { texto?: unknown; motivo?: unknown } = {};
  if (f.entity_type === "panel" || f.entity_type === "academia") {
    try {
      detalle = JSON.parse(f.details || "{}") ?? {};
    } catch {
      detalle = {};
    }
  }
  const viejo = DE_ANTES[`${f.entity_type}.${f.action}`];
  const grupo = f.entity_type === "academia" ? "academia" : f.entity_type === "panel" ? f.action.split(".")[0] : viejo?.grupo;
  let texto = typeof detalle.texto === "string" ? detalle.texto : viejo?.texto(f.details ?? "");
  if (!texto || !esGrupoHistorial(grupo)) return null;
  const persona = f.persona_id != null && f.persona ? { id: Number(f.persona_id), nombre: f.persona } : null;
  if (!persona) texto = texto.replace(`la cuenta de ${PERSONA}`, "una cuenta que ya no existe").replace(PERSONA, "alguien que ya no tiene cuenta");
  return {
    id: Number(f.id), cuando: new Date(Number(f.t) * 1000).toISOString(), grupo, texto, motivo: typeof detalle.motivo === "string" && detalle.motivo ? detalle.motivo : null,
    quien: f.user_id != null ? { id: Number(f.user_id), nombre: f.quien || "Alguien", foto: f.foto } : null, persona,
  };
}

const NOMBRE = (t: string) => `COALESCE(NULLIF(${t}.display_name, ''), ${t}.username)`;
const LLANO = (x: string) => `translate(lower(${x}), 'áéíóúüñ', 'aeiouun')`;
const DE_A = 40;

async function leerHistorial(filtro: { antes?: number; grupo?: GrupoHistorial; quien?: number; texto?: string; academia: boolean }): Promise<Historial> {
  const valores: unknown[] = [];
  const p = (v: unknown) => `$${valores.push(v)}`;
  const donde: string[] = [];
  if (!filtro.academia) donde.push(`l.entity_type <> 'academia'`);
  if (filtro.antes) donde.push(`l.id < ${p(filtro.antes)}`);
  if (filtro.quien) donde.push(`l.user_id = ${p(filtro.quien)}`);
  if (filtro.grupo === "academia") donde.push(`l.entity_type = 'academia'`);
  else if (filtro.grupo) donde.push(`((l.entity_type = 'panel' AND l.action LIKE ${p(`${filtro.grupo}.%`)}) OR l.entity_type = ANY(${p(TIPOS_DE_ANTES(filtro.grupo))}::text[]))`);
  if (filtro.texto) {
    const t = p(`%${filtro.texto.replace(/[\\%_]/g, "\\$&")}%`);
    donde.push(`(${LLANO("l.details")} LIKE ${LLANO(t)} OR ${LLANO(NOMBRE("u"))} LIKE ${LLANO(t)} OR ${LLANO(NOMBRE("x"))} LIKE ${LLANO(t)})`);
  }
  const { rows } = await pool.query(
    `SELECT l.id, l.action, l.entity_type, l.details, EXTRACT(EPOCH FROM (l.created_at AT TIME ZONE current_setting('TimeZone')))::float8 AS t,
            l.user_id, ${NOMBRE("u")} AS quien, u.avatar_url AS foto, x.id AS persona_id, ${NOMBRE("x")} AS persona
       FROM audit_log l
       LEFT JOIN users u ON u.id = l.user_id
       LEFT JOIN users x ON x.id = l.entity_id AND l.entity_type IN ('panel', 'academia')
      ${donde.length ? `WHERE ${donde.join(" AND ")}` : ""}
      ORDER BY l.id DESC LIMIT ${DE_A + 1}`,
    valores,
  );
  const quienes = filtro.antes
    ? []
    : (await pool.query(`SELECT l.user_id AS id, ${NOMBRE("u")} AS nombre, count(*)::int AS veces FROM audit_log l JOIN users u ON u.id = l.user_id ${filtro.academia ? "" : "WHERE l.entity_type <> 'academia'"} GROUP BY 1, 2 ORDER BY 3 DESC LIMIT 30`)).rows;
  return {
    lineas: (rows as FilaHistorial[]).slice(0, DE_A).map(leerFila).filter((l): l is LineaHistorial => !!l),
    siguiente: rows.length > DE_A ? Number(rows[DE_A - 1].id) : null,
    quienes: quienes.map((q: any) => ({ id: Number(q.id), nombre: String(q.nombre), veces: Number(q.veces) })),
  };
}

export function registerHistorialRoutes(app: Express) {
  app.get("/api/admin/historial", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || req.user!.pendienteRevision || !administraWeb(req.user!.role)) return res.sendStatus(403);
    try {
      const { antes, grupo, quien, q } = req.query;
      const datos = await leerHistorial({
        antes: Number(antes) || undefined,
        grupo: esGrupoHistorial(grupo) ? grupo : undefined,
        quien: Number(quien) || undefined,
        texto: typeof q === "string" ? q.trim().slice(0, 80) : undefined,
        // las decisiones de la academia las ve quien la administra, como en su panel
        academia: rolAcademia(req.user!.role) === "direccion",
      });
      res.setHeader("Cache-Control", "no-store");
      res.json(datos);
    } catch (err) {
      console.error("[historial] leer:", err);
      res.status(500).json({ message: "No se pudo cargar el historial. Prueba otra vez." });
    }
  });
}
