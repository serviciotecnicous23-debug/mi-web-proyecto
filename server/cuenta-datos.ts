// (26-dic) Lo que cada persona puede cambiar de su propia cuenta desde «Mi perfil» y cómo se revisa (lo usan
// PATCH /api/users/:id y el registro, en server/routes.ts).
// - La iglesia (churchId), el tipo de miembro y la foto tienen sus propios caminos (pedir unirse a una iglesia,
//   POST /api/upload/avatar). Antes el perfil los aceptaba, y con eso un administrador de iglesia se pasaba a otra
//   iglesia y la manejaba, o un maestro de iglesia veía los alumnos de otra. Ahora se ignoran sin error: una versión
//   vieja de la página, guardada en un teléfono, todavía podría mandarlos.
// - Solo se revisa lo que cambia: así una cuenta vieja (un usuario corto, un país sin tilde) se sigue pudiendo guardar.
// - El nombre de usuario nuevo no lleva @: la entrada busca primero por usuario, y un usuario igual al correo de otra
//   persona le impedía a ella entrar con su correo. Las cuentas viejas cuyo usuario es su correo lo conservan.
// - (27-dic) La lista de los campos y sus topes vive en shared/perfil-campos.ts, y la forma del correo en shared/alias.ts:
//   la ventana «Mis datos» usa las mismas, así no puede mandar un campo que aquí se ignora ni dejar escribir de más.
import { PARECE_CORREO } from "@shared/alias";
import { CAMPOS_DEL_PERFIL, FALTA_EL_NOMBRE, TOPES, type CampoDelPerfil } from "@shared/perfil-campos";

export { CAMPOS_DEL_PERFIL, TOPES, type CampoDelPerfil };

export type Problema = { estado: 400 | 409; campo: string; message: string; sugerencia?: string };

const esCampoDelPerfil = (campo: string): campo is CampoDelPerfil => (CAMPOS_DEL_PERFIL as readonly string[]).includes(campo);
const comoTexto = (v: unknown) => (v === null || v === undefined ? "" : String(v));

/**
 * De lo que pidió cambiar, lo que de verdad cambia. A quien no es la Administración solo se le toman los campos del
 * perfil. El usuario y el correo se guardan sin espacios a los lados.
 */
export function cambiosDelPerfil(antes: Record<string, unknown>, pedidos: Record<string, unknown>, administracion: boolean): Record<string, unknown> {
  const cambios: Record<string, unknown> = {};
  for (const [campo, valor] of Object.entries(pedidos)) {
    if (valor === undefined) continue;
    if (!administracion && !esCampoDelPerfil(campo)) continue;
    const limpio = typeof valor === "string" && (campo === "username" || campo === "email") ? valor.trim() : valor;
    const viejo = antes[campo];
    const igual = typeof limpio === "string" || limpio === null ? comoTexto(limpio) === comoTexto(viejo) : limpio === viejo;
    if (!igual) cambios[campo] = limpio;
  }
  return cambios;
}

/** El nombre de usuario nuevo: de 3 a 40 letras, sin espacios y sin @. Devuelve qué tiene mal, o null. */
export function problemaDeUsuario(usuario: string): string | null {
  if (usuario.length < 3) return "El nombre de usuario lleva al menos 3 letras.";
  if (usuario.length > TOPES.username) return "El nombre de usuario lleva hasta 40 letras.";
  if (/\s/.test(usuario)) return "El nombre de usuario va sin espacios.";
  if (usuario.includes("@")) return "El nombre de usuario no lleva @. Tu correo va en su propio lugar.";
  return null;
}

/**
 * Revisa la forma de lo que cambia (largo, nombre, usuario y correo). Lo que depende de la base (usuario ocupado) va
 * aparte. (27-dic) El nombre no se puede vaciar, ni dejar con solo espacios: es lo que ven los demás. Como lo demás, solo
 * se revisa si cambia: así no se le corta nada a la Administración cuando cambia otro dato de una cuenta vieja sin
 * nombre. A la persona, la ventana «Mis datos» le pide el nombre antes de guardar.
 */
export function revisarCambios(cambios: Record<string, unknown>, antes: Record<string, unknown>): Problema | null {
  for (const campo of CAMPOS_DEL_PERFIL) {
    const v = cambios[campo];
    if (typeof v === "string" && v.length > TOPES[campo]) {
      return { estado: 400, campo, message: `Es demasiado largo: hasta ${TOPES[campo]} letras.` };
    }
  }
  if ("displayName" in cambios && !comoTexto(cambios.displayName).trim()) {
    return { estado: 400, campo: "displayName", message: FALTA_EL_NOMBRE };
  }
  if ("username" in cambios) {
    const problema = problemaDeUsuario(comoTexto(cambios.username));
    if (problema) return { estado: 400, campo: "username", message: problema };
  }
  if ("email" in cambios) {
    const correo = comoTexto(cambios.email);
    if (!correo) {
      if (comoTexto(antes.email).trim()) return { estado: 400, campo: "email", message: "Tu correo sirve para recuperar tu contraseña: no lo dejes vacío." };
    } else if (!PARECE_CORREO.test(correo)) {
      return { estado: 400, campo: "email", message: "Ese correo no parece válido. Revísalo." };
    }
  }
  return null;
}

/** ¿Es la misma dirección? Sin mirar mayúsculas ni espacios a los lados. */
export const mismoCorreo = (a?: string | null, b?: string | null): boolean => (a ?? "").trim().toLowerCase() === (b ?? "").trim().toLowerCase();

/** Con cuáles cuentas se prueba la contraseña, y en qué orden: primero las activas y, entre ellas, la del usuario escrito. */
export function enOrdenParaEntrar<T extends { id: number; isActive: boolean }>(porUsuario: T | undefined, porCorreo: T[]): T[] {
  const todas = porUsuario ? [porUsuario, ...porCorreo.filter((u) => u.id !== porUsuario.id)] : [...porCorreo];
  return todas.sort((a, b) => Number(b.isActive) - Number(a.isActive));
}

/** De lo que la persona quería, la base para proponerle un usuario libre: sin el correo, sin espacios y sin el número final. */
export function baseDeUsuario(deseado: string): string {
  const base = deseado.trim().split("@")[0].replace(/\s+/g, "").replace(/[\d._-]+$/, "").slice(0, 24);
  return base.length >= 2 ? base : "usuario";
}

/**
 * Un nombre de usuario libre parecido al que se quería: la base sola si sirve y es otra (de «rosa maria», «rosamaria»),
 * o la base con un número (2, 3, 4 y luego al azar).
 */
export async function usuarioLibre(deseado: string, ocupado: (usuario: string) => Promise<boolean>, azar: () => number): Promise<string | undefined> {
  const base = baseDeUsuario(deseado);
  if (base !== deseado.trim() && !problemaDeUsuario(base) && !(await ocupado(base))) return base;
  for (let i = 0; i < 6; i++) {
    const propuesta = `${base}${i < 3 ? 2 + i : azar()}`;
    if (!(await ocupado(propuesta))) return propuesta;
  }
  return undefined;
}
