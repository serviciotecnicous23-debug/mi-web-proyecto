/**
 * «Atrapa el fuego»: es de noche y del cielo cae fuego santo. Alguien corre por la calle con su lámpara en alto, y con lo que recoge se
 * van encendiendo las lámparas de los vecinos. Lo suyo:
 * - Las llamas caen en figuras (arcos, hélices, escaleras…) y cada una se puede recoger entera: nunca pide correr más de lo que se puede.
 * - La racha calienta la llama: crece, cambia de color, atrapa de más lejos y vale más. Una llama en el suelo la enfría; el agua, más.
 * - La lámpara gasta aceite. Si se apaga, el pábilo queda humeando (Isaías 42:3): unos segundos para salvarla con una llama más.
 * - Con la llama llena se aviva el fuego (2 Timoteo 1:6): por seis segundos todo viene hacia la lámpara y el agua no puede con ella.
 *
 * Cada cosa se pone por su HORA de llegada a la altura de la lámpara, y el viento ya va en la cuenta: por eso ninguna gota cae encima
 * del camino de una figura, sople lo que sople.
 *
 * La mano: 0, nada nuevo; de 1 a 201, de la orilla izquierda a la derecha. Con 300 más, además aviva el fuego.
 */
import { azarConSemilla, type Azar, type NivelBot } from "../mesa";
import type { Hechos } from "../mesa/avance";
import { entre, registra, seno, type Estado, type Inicio } from "./base";

/** La calle va de −`medio` a `medio`. Las cosas nacen en `cielo`; la llama de la lámpara está en `mano`. */
export const NOCHE = { medio: 4.4, cielo: 14.6, mano: 3.5, suelo: 0.25, atrapa: 0.82, moja: 0.52, rafaga: 1.15, nube: 11.4 };
/** Cuadros que dura cada cosa. */
export const DURA = { aviva: 360, humea: 250, mojada: 50, aviso: 85, sopla: 75, fiesta: 130, final: 210 };
/** Con cuántas llamas de racha sube el calor: ×2, ×3, ×4 y ×5. */
export const CALOR = [15, 40, 80, 140];
/** 0 llama · 1 llama dorada · 2 vasija de aceite · 3 gota */
export type Cosa = { i: number; k: number; x: number; y: number; ax: number; ay: number; v: number; /** Su figura, o 0. */ f: number; /** Cuánto la jala la lámpara. */ j: number; nace: number };
type Nivel = { cae: number; lado: number; d: number; pausa: number; gasta: number; agua: number; sana: number; malo: number; hueco: number; cuesta: number; /** Cuántas veces revive el pábilo, y con cuánta luz. */ salva: number; brasa: number };
/** `lado`: lo más rápido que se mueve un camino · `d`: cuadros entre llama y llama · `hueco`: lo que deja libre el agua a cada lado. */
export const NIVELES: Record<NivelBot, Nivel> = {
  facil: { cae: 4.7, lado: 3.9, d: 12, pausa: 42, gasta: 4.6, agua: 13, sana: 1.9, malo: 0.6, hueco: 1.7, cuesta: 14, salva: 5, brasa: 38 },
  normal: { cae: 6, lado: 5.7, d: 10, pausa: 30, gasta: 7.4, agua: 18, sana: 1.5, malo: 1, hueco: 1.4, cuesta: 18, salva: 3, brasa: 32 },
  dificil: { cae: 7.4, lado: 7.5, d: 9, pausa: 20, gasta: 9.6, agua: 22, sana: 1.25, malo: 1.4, hueco: 1.15, cuesta: 22, salva: 2, brasa: 28 },
};
/** Los cinco lugares: qué figuras caen, qué estorba y cuánto sopla (de 0 a 1). */
export const LUGARES: { id: string; de: string[]; malo: string[]; viento: number }[] = [
  { id: "jerusalen", de: ["serpiente", "arco", "zigzag", "aros", "cortina", "espiral"], malo: ["gotas", "nube", "justo", "gotas"], viento: 0.3 },
  { id: "camino", de: ["helice", "serpiente", "escalera", "arco", "cortina"], malo: ["gotas", "rafaga", "justo", "rafaga"], viento: 0.7 },
  { id: "templo", de: ["aros", "helice", "rios", "espiral", "arco", "cortina"], malo: ["justo", "aguacero", "gotas", "nube"], viento: 0.2 },
  { id: "carmelo", de: ["zigzag", "serpiente", "escalera", "rios", "cortina"], malo: ["aguacero", "nube", "justo", "nube", "aguacero"], viento: 0.5 },
  { id: "aposento", de: ["espiral", "helice", "escalera", "aros", "rios", "zigzag"], malo: ["rafaga", "justo", "aguacero", "rafaga", "gotas"], viento: 1 },
];
/** Las lámparas de cada calle: cuando va una sola (y cada una pide más fuego), y cuando la noche pasa por todas. */
export const LAMPARAS = { una: 18, todas: 12 };

// ---------------------------------------------------------------- las figuras
type Camino = (t: number) => number;
type Pincel = { az: Azar; /** Dónde quedó la mano. */ x: number; /** Hasta dónde se puede llegar. */ L: number; /** Lo más rápido de lado, por cuadro. */ v: number; d: number; cae: number; hueco: number; pon(t: number, x: number, k?: number, rama?: number): void };
type Figura = (p: Pincel) => { dura: number; en: Camino };
const PI = 3.141592653589793, uno = (az: Azar, n: number) => Math.floor(az() * n), signo = (az: Azar) => (az() < 0.5 ? -1 : 1), lejos = (a: number) => (a < 0 ? -a : a);
/** `n` llamas por un camino. La última es dorada: seguirlo hasta el final tiene su premio. */
const sigue = (p: Pincel, n: number, en: Camino) => {
  for (let i = 0; i < n; i++) p.pon(i * p.d, en(i * p.d), i === n - 1 ? 1 : 0);
  return { dura: (n - 1) * p.d, en };
};
/** Un camino hecho de puntos [cuándo, dónde], derecho entre uno y otro. */
const quebrado = (q: [number, number][]): Camino => (t) => {
  let i = 0;
  while (i < q.length - 2 && q[i + 1][0] < t) i++;
  const [a, x] = q[i], [b, y] = q[i + 1] ?? q[i];
  return b > a ? x + (y - x) * entre((t - a) / (b - a), 0, 1) : y;
};
const FIGURAS: Record<string, Figura> = {
  recta: (p) => sigue(p, 6, () => p.x),
  arco(p) {
    const s = p.x > 0 ? -1 : 1, a = Math.min(2.2 + p.az() * 2.2, p.L - s * p.x), T = (a * PI) / (p.v * 0.95), n = Math.max(7, Math.ceil(T / p.d)) + 1;
    return sigue(p, n, (t) => p.x + s * a * seno((PI * t) / ((n - 1) * p.d)));
  },
  serpiente(p) {
    const a = 1.3 + p.az() * 1.7, w = (p.v * (0.75 + p.az() * 0.25)) / a, c = entre(p.x, a - p.L, p.L - a), s = signo(p.az);
    return sigue(p, 14 + uno(p.az, 6), (t) => c + s * a * seno(t * w));
  },
  zigzag(p) {
    const s = p.x > 0 ? -1 : 1, l = 1.8 + p.az() * 1.6, T = l / (p.v * 0.9), n = 4 + uno(p.az, 2), q: [number, number][] = [];
    for (let i = 0; i <= n; i++) q.push([i * T, p.x + (i % 2 ? s * l : 0)]);
    return sigue(p, Math.floor((n * T) / p.d) + 1, quebrado(q));
  },
  cortina(p) {
    const s = p.x > 0 ? 1 : -1, v = p.v * 0.92, x = s * p.L * 0.95;
    return sigue(p, Math.floor((p.L * 1.9) / v / p.d) + 1, (t) => x - s * v * t);
  },
  escalera(p) {
    let s = p.x > 0 ? -1 : 1, x = p.x, t = 0;
    const n = 4 + uno(p.az, 2), d = Math.round(p.d * 0.8), q: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      q.push([t, x], [t + d * 2, x]);
      for (let j = 0; j < 3; j++) p.pon(t + j * d, x, i === n - 1 && j === 2 ? 1 : 0);
      const l = 1.4 + p.az() * 0.9;
      if (lejos(x + s * l) > p.L) s = -s;
      t += d * 2 + l / p.v + 5;
      x += s * l;
    }
    return { dura: q[q.length - 1][0], en: quebrado(q) };
  },
  espiral(p) {
    const a = 2.1 + p.az() * 0.9, n = 18, T = n * p.d, w = (p.v * 0.95) / a, c = entre(p.x, a - p.L, p.L - a), s = signo(p.az);
    return sigue(p, n, (t) => c + s * a * (0.15 + (0.85 * t) / T) * seno(w * t));
  },
  helice(p) {
    const a = 1.2 + p.az(), w = (p.v * 0.5) / a, c = entre(p.x, a + 0.5 - p.L, p.L - a - 0.5), s = signo(p.az), en: Camino = (t) => c + s * a * seno(t * w), n = 9;
    for (let i = 0; i < n; i++) for (const q of [-1, 1]) p.pon(i * p.d, en(i * p.d) + q * 0.56 * seno(i * 0.8 + 0.6));
    p.pon(n * p.d, en(n * p.d), 1);
    return { dura: n * p.d, en };
  },
  aros(p) {
    const r = 0.92, n = 3, q: [number, number][] = [];
    let t = r / p.cae, x = entre(p.x, -2.4, 2.4), s = x > 0 ? -1 : 1;
    for (let j = 0; j < n; j++) {
      const a = r / p.cae;
      q.push([t - a, x], [t + a, x]);
      for (let i = 0; i < 8; i++) p.pon(t + a * seno((i * PI) / 4 + 0.2), x + r * seno((i * PI) / 4 + 0.2 + PI / 2));
      if (j === n - 1) p.pon(t, x, 1);
      const l = 1.7 + p.az() * 1.3;
      if (lejos(x + s * l) > p.L - 0.7) s = -s;
      t += a * 2 + l / p.v + 2;
      x += s * l;
    }
    return { dura: q[q.length - 1][0], en: quebrado(q) };
  },
  /** Dos ríos, uno a cada lado, con agua en medio: hay que escoger. El de las doradas va más apretado. */
  rios(p) {
    const s = signo(p.az), m = 2.75, n = 9, T = (n - 1) * p.d * 1.1;
    for (let i = 0; i < n; i++) p.pon(i * p.d * 1.1, -s * (m + 0.45 * seno(i * 0.8)), i === n - 1 ? 1 : 0);
    for (let i = 0; i < 4; i++) {
      const t = (i * T) / 3, x = s * (m + (i % 2 ? 0.5 : -0.3));
      p.pon(t, x, 1, 1);
      if (i) p.pon(t - T / 6, x - s * (p.hueco + 0.25) * (i % 2 ? 1 : 0.85), 3);
    }
    for (let i = 0; i < 4; i++) p.pon((i * T) / 3 + 8, (p.az() - 0.5) * 0.9, 3);
    const x = p.x * s > 0 ? s * m : -s * m;
    return { dura: T, en: () => x };
  },
  /** El agua baja en filas, y cada fila deja un hueco por donde caen llamas. */
  aguacero(p) {
    const n = p.cae > 0.095 ? 4 : 3, q: [number, number][] = [], h = p.hueco * 0.92;
    let t = 0, x = entre(p.x, 1.2 - p.L, p.L - 1.2), s = x > 0 ? -1 : 1;
    for (let j = 0; j < n; j++) {
      q.push([t, x], [t + 14, x]);
      for (let i = -5; i <= 5; i++) if (lejos(i * 0.86 - x) > h) p.pon(t + 7, i * 0.86, 3);
      const l = 1.3 + p.az() * 1.5;
      if (lejos(x + s * l) > p.L - 0.6) s = -s;
      t += 20 + l / (p.v * 0.8) + 14;
      x += s * l;
    }
    const en = quebrado(q), dura = q[q.length - 1][0], c = Math.floor(dura / p.d);
    for (let i = 0; i <= c; i++) p.pon(i * p.d, en(i * p.d), i === c ? 1 : 0);
    return { dura, en };
  },
};

// ---------------------------------------------------------------- la partida
export type Nube = { x: number; ax: number; v: number; /** Cada cuántos cuadros suelta una gota. */ cada: number; n: number };
/** Una columna de viento que baja: primero avisa (`n`), después sopla. */
export type Rafaga = { x: number; n: number };
type Senda = { de: number; a: number; en: Camino };
export interface EstadoFuego extends Estado {
  nivel: Nivel;
  azar: Azar;
  /** Por qué lugares pasa la noche, y en cuál va. */
  lugares: number[];
  en: number;
  /** Lámparas de cada calle, las de esta que ya alumbran y todas las de la noche. */
  por: number;
  encendidas: number;
  prendidas: number;
  /** Lo que lleva juntado para la siguiente lámpara, y lo que cuesta. */
  carga: number;
  cuesta: number;
  x: number;
  ax: number;
  va: number;
  /** El aceite, de 0 a 100. */
  luz: number;
  hilo: number;
  mejor: number;
  calor: number;
  /** De 0 a 100: lleno, se puede avivar. */
  fervor: number;
  aviva: number;
  mojada: number;
  humea: number;
  salvas: number;
  cola: Cosa[];
  cosas: Cosa[];
  nubes: Nube[];
  rafagas: Rafaga[];
  vientos: { n: number; dura: number; f: number }[];
  viento: number;
  grupos: Record<number, { total: number; van: number; rota: boolean }>;
  sendas: Senda[];
  /** Hasta qué cuadro está puesto lo que cae, dónde termina y cuántas figuras van. */
  plan: number;
  xp: number;
  vuelta: number;
  antes: string;
  vasija: number;
  fiesta: number;
  final: number;
  id: number;
  cuenta: Record<string, number>;
}
const ALTO = NOCHE.mano, LEJOS = 270;
const suma = (e: EstadoFuego, k: string, n = 1) => (e.cuenta[k] = (e.cuenta[k] ?? 0) + n);
/** Cuánto va de la noche, de 0 a 1. */
export const avance = (e: EstadoFuego) => e.prendidas / (e.por * e.lugares.length);
/** Lo que empuja el viento en un cuadro: sube y baja de a poco. */
export function soplo(e: EstadoFuego, n: number): number {
  let s = 0;
  for (const w of e.vientos) {
    const k = n - w.n;
    if (k >= 0 && k < w.dura) s += w.f * Math.min(1, k / 45, (w.dura - k) / 45);
  }
  return s;
}
/** Algo que va a estar en `x`, a la altura de la lámpara, en el cuadro `t`. */
function pon(e: EstadoFuego, t: number, x: number, k: number, v: number, f = 0) {
  const c: Cosa = { i: ++e.id, k, x, y: NOCHE.cielo, ax: x, ay: NOCHE.cielo, v, f, j: 0, nace: Math.max(e.n + 1, Math.round(t - (NOCHE.cielo - ALTO) / v)) };
  let i = e.cola.length;
  while (i && e.cola[i - 1].nace > c.nace) i--;
  e.cola.splice(i, 0, c);
}
/** Si algo que llega ahí a esa hora le deja el paso libre a quien sigue el camino. */
function libre(e: EstadoFuego, t: number, x: number, hueco: number): boolean {
  for (const s of e.sendas) if (t > s.de - 12 && t < s.a + 12 && lejos(s.en(entre(t - s.de, 0, s.a - s.de)) - x) < hueco) return false;
  return true;
}
/** Filas de llamas de regalo, que nacen ya y salteadas, como lluvia: van a volar hacia la lámpara. */
function regala(e: EstadoFuego, filas: number, n: number, k: number, cada: number) {
  for (let j = 0; j < filas; j++) for (let i = 0; i < n; i++) pon(e, e.n + 74 + j * cada + ((i * 4 + j * 2) % n) * 3, (i - (n - 1) / 2) * ((NOCHE.medio * 1.8) / n) + (j % 2 ? 0.3 : -0.3), k, 0.16);
}

/** Pone la figura que sigue, con lo que estorba. */
function planea(e: EstadoFuego) {
  const nv = e.nivel, l = LUGARES[e.lugares[e.en]], q = avance(e), az = e.azar, v = (nv.lado / 60) * (0.84 + 0.26 * q), cae = (nv.cae / 60) * (1 + 0.24 * q), L = NOCHE.medio - 0.35, k = e.vuelta++;
  // las tres primeras enseñan solas: una fila derecha, un arco y una serpiente, sin agua
  let cual = k < 3 ? ["recta", "arco", "serpiente"][k] : l.de[uno(az, l.de.length)], malo = k < 3 || az() > nv.malo * (0.72 + 0.5 * q) ? "" : l.malo[uno(az, l.malo.length)];
  if (k > 2 && cual === e.antes) cual = l.de[(l.de.indexOf(cual) + 1) % l.de.length];
  if (k === 3) malo = "gotas";
  if (malo === "aguacero") (cual = malo), (malo = "");
  e.antes = cual;
  const puso: [number, number, number, number][] = [], r = FIGURAS[cual]({ az, x: e.xp, L, v, d: nv.d, cae, hueco: nv.hueco, pon: (t, x, c = 0, rama = 0) => void puso.push([t, entre(x, -L - 0.3, L + 0.3), c, rama]) });
  // si empieza lejos de donde quedó la mano, le da tiempo de llegar
  const salto = lejos(r.en(0) - e.xp) / v, t0 = e.plan + Math.max(0, salto - nv.pausa * 0.5), g = ++e.id, g2 = ++e.id;
  for (const [t, x, c, rama] of puso) {
    const f = c > 2 ? 0 : rama ? g2 : g;
    pon(e, t0 + t, x, c, c > 2 && cual !== "aguacero" ? cae * 1.25 : cae, f);
    if (f) (e.grupos[f] ??= { total: 0, van: 0, rota: false }).total++;
  }
  e.sendas.push({ de: t0, a: t0 + r.dura, en: r.en });
  const fin = t0 + r.dura;
  if (malo === "gotas") {
    const n = k === 3 ? 3 : 3 + Math.floor(nv.malo * (2 + q * 4));
    for (let i = 0; i < n; i++) {
      const t = ((i + az()) / n) * r.dura, x0 = r.en(t), s = signo(az), a = nv.hueco * 0.92 + az() * 1.7, x = lejos(x0 + s * a) < NOCHE.medio ? x0 + s * a : x0 - s * a;
      if (lejos(x) < NOCHE.medio) pon(e, t0 + t, x, 3, cae * 1.3);
    }
  } else if (malo === "justo") {
    // gotas en medio del camino, entre llama y llama: se pasa por el costado, que la llama alcanza de más lejos de lo que el agua moja
    for (let t = nv.d * 3.5; t < r.dura - nv.d; t += nv.d * (5 + uno(az, 3))) pon(e, t0 + t, r.en(t) + (az() - 0.5) * 0.3, 3, cae);
  } else if (malo === "nube" && !e.nubes.length) {
    const s = signo(az);
    e.nubes.push({ x: -s * 7, ax: -s * 7, v: s * (0.03 + 0.012 * q), cada: Math.round(19 - nv.malo * 5 - q * 3), n: -Math.max(0, Math.round(t0 - e.n - 260)) });
  } else if (malo === "rafaga") {
    // baja donde el camino no pasa mientras sopla
    const t1 = t0 + az() * r.dura * 0.7;
    let x = 0, d = 0;
    for (let i = -3; i <= 3; i++) {
      let m = 99;
      for (let t = -10; t <= DURA.sopla + 10; t += 10) m = Math.min(m, lejos(r.en(entre(t1 + t - t0, 0, r.dura)) - i * 1.25));
      if (m > d) (d = m), (x = i * 1.25);
    }
    if (d > NOCHE.rafaga + 0.45) e.rafagas.push({ x, n: Math.round(e.n - t1) });
  }
  const xf = entre(r.en(r.dura), -L, L);
  // el aceite cae a un lado del camino, en el respiro entre una figura y otra
  let aparte = 0;
  if (fin > e.vasija || (e.luz < 42 && fin > e.vasija - 420)) {
    const s = xf > 0 ? -1 : 1, x = xf + s * (1.3 + az() * 1.1);
    pon(e, fin + 30, x, 2, cae * 0.8);
    e.vasija = fin + 900 + az() * 300;
    aparte = 26;
  }
  if (k > 3 && az() < l.viento * 0.55 && !e.vientos.some((w) => w.n + w.dura > e.n + LEJOS)) {
    e.vientos.push({ n: Math.round(Math.max(e.n + LEJOS, t0)), dura: 200 + uno(az, 140), f: signo(az) * (0.009 + 0.009 * az()) * (0.7 + 0.3 * l.viento) });
  }
  e.xp = xf;
  e.plan = fin + aparte + nv.pausa * (1.15 - 0.45 * q) + 8;
}

const subeCalor = (e: EstadoFuego) => {
  let c = 0;
  while (c < CALOR.length && e.hilo >= CALOR[c]) c++;
  // no parpadea en la orilla: para bajar hace falta perder unas cuantas
  if (c < e.calor && e.hilo >= CALOR[e.calor - 1] - 5 && !e.mojada) return;
  if (c !== e.calor) e.sucesos.push({ t: c > e.calor ? "sube" : "baja", n: c });
  e.calor = c;
};
/** Junta para la siguiente lámpara del vecindario, y cuando alcanza, la enciende. */
function junta(e: EstadoFuego, n: number) {
  e.carga = Math.min(e.carga + n, e.cuesta * 2);
  while (e.carga >= e.cuesta && e.encendidas < e.por) {
    e.carga -= e.cuesta;
    e.encendidas++;
    e.prendidas++;
    e.puntos += 50;
    suma(e, "lamparas");
    e.sucesos.push({ t: "lampara", n: e.encendidas - 1 });
    if (e.encendidas < e.por) continue;
    const ultima = e.en === e.lugares.length - 1;
    suma(e, "calles");
    e.puntos += 500 + Math.round(e.luz) * 5;
    e.sucesos.push({ t: "calle", n: e.lugares[e.en], k: ultima ? "ultima" : "" });
    // lo que estorbaba se deshace y llueve oro
    limpia(e);
    if (ultima) {
      e.final = DURA.final;
      e.cola = [];
      regala(e, 5, 9, 1, 26);
    } else {
      e.fiesta = DURA.fiesta;
      regala(e, 2, 6, 1, 40);
    }
  }
}
function limpia(e: EstadoFuego) {
  for (const c of e.cosas) if (c.k === 3) e.sucesos.push({ t: "vapor", x: c.x, z: c.y, n: 0 });
  e.cosas = e.cosas.filter((c) => c.k !== 3);
  e.cola = e.cola.filter((c) => c.k !== 3);
  e.nubes = [];
  e.rafagas = [];
}
function atrapa(e: EstadoFuego, c: Cosa) {
  const por = (1 + e.calor) * (e.aviva ? 2 : 1);
  if (e.humea) {
    e.humea = 0;
    e.salvas++;
    e.luz = Math.max(e.luz, e.nivel.brasa);
    suma(e, "salvadas");
    e.sucesos.push({ t: "salva", x: c.x, z: c.y });
  }
  if (c.k === 2) {
    e.luz = Math.min(100, e.luz + 30);
    e.puntos += 30;
    suma(e, "aceite");
    return void e.sucesos.push({ t: "aceite", x: c.x, z: c.y });
  }
  const oro = c.k === 1;
  e.hilo++;
  e.mejor = Math.max(e.mejor, e.hilo);
  e.luz = Math.min(100, e.luz + e.nivel.sana * (oro ? 3 : 1));
  e.puntos += (oro ? 50 : 10) * por;
  if (!e.aviva && !e.final && e.fervor < 100) {
    e.fervor = Math.min(100, e.fervor + (oro ? 4 : 1.4));
    if (e.fervor >= 100) e.sucesos.push({ t: "lista" });
  }
  suma(e, "llamas");
  if (oro) suma(e, "doradas");
  e.sucesos.push({ t: "llama", x: c.x, z: c.y, n: e.hilo, k: oro ? "oro" : "" });
  subeCalor(e);
  const g = e.grupos[c.f];
  if (g && ++g.van === g.total) {
    delete e.grupos[c.f];
    if (!g.rota && g.total > 3) {
      const p = g.total * 10 * (1 + e.calor);
      e.puntos += p;
      suma(e, "figuras");
      e.sucesos.push({ t: "entera", x: e.x, z: ALTO, n: p });
      if (!e.final) {
        e.fervor = Math.min(100, e.fervor + (e.aviva ? 0 : 6));
        junta(e, 3);
      }
    }
  }
  if (!e.final) junta(e, oro ? 2 : 1);
}
function pierde(e: EstadoFuego, c: Cosa) {
  if (c.k > 1) return;
  const g = e.grupos[c.f];
  if (g) {
    g.rota = true;
    if (++g.van === g.total) delete e.grupos[c.f];
  }
  // las de regalo no cuentan como perdidas
  if (!c.f || e.final || e.fiesta) return;
  e.hilo = Math.max(0, e.hilo - 3);
  suma(e, "caidas");
  e.sucesos.push({ t: "cae", x: c.x });
  subeCalor(e);
}
function moja(e: EstadoFuego, c: { x: number; y: number }) {
  e.luz = Math.max(0, e.luz - e.nivel.agua);
  e.hilo = Math.floor(e.hilo / 2);
  e.mojada = DURA.mojada;
  suma(e, "mojadas");
  e.sucesos.push({ t: "moja", x: c.x, z: c.y });
  subeCalor(e);
}

export const FUEGO = registra<EstadoFuego>({
  id: "fuego",
  empezar(o: Inicio) {
    const n = Math.floor(entre(Number(o.opciones?.calle) || 0, 0, LUGARES.length)), nivel = NIVELES[o.nivel], lugares = n ? [n - 1] : LUGARES.map((_, i) => i);
    return {
      fin: null, puntos: 0, n: 0, sucesos: [], nivel, azar: azarConSemilla(o.semilla), lugares, en: 0, por: n ? LAMPARAS.una : LAMPARAS.todas, encendidas: 0, prendidas: 0, carga: 0, cuesta: Math.round(nivel.cuesta * (n ? 1.4 : 1)), x: 0, ax: 0, va: 0, luz: 70, hilo: 0, mejor: 0, calor: 0,
      fervor: 0, aviva: 0, mojada: 0, humea: 0, salvas: 0, cola: [], cosas: [], nubes: [], rafagas: [], vientos: [], viento: 0, grupos: {}, sendas: [], plan: 30 + Math.round((NOCHE.cielo - ALTO) / (nivel.cae / 60)), xp: 0, vuelta: 0, antes: "",
      vasija: 1100, fiesta: 0, final: 0, id: 0, cuenta: {},
    };
  },
  cuadro(e, m) {
    if (e.fin !== null) return;
    e.n++;
    e.ax = e.x;
    const quiere = m >= 300 && m <= 501;
    if (quiere) m -= 300;
    if (m >= 1 && m <= 201) e.va = ((m - 101) / 100) * NOCHE.medio;
    e.x += entre((e.va - e.x) * 0.3, -0.2, 0.2);
    // al cambiar de lugar todo viene solo: ahí no se gasta
    if (quiere && e.fervor >= 100 && !e.aviva && !e.humea && !e.final && !e.fiesta) {
      e.aviva = DURA.aviva;
      e.fervor = 0;
      suma(e, "avivadas");
      e.sucesos.push({ t: "aviva", x: e.x, z: ALTO });
      regala(e, 3, 7, 0, 84);
    }
    if (!e.final) {
      e.sendas = e.sendas.filter((s) => s.a > e.n - 20);
      while (e.plan < e.n + LEJOS) planea(e);
    }

    // el viento, las nubes y las ráfagas
    const fuerte = soplo(e, e.n);
    if (lejos(fuerte) > 0.002 && lejos(e.viento) <= 0.002) e.sucesos.push({ t: "viento", n: fuerte > 0 ? 1 : -1 });
    e.viento = fuerte;
    e.vientos = e.vientos.filter((w) => w.n + w.dura > e.n);
    for (const u of e.nubes) {
      u.ax = u.x;
      if (u.n++ < 0) continue;
      if (u.n === 1) e.sucesos.push({ t: "nube", x: u.x });
      u.x += u.v;
      const v = (e.nivel.cae / 60) * 1.45, x = u.x + (e.azar() - 0.5) * 2, t = e.n + (NOCHE.nube - ALTO) / v;
      if (u.n % u.cada === 0 && lejos(x) < NOCHE.medio + 0.3 && libre(e, t, x, e.nivel.hueco * 0.8)) e.cosas.push({ i: ++e.id, k: 3, x, y: NOCHE.nube, ax: x, ay: NOCHE.nube, v, f: 0, j: 0, nace: e.n });
      if (e.aviva && lejos(u.x - e.x) < 1.6) {
        u.n = 1e6;
        e.puntos += 200;
        suma(e, "secas", 5);
        e.sucesos.push({ t: "deshace", x: u.x, z: NOCHE.nube, n: 200 });
      }
    }
    e.nubes = e.nubes.filter((u) => u.n < 1e5 && u.x * (u.v > 0 ? 1 : -1) < 7.2);
    for (const r of e.rafagas) {
      r.n++;
      if (r.n === -DURA.aviso) e.sucesos.push({ t: "aviso", x: r.x });
      if (r.n === 0) e.sucesos.push({ t: "rafaga", x: r.x });
      if (r.n < 0 || lejos(r.x - e.x) > NOCHE.rafaga || e.aviva || e.humea || e.final) continue;
      if (!e.mojada) {
        e.hilo = Math.floor(e.hilo * 0.6);
        suma(e, "mojadas");
        e.sucesos.push({ t: "sopla", x: e.x, z: ALTO });
        e.mojada = DURA.sopla;
        subeCalor(e);
      }
      e.luz = Math.max(0, e.luz - e.nivel.agua / 50);
    }
    e.rafagas = e.rafagas.filter((r) => r.n < DURA.sopla);

    // lo que cae
    while (e.cola.length && e.cola[0].nace <= e.n) {
      const c = e.cola.shift()!;
      // nace corrido contra el viento que le toca, para llegar justo a su sitio
      for (let k = Math.ceil((NOCHE.cielo - ALTO) / c.v); k > 0; k--) c.x -= soplo(e, e.n + k);
      c.ax = c.x;
      e.cosas.push(c);
    }
    const r = NOCHE.atrapa + e.calor * 0.07, jala = e.aviva > 0 || e.fiesta > 0 || e.final > 0, quedan: Cosa[] = [], l = e.cosas;
    e.cosas = quedan;
    for (const c of l) {
      c.ax = c.x;
      c.ay = c.y;
      c.x += fuerte;
      c.y -= c.v;
      const dx = e.x - c.x, dy = ALTO - c.y, d = dx * dx + dy * dy;
      if (c.k === 3) {
        if (e.final || (e.aviva && d < 10)) {
          e.puntos += 20;
          suma(e, "secas");
          e.sucesos.push({ t: "vapor", x: c.x, z: c.y, n: 20 });
        } else if (d < NOCHE.moja * NOCHE.moja && !e.mojada && !e.humea && !e.fiesta) moja(e, c);
        else if (c.y > NOCHE.suelo) quedan.push(c);
        else e.sucesos.push({ t: "salpica", x: c.x });
        continue;
      }
      if (jala && c.y < 12.6) {
        // todo viene: cada vez más aprisa y dando un poco la vuelta
        c.j = Math.min(0.24, c.j + 0.005);
        c.x += dx * c.j - dy * c.j * 0.35;
        c.y += dy * c.j + dx * c.j * 0.35;
      } else if (lejos(dy) < 1.7 && lejos(dx) < 1.7) c.x += entre(dx * 0.06, -0.035, 0.035);
      if (d < r * r) atrapa(e, c);
      else if (c.y > NOCHE.suelo) quedan.push(c);
      else pierde(e, c);
    }
    // si al encender la última lámpara se limpió el cielo, lo que quedaba por mirar ya no cuenta
    if (e.cosas !== quedan) e.cosas = e.final || e.fiesta ? quedan.filter((c) => c.k !== 3) : quedan;

    // el aceite, los relojes y el final
    if (e.mojada) e.mojada--;
    if (e.aviva && !--e.aviva) e.sucesos.push({ t: "calma" });
    if (e.fiesta && !--e.fiesta) {
      e.en++;
      e.encendidas = 0;
      e.sucesos.push({ t: "lugar", n: e.lugares[e.en] });
      junta(e, 0);
    }
    if (e.final) {
      e.luz = Math.min(100, e.luz + 0.5);
      if (--e.final) return;
      e.puntos += Math.round(e.luz) * 10 + (e.cuenta.mojadas ? 0 : 500);
      e.fin = 1;
      return void e.sucesos.push({ t: "gano" });
    }
    if (e.humea) {
      if (--e.humea) return;
      e.fin = avance(e) >= 0.6 ? 0.5 : 0;
      return void e.sucesos.push({ t: "apaga" });
    }
    if (e.aviva || e.fiesta || !e.cuenta.llamas && e.n < 420) return;
    const antes = e.luz;
    // mientras más grande la llama, más aceite pide
    e.luz = Math.max(0, e.luz - (e.nivel.gasta / 60) * (1 + 0.45 * avance(e)) * (1 + 0.07 * e.calor));
    if (antes >= 25 && e.luz < 25) e.sucesos.push({ t: "poca" });
    if (e.luz > 0) return;
    // queda el pábilo: cada vez menos tiempo, y dos llamas que siempre alcanzan. Cuando ya revivió bastante, se apaga
    if (e.salvas >= e.nivel.salva) {
      e.fin = avance(e) >= 0.6 ? 0.5 : 0;
      return void e.sucesos.push({ t: "apaga" });
    }
    e.humea = Math.max(120, DURA.humea - 35 * e.salvas);
    e.sucesos.push({ t: "humea", n: e.humea });
    const s = e.x > 0 ? -1 : 1;
    pon(e, e.n + 70, e.x + s * 1.5, 0, 0.17);
    pon(e, e.n + 108, e.x + s * 0.4, 0, 0.17);
  },
  hechos(e) {
    const { mojadas = 0, caidas: _, ...c } = e.cuenta, h: Hechos = { gano: e.fin ?? 0, marca: e.puntos, ...c, racha: e.mejor };
    if (e.fin === 1) {
      h.mojadas = mojadas;
      if (!mojadas) h.seco = 1;
    }
    return h;
  },
});
