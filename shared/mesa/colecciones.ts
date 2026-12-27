/**
 * Las colecciones de los juegos de mesa (pedido de Luis, 26-dic-2026): juegos de piezas que se ganan jugando. Cada partida
 * ganada da la pieza que sigue de la colección que estás juntando, y desde ese momento ya sale a jugar en tu tablero; al
 * tenerlas todas, también cambia el tablero. Son solo para verse: no dan ventaja, gozo ni copas.
 *
 * Quien tiene cuenta las guarda en el servidor, que repite la partida jugada por jugada antes de dar nada
 * (server/mesa-vitrina.ts). Sin cuenta, se guardan en el aparato.
 */
import type { NivelBot } from "../mesa";

export type Coleccion = {
  id: string;
  nombre: string;
  /** De qué están hechas y a qué pasaje de la Biblia recuerdan. */
  detalle: string;
  /** Con qué nivel de la computadora se gana (en línea, contra personas, siempre cuenta). */
  desde: NivelBot;
};
export type JuegoConVitrina = { piezas: { id: string; nombre: string }[]; colecciones: Coleccion[] };

const NIVEL: Record<NivelBot, number> = { facil: 0, normal: 1, dificil: 2 };
/** Menos jugadas que esto no es una partida (se rindió o se dejó ganar): no da pieza. */
export const JUGADAS_MINIMAS = 8;
export const PIEZAS_POR_DIA = 6;

export const VITRINAS: Record<string, JuegoConVitrina> = {
  ajedrez: {
    piezas: [
      { id: "1", nombre: "Peones" },
      { id: "4", nombre: "Torres" },
      { id: "2", nombre: "Caballos" },
      { id: "3", nombre: "Alfiles" },
      { id: "5", nombre: "Dama" },
      { id: "6", nombre: "Rey" },
    ],
    colecciones: [
      { id: "piedra", nombre: "Piedra labrada", detalle: "Travertino y basalto en ocho caras, como las piedras labradas para los cimientos del templo (1 Reyes 5:17).", desde: "facil" },
      { id: "bronce", nombre: "Bronce bruñido", detalle: "Metal cepillado, claro y oscuro, como el bronce bruñido que Hiram trabajó para Salomón (1 Reyes 7:45).", desde: "normal" },
      { id: "vidrio", nombre: "Mar de vidrio", detalle: "Cristal con el corazón de bronce, como el mar de vidrio que Juan vio delante del trono (Apocalipsis 4:6).", desde: "normal" },
      { id: "oro", nombre: "Oro de Ofir", detalle: "Oro pulido y ónice, como el oro que las naves de Salomón traían de Ofir (1 Reyes 9:28).", desde: "dificil" },
      { id: "reino", nombre: "El reino de Israel", detalle: "David, Ester, un profeta, los caballos de Salomón, la torre de David y los pastores, tallados en olivo y en nogal.", desde: "dificil" },
    ],
  },
};
export const CLASICA = "clasica";

export type MiVitrina = Record<string, { tengo: Record<string, string[]>; uso: string; busco: string }>;

/** Las piezas que faltan de una colección, en el orden en que se ganan. */
export function faltan(juego: string, coleccion: string, tengo: string[] = []) {
  return VITRINAS[juego].piezas.filter((p) => !tengo.includes(p.id));
}
/** ¿Con ese nivel se gana de esa colección? (`null`: fue en línea, contra personas). */
export const alcanza = (c: Coleccion, nivel: NivelBot | null) => nivel === null || NIVEL[nivel] >= NIVEL[c.desde];

/** La pieza que toca por una partida ganada: de la que está juntando o, si no alcanza o ya la tiene toda, de la primera que se pueda. */
export function piezaQueToca(juego: string, tengo: Record<string, string[]>, busco: string, nivel: NivelBot | null): { coleccion: string; pieza: string } | null {
  const v = VITRINAS[juego];
  if (!v) return null;
  const orden = [...v.colecciones].sort((a, b) => Number(b.id === busco) - Number(a.id === busco));
  for (const c of orden) {
    const p = faltan(juego, c.id, tengo[c.id])[0];
    if (p && alcanza(c, nivel)) return { coleccion: c.id, pieza: p.id };
  }
  return null;
}
