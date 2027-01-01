/**
 * El mundo de «Los carros de Salomón»: el cielo, los montes, el suelo, la pista con sus bordes, el puente y la meta. Lo que hay en cada
 * lugar (la ciudad, los trigales, el estadio) lo pone carros-vistas.ts. Casi todo va en una malla por material, y las sombras de lo que
 * no se mueve se pintan una sola vez en una foto vista desde arriba: la luz de verdad solo sigue a los carros.
 */
import {
  BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DataTexture, DirectionalLight, DoubleSide, Fog, HemisphereLight, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, LinearFilter,
  LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Quaternion, RedFormat, RepeatWrapping, ShaderMaterial, SphereGeometry, Vector3, Vector4, type Material, type Texture, type WebGLProgramParametersWithUniforms,
} from "three";
import { ANCHO, lugar, type Circuito } from "@shared/arcade/carros";
import type { P } from "@shared/arcade/trazos";
import { azarConSemilla } from "@shared/mesa";
import { junta, pinta } from "@/games/mesa3d/geometria";
import type { Escena } from "@/games/mesa3d/escena";
import { Fotos, type Agua } from "./campo3d";
import type { Luz } from "./carros-tiro";
import { vistaDe } from "./carros-vistas";

/** La luz y los colores de una hora del día. Los ángulos del sol: hacia dónde queda y qué tan alto. */
export type Clima = {
  alto: string; medio: string; bruma: string; sol: string; fuerza: number; de: [number, number]; sombra: string; rebote: string; ambiente: number;
  /** De lejos a cerca: color y altura de cada fila de montes. */
  montes: [string, number][];
  nubes: number; nube: string; lejos: [number, number];
  /** Las fotos del suelo (el campo y la tierra junto a la pista) y su tinte. */
  campo: string; tierra: string; tinte: [string, string, string]; pista: string;
};
export const CLIMAS: Record<string, Clima> = {
  tarde: {
    alto: "#3f86cc", medio: "#fbdcaa", bruma: "#f4d2a0", sol: "#ffca80", fuerza: 4.1, de: [64, 30], sombra: "#a9bfe0", rebote: "#a07a4a", ambiente: 1.75, montes: [["#b9a6b4", 15], ["#a59a8f", 11], ["#8f9463", 7]], nubes: 0.36, nube: "#fff0d8", lejos: [30, 150],
    campo: "t-hierba", tierra: "t-arena", tinte: ["#d8d08a", "#e8c795", "#f0c35c"], pista: "#f6dcb4",
  },
  llanura: {
    alto: "#3a86cf", medio: "#a8d6f2", bruma: "#d3e6ea", sol: "#fff0cc", fuerza: 4, de: [-40, 46], sombra: "#b4d0ee", rebote: "#8f8a55", ambiente: 1.9, montes: [["#a9bfd2", 15], ["#93b0ae", 11], ["#7f9d68", 8]], nubes: 0.6, nube: "#ffffff", lejos: [34, 165],
    campo: "t-hierba", tierra: "t-arena", tinte: ["#dbe8a4", "#e2c899", "#f1cf66"], pista: "#eed9b4",
  },
  estadio: {
    alto: "#2c7bcd", medio: "#9bd3f3", bruma: "#dcebee", sol: "#fff3d6", fuerza: 4.2, de: [30, 50], sombra: "#bcd6f2", rebote: "#b09a70", ambiente: 2, montes: [["#a6c0d8", 16], ["#98b2b8", 11], ["#8ea77c", 6]], nubes: 0.42, nube: "#ffffff", lejos: [40, 180],
    campo: "t-cesped", tierra: "t-arena", tinte: ["#dfe6b0", "#f0d9ae", "#e8cf98"], pista: "#f8e2ba",
  },
  desierto: {
    alto: "#4b92cb", medio: "#f4e2ba", bruma: "#f0d8ac", sol: "#ffe0a6", fuerza: 4.3, de: [110, 38], sombra: "#bcc8de", rebote: "#b98d55", ambiente: 1.85, montes: [["#d0b39a", 14], ["#c99d74", 10], ["#c08a5a", 7]], nubes: 0.24, nube: "#fff4e0", lejos: [34, 160],
    campo: "t-arena", tierra: "t-pedrego", tinte: ["#f3d6a2", "#e9c08e", "#9fbf62"], pista: "#f6d6a8",
  },
  tormenta: {
    alto: "#2f3a48", medio: "#6a747c", bruma: "#7d8788", sol: "#d9e2ea", fuerza: 1.5, de: [-40, 52], sombra: "#93a5b8", rebote: "#5a5a48", ambiente: 2, montes: [["#6b7882", 15], ["#5f6c70", 11], ["#55625a", 8]], nubes: 1, nube: "#8d969c", lejos: [20, 105],
    campo: "t-hierba", tierra: "t-adobe", tinte: ["#a9b489", "#b59d7c", "#c0a860"], pista: "#a98f6f",
  },
  palacio: {
    alto: "#4a68ac", medio: "#f6bd93", bruma: "#efbb95", sol: "#ffb871", fuerza: 3.9, de: [-118, 26], sombra: "#b0aede", rebote: "#a4714e", ambiente: 1.85, montes: [["#b794a8", 13], ["#a8868a", 9], ["#9a8068", 5]], nubes: 0.55, nube: "#ffe2c8", lejos: [32, 150],
    campo: "t-cesped", tierra: "t-arena", tinte: ["#cfd492", "#ecc39a", "#e5b27c"], pista: "#f2cda4",
  },
};
const M = new Matrix4(), N = new Matrix4(), Q = new Quaternion(), V = new Vector3(), S = new Vector3(), C = new Color(), Y = new Vector3(0, 1, 0);
const PI = Math.PI, RAD = PI / 180;
/** El color tal como se ve en la pantalla (el cielo y la bruma no pasan por la luz). */
const visto = (hex: string) => new Color(hex).convertLinearToSRGB();
type Shader = WebGLProgramParametersWithUniforms;

// ---------------------------------------------------------------- la foto de arriba
/** Lo que cabe en la foto: de −44 a 44 a lo ancho y de −26 a 26 a lo hondo. */
const CABE = { x: 44, z: 26, w: 1408, h: 832 };
/** Rojo: tierra pelada. Verde: lo sembrado. Azul: la sombra de lo que no se mueve. */
export class Mapa {
  private c = document.createElement("canvas");
  private x: CanvasRenderingContext2D;
  readonly cabe = new Vector4(0.5 / CABE.x, -0.5 / CABE.z, 0.5, 0.5);
  constructor(private cae: P) {
    this.c.width = CABE.w;
    this.c.height = CABE.h;
    const x = (this.x = this.c.getContext("2d")!);
    x.fillStyle = "#000";
    x.fillRect(0, 0, CABE.w, CABE.h);
    x.globalCompositeOperation = "lighter";
    x.setTransform(CABE.w / 2 / CABE.x, 0, 0, CABE.h / 2 / CABE.z, CABE.w / 2, CABE.h / 2);
  }
  poli(p: readonly P[], tinte: string) {
    this.x.fillStyle = tinte;
    this.x.beginPath();
    p.forEach(([a, b], i) => (i ? this.x.lineTo(a, b) : this.x.moveTo(a, b)));
    this.x.closePath();
    this.x.fill();
  }
  mancha(x: number, z: number, rx: number, rz: number, giro: number, rgb: string, a: number) {
    const k = this.x;
    k.save();
    k.translate(x, z);
    k.rotate(giro);
    k.scale(rx, rz);
    const g = k.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(0.55, `rgba(${rgb},${a * 0.72})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    k.fillStyle = g;
    k.fillRect(-1, -1, 2, 2);
    k.restore();
  }
  linea(p: readonly P[], ancho: number, tinte: string, cerrada = true) {
    const k = this.x;
    k.strokeStyle = tinte;
    k.lineWidth = ancho;
    k.lineJoin = k.lineCap = "round";
    k.beginPath();
    p.forEach(([a, b], i) => (i ? k.lineTo(a, b) : k.moveTo(a, b)));
    if (cerrada) k.closePath();
    k.stroke();
  }
  /** La sombra de un bulto de planta `p` que va de la altura `y` a `y + h`. */
  bulto(p: readonly P[], y: number, h: number) {
    const [dx, dz] = this.cae;
    // tres pasadas corridas: la orilla queda suave
    for (const [ox, oz] of [[0, 0], [0.12, 0.06], [-0.08, 0.12]]) {
      const a = p.map(([x, z]) => [x + dx * y + ox, z + dz * y + oz] as P), b = a.map(([x, z]) => [x + dx * h, z + dz * h] as P);
      this.x.fillStyle = "rgba(0,0,255,.3)";
      this.x.beginPath();
      // una sola figura con todas sus caras: lo repetido no se suma
      for (const f of [a, b, ...a.map((q, i) => [q, a[(i + 1) % a.length], b[(i + 1) % a.length], b[i]])]) {
        let l = 0;
        f.forEach(([x, z], i) => (l += x * f[(i + 1) % f.length][1] - f[(i + 1) % f.length][0] * z));
        (l > 0 ? f : [...f].reverse()).forEach(([x, z], i) => (i ? this.x.lineTo(x, z) : this.x.moveTo(x, z)));
        this.x.closePath();
      }
      this.x.fill("nonzero");
    }
  }
  /** La sombra de una planta: el pie y la copa, tendida hacia donde cae la luz. */
  copa(x: number, z: number, alto: number, ancho: number, fina = false) {
    const [dx, dz] = this.cae, l = Math.hypot(dx, dz), g = Math.atan2(dz, dx);
    this.mancha(x, z, ancho * 0.3, ancho * 0.24, 0, "0,0,255", 0.6);
    if (fina) this.mancha(x + dx * alto * 0.5, z + dz * alto * 0.5, (l * alto) / 2 + 0.2, ancho * 0.5, g, "0,0,255", 0.85);
    else {
      this.mancha(x + dx * alto * 0.3, z + dz * alto * 0.3, l * alto * 0.32 + 0.1, ancho * 0.1, g, "0,0,255", 0.55);
      this.mancha(x + dx * alto * 0.62, z + dz * alto * 0.62, l * alto * 0.34 + ancho * 0.2, ancho * 0.44, g, "0,0,255", 0.8);
    }
  }
  textura() {
    const t = new CanvasTexture(this.c);
    t.anisotropy = 4;
    return t;
  }
}

// ---------------------------------------------------------------- fotos que se hacen aquí
/** Ruido que se repite sin costura: las nubes, las manchas del suelo y el polvo. */
export function ruido(): DataTexture {
  const L = 256, d = new Uint8Array(L * L), az = azarConSemilla(77), capas = [4, 8, 16, 32, 64].map((n) => ({ n, v: Float32Array.from({ length: n * n }, () => az()) }));
  for (let y = 0, i = 0; y < L; y++)
    for (let x = 0; x < L; x++, i++) {
      let s = 0, a = 0.5;
      for (const { n, v } of capas) {
        const fx = (x / L) * n, fy = (y / L) * n, ix = Math.floor(fx), iy = Math.floor(fy), ux = fx - ix, uy = fy - iy, kx = ux * ux * (3 - 2 * ux), ky = uy * uy * (3 - 2 * uy), e = (p: number, q: number) => v[(p % n) + (q % n) * n];
        s += a * ((e(ix, iy) * (1 - kx) + e(ix + 1, iy) * kx) * (1 - ky) + (e(ix, iy + 1) * (1 - kx) + e(ix + 1, iy + 1) * kx) * ky);
        a /= 2;
      }
      d[i] = Math.min(255, Math.max(0, (s / 0.97) * 255));
    }
  const t = new DataTexture(d, L, L, RedFormat);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
/** Hiladas de piedra labrada, en gris: el color lo pone cada pared. */
function sillares(): CanvasTexture {
  const L = 512, c = document.createElement("canvas"), az = azarConSemilla(5);
  c.width = c.height = L;
  const x = c.getContext("2d")!, filas = 8, h = L / filas;
  x.fillStyle = "#8c8c8c";
  x.fillRect(0, 0, L, L);
  for (let f = 0; f < filas; f++) {
    const n = 4 + (f % 2), w = L / n, corre = (f * 0.37 * w) % w;
    for (let i = 0; i <= n; i++) {
      const v = 196 + az() * 52, px = i * w - corre;
      x.fillStyle = `rgb(${v},${v},${v})`;
      x.fillRect(px + 2, f * h + 2, w - 4, h - 4);
      x.fillStyle = "rgba(255,255,255,.35)";
      x.fillRect(px + 2, f * h + 2, w - 4, 3);
      x.fillStyle = "rgba(40,40,40,.28)";
      x.fillRect(px + 2, f * h + h - 6, w - 4, 4);
    }
  }
  for (let i = 0; i < 5200; i++) (x.fillStyle = az() > 0.5 ? "rgba(255,255,255,.1)" : "rgba(30,30,30,.1)"), x.fillRect(az() * L, az() * L, 1 + az() * 4, 1 + az() * 3);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

// ---------------------------------------------------------------- recortes que miran a la cámara
/** Un árbol, una mata o alguien del público. `inclina` 1 lo echa hacia la cámara (las matas están tomadas desde arriba). */
export type Recorte = { x: number; z: number; y?: number; alto: number; ancho: number; tono?: number; inclina?: number; uv?: [number, number, number, number]; brinca?: number };
class Recortes {
  readonly malla: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  private son: number;
  constructor(foto: Texture, l0: readonly Recorte[], u: Record<string, { value: unknown }>, gente = false) {
    // revueltos: si hay que quitar algunos, que falten salteados, y nunca un árbol: su sombra está pintada en el suelo
    const az = azarConSemilla(l0.length), l = l0.map((r) => ({ r, k: az() - (r.alto > 2 ? 1 : 0) })).sort((x, y) => x.k - y.k).map((x) => x.r), p = new PlaneGeometry(1, 1).translate(0, 0.5, 0), g = new InstancedBufferGeometry(), a = [0, 1, 2].map(() => new Float32Array(l.length * 4));
    this.son = l.length;
    g.index = p.index;
    g.setAttribute("position", p.getAttribute("position")).setAttribute("uv", p.getAttribute("uv"));
    l.forEach((r, i) => {
      a[0].set([r.x, r.y ?? 0, r.z, r.alto], i * 4);
      a[1].set([r.ancho, r.tono ?? 1, r.inclina ?? 0, r.brinca ?? az()], i * 4);
      a[2].set(r.uv ?? [0, 0, 1, 1], i * 4);
    });
    ["aSitio", "aForma", "aUv"].forEach((k, i) => g.setAttribute(k, new InstancedBufferAttribute(a[i], 4)));
    g.instanceCount = l.length;
    this.malla = new Mesh(g, new ShaderMaterial({
      uniforms: { ...u, uFoto: { value: foto } }, side: DoubleSide, alphaToCoverage: true, defines: gente ? { GENTE: 1 } : {},
      vertexShader: `attribute vec4 aSitio, aForma, aUv; uniform float uT, uFiesta; uniform vec3 uHacia;
varying vec2 vQ, vU; varying float vTono, vLejos, vLado;
void main() {
  vec3 der = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), arr = normalize(mix(vec3(0., 1., 0.), vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]), aForma.z));
  float f = aForma.w * 6.28, mece = 0., salta = 0., otra = 0.;
#ifdef GENTE
  // unos brincan, otros solo levantan los brazos
  float va = uT * (4.6 + aForma.w * 2.4) + f * 3., gente = step(aForma.w, 1.5);
  salta = abs(sin(va)) * .1 * uFiesta * step(.3, aForma.w) * gente;
  otra = step(.25 - uFiesta * .9, sin(va * .5 + f)) * gente;
  mece = sin(uT * 1.7 + f) * .02 * uv.y;
#else
  mece = sin(uT * 1.25 + f) * .028 * uv.y * uv.y;
#endif
  vec3 p = aSitio.xyz + der * (position.x * aForma.x + mece * aSitio.w) + arr * (position.y * aSitio.w + salta);
  vQ = uv; vU = aUv.xy + (uv + vec2(0., -otra)) * aUv.zw; vTono = aForma.y; vLado = dot(der, uHacia);
  vec4 v = viewMatrix * vec4(p, 1.);
  vLejos = -v.z;
  gl_Position = projectionMatrix * v;
}`,
      fragmentShader: `uniform sampler2D uFoto; uniform vec3 uSol, uSombra, uBruma; uniform vec2 uLejos;
varying vec2 vQ, vU; varying float vTono, vLejos, vLado;
void main() {
  vec4 c = texture2D(uFoto, vU);
  // de lejos las hojas finas se van borrando: se les devuelve cuerpo
  vec2 t = vU * vec2(textureSize(uFoto, 0)), dx = dFdx(t), dy = dFdy(t);
  c.a *= 1. + max(0., .5 * log2(max(dot(dx, dx), dot(dy, dy)))) * .22;
  float a = clamp((c.a - .42) / max(fwidth(c.a), .0001) + .5, 0., 1.);
  if (a < .05) discard;
#ifndef GENTE
  // las fotos traen mucha sombra adentro: se aclara, y el verde sale más vivo
  c.rgb = pow(c.rgb, vec3(.8, .76, .84)) * 1.22;
#endif
  // el lado que mira al sol, más claro; el pie, en sombra
  float luz = clamp(.52 + (vQ.x - .5) * vLado * .9 + (vQ.y - .5) * .36, 0., 1.);
  gl_FragColor = vec4(c.rgb * vTono * (uSombra + uSol * luz) * mix(.66, 1., smoothstep(0., .3, vQ.y)), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uBruma, smoothstep(uLejos.x, uLejos.y, vLejos));
}` }));
    this.malla.frustumCulled = false;
  }
  cuantos(k: number) {
    this.malla.geometry.instanceCount = Math.ceil(this.son * k);
  }
  suelta() {
    this.malla.geometry.dispose();
    this.malla.material.dispose();
  }
}

// ---------------------------------------------------------------- lo construido
/** Junta cajas, torres y columnas en una sola forma con sus colores, y guarda sus plantas para la sombra. */
export class Obra {
  private p: BufferGeometry[] = [];
  readonly bultos: { p: P[]; y: number; h: number }[] = [];
  pon(g: BufferGeometry, color: string, sombra?: { p: P[]; y?: number; h: number }) {
    const q = pinta(g, color), a = q.getAttribute("color"), y = q.getAttribute("position");
    // junto al suelo, la piedra está en sombra
    for (let i = 0; i < a.count; i++) if (y.getY(i) < 0.1) a.setXYZ(i, a.getX(i) * 0.7, a.getY(i) * 0.68, a.getZ(i) * 0.68);
    this.p.push(q);
    if (sombra) this.bultos.push({ y: 0, ...sombra });
    return this;
  }
  caja(w: number, h: number, d: number, x: number, y: number, z: number, color: string, giro = 0, sombra = true) {
    const c = Math.cos(giro), s = Math.sin(giro), e = ([a, b]: P) => [x + a * c + b * s, z - a * s + b * c] as P;
    return this.pon(new BoxGeometry(w, h, d).rotateY(giro).translate(x, y + h / 2, z), color, sombra ? { p: ([[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]] as P[]).map(e), y, h } : undefined);
  }
  columna(x: number, z: number, h: number, r: number, color: string, y = 0, remate = color) {
    this.pon(new CylinderGeometry(r * 0.86, r, h, 10).translate(x, y + h / 2, z), color, { p: Array.from({ length: 6 }, (_, i) => [x + Math.cos(i * 1.047) * r, z + Math.sin(i * 1.047) * r] as P), y, h });
    return this.caja(r * 2.7, r * 0.7, r * 2.7, x, y, z, color, 0, false).caja(r * 2.9, r * 0.9, r * 2.9, x, y + h - r * 0.2, z, remate, 0, false);
  }
  /** Una torre o un cuarto con almenas alrededor. */
  torre(w: number, h: number, d: number, x: number, y: number, z: number, color: string, giro = 0) {
    this.caja(w, h, d, x, y, z, color, giro);
    const c = Math.cos(giro), s = Math.sin(giro), nx = Math.max(2, Math.round(w / 0.5)), nz = Math.max(2, Math.round(d / 0.5)), al = (a: number, b: number) => this.caja(0.24, 0.24, 0.24, x + a * c + b * s, y + h, z - a * s + b * c, color, giro, false);
    for (let i = 0; i < nx; i++) for (const q of [-1, 1]) al(-w / 2 + 0.12 + (i * (w - 0.24)) / (nx - 1), (q * (d - 0.24)) / 2);
    for (let i = 1; i < nz - 1; i++) for (const q of [-1, 1]) al((q * (w - 0.24)) / 2, -d / 2 + 0.12 + (i * (d - 0.24)) / (nz - 1));
    return this;
  }
  muro(a: P, b: P, h: number, grueso: number, color: string, y = 0) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), g = -Math.atan2(b[1] - a[1], b[0] - a[0]), n = Math.round(l / 0.6);
    this.caja(l, h, grueso, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, color, g);
    for (let i = 0; i < n; i++) this.caja(0.3, 0.22, grueso, a[0] + ((b[0] - a[0]) * (i + 0.5)) / n, y + h, a[1] + ((b[1] - a[1]) * (i + 0.5)) / n, color, g, false);
    return this;
  }
  /** Una casa de adobe con su pretil, su puerta y sus ventanas hacia la pista. */
  casa(w: number, h: number, d: number, x: number, y: number, z: number, color: string, giro = 0) {
    this.caja(w, h, d, x, y, z, color, giro);
    const c = Math.cos(giro), s = Math.sin(giro), en = (a: number, b: number) => [x + a * c + b * s, z - a * s + b * c] as const;
    for (const [a, b, ww, dd] of [[0, d / 2 - 0.05, w, 0.1], [0, 0.05 - d / 2, w, 0.1], [w / 2 - 0.05, 0, 0.1, d], [0.05 - w / 2, 0, 0.1, d]]) this.caja(ww, 0.2, dd, en(a, b)[0], y + h, en(a, b)[1], color, giro, false);
    const hueco = (a: number, yy: number, ww: number, hh: number) => this.caja(ww, hh, 0.03, en(a, d / 2 + 0.005)[0], y + yy, en(a, d / 2 + 0.005)[1], "#33241a", giro, false);
    hueco(-w * 0.18, 0, 0.34, Math.min(0.74, h * 0.6));
    hueco(w * 0.24, h * 0.5, 0.2, 0.24);
    return this;
  }
  hecha = () => (this.p.length ? junta(...this.p) : new BufferGeometry());
}

// ---------------------------------------------------------------- el mundo
/** Lo que una vista le agrega al mundo. */
export type Vista = {
  obra: Obra;
  plantas: Recorte[];
  gente: Recorte[];
  banderas: { x: number; y: number; z: number; color: string; alto?: number }[];
  /** Parcelas sembradas, caminos de tierra y lo que haga falta pintar en el suelo. */
  pinta?: (m: Mapa) => void;
  mallas?: Mesh[];
  aguas?: { g: BufferGeometry; m: Agua }[];
  /** Cerros redondos en el horizonte: dónde (en grados), cuánto suben y qué tan anchos son. */
  cerros?: [number, number, number][];
};
/** Cuánto falta de un punto al centro de la pista más cercana. */
export const lejosDe = (c: Circuito, x: number, z: number) => {
  let m = 1e9;
  for (let i = 0; i < c.q.length; i += 2) m = Math.min(m, (c.q[i][0] - x) ** 2 + (c.q[i][1] - z) ** 2);
  return Math.sqrt(m);
};

export class Lugar3D {
  readonly fotos = new Fotos();
  readonly clima: Clima;
  readonly luz: Luz;
  readonly sol: DirectionalLight;
  /** El hueco por el que se ve el carro cuando pasa debajo del puente: x, y, qué tan grande y a qué distancia (en puntos). */
  readonly hueco = { value: new Vector4() };
  /** Lo contenta que está la gente (0 a 1), y lo mojado del suelo. */
  readonly fiesta = { value: 0.25 };
  readonly moja = { value: 0 };
  readonly nube = ruido();
  readonly uT = { value: 0 };
  private cosas: { dispose(): void }[] = [];
  private aguas: Agua[] = [];
  private telas: InstancedMesh | null = null;
  private comun: Record<string, { value: unknown }>;
  private recortes: Recortes[] = [];
  private mapa: Mapa;
  private hacia: Vector3;
  constructor(private e: Escena, private c: Circuito, aire: string, quien: string) {
    const k = (this.clima = CLIMAS[aire] ?? CLIMAS.tarde), giro = k.de[0] * RAD, alt = k.de[1] * RAD;
    this.hacia = new Vector3(Math.sin(giro) * Math.cos(alt), Math.sin(alt), Math.cos(giro) * Math.cos(alt));
    this.mapa = new Mapa([-this.hacia.x / this.hacia.y, -this.hacia.z / this.hacia.y]);
    // la luz de la mesa se apaga: aquí manda el sol, que va con quien juega
    e.sol.visible = e.sol.castShadow = false;
    for (const o of e.scene.children) if (o instanceof DirectionalLight) o.visible = false;
    e.scene.environmentIntensity = 0.5;
    this.sol = new DirectionalLight(k.sol, k.fuerza);
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 });
    this.sol.shadow.bias = -0.0012;
    this.sol.shadow.normalBias = 0.03;
    this.sol.shadow.radius = 2.6;
    e.scene.add(this.sol, this.sol.target, new HemisphereLight(k.sombra, k.rebote, k.ambiente));
    const bruma = visto(k.bruma);
    e.scene.fog = new Fog(k.bruma, ...k.lejos);
    const { nube } = this, piedra = sillares();
    this.cosas.push(nube, piedra);
    this.comun = { uT: this.uT, uFiesta: this.fiesta, uHacia: { value: this.hacia }, uSol: { value: new Color(k.sol).multiplyScalar(k.fuerza / PI) }, uSombra: { value: new Color(k.sombra).multiplyScalar((k.ambiente / PI) * 0.62) }, uBruma: { value: bruma }, uLejos: { value: { x: k.lejos[0], y: k.lejos[1] } } };
    this.luz = { uFilo: { value: new Color(k.sol).multiplyScalar(k.fuerza * 0.2) }, uMapa: { value: null }, uCabe: { value: this.mapa.cabe } };

    const v = vistaDe(c, aire, quien, this.uT);
    this.cielo(k, nube);
    this.montes(k, v.cerros ?? []);
    this.suelo(k, nube);
    this.pista(k, nube);
    this.bordes();
    if (c.puente) this.puente(k, piedra);
    this.meta(v);
    this.plantas(v.plantas);
    if (v.obra.bultos.length) {
      e.mundo.add(new Mesh(v.obra.hecha(), this.deObra(piedra)));
      v.obra.bultos.forEach((b) => this.mapa.bulto(b.p, b.y, b.h));
    }
    for (const a of v.aguas ?? []) {
      this.aguas.push(a.m);
      e.mundo.add(new Mesh(a.g, a.m));
      this.cosas.push(a.m);
    }
    for (const m of v.mallas ?? []) e.mundo.add(m), this.cosas.push(m.material as Material);
    if (v.banderas.length) this.banderas(v.banderas);
    if (v.gente.length) this.publico(v.gente);
    v.pinta?.(this.mapa);
    const t = this.mapa.textura();
    this.cosas.push(t);
    this.luz.uMapa.value = t;
  }
  listas = () => this.fotos.listas();

  // ---------------------------------------------------------------- lo lejano
  private cielo(k: Clima, nube: Texture) {
    const m = new ShaderMaterial({
      side: BackSide, depthWrite: false,
      uniforms: { uAlto: { value: visto(k.alto) }, uMedio: { value: visto(k.medio) }, uBruma: { value: visto(k.bruma) }, uSol: { value: visto(k.sol) }, uNube: { value: visto(k.nube) }, uHacia: { value: this.hacia }, uRuido: { value: nube }, uCubre: { value: k.nubes }, uT: this.uT },
      vertexShader: "varying vec3 vDir; void main() { vDir = position; gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position, 1.)).xyww; }",
      fragmentShader: `varying vec3 vDir; uniform vec3 uAlto, uMedio, uBruma, uSol, uNube, uHacia; uniform sampler2D uRuido; uniform float uCubre, uT;
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.);
  vec3 c = mix(mix(uBruma, uMedio, smoothstep(0., .1, h)), uAlto, smoothstep(.05, .46, h));
  float s = max(dot(d, uHacia), 0.);
  c += uSol * (pow(s, 10.) * .22 + pow(s, 90.) * .4) * (1. - uCubre * .7);
  // las nubes, aplastadas hacia el horizonte y con el lado del sol encendido
  vec2 p = d.xz / (h + .16) * .11 + uT * .0012;
  float n = texture2D(uRuido, p).r * .62 + texture2D(uRuido, p * 2.7 + .31).r * .38, m = texture2D(uRuido, p + uHacia.xz * .016).r * .62 + texture2D(uRuido, (p + uHacia.xz * .016) * 2.7 + .31).r * .38;
  float corte = mix(.66, .24, uCubre), tapa = smoothstep(corte, corte + .2, n) * smoothstep(.015, .11, h) * mix(.86, 1., uCubre);
  c = mix(c, uNube * (.8 + clamp((n - m) * 3.4, -.34, .3)) + uSol * pow(s, 6.) * .16, tapa * .86);
  gl_FragColor = vec4(mix(c, vec3(1.), smoothstep(.99945, .99975, s) * (1. - tapa) * (1. - uCubre)), 1.);
}` });
    const g = new Mesh(new SphereGeometry(10, 32, 16, 0, PI * 2, 0, PI / 2 + 0.35), m);
    g.frustumCulled = false;
    // de último entre lo que tapa: así solo se pinta donde se ve
    g.renderOrder = 4;
    this.e.mundo.add(g);
    this.cosas.push(m);
  }
  private montes(k: Clima, cerros: [number, number, number][]) {
    const pos: number[] = [], col: number[] = [], ix: number[] = [], n = 220, az = azarConSemilla(k.montes.length * 31 + Math.round(k.de[0])), lejos = new Color(k.bruma);
    k.montes.forEach(([hex, alto], f) => {
      const r = 200 - f * 34, c = new Color(hex), ondas = Array.from({ length: 7 }, (_, i) => [2 + i * 3 + Math.floor(az() * 3), az() * 6.28, 1 / (1 + i * 0.75)]), i0 = pos.length / 3, tono = C.copy(c).lerp(lejos, 0.55).clone();
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * PI * 2;
        let h = 0.5 + ondas.reduce((s, [w, d, q]) => s + Math.sin(a * w + d) * q, 0) * 0.17;
        h = Math.max(0.12, h) * alto;
        if (f === k.montes.length - 1 || cerros.length > 2) for (const [g, sube, ancho] of cerros) { let d = ((i / n) * 360 - g + 540) % 360 - 180; d /= ancho; h += sube * Math.exp(-d * d * 2); }
        pos.push(Math.sin(a) * r, -2, Math.cos(a) * r, Math.sin(a) * r, h * 0.45, Math.cos(a) * r, Math.sin(a) * r, h, Math.cos(a) * r);
        col.push(lejos.r, lejos.g, lejos.b, tono.r, tono.g, tono.b, c.r, c.g, c.b);
        if (i) for (const j of [0, 1]) { const q = i0 + i * 3 + j; ix.push(q, q - 3, q + 1, q + 1, q - 3, q - 2); }
      }
    });
    const g = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)).setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
    g.setIndex(ix);
    const m = new MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false, side: DoubleSide });
    this.cosas.push(m);
    this.e.mundo.add(new Mesh(g, m));
  }

  // ---------------------------------------------------------------- el suelo
  /** La sombra pintada y, si hace falta, el hueco del puente: lo comparten todos los materiales del lugar. */
  private conSombra(m: MeshLambertMaterial, clave: string, { copias = false, hueco = false, antes = "", color = "", u = {} as Record<string, { value: unknown }> } = {}) {
    m.onBeforeCompile = (s: Shader) => {
      Object.assign(s.uniforms, this.luz, u, { uHueco: this.hueco, uMoja: this.moja });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vDonde, vCara;").replace("#include <project_vertex>", `#include <project_vertex>\nvDonde = (modelMatrix * ${copias ? "instanceMatrix * " : ""}vec4(transformed, 1.0)).xyz; vCara = ${copias ? "mat3(instanceMatrix) * " : ""}objectNormal;`);
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>\nvarying vec3 vDonde, vCara; uniform sampler2D uMapa; uniform vec4 uCabe, uHueco; uniform float uMoja;\n${antes}`)
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\nvec4 arriba = texture2D(uMapa, vDonde.xz * uCabe.xy + uCabe.zw);${hueco ? "\nif (uHueco.z > 0.0 && vDonde.y > 0.75 && vViewPosition.z < uHueco.w && distance(gl_FragCoord.xy, uHueco.xy) < uHueco.z * (0.72 + 0.28 * fract(dot(floor(gl_FragCoord.xy), vec2(0.754877, 0.56984))))) discard;" : ""}`)
        .replace("#include <map_fragment>", `#include <map_fragment>\n${color}`)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directDiffuse *= vDonde.y > 1.0 ? 1.0 : 1.0 - arriba.b * 0.82; reflectedLight.indirectDiffuse *= 1.0 - arriba.b * 0.2 * step(vDonde.y, 1.0);");
    };
    m.customProgramCacheKey = () => `lugar${clave}`;
    this.cosas.push(m);
    return m;
  }
  private suelo(k: Clima, nube: Texture) {
    const [a, b, c] = k.tinte.map((x) => new Color(x));
    const m = this.conSombra(new MeshLambertMaterial(), "suelo", {
      u: { uCampo: { value: this.fotos.pide(k.campo) }, uTierra: { value: this.fotos.pide(k.tierra) }, uRuido: { value: nube }, uTinteA: { value: a }, uTinteB: { value: b }, uTinteC: { value: c } },
      antes: "uniform sampler2D uCampo, uTierra, uRuido; uniform vec3 uTinteA, uTinteB, uTinteC;",
      color: `
        float gr = texture2D(uRuido, vDonde.xz * 0.011).r, gd = texture2D(uRuido, vDonde.xz * 0.07).r, cerca = smoothstep(46.0, 12.0, vViewPosition.z);
        // dos tamaños de la misma foto: así no se nota que se repite
        vec3 ca = mix(texture2D(uCampo, vDonde.xz * 0.045 + 0.3).rgb, texture2D(uCampo, vDonde.xz * 0.19).rgb, 0.35 + 0.4 * cerca) * uTinteA * 1.9 * (0.72 + gr * 0.5);
        vec3 ti = mix(texture2D(uTierra, vDonde.xz * 0.05).rgb, texture2D(uTierra, vDonde.xz * 0.23).rgb, 0.4 + 0.4 * cerca) * uTinteB * 1.25;
        float pelada = smoothstep(0.34, 0.66, arriba.r + (gd - 0.5) * 0.9 + smoothstep(0.58, 0.74, gr) * 0.55);
        vec3 su = mix(ca, ti, pelada);
        su = mix(su, uTinteC * (0.42 + 0.5 * gd), arriba.g * 0.72);
        diffuseColor.rgb = su * mix(1.0, 0.62, uMoja);`,
    });
    const g = new CircleGeometry(190, 64).rotateX(-PI / 2), s = new Mesh(g, m);
    s.receiveShadow = true;
    this.e.mundo.add(s);
    // la tierra pelada alrededor de la pista, que se va perdiendo
    for (const [w, x] of [[9.6, 0.22], [8, 0.24], [6.6, 0.28], [5.4, 0.3]]) this.mapa.linea(this.c.q, w, `rgba(255,0,0,${x})`);
    this.mapa.linea(this.c.q, 5.2, "rgba(0,0,255,.1)");
  }
  private pista(k: Clima, nube: Texture) {
    const { c } = this, n = c.q.length, t = this.fotos.pide("t-pista"), borde = ANCHO / 2 + 0.42, filas: [number, number, number][] = [[-borde, 0.57 + (1.2 - borde) / 2.18, 0], [-borde + 0.34, 0.57 + (1.54 - borde) / 2.18, 1], [-0.6, 0.845, 1], [0.6, 0.295, 1], [borde - 0.34, 0.57 + (borde - 1.54) / 2.18, 1], [borde, 0.57 + (borde - 1.2) / 2.18, 0]];
    t.wrapS = t.wrapT = RepeatWrapping;
    const pos = new Float32Array((n + 1) * filas.length * 3), uv = new Float32Array((n + 1) * filas.length * 2), no = new Float32Array(pos.length), co = new Float32Array((n + 1) * filas.length * 4), ix: number[] = [], rep = Math.round(c.largo / 2.4);
    for (let i = 0, v = 0; i <= n; i++)
      filas.forEach(([d, u, a], j) => {
        const j0 = i % n, sube = (c.y[(j0 + 1) % n] - c.y[(j0 + n - 1) % n]) / (2 * c.ds), q = [c.q[j0][0] - c.tz[j0] * d, c.y[j0] + 0.022, c.q[j0][1] + c.tx[j0] * d];
        pos.set(q, v * 3);
        no.set([-c.tx[j0] * sube, 1, -c.tz[j0] * sube], v * 3);
        uv.set([u, (i / n) * rep], v * 2);
        co.set([1, 1, 1, a], v * 4);
        if (i && j) ix.push(v, v - 1, v - filas.length - 1, v, v - filas.length - 1, v - filas.length);
        v++;
      });
    const g = new BufferGeometry().setAttribute("position", new BufferAttribute(pos, 3)).setAttribute("normal", new BufferAttribute(no, 3)).setAttribute("uv", new BufferAttribute(uv, 2)).setAttribute("color", new BufferAttribute(co, 4));
    g.setIndex(ix);
    const m = this.conSombra(new MeshLambertMaterial({ map: t, color: k.pista, vertexColors: true, transparent: true, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), "pista", {
      hueco: true, u: { uRuido: { value: nube }, uCieloDe: { value: new Color(k.medio) } }, antes: "uniform sampler2D uRuido; uniform vec3 uCieloDe;",
      color: `
        float gr = texture2D(uRuido, vDonde.xz * 0.045).r, gd = texture2D(uRuido, vDonde.xz * 0.19 + 0.4).r;
        diffuseColor.rgb *= 1.28 * (0.8 + gr * 0.42);
        // mojada: más oscura, y en lo hondo de los surcos se ve el cielo
        float charca = uMoja * smoothstep(0.52, 0.66, gd + (0.5 - diffuseColor.g) * 0.5);
        diffuseColor.rgb = mix(diffuseColor.rgb * mix(1.0, 0.6, uMoja), uCieloDe * 0.5, charca * 0.6);`,
    });
    const s = new Mesh(g, m);
    s.receiveShadow = true;
    s.renderOrder = 5;
    this.e.mundo.add(s);
  }
  /** Las piedras de la orilla: rojas y blancas en las curvas, para verlas venir. */
  private bordes() {
    const { c } = this, paso = 0.62, n = Math.round(c.largo / paso), az = azarConSemilla(9), l: { m: Matrix4; c: Color }[] = [];
    for (let i = 0; i < n; i++) {
      const s = (i / n) * c.largo, cv = [-3, -1.5, 0, 1.5, 3].some((x) => c.cv[Math.floor((((s + x) % c.largo) + c.largo) % c.largo / c.ds) % c.q.length] >= 0);
      for (const lado of [-1, 1]) {
        const p = lugar(c, s, lado * (ANCHO / 2 + 0.17));
        if (p.y > 0.12 || (!cv && az() < 0.25)) continue;
        Q.setFromAxisAngle(Y, Math.atan2(p.rx, p.rz) + (cv ? 0 : (az() - 0.5) * 0.3));
        l.push({ m: M.compose(V.set(p.x, p.y, p.z), Q, cv ? S.set(0.3, 0.13, 0.58) : S.set(0.24 + az() * 0.1, 0.1 + az() * 0.08, 0.34 + az() * 0.2)).clone(), c: new Color(cv ? (i % 2 ? "#b8392a" : "#f6ead0") : "#cdb58c").multiplyScalar(cv ? 1 : 0.8 + az() * 0.35) });
      }
    }
    const g = new BoxGeometry(1, 1, 1, 1, 1, 1).translate(0, 0.5, 0), im = new InstancedMesh(g, this.conSombra(new MeshLambertMaterial(), "borde", { copias: true }), l.length), p = g.getAttribute("position");
    // los cantos de arriba, matados
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.5) p.setX(i, p.getX(i) * 0.72), p.setZ(i, p.getZ(i) * 0.9);
    g.computeVertexNormals();
    l.forEach((x, i) => (im.setMatrixAt(i, x.m), im.setColorAt(i, x.c)));
    im.receiveShadow = true;
    im.frustumCulled = false;
    this.e.mundo.add(im);
  }

  // ---------------------------------------------------------------- lo construido
  private deObra(piedra: Texture, hueco = false) {
    return this.conSombra(new MeshLambertMaterial({ vertexColors: true, side: hueco ? DoubleSide : 0 }), `obra${hueco}`, {
      hueco, u: { uPiedra: { value: piedra } }, antes: "uniform sampler2D uPiedra;",
      color: `
        vec3 cara = abs(normalize(vCara));
        vec2 en = cara.y > 0.62 ? vDonde.xz * 0.3 : vec2(cara.x > cara.z ? vDonde.z : vDonde.x, vDonde.y) * 0.42;
        diffuseColor.rgb *= texture2D(uPiedra, en).r * 1.24;`,
    });
  }
  /** El puente donde la pista pasa sobre sí misma: dos muros de piedra labrada, con su arco y su bóveda. */
  private puente(k: Clima, piedra: Texture) {
    const { c } = this, pu = c.puente!, n = c.q.length, W = ANCHO / 2 + 0.06, G = 0.34, ABRE = 2.95, pos: number[] = [], col: number[] = [], tono = new Color(k.pista).lerp(new Color("#d9c29a"), 0.6);
    const cara = (q: number[][], o = [1, 1, 1, 1]) => { for (const i of [0, 1, 2, 0, 2, 3]) pos.push(...q[i]), col.push(tono.r * o[i], tono.g * o[i], tono.b * o[i]); };
    const arco = (d: number) => (Math.abs(d) >= ABRE ? 0 : 0.8 + 1.08 * Math.sqrt(1 - (d / ABRE) ** 2)), desde = Math.round((pu.arriba - 13) / c.ds), hasta = Math.round((pu.arriba + 13) / c.ds);
    const punto = (i: number, d: number) => { const j = ((i % n) + n) % n; return { x: c.q[j][0] - c.tz[j] * d, z: c.q[j][1] + c.tx[j] * d, y: c.y[j] }; };
    for (const lado of [-1, 1])
      for (let i = desde; i < hasta; i++) {
        const a = punto(i, lado * W), b = punto(i + 1, lado * W), a2 = punto(i, lado * (W + G)), b2 = punto(i + 1, lado * (W + G)), da = i * c.ds - pu.arriba, db = da + c.ds;
        if (a.y < 0.03 && b.y < 0.03) continue;
        const pa = Math.min(0.42, a.y * 1.4), pb = Math.min(0.42, b.y * 1.4), ya = arco(da), yb = arco(db), v = (p: { x: number; z: number }, y: number) => [p.x, y, p.z];
        // por dentro, por arriba y por fuera (hasta el suelo, o hasta el arco)
        cara([v(a, a.y), v(b, b.y), v(b, b.y + pb), v(a, a.y + pa)], [0.72, 0.72, 1, 1]);
        cara([v(a, a.y + pa), v(b, b.y + pb), v(b2, b.y + pb), v(a2, a.y + pa)], [1.12, 1.12, 1.12, 1.12]);
        cara([v(a2, ya), v(b2, yb), v(b2, b.y + pb), v(a2, a.y + pa)], [ya ? 0.86 : 0.6, yb ? 0.86 : 0.6, 1, 1]);
        if (lado > 0 && Math.abs(da + c.ds / 2) < ABRE) {
          // la bóveda, de un muro al otro
          const o = punto(i, -(W + G)), p = punto(i + 1, -(W + G));
          cara([v(a2, ya || 0.8), v(b2, yb || 0.8), v(p, yb || 0.8), v(o, ya || 0.8)], [0.5, 0.5, 0.5, 0.5]);
        }
      }
    const g = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)).setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
    g.computeVertexNormals();
    // los costados por donde se entra, y las dovelas del arco
    const o = new Obra(), med = Math.round(pu.arriba / c.ds), giro = (i: number) => Math.atan2(c.tx[((i % n) + n) % n], c.tz[((i % n) + n) % n]);
    for (const lado of [-1, 1]) {
      const p = punto(med + Math.round((lado * (ABRE + 0.17)) / c.ds), 0);
      o.caja(2 * (W + G) - 0.02, 0.84, 0.34, p.x, 0, p.z, "#b79f78", giro(med), false);
      for (let j = 0; j < 15; j++) {
        const a = ((j + 0.5) / 15) * PI, d = -Math.cos(a) * ABRE, y = 0.8 + 1.08 * Math.sin(a), q = punto(med, 0), f = [c.tx[med % n], c.tz[med % n]], r = [-f[1], f[0]], w = lado * (W + G + 0.02);
        const b = new BoxGeometry(0.12, 0.44, 0.34).translate(0, 0.2, 0).rotateX(a - PI / 2).rotateY(giro(med)).translate(q.x + f[0] * d + r[0] * w, y, q.z + f[1] * d + r[1] * w);
        o.pon(b, j % 2 ? "#e0c9a0" : "#c9ae82");
      }
    }
    const m = this.deObra(piedra, true);
    const junto = junta(g, o.hecha());
    g.dispose();
    const x = new Mesh(junto, m);
    x.receiveShadow = true;
    this.e.mundo.add(x);
    for (const lado of [-1, 1])
      for (let i = desde; i < hasta; i += 4) {
        const a = punto(i, lado * W), b = punto(i + 4, lado * W), d = Math.abs((i + 2) * c.ds - pu.arriba);
        if (a.y > 0.1) this.mapa.bulto([[a.x, a.z], [b.x, b.z], [b.x + 0.1, b.z + 0.1], [a.x + 0.1, a.z + 0.1]], d < ABRE ? 1.8 : 0, d < ABRE ? 0.9 : a.y + 0.4);
      }
    // debajo de la bóveda siempre hay sombra
    const q = punto(med, 0);
    this.mapa.mancha(q.x, q.z, 3.6, 3.2, 0, "0,0,255", 0.75);
  }
  /** La raya de llegada y su pórtico: dos pilares con un dintel de banderines. */
  private meta(v: Vista) {
    const { c } = this, L = 256, t = document.createElement("canvas"), x = t.getContext("2d")!;
    t.width = L;
    t.height = 64;
    for (let i = 0; i < 16; i++) for (const j of [0, 1, 2, 3]) (x.fillStyle = (i + j) % 2 ? "#f7efdc" : "#4a3322"), x.fillRect(i * 16, j * 16, 16, 16);
    const p = lugar(c, 0), giro = Math.atan2(p.rx, p.rz), foto = new CanvasTexture(t);
    foto.colorSpace = "srgb";
    foto.anisotropy = 8;
    const m = this.conSombra(new MeshLambertMaterial({ map: foto, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), "meta"), g = new Mesh(new PlaneGeometry(ANCHO + 0.1, 1.05).rotateX(-PI / 2).rotateY(giro).translate(p.x, p.y + 0.034, p.z), m);
    g.receiveShadow = true;
    g.renderOrder = 6;
    m.transparent = true;
    this.cosas.push(foto);
    this.e.mundo.add(g);
    const f = [p.rx, p.rz], r = [-f[1], f[0]], en = (d: number, s = 0) => [p.x + r[0] * d + f[0] * s, p.z + r[1] * d + f[1] * s] as P;
    for (const q of [-1, 1]) {
      const [a, b] = en(q * 3.6);
      v.obra.caja(0.9, 0.5, 0.9, a, 0, b, "#cdb083", giro).caja(0.62, 5.2, 0.62, a, 0.5, b, "#e6cfa2", giro).caja(0.86, 0.22, 0.86, a, 5.7, b, "#cdb083", giro);
      v.banderas.push({ x: a, y: 7.3, z: b, color: q > 0 ? "#c02619" : "#1f63b8", alto: 1.5 });
    }
    v.obra.caja(8.1, 0.62, 0.66, p.x, 5.92, p.z, "#e9d3a8", giro);
    // los banderines del dintel
    for (let i = 0; i < 15; i++) {
      const [a, b] = en(-3.01 + (i * 6.02) / 14), tri = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array([-0.2, 0, 0, 0.2, 0, 0, 0, -0.62, 0]), 3));
      for (const s of [1, -1]) v.obra.pon(tri.clone().rotateY(giro + (s > 0 ? 0 : PI)).translate(a, 5.94, b).setAttribute("normal", new BufferAttribute(new Float32Array([f[0] * s, 0.3, f[1] * s, f[0] * s, 0.3, f[1] * s, f[0] * s, 0.3, f[1] * s]), 3)), ["#c02619", "#f3e6c8", "#eaa313", "#1f63b8"][i % 4]);
    }
  }
  private plantas(l: Recorte[]) {
    const r = new Recortes(this.fotos.pide("../accion/carros-plantas"), l, this.comun);
    this.recortes.push(r);
    this.e.mundo.add(r.malla);
    for (const x of l) if (Math.abs(x.x) < 46 && Math.abs(x.z) < 28) this.mapa.copa(x.x, x.z, x.alto, Math.abs(x.ancho), !x.inclina);
  }
  private publico(l: Recorte[]) {
    const t = this.fotos.pide("../accion/carros-gente"), r = new Recortes(t, l, this.comun, true);
    this.recortes.push(r);
    this.e.mundo.add(r.malla);
  }
  /** Las banderas: todas en una malla, y el viento en la tarjeta de video. Cada una cuelga de un lado de su asta. */
  private banderas(l: Vista["banderas"]) {
    const g = new PlaneGeometry(1, 1, 10, 3).translate(0.5, 0, 0), m = new MeshLambertMaterial({ side: DoubleSide }), im = (this.telas = new InstancedMesh(g, m, l.length));
    m.onBeforeCompile = (s: Shader) => {
      s.uniforms.uT = this.uT;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", `#include <begin_vertex>
        float va = position.x * 6.0 - uT * 5.4 + instanceMatrix[3][0] * 2.1 + instanceMatrix[3][2];
        transformed.z += sin(va) * 0.1 * position.x; transformed.y = position.y * (1.0 - 0.35 * position.x) - 0.07 * position.x * (1.0 + sin(va * 0.5));`);
    };
    l.forEach((b, i) => im.setMatrixAt(i, N.compose(V.set(b.x, b.y, b.z), Q.setFromAxisAngle(Y, 0.5 + (i % 3) * 0.16), S.set(1.15, 0.62, 1))));
    l.forEach((b, i) => im.setColorAt(i, C.set(b.color)));
    im.frustumCulled = false;
    const palos = l.map((b) => pinta(new CylinderGeometry(0.035, 0.045, b.alto ?? 2.4, 6).translate(b.x, b.y + 0.34 - (b.alto ?? 2.4) / 2, b.z), "#7a5230")), p = new Mesh(junta(...palos), new MeshLambertMaterial({ vertexColors: true }));
    this.e.mundo.add(im, p);
    this.cosas.push(m, p.material);
  }

  // ---------------------------------------------------------------- cada cuadro
  /** El sol sigue a quien juega, para que la sombra salga fina con una foto chica. */
  alumbra(x: number, y: number, z: number) {
    const q = 18 / 1024;
    // de punto en punto de la foto: así la orilla de la sombra no tiembla
    V.set(Math.round(x / q) * q, y, Math.round(z / q) * q);
    this.sol.target.position.copy(V);
    this.sol.position.copy(V).addScaledVector(this.hacia, 30);
  }
  /** Menos público y menos matas cuando el aparato no da abasto. */
  aliviana(nivel: number) {
    for (const r of this.recortes) r.cuantos(nivel > 1 ? 0.55 : 1);
  }
  pasa(dt: number) {
    if (this.e.quieto) return;
    this.uT.value += dt;
    for (const a of this.aguas) a.userData.t.value = this.uT.value;
  }
  suelta() {
    this.fotos.suelta();
    this.recortes.forEach((r) => r.suelta());
    this.cosas.forEach((x) => x.dispose());
    this.telas?.dispose();
    this.sol.shadow.dispose();
  }
}
