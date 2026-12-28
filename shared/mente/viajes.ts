/**
 * Los viajes de Pablo (Hechos 13 a 28). Se va de ciudad en ciudad, por tierra o en barco, y en cada una se decide qué hacer esa
 * semana: anunciar el evangelio hasta que nazca una iglesia, trabajar haciendo tiendas para tener provisiones, o descansar.
 *
 * Todo el azar se decide al empezar, y se avisa antes de salir: las tempestades del mar, los ladrones de los montes y lo que cuesta
 * anunciar en cada ciudad. Las iglesias en apuros se atienden con una carta desde cualquier lugar, o volviendo.
 */
import type { Azar, NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, porSuParte, registraMente, type EstadoMente } from "./base";
import { SITIOS, VIAS } from "./viajes-mapa";

/** Lo que cabe de provisiones y de ánimo; lo que da una semana de trabajo; cuánto espera una iglesia en apuros. */
export const LLENO = 10, OFICIO = 4, ESPERA = 6;

type Plan = {
  sitios: string[]; sale: string; llega: string; semanas: number; meta: number; pan: number;
  /** Las iglesias que ya había: visitarlas también cuenta. */ hay?: string[];
  /** Cuántas veces hay que anunciar, de menos a más; qué tan seguido hay oposición y peligro; cuántas puertas abiertas; cuántas noticias. */
  pide: [number, number]; contra: number; males: number; puertas: number; apuros: number;
};
const ASIA = ["antioquia", "salamina", "pafos", "perge", "antioquia-pisidia", "iconio", "listra", "derbe", "tarso"];
const GRECIA = ["troas", "filipos", "tesalonica", "berea", "atenas", "corinto", "efeso"];
/** Los capítulos de la historia; la partida suelta va por su nivel. */
export const TRAMOS_VIAJE: Plan[] = [
  { sitios: ASIA.slice(0, 4), sale: "antioquia", llega: "antioquia", semanas: 13, meta: 2, pan: 6, pide: [1, 2], contra: 0.2, males: 0.2, puertas: 0, apuros: 0 },
  { sitios: ASIA, sale: "antioquia", llega: "antioquia", semanas: 22, meta: 4, pan: 6, pide: [1, 2], contra: 0.45, males: 0.45, puertas: 1, apuros: 0 },
  { sitios: [...ASIA, "troas"], sale: "antioquia", llega: "troas", semanas: 16, meta: 5, pan: 6, hay: ["salamina", "pafos", "perge", "antioquia-pisidia", "iconio", "listra", "derbe"], pide: [2, 3], contra: 0.5, males: 0.6, puertas: 0, apuros: 0 },
  { sitios: GRECIA.slice(0, 6), sale: "troas", llega: "corinto", semanas: 18, meta: 4, pan: 5, pide: [1, 3], contra: 0.6, males: 0.5, puertas: 1, apuros: 0 },
  { sitios: [...GRECIA, "colosas"], sale: "corinto", llega: "efeso", semanas: 22, meta: 6, pan: 4, hay: ["filipos", "tesalonica", "berea"], pide: [2, 3], contra: 0.55, males: 0.5, puertas: 1, apuros: 2 },
  { sitios: [...GRECIA, "mileto", "rodas", "tiro", "sidon", "cesarea", "jerusalen"], sale: "efeso", llega: "jerusalen", semanas: 21, meta: 8, pan: 5, hay: ["efeso", "troas", "filipos", "tesalonica", "berea", "atenas", "corinto", "jerusalen"], pide: [1, 3], contra: 0.6, males: 0.6, puertas: 1, apuros: 2 },
  { sitios: ["cesarea", "sidon", "mira", "gnido", "buenos-puertos", "malta", "siracusa", "regio", "puteoli", "roma"], sale: "cesarea", llega: "roma", semanas: 22, meta: 4, pan: 5, hay: ["cesarea", "sidon", "puteoli", "roma"], pide: [2, 3], contra: 0.4, males: 1.5, puertas: 0, apuros: 2 },
];
const SUELTOS: Record<NivelBot, Plan[]> = {
  facil: [{ sitios: ASIA, sale: "antioquia", llega: "antioquia", semanas: 22, meta: 3, pan: 7, pide: [1, 2], contra: 0.35, males: 0.4, puertas: 1, apuros: 0 }],
  normal: [
    { sitios: [...GRECIA, "colosas"], sale: "troas", llega: "efeso", semanas: 26, meta: 5, pan: 6, pide: [1, 3], contra: 0.5, males: 0.5, puertas: 1, apuros: 1 },
    { sitios: [...ASIA, "colosas", "efeso"], sale: "antioquia", llega: "efeso", semanas: 26, meta: 5, pan: 6, pide: [1, 3], contra: 0.5, males: 0.5, puertas: 1, apuros: 1 },
  ],
  dificil: [{ sitios: [...ASIA, ...GRECIA, "colosas", "mileto", "rodas", "tiro", "sidon", "cesarea", "jerusalen"], sale: "antioquia", llega: "jerusalen", semanas: 34, meta: 7, pan: 6, pide: [1, 3], contra: 0.6, males: 0.7, puertas: 2, apuros: 3 }],
};

/** `va` de `pide`: las semanas de anuncio que lleva; `contra`: el ánimo que cuesta cada una; `hecha`: nació o se confirmó en este viaje; `apuro`: hasta qué semana espera ayuda. */
export type Lugar = { id: string; puerto: boolean; pide: number; va: number; contra: number; puerta: boolean; hay: boolean; hecha: boolean; contada: boolean; apuro: number | null };
/** Un peligro del camino `v` (su lugar en VIAS): desde la semana `de` hasta antes de la `a`. */
export type Mal = { v: number; de: number; a: number };
export type SucesoViaje = { t: "va" | "mal" | "hambre" | "llega" | "anuncia" | "nace" | "confirma" | "oficio" | "descansa" | "carta" | "socorre" | "apuro" | "pierde"; i?: number; v?: number; n?: number };
export type EstadoViajes = EstadoMente & {
  lugares: Lugar[]; en: number; llega: number; vias: number[]; males: Mal[]; apuros: number[];
  semana: number; tope: number; meta: number; pan: number; animo: number;
  consejo: JugadaViajes | null; pasos: number; nivel: NivelBot;
  nacidas: number; cartas: number; mares: number; puertas: number; oficios: number;
  sucesos: SucesoViaje[];
};
/** Viajar por un camino (su lugar en VIAS), anunciar, trabajar, descansar, escribir a una iglesia, contar lo que Dios hizo (terminar) o pedir consejo. `n`: las jugadas que van. */
export type JugadaViajes = ({ v: number } | { a: 1 } | { t: 1 } | { d: 1 } | { c: number } | { f: 1 } | { p: 1 }) & { n: number };

export const hechas = (e: Pick<EstadoViajes, "lugares">) => e.lugares.reduce((a, l) => a + Number(l.hecha), 0);
/** A dónde lleva el camino `v` desde donde se está (−1: no pasa por aquí). */
export function destino(e: Pick<EstadoViajes, "lugares" | "en" | "vias">, v: number): number {
  const x = VIAS[v], { id } = e.lugares[e.en];
  if (!e.vias.includes(v) || (x.a !== id && x.b !== id)) return -1;
  const otra = x.a === id ? x.b : x.a;
  return e.lugares.findIndex((l) => l.id === otra);
}
/** El peligro que tocaría si se sale ahora por `v`. */
export const peligroEn = (e: Pick<EstadoViajes, "males" | "semana">, v: number): Mal | undefined => e.males.find((m) => m.v === v && m.de < e.semana + VIAS[v].s && m.a > e.semana);
/** Lo que cuesta ese peligro: en el mar, sobre todo ánimo; en los montes, provisiones. */
export const danoDe = (v: number) => (VIAS[v].mar ? { animo: 4, pan: 2 } : { animo: 1, pan: 4 });
/** Lo que se gasta si se sale ahora por `v`: sin provisiones, cada semana de camino quita ánimo. */
export function costo(e: Pick<EstadoViajes, "males" | "semana" | "pan">, v: number): { pan: number; animo: number; falta: number } {
  const m = peligroEn(e, v), quita = VIAS[v].s + (m ? danoDe(v).pan : 0), falta = Math.max(0, quita - e.pan);
  return { pan: quita - falta, animo: falta * 2 + (m ? danoDe(v).animo : 0), falta };
}
/** Por qué no se puede salir por `v`: no alcanzan las semanas, o no alcanza el ánimo. */
export const freno = (e: Pick<EstadoViajes, "males" | "semana" | "pan" | "animo" | "tope">, v: number): "semanas" | "animo" | null => (e.semana + VIAS[v].s > e.tope ? "semanas" : costo(e, v).animo >= e.animo ? "animo" : null);
/** Lo que da descansar una semana: donde hay hermanos, el doble. */
export const alivio = (l: Lugar) => (l.hay ? 4 : 2);
/** Lo que suma anunciar una semana. */
export const siembra = (l: Lugar) => (l.puerta ? 2 : 1);
export const puedeContar = (e: EstadoViajes) => e.en === e.llega && hechas(e) >= e.meta;

function arma(q: Plan, nivel: NivelBot, azar: Azar): EstadoViajes {
  const lugares = q.sitios.map((id): Lugar => {
    const puerto = !SITIOS[id].dicho, [de, a] = q.pide, hay = !!q.hay?.includes(id) || id === q.sale && !q.hay, r = azar(), c = azar(), d = azar();
    return { id, puerto, pide: de + Math.floor(r * (a - de + 1)), va: 0, contra: puerto || hay ? 0 : c < q.contra ? (d < 0.35 ? 2 : 1) : 0, puerta: false, hay, hecha: false, contada: hay && id === q.sale, apuro: null };
  });
  const vias = VIAS.flatMap((v, i) => (q.sitios.includes(v.a) && q.sitios.includes(v.b) ? [i] : [])), males: Mal[] = [];
  for (const v of vias) {
    if (!VIAS[v].mar && !VIAS[v].sierra) continue;
    // a lo más dos por camino, y nunca en la primera semana
    for (let k = 0; k < 2; k++) {
      const r = azar(), de = azar(), l = azar();
      if (r < q.males - k) { const x = 2 + Math.floor(de * (q.semanas - 5)); males.push({ v, de: x, a: x + 2 + Math.floor(l * 2) }); }
    }
  }
  const nuevas = lugares.map((l, i) => i).filter((i) => !lugares[i].puerto && !lugares[i].hay && lugares[i].id !== q.sale);
  for (let k = 0; k < q.puertas && nuevas.length; k++) lugares[nuevas.splice(Math.floor(azar() * nuevas.length), 1)[0]].puerta = true;
  for (const l of lugares) if (l.puerta) l.pide = Math.max(2, l.pide);
  const apuros = Array.from({ length: q.apuros }, (_, k) => Math.round(((k + 0.35 + azar() * 0.4) / q.apuros) * (q.semanas - 6)) + 2);
  const e: EstadoViajes = {
    ...NADA_HECHO, lugares, en: q.sitios.indexOf(q.sale), llega: q.sitios.indexOf(q.llega), vias, males, apuros, semana: 0, tope: q.semanas, meta: q.meta, pan: q.pan, animo: 8,
    consejo: null, pasos: 0, nivel, nacidas: 0, cartas: 0, mares: 0, puertas: 0, oficios: 0, sucesos: [],
  };
  return e;
}
const sube = (e: EstadoViajes, n: number) => (e.animo = Math.max(0, Math.min(LLENO, e.animo + n)));
/** Pasa una semana: puede llegar una noticia, o acabarse la espera de una iglesia. */
function pasa(e: EstadoViajes, s: SucesoViaje[]) {
  e.semana++;
  e.lugares.forEach((l, i) => {
    if (l.apuro === null || e.semana < l.apuro) return;
    (l.apuro = null), (l.hecha = l.hay = false), (l.va = Math.max(0, l.pide - 1));
    s.push({ t: "pierde", i });
  });
  if (e.apuros.includes(e.semana)) {
    // la que más tiempo lleva sola: la primera que nació o se confirmó
    const i = e.lugares.findIndex((l, x) => l.hecha && l.apuro === null && x !== e.en && x !== e.llega);
    if (i >= 0) (e.lugares[i].apuro = e.semana + ESPERA), s.push({ t: "apuro", i });
  }
}
/** Hace la jugada (sin pistas ni cuentas del final): también la usa el que aconseja, sobre una copia. */
function hace(e: EstadoViajes, j: JugadaViajes): boolean {
  const v = POR_NIVEL[e.nivel], l = e.lugares[e.en], s: SucesoViaje[] = [];
  if ("v" in j) {
    const i = Number.isInteger(j.v) ? destino(e, j.v) : -1;
    if (i < 0 || freno(e, j.v)) return false;
    const x = VIAS[j.v], mal = peligroEn(e, j.v), c = costo(e, j.v);
    s.push({ t: "va", v: j.v, i });
    for (let k = 0; k < x.s; k++) pasa(e, s);
    e.pan -= c.pan;
    sube(e, -c.animo);
    if (mal) s.push({ t: "mal", v: j.v });
    if (c.falta) s.push({ t: "hambre", n: c.falta });
    if (x.mar) e.mares++;
    e.en = i;
    const d = e.lugares[i];
    if (d.apuro !== null) (d.apuro = null), (e.puntos += Math.round(15 * v)), s.push({ t: "socorre", i });
    if (d.hay && !d.hecha && d.id !== "antioquia") {
      d.hecha = true;
      if (!d.contada) (d.contada = true), (e.puntos += Math.round(25 * v));
      sube(e, 2), (e.pan = Math.min(LLENO, e.pan + 2));
      s.push({ t: "confirma", i });
    } else s.push({ t: "llega", i });
  } else if ("a" in j) {
    if (j.a !== 1 || l.puerto || l.hay || l.contra >= e.animo) return false;
    pasa(e, s);
    sube(e, -l.contra), (l.va = Math.min(l.pide, l.va + siembra(l)));
    if (l.va < l.pide) s.push({ t: "anuncia", i: e.en, n: l.pide - l.va });
    else {
      (l.hay = l.hecha = true), e.nacidas++, (e.puertas += Number(l.puerta));
      if (!l.contada) (l.contada = true), (e.puntos += Math.round((40 + 10 * l.contra) * v));
      sube(e, 2);
      s.push({ t: "nace", i: e.en });
    }
  } else if ("t" in j) {
    if (j.t !== 1 || e.pan >= LLENO) return false;
    pasa(e, s);
    (e.pan = Math.min(LLENO, e.pan + OFICIO)), e.oficios++, s.push({ t: "oficio" });
  } else if ("d" in j) {
    if (j.d !== 1 || e.animo >= LLENO) return false;
    pasa(e, s);
    sube(e, alivio(l)), s.push({ t: "descansa" });
  } else if ("c" in j) {
    const d = Number.isInteger(j.c) ? e.lugares[j.c] : undefined;
    if (!d || d.apuro === null) return false;
    // primero sale la carta, después pasa la semana
    (d.apuro = null), e.cartas++, (e.puntos += Math.round(15 * v)), s.push({ t: "carta", i: j.c });
    pasa(e, s);
  } else if ("f" in j) {
    if (j.f !== 1 || !puedeContar(e)) return false;
    e.fin = 1;
  } else return false;
  e.sucesos = s;
  if (e.fin === null && e.semana >= e.tope) e.fin = puedeContar(e) ? 1 : hechas(e) * 2 >= e.meta ? 0.5 : 0;
  return true;
}
/** Lo que se suma al llegar: las semanas, el ánimo y las provisiones que sobran. */
const alFinal = (e: EstadoViajes) => Math.round((Math.min(12, e.tope - e.semana) * 5 + e.animo * 2 + e.pan) * POR_NIVEL[e.nivel]);

/** Las semanas que faltan desde cada lugar hasta el final, por el camino más corto. */
export function lejos(e: EstadoViajes): number[] {
  const d: number[] = e.lugares.map((_, i) => (i === e.llega ? 0 : 99)), k = (id: string) => e.lugares.findIndex((l) => l.id === id), v = e.vias.map((x) => [k(VIAS[x].a), k(VIAS[x].b), VIAS[x].s]);
  for (let hubo = true; hubo; ) {
    hubo = false;
    for (const [a, b, s] of v) for (const [x, y] of [[a, b], [b, a]]) if (d[y] + s < d[x]) (d[x] = d[y] + s), (hubo = true);
  }
  return d;
}
/** Las semanas que hacen falta para llegar al final desde aquí, con lo que haya que trabajar para el camino; y si ya es hora de ir. */
export const regreso = (e: EstadoViajes) => { const d = lejos(e)[e.en]; return d + Math.ceil(Math.max(0, d - e.pan) / OFICIO); };
export const esHora = (e: EstadoViajes) => e.en !== e.llega && e.tope - e.semana <= regreso(e) + 1;
const firma = (e: EstadoViajes) => `${e.en},${e.semana},${e.pan},${e.animo},${e.lugares.map((l) => `${l.va}${l.hecha ? "h" : l.hay ? "s" : ""}${l.apuro ?? ""}`).join()}`;
const copia = (e: EstadoViajes): EstadoViajes => ({ ...e, lugares: e.lugares.map((l) => ({ ...l })) });
/** Todo lo que se puede hacer ahora. */
export function posibles(e: EstadoViajes): JugadaViajes[] {
  const n = e.pasos, l = e.lugares[e.en], r: JugadaViajes[] = [];
  if (puedeContar(e)) r.push({ f: 1, n });
  if (!l.puerto && !l.hay && l.contra < e.animo) r.push({ a: 1, n });
  for (const v of e.vias) if (destino(e, v) >= 0 && !freno(e, v)) r.push({ v, n });
  if (e.pan < LLENO) r.push({ t: 1, n });
  if (e.animo < LLENO) r.push({ d: 1, n });
  e.lugares.forEach((x, i) => x.apuro !== null && r.push({ c: i, n }));
  return r;
}
type Nodo = { e: EstadoViajes; de: Nodo | null; j: JugadaViajes | null; vale: number };
/** El plan que ya se pensó para una partida, y cómo debe ir en cada paso: si se sigue, no hay que pensar otra vez. */
const PLANES = new WeakMap<EstadoViajes, { j: JugadaViajes; f: string }[]>();
/** Busca un buen viaje entero, probando lo mejor de cada paso. Como todo está decidido desde el principio, el plan sirve hasta el final. */
export function planea(e: EstadoViajes, ancho = 36): { gana: boolean; pasos: { j: JugadaViajes; f: string }[] } {
  const d = lejos(e), v = POR_NIVEL[e.nivel];
  const vale = (x: EstadoViajes) => {
    const libres = x.tope - x.semana - d[x.en];
    if (libres < 0) return -1e6 + x.puntos;
    const faltan = Math.max(0, x.meta - hechas(x)), van = x.lugares.reduce((a, l) => a + (l.hay ? 0 : l.va / l.pide), 0);
    return x.puntos + v * (9 * Math.min(libres, 14) + 24 * van + 2.4 * Math.min(6, x.animo) + 2 * Math.min(5, x.pan) - 18 * faltan - 12 * x.lugares.filter((l) => l.apuro !== null).length);
  };
  let nivel: Nodo[] = [{ e: copia(e), de: null, j: null, vale: 0 }], mejor: Nodo | null = null, casi: Nodo | null = null;
  for (let paso = 0; nivel.length && paso < 90; paso++) {
    const van = new Map<string, Nodo>();
    for (const q of nivel) for (const j of posibles(q.e)) {
      const x = copia(q.e);
      if (!hace(x, { ...j, n: x.pasos })) continue;
      x.pasos++;
      if (x.fin !== null) {
        const total = x.puntos + (x.fin === 1 ? 1000 + alFinal(x) : x.fin * 100), nodo = { e: x, de: q, j, vale: total };
        if (x.fin === 1 ? !mejor || total > mejor.vale : !casi || total > casi.vale) x.fin === 1 ? (mejor = nodo) : (casi = nodo);
        continue;
      }
      const f = firma(x), y = van.get(f), w = vale(x);
      if (!y || w > y.vale) van.set(f, { e: x, de: q, j, vale: w });
    }
    nivel = [...van.values()].sort((a, b) => b.vale - a.vale).slice(0, ancho);
  }
  const plan: { j: JugadaViajes; f: string }[] = [];
  for (let q: Nodo | null = mejor ?? casi; q?.de; q = q.de) plan.unshift({ j: q.j!, f: firma(q.de.e) });
  return { gana: !!mejor, pasos: plan };
}
/** Lo que haría un buen compañero de viaje: siempre da una jugada que vale. */
export function aconseja(e: EstadoViajes): JugadaViajes {
  const f = firma(e);
  let l = PLANES.get(e), k = l?.findIndex((x) => x.f === f) ?? -1;
  if (k < 0) PLANES.set(e, (l = planea(e).pasos)), (k = 0);
  return { ...(l![k]?.j ?? posibles(e)[0] ?? { d: 1 }), n: e.pasos } as JugadaViajes;
}

export const VIAJES = registraMente<EstadoViajes, JugadaViajes>({
  id: "viajes",
  empezar(o, azar) {
    const l = SUELTOS[o.nivel], cual = azar(), q = TRAMOS_VIAJE[Number(o.opciones.tramo) - 1] ?? l[Math.floor(cual * l.length)];
    // siempre hay un viaje que sale bien: si con ese azar no se pudiera, se echa otra vez, y al final con más semanas
    for (let k = 0; ; k++) {
      const e = arma({ ...q, semanas: q.semanas + Math.floor(k / 3) }, o.nivel, azar), p = planea(e);
      if (p.gana || k > 14) return PLANES.set(e, p.pasos), e;
    }
  },
  jugar(e, j) {
    if (typeof j !== "object" || !j || j.n !== e.pasos) return false;
    if ("p" in j) {
      if (j.p !== 1 || e.consejo) return false;
      const c = aconseja(e);
      e.pasos++, e.pistas++, (e.sucesos = []);
      e.consejo = { ...c, n: e.pasos } as JugadaViajes;
      return true;
    }
    if (!hace(e, j)) return false;
    e.pasos++, (e.consejo = null);
    if (e.fin === 1) e.puntos += alFinal(e) + porSuParte(Math.round(40 * POR_NIVEL[e.nivel]), e.pistas, e.tope);
    return true;
  },
  hechos: (e) => ({ iglesias: hechas(e), nacidas: e.nacidas, cartas: e.cartas, mares: e.mares, puertas: e.puertas, ...(e.fin === 1 ? { sobran: e.tope - e.semana } : {}) }),
});
