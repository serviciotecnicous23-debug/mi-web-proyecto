/**
 * Las serpientes de «Las escaleras de Jacob» en 3D: un cuerpo de escamas que baja por los escalones haciendo eses, con el cuello
 * levantado y la cabeza que mira a quien pasa cerca. Van todas en una sola malla: en cada cuadro se vuelve a calcular por dónde
 * va el cuerpo, así ondula de verdad cuando alguien se resbala por encima.
 */
import { BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, SphereGeometry, TubeGeometry, Vector3, type Texture } from "three";
import type { Atajo } from "@shared/mesa/escaleras";
import { junta, mueve, pinta } from "./geometria";

/** Dónde queda el medio de una casilla y qué tan alto está el suelo (con los cantos suavizados) en cada `z`. */
export type Suelo = { centro: (c: number) => Vector3; cuesta: (z: number) => number };

/** Puntos alrededor de cada anillo del cuerpo, anillos del cuello y cuántos anillos por unidad de largo. */
const M = 12, CUELLO = 18, FINO = 13;
const ARRIBA = new Vector3(0, 1, 0);
const COLORES = ["#4f9a2e", "#cf6a1e", "#7d4fc4", "#1f8fb8", "#c23a2a", "#6a8f1f", "#b97a1c", "#1f8a72"];
const BANDAS = ["#1d4a14", "#5a1f08", "#2c1560", "#0b3a58", "#5c0f0c", "#2b3a08", "#4f2b08", "#073f38"];
const VIENTRE = new Color("#f4e6bb");
const entre = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const curva = (a: number, b: number, x: number) => {
  const k = entre((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};

export class Serpiente {
  /** Hacia dónde sale el cuerpo, su costado y hacia dónde mira la cabeza. */
  private rumbo: Vector3;
  private lado: Vector3;
  private frente: Vector3;
  private casa: Vector3;
  private base: Vector3;
  private cola: Vector3;
  private medias: number;
  private amplia: number;
  private gordo: number;
  readonly largo: number;
  readonly anillos: number;
  /** Por dónde va la ondulación (vuelve a su lugar cada vuelta entera) y hacia dónde gira la cabeza. */
  fase = 0;
  mira = 0;
  /** Lo que se levanta o se agacha la cabeza, y cuánto saca la lengua. */
  alza = 0;
  saca = 0;
  readonly cabeza = new Group();
  private lengua: Mesh;
  private ejes: Float32Array;
  constructor(readonly x: Atajo, readonly cual: number, private suelo: Suelo, /** Su primer punto en la malla de todas. */ readonly i0: number, piel: MeshStandardMaterial, rojo: MeshStandardMaterial) {
    const c = suelo.centro(x.de), q = suelo.centro(x.a), d = q.clone().sub(c).setY(0);
    this.casa = c;
    this.rumbo = d.clone().normalize();
    this.lado = new Vector3(-this.rumbo.z, 0, this.rumbo.x);
    this.frente = this.rumbo.clone().multiplyScalar(0.4).add(new Vector3(0, 0, 1)).normalize();
    this.base = c.clone().addScaledVector(this.frente, -0.1);
    this.cola = q.clone().addScaledVector(this.rumbo, 0.16);
    this.largo = Math.hypot(this.cola.x - this.base.x, this.cola.z - this.base.z);
    this.medias = Math.max(2, Math.round(this.largo / 1.1));
    this.amplia = Math.min(0.36, (this.largo / this.medias) * 0.3);
    this.gordo = 0.135 + 0.0065 * this.largo;
    this.anillos = CUELLO + Math.round(this.largo * 1.25 * FINO);
    this.ejes = new Float32Array(this.anillos * 3);
    const o = new Mesh(cabezaDe(cual), piel);
    o.castShadow = true;
    this.lengua = new Mesh(lengua(), rojo);
    this.lengua.position.set(0, -0.045, 0.24);
    this.cabeza.add(o, this.lengua);
    this.cabeza.scale.setScalar(0.82 + this.gordo * 1.6);
  }
  private radio(t: number) {
    return this.gordo * (0.84 + 0.16 * curva(0, 0.22, t)) * (1 - t * 0.985) ** 0.58;
  }
  /** El medio del cuerpo en `t` (0: donde nace el cuello, 1: la punta de la cola). */
  private medio(t: number, v: Vector3) {
    const w = this.amplia * curva(0, 0.14, t) * (1 - 0.55 * curva(0.82, 1, t)) * Math.sin(this.medias * Math.PI * t + this.fase);
    v.lerpVectors(this.base, this.cola, t).addScaledVector(this.lado, w);
    return v.setY(this.suelo.cuesta(v.z) + this.radio(t) * 0.95 + 0.004);
  }
  /** Encima del lomo: dónde va quien se resbala, hacia dónde mira y cuánto cae ahí. */
  lomo(t: number) {
    const p = this.medio(t, new Vector3()), a = this.medio(Math.max(0, t - 0.03), new Vector3()), b = this.medio(Math.min(1, t + 0.03), new Vector3());
    return { p: p.setY(p.y + this.radio(t) * 0.8), yaw: Math.atan2(b.x - a.x, b.z - a.z), cae: Math.atan2(a.y - b.y, Math.hypot(b.x - a.x, b.z - a.z)) };
  }
  /** Puntos por donde pasa el cuerpo (para tocarla, y para que nadie se pare encima). */
  pasa = (n: number) => Array.from({ length: n + 1 }, (_, i) => this.medio(i / n, new Vector3()));
  get arriba() {
    return this.casa.clone().setY(this.casa.y + 0.62);
  }

  /** Vuelve a escribir su pedazo de la malla. */
  escribe(P: Float32Array, N: Float32Array) {
    const E = this.ejes, R = this.anillos, v = new Vector3(), g = Math.sin(this.mira) * 0.2;
    for (let i = CUELLO; i < R; i++) this.medio((i - CUELLO) / (R - 1 - CUELLO), v).toArray(E, i * 3);
    // el cuello: nace atrás de la casilla, sube y se dobla hacia adelante
    const en = (f: number, y: number, s = 0) => this.casa.clone().addScaledVector(this.frente, f).addScaledVector(this.lado0, s).setY(this.casa.y + y);
    const alto = 0.56 + this.alza, l = [en(0.24, alto + 0.02, g * 1.1), en(0.02, alto, g), en(-0.2, alto * 0.96, g * 0.75), en(-0.36, alto * 0.55, g * 0.3), en(-0.3, this.gordo * 1.05), new Vector3().fromArray(E, CUELLO * 3), new Vector3().fromArray(E, (CUELLO + 3) * 3)];
    for (let i = 0; i < CUELLO; i++) {
      const u = (i / CUELLO) * 4, k = Math.floor(u), s = u - k, [a, b, c, d] = [l[k], l[k + 1], l[k + 2], l[k + 3]];
      for (let j = 0; j < 3; j++) {
        const [p0, p1, p2, p3] = [a, b, c, d].map((q) => q.getComponent(j));
        E[i * 3 + j] = 0.5 * (2 * p1 + (p2 - p0) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s * s + (3 * p1 - p0 - 3 * p2 + p3) * s * s * s);
      }
    }
    // de la cola a la cabeza, el costado de cada anillo sale del anterior: así el cuello sube sin torcerse
    const T = new Vector3(), S = new Vector3(), A = new Vector3();
    for (let i = R - 1; i >= 0; i--) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(R - 1, i + 1) * 3;
      T.set(E[a] - E[b], E[a + 1] - E[b + 1], E[a + 2] - E[b + 2]).normalize();
      if (i >= CUELLO) S.crossVectors(ARRIBA, T).normalize();
      else S.addScaledVector(T, -S.dot(T)).normalize();
      A.crossVectors(T, S);
      // el cuello se dobla hacia adelante: da media vuelta sobre sí mismo para que el lomo siga quedando arriba
      const u = i / CUELLO, vuelta = Math.PI * curva(1, 0.3, u), r = i >= CUELLO ? this.radio((i - CUELLO) / (R - 1 - CUELLO)) : this.gordo * (0.66 + 0.18 * u);
      for (let j = 0; j <= M; j++) {
        const an = (j / M) * Math.PI * 2 + vuelta, c = Math.cos(an), s = Math.sin(an), o = (this.i0 + i * (M + 1) + j) * 3;
        // un poco más ancha que alta, como un cuerpo que pesa
        for (const [q, x, y, z] of [[P, E[i * 3], E[i * 3 + 1], E[i * 3 + 2]], [N, 0, 0, 0]] as const) {
          const m = q === P ? r : 1;
          q[o] = x + (S.x * s * 1.06 + A.x * c) * m;
          q[o + 1] = y + (S.y * s * 1.06 + A.y * c) * m;
          q[o + 2] = z + (S.z * s * 1.06 + A.z * c) * m;
        }
      }
    }
    this.cabeza.position.copy(l[1]).addScaledVector(this.frente, 0.03);
    this.cabeza.rotation.set(0.12 - this.alza * 0.9, Math.atan2(this.frente.x, this.frente.z) + this.mira, 0, "YXZ");
    this.lengua.scale.z = Math.max(0.001, this.saca);
    this.lengua.visible = this.saca > 0.02;
  }
  private get lado0() {
    return new Vector3(this.frente.z, 0, -this.frente.x);
  }
  /** Lo que no cambia: el color de cada punto, las escamas y cómo se unen los anillos. */
  viste(C: Float32Array, U: Float32Array, I: number[]) {
    const R = this.anillos, base = new Color(COLORES[this.cual % 8]), banda = new Color(BANDAS[this.cual % 8]), claro = base.clone().lerp(new Color("#ffe9a0"), 0.55), x = new Color(), cada = 0.56;
    for (let i = 0; i < R; i++) {
      const s = i / FINO, f = Math.abs(((s / cada) % 1) - 0.5) * 2;
      for (let j = 0; j <= M; j++) {
        const an = (j / M) * Math.PI * 2, lomo = Math.cos(an), o = this.i0 + i * (M + 1) + j;
        // las manchas del lomo, con su orilla clara, y el vientre de otro color
        const mancha = 0.78 - f * 1.15 + lomo * 0.42;
        x.copy(base).multiplyScalar(0.86 + 0.18 * lomo);
        if (mancha > 0.3) x.copy(mancha > 0.47 ? banda : claro);
        x.lerp(VIENTRE, curva(-0.25, -0.7, lomo) * 0.92);
        x.toArray(C, o * 3);
        U[o * 2] = s / 0.34;
        U[o * 2 + 1] = (j / M) * 5;
        if (i < R - 1 && j < M) I.push(o, o + 1, o + M + 1, o + 1, o + M + 2, o + M + 1);
      }
    }
  }
}

/** Todas juntas: una sola malla para los cuerpos, y cada cabeza aparte porque se mueve. */
export class Serpentario {
  readonly obj = new Group();
  readonly todas: Serpiente[];
  private g = new BufferGeometry();
  private P: Float32Array;
  private N: Float32Array;
  private escamas = escamas();
  private piel = new MeshStandardMaterial({ vertexColors: true, map: this.escamas, bumpMap: this.escamas, bumpScale: 1.6, roughness: 0.38, envMapIntensity: 1.15 });
  private lisa = new MeshStandardMaterial({ vertexColors: true, roughness: 0.3, envMapIntensity: 1.1 });
  private rojo = new MeshStandardMaterial({ color: "#e0362b", roughness: 0.5 });
  constructor(atajos: Atajo[], suelo: Suelo) {
    let n = 0;
    this.todas = atajos.map((x, k) => {
      const s = new Serpiente(x, k, suelo, n, this.lisa, this.rojo);
      n += s.anillos * (M + 1);
      return s;
    });
    const C = new Float32Array(n * 3), U = new Float32Array(n * 2), I: number[] = [];
    this.P = new Float32Array(n * 3);
    this.N = new Float32Array(n * 3);
    this.todas.forEach((s) => s.viste(C, U, I));
    this.g.setAttribute("position", new BufferAttribute(this.P, 3));
    this.g.setAttribute("normal", new BufferAttribute(this.N, 3));
    this.g.setAttribute("color", new BufferAttribute(C, 3));
    this.g.setAttribute("uv", new BufferAttribute(U, 2));
    this.g.setIndex(I);
    const o = new Mesh(this.g, this.piel);
    o.castShadow = o.receiveShadow = true;
    o.frustumCulled = false;
    this.obj.add(o, ...this.todas.map((s) => s.cabeza));
    this.mueve();
  }
  mueve(cuales = this.todas) {
    for (const s of cuales) s.escribe(this.P, this.N);
    this.g.getAttribute("position").needsUpdate = true;
    this.g.getAttribute("normal").needsUpdate = true;
  }
  suelta() {
    this.escamas.dispose();
    [this.piel, this.lisa, this.rojo].forEach((m) => m.dispose());
  }
}

/** La cabeza: un huevo aplastado con hocico, ojos grandes y una sonrisa. Más simpática que fiera: la ven niños. */
function cabezaDe(k: number): BufferGeometry {
  const base = new Color(COLORES[k % 8]), banda = new Color(BANDAS[k % 8]), x = new Color();
  const c = new SphereGeometry(1, 30, 22), p = c.getAttribute("position"), col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i), z = p.getZ(i), punta = z > 0 ? 1 - 0.3 * z * z : 1;
    x.copy(base);
    // la mancha de la frente y la quijada clara
    if (b > 0.5 && z < 0.35 && Math.abs(a) < 0.34 - z * 0.3) x.copy(banda);
    x.lerp(VIENTRE, curva(-0.12, -0.3, b));
    x.toArray(col, i * 3);
    p.setXYZ(i, a * 0.185 * punta, b * (b > 0 ? 0.135 : 0.105) * (z > 0 ? 1 - 0.16 * z : 1), z * 0.265 + 0.04);
  }
  c.computeVertexNormals();
  c.setAttribute("color", new BufferAttribute(col, 3));
  const g: BufferGeometry[] = [c];
  const parpado = `#${base.clone().multiplyScalar(0.72).getHexString()}`;
  for (const s of [-1, 1]) {
    g.push(pinta(mueve(new SphereGeometry(0.066, 20, 14), s * 0.108, 0.1, 0.115), "#fffdf2"));
    g.push(pinta(mueve(new SphereGeometry(0.037, 14, 10).scale(0.8, 1.1, 0.7), s * 0.117, 0.104, 0.166), "#140f0c"));
    g.push(pinta(mueve(new SphereGeometry(0.011, 8, 6), s * 0.107, 0.122, 0.188), "#ffffff"));
    g.push(pinta(mueve(new SphereGeometry(0.073, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42).rotateX(-0.42).rotateZ(s * -0.16), s * 0.107, 0.1, 0.11), parpado));
    g.push(pinta(mueve(new SphereGeometry(0.013, 8, 6), s * 0.045, 0.035, 0.286), "#2a1408"));
  }
  // la sonrisa: una raya finita que da la vuelta al hocico y sube en las comisuras
  const boca = Array.from({ length: 15 }, (_, i) => {
    const an = ((i - 7) / 7) * 1.35, s = Math.sin(an), z = Math.cos(an);
    return new Vector3(s * 0.186 * (1 - 0.3 * z * z), -0.03 + 0.045 * Math.abs(s) ** 3, z * 0.262 + 0.04);
  });
  g.push(pinta(new TubeGeometry(new CatmullRomCurve3(boca), 34, 0.0075, 6), "#3a1a0c"));
  return junta(...g);
}
function lengua(): BufferGeometry {
  const t = (x: number, z0: number, z1: number, a: number) => mueve(new CylinderGeometry(0.009, 0.011, z1 - z0, 6).rotateX(Math.PI / 2).translate(0, 0, (z1 - z0) / 2).rotateY(a), x, 0, z0);
  return junta(t(0, 0, 0.13, 0), t(0, 0.125, 0.19, 0.5), t(0, 0.125, 0.19, -0.5));
}
/** Las escamas: hileras de tejas redondas, corridas media teja en cada hilera. */
function escamas(): Texture {
  const L = 128, c = document.createElement("canvas");
  c.width = c.height = L;
  const x = c.getContext("2d")!;
  x.fillStyle = "#8f8f8f";
  x.fillRect(0, 0, L, L);
  for (let f = 4; f >= -1; f--)
    for (let i = -1; i < 3; i++) {
      const px = f * 32 + 16, py = i * 64 + (f % 2 ? 32 : 0) + 32, g = x.createRadialGradient(px - 9, py, 3, px, py, 37);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.62, "#e9e9e9");
      g.addColorStop(0.9, "#a9a9a9");
      g.addColorStop(1, "#6f6f6f");
      x.fillStyle = g;
      x.beginPath();
      x.ellipse(px, py, 35, 31, 0, 0, Math.PI * 2);
      x.fill();
    }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
