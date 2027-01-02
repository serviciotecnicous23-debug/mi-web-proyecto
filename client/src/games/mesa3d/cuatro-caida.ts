/**
 * La cascada del cuatro en raya: se abre la compuerta y las fichas salen por debajo, pegan de canto en la mesa, se vuelcan, ruedan, chocan
 * entre ellas y se quedan regadas o encimadas. Son discos que pesan de verdad, a pasitos muy cortos: cada paso resuelve una vez sus golpes
 * contra la mesa, contra las patas y entre ellas. Con la misma posición cae siempre igual.
 */
import { Quaternion, Vector3, type Object3D } from "three";
import { azarFijo } from "./pedazos";

/** El radio y la mitad de lo gruesa que es una ficha. */
export const R = 0.44, H = 0.12;
const PASO = 1 / 300, PESO = 36, IT = 1 / ((R * R) / 4 + (H * H) / 3), IA = 2 / (R * R);
/** Entre ellas chocan como ruedas de canto redondo: una rueda plana de este radio, engordada con `H`. */
const FINO = R - H;

/** `libre`: cuándo la suelta la compuerta. `sale`: qué hace al salir (0 rueda hacia quien mira, 1 se echa de frente, 2 de espaldas). */
type Disco = { p: Vector3; v: Vector3; w: Vector3; q: Quaternion; a: Vector3; col: number; libre: number; fuera: boolean; sale: 0 | 1 | 2; calma: number; duerme: boolean };
/** `bajo`: dónde terminan los vidrios. `pata`: hasta dónde llegan, a los lados, las patas, y su largo. */
export type Mueble = { bajo: number; pata: [x: number, z: number]; lejos: number };

const n = new Vector3(), r = new Vector3(), ra = new Vector3(), rb = new Vector3(), vr = new Vector3(), rn = new Vector3(), t = new Vector3(), J = new Vector3(), g1 = new Vector3(), g2 = new Vector3();
const u = new Vector3(), e = new Vector3(), pa = new Vector3(), pb = new Vector3(), dq = new Quaternion(), ARRIBA = new Vector3(0, 1, 0);

/** Lo que gira un disco con ese empujón (le cuesta distinto dar vueltas de moneda que de rueda). */
const gira = (d: Disco, x: Vector3, en: Vector3) => {
  const k = (IA - IT) * d.a.dot(x);
  return en.copy(x).multiplyScalar(IT).addScaledVector(d.a, k);
};
/** El punto de la rueda de `d` más cercano a `x`. */
const cerca = (d: Disco, x: Vector3, en: Vector3) => {
  en.subVectors(x, d.p).addScaledVector(d.a, -d.a.dot(en));
  const l = en.length();
  return (l > FINO ? en.multiplyScalar(FINO / l) : en).add(d.p);
};

export class Caida {
  readonly discos: Disco[];
  private resto = 0;
  private s = 0;
  private azar: () => number;
  /** Algo chocó: dónde y qué tan fuerte. */
  alChocar: (en: Vector3, fuerza: number) => void = () => {};

  constructor(fichas: { p: Vector3; col: number }[], private m: Mueble, semilla: number) {
    this.azar = azarFijo(semilla);
    this.discos = fichas.map(({ p, col }, i) => ({
      p: p.clone(), v: new Vector3(0, -0.2, 0), w: new Vector3(0, 0, this.al(2)), q: new Quaternion(), a: new Vector3(0, 0, 1),
      // se abre de un lado al otro: primero sueltan las de la izquierda
      col, libre: (col + 3) * 0.045, fuera: false, sale: ([0, 1, 0, 2, 1] as const)[(i * 3 + semilla) % 5], calma: 0, duerme: false,
    }));
  }
  private al = (x: number) => (this.azar() * 2 - 1) * x;
  get quieta() {
    return this.discos.every((d) => d.duerme);
  }
  /** Avanza `ms`. Devuelve si algo se sigue moviendo. */
  pasa(ms: number): boolean {
    this.resto += Math.min(ms, 100) / 1000;
    while (this.resto >= PASO) {
      this.resto -= PASO;
      this.paso();
    }
    return !this.quieta;
  }
  /** Llega de una vez hasta que todo esté quieto. */
  termina() {
    for (let i = 0; i < 1300 && !this.quieta; i++) this.paso();
  }
  /** Pone cada ficha donde va la suya. */
  lleva(os: Object3D[]) {
    this.discos.forEach((d, i) => {
      os[i].position.copy(d.p);
      os[i].quaternion.copy(d.q);
    });
  }

  private paso() {
    this.s += PASO;
    const ds = this.discos, { bajo, pata, lejos } = this.m;
    // pasados los tres segundos todo se va frenando: nada se queda bailando
    const cansa = Math.max(0, this.s - 2.1) * 7;
    for (const d of ds) {
      if (d.duerme || this.s < d.libre) continue;
      d.v.y -= PESO * PASO;
      if (cansa) {
        d.v.multiplyScalar(1 - Math.min(0.2, cansa * PASO));
        d.w.multiplyScalar(1 - Math.min(0.2, cansa * PASO));
      }
      d.p.addScaledVector(d.v, PASO);
      dq.set(d.w.x * PASO * 0.5, d.w.y * PASO * 0.5, d.w.z * PASO * 0.5, 0).multiply(d.q);
      d.q.set(d.q.x + dq.x, d.q.y + dq.y, d.q.z + dq.z, d.q.w + dq.w).normalize();
      d.a.set(0, 0, 1).applyQuaternion(d.q);
      if (!d.fuera && d.p.y < bajo - 0.02) {
        d.fuera = true;
        if (d.sale === 0) {
          // se pone de canto hacia quien mira y sale rodando como una rueda
          const s = this.azar() < 0.5 ? 1 : -1, z = 3.4 + this.azar() * 3.4;
          d.v.set(this.al(1.3), d.v.y * 0.35, z);
          d.w.set(z / R, s * (13 + this.azar() * 5), 0);
        } else {
          const s = d.sale === 1 ? 1 : -1;
          d.v.z += s * (1.2 + this.azar() * (s > 0 ? 4 : 2.4));
          d.v.x += this.al(1.5);
          d.w.set(d.w.x + s * (2.5 + this.azar() * 3.5), this.al(2.2), d.w.z);
        }
      }
    }
    for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) if (!(ds[i].duerme && ds[j].duerme)) this.par(ds[i], ds[j]);
    for (const d of ds) {
      if (d.duerme) continue;
      // lo más bajo del disco, sin salirse de su cara
      u.set(0, -1, 0).addScaledVector(d.a, d.a.y);
      const l = u.length(), s = d.a.y > 0 ? -1 : 1;
      if (l < 1e-3) u.set(1, 0, 0).addScaledVector(d.a, -d.a.x).normalize();
      else u.divideScalar(l);
      // el canto es redondeado: parada casi no tiene en qué apoyarse, y se cae
      const h = H * (1 - 0.8 * Math.min(1, Math.max(0, (l - 0.8) / 0.17)));
      let pisa = this.mesa(d, r.copy(u).multiplyScalar(R).addScaledVector(d.a, s * h));
      pisa = this.mesa(d, r.copy(u).multiplyScalar(R).addScaledVector(d.a, -s * h)) || pisa;
      if (l < 0.5) {
        e.crossVectors(d.a, u);
        pisa = this.mesa(d, r.copy(u).multiplyScalar(-R).addScaledVector(d.a, s * H)) || pisa;
        pisa = this.mesa(d, r.copy(e).multiplyScalar(R).addScaledVector(d.a, s * H)) || pisa;
        pisa = this.mesa(d, r.copy(e).multiplyScalar(-R).addScaledVector(d.a, s * H)) || pisa;
      }
      if (pisa) {
        // raspa la mesa; casi acostada, deja de bailar
        d.w.multiplyScalar(1 - (l < 0.3 ? 9 : 1.3) * PASO);
        if (d.p.z > 3.1 || d.p.z < -2.6) {
          d.v.multiplyScalar(1 - 7 * PASO);
          d.w.multiplyScalar(1 - 5 * PASO);
        }
        // a los lados, que no se salgan de lo que se ve (más adelante se ve menos mesa)
        const sobra = Math.abs(d.p.x) - (3.3 - 0.28 * Math.max(0, d.p.z));
        if (sobra > 0) d.v.x -= Math.sign(d.p.x) * (sobra * 60 + (d.v.x * d.p.x > 0 ? 20 : 0)) * PASO;
      }
      // mientras le quede algo entre los vidrios, no se puede ladear ni salir de su columna
      if (d.p.y > bajo - 0.06) {
        for (const c of [H, -H]) {
          r.copy(u).multiplyScalar(-R).addScaledVector(d.a, c);
          const z = d.p.z + r.z;
          if (Math.abs(z) > 0.15) this.contra(d, r, n.set(0, 0, -Math.sign(z)), Math.abs(z) - 0.15, 0, 0.04);
        }
        if (d.p.y > bajo - 0.1) {
          const x = d.p.x - d.col;
          if (Math.abs(x) > 0.05) {
            d.p.x = d.col + Math.sign(x) * 0.05;
            if (d.v.x * x > 0) d.v.x *= -0.2;
          }
        }
      }
      // las patas a los lados, y el borde de la mesa
      if (Math.abs(d.p.z) < pata[1] && Math.abs(d.p.x) < pata[0] + 0.3) {
        const s2 = Math.sign(d.p.x);
        r.set(1, 0, 0).addScaledVector(d.a, -d.a.x);
        if (r.lengthSq() > 1e-6) r.normalize().multiplyScalar(R * s2);
        r.addScaledVector(d.a, H * Math.sign(d.a.x || 1) * s2);
        const x = Math.abs(d.p.x + r.x);
        if (x > pata[0]) this.contra(d, r, n.set(-s2, 0, 0), x - pata[0], 0.35, 0.12);
      }
      const fuera = Math.hypot(d.p.x, d.p.z);
      if (fuera > lejos) {
        d.p.x *= lejos / fuera;
        d.p.z *= lejos / fuera;
        d.v.x *= 0.5;
        d.v.z *= 0.5;
      }
      d.calma = d.v.lengthSq() < 0.05 && d.w.lengthSq() < 0.4 && (pisa || d.p.y < 0.9) ? d.calma + PASO : 0;
      if (d.calma > 0.13 || this.s > 4) {
        d.duerme = true;
        d.v.set(0, 0, 0);
        d.w.set(0, 0, 0);
      }
    }
  }
  private mesa(d: Disco, x: Vector3): boolean {
    const y = d.p.y + x.y;
    if (y > 0.002) return false;
    this.contra(d, x, ARRIBA, Math.max(0, -y), 0.26, 0.2);
    return true;
  }
  /** El punto `x` (desde el centro) de un disco pega contra algo que no se mueve. */
  private contra(d: Disco, x: Vector3, nn: Vector3, hondo: number, rebote: number, roce: number) {
    vr.crossVectors(d.w, x).add(d.v);
    const vn = vr.dot(nn);
    if (vn < 0) {
      rn.crossVectors(x, nn);
      const j = (-(1 + (vn < -1.5 ? rebote : 0)) * vn) / (1 + gira(d, rn, g1).cross(x).dot(nn));
      t.copy(vr).addScaledVector(nn, -vn);
      const vt = t.length();
      J.copy(nn).multiplyScalar(j);
      if (vt > 1e-5) {
        t.divideScalar(vt);
        J.addScaledVector(t, -Math.min(roce * j, vt / (1 + gira(d, rn.crossVectors(x, t), g2).cross(x).dot(t))));
      }
      d.v.add(J);
      d.w.add(gira(d, rn.crossVectors(x, J), g1));
      if (vn < -2.2) this.alChocar(vr.copy(d.p).add(x), -vn);
    }
    d.p.addScaledVector(nn, hondo * 0.3);
  }
  /** Dos fichas que se tocan: se empujan, se rozan y se separan. */
  private par(a: Disco, b: Disco) {
    const x = b.p.x - a.p.x, y = b.p.y - a.p.y, z = b.p.z - a.p.z;
    if (x * x + y * y + z * z > 4 * R * R) return;
    // los dos puntos más cercanos, yendo de una rueda a la otra
    pb.copy(b.p);
    for (let k = 0; k < 5; k++) {
      cerca(a, pb, pa);
      cerca(b, pa, pb);
    }
    n.subVectors(pb, pa);
    const lejos = n.length();
    if (lejos >= 2 * H) return;
    if (lejos < 1e-3) n.set(x, y + 0.01, z).normalize();
    else n.divideScalar(lejos);
    ra.copy(pa).addScaledVector(n, H).sub(a.p);
    rb.copy(pb).addScaledVector(n, -H).sub(b.p);
    vr.crossVectors(b.w, rb).add(b.v).sub(t.crossVectors(a.w, ra)).sub(a.v);
    const vn = vr.dot(n);
    // una que ya se durmió solo despierta con un golpe de verdad; mientras, es como una piedra
    for (const d of [a, b]) if (d.duerme && vn < -1.1) (d.duerme = false), (d.calma = 0);
    const ma = a.duerme ? 0 : 1, mb = b.duerme ? 0 : 1, hondo = Math.min(0.05, 2 * H - lejos) * 0.3;
    if (vn < 0) {
      const ka = ma ? 1 + gira(a, rn.crossVectors(ra, n), g1).cross(ra).dot(n) : 0, kb = mb ? 1 + gira(b, rn.crossVectors(rb, n), g1).cross(rb).dot(n) : 0;
      const j = (-(1 + (vn < -1.5 ? 0.3 : 0)) * vn) / (ka + kb);
      t.copy(vr).addScaledVector(n, -vn);
      const vt = t.length();
      J.copy(n).multiplyScalar(j);
      if (vt > 1e-5) {
        t.divideScalar(vt);
        const qa = ma ? 1 + gira(a, rn.crossVectors(ra, t), g1).cross(ra).dot(t) : 0, qb = mb ? 1 + gira(b, rn.crossVectors(rb, t), g1).cross(rb).dot(t) : 0;
        J.addScaledVector(t, -Math.min(0.22 * j, vt / (qa + qb)));
      }
      if (ma) a.v.sub(J), a.w.sub(gira(a, rn.crossVectors(ra, J), g1));
      if (mb) b.v.add(J), b.w.add(gira(b, rn.crossVectors(rb, J), g1));
      if (vn < -2.2) this.alChocar(vr.copy(pa), -vn);
    }
    if (ma) a.p.addScaledVector(n, -hondo * (mb ? 0.5 : 1));
    if (mb) b.p.addScaledVector(n, hondo * (ma ? 0.5 : 1));
  }
}
