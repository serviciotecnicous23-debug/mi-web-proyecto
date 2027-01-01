/** Las reglas de «Todos a la vez» (vivo.ts): lo que se puede elegir, el tablero que les toca a todos y cómo se repite lo de cada uno. */
import { corteDeAccion, type Inicio } from "./arcade/base";
import { HIMNOS } from "./arcade/himnos";
import { corteDeMente } from "./mente/base";
import { CON_CUADRO, CON_TEMA, OPCIONES_MENTE, TEMAS } from "./mente/temas";
import { esNivelBot, type NivelBot } from "./mesa";
import type { Hechos } from "./mesa/avance";
import { leePartida } from "./mesa/hechos";
import { MINUTOS, VIVO, VIVOS } from "./vivo";

export type Elegible = { id: string; nombre: string; valores: { id: string; nombre: string }[] };
/** Lo que se escoge en cada juego, además de la dificultad y los minutos. */
export const extrasDeVivo = (id: string): Elegible[] =>
  id === "salterio" ? [{ id: "himno", nombre: "Himno", valores: [{ id: "cualquiera", nombre: "El que salga" }, ...HIMNOS.map((h) => ({ id: h.id, nombre: h.nombre }))] }] : id === "carros" ? [{ id: "pista", nombre: "La pista", valores: [{ id: "meguido", nombre: "La llanura de Meguido" }, { id: "jezreel", nombre: "El valle de Jezreel" }, { id: "corinto", nombre: "El estadio de Corinto" }] }] : OPCIONES_MENTE[id] ?? [];

/** Lo elegido, completo y solo con lo que existe. */
export function opcionesVivo(id: string, o: unknown): Record<string, string> {
  const x = (o && typeof o === "object" ? o : {}) as Record<string, unknown>;
  const out: Record<string, string> = { nivel: esNivelBot(x.nivel) ? x.nivel : "normal", min: MINUTOS.some((m) => String(m) === x.min) ? String(x.min) : String(VIVOS[id].minutos) };
  for (const q of extrasDeVivo(id)) out[q.id] = (q.valores.find((v) => v.id === x[q.id]) ?? q.valores[0]).id;
  return out;
}

/** El tablero de una carrera: el mismo para todos (solo cambia la lengua de las palabras, que la pone cada teléfono). */
export function inicioVivo(id: string, elegidas: Record<string, string>, semilla: number): Inicio {
  const { nivel, min: _min, ...extras } = opcionesVivo(id, elegidas), cuadros = CON_CUADRO[id]?.(nivel as NivelBot);
  return {
    semilla,
    nivel: nivel as NivelBot,
    opciones: { ...VIVOS[id].opciones, ...(CON_TEMA.includes(id) ? { tema: TEMAS[semilla % TEMAS.length].id } : {}), ...(cuadros ? { cuadro: cuadros[semilla % cuadros.length].id } : {}), ...extras },
  };
}

export type Corte = { puntos: number; ms: number; fin: number | null; h: Hechos };
/**
 * Repite lo que mandó un teléfono, aunque no haya terminado. Null si no es de esta carrera, alguna jugada no vale o dice haber
 * jugado más tiempo del que pasó (`ms`, desde la salida).
 */
export function repiteVivo(id: string, inicio: Inicio, x: unknown, ms: number): Corte | null {
  const p = leePartida(x), d = VIVOS[id];
  if (!d || !p || p.semilla !== inicio.semilla || p.nivel !== inicio.nivel || (p.cinta !== undefined) !== (d.clase === "accion")) return null;
  for (const k of new Set([...Object.keys(p.opciones), ...Object.keys(inicio.opciones)])) if (k !== "l" && p.opciones[k] !== inicio.opciones[k]) return null;
  const r = d.clase === "accion" ? corteDeAccion(id, p) : corteDeMente(id, p);
  return r && r.ms <= ms + VIVO.relojMs ? r : null;
}
