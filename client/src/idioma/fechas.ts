// Fechas y números en la lengua elegida. El código pide «es-…» (o nada) a Intl y a toLocale…String; mientras se ve
// otra lengua, esas llamadas usan la suya. Lo que pide otra lengua a propósito (como «en-CA» para AAAA-MM-DD) no
// se toca. Para date-fns, `localeFechas` reemplaza al `es` de date-fns/locale y cambia de lengua en su lugar.
import { es } from "date-fns/locale";
import type { Locale } from "date-fns";

let localeActual: string | null = null;

function conIdioma(locales?: string | readonly string[]): string | readonly string[] | undefined {
  if (!localeActual) return locales;
  const l = Array.isArray(locales) ? locales[0] : locales;
  if (l === undefined || /^es(\b|-|_)/i.test(String(l))) return localeActual;
  return locales;
}

// Los navegadores no traen las fechas en criollo haitiano: salen del francés de Haití, con los meses y los días en criollo.
const EN_CRIOLLO = "fr-HT";
const CRIOLLO: Record<string, string> = Object.fromEntries(
  (
    "janvier:janvye février:fevriye mars:mas mai:me juin:jen juillet:jiyè août:out septembre:septanm octobre:oktòb novembre:novanm décembre:desanm févr:fevr juil:jiy oct:okt déc:des " +
    "lundi:lendi mardi:madi mercredi:mèkredi jeudi:jedi vendredi:vandredi samedi:samdi dimanche:dimanch lun:len mar:mad mer:mèk jeu:jed ven:van er:ye à:a"
  ).split(" ").map((p) => p.split(":") as [string, string]),
);
export const enCriollo = (s: string) => s.replace(/\p{L}+/gu, (p) => {
  const c = CRIOLLO[p.toLowerCase()];
  return !c ? p : /^\p{Lu}/u.test(p) ? c[0].toUpperCase() + c.slice(1) : c;
});

let parcheado = false;
function parchear(): void {
  if (parcheado || typeof window === "undefined") return;
  parcheado = true;
  const d = Date.prototype;
  const fecha = d.toLocaleDateString;
  const hora = d.toLocaleTimeString;
  const ambas = d.toLocaleString;
  const escribir = (como: typeof fecha) =>
    function (this: Date, l?: string | string[], o?: Intl.DateTimeFormatOptions) {
      const suyo = conIdioma(l) as string;
      const s = como.call(this, suyo, o);
      return suyo === EN_CRIOLLO ? enCriollo(s) : s;
    } as typeof fecha;
  d.toLocaleDateString = escribir(fecha);
  d.toLocaleTimeString = escribir(hora);
  d.toLocaleString = escribir(ambas);
  const numero = Number.prototype.toLocaleString;
  Number.prototype.toLocaleString = function (this: number, l?: string | string[], o?: Intl.NumberFormatOptions) {
    return numero.call(this, conIdioma(l) as string, o);
  };
  const envolver = <C extends abstract new (...a: never[]) => unknown>(Orig: C): C => {
    const Nuevo = function (this: unknown, l?: string | string[], o?: unknown) {
      const suyo = conIdioma(l);
      const f = new (Orig as unknown as new (l?: unknown, o?: unknown) => object)(suyo, o);
      if (suyo === EN_CRIOLLO && f instanceof FormatoDeFechas) {
        const escribe = f.format;
        Object.defineProperty(f, "format", { value: (x?: Date | number) => enCriollo(escribe(x)) });
      }
      return f;
    } as unknown as C & { supportedLocalesOf?: unknown };
    Nuevo.prototype = Orig.prototype;
    (Nuevo as { supportedLocalesOf?: unknown }).supportedLocalesOf = (Orig as unknown as { supportedLocalesOf: unknown }).supportedLocalesOf;
    return Nuevo;
  };
  const FormatoDeFechas = Intl.DateTimeFormat;
  Intl.DateTimeFormat = envolver(Intl.DateTimeFormat) as typeof Intl.DateTimeFormat;
  Intl.NumberFormat = envolver(Intl.NumberFormat) as typeof Intl.NumberFormat;
  if (Intl.RelativeTimeFormat) (Intl as { RelativeTimeFormat: typeof Intl.RelativeTimeFormat }).RelativeTimeFormat = envolver(Intl.RelativeTimeFormat) as typeof Intl.RelativeTimeFormat;
}

/** El locale de date-fns de la página: empieza en español y toma el de la lengua elegida. */
export const localeFechas: Locale = { ...es };

const LOCALES_DATE_FNS: Record<string, () => Promise<{ [k: string]: Locale }>> = {
  en: () => import("date-fns/locale/en-US"),
  pt: () => import("date-fns/locale/pt-BR"),
  fr: () => import("date-fns/locale/fr"),
  ht: () => import("date-fns/locale/ht"),
  it: () => import("date-fns/locale/it"),
  de: () => import("date-fns/locale/de"),
  nl: () => import("date-fns/locale/nl"),
  pl: () => import("date-fns/locale/pl"),
  ro: () => import("date-fns/locale/ro"),
  ru: () => import("date-fns/locale/ru"),
  uk: () => import("date-fns/locale/uk"),
  tr: () => import("date-fns/locale/tr"),
  ar: () => import("date-fns/locale/ar"),
  fa: () => import("date-fns/locale/fa-IR"),
  he: () => import("date-fns/locale/he"),
  hi: () => import("date-fns/locale/hi"),
  zh: () => import("date-fns/locale/zh-CN"),
  ja: () => import("date-fns/locale/ja"),
  ko: () => import("date-fns/locale/ko"),
  vi: () => import("date-fns/locale/vi"),
  id: () => import("date-fns/locale/id"),
};

/** Pone fechas y números en esa lengua (null = español, como siempre). */
export async function usarFechasDe(codigo: string | null, locale: string | null): Promise<void> {
  parchear();
  localeActual = codigo ? locale : null;
  let nuevo: Locale = es;
  if (codigo) {
    const cargar = LOCALES_DATE_FNS[codigo] ?? LOCALES_DATE_FNS.en;
    try {
      const m = await cargar();
      nuevo = (Object.values(m).find((v) => v && typeof v === "object" && "localize" in (v as object)) as Locale) ?? es;
    } catch {
      nuevo = es;
    }
  }
  for (const k of Object.keys(localeFechas)) delete (localeFechas as unknown as Record<string, unknown>)[k];
  Object.assign(localeFechas, nuevo);
}
