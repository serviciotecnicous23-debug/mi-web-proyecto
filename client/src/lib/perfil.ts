// «Mi perfil» (26-dic-2026): las cuentas que hace la pantalla, sin React, para probarlas solas (perfil.test.ts). Cada
// línea es una frase entera, para que el traductor la encuentre (docs/idiomas.md).
import { aliasPublico, pareceCorreo } from "@shared/alias";
import { withAccents } from "@shared/labels";
import { CAMPOS_DEL_PERFIL, TOPES, type CampoDelPerfil } from "@shared/perfil-campos";

/** Lo que la pantalla lee de la cuenta propia (GET /api/user). */
export type CuentaPropia = {
  id: number;
  username: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  role: string;
  /** Aprobada y con todas las funciones (una cuenta en revisión llega con false). */
  isActive: boolean;
  pendienteRevision?: boolean | null;
  /** El rol que pidió al registrarse, mientras la cuenta está en revisión. */
  rolSolicitado?: string;
  email?: string | null;
  emailVerified?: boolean | null;
  phone?: string | null;
  country?: string | null;
  cargo?: string | null;
  bio?: string | null;
  churchId?: number | null;
  facebook?: string | null;
  instagram?: string | null;
  youtube?: string | null;
  tiktok?: string | null;
  twitter?: string | null;
  website?: string | null;
};

/**
 * Los campos de «Mis datos» y sus topes: los mismos que el servidor deja cambiar a quien no es la Administración, de la
 * misma lista (shared/perfil-campos.ts).
 */
export { CAMPOS_DEL_PERFIL, TOPES, type CampoDelPerfil };
export type DatosDelPerfil = Record<CampoDelPerfil, string>;

/** El formulario lleno con lo que ya tiene la cuenta (lo vacío queda como texto vacío). */
export function datosDe(u: Partial<Record<CampoDelPerfil, string | null | undefined>>): DatosDelPerfil {
  return Object.fromEntries(CAMPOS_DEL_PERFIL.map((c) => [c, u[c] ?? ""])) as DatosDelPerfil;
}

/**
 * Solo lo que cambió, sin espacios al principio ni al final. El servidor revisa solo lo que cambia: así un dato viejo
 * que hoy no pasaría (un usuario corto, un país sin tilde) se puede volver a guardar mientras no se toque.
 */
export function cambiosDelFormulario(antes: DatosDelPerfil, ahora: DatosDelPerfil): Partial<DatosDelPerfil> {
  const cambios: Partial<DatosDelPerfil> = {};
  for (const c of CAMPOS_DEL_PERFIL) {
    const nuevo = (ahora[c] ?? "").trim();
    if (nuevo !== (antes[c] ?? "").trim()) cambios[c] = nuevo;
  }
  return cambios;
}

/**
 * Cómo te ven los demás junto a lo que publicas en la Comunidad: el nombre, el @ (si tu usuario es un correo, ven un
 * alias: server/private-fields.ts), el cargo y el país.
 */
export function asiTeVen(u: { id: number; displayName?: string | null; username?: string | null; cargo?: string | null; country?: string | null }) {
  const usuario = (u.username ?? "").trim();
  const arroba = pareceCorreo(usuario) ? aliasPublico(u.displayName, u.id) : usuario;
  return { nombre: (u.displayName ?? "").trim() || arroba || "Miembro", arroba, cargo: withAccents(u.cargo), pais: withAccents(u.country) };
}

/** ¿Pidió entrar como maestro? Lo revisa la Administración junto con la cuenta. */
export const pidioSerMaestro = (u: Pick<CuentaPropia, "pendienteRevision" | "rolSolicitado">): boolean =>
  !!u.pendienteRevision && ["obrero", "maestro_ministerio", "maestro_iglesia"].includes(u.rolSolicitado ?? "");

export type LineaIglesia =
  | { estado: "suya"; nombre: string | null; enlace: "/mi-iglesia" }
  | { estado: "pedida"; nombre: string; enlace: "/mi-iglesia" }
  | { estado: "sin"; enlace: "/buscar-iglesia" };

/**
 * La fila de la iglesia: la suya (su nombre puede estar llegando), la que pidió y espera respuesta, o ninguna. A la
 * Administración sin iglesia no se le muestra. Una cuenta en revisión también puede pedir unirse (server/cuenta-en-revision.ts
 * le deja /api/member-channeling), así que ve su pedido o «Buscar una iglesia», como las demás.
 */
export function lineaDeIglesia(x: { churchId?: number | null; nombre?: string | null; pendiente?: string | null; administracion: boolean }): LineaIglesia | null {
  if (x.churchId) return { estado: "suya", nombre: x.nombre || null, enlace: "/mi-iglesia" };
  if (x.administracion) return null;
  if (x.pendiente) return { estado: "pedida", nombre: x.pendiente, enlace: "/mi-iglesia" };
  return { estado: "sin", enlace: "/buscar-iglesia" };
}

export const EN_REVISION_SE_ABRE = "Se abre cuando aprueben tu cuenta.";

/** «Mis clases en vivo»: cuántas tienes y cuántas esperan. Mientras carga dice «Cargando…», nunca que no tienes ninguna. */
export function resumenDeClases(x: { inscripciones?: { status?: string | null }[] | null; cargando: boolean; fallo?: boolean; enRevision: boolean }): string[] {
  if (x.enRevision) return ["Podrás anotarte cuando aprueben tu cuenta."];
  if (x.cargando) return ["Cargando…"];
  if (x.fallo || !x.inscripciones) return ["No se pudo cargar."];
  const cuantas = (estado: string) => x.inscripciones!.filter((e) => e.status === estado).length;
  const enCurso = cuantas("aprobado");
  const terminadas = cuantas("completado");
  const esperan = cuantas("solicitado");
  const partes: string[] = [];
  if (enCurso) partes.push(enCurso === 1 ? "1 clase en curso" : `${enCurso} clases en curso`);
  if (terminadas) partes.push(terminadas === 1 ? "1 terminada" : `${terminadas} terminadas`);
  if (esperan) partes.push(esperan === 1 ? "1 esperando aprobación" : `${esperan} esperando aprobación`);
  return partes.length ? partes : ["Mira las clases que hay y anótate."];
}

/** «Amigos»: cuántos tienes y quién te pidió amistad. */
export function resumenDeAmigos(x: { amigos?: number; piden?: number; cargando: boolean; fallo?: boolean; enRevision: boolean }): string[] {
  if (x.enRevision) return [EN_REVISION_SE_ABRE];
  if (x.cargando) return ["Cargando…"];
  if (x.fallo) return ["No se pudo cargar."];
  const amigos = x.amigos ?? 0;
  const piden = x.piden ?? 0;
  const partes = [amigos === 0 ? "Todavía no tienes amigos aquí" : amigos === 1 ? "1 amigo" : `${amigos} amigos`];
  if (piden) partes.push(piden === 1 ? "1 persona te pidió amistad" : `${piden} personas te pidieron amistad`);
  return partes;
}

/** «Grupos»: en cuántos estás. */
export function resumenDeGrupos(x: { grupos?: number; cargando: boolean; fallo?: boolean; enRevision: boolean }): string {
  if (x.enRevision) return EN_REVISION_SE_ABRE;
  if (x.cargando) return "Cargando…";
  if (x.fallo) return "No se pudo cargar.";
  const n = x.grupos ?? 0;
  return n === 0 ? "Mira los grupos que hay." : n === 1 ? "Estás en 1 grupo" : `Estás en ${n} grupos`;
}

export type EstadoTelefono = "en-la-app" | "cargando" | "sin-servidor" | "sin-navegador" | "sin-trabajador" | "bloqueado" | "activado" | "apagado";

/**
 * Los avisos en este teléfono (use-push-notifications). Dentro de la aplicación y sin avisos en el servidor no se
 * muestran. El permiso negado va primero: con él, una suscripción vieja ya no trae nada. `suscrito` es null mientras el
 * navegador todavía no dijo si está suscrito (así no asoma «Activar» a quien ya los tiene). `sinTrabajador`: el navegador
 * sí permite avisos, pero su trabajador de fondo no estuvo listo a tiempo (una primera visita con internet lento, o uno
 * que no se pudo instalar). No es un navegador sin avisos: no se le dice lo del iPhone, se le deja reintentar.
 */
export function estadoDelTelefono(x: { configurado?: boolean; enLaApp: boolean; soportado: boolean; sinTrabajador?: boolean; permiso: string; suscrito: boolean | null }): EstadoTelefono {
  if (x.enLaApp) return "en-la-app";
  if (x.configurado === undefined) return "cargando";
  if (!x.configurado) return "sin-servidor";
  if (!x.soportado) return "sin-navegador";
  if (x.permiso === "denied") return "bloqueado";
  if (x.suscrito === null) return x.sinTrabajador ? "sin-trabajador" : "cargando";
  return x.suscrito ? "activado" : "apagado";
}

/** Los enlaces viejos con pestañas (/perfil?tab=…): el de los correos abre «Avisos»; amigos y clases tienen su página. */
export function destinoDeTab(busqueda: string): "avisos" | "/amigos" | "/mis-capacitaciones" | null {
  const tab = new URLSearchParams(busqueda).get("tab");
  if (tab === "notificaciones") return "avisos";
  if (tab === "amigos") return "/amigos";
  if (tab === "capacitaciones") return "/mis-capacitaciones";
  return null;
}
