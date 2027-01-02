/**
 * El final de «Las murallas de Jericó»: el marco del tablero es la muralla de la ciudad, y al séptimo día «el muro se derrumbó» (Josué
 * 6:20). Las piedras del marco se marcan, y desde arriba hacia los dos lados se van viniendo abajo por tramos, hacia afuera, hasta que
 * solo queda en pie la casa de Rahab. Cada piedra sabe de antemano dónde va a quedar, así siempre cae bien apoyada.
 */
import { Color, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Quaternion, ShadowMaterial, Vector3, type Group, type Material } from "three";
import { TAB } from "@shared/arcade/jerico";
import { losa, reparte } from "@/games/mesa3d/geometria";

const ALTO = 0.75, GRUESO = 0.65, LARGO = 1.1, TECHO = 0.66, SUELO = -0.9;
const M = new Matrix4(), Q = new Quaternion(), Q2 = new Quaternion(), P = new Vector3(), S = new Vector3(), C = new Color(), Y = new Vector3(0, 1, 0);
/** Un número fijo de 0 a 1 para cada piedra: el derrumbe se ve igual en todos los teléfonos. */
const suyo = (i: number, k: number) => {
  const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453;
  return x - Math.floor(x);
};
type Piedra = { a: Vector3; b: Vector3; q: Quaternion; eje: Vector3; ang: number; tuerce: number; en: number; dura: number; esc: Vector3; cayo: boolean };
/** Lo que tarda el derrumbe en dar la vuelta, en segundos. */
export const DERRUMBE = 1.9;

export class Murallas {
  private m: InstancedMesh;
  private sombra: Mesh;
  private p: Piedra[] = [];
  constructor(donde: Group, material: Material, bajo: number) {
    // las cuatro paredes: dónde va cada piedra, hacia dónde cae y a qué distancia está de lo más alto del muro
    const arriba = TAB.arriba, medio = 5.325, camino = 5 + (bajo + 0.8 - arriba + 0.8) + 5;
    const pon = (x: number, z: number, nx: number, nz: number, largo: number, grueso: number, lejos: number) => {
      for (const h of [0, 1]) {
        const i = this.p.length, r = (k: number) => suyo(i, k), de90 = h ? (r(1) < 0.5 ? 2 : 3) : 1, echada = de90 % 2 ? grueso : ALTO;
        const a = new Vector3(x, TECHO - ALTO * (h ? 1 : 2), z);
        const fuera = 0.85 + r(2) * 0.95 + h * 0.6, al = (r(3) - 0.5) * 0.9;
        this.p.push({
          a: a.clone().setY(a.y + ALTO / 2), b: new Vector3(x + nx * fuera + Math.abs(nz) * al, SUELO + echada / 2, z + nz * fuera + Math.abs(nx) * al),
          q: new Quaternion().setFromAxisAngle(Y, nx ? Math.PI / 2 : 0), eje: new Vector3(nz, 0, -nx), ang: (de90 * Math.PI) / 2, tuerce: (r(4) - 0.5) * 0.9,
          en: (lejos / camino) * (DERRUMBE - 0.6) + (h ? 0 : 0.07) + r(5) * 0.06, dura: 0.5 + r(6) * 0.14 + h * 0.08, esc: new Vector3(largo / LARGO, 1, grueso / GRUESO), cayo: false,
        });
      }
    };
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * (10 / 9);
      pon(x, arriba - 0.4, 0, -1, 10 / 9, 0.8, Math.abs(x));
      pon(x, bajo + 0.4, 0, 1, 10 / 9, 0.8, camino - Math.abs(x));
    }
    const de = arriba - 0.8, hasta = bajo + 0.8, n = 18, paso = (hasta - de) / n;
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) pon(s * medio, de + (i + 0.5) * paso, s, 0, paso, GRUESO, 5 + (i + 0.5) * paso);
    this.m = new InstancedMesh(reparte(losa(LARGO, GRUESO, ALTO, { esquina: 0.07, canto: 0.045, y: ALTO / 2 }), 2.4), material, this.p.length);
    this.m.geometry.setAttribute("aDes", new InstancedBufferAttribute(new Float32Array(this.p.length * 2).map((_, i) => suyo(i, 9)), 2));
    this.m.castShadow = this.m.receiveShadow = true;
    this.m.frustumCulled = false;
    this.p.forEach((_, i) => this.m.setColorAt(i, C.setHSL(0.1 + suyo(i, 8) * 0.02, 0.1 + suyo(i, 11) * 0.22, 0.72 + suyo(i, 7) * 0.24)));
    // la arena donde quedan: solo se ve la sombra
    this.sombra = new Mesh(new PlaneGeometry(26, 34).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.42 }));
    this.sombra.position.set(0, SUELO, 0.5);
    this.sombra.receiveShadow = true;
    this.m.visible = this.sombra.visible = false;
    donde.add(this.m, this.sombra);
  }
  /** Las piedras en el segundo `s` del derrumbe (menos de 0: todavía en pie, temblando con `tiembla`). Avisa dónde va cayendo cada una. */
  pinta(s: number, tiembla: number, cae: (en: Vector3) => void) {
    this.m.visible = this.sombra.visible = true;
    this.p.forEach((x, i) => {
      const t = s - x.en, k = Math.min(1, Math.max(0, t / x.dura)), despues = t - x.dura;
      if (k >= 1 && !x.cayo) (x.cayo = true), cae(x.b);
      Q.copy(x.q);
      if (k <= 0) P.copy(x.a), tiembla && P.add(S.set(Math.sin(s * 71 + i * 2.1), Math.sin(s * 83 + i) * 0.5, Math.sin(s * 67 + i * 3.3)).multiplyScalar(tiembla * 0.035));
      else {
        // se asoma, se vuelca hacia afuera y rebota un poco al llegar
        P.lerpVectors(x.a, x.b, k).setY(x.a.y + (x.b.y - x.a.y) * k * k + Math.sin(k * Math.PI) * 0.3 + (despues > 0 && despues < 0.24 ? Math.sin((despues / 0.24) * Math.PI) * 0.13 : 0));
        Q.premultiply(Q2.setFromAxisAngle(x.eje, x.ang * k ** 1.25)).premultiply(Q2.setFromAxisAngle(Y, x.tuerce * k));
      }
      this.m.setMatrixAt(i, M.compose(P, Q, x.esc));
    });
    this.m.instanceMatrix.needsUpdate = true;
  }
  /** Para preparar el dibujo antes de que haga falta. */
  prepara(si: boolean) {
    this.m.visible = this.sombra.visible = si;
  }
  suelta() {
    this.m.geometry.dispose();
    this.m.dispose();
    this.sombra.geometry.dispose();
    (this.sombra.material as ShadowMaterial).dispose();
  }
}
