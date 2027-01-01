/** Una persona con su esqueleto en los juegos de acción: quien lleva la lámpara, un vecino que sale a ver o quien corre a pie. */
import { Mesh, Vector3, type Group, type ShaderMaterial } from "three";
import { armarHuesos, enPuno } from "../templo/three/esqueleto";
import { materialGente, tenir, uniformesFigura, type Modelo, type Prenda } from "../templo/three/gente";
import { computePose, newRig, type PoseOut } from "../templo/three/pose";

const MANO = new Float32Array(16);
export class Persona {
  readonly rig = newRig(0, 0, 1);
  private u = uniformesFigura();
  private malla: Mesh | null = null;
  private m: Modelo | null = null;
  /** Dónde queda la mano derecha, desde los pies. */
  readonly mano = new Vector3();
  constructor(private mundo: Group, private orden: number) {}
  get lista() {
    return !!this.m;
  }
  viste(m: Modelo, deLejos = false) {
    if (this.m === m) return;
    if (this.malla) {
      this.mundo.remove(this.malla);
      (this.malla.material as ShaderMaterial).dispose();
    }
    this.m = m;
    for (const x of ["tunica", "manto", "cabeza", "piel", "pelo", "cinto", "pies"] as const) tenir(m, this.u, x, null);
    this.malla = new Mesh(deLejos ? m.lejos : m.todo, materialGente(m, "figura", this.u as unknown as Record<string, { value: unknown }>));
    this.malla.frustumCulled = false;
    this.malla.renderOrder = this.orden;
    this.mundo.add(this.malla);
  }
  ver(si: boolean) {
    if (this.malla) this.malla.visible = si;
  }
  /** Tiñe sus prendas (se llama después de `viste`). */
  tine(c: Partial<Record<Prenda, string>>) {
    if (this.m) for (const [k, hex] of Object.entries(c)) tenir(this.m, this.u, k as Prenda, hex);
  }
  /** Su postura de ahora. Con `lampara`, el brazo derecho va en alto y mira hacia arriba; `retoca` cambia los ángulos que haga falta. */
  posa(lampara: boolean, retoca?: (p: PoseOut) => void) {
    const r = this.rig, p = computePose(r);
    if (!this.m || !this.malla) return;
    p.dobla = this.m.dobla ?? 0.238;
    retoca?.(p);
    if (lampara) {
      const s = Math.sin(r.phase * 2) * 0.05 * r.moving;
      p.armR = -2.72 + s;
      p.outR = 0.1;
      p.codoR = 0.42 - s;
      p.dentroR = 0.2;
      p.punoR = 0.95;
      p.cabX -= 0.34 * (1 - 0.5 * r.moving);
    }
    armarHuesos(p, this.u.uHuesos.value);
    this.u.uTela.value.set(p.telaX, p.telaZ, p.telaGiro, 0);
    if (lampara) {
      enPuno(this.u.uHuesos.value, 1, p.armR, p.outR, MANO);
      const c = Math.cos(r.yaw), s = Math.sin(r.yaw);
      this.mano.set(c * MANO[12] + s * MANO[14], MANO[13], c * MANO[14] - s * MANO[12]).multiplyScalar(r.scale);
    }
    this.malla.position.set(r.x, r.y, r.z);
    this.malla.rotation.y = r.yaw;
    this.malla.scale.setScalar(r.scale);
  }
  suelta() {
    if (this.malla) (this.malla.material as ShaderMaterial).dispose();
  }
}
