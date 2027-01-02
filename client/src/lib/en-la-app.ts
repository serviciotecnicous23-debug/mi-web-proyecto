/**
 * ¿La web está abierta dentro de la aplicación «Avivando el Fuego» (app-movil)? La aplicación muestra esta misma web,
 * con las mismas cuentas y los mismos datos, y firma su navegador con «AvivandoApp» (capacitor.config.ts). Ahí no salen
 * las ofrendas (las tiendas no dejan llevar a otra forma de pago), ni «Descarga nuestra aplicación». Los avisos los
 * da el teléfono (app-avisos.ts).
 */
export function enLaApp(): boolean {
  return typeof navigator !== "undefined" && /\bAvivandoApp\b/.test(navigator.userAgent);
}

/**
 * La dirección de una sala de video (Jitsi), para abrirla en su propia pestaña, o en la aplicación de Jitsi si está instalada:
 * su servicio gratis ya no deja usarla dentro de otra página. Lo que va después de «#» no sale del navegador de la persona: su
 * nombre, su lengua y, para quien va a escuchar, la cámara y el micrófono apagados al entrar.
 */
export function salaDeVideo(sala: string, { nombre, escucha }: { nombre?: string; escucha?: boolean } = {}): string {
  const lengua = typeof document === "undefined" ? "es" : document.documentElement.lang.slice(0, 2) || "es";
  const ajustes = Object.entries({
    "userInfo.displayName": nombre,
    "config.defaultLanguage": lengua === "ht" ? "fr" : lengua, // Jitsi no habla criollo haitiano
    "config.startWithAudioMuted": escucha || undefined,
    "config.startWithVideoMuted": escucha || undefined,
  }).filter(([, valor]) => valor !== undefined && valor !== "");
  return `https://meet.jit.si/${encodeURIComponent(sala)}#${ajustes.map(([cual, valor]) => `${cual}=${encodeURIComponent(JSON.stringify(valor))}`).join("&")}`;
}

type Puente = { PluginHeaders?: { name: string; methods: { name: string }[] }[]; nativePromise<T>(complemento: string, metodo: string, datos?: unknown): Promise<T> };
const puente = () => (window as unknown as { Capacitor?: Puente }).Capacitor;

/** La aplicación instalada trae los widgets y sabe agregarlos (1.2.0 o más). */
export const tieneWidgets = (): boolean => !!puente()?.PluginHeaders?.some((c) => c.name === "Widgets" && c.methods.some((m) => m.name === "anadir"));

export const pedirWidgets = <T,>(metodo: "puestos" | "anadir", datos: unknown = {}): Promise<T> => puente()!.nativePromise<T>("Widgets", metodo, datos);
