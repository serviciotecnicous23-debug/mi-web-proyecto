/**
 * Las cuentas que la Administración todavía no aprobó (`users.pendiente_revision`).
 *
 * Pedido de Luis (24-dic-2026): quien se registra entra al momento, se inscribe en la academia y estudia, «pero no
 * ninguna función extra sin aprobación», sea cual sea la clasificación que haya pedido. Antes, quien se registraba como
 * maestro recibía en el acto el panel de maestro y los datos de los alumnos. Hay dos capas:
 *
 *  1. `cuentaEfectiva`: en cada petición, una cuenta en revisión cuenta como miembro (nunca con el rol que pidió) y con
 *     `isActive: false`. En la base, `is_active` quiere decir «puede entrar»; en `req.user` y en lo que recibe el
 *     navegador, `isActive` quiere decir «aprobada, con todas las funciones». Así la comprobación de siempre
 *     (`if (!req.user!.isActive) …`) la frena sola, también en el código que se escriba después.
 *  2. `limiteEnRevision`: todo lo que escribe algo (POST, PUT, PATCH y DELETE) está cerrado para una cuenta en revisión,
 *     salvo lo que diga PERMITIDO_EN_REVISION: su cuenta, la academia con su cuaderno y lo que hace un visitante.
 *
 * Lo que lee el rol directo de la base (los avisos a la administración, la búsqueda de personas) pide además
 * `NOT pendiente_revision`. La lista de lo permitido la vigila server/cuenta-en-revision.test.ts.
 */
import type { NextFunction, Request, Response } from "express";

/** Los roles que una persona puede pedir al registrarse. Los demás solo los da la Administración. */
export const ROLES_AL_REGISTRARSE = ["miembro", "usuario", "obrero"] as const;

/** Los roles que la Administración puede dar a una cuenta. */
export const ROLES_VALIDOS = ["director", "staff_global", "admin_iglesia", "maestro_ministerio", "maestro_iglesia", "miembro", "usuario", "admin", "obrero"] as const;

type CuentaMinima = { role: string; isActive: boolean; pendienteRevision?: boolean | null };

/**
 * La cuenta con la que la web trata a una persona. Una cuenta aprobada (o desactivada) queda igual. Una en revisión pasa
 * a ser miembro (o usuario, si eso pidió) y sin las funciones de una cuenta aprobada; el rol que pidió viaja aparte.
 */
export function cuentaEfectiva<T extends CuentaMinima>(u: T): T & { rolSolicitado?: string } {
  if (!u.pendienteRevision) return u;
  return { ...u, rolSolicitado: u.role, role: u.role === "usuario" ? "usuario" : "miembro", isActive: false };
}

/** ¿La Administración la desactivó? (Una cuenta en revisión no está desactivada: solo le falta la aprobación.) */
export function estaDesactivada(u: { isActive?: boolean | null; pendienteRevision?: boolean | null } | null | undefined): boolean {
  return !!u && !u.isActive && !u.pendienteRevision;
}

export const MENSAJE_EN_REVISION =
  "Tu cuenta está en revisión. Ya puedes estudiar en la academia; esto se abre cuando la Administración apruebe tu cuenta.";

type Permiso = { ruta: RegExp; porque: string; soloSi?: (carpeta: string) => boolean };

/** Lo que una cuenta en revisión sí puede escribir. Todo lo demás espera la aprobación. */
export const PERMITIDO_EN_REVISION: readonly Permiso[] = [
  { ruta: /^\/api\/(login|register|logout|forgot-password|reset-password|verify-email|resend-verification|resend-my-verification)$/, porque: "entrar, salir y su contraseña" },
  { ruta: /^\/api\/account\/delete$/, porque: "eliminar su cuenta" },
  { ruta: /^\/api\/users\/(change-password|\d+)$/, porque: "su perfil (la ruta solo deja cambiar el propio)" },
  { ruta: /^\/api\/upload\/avatar$/, porque: "su foto de perfil" },
  { ruta: /^\/api\/email-preferences$/, porque: "qué correos recibe" },
  { ruta: /^\/api\/correos\/baja\//, porque: "dejar de recibir recordatorios, desde el enlace del correo" },
  { ruta: /^\/api\/push\/(subscribe|unsubscribe)$/, porque: "los avisos en su teléfono" },
  { ruta: /^\/api\/notifications\/(\d+\/read|read-all)$/, porque: "marcar sus avisos como leídos" },
  { ruta: /^\/api\/messages\/\d+\/read$/, porque: "leer lo que le escriben" },
  { ruta: /^\/api\/messages$/, porque: "contestarle a la Administración cuando ella le escribió primero (a nadie más: lo comprueba server/chat.ts)" },
  { ruta: /^\/api\/bloqueos(\/\d+)?$/, porque: "bloquear a quien la molesta" },
  // la academia, que es para lo que entra: inscribirse, estudiar, practicar, los exámenes, su cuaderno y la foto del carné
  { ruta: /^\/api\/academia\//, porque: "la academia (el seguimiento pide su rol)" },
  { ruta: /^\/api\/cuaderno\//, porque: "su cuaderno de estudio" },
  { ruta: /^\/api\/upload\/file$/, porque: "la foto de su carné", soloSi: (carpeta) => carpeta === "academia" },
  // lo mismo que un visitante, o que no le da ninguna función
  { ruta: /^\/api\/contact$/, porque: "escribir al ministerio" },
  { ruta: /^\/api\/visita(\/rato)?$/, porque: "contar que abrió una página y cuánto tiempo está (server/visitas.ts)" },
  { ruta: /^\/api\/fallos$/, porque: "que la página avise si algo se rompió (server/fallos.ts)" },
  { ruta: /^\/api\/app\/mia$/, porque: "anotarse para probar la aplicación del teléfono" },
  { ruta: /^\/api\/link-previews$/, porque: "ver la vista previa de un enlace (solo lee)" },
  { ruta: /^\/api\/reports$/, porque: "denunciar un contenido" },
  { ruta: /^\/api\/(donations|stripe)\//, porque: "dar una ofrenda" },
  { ruta: /^\/api\/alliance-requests$/, porque: "la solicitud de una iglesia" },
  { ruta: /^\/api\/member-channeling$/, porque: "pedir que lo conecten con una iglesia" },
  { ruta: /^\/api\/teacher-profiles$/, porque: "la ficha ministerial, que la Administración mira para aprobarlo" },
  { ruta: /^\/api\/events\/\d+\/rsvp$/, porque: "avisar que va a un evento" },
  { ruta: /^\/api\/prayer-activities\/\d+\/attend$/, porque: "avisar que va a orar" },
  { ruta: /^\/api\/live-room\/[^/]+\/[^/]+\/(join|leave)$/, porque: "ver la transmisión en vivo" },
  { ruta: /^\/api\/sermons\/\d+\/notes$/, porque: "sus apuntes de un sermón" },
  { ruta: /^\/api\/juegos\//, porque: "guardar su partida de los juegos de una persona" },
  { ruta: /^\/api\/sabio\/columnas\//, porque: "la historia de «¿Quién es sabio?», que también juega un visitante" },
];

/** Lo que solo lee, pero sirve para tratar con los demás miembros. */
const LECTURA_CERRADA: readonly RegExp[] = [/^\/api\/friends\/search$/];

/** ¿Una cuenta en revisión puede hacer esto? */
export function permitidoEnRevision(metodo: string, ruta: string, carpeta = ""): boolean {
  const m = metodo.toUpperCase();
  if (m === "GET" || m === "HEAD" || m === "OPTIONS") return !LECTURA_CERRADA.some((r) => r.test(ruta));
  const permiso = PERMITIDO_EN_REVISION.find((p) => p.ruta.test(ruta));
  if (permiso) return permiso.soloSi ? permiso.soloSi(carpeta) : true;
  // borrar lo suyo siempre se puede (cada ruta comprueba de quién es, y las de administración piden su rol)
  return m === "DELETE" && !/^\/api\/(admin|jerusalen|agent)\//.test(ruta);
}

/** El límite de una cuenta en revisión, delante de todas las rutas (después de cargar la sesión). */
export function limiteEnRevision(req: Request, res: Response, next: NextFunction) {
  const u = req.user as { pendienteRevision?: boolean | null } | undefined;
  if (!u?.pendienteRevision) return next();
  // como las rutas de Express: sin distinguir mayúsculas ni la barra del final
  const ruta = req.path.toLowerCase().replace(/\/+$/, "");
  if (!ruta.startsWith("/api/")) return next();
  const carpeta = typeof req.query.carpeta === "string" ? req.query.carpeta : "";
  if (permitidoEnRevision(req.method, ruta, carpeta)) return next();
  res.status(403).json({ message: MENSAJE_EN_REVISION, codigo: "en-revision" });
}

/** Lo que hace falta de un pool de pg (así se prueba sin base de datos). */
type Consulta = { query: (texto: string, valores: unknown[]) => Promise<{ rowCount?: number | null }> };

/**
 * Las cuentas en revisión con un rol que no se puede pedir al registrarse lo recibieron de la Administración: elegirles
 * el rol fue aprobarlas. Corre en cada arranque para que nadie que ya sirve pierda sus funciones.
 */
export async function aprobarCuentasConRolDado(db: Consulta): Promise<number> {
  const r = await db.query(`UPDATE "users" SET pendiente_revision = false WHERE pendiente_revision AND role <> ALL($1::text[])`, [[...ROLES_AL_REGISTRARSE]]);
  return r.rowCount ?? 0;
}
