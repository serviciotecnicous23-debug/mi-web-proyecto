/**
 * Los trozos de una piedra que se rompe de verdad: la misma forma partida en pedazos (mesa3d/pedazos.ts), que salen volando con peso,
 * dan vueltas, rebotan en la mesa y se quedan un momento antes de irse. Cada pedazo es una sola malla con muchas copias, así que
 * romper veinte piedras de un grito cuesta lo mismo que romper una.
 */
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3, type Group, type Material } from "three";
import { tine, type Pedazo } from "@/games/mesa3d/pedazos";

const M = new Matrix4(), Q = new Quaternion(), S = new Vector3(), C = new Color(), NADA = new Matrix4().makeScale(0, 0, 0);
const azar = (a: number, b: number) => a + Math.random() * (b - a);
type Trozo = { j: number; k: number; p: Vector3; v: Vector3; q: Quaternion; eje: Vector3; va: number; t: number; r: number };

export class Trozos {
  private m: InstancedMesh[];
  private vivos: Trozo[] = [];
  private sigue = 0;
  /** `cabe`: cuántas piedras rotas caben a la vez. `dura`: lo que tardan en irse, en segundos. */
  constructor(donde: Group, private de: Pedazo[], material: Material, private cabe = 26, private suelo = 0, private dura = 1.25) {
    this.m = de.map((d) => {
      const m = new InstancedMesh(tine(d, [1.25, 1.2, 1.12]), [material, material], cabe);
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      m.visible = false;
      for (let i = 0; i < cabe; i++) m.setMatrixAt(i, NADA), m.setColorAt(i, C.set("#fff"));
      donde.add(m);
      return m;
    });
  }
  /** Enseña una copia vacía, para que el teléfono prepare el dibujo antes de que haga falta. */
  prepara(si: boolean) {
    for (const m of this.m) m.visible = si || this.activos;
  }
  get activos() {
    return this.vivos.length > 0;
  }
  /** Rompe la piedra que estaba en `x, y, z`. `vx, vz`: hacia dónde la empujó el golpe. */
  rompe(x: number, y: number, z: number, color: string, { vx = 0, vz = 0, sube = 4.2, abre = 2.4 } = {}) {
    const k = this.sigue++ % this.cabe;
    this.vivos = this.vivos.filter((t) => t.k !== k);
    this.de.forEach((d, j) => {
      const p = new Vector3(x + d.c.x, y + d.c.y, z + d.c.z), l = Math.hypot(d.c.x, d.c.z) || 1;
      this.vivos.push({
        j, k, p, q: new Quaternion(), r: d.r * 0.55,
        v: new Vector3(vx * azar(0.5, 1.1) + (d.c.x / l) * abre * azar(0.5, 1.2), sube * azar(0.55, 1.15), vz * azar(0.5, 1.1) + (d.c.z / l) * abre * azar(0.4, 1)),
        eje: new Vector3(azar(-1, 1), azar(-0.5, 0.5), azar(-1, 1)).normalize(), va: azar(5, 13), t: this.dura * azar(0.8, 1.15),
      });
      this.m[j].setColorAt(k, C.set(color).multiplyScalar(azar(0.86, 1.1)));
      this.m[j].instanceColor!.needsUpdate = true;
      this.m[j].visible = true;
    });
  }
  avanza(dt: number) {
    if (!this.vivos.length) return;
    const h = Math.min(dt, 0.04);
    this.vivos = this.vivos.filter((t) => {
      const m = this.m[t.j];
      if ((t.t -= dt) <= 0) return m.setMatrixAt(t.k, NADA), false;
      t.v.y -= 19 * h;
      t.p.addScaledVector(t.v, h);
      if (t.p.y < this.suelo + t.r && t.v.y < 0) {
        t.p.y = this.suelo + t.r;
        const f = -t.v.y;
        // rebota una o dos veces; después raspa y se queda
        t.v.set(t.v.x * 0.62, f > 1.1 ? f * 0.34 : 0, t.v.z * 0.62);
        t.va *= f > 1.1 ? 0.55 : 0.3;
      }
      Q.setFromAxisAngle(t.eje, t.va * h);
      t.q.premultiply(Q);
      m.setMatrixAt(t.k, M.compose(t.p, t.q, S.setScalar(Math.min(1, t.t * 4.5))));
      return true;
    });
    for (const m of this.m) m.instanceMatrix.needsUpdate = true;
    if (!this.vivos.length) for (const m of this.m) m.visible = false;
  }
  suelta() {
    for (const m of this.m) m.geometry.dispose(), m.dispose();
  }
}
