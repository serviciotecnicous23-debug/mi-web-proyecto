/**
 * La aplicación del ministerio, vista desde la web (26-dic-2026, pedido de Luis: «poner los iconos correspondientes dentro
 * de la página para que diga descarga nuestra aplicación y lo lleve directamente al enlace listo»;
 * docs/aplicacion-en-la-web.md). Aquí están sus tres estados, los enlaces de Google Play y las reglas de quién la prueba.
 *
 * Sin dependencias: lo carga el pie de todas las páginas. Lo usan también el panel (Sitio → Aplicación) y el servidor
 * (server/app-movil.ts).
 */

/** El nombre de la aplicación en Android (app-movil/capacitor.config.ts). No cambia nunca. */
export const PAQUETE_APP = "com.ministerioavivandoelfuego.app";
/** Su página en Google Play. La ve cualquiera cuando Google la publica; antes responde «no encontrada». */
export const ENLACE_TIENDA = `https://play.google.com/store/apps/details?id=${PAQUETE_APP}`;
/** Donde quien está en la lista de prueba acepta la invitación (solo le sirve a su correo de Google). */
export const ENLACE_PRUEBA = `https://play.google.com/apps/testing/${PAQUETE_APP}`;

/** La página de la web sobre la aplicación: cómo se instala en cada teléfono. */
export const RUTA_APP = "/aplicacion";
/** El enlace corto de los correos, WhatsApp y el código QR: en un Android, con la app publicada, va directo a Google Play. */
export const RUTA_DESCARGAR = "/descargar";
/** Los pasos para instalarla durante la prueba. Va en el correo «Ya puedes instalar» y se abre sin entrar con la cuenta. */
export const RUTA_INSTALAR = "/aplicacion?instalar=1";

/**
 * - apagada: la Administración la quitó; la web no la ofrece.
 * - prueba: Google pide que doce personas la prueben catorce días antes de publicarla; la web invita a probarla.
 * - publicada: está en Google Play para todos, y el botón lleva directo allí. La web lo nota sola (server/app-movil.ts).
 */
export const ESTADOS_APP = ["apagada", "prueba", "publicada"] as const;
export type EstadoApp = (typeof ESTADOS_APP)[number];
/** Mientras la Administración no elija otro. */
export const ESTADO_INICIAL: EstadoApp = "prueba";
export const leerEstadoApp = (v: unknown): EstadoApp | null => ((ESTADOS_APP as readonly unknown[]).includes(v) ? (v as EstadoApp) : null);

/** Lo que Google pide a una cuenta personal antes de dejar publicar: tantas personas, tantos días seguidos. */
export const PERSONAS_QUE_PIDE_GOOGLE = 12;
export const DIAS_QUE_PIDE_GOOGLE = 14;

export type Aparato = "android" | "iphone" | "computadora";
/** En qué se está viendo la web. El iPad se anuncia como una Mac: lo delata que se toca. */
export function aparatoDe(agente: string, toques = 0): Aparato {
  if (/android/i.test(agente)) return "android";
  if (/iphone|ipad|ipod/i.test(agente) || (/macintosh/i.test(agente) && toques > 1)) return "iphone";
  return "computadora";
}

/** ¿Es la propia aplicación? Firma su navegador con «AvivandoApp» (app-movil/capacitor.config.ts). */
export const esLaAplicacion = (agente: string | undefined | null): boolean => /\bAvivandoApp\b/.test(agente ?? "");

/** Adónde lleva «Descarga nuestra aplicación»: con la app publicada, en un Android, directo a Google Play; si no, a su página. */
export const destinoDeDescarga = (estado: EstadoApp, aparato: Aparato): string => (estado === "publicada" && aparato === "android" ? ENLACE_TIENDA : RUTA_APP);

// ---------------------------------------------------------------- quién la prueba

/** El correo de Google del teléfono, en minúsculas y sin espacios; null si no parece un correo. */
export function leerCorreoGoogle(v: unknown): string | null {
  const c = String(v ?? "").trim().toLowerCase();
  return c.length <= 254 && /^[^\s@,;<>()"'\\]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(c) ? c : null;
}

/** Errores de dedo de «gmail.com»: con uno, Google no encuentra la cuenta y la persona no puede instalarla. */
const CASI_GMAIL = /@(?:g[a-z]{0,2}m[a-z]{0,2}[il]{1,3}|gmaill|gemail|gnail|hmail|fmail)\.(?:com?|con|cm|om|comm|net|es|vom|xom)$/;
/** «ana@gmial.com» → «ana@gmail.com»; null si está bien escrito o es de otro servicio. */
export function quisoDecirGmail(correo: string): string | null {
  return !/@(gmail|googlemail)\.com$/.test(correo) && CASI_GMAIL.test(correo) ? correo.replace(/@.*$/, "@gmail.com") : null;
}

/** Lo que sabe la web de una persona y la aplicación. */
export type PruebaDePersona = "no" | "anotada" | "agregada";
/** GET /api/app/mia: el correo con que se anotó para probarla, si ya la agregaron en Google Play y si Google ya aprobó la prueba. */
export type MiPrueba = { correo: string | null; agregada: boolean; abierta: boolean };
/** Hacen falta las dos cosas: estar en la lista, y que Google haya aprobado la prueba. */
export const yaPuedeInstalarla = (m: Pick<MiPrueba, "agregada" | "abierta"> | null | undefined): boolean => !!m && m.agregada && m.abierta;

/** Una persona que la prueba, para el panel: la que está en la lista de la web y la que ya la abrió con su cuenta sin estar en ella. */
export type Probador = {
  id: number;
  nombre: string;
  avatar: string | null;
  /** El correo de Google de su teléfono: es el que se pone en la lista de Google Play. De quien no está en la lista de la web, el de su cuenta. */
  correo: string;
  anotada: string;
  /** Cuándo la Administración la agregó en Google Play. */
  agregada: string | null;
  /** La última vez que abrió la aplicación y en cuántos días distintos lo hizo. */
  abierta: string | null;
  dias: number;
  /** No está en la lista de la web y ya la abrió: la agregaron directo en Google Play (sin eso no se puede instalar). */
  directa: boolean;
};

/** GET /api/admin/app. */
export type AppDelPanel = {
  estado: EstadoApp;
  /** Desde cuándo está así y quién lo cambió (nadie, si la web notó sola que Google la publicó); null si sigue como empezó. */
  cambiado: { quien: string | null; cuando: string } | null;
  /** Quién marcó que Google ya aprobó la prueba, y cuándo; null mientras la revisa. Hasta entonces nadie la puede instalar. */
  abierta: { quien: string | null; cuando: string } | null;
  /** Quién marcó que Google ya contó a las doce, y cuándo: desde ahí corren los catorce días. */
  doce: { quien: string | null; cuando: string } | null;
  /** ¿Google Play ya la muestra a cualquiera? null si no contestó. */
  enLaTienda: boolean | null;
  probadores: Probador[];
  /** Cuántas personas con cuenta la han abierto, la prueben o no. */
  laUsan: number;
};

/** Los correos que faltan por poner en la lista de Google Play, sin repetir y como los pide su cuadro (separados por comas). */
export const correosPorAgregar = (p: readonly Pick<Probador, "correo" | "agregada">[]): string[] => [...new Set(p.filter((x) => !x.agregada).map((x) => x.correo))];
/** Cuántas personas distintas cuentan para Google: dos cuentas de la web con el mismo correo son una sola. */
export const cuantosProbadores = (p: readonly (Pick<Probador, "correo"> & { id?: number })[]): number => new Set(p.map((x) => x.correo || x.id)).size;

// ---------------------------------------------------------------- para compartirla

/** El mensaje para WhatsApp, según en qué va. */
export function mensajeParaCompartir(estado: EstadoApp, base: string): string {
  return estado === "publicada"
    ? `*¡Ya tenemos nuestra aplicación!*\n\nLa academia bíblica, la Biblia, la radio las 24 horas y la oración, en tu teléfono y gratis.\n\nDescárgala aquí: ${base}${RUTA_DESCARGAR}`
    : `*Ayúdanos a estrenar nuestra aplicación*\n\nLa aplicación de Avivando el Fuego para Android está casi lista. Antes de que salga en Google Play, ${PERSONAS_QUE_PIDE_GOOGLE} personas tienen que probarla durante ${DIAS_QUE_PIDE_GOOGLE} días.\n\nSi tienes un teléfono Android, anótate aquí: ${base}${RUTA_APP}`;
}

// ---------------------------------------------------------------- los enlaces de la web abren la aplicación

/**
 * Las huellas de las llaves con que Google Play firma la aplicación (son públicas: van en cada copia instalada). Con ellas,
 * /.well-known/assetlinks.json le dice a Android que los enlaces de la web son de esta aplicación y los abre en ella.
 */
export const HUELLAS_APP = [
  "F1:82:02:C3:84:84:79:C3:3B:C3:AA:67:1E:0A:C5:1D:6E:45:5E:BE:A4:DB:F8:7C:ED:6F:46:87:48:3A:78:17",
  "DE:FB:45:E5:5E:58:F7:84:42:8F:62:B2:A9:F0:2D:A3:F7:D1:43:F5:E1:66:05:9E:8A:1B:14:4F:32:6D:9E:79",
  "F0:71:40:37:52:E9:68:CE:45:E4:08:68:55:38:5F:3C:70:51:CE:B1:FA:1A:82:D2:EF:F9:7E:B2:21:5F:0D:81",
] as const;
export const ENLACES_DE_LA_APP = [
  { relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: PAQUETE_APP, sha256_cert_fingerprints: HUELLAS_APP } },
];
