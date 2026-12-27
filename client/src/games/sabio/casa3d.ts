/**
 * La casa de la sabiduría en 3D (shared/sabio-columnas.ts): un patio redondo, de noche, con sus siete columnas labradas. En cada
 * columna están la cara del sabio que la cuida y sus tres lámparas de aceite, una sobre otra: al encenderse, la luz va subiendo
 * por la piedra. En el centro, la lámpara grande de la última noche. Se gira con el dedo, y la de enfrente es la elegida.
 */
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CircleGeometry, Color, CylinderGeometry, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PlaneGeometry, PointLight, RingGeometry, SRGBColorSpace, ShaderMaterial, TextureLoader, TorusGeometry, Vector3, type IUniform, type Texture,
} from "three";
import { bola, junta, losa, mueve, reparte, torno, type Perfil } from "@/games/mesa3d/geometria";
import { mezcla, suave, type Aire, type Escena, type Mirada, type Orillas } from "@/games/mesa3d/escena";
import type { Mesa3D } from "@/games/mesa3d/Lienzo";
import { Materiales, redondel } from "@/games/mesa3d/materiales";
import { COLUMNAS, FINAL, capituloDe } from "@shared/sabio-columnas";

export const AIRE_CASA: Aire = { pared: "#23264f", piso: "#110f29", ventana: "#ffc07c", cielo: "#6f82d2", sol: "#ccd6ff", fuerza: 0.95, hojas: false };

const N = COLUMNAS.length, PASO = (Math.PI * 2) / N, R = 5.4, Y = new Vector3(0, 1, 0);
/** Las tres lámparas: a qué altura y hacia qué lado mira su mecha. */
const ALTO = [2.62, 3.72, 4.82], LADO = [1, -1, 1], AFUERA = 1.02, MECHA = 0.5, SOBRE = 0.38;
/** La parada del centro (la lámpara de la reina) va después de las siete. */
export const PARADAS = N + 1;

/** Un fuste con estrías que se apagan en sus dos puntas. */
function estriado(p: Perfil, estrias: number, hondo: number): BufferGeometry {
  const por = 6, lados = estrias * por, pos: number[] = [], col: number[] = [], idx: number[] = [];
  p.forEach(([r, y], i) => {
    const f = i > 0 && i < p.length - 1 ? 1 : 0;
    for (let l = 0; l <= lados; l++) {
      const d = Math.sin((Math.PI * (l % por)) / por) * f, a = (l / lados) * Math.PI * 2, q = r * (1 - hondo * d), k = 1 - 0.42 * d;
      pos.push(Math.sin(a) * q, y, Math.cos(a) * q);
      col.push(k, k, k);
      if (i && l) {
        const w = lados + 1, x = i * w + l;
        idx.push(x - w - 1, x - w, x, x - w - 1, x, x - 1);
      }
    }
  });
  return forma(pos, col, idx);
}
/** El capitel: obra de lirio, con sus pétalos abiertos (1 Reyes 7:19). */
function lirio(r0: number, r1: number, y0: number, y1: number, petalos: number): BufferGeometry {
  const lados = petalos * 10, filas = 12, pos: number[] = [], col: number[] = [], idx: number[] = [];
  for (let i = 0; i <= filas; i++) {
    const k = i / filas, labio = Math.max(0, k - 0.86) / 0.14;
    for (let l = 0; l <= lados; l++) {
      const a = (l / lados) * Math.PI * 2, o = Math.abs(Math.cos((a * petalos) / 2)), q = (r0 + (r1 - r0) * k ** 2.1) * (1 + 0.13 * k * (o - 0.55)) + labio * 0.05 * o;
      pos.push(Math.sin(a) * q, mezcla(y0, y1, k ** 0.9) - labio * 0.09 * o, Math.cos(a) * q);
      const s = 1 - 0.5 * (1 - o) ** 2 * (0.3 + k);
      col.push(s, s, s);
      if (i && l) {
        const w = lados + 1, x = i * w + l;
        idx.push(x - w - 1, x - w, x, x - w - 1, x, x - 1);
      }
    }
  }
  return forma(pos, col, idx);
}
function forma(pos: number[], col: number[], idx: number[]) {
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const LUZ = /* glsl */ `
uniform vec3 uVaiven;
varying vec3 vLoc; varying vec3 vCara; varying vec3 vLuces;
vec3 lampara(vec3 donde, float cuanto) {
  vec3 d = donde - vLoc; float q = dot(d, d);
  return vec3(1.0, 0.55, 0.2) * cuanto * (max(dot(normalize(vCara), d) / sqrt(q), 0.0) * 0.85 + 0.15) / (0.16 + q * 0.8);
}`;
const FUEGO_V = /* glsl */ `
attribute float aLuz; attribute float aSem; attribute float aTam; varying float vLuz; varying float vSem; varying vec2 vP;
void main() {
  vP = uv; vLuz = aLuz; vSem = aSem;
  vec4 m = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  m.xy += position.xy * aTam * mix(0.35, 1.0, min(1.0, aLuz));
  m.z += 0.12;
  gl_Position = projectionMatrix * m;
}`;
const FUEGO_F = /* glsl */ `
uniform float uT; varying float vLuz; varying float vSem; varying vec2 vP;
void main() {
  float y = vP.y, t = uT * 1.15 + vSem * 17.0;
  float x = (vP.x - 0.5) * 2.0 + sin(y * 5.0 - t * 6.1) * 0.13 * y + sin(y * 9.0 - t * 9.7) * 0.07 * y;
  float w = 0.86 * pow(y + 0.015, 0.42) * pow(max(0.0, 1.0 - y), 0.85) * (0.94 + 0.06 * sin(t * 11.0));
  float d = abs(x) / max(w, 0.001), c = smoothstep(1.0, 0.35, d) * smoothstep(0.0, 0.05, y);
  vec3 col = mix(vec3(1.0, 0.36, 0.05), vec3(1.0, 0.9, 0.62), smoothstep(0.95, 0.15, d) * smoothstep(1.0, 0.12, y));
  col = mix(col, vec3(0.25, 0.4, 1.0), smoothstep(0.16, 0.0, y) * 0.5);
  gl_FragColor = vec4(col * 1.7, 1.0) * c * min(1.0, vLuz);
}`;
const HALO_F = /* glsl */ `
uniform float uT; varying float vLuz; varying float vSem; varying vec2 vP;
void main() {
  float r = length(vP - 0.5) * 2.0, s = sin(uT * 7.0 + vSem * 31.0) * 0.05 + sin(uT * 12.7 + vSem * 13.0) * 0.03;
  float c = pow(max(0.0, 1.0 - r), 2.6) * (0.62 + s) * vLuz;
  gl_FragColor = vec4(vec3(1.0, 0.58, 0.22) * c, c * 0.35);
}`;

export type EstadoDeCasa = { historia: readonly number[]; abiertas: readonly boolean[]; sigue: number };

export class Casa3D implements Mesa3D {
  private mat = new Materiales();
  private rueda = new Group();
  private fotos: { m: MeshStandardMaterial; aro: Mesh; tex: Texture }[] = [];
  private luces = new InstancedBufferAttribute(new Float32Array(N * 3), 3);
  private luz = new InstancedBufferAttribute(new Float32Array(FINAL + 1), 1);
  private charco = new InstancedBufferAttribute(new Float32Array(N), 1);
  private uT: IUniform<number> = { value: 3 };
  private uVaiven: IUniform<Vector3> = { value: new Vector3(1, 1, 1) };
  private candiles!: InstancedMesh;
  private aviso!: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private cerca = new PointLight("#ff9a45", 0, 9, 1.6);
  private propios: { dispose(): void }[] = [];
  private estado: EstadoDeCasa = { historia: [], abiertas: [], sigue: 0 };
  private primera = true;
  /** En qué parada va, con decimales mientras se gira. */
  private p = 0;
  private en = 0;
  private orillas: Orillas = { arriba: 0, abajo: 0, lados: 0 };
  private dedo: { x: number; y: number; p: number; t: number; movio: boolean } | null = null;
  private turno = 0;
  private junto = 0;

  constructor(private e: Escena, private alGirar: (i: number) => void, private alTocar: (k: number) => void) {
    e.sol.intensity = 2.5;
    e.scene.environmentIntensity = 0.56;
    e.mundo.add(this.rueda);
    this.patio();
    this.columnas();
    this.fuegos();
    this.cerca.position.set(0.3, 3.8, R + 2.1);
    e.mundo.add(this.cerca);
    // las llamas se mueven a 30 cuadros por segundo (así no gasta la batería); con el movimiento reducido, quietas
    if (!e.quieto)
      e.alPaso = (dt) => {
        this.uT.value += dt / 1000;
        this.junto += dt;
        if (this.junto < 32) return false;
        this.junto = 0;
        const t = this.uT.value, v = (s: number) => 1 + Math.sin(t * 7.3 + s) * 0.05 + Math.sin(t * 12.1 + s * 2.3) * 0.035;
        this.uVaiven.value.set(v(0), v(2), v(4));
        this.aviso.material.opacity = 0.5 + Math.sin(t * 3.4) * 0.3;
        return true;
      };
  }
  listas = () => Promise.all([this.mat.listas(), ...this.fotos.map((f) => f.tex.userData.lista as Promise<void>)]);

  // ---------------------------------------------------------------- lo que hay
  private pon(g: BufferGeometry, m: Mesh["material"], en: Group = this.rueda, sombra = true) {
    const x = new Mesh(g, m);
    x.castShadow = x.receiveShadow = sombra;
    en.add(x);
    return x;
  }
  private patio() {
    const e = this.e.mundo, caliza = this.mat.de("caliza", { tinte: "#b9b3b0", pulido: 0.3, relieve: 0.7 }), bronce = this.mat.metal("#c08a3e", { puro: 0.72, pulido: 0.62 });
    const suelo = this.mat.de("marmol", { tinte: "#8d8fa8", pulido: 0.72, relieve: 0.15 });
    this.pon(reparte(torno([[8.6, -0.78], [8.6, -0.52], [8.1, -0.52], [8.1, -0.26], [7.6, -0.26], [7.6, -0.03], [7.56, 0], [6.7, 0]], 120), 3.2), caliza, e);
    this.pon(reparte(torno([[6.7, 0], [0, 0]], 96), 4.6), suelo, e);
    for (const [a, b] of [[6.6, 6.74], [3.1, 3.18], [2.2, 2.25]]) {
      const o = this.pon(new RingGeometry(a, b, 110).rotateX(-Math.PI / 2), bronce, e);
      o.position.y = 0.006;
      o.castShadow = false;
    }
    // la sombra de la casa sobre la tierra
    const mancha = redondel("rgba(4,3,14,.95)", "rgba(4,3,14,0)"), tierra = new Mesh(new PlaneGeometry(34, 34).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false }));
    tierra.position.y = -0.8;
    tierra.renderOrder = -1;
    e.add(tierra);
    this.propios.push(mancha, tierra.material);
    // el arquitrabe redondo, con su faja de bronce y una bola sobre cada columna
    const piedra = this.mat.de("travertino", { tinte: "#c9c0b4", pulido: 0.3, relieve: 0.8 });
    this.pon(reparte(torno([[R - 0.62, 7.2], [R + 0.62, 7.2], [R + 0.62, 7.46], [R + 0.7, 7.5], [R + 0.7, 7.86], [R + 0.94, 8.02], [R + 0.94, 8.14], [R - 0.62, 8.14], [R - 0.62, 7.2]], 120), 2.6), piedra, e);
    this.pon(torno([[R + 0.7, 7.55], [R + 0.735, 7.57], [R + 0.735, 7.79], [R + 0.7, 7.81]], 120), bronce, e);
    // la lámpara grande del centro
    const oro = this.mat.metal("#d9a24a", { puro: 0.66, pulido: 0.72 });
    this.pon(torno([[1.15, 0], [1.15, 0.12], [0.95, 0.2], [0.5, 0.3], [0.2, 0.55], [0.17, 1], [0.34, 1.14], [0.17, 1.3], [0.15, 1.9], [0.3, 2.04], [0.16, 2.2], [0.2, 2.5], [0.62, 2.72], [1, 3.06], [1.12, 3.4], [1.04, 3.4], [0.9, 3.1], [0, 2.95]], 60), oro, e);
  }
  private columnas() {
    const piedra = this.conLuz(this.mat.de("travertino", { tinte: "#ddd4c6", pulido: 0.32, relieve: 0.7, sombras: true }), 1);
    const bronce = this.conLuz(this.mat.metal("#bb8640", { puro: 0.7, pulido: 0.6 }), 0.8);
    const fuste: Perfil = [[0.6, 1.98], [0.595, 2.06], [0.59, 2.8], [0.575, 3.7], [0.553, 4.6], [0.525, 5.5], [0.5, 6.02], [0.5, 6.1]];
    const cuerpo = reparte(
      junta(
        losa(2.16, 2.16, 0.24, { y: 0.24, esquina: 0.05, canto: 0.03 }),
        losa(1.84, 1.84, 1.16, { y: 1.4, esquina: 0.05, canto: 0.02 }),
        losa(2.06, 2.06, 0.17, { y: 1.56, esquina: 0.05, canto: 0.04 }),
        torno([[0.86, 1.56], [0.9, 1.63], [0.86, 1.71], [0.74, 1.74], [0.7, 1.8], [0.76, 1.84], [0.77, 1.9], [0.7, 1.95], [0.6, 1.98]], 48),
        estriado(fuste, 16, 0.085),
        lirio(0.5, 0.95, 6.34, 7.02, 8),
        torno([[0.5, 6.1], [0.5, 6.36]], 40),
        losa(1.86, 1.86, 0.18, { y: 7.2, esquina: 0.05, canto: 0.03 }),
      ),
      2.3,
      { veta: "y" },
    );
    // lo de bronce: el aro de la cara, el collar con sus granadas y los brazos de las lámparas
    const aro = new TorusGeometry(0.5, 0.06, 14, 48);
    aro.translate(0, 0.82, 0.94);
    const partes: BufferGeometry[] = [aro, torno([[0.52, 6.08], [0.57, 6.11], [0.57, 6.15], [0.52, 6.18]], 40), torno([[0.52, 6.32], [0.56, 6.34], [0.52, 6.37]], 40)];
    for (let i = 0; i < 14; i++) {
      const g = bola(0.066, 0, 9), a = (i / 14) * Math.PI * 2;
      g.translate(Math.sin(a) * 0.55, 6.25, Math.cos(a) * 0.55);
      partes.push(g);
    }
    ALTO.forEach((y) => {
      const brazo = new BoxGeometry(0.1, 0.09, 0.56);
      brazo.translate(0, y - 0.05, 0.76);
      partes.push(brazo, mueve(torno([[0, -0.12], [0.1, -0.1], [0.25, -0.02], [0.28, 0], [0, 0]], 28), 0, y, AFUERA));
    });
    const M = new Matrix4(), D = new Matrix4().makeTranslation(0, 0, R);
    const siete = (g: BufferGeometry, m: MeshStandardMaterial) => {
      g.setAttribute("aLuces", this.luces);
      const x = new InstancedMesh(g, m, N);
      for (let c = 0; c < N; c++) x.setMatrixAt(c, M.makeRotationY(c * PASO).multiply(D));
      x.castShadow = x.receiveShadow = true;
      x.frustumCulled = false;
      this.rueda.add(x);
    };
    siete(cuerpo, piedra);
    siete(junta(...partes), bronce);
    // las bolas de arriba
    const bolas = new InstancedMesh(torno([[0, 8.12], [0.2, 8.14], [0.12, 8.24], [0.22, 8.36], [0.24, 8.5], [0.16, 8.64], [0.05, 8.7], [0.03, 8.86], [0, 8.88]], 24), this.mat.metal("#c08a3e", { puro: 0.72, pulido: 0.62 }), N);
    for (let c = 0; c < N; c++) bolas.setMatrixAt(c, M.makeRotationY(c * PASO).multiply(D));
    this.rueda.add(bolas);
    // la cara de cada sabio, en el pie de su columna
    const lector = new TextureLoader();
    COLUMNAS.forEach((s, c) => {
      let lista: () => void;
      const espera = new Promise<void>((si) => (lista = si)), tex = lector.load(`/arte-juegos/v1/sabio/md-${s.quien}.webp`, () => lista(), undefined, () => lista());
      tex.colorSpace = SRGBColorSpace;
      tex.anisotropy = 4;
      tex.userData.lista = espera;
      const m = new MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new Color("#ffffff"), emissiveIntensity: 0.5, roughness: 0.55 });
      const disco = new Mesh(new CircleGeometry(0.47, 44), m);
      disco.position.set(0, 0.82, R + 0.935).applyAxisAngle(Y, c * PASO);
      disco.rotation.y = c * PASO;
      this.rueda.add(disco);
      this.fotos.push({ m, aro: disco, tex });
      this.propios.push(m, tex);
    });
  }
  /** Las lámparas de aceite, su llama, su resplandor y la luz que dejan en el piso. */
  private fuegos() {
    const pico = new CylinderGeometry(0.06, 0.12, 0.3, 14);
    pico.rotateZ(-1.2).translate(0.36, 0.17, 0);
    const asa = new TorusGeometry(0.1, 0.028, 8, 20);
    asa.translate(-0.34, 0.17, 0);
    const candil = junta(torno([[0, 0], [0.2, 0], [0.3, 0.08], [0.31, 0.16], [0.22, 0.24], [0.1, 0.27], [0.05, 0.31], [0, 0.32]], 30), pico, asa);
    this.candiles = new InstancedMesh(candil, this.mat.metal("#ffffff", { puro: 0.4, pulido: 0.6 }), FINAL);
    this.candiles.castShadow = true;
    const M = new Matrix4(), G = new Matrix4(), donde: Vector3[] = [];
    for (let k = 0; k < FINAL; k++) {
      const c = Math.floor(k / 3), l = k % 3;
      M.makeRotationY(c * PASO).multiply(G.makeTranslation(0, ALTO[l], R + AFUERA));
      if (LADO[l] < 0) M.multiply(G.makeRotationY(Math.PI));
      this.candiles.setMatrixAt(k, M);
      this.candiles.setColorAt(k, new Color("#6b5434"));
      donde.push(new Vector3(LADO[l] * MECHA, ALTO[l] + SOBRE - 0.1, R + AFUERA).applyAxisAngle(Y, c * PASO));
    }
    donde.push(new Vector3(0, 3.1, 0));
    this.rueda.add(this.candiles);
    const sem = new InstancedBufferAttribute(new Float32Array(donde.map((_, k) => (k * 0.618) % 1)), 1);
    const capa = (w: number, h: number, sube: number, tam: number, final: number, frag: string, orden: number) => {
      const g = new PlaneGeometry(w, h).translate(0, sube, 0);
      g.setAttribute("aLuz", this.luz);
      g.setAttribute("aSem", sem);
      g.setAttribute("aTam", new InstancedBufferAttribute(new Float32Array(donde.map((_, k) => (k === FINAL ? final : tam))), 1));
      const m = new ShaderMaterial({ vertexShader: FUEGO_V, fragmentShader: frag, uniforms: { uT: this.uT }, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
      const x = new InstancedMesh(g, m, FINAL + 1);
      donde.forEach((p, k) => x.setMatrixAt(k, M.makeTranslation(p.x, p.y, p.z)));
      x.frustumCulled = false;
      x.renderOrder = orden;
      this.rueda.add(x);
      this.propios.push(m);
    };
    capa(1, 1, 0.08, 2.9, 7.5, HALO_F, 3);
    capa(0.42, 0.78, 0.36, 1, 3.4, FUEGO_F, 4);
    // la luz tibia en el piso, delante de cada columna
    const piso = new PlaneGeometry(5.4, 4.6).rotateX(-Math.PI / 2);
    piso.setAttribute("aLuz", this.charco);
    piso.setAttribute("aSem", sem);
    const mp = new ShaderMaterial({
      vertexShader: "attribute float aLuz; attribute float aSem; varying float vLuz; varying float vSem; varying vec2 vP; void main() { vP = uv; vLuz = aLuz; vSem = aSem; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }",
      fragmentShader: HALO_F, uniforms: { uT: this.uT }, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false,
    });
    const x = new InstancedMesh(piso, mp, N);
    for (let c = 0; c < N; c++) x.setMatrixAt(c, M.makeRotationY(c * PASO).multiply(G.makeTranslation(0, 0.02, R + 1.1)));
    x.frustumCulled = false;
    x.renderOrder = 2;
    this.rueda.add(x);
    // el aro que late en la lámpara que sigue
    const brillo = redondel("rgba(255,205,110,.95)", "rgba(255,170,60,0)"), am = new MeshBasicMaterial({ map: brillo, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0.6, toneMapped: false });
    this.aviso = new Mesh(new PlaneGeometry(1.5, 1.5), am);
    this.aviso.renderOrder = 3;
    this.rueda.add(this.aviso);
    this.propios.push(brillo, am, mp);
  }
  /** La piedra y el bronce de una columna reciben la luz de sus propias lámparas (sin gastar una luz de verdad por cada una). */
  private conLuz(de: MeshStandardMaterial, fuerza: number) {
    const m = de.clone();
    m.onBeforeCompile = (s) => {
      s.uniforms.uVaiven = this.uVaiven;
      s.vertexShader = `attribute vec3 aLuces; varying vec3 vLoc; varying vec3 vCara; varying vec3 vLuces;\n${s.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\n vLoc = position; vCara = normal; vLuces = aLuces;");
      const P = (l: number) => `vec3(${(LADO[l] * MECHA * 0.8).toFixed(3)}, ${(ALTO[l] + SOBRE + 0.12).toFixed(3)}, ${(AFUERA + 0.2).toFixed(3)})`;
      s.fragmentShader = `${LUZ}\n${s.fragmentShader}`.replace(
        "#include <opaque_fragment>",
        `outgoingLight += diffuseColor.rgb * ${fuerza.toFixed(2)} * (lampara(${P(0)}, vLuces.x * uVaiven.x) + lampara(${P(1)}, vLuces.y * uVaiven.y) + lampara(${P(2)}, vLuces.z * uVaiven.z));
         outgoingLight += diffuseColor.rgb * vec3(1.0, 0.62, 0.26) * 0.55 * vLuces.x * vLuces.y * vLuces.z * smoothstep(5.6, 6.4, vLoc.y);
         #include <opaque_fragment>`,
      );
    };
    m.customProgramCacheKey = () => `casa-${fuerza}`;
    this.propios.push(m);
    return m;
  }

  // ---------------------------------------------------------------- lo que se ve encendido
  private ponLuz(k: number, v: number) {
    this.luz.setX(k, v);
    this.luz.needsUpdate = true;
    if (k < FINAL) {
      const c = Math.floor(k / 3);
      this.luces.array[k] = Math.min(1.6, v);
      this.luces.needsUpdate = true;
      this.charco.setX(c, ((this.luces.array[c * 3] + this.luces.array[c * 3 + 1] + this.luces.array[c * 3 + 2]) / 3) * 0.95);
      this.charco.needsUpdate = true;
    }
    this.alumbra();
  }
  /** La luz que acompaña a la columna de enfrente. */
  private alumbra() {
    const c = Math.min(N - 1, Math.round(this.p)), l = this.luces.array, n = l[c * 3] + l[c * 3 + 1] + l[c * 3 + 2];
    this.cerca.intensity = this.p > N - 0.6 ? this.luz.getX(FINAL) * 16 : n * 4.2 * (1 - Math.min(1, Math.abs(this.p - c) * 1.6));
    this.cerca.position.set(0.3, 3.9, this.p > N - 0.6 ? 1.6 : R + 2.3);
  }
  /** Pone la casa como va la historia. Lo que se acaba de encender, se enciende a la vista. */
  muestra(x: EstadoDeCasa) {
    const antes = this.estado.historia;
    this.estado = x;
    const tinte = new Color();
    for (let k = 0; k <= FINAL; k++) {
      const si = !!((x.historia[k] ?? 0) & 1), tenia = !!((antes[k] ?? 0) & 1);
      if (k < FINAL) this.candiles.setColorAt(k, tinte.set(si ? "#f0bd62" : x.abiertas[k] ? "#d6a259" : "#8a7050"));
      if (si && !tenia && !this.primera) this.prende(k);
      else if (si !== tenia || this.primera) this.ponLuz(k, si ? 1 : 0);
    }
    this.candiles.instanceColor!.needsUpdate = true;
    COLUMNAS.forEach((_, c) => {
      const abierta = x.abiertas[capituloDe(c, 0)], lista = [0, 1, 2].every((l) => (x.historia[capituloDe(c, l)] ?? 0) & 1);
      this.fotos[c].m.color.set(abierta ? "#ffffff" : "#5a5c78");
      this.fotos[c].m.emissiveIntensity = lista ? 0.75 : abierta ? 0.5 : 0.1;
    });
    const s = x.sigue;
    this.aviso.visible = s >= 0 && s < FINAL;
    if (this.aviso.visible) {
      const c = Math.floor(s / 3), l = s % 3;
      this.aviso.position.set(LADO[l] * 0.1, ALTO[l] + 0.16, R + AFUERA + 0.36).applyAxisAngle(Y, c * PASO);
      this.aviso.rotation.y = c * PASO;
    }
    this.primera = false;
    this.e.pide();
  }
  private prende(k: number) {
    this.ponLuz(k, 0);
    this.e.anima(1500, (t) => this.ponLuz(k, t < 0.35 ? suave(t / 0.35) * 1.75 : mezcla(1.75, 1, suave((t - 0.35) / 0.65))), undefined, 550);
  }

  // ---------------------------------------------------------------- girar
  private giro(p: number) {
    this.p = p;
    this.rueda.rotation.y = -(p <= N - 1 ? p : N - 1 + (p - N + 1) * 0.5) * PASO;
    this.rueda.updateMatrixWorld(true);
    this.alumbra();
    this.e.pide();
  }
  /** La parada a la que va. */
  get donde() {
    return this.en;
  }
  /** Lleva a una parada (0 a 6, las columnas; 7, la lámpara del centro). */
  ir(i: number, ms = 750) {
    const a = this.p, b = Math.max(0, Math.min(PARADAS - 1, i)), mio = ++this.turno;
    this.en = b;
    this.e.anima(ms, (k) => mio === this.turno && this.giro(mezcla(a, b, suave(k))));
    this.encuadra(this.orillas, ms);
    if (ms <= 0) this.giro(b);
  }
  encuadra(o: Orillas, ms = 700) {
    this.orillas = o;
    const centro = this.en === N, z = centro ? 0.6 : R + 0.9, w = centro ? 2.1 : 1.95, alto = centro ? 6.4 : 9.3;
    const m: Mirada = { alto: centro ? 10 : 6.5, giro: 0 };
    this.e.encuadra([new Vector3(-w, -0.15, z), new Vector3(w, -0.15, z), new Vector3(-w, alto, z - 0.8), new Vector3(w, alto, z - 0.8)], m, o, ms);
  }
  baja(ev: PointerEvent) {
    this.dedo = { x: ev.clientX, y: ev.clientY, p: this.p, t: performance.now(), movio: false };
  }
  arrastra(ev: PointerEvent) {
    const d = this.dedo;
    if (!d) return;
    const dx = ev.clientX - d.x;
    if (!d.movio && Math.hypot(dx, ev.clientY - d.y) < 9) return;
    d.movio = true;
    this.turno++;
    const p = d.p - dx / Math.min(300, this.e.ancho * 0.62), fuera = p < 0 ? p : p > PARADAS - 1 ? p - PARADAS + 1 : 0;
    this.giro(p - fuera * 0.7);
  }
  sube(ev: PointerEvent) {
    const d = this.dedo;
    this.dedo = null;
    if (!d || ev.type === "pointercancel") return void (d?.movio && this.ir(Math.round(this.p)));
    const dx = ev.clientX - d.x, rapido = Math.abs(dx) > 24 && performance.now() - d.t < 320;
    if (d.movio) {
      const i = Math.max(0, Math.min(PARADAS - 1, rapido ? Math.round(d.p) - Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / 260)) : Math.round(this.p)));
      this.ir(i, 480);
      return this.alGirar(i);
    }
    this.toque(ev.clientX, ev.clientY);
  }
  private toque(x: number, y: number) {
    const r = this.e.lienzo.getBoundingClientRect(), px = x - r.left, py = y - r.top;
    const cerca = (p: Vector3) => {
      const q = this.e.proyecta(p.applyAxisAngle(Y, this.rueda.rotation.y));
      return Math.hypot(q.x - px, q.y - py);
    };
    const c = this.en;
    if (c === N) return cerca(new Vector3(0, 3.4, 0)) < 90 ? this.alTocar(FINAL) : undefined;
    const l = [0, 1, 2].map((i) => cerca(new Vector3(0, ALTO[i] + 0.2, R + AFUERA).applyAxisAngle(Y, c * PASO))), m = l.indexOf(Math.min(...l));
    if (l[m] < 40) return this.alTocar(capituloDe(c, m));
    const otra = COLUMNAS.map((_, i) => Math.abs(this.e.proyecta(new Vector3(0, 3, R).applyAxisAngle(Y, i * PASO + this.rueda.rotation.y)).x - px) + (Math.abs(((i - c + 10.5) % 7) - 3.5) > 2 ? 999 : 0));
    const i = otra.indexOf(Math.min(...otra));
    if (i !== c && otra[i] < 80) {
      this.ir(i);
      this.alGirar(i);
    }
  }

  suelta() {
    this.e.alPaso = null;
    this.mat.suelta();
    this.propios.forEach((x) => x.dispose());
  }
}
