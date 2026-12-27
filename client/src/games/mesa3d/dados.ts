/** El dado de marfil: seis caras con sus puntos, que rueda, rebota y se queda con el número que salió. */
import { CircleGeometry, Euler, Group, Mesh, Quaternion, Vector3, type BufferGeometry } from "three";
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
}
