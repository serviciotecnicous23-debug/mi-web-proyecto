/**
 * La oveja perdida (Lucas 15:4-6). De noche, con una lámpara, se sale a los cerros a buscar las que faltan y se vuelve con ellas al
 * aprisco. Cada paso gasta aceite; las huellas, los balidos y la voz del pastor guían; los lobos no entran en la luz.
 *
 * El mapa sale entero de la semilla y todo pasa por pasos: los lobos solo se mueven cuando se mueve quien juega.
 */
import type { Azar, NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, porSuParte, registraMente, type EstadoMente } from "./base";

/** Lo que hay en cada casilla. */
export const SUELO = 0, PENASCO = 1, MATA = 2, AGUA = 3, VADO = 4, OLIVO = 5, POZO = 6, CERCA = 7;
const NO_PASA = new Set([PENASCO, AGUA, CERCA]);
/** Arriba, derecha, abajo, izquierda. */
export const RUMBOS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
export const NOMBRES = ["Nube", "Canela", "Lucero", "Copo", "Rocío", "Perla", "Almendra", "Azucena", "Miel", "Lana", "Granito", "Violeta"];

type Noche = { w: number; h: number; ovejas: number; lobos: number; olivos: number; pozos: number; arroyo?: true; heridas?: number; niebla?: true };
/** Las noches de la historia; la partida suelta va por su nivel. */
export const NOCHES: Noche[] = [
  { w: 13, h: 15, ovejas: 1, lobos: 0, olivos: 2, pozos: 0 },
  { w: 15, h: 17, ovejas: 2, lobos: 0, olivos: 3, pozos: 0, arroyo: true },
  { w: 17, h: 19, ovejas: 3, lobos: 0, olivos: 3, pozos: 1 },
  { w: 17, h: 19, ovejas: 3, lobos: 2, olivos: 3, pozos: 1 },
  { w: 19, h: 21, ovejas: 4, lobos: 2, olivos: 4, pozos: 1, arroyo: true, heridas: 2 },
  { w: 19, h: 21, ovejas: 4, lobos: 3, olivos: 4, pozos: 1, niebla: true, heridas: 1 },
  { w: 23, h: 25, ovejas: 5, lobos: 3, olivos: 5, pozos: 2, arroyo: true, heridas: 1 },
];
const SUELTAS: Record<NivelBot, Noche> = {
  facil: { w: 15, h: 17, ovejas: 2, lobos: 1, olivos: 3, pozos: 1 },
  normal: { w: 19, h: 21, ovejas: 3, lobos: 2, olivos: 4, pozos: 1, arroyo: true, heridas: 1 },
  dificil: { w: 23, h: 25, ovejas: 5, lobos: 3, olivos: 5, pozos: 2, arroyo: true, heridas: 2 },
};
/** `aceite`: cuántas veces alcanza para el camino más corto. `huellas`: desde dónde empieza el rastro y cuántas se ven. `anda`: de cada seis pasos, cuántos da el lobo. */
const DUREZA: Record<NivelBot, { aceite: number; desde: number; huellas: number; anda: number; varas: number }> = {
  facil: { aceite: 2.9, desde: 0.2, huellas: 0.92, anda: 3, varas: 3 },
  normal: { aceite: 2.1, desde: 0.35, huellas: 0.75, anda: 4, varas: 2 },
  dificil: { aceite: 1.65, desde: 0.5, huellas: 0.6, anda: 5, varas: 2 },
};
export const DA_OLIVO = 16, CUESTA_LLAMAR = 2, ALCANCE_VARA = 4.6;
const CADA_BALIDO = 7, SUSTO = 6;

/** `est`: 0 perdida, 1 contigo, 2 en casa. */
export type Oveja = { x: number; y: number; nombre: string; est: 0 | 1 | 2; herida: boolean; enredada: boolean };
export type Lobo = { x: number; y: number; /** Pasos que le quedan huyendo. */ huye: number; /** Va detrás de alguien. */ acecha: boolean; mira: 1 | -1 };
export type SucesoNoche = { t: "balido" | "responde" | "halla" | "nopuede" | "olivo" | "pozo" | "casa" | "susto" | "derrama" | "vara" | "lobo" | "apaga" | "llena"; i?: number; n?: number; x?: number; y?: number };
export type EstadoOveja = EstadoMente & {
  w: number; h: number; suelo: number[];
  /** De cada casilla, la huella: 0 nada, o rumbo + 1. */
  huella: number[];
  visto: boolean[];
  /** El corral ocupa de `x-1` a `x+1` y dos de alto; su puerta es la casilla de abajo. */
  puerta: { x: number; y: number };
  x: number; y: number; mira: number; pasos: number;
  aceite: number; tope: number; cantaro: number; niebla: boolean;
  ovejas: Oveja[];
  /** Las que van detrás, en orden, y la que va en hombros. */
  fila: number[]; hombros: number | null;
  /** Por dónde viene, la más nueva primero. */
  rastro: [number, number][];
  lobos: Lobo[]; varas: number; topeVaras: number;
  /** Los olivos y pozos ya usados. */
  usado: number[];
  /** El camino que enseñó la pista. */
  guia: [number, number][];
  sustos: number; espantados: number; llamadas: number; olivos: number; mayor: number; corto: number;
  nivel: NivelBot; s: number;
  /** Lo que pasó en la última jugada. */
  sucesos: SucesoNoche[];
};
/** `n`: los pasos que van (así cada jugada es distinta). */
export type JugadaOveja = { d: 0 | 1 | 2 | 3; n: number } | { v: 1; n: number } | { c: 1; n: number } | { p: 1; n: number };

type Mapa = Pick<EstadoOveja, "w" | "h" | "suelo">;
export const pasa = (e: Mapa, x: number, y: number) => x >= 0 && y >= 0 && x < e.w && y < e.h && !NO_PASA.has(e.suelo[y * e.w + x]);
/** Los pasos desde un lugar a cada casilla (−1: no se llega). Con `por`, solo pasa por donde diga. */
export function pasosDesde(e: Mapa, x: number, y: number, por?: (i: number) => boolean): number[] {
  const d = Array<number>(e.w * e.h).fill(-1), cola = [y * e.w + x];
  d[cola[0]] = 0;
  for (let k = 0; k < cola.length; k++) {
    const i = cola[k], cx = i % e.w, cy = (i - cx) / e.w;
    for (const [dx, dy] of RUMBOS) {
      const j = (cy + dy) * e.w + cx + dx;
      if (pasa(e, cx + dx, cy + dy) && d[j] < 0 && (!por || por(j))) (d[j] = d[i] + 1), cola.push(j);
    }
  }
  return d;
}
/** El camino más corto de un lugar a otro, sin el primero. Vacío si no hay. */
export function camino(e: Mapa, x: number, y: number, ax: number, ay: number, por?: (i: number) => boolean): [number, number][] {
  const d = pasosDesde(e, ax, ay, por && ((i) => por(i) || i === y * e.w + x)), l: [number, number][] = [];
  if (d[y * e.w + x] < 0) return l;
  while (x !== ax || y !== ay) {
    const [dx, dy] = RUMBOS.find(([a, b]) => pasa(e, x + a, y + b) && d[(y + b) * e.w + x + a] === d[y * e.w + x] - 1)!;
    l.push([(x += dx), (y += dy)]);
  }
  return l;
}
/** Hasta dónde alumbra la lámpara. */
export const radio = (e: Pick<EstadoOveja, "aceite" | "tope" | "niebla">) => (e.aceite > e.tope * 0.55 ? 3.35 : e.aceite > e.tope * 0.22 ? 2.75 : 1.95) - (e.niebla ? 0.55 : 0);
/** Si se ve de una casilla a otra: los peñascos y el corral tapan la luz. */
export function seVe(e: Mapa, x: number, y: number, ax: number, ay: number): boolean {
  const n = Math.max(Math.abs(ax - x), Math.abs(ay - y)) * 2;
  for (let k = 1; k < n; k++) {
    const i = Math.round(y + ((ay - y) * k) / n) * e.w + Math.round(x + ((ax - x) * k) / n);
    if (i !== ay * e.w + ax && i !== y * e.w + x && (e.suelo[i] === PENASCO || e.suelo[i] === CERCA)) return false;
  }
  return true;
}
const lejos = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
/** Un dado que se puede guardar con el estado. */
function dado(e: { s: number }): number {
  e.s = (e.s + 0x6d2b79f5) | 0;
  let t = Math.imul(e.s ^ (e.s >>> 15), 1 | e.s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function mapa(q: Noche, azar: Azar): Mapa & { puerta: { x: number; y: number } } {
  const { w, h } = q, cx = w >> 1, puerta = { x: cx, y: h - 3 }, en = (x: number, y: number) => y * w + x;
  const orilla = (x: number, y: number) => x < 1 || y < 1 || x >= w - 1 || y >= h - 1;
  const libre = (x: number, y: number) => Math.abs(x - cx) <= 2 && y >= h - 7;
  let s: number[] = Array.from({ length: w * h }, (_, i): number => (orilla(i % w, Math.floor(i / w)) || azar() < 0.37 ? PENASCO : SUELO));
  for (let v = 0; v < 2; v++) s = s.map((_, i) => {
    const x = i % w, y = Math.floor(i / w);
    if (orilla(x, y)) return PENASCO;
    let n = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) n += Number((a || b) && s[en(x + a, y + b)] === PENASCO);
    return n >= 5 || (v === 0 && n === 0) ? PENASCO : SUELO;
  });
  const e: Mapa = { w, h, suelo: s }, limpia = () => { for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (libre(x, y)) s[en(x, y)] = SUELO; };
  limpia();
  // el arroyo cruza de lado a lado, y hay por dónde pasarlo
  if (q.arroyo) {
    let y = Math.round(h * (0.36 + azar() * 0.16));
    for (let x = 1; x < w - 1; x++) {
      s[en(x, y)] = AGUA;
      if (azar() < 0.42 && x > 1 && x < w - 2) {
        const n = Math.max(4, Math.min(h - 9, y + (azar() < 0.5 ? -1 : 1)));
        if (n !== y) s[en(x, (y = n))] = AGUA;
      }
    }
  }
  // que se llegue a todas partes: se abre paso hasta cada claro que haya quedado aparte
  for (let v = 0; v < 60; v++) {
    const d = pasosDesde(e, puerta.x, puerta.y), solo = s.findIndex((c, i) => !NO_PASA.has(c) && d[i] < 0);
    if (solo < 0) break;
    const claro = pasosDesde(e, solo % w, Math.floor(solo / w)), suyas = claro.flatMap((n, i) => (n >= 0 ? [i] : []));
    if (suyas.length < 5) {
      for (const i of suyas) s[i] = PENASCO;
      continue;
    }
    let de = 0, a = 0, menos = 1e9;
    for (const i of suyas) for (let j = 0; j < s.length; j++) if (d[j] >= 0) {
      const n = Math.abs((i % w) - (j % w)) + Math.abs(Math.floor(i / w) - Math.floor(j / w)) + azar() * 0.5;
      if (n < menos) (menos = n), (de = i), (a = j);
    }
    let x = de % w, y = Math.floor(de / w);
    const ax = a % w, ay = Math.floor(a / w);
    while (x !== ax || y !== ay) {
      if (x !== ax && (y === ay || azar() < 0.5)) x += Math.sign(ax - x);
      else y += Math.sign(ay - y);
      const i = en(x, y);
      if (s[i] === AGUA) s[i] = VADO;
      else if (s[i] === PENASCO) s[i] = SUELO;
    }
  }
  // unos atajos, para que no haya que volver siempre por el mismo lado
  for (const i of baraja(azar, s.flatMap((c, k) => (c === PENASCO || c === AGUA ? [k] : [])))) {
    const x = i % w, y = Math.floor(i / w);
    if (orilla(x, y) || azar() < 0.35) continue;
    for (const [a, b] of [[1, 0], [0, 1]]) if (pasa(e, x - a, y - b) && pasa(e, x + a, y + b) && pasosDesde(e, x - a, y - b)[en(x + a, y + b)] > 15) s[i] = s[i] === AGUA ? VADO : SUELO;
  }
  // el corral, con su puerta hacia abajo
  for (let a = -1; a <= 1; a++) for (let b = 1; b <= 2; b++) s[en(cx + a, puerta.y - b)] = CERCA;
  for (let i = 0; i < s.length; i++) if (s[i] === SUELO && !libre(i % w, Math.floor(i / w)) && azar() < 0.11) s[i] = MATA;
  return { ...e, puerta };
}

function arma(q: Noche, nivel: NivelBot, azar: Azar): EstadoOveja | null {
  const { puerta, ...m } = mapa(q, azar), { w, h, suelo } = m, z = DUREZA[nivel], d = pasosDesde(m, puerta.x, puerta.y), en = (x: number, y: number) => y * w + x;
  const lejano = Math.max(...d), casillas = baraja(azar, suelo.flatMap((c, i) => (c === SUELO && d[i] > 0 ? [i] : []))), lugar = (i: number) => ({ x: i % w, y: Math.floor(i / w) });
  // las ovejas, repartidas: ninguna cerca del corral ni pegada a otra
  const ovejas: Oveja[] = [], nombres = baraja(azar, NOMBRES), min = Math.min(9, lejano * 0.45), max = Math.min(lejano, 27);
  for (const aparte of [8, 6, 4]) for (const i of casillas) {
    if (ovejas.length === q.ovejas) break;
    const p = lugar(i);
    if (d[i] >= min && d[i] <= max && ovejas.every((o) => Math.abs(o.x - p.x) + Math.abs(o.y - p.y) >= aparte)) ovejas.push({ ...p, nombre: nombres[ovejas.length], est: 0, herida: ovejas.length < (q.heridas ?? 0), enredada: azar() < 0.4 });
  }
  if (ovejas.length < q.ovejas) return null;
  const ocupa = new Set(ovejas.map((o) => en(o.x, o.y)));
  const reparte = (n: number, que: number, aparte: number, desde: number) => {
    const l: { x: number; y: number }[] = [];
    for (const i of casillas) {
      const p = lugar(i);
      if (l.length < n && !ocupa.has(i) && d[i] >= desde && l.every((o) => lejos(o, p) >= aparte)) l.push(p), ocupa.add(i), (suelo[i] = que);
    }
    return l.length;
  };
  const olivos = reparte(q.olivos, OLIVO, 5, 4);
  reparte(q.pozos, POZO, 6, 5);
  // el rastro de cada una: un camino que no siempre es el más corto, con huellas que se borran
  const huella = Array<number>(w * h).fill(0);
  for (const o of ovejas) {
    const evita = new Set(casillas.filter(() => azar() < 0.18)), por = (i: number) => !evita.has(i) || i === en(o.x, o.y);
    const l = camino(m, puerta.x, puerta.y, o.x, o.y, por), va = l.length ? l : camino(m, puerta.x, puerta.y, o.x, o.y);
    for (let k = Math.floor(va.length * z.desde); k < va.length - 1; k++) {
      const [x, y] = va[k], r = RUMBOS.findIndex(([a, b]) => x + a === va[k + 1][0] && y + b === va[k + 1][1]);
      if (suelo[en(x, y)] === SUELO && !huella[en(x, y)] && azar() < z.huellas) huella[en(x, y)] = r + 1;
    }
  }
  // cuánto hay que andar, yendo siempre a la más cercana y volviendo a casa cuando hay dos o la noche se alarga
  let corto = 0, de = puerta, faltan = [...ovejas], lleva = 0;
  while (faltan.length) {
    const dd = pasosDesde(m, de.x, de.y), o = faltan.reduce((a, b) => (dd[en(b.x, b.y)] < dd[en(a.x, a.y)] ? b : a));
    corto += dd[en(o.x, o.y)];
    faltan = faltan.filter((x) => x !== o);
    de = o;
    if (++lleva === 2 || !faltan.length) (corto += d[en(o.x, o.y)]), (de = puerta), (lleva = 0);
  }
  const tope = Math.max(38, Math.min(72, Math.round(Math.max(...ovejas.map((o) => d[en(o.x, o.y)])) * 2.3 + 8)));
  const lobos: Lobo[] = [];
  for (const i of casillas) {
    const p = lugar(i);
    if (lobos.length < q.lobos && d[i] >= 9 && !ocupa.has(i) && lobos.every((l) => lejos(l, p) >= 5)) lobos.push({ ...p, huye: 0, acecha: false, mira: 1 });
  }
  const e: EstadoOveja = {
    ...NADA_HECHO, w, h, suelo, huella, visto: Array<boolean>(w * h).fill(false), puerta, x: puerta.x, y: puerta.y, mira: 2, pasos: 0,
    aceite: tope, tope, cantaro: Math.max(0, Math.round(corto * z.aceite - tope - olivos * DA_OLIVO * 0.45)), niebla: !!q.niebla, ovejas, fila: [], hombros: null, rastro: [[puerta.x, puerta.y]],
    lobos, varas: q.lobos ? z.varas : 0, topeVaras: z.varas, usado: [], guia: [], sustos: 0, espantados: 0, llamadas: 0, olivos: 0, mayor: 0, corto, nivel, s: Math.floor(azar() * 4294967296) | 0, sucesos: [],
  };
  alumbra(e);
  return e;
}
/** Lo que alumbra la lámpara se queda visto. */
function alumbra(e: EstadoOveja) {
  const r = radio(e), n = Math.ceil(r);
  for (let y = Math.max(0, e.y - n); y <= Math.min(e.h - 1, e.y + n); y++) for (let x = Math.max(0, e.x - n); x <= Math.min(e.w - 1, e.x + n); x++) {
    if (!e.visto[y * e.w + x] && Math.hypot(x - e.x, y - e.y) <= r && seVe(e, e.x, e.y, x, y)) e.visto[y * e.w + x] = true;
  }
}
/** Dónde va cada una de las que vienen detrás: pisan por donde pasó quien las guía. */
export const lugarEnFila = (e: EstadoOveja, k: number): [number, number] => e.rastro[Math.min(e.rastro.length - 1, k + 1)];
export const perdidas = (e: EstadoOveja) => e.ovejas.filter((o) => !o.est);
/** La perdida más cercana, por el camino que hay que andar. */
export function cercana(e: EstadoOveja, puede = false): Oveja | null {
  const llena = puede && e.hombros !== null && e.ovejas[e.hombros].herida, d = pasosDesde(e, e.x, e.y), l = perdidas(e).filter((o) => !llena || !o.herida);
  return l.length ? l.reduce((a, b) => (d[b.y * e.w + b.x] < d[a.y * e.w + a.x] ? b : a)) : null;
}
export const lobosCerca = (e: EstadoOveja) => e.lobos.filter((l) => !l.huye && lejos(l, e) <= ALCANCE_VARA);

/** Una oveja asustada corre hasta un claro que no se ve, y hay que volver por ella. */
function corre(e: EstadoOveja, i: number) {
  const o = e.ovejas[i], [x, y] = lugarEnFila(e, e.fila.indexOf(i)), d = pasosDesde(e, x, y), r = radio(e);
  const l = d.flatMap((n, k) => (n >= 4 && n <= 8 && e.suelo[k] === SUELO && lejos({ x: k % e.w, y: Math.floor(k / e.w) }, e) > r + 0.5 && !e.ovejas.some((q) => !q.est && q.y * e.w + q.x === k) ? [k] : []));
  const k = l.length ? l[Math.floor(dado(e) * l.length)] : y * e.w + x;
  Object.assign(o, { x: k % e.w, y: Math.floor(k / e.w), est: 0, enredada: false });
  // deja huellas nuevas al huir
  let a = x, b = y;
  for (const [cx, cy] of camino(e, x, y, o.x, o.y)) {
    const en = b * e.w + a;
    if (e.suelo[en] === SUELO) e.huella[en] = RUMBOS.findIndex(([p, q]) => a + p === cx && b + q === cy) + 1;
    (a = cx), (b = cy);
  }
  e.fila = e.fila.filter((q) => q !== i);
  e.sustos++;
  e.sucesos.push({ t: "susto", i, x, y });
}
function andaLobo(e: EstadoOveja, l: Lobo) {
  const z = DUREZA[e.nivel], r = radio(e) - 0.25, enLuz = (x: number, y: number) => Math.hypot(x - e.x, y - e.y) <= r && seVe(e, e.x, e.y, x, y);
  if (!l.huye && dado(e) * 6 >= z.anda) return;
  const presa = e.fila.map((i, k) => ({ i, p: lugarEnFila(e, k) })).filter(({ p: [x, y] }) => !enLuz(x, y)), antes = l.acecha;
  let hacia: number[] | null = null, signo = 1;
  l.acecha = false;
  if (l.huye) (l.huye--, (hacia = pasosDesde(e, e.x, e.y)), (signo = -1));
  else if (enLuz(l.x, l.y)) (hacia = pasosDesde(e, e.x, e.y)), (signo = -1);
  else if (presa.length && presa.some(({ p: [x, y] }) => Math.hypot(l.x - x, l.y - y) <= 8)) {
    const { p: [x, y] } = presa.reduce((a, b) => (Math.hypot(l.x - b.p[0], l.y - b.p[1]) < Math.hypot(l.x - a.p[0], l.y - a.p[1]) ? b : a));
    (hacia = pasosDesde(e, x, y)), (l.acecha = true);
  } else if (lejos(l, e) <= 7 && (e.fila.length || radio(e) < 2.2)) (hacia = pasosDesde(e, e.x, e.y)), (l.acecha = true);
  // de lejos, ronda; y poco a poco se va arrimando a la luz
  else if (dado(e) < 0.45) hacia = pasosDesde(e, e.x, e.y);
  const flaca = radio(e) < 2.2 && e.nivel !== "facil";
  const van = RUMBOS.map(([a, b]) => [l.x + a, l.y + b] as const).filter(([x, y]) => pasa(e, x, y) && (l.huye || !enLuz(x, y) || flaca || enLuz(l.x, l.y)) && !e.lobos.some((q) => q !== l && q.x === x && q.y === y) && !(x === e.puerta.x && y === e.puerta.y));
  if (!van.length) return;
  const [x, y] = hacia ? van.reduce((a, b) => (signo * hacia![b[1] * e.w + b[0]] < signo * hacia![a[1] * e.w + a[0]] ? b : a)) : van[Math.floor(dado(e) * van.length)];
  if (hacia && signo > 0 && hacia[y * e.w + x] >= hacia[l.y * e.w + l.x]) return;
  if (x !== l.x) l.mira = x > l.x ? 1 : -1;
  if (x === e.x && y === e.y) {
    // con la lámpara casi apagada, se atreve: del susto se derrama aceite
    e.aceite = Math.max(1, e.aceite - SUSTO);
    l.huye = 10;
    e.sucesos.push({ t: "derrama", n: SUSTO });
    return;
  }
  (l.x = x), (l.y = y);
  if (l.acecha && !antes) e.sucesos.push({ t: "lobo", x, y });
  const cae = l.huye ? -1 : e.fila.findIndex((_, k) => lugarEnFila(e, k)[0] === x && lugarEnFila(e, k)[1] === y);
  if (cae >= 0) (corre(e, e.fila[cae]), (l.huye = 9), (l.acecha = false));
}
/** Encontrarla: va en hombros la primera, o la que no puede andar; las demás siguen detrás. */
function halla(e: EstadoOveja, i: number, v: number) {
  const o = e.ovejas[i];
  if (o.herida && e.hombros !== null && e.ovejas[e.hombros].herida) return void e.sucesos.push({ t: "nopuede", i });
  if (o.enredada) (e.aceite = Math.max(1, e.aceite - 2)), (o.enredada = false);
  o.est = 1;
  if (e.hombros === null) e.hombros = i;
  else if (o.herida) (e.fila.unshift(e.hombros), (e.hombros = i));
  else e.fila.push(i);
  e.puntos += Math.round(30 * v);
  e.sucesos.push({ t: "halla", i });
}

export const OVEJA = registraMente<EstadoOveja, JugadaOveja>({
  id: "oveja",
  empezar(o, azar) {
    const q = NOCHES[Number(o.opciones.noche) - 1] ?? SUELTAS[o.nivel];
    for (;;) {
      const e = arma(q, o.nivel, azar);
      if (e) return e;
    }
  },
  jugar(e, j) {
    if (typeof j !== "object" || !j || j.n !== e.pasos) return false;
    const v = POR_NIVEL[e.nivel];
    if ("d" in j) {
      const r = RUMBOS[j.d];
      if (!r || !pasa(e, e.x + r[0], e.y + r[1])) return false;
      e.sucesos = [];
      (e.x += r[0]), (e.y += r[1]), (e.mira = j.d), e.pasos++;
      const i = e.y * e.w + e.x, que = e.suelo[i];
      e.aceite = Math.max(0, e.aceite - (que === MATA ? 2 : 1));
      if (e.rastro[1]?.[0] === e.x && e.rastro[1][1] === e.y && !e.fila.length) e.rastro.shift();
      else (e.rastro.unshift([e.x, e.y]), (e.rastro.length = Math.min(e.rastro.length, 12)));
      if (e.guia[0]?.[0] === e.x && e.guia[0][1] === e.y) e.guia.shift();
      if ((que === OLIVO || que === POZO) && !e.usado.includes(i)) {
        e.usado.push(i);
        if (que === OLIVO) (e.olivos++, (e.puntos += Math.round(5 * v)), (e.aceite = Math.min(e.tope, e.aceite + DA_OLIVO)), e.sucesos.push({ t: "olivo", n: DA_OLIVO }));
        else ((e.varas = Math.min(e.topeVaras + 1, e.varas + 1)), (e.aceite = Math.min(e.tope, e.aceite + 4)), e.sucesos.push({ t: "pozo" }));
      }
      const esta = e.ovejas.findIndex((o) => !o.est && o.x === e.x && o.y === e.y);
      if (esta >= 0) halla(e, esta, v);
      if (e.x === e.puerta.x && e.y === e.puerta.y) {
        const llegan = [...(e.hombros === null ? [] : [e.hombros]), ...e.fila];
        if (llegan.length) {
          for (const k of llegan) e.ovejas[k].est = 2;
          (e.fila = []), (e.hombros = null), (e.mayor = Math.max(e.mayor, llegan.length));
          e.puntos += Math.round((60 * llegan.length + 25 * (llegan.length - 1)) * v);
          e.sucesos.push({ t: "casa", n: llegan.length });
        }
        if (e.ovejas.every((o) => o.est === 2)) {
          e.fin = 1;
          e.puntos += porSuParte(Math.round((40 + (e.aceite + e.cantaro) * 0.8 + (e.sustos ? 0 : 30)) * v), e.pistas, e.ovejas.length * 2);
          return true;
        }
        const cabe = Math.min(e.cantaro, e.tope - e.aceite);
        if (cabe > 0) ((e.aceite += cabe), (e.cantaro -= cabe), e.sucesos.push({ t: "llena", n: cabe }));
      }
      for (const l of e.lobos) andaLobo(e, l);
      alumbra(e);
      const c = perdidas(e).length && e.pasos % CADA_BALIDO === 0 ? cercana(e) : null;
      if (c) e.sucesos.push({ t: "balido", i: e.ovejas.indexOf(c), x: c.x, y: c.y });
      if (e.aceite <= 0) (e.sucesos.push({ t: "apaga" }), (e.fin = e.ovejas.filter((o) => o.est === 2).length * 2 >= e.ovejas.length ? 0.5 : 0));
      return true;
    }
    if ("v" in j) {
      const c = cercana(e);
      if (j.v !== 1 || !c || e.aceite <= CUESTA_LLAMAR) return false;
      (e.aceite -= CUESTA_LLAMAR), e.llamadas++, e.pasos++;
      e.sucesos = [{ t: "responde", i: e.ovejas.indexOf(c), x: c.x, y: c.y, n: pasosDesde(e, e.x, e.y)[c.y * e.w + c.x] }];
      return true;
    }
    if ("c" in j) {
      const l = lobosCerca(e);
      if (j.c !== 1 || !e.varas || !l.length) return false;
      for (const x of l) (x.huye = 14), (x.acecha = false);
      e.varas--, e.pasos++, (e.espantados += l.length), (e.puntos += Math.round(8 * l.length * v));
      e.sucesos = [{ t: "vara", n: l.length }];
      return true;
    }
    if (!("p" in j) || j.p !== 1 || e.guia.length) return false;
    // la pista enciende el camino a la más cercana que se pueda traer; si no hay, el de la casa
    const c = cercana(e, true) ?? e.puerta;
    e.guia = camino(e, e.x, e.y, c.x, c.y).slice(0, 9);
    if (!e.guia.length) return false;
    e.pistas++, e.pasos++;
    e.sucesos = [];
    return true;
  },
  hechos(e) {
    const casa = e.ovejas.filter((o) => o.est === 2).length, si = (x: boolean) => (e.fin === 1 && x ? 1 : 0);
    return {
      ovejas: casa, espantados: e.espantados, olivos: e.olivos, juntas: e.mayor, tranquilas: si(!e.sustos && e.lobos.length > 0), sinLlamar: si(!e.llamadas),
      ...(e.fin === 1 ? { sobra: Math.round(e.aceite + e.cantaro) } : {}),
    };
  },
});
