/**
 * Los juegos de preguntas en un solo aparato (pedido de Luis, 26-dic-2026 y 1-ene-2027): «Las doce tribus», «Esgrima bíblica»
 * (también «con la Biblia en la mano») y «¿Quién soy?», contra la computadora o varios alrededor del mismo teléfono.
 *
 * - Las preguntas las reparte el servidor, una partida entera (server/juegos-preguntas.ts); las de «¿Quién soy?», el mismo
 *   aparato (`repartoQuien`, con los personajes de shared/mente/soy.ts).
 * - Todo es puro y se puede REPETIR: la hora llega de afuera, en milisegundos de partida (sin contar las pausas: `Reloj`), y el
 *   azar sale de la semilla y del lugar de la partida, nunca de cuántas veces se llama a `avanzarLocal`. Cada suceso (contesta
 *   la computadora, se acaba un reloj) pasa a su hora exacta. Así el servidor repite la partida antes de sumar (`rejuegaDePreguntas`).
 * - Sale la misma vista que manda el servidor en las salas en línea, y en `local` lo propio de un aparato.
 * - Varios en un mismo aparato no suma: nadie sabría de quién es.
 */
import type { Verso } from "./ciudad";
import { esNivelBot, nombreDeBot, type NivelBot } from "./mesa";
import { azarDeJugada, type PartidaJugada } from "./mesa/repetir";
import type { Hechos } from "./mesa/avance";
import { baraja } from "./mente/base";
import type { Persona } from "./mente/soy";
import { BOT_PISTAS, BOT_PREGUNTA, ESGRIMA, PREPARAR_MS, QUIEN, QUIEN_RONDA_MS, TRIBUS, pistasVistas, puntosQuien, type EsgrimaVista, type QuienVista, type TribusVista } from "./juegos-grupo";
import { DOCE_TRIBUS, PUNTOS_TRIBUS, dosQueNoSon, estaGastada, loDeCada, puedeAyuda, tribuDe, valeRobo, valeTurno, type ClaseAyuda, type LoDeCada, type Tribu } from "./tribus";
import { acertoTribu, hechosDeEsgrima, hechosDeTribus, notaDeTodas, ventaja, type NotaEsgrima, type NotaTribus } from "./preguntas-hechos";

export type JuegoPreguntas = "quien" | "esgrima" | "tribus";
export const ORDEN_PREGUNTAS: readonly JuegoPreguntas[] = ["quien", "esgrima", "tribus"];
export const esPreguntas = (x: unknown): x is JuegoPreguntas => (ORDEN_PREGUNTAS as readonly unknown[]).includes(x);

// ---------------------------------------------------------------- lo que se elige
export type RelojLocal = "normal" | "calma" | "sin";
/** Con calma, todo dura el doble (también lo que tarda la computadora); sin reloj, nada se acaba solo. */
const RITMO: Record<RelojLocal, number> = { normal: 1, calma: 2, sin: 2 };
export const CUANTAS: Record<JuegoPreguntas, readonly [number, number, number]> = { tribus: [8, 12, 20], esgrima: [8, 12, 20], quien: [6, 10, 15] };
/** De qué parte de la Biblia: los libros, por su número. En «Esgrima», solo partes con cincuenta versículos o más. */
export const PARTES_BIBLIA: Record<string, { nombre: string; de: number; a: number; juegos: readonly JuegoPreguntas[] }> = {
  todo: { nombre: "Toda la Biblia", de: 1, a: 66, juegos: ["tribus", "esgrima"] },
  antiguo: { nombre: "Antiguo Testamento", de: 1, a: 39, juegos: ["tribus", "esgrima"] },
  nuevo: { nombre: "Nuevo Testamento", de: 40, a: 66, juegos: ["tribus", "esgrima"] },
  ley: { nombre: "La ley", de: 1, a: 5, juegos: ["tribus"] },
  historia: { nombre: "Historia", de: 6, a: 17, juegos: ["tribus"] },
  comienzos: { nombre: "La ley e historia", de: 1, a: 17, juegos: ["esgrima"] },
  poesia: { nombre: "Poesía y sabiduría", de: 18, a: 22, juegos: ["esgrima"] },
  profetas: { nombre: "Los profetas", de: 23, a: 39, juegos: ["tribus", "esgrima"] },
  evangelios: { nombre: "Evangelios y Hechos", de: 40, a: 44, juegos: ["tribus", "esgrima"] },
  cartas: { nombre: "Cartas y Apocalipsis", de: 45, a: 66, juegos: ["tribus", "esgrima"] },
};
export const partesDe = (juego: JuegoPreguntas) => Object.entries(PARTES_BIBLIA).flatMap(([id, x]) => (x.juegos.includes(juego) ? [{ id, nombre: x.nombre }] : []));

export type OpcionesPreguntas = { preguntas: number; reloj: RelojLocal; parte: string; /** «Esgrima» con la Biblia en la mano: la pantalla dirige y los demás dicen si lo leyó bien. */ biblia: boolean };
/** Lo elegido, limpio: lo que no vale queda como viene de fábrica. */
export function opcionesPreguntas(juego: JuegoPreguntas, x: Record<string, unknown> = {}): OpcionesPreguntas {
  const pide = String(x.parte), parte = Object.hasOwn(PARTES_BIBLIA, pide) && PARTES_BIBLIA[pide].juegos.includes(juego) ? pide : "todo", n = Number(x.preguntas);
  return {
    preguntas: CUANTAS[juego].includes(n) ? n : CUANTAS[juego][juego === "quien" ? 0 : 1],
    reloj: x.reloj === "calma" || x.reloj === "sin" ? x.reloj : "normal",
    parte,
    biblia: juego === "esgrima" && (x.biblia === true || x.biblia === "1"),
  };
}
export const RELOJES: Record<RelojLocal, string> = { normal: "Normal", calma: "Con calma", sin: "Sin reloj" };
/** Lo elegido, con palabras: [qué, cuál]. La primera de `tribus` es la de la persona. */
export function textosDePreguntas(juego: JuegoPreguntas, x: Record<string, string>): [opcion: string, valor: string][] {
  const o = opcionesPreguntas(juego, x), mia = tribuDe(x.tribus?.split(",")[0]);
  return [...(mia ? [["Tu tribu", mia.nombre] as [string, string]] : []), ["Preguntas", String(o.preguntas)], ["De la Biblia", PARTES_BIBLIA[o.parte].nombre], ...(o.reloj === "normal" ? [] : [["Reloj", RELOJES[o.reloj]] as [string, string]])];
}
/** Entre tribus, todas contestan las mismas: con tres salen 9, 12 o 21. */
export const cuantasPreguntas = (juego: JuegoPreguntas, preguntas: number, sillas: number) => (juego === "tribus" ? Math.ceil(preguntas / sillas) * sillas : preguntas);

// ---------------------------------------------------------------- el reparto
/** `id`: cuál es (el teléfono recuerda las últimas, y pide que no salgan pronto: `vistas`). */
type Comun = { id: string; opciones: string[]; correcta: string };
/** `enteras`: el versículo entero de cada opción cortada con «…» (el entero está en todas las lenguas; el cortado, no). */
export type RondaEsgrima = Comun & { modo: "cita" | "verso"; muestra: string; verso: Verso; enteras?: string[] };
export type RondaTribus = Comun & { texto: string; explica: string; ref: string };
/** `refs`: dónde se lee cada pista. `verso`: null si sus pistas salen de shared/mente/soy. */
export type RondaQuien = Comun & { pistas: string[]; refs?: string[]; verso: Verso | null };
type Rondas = { juego: "esgrima"; rondas: RondaEsgrima[] } | { juego: "tribus"; rondas: RondaTribus[]; /** Las de «Otra pregunta», más fáciles. */ repuesto: RondaTribus[] } | { juego: "quien"; rondas: RondaQuien[] };
/** `semana` y `vistas`: lo que hace falta para volver a repartir la misma. */
export type Reparto = Rondas & { semilla: number; semana?: string; vistas?: string[] };

export type PideReparto = { semilla: number; nivel: NivelBot; sillas: number; vistas?: readonly string[] } & OpcionesPreguntas;
/** Cuántas de las últimas se mandan para que no salgan pronto. */
export const VISTAS_MAX = 120;
/** De dónde se pide el reparto. */
export const rutaReparto = (juego: JuegoPreguntas, o: PideReparto) =>
  `/api/juegos-preguntas/${juego}?${new URLSearchParams({ semilla: String(o.semilla), nivel: o.nivel, sillas: String(o.sillas), preguntas: String(o.preguntas), parte: o.parte, ...(o.biblia && { biblia: "1" }), ...(o.vistas?.length && { vistas: o.vistas.slice(0, VISTAS_MAX).join("|") }) })}`;

/** El reparto de «¿Quién soy?» con los personajes de shared/mente/soy (`personasDe(lengua)`), todos con retrato. */
export function repartoQuien(personas: readonly Persona[], semilla: number, cuantas: number, vistas: readonly string[] = []): Reparto {
  const azar = azarDeJugada(semilla, 0), orden = baraja(azar, personas).sort((a, b) => Number(vistas.includes(a.id)) - Number(vistas.includes(b.id)));
  const rondas = orden.slice(0, cuantas).map((x): RondaQuien => {
    // los otros nombres hablan igual y, si se puede, son de su mismo tiempo: así ninguna pista los descarta sola
    const otros = baraja(azar, personas.filter((y) => y.s === x.s && y.id !== x.id)).sort((a, b) => Number(b.g === x.g) - Number(a.g === x.g));
    return { id: x.id, opciones: baraja(azar, [x, ...otros.slice(0, QUIEN.opciones - 1)].map((y) => y.n)), correcta: x.n, pistas: x.p.map((p) => p.t), refs: x.p.map((p) => p.ref), verso: null };
  });
  return { juego: "quien", rondas, semilla };
}

// ---------------------------------------------------------------- la partida
/** Quien juega: una persona o un grupo, o la computadora. `tribu`: la suya en «Las doce tribus». */
export type Silla = { nombre: string; bot: NivelBot | null; tribu?: string };
type Respuesta = { o: string; ms: number; pistas: number };
/** Lo que hará la computadora: cuándo contesta, si la sabe, y cuándo usa su ayuda. */
type PlanBot = { en: number; sabe: boolean; dado: number; ayuda: number | null };
export type FaseLocal = "preparar" | "pregunta" | "robo" | /** Con la Biblia en la mano: el versículo está a la vista y los demás dicen si lo leyó bien. */ "lectura" | "revelar" | "fin";
/**
 * Lo que se puede hacer: contestar (el número de la opción), tocar su botón («¡Lo sé!», «La robamos»), usar la ayuda, pasar
 * (nadie la sabe) y seguir. Con la Biblia en la mano: ver el versículo, y decir si lo leyó bien («mal» sin verlo todavía: tocó sin
 * querer, y todos siguen buscando).
 */
export type JugadaLocal = number | "toca" | "ayuda" | "pasar" | "seguir" | "ver" | "bien" | "mal";
export type PartidaLocal = {
  reparto: Reparto;
  sillas: Silla[];
  nivel: NivelBot;
  opciones: OpcionesPreguntas;
  ronda: number;
  fase: FaseLocal;
  /** La hora de lo último que pasó. */
  t: number;
  /** Cuándo empezó la fase (corrido por el rato que el reloj estuvo parado) y cuándo se acaba (null: no se acaba sola). */
  desde: number;
  hasta: number | null;
  /** Varios en un aparato: quién tocó su botón. El reloj de la ronda espera su respuesta. */
  toco: { silla: number; en: number; hasta: number | null } | null;
  resp: Record<number, Respuesta>;
  bots: Record<number, PlanBot>;
  puntos: number[];
  tiempo: number[];
  /** Quién se llevó la pregunta (en «Las doce tribus» y con la Biblia en la mano). */
  gano: { silla: number; como: "turno" | "robo" } | null;
  /** «Las doce tribus», cuando contestan todas: lo que le dejó la pregunta a cada una (al revelar). */
  cada: LoDeCada[] | null;
  /** «Las doce tribus»: la ayuda usada en esta pregunta, las respuestas quitadas, la pregunta cambiada, cuántas veces usó cada una la suya y los puntos con que empezó la vuelta. */
  ayuda: ClaseAyuda | null;
  tachadas: string[];
  cambiada: number | null;
  usos: number[];
  inicio: number[];
  notas: (NotaTribus | NotaEsgrima)[];
  jugadas: [number, JugadaLocal, number][];
};

/** Para decir quién la sabe: lo que tiene para contestar quien tocó su botón. */
export const TOCO_MS = 10_000;
/** Lo que les queda por lo menos a los demás cuando alguien toca y falla. */
const QUEDA_MS = 6_000;
/** Contra la computadora, lo que se queda la respuesta a la vista (con «Seguir» se pasa antes). En las tribus se cuenta paso a paso, y después se lee. */
export const VER_MS = 9_000, VER_TRIBUS_MS = 16_000;
/** La computadora usa su ayuda al comienzo: si cambia la pregunta, que los demás no la hayan contestado ya. */
const AYUDA_PRONTO_MS = 2_800;
/** «Esgrima»: lo que tarda la computadora en leer las cuatro opciones, además de pensar (una persona también las lee). */
const LEER_MS: Record<NivelBot, { cita: number; verso: number }> = { facil: { cita: 3_000, verso: 1_000 }, normal: { cita: 3_000, verso: 1_000 }, dificil: { cita: 5_000, verso: 3_000 } };
/** Lo que hay para hallarla en la Biblia. */
export const BIBLIA_MS = 90_000;

/** ¿Hay varias personas en el aparato? Entonces cada una tiene su botón, y la partida no suma. */
export const sonVarios = (p: Pick<PartidaLocal, "sillas">) => p.sillas.filter((s) => !s.bot).length > 1;
/**
 * «Las doce tribus» contra la computadora: contestan todas a la vez, y cada respuesta suma para quien la dio. Con varios en el aparato
 * no se puede contestar en secreto: ahí contesta la del turno y, si falla, las demás la roban con su botón.
 */
export const contestanTodas = (p: PartidaLocal) => esTribus(p) && !sonVarios(p);
export const enTurnoLocal = (p: PartidaLocal) => p.ronda % p.sillas.length;
export const tribuEn = (p: PartidaLocal, n: number): Tribu => tribuDe(p.sillas[n].tribu) ?? DOCE_TRIBUS[n];
const esTribus = (p: PartidaLocal) => p.reparto.juego === "tribus";
const gastada = (p: PartidaLocal, n: number) => estaGastada(tribuEn(p, n).ayuda, p.usos[n]);
const rondaDe = (p: PartidaLocal) => (p.reparto.juego === "tribus" && p.cambiada !== null ? p.reparto.repuesto[p.cambiada] : p.reparto.rondas[p.ronda]);
const ritmo = (p: PartidaLocal) => RITMO[p.opciones.reloj];
/** Cuándo se acaba algo que dura `ms`. */
const plazo = (p: PartidaLocal, t: number, ms: number) => (p.opciones.reloj === "sin" ? null : t + ms * ritmo(p));
/** A quién le toca contestar en esta fase y no lo ha hecho. */
const falta = (p: PartidaLocal, n: number) => !p.resp[n] && (!esTribus(p) || contestanTodas(p) || (p.fase === "robo") !== (n === enTurnoLocal(p)));
const faltan = (p: PartidaLocal) => p.sillas.flatMap((_, n) => (falta(p, n) ? [n] : []));
/** ¿Hay que tocar el botón antes de contestar? */
const conBoton = (p: PartidaLocal) => sonVarios(p) && (!esTribus(p) || p.fase === "robo");
/** Las que puede elegir la silla `n`: sin las que ya fallaron otros ni las que quitó su ayuda. */
const abiertas = (p: PartidaLocal, n: number | null) => {
  const no = p.fase === "robo" || (sonVarios(p) && !esTribus(p)) ? Object.values(p.resp).map((r) => r.o) : contestanTodas(p) && n !== enTurnoLocal(p) ? [] : p.tachadas;
  return rondaDe(p).opciones.filter((o) => !no.includes(o));
};
/** Cuántas pistas se ven (con el reloj parado, las que había al tocar el botón). */
export const pistasLocal = (p: PartidaLocal, t: number) => (p.fase === "revelar" || p.fase === "fin" ? QUIEN.pistas : p.fase === "preparar" ? 0 : pistasVistas(((p.toco?.en ?? t) - p.desde) / ritmo(p)));

export function empezarLocal(reparto: Reparto, sillas: Silla[], nivel: NivelBot, opciones: OpcionesPreguntas): PartidaLocal {
  const ceros = sillas.map(() => 0);
  return {
    reparto, sillas, nivel, opciones, ronda: 0, fase: "preparar", t: 0, desde: 0, hasta: PREPARAR_MS, toco: null, resp: {}, bots: {}, puntos: ceros, tiempo: ceros, gano: null, cada: null,
    ayuda: null, tachadas: [], cambiada: null, usos: ceros, inicio: ceros, notas: [], jugadas: [],
  };
}

/** Lo que hará cada compañero al que le toca. Su azar sale de la semilla, la pregunta, la fase y su silla. */
function planear(p: PartidaLocal): PartidaLocal {
  const bots: Record<number, PlanBot> = {}, entre = (azar: () => number, [a, b]: readonly [number, number]) => Math.round((a + (b - a) * azar()) * ritmo(p));
  for (const n of faltan(p)) {
    const nivel = p.sillas[n].bot;
    if (!nivel) continue;
    const azar = azarDeJugada(p.reparto.semilla, 1 + p.ronda * 32 + (p.fase === "robo" ? 16 : p.cambiada !== null ? 8 : 0) + n), de = rondaDe(p).opciones.length;
    let en = entre(azar, p.fase === "robo" ? [2500, 8500] : BOT_PREGUNTA[nivel].ms);
    if (p.reparto.juego === "esgrima") en += LEER_MS[nivel][p.reparto.rondas[p.ronda].modo] * ritmo(p);
    if (p.reparto.juego === "quien") {
      const [a, b] = BOT_PISTAS[nivel];
      en = (a - 1 + Math.floor(azar() * (b - a + 1))) * QUIEN.pistaMs * ritmo(p) + entre(azar, [1500, 6000]);
    }
    // la sabe o prueba suerte entre las que quedan: así acierta lo que dice su nivel (la cambiada es más fácil)
    const k = (BOT_PREGUNTA[nivel].acierta - 1 / de) / (1 - 1 / de), sabe = azar() < (p.cambiada !== null ? (k + 1) / 2 : k);
    bots[n] = { en: p.desde + en, sabe, dado: azar(), ayuda: p.fase === "pregunta" && puedeAyudar(p, n) && (tribuEn(p, n).ayuda === "doble") === sabe ? p.desde + Math.round(contestanTodas(p) ? Math.min(en / 2, AYUDA_PRONTO_MS * ritmo(p)) : en / 2) : null };
  }
  return { ...p, bots };
}

function abrir(p: PartidaLocal, fase: "pregunta" | "robo", t: number): PartidaLocal {
  const ms = fase === "robo" ? TRIBUS.roboSegundos * 1000 : esTribus(p) ? TRIBUS.segundos * 1000 : p.reparto.juego === "quien" ? QUIEN_RONDA_MS : p.opciones.biblia ? BIBLIA_MS : ESGRIMA.segundos * 1000;
  const x: PartidaLocal = { ...p, fase, t, desde: t, hasta: plazo(p, t, ms), toco: null };
  if (fase === "pregunta") Object.assign(x, { resp: {}, gano: null, cada: null, ayuda: null, tachadas: [], cambiada: null, inicio: enTurnoLocal(p) ? p.inicio : p.puntos });
  return planear(x);
}

/** Quiénes acertaron esta ronda, del más rápido al más lento. */
function aciertosDe(p: PartidaLocal): [number, Respuesta][] {
  const { correcta } = rondaDe(p);
  return Object.entries(p.resp).filter(([, r]) => r.o === correcta).map(([n, r]): [number, Respuesta] => [Number(n), r]).sort((a, b) => a[1].ms - b[1].ms || a[0] - b[0]);
}

/** Lo que vale la pregunta para quien la acierte ahora. */
const valeAhora = (p: PartidaLocal, n: number) => (p.fase === "robo" ? valeRobo(tribuEn(p, n).ayuda, gastada(p, n)) : n === enTurnoLocal(p) ? valeTurno(p.ayuda) : PUNTOS_TRIBUS.robo);
/** Lo que le dejó a cada tribu la pregunta que contestaron todas. */
const loDeTodas = (p: PartidaLocal) =>
  loDeCada(new Map(Object.entries(p.resp).map(([n, r]) => [Number(n), r.o])), { correcta: rondaDe(p).correcta, turno: enTurnoLocal(p), usada: p.ayuda, ayudas: p.sillas.map((_, n) => tribuEn(p, n).ayuda), gastadas: p.sillas.map((_, n) => gastada(p, n)) });

/** Reparte los puntos de la ronda y la deja a la vista. */
function revelar(p: PartidaLocal, t: number): PartidaLocal {
  const puntos = [...p.puntos], tiempo = [...p.tiempo], usos = [...p.usos], buenas = aciertosDe(p), r = p.reparto;
  let nota: NotaTribus | NotaEsgrima, gano = p.gano, cada: LoDeCada[] | null = null;
  if (contestanTodas(p)) {
    cada = loDeTodas(p);
    const x = notaDeTodas(cada, enTurnoLocal(p), p.ayuda, (n) => p.resp[n].ms);
    for (const c of cada) (puntos[c.tribu] += c.puntos), c.entero && usos[c.tribu]++;
    gano = x.gano === null ? null : { silla: x.gano, como: x.robo ? "robo" : "turno" };
    nota = x;
  } else if (r.juego === "tribus") {
    let ayuda = p.gano?.como === "turno" ? p.ayuda : null;
    if (p.gano) {
      const n = p.gano.silla, vale = valeAhora(p, n);
      puntos[n] += vale;
      if (p.gano.como === "robo" && vale !== valeRobo("entero", true)) usos[n]++, (ayuda = "entero");
    }
    nota = { turno: enTurnoLocal(p), gano: p.gano?.silla ?? null, robo: p.gano?.como === "robo", ms: p.gano ? p.resp[p.gano.silla].ms : 0, ayuda };
  } else {
    buenas.forEach(([n, x], k) => {
      puntos[n] += r.juego === "quien" ? puntosQuien(x.pistas) : p.opciones.biblia || k ? ESGRIMA.acierto : ESGRIMA.primero;
      tiempo[n] += x.ms;
    });
    nota = { modo: r.juego === "esgrima" ? r.rondas[p.ronda].modo : "cita", aciertos: buenas.map(([n, x]) => [n, x.ms]) };
  }
  return { ...p, fase: "revelar", t, desde: t, hasta: sonVarios(p) ? null : plazo(p, t, esTribus(p) ? VER_TRIBUS_MS : VER_MS), toco: null, bots: {}, gano, cada, puntos, tiempo, usos, notas: [...p.notas, nota] };
}

/** Falló quien tocó su botón: el reloj sigue donde estaba para los demás (con un mínimo), y la computadora también esperó. */
function soltar(p: PartidaLocal, t: number): PartidaLocal {
  const paro = t - p.toco!.en, minimo = plazo(p, t, QUEDA_MS);
  const bots = Object.fromEntries(Object.entries(p.bots).map(([n, b]) => [n, { ...b, en: b.en + paro }]));
  return { ...p, toco: null, desde: p.desde + paro, hasta: p.hasta === null ? null : Math.max(p.hasta + paro, minimo!), bots };
}

function contestar(p: PartidaLocal, n: number, o: string, t: number): PartidaLocal {
  const bien = o === rondaDe(p).correcta;
  const x: PartidaLocal = { ...p, t, resp: { ...p.resp, [n]: { o, ms: (p.toco?.en ?? t) - p.desde, pistas: p.reparto.juego === "quien" ? pistasLocal(p, t) : 0 } } };
  if (contestanTodas(p)) return faltan(x).length ? x : revelar(x, t);
  if (esTribus(p) && bien) return revelar({ ...x, gano: { silla: n, como: p.fase === "robo" ? "robo" : "turno" } }, t);
  if (p.fase === "pregunta" && esTribus(p)) return abrir(x, "robo", t);
  if (!faltan(x).length || (bien && sonVarios(p))) return revelar(x, t);
  if (p.toco) return soltar(x, t);
  // contra la computadora: en cuanto alguien la halla, a los demás les quedan unos segundos
  if (bien && p.reparto.juego === "esgrima" && x.hasta !== null) return { ...x, hasta: Math.min(x.hasta, t + ESGRIMA.ventanaMs * ritmo(p)) };
  return x;
}

/** ¿Puede usar su ayuda ahora la tribu `n`? */
export const puedeAyudar = (p: PartidaLocal, n: number) => esTribus(p) && p.fase === "pregunta" && n === enTurnoLocal(p) && !p.resp[n] && !p.ayuda && puedeAyuda(tribuEn(p, n).ayuda, gastada(p, n), p.inicio, n);

function ayudar(p: PartidaLocal, n: number, t: number): PartidaLocal {
  const ayuda = tribuEn(p, n).ayuda, x: PartidaLocal = { ...p, t, ayuda, usos: p.usos.map((u, k) => (k === n ? u + 1 : u)) };
  if (ayuda === "quitar") return { ...x, tachadas: dosQueNoSon(rondaDe(p).opciones, rondaDe(p).correcta, azarDeJugada(p.reparto.semilla, 1 + p.ronda * 32 + 31)) };
  if (ayuda !== "cambiar") return x;
  // otra pregunta, con el reloj desde el comienzo (y quien ya había contestado, contesta la nueva)
  const cual = p.sillas.filter((_, k) => p.usos[k] && tribuEn(p, k).ayuda === "cambiar").length;
  return planear({ ...x, resp: {}, cambiada: cual, desde: t, hasta: plazo(p, t, TRIBUS.segundos * 1000) });
}

const siguiente = (p: PartidaLocal, t: number): PartidaLocal => (p.ronda + 1 >= p.reparto.rondas.length ? { ...p, fase: "fin", t, desde: t, hasta: null } : abrir({ ...p, ronda: p.ronda + 1 }, "pregunta", t));
/** Se le acabó el tiempo, pasó o falló: queda fuera de esta pregunta. */
const fuera = (p: PartidaLocal, n: number): PartidaLocal => ({ ...p, resp: { ...p.resp, [n]: { o: "", ms: 0, pistas: 0 } } });
/** Nadie más contesta: la pregunta pasa a robo o queda a la vista. */
const cerrar = (p: PartidaLocal, t: number) => (esTribus(p) && p.fase === "pregunta" && !contestanTodas(p) ? abrir(fuera(p, enTurnoLocal(p)), "robo", t) : revelar(p, t));
function fallarToque(p: PartidaLocal, t: number): PartidaLocal {
  const x = fuera({ ...p, t }, p.toco!.silla);
  return faltan(x).length ? soltar(x, t) : revelar(x, t);
}

/** Lo próximo que pasa solo, con su hora exacta (a la misma hora, antes la computadora que el reloj). */
function proximo(p: PartidaLocal): { en: number; haz: (t: number) => PartidaLocal } | null {
  if (p.toco) return p.toco.hasta === null ? null : { en: p.toco.hasta, haz: (t) => fallarToque(p, t) };
  let x = p.hasta === null ? null : { en: p.hasta, haz: (t: number) => (p.fase === "preparar" ? abrir(p, "pregunta", t) : p.fase === "revelar" ? siguiente(p, t) : cerrar(p, t)) };
  if (p.fase !== "pregunta" && p.fase !== "robo") return x;
  for (const [k, b] of Object.entries(p.bots).reverse()) {
    const n = Number(k), en = b.ayuda ?? b.en;
    if (!falta(p, n) || (x && en > x.en)) continue;
    x = { en, haz: (t) => {
      if (b.ayuda !== null) {
        const y = ayudar(p, n, t);
        return y.cambiada !== p.cambiada ? y : { ...y, bots: { ...y.bots, [n]: { ...b, ayuda: null } } };
      }
      const quedan = abiertas(p, n);
      return contestar(p, n, b.sabe ? rondaDe(p).correcta : quedan[Math.floor(b.dado * quedan.length)], t);
    } };
  }
  return x;
}

/** Pone la partida al día con la hora. Devuelve la misma si no pasó nada. */
export function avanzarLocal(p: PartidaLocal, t: number): PartidaLocal {
  for (let x = proximo(p); x && x.en <= t; x = proximo(p)) p = x.haz(x.en);
  return p;
}

function hacer(p: PartidaLocal, n: number, j: JugadaLocal, t: number): PartidaLocal | null {
  const jugando = p.fase === "pregunta" || p.fase === "robo", persona = !!p.sillas[n] && !p.sillas[n].bot, biblia = p.opciones.biblia;
  if (j === "seguir") return p.fase === "revelar" ? siguiente(p, t) : p.fase === "preparar" ? abrir(p, "pregunta", t) : null;
  if (j === "ver") return biblia && p.toco && p.fase === "pregunta" ? { ...p, t, fase: "lectura" } : null;
  if (j === "bien" || j === "mal") {
    if (j === "mal" && biblia && p.toco && p.fase === "pregunta") return soltar({ ...p, t }, t);
    if (p.fase !== "lectura" || !p.toco) return null;
    const x: PartidaLocal = { ...p, fase: "pregunta" };
    return j === "mal" ? fallarToque(x, t) : revelar({ ...x, t, gano: { silla: p.toco.silla, como: "turno" }, resp: { ...p.resp, [p.toco.silla]: { o: rondaDe(p).correcta, ms: p.toco.en - p.desde, pistas: 0 } } }, t);
  }
  if (!jugando) return null;
  if (j === "pasar") {
    const suyas = faltan(p).filter((k) => !p.sillas[k].bot);
    if (p.toco || !suyas.length) return null;
    const x = suyas.reduce(fuera, { ...p, t });
    return faltan(x).length ? x : cerrar(x, t);
  }
  if (!persona) return null;
  if (j === "toca") return conBoton(p) && !p.toco && falta(p, n) ? { ...p, t, toco: { silla: n, en: t, hasta: biblia ? null : plazo(p, t, TOCO_MS) } } : null;
  if (j === "ayuda") return puedeAyudar(p, n) ? ayudar(p, n, t) : null;
  const o = typeof j === "number" && !biblia && puedeLocal(p, n) ? rondaDe(p).opciones[j] : undefined;
  return o !== undefined && abiertas(p, n).includes(o) ? contestar(p, n, o, t) : null;
}

/** ¿Solo falta que conteste la computadora? Entonces no hay por qué esperarla: el que mira puede hacer correr el reloj. */
export const esperaBots = (p: PartidaLocal) => (p.fase === "pregunta" || p.fase === "robo") && !p.toco && faltan(p).every((n) => p.sillas[n].bot);

/** ¿Puede contestar ahora esta silla? (con varios en el aparato, después de tocar su botón) */
export const puedeLocal = (p: PartidaLocal, n: number): boolean => (p.fase === "pregunta" || p.fase === "robo") && !!p.sillas[n] && falta(p, n) && (conBoton(p) || p.toco ? p.toco?.silla === n : true);

/** Una jugada de la silla `n` a la hora `t`. Devuelve la partida nueva, o null si no vale. */
export function jugarLocal(p: PartidaLocal, n: number, j: JugadaLocal, t: number): PartidaLocal | null {
  const en = Math.max(p.t, Math.floor(t)), x = hacer(avanzarLocal(p, en), n, j, en);
  return x && { ...x, jugadas: [...x.jugadas, [n, j, en]] };
}
/** Contesta con el texto de la opción (como lo mandan las pantallas de la sala). */
export const responderLocal = (p: PartidaLocal, n: number, o: string, t: number) => jugarLocal(p, n, rondaDe(avanzarLocal(p, t)).opciones.indexOf(o), t);

/** Lo que falta para que se acabe el reloj de esta fase, o para la pista que sigue (0: no hay reloj). */
export function quedaLocal(p: PartidaLocal, t: number): number {
  const hasta = p.toco ? p.toco.hasta : p.hasta, k = pistasLocal(p, t);
  const pista = p.reparto.juego === "quien" && p.fase === "pregunta" && !p.toco && k < QUIEN.pistas ? p.desde + k * QUIEN.pistaMs * ritmo(p) : null;
  return Math.max(0, (pista ?? hasta ?? t) - t);
}

// ---------------------------------------------------------------- lo que se ve
/** Lo propio de un aparato. */
export type DeUnAparato = {
  fase: FaseLocal;
  varios: boolean;
  /** Hay un reloj corriendo (si no, no se dibuja). */
  conReloj: boolean;
  /** Quién tocó su botón, y quiénes pueden tocar el suyo ahora. */
  toco: number | null;
  pueden: number[];
  /** De quién es la respuesta que se espera ahora (las teclas 1, 2, 3 y 4 son suyas). */
  contesta: number | null;
  /** Quiénes quedaron fuera de esta pregunta. */
  fuera: number[];
  puedePasar: boolean;
  /** Lo que ya fallaron otros en esta pregunta (se ve tachado). */
  falladas: string[];
  /** «¿Quién soy?»: dónde se lee cada pista que ya salió, y cuánto dura el reloj que se ve. */
  refs?: string[];
  segundos?: number;
  /** Con la Biblia en la mano: el versículo, solo cuando ya se puede ver. */
  verso?: Verso | null;
};
export type VistaPreguntas = (EsgrimaVista | TribusVista | QuienVista) & { local: DeUnAparato };

/** «¿Quién soy?»: el retrato que va detrás del velo (es la respuesta: no se escribe ni se lee en voz alta antes de revelar). */
export const retratoLocal = (p: PartidaLocal) => p.reparto.rondas[p.ronda].id;

/** La partida como la ve la silla `yo` (con varios en el aparato, null). */
export function vistaLocal(p: PartidaLocal, yo: number | null, t: number): VistaPreguntas {
  const r = p.reparto, varios = sonVarios(p), turno = enTurnoLocal(p), jugando = p.fase === "pregunta" || p.fase === "robo";
  const fase = p.fase === "fin" ? "revelar" : p.fase === "lectura" ? "pregunta" : p.fase;
  const restanteMs = quedaLocal(p, t), tabla = ordenDe(p).map((n) => ({ pj: n, nombre: p.sillas[n].nombre, puntos: p.puntos[n], yo: n === yo }));
  const mia = yo === null ? null : p.resp[yo]?.o || null, buenas = aciertosDe(p), respondieron = Object.keys(p.resp).length;
  const contesta = !jugando || p.opciones.biblia ? null : p.toco ? p.toco.silla : conBoton(p) ? null : esTribus(p) && !contestanTodas(p) && p.fase === "pregunta" ? (p.sillas[turno].bot ? null : turno) : (faltan(p).find((n) => !p.sillas[n].bot) ?? null);
  const local: DeUnAparato = {
    fase: p.fase, varios, contesta, conReloj: (p.toco ? p.toco.hasta : p.hasta) !== null, toco: p.toco?.silla ?? null,
    pueden: jugando && conBoton(p) && !p.toco ? faltan(p).filter((n) => !p.sillas[n].bot) : [], fuera: jugando || p.fase === "lectura" ? Object.keys(p.resp).map(Number) : [],
    puedePasar: jugando && !p.toco && faltan(p).some((n) => !p.sillas[n].bot),
    falladas: jugando && conBoton(p) ? rondaDe(p).opciones.filter((o) => !abiertas(p, null).includes(o)) : [],
  };
  const segundos = (s: number) => ((p.toco ? TOCO_MS / 1000 : s) * ritmo(p));
  if (r.juego === "tribus") {
    const q = rondaDe(p) as RondaTribus, quien = p.toco?.silla ?? (varios ? (p.fase === "pregunta" ? turno : null) : yo), fallo = p.resp[turno]?.o && p.resp[turno].o !== q.correcta ? p.resp[turno].o : null, todas = contestanTodas(p);
    return {
      juego: "tribus",
      turno: p.ronda + 1,
      turnos: r.rondas.length,
      fase: fase as TribusVista["fase"],
      restanteMs,
      segundos: segundos(p.fase === "robo" ? TRIBUS.roboSegundos : TRIBUS.segundos),
      enTurno: turno,
      miTribu: varios ? null : yo,
      puedoResponder: varios ? contesta !== null : yo !== null && puedeLocal(p, yo),
      respondioMiTribu: varios ? null : mia,
      contestaron: todas && jugando ? Object.keys(p.resp).map(Number) : [],
      pregunta: jugando ? { texto: q.texto, opciones: abiertas(p, varios ? turno : yo), quitada: p.fase === "robo" ? fallo : null, vale: quien === null ? PUNTOS_TRIBUS.robo : valeAhora(p, quien), todas: q.opciones } : null,
      revelado: fase === "revelar" ? { texto: q.texto, correcta: q.correcta, explica: q.explica, ref: q.ref, gano: p.gano && { tribu: p.gano.silla, como: p.gano.como, puntos: valeGanado(p) }, falloTurno: fallo, cada: p.cada } : null,
      ayuda: p.ayuda,
      puedoAyuda: !p.sillas[turno].bot && puedeAyudar(p, turno),
      tribus: p.sillas.map((s, n) => {
        const { id, nombre, icono, color, ref, ayuda } = tribuEn(p, n);
        return { n, id, nombre, icono, color, ref, ayuda, gastada: gastada(p, n), aciertos: p.notas.filter((x) => "gano" in x && acertoTribu(x, n)).length, puntos: p.puntos[n], miembros: [s.nombre] };
      }),
      local,
    };
  }
  if (r.juego === "quien") {
    const q = r.rondas[p.ronda], puntos = mia === q.correcta && yo !== null ? puntosQuien(p.resp[yo].pistas) : 0, k = pistasLocal(p, t);
    return {
      juego: "quien",
      ronda: p.ronda + 1,
      rondas: r.rondas.length,
      fase: fase === "pregunta" || fase === "robo" ? "pistas" : fase,
      restanteMs,
      pistas: q.pistas.slice(0, k),
      totalPistas: q.pistas.length,
      opciones: p.fase === "preparar" ? [] : q.opciones,
      miRespuesta: fase === "revelar" ? null : mia,
      respondieron,
      revelado: fase === "revelar" ? { id: q.id, nombre: q.correcta, verso: q.verso ?? { ref: "", text: "" }, aciertos: buenas.map(([n, x]) => ({ nombre: p.sillas[n].nombre, pistas: x.pistas, puntos: puntosQuien(x.pistas) })), mia, bien: mia === q.correcta, puntos } : null,
      tabla,
      local: { ...local, refs: (q.refs ?? []).slice(0, k), segundos: segundos((k < q.pistas.length ? QUIEN.pistaMs : QUIEN.finalMs) / 1000) },
    };
  }
  const q = r.rondas[p.ronda], primero = buenas[0]?.[0] ?? null;
  return {
    juego: "esgrima",
    ronda: p.ronda + 1,
    rondas: r.rondas.length,
    fase: fase === "robo" ? "pregunta" : fase,
    restanteMs,
    segundos: segundos(p.opciones.biblia ? BIBLIA_MS / 1000 : ESGRIMA.segundos),
    pregunta: fase === "pregunta" ? { modo: q.modo, muestra: q.muestra, opciones: p.opciones.biblia ? [] : q.opciones, ...(q.enteras && { enteras: q.enteras }) } : null,
    miRespuesta: fase === "pregunta" ? mia : null,
    respondieron,
    yaAcerto: fase === "pregunta" && buenas.length ? p.sillas[buenas[0][0]].nombre : null,
    revelado:
      fase === "revelar"
        ? {
            modo: q.modo, muestra: q.muestra, correcta: q.correcta, verso: q.verso, primero: primero === null ? null : p.sillas[primero].nombre,
            aciertos: buenas.map(([n, x]) => ({ nombre: p.sillas[n].nombre, ms: x.ms })), mia, bien: mia === q.correcta, puntos: mia !== q.correcta ? 0 : primero === yo ? ESGRIMA.primero : ESGRIMA.acierto,
            eligio: Object.entries(p.resp).filter(([, x]) => x.o).sort((a, b) => a[1].ms - b[1].ms).map(([n, x]) => ({ nombre: p.sillas[+n].nombre, o: x.o })),
          }
        : null,
    tabla,
    local: p.opciones.biblia ? { ...local, verso: p.fase === "lectura" || fase === "revelar" ? q.verso : null } : local,
  };
}
/** Lo que se llevó quien ganó la pregunta que está a la vista. */
function valeGanado(p: PartidaLocal): number {
  const x = p.notas[p.ronda] as NotaTribus;
  if (p.cada) return p.cada.find((c) => c.tribu === x.gano)!.puntos;
  return x.robo ? valeRobo(x.ayuda === "entero" ? "entero" : "doble", false) : valeTurno(x.ayuda);
}

/** Las sillas de la que va ganando a la última (a iguales puntos, la que tardó menos). */
const ordenDe = (p: PartidaLocal) => p.sillas.map((_, n) => n).sort((a, b) => p.puntos[b] - p.puntos[a] || p.tiempo[a] - p.tiempo[b] || a - b);

/** Cómo va, o cómo terminó: quiénes ganan (varios si empatan en puntos) y la tabla en orden. */
export function resultadoLocal(p: PartidaLocal): { ganadores: number[]; filas: { silla: number; puntos: number; gano: boolean }[] } {
  const mejor = Math.max(...p.puntos), filas = ordenDe(p);
  // contra la computadora, el empate en puntos lo rompe la rapidez (como en las salas); entre tribus o en el mismo aparato, se comparte
  const ganadores = mejor <= 0 ? [] : sonVarios(p) || esTribus(p) ? filas.filter((n) => p.puntos[n] === mejor) : filas.slice(0, 1);
  return { ganadores, filas: filas.map((silla) => ({ silla, puntos: p.puntos[silla], gano: ganadores.includes(silla) })) };
}

// ---------------------------------------------------------------- pausar, guardar y seguir
/** El reloj de la partida: lo que lleva y desde cuándo corre (null: en pausa). Se guarda junto a la partida. */
export type Reloj = { va: number; desde: number | null };
export const horaDe = (r: Reloj, ahora: number) => Math.floor(r.va + (r.desde === null ? 0 : Math.max(0, ahora - r.desde)));
export const parar = (r: Reloj, ahora: number): Reloj => ({ va: horaDe(r, ahora), desde: null });
export const andar = (r: Reloj, ahora: number): Reloj => (r.desde === null ? { va: r.va, desde: ahora } : r);

// ---------------------------------------------------------------- repetirla para sumar
/** Lo que se manda a /api/mesa/avance/:juego/partida al terminar, o null si no suma (varios en el aparato, «¿Quién soy?», la Biblia en la mano). */
export function paraMandar(p: PartidaLocal): PartidaJugada | null {
  if (p.fase !== "fin" || sonVarios(p) || p.sillas[0].bot || p.reparto.juego === "quien" || p.opciones.biblia) return null;
  ultimo = p.reparto;
  const { preguntas, reloj, parte } = p.opciones, { semana, vistas } = p.reparto;
  return { nivel: p.nivel, semilla: p.reparto.semilla, sillas: p.sillas.length, opciones: { preguntas: String(preguntas), reloj, parte, ...(esTribus(p) && { tribus: p.sillas.map((_, n) => tribuEn(p, n).id).join(",") }), ...(semana && { semana }), ...(vistas?.length && { vistas }) }, jugadas: p.jugadas };
}
/** Las sillas de una partida contra la computadora: la persona va primero. */
export const contraLaComputadora = (juego: JuegoPreguntas, cuantas: number, nivel: NivelBot, tribus: readonly string[] = [], yo = "Tú"): Silla[] =>
  Array.from({ length: cuantas }, (_, n) => ({ nombre: n ? nombreDeBot(n) : yo, bot: n ? nivel : null, ...(juego === "tribus" && { tribu: tribus[n] }) }));

/** De dónde sale el reparto al repetir: en el servidor, de los bancos (server/juegos-preguntas.ts); en el aparato, el que se acaba de jugar. */
let ultimo: Reparto | null = null;
let repartidor = (juego: JuegoPreguntas, o: PideReparto & { semana?: string }): Reparto | null => (ultimo?.juego === juego && ultimo.semilla === o.semilla ? ultimo : null);
export const ponRepartidor = (fn: typeof repartidor) => void (repartidor = fn);

/** Lo que dejó la partida para el camino del juego (shared/mesa/caminos.ts). */
export const hechosLocal = (p: PartidaLocal, n: number): Hechos =>
  esTribus(p) ? hechosDeTribus(p.notas as NotaTribus[], n, p.puntos) : hechosDeEsgrima(p.notas as NotaEsgrima[], n, resultadoLocal(p).ganadores.includes(n) ? 1 : 0, ventaja(p.puntos, n));

/** Repite una partida contra la computadora. Devuelve los hechos de la persona (la silla 0), o null si alguna jugada no vale o no terminó. */
export function rejuegaDePreguntas(juego: JuegoPreguntas, p: PartidaJugada): { h: Hechos; mias: number } | null {
  const o = p.opciones, op = opcionesPreguntas(juego, { ...o, biblia: false }), tribus = String(o.tribus ?? "").split(",");
  if (juego === "quien" || !esNivelBot(p.nivel) || !(p.sillas >= 2 && p.sillas <= 4)) return null;
  if (juego === "tribus" && (tribus.length !== p.sillas || new Set(tribus).size !== p.sillas || !tribus.every(tribuDe))) return null;
  const vistas = Array.isArray(o.vistas) ? o.vistas.slice(0, VISTAS_MAX).map(String) : [];
  const r = repartidor(juego, { ...op, semilla: p.semilla, nivel: p.nivel, sillas: p.sillas, vistas, ...(typeof o.semana === "string" && { semana: o.semana }) });
  if (!r) return null;
  let x = empezarLocal(r, contraLaComputadora(juego, p.sillas, p.nivel, tribus), p.nivel, op);
  for (const [n, j, t] of p.jugadas) {
    const y = Number.isInteger(t) && t! >= x.t ? jugarLocal(x, n, j as JugadaLocal, t!) : null;
    if (!y) return null;
    x = y;
  }
  x = avanzarLocal(x, Infinity);
  const mias = x.jugadas.filter(([, j]) => typeof j === "number").length;
  return x.fase === "fin" && mias ? { h: hechosLocal(x, 0), mias } : null;
}
