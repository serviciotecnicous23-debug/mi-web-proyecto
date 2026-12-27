/**
 * Los juegos de preguntas del patio en un solo aparato (pedido de Luis, 26-dic-2026): «¿Quién soy?», «Esgrima bíblica» y
 * «Las doce tribus», contra la computadora o varios en el mismo teléfono, sin entrar a la ciudad.
 *
 * - Las preguntas las reparte el servidor, una partida entera (server/juegos-preguntas.ts, /api/juegos-preguntas/:juego).
 * - La partida corre en el teléfono con las reglas y los puntos del patio (juegos-grupo.ts). Como aquí sí viaja la
 *   respuesta, no da gozo, ni copa, ni prendas: eso solo lo decide el servidor, en las salas en línea.
 * - Todo es puro: la hora y el azar llegan de afuera (preguntas-local.test.ts), y sale la misma vista que manda el servidor,
 *   así que las pantallas son las mismas en la ciudad, en línea y en un aparato (client/src/games/preguntas).
 */
import type { Verso } from "./ciudad";
import type { NivelBot } from "./mesa";
import {
  BOT_PISTAS, BOT_PREGUNTA, ESGRIMA, PREPARAR_MS, QUIEN, QUIEN_RONDA_MS, TRIBUS, TRIBUS_EQUIPOS, pistasVistas, puntosQuien,
  type EsgrimaVista, type QuienVista, type TribusVista,
} from "./juegos-grupo";

export type JuegoPreguntas = "quien" | "esgrima" | "tribus";
export const ORDEN_PREGUNTAS: readonly JuegoPreguntas[] = ["quien", "esgrima", "tribus"];
export const esPreguntas = (x: unknown): x is JuegoPreguntas => (ORDEN_PREGUNTAS as readonly unknown[]).includes(x);

/** `n`: su lugar en el banco (el teléfono recuerda las últimas para que no se repitan pronto). */
type Comun = { n: number; opciones: string[]; correcta: string };
export type RondaEsgrima = Comun & { modo: "cita" | "verso"; muestra: string; verso: Verso };
export type RondaTribus = Comun & { texto: string; explica: string; ref: string };
export type RondaQuien = Comun & { pistas: string[]; verso: Verso };
export type Reparto = { juego: "esgrima"; rondas: RondaEsgrima[] } | { juego: "tribus"; rondas: RondaTribus[] } | { juego: "quien"; rondas: RondaQuien[] };

/** Quien juega: una persona, un compañero de la computadora o, en «Las doce tribus», una tribu entera. */
export type Silla = { nombre: string; bot: NivelBot | null };
type Respuesta = { o: string; ms: number; pistas: number };
export type PartidaLocal = {
  reparto: Reparto;
  sillas: Silla[];
  /** Varios en el mismo aparato (si no, uno contra la computadora: la silla 0). */
  juntos: boolean;
  ronda: number;
  fase: "preparar" | "pregunta" | "robo" | "revelar" | "fin";
  /** Cuándo empezó la fase (corrido por el rato que el reloj estuvo parado). */
  desde: number;
  /** En el mismo aparato: quién tocó «¡Lo sé!» o «La robamos». El reloj de la ronda espera su respuesta. */
  toco: { silla: number; en: number } | null;
  resp: Record<number, Respuesta>;
  /** Cuándo acertó el primero (la ronda de esgrima se cierra poco después). */
  primero: number | null;
  /** Cuándo contesta cada compañero de la computadora. */
  bots: Record<number, number>;
  puntos: number[];
  tiempo: number[];
  /** «Las doce tribus»: quién se llevó la pregunta. */
  gano: { tribu: number; como: "turno" | "robo" } | null;
};
type Azar = () => number;

/** Lo que tiene para contestar quien tocó su botón. */
export const TOCO_MS = 10_000;
/** Contra la computadora, lo que se queda la respuesta a la vista (con «Seguir» se pasa antes). */
export const VER_MS = 9_000;

export const enTurnoLocal = (p: PartidaLocal) => p.ronda % p.sillas.length;
const rondaDe = (p: PartidaLocal) => p.reparto.rondas[p.ronda];
const entre = ([a, b]: readonly [number, number], azar: Azar) => a + (b - a) * azar();
/** Cuántas pistas se ven (con el reloj parado, las que había al tocar el botón). */
export const pistasLocal = (p: PartidaLocal, ahora: number) => (p.fase === "revelar" ? QUIEN.pistas : pistasVistas((p.toco?.en ?? ahora) - p.desde));

export function empezarLocal(reparto: Reparto, sillas: Silla[], juntos: boolean, ahora: number): PartidaLocal {
  const ceros = sillas.map(() => 0);
  return { reparto, sillas, juntos, ronda: 0, fase: "preparar", desde: ahora, toco: null, resp: {}, primero: null, bots: {}, puntos: ceros, tiempo: ceros, gano: null };
}

/** Abre la pregunta o el robo, y pone a pensar a los compañeros a los que les toca. */
function abrir(p: PartidaLocal, fase: "pregunta" | "robo", ahora: number, azar: Azar): PartidaLocal {
  const x: PartidaLocal = fase === "robo" ? { ...p, fase, desde: ahora, toco: null, bots: {} } : { ...p, fase, desde: ahora, toco: null, bots: {}, resp: {}, primero: null, gano: null };
  p.sillas.forEach((s, n) => {
    if (!s.bot) return;
    if (p.reparto.juego === "quien") {
      const [a, b] = BOT_PISTAS[s.bot];
      x.bots[n] = ahora + (a - 1 + Math.floor(azar() * (b - a + 1))) * QUIEN.pistaMs + entre([1500, 6000], azar);
    } else if (fase === "robo") {
      if (n !== enTurnoLocal(p)) x.bots[n] = ahora + entre([2500, 8500], azar);
    } else if (p.reparto.juego === "esgrima" || n === enTurnoLocal(p)) x.bots[n] = ahora + entre(BOT_PREGUNTA[s.bot].ms, azar);
  });
  return x;
}

/** Reparte los puntos de la ronda y la deja a la vista. */
function revelar(p: PartidaLocal, ahora: number): PartidaLocal {
  const puntos = [...p.puntos];
  const tiempo = [...p.tiempo];
  const buenas = aciertosDe(p);
  if (p.reparto.juego === "tribus") {
    if (p.gano) puntos[p.gano.tribu] += p.gano.como === "turno" ? TRIBUS.puntos : TRIBUS.puntosRobo;
  } else
    buenas.forEach(([n, r], k) => {
      puntos[n] += p.reparto.juego === "quien" ? puntosQuien(r.pistas) : k === 0 ? ESGRIMA.primero : ESGRIMA.acierto;
      tiempo[n] += r.ms;
    });
  return { ...p, fase: "revelar", desde: ahora, toco: null, puntos, tiempo };
}
/** Quiénes acertaron esta ronda, del más rápido al más lento. */
function aciertosDe(p: PartidaLocal): [number, Respuesta][] {
  const { correcta } = rondaDe(p);
  return Object.entries(p.resp).filter(([, r]) => r.o === correcta).map(([n, r]): [number, Respuesta] => [Number(n), r]).sort((a, b) => a[1].ms - b[1].ms);
}

/** ¿Puede contestar ahora esta silla? */
export function puedeLocal(p: PartidaLocal, silla: number): boolean {
  if ((p.fase !== "pregunta" && p.fase !== "robo") || p.resp[silla] || !p.sillas[silla]) return false;
  if (p.reparto.juego === "tribus" && (p.fase === "pregunta") !== (silla === enTurnoLocal(p))) return false;
  const conBoton = p.juntos && (p.reparto.juego === "quien" || p.fase === "robo");
  return !conBoton || p.toco?.silla === silla;
}
/** Las opciones que ya fallaron otras tribus (no se pueden volver a elegir). */
const quitadas = (p: PartidaLocal) => (p.fase === "robo" ? Object.values(p.resp).map((r) => r.o) : []);

/** Contesta. Devuelve la partida nueva, o null si no se puede. */
export function responderLocal(p: PartidaLocal, silla: number, o: string, ahora: number, azar: Azar): PartidaLocal | null {
  const q = rondaDe(p);
  if (!puedeLocal(p, silla) || !q.opciones.includes(o) || quitadas(p).includes(o)) return null;
  const x: PartidaLocal = { ...p, resp: { ...p.resp, [silla]: { o, ms: (p.toco?.en ?? ahora) - p.desde, pistas: pistasLocal(p, ahora) } } };
  const bien = o === q.correcta;
  const faltan = p.sillas.some((_, n) => !x.resp[n]);
  if (p.reparto.juego === "tribus") {
    if (bien) return revelar({ ...x, gano: { tribu: silla, como: p.fase === "robo" ? "robo" : "turno" } }, ahora);
    if (p.fase === "pregunta") return abrir(x, "robo", ahora, azar);
    if (!faltan) return revelar(x, ahora);
    return p.juntos ? { ...x, toco: null, desde: ahora } : x;
  }
  if (p.reparto.juego === "quien" && p.juntos) {
    if (bien || !faltan) return revelar(x, ahora);
    return { ...x, toco: null, desde: p.desde + ahora - (p.toco?.en ?? ahora) };
  }
  if (!faltan) return revelar(x, ahora);
  return bien && p.primero === null ? { ...x, primero: ahora } : x;
}

/** En el mismo aparato: alguien toca su botón («¡Lo sé!», «La robamos») y el reloj lo espera. */
export function tocarLocal(p: PartidaLocal, silla: number, ahora: number): PartidaLocal | null {
  if (!p.juntos || p.toco || p.resp[silla] || !p.sillas[silla]) return null;
  const puede = p.reparto.juego === "quien" ? p.fase === "pregunta" : p.fase === "robo" && silla !== enTurnoLocal(p);
  return puede ? { ...p, toco: { silla, en: ahora } } : null;
}

/** Pasa a la ronda siguiente (o termina). */
export function seguirLocal(p: PartidaLocal, ahora: number, azar: Azar): PartidaLocal | null {
  if (p.fase !== "revelar") return null;
  if (p.ronda + 1 >= p.reparto.rondas.length) return { ...p, fase: "fin", desde: ahora };
  return abrir({ ...p, ronda: p.ronda + 1 }, "pregunta", ahora, azar);
}

/** Lo que falta para que el reloj de esta fase se acabe (0: no hay reloj o ya se acabó). */
export function quedaLocal(p: PartidaLocal, ahora: number): number {
  const lleva = ahora - p.desde;
  const falta = (ms: number) => Math.max(0, ms);
  if (p.toco) return falta(TOCO_MS - (ahora - p.toco.en));
  if (p.fase === "preparar") return falta(PREPARAR_MS - lleva);
  if (p.fase === "robo") return falta(TRIBUS.roboSegundos * 1000 - lleva);
  if (p.fase !== "pregunta") return 0;
  if (p.reparto.juego === "tribus") return falta(TRIBUS.segundos * 1000 - lleva);
  if (p.reparto.juego === "quien") {
    const k = pistasVistas(lleva);
    return falta((k < QUIEN.pistas ? k * QUIEN.pistaMs : QUIEN_RONDA_MS) - lleva);
  }
  return falta(Math.min(ESGRIMA.segundos * 1000 - lleva, p.primero === null ? Infinity : ESGRIMA.ventanaMs - (ahora - p.primero)));
}

/** Pone la partida al día con la hora: contestan los compañeros y se acaban los relojes. Devuelve null si no cambió nada. */
export function avanzarLocal(p: PartidaLocal, ahora: number, azar: Azar): PartidaLocal | null {
  if (p.fase === "fin") return null;
  if (p.fase === "preparar") return ahora - p.desde >= PREPARAR_MS ? abrir(p, "pregunta", ahora, azar) : null;
  if (p.fase === "revelar") return !p.juntos && ahora - p.desde >= VER_MS ? seguirLocal(p, ahora, azar) : null;
  const q = rondaDe(p);
  for (const [k, en] of Object.entries(p.bots)) {
    const n = Number(k);
    const nivel = p.sillas[n].bot;
    if (!nivel || ahora < en || p.resp[n]) continue;
    const malas = q.opciones.filter((o) => o !== q.correcta && !quitadas(p).includes(o));
    const o = azar() < BOT_PREGUNTA[nivel].acierta || !malas.length ? q.correcta : malas[Math.floor(azar() * malas.length)];
    const x = responderLocal(p, n, o, ahora, azar);
    if (x) return x;
  }
  if (p.reparto.juego === "quien" && !p.toco ? ahora - p.desde < QUIEN_RONDA_MS : quedaLocal(p, ahora) > 0) return null;
  // se acabó el tiempo: de quien tocó su botón (queda fuera de la ronda) o de la ronda entera
  if (p.toco) {
    const x: PartidaLocal = { ...p, resp: { ...p.resp, [p.toco.silla]: { o: "", ms: 0, pistas: QUIEN.pistas } }, toco: null, desde: p.reparto.juego === "quien" ? p.desde + ahora - p.toco.en : ahora };
    return p.sillas.some((_, n) => !x.resp[n]) ? x : revelar(x, ahora);
  }
  if (p.reparto.juego === "tribus" && p.fase === "pregunta") return abrir({ ...p, resp: { [enTurnoLocal(p)]: { o: "", ms: 0, pistas: 0 } } }, "robo", ahora, azar);
  return revelar(p, ahora);
}

// ---------------------------------------------------------------- lo que se ve (igual que lo manda el servidor)
export type VistaPreguntas = EsgrimaVista | TribusVista | QuienVista;

/** La partida como la ve la silla `yo` (en el mismo aparato, la de quien contesta; null: el que mira). */
export function vistaLocal(p: PartidaLocal, yo: number | null, ahora: number): VistaPreguntas {
  const restanteMs = quedaLocal(p, ahora);
  const fase = p.fase === "fin" ? "revelar" : p.fase;
  const tabla = ordenDe(p).map((n) => ({ pj: n, nombre: p.sillas[n].nombre, puntos: p.puntos[n], yo: n === yo }));
  const mia = yo === null ? null : p.resp[yo]?.o || null;
  const buenas = fase === "revelar" ? aciertosDe(p) : [];
  const respondieron = Object.keys(p.resp).length;
  const r = p.reparto;
  if (r.juego === "tribus") {
    const q = r.rondas[p.ronda];
    const turno = enTurnoLocal(p);
    const fallo = p.resp[turno]?.o && p.resp[turno].o !== q.correcta ? p.resp[turno].o : null;
    return {
      juego: "tribus",
      turno: p.ronda + 1,
      turnos: r.rondas.length,
      fase,
      restanteMs,
      segundos: p.toco ? TOCO_MS / 1000 : fase === "robo" ? TRIBUS.roboSegundos : TRIBUS.segundos,
      enTurno: turno,
      miTribu: p.juntos ? null : yo,
      puedoResponder: p.juntos ? puedeLocal(p, p.toco?.silla ?? turno) : yo !== null && puedeLocal(p, yo),
      respondioMiTribu: p.juntos || (fase === "robo") === (yo === turno) ? null : mia,
      pregunta: fase === "pregunta" || fase === "robo" ? { texto: q.texto, opciones: q.opciones.filter((o) => !quitadas(p).includes(o)), quitada: fase === "robo" ? fallo : null } : null,
      revelado: fase === "revelar" ? { texto: q.texto, correcta: q.correcta, explica: q.explica, ref: q.ref, gano: p.gano, falloTurno: fallo } : null,
      tribus: p.sillas.map((s, n) => ({ n, ...TRIBUS_EQUIPOS[n], puntos: p.puntos[n], miembros: p.juntos ? [] : [s.nombre] })),
    };
  }
  if (r.juego === "quien") {
    const q = r.rondas[p.ronda];
    const puntos = mia === q.correcta && yo !== null ? puntosQuien(p.resp[yo].pistas) : 0;
    return {
      juego: "quien",
      ronda: p.ronda + 1,
      rondas: r.rondas.length,
      fase: fase === "pregunta" || fase === "robo" ? "pistas" : fase,
      restanteMs,
      pistas: fase === "preparar" ? [] : q.pistas.slice(0, pistasLocal(p, ahora)),
      totalPistas: QUIEN.pistas,
      opciones: fase === "preparar" ? [] : q.opciones,
      miRespuesta: fase === "revelar" ? null : mia,
      respondieron,
      revelado: fase === "revelar" ? { nombre: q.correcta, verso: q.verso, aciertos: buenas.map(([n, x]) => ({ nombre: p.sillas[n].nombre, pistas: x.pistas, puntos: puntosQuien(x.pistas) })), mia, bien: mia === q.correcta, puntos } : null,
      tabla,
    };
  }
  const q = r.rondas[p.ronda];
  const primero = buenas[0]?.[0] ?? null;
  const aciertos = aciertosDe(p);
  return {
    juego: "esgrima",
    ronda: p.ronda + 1,
    rondas: r.rondas.length,
    fase: fase === "robo" ? "pregunta" : fase,
    restanteMs,
    segundos: ESGRIMA.segundos,
    pregunta: fase === "pregunta" ? { modo: q.modo, muestra: q.muestra, opciones: q.opciones } : null,
    miRespuesta: fase === "pregunta" ? mia : null,
    respondieron,
    yaAcerto: fase === "pregunta" && aciertos.length ? p.sillas[aciertos[0][0]].nombre : null,
    revelado:
      fase === "revelar"
        ? {
            modo: q.modo, muestra: q.muestra, correcta: q.correcta, verso: q.verso, primero: primero === null ? null : p.sillas[primero].nombre,
            aciertos: buenas.map(([n, x]) => ({ nombre: p.sillas[n].nombre, ms: x.ms })), mia, bien: mia === q.correcta, puntos: mia !== q.correcta ? 0 : primero === yo ? ESGRIMA.primero : ESGRIMA.acierto,
          }
        : null,
    tabla,
  };
}

/** Las sillas de la que va ganando a la última (a iguales puntos, la que tardó menos). */
const ordenDe = (p: PartidaLocal) => p.sillas.map((_, n) => n).sort((a, b) => p.puntos[b] - p.puntos[a] || p.tiempo[a] - p.tiempo[b] || a - b);

/** Cómo terminó: quiénes ganaron (varios si empatan en puntos) y la tabla en orden. */
export function resultadoLocal(p: PartidaLocal): { ganadores: number[]; filas: { silla: number; puntos: number; gano: boolean }[] } {
  const mejor = Math.max(...p.puntos);
  const filas = ordenDe(p);
  // contra la computadora, el empate en puntos lo rompe la rapidez (como en las salas); entre tribus o en el mismo aparato, se comparte
  const comparte = p.juntos || p.reparto.juego === "tribus";
  const ganadores = mejor <= 0 ? [] : comparte ? filas.filter((n) => p.puntos[n] === mejor) : filas.slice(0, 1);
  return { ganadores, filas: filas.map((silla) => ({ silla, puntos: p.puntos[silla], gano: ganadores.includes(silla) })) };
}
