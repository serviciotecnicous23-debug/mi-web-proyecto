/**
 * «El racimo de Escol» (Números 13): la parra de donde los espías cortaron un racimo tan grande que lo llevaron entre dos, en un palo.
 * Se lanza fruta desde abajo; tres iguales juntas se cortan, y lo que queda sin de dónde colgar se cae. Lo suyo:
 * - Los racimos grandes no se cortan a golpes: hay que cortar la fruta que los sostiene. Con todos abajo, la parra está cosechada.
 * - La canasta de los espías va y viene: la fruta que cae adentro vale el doble.
 * - La cosecha llena la jarra de miel. Con la jarra llena se puede lanzar miel (vale por la fruta que toque) o la podadera, que
 *   corta todo lo que encuentra en su camino.
 * - La parra crece: cada tantas frutas lanzadas sin cortar nada, baja una hilera.
 */
import { azarConSemilla, type Azar, type NivelBot } from "../mesa";
import type { Hechos } from "../mesa/avance";
import { coseno, entre, registra, seno, type Estado, type Inicio } from "./base";

/** La parra: nueve frutas por hilera (ocho y corrida media, en las impares). Una fruta mide 1; `y` crece hacia abajo. */
export const VID = { cols: 9, ancho: 9.5, alto: 0.866, pierde: 13, suelo: 16.4, mano: 15.3, choque: 0.84, v: 0.42, canasta: 1.35 };
/** Las frutas: uva, granada, higo, aceituna, dátil y manzana. */
export const FRUTAS = ["uva", "granada", "higo", "aceituna", "datil", "manzana"] as const;
/** 0–5 una fruta · 6 el sarmiento (no se corta, solo se cae) · 7 el corazón de un racimo grande · 8 una de sus seis orillas. */
export const PALO = 6, RACIMO = 7, ORILLA = 8;
/** Lo que se lanza además de fruta. */
export const MIEL = 9, PODA = 10;

/**
 * Las parras. Cada letra de la a a la f es una fruta (cuál, lo dice la semilla), «=» un sarmiento, «R» el corazón de un racimo
 * grande con sus seis orillas «r», «?» cualquiera. Las hileras impares van corridas y llevan ocho.
 */
export const PARRAS: string[] = [
  "aabb.ccaa|abb..cca|.a.rr.c..|..rRr.a.|...rr.b..",
  "bbaacaabb|baaccaab|.rr.c.rr.|rRr..rRr|.rr...rr.",
  "a=aabaa=a|aabbbbaa|c.crr.c.c|ccrRr.cc|.bbrr.bb.|..bccb..",
  "ddccbccdd|dcabbacd|d.=arr=.d|..arRra.|.b.arr.b.|bbaccabb|.b.dd.b..",
  "a.bbcbb.a|aabccbaa|.rr.a.rr.|rRr.drRr|drr.a.rrd|ddcbbcdd|c.crr.c.c|..rRr...|.a.rr.a..",
  "=abcdcba=|eabccbae|errdeerre|rRrddrRr|brrceerrb|bbccaabb|=.drr.d.=|.drRrd..|ee.rr.ee.",
];
/** `mezcla`: de cada cien frutas, cuántas salen de otra clase (deshace los grupos fáciles). */
type Nivel = { colores: number; crece: number; canasta: number; mezcla: number };
export const NIVELES: Record<NivelBot, Nivel> = {
  facil: { colores: 4, crece: 8, canasta: 0.032, mezcla: 0 },
  normal: { colores: 5, crece: 6, canasta: 0.045, mezcla: 0.16 },
  dificil: { colores: 6, crece: 5, canasta: 0.06, mezcla: 0.3 },
};
/** Con cuánta fruta cosechada se llena la jarra. */
export const JARRA = 30;
/** Los lados a donde se puede lanzar: 0 a la izquierda, `LADOS` a la derecha. */
export const LADOS = 600, ABRE = 1.36;

export type Fruta = { x: number; y: number; ay: number; ax: number; vx: number; vy: number; k: number; /** La canasta ya la contó. */ c?: 1 };
export type EstadoEscol = Estado & {
  o: Inicio;
  nivel: Nivel;
  azar: Azar;
  parras: number[];
  k: number;
  /** Las hileras de arriba abajo; `corre` dice si la primera va corrida. −1 es un hueco. */
  red: number[][];
  corre: 0 | 1;
  /** Qué fruta es cada letra en esta parra. */
  cual: number[];
  mano: number;
  sigue: number;
  tiro: { x: number; y: number; ax: number; ay: number; vx: number; vy: number; k: number; corto: number } | null;
  caen: Fruta[];
  canasta: { x: number; ax: number; va: 1 | -1 };
  /** Lanzadas seguidas sin cortar nada. */
  secas: number;
  jarra: number;
  racha: number;
  fase: "juego" | "sale";
  espera: number;
  /** La fruta que cayó con el último tiro, y con cuál tiro. */
  tiros: number;
  cuenta: Hechos;
};

const suma = (e: EstadoEscol, k: string, n = 1) => (e.cuenta[k] = (e.cuenta[k] ?? 0) + n);
const mayor = (e: EstadoEscol, k: string, n: number) => (e.cuenta[k] = Math.max(e.cuenta[k] ?? 0, n));
/** Cuántas caben en la hilera `f`, y dónde queda la de la columna `c`. */
export const caben = (e: EstadoEscol, f: number) => VID.cols - ((f + e.corre) % 2);
export const lugar = (e: EstadoEscol, f: number, c: number): [number, number] => [c + 0.5 + ((f + e.corre) % 2) * 0.5 + 0.25, f * VID.alto + 0.5];
const hay = (e: EstadoEscol, f: number, c: number) => e.red[f]?.[c] ?? -1;
/** Las seis de alrededor. */
export function juntas(e: EstadoEscol, f: number, c: number): [number, number][] {
  const d = (f + e.corre) % 2 ? 0 : -1;
  return ([[f, c - 1], [f, c + 1], [f - 1, c + d], [f - 1, c + d + 1], [f + 1, c + d], [f + 1, c + d + 1]] as [number, number][]).filter(([a, b]) => a >= 0 && b >= 0 && b < caben(e, a));
}

function planta(e: EstadoEscol) {
  const filas = PARRAS[e.parras[e.k]].split("|"), l = [0, 1, 2, 3, 4, 5];
  for (let i = 5; i > 0; i--) {
    const j = Math.floor(e.azar() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  e.cual = l.slice(0, Math.max(e.nivel.colores, 1 + Math.max(...[...PARRAS[e.parras[e.k]]].map((x) => "abcdef".indexOf(x)))));
  e.corre = 0;
  e.red = filas.map((s, f) => Array.from({ length: VID.cols - (f % 2) }, (_, c) => {
    const x = s[c] ?? ".";
    return x === "." ? -1 : x === "=" ? PALO : x === "R" ? RACIMO : x === "r" ? ORILLA : x === "?" || e.azar() < e.nivel.mezcla ? e.cual[Math.floor(e.azar() * e.nivel.colores)] : e.cual["abcdef".indexOf(x)];
  }));
  e.secas = 0;
  e.mano = otra(e);
  e.sigue = otra(e);
}
/** La fruta que sigue: de las que todavía quedan en la parra, y con más ganas de las que se pueden cortar por abajo. */
function otra(e: EstadoEscol): number {
  const n = [0, 0, 0, 0, 0, 0];
  e.red.forEach((r, f) => r.forEach((k, c) => k >= 0 && k < 6 && (n[k] += juntas(e, f, c).some(([a, b]) => hay(e, a, b) < 0) ? 2 : 1)));
  const t = n.reduce((a, b) => a + b, 0);
  if (!t) return e.cual[Math.floor(e.azar() * e.nivel.colores)];
  let r = e.azar() * t;
  for (let k = 0; k < 6; k++) if ((r -= n[k]) < 0) return k;
  return e.cual[0];
}
export const quedan = (e: EstadoEscol) => e.red.reduce((n, r) => n + r.filter((k) => k === RACIMO).length, 0);

/** Corta una fruta: sale de la parra y cae (o se la lleva quien la cortó). */
function suelta(e: EstadoEscol, f: number, c: number, empuje: number) {
  const k = e.red[f][c], [x, y] = lugar(e, f, c);
  e.red[f][c] = -1;
  if (k === ORILLA) return;
  e.sucesos.push({ t: "suelta", x, z: y, k: String(k) });
  e.caen.push({ x, y, ax: x, ay: y, vx: (e.azar() - 0.5) * 0.07, vy: -0.03 - e.azar() * 0.05 - empuje, k });
}
/** Lo que ya no cuelga de la primera hilera se cae. Un racimo grande va entero: basta con que una de sus orillas cuelgue. */
function descuelga(e: EstadoEscol): number {
  const ve = new Set<number>(), cola: [number, number][] = [];
  const mete = (f: number, c: number) => {
    const i = f * 16 + c;
    if (hay(e, f, c) < 0 || ve.has(i)) return;
    ve.add(i);
    cola.push([f, c]);
  };
  e.red[0]?.forEach((_, c) => mete(0, c));
  while (cola.length) for (const [a, b] of juntas(e, ...cola.pop()!)) mete(a, b);
  let n = 0, racimos = 0;
  for (let f = 0; f < e.red.length; f++) for (let c = 0; c < e.red[f].length; c++) {
    const k = e.red[f][c];
    if (k < 0 || ve.has(f * 16 + c)) continue;
    if (k === RACIMO) racimos++;
    else if (k !== ORILLA) n++;
    suelta(e, f, c, 0);
  }
  if (racimos) {
    suma(e, "racimos", racimos);
    e.puntos += 500 * racimos;
    e.sucesos.push({ t: "racimo", n: 500 * racimos });
  }
  if (n) {
    suma(e, "caidas", n);
    e.puntos += n * 20 + (n > 5 ? (n - 5) * 20 : 0);
  }
  while (e.red.length && e.red[e.red.length - 1].every((k) => k < 0)) e.red.pop();
  return n + racimos;
}
function llena(e: EstadoEscol, n: number) {
  const antes = e.jarra;
  e.jarra = Math.min(JARRA, e.jarra + n);
  if (e.jarra === JARRA && antes < JARRA) e.sucesos.push({ t: "jarra" });
}
/** Después de un tiro que no cortó, la parra puede bajar una hilera. */
function crece(e: EstadoEscol) {
  if (++e.secas < e.nivel.crece) return;
  e.secas = 0;
  e.corre = e.corre ? 0 : 1;
  e.red.unshift(Array.from({ length: VID.cols - e.corre }, () => e.cual[Math.floor(e.azar() * e.nivel.colores)]));
  suma(e, "crecidas");
  e.sucesos.push({ t: "crece" });
}
function acaba(e: EstadoEscol, cortadas: number) {
  const caidas = descuelga(e), n = cortadas + caidas;
  if (n) {
    e.secas = 0;
    e.racha++;
    mayor(e, "racha", e.racha);
    mayor(e, "cadena", n);
    llena(e, n);
    if (cortadas) {
      suma(e, "frutas", cortadas);
      e.puntos += 10 * cortadas * Math.min(5, 1 + Math.floor((e.racha - 1) / 2));
    }
    e.sucesos.push({ t: "corta", n, x: e.tiro?.x, z: e.tiro?.y, k: String(Math.min(5, 1 + Math.floor((e.racha - 1) / 2))) });
  } else {
    e.racha = 0;
    crece(e);
  }
  e.tiro = null;
  if (!quedan(e)) {
    // la parra quedó cosechada: lo que falta por caer se cae
    for (let f = 0; f < e.red.length; f++) for (let c = 0; c < e.red[f].length; c++) if (e.red[f][c] >= 0) suelta(e, f, c, 0);
    e.red = [];
    e.fase = "sale";
    e.espera = 110;
    suma(e, "parras");
    e.puntos += 300;
    e.sucesos.push({ t: "parra", n: 300 });
  } else if (n) {
    // la fruta que ya no queda en la parra no sirve de nada en la mano
    const vive = (k: number) => k >= 6 || e.red.some((r) => r.includes(k));
    if (!vive(e.mano)) e.mano = otra(e);
    if (!vive(e.sigue)) e.sigue = otra(e);
  } else if (e.red.length > VID.pierde) {
    e.fin = e.parras.length > 1 && e.k >= 2 ? 0.5 : 0;
    e.sucesos.push({ t: "llego" });
  }
}
/** Las frutas que toca algo que va por (x, y). */
function toca(e: EstadoEscol, x: number, y: number): [number, number][] {
  const l: [number, number][] = [], f0 = Math.floor((y - 0.5) / VID.alto);
  for (let f = Math.max(0, f0 - 1); f <= f0 + 2; f++) for (let c = 0; c < (e.red[f]?.length ?? 0); c++) {
    if (e.red[f][c] < 0) continue;
    const [a, b] = lugar(e, f, c);
    if ((a - x) * (a - x) + (b - y) * (b - y) < VID.choque * VID.choque) l.push([f, c]);
  }
  return l;
}
/** El hueco más cercano a (x, y), junto a alguna fruta o debajo del palo. */
function hueco(e: EstadoEscol, x: number, y: number): [number, number] | null {
  let mejor: [number, number] | null = null, d = 99;
  for (let f = 0; f <= e.red.length; f++) for (let c = 0; c < caben(e, f); c++) {
    if (hay(e, f, c) >= 0 || (f > 0 && !juntas(e, f, c).some(([a, b]) => hay(e, a, b) >= 0))) continue;
    const [a, b] = lugar(e, f, c), q = (a - x) * (a - x) + (b - y) * (b - y);
    if (q < d) (d = q), (mejor = [f, c]);
  }
  return mejor;
}
/** Hacia dónde sale lo que se lanza a ese lado. */
const rumbo = (lado: number) => (lado / LADOS - 0.5) * 2 * ABRE;
/** Por dónde irá el tiro y dónde se queda: la pantalla lo dibuja mientras se apunta. No cambia nada. */
export function trayecto(e: EstadoEscol, lado: number): { va: [number, number][]; en: [number, number] | null } {
  const a = rumbo(lado), va: [number, number][] = [[VID.ancho / 2, VID.mano]];
  let x = VID.ancho / 2, y = VID.mano, vx = seno(a) * 0.14;
  const vy = -coseno(a) * 0.14;
  for (let i = 0; i < 900; i++) {
    x += vx;
    y += vy;
    if (x < 0.5 || x > VID.ancho - 0.5) {
      x = x < 0.5 ? 1 - x : 2 * (VID.ancho - 0.5) - x;
      vx = -vx;
      va.push([x, y]);
    }
    if (y < 0.5 || (e.mano !== PODA && toca(e, x, y).length)) break;
  }
  va.push([x, y]);
  const h = e.mano === PODA ? null : hueco(e, x, y);
  return { va, en: h && lugar(e, ...h) };
}
/** La fruta lanzada se queda en su hueco. */
function pega(e: EstadoEscol) {
  const s = e.tiro!, mejor = hueco(e, s.x, s.y);
  if (!mejor) return acaba(e, 0);
  const [f, c] = mejor;
  while (e.red.length <= f) e.red.push(Array<number>(caben(e, e.red.length)).fill(-1));
  // la miel vale por la fruta que más corta de las que toca
  const pinta = s.k === MIEL ? [...new Set(juntas(e, f, c).map(([a, b]) => hay(e, a, b)).filter((k) => k >= 0 && k < 6))] : [s.k];
  let l: [number, number][] = [];
  for (const k of pinta) {
    const ve = new Set([f * 16 + c]), cola: [number, number][] = [[f, c]], va: [number, number][] = [];
    while (cola.length) {
      const y = cola.pop()!;
      va.push(y);
      for (const [a, b] of juntas(e, ...y)) if (hay(e, a, b) === k && !ve.has(a * 16 + b)) (ve.add(a * 16 + b), cola.push([a, b]));
    }
    if (va.length > l.length) l = va;
  }
  const kk = s.k === MIEL ? (pinta[0] ?? e.cual[0]) : s.k;
  e.red[f][c] = kk;
  e.sucesos.push({ t: "pega", x: lugar(e, f, c)[0], z: lugar(e, f, c)[1], n: f });
  // la miel corta desde dos: con ella siempre se corta algo
  if (l.length < (s.k === MIEL ? 2 : 3)) return acaba(e, 0);
  for (const [a, b] of l) suelta(e, a, b, 0.04);
  acaba(e, l.length);
}
function vuela(e: EstadoEscol) {
  const s = e.tiro!;
  s.ax = s.x;
  s.ay = s.y;
  // en tres pasitos: así no atraviesa a nadie
  for (let i = 0; i < 3; i++) {
    s.x += s.vx / 3;
    s.y += s.vy / 3;
    if (s.x < 0.5) (s.x = 1 - s.x), (s.vx = -s.vx), e.sucesos.push({ t: "orilla" });
    else if (s.x > VID.ancho - 0.5) (s.x = 2 * (VID.ancho - 0.5) - s.x), (s.vx = -s.vx), e.sucesos.push({ t: "orilla" });
    const cerca = toca(e, s.x, s.y);
    if (s.k === PODA) {
      for (const [f, c] of cerca) if (e.red[f][c] < PALO + 1) (suelta(e, f, c, 0.03), s.corto++, e.sucesos.push({ t: "poda" }));
      if (s.y < 0) return acaba(e, s.corto);
    } else if (cerca.length || s.y < 0.5) return pega(e);
  }
}

export const ESCOL = registra<EstadoEscol>({
  id: "escol",
  empezar(o) {
    const uno = Math.floor(Number(o.opciones.parra));
    const e: EstadoEscol = {
      o, nivel: NIVELES[o.nivel], azar: azarConSemilla(o.semilla), fin: null, puntos: 0, n: 0, sucesos: [],
      parras: uno >= 1 && uno <= PARRAS.length ? [uno - 1] : [0, 1, 2, 3, 4, 5], k: 0, red: [], corre: 0, cual: [], mano: 0, sigue: 0, tiro: null, caen: [],
      canasta: { x: VID.ancho / 2, ax: VID.ancho / 2, va: 1 }, secas: 0, jarra: 0, racha: 0, fase: "juego", espera: 0, tiros: 0, cuenta: {},
    };
    planta(e);
    return e;
  },
  /** La mano: 0 nada; de 1 a LADOS + 1 lanza hacia ese lado; −1 cambia la fruta por la que sigue; −2 toma la miel; −3, la podadera. */
  cuadro(e, m) {
    e.n++;
    const p = e.canasta;
    p.ax = p.x;
    p.x += p.va * e.nivel.canasta;
    if (p.x < 1.6 || p.x > VID.ancho - 1.6) (p.x = entre(p.x, 1.6, VID.ancho - 1.6)), (p.va = p.va > 0 ? -1 : 1);
    for (const x of e.caen) {
      x.ax = x.x;
      x.ay = x.y;
      x.x = entre(x.x + x.vx, 0.4, VID.ancho - 0.4);
      x.y += x.vy;
      x.vy += 0.0105;
      if (x.c || x.vy < 0 || x.y < VID.suelo || x.y - x.vy > VID.suelo + 0.4) continue;
      const lejos = x.x > p.x ? x.x - p.x : p.x - x.x;
      if (lejos > VID.canasta) continue;
      x.c = 1;
      const n = x.k === RACIMO ? 250 : 20;
      e.puntos += n;
      suma(e, "canasta");
      e.sucesos.push({ t: "canasta", x: x.x, z: VID.suelo, n, k: String(x.k) });
    }
    e.caen = e.caen.filter((x) => !x.c && x.y < VID.suelo + 2.5);
    if (e.fase === "sale") {
      if (--e.espera > 0) return;
      if (++e.k >= e.parras.length) return void (e.fin = 1);
      e.fase = "juego";
      planta(e);
      e.sucesos.push({ t: "otra", n: e.k });
      return;
    }
    if (e.tiro) return vuela(e);
    if (m === -1 && e.mano < 6) {
      [e.mano, e.sigue] = [e.sigue, e.mano];
      e.sucesos.push({ t: "cambia" });
    } else if (m === -2 || m === -3) {
      const k = m === -2 ? MIEL : PODA;
      // con la jarra llena se toma, y se puede cambiar de idea antes de lanzar
      if (e.mano === k) (e.mano = e.sigue), (e.sigue = otra(e)), (e.jarra = JARRA);
      else if (e.mano >= 6) e.mano = k;
      else if (e.jarra >= JARRA) (e.sigue = e.mano), (e.mano = k), (e.jarra = 0);
      else return;
      e.sucesos.push({ t: "toma", k: k === MIEL ? "miel" : "poda" });
    } else if (m > 0 && m <= LADOS + 1) {
      const a = rumbo(m - 1), v = e.mano === PODA ? VID.v * 1.15 : VID.v;
      e.tiro = { x: VID.ancho / 2, y: VID.mano, ax: VID.ancho / 2, ay: VID.mano, vx: seno(a) * v, vy: -coseno(a) * v, k: e.mano, corto: 0 };
      if (e.mano >= 6) suma(e, e.mano === MIEL ? "miel" : "podas");
      e.tiros++;
      e.mano = e.sigue;
      e.sigue = otra(e);
      e.sucesos.push({ t: "lanza", k: String(e.tiro.k) });
    }
  },
  hechos(e) {
    const { crecidas = 0, ...c } = e.cuenta, gano = e.fin ?? 0, h: Hechos = { gano, marca: e.puntos, ...c };
    if (gano === 1) {
      h.tiros = e.tiros;
      h.crecidas = crecidas;
      if (!crecidas) h.sinCrecer = 1;
      if (!e.cuenta.miel && !e.cuenta.podas) h.aMano = 1;
    }
    return h;
  },
});
