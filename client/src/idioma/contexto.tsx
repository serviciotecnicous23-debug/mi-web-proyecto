// La lengua de la página: la guarda (en el navegador y en una cookie), baja los catálogos y prende el traductor.
//   - preparar() corre antes de que React pinte, para que la página no aparezca un instante en español;
//   - useIdioma() da la lengua, cambiar() y t() (para lo que no está en la página, como el texto de un lienzo);
//   - usarCatalogo("academia" | "juego" | …) baja el catálogo de una parte grande solo cuando hace falta.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { CLAVE_IDIOMA, COOKIE_IDIOMA, IDIOMA_ORIGINAL, IDIOMAS, idiomaDe, type Idioma } from "@shared/idioma";
import { traductor, type Catalogo } from "./traductor";
import { usarFechasDe } from "./fechas";
import { FIJOS_PRACTICAS } from "./fijos-practicas";

// dentro de las actividades de las prácticas solo se traducen sus textos fijos (ver SOLO_FIJOS en traductor.ts)
traductor.fijar(FIJOS_PRACTICAS);

const ARCHIVOS = import.meta.glob<{ default: Catalogo }>("./catalogos/*.json");

/** ¿Hay catálogo de esa parte en esa lengua? */
export function hayCatalogo(codigo: string, parte = "sitio"): boolean {
  return `./catalogos/${codigo}.${parte}.json` in ARCHIVOS;
}

/** Las lenguas que ya tienen la web traducida (el español siempre). */
export const IDIOMAS_LISTOS: readonly Idioma[] = IDIOMAS.filter((i) => i.codigo === IDIOMA_ORIGINAL || hayCatalogo(i.codigo));

async function bajar(codigo: string, parte: string): Promise<Catalogo | null> {
  const f = ARCHIVOS[`./catalogos/${codigo}.${parte}.json`];
  if (!f) return null;
  try {
    return (await f()).default;
  } catch {
    return null;
  }
}

export function idiomaGuardado(): string {
  try {
    const c = localStorage.getItem(CLAVE_IDIOMA);
    if (c && IDIOMAS_LISTOS.some((i) => i.codigo === c)) return c;
  } catch {
    // sin localStorage
  }
  return IDIOMA_ORIGINAL;
}

function guardar(codigo: string): void {
  try {
    localStorage.setItem(CLAVE_IDIOMA, codigo);
  } catch {
    // sin localStorage: vale para esta visita
  }
  document.cookie = `${COOKIE_IDIOMA}=${codigo}; path=/; max-age=31536000; SameSite=Lax`;
}

let actual = IDIOMA_ORIGINAL;
const partesPedidas = new Set<string>(["sitio"]);
const partesPuestas = new Set<string>();
const oyentes = new Set<() => void>();
let turno = 0;

function avisar() {
  oyentes.forEach((f) => f());
}

/** Pone la página en esa lengua (baja lo que haga falta) o la devuelve al español. */
async function aplicar(codigo: string): Promise<void> {
  const mio = ++turno;
  const info = idiomaDe(codigo) ?? idiomaDe(IDIOMA_ORIGINAL)!;
  const html = document.documentElement;
  if (info.codigo === IDIOMA_ORIGINAL) {
    traductor.desactivar();
    partesPuestas.clear();
    actual = IDIOMA_ORIGINAL;
    html.lang = "es";
    html.dir = "ltr";
    await usarFechasDe(null, null);
    avisar();
    return;
  }
  const catalogos = await Promise.all([...partesPedidas].map(async (p) => [p, await bajar(info.codigo, p)] as const));
  if (mio !== turno) return;
  traductor.desactivar();
  partesPuestas.clear();
  traductor.lengua = info.codigo;
  for (const [p, c] of catalogos) {
    if (!c) continue;
    traductor.cargar(c, p.startsWith("juego"));
    partesPuestas.add(p);
  }
  actual = info.codigo;
  html.lang = info.codigo;
  html.dir = info.dir;
  await usarFechasDe(info.codigo, info.locale);
  if (mio !== turno) return;
  traductor.activar(document.body);
  avisar();
}

/** Antes de pintar: si la persona eligió otra lengua, se baja su catálogo (como mucho 2,5 s de espera). */
export async function preparar(): Promise<void> {
  const c = idiomaGuardado();
  if (c === IDIOMA_ORIGINAL) return;
  // Nunca falla: si algo sale mal, la página se pinta en español igual.
  await Promise.race([aplicar(c).catch(() => undefined), new Promise((r) => setTimeout(r, 2500))]);
}

export async function cambiarIdioma(codigo: string): Promise<void> {
  guardar(codigo);
  await aplicar(codigo);
}

/** Baja y suma el catálogo de una parte (academia, juego…) si la página está en otra lengua. */
export async function pedirCatalogo(parte: string): Promise<void> {
  if (partesPedidas.has(parte) && (actual === IDIOMA_ORIGINAL || partesPuestas.has(parte))) return;
  partesPedidas.add(parte);
  if (actual === IDIOMA_ORIGINAL) return;
  const codigo = actual;
  const c = await bajar(codigo, parte);
  if (!c || codigo !== actual || partesPuestas.has(parte)) return;
  traductor.cargar(c, parte.startsWith("juego"));
  partesPuestas.add(parte);
  traductor.repasar();
  avisar();
}

const esperas = new Map<string, Promise<void> | null>();
/**
 * Lo que falta para pintar una página en la lengua de la persona: el catálogo de su parte, si todavía no llegó (null: nada que
 * esperar). Se espera una sola vez y, como en preparar(), 2,5 s a lo más: si no llega, se pinta en español y se traduce al llegar.
 */
export function faltaCatalogo(parte: string): Promise<void> | null {
  if (actual === IDIOMA_ORIGINAL || partesPuestas.has(parte)) return null;
  const clave = `${actual}.${parte}`;
  if (!esperas.has(clave)) {
    const llega = Promise.race([pedirCatalogo(parte), new Promise<void>((r) => setTimeout(r, 2500))]);
    esperas.set(clave, llega.finally(() => void esperas.set(clave, null)));
  }
  return esperas.get(clave)!;
}

/** La lengua de la página ahora mismo (para lo que no es React: la voz del cantor, un lienzo). */
export function idiomaActual(): Idioma {
  return idiomaDe(actual) ?? idiomaDe(IDIOMA_ORIGINAL)!;
}

/** Traduce un texto suelto a la lengua de la página (si está en español, lo devuelve igual). */
export function t(texto: string): string {
  return actual === IDIOMA_ORIGINAL ? texto : traductor.traducir(texto);
}

/**
 * Una frase con huecos que se arma en el código («Jornada {0}: {1}», con los valores ya traducidos): se traduce la
 * frase tal como está en el catálogo y después se ponen los valores. Sirve para lo que se junta antes de llegar a la
 * página (avisos, letreros del mundo 3D), donde el traductor ya no puede separar la frase de lo que va en los huecos.
 */
export function tf(plantilla: string, ...valores: Array<string | number>): string {
  let p = plantilla;
  if (actual !== IDIOMA_ORIGINAL) {
    const otra = traductor.plantilla(plantilla);
    if (otra) p = plantilla.match(/^\s*/)![0] + otra + plantilla.match(/\s*$/)![0];
  }
  return p.replace(/\{(\d+)\}/g, (hueco, k: string) => (valores[Number(k)] === undefined ? hueco : String(valores[Number(k)])));
}

type ValorIdioma = { idioma: string; info: Idioma; cambiar: (codigo: string) => Promise<void>; t: (texto: string) => string; version: number };
const Contexto = createContext<ValorIdioma | null>(null);

export function IdiomaProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const f = () => setVersion((v) => v + 1);
    oyentes.add(f);
    return () => {
      oyentes.delete(f);
    };
  }, []);
  // window.confirm / alert con el texto en la lengua de la página.
  useEffect(() => {
    const confirmar = window.confirm.bind(window);
    const alertar = window.alert.bind(window);
    window.confirm = (m?: string) => confirmar(m === undefined ? m : t(String(m)));
    window.alert = (m?: unknown) => alertar(m === undefined ? m : t(String(m)));
    return () => {
      window.confirm = confirmar;
      window.alert = alertar;
    };
  }, []);
  const cambiar = useCallback((codigo: string) => cambiarIdioma(codigo), []);
  const valor = useMemo<ValorIdioma>(
    () => ({ idioma: actual, info: idiomaDe(actual)!, cambiar, t, version }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [version, cambiar],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useIdioma(): ValorIdioma {
  const v = useContext(Contexto);
  if (v) return v;
  return { idioma: actual, info: idiomaDe(actual)!, cambiar: cambiarIdioma, t, version: 0 };
}

/** Para las partes grandes (academia, juego): baja su catálogo al entrar. */
export function usarCatalogo(parte: string): void {
  const { idioma } = useIdioma();
  useEffect(() => {
    void pedirCatalogo(parte);
  }, [parte, idioma]);
}
