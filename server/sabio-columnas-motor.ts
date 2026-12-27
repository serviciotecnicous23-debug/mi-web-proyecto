/**
 * El motor de las lámparas de «¿Quién es sabio?» (shared/sabio-columnas.ts), sin base de datos ni red: elige las preguntas de la
 * parte de la Biblia que guarda cada sabio, lleva el reloj, el aceite y los implementos, y saca los hechos al terminar. La
 * respuesta buena nunca viaja antes de contestar.
 */
import {
  COLUMNAS, FINAL, PRONTO_MS, deCapitulo, parteDe, reglasDe,
  type FinDeLampara, type Implemento, type LamparaVista, type Parte, type RespuestaDeLampara,
} from "@shared/sabio-columnas";
import { BANCO_SABIO, type FilaSabio } from "./sabio-banco";

/** Lo que puede tardar la red sin que cuente como falta. */
const GRACIA_MS = 2500;

export const DE_PARTE = new Map<Parte, FilaSabio[]>();
for (const q of BANCO_SABIO) {
  const p = parteDe(q.ref);
  if (p) DE_PARTE.set(p, [...(DE_PARTE.get(p) ?? []), q]);
}

export type Lampara = {
  id: string;
  k: number;
  preguntas: FilaSabio[];
  /** Las que esperan por si suenan los címbalos. */
  otras: FilaSabio[];
  n: number;
  orden: string[];
  quitadas: number[];
  servida: number;
  /** La palmera detuvo el reloj, el rollo mostró la cita y la ventana deja probar dos veces, en esta pregunta. */
  quieta: boolean;
  cita: boolean;
  dos: boolean;
  contestada: boolean;
  hechas: ("bien" | "mal")[];
  faltas: number;
  /** Las equivocadas, también las que perdonó un implemento. */
  errores: number;
  guardado: boolean;
  llevo: { id: Implemento; usado: boolean }[];
  aciertos: number;
  rapidas: number;
  racha: number;
  mejor: number;
  ultima: RespuestaDeLampara | null;
  tocada: number;
};
type Azar = () => number;
const mezclar = <T>(l: T[], azar: Azar): T[] => {
  const x = [...l];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};

/** Las preguntas de una lámpara: primero las que esa persona no ha visto, de la grada más baja a la más alta. */
export function elegir(k: number, vistas: ReadonlySet<string>, azar: Azar): { preguntas: FilaSabio[]; otras: FilaSabio[] } {
  const cuantas = reglasDe(k).preguntas, d = deCapitulo(k);
  const nuevas = (l: FilaSabio[]) => mezclar(l, azar).sort((a, b) => Number(vistas.has(a.id)) - Number(vistas.has(b.id)));
  if (d) {
    const l = nuevas(DE_PARTE.get(COLUMNAS[d.columna].parte)!.filter((q) => q.n > d.lampara * 5 && q.n <= d.lampara * 5 + 5));
    return { preguntas: l.slice(0, cuantas).sort((a, b) => a.n - b.n), otras: l.slice(cuantas, cuantas + 3) };
  }
  // la reina pregunta de las siete partes, y cada vez más hondo
  const partes = mezclar([...DE_PARTE.keys()], azar), orden = [...partes, ...mezclar(partes, azar)].slice(0, cuantas + 3), ya = new Set<string>();
  const saca = (p: Parte, n: number) => {
    const q = nuevas(DE_PARTE.get(p)!.filter((x) => !ya.has(x.id) && Math.abs(x.n - n) <= 1))[0];
    ya.add(q.id);
    return q;
  };
  const l = orden.map((p, i) => saca(p, Math.min(14, 6 + i)));
  return { preguntas: l.slice(0, cuantas), otras: l.slice(cuantas) };
}

const lleva = (x: Lampara, id: Implemento) => x.llevo.find((y) => y.id === id && !y.usado);
/** Pone la pregunta de ahora: baraja sus respuestas y echa a andar el reloj. */
function servir(x: Lampara, ahora: number, azar: Azar) {
  const q = x.preguntas[x.n];
  Object.assign(x, { orden: mezclar([q.correcta, ...q.falsas.slice(0, 3)], azar), quitadas: [], servida: ahora, quieta: false, cita: false, dos: false, contestada: false, ultima: null });
  // la pluma: en las tres últimas, una respuesta menos
  if (x.llevo.some((y) => y.id === "pluma") && x.n >= x.preguntas.length - 3) x.quitadas = [malas(x)[0]];
}
const malas = (x: Lampara) => x.orden.map((o, i) => [o, i] as const).filter(([o, i]) => o !== x.preguntas[x.n].correcta && !x.quitadas.includes(i)).map(([, i]) => i);

export function encender(id: string, k: number, llevo: Implemento[], vistas: ReadonlySet<string>, ahora: number, azar: Azar = Math.random): Lampara {
  const x: Lampara = {
    id, k, ...elegir(k, vistas, azar), n: 0, orden: [], quitadas: [], servida: ahora, quieta: false, cita: false, dos: false, contestada: false,
    hechas: [], faltas: 0, errores: 0, guardado: false, llevo: llevo.map((y) => ({ id: y, usado: false })), aciertos: 0, rapidas: 0, racha: 0, mejor: 0, ultima: null, tocada: ahora,
  };
  servir(x, ahora, azar);
  return x;
}

export function ver(x: Lampara, ahora: number): LamparaVista {
  const q = x.preguntas[x.n];
  return {
    id: x.id,
    k: x.k,
    hechas: x.hechas,
    faltas: x.faltas,
    llevo: x.llevo,
    pregunta: {
      id: q.id,
      n: x.n,
      texto: q.pregunta,
      opciones: x.orden,
      quitadas: x.quitadas,
      restan: x.quieta || x.contestada ? null : Math.max(0, reglasDe(x.k).segundos - (ahora - x.servida) / 1000),
      cita: x.cita ? q.ref : null,
      dos: x.dos,
    },
  };
}

/** Contesta (`elegida` null: se acabó el tiempo). Si la misma petición llega dos veces, devuelve lo mismo. */
export function contestar(x: Lampara, n: number, elegida: number | null, ahora: number): RespuestaDeLampara | null {
  if (n !== x.n || (elegida !== null && !x.orden[elegida])) return null;
  if (x.contestada || (elegida !== null && x.quitadas.includes(elegida))) return x.ultima;
  const q = x.preguntas[x.n], r = reglasDe(x.k), ms = ahora - x.servida;
  const tarde = elegida === null || (!x.quieta && ms > r.segundos * 1000 + GRACIA_MS), bien = !tarde && x.orden[elegida] === q.correcta;
  if (!bien && !tarde && x.dos) {
    x.dos = false;
    x.quitadas = [...x.quitadas, elegida];
    return (x.ultima = { bien: null, correcta: null, tarde: false, guardada: false, explica: null, ref: null, vista: ver(x, ahora), fin: null });
  }
  let guardada = false;
  if (bien) {
    x.aciertos++;
    x.mejor = Math.max(x.mejor, ++x.racha);
    if (ms < PRONTO_MS) x.rapidas++;
  } else {
    x.errores++;
    x.racha = 0;
    const granero = lleva(x, "granero");
    if (granero) guardada = granero.usado = true;
    else x.faltas++;
  }
  x.hechas = [...x.hechas, bien ? "bien" : "mal"];
  x.contestada = true;
  const apagada = x.faltas > r.faltas, ultima = x.n === x.preguntas.length - 1;
  return (x.ultima = { bien, correcta: x.orden.indexOf(q.correcta), tarde, guardada, explica: q.explica, ref: q.ref, vista: ver(x, ahora), fin: apagada || ultima ? hechos(x, !apagada) : null });
}
function hechos(x: Lampara, encendida: boolean): Omit<FinDeLampara, "sello" | "cuenta"> {
  return {
    encendida,
    aciertos: x.aciertos,
    h: {
      gano: encendida ? 1 : 0,
      aciertos: x.aciertos,
      rapidas: x.rapidas,
      racha: x.mejor,
      ...(encendida && { lamparas: 1, sinFallo: x.errores ? 0 : 1, sinAyuda: x.llevo.length ? 0 : 1 }),
    },
  };
}

/** La siguiente pregunta (la `n`). */
export function seguir(x: Lampara, n: number, ahora: number, azar: Azar = Math.random): LamparaVista | null {
  if (n === x.n) return ver(x, ahora);
  if (n !== x.n + 1 || !x.contestada || x.ultima?.fin) return null;
  x.n = n;
  servir(x, ahora, azar);
  return ver(x, ahora);
}

/** Usa un implemento en la pregunta abierta. */
export function usar(x: Lampara, id: Implemento, ahora: number, azar: Azar = Math.random): LamparaVista | null {
  const y = lleva(x, id);
  if (!y || x.contestada) return null;
  if (id === "rollo") x.cita = true;
  else if (id === "cincel") x.quitadas = [...x.quitadas, ...mezclar(malas(x), azar).slice(0, Math.max(0, malas(x).length - 1))];
  else if (id === "palmera") x.quieta = true;
  else if (id === "ventana") x.dos = true;
  else if (id === "aguja") {
    if (!x.faltas) return null;
    x.faltas--;
  } else if (id === "cimbalos") {
    const q = x.preguntas[x.n], otra = [...x.otras].sort((a, b) => Math.abs(a.n - q.n) - Math.abs(b.n - q.n))[0];
    if (!otra) return null;
    x.otras = x.otras.filter((o) => o !== otra);
    x.preguntas = x.preguntas.map((o, i) => (i === x.n ? otra : o));
    servir(x, ahora, azar);
  } else return null; // el granero y la pluma trabajan solos
  y.usado = true;
  return ver(x, ahora);
}

export const nivelDe = (k: number) => (k >= FINAL ? "dificil" : (["facil", "normal", "dificil"] as const)[k % 3]);
