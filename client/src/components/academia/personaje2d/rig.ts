// El esqueleto y la vida del personaje 2D (docs/academia-personajes-vivos.md). Sin DOM: calcula cada cuadro como
// números (los canales) y los pasa a atributos de SVG (el marco). Lo usan la vista animada, la vista quieta y las
// pruebas, así que se ven igual.
// - Cada canal llega a lo que pide su estado con un resorte: nada salta, y lo que rebota tiene peso.
// - Los brazos son de dos piezas que siguen a la mano (cinemática inversa): basta con decir a dónde va la mano.
// - Encima de todo: respira, parpadea, se mece y mira a los lados.
import { DEF, MANOS, SIGNOS, onda, type Ancla, type CanalesCara, type CanalesCuerpo, type Estado, type Mano } from "./estados";
import type { Hijo, Pinceles } from "./svg";

export type P = readonly [number, number];
export type Encuadre = "cuerpo" | "medio" | "busto" | "cara" | "torso" | "pecho" | "piernas" | "pies" | "cabeza";

/** Las medidas del esqueleto, en las unidades del dibujo. Los brazos se miden del lado A (izquierda de la pantalla). */
export type Medidas = {
  /** El centro entre los pies, en el piso: de ahí salta, se estira y gira todo. */
  pies: P;
  cadera: P;
  cuello: P;
  hombro: P;
  /** La x del centro del cuerpo (el brazo B es el espejo del A). */
  eje: number;
  brazo: readonly [number, number];
  anclas: Record<Ancla, P>;
  /** Cuánto se corre la cara cuando la cabeza gira. */
  giro: number;
  /** Dónde salen los signos (arriba de la cabeza). */
  signo: P;
  mano: number;
  libro: number;
};

export type Rostro = {
  ojoA: P;
  ojoB: P;
  rx: number;
  ry: number;
  cejaA: P;
  cejaB: P;
  boca: P;
  /** La mitad del ancho de la boca, cerrada y abierta del todo. */
  bocaMin: number;
  bocaMax: number;
  bocaHondo: number;
  /** Pestañas en la esquina de afuera. */
  pestanas: boolean;
};

export type Marco = Record<string, Record<string, string | number>>;
export type Fondo = "nada" | "claro" | "oscuro";

export type Figura = {
  m: Medidas;
  r: Rostro;
  vistas: Record<Encuadre, readonly [number, number, number, number]>;
  /** El dibujo entero; lo que se mueve toma sus atributos del primer cuadro. */
  dibujar: (f0: Marco, p: Pinceles, fondo: Fondo) => Hijo[];
  /** Lo propio de la figura que se mueve solo (las llamas, el aura). */
  extras?: (t: number, c: Canales, f: Marco) => void;
  /** Lleva piezas pintadas (imágenes): la foto quieta va dentro de la página, no en una <img> (ahí no cargan). */
  pintada?: boolean;
};

// ---------------------------------------------------------------- los canales

const CLAVES_CARA = [
  "abre",
  "feliz",
  "guino",
  "mirX",
  "mirY",
  "pupila",
  "cejaY",
  "cejaAng",
  "cejaDif",
  "boca",
  "abreBoca",
  "sonrisa",
  "redonda",
  "dientes",
  "rubor",
] as const;
const CLAVES_CUERPO = ["x", "y", "rot", "ancho", "alto", "inclina", "cab", "cabX", "cabY", "giro"] as const;
const CLAVES_MANOS = ["aX", "aY", "bX", "bY", "arot", "brot"] as const;
const CLAVES_SIGNOS = SIGNOS.map((s) => `s_${s}` as const);
const CLAVES_LENTAS = ["libro", "objeto", ...CLAVES_SIGNOS] as const;

type Clave = (typeof CLAVES_CARA)[number] | (typeof CLAVES_CUERPO)[number] | (typeof CLAVES_MANOS)[number] | (typeof CLAVES_LENTAS)[number] | "peloLag";

export type Canales = Record<Clave, number> & {
  resp: number;
  /** El parpadeo: 0 abiertos, 1 cerrados. */
  cierre: number;
  manoA: Mano;
  manoB: Mano;
  /** Segundos desde que empezó el confeti, o -1. */
  confeti: number;
  /** La vuelta entera para lucir lo nuevo: multiplica el ancho (de 1 a -1 y a 1). */
  vuelta: number;
};

export const BASE_CARA: CanalesCara = {
  abre: 1,
  feliz: 0,
  guino: 0,
  mirX: 0,
  mirY: 0,
  pupila: 1,
  cejaY: 0,
  cejaAng: 0,
  cejaDif: 0,
  boca: 0.5,
  abreBoca: 0,
  sonrisa: 0.5,
  redonda: 0,
  dientes: 0,
  rubor: 0.25,
};
export const BASE_CUERPO: CanalesCuerpo = {
  x: 0,
  y: 0,
  rot: 0,
  ancho: 1,
  alto: 1,
  inclina: 0,
  cab: 0,
  cabX: 0,
  cabY: 0,
  giro: 0,
};

// (rigidez y amortiguación: la cara es rápida, el cuerpo rebota, las manos tienen peso, lo que aparece se desvanece)
const RESORTE: Record<"cara" | "cuerpo" | "manos" | "lentas" | "pelo", [number, number]> = {
  cara: [380, 0.8],
  cuerpo: [210, 0.5],
  manos: [150, 0.62],
  lentas: [55, 1],
  pelo: [70, 0.42],
};

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const suave = (a: number, b: number, v: number) => {
  const x = clamp((v - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};
const grados = (rad: number) => (rad * 180) / Math.PI;
const R = (v: number) => Math.round(v * 100) / 100;

/** El generador de azar con semilla (cada personaje parpadea a su ritmo, y las pruebas dan siempre lo mismo). */
export function azarCon(semilla: number) {
  let s = semilla >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

// ---------------------------------------------------------------- el brazo: dos piezas que siguen a la mano

export type Brazo2 = { s: P; e: P; h: P; ang: number };

/** Hombro → codo → mano. El codo queda hacia afuera (a la izquierda: el brazo A está a la izquierda). */
export function ik(s: P, objetivo: P, l1: number, l2: number): Brazo2 {
  let [tx, ty] = objetivo;
  const [sx, sy] = s;
  let dx = tx - sx;
  let dy = ty - sy;
  let d = Math.hypot(dx, dy) || 0.001;
  const max = l1 + l2 - 0.4;
  const min = Math.abs(l1 - l2) + 0.6;
  if (d > max || d < min) {
    const k = (d > max ? max : min) / d;
    dx *= k;
    dy *= k;
    tx = sx + dx;
    ty = sy + dy;
    d = Math.hypot(dx, dy);
  }
  const a = Math.atan2(dy, dx);
  const b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const e1: P = [sx + l1 * Math.cos(a + b), sy + l1 * Math.sin(a + b)];
  const e2: P = [sx + l1 * Math.cos(a - b), sy + l1 * Math.sin(a - b)];
  const e = e1[0] < e2[0] ? e1 : e2;
  // (el giro de la mano: 0 es seguir el antebrazo hacia abajo)
  const ang = grados(Math.atan2(-(tx - e[0]), ty - e[1]));
  return { s, e, h: [tx, ty], ang };
}

/** Las formas de mano que miran siempre hacia arriba (no siguen al antebrazo). */
const FIJAS = new Set<Mano>(["saluda", "pulgar", "junta"]);

// ---------------------------------------------------------------- la vida: estados, resortes y lo que va siempre

export class Vida {
  c: Canales;
  private vel: Partial<Record<Clave, number>> = {};
  estado: Estado;
  private base: Estado;
  private t0 = 0;
  t = 0;
  private azar: () => number;
  private sigParpadeo = 1.2;
  private parpadeos: number[] = [];
  private sigMirada = 0.8;
  private mirada = { x: 0, y: 0, giro: 0 };
  private puntero: { x: number; y: number; hasta: number } | null = null;
  private confetiIni = -1;
  private vueltaIni = -1;

  constructor(
    private m: Medidas,
    estado: Estado = "reposo",
    semilla = 1,
    /** Quieto (para las fotos): sin parpadeo, sin mirar a los lados y sin mecerse. */
    private quieto = false,
  ) {
    this.azar = azarCon(semilla);
    this.estado = estado;
    this.base = estado;
    this.sigParpadeo = 0.8 + this.azar() * 2.5;
    const o = this.objetivos();
    this.c = {
      ...o,
      peloLag: o.cab,
      resp: 0,
      cierre: 0,
      manoA: DEF[estado].a.mano,
      manoB: DEF[estado].b.mano,
      confeti: -1,
      vuelta: 1,
    };
  }

  /** El estado de siempre (al que vuelve cuando termina un gesto). Si no hay un gesto en curso, se pone ya. */
  fondo(e: Estado) {
    this.base = e;
    const d = DEF[this.estado].dura;
    if (!d || this.t - this.t0 >= d || DEF[e].dura) this.poner(e);
  }

  /** Pone un estado ahora (un gesto vuelve solo al de siempre cuando termina). */
  poner(e: Estado) {
    // (asomarse no corta otro gesto: si está celebrando, termina)
    if (e === "asoma" && this.estado !== this.base) return;
    // (un gesto nuevo arranca con un pequeño impulso: se nota que reacciona)
    if (e !== this.estado && e !== this.base && !this.quieto) {
      this.vel.alto = (this.vel.alto ?? 0) - 0.9;
      this.vel.y = (this.vel.y ?? 0) - 22;
      this.vel.cejaY = (this.vel.cejaY ?? 0) - 40;
    }
    this.estado = e;
    this.t0 = this.t;
    if (DEF[e].confeti) this.confetiIni = this.t;
  }

  vuelta() {
    this.vueltaIni = this.t;
  }

  /** Mira hacia un punto (de -1 a 1 en cada eje), por un rato. */
  mirar(x: number, y: number) {
    this.puntero = {
      x: clamp(x, -1, 1),
      y: clamp(y, -1, 1),
      hasta: this.t + 1.6,
    };
  }

  private objetivos(): Record<Clave, number> {
    const def = DEF[this.estado];
    const te = this.t - this.t0;
    const ci = (def.ciclo ? def.ciclo(te) : {}) as Record<string, number | undefined>;
    const o = {} as Record<Clave, number>;
    for (const k of CLAVES_CARA) o[k] = (def.cara[k] ?? BASE_CARA[k]) + (ci[k] ?? 0);
    for (const k of CLAVES_CUERPO) {
      const b = def.cuerpo?.[k] ?? BASE_CUERPO[k];
      o[k] = k === "ancho" || k === "alto" ? b * (ci[k] ?? 1) : b + (ci[k] ?? 0);
    }
    const ancla = (en: Ancla) => this.m.anclas[en];
    const [ax, ay] = ancla(def.a.en);
    const [bx, by] = ancla(def.b.en);
    o.aX = ax - (def.a.dx ?? 0) - (ci.ax ?? 0);
    o.aY = ay + (def.a.dy ?? 0) + (ci.ay ?? 0);
    o.bX = bx - (def.b.dx ?? 0) - (ci.bx ?? 0);
    o.bY = by + (def.b.dy ?? 0) + (ci.by ?? 0);
    o.arot = ci.arot ?? 0;
    o.brot = ci.brot ?? 0;
    o.libro = def.libro ? 1 : 0;
    o.objeto = def.sinObjeto ? 0 : 1;
    for (const s of SIGNOS) o[`s_${s}`] = def.signo === s ? 1 : 0;
    o.peloLag = o.cab;
    return o;
  }

  avanzar(dt: number): Canales {
    dt = clamp(dt, 0, 1 / 15);
    const pasos = Math.max(1, Math.ceil(dt * 60));
    for (let i = 0; i < pasos; i++) this.paso(dt / pasos);
    return this.c;
  }

  private paso(dt: number) {
    this.t += dt;
    const t = this.t;
    let def = DEF[this.estado];
    if (def.dura && t - this.t0 > def.dura && this.estado !== this.base) {
      this.poner(this.base);
      def = DEF[this.estado];
    }
    const o = this.objetivos();
    const c = this.c;

    if (!this.quieto) {
      // se mece un poco y respira siempre
      o.rot += 0.6 * onda(t, 0.11);
      c.resp = onda(t, 0.29);
      // mira a los lados en los estados tranquilos
      if (def.mira) {
        if (t >= this.sigMirada) {
          const centro = this.azar() < 0.3;
          this.mirada = centro
            ? { x: 0, y: 0, giro: 0 }
            : {
                x: (this.azar() * 2 - 1) * 0.65,
                y: (this.azar() * 2 - 1) * 0.28,
                giro: (this.azar() * 2 - 1) * 0.14,
              };
          this.sigMirada = t + 1.2 + this.azar() * 2.8;
        }
        o.mirX += this.mirada.x;
        o.mirY += this.mirada.y;
        o.giro += this.mirada.giro;
      }
      // con el dedo encima, lo mira
      if (this.puntero && t < this.puntero.hasta) {
        o.mirX = this.puntero.x * 0.9;
        o.mirY = this.puntero.y * 0.7;
        o.giro += this.puntero.x * 0.3;
        o.cab += this.puntero.x * 4;
      }
      // habla: la boca se abre y se cierra como sílabas, con pausas
      if (def.habla) {
        const pausa = onda(t, 0.33) > -0.55 ? 1 : 0.15;
        o.abreBoca += (0.12 + 0.34 * Math.abs(onda(t, 2.3)) * (0.65 + 0.35 * onda(t, 0.7))) * pausa;
        o.redonda += 0.22 * Math.max(0, onda(t, 1.7, 0.6));
        // (al hablar, la cabeza acompaña y las cejas suben de vez en cuando, como quien explica con gusto)
        o.cab += 1.6 * onda(t, 0.62);
        o.cabY += 0.7 * Math.abs(onda(t, 1.15)) * pausa;
        o.cejaY -= 1.4 * Math.max(0, onda(t, 0.41, 1.3));
      }
      // parpadea
      if (t >= this.sigParpadeo) {
        this.parpadeos.push(t);
        if (this.azar() < 0.18) this.parpadeos.push(t + 0.24);
        this.sigParpadeo = t + 2.2 + this.azar() * 3.4;
      }
      this.parpadeos = this.parpadeos.filter((p) => t - p < 0.16);
      const p = this.parpadeos.find((x) => t >= x);
      c.cierre = p === undefined ? 0 : Math.sin(clamp((t - p) / 0.16, 0, 1) * Math.PI);
    }

    for (const k of CLAVES_CARA) this.resorte(k, o[k], RESORTE.cara, dt);
    for (const k of CLAVES_CUERPO) this.resorte(k, o[k], RESORTE.cuerpo, dt);
    for (const k of CLAVES_MANOS) this.resorte(k, o[k], RESORTE.manos, dt);
    for (const k of CLAVES_LENTAS) this.resorte(k, o[k], RESORTE.lentas, dt);
    this.resorte("peloLag", c.cab, RESORTE.pelo, dt);
    c.manoA = def.a.mano;
    c.manoB = def.b.mano;
    c.confeti = this.confetiIni >= 0 && t - this.confetiIni < 2.4 ? t - this.confetiIni : -1;
    const v = this.vueltaIni >= 0 ? (t - this.vueltaIni) / 0.8 : 2;
    c.vuelta = v < 1 ? Math.cos(v * Math.PI * 2) : 1;
  }

  private resorte(k: Clave, objetivo: number, [rig, z]: [number, number], dt: number) {
    const c = this.c as Record<Clave, number>;
    const amort = 2 * Math.sqrt(rig) * z;
    const v = this.vel[k] ?? 0;
    const a = rig * (objetivo - c[k]) - amort * v;
    const nv = v + a * dt;
    this.vel[k] = nv;
    c[k] += nv * dt;
  }
}

/** Los canales de un estado ya asentado, sin parpadeo ni nada al azar (la foto y el primer cuadro). */
export function canalesQuietos(m: Medidas, estado: Estado): Canales {
  const v = new Vida(m, estado, 7, true);
  for (let i = 0; i < 40; i++) v.avanzar(1 / 40);
  return v.c;
}

// ---------------------------------------------------------------- del esqueleto a los atributos del dibujo

/** Un punto del torso (que se inclina y respira) en el dibujo. */
function delTorso(m: Medidas, c: Canales, p: P): P {
  const [hx, hy] = m.cadera;
  const sy = 1 + 0.013 * c.resp;
  const x = p[0] - hx;
  const y = (p[1] - hy) * sy;
  const a = (c.inclina * Math.PI) / 180;
  return [hx + x * Math.cos(a) - y * Math.sin(a), hy + x * Math.sin(a) + y * Math.cos(a)];
}

const linea = (a: P, b: P) => ({
  x1: R(a[0]),
  y1: R(a[1]),
  x2: R(b[0]),
  y2: R(b[1]),
});

/** Los atributos de las piezas que se mueven (por su data-r), para un cuadro. */
export function marco(c: Canales, fig: Figura, t: number): Marco {
  const { m, r } = fig;
  const f: Marco = {};
  const [px, py] = m.pies;

  // todo el cuerpo
  const ancho = c.ancho * c.vuelta;
  f.raiz = {
    transform: `translate(${R(c.x)} ${R(c.y)}) rotate(${R(c.rot)} ${px} ${py}) translate(${px} ${py}) scale(${R(ancho)} ${R(c.alto)}) translate(${-px} ${-py})`,
  };
  const arriba = Math.max(0, -c.y);
  const s = 1 - Math.min(0.45, arriba / 70);
  f.piso = {
    transform: `translate(${R(c.x + px * (1 - s))} ${R(py * (1 - s))}) scale(${R(s)})`,
    opacity: R(1 - Math.min(0.5, arriba / 60)),
  };

  // el torso
  const [hx, hy] = m.cadera;
  const sy = 1 + 0.013 * c.resp;
  f.torso = {
    transform: `rotate(${R(c.inclina)} ${hx} ${hy}) translate(0 ${R(hy * (1 - sy))}) scale(1 ${R(sy)})`,
  };

  // la cabeza (con el pelo de atrás, que la sigue con un poco de retraso)
  const n = m.cuello;
  const n2 = delTorso(m, c, n);
  const dx = R(n2[0] - n[0] + c.cabX);
  const dy = R(n2[1] - n[1] + c.cabY + 0.5 * c.resp);
  f.cabeza = {
    transform: `translate(${dx} ${dy}) rotate(${R(c.inclina + c.cab)} ${n[0]} ${n[1]})`,
  };
  f.peloAtras = {
    transform: `translate(${dx} ${dy}) rotate(${R(c.inclina + c.peloLag)} ${n[0]} ${n[1]})`,
  };
  f.cara = { transform: `translate(${R(c.giro * m.giro)} 0)` };
  f.peloFrente = { transform: `translate(${R(c.giro * m.giro * 0.35)} 0)` };

  // los ojos
  const abre = clamp(c.abre * (1 - c.cierre), 0, 1.3);
  ojo(f, "ojoA", r.ojoA, r, abre, clamp(c.feliz, 0, 1), c, true);
  ojo(f, "ojoB", r.ojoB, r, abre * (1 - clamp(c.guino, 0, 1)), clamp(Math.max(c.feliz, c.guino), 0, 1), c, false);

  // las cejas
  const [cax, cay] = r.cejaA;
  const [cbx, cby] = r.cejaB;
  f.cejaA = {
    transform: `translate(${cax} ${R(cay + c.cejaY - c.cejaDif)}) rotate(${R(-c.cejaAng)})`,
  };
  f.cejaB = {
    transform: `translate(${cbx} ${R(cby + c.cejaY)}) scale(-1 1) rotate(${R(-c.cejaAng)})`,
  };

  // la boca
  const [mx, my] = r.boca;
  const red = clamp(c.redonda, 0, 1);
  const ab = clamp(c.abreBoca, 0, 1.2);
  const sn = clamp(c.sonrisa, -1, 1.1);
  const w = (r.bocaMin + (r.bocaMax - r.bocaMin) * clamp(c.boca, 0, 1.2)) * (1 - 0.42 * red);
  const cy = my - 2.6 * sn * (1 - 0.6 * red);
  const up = my + 3.2 * sn * (1 - red) - 3.4 * red * ab - 0.8 * ab;
  const hondo = r.bocaHondo * ab * (1 + 0.25 * Math.max(0, sn));
  const lo = my + 3.2 * sn * (1 - red) + 2 * hondo + 2.4 * red * ab;
  const d = `M${R(mx - w)} ${R(cy)}Q${mx} ${R(up)} ${R(mx + w)} ${R(cy)}Q${mx} ${R(lo)} ${R(mx - w)} ${R(cy)}Z`;
  f.boca = { d };
  f["boca-c"] = { d };
  f["boca-l"] = { d };
  f.dientes = {
    transform: `translate(${mx} ${R(0.5 * cy + 0.5 * up)})`,
    opacity: R(clamp(c.dientes, 0, 1) * suave(0.12, 0.3, ab)),
  };
  f.lengua = {
    transform: `translate(${mx} ${R(0.5 * cy + 0.5 * lo)})`,
    opacity: R(suave(0.2, 0.45, ab)),
  };
  f.rubor = { opacity: R(0.12 + 0.42 * clamp(c.rubor, 0, 1)) };

  // los brazos (el B se calcula como el A y se refleja)
  const [l1, l2] = m.brazo;
  const A = ik(m.hombro, [c.aX, c.aY], l1, l2);
  const B = ik(m.hombro, [c.bX, c.bY], l1, l2);
  const espejo = (p: P): P => [2 * m.eje - p[0], p[1]];
  const mundoA = {
    s: delTorso(m, c, A.s),
    e: delTorso(m, c, A.e),
    h: delTorso(m, c, A.h),
  };
  const mundoB = {
    s: delTorso(m, c, espejo(B.s)),
    e: delTorso(m, c, espejo(B.e)),
    h: delTorso(m, c, espejo(B.h)),
  };
  for (const [k, w2, ang, forma, rot] of [
    ["A", mundoA, A.ang, c.manoA, c.arot],
    ["B", mundoB, B.ang, c.manoB, c.brot],
  ] as const) {
    const hombro = linea(w2.s, w2.e);
    const ante = linea(w2.e, w2.h);
    f[`br${k}-h-o`] = hombro;
    f[`br${k}-h`] = hombro;
    f[`br${k}-h-l`] = hombro;
    f[`br${k}-a-o`] = ante;
    f[`br${k}-a`] = ante;
    f[`br${k}-a-l`] = ante;
    f[`br${k}-pu`] = { cx: R(w2.h[0]), cy: R(w2.h[1]) };
    f[`br${k}-co`] = { cx: R(w2.e[0]), cy: R(w2.e[1]) };
    // (la manga corta: cubre del hombro a poco más de la mitad del brazo, con su filo)
    const en = (u: number): P => [w2.s[0] + (w2.e[0] - w2.s[0]) * u, w2.s[1] + (w2.e[1] - w2.s[1]) * u];
    f[`br${k}-m`] = linea(w2.s, en(0.62));
    f[`br${k}-ho`] = { cx: R(w2.s[0]), cy: R(w2.s[1]) };
    f[`br${k}-mf`] = linea(en(0.5), en(0.62));
    // (lo que lleva en la mano queda derecho: solo sigue a la mano y a la inclinación del cuerpo)
    f[`mano${k}-fija`] = {
      transform: `translate(${R(w2.h[0])} ${R(w2.h[1])}) rotate(${R(c.inclina)})`,
    };
    const giroMano = (FIJAS.has(forma) ? 0 : ang) + rot;
    const espejar = k === "B" ? " scale(-1 1)" : "";
    f[`mano${k}`] = {
      transform: `translate(${R(w2.h[0])} ${R(w2.h[1])}) rotate(${R(c.inclina)})${espejar} rotate(${R(giroMano)}) scale(${m.mano})`,
    };
    for (const mf of MANOS) f[`mano${k}-${mf}`] = { display: mf === forma ? "inline" : "none" };
  }
  f.objeto = { opacity: R(clamp(c.objeto, 0, 1)) };
  const medio: P = [(mundoA.h[0] + mundoB.h[0]) / 2, (mundoA.h[1] + mundoB.h[1]) / 2];
  f.libro = {
    transform: `translate(${R(medio[0])} ${R(medio[1] - 7 * m.libro)}) rotate(${R(c.inclina)}) scale(${m.libro})`,
    opacity: R(clamp(c.libro, 0, 1)),
  };

  // los signos sobre la cabeza
  const [gx, gy] = m.signo;
  for (const sg of SIGNOS) {
    const v = clamp(c[`s_${sg}`], 0, 1);
    f[`sig-${sg}`] = {
      opacity: R(v),
      transform: `translate(${gx} ${R(gy - 4 * v + 1.6 * onda(t, 0.8))}) scale(${R(0.55 + 0.45 * v)})`,
    };
  }

  // el confeti de la fiesta
  f.confeti = { opacity: c.confeti >= 0 ? 1 : 0 };
  if (c.confeti >= 0) {
    const tc = c.confeti;
    const az = azarCon(11);
    for (let i = 0; i < CONFETI; i++) {
      const x0 = m.eje + (az() * 2 - 1) * 30;
      const vx = (az() * 2 - 1) * 70;
      const vy = -110 - az() * 70;
      const giro = (az() * 2 - 1) * 540;
      const x = x0 + vx * tc;
      const y = m.signo[1] + 20 + vy * tc + 150 * tc * tc;
      f[`cf${i}`] = {
        transform: `translate(${R(x)} ${R(y)}) rotate(${R(giro * tc)})`,
        opacity: R(clamp(1 - (tc - 1.2) / 1.1, 0, 1)),
      };
    }
  }

  fig.extras?.(t, c, f);
  return f;
}

export const CONFETI = 14;

function ojo(f: Marco, k: string, centro: P, r: Rostro, abre: number, feliz: number, c: Canales, izquierda: boolean) {
  const [ex, ey] = centro;
  const rx = r.rx * (1 + 0.08 * Math.max(0, abre - 1));
  const ry = r.ry;
  const tope = -ry * Math.min(abre, 1.3) + 2.6 * (1 - Math.min(1, abre));
  // (el párpado de abajo sube cuando cierra: cerrado del todo no queda blanco a la vista)
  const fondo = ry * (1 - 0.5 * feliz) * clamp(abre * 1.6, 0, 1);
  const kt = tope / 0.75;
  const kb = Math.max(tope, fondo) / 0.75;
  const L = R(ex - rx);
  const D = R(ex + rx);
  f[`${k}-reg`] = {
    d: `M${L} ${ey}C${L} ${R(ey + kt)} ${D} ${R(ey + kt)} ${D} ${ey}C${D} ${R(ey + kb)} ${L} ${R(ey + kb)} ${L} ${ey}Z`,
  };
  const curva = `C${L} ${R(ey + kt)} ${D} ${R(ey + kt)} ${R(ex + rx + 0.8)} ${R(ey + 0.4)}`;
  const flecoI = r.pestanas && izquierda ? `M${R(ex - rx - 3.8)} ${R(ey - 3.2)}L${R(ex - rx - 0.8)} ${R(ey + 0.4)}` : `M${R(ex - rx - 0.8)} ${R(ey + 0.4)}`;
  const flecoD = r.pestanas && !izquierda ? `L${R(ex + rx + 3.8)} ${R(ey - 3.2)}` : "";
  f[`${k}-tapa`] = { d: `${flecoI}${curva}${flecoD}` };
  f[`${k}-baj`] = {
    d: `M${L} ${ey}C${L} ${R(ey + kb)} ${D} ${R(ey + kb)} ${D} ${ey}`,
    opacity: R(0.55 * suave(0.15, 0.5, abre)),
  };
  const dx = c.mirX * rx * 0.36;
  const dy = c.mirY * ry * 0.3;
  const p = clamp(c.pupila, 0.6, 1.2);
  f[`${k}-iris`] = {
    transform: `translate(${R(ex + dx)} ${R(ey + dy)}) scale(${R(p)}) translate(${-ex} ${-ey})`,
  };
  const abierto = 1 - suave(0.52, 0.72, feliz);
  f[`${k}-ab`] = { opacity: R(abierto) };
  f[`${k}-fe`] = { opacity: R(1 - abierto) };
}
