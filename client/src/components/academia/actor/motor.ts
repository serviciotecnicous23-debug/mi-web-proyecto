// La vida de un personaje ilustrado: qué pose se ve, cómo respira, rebota, salta, inclina la cabeza, parpadea y mueve
// la boca. No dibuja: cada cuadro deja sus valores en `c` y gl.ts (o la foto) los usa. Los límites salen del sistema
// visual (docs/academia-diseno.md, sección 5): rebote hasta 6 % del alto, celebración hasta 12 %, escala hasta 1.08,
// giro hasta 5°.
import type { Estado } from "@/components/academia/personaje2d/estados";
import { GUION, poseDe, type Movimiento, type Signo } from "./elenco";
import type { DatosActor, Pose } from "./tipos";

export type Cuadro = {
  pose: Pose;
  /** La pose que se va (se desvanece encima de la nueva) y cuánto se ve ya la nueva (0 a 1). */
  antes: Pose | null;
  mezcla: number;
  ojos: boolean;
  boca: boolean;
  /** -1 a 1: el pecho que sube y baja. */
  respira: number;
  /** La cabeza: giro en radianes desde el cuello y cuánto baja al asentir (0 a 1). */
  cabeza: number;
  asiente: number;
  /** El cuerpo inclinado (corrimiento por unidad de alto). */
  inclina: number;
  /** Aplastar (menor que 0) o estirar (mayor que 0) desde los pies. */
  sx: number;
  sy: number;
  /** Corrimiento en fracción del alto (y hacia arriba) y giro del cuerpo entero desde los pies. */
  x: number;
  y: number;
  giro: number;
  signo: Signo | null;
  /** Cambia cada vez que aparece un signo (para repetir su animación). */
  signoN: number;
};

const TAU = Math.PI * 2;
const lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Una campana suave entre a y b (0 fuera). */
const campana = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * ((t - a) / (b - a))) ** 2);

/** Saltitos: la altura (parábola por salto) y cuánto se aplasta al caer y al despegar. */
function saltos(t: number, frec: number, alto: number, veces: number) {
  if (t < 0 || t * frec >= veces) return { y: 0, s: 0 };
  const f = (t * frec) % 1;
  const y = alto * 4 * f * (1 - f);
  const borde = Math.min(f, 1 - f);
  const s = borde < 0.14 ? -0.075 * (1 - borde / 0.14) : 0.035 * Math.sin(Math.PI * f);
  return { y, s };
}

class Resorte {
  x = 0;
  v = 0;
  constructor(
    private k: number,
    private c: number,
  ) {}
  paso(dt: number, meta = 0) {
    this.v += (-this.k * (this.x - meta) - this.c * this.v) * dt;
    this.x += this.v * dt;
  }
}

export class VidaActor {
  t = 0;
  estado: Estado;
  base: Estado;
  private desde = 0;
  private hasta = Infinity;
  private aplasta = new Resorte(260, 12);
  private parpadeo = 1.5;
  private ojosHasta = 0;
  private otroParpadeo = 0;
  private hablaHasta = 0;
  private bocaCambia = 0;
  private hablaFija: boolean | null = null;
  private azar: () => number;
  c: Cuadro;

  constructor(
    private datos: DatosActor,
    estado: Estado,
    semilla: number,
    /** Si la pose ya está lista para dibujarse (las que no, esperan sin trabar el movimiento). */
    private lista: (p: Pose) => boolean,
  ) {
    let s = semilla >>> 0 || 1;
    this.azar = () => {
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
    this.estado = estado;
    this.base = estado;
    const pose = poseDe(datos, estado);
    this.c = { pose, antes: null, mezcla: 1, ojos: false, boca: false, respira: 0, cabeza: 0, asiente: 0, inclina: 0, sx: 1, sy: 1, x: 0, y: 0, giro: 0, signo: GUION[estado]?.signo ?? null, signoN: 0 };
    this.t = this.azar() * 10;
    this.desde = this.t;
  }

  /** El estado de siempre (al que vuelve después de cada gesto). */
  fondo(e: Estado) {
    this.base = e;
    if (this.hasta === Infinity && e !== this.estado) this.cambiar(e);
  }

  /** Un gesto de un momento (o un estado de fondo, si no tiene duración). */
  poner(e: Estado) {
    // (asomarse no corta otro gesto: si está celebrando, termina)
    if (e === "asoma" && this.hasta !== Infinity) return;
    if (GUION[e]?.dura) this.cambiar(e);
    else this.fondo(e);
  }

  /** Mover la boca: true siempre, false nunca, null según el estado (habla un rato al entrar a conversar o explicar). */
  hablando(v: boolean | null) {
    this.hablaFija = v;
  }

  private cambiar(e: Estado) {
    const g = GUION[e] ?? GUION.reposo;
    this.estado = e;
    this.desde = this.t;
    this.hasta = g.dura ? this.t + g.dura : Infinity;
    if (g.signo) {
      this.c.signo = g.signo;
      this.c.signoN++;
    } else this.c.signo = null;
    if (g.habla) this.hablaHasta = this.t + 2.4 + this.azar() * 1.2;
    // el «pop» al cambiar: se estira un poco (más en la sorpresa y al celebrar)
    this.aplasta.v += g.mov === "sorpresa" || g.mov === "salta" ? 2.6 : g.dura && g.mov !== "asoma" ? 1.8 : 0.9;
  }

  avanzar(dt: number) {
    const c = this.c;
    this.t += dt;
    const t = this.t;
    if (t >= this.hasta) this.cambiar(this.base);
    const g = GUION[this.estado] ?? GUION.reposo;

    // la pose: cambia en cuanto la nueva está lista, con un fundido cortísimo
    const quiere = poseDe(this.datos, this.estado);
    if (quiere !== c.pose && this.lista(quiere)) {
      c.antes = c.pose;
      c.pose = quiere;
      c.mezcla = 0;
      this.aplasta.v += 1.4;
    }
    if (c.mezcla < 1) {
      c.mezcla = Math.min(1, c.mezcla + dt / 0.14);
      if (c.mezcla >= 1) c.antes = null;
    }

    const tau = t - this.desde;
    const { respira, cabeza, asiente, inclina, x, y, giro, s } = movimiento(g.mov, t, tau, this.azar);
    this.aplasta.paso(dt, 0);
    const sTotal = lim(s + this.aplasta.x * 0.045, -0.11, 0.09);
    c.respira = respira;
    c.cabeza = lim(cabeza, -0.09, 0.09);
    c.asiente = lim(asiente, 0, 1);
    c.inclina = lim(inclina, -0.08, 0.08);
    c.sy = 1 + sTotal;
    c.sx = 1 - sTotal * 0.55;
    c.x = x;
    c.y = lim(y, 0, 0.13);
    c.giro = lim(giro, -0.087, 0.087);

    // el parpadeo (solo en las poses que tienen su cara con los ojos cerrados)
    const dp = this.datos.poses[c.pose];
    if (t >= this.parpadeo) {
      this.ojosHasta = t + 0.11;
      this.otroParpadeo = this.azar() < 0.18 ? t + 0.3 : 0;
      this.parpadeo = t + 2.2 + this.azar() * 3.8;
    }
    if (this.otroParpadeo && t >= this.otroParpadeo) {
      this.ojosHasta = t + 0.1;
      this.otroParpadeo = 0;
    }
    // la boca: se abre y se cierra a ratos desparejos mientras habla
    const habla = this.hablaFija ?? (!!g.habla && t < this.hablaHasta);
    if (habla && dp?.boca) {
      if (t >= this.bocaCambia) {
        c.boca = !c.boca;
        this.bocaCambia = t + (c.boca ? 0.08 + this.azar() * 0.1 : 0.06 + this.azar() * 0.08);
      }
    } else c.boca = false;
    c.ojos = !!dp?.ojos && t < this.ojosHasta && !c.boca && c.mezcla >= 1;
    if (c.mezcla < 1) c.boca = false;
  }
}

type Mov = { respira: number; cabeza: number; asiente: number; inclina: number; x: number; y: number; giro: number; s: number };

/** El movimiento de cada estado: `t` es el reloj de siempre y `tau` el tiempo desde que empezó el estado. */
function movimiento(mov: Movimiento, t: number, tau: number, azar: () => number): Mov {
  const m: Mov = {
    respira: Math.sin(TAU * 0.27 * t),
    cabeza: 0.018 * Math.sin(TAU * 0.17 * t + 0.7),
    asiente: 0,
    inclina: 0,
    x: 0,
    y: 0,
    giro: 0.006 * Math.sin(TAU * 0.11 * t),
    s: 0,
  };
  const env = (k: number) => Math.exp(-tau * k);
  switch (mov) {
    case "respira":
      break;
    case "habla":
      m.cabeza += 0.03 * Math.sin(TAU * 1.6 * t);
      m.asiente = 0.22 * Math.max(0, Math.sin(TAU * 2.1 * t)) ** 2;
      break;
    case "explica":
      m.cabeza += 0.035 * Math.sin(TAU * 1.25 * t);
      m.inclina = 0.02 * Math.sin(TAU * 0.45 * t);
      m.asiente = 0.18 * Math.max(0, Math.sin(TAU * 1.9 * t)) ** 2;
      break;
    case "lee":
      m.cabeza = 0.03 + 0.012 * Math.sin(TAU * 0.33 * t);
      m.asiente = 0.25 * Math.max(0, Math.sin(TAU * 0.23 * t)) ** 16;
      m.respira *= 0.7;
      break;
    case "atento":
      m.cabeza = 0.05 + 0.015 * Math.sin(TAU * 0.3 * t);
      m.inclina = 0.012;
      m.asiente = 0.3 * Math.max(0, Math.sin(TAU * 0.31 * t)) ** 14;
      break;
    case "piensa":
      m.cabeza = 0.07 * Math.sin(TAU * 0.21 * t);
      m.giro += 0.012 * Math.sin(TAU * 0.21 * t + 1);
      break;
    case "saluda": {
      const h = saltos(tau, 2.4, 0.04, 1);
      m.y = h.y;
      m.s = h.s;
      m.giro = 0.05 * Math.sin(TAU * 2.1 * tau) * env(1.3);
      m.cabeza = 0.06 * env(1.1) + m.cabeza;
      break;
    }
    case "sorpresa": {
      const h = saltos(tau, 2.8, 0.05, 1);
      m.y = h.y;
      m.s = h.s;
      m.cabeza = -0.04 * Math.min(1, tau * 6) * env(0.8);
      break;
    }
    case "rebota": {
      const h = saltos(tau, 2.2, 0.05, 3);
      m.y = h.y * env(0.5);
      m.s = h.s;
      m.cabeza += 0.04 * Math.sin(TAU * 2.2 * tau) * env(1);
      break;
    }
    case "salta": {
      const h = saltos(tau - 0.08, 1.7, 0.11, 2);
      m.y = h.y;
      m.s = tau < 0.08 ? -0.08 * Math.sin((Math.PI * tau) / 0.16) : h.s;
      m.giro = 0.04 * Math.sin(TAU * 1.7 * tau) * env(0.7);
      break;
    }
    case "anima": {
      const h = saltos(tau - 0.15, 2.5, 0.05, 1);
      m.y = h.y;
      m.s = tau < 0.15 ? -0.07 * Math.sin((Math.PI * tau) / 0.3) : h.s;
      m.asiente = 0.5 * campana(tau, 0.65, 1.05);
      m.cabeza = -0.03 * env(1.5) + m.cabeza;
      break;
    }
    case "suave":
      m.cabeza = 0.075 * Math.min(1, tau / 0.4);
      m.asiente = 0.28 * Math.max(0, Math.sin(TAU * 0.9 * tau)) * env(0.7);
      break;
    case "ora":
      m.respira = Math.sin(TAU * 0.17 * t);
      m.asiente = 0.22 * Math.min(1, tau / 0.6);
      m.cabeza = 0;
      m.giro = 0;
      break;
    case "aplaude": {
      const h = saltos(tau, 3.4, 0.022, 4);
      m.y = h.y;
      m.s = h.s * 0.6;
      break;
    }
    case "pulgar": {
      const h = saltos(tau, 2.6, 0.04, 1);
      m.y = h.y;
      m.s = h.s;
      m.giro = 0.025 * Math.sin(TAU * 1.2 * tau) * env(0.8);
      break;
    }
    case "firme":
      m.inclina = -0.014;
      m.asiente = 0.35 * campana(tau, 0.3, 0.75);
      break;
    case "salto": {
      const h = saltos(tau - 0.1, 1.6, 0.13, 1);
      m.y = h.y;
      m.s = tau < 0.1 ? -0.09 * Math.sin((Math.PI * tau) / 0.2) : h.s;
      break;
    }
    case "reverencia":
      m.asiente = 0.7 * campana(tau, 0.15, 1.5);
      m.inclina = 0.05 * campana(tau, 0.15, 1.5);
      m.cabeza = 0;
      break;
    case "alaba":
      m.giro = 0.045 * Math.sin(TAU * 0.7 * tau);
      m.y = 0.02 * Math.abs(Math.sin(TAU * 0.7 * tau));
      m.cabeza = 0.03 * Math.sin(TAU * 0.7 * tau + 1);
      break;
    case "asiente":
      m.asiente = tau < 1.05 ? 0.55 * Math.max(0, Math.sin(TAU * 2.4 * tau)) : 0;
      break;
    case "baila":
      m.giro = 0.07 * Math.sin(TAU * 1.4 * tau);
      m.x = 0.03 * Math.sin(TAU * 1.4 * tau);
      m.y = 0.03 * Math.abs(Math.sin(TAU * 2.8 * tau));
      m.cabeza = -0.04 * Math.sin(TAU * 1.4 * tau);
      break;
    case "asoma": {
      // (parte de «atento» y vuelve a él: se inclina a mirar lo que se tocó y se queda un momento; no es un sí)
      const v = Math.min(1, tau / 0.22, Math.max(0, 1.1 - tau) / 0.32);
      const f = v * v * (3 - 2 * v);
      m.cabeza = 0.05 + 0.03 * f;
      m.inclina = 0.012 + 0.05 * f;
      m.asiente = 0.3 * f;
      break;
    }
  }
  void azar;
  return m;
}
