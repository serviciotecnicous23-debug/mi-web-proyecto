/**
 * Las visitas de la web (25-dic-2026, pedido de Luis: más datos en el panel de administración), contadas sin guardar
 * de quién son: el servidor solo suma cuántas personas entraron cada día a cada parte.
 *
 * Para no contar dos veces a la misma persona, la marca del día queda en su propio navegador (`contarVisita`): al
 * servidor solo llega «es la primera vez de hoy», nunca un identificador. De quien tiene cuenta se guardan, aparte, los
 * días en que entró y cuánto tiempo estuvo (shared/ratos.ts): lo ve la Administración, para saber a quién le hace falta
 * una mano.
 */

/** Las partes de la web que se cuentan, con el nombre que ve la Administración. */
export const PARTES_WEB = {
  inicio: "Portada",
  academia: "Academia",
  radio: "Radio",
  biblioteca: "Biblia y biblioteca",
  comunidad: "Comunidad",
  oracion: "Oración",
  eventos: "Eventos y calendario",
  cursos: "Cursos",
  juegos: "Juegos",
  "en-vivo": "En vivo",
  sermones: "Sermones",
  iglesias: "Iglesias y regiones",
  ministerio: "Conocer el ministerio",
  entrar: "Entrar y registrarse",
  perfil: "Su perfil",
} as const;
export type ParteWeb = keyof typeof PARTES_WEB;
export const esParteWeb = (v: unknown): v is ParteWeb => typeof v === "string" && Object.prototype.hasOwnProperty.call(PARTES_WEB, v);

const PARTE_DE_RUTA: Record<string, ParteWeb> = {
  "": "inicio",
  academia: "academia",
  radio: "radio",
  biblioteca: "biblioteca",
  comunidad: "comunidad", mensajes: "comunidad", amigos: "comunidad", grupos: "comunidad",
  oracion: "oracion",
  eventos: "eventos", calendario: "eventos",
  capacitaciones: "cursos", "mis-capacitaciones": "cursos", aula: "cursos", certificados: "cursos",
  juegos: "juegos",
  "en-vivo": "en-vivo",
  sermones: "sermones",
  iglesias: "iglesias", regiones: "iglesias", "buscar-iglesia": "iglesias", alianza: "iglesias",
  historia: "ministerio", equipo: "ministerio", contacto: "ministerio", bienvenida: "ministerio", aplicacion: "ministerio", privacidad: "ministerio", terminos: "ministerio", "eliminar-cuenta": "ministerio",
  login: "entrar", registro: "entrar", "forgot-password": "entrar", "reset-password": "entrar", "verificar-email": "entrar",
  perfil: "perfil", "ficha-ministerial": "perfil",
};

/** La parte de la web a la que pertenece una dirección. Los paneles, lo que no existe y «Más» (es el menú: se cuenta a donde lleva) no se cuentan. */
export function parteDe(ruta: string): ParteWeb | null {
  const primera = ruta.split(/[?#]/)[0].replace(/^\/+/, "").split("/")[0].toLowerCase();
  return Object.prototype.hasOwnProperty.call(PARTE_DE_RUTA, primera) ? PARTE_DE_RUTA[primera] : null;
}

/** Los paneles no suman visitas de la web, pero quien trabaja en ellos también entró hoy: se anota su día y nada más. */
export const EN_UN_PANEL = "panel";
const PANELES = new Set(["admin", "cabina", "finanzas", "maestro", "mi-iglesia", "planillas", "reportes"]);
/** Lo que se avisa al abrir una dirección: su parte de la web, que es un panel, o nada. */
export function avisoDe(ruta: string): ParteWeb | typeof EN_UN_PANEL | null {
  return parteDe(ruta) ?? (PANELES.has(ruta.split(/[?#]/)[0].replace(/^\/+/, "").split("/")[0].toLowerCase()) ? EN_UN_PANEL : null);
}

/** Lo que recuerda el navegador: el día y las partes que ya se contaron hoy. */
export type MarcaVisita = { dia: string; partes: ParteWeb[] };

/** El día de la sede (Texas), en AAAA-MM-DD: con él se cuentan las visitas. */
export const diaDeLaSede = (d = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** Lee la marca guardada; si está dañada, es como si no hubiera. */
export function leerMarca(texto: string | null | undefined): MarcaVisita | null {
  if (!texto) return null;
  try {
    const m = JSON.parse(texto) as Partial<MarcaVisita>;
    if (typeof m.dia !== "string" || !Array.isArray(m.partes)) return null;
    return { dia: m.dia, partes: m.partes.filter(esParteWeb) };
  } catch {
    return null;
  }
}

/** Abrir una página: si es la primera del día, si es la primera de esa parte, y la marca que queda. */
export function contarVisita(marca: MarcaVisita | null, dia: string, parte: ParteWeb): { marca: MarcaVisita; nueva: boolean; nuevaParte: boolean } {
  const deHoy = marca?.dia === dia ? marca : null;
  const nuevaParte = !deHoy?.partes.includes(parte);
  return { marca: { dia, partes: nuevaParte ? [...(deHoy?.partes ?? []), parte] : deHoy!.partes }, nueva: !deHoy, nuevaParte };
}
