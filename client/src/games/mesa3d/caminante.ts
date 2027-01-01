/**
 * La gente que hace de ficha en los tableros («Jubileo» y los que la pidan): sale de los mismos modelos del templo
 * (docs/arte-de-los-juegos.md), con su esqueleto y sus gestos. Quien arma la mesa mueve `rig` y llama a `mira()` en cada cuadro.
 */
import { CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, RingGeometry, type BufferGeometry } from "three";
import { armarHuesos } from "../templo/three/esqueleto";
import type { Figura } from "@shared/mesa/figuras";
import { materialGente, pedirGente, tenir, uniformesFigura, type Modelo } from "../templo/three/gente";
import { computePose, newRig, type Pose, type PoseOut, type Rig } from "../templo/three/pose";

export type Molde = { disco: BufferGeometry; aro: BufferGeometry };
/** La ficha donde se paran y el aro que late cuando les toca (uno para todos). */
export const moldeCaminante = (): Molde => ({ disco: new CylinderGeometry(0.21, 0.245, 0.07, 28), aro: new RingGeometry(0.25, 0.4, 40).rotateX(-Math.PI / 2) });

/** Una persona que camina por un tablero, con la túnica de su color y parada sobre una ficha. Su postura la lleva `rig` (templo/three/pose.ts). */
export class Caminante {
  readonly obj = new Group();
  readonly rig: Rig = newRig(0, 0, 1.42);
  private u = uniformesFigura();
  private m: Modelo | null = null;
  private cuerpo = new Group();
  readonly aro: Mesh;
  readonly disco: Mesh;
  /** Lo que le falta al gesto que está haciendo (celebrar, asustarse…). */
  gesto = 0;
  /** Cuánto se inclina el cuerpo entero sobre sus pies (trepando por una escalera, resbalando). */
  ladeo = 0;
  /** Un retoque a la postura de cada cuadro, para lo que no está entre los gestos de siempre (trepar, deslizarse). */
  ajuste: ((p: PoseOut) => void) | null = null;
  constructor(quien: Figura, color: string, molde: Molde, sombra: Mesh, alLlegar: () => void, tam = 1.42) {
    this.rig.scale = tam;
    this.disco = new Mesh(molde.disco, new MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.35 }));
    this.aro = new Mesh(molde.aro, new MeshBasicMaterial({ color: "#fff3cf", transparent: true, opacity: 0, depthWrite: false }));
    this.disco.position.y = 0.035;
    this.aro.position.y = 0.012;
    this.disco.castShadow = true;
    this.obj.add(this.disco, this.aro, sombra, this.cuerpo);
    void pedirGente(quien.de).then((m) => {
      if (!m) return;
      this.m = m;
      for (const x of ["tunica", "manto", "cabeza", "piel", "pelo", "cinto", "pies"] as const) tenir(m, this.u, x, null);
      tenir(m, this.u, "tunica", color);
      tenir(m, this.u, "manto", color);
      tenir(m, this.u, "cabeza", quien.tocado);
      tenir(m, this.u, "piel", quien.piel);
      tenir(m, this.u, "pelo", quien.pelo);
      const x = new Mesh(m.todo, materialGente(m, "figura", this.u as unknown as Record<string, { value: unknown }>));
      x.frustumCulled = false;
      this.cuerpo.add(x);
      this.mira();
      alLlegar();
    });
  }
  mira() {
    const r = this.rig;
    this.obj.position.set(r.x, r.y, r.z);
    this.cuerpo.rotation.set(this.ladeo, r.yaw, 0, "YXZ");
    this.cuerpo.position.y = 0.07;
    this.cuerpo.scale.setScalar(r.scale);
    if (!this.m) return;
    const p = computePose(r);
    p.dobla = this.m.dobla ?? 0.238;
    this.ajuste?.(p);
    armarHuesos(p, this.u.uHuesos.value);
    this.u.uTela.value.set(p.telaX, p.telaZ, p.telaGiro, 0);
  }
  haz(pose: Pose, ms: number) {
    this.rig.pose = pose;
    this.gesto = ms;
  }
}
