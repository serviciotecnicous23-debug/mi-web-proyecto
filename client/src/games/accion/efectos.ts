/**
 * Lo que salta y brilla en los juegos de acción: los pedazos de piedra, el polvo con luz y la estela de lo que corre. Cada uno es
 * una sola malla con muchas copias, que se reparten por turno: así el teléfono no se cansa.
 */
import { AddEquation, AdditiveBlending, CanvasTexture, Color, CustomBlending, IcosahedronGeometry, InstancedMesh, Matrix4, MeshBasicMaterial, MeshStandardMaterial, OneFactor, PlaneGeometry, Quaternion, SrcAlphaFactor, Vector3, ZeroFactor, type Group, type Texture } from "three";
import { redondel } from "@/games/mesa3d/materiales";

const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), C = new Color();
const NADA = new Matrix4().makeScale(0, 0, 0);
const azar = (a: number, b: number) => a + Math.random() * (b - a);

/** Un aro de luz, para las ondas que corren por la mesa (se pone en unas `Luces`). */
export function aroDeLuz(): Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!, g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  [[0, 0], [0.72, 0], [0.86, 0.22], [0.94, 1], [0.975, 0.5], [1, 0]].forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`));
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}

/** Los pedazos de una piedra rota: saltan, giran, rebotan una vez y se achican. */
export class Cascajo {
  private m: InstancedMesh;
  private p: { x: number; y: number; z: number; vx: number; vy: number; vz: number; eje: Vector3; a: number; va: number; t: number; s: number }[] = [];
  private sigue = 0;
  activos = false;
  constructor(donde: Group, private n = 150, private suelo = 0.06) {
    const g = new IcosahedronGeometry(1, 0), a = g.getAttribute("position");
    for (let i = 0; i < a.count; i++) {
      const k = 0.72 + 0.5 * Math.abs(Math.sin(a.getX(i) * 7.1 + a.getY(i) * 3.7 + a.getZ(i) * 5.3));
      a.setXYZ(i, a.getX(i) * k, a.getY(i) * k * 0.8, a.getZ(i) * k);
    }
    g.computeVertexNormals();
    this.m = new InstancedMesh(g, new MeshStandardMaterial({ roughness: 0.82, flatShading: true }), n);
    this.m.frustumCulled = false;
    for (let i = 0; i < n; i++) {
      this.p.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, eje: new Vector3(0, 1, 0), a: 0, va: 0, t: 0, s: 0 });
      this.m.setMatrixAt(i, NADA);
      this.m.setColorAt(i, C.set("#fff"));
    }
    donde.add(this.m);
  }
  salta(x: number, y: number, z: number, color: string, cuantos: number, { fuerza = 1, ancho = 0.5, tam = 1, vx = 0, vz = 0 } = {}) {
    for (let k = 0; k < cuantos; k++) {
      const i = this.sigue, p = this.p[i];
      this.sigue = (this.sigue + 1) % this.n;
      Object.assign(p, { x: x + azar(-ancho, ancho), y: y + azar(0, 0.25), z: z + azar(-0.22, 0.22), vx: azar(-2.4, 2.4) * fuerza + vx, vy: azar(2.4, 6.4) * fuerza, vz: azar(-2, 2.8) * fuerza + vz, a: azar(0, 6), va: azar(-12, 12), t: azar(0.75, 1.25), s: azar(0.05, 0.15) * tam });
      p.eje.set(azar(-1, 1), azar(-1, 1), azar(-1, 1)).normalize();
      this.m.setColorAt(i, C.set(color).multiplyScalar(azar(0.72, 1.12)));
    }
    this.m.instanceColor!.needsUpdate = true;
    this.activos = true;
  }
  avanza(dt: number) {
    if (!this.activos) return;
    this.activos = false;
    this.p.forEach((p, i) => {
      if (p.t <= 0) return;
      p.t -= dt;
      this.activos = true;
      if (p.t <= 0) return this.m.setMatrixAt(i, NADA);
      p.vy -= 17 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.a += p.va * dt;
      if (p.y < this.suelo && p.vy < 0) (p.y = this.suelo), (p.vy *= -0.3), (p.vx *= 0.5), (p.vz *= 0.5), (p.va *= 0.4);
      const s = p.s * Math.min(1, p.t * 3.2);
      this.m.setMatrixAt(i, M.compose(P.set(p.x, p.y, p.z), Q.setFromAxisAngle(p.eje, p.a), S.setScalar(s)));
    });
    this.m.instanceMatrix.needsUpdate = true;
  }
  suelta() {
    (this.m.material as MeshStandardMaterial).dispose();
    this.m.dispose();
  }
}

/** Luz que se suma sin tocar la transparencia: así también brilla sobre el fondo de la página, donde la mesa no dibuja nada (si no, sale una sombra negra). */
const SUMA = { blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor } as const;
/** Manchas de luz acostadas sobre la mesa: polvo dorado, chispas, anillos y la estela de las piedras. */
export class Luces {
  private m: InstancedMesh;
  private foto: Texture;
  private p: { x: number; y: number; z: number; vx: number; vz: number; t: number; de: number; a: number; b: number; c: Color }[] = [];
  private sigue = 0;
  private quedan = 0;
  constructor(donde: Group, private n = 120, foto: Texture | null = null) {
    this.foto = foto ?? redondel("rgba(255,255,255,1)", "rgba(255,255,255,0)");
    this.m = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: this.foto, transparent: true, ...SUMA, depthWrite: false, toneMapped: false }), n);
    this.m.frustumCulled = false;
    this.m.renderOrder = 5;
    for (let i = 0; i < n; i++) {
      this.p.push({ x: 0, y: 0, z: 0, vx: 0, vz: 0, t: 0, de: 1, a: 0, b: 0, c: new Color() });
      this.m.setMatrixAt(i, NADA);
      this.m.setColorAt(i, C.set("#000"));
    }
    donde.add(this.m);
  }
  /** Una mancha que va del tamaño `a` al `b` en `dura` segundos, y se apaga. */
  pon(x: number, y: number, z: number, color: string, { a = 0.3, b = 1, dura = 0.4, vx = 0, vz = 0, fuerza = 1 } = {}) {
    const p = this.p[this.sigue];
    this.sigue = (this.sigue + 1) % this.n;
    if (p.t <= 0) this.quedan++;
    Object.assign(p, { x, y, z, vx, vz, t: dura, de: dura, a, b });
    p.c.set(color).multiplyScalar(fuerza);
  }
  chispas(x: number, y: number, z: number, color: string, cuantas: number, v = 3) {
    for (let i = 0; i < cuantas; i++) {
      const g = azar(0, Math.PI * 2), r = azar(0.3, 1) * v;
      this.pon(x, y, z, color, { a: azar(0.12, 0.26), b: 0.02, dura: azar(0.25, 0.6), vx: Math.cos(g) * r, vz: Math.sin(g) * r });
    }
  }
  get activas() {
    return this.quedan > 0;
  }
  avanza(dt: number) {
    if (!this.quedan) return;
    this.p.forEach((p, i) => {
      if (p.t <= 0) return;
      p.t -= dt;
      if (p.t <= 0) {
        this.quedan--;
        return this.m.setMatrixAt(i, NADA);
      }
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.vx *= 1 - 2.4 * dt;
      p.vz *= 1 - 2.4 * dt;
      const k = 1 - p.t / p.de;
      this.m.setMatrixAt(i, M.makeScale(p.a + (p.b - p.a) * k, 1, p.a + (p.b - p.a) * k).setPosition(p.x, p.y, p.z));
      this.m.setColorAt(i, C.copy(p.c).multiplyScalar((1 - k) * (1 - k)));
    });
    this.m.instanceMatrix.needsUpdate = true;
    this.m.instanceColor!.needsUpdate = true;
  }
  suelta() {
    (this.m.material as MeshBasicMaterial).dispose();
    this.foto.dispose();
    this.m.dispose();
  }
}

/** La estela de algo que corre: guarda por dónde pasó y lo pinta cada vez más chico y más apagado. */
export class Estelas {
  private m: InstancedMesh;
  private foto = redondel("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  private pasos = new WeakMap<object, { x: number; z: number }[]>();
  constructor(donde: Group, private cosas = 6, private largo = 14, private cada = 0.2) {
    this.m = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: this.foto, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false }), cosas * largo);
    this.m.frustumCulled = false;
    this.m.renderOrder = 4;
    for (let i = 0; i < cosas * largo; i++) this.m.setColorAt(i, C.set("#000"));
    donde.add(this.m);
  }
  pinta(l: { de: object; x: number; z: number }[], y: number, color: string, ancho: number, fuerza = 0.55) {
    let i = 0;
    for (const c of l.slice(0, this.cosas)) {
      let p = this.pasos.get(c.de);
      if (!p) this.pasos.set(c.de, (p = []));
      // siempre a la misma distancia, aunque el teléfono se salte cuadros
      if (!p.length || Math.hypot(p[0].x - c.x, p[0].z - c.z) > 4) p.splice(0, p.length, { x: c.x, z: c.z });
      for (let u = p[0], d = Math.hypot(c.x - u.x, c.z - u.z); d > this.cada; u = p[0], d -= this.cada) p.unshift({ x: u.x + ((c.x - u.x) * this.cada) / d, z: u.z + ((c.z - u.z) * this.cada) / d });
      if (p.length > this.largo) p.length = this.largo;
      p.forEach((q, k) => {
        const f = 1 - (k + 0.5) / this.largo, s = ancho * (0.35 + 0.65 * f);
        this.m.setMatrixAt(i, M.makeScale(s, 1, s).setPosition(q.x, y, q.z));
        this.m.setColorAt(i++, C.set(color).multiplyScalar(f * f * fuerza));
      });
    }
    for (let k = i; k < this.cosas * this.largo; k++) this.m.setMatrixAt(k, NADA);
    this.m.instanceMatrix.needsUpdate = true;
    this.m.instanceColor!.needsUpdate = true;
  }
  suelta() {
    (this.m.material as MeshBasicMaterial).dispose();
    this.foto.dispose();
    this.m.dispose();
  }
}
