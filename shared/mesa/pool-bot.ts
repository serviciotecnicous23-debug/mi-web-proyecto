/**
 * Cómo piensa la computadora en el pool (docs/pool.md). Mira qué bolas suyas tienen camino libre a una tronera, prueba en su cabeza los tiros
 * más prometedores con la misma física del juego y se queda con el que mejor la deja parada. Luego le tiembla el pulso, según el nivel.
 * Está medido para no trabar un teléfono ni el servidor: pocas pruebas de un milisegundo cada una.
 */
import type { Azar, NivelBot } from "../mesa";
import { ANCHO, Billar, D, LARGO, R, TRONERAS, VUELTA, bola, haciaDonde, velocidad, type Golpe } from "./pool-fisica";
import { LINEA, UNO, buenas, cabe, hayQueCantar, juega, porLaOcho, porQueNoVale, type EstadoPool, type Lado, type Puesta, type TiroPool } from "./pool-reglas";

type P = { x: number; y: number };
type Via = { n: number; t: number; /** Dónde debe estar la blanca al chocar y hacia dónde sale la otra. */ g: P; u: P; /** Lo que corre cada una. */ a: number; b: number; cos: number; /** De 0 a 1: qué tan fácil es. */ p: number };
/** El pulso (radianes), cuánto se pasa o se queda corta, cuántas ideas prueba y con cuántas fuerzas y efectos. */
const NIVEL: Record<NivelBot, { pulso: number; fuerza: number; ideas: number; fuerzas: number[]; efectos: number[]; seguras: number }> = {
  facil: { pulso: 0.0175, fuerza: 0.12, ideas: 2, fuerzas: [1.45], efectos: [0], seguras: 5 },
  normal: { pulso: 0.0088, fuerza: 0.07, ideas: 3, fuerzas: [1.2, 1.9], efectos: [0, 45], seguras: 10 },
  dificil: { pulso: 0.0027, fuerza: 0.03, ideas: 6, fuerzas: [1.12, 1.45, 1.95, 2.7], efectos: [0, -80, -40, 60], seguras: 40 },
};

const largo = (x: number, y: number) => Math.sqrt(x * x + y * y);
/** La boca de cada tronera: el punto por donde conviene que entre la bola y cuánto perdona. */
const BOCAS = TRONERAS.map((t, i) => ({ x: t.x + t.dx * (i < 4 ? 0.05 : 0.046), y: t.y + t.dy * (i < 4 ? 0.05 : 0.046), dx: t.dx, dy: t.dy, perdona: i < 4 ? 0.034 : 0.038, medio: i >= 4 }));

/** ¿Pasa una bola de `a` a `b` sin tocar a las demás? */
function pasa(mesa: Puesta[], a: P, b: P, sin: number[]): boolean {
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1e-12;
  for (const [n, qx, qy] of mesa) {
    if (sin.includes(n)) continue;
    const x = qx / UNO - a.x, y = qy / UNO - a.y, k = Math.min(1, Math.max(0, (x * dx + y * dy) / l2));
    if (largo(x - k * dx, y - k * dy) < D * 0.985) return false;
  }
  return true;
}

/** Las maneras de meter una bola, de la más fácil a la más difícil. Sin `blanca`: se mira solo la bola y la tronera (la blanca se pondrá donde convenga). */
function vias(e: EstadoPool, a: number, blanca: P | null, pulso: number): Via[] {
  const l: Via[] = [], buenasYa = buenas(e, a);
  for (const [n, bx, by] of e.mesa) {
    if (!buenasYa.includes(n) || (n === 8 && e.mod === "ocho" && !porLaOcho(e, a))) continue;
    const b = { x: bx / UNO, y: by / UNO };
    BOCAS.forEach((q, t) => {
      let ux = q.x - b.x, uy = q.y - b.y;
      const db = largo(ux, uy) || 1e-6;
      ux /= db;
      uy /= db;
      const entra = -(ux * q.dx + uy * q.dy);
      if (entra < (q.medio ? 0.55 : 0.64) || !pasa(e.mesa, b, q, [0, n])) return;
      const g = { x: b.x - ux * D, y: b.y - uy * D };
      if (Math.abs(g.x) > LARGO - R * 0.98 || Math.abs(g.y) > ANCHO - R * 0.98) return;
      const cabeEn = (q.perdona * (q.medio ? entra * entra : 0.45 + 0.55 * entra)) / db;
      let da = 0.3, cos = 1;
      if (blanca) {
        const vx = g.x - blanca.x, vy = g.y - blanca.y;
        da = largo(vx, vy) || 1e-6;
        cos = (vx * ux + vy * uy) / da;
        if (cos < 0.2 || !pasa(e.mesa, blanca, g, [0, n])) return;
      }
      const yerra = (pulso * Math.max(0.12, da)) / (D * cos) + 0.004;
      const k = cabeEn / yerra;
      l.push({ n, t, g, u: { x: ux, y: uy }, a: da, b: db, cos, p: 1 - Math.exp(-0.72 * k) });
    });
  }
  return l.sort((x, y) => y.p - x.p);
}

/** La fuerza que da esa velocidad. */
function fuerzaDe(v: number): number {
  let a = 1, b = 1000;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (velocidad(m) < v) a = m;
    else b = m;
  }
  return b;
}

/** El rumbo que de verdad manda la bola por `u`: el roce la tuerce un poco, así que se prueba con las dos solas y se corrige. */
function afina(blanca: P, n: P, via: Via, f: number, h: number): number {
  let gx = via.g.x, gy = via.g.y, a = 0;
  let ux = via.u.x, uy = via.u.y;
  for (let vez = 0; vez < 3; vez++) {
    a = haciaDonde(gx - blanca.x, gy - blanca.y);
    const m = new Billar([bola(0, blanca.x, blanca.y), bola(1, n.x, n.y)]);
    m.golpea({ a, f, l: 0, h });
    for (let k = 0; k < 1500 && !m.hechos.length; k++) if (!m.paso()) break;
    const b = m.bolas[1], v = largo(b.vx, b.vy);
    if (m.hechos[0]?.k !== "choque" || v < 1e-6) break;
    // lo que se torció: se apunta otro tanto hacia el otro lado
    const sobra = (b.vx * via.u.y - b.vy * via.u.x) / v, c = ux - sobra * uy, s = uy + sobra * ux, d = largo(c, s);
    ux = c / d;
    uy = s / d;
    gx = n.x - ux * D;
    gy = n.y - uy * D;
  }
  return a;
}

const campana = (azar: Azar) => (azar() + azar() + azar() + azar() - 2) * 1.73;
const acota = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function tiroDeBot(e: EstadoPool, a: Lado, nivel: NivelBot, azar: Azar): TiroPool {
  const N = NIVEL[nivel], canta = hayQueCantar(e, a);
  const tiembla = (t: TiroPool): TiroPool => ({
    ...t,
    a: (((t.a + Math.round((campana(azar) * N.pulso * VUELTA) / (2 * Math.PI))) % VUELTA) + VUELTA) % VUELTA,
    f: Math.round(acota(t.f * (1 + campana(azar) * N.fuerza), 1, 1000)),
  });
  const blancaYa = e.mesa[0], ya: P = { x: blancaYa[1] / UNO, y: blancaYa[2] / UNO };
  if (e.saque) {
    const x = LINEA - Math.round(azar() * 9000), y = Math.round((azar() - 0.5) * 30000), una = e.mesa.reduce((m, q) => (q[0] > 0 && (q[1] < m[1] || m[0] === 0) ? q : m), e.mesa[0]);
    const bien = cabe(e, x, y), px = bien ? x : blancaYa[1], py = bien ? y : blancaYa[2];
    const f = nivel === "facil" ? 780 + azar() * 120 : nivel === "normal" ? 870 + azar() * 100 : 940 + azar() * 60;
    return tiembla({ a: haciaDonde(una[1] - px, una[2] - py), f: Math.round(f), l: 0, h: 12, x: px, y: py });
  }

  /** Qué tan bueno es lo que queda. */
  const vale = (x: EstadoPool): number => {
    if (x.gano !== null) return x.gano === a ? 400 : -400;
    const deja = (q: number) => {
      const c = x.mesa[0], libre = x.mano !== null;
      return vias(x, q, libre ? null : { x: c[1] / UNO, y: c[2] / UNO }, N.pulso)[0]?.p ?? 0;
    };
    if (x.ultimo!.falta) return -70 - 30 * deja(1 - a);
    return x.turno === a ? 45 + 45 * deja(a) + 4 * x.racha : -55 * deja(1 - a);
  };

  type Idea = { t: TiroPool; v: number };
  let mejor: Idea | null = null;
  const prueba = (t: TiroPool, p: number) => {
    if (porQueNoVale(e, a, t) !== null) return;
    const x = juega(e, a, t), v = vale(x), bien = x.gano === a || x.ultimo!.sigue;
    // si entra, entra con esa probabilidad; si no, se supone que el otro queda regular
    const espera = bien ? p * v + (1 - p) * -30 : v - (p > 0 ? 25 : 0);
    if (!mejor || espera > mejor.v) mejor = { t, v: espera };
  };

  // ---------------- los tiros a tronera
  const todas: { via: Via; desde: P }[] = [];
  if (e.mano) {
    // con la blanca en la mano: detrás de la bola, casi derecho
    for (const via of vias(e, a, null, N.pulso).slice(0, N.ideas + 2)) {
      const lados = azar() < 0.5 ? [1, -1] : [-1, 1];
      busca: for (const d of [0.26, 0.17, 0.4, 0.6])
        for (const k of [0.16 * lados[0], 0.16 * lados[1], 0]) {
          const dx = via.u.x - k * via.u.y, dy = via.u.y + k * via.u.x, m = largo(dx, dy), c = { x: via.g.x - (dx / m) * d, y: via.g.y - (dy / m) * d };
          const x = Math.round(c.x * UNO), y = Math.round(c.y * UNO);
          if (!cabe(e, x, y) || !pasa(e.mesa, c, via.g, [0, via.n])) continue;
          todas.push({ via: { ...via, a: d, cos: 1 / m }, desde: c });
          break busca;
        }
    }
  } else for (const via of vias(e, a, ya, N.pulso)) todas.push({ via, desde: ya });
  // el fácil no siempre ve la mejor
  if (nivel === "facil" && todas.length > 2 && azar() < 0.4) todas.splice(0, 1);
  for (const { via, desde } of todas.slice(0, N.ideas)) {
    if (via.p < 0.06) continue;
    const [, bx, by] = e.mesa.find(([n]) => n === via.n)!, n = { x: bx / UNO, y: by / UNO };
    // lo justo para que llegue: la bola sale patinando y pierde dos séptimos al ponerse a rodar
    const llega = 1.4 * Math.sqrt(2 * 0.1325 * (via.b + 0.12)) + 0.12;
    for (const k of N.fuerzas)
      for (const h of N.efectos) {
        const v = Math.sqrt(((llega * k) / (0.975 * via.cos)) ** 2 + 0.9 * via.a) * 1.12, f = fuerzaDe(Math.min(v, 6));
        const t: TiroPool = { a: afina(desde, n, via, f, h), f, l: 0, h };
        if (e.mano) (t.x = Math.round(desde.x * UNO)), (t.y = Math.round(desde.y * UNO));
        if (canta) t.t = via.t;
        prueba(t, via.p);
      }
  }

  // ---------------- si no hay nada claro: tocar la buena y dejarle difícil al otro
  if (!mejor || (mejor as Idea).v < 8) {
    const mias = e.mesa.filter(([n]) => buenas(e, a).includes(n));
    for (let i = 0; i < N.seguras; i++) {
      const [, qx, qy] = mias[Math.floor(azar() * mias.length)] ?? e.mesa[1];
      let x = qx / UNO, y = qy / UNO;
      // derecho si se ve; si no, por una banda (la bola en el espejo)
      if (!pasa(e.mesa, ya, { x, y }, [0, ...mias.map(([n]) => n)]) || i % 4 === 3) {
        const banda = Math.floor(azar() * 4);
        if (banda < 2) x = (banda ? 1 : -1) * 2 * (LARGO - R) - x;
        else y = (banda === 2 ? 1 : -1) * 2 * (ANCHO - R) - y;
      }
      const dx = x - ya.x, dy = y - ya.y, d = largo(dx, dy) || 1, lado = (azar() * 2 - 1) * D * 0.85;
      const t: TiroPool = { a: haciaDonde(dx - (dy / d) * lado, dy + (dx / d) * lado), f: Math.round(150 + azar() * 380), l: 0, h: Math.round((azar() - 0.5) * 90) };
      if (canta) t.t = Math.floor(azar() * 6);
      prueba(t, 0);
    }
  }
  const t: TiroPool = mejor ? (mejor as Idea).t : { a: haciaDonde(e.mesa[1][1] / UNO - ya.x, e.mesa[1][2] / UNO - ya.y), f: 380, l: 0, h: 0, ...(canta ? { t: 0 } : {}) };
  return tiembla(t);
}
export type { Golpe };
