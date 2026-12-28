/**
 * ¿Dónde fue? Se lee lo que pasó y se toca el mapa donde fue. Vale más mientras más cerca. En fácil se escoge entre unos puntos.
 * El mapa es el del atlas de la academia (client/src/components/academia/atlas) y los lugares también, con su ubicación revisada.
 * `datos/donde-<lengua>.json`: lo que pasó en cada lugar, por mapa.
 */
import type { NivelBot } from "../mesa";
import { kilometros, type Coordenada, type Encuadre, type RotuloVista } from "../academia-atlas";
import { NADA_HECHO, POR_NIVEL, baraja, porRapido, porSuParte, registraMente, sinErrores, type EstadoMente, type Lengua } from "./base";
import { LUGARES_DONDE } from "./donde-lugares";

export type IdMapa = "israel" | "exodo" | "oriente" | "egeo" | "roma";
/** `justo` y `vale`, en kilómetros: hasta dónde es «en el lugar» y hasta dónde cuenta. */
export const MAPAS_DONDE: Record<IdMapa, { nombre: string; vista: Encuadre; justo: number; vale: number; rotulos: RotuloVista[] }> = {
  israel: { nombre: "La tierra de Israel", vista: [34.05, 30.45, 36.5, 33.75], justo: 10, vale: 36, rotulos: [{ texto: "Mar Grande", en: [34.35, 32.55], clase: "mar" }, { texto: "Galilea", en: [35.35, 32.95], clase: "region" }, { texto: "Samaria", en: [35.2, 32.12], clase: "region" }, { texto: "Judá", en: [35.0, 31.42], clase: "region" }, { texto: "Mar\nSalado", en: [35.5, 31.4], clase: "mar" }, { texto: "Galaad", en: [35.95, 32.3], clase: "region" }, { texto: "Moab", en: [35.95, 31.35], clase: "region" }] },
  exodo: { nombre: "De Egipto al Sinaí", vista: [30.7, 27.7, 36.1, 32.0], justo: 28, vale: 95, rotulos: [{ texto: "Mar Grande", en: [32.4, 31.75], clase: "mar" }, { texto: "Egipto", en: [31.1, 29.6], clase: "region" }, { texto: "Sinaí", en: [33.9, 29.9], clase: "region" }, { texto: "Canaán", en: [35.0, 31.4], clase: "region" }, { texto: "Mar Rojo", en: [34.0, 27.85], clase: "mar" }] },
  oriente: { nombre: "Las tierras de Abraham y Daniel", vista: [29.5, 28.5, 50.0, 40.6], justo: 90, vale: 290, rotulos: [{ texto: "Mar Grande", en: [31.4, 33.4], clase: "mar" }, { texto: "Canaán", en: [35.3, 31.8], clase: "region" }, { texto: "Mesopotamia", en: [41.6, 34.6], clase: "region" }, { texto: "Arabia", en: [40.0, 29.8], clase: "region" }, { texto: "Persia", en: [48.6, 33.4], clase: "region" }] },
  egeo: { nombre: "Grecia y Asia", vista: [20.2, 34.6, 30.4, 41.7], justo: 45, vale: 150, rotulos: [{ texto: "Macedonia", en: [22.3, 41.3], clase: "region" }, { texto: "Acaya", en: [21.9, 38.5], clase: "region" }, { texto: "Asia", en: [29.3, 39.3], clase: "region" }, { texto: "Mar Egeo", en: [25.0, 39.1], clase: "mar" }] },
  roma: { nombre: "De Antioquía a Roma", vista: [11.6, 30.6, 37.2, 42.4], justo: 90, vale: 290, rotulos: [{ texto: "Italia", en: [15.6, 41.1], clase: "region" }, { texto: "Mar Grande", en: [19.2, 34.6], clase: "mar" }, { texto: "Grecia", en: [22.4, 39.3], clase: "region" }, { texto: "Asia", en: [29.3, 38.6], clase: "region" }, { texto: "Egipto", en: [30.6, 30.9], clase: "region" }, { texto: "Libia", en: [20.4, 31.2], clase: "region" }] },
};
/** Lo que se puede elegir: de qué mapas salen. */
const DE_CUALES: Record<string, IdMapa[]> = { todo: ["israel", "exodo", "oriente", "egeo", "roma"], israel: ["israel"], antiguo: ["exodo", "oriente"], pablo: ["egeo", "roma"] };
const TODOS: Partial<Record<Lengua, { m: IdMapa; t: string; l: string; ref: string }[]>> = {};
export function ponDonde(l: Lengua, crudo: unknown) {
  TODOS[l] ??= (crudo as [IdMapa, string, string, string][]).map(([m, t, l, ref]) => ({ m, t, l, ref }));
}
export const sucesosDe = (l: string | undefined) => ((l === "en" || l === "pt") && TODOS[l]) || TODOS.es || [];
export const lugarDe = (id: string): { nombre: string; en: Coordenada } => ({ nombre: LUGARES_DONDE[id][0], en: [LUGARES_DONDE[id][1], LUGARES_DONDE[id][2]] });

export const VIAJE: Record<NivelBot, { n: number; mapas: number; fallas: number; segundos: number }> = {
  facil: { n: 6, mapas: 2, fallas: 3, segundos: 75 },
  normal: { n: 8, mapas: 2, fallas: 4, segundos: 120 },
  dificil: { n: 10, mapas: 3, fallas: 3, segundos: 150 },
};
/** `en`: donde lo puso quien juega; `km`: a cuánto quedó (null: falta). `entre`: los puntos para escoger, en fácil. */
export type Suceso = { m: IdMapa; t: string; l: string; ref: string; entre: string[]; en: Coordenada | null; km: number | null; bien: boolean | null; ayuda: Coordenada | null };
export type EstadoDonde = EstadoMente & { van: Suceso[]; k: number; quedan: number; nivel: NivelBot; hilo: number; mejorHilo: number };
export type JugadaDonde = { x: number; y: number } | { i: number } | { p: 1 };

export const DONDE = registraMente<EstadoDonde, JugadaDonde>({
  id: "donde",
  empezar(o, azar) {
    const { n, mapas, fallas } = VIAJE[o.nivel], todos = sucesosDe(o.opciones.l), de = baraja(azar, DE_CUALES[o.opciones.mapa] ?? DE_CUALES.todo).slice(0, mapas), van: Suceso[] = [];
    // la tierra de Israel sale en casi todas: es donde más cosas pasaron
    if (!o.opciones.mapa || o.opciones.mapa === "todo") if (!de.includes("israel")) de[0] = "israel";
    de.forEach((m, i) => {
      const cuantos = Math.floor(n / de.length) + (i < n % de.length ? 1 : 0), vistos: string[] = [];
      for (const s of baraja(azar, todos.filter((x) => x.m === m))) {
        // nunca dos veces el mismo lugar, ni uno pegado a otro
        if (vistos.length === cuantos) break;
        if (vistos.some((l) => kilometros(lugarDe(l).en, lugarDe(s.l).en) < MAPAS_DONDE[m].justo)) continue;
        vistos.push(s.l);
        const entre = [s.l];
        if (o.nivel === "facil") {
          for (const x of baraja(azar, todos.filter((y) => y.m === m))) if (entre.length < 5 && entre.every((l) => kilometros(lugarDe(l).en, lugarDe(x.l).en) > MAPAS_DONDE[m].vale * 0.9)) entre.push(x.l);
        }
        van.push({ ...s, entre: o.nivel === "facil" ? baraja(azar, entre) : [], en: null, km: null, bien: null, ayuda: null });
      }
    });
    return { ...NADA_HECHO, van, k: 0, quedan: fallas, nivel: o.nivel, hilo: 0, mejorHilo: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    const s = e.van[e.k], m = MAPAS_DONDE[s.m], v = POR_NIVEL[e.nivel], es = lugarDe(s.l).en;
    if ("p" in j) {
      if (j.p !== 1 || s.ayuda) return false;
      // un círculo donde está seguro, pero no en el centro; en fácil, quita dos puntos
      const g = (e.k * 2.4) % 6.28, lejos = (m.vale * 0.55) / 111;
      s.ayuda = [es[0] + Math.cos(g) * lejos, es[1] + Math.sin(g) * lejos * 0.8];
      if (s.entre.length) s.entre = [...s.entre.filter((l) => l !== s.l).slice(2), s.l].sort();
      e.pistas++;
      return true;
    }
    if ("i" in j) {
      if (!Number.isInteger(j.i) || j.i < 0 || j.i >= s.entre.length) return false;
      s.en = lugarDe(s.entre[j.i]).en;
    } else {
      const [o, sur, este, n] = m.vista;
      // con aire alrededor: el mapa enseña un poco más de lo que pide
      if (s.entre.length || !Number.isInteger(j.x) || !Number.isInteger(j.y) || j.x < (o - 12) * 1000 || j.x > (este + 12) * 1000 || j.y < (sur - 12) * 1000 || j.y > (n + 12) * 1000) return false;
      s.en = [j.x / 1000, j.y / 1000];
    }
    s.km = Math.round(kilometros(s.en, es));
    s.bien = s.km <= m.vale;
    if (s.bien) {
      if (!s.ayuda) e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo);
      const cerca = s.entre.length ? 16 : s.km <= m.justo ? 30 : 10 + Math.round((14 * (m.vale - s.km)) / (m.vale - m.justo));
      e.puntos += Math.round((s.ayuda ? cerca / 2 : cerca + 3 * Math.min(6, e.hilo)) * v);
    } else {
      e.hilo = 0;
      if (!--e.quedan) e.fin = e.van.filter((x) => x.bien).length * 2 >= e.van.length ? 0.5 : 0;
    }
    if (e.fin === null && ++e.k === e.van.length) {
      e.fin = 1;
      e.puntos += porSuParte(Math.round(e.quedan * 20 * v) + porRapido(t, VIAJE[e.nivel].segundos), e.van.filter((x) => x.ayuda).length, e.van.length);
      e.k--;
    }
    return true;
  },
  hechos(e) {
    const suyos = e.van.filter((x) => x.bien && !x.ayuda);
    return { lugares: suyos.length, justos: suyos.filter((x) => !x.entre.length && x.km! <= MAPAS_DONDE[x.m].justo).length, hilo: e.mejorHilo, sinError: sinErrores(e, VIAJE[e.nivel].fallas - e.quedan, e.van.length) };
  },
});
