/**
 * De dónde llega alguien a la web (pedido de Luis del 26-dic-2026: «para saber de dónde provino el origen de cada perfil»,
 * mientras se difunde por las redes). Al abrir la primera página, el navegador mira la dirección (las marcas que ponen los
 * anuncios: utm_source, fbclid, ttclid, gclid) y la página de donde venía, y guarda solo de qué red o anuncio fue
 * (client/src/lib/de-donde-viene.ts). Al crear la cuenta lo manda, y la Administración lo ve en Miembros como «cómo llegó»
 * (shared/miembros-origen.ts). No guarda quién es ni qué hizo: solo la red, si fue un anuncio y el nombre de la campaña.
 *
 * No importa nada: va con la primera pantalla de la portada.
 */

export const FUENTES = ["facebook", "instagram", "tiktok", "youtube", "whatsapp", "google", "x", "radio", "otra-web"] as const;
export type Fuente = (typeof FUENTES)[number];
/** Por dónde llegó: la red o la página, si fue un anuncio y el nombre de la campaña (utm_campaign). */
export type Llegada = { fuente: Fuente; anuncio: boolean; campana: string | null };

/** Lo que pone el anuncio en `utm_source` (o `utm_medium`): «fb», «ig», «facebook_ads»… */
const POR_NOMBRE: readonly [RegExp, Fuente][] = [
  [/^(fb|facebook|meta)/, "facebook"],
  [/^(ig|insta)/, "instagram"],
  [/^(tt|tiktok)/, "tiktok"],
  [/^(yt|youtube)/, "youtube"],
  [/^(wa|whatsapp)/, "whatsapp"],
  [/^(google|gads|adwords)/, "google"],
  [/^(x|twitter|tw)$/, "x"],
  [/^(radio|azuracast)/, "radio"],
];

/** La página de donde venía. */
const POR_SITIO: readonly [RegExp, Fuente][] = [
  [/(^|\.)(facebook\.com|fb\.com|fb\.me|messenger\.com)$/, "facebook"],
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "youtube"],
  [/(^|\.)(whatsapp\.com|wa\.me)$/, "whatsapp"],
  [/^google\.[a-z.]{2,6}$/, "google"],
  [/(^|\.)(t\.co|x\.com|twitter\.com)$/, "x"],
  // la radio del ministerio (y su dirección técnica de antes)
  [/^radio\.ministerioavivandoelfuego\.com$|(^|\.)sslip\.io$/, "radio"],
  // las aplicaciones de Android dicen su paquete: android-app://com.instagram.android
  [/^com\.facebook\.(katana|lite|orca)$/, "facebook"],
  [/^com\.instagram\.(android|lite)$/, "instagram"],
  [/^com\.(zhiliaoapp\.musically|ss\.android\.ugc\.trill)/, "tiktok"],
  [/^com\.google\.android\.youtube$/, "youtube"],
  [/^com\.whatsapp(\.w4b)?$/, "whatsapp"],
];
/** Páginas de las que se vuelve sin haber llegado por ellas: los pagos de las ofrendas. */
const DE_PASO = /(^|\.)(stripe\.com|paypal\.com)$/;

/** `utm_medium` de lo que se paga: «cpc», «paid_social», «ads»… */
const PAGADO = /^(cpc|ppc|cpm|paid|ads?$|ads?[_-]|paid[_-]?social|social[_-]?paid|display|anuncio)/;

/** El nombre de la campaña, sin nada raro y corto; o nada. */
export function limpiarCampana(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.replace(/[^\p{L}\p{N} _.\-]+/gu, " ").replace(/[_\s]+/g, " ").trim().slice(0, 60).trim();
  return t || null;
}

const sitioDe = (direccion: string): string => {
  try {
    return new URL(direccion).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
};

/**
 * De dónde llegó, con la dirección de la página que abrió, la página de donde venía (`document.referrer`) y el sitio de esta
 * web. Nada si llegó directo, desde la misma web o no se sabe. Primero lo que dice el anuncio (utm_source), después la página
 * de donde venía y, al final, la marca de clic de cada red (fbclid lo ponen Facebook e Instagram, también sin anuncio).
 */
export function deDondeViene(direccion: string, deDonde: string, propio: string): Llegada | null {
  let q: URLSearchParams;
  try {
    q = new URL(direccion).searchParams;
  } catch {
    return null;
  }
  const casa = propio.toLowerCase().replace(/^www\./, "");
  const nombre = (q.get("utm_source") || "").trim().toLowerCase();
  const medio = (q.get("utm_medium") || "").trim().toLowerCase();
  const sitio = sitioDe(deDonde);
  const porSitio = sitio ? POR_SITIO.find(([re]) => re.test(sitio))?.[1] : undefined;
  // la misma web (o su página de prueba) no cuenta como llegada
  const deFuera = !!sitio && !porSitio && sitio !== casa && !sitio.endsWith(`.${casa}`) && !DE_PASO.test(sitio) && !/^(localhost|127\.|\[::1\])|\.localhost$/.test(sitio);

  let fuente: Fuente | undefined = nombre ? POR_NOMBRE.find(([re]) => re.test(nombre))?.[1] ?? POR_NOMBRE.find(([re]) => re.test(medio))?.[1] ?? "otra-web" : undefined;
  // los enlaces de la radio a la web (el botón «Ministerio» de su página y la aplicación de la radio)
  if (!fuente && (q.get("desde") === "radio" || q.get("source") === "radio-app")) fuente = "radio";
  fuente ??= porSitio;
  if (!fuente && q.has("fbclid")) fuente = "facebook";
  if (!fuente && q.has("ttclid")) fuente = "tiktok";
  if (!fuente && (q.has("gclid") || q.has("gbraid") || q.has("wbraid"))) fuente = "google";
  if (!fuente && deFuera) fuente = "otra-web";
  if (!fuente) return null;
  const anuncio = PAGADO.test(medio) || q.has("ttclid") || q.has("gclid") || q.has("gbraid") || q.has("wbraid");
  return { fuente, anuncio, campana: limpiarCampana(q.get("utm_campaign")) };
}

/** Lo que mandó el navegador al crear la cuenta, revisado; o nada si no sirve. */
export function leerLlegada(cuerpo: unknown): Llegada | null {
  if (!cuerpo || typeof cuerpo !== "object") return null;
  const c = cuerpo as Record<string, unknown>;
  if (typeof c.fuente !== "string" || !(FUENTES as readonly string[]).includes(c.fuente)) return null;
  return { fuente: c.fuente as Fuente, anuncio: c.anuncio === true, campana: limpiarCampana(c.campana) };
}
