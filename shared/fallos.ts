/**
 * Los fallos de la web (1-ene-2027): cuando algo se rompe en la página de alguien, o el servidor no puede responder, queda
 * anotado qué fue y dónde, para arreglarlo antes de que alguien lo cuente. No se guarda a quién le pasó: ni su cuenta, ni su
 * conexión, ni lo que escribió.
 *
 * Lo avisan `client/src/lib/fallos.ts` y el arranque de `client/index.html`; lo guarda `server/fallos.ts`, y se ve en
 * Administración → Sitio → Fallos.
 */
import { esLaAplicacion } from "./app-movil";

/** Del más grave al que casi no se nota. */
export const TIPOS_DE_FALLO = ["arranque", "pantalla", "servidor", "parte", "codigo"] as const;
export type TipoDeFallo = (typeof TIPOS_DE_FALLO)[number];
/** Los del servidor los anota él mismo: el navegador no puede avisarlos. */
export const esTipoDelNavegador = (v: unknown): v is TipoDeFallo => v !== "servidor" && (TIPOS_DE_FALLO as readonly unknown[]).includes(v);

export type FalloDelPanel = {
  id: number;
  tipo: TipoDeFallo;
  /** La página («/academia/leccion/biblia-1») o lo que se le pidió al servidor («POST /api/…»). */
  lugar: string;
  mensaje: string;
  /** En qué partes del código, de la más honda a la primera. */
  pila: string;
  version: string;
  equipos: string[];
  veces: number;
  primera: number;
  ultima: number;
  arreglado: number | null;
};

const PALABRA = /^(?:[a-z]{1,20}\d{0,2}|\d{1,3})(?:-(?:[a-z]{1,20}\d{0,2}|\d{1,3}))*$/;
/** Una dirección sin lo que diría de quién es: los números y los códigos se tapan; los nombres de las páginas y de las lecciones quedan. */
export function lugarSinDatos(ruta: string): string {
  const partes = ruta.slice(0, 400).split(/[?#]/)[0].split("/").slice(1, 9);
  return `/${partes.map((p) => (!p ? "" : /^\d+$/.test(p) ? ":n" : p.length <= 60 && PALABRA.test(p) ? p : ":codigo")).join("/")}`;
}

/** El mensaje de un error sin lo que podría ser de alguien: correos, direcciones, números largos y lo que una persona escribió. */
export function mensajeSinDatos(texto: string): string {
  return texto
    .slice(0, 1000)
    .replace(/\s+/g, " ")
    .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "«correo»")
    // lo que la base o el lector de datos no entendieron lo escribió alguien
    .replace(/((?:invalid input (?:syntax|value)|field value out of range)[^:]*): .*/i, "$1")
    .replace(/(unexpected token .{1,4}?), .*is not valid json/i, "$1 (JSON)")
    .replace(/https?:\/\/([^/\s"')]+)([^\s"')]*)/g, (_, sitio: string, ruta: string) => sitio + (ruta ? lugarSinDatos(ruta) : ""))
    .replace(/\d{5,}/g, "…")
    .trim()
    .slice(0, 220);
}

/** Por dónde iba el código: los primeros pasos, con su archivo y su línea, sin el sitio ni lo de las bibliotecas. */
export function pilaCorta(pila: string): string {
  const pasos = pila
    .slice(0, 4000)
    .split("\n")
    .map((l) => l.trim().replace(/https?:\/\/[^/\s)]+/g, "").replace(/\?[^:\s)]*/g, "").replace(/(?:file:\/\/\/?)?[\w:/\\.-]*[/\\]dist[/\\]/g, ""))
    .filter((l) => /^at |@/.test(l) && /:\d+/.test(l));
  const propios = pasos.filter((l) => !/node_modules|node:/.test(l));
  return (propios.length ? propios : pasos).slice(0, 6).join("\n").slice(0, 900);
}

const DE_UNA_EXTENSION = /(?:chrome|moz|safari-web|ms-browser|webkit-masked-url)[a-z-]*:\/\//i;
const SIN_SENAL = /failed to fetch|load failed|networkerror|network request failed|network error|dynamically imported module|importing a module script failed|unable to preload css|the internet connection appears/i;
/**
 * Lo que no es un fallo de la web: se fue la señal, la persona canceló algo, el navegador pidió un toque para sonar, una
 * extensión del navegador se rompió, o el servidor ya dijo que no (`404: …`, que la pantalla ya contó).
 */
export function esRuido({ name = "", message = "", stack = "" }: { name?: string; message?: string; stack?: string }, tipo: TipoDeFallo = "codigo"): boolean {
  if (DE_UNA_EXTENSION.test(stack) || name === "AbortError") return true;
  // si la página entera se cayó, hay que saberlo aunque haya sido la señal
  if (tipo !== "codigo") return false;
  return (
    /^(?:NotAllowedError|NotSupportedError|NetworkError|TimeoutError|QuotaExceededError)$/.test(name) ||
    SIN_SENAL.test(message) ||
    /^script error\.?$|resizeobserver loop|^\d{3}: |^$/i.test(message.trim())
  );
}

const NAVEGADORES: [string, RegExp][] = [
  ["Facebook", /FB_IAB|FBA[NV]/],
  ["Instagram", /Instagram/],
  ["TikTok", /musical_ly|BytedanceWebview|TikTok/],
  ["Edge", /Edg(?:e|A|iOS)?\/(\d+)/],
  ["Opera", /(?:OPR|OPT)\/(\d+)/],
  ["Samsung", /SamsungBrowser\/(\d+)/],
  ["Firefox", /(?:Firefox|FxiOS)\/(\d+)/],
  ["Chrome", /(?:Chrome|CriOS)\/(\d+)/],
  ["Safari", /Version\/(\d+).*Safari/],
];
/** «iPhone · Safari 18», «Android · Chrome 143», «Android · la aplicación»: qué clase de equipo, nunca cuál. */
export function equipoDe(agente: string | undefined): string {
  const a = (agente ?? "").slice(0, 600);
  const cual = /iPad/.test(a) ? "iPad" : /iPhone|iPod/.test(a) ? "iPhone" : /Android/.test(a) ? "Android" : /CrOS/.test(a) ? "Chromebook" : /Windows/.test(a) ? "Windows" : /Macintosh/.test(a) ? "Mac" : /Linux/.test(a) ? "Linux" : "Otro equipo";
  if (esLaAplicacion(a)) return `${cual} · la aplicación`;
  for (const [nombre, marca] of NAVEGADORES) {
    const m = marca.exec(a);
    if (m) return `${cual} · ${nombre}${m[1] ? ` ${m[1]}` : ""}`;
  }
  return cual;
}
