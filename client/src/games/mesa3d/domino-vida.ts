/**
 * La vida del dominó en 3D (pedido de Luis, 1-ene-2027). En Venezuela la ficha se juega GOLPEADA contra la mesa, y ese es el alma de este
 * juego: aquí está el guion de cada golpe (dónde va la ficha en cada momento), lo que el golpe deja (la onda en la piedra, el polvo, la
 * mesa que cimbra) y la fila que se pone de pie y se cae al ganar la partida. Quién se mueve y cuándo lo decide `domino-mesa.ts`.
 */
import { AdditiveBlending, CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Vector3, type Texture } from "three";
import type { EnMesa } from "@shared/mesa/domino";
import type { FichaPuesta } from "@shared/mesa/domino-cadena";
import { mezcla, sale, suave, tramo, type Escena } from "./escena";
import { chispas } from "./destellos";
import { redondel } from "./materiales";
import { Polvo } from "./polvo";

/** Dónde está una ficha: el medio de su base, cómo va girada y de qué tamaño. */
export type Lugar = { p: Vector3; q: Quaternion; s: number };
export const ALTO = 0.42;
export const EJE_X = new Vector3(1, 0, 0), EJE_Y = new Vector3(0, 1, 0);
export const gira = (eje: Vector3, a: number) => new Quaternion().setFromAxisAngle(eje, a);
export const giro = (a: number, x: number, b: number) => gira(EJE_Y, a).multiply(gira(EJE_X, x)).multiply(gira(EJE_Y, b));
const vec = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

// ---------------------------------------------------------------- el golpe
/** Cómo se pone una ficha: resbala y encaja, cae de plano, cae de canto y se acuesta de un manotazo, el martillazo, o el último golpe de la mano. */
export type Golpe = "resbala" | "plano" | "canto" | "martillo" | "domino";
/** En milisegundos desde que sale: cuándo llega arriba, hasta cuándo cuelga, cuándo toca la mesa (la que cae de canto), cuándo pega y cuándo queda quieta. `alto`: cuánto sube; `f`: con qué fuerza pega. */
export type Guion = { alto: number; arriba: number; cuelga: number; toca: number; pega: number; fin: number; f: number };
const GUIONES: Record<Golpe, Omit<Guion, "toca">> = {
  resbala: { alto: 1.1, arriba: 230, cuelga: 320, pega: 520, fin: 640, f: 0.1 },
  plano: { alto: 2.5, arriba: 300, cuelga: 350, pega: 440, fin: 690, f: 0.45 },
  canto: { alto: 2.2, arriba: 290, cuelga: 320, pega: 530, fin: 740, f: 0.5 },
  martillo: { alto: 3.9, arriba: 370, cuelga: 480, pega: 560, fin: 940, f: 1 },
  domino: { alto: 5.4, arriba: 640, cuelga: 1000, pega: 1085, fin: 1560, f: 1.45 },
};
/** La del rival se voltea a la vista y se deja ver un momento; la que ya viene en el dedo cae enseguida; y mirando de arriba, todo es más corto. */
export function guion(g: Golpe, { rival = false, cerca = false, cenital = false }): Guion {
  const x = GUIONES[g], sube = rival ? 110 : cerca ? Math.min(0, (g === "domino" ? 420 : 150) - x.arriba) : 0, ve = rival ? 250 : sube, k = cenital ? 0.84 : 1;
  const cuelga = (x.cuelga + ve) * k, pega = (x.pega + ve) * k;
  return { f: x.f, alto: cerca && g !== "domino" ? Math.min(x.alto, 2.6) : x.alto, arriba: (x.arriba + sube) * k, cuelga, toca: mezcla(cuelga, pega, 0.4), pega, fin: (x.fin + ve) * k };
}
/** De canto sobre su borde largo de este lado, con la cara hacia quien mira (`a` 0: ya acostada). */
function canteada(l: Lugar, a: number): Lugar {
  const q = l.q.clone().multiply(gira(EJE_X, a)), borde = vec(0, 0, 0.5 * l.s);
  return { p: borde.clone().applyQuaternion(l.q).add(l.p).sub(borde.applyQuaternion(q)), q, s: l.s };
}
/** Mirando casi desde arriba, la altura no se nota: la ficha que está en el aire se ve un poco más grande. */
const cerca = (alto: number) => 1 + 0.075 * alto;
/** Dónde va la ficha a los `s` milisegundos. `de`: de dónde salió; `l`: su sitio en la fila; `hacia`: por qué lado viene si resbala; `voltea`: da la vuelta en el aire. */
export function posa(g: Golpe, x: Guion, s: number, de: Lugar, l: Lugar, hacia: Vector3, voltea: boolean): Lugar {
  const fuerte = g === "martillo" || g === "domino", resbala = g === "resbala";
  // arriba se ladea hacia quien mira: así se sabe cuál es antes de que caiga
  const ladea = (a: number) => gira(EJE_X, a).multiply(l.q), ve = fuerte ? 0.8 : 0.62;
  const en = resbala ? l.p.clone().addScaledVector(hacia, 2.4 * l.s) : l.p.clone(), arriba = g === "canto" ? canteada(l, Math.PI / 2) : { p: en, q: ladea(ve), s: l.s };
  if (s < x.arriba) {
    const k = tramo(s, 0, x.arriba), m = suave(k), p = de.p.clone().lerp(arriba.p, m), q = de.q.clone().slerp(arriba.q, m);
    p.y = mezcla(de.p.y, x.alto, sale(k));
    if (voltea) q.multiply(gira(EJE_X, Math.PI * 2 * m));
    return { p, q, s: mezcla(de.s, l.s * cerca(x.alto), m) };
  }
  if (resbala) {
    const baja = tramo(s, x.cuelga - 90, x.cuelga), va = tramo(s, x.cuelga, x.pega), e = tramo(s, x.pega, x.fin);
    // llega con velocidad todavía: por eso se oye cuando encaja, y se devuelve un pelito
    const falta = s < x.pega ? 1 - va * (1.25 - 0.25 * va) : 0.02 * Math.sin(e * Math.PI);
    const p = l.p.clone().addScaledVector(hacia, 2.4 * l.s * falta);
    p.y += x.alto * (1 - baja * baja);
    return { p, q: ladea(ve * (1 - baja)), s: l.s * cerca(x.alto * (1 - baja * baja)) };
  }
  if (s < x.cuelga) {
    // toma impulso: un poquito más arriba y más echada hacia atrás
    const h = sale(tramo(s, x.arriba, x.cuelga));
    return { p: arriba.p.clone().setY(x.alto + 0.24 * h), q: g === "canto" ? arriba.q : ladea(ve + 0.16 * h), s: l.s * cerca(x.alto) };
  }
  if (g === "canto" && s < x.pega) {
    const a = tramo(s, x.cuelga, x.toca), b = tramo(s, x.toca, x.pega);
    if (a < 1) return { ...arriba, p: arriba.p.clone().setY(mezcla(x.alto + 0.24, arriba.p.y, a * a)), s: l.s * cerca(x.alto * (1 - a * a)) };
    return canteada(l, (Math.PI / 2) * (1 - b * b));
  }
  if (s < x.pega) {
    const c = tramo(s, x.cuelga, x.pega);
    return { p: l.p.clone().setY(mezcla(x.alto + 0.24, l.p.y, c * c)), q: ladea((ve + 0.16) * (1 - c ** 1.4)), s: l.s * cerca(x.alto * (1 - c * c)) };
  }
  // ya pegó: se queda clavada un instante, y después tiembla hasta quedarse quieta
  const e = tramo(s, x.pega + 65, x.fin), v = (1 - e) ** 2, p = l.p.clone();
  p.y += 0.1 * x.f * Math.abs(Math.sin(e * Math.PI * 2.5)) * v;
  return { p, q: l.q.clone().multiply(gira(EJE_X, 0.07 * x.f * Math.sin(e * Math.PI * 5) * v)), s: l.s };
}

// ---------------------------------------------------------------- lo que deja el golpe
type Anima = (ms: number, fn: (k: number) => void, fin?: () => void, espera?: number) => void;
export class Estruendo {
  private polvo: Polvo;
  readonly chispa = redondel("rgba(255,240,205,1)", "rgba(255,196,96,0)");
  private aro = anilloDeLuz();
  private piso = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private turno = 0;

  constructor(private e: Escena, private anima: Anima) {
    this.polvo = new Polvo(e);
    this.polvo.alEchar = () => {
      e.alPaso ??= (dt) => {
        if (!this.polvo.pasa(dt)) e.alPaso = null;
        return true;
      };
    };
  }
  /** Para que el primer golpe no se trabe. */
  prepara() {
    this.polvo.prepara();
  }
  /** Una onda que se abre por la piedra. */
  onda(en: Vector3, { r = 2, ms = 520, color = "#ffe9bf", denso = 0.6, espera = 0 } = {}) {
    if (this.e.quieto) return;
    const m = new MeshBasicMaterial({ map: this.aro, color, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4 }), o = new Mesh(this.piso, m);
    o.position.set(en.x, 0.016, en.z);
    this.e.mundo.add(o);
    this.anima(ms, (k) => {
      o.scale.setScalar(2 * r * (0.25 + 0.75 * sale(k)));
      m.opacity = denso * (1 - k) ** 1.4;
    }, () => (o.removeFromParent(), m.dispose()), espera);
  }
  echa(en: Vector3, f: number, ancho = 1) {
    // una corona que se abre pegada a la piedra y, encima, una nubecita que se queda un momento
    const p = en.clone().setY(0.05);
    this.polvo.echa(p, { cuantas: Math.round(16 + 16 * f), color: "#ddd4c4", radio: 0.9 * ancho, fuerza: 2 + 2.6 * f, sube: 0.15 + 0.25 * f, tam: 0.95 + 0.75 * f, ms: 430 + 380 * f, anillo: true, denso: 0.2 + 0.1 * f });
    this.polvo.echa(p, { cuantas: Math.round(5 + 13 * f), color: "#f0e9dc", radio: 1.3 * ancho, fuerza: 1.5 + 2.4 * f, sube: 0.6 + 0.9 * f, tam: 0.3 + 0.2 * f, ms: 520 + 420 * f, denso: 0.34 });
  }
  brillan(en: Vector3, cuantas = 24, fuerza = 1.6, espera = 0) {
    chispas(this.e, this.chispa, en, { cuantas, fuerza, tam: 0.34, ms: 1050, espera });
  }
  /** La mesa cimbra y la cámara lo siente (`camara`: cuánto se echa encima). Al acabar, todo queda exacto donde estaba. */
  sacude(f: number, camara = 1) {
    const yo = ++this.turno, { mundo } = this.e;
    if (this.e.quieto) return;
    this.anima(560, (k) => {
      if (yo !== this.turno) return;
      const t = k * 560, a = k >= 1 ? 0 : f * Math.exp(-t / 150), b = k >= 1 ? 0 : f * Math.exp(-t / 210);
      mundo.position.set(a * 0.05 * Math.sin(t * 0.093), a * 0.075 * Math.sin(t * 0.127 + 1), a * 0.05 * Math.cos(t * 0.108));
      mundo.rotation.set(a * 0.004 * Math.sin(t * 0.071), 0, a * 0.005 * Math.sin(t * 0.083 + 2));
      this.e.empuja(camara * b * 0.055, camara * a * 0.008 * Math.sin(t * 0.061));
    });
  }
  suelta() {
    this.polvo.suelta();
    this.piso.dispose();
    [this.chispa, this.aro].forEach((t) => t.dispose());
  }
}
/** Un aro de luz suave, para la onda del golpe. */
function anilloDeLuz(): Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!, g = x.createRadialGradient(128, 128, 62, 128, 128, 127);
  for (const [k, a] of [[0, 0], [0.5, 0.1], [0.78, 0.9], [0.86, 1], [1, 0]] as const) g.addColorStop(k, `rgba(255,255,255,${a})`);
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

// ---------------------------------------------------------------- la fila
/**
 * La fila de la punta izquierda a la derecha, con el rumbo que lleva en cada ficha (para verla caer, o apretarse). En la esquina, la que
 * va parada sigue el rumbo de su renglón, y la que vuelve, el del renglón nuevo.
 */
export function enFila(mesa: EnMesa[], fichas: FichaPuesta[]): { f: FichaPuesta; u: Vector3; largo: number }[] {
  let k0 = 0;
  for (let i = 1; i < mesa.length; i++) if (mesa[i].n < mesa[k0].n) k0 = i;
  const brazo = (l: FichaPuesta[], h: number, v: number) => {
    let dobla = false;
    return l.map((f) => {
      if (!f.doble && f.acostada && dobla) ((h = -h), (dobla = false));
      if (!f.doble && !f.acostada) dobla = true;
      const baja = f.doble && f.acostada;
      return { f, u: baja ? vec(0, 0, v) : vec(h), largo: !f.doble && f.acostada ? 2 : 1 };
    });
  };
  const der = brazo(fichas.slice(1, mesa.length - k0), 1, 1), izq = brazo(fichas.slice(mesa.length - k0), -1, -1);
  return [...izq.reverse().map((x) => ({ ...x, u: x.u.negate() })), { f: fichas[0], u: vec(1), largo: fichas[0].doble ? 1 : 2 }, ...der];
}
/** La ficha girada sobre su borde de atrás: `a` 0, acostada en su sitio; 90°, de pie. */
export function deCanto(l: Lugar, u: Vector3, largo: number, a: number): Lugar {
  const q = gira(u.clone().cross(EJE_Y), a), borde = l.p.clone().addScaledVector(u, (-largo / 2) * l.s);
  return { p: l.p.clone().sub(borde).applyQuaternion(q).add(borde), q: q.multiply(l.q), s: l.s };
}
const RECTO = Math.PI / 2;
/**
 * Cuánto se ha caído cada ficha a los `t` milisegundos (0: de pie; 90°: acostada). La que cae se recuesta en la que sigue y no termina de
 * acostarse hasta que esa cae también: por eso la ola va siempre de tres o cuatro fichas. `toca`: cuándo la empujan; `tope`: dónde tropieza.
 */
export function caidas(t: number, toca: number[], tope: number[], out: number[]) {
  for (let i = toca.length - 1; i >= 0; i--) {
    const x = (t - toca[i]) / (toca[i + 1] === undefined ? 210 : toca[i + 1] - toca[i]);
    if (x <= 0) out[i] = 0;
    else if (toca[i + 1] === undefined) out[i] = RECTO * Math.min(1, 0.25 * x + 0.75 * x * x);
    else out[i] = x < 1 ? tope[i] * (0.35 * x + 0.65 * x * x) : tope[i] + (RECTO - tope[i]) * (out[i + 1] / RECTO);
  }
}
