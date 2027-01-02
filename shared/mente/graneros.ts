/**
 * Los graneros de José (Génesis 41 a 47). Años de abundancia para guardar trigo en cada ciudad, y años de hambre para repartirlo.
 * Cada año alcanza para unos cuantos trabajos: cosechar, levantar un granero, cuidar el trigo o mandar una barca por el Nilo.
 *
 * Todo el azar se decide al empezar, y lo que va a pasar se avisa antes (el peligro del año, cómo viene el Nilo, cuánto va a hacer
 * falta): nada se pierde por sorpresa.
 */
import type { Azar, NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, porSuParte, registraMente, type EstadoMente } from "./base";

/** Lo que carga un trabajo, lo que cabe en cada granero y cuántos se pueden levantar en una ciudad. */
export const TANDA = 8, CABE = 20, MAX_GRANEROS = 4, FUERZAS = 10;
/** De norte a sur, junto al Nilo. `campo`: lo que da un año bueno; `gente`: lo que come en uno de hambre. */
export const CIUDADES = [
  { nombre: "Gosén", campo: 13, gente: 3 },
  { nombre: "On", campo: 9, gente: 5 },
  { nombre: "Menfis", campo: 7, gente: 8 },
  { nombre: "Hanes", campo: 10, gente: 4 },
  { nombre: "Tebas", campo: 6, gente: 6 },
];
/** Quién llega a pedir pan. Los dos últimos son los hermanos de José: el primer viaje, y el segundo con Benjamín. */
export const VISITAS = ["Una caravana de Canaán", "Pastores del desierto", "Gente de la costa", "Viajeros de Siria", "Diez hombres de Canaán", "Los once, con Benjamín"];
export const HERMANOS = 4, CON_BENJAMIN = 5;

type Plan = { c: number[]; buenos: number; malos: number; trabajos: number; /** Cuánto comen: así cada tramo pide un poco menos de lo que alcanza a guardar quien juega bien. */ come: number; peligro: number; visitas: number; hermanos?: true; familia?: true; /** Si no hubo años buenos, lo que ya hay. */ hay?: number[] };
/** Los capítulos de la historia; la partida suelta va por su nivel. */
export const TRAMOS: Plan[] = [
  { c: [0, 2], buenos: 3, malos: 3, trabajos: 3, come: 1.15, peligro: 0, visitas: 0 },
  { c: [0, 1, 2], buenos: 4, malos: 3, trabajos: 4, come: 1.25, peligro: 0.5, visitas: 0 },
  { c: [0, 1, 2], buenos: 5, malos: 4, trabajos: 4, come: 1.22, peligro: 0.55, visitas: 0.5 },
  { c: [0, 1, 2, 4], buenos: 0, malos: 5, trabajos: 4, come: 0.8, peligro: 0.6, visitas: 0.6, hay: [40, 34, 26, 12] },
  { c: [0, 1, 2, 4], buenos: 5, malos: 5, trabajos: 5, come: 0.85, peligro: 0.6, visitas: 0.5, hermanos: true },
  { c: [0, 1, 2, 4], buenos: 7, malos: 7, trabajos: 5, come: 0.72, peligro: 0.75, visitas: 0.5, hermanos: true, familia: true },
  { c: [0, 1, 2, 3, 4], buenos: 7, malos: 7, trabajos: 6, come: 0.78, peligro: 0.85, visitas: 0.6, hermanos: true, familia: true },
];
const SUELTOS: Record<NivelBot, Plan> = {
  facil: { c: [0, 1, 2], buenos: 4, malos: 4, trabajos: 4, come: 0.95, peligro: 0.4, visitas: 0.4 },
  normal: { c: [0, 1, 2], buenos: 7, malos: 7, trabajos: 4, come: 0.73, peligro: 0.6, visitas: 0.5, hermanos: true, familia: true },
  dificil: { c: [0, 1, 2, 4], buenos: 7, malos: 7, trabajos: 5, come: 0.73, peligro: 0.8, visitas: 0.6, hermanos: true, familia: true },
};
const CRECE = [0.7, 1, 1.35];

export type Peligro = "ratones" | "crecida" | "ladrones";
export type Ciudad = { c: number; grano: number; graneros: number; /** Lo que queda en el campo este año. */ campo: number; /** Lo que va a comer al terminar el año. */ come: number; peligro: Peligro | null; cuidada: boolean };
export type SucesoEgipto = { t: "cosecha" | "granero" | "cuida" | "barca" | "visita" | "come" | "falta" | "pierde" | "salva" | "ano" | "hambre" | "familia"; i?: number; j?: number; n?: number; q?: Peligro };
export type EstadoGraneros = EstadoMente & {
  buenos: number; malos: number;
  /** El año que va, desde 0; primero los buenos. */
  ano: number;
  ciudades: Ciudad[]; trabajos: number; tope: number; apetito: number;
  /** De 0 a 10: con hambre bajan, y si se acaban, termina. */
  fuerzas: number;
  /** Cómo viene el Nilo cada año bueno: 0 bajo, 1 bueno, 2 alto. */
  nilo: number[];
  /** El peligro de cada año, por ciudad, y quién llega a pedir. */
  peligros: (Peligro | null)[][]; llegan: ({ quien: number; pide: number } | null)[];
  visita: { quien: number; pide: number } | null;
  /** En qué año de hambre llega la casa de Jacob a Gosén (−1: no llega). */
  familia: number;
  consejo: JugadaGraneros | null;
  pasos: number; nivel: NivelBot;
  guardado: number; levantados: number; atendidas: number; salvados: number; barcas: number; conHambre: number;
  sucesos: SucesoEgipto[];
};
/** Cosechar, levantar, cuidar (en qué ciudad), mandar una barca (de dónde a dónde), dar a la visita, terminar el año o pedir consejo. `n`: las jugadas que van. */
export type JugadaGraneros = { c: number; n: number } | { g: number; n: number } | { u: number; n: number } | { b: [number, number]; n: number } | { v: 1; n: number } | { f: 1; n: number } | { p: 1; n: number };

export const cabe = (q: Ciudad) => q.graneros * CABE - q.grano;
export const total = (e: Pick<EstadoGraneros, "ciudades">) => e.ciudades.reduce((a, q) => a + q.grano, 0);
export const esMalo = (e: Pick<EstadoGraneros, "ano" | "buenos">) => e.ano >= e.buenos;
/** Lo que come la ciudad `i` en el año de hambre `k` (el primero es 0). */
export const come = (e: Pick<EstadoGraneros, "ciudades" | "apetito" | "familia">, i: number, k: number) => {
  const { c } = e.ciudades[i];
  return Math.max(1, Math.round(CIUDADES[c].gente * e.apetito * (0.9 + 0.05 * (k + 1)))) + (c === 0 && e.familia >= 0 && k >= e.familia ? 4 : 0);
};
/** Lo que hace falta desde este año hasta el final, en una ciudad o en todas. */
export function falta(e: EstadoGraneros, i?: number): number {
  let s = 0;
  for (let k = Math.max(0, e.ano - e.buenos); k < e.malos; k++) e.ciudades.forEach((_, j) => (i === undefined || i === j) && (s += come(e, j, k)));
  return s;
}
/** Lo que se pierde en una ciudad si nadie la cuida: se cuenta al terminar el año, después de comer. */
export function pierde(e: EstadoGraneros, q: Ciudad): number {
  const g = Math.max(0, q.grano - (esMalo(e) ? q.come : 0));
  return !q.peligro || q.cuidada ? 0 : q.peligro === "ratones" ? Math.ceil(g / 3) : Math.min(g, 10);
}
function prepara(e: EstadoGraneros) {
  const malo = esMalo(e), k = e.ano - e.buenos;
  e.trabajos = e.tope;
  e.ciudades.forEach((q, i) => {
    q.campo = malo ? 0 : Math.round(CIUDADES[q.c].campo * CRECE[e.nilo[e.ano]]);
    q.come = malo ? come(e, i, k) : 0;
    q.peligro = e.peligros[e.ano][i];
    q.cuidada = false;
  });
  e.visita = malo ? e.llegan[k] : null;
  if (malo && k === e.familia) e.sucesos.push({ t: "familia", i: 0 });
}
function arma(q: Plan, nivel: NivelBot, azar: Azar): EstadoGraneros {
  const anos = q.buenos + q.malos, nilo: number[] = [];
  // el Nilo cambia, pero no viene mal dos años seguidos
  for (let i = 0; i < q.buenos; i++) { const r = azar(); nilo.push(r < 0.28 && nilo[i - 1] !== 0 && i ? 0 : r > 0.68 ? 2 : 1); }
  const peligros = Array.from({ length: anos }, (_, a) => {
    const l: (Peligro | null)[] = q.c.map(() => null), malo = a >= q.buenos;
    for (let v = 0; v < (q.c.length > 3 ? 2 : 1); v++) {
      const i = Math.floor(azar() * q.c.length), r = azar(), s = azar();
      if (r < q.peligro * (v ? 0.45 : 1) && a > 0 && a < anos - 1) l[i] = !malo && nilo[a] === 2 && s < 0.65 ? "crecida" : malo && s < 0.55 ? "ladrones" : "ratones";
    }
    return l;
  });
  const llegan = Array.from({ length: q.malos }, (_, k) => {
    const r = azar(), quien = Math.floor(azar() * 4), pide = 4 + Math.floor(azar() * 3) + (nivel === "facil" ? 0 : 2);
    if (q.hermanos && k < 2) return { quien: k ? CON_BENJAMIN : HERMANOS, pide: k ? 8 : 6 };
    return r < q.visitas && k < q.malos - 1 ? { quien, pide } : null;
  });
  const e: EstadoGraneros = {
    ...NADA_HECHO, buenos: q.buenos, malos: q.malos, ano: 0, tope: q.trabajos, trabajos: q.trabajos, apetito: q.come, fuerzas: FUERZAS, nilo, peligros, llegan, visita: null, familia: q.familia ? 2 : -1,
    ciudades: q.c.map((c, i) => ({ c, grano: q.hay?.[i] ?? 0, graneros: q.hay ? Math.max(1, Math.ceil(q.hay[i] / CABE)) : 1, campo: 0, come: 0, peligro: null, cuidada: false })),
    consejo: null, pasos: 0, nivel, guardado: 0, levantados: 0, atendidas: 0, salvados: 0, barcas: 0, conHambre: 0, sucesos: [],
  };
  prepara(e);
  if (!q.buenos) e.guardado = total(e);
  return e;
}
/** Saca `n` de donde más sobra. */
function saca(e: EstadoGraneros, n: number) {
  while (n > 0) {
    const q = e.ciudades.reduce((a, b) => (b.grano - b.come > a.grano - a.come ? b : a)), x = Math.min(n, Math.max(1, Math.ceil((q.grano - q.come) / 2)), q.grano);
    if (x <= 0) return;
    (q.grano -= x), (n -= x);
  }
}

/** Lo que haría un buen mayordomo: siempre da una jugada que vale. */
export function aconseja(e: EstadoGraneros): JugadaGraneros {
  const n = e.pasos, l = e.ciudades, hay = e.trabajos > 0, malo = esMalo(e), va = l.map((_, i) => i);
  const mejor = (f: (q: Ciudad, i: number) => number, desde: number) => { const v = l.map(f), i = va.reduce((a, b) => (v[b] > v[a] ? b : a)); return v[i] >= desde ? i : -1; };
  if (!malo) {
    if (hay) {
      const cuida = mejor((q) => pierde(e, q), 5), entra = (q: Ciudad) => Math.min(TANDA, q.campo, cabe(q)), quedan = e.buenos - e.ano - 1;
      if (cuida >= 0) return { u: cuida, n };
      // si dan lo mismo, donde más gente hay
      const c = mejor((q, i) => entra(q) + (entra(q) ? Math.min(0.9, falta(e, i) / 200) : 0), 5);
      if (c >= 0) return { c, n };
      // un granero donde el campo ya no cabe, o donde no va a caber el año que viene
      const g = mejor((q, i) => (q.graneros >= MAX_GRANEROS ? -1 : (e.trabajos > 1 ? Math.min(TANDA, q.campo) - entra(q) : 0) + (quedan > 0 ? Math.max(0, Math.min(TANDA * 1.5, CIUDADES[q.c].campo) - cabe(q)) * 0.8 : 0) + falta(e, i) / 400), 3);
      if (g >= 0) return { g, n };
      const r = mejor(entra, 1);
      if (r >= 0) return { c: r, n };
    }
    return { f: 1, n };
  }
  const k = e.ano - e.buenos, luego = (i: number) => (k + 1 < e.malos ? come(e, i, k + 1) : 0);
  /** La barca más útil: la que más hambre quita, contando también `mas` de cada ciudad. La que solo cambia el hambre de sitio no se aconseja. */
  const barca = (mas: (i: number) => number): JugadaGraneros | null => {
    const corto = (i: number, trigo: number) => Math.max(0, l[i].come + mas(i) + pierde(e, l[i]) - trigo);
    let la: JugadaGraneros | null = null, tope = 0;
    for (const i of va) for (const j of va) {
      const lleva = Math.min(TANDA, l[i].grano, cabe(l[j]));
      if (i === j || lleva <= 0) continue;
      const quita = corto(j, l[j].grano) + corto(i, l[i].grano) - corto(j, l[j].grano + lleva) - corto(i, l[i].grano - lleva);
      // si dan lo mismo, de donde más sobra
      const vale = quita + (quita > 0 ? Math.min(0.9, Math.max(0, l[i].grano - lleva - l[i].come - mas(i)) / 200) : 0);
      if (vale > tope) [la, tope] = [{ b: [i, j], n }, vale];
    }
    return la;
  };
  if (hay) {
    const hoy = barca(() => 0);
    if (hoy) return hoy;
    const cuida = mejor((q) => pierde(e, q), 3);
    if (cuida >= 0) return { u: cuida, n };
  }
  if (e.visita && total(e) - e.visita.pide >= falta(e)) return { v: 1, n };
  return (hay && barca(luego)) || { f: 1, n };
}

export const GRANEROS = registraMente<EstadoGraneros, JugadaGraneros>({
  id: "graneros",
  empezar: (o, azar) => arma(TRAMOS[Number(o.opciones.tramo) - 1] ?? SUELTOS[o.nivel], o.nivel, azar),
  jugar(e, j) {
    if (typeof j !== "object" || !j || j.n !== e.pasos) return false;
    const v = POR_NIVEL[e.nivel], malo = esMalo(e), en = (x: unknown): Ciudad | undefined => (Number.isInteger(x) ? e.ciudades[x as number] : undefined);
    const hecho = (s: SucesoEgipto[], trabajo = 1) => ((e.sucesos = s), (e.trabajos -= trabajo), (e.consejo = null), e.pasos++, true);
    if ("c" in j) {
      const q = en(j.c), n = q ? Math.min(TANDA, q.campo, cabe(q)) : 0;
      if (!q || !e.trabajos || n <= 0) return false;
      (q.grano += n), (q.campo -= n), (e.puntos += Math.round(n * v));
      return hecho([{ t: "cosecha", i: j.c, n }]);
    }
    if ("g" in j) {
      const q = en(j.g);
      if (!q || malo || !e.trabajos || q.graneros >= MAX_GRANEROS) return false;
      q.graneros++, e.levantados++;
      return hecho([{ t: "granero", i: j.g }]);
    }
    if ("u" in j) {
      const q = en(j.u);
      if (!q || !e.trabajos || !q.peligro || q.cuidada) return false;
      q.cuidada = true;
      return hecho([{ t: "cuida", i: j.u, q: q.peligro }]);
    }
    if ("b" in j) {
      if (!Array.isArray(j.b) || j.b.length !== 2) return false;
      const a = en(j.b[0]), b = en(j.b[1]), n = a && b ? Math.min(TANDA, a.grano, cabe(b)) : 0;
      if (!a || !b || a === b || !malo || !e.trabajos || n <= 0) return false;
      (a.grano -= n), (b.grano += n), e.barcas++;
      return hecho([{ t: "barca", i: j.b[0], j: j.b[1], n }]);
    }
    if ("v" in j) {
      const { visita: q } = e;
      if (j.v !== 1 || !q || total(e) < q.pide) return false;
      saca(e, q.pide);
      e.atendidas++, (e.visita = null), (e.puntos += Math.round(q.pide * 4 * v));
      return hecho([{ t: "visita", n: q.pide, i: q.quien }], 0);
    }
    if ("p" in j) {
      if (j.p !== 1 || e.consejo) return false;
      const c = aconseja(e);
      hecho([], 0);
      e.pistas++;
      e.consejo = { ...c, n: e.pasos };
      return true;
    }
    if (!("f" in j) || j.f !== 1) return false;
    // termina el año: se come, y después llega lo que se había avisado
    const s: SucesoEgipto[] = [];
    let sin = 0;
    e.ciudades.forEach((q, i) => {
      if (malo) {
        const n = Math.min(q.grano, q.come), no = q.come - n;
        s.push({ t: "come", i, n });
        if (no) s.push({ t: "falta", i, n: no });
        sin += no;
        e.puntos += Math.round(n * v);
      }
      const p = pierde(e, q);
      if (malo) q.grano = Math.max(0, q.grano - q.come);
      if (p) (q.grano -= p), s.push({ t: "pierde", i, n: p, q: q.peligro! });
      else if (q.peligro && q.cuidada) e.salvados++, (e.puntos += Math.round(8 * v)), s.push({ t: "salva", i, q: q.peligro });
    });
    if (sin) (e.fuerzas = Math.max(0, e.fuerzas - Math.ceil(sin / 2))), e.conHambre++;
    else if (malo) (e.fuerzas = Math.min(FUERZAS, e.fuerzas + 1)), (e.puntos += Math.round(10 * v));
    hecho(s, 0);
    if (!e.fuerzas) {
      e.fin = (e.ano - e.buenos + 1) * 2 > e.malos ? 0.5 : 0;
      return true;
    }
    e.ano++;
    if (e.ano === e.buenos) (e.guardado = total(e)), s.push({ t: "hambre", n: e.guardado });
    if (e.ano < e.buenos + e.malos) return s.push({ t: "ano" }), prepara(e), true;
    e.fin = 1;
    e.puntos += porSuParte(Math.round((e.fuerzas * 6 + Math.min(60, total(e)) + (e.conHambre ? 0 : 60)) * v), e.pistas, e.buenos + e.malos);
    return true;
  },
  hechos(e) {
    const si = (x: boolean) => (e.fin === 1 && x ? 1 : 0);
    return { guardado: e.guardado, graneros: e.levantados, visitas: e.atendidas, cuidados: e.salvados, barcas: e.barcas, sinHambre: si(!e.conHambre), ...(e.fin === 1 ? { sobra: total(e) } : {}) };
  },
});
