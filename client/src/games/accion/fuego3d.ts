/**
 * «Atrapa el fuego» en 3D: la noche, el fuego que cae y quien corre con su lámpara. Las reglas están en shared/arcade/fuego.ts; aquí
 * solo se ve. El lugar es una pintura con todas sus luces puestas: la tarjeta de video la apaga, la deja azul y fría, y la va
 * devolviendo alrededor de cada lámpara que se enciende. Todo lo que arde, chispea o moja sale de una sola malla de estampas.
 */
import {
  AddEquation, Color, CustomBlending, DataTexture, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, LatheGeometry, LinearFilter, Matrix4, Mesh, MeshStandardMaterial, OneFactor,
  OneMinusSrcAlphaFactor, PlaneGeometry, PointLight, RedFormat, SRGBColorSpace, ShaderMaterial, Texture, Vector2, Vector3, Vector4,
} from "three";
import { DURA, NOCHE, type EstadoFuego } from "@shared/arcade/fuego";
import type { Suceso } from "@shared/arcade/base";
import type { Aire, Escena } from "@/games/mesa3d/escena";
import type { Mesa3D } from "@/games/mesa3d/Lienzo";
import { armarHuesos, enPuno } from "../templo/three/esqueleto";
import { materialGente, pedirGente, tenir, uniformesFigura, type Modelo } from "../templo/three/gente";
import { computePose, newRig, type Pose } from "../templo/three/pose";
import type { Bucle } from "./bucle";
import { LUGARES_3D, MIDE, type Orilla, type Punto } from "./fuego-luces";

export const AIRE_FUEGO: Aire = { pared: "#27304d", piso: "#2b1d12", ventana: "#ffb65e", cielo: "#3b5284", sol: "#a9c3ff", fuerza: 0.6, hojas: false };
type RGB = [number, number, number];
const P = new Vector3(), M = new Matrix4(), MANO = new Float32Array(16), PI = Math.PI;
const azar = (a: number, b: number) => a + Math.random() * (b - a);
const entre = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const suave = (a: number, b: number, v: number) => { const k = entre((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
/** El color de la llama según su calor: de brasa a oro claro. Su orilla va de roja a rosada y, al final, violeta (nunca azul: el azul es el agua). */
const LLAMA: RGB[] = [[1, 0.56, 0.13], [1, 0.68, 0.17], [1, 0.78, 0.28], [1, 0.8, 0.42], [1, 0.84, 0.55]];
/** La luz que da alrededor: siempre tibia, para que nada se ponga blanco. */
const LUZ: RGB[] = [[1, 0.5, 0.14], [1, 0.56, 0.17], [1, 0.6, 0.2], [1, 0.53, 0.24], [1, 0.5, 0.34]];
const ORO: RGB = [1, 0.8, 0.32], BRASA: RGB = [1, 0.5, 0.14], AGUA: RGB = [0.5, 0.8, 1], VAPOR: RGB = [0.78, 0.85, 0.95];

// ---------------------------------------------------------------- las estampas
const RUIDO = `
float azar(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 4375.85); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar(i), azar(i + vec2(1., 0.)), f.x), mix(azar(i + vec2(0., 1.)), azar(i + vec2(1., 1.)), f.x), f.y); }`;
/** Halo, llama, chispa, gota, aro, humo, raya y sombra: la figura la hace la tarjeta de video, sin una sola imagen. */
const E = { halo: 0, llama: 1, chispa: 2, gota: 3, aro: 4, humo: 5, raya: 6, sombra: 7, viva: 8, /** Como el humo, pero de luz. */ nube: 9 } as const;
type Estampa = (typeof E)[keyof typeof E];

class Estampas {
  private n = 0;
  private g = new InstancedBufferGeometry();
  private d: InstancedBufferAttribute[];
  readonly malla: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  constructor(u: { uT: { value: number } }, private tope: number, atras: boolean) {
    const p = new PlaneGeometry(1, 1);
    this.g.index = p.index;
    this.g.setAttribute("position", p.getAttribute("position"));
    this.g.setAttribute("uv", p.getAttribute("uv"));
    this.d = ["aSitio", "aTam", "aColor"].map((k) => {
      const a = new InstancedBufferAttribute(new Float32Array(tope * 4), 4).setUsage(DynamicDrawUsage);
      this.g.setAttribute(k, a);
      return a;
    });
    this.malla = new Mesh(this.g, new ShaderMaterial({
      // la luz se suma y el humo tapa: con el color ya multiplicado, las dos cosas caben en una sola malla. Lo de atrás va con lo opaco, para quedar detrás de la gente
      uniforms: u, transparent: !atras, depthWrite: false, depthTest: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 aSitio, aTam, aColor;
varying vec2 vQ; varying vec4 vC; varying vec3 vD;
void main() {
  vQ = uv; vC = aColor; vD = vec3(aTam.z, aTam.w, aSitio.z);
  float c = cos(aSitio.w), s = sin(aSitio.w);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(aSitio.xy + mat2(c, s, -s, c) * (position.xy * aTam.xy), 0., 1.);
}`,
      fragmentShader: `varying vec2 vQ; varying vec4 vC; varying vec3 vD; uniform float uT;
${RUIDO}
void main() {
  vec2 p = vQ * 2. - 1.;
  float r = length(p), a = 0., k = 0., y = vQ.y;
  vec3 c = vC.rgb;
  if (vD.x < .5) { a = max(0., 1. - r); a = a * a * (.35 + .65 * a); }
  else if (vD.x < 1.5) {
    // la llama: redonda abajo, en punta arriba, y la punta es la que baila
    float n = ruido(vec2(p.x * 1.5 + vD.y * 9., y * 2.3 - uT * 3.3 + vD.y * 31.)) - .5;
    float x = p.x + (n * .95 + sin(y * 4.6 - uT * 7. + vD.y * 20.) * .15) * y * (.35 + y);
    float w = 1.62 * sqrt(y) * pow(max(0., 1. - y), 1.18), d = (w - abs(x)) * 1.75;
    a = smoothstep(0., .34, d);
    c = mix(c * vec3(1., .42, .16), c, smoothstep(.08, .55, d));
    c = mix(c, mix(c, vec3(1., .98, .86), .86), smoothstep(.42, .95, d + .16 - y * .5));
    k = .82;
  } else if (vD.x > 8.5) {
    float n = ruido(p * 1.5 + vD.y * 17. + uT * .12) * .62 + ruido(p * 3.4 - vD.y * 9. - uT * .2) * .38;
    a = smoothstep(1., .1, r + (n - .5) * .9);
    a *= a * .8;
  } else if (vD.x > 7.5) {
    // la de la lámpara, con lenguas: por fuera su color de orilla, luego brasa, oro y blanco en el corazón
    float n = ruido(vec2(p.x * 2.1 + 3. + vD.y * 9., y * 2.5 - uT * 3.)) * .62 + ruido(vec2(p.x * 4.3 - 7. + vD.y * 5., y * 4.8 - uT * 5.2)) * .38 - .5;
    float x = p.x + (n * 1.25 + sin(y * 4.2 - uT * 6.) * .13) * y * (.3 + y), w = 1.5 * sqrt(y) * pow(max(0., 1. - y), 1.02);
    float d = (w - abs(x)) * 1.5 + n * .42 * y, h = clamp(d * 1.12 - y * .3 + .1 + n * 1.1 * step(vD.z, -.5), 0., 1.);
    vec3 orilla = vD.z < 1.5 ? vec3(1., .2 + .1 * vD.z, .03) : vD.z < 2.5 ? vec3(1., .38, .08) : vD.z < 3.5 ? vec3(1., .2, .34) : vec3(.72, .24, .95);
    a = smoothstep(0., .4, d);
    c = mix(orilla, mix(orilla, c, .7), smoothstep(.04, .34, h));
    c = mix(c, vC.rgb, smoothstep(.24, .6, h));
    c = mix(c, vec3(1., .97, .84), smoothstep(.6, 1., h) * step(-.5, vD.z));
    k = .62 + .33 * h;
  } else if (vD.x < 2.5) { a = max(0., 1. - r); a = min(1., a * a * 1.7); c = mix(c, vec3(1., .97, .86), smoothstep(.55, .1, r)); }
  else if (vD.x < 3.5) {
    float w = 1.5 * sqrt(y) * pow(max(0., 1. - y), 1.05), d = w - abs(p.x);
    a = smoothstep(0., .14, d);
    c = mix(vec3(.05, .16, .34), c, smoothstep(.05, .34, d)) + vec3(.75, .85, .9) * smoothstep(.26, .05, length(vec2(p.x + .24, (y - .36) * 1.7)));
    k = .95;
  } else if (vD.x < 4.5) { a = smoothstep(vD.y, 0., abs(r - .84)); a *= a; }
  else if (vD.x < 5.5) {
    float n = ruido(p * 1.5 + vD.y * 17. + uT * .12) * .62 + ruido(p * 3.4 - vD.y * 9. - uT * .2) * .38;
    a = smoothstep(1., .2, r + (n - .5) * .95);
    c *= .62 + .72 * n * (.72 + .28 * y);
    k = 1.;
  } else if (vD.x < 6.5) { a = (1. - p.y * p.y) * smoothstep(1., .15, abs(p.x)); a *= a; }
  else { a = smoothstep(1., .1, r); k = 1.; }
  a *= vC.a;
  if (a < .003) discard;
  gl_FragColor = vec4(c * a, a * k);
}` }));
    this.malla.frustumCulled = false;
  }
  limpia() {
    this.n = 0;
  }
  /** `fase`: para que no se muevan todas igual (en el aro, lo grueso) · `mas`: el calor de la llama de la lámpara. */
  pon(t: Estampa, x: number, y: number, w: number, h: number, c: RGB, a = 1, fase = 0, giro = 0, mas = 0) {
    if (this.n >= this.tope || a <= 0.004) return;
    const i = this.n++, [s, m, k] = this.d;
    s.setXYZW(i, x, y, mas, giro);
    m.setXYZW(i, w, h, t, fase);
    k.setXYZW(i, c[0], c[1], c[2], a);
  }
  sube() {
    for (const a of this.d) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, this.n * 4);
      a.needsUpdate = true;
    }
    this.g.instanceCount = this.n;
  }
  suelta() {
    this.g.dispose();
    this.malla.material.dispose();
  }
}

// ---------------------------------------------------------------- el lugar
const LADO = 48, LUCES = 18;
/** La pintura del lugar, apagada, con la luz que le va volviendo. */
class Fondo {
  readonly u = {
    uA: { value: null as Texture | null }, uB: { value: null as Texture | null }, uMapa: { value: null as Texture | null }, uCa: { value: new Vector4(1, 1, 0.5, 0.5) }, uCb: { value: new Vector4(1, 1, 0.5, 0.5) }, uYo: { value: new Vector4(0.5, 0.3, 0.3, 1) },
    uCol: { value: new Vector4(-9, 0.2, 0.5, 0) }, uColB: { value: new Vector4(-9, 0.2, 0.5, 0) }, uFz: { value: new Vector2(1, 1) }, uColor: { value: new Color() }, uT: { value: 0 }, uTodo: { value: 0 }, uAmb: { value: 0 }, uPasa: { value: 0 }, uSuave: { value: 0 }, uR: { value: 1 }, uFrio: { value: 0 }, uAviva: { value: 0 }, uDestello: { value: 0 }, uAlba: { value: 0 },
    /** Cuánto se ve la noche y cuánto titilan las estrellas de cada pintura. */
    uNoA: { value: new Vector2(0.52, 1) }, uNoB: { value: new Vector2(0.52, 1) }, /** Dónde arde lo grande, hasta dónde llega y cuánto alumbra. */ uGlo: { value: new Vector4(0.5, 0.5, 0.3, 0) },
  };
  readonly malla: Mesh<PlaneGeometry, ShaderMaterial>;
  private datos = new Uint8Array(LADO * LADO);
  private mapa = new DataTexture(this.datos, LADO, LADO, RedFormat);
  private huellas: Float32Array[] = [];
  private luz = new Float32Array(LUCES);
  private meta = new Float32Array(LUCES);
  private golpe = new Float32Array(LUCES);
  orilla: Orilla = "alto";
  constructor() {
    this.mapa.minFilter = this.mapa.magFilter = LinearFilter;
    this.u.uMapa.value = this.mapa;
    this.malla = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
      uniforms: this.u, depthTest: false, depthWrite: false,
      vertexShader: "varying vec2 vS; void main() { vS = uv; gl_Position = vec4(position.xy, .999, 1.); }",
      fragmentShader: `varying vec2 vS; uniform sampler2D uA, uB, uMapa; uniform vec4 uCa, uCb, uYo, uCol, uColB, uGlo; uniform vec3 uColor; uniform vec2 uFz, uNoA, uNoB;
uniform float uT, uTodo, uAmb, uPasa, uSuave, uR, uFrio, uAviva, uDestello, uAlba;
${RUIDO}
// la pintura viene de arriba abajo, como está en el archivo
vec3 toma(sampler2D s, vec2 q) { return texture2D(s, vec2(q.x, 1. - q.y)).rgb; }
vec3 pinta(sampler2D s, vec2 q, float luz, float f, vec2 no2, vec4 col) {
  vec3 c = toma(s, q);
  // la columna de fuego ya está en la pintura: no se ve hasta que le toca, y entonces baja del cielo
  float m = smoothstep(col.y, col.y * .2, abs(q.x - col.x)) * smoothstep(col.z - .07, col.z + .01, q.y) * smoothstep(-.08, .08, 1. - col.w * 1.2 * (1. - col.z) - q.y + .04 * sin(q.x * 90. + uT * 9.));
  c = mix(c, min(c, vec3(.012, .034, .095)), m);
  float l = dot(c, vec3(.25, .62, .13)), cal = smoothstep(.15, 1.3, (c.r - c.b) / (l + .012));
  // las estrellas titilan: solo lo que es más claro que lo de al lado, para que la neblina y las paredes no salgan a cuadritos
  float e = smoothstep(.14, .5, l) * (1. - cal) * step(.52, q.y) * no2.y;
  if (e > .01) {
    vec3 k = vec3(.25, .62, .13);
    e *= smoothstep(.03, .14, l - max(dot(toma(s, q + vec2(.006, .002)), k), max(dot(toma(s, q - vec2(.006, .002)), k), dot(toma(s, q - vec2(0., .005)), k))));
    c *= 1. + e * .75 * sin(uT * 2.6 + azar(floor(q * 110.)) * 40.);
  }
  // apagado: lo que brillaba tibio es lo que más se apaga
  float v = l * (1. - .84 * cal * smoothstep(.015, .3, l)) * no2.x;
  vec3 no = v * vec3(.36, .58, 1.3) + vec3(.0015, .004, .012), si = c * f * (1. + cal * .07 * sin(uT * 9. + q.x * 21. + q.y * 13.));
  return mix(no, si, min(luz, 1.)) + c * max(0., luz - 1.) * 1.7;
}
void main() {
  vec2 qa = (vS - .5) * uCa.xy + uCa.zw, d = vec2((vS.x - uYo.x) * uR, vS.y - uYo.y);
  float r = length(d), yo = uYo.w * exp(-r * r / (uYo.z * uYo.z)), la = texture2D(uMapa, qa).r * 1.6;
  float luz = max(la, 1. - (1. - uAmb) * (1. - min(la, 1.)) * (1. - min(.96, yo)));
  vec3 c = pinta(uA, qa, max(luz, uTodo), uFz.x, uNoA, uCol);
  c = c * (1. + uAlba * .16) + vec3(1., .46, .2) * uAlba * .1 * exp(-abs(vS.y - uGlo.y) * 5.);
  // con todo encendido, la neblina del fondo también se entibia
  c *= mix(vec3(1.), vec3(1.06, .96, .78), uTodo * smoothstep(.74, .44, vS.y));
  float gl = length(vec2((vS.x - uGlo.x) * uR, (vS.y - uGlo.y) * .85)), ga = exp(-gl * gl / (uGlo.z * uGlo.z)) * uGlo.w;
  c = c * (1. + 1.5 * ga) + vec3(1., .5, .16) * ga * .05;
  if (uPasa > 0.) {
    // el lugar que sigue sale de la lámpara, dentro de un aro de luz que crece
    vec3 b = pinta(uB, (vS - .5) * uCb.xy + uCb.zw, 1. - (1. - .1) * (1. - min(.96, yo)), uFz.y, uNoB, uColB);
    float e = r - uPasa * 1.55;
    c = mix(c, b, mix(smoothstep(.03, -.03, e), uPasa, uSuave));
    c += vec3(1., .66, .26) * exp(-abs(e) * 17.) * (1. - uSuave) * (1. - uPasa * .6);
  }
  c += uColor * yo * .035;
  // avivada: la luz sale en rayos
  float g = atan(d.y, d.x);
  float ra = uAviva * pow(.5 + .5 * sin(g * 7. + uT * .9) * sin(g * 4. - uT * .6), 3.) * exp(-r * 1.9);
  c = c * (1. + 1.5 * ra) * mix(vec3(1.), vec3(1.16, 1.02, .84), uAviva * .6) + vec3(1., .5, .15) * ra * .16;
  c = mix(c, dot(c, vec3(.3, .6, .1)) * vec3(.34, .5, .95), uFrio);
  c = c * (1. + uDestello * .35) + vec3(1., .6, .24) * uDestello * .24 * exp(-r * 2.6);
  vec2 o = vS - .5;
  c *= 1. - .62 * smoothstep(.34, .82, length(o * vec2(.92, 1.)));
  // lo muy claro se acuesta sin perder su color: nada se quema en blanco
  float m = max(c.r, max(c.g, c.b));
  if (m > .55) c *= (.55 + .4 * (1. - exp(-(m - .55) / .4))) / m;
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}` }));
    this.malla.frustumCulled = false;
    this.malla.renderOrder = 0;
  }
  /** Qué tanto de la pintura se ve: llena la pantalla, y lo que sobre de alto se recorta más del cielo que del piso. */
  encaja(c: Vector4, r: number, dx: number) {
    const [w, h] = MIDE[this.orilla], i = w / h, sx = Math.min(1, r / i), sy = Math.min(1, i / r), z = 1.05;
    c.set(sx / z, sy / z, 0.5 + dx, sy / 2 + (1 - sy) * 0.3);
  }
  /** Prepara las luces de un lugar: la mancha de cada una, más chica mientras más lejos está. */
  ubica(lugar: number, todas = false) {
    const c = LUGARES_3D[lugar][this.orilla], [w, h] = MIDE[this.orilla], i = w / h, n = this.huellas.length ? 0 : LUCES;
    for (let k = 0; k < n; k++) this.huellas.push(new Float32Array(LADO * LADO));
    c.luces.forEach(([x, y], k) => {
      const f = this.huellas[k], ry = this.orilla === "alto" ? 0.045 + 0.19 * Math.abs(x - 0.5) + 0.05 * Math.max(0, y - 0.5) : 0.1 + 0.3 * Math.abs(x - 0.5) + 0.08 * Math.max(0, y - 0.5), m = 1 / (ry * ry);
      for (let b = 0; b < LADO; b++) for (let a = 0; a < LADO; a++) {
        const dx = ((a + 0.5) / LADO - x) * i, dy = 1 - (b + 0.5) / LADO - y;
        // la luz baja al piso más de lo que sube, y en el aposento no llega al cielo: a ese lo enciende el amanecer
        f[b * LADO + a] = Math.exp(-(dx * dx + dy * dy * (dy > 0 ? 0.5 : 0.85)) * m) * (lugar === 4 ? 1 - 0.94 * suave(0.6, 0.53, 1 - (b + 0.5) / LADO) * suave(0.34, 0.25, Math.abs((a + 0.5) / LADO - 0.5)) : 1);
      }
    });
    this.luz.fill(todas ? 1 : 0);
    this.meta.fill(todas ? 1 : 0);
    this.golpe.fill(0);
    this.calcula();
  }
  /** Las luces de la pintura que le tocan a la lámpara `n` de `por`. */
  static de = (n: number, por: number): [number, number] => [Math.round((n * LUCES) / por), Math.round(((n + 1) * LUCES) / por)];
  prende(n: number, por: number, yaMismo = false) {
    const [a, b] = Fondo.de(n, por);
    for (let i = a; i < b; i++) {
      this.meta[i] = 1;
      if (yaMismo) this.luz[i] = 1;
      else this.golpe[i] = 1;
    }
  }
  /** Un latido de todas las que ya alumbran. */
  late() {
    for (let i = 0; i < LUCES; i++) this.golpe[i] = Math.max(this.golpe[i], this.meta[i] * 0.8);
  }
  avanza(dt: number) {
    let cambia = false;
    for (let i = 0; i < LUCES; i++) {
      const d = this.meta[i] - this.luz[i];
      if (Math.abs(d) < 0.004 && this.golpe[i] < 0.004) continue;
      cambia = true;
      this.luz[i] += d * Math.min(1, dt * 7);
      this.golpe[i] *= Math.exp(-dt * 3.4);
    }
    if (cambia) this.calcula();
  }
  private calcula() {
    const t = this.datos, n = LADO * LADO, v: [Float32Array, number][] = [];
    for (let i = 0; i < LUCES; i++) if (this.luz[i] > 0.004) v.push([this.huellas[i], this.luz[i] * (1 + this.golpe[i] * 0.85)]);
    for (let j = 0; j < n; j++) {
      let s = 0;
      for (const [f, k] of v) s += f[j] * k;
      t[j] = Math.min(255, s * 1.25 * 159);
    }
    this.mapa.needsUpdate = true;
  }
  suelta() {
    this.mapa.dispose();
    this.malla.geometry.dispose();
    this.malla.material.dispose();
  }
}

// ---------------------------------------------------------------- la gente
/** Una persona con su esqueleto: quien lleva la lámpara, o un vecino que sale a ver. */
class Persona {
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
  /** Su postura de ahora. Con `lampara`, el brazo derecho va en alto y mira hacia arriba. */
  posa(lampara: boolean) {
    const r = this.rig, p = computePose(r);
    if (!this.m || !this.malla) return;
    p.dobla = this.m.dobla ?? 0.238;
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
type Vecino = { p: Persona; x: number; y: number; s: number; lado: number; /** De 0 (fuera) a 1 (en su sitio). */ va: number; quiere: number; llama: number };
/** Cuánto alumbra lo grande de cada lugar, hasta dónde, y desde cuándo. */
const ALUMBRA: [number, number, number][] = [[0.3, 0.3, 0.1], [0.7, 0.34, 0.5], [0.5, 0.26, 0.2], [1.3, 0.34, 0.42], [0.2, 0.34, 0.4]];
/** Dónde se paran los que salen a ver: los de más arriba están más lejos. */
const SITIOS: [number, number, number][] = [[-3.5, 1.5, 1.5], [3.55, 1.25, 1.62], [-2.15, 2.5, 1.24], [2.3, 2.6, 1.2]];

// ---------------------------------------------------------------- la escena
type Mota = { t: Estampa; x: number; y: number; vx: number; vy: number; g: number; n: number; dura: number; de: number; a: number; c: RGB; f: number; gira: number; /** Es del lugar: se queda atrás al pasar al siguiente. */ fija: boolean };
type Cometa = { x: number; y: number; a: Punto; n: number; lampara: number };
type Avisos = { suceso: (s: Suceso, x: number, y: number) => void; cuadro: () => void };
const MOTAS = 190;

export class Fuego3D implements Mesa3D {
  private fondo = new Fondo();
  private uT = { uT: { value: 0 } };
  private atras = new Estampas(this.uT, 90, true);
  private ante = new Estampas(this.uT, 430, false);
  private vasijas: InstancedMesh;
  private lampara = new Mesh(torno([[0, 0], [0.13, 0], [0.145, 0.03], [0.06, 0.1], [0.055, 0.17], [0.16, 0.25], [0.245, 0.33], [0.262, 0.4], [0.235, 0.405], [0.17, 0.33], [0, 0.3]]), barro("#b9673a", "#5a2208"));
  private luz = new PointLight("#ffb25a", 0, 16, 1.1);
  private yo: Persona;
  private molde: Persona;
  private vecinos: Vecino[];
  private pinturas = new Map<string, Promise<Texture | null>>();
  private gente = new Map<number, Modelo>();
  private motas: Mota[] = [];
  private cometas: Cometa[] = [];
  private gota = 0;
  private t = 0;
  private x = 0;
  private lx = 0;
  private lugar: number;
  /** El paso de un lugar a otro, lo grande de cada lugar y el temblor: cuánto llevan. */
  private cruza = -1;
  private gloria = -1;
  private brilla = 0;
  private tiembla = 0;
  private cae = 0;
  private cx = 0;
  private vista = { alto: 20, base: -3, dist: 42 };
  private porUnidad = 39;
  private calor = 0;
  /** A dónde va la lámpara, y si se acaba de pedir avivar. */
  mano = 0;
  private sopla = false;
  private teclas = 0;
  private v = 0;
  private dedo: { id: number; x: number; de: number; x0: number; y0: number; t: number } | null = null;
  private toque = 0;

  constructor(private e: Escena, private b: Bucle<EstadoFuego>, private avisa: Avisos) {
    this.lugar = b.e.lugares[0];
    e.sol.castShadow = false;
    e.sol.position.set(-5, 15, -9);
    e.sol.intensity = 1.5;
    e.camara.near = 4;
    this.yo = new Persona(e.mundo, 4);
    this.yo.rig.scale = 2.35;
    this.molde = new Persona(e.mundo, 3);
    this.vecinos = SITIOS.map(([x, y, s]) => ({ p: new Persona(e.mundo, 3), x, y, s, lado: Math.sign(x), va: 0, quiere: 0, llama: 0 }));
    this.vasijas = new InstancedMesh(torno([[0, 0], [0.16, 0], [0.2, 0.05], [0.33, 0.28], [0.36, 0.44], [0.3, 0.62], [0.16, 0.74], [0.13, 0.82], [0.2, 0.9], [0.17, 0.91], [0.1, 0.83], [0, 0.8]]), barro("#c97a45", "#4a1d08"), 4);
    this.vasijas.frustumCulled = false;
    this.vasijas.renderOrder = this.lampara.renderOrder = 5;
    this.atras.malla.renderOrder = 1;
    this.ante.malla.renderOrder = 9;
    this.fondo.u.uSuave.value = e.quieto ? 1 : 0;
    e.mundo.add(this.fondo.malla, this.atras.malla, this.ante.malla, this.vasijas, this.lampara, this.luz);
    e.alPaso = (dt) => this.pasa(dt);
    if (import.meta.env.DEV) Object.assign(window, { __ac: { m: this, b } });
  }
  /** Lo que hace falta para empezar: la pintura y quien corre. Lo de los lugares que siguen llega mientras se juega. */
  async listas() {
    const l = this.b.e.lugares, [f, m] = await Promise.all([this.pintura(this.lugar), pedirGente(LUGARES_3D[this.lugar].quien)]);
    this.fondo.u.uA.value = f;
    if (m) {
      this.gente.set(this.lugar, m);
      this.yo.viste(m);
      this.molde.viste({ ...m, medias: { ...m.medias, manto: m.medias.manto ? undefined : m.medias.tunica } }, true);
    }
    this.posa(0);
    this.calienta();
    void (async () => {
      // de a uno, para no quitarle la conexión a lo que ya se ve. Con un solo lugar, los que siguen hacen de vecinos
      for (const k of l.length > 1 ? l.slice(1) : [(l[0] + 1) % 5, (l[0] + 3) % 5]) {
        if (l.length > 1) await this.pintura(k);
        const g = await pedirGente(LUGARES_3D[k].quien);
        if (g) this.gente.set(k, g), this.e.renderer.initTexture(g.mapa), this.e.renderer.initTexture(g.mascara);
      }
    })();
  }
  /** Mientras el cartel de carga tapa, dibuja una vez y fuera de la vista lo que saldrá después (la vasija, y alguien con manto o sin él): si no, la primera de cada una traba el juego un instante. */
  private calienta() {
    this.dibuja(1);
    this.molde.rig.y = 90;
    this.molde.posa(false);
    this.vasijas.setMatrixAt(0, M.makeTranslation(0, 90, 0));
    this.vasijas.instanceMatrix.needsUpdate = true;
    this.vasijas.count = 1;
    this.e.renderer.render(this.e.scene, this.e.camara);
    this.molde.ver(false);
    this.vasijas.count = 0;
  }
  /** La pintura se descifra aparte, para no trabar lo que ya se está jugando. Si falla la conexión, prueba otra vez. */
  private pintura(k: number) {
    const ruta = `/arte-juegos/v1/accion/fu-${LUGARES_3D[k].id}-${this.fondo.orilla}.webp`;
    if (!this.pinturas.has(ruta)) this.pinturas.set(ruta, (async () => {
      for (let i = 0; i < 3; i++) {
        try {
          const r = await fetch(ruta);
          if (!r.ok) throw new Error(`${r.status}`);
          const t = new Texture(await createImageBitmap(await r.blob()));
          t.colorSpace = SRGBColorSpace;
          t.flipY = t.generateMipmaps = false;
          t.minFilter = LinearFilter;
          t.needsUpdate = true;
          this.e.renderer.initTexture(t);
          return t;
        } catch {
          await new Promise((s) => setTimeout(s, 700 * (i + 1)));
        }
      }
      this.pinturas.delete(ruta);
      return null;
    })());
    return this.pinturas.get(ruta)!;
  }

  // ---------------------------------------------------------------- lo que pasa
  private mota(t: Estampa, x: number, y: number, n: number, c: RGB, o: { de?: number; dura?: number; v?: number; g?: number; sube?: number; ancho?: number; a?: number; gira?: number; fija?: boolean } = {}) {
    const { de = 0.22, dura = 0.6, v = 3, g = 5, sube = 0, ancho = 0.15, a = 1, gira = 0, fija = false } = o;
    for (let i = 0; i < n; i++) {
      const w = azar(0, PI * 2), f = azar(0.3, 1) * v, m: Mota = { t, x: x + azar(-ancho, ancho), y: y + azar(-ancho, ancho), vx: Math.cos(w) * f, vy: Math.sin(w) * f + sube, g, n: 0, dura: dura * azar(0.65, 1.2), de: de * azar(0.65, 1.3), a, c, f: Math.random(), gira: azar(-gira, gira), fija };
      if (this.motas.length < MOTAS) this.motas.push(m);
      else this.motas[(this.gota = (this.gota + 1) % MOTAS)] = m;
    }
  }
  private aro(x: number, y: number, de: number, c: RGB, dura = 0.45, a = 0.9) {
    this.mota(E.aro, x, y, 1, c, { de, dura, v: 0, g: 0, ancho: 0, a });
  }
  private golpea(f: number) {
    if (!this.e.quieto) this.tiembla = Math.max(this.tiembla, f);
  }
  suceso(s: Suceso) {
    const { t: que, x = this.x, z = NOCHE.mano, n = 0, k } = s, e = this.b.e, u = this.fondo.u;
    if (que === "llama") {
      const regalo = e.final > 0 || e.fiesta > 0, oro = k === "oro" && !regalo, c = k === "oro" ? ORO : LLAMA[Math.min(1, e.calor)];
      this.cae = 1;
      this.mota(E.chispa, x, z, oro ? 11 : 5, c, { de: oro ? 0.26 : 0.19, v: oro ? 5 : 3.4, sube: 1.6, dura: oro ? 0.6 : 0.42 });
      if (oro) this.aro(x, z, 2.1, ORO, 0.4);
    } else if (que === "cae") {
      this.mota(E.chispa, x, 0.25, 4, BRASA, { de: 0.16, v: 1.8, sube: 1.4, dura: 0.4 });
      this.mota(E.humo, x, 0.4, 1, [0.5, 0.52, 0.6], { de: 0.7, v: 0.2, sube: 0.7, g: 0, dura: 0.8, a: 0.3 });
    } else if (que === "entera") {
      this.aro(this.x, z, 4.4, ORO, 0.6);
      this.mota(E.chispa, this.x, z, 20, ORO, { de: 0.28, v: 6.5, sube: 2, dura: 0.8 });
    } else if (que === "sube") {
      this.aro(this.x, z, 5.4, LUZ[n], 0.7);
      this.mota(E.chispa, this.x, z, 24, LLAMA[n], { de: 0.3, v: 7, sube: 2, dura: 0.9 });
      u.uDestello.value = Math.max(u.uDestello.value, 0.5);
    } else if (que === "aceite") {
      this.aro(x, z, 2.6, [1, 0.72, 0.28], 0.5);
      this.mota(E.chispa, x, z, 16, [1, 0.72, 0.28], { de: 0.24, v: 4, sube: 2, dura: 0.7 });
    } else if (que === "moja") {
      this.golpea(0.4);
      this.mota(E.gota, x, z, 13, AGUA, { de: 0.24, v: 5, sube: 2.4, g: 13, dura: 0.6 });
      this.mota(E.humo, x, z, 5, VAPOR, { de: 0.95, v: 1, sube: 1.9, g: -1, dura: 0.9, a: 0.5 });
    } else if (que === "vapor") this.mota(E.humo, x, z, 2, VAPOR, { de: 0.8, v: 0.8, sube: 1.5, g: -1, dura: 0.7, a: 0.42 });
    else if (que === "salpica") {
      this.mota(E.gota, x, 0.2, 3, AGUA, { de: 0.13, v: 1.9, sube: 1.9, g: 11, dura: 0.35 });
      this.aro(x, 0.1, 0.9, AGUA, 0.3, 0.3);
    } else if (que === "aviva") {
      this.golpea(0.3);
      u.uDestello.value = 1;
      for (let i = 0; i < 3; i++) this.aro(this.x, z, 7 + i * 4, ORO, 0.6 + i * 0.16);
      this.mota(E.chispa, this.x, z, 44, ORO, { de: 0.36, v: 11, sube: 2, dura: 1.1 });
    } else if (que === "deshace") this.mota(E.humo, x, z, 9, VAPOR, { de: 1.8, v: 2, sube: 1, g: 0, dura: 1.2, a: 0.5, ancho: 1.2 });
    else if (que === "lampara") {
      const [a, b] = Fondo.de(n, e.por), c = LUGARES_3D[this.lugar][this.fondo.orilla].luces;
      for (let i = a; i < b; i++) this.cometas.push({ x: this.x, y: z + 0.4, a: c[i], n: -0.08 * (i - a), lampara: i === a ? n : -1 });
      if (this.e.quieto) this.fondo.prende(n, e.por);
      this.sale(Math.floor(((n + 1) / e.por) * 2.99));
    } else if (que === "calle") {
      for (let i = 0; i < e.por; i++) this.fondo.prende(i, e.por);
      this.gloria = 0;
      this.brilla = this.lugar;
      u.uDestello.value = 0.8;
      this.aro(this.x, z, 16, ORO, 0.9);
      this.sale(4);
    } else if (que === "lugar") this.pasaA(n);
    else if (que === "rafaga") this.golpea(0.12);
    else if (que === "sopla") this.golpea(0.25);
    else if (que === "humea") this.mota(E.humo, this.x, z + 0.3, 6, [0.55, 0.58, 0.68], { de: 0.9, v: 0.5, sube: 1.8, g: -0.6, dura: 1.3, a: 0.5 });
    else if (que === "salva") {
      u.uDestello.value = 0.7;
      this.aro(this.x, z, 5, BRASA, 0.6);
      this.mota(E.chispa, this.x, z, 30, BRASA, { de: 0.3, v: 7, sube: 2, dura: 0.9 });
    } else if (que === "apaga") this.mota(E.humo, this.x, z + 0.4, 9, [0.5, 0.54, 0.64], { de: 1.3, v: 0.6, sube: 1.6, g: -0.5, dura: 1.8, a: 0.55 });
    const p = this.e.proyecta(P.set(que === "entera" ? this.x : x, que === "deshace" ? z - 1 : z, 0));
    this.avisa.suceso(s, p.x, p.y);
  }
  /** Salen los vecinos: hasta `n`, si ya llegó su modelo. */
  private sale(n: number) {
    const hay = [...this.gente].filter(([k]) => k !== this.lugar).map(([, m]) => m);
    this.vecinos.forEach((v, i) => {
      if (i >= n || v.quiere || !hay.length) return;
      v.p.viste(hay[i % hay.length], true);
      v.p.ver(true);
      v.quiere = 1;
      v.p.rig.t = azar(0, 9);
    });
  }
  /** El lugar que sigue: la luz de la lámpara lo descubre. */
  private pasaA(k: number) {
    const f = this.fondo, u = f.u;
    void this.pintura(k).then((t) => {
      u.uB.value = t ?? u.uA.value;
      f.encaja(u.uCb.value, this.e.ancho / this.e.alto, 0);
      u.uFz.value.y = LUGARES_3D[k].fuerza;
      this.esconde(k, u.uColB.value, u.uNoB.value);
      this.cruza = 0;
      this.lugar = k;
      const m = this.gente.get(k);
      if (m) this.yo.viste(m);
      this.yo.ver(true);
      for (const v of this.vecinos) (v.quiere = v.va = v.llama = 0), v.p.ver(false);
      u.uDestello.value = 0.9;
    });
  }
  private llego() {
    const f = this.fondo, u = f.u, e = this.b.e;
    u.uA.value = u.uB.value;
    u.uFz.value.x = u.uFz.value.y;
    u.uPasa.value = u.uTodo.value = u.uAlba.value = u.uGlo.value.w = 0;
    this.cruza = this.gloria = -1;
    this.motas = this.motas.filter((m) => !m.fija);
    f.ubica(this.lugar);
    this.esconde(this.lugar, this.fondo.u.uCol.value, this.fondo.u.uNoA.value);
    for (let i = 0; i < e.encendidas; i++) f.prende(i, e.por);
  }
  /** Lo que cada pintura esconde: la columna de fuego, hasta que le toca, y cuánto se ve su noche. */
  private esconde(k: number, col: Vector4, no: Vector2) {
    const g = LUGARES_3D[k][this.fondo.orilla].gloria;
    col.set(k === 1 ? g[0] : -9, this.fondo.orilla === "alto" ? 0.27 : 0.15, 1 - g[1], 0);
    // el aposento se pintó al amanecer: su noche va más oscura, y sin estrellas que titilen entre las nubes
    no.set(k === 4 ? 0.3 : 0.52, k === 4 ? 0 : 1);
  }
  /** Un punto de la pintura, en el mundo (a la altura de la lámpara, que es donde están las estampas). */
  private sitio([u, v]: Punto): [number, number] {
    const c = this.fondo.u.uCa.value, { alto, base } = this.vista, W = (alto * this.e.ancho) / this.e.alto, m = 0.04;
    const sx = entre((u - c.z) / c.x + 0.5, m, 1 - m), sy = entre((1 - v - c.w) / c.y + 0.5, m, 1 - m);
    return [this.cx + (sx - 0.5) * W, base + sy * alto];
  }

  private pasa(ms: number): boolean {
    const e = this.b.e, dt = ms / 1000;
    if (!this.b.pausa) {
      if (this.teclas) this.lleva(this.mano + (this.v += (this.teclas * 10.5 - this.v) * Math.min(1, dt * 14)) * dt);
      else this.v = 0;
      const k = this.b.corre(ms), antes = this.x;
      this.x = e.ax + (e.x - e.ax) * k;
      this.lx += ((this.x - antes) / Math.max(dt, 0.004) - this.lx) * Math.min(1, dt * 16);
      this.t += dt;
      this.uT.uT.value = this.fondo.u.uT.value = this.t;
      this.posa(dt);
      this.mueve(dt);
      this.camara();
      this.dibuja(k);
    }
    this.avisa.cuadro();
    return !this.b.pausa;
  }
  /** Quien lleva la lámpara: corre de lado hacia donde va, y quieto mira al cielo. */
  private posa(dt: number) {
    const e = this.b.e, r = this.yo.rig, v = Math.abs(this.lx), anda = entre((v - 0.25) / 2.2, 0, 1), fiesta = e.fiesta > 0 || e.final > 0 || e.fin === 1;
    r.t += dt;
    r.moving += (anda - r.moving) * Math.min(1, dt * 12);
    r.phase += dt * Math.min(21, v * 2.1);
    const mira = anda > 0.12 ? Math.sign(this.lx) * (1.28 - 0.25 * (1 - anda)) : 0.12;
    r.yaw += (mira - r.yaw) * Math.min(1, dt * 13);
    const pose: Pose = e.fin === 0 || e.fin === 0.5 ? "think" : fiesta && anda < 0.3 ? "cheer" : e.mojada > 15 && anda < 0.5 ? "gasp" : "idle";
    r.pose = pose;
    r.x = this.x - this.yo.mano.x;
    this.yo.posa(true);
    this.lampara.position.set(this.x, this.yo.mano.y + r.y - 0.1, 0.2);
    this.lampara.scale.setScalar(1.5);
    this.lampara.rotation.z = entre(-this.lx * 0.012, -0.16, 0.16);
    for (const q of this.vecinos) {
      if (!q.quiere && q.va <= 0) continue;
      const lejos = this.vista.alto * (this.e.ancho / this.e.alto) * 0.5 + 1.2, ancho = entre(lejos / 6, 1, 1.9), g = q.p.rig, antes = g.x;
      q.va = Math.min(1, q.va + dt / 1.25);
      const h = 1 - (1 - q.va) ** 2;
      g.x = q.lado * lejos + (q.x * ancho - q.lado * lejos) * h;
      g.y = q.y;
      g.z = -1;
      g.scale = q.s;
      g.t += dt;
      g.moving = q.va < 0.97 ? 1 : Math.max(0, g.moving - dt * 5);
      g.phase += Math.abs(g.x - antes) * 3.6;
      const a = g.moving > 0.4 ? -q.lado * 1.35 : -q.lado * 0.35;
      g.yaw += (a - g.yaw) * Math.min(1, dt * 9);
      g.pose = fiesta ? "cheer" : (g.t + q.x) % 9 < 2.4 ? "wave" : (g.t + q.x) % 9 > 6.6 ? "clap" : "idle";
      q.p.posa(false);
    }
  }
  private mueve(dt: number) {
    const e = this.b.e, f = this.fondo, u = f.u, x = this.x, y = NOCHE.mano, hay = e.humea || e.fin === 0 || e.fin === 0.5 ? 0 : 1;
    f.avanza(dt);
    this.calor += (e.calor - this.calor) * Math.min(1, dt * 7);
    this.cae = Math.max(0, this.cae - dt * 5.5);
    this.tiembla = Math.max(0, this.tiembla - dt);
    const va = (k: { value: number }, a: number, v: number) => (k.value += (a - k.value) * Math.min(1, dt * v)), arde = e.aviva ? Math.min(1, e.aviva / 50) : 0;
    va(u.uDestello, 0, 4.5);
    va(u.uAviva, arde, 6);
    va(u.uFrio, hay ? 0 : 0.72, 5);
    va(u.uAmb, 0.05 + 0.2 * (e.encendidas / e.por), 2);
    // la luz que lleva en la mano: con poco aceite alumbra menos
    const s = this.e.proyecta(P.set(x, y, 0)), q = hay * (0.3 + 0.7 * (e.luz / 100)), l = u.uYo.value, v = (this.vista.alto / 20.8) ** -1;
    l.set(s.x / this.e.ancho, 1 - s.y / this.e.alto, l.z + ((0.075 + 0.075 * q + 0.016 * this.calor + 0.17 * arde) * v - l.z) * Math.min(1, dt * 6), l.w + ((hay ? 0.62 + 0.28 * q : 0.12) - l.w) * Math.min(1, dt * 7));
    this.luz.position.set(x, y + 0.8, 2.1);
    this.luz.intensity = (hay * (7 + 11 * q + 3 * this.calor) + 16 * arde) * (1 + 0.06 * Math.sin(this.t * 19));
    const c = LLAMA[Math.min(4, Math.round(this.calor))];
    this.luz.color.setRGB(c[0], c[1] * 0.9, c[2] * 0.8);
    u.uColor.value.setRGB(1, 0.42, 0.14);
    // todo encendido, y lo grande de cada lugar
    if (this.gloria >= 0) {
      this.gloria += dt;
      va(u.uTodo, 1, 5);
      if (this.brilla === 4) va(u.uAlba, 1, 1.1);
      if (this.brilla === 1) u.uCol.value.w = this.e.quieto ? 1 : suave(0.15, 1.1, this.gloria);
      if (this.cruza < 0) this.grande(dt);
      const g = this.e.proyecta(P.set(...this.sitio(LUGARES_3D[this.brilla][f.orilla].gloria), 0)), [cuanto, hasta, de] = ALUMBRA[this.brilla];
      u.uGlo.value.set(g.x / this.e.ancho, 1 - g.y / this.e.alto, hasta, cuanto * suave(de, de + 0.5, this.gloria) * (1 + 0.07 * Math.sin(this.t * 13)) * (1 - u.uPasa.value));
    }
    if (this.cruza >= 0) {
      this.cruza += dt / (this.e.quieto ? 0.25 : 0.85);
      u.uPasa.value = entre(this.cruza, 0.001, 1);
      if (this.cruza >= 1) this.llego();
    }
    // las chispas
    this.motas = this.motas.filter((m) => (m.n += dt) < m.dura);
    for (const m of this.motas) {
      m.vy -= m.g * dt;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < 0.06 && m.vy < 0) (m.y = 0.06), (m.vy *= -0.35), (m.vx *= 0.6);
    }
    for (const k of this.cometas) {
      const antes = k.n;
      k.n += dt / 0.5;
      if (k.n < 0) continue;
      if (antes < 0) (k.x = x), (k.y = y + 0.4);
      if (k.n < 1) continue;
      const [a, b] = this.sitio(k.a);
      if (k.lampara >= 0) f.prende(k.lampara, e.por);
      this.mota(E.chispa, a, b, 12, ORO, { de: 0.26, v: 3.6, sube: 1.8, dura: 0.7 });
      this.aro(a, b, 2.6, ORO, 0.5);
    }
    this.cometas = this.cometas.filter((k) => k.n < 1);
    // lo que la llama va soltando, y las brasas del aire
    if (hay && Math.random() < dt * (7 + this.calor * 5 + arde * 34)) this.mota(E.chispa, x, y + 0.5, 1, c, { de: 0.15, v: 1, sube: 2.6, g: -1.4, dura: 0.7, ancho: 0.24 });
    if (!hay && Math.random() < dt * 11) this.mota(E.humo, x, y + 0.25, 1, [0.52, 0.55, 0.65], { de: 0.62, v: 0.25, sube: 1.5, g: -0.4, dura: 1.2, a: 0.4, ancho: 0.05 });
    if (e.nubes.length && Math.random() < dt * 3) u.uDestello.value = Math.max(u.uDestello.value, 0);
  }
  /** Lo que pasa cuando un lugar queda encendido del todo. */
  private grande(dt: number) {
    const t = this.gloria, [x, y] = this.sitio(LUGARES_3D[this.brilla][this.fondo.orilla].gloria), c = LUGARES_3D[this.brilla][this.fondo.orilla].luces, cada = (n: number) => Math.random() < dt * n;
    if (t < 2.6 && cada(26)) {
      // de cada lámpara suben chispas
      const [a, b] = this.sitio(c[Math.floor(Math.random() * c.length)]);
      this.mota(E.chispa, a, b, 2, ORO, { de: 0.2, v: 1, sube: 3, g: -0.6, dura: 1.2 });
    }
    if (this.brilla === 0 && t < 2.4 && cada(70)) {
      // en la colina se van encendiendo las ventanas
      const [a, b] = this.sitio([azar(0.35, 0.67), LUGARES_3D[0][this.fondo.orilla].gloria[1] + azar(-0.025, 0.06)]);
      this.mota(E.chispa, a, b, 1, ORO, { de: 0.15, v: 0, g: 0, dura: 4.5, ancho: 0, fija: true });
    }
    if (this.brilla === 1 && t < 5 && cada(34)) this.mota(E.chispa, x + azar(-0.2, 0.2), y + azar(0, 1.4), 1, ORO, { de: 0.24, v: 1.9, sube: 2.6, g: -0.5, dura: 1.1, ancho: 0.3 });
    if (this.brilla === 2) {
      // la gloria sale por la puerta
      if (t < 4.6 && cada(12)) this.mota(E.nube, x + azar(-0.6, 0.6), y + azar(-0.8, 0.8), 1, [1, 0.78, 0.42], { de: 2.6, v: 1, sube: 0.9, g: -0.2, dura: 2.2, a: 0.5, fija: true });
      if (cada(20)) this.mota(E.chispa, x, y, 1, ORO, { de: 0.2, v: 2.4, sube: 1.4, g: -0.3, dura: 1.2, ancho: 0.6 });
    }
    if (this.brilla === 3 && t > 0.42 && t - dt <= 0.42) {
      // cayó el fuego sobre el altar
      this.golpea(0.5);
      this.fondo.u.uDestello.value = 1.3;
      this.aro(x, y, 9, ORO, 0.7);
      this.mota(E.chispa, x, y + 0.4, 46, BRASA, { de: 0.34, v: 8.5, sube: 3.5, dura: 1.2 });
      this.mota(E.humo, x, y + 1, 6, [0.62, 0.5, 0.42], { de: 2, v: 1.3, sube: 2, g: -0.3, dura: 1.8, a: 0.34 });
    }
    if (this.brilla === 3 && t > 0.42 && cada(30)) this.mota(E.chispa, x, y + 0.7, 1, BRASA, { de: 0.24, v: 1.8, sube: 3.6, g: -0.8, dura: 1, ancho: 0.5 });
    // una llama sobre cada uno (Hechos 2:3)
    if (this.brilla === 4) for (const q of this.vecinos) q.llama = suave(0.5, 1.5, t) * q.va;
  }

  // ---------------------------------------------------------------- dibujar
  private dibuja(k: number) {
    const e = this.b.e, { atras: A, ante: B } = this, T = this.t, x = this.x, arde = this.fondo.u.uAviva.value, hay = e.humea || e.fin === 0 || e.fin === 0.5 ? 0 : 1, r = this.yo.rig;
    A.limpia();
    B.limpia();
    // las nubes que llueven, y las ráfagas: primero avisan y después soplan
    for (const n of e.nubes) {
      if (n.n < 0) continue;
      const a = n.ax + (n.x - n.ax) * k;
      for (let i = 0; i < 7; i++) {
        const h = Math.sin(i * 2.4) * 0.5;
        A.pon(E.humo, a + (i - 3) * 0.52, NOCHE.nube + 0.35 + h * 0.5 + Math.sin(T * 0.8 + i) * 0.05, 1.9 + h * 0.5, 1.45 + h * 0.4, i % 2 ? [0.36, 0.45, 0.66] : [0.26, 0.33, 0.52], 0.86, i / 7);
      }
    }
    for (const g of e.rafagas) {
      const q = (g.n + DURA.aviso) / DURA.aviso;
      if (q < 0) continue;
      const sopla = g.n >= 0, a = sopla ? Math.min(1, g.n / 8, (DURA.sopla - g.n) / 14) : Math.min(1, q * 3) * (0.42 + 0.3 * Math.sin(T * 16)), R = NOCHE.rafaga;
      A.pon(E.halo, g.x, 0.1, R * 3, 1.1, [0.6, 0.86, 1], a * 0.55);
      A.pon(E.aro, g.x, 0.1, R * 2.2, 0.62, [0.66, 0.9, 1], a * 0.8, 0.14);
      if (!sopla) A.pon(E.raya, g.x, 6.6, 15, R * 1.9, [0.42, 0.66, 0.9], a * 0.17, 0, PI / 2);
      else for (let i = 0; i < 13; i++) {
        const f = (i * 0.618) % 1, y = 14 - ((T * (19 + f * 12) + i * 3.7) % 14.5);
        A.pon(E.raya, g.x + (f - 0.5) * R * 1.9 + Math.sin(T * 9 + i) * 0.12, y, 3.4, 0.12 + f * 0.12, [0.72, 0.92, 1], a * 0.6, 0, PI / 2);
      }
    }
    // el viento, que se ve pasar
    const w = e.viento / 0.018;
    if (Math.abs(w) > 0.1 && !this.e.quieto) for (let i = 0; i < 9; i++) {
      const f = (i * 0.618) % 1, W = 13, p = (((T * (7 + f * 6) * Math.sign(w) + i * 2.9) % W) + W) % W;
      A.pon(E.raya, p - W / 2, 3.2 + f * 10 + Math.sin(T * 1.6 + i * 2) * 0.35, 2.6 + f * 1.6, 0.09, [0.7, 0.86, 1], Math.min(0.42, Math.abs(w) * 0.5), 0, Math.sin(T * 1.6 + i * 2) * 0.05);
    }
    this.pintaGrande();
    for (const q of this.vecinos) if (q.va > 0) {
      const g = q.p.rig;
      A.pon(E.sombra, g.x, g.y, 1.1 * q.s, 0.3 * q.s, [0, 0, 0.02], 0.5);
      if (q.llama > 0) {
        const y = g.y + q.s * (1.28 + (g.pose === "cheer" ? Math.abs(Math.sin(g.t * 7)) * 0.2 : 0)) + (1 - q.llama) * 2.4;
        B.pon(E.halo, g.x, y + 0.3, 2, 2, BRASA, 0.5 * q.llama);
        B.pon(E.llama, g.x, y + 0.34, 0.62, 0.95, LLAMA[1], q.llama, q.s);
      }
    }
    // quien corre: su sombra y el charco de luz que lleva a los pies
    A.pon(E.sombra, r.x + 0.1, 0.02, 2, 0.5, [0, 0, 0.02], 0.55);
    const nc = Math.min(4, Math.round(this.calor)), c = LLAMA[nc], lz = LUZ[nc], L = hay * (0.45 + 0.55 * (e.luz / 100)), /* con todo encendido, su halo se recoge */ H = L * (1 - 0.5 * this.fondo.u.uTodo.value), tiembla = 1 + 0.05 * Math.sin(T * 17) + 0.04 * Math.sin(T * 29);
    A.pon(E.halo, x, 0.05, 7.5, 1.7, lz, 0.3 * L);
    A.pon(E.halo, x, NOCHE.mano + 0.35, (6.4 + this.calor * 0.8 + arde * 4) * tiembla, (6.4 + this.calor * 0.8 + arde * 4) * tiembla, lz, (0.32 + 0.03 * this.calor + arde * 0.1) * H);

    // lo que cae
    let vasos = 0;
    for (const q of e.cosas) {
      const a = q.ax + (q.x - q.ax) * k, y = q.ay + (q.y - q.ay) * k, nace = suave(NOCHE.cielo + 0.1, NOCHE.cielo - 1.5, y), f = (q.i * 0.377) % 1, va = Math.atan2(q.x - q.ax, Math.max(0.03, q.ay - q.y)), g = entre(va, -1.2, 1.2) * 0.85;
      if (q.k === 3) {
        B.pon(E.raya, a, y + 0.62, 1.1, 0.16, AGUA, 0.3 * nace, 0, PI / 2);
        B.pon(E.gota, a, y, 0.52 * nace + 0.06, 0.8 * nace + 0.08, AGUA, 1, f, g);
      } else if (q.k === 2) {
        B.pon(E.halo, a, y, 2.5, 2.5, [1, 0.7, 0.3], 0.42 * nace);
        if (vasos < 4) this.vasijas.setMatrixAt(vasos++, M.makeRotationY(T * 1.6 + f * 6).multiply(MECE.makeRotationX(0.22)).setPosition(a, y - 0.48, 0).scale(P.setScalar(0.06 + 1.02 * nace)));
        B.pon(E.aro, a, y, 1.75 + Math.sin(T * 5) * 0.08, 1.75 + Math.sin(T * 5) * 0.08, [1, 0.8, 0.45], 0.55 * nace, 0.07);
      } else {
        const oro = q.k === 1, s = (oro ? 1.24 : 0.94) * (1 + 0.05 * Math.sin(T * 9 + f * 9)), z = 0.12 + 0.88 * nace;
        B.pon(E.halo, a, y, (oro ? 2.5 : 1.75) * z, (oro ? 2.5 : 1.75) * z, oro ? ORO : BRASA, oro ? 0.62 : 0.5);
        B.pon(E.raya, a - Math.sin(g) * 1.05 * s, y + Math.cos(g) * 1.05 * s, 1.9 * s * z, 0.34 * s, oro ? ORO : BRASA, 0.3 * nace, 0, PI / 2 + g);
        B.pon(E.llama, a - Math.sin(g) * 0.18 * s, y + Math.cos(g) * 0.18 * s, 0.74 * s * z, 1.16 * s * z, oro ? [1, 0.84, 0.3] : LLAMA[0], 1, f, g);
      }
    }
    this.vasijas.count = vasos;
    if (vasos) this.vasijas.instanceMatrix.needsUpdate = true;

    // la llama de la lámpara: más grande con cada calor, y da un salto con cada llama que recibe
    const boca = this.lampara.position.y + 0.58;
    (this.lampara.material as MeshStandardMaterial).emissiveIntensity = 0.25 + 1.3 * L;
    if (hay) {
      const h = (1.05 + 0.75 * (e.luz / 100) + 0.24 * this.calor + arde * 0.9) * (1 + 0.28 * this.cae) * tiembla, an = h * (0.74 + 0.02 * this.calor), g = entre(-this.lx * 0.045, -0.5, 0.5);
      B.pon(E.halo, x, boca + h * 0.34, 1.5 + 1.5 * h, 1.5 + 1.5 * h, lz, 0.42);
      if (e.mojada) B.pon(E.humo, x, boca + h * 0.5, 1.5, 1.5, VAPOR, 0.34 * Math.min(1, e.mojada / 20), 0.4);
      B.pon(E.viva, x + Math.sin(-g) * h * 0.42, boca + Math.cos(g) * h * 0.42 - 0.08, an, h, c, 1, 0, g, nc);
      if (arde > 0.02) for (let i = 0; i < 2; i++) {
        const q = (T * 0.9 + i / 2) % 1;
        B.pon(E.aro, x, NOCHE.mano, 9 * (1 - q) + 0.6, 9 * (1 - q) + 0.6, ORO, arde * q * 0.55, 0.1);
      }
    } else if (e.humea) {
      // el pábilo: una brasa, y el aro dice cuánto le queda
      const q = e.humea / DURA.humea;
      B.pon(E.chispa, x, boca + 0.02, 0.34, 0.34, [1, 0.36, 0.1], 0.75 + 0.25 * Math.sin(T * 14));
      B.pon(E.aro, x, boca + 0.1, 1 + q * 3, 1 + q * 3, [1, 0.5, 0.2], 0.5 + 0.3 * Math.sin(T * 12), 0.07);
    }
    // de la mano a la lámpara del vecino: un arco de fuego
    for (const q of this.cometas) {
      if (q.n < 0) continue;
      const [a, b] = this.sitio(q.a), n = q.n;
      for (let i = 0; i < 6; i++) {
        const j = Math.max(0, n - i * 0.035), h = j * j * (3 - 2 * j), px = q.x + (a - q.x) * h, py = q.y + (b - q.y) * h + Math.sin(j * PI) * 1.7;
        if (!i) B.pon(E.halo, px, py, 2.1, 2.1, ORO, 0.8);
        B.pon(E.chispa, px, py, 0.62 - i * 0.08, 0.62 - i * 0.08, ORO, 1 - i * 0.15);
      }
    }
    const queda = 1 - suave(0, 0.55, this.fondo.u.uPasa.value);
    for (const m of this.motas) {
      const q = m.n / m.dura, ve = m.a * (m.fija ? queda : 1);
      if (m.t === E.aro) B.pon(E.aro, m.x, m.y, m.de * (0.3 + 0.7 * (1 - (1 - q) ** 2)), m.de * (0.3 + 0.7 * (1 - (1 - q) ** 2)) * (m.y < 0.3 ? 0.3 : 1), m.c, ve * (1 - q) ** 1.5, 0.13);
      else if (m.t === E.humo || m.t === E.nube) (m.t === E.nube ? A : B).pon(m.t, m.x, m.y, m.de * (0.6 + q), m.de * (0.6 + q), m.c, ve * Math.min(1, q * 6) * (1 - q), m.f);
      else B.pon(m.t, m.x, m.y, m.de * (1 - q * 0.6), m.de * (1 - q * 0.6) * (m.t === E.gota ? 1.35 : 1), m.c, ve * (1 - q * q), m.f, m.t === E.gota ? Math.atan2(m.vx, -m.vy) : 0);
    }
    A.sube();
    B.sube();
  }
  private pintaGrande() {
    const t = this.gloria, A = this.atras, T = this.t;
    if (t < 0) return;
    const [x, y] = this.sitio(LUGARES_3D[this.brilla][this.fondo.orilla].gloria), s = this.vista.alto / 20.8, queda = 1 - suave(0, 0.55, this.fondo.u.uPasa.value), q = suave(0.2, 1.2, t) * queda;
    if (this.brilla === 1) {
      A.pon(E.halo, x, y + 4 * s, 3.4 * s, 20 * s, ORO, 0.4 * q);
      A.pon(E.halo, x, y + 0.3, 8 * s, 4.4 * s, ORO, 0.5 * q * (1 + 0.1 * Math.sin(T * 13)));
    } else if (this.brilla === 2) {
      // la puerta, llena de luz
      const p = this.fondo.orilla === "alto" ? s : 1.05;
      A.pon(E.halo, x, y, 8 * p, 9.5 * p, [1, 0.62, 0.22], 0.6 * q);
      A.pon(E.halo, x, y - 0.1 * p, 3.6 * p, 6.2 * p, [1, 0.86, 0.5], q);
      A.pon(E.halo, x, y - 0.2 * p, 2.2 * p, 4.6 * p, [1, 0.95, 0.8], q);
    } else if (this.brilla === 3) {
      if (t < 0.42) {
        const yy = y + 15 * s * (1 - (t / 0.42) ** 1.6);
        A.pon(E.halo, x, yy + 1, 7 * s, 9 * s, BRASA, 0.6);
        A.pon(E.raya, x, yy + 7 * s, 13 * s, 2.6 * s, BRASA, 0.7, 0, PI / 2);
        A.pon(E.viva, x, yy + 3.6 * s, 3 * s, 8 * s, LLAMA[2], 1, 0.3, 0, 1);
      } else {
        const f = (1 + 0.5 * Math.exp(-(t - 0.42) * 5)) * s;
        A.pon(E.halo, x, y + 1.4 * s, 9 * s, 8 * s, BRASA, 0.4 * queda);
        for (const [dx, w, h, i] of [[-0.9, 2, 2.7, 0.1], [0.95, 2, 3, 0.5], [0.1, 3.3, 5.3, 0.65], [-0.15, 2.2, 3.4, 0.3]]) A.pon(E.viva, x + dx * s, y + h * 0.4 * f - 0.3 * s, w * f, h * f, i === 0.3 ? [1, 0.86, 0.4] : LLAMA[1], queda, i, 0, -1);
      }
    } else if (this.brilla === 4) A.pon(E.halo, x, y, 15 * s, 6 * s, [1, 0.5, 0.24], 0.3 * q);
  }
  private camara() {
    const c = this.e.camara, { alto, base, dist } = this.vista, q = this.e.quieto, s = q ? 0 : this.tiembla * 0.42, cerca = 1 - this.fondo.u.uAviva.value * (q ? 0 : 0.035);
    this.cx += (this.x * (q ? 0 : 0.055) - this.cx) * 0.12;
    c.position.set(this.cx + Math.sin(this.t * 61) * s, base + alto / 2 + Math.sin(this.t * 53) * s * 0.7 - (1 - cerca) * 4, dist * cerca);
    c.lookAt(P.set(c.position.x, c.position.y, 0));
    c.updateMatrixWorld(true);
    this.fondo.encaja(this.fondo.u.uCa.value, this.e.ancho / this.e.alto, this.cx * 0.022);
  }

  // ---------------------------------------------------------------- la mano
  /** De 1 a 201 según dónde va la lámpara, y 300 más el cuadro en que se aviva. */
  mando = (): number => {
    const m = Math.round((this.mano / NOCHE.medio) * 100) + 101 + (this.sopla ? 300 : 0);
    this.sopla = false;
    return m;
  };
  aviva() {
    if (this.b.e.fervor >= 100) this.sopla = true;
  }
  private lleva(x: number) {
    this.mano = entre(x, -NOCHE.medio, NOCHE.medio);
  }
  private enX = (ev: PointerEvent) => (ev.clientX - this.e.lienzo.getBoundingClientRect().left - this.e.ancho / 2) / this.porUnidad + this.cx;
  baja(ev: PointerEvent) {
    if (this.b.pausa || this.dedo) return;
    // dos toques seguidos, con la llama llena, avivan el fuego
    if (ev.timeStamp - this.toque < 320) this.aviva();
    if (ev.pointerType === "mouse") this.lleva(this.enX(ev));
    this.dedo = { id: ev.pointerId, x: ev.clientX, de: this.mano, x0: ev.clientX, y0: ev.clientY, t: ev.timeStamp };
  }
  arrastra(ev: PointerEvent) {
    if (this.b.pausa) return;
    if (ev.pointerType === "mouse") return this.lleva(this.enX(ev));
    const d = this.dedo;
    if (d?.id !== ev.pointerId) return;
    this.lleva(d.de + ((ev.clientX - d.x) / this.porUnidad) * 1.4);
    // al llegar a la orilla no se queda con lo que sobró: al volver, responde enseguida
    if (Math.abs(this.mano) >= NOCHE.medio) (d.x = ev.clientX), (d.de = this.mano);
  }
  sube(ev: PointerEvent) {
    const d = this.dedo;
    if (d?.id !== ev.pointerId) return;
    this.dedo = null;
    // un toque corto sin arrastrar: la lámpara va hasta ahí
    if (ev.pointerType !== "mouse" && ev.timeStamp - d.t < 190 && Math.abs(ev.clientX - d.x0) < 9 && Math.abs(ev.clientY - d.y0) < 12) this.lleva(this.enX(ev));
    this.toque = ev.timeStamp - d.t < 190 ? ev.timeStamp : 0;
  }
  tecla(lado: number) {
    this.teclas = lado;
  }
  encuadra() {
    const e = this.e, r = e.ancho / e.alto, parado = r < 1, f = this.fondo, antes = f.orilla;
    // parado, la calle llena el ancho sin que el cielo quede corto; acostado, se ve casi todo lo que cae
    const alto = parado ? Math.max(9.6 / r, 18) : r > 1.95 ? 13.7 : 15, c = e.camara;
    this.vista = { alto, base: -alto * (parado ? 0.15 : 0.085), dist: alto / (2 * Math.tan((c.fov * PI) / 360)) };
    this.porUnidad = e.alto / alto;
    f.orilla = parado ? "alto" : "ancho";
    f.u.uR.value = r;
    f.u.uFz.value.x = LUGARES_3D[this.lugar].fuerza;
    if (antes !== f.orilla || !f.u.uA.value) {
      const s = this.b.e;
      f.ubica(this.lugar);
      this.esconde(this.lugar, this.fondo.u.uCol.value, this.fondo.u.uNoA.value);
      for (let i = 0; i < s.encendidas; i++) f.prende(i, s.por, true);
      if (f.u.uA.value) void this.pintura(this.lugar).then((t) => t && (f.u.uA.value = t));
    }
    this.camara();
    this.dibuja(1);
    e.pide();
  }

  suelta() {
    this.e.alPaso = null;
    this.fondo.suelta();
    this.atras.suelta();
    this.ante.suelta();
    this.yo.suelta();
    this.molde.suelta();
    for (const v of this.vecinos) v.p.suelta();
    for (const m of [this.lampara, this.vasijas]) m.geometry.dispose(), (m.material as MeshStandardMaterial).dispose();
    this.vasijas.dispose();
    for (const p of this.pinturas.values()) void p.then((t) => t?.dispose());
  }
}
const MECE = new Matrix4();
function torno(p: [number, number][]) {
  return new LatheGeometry(p.map(([x, y]) => new Vector2(x, y)), 26);
}
function barro(color: string, arde: string) {
  return new MeshStandardMaterial({ color, emissive: arde, emissiveIntensity: 0.5, roughness: 0.78, metalness: 0 });
}
