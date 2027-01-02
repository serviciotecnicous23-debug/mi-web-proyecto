/** El dado de marfil: seis caras con sus puntos, que rueda, rebota y se queda con el número que salió. */
import { CircleGeometry, Euler, Group, Matrix4, Mesh, Quaternion, Vector3, type BufferGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Escena } from "./escena";
import { junta, oscurece } from "./geometria";
import type { Materiales } from "./materiales";

/** Cómo hay que girar el dado para que cada número quede arriba. */
const ARRIBA: Record<number, Quaternion> = Object.fromEntries(
  ([[1, 0, 0], [2, -90, 0], [3, 0, 90], [4, 0, -90], [5, 90, 0], [6, 180, 0]] as const).map(([v, x, z]) => [v, new Quaternion().setFromEuler(new Euler((x * Math.PI) / 180, 0, (z * Math.PI) / 180))]),
);
const L = 0.26;
const PUNTOS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-L, -L], [L, L]],
  3: [[-L, -L], [0, 0], [L, L]],
  4: [[-L, -L], [L, -L], [-L, L], [L, L]],
  5: [[-L, -L], [L, -L], [0, 0], [-L, L], [L, L]],
  6: [[-L, -L], [L, -L], [-L, 0], [L, 0], [-L, L], [L, L]],
};
let molde: BufferGeometry | null = null;
function forma() {
  if (molde) return molde.clone();
  const gs: BufferGeometry[] = [new RoundedBoxGeometry(1, 1, 1, 5, 0.13)];
  for (const v of [1, 2, 3, 4, 5, 6]) {
    const vuelta = ARRIBA[v].clone().invert();
    for (const [x, z] of PUNTOS[v]) {
      const r = v === 1 ? 0.125 : 0.092;
      gs.push(oscurece(new CircleGeometry(r * 1.16, 22).rotateX(-Math.PI / 2).translate(x, 0.5012, z).applyQuaternion(vuelta), 0.42));
      gs.push(oscurece(new CircleGeometry(r, 22).rotateX(-Math.PI / 2).translate(x, 0.5024, z).applyQuaternion(vuelta), 0.035));
    }
  }
  molde = junta(...gs);
  return molde.clone();
}

export class Dado {
  readonly obj = new Group();
  private giro = 0;
  constructor(m: Materiales, readonly lado = 1, tinte = "#f3e8d5") {
    const o = new Mesh(forma(), m.liso(tinte, { pulido: 0.72, barniz: 0.7, sombras: true }));
    o.castShadow = o.receiveShadow = true;
    o.scale.setScalar(lado);
    this.obj.add(o);
  }
  private cara(v: number, giro: number) {
    return new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), giro).multiply(ARRIBA[v]);
  }
  /** Lo deja quieto con ese número arriba (`p`: el punto de la mesa donde se apoya). */
  deja(v: number, p: Vector3, giro = this.giro) {
    this.giro = giro;
    this.obj.quaternion.copy(this.cara(v, giro));
    this.obj.position.set(p.x, p.y + this.lado / 2, p.z);
  }
  /** Lo tira desde `de` hasta `a`: rueda, da tres rebotes y se asienta. */
  tira(e: Escena, v: number, de: Vector3, a: Vector3, { ms = 900, espera = 0, fin }: { ms?: number; espera?: number; fin?: () => void } = {}) {
    const giro = 0.35 + Math.sin(performance.now()) * 0.5, final = this.cara(v, giro);
    const rumbo = new Vector3(a.z - de.z, 0.35, de.x - a.x).normalize(), q = new Quaternion();
    this.obj.visible = true;
    e.anima(ms, (k) => {
      const queda = (1 - k) ** 1.7;
      this.obj.position.set(a.x + (de.x - a.x) * queda, a.y + this.lado * (0.5 + 1.5 * Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k) ** 1.4), a.z + (de.z - a.z) * queda);
      this.obj.quaternion.copy(q.setFromAxisAngle(rumbo, -queda * 15)).multiply(final);
    }, () => {
      this.deja(v, a, giro);
      fin?.();
    }, espera);
  }
  /**
   * Lo lanza tramo por tramo: vuela hasta un punto, bota hacia otro, rueda sobre sus aristas y se asienta con el número que salió. No lo
   * mueve solo: devuelve `va`, que lo pone como va a los `s` milisegundos, y cuándo da cada golpe y con qué fuerza (para el sonido).
   * `sube`: lo alto del brinco (0: va rodando por el piso). `gira`: cuántas vueltas rueda. Con los mismos puntos sale siempre igual.
   */
  lanza(v: number, de: Vector3, tramos: { a: Vector3; ms: number; sube?: number; gira?: number }[], giro = 0.3, asienta = 150): { dura: number; golpes: [ms: number, fuerza: number][]; va: (s: number) => void } {
    const ejes: Vector3[] = [], qs: Quaternion[] = [], q = new Quaternion(), m = new Matrix4(), rueda = tramos.reduce((s, x) => s + x.ms, 0);
    tramos.forEach((x, i) => {
      const b = i ? tramos[i - 1].a : de, eje = new Vector3(x.a.z - b.z, 0, b.x - x.a.x);
      ejes.push(eje.lengthSq() > 1e-4 ? eje.normalize() : (ejes[i - 1] ?? new Vector3(1, 0, 0)));
    });
    // se cuenta al revés desde la cara que salió: así cada tramo termina justo como empieza el que sigue
    for (let i = tramos.length - 1, fin = this.cara(v, giro); i >= 0; i--) {
      qs[i] = fin;
      fin = new Quaternion().setFromAxisAngle(ejes[i], -(tramos[i].gira ?? 0) * Math.PI * 2).multiply(fin);
    }
    const pon = (x: number, y: number, z: number, i: number, falta: number) => {
      this.obj.quaternion.copy(q.setFromAxisAngle(ejes[i], -falta)).multiply(qs[i]);
      // apoyado en la arista o en la esquina que le toque, sin hundirse
      const e = m.makeRotationFromQuaternion(this.obj.quaternion).elements;
      this.obj.position.set(x, y + this.lado * (0.37 * (Math.abs(e[1]) + Math.abs(e[5]) + Math.abs(e[9])) + 0.13), z);
    };
    let t = 0;
    const golpes = tramos.flatMap((x, i): [number, number][] => ((t += x.ms), x.sube ? [[t, i ? Math.min(1, 0.35 + x.sube / this.lado / 1.6) : 1]] : []));
    return {
      dura: rueda + asienta, golpes,
      va: (s) => {
        this.obj.visible = true;
        if (s >= rueda) {
          // un bamboleo corto y se queda
          const k = Math.min(1, (s - rueda) / asienta), { a } = tramos[tramos.length - 1];
          if (k >= 1) return this.deja(v, a, giro);
          return pon(a.x, a.y, a.z, tramos.length - 1, -0.13 * Math.sin(k * Math.PI * 2.5) * (1 - k) ** 1.5);
        }
        let i = 0;
        while (s >= tramos[i].ms) s -= tramos[i++].ms;
        const { a, ms, sube = 0, gira = 0 } = tramos[i], b = i ? tramos[i - 1].a : de, u = s / ms, w = sube ? u : 1 - (1 - u) ** 1.7;
        pon(b.x + (a.x - b.x) * w, b.y + (a.y - b.y) * w + 4 * sube * u * (1 - u), b.z + (a.z - b.z) * w, i, (1 - w) * gira * Math.PI * 2);
      },
    };
  }
}
