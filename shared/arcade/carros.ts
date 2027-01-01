/**
 * «Los carros de Salomón» (carreras de circuito, pedido de Luis, 26-dic-2026): un dedo lleva las riendas. Puesto, los caballos corren;
 * levantado, frenan; a los lados, cambian de huella; hacia arriba, «¡Arre!». Reglas puras (base.ts): la pantalla las pinta y el servidor
 * las repite.
 *
 * Cada carro va en `s` (cuánto ha avanzado por el centro de la pista; en la salida es menor que 0) y `d` (hacia los lados: −1.2 es la
 * huella izquierda, 0 la del medio y 1.2 la derecha). Todo se mira a lo largo de la pista, nunca por la distancia en el plano: en el
 * puente de Meguido dos carros están en el mismo lugar a distinta altura. Los rivales pasan por `mueve` igual que quien juega.
 *
 * La mano: corre (0 o 1) + 2 · huella (de 0 a 2) + 6 · arre (0 o 1).
 */
import { azarConSemilla, type Azar, type NivelBot } from "../mesa";
import type { Hechos } from "../mesa/avance";
import { CUADROS, entre, registra, type Estado, type Inicio, type Suceso } from "./base";
import { redondea, type Esquina, type P } from "./trazos";

/** Sube cuando cambian las reglas o las pistas: una cinta vieja ya no da lo mismo. */
export const VERSION = 1;
export const HUELLA = 1.2, ANCHO = 4.3;
/** Lo que mide de largo un carro con sus caballos, y alguien a pie. Los dos caben en una huella (0.9 de ancho). */
export const LARGO = { carro: 2.1, pie: 0.8 };
/** Cuadros que dura cada cosa (`salida`: lo que uno se puede adelantar o atrasar al «¡Corran!»). */
export const DURA = { cuenta: 180, salida: 16, patinazo: 84, arre: 120, moja: 40, llegada: 150 };
/** Cada cuántas unidades va una marca de la raya del suelo, y cuántas son. */
export const RAYA = { paso: 0.4, son: 40 };
const ACEL = 6, FRENO = 8, LADO = 3.6, DT = 1 / CUADROS, TARDE = CUADROS * 60 * 4, DS = 0.25;

// ---------------------------------------------------------------- las pistas
type Pista = { e: readonly Esquina[]; /** Cerca de qué punto está la raya de salida, a la ida y al revés. */ sale: P; revs: P; /** Por dónde sube al puente, si lo hay (a la ida). */ sube?: P; charcos: number };
export const PISTAS: Record<string, Pista> = {
  meguido: { e: [[-22, -9, 5.6], [-6.5, -9, 6.6], [6.5, 9, 6.6], [22, 9, 5.6], [22, -9, 5.6], [6.5, -9, 6.6], [-6.5, 9, 6.6], [-22, 9, 5.6]], sale: [-11, -9], revs: [11, -9], sube: [6, -8], charcos: 0 },
  jezreel: { e: [[-23.75, -7.5, 5], [-10, -11.875, 7.5], [2.5, -5.625, 6.25], [15, -11.875, 5], [23.75, -3.75, 5], [18.75, 5, 5], [6.25, 3.125, 5.625], [-2.5, 11.25, 5], [-23.75, 10, 5]], sale: [-14, 10.5], revs: [-24, 0], charcos: 3 },
  corinto: { e: [[-26, -4.7, 4.9], [26, -7, 5.2], [26, 7, 5.2], [-26, 4.7, 4.9]], sale: [6, -6], revs: [6, 6], charcos: 2 },
};
export type Curva = { /** Dónde empieza y cuánto mide. */ s: number; largo: number; /** 1: dobla a la derecha; −1, a la izquierda. */ lado: number; radio: number };
export type Circuito = {
  id: string;
  /** El centro de la pista, un punto cada `ds`. El primero es la raya de salida y del último se vuelve a él. */
  q: P[];
  /** Hacia dónde va la pista en cada punto (mide 1), su altura y su curva (1/radio; positiva, a la derecha). */
  tx: Float64Array; tz: Float64Array; y: Float64Array; k: Float64Array;
  ds: number;
  largo: number;
  curvas: Curva[];
  /** Qué curva es cada punto, o −1. */
  cv: Int16Array;
  /** Dónde cruza la pista sobre sí misma: por arriba y por abajo. */
  puente: { arriba: number; abajo: number; alto: number } | null;
};
const raiz = Math.sqrt;
/** Reparte un contorno en `n` puntos iguales. */
function reparte(p: P[], paso: number): P[] {
  const va = [0], n = p.length;
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n];
    va.push(va[i] + raiz((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])));
  }
  const m = Math.round(va[n] / paso), o: P[] = [];
  for (let i = 0, j = 0; i < m; i++) {
    const s = (va[n] * i) / m;
    while (va[j + 1] <= s) j++;
    const a = p[j], b = p[(j + 1) % n], t = (s - va[j]) / (va[j + 1] - va[j]);
    o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return o;
}
const PUENTE = { alto: 2.3, llano: 3.6, cuesta: 9 };
const hechas: Record<string, Circuito> = {};
/** La pista ya medida. `meguido-r` es la misma, corrida al revés. */
export function circuito(id: string): Circuito {
  if (hechas[id]) return hechas[id];
  const reves = id.endsWith("-r"), p = PISTAS[reves ? id.slice(0, -2) : id];
  let q = reparte(redondea(p.e, 0.25), DS);
  // las esquinas de `redondea` son tramos rectos: se liman para que el carro no doble a saltos
  for (let v = 0; v < 20; v++) q = q.map(([x, z], i) => {
    const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length];
    return [(a[0] + 2 * x + b[0]) / 4, (a[1] + 2 * z + b[1]) / 4] as P;
  });
  q = reparte(q, DS);
  if (reves) q.reverse();
  const cerca = ([x, z]: P) => q.reduce((m, [a, b], i) => ((a - x) * (a - x) + (b - z) * (b - z) < (q[m][0] - x) * (q[m][0] - x) + (q[m][1] - z) * (q[m][1] - z) ? i : m), 0);
  const i0 = cerca(reves ? p.revs : p.sale);
  q = [...q.slice(i0), ...q.slice(0, i0)];
  const n = q.length, tx = new Float64Array(n), tz = new Float64Array(n), y = new Float64Array(n), cv = new Int16Array(n).fill(-1), en = (i: number) => (i + n) % n;
  let k = new Float64Array(n), largo = 0;
  for (let i = 0; i < n; i++) {
    const a = q[en(i - 1)], b = q[en(i + 1)], c = q[i], ux = c[0] - a[0], uz = c[1] - a[1], vx = b[0] - c[0], vz = b[1] - c[1], w = raiz((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1])), lv = raiz(vx * vx + vz * vz);
    tx[i] = (b[0] - a[0]) / w;
    tz[i] = (b[1] - a[1]) / w;
    k[i] = (2 * (ux * vz - uz * vx)) / (raiz(ux * ux + uz * uz) * lv * w);
    largo += lv;
  }
  for (let v = 0; v < 3; v++) k = k.map((x, i) => (k[en(i - 2)] + k[en(i - 1)] + x + k[en(i + 1)] + k[en(i + 2)]) / 5);
  // las curvas: donde la pista dobla de verdad. Se empieza a contar desde una recta, para no partir ninguna
  const curvas: Curva[] = [], ds = largo / n, lado = (i: number) => (k[en(i)] > 0.045 ? 1 : k[en(i)] < -0.045 ? -1 : 0);
  let r0 = 0;
  while (lado(r0)) r0++;
  for (let i = r0; i < r0 + n; i++) {
    if (!lado(i)) continue;
    if (lado(i) !== lado(i - 1)) curvas.push({ s: en(i) * ds, largo: 0, lado: lado(i), radio: 1e9 });
    const c = curvas[curvas.length - 1];
    c.largo += ds;
    c.radio = Math.min(c.radio, 1 / Math.abs(k[en(i)]));
    cv[en(i)] = curvas.length - 1;
  }
  let puente: Circuito["puente"] = null;
  if (p.sube) {
    // el cruce: los dos puntos lejanos entre sí que caen en el mismo lugar
    let m = 1e9, a = 0, b = 0;
    for (let i = 0; i < n; i++) for (let j = i + 40; j < n && j < i + n - 40; j++) {
      const g = (q[i][0] - q[j][0]) * (q[i][0] - q[j][0]) + (q[i][1] - q[j][1]) * (q[i][1] - q[j][1]);
      if (g < m) (m = g), (a = i), (b = j);
    }
    // pasa por arriba la vuelta que viene de `sube` (o que va hacia él, al revés)
    const s0 = cerca(p.sube), lejos = (i: number) => Math.min(en(i - s0), en(s0 - i));
    if (lejos(b) < lejos(a)) [a, b] = [b, a];
    puente = { arriba: a * ds, abajo: b * ds, alto: PUENTE.alto };
    for (let i = 0; i < n; i++) {
      const t = entre((PUENTE.llano + PUENTE.cuesta - Math.min(en(i - a), en(a - i)) * ds) / PUENTE.cuesta, 0, 1);
      y[i] = PUENTE.alto * t * t * (3 - 2 * t);
    }
  }
  return (hechas[id] = { id, q, tx, tz, y, k, ds, largo, curvas, cv, puente });
}
/** `s` llevado a una vuelta (de 0 al largo), y cuánto le lleva `b` a `a` por la pista, por el lado más corto. */
const enVuelta = (c: Circuito, s: number) => s - Math.floor(s / c.largo) * c.largo;
export const dif = (c: Circuito, a: number, b: number) => enVuelta(c, b - a + c.largo / 2) - c.largo / 2;
const lee = (c: Circuito, l: Float64Array, s: number) => {
  const x = enVuelta(c, s) / c.ds, i = Math.floor(x), n = l.length, a = l[i % n];
  return a + (l[(i + 1) % n] - a) * (x - i);
};
export type Lugar = { x: number; y: number; z: number; /** Hacia dónde mira (mide 1): el giro es atan2(rx, rz), y `ry`, la cuesta. */ rx: number; ry: number; rz: number };
/** Un punto de la pista en el mundo: `s` a lo largo y `d` hacia los lados. */
export function lugar(c: Circuito, s: number, d = 0): Lugar {
  const x = enVuelta(c, s) / c.ds, n = c.q.length, i = Math.floor(x) % n, j = (i + 1) % n, t = x - Math.floor(x), tx = c.tx[i] + (c.tx[j] - c.tx[i]) * t, tz = c.tz[i] + (c.tz[j] - c.tz[i]) * t, sube = (c.y[j] - c.y[i]) / c.ds, l = raiz(tx * tx + tz * tz + sube * sube);
  return { x: c.q[i][0] + (c.q[j][0] - c.q[i][0]) * t - tz * d, y: c.y[i] + (c.y[j] - c.y[i]) * t, z: c.q[i][1] + (c.q[j][1] - c.q[i][1]) * t + tx * d, rx: tx / l, ry: sube / l, rz: tz / l };
}

// ---------------------------------------------------------------- lo seguro
/** Lo más rápido que se puede ir ahí sin resbalar. Por dentro la curva es más cerrada. */
const limite = (agarre: number, k: number, d: number) => (k > -0.004 && k < 0.004 ? 99 : raiz(agarre * Math.max(0.5, Math.abs(1 / k - d))));
type Perfil = { /** Por huella, la velocidad segura en cada punto, contando lo que falta para frenar. */ p: Float64Array[]; /** Por huella, cuánto se tarda en llegar a cada punto manejando perfecto. */ t: Float64Array[]; /** La mejor vuelta. */ vuelta: number };
const perfiles: Record<string, Perfil> = {};
export function perfil(c: Circuito, agarre: number, v: number): Perfil {
  const clave = `${c.id} ${agarre} ${v}`;
  if (perfiles[clave]) return perfiles[clave];
  const n = c.q.length, p: Float64Array[] = [], t: Float64Array[] = [];
  for (let h = 0; h < 3; h++) {
    const d = (h - 1) * HUELLA, l = c.k.map((k) => limite(agarre, k, d)), w = l.slice(), u = new Float64Array(n + 1);
    for (let i = 2 * n - 1; i >= 0; i--) w[i % n] = Math.min(w[i % n], raiz(w[(i + 1) % n] * w[(i + 1) % n] + 2 * FRENO * 0.92 * c.ds * (1 - c.k[i % n] * d)));
    const f = w.map((x) => Math.min(x, v));
    for (let i = 0; i < 2 * n; i++) f[(i + 1) % n] = Math.min(f[(i + 1) % n], raiz(f[i % n] * f[i % n] + 2 * tira(f[i % n], l[i % n]) * c.ds * (1 - c.k[i % n] * d)));
    for (let i = 0; i < n; i++) u[i + 1] = u[i] + (c.ds * (1 - c.k[i] * d)) / f[i];
    p.push(w);
    t.push(u);
  }
  // la mejor huella en cada curva: se parte la vuelta en la mitad de cada recta
  const corte = c.curvas.map((a, i) => {
    const b = c.curvas[(i + 1) % c.curvas.length];
    return Math.round(enVuelta(c, a.s + a.largo + enVuelta(c, b.s - a.s - a.largo) / 2) / c.ds) % n;
  });
  const vuelta = corte.reduce((s, a, i) => s + Math.min(...t.map((u) => u[corte[(i + 1) % corte.length]] - u[a] + (corte[(i + 1) % corte.length] > a ? 0 : u[n]))), 0);
  return (perfiles[clave] = { p, t, vuelta });
}
/** Cuánto aceleran: con la curva apretada, los caballos casi no pueden. */
const tira = (v: number, lim: number) => ACEL * Math.max(0.1, 1 - (0.8 * v * v) / (lim * lim));
/** La velocidad segura en un punto cualquiera, también entre dos huellas. */
export function segura(c: Circuito, f: Perfil, s: number, d: number): number {
  const x = entre(d / HUELLA + 1, 0, 2), h = x >= 1 ? 1 : 0, a = lee(c, f.p[h], s);
  return a + (lee(c, f.p[h + 1], s) - a) * (x - h);
}

// ---------------------------------------------------------------- los niveles y los capítulos
type Nivel = { v: number; agarre: number; /** Los caballos frenan solos. */ solos: boolean; raya: boolean; por: number; /** Lo bien que maneja cada rival (1: tan cerca del límite como se puede), en cuántas curvas se pasa de largo y cuánto lo ajusta la distancia. */ rivales: [number, number, number]; yerra: number; liga: number };
export const NIVELES: Record<NivelBot, Nivel> = {
  facil: { v: 7.2, agarre: 6.6, solos: true, raya: true, por: 1, rivales: [0.91, 0.83, 0.7], yerra: 0.03, liga: 0.18 },
  normal: { v: 8.2, agarre: 6.2, solos: false, raya: true, por: 1.25, rivales: [0.92, 0.84, 0.72], yerra: 0.035, liga: 0.18 },
  dificil: { v: 9.2, agarre: 6, solos: false, raya: false, por: 1.5, rivales: [0.945, 0.925, 0.88], yerra: 0.015, liga: 0 },
};
export type Reto = {
  pista: string; vueltas: number; aire: string; quien: string; pie?: boolean;
  sacos?: number; baches?: number;
  /** El que va contigo: `antes`, los segundos que te lleva. */
  otro?: { quien: string; que: "corre" | "sigue" | "guia"; pie?: boolean; fuerza: number; antes?: number };
  /** Cuántas cartas y en cuántos segundos. */
  cartas?: number; plazo?: number;
  /** Cuántos segundos hay que ir a su lado. */
  junto?: number;
  /** A qué velocidad viene la lluvia, frente a la mejor carrera. Moja el suelo más en cada vuelta. */
  lluvia?: number;
  charcos?: number;
};
/** El reto de cada capítulo de la historia. */
export const RETOS: readonly Reto[] = [
  { pista: "jezreel", vueltas: 2, aire: "desierto", quien: "jose", sacos: 10, baches: 9 },
  { pista: "corinto-r", vueltas: 2, aire: "llanura", quien: "ahimaas", pie: true, charcos: 3, otro: { quien: "etiope", que: "corre", pie: true, fuerza: 0.71, antes: 5 } },
  { pista: "meguido", vueltas: 3, aire: "tarde", quien: "jerusalen" },
  { pista: "jezreel", vueltas: 3, aire: "tormenta", quien: "elias", pie: true, lluvia: 0.85, charcos: 4, otro: { quien: "acab", que: "sigue", fuerza: 1 } },
  { pista: "meguido-r", vueltas: 0, aire: "palacio", quien: "mardoqueo", cartas: 12, plazo: 65, charcos: 2 },
  { pista: "jezreel-r", vueltas: 3, aire: "desierto", quien: "felipe", pie: true, junto: 40, otro: { quien: "tesorero", que: "guia", fuerza: 0.7 } },
  { pista: "corinto", vueltas: 5, aire: "estadio", quien: "jerusalen" },
];
const AIRES: Record<string, string> = { meguido: "tarde", jezreel: "llanura", corinto: "estadio" };
/** Contra quién se corre en cada pista, en orden de fuerza. Al Corinto de Pablo llegan de las ciudades que él visitó. */
const RIVALES: Record<string, string[]> = { corinto: ["efeso", "atenas", "filipos"] }, DE_SALOMON = ["meguido", "hazor", "gezer"];
export const QUIENES: Record<string, string> = {
  jerusalen: "Jerusalén", meguido: "Meguido", hazor: "Hazor", gezer: "Gezer", efeso: "Éfeso", atenas: "Atenas", filipos: "Filipos",
  jose: "José", ahimaas: "Ahimaas", etiope: "El etíope", elias: "Elías", acab: "Acab", mardoqueo: "Mardoqueo", felipe: "Felipe", tesorero: "El etíope",
};

// ---------------------------------------------------------------- el estado
export type Carro = Lugar & {
  quien: string;
  pie: boolean;
  s: number; d: number;
  /** El cuadro de antes, para dibujar entre los dos. */
  sa: number; da: number; antes: Lugar;
  v: number;
  /** Con qué rapidez va hacia los lados. */
  vd: number;
  /** La huella a la que quiere ir. */
  huella: number;
  /** Está frenando (para echar los caballos atrás). */
  frena: boolean;
  /** Cuadros que le quedan de «¡Arre!», de patinazo y de ruedas mojadas. */
  arre: number; patina: number; moja: number;
  /** De 0 a 1: qué tan cerca está de patinar. En 1 patina. */
  pasa: number;
  /** Hacia qué lado se abre (1 derecha, −1 izquierda). */
  lado: number;
  /** De 0 a 1. Lleno, se puede gritar «¡Arre!». */
  aliento: number;
  /** Va protegido detrás de otro carro. */
  abrigo: boolean;
  /** Milésimas en que llegó, o null. */
  llego: number | null;
  /** La curva en la que está, cuántos cuadros lleva en ella, qué tan al filo va y si ya patinó. */
  cv: number; nc: number; filo: number; mal: boolean;
  roce: number;
  /** Qué parte de la velocidad del nivel alcanza. */
  fuerza: number;
  /** Lo de los rivales: lo bien que maneja, cómo le va en esta curva y cuánto le gusta ir por dentro. */
  pulso: number; fino: number; dentro: number;
};
export type Cosa = { t: "cebada" | "agua" | "charco" | "bache" | "carta"; s: number; huella: number; x: number; y: number; z: number; rx: number; rz: number; /** Cuadros que faltan para que vuelva a estar (0: está). */ ya: number };
export type EstadoCarros = Estado & {
  c: Circuito;
  nivel: Nivel;
  reto: Reto | null;
  aire: string;
  /** cuenta: 3, 2, 1. corre: la carrera. llega: ya se decidió y se ven los últimos pasos. */
  fase: "cuenta" | "corre" | "llega";
  /** Cuadros en esta fase. */
  f: number;
  /** Milésimas de carrera. */
  ms: number;
  vueltas: number;
  /** El primero es el tuyo. */
  carros: Carro[];
  puesto: number;
  cosas: Cosa[];
  /** El agarre de ahora (la lluvia lo baja). */
  agarre: number;
  /** Lo que se ve en el suelo: 0 corre, 1 prepárate, 2 suelta. `raya` son las marcas que vienen por su huella (la `j`, a `j * RAYA.paso` de él); null, sin raya. */
  aviso: number;
  raya: Uint8Array | null;
  cadena: number;
  /** Las riendas iban puestas en el cuadro de antes; se pusieron justo con el «¡Corran!»; y el último cuadro en que soltó viendo venir la curva. */
  puestas: boolean; lanza: boolean; solto: number;
  sacos: number; cartas: number; junto: number;
  /** Por dónde viene la lluvia (como `s`), o null. */
  lluvia: number | null;
  /** Contra cada rival: si vas delante y en qué vuelta lo pasaste la última vez. */
  delante: boolean[]; pasado: number[];
  cuenta: Hechos;
  azar: Azar;
};
const suma = (e: EstadoCarros, k: string, n = 1) => (e.cuenta[k] = (e.cuenta[k] ?? 0) + n);
const canta = (e: EstadoCarros, t: string, i: number, n?: number) => {
  const { x, z } = e.carros[i], s: Suceso = { t, x, z, k: String(i) };
  if (n !== undefined) s.n = n;
  e.sucesos.push(s);
};
const largoDe = (a: Carro, b: Carro) => ((a.pie ? LARGO.pie : LARGO.carro) + (b.pie ? LARGO.pie : LARGO.carro)) / 2;
/** En qué vuelta va (la primera es la 1). */
export const vueltaDe = (e: EstadoCarros, i = 0) => entre(Math.floor(e.carros[i].s / e.c.largo) + 1, 1, e.vueltas || 99);
export const metaDe = (e: EstadoCarros) => (e.vueltas ? e.vueltas * e.c.largo : 1e9);
/** Lo que tardaría la carrera sin un solo error, en segundos. */
export const ideal = (e: EstadoCarros) => perfil(e.c, e.nivel.agarre, e.nivel.v * e.carros[0].fuerza).vuelta * e.vueltas + 1;

/** Cuánto avanza la lluvia por segundo. */
const llueve = (e: EstadoCarros) => (metaDe(e) / ideal(e)) * e.reto!.lluvia!;

function pon(e: EstadoCarros, t: Cosa["t"], s: number, huella: number): Cosa {
  const { x, y, z, rx, rz } = lugar(e.c, s, (huella - 1) * HUELLA);
  return { t, s: enVuelta(e.c, s), huella, x, y, z, rx, rz, ya: 0 };
}
/** Un lugar libre de la pista, lejos de lo demás. */
function busca(e: EstadoCarros, lejos: number, cosas = e.cosas): number {
  let s = 0;
  for (let k = 0; k < 40; k++) {
    s = 9 + e.azar() * (e.c.largo - 16);
    if (cosas.every((c) => Math.abs(dif(e.c, c.s, s)) > lejos)) break;
  }
  return s;
}

// ---------------------------------------------------------------- cómo corre un carro
/** En fácil: ¿soltó él mismo antes de esta curva, sin esperar a que los caballos frenaran solos? */
const solto = (e: EstadoCarros) => e.n - e.solto < e.carros[0].nc + 60;
/** ¿Cabe en `d`? No se entra donde ya va otro. */
const cabe = (e: EstadoCarros, i: number, d: number) => {
  const c = e.carros[i];
  return e.carros.every((o, j) => j === i || Math.abs(dif(e.c, c.s, o.s)) > largoDe(c, o) + 0.1 || Math.abs(d - o.d) >= 0.95 || Math.abs(d - o.d) >= Math.abs(c.d - o.d));
};
function patina(e: EstadoCarros, i: number, k: number) {
  const c = e.carros[i];
  Object.assign(c, { patina: DURA.patinazo, pasa: 0, arre: 0, aliento: 0, mal: true, lado: k > 0 ? -1 : 1 });
  if (!i && e.fase === "corre") {
    e.cadena = 0;
    suma(e, "patinazos");
    tumba(e);
  }
  canta(e, "patina", i);
}
function tumba(e: EstadoCarros) {
  if (e.sacos > 0 && e.reto?.sacos) {
    e.sacos--;
    canta(e, "saco", 0, e.sacos);
  }
}
/** Un cuadro de un carro: lo mismo para quien juega y para los rivales. */
function mueve(e: EstadoCarros, i: number, corre: boolean, huella: number, arre: boolean) {
  const c = e.carros[i], { c: p, nivel } = e, k = lee(p, p.k, c.s), lim = limite(e.agarre * (c.moja ? 0.62 : 1), k, c.d);
  c.huella = huella;
  if (arre && c.aliento >= 1 && !c.arre && !c.patina) {
    c.aliento = 0;
    c.arre = DURA.arre;
    if (!i) suma(e, "arres");
    canta(e, "arre", i);
  }
  const tope = nivel.v * c.fuerza * (c.arre ? 1.28 : 1) * (c.abrigo ? 1.03 : 1), va = c.v;
  if (c.patina) {
    c.patina--;
    c.v += (tope * 0.18 - c.v) * 0.09;
  } else {
    // en fácil los caballos toman solos la curva; si uno suelta al verla venir, la toman más aprisa
    const solos = !i && nivel.solos && e.fase === "corre", viene = solos && e.raya!.subarray(0, 12).some(Boolean);
    if (viene && !corre) e.solto = e.n;
    corre ||= viene || (solos && c.cv >= 0);
    if (solos && corre) {
      const s = segura(p, perfil(p, e.agarre, nivel.v), c.s + c.v * 0.08, c.d) * (solto(e) ? 0.98 : 0.9) * (c.moja ? 0.8 : 1);
      if (c.v > s) corre = c.v < s + 0.25;
      if (c.v < s || !corre) c.v += (corre ? Math.min(tira(c.v, lim) * (c.arre ? 2 : 1) * DT, s - c.v) : -FRENO * DT);
    } else c.v += (corre ? tira(c.v, lim) * (c.arre ? 2 : 1) : -FRENO) * DT;
    // sin «¡Arre!» vuelven a su paso poco a poco
    if (c.v > tope) c.v = Math.max(tope, va - 4 * DT);
    c.v = Math.max(0, c.v);
    c.pasa = entre(c.pasa + (c.v / lim > 1.04 ? ((c.v / lim - 1.04) * DT) / 0.045 : -2 * DT), 0, 1);
    if (c.pasa >= 1) patina(e, i, k);
  }
  c.frena = !corre && c.v > 0.5;
  for (const x of ["arre", "moja", "roce"] as const) if (c[x] > 0) c[x]--;
  // hacia los lados: a su huella, o hacia afuera si patina
  const quiere = c.patina ? (c.lado * 1.75 - c.d) * 2.4 : entre(((huella - 1) * HUELLA - c.d) * 7, -LADO, LADO);
  c.vd += (entre(quiere, -c.v * 0.7, c.v * 0.7) - c.vd) * 0.25;
  if (!cabe(e, i, c.d + c.vd * DT)) {
    c.vd = 0;
    if (!c.roce) canta(e, "roza", i);
    c.roce = 40;
  }
  const dd = c.vd * DT;
  c.s += raiz(Math.max(0, c.v * DT * c.v * DT - dd * dd)) / (1 - k * c.d);
  c.d += dd;
}
/** El que viene detrás no atraviesa al de adelante. */
function choca(e: EstadoCarros) {
  const l = e.carros;
  for (let i = 0; i < l.length; i++) for (let j = 0; j < l.length; j++) {
    if (i === j || Math.abs(l[i].d - l[j].d) > 0.88) continue;
    const a = l[i], b = l[j], g = dif(e.c, a.s, b.s), falta = largoDe(a, b) - g;
    if (g <= 0 || falta <= 0) continue;
    a.s = Math.max(a.sa, a.s - falta);
    if (a.v > b.v + 1 && !a.roce) {
      a.roce = 40;
      a.v = b.v * 0.94;
      canta(e, "roza", i);
    }
    a.v = Math.min(a.v, Math.max(b.v, 0.6));
  }
}

// ---------------------------------------------------------------- los rivales
/** El más fuerte de los tres corre contra ti: no se despega, y si vienes detrás te cierra el paso. */
const retador = (e: EstadoCarros, i: number) => i === 1 && !e.reto?.otro;
/** A qué huella le conviene ir: por dónde se tarda menos hasta pasar la curva que viene, sin quedarse detrás de nadie. */
function escoge(e: EstadoCarros, i: number, f: Perfil): number {
  const c = e.carros[i], p = e.c, n = p.q.length, a = Math.floor(enVuelta(p, c.s) / p.ds) % n, b = (a + 96) % n;
  const t = f.t.map((u) => u[b] - u[a] + (b > a ? 0 : u[n])), t0 = Math.min(...t), yo = e.carros[0], cierra = retador(e, i) && dif(p, yo.s, c.s) > 2 && dif(p, yo.s, c.s) < 6;
  let mejor = c.huella, m = 1e9;
  for (let h = 0; h < 3; h++) {
    const d = (h - 1) * HUELLA;
    let x = (t[h] - t0) * c.dentro + Math.abs(d - c.d) * 0.05 + e.azar() * 0.12;
    e.carros.forEach((o, j) => {
      if (j === i || (Math.abs(o.d - d) > 0.9 && o.huella !== h)) return;
      const g = dif(p, c.s, o.s);
      if (Math.abs(g) < largoDe(c, o) + 0.4 && Math.abs(c.d - d) > 0.6) x += 9;
      else if (g > 0 && g < 10) x += (1 - g / 10) * (0.2 + entre((c.v - o.v + 0.6) / 2, 0, 1.4));
      else if (g < 0 && g > -4 && o.v > c.v && Math.abs(c.d - d) > 0.6) x += 0.5;
    });
    if (cierra && h === yo.huella) x -= 0.3;
    for (const q of e.cosas) {
      const g = dif(p, c.s, q.s);
      if (!q.ya && q.huella === h && g > 0 && g < 12) x += q.t === "charco" ? 0.6 : (q.t === "cebada" || q.t === "agua") && c.aliento < 0.9 ? -0.14 : 0;
    }
    if (x < m) (m = x), (mejor = h);
  }
  return mejor;
}
function guia(e: EstadoCarros, i: number) {
  const c = e.carros[i], que = e.reto?.otro?.que ?? "corre", f = perfil(e.c, e.agarre, e.nivel.v), yo = e.carros[0];
  if (que === "guia") {
    // el carro del etíope va a su paso: a ratos más despacio, a ratos más aprisa
    if (e.f % 210 === 100) c.fuerza = e.reto!.otro!.fuerza * (0.8 + e.azar() * 0.4);
    if (e.f % 400 === 300) c.huella = escoge(e, i, f);
    return mueve(e, i, c.v < Math.min(e.nivel.v * c.fuerza, segura(e.c, f, c.s + c.v * 0.1, c.d) * 0.86), c.huella, false);
  }
  if ((e.f + i * 7) % 18 === 0) c.huella = que === "sigue" ? 1 : escoge(e, i, f);
  const g = yo.s - c.s;
  // Acab va detrás de Elías: nunca lo alcanza
  if (que === "sigue") return mueve(e, i, g > 4.5 && c.v < segura(e.c, f, c.s + c.v * 0.1, c.d) * 0.95, 1, false);
  // si vas atrás aflojan, y si te escapas aprieta el retador: siempre hay con quién medirse (en difícil, no)
  const liga = 1 + entre(g / (g < 0 ? 6 : retador(e, i) ? 10 : 50), -1, 1) * e.nivel.liga, recta = segura(e.c, f, c.s + 9, c.d) > e.nivel.v && segura(e.c, f, c.s + 2, c.d) > e.nivel.v;
  if (que === "corre" && !e.reto?.otro) c.fuerza = 1 - (1 - c.pulso * liga) * 0.45;
  mueve(e, i, c.v < segura(e.c, f, c.s + c.v * 0.05, c.d) * c.pulso * c.fino * liga, c.huella, recta && (e.f + i * 31) % 90 === 0);
}

// ---------------------------------------------------------------- lo que pasa en la pista
function anda(e: EstadoCarros, i: number) {
  const c = e.carros[i], p = e.c;
  // detrás de otro se corre más descansado
  c.abrigo = !c.patina && c.v > e.nivel.v * 0.55 && e.carros.some((o) => {
    const g = o === c ? -1 : dif(p, c.s, o.s) - largoDe(c, o);
    return g > -0.2 && g < 4.5 && Math.abs(o.d - c.d) < 0.6;
  });
  if (c.abrigo) {
    c.aliento = Math.min(1, c.aliento + 0.14 * DT);
    if (!i) suma(e, "abrigo", DT);
  }
  // la curva que termina
  const cv = p.cv[Math.floor(enVuelta(p, c.s) / p.ds) % p.q.length];
  if (cv >= 0) {
    c.nc++;
    c.filo += c.v / limite(e.agarre, lee(p, p.k, c.s), c.d);
  }
  if (cv !== c.cv) {
    if (c.cv >= 0 && c.s > 0 && c.nc > 10) {
      if (!c.mal) {
        const fina = e.nivel.solos && !i ? solto(e) : c.filo / c.nc > 0.87;
        c.aliento = Math.min(1, c.aliento + ((fina ? 1.5 : 1) * 1) / p.curvas.length);
        if (!i) {
          e.cadena++;
          suma(e, "limpias");
          if (fina) suma(e, "finas");
          e.puntos += Math.round(((fina ? 1.5 : 1) * 130) / p.curvas.length);
          e.cuenta.cadena = Math.max(e.cuenta.cadena ?? 0, e.cadena);
          canta(e, "limpia", 0, fina ? 2 : 1);
        }
      }
      if (i) c.fino = e.azar() < e.nivel.yerra ? 1.25 / c.pulso : 0.97 + e.azar() * 0.06;
    }
    if (cv >= 0) (c.nc = 0), (c.filo = 0), (c.mal = !!c.patina);
    c.cv = cv;
  }
  for (const q of e.cosas) {
    if (q.ya || Math.abs((q.huella - 1) * HUELLA - c.d) > (q.t === "carta" ? 0.75 : 0.6)) continue;
    const g = dif(p, c.sa, q.s);
    if (g <= 0 || g > c.s - c.sa) continue;
    if (q.t === "cebada" || q.t === "agua") {
      c.aliento = Math.min(1, c.aliento + 0.22);
      q.ya = CUADROS * 6;
      if (!i) suma(e, q.t), (e.puntos += 15);
      canta(e, q.t, i);
    } else if (q.t === "charco") {
      c.moja = DURA.moja;
      c.v *= 0.86;
      canta(e, "charco", i);
    } else if (i) continue;
    else if (q.t === "bache") {
      c.v *= 0.8;
      canta(e, "bache", 0);
      tumba(e);
    } else {
      e.cartas++;
      suma(e, "cartas");
      e.puntos += 100;
      canta(e, "carta", 0, e.cartas);
      q.ya = 1e9;
    }
  }
}
/** Los lugares donde faltan cartas: siempre se ven dos por delante, y el que se pasa de largo vuelve a salir. */
function puestos(e: EstadoCarros) {
  const l = e.cosas.filter((q) => q.t === "carta"), yo = e.carros[0];
  for (const q of l) if (q.ya || dif(e.c, yo.s, q.s) < -2) e.cosas.splice(e.cosas.indexOf(q), 1);
  const van = l.filter((q) => e.cosas.includes(q));
  while (van.length < Math.min(2, e.reto!.cartas! - e.cartas)) {
    const u = van[van.length - 1], h = u?.huella ?? yo.huella, s = (u ? yo.s + dif(e.c, yo.s, u.s) : yo.s) + 21 + e.azar() * 6;
    const q = pon(e, "carta", s, (h + 1 + Math.floor(e.azar() * 2)) % 3);
    van.push(q);
    e.cosas.push(q);
  }
}
/** Las marcas del suelo, en la huella a la que va: dónde hay que soltar si se sigue corriendo. */
function avisa(e: EstadoCarros) {
  const c = e.carros[0], r = e.raya;
  if (!r) return;
  const f = perfil(e.c, e.agarre, e.nivel.v), tope = e.nivel.v * c.fuerza * (c.arre ? 1.28 : 1), va = (c.huella - 1) * HUELLA, pide = (x: number, v: number) => v > segura(e.c, f, c.s + x, x < 1 ? c.d : va);
  for (let j = 0; j < r.length; j++) {
    const x = j * RAYA.paso, v = Math.min(Math.max(tope, c.v), raiz(c.v * c.v + ACEL * 1.4 * x));
    r[j] = c.patina ? 0 : pide(x, v) ? 2 : pide(x + v * 0.35, v) ? 1 : 0;
  }
  e.aviso = r[0];
}
function sitios(e: EstadoCarros) {
  for (const c of e.carros) {
    c.antes = { x: c.x, y: c.y, z: c.z, rx: c.rx, ry: c.ry, rz: c.rz };
    Object.assign(c, lugar(e.c, c.s, c.d));
  }
}
/** Quién va delante de quién: los que ya llegaron, por su tiempo; los demás, por lo avanzado. */
export const orden = (e: EstadoCarros) => e.carros.map((_, i) => i).sort((a, b) => {
  const x = e.carros[a], y = e.carros[b];
  return x.llego !== null && y.llego !== null ? x.llego - y.llego : x.llego !== null ? -1 : y.llego !== null ? 1 : y.s - x.s;
});

function acaba(e: EstadoCarros, fin: number) {
  Object.assign(e, { fase: "llega", f: 0, aviso: 0, raya: null });
  const { reto, nivel, vueltas } = e, yo = e.carros[0], h = e.cuenta, seg = e.ms / 1000;
  // se guarda aquí y se dice al final, cuando ya se vieron los últimos pasos
  h.gano = fin;
  if (yo.llego !== null && vueltas) {
    if (!reto || reto.quien === "jerusalen") e.puntos += [2500, 1500, 800, 300][e.puesto - 1];
    else if (fin === 1) e.puntos += 800;
    e.puntos += Math.round((3000 * entre((ideal(e) / seg - 0.55) / 0.45, 0, 1) * vueltas) / 5);
  }
  if (fin === 1) {
    h.segundos = Math.ceil(seg);
    h.patinazos ??= 0;
    if (!h.patinazos) h.sinPatinar = 1;
    const otro = e.carros[1];
    if (e.lluvia !== null) h.ventaja = Math.floor((yo.s - e.lluvia) / llueve(e));
    else if (reto?.otro?.que === "corre") h.ventaja = Math.floor((metaDe(e) - otro.s) / (nivel.v * otro.fuerza * 0.85));
    if (reto?.sacos) h.carga = e.sacos;
  }
  if (reto?.sacos) e.puntos += e.sacos * 60;
  if (reto?.cartas && fin === 1) e.puntos += Math.round((reto.plazo! - seg) * 20);
  if (reto?.junto) (h.junto = Math.floor(e.junto / CUADROS)), (e.puntos += h.junto * 25);
  if (!reto && yo.llego !== null) h[`t${e.c.id[0].toUpperCase()}${e.c.id.slice(1).replace("-r", "Reves")}`] = e.ms;
  if (!reto || reto.quien === "jerusalen") if (e.puesto < 3 && yo.llego !== null) h.podio = 1;
  e.puntos = Math.round(e.puntos * nivel.por);
  canta(e, "llego", 0, e.puesto);
}

export const CARROS = registra<EstadoCarros>({
  id: "carros",
  tope: CUADROS * 60 * 6,
  empezar(o: Inicio) {
    const r = Number(o.opciones.reto), reto = RETOS[r - 1] ?? null, pide = reto?.pista ?? o.opciones.pista ?? "", base = pide.replace("-r", "");
    const c = circuito(Object.keys(PISTAS).includes(base) && (pide === base || pide === `${base}-r`) ? pide : "meguido"), nivel = NIVELES[o.nivel], azar = azarConSemilla(o.semilla), de = c.id.replace("-r", "");
    const nuevo = (quien: string, s: number, huella: number, pie: boolean, fuerza: number, pulso = 1, dentro = 1): Carro => {
      const d = (huella - 1) * HUELLA, l = lugar(c, s, d);
      return { ...l, antes: l, quien, pie, s, d, sa: s, da: d, v: 0, vd: 0, huella, frena: false, arre: 0, patina: 0, moja: 0, pasa: 0, lado: 0, aliento: 0, abrigo: false, llego: null, cv: -1, nc: 0, filo: 0, mal: false, roce: 0, fuerza, pulso, fino: 1, dentro };
    };
    const carros = [nuevo(reto?.quien ?? "jerusalen", reto?.otro ? -1.5 : -6.9, 1, !!reto?.pie, reto?.pie ? 0.86 : 1)], x = reto?.otro;
    if (x) carros.push(nuevo(x.quien, x.que === "sigue" ? -6 : x.que === "guia" ? 2 : (x.antes ?? 0) * nivel.v * x.fuerza * 0.9, 1, !!x.pie, x.fuerza, 0.92));
    else if (!reto || reto.quien === "jerusalen") {
      // cada quien con su gusto: por dentro, por donde se tarde menos o abierto
      const quien = RIVALES[de] ?? DE_SALOMON;
      nivel.rivales.forEach((f, i) => carros.push(nuevo(quien[i], -1.5 - i * 1.8, [1, 0, 2][i], false, 1, f * (0.965 + azar() * 0.07), [1.2, 0.35, 0.8][i])));
    }
    const e: EstadoCarros = {
      fin: null, puntos: 0, n: 0, sucesos: [], c, nivel, reto, aire: reto?.aire ?? AIRES[de], fase: "cuenta", f: 0, ms: 0, vueltas: reto?.vueltas ?? 5, carros, puesto: 1, cosas: [], agarre: nivel.agarre, aviso: 0,
      raya: nivel.raya ? new Uint8Array(RAYA.son) : null, cadena: 0, puestas: false, lanza: false, solto: -999, sacos: reto?.sacos ?? 0, cartas: 0, junto: 0, lluvia: reto?.lluvia ? -34 : null, delante: carros.map((c) => c.s < carros[0].s), pasado: carros.map(() => 0), cuenta: {}, azar,
    };
    e.puesto = orden(e).indexOf(0) + 1;
    const h = () => Math.floor(azar() * 3), aliento = reto && (reto.sacos || reto.lluvia || reto.junto) ? 0 : 3;
    for (let i = 0; i < (reto?.baches ?? 0); i++) e.cosas.push(pon(e, "bache", busca(e, 7), h()));
    for (let i = 0; i < (reto?.charcos ?? PISTAS[de].charcos); i++) e.cosas.push(pon(e, "charco", busca(e, 9), h()));
    for (let i = 0; i < aliento; i++) e.cosas.push(pon(e, reto?.pie ? "agua" : "cebada", busca(e, 7), h()));
    if (reto?.cartas) puestos(e);
    return e;
  },
  cuadro(e, m) {
    if (e.fin !== null) return;
    if (!(m >= 0 && m < 12 && m === Math.floor(m))) m = 2;
    e.n++;
    e.f++;
    const l = e.carros, yo = l[0], p = e.c, corre = m % 2 === 1;
    // quien pone el dedo justo con el «¡Corran!» sale lanzado; al que ya lo tenía puesto no le pasa nada
    if (corre && !e.puestas && !yo.aliento && Math.abs(e.n - DURA.cuenta) <= DURA.salida) e.lanza = true;
    e.puestas = corre;
    if (e.fase === "cuenta") {
      if (e.f % 60 === 1) canta(e, "cuenta", 0, 3 - (e.f - 1) / 60);
      if (e.f < DURA.cuenta) return;
      e.fase = "corre";
      e.f = 0;
      return canta(e, "sale", 0);
    }
    if (e.lanza) {
      e.lanza = false;
      Object.assign(yo, { v: e.nivel.v * yo.fuerza * 0.6, aliento: 0.34 });
      canta(e, "salida", 0);
      suma(e, "salidas");
    }
    for (const c of l) (c.sa = c.s), (c.da = c.d);
    // quien ya llegó sigue al trote por su huella
    const trota = (i: number) => mueve(e, i, l[i].v < e.nivel.v * 0.2, l[i].huella, false);
    if (e.fase === "llega") trota(0);
    else mueve(e, 0, corre, Math.floor(m / 2) % 3, m >= 6);
    for (let i = 1; i < l.length; i++) l[i].llego === null ? guia(e, i) : trota(i);
    choca(e);
    sitios(e);
    const largo = p.largo, meta = metaDe(e), t = e.n - DURA.cuenta, { reto } = e;
    // en qué parte del cuadro pasó la raya
    l.forEach((c, i) => {
      if (c.s < meta || c.llego !== null) return;
      c.llego = Math.round(((t - 1 + (meta - c.sa) / (c.s - c.sa)) * 1000) / CUADROS);
      if (i) canta(e, "llega", i);
    });
    if (e.fase === "llega") {
      if (e.f >= DURA.llegada) e.fin = e.cuenta.gano;
      return;
    }
    l.forEach((_, i) => anda(e, i));
    for (const q of e.cosas) if (q.ya && q.t !== "carta" && !--q.ya) Object.assign(q, pon(e, q.t, busca(e, 6), Math.floor(e.azar() * 3)));
    e.ms = Math.round((t * 1000) / CUADROS);
    const v = Math.floor(yo.s / largo);
    if (v > Math.floor(yo.sa / largo) && v > 0 && v < (e.vueltas || 99)) {
      canta(e, v === e.vueltas - 1 ? "ultima" : "vuelta", 0, v + 1);
      if (e.lluvia !== null) {
        e.agarre = e.nivel.agarre * (1 - 0.09 * v);
        e.cosas.push(pon(e, "charco", busca(e, 8), Math.floor(e.azar() * 3)));
      }
    }
    for (let i = 1; i < l.length; i++) {
      const g = yo.s - l[i].s;
      if (!e.delante[i] && g > 0.6) {
        e.delante[i] = true;
        canta(e, "pasa", i);
        // cada rival cuenta una vez por vuelta: pasar y dejarse pasar no suma
        if (e.pasado[i] <= Math.max(0, v)) {
          e.pasado[i] = v + 1;
          suma(e, "adelantos");
          e.puntos += 60;
        }
      } else if (e.delante[i] && g < -0.6) {
        e.delante[i] = false;
        canta(e, "lopasan", i);
      }
    }
    e.puesto = orden(e).indexOf(0) + 1;
    avisa(e);
    if (reto?.cartas) {
      puestos(e);
      if (e.cartas >= reto.cartas) return acaba(e, 1);
      if (e.ms >= reto.plazo! * 1000) return acaba(e, e.cartas >= reto.cartas * 0.6 ? 0.5 : 0);
    } else if (reto?.junto) {
      const o = l[1], g = Math.abs(dif(p, yo.s, o.s)), a = Math.abs(yo.d - o.d);
      if (g < 2.1 && a > 0.6 && a < 1.7 && ++e.junto % CUADROS === 0) canta(e, "junto", 0, e.junto / CUADROS);
      if (o.llego !== null) return acaba(e, e.junto >= reto.junto * CUADROS ? 1 : e.junto >= reto.junto * 30 ? 0.5 : 0);
    } else if (e.lluvia !== null) {
      e.lluvia += llueve(e) * DT;
      if (yo.llego === null && e.lluvia >= yo.s) return canta(e, "alcanza", 0), acaba(e, yo.s > meta * 0.6 ? 0.5 : 0);
    }
    if (yo.llego !== null && !reto?.junto) {
      e.ms = yo.llego;
      const gano = reto?.sacos ? e.sacos >= 6 : e.lluvia !== null || e.puesto === 1;
      acaba(e, gano ? 1 : e.puesto < 4 ? 0.5 : 0);
    } else if (t >= TARDE) {
      canta(e, "tarde", 0);
      acaba(e, 0);
    }
  },
  hechos(e) {
    const { abrigo = 0, gano = 0, ...c } = e.cuenta;
    return { gano: e.fin === null ? 0 : gano, marca: e.puntos, ...c, abrigo: Math.floor(abrigo) };
  },
});
