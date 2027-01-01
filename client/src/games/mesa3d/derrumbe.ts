/**
 * Cómo caen los pedazos de una pieza rota: cada uno pesa, rueda sobre sus puntas, rebota en la losa y se aparta de las piezas
 * vecinas. Varios pedazos pueden ir pegados (una estatua que se inclina, media pieza que resbala) y se separan solos al chocar.
 * Una casilla mide 1, y las piezas se mueven como estatuas grandes: caen más despacio que un juguete.
 */
import { Quaternion, Vector3, type Object3D } from "three";

/** Una pieza de al lado (o la que ataca): un cilindro que no se atraviesa. `base`: a qué altura empieza. `ataca`: ya dio su golpe, no rompe lo que empujó. */
export type Estorbo = { x: number; z: number; r: number; alto: number; base?: number; ataca?: boolean };
export type Trozo = { o: Object3D; puntas: Vector3[]; r: number; arriba: boolean; /** Gravilla: una bolita que solo rebota. */ chico?: boolean };
type Parte = { t: Trozo; c: Vector3; q: Quaternion };
export type Cuerpo = { p: Vector3; v: Vector3; w: Vector3; q: Quaternion; partes: Parte[]; puntas: Vector3[]; r: number; inv: number; dura: number; quieto: number; dormido: boolean };
export type Caida = { rebote: number; roce: number; peso?: number; piso: (x: number, z: number) => number; estorbos: () => Estorbo[]; azar?: () => number; /** Algo pegó contra el piso: qué tan fuerte, qué tan grande y si ahí se rompió. */ alChocar?: (en: Vector3, fuerza: number, r: number, rompio: boolean) => void };

const PASO = 1 / 200, ARRIBA = new Vector3(0, 1, 0);
const vc = new Vector3(), rn = new Vector3(), rt = new Vector3(), tan = new Vector3(), J = new Vector3(), dq = new Quaternion(), n = new Vector3(), r = new Vector3();

/** La punta `q` (desde el centro) pega contra el piso: rebota, raspa y hace girar el cuerpo. Devuelve con qué fuerza. */
function pega(c: Cuerpo, q: Vector3, rebote: number, roce: number): number {
  vc.crossVectors(c.w, q).add(c.v);
  const vn = vc.y;
  if (vn >= 0) return 0;
  rn.crossVectors(q, ARRIBA);
  const j = (-(1 + (vn < -0.9 ? rebote : 0)) * vn) / (1 + c.inv * rn.lengthSq());
  tan.copy(vc).setY(0);
  const vt = tan.length();
  J.set(0, j, 0);
  if (vt > 1e-4) {
    tan.divideScalar(vt);
    J.addScaledVector(tan, -Math.min(roce * j, vt / (1 + c.inv * rt.crossVectors(q, tan).lengthSq())));
  }
  c.v.add(J);
  c.w.addScaledVector(rn.crossVectors(q, J), c.inv);
  return -vn;
}

export class Derrumbe {
  cuerpos: Cuerpo[] = [];
  private resto = 0;
  private azar: () => number;
  constructor(private k: Caida) {
    this.azar = k.azar ?? Math.random;
  }
  private az = (a: number) => (this.azar() * 2 - 1) * a;

  /** Junta unos pedazos en un solo cuerpo, donde están ahora. `dura`: el golpe que aguanta sin partirse. */
  cuerpo(ts: Trozo[], { v = new Vector3(), w = new Vector3(), dura = Infinity }: { v?: Vector3; w?: Vector3; dura?: number } = {}): Cuerpo {
    const p = new Vector3();
    let peso = 0;
    for (const t of ts) {
      const m = t.r ** 3;
      p.addScaledVector(t.o.position, m);
      peso += m;
    }
    p.divideScalar(peso);
    const partes = ts.map((t) => ({ t, c: t.o.position.clone().sub(p), q: t.o.quaternion.clone() }));
    const puntas = ts.length === 1 && ts[0].chico ? [] : partes.flatMap(({ t, c, q }) => t.puntas.map((x) => x.clone().applyQuaternion(q).add(c)));
    const radio = Math.max(0.01, ...puntas.map((x) => x.length()), ts.length === 1 ? ts[0].r : 0);
    // cuánto le cuesta girar: como una bola de ese tamaño (sin dejar que lo muy chico tiemble)
    const c: Cuerpo = { p, v: v.clone(), w: w.clone(), q: new Quaternion(), partes, puntas, r: radio, inv: Math.min(90, 1 / (0.34 * radio * radio)), dura, quieto: 0, dormido: false };
    this.cuerpos.push(c);
    return c;
  }
  /** Separa un cuerpo en sus pedazos: cada uno sigue con la velocidad que llevaba ahí, más lo que lo empuja el golpe. */
  parte(c: Cuerpo, empuje = 0.6, sube = 0.5) {
    if (!this.cuerpos.includes(c)) return;
    this.cuerpos = this.cuerpos.filter((x) => x !== c);
    for (const { t } of c.partes) {
      const v = new Vector3().crossVectors(c.w, r.subVectors(t.o.position, c.p)).add(c.v), fuera = new Vector3(t.o.position.x - c.p.x, 0, t.o.position.z - c.p.z);
      v.y = v.y < 0 ? v.y * -0.16 : v.y * 0.6;
      v.addScaledVector(fuera.lengthSq() > 1e-6 ? fuera.normalize() : fuera.set(this.az(1), 0, this.az(1)), empuje * (0.4 + this.azar()));
      v.add(new Vector3(this.az(0.4) * empuje, sube * this.azar(), this.az(0.4) * empuje));
      this.cuerpo([t], { v, w: c.w.clone().multiplyScalar(0.7).add(new Vector3(this.az(5), this.az(4), this.az(5)).multiplyScalar(0.4 + empuje)) });
    }
  }
  get quieto() {
    return this.cuerpos.every((c) => c.dormido);
  }

  pasa(ms: number) {
    this.resto += Math.min(ms, 120) / 1000;
    const es = this.k.estorbos();
    while (this.resto >= PASO) {
      this.resto -= PASO;
      for (const c of [...this.cuerpos]) if (!c.dormido) this.paso(c, es);
    }
    for (const c of this.cuerpos) {
      if (c.dormido && c.quieto > 1) continue;
      if (c.dormido) c.quieto = 2;
      for (const { t, c: o, q } of c.partes) {
        t.o.position.copy(o).applyQuaternion(c.q).add(c.p);
        t.o.quaternion.copy(c.q).multiply(q);
      }
    }
  }
  private paso(c: Cuerpo, es: Estorbo[]) {
    const { rebote, roce, peso = 8.5, piso, alChocar } = this.k, junto = c.partes.length > 1;
    c.v.y -= peso * PASO;
    c.p.addScaledVector(c.v, PASO);
    dq.set(c.w.x * PASO * 0.5, c.w.y * PASO * 0.5, c.w.z * PASO * 0.5, 0).multiply(c.q);
    c.q.set(c.q.x + dq.x, c.q.y + dq.y, c.q.z + dq.z, c.q.w + dq.w).normalize();
    let fuerza = 0, hondo = 0, toca = false;
    const en = piso(c.p.x, c.p.z), golpe = new Vector3();
    if (!c.puntas.length) {
      const d = c.p.y - c.r - en;
      if (d < 0) {
        toca = true;
        hondo = d;
        fuerza = Math.max(0, -c.v.y);
        golpe.set(c.p.x, en, c.p.z);
        c.v.y = fuerza > 0.5 ? fuerza * rebote : 0;
        c.v.x *= 0.82;
        c.v.z *= 0.82;
        c.w.multiplyScalar(0.8);
      }
    } else if (c.p.y - c.r < en) {
      const giradas = c.puntas.map((x) => r.copy(x).applyQuaternion(c.q).clone());
      for (let vuelta = 0; vuelta < 3; vuelta++)
        for (const x of giradas) {
          const d = c.p.y + x.y - en;
          if (d > 0.002) continue;
          toca = true;
          hondo = Math.min(hondo, d);
          const f = pega(c, x, rebote, roce);
          if (f > fuerza) (fuerza = f), golpe.copy(x).add(c.p);
        }
    }
    if (toca) {
      c.p.y -= hondo * 0.5;
      c.w.multiplyScalar(1 - 2.6 * PASO);
      if (fuerza > 0.7) alChocar?.(golpe, fuerza, c.r, junto && fuerza > c.dura);
      if (junto && fuerza > c.dura) return this.parte(c, 0.5 + fuerza * 0.16, 0.3 + fuerza * 0.2);
    }
    // las piezas vecinas: los pedazos se apartan; una estatua que les cae encima se rompe ahí
    for (const e of es) {
      const base = e.base ?? 0;
      if (junto) {
        if (c.dura === Infinity || e.ataca) continue;
        const choca = c.puntas.some((x) => {
          r.copy(x).applyQuaternion(c.q).add(c.p);
          return r.y < e.alto && r.y > base && Math.hypot(r.x - e.x, r.z - e.z) < e.r;
        });
        if (!choca) continue;
        alChocar?.(r.clone(), 3, c.r, true);
        return this.parte(c, 1, 0.5);
      }
      const cerca = e.r + Math.min(0.17, c.r * 0.62);
      n.set(c.p.x - e.x, 0, c.p.z - e.z);
      const d = n.length();
      if (d >= cerca || c.p.y - c.r * 0.5 > e.alto || c.p.y + c.r * 0.5 < base) continue;
      if (d < 1e-4) n.set(1, 0, 0);
      else n.divideScalar(d);
      const v = c.v.dot(n);
      c.p.addScaledVector(n, Math.min(0.03, cerca - d));
      if (v < 0) c.v.addScaledVector(n, -1.3 * v);
      c.quieto = 0;
    }
    // una estatua entera que se inclina pasa despacio por su punto de equilibrio: ahí no está quieta
    c.quieto = toca && !(junto && c.dura < Infinity) && c.v.lengthSq() < 0.05 && c.w.lengthSq() < 1.2 ? c.quieto + PASO : 0;
    if (c.quieto > 0.12) (c.dormido = true), (c.quieto = 0);
  }
  /** Una estatua que se va de lado: la sigue llevando hasta que pierde el equilibrio, para que nunca se quede a medias. */
  vuelca(c: Cuerpo, eje: Vector3, ms: number) {
    if (c.w.dot(eje) < 1.7) c.w.addScaledVector(eje, ms * 0.0075);
  }
  /** Algo se acerca: lo que dormía cerca vuelve a moverse. */
  despierta(x: number, z: number, radio: number) {
    for (const c of this.cuerpos) if (c.dormido && Math.hypot(c.p.x - x, c.p.z - z) < radio) (c.dormido = false), (c.quieto = 0);
  }
}
