/**
 * «En seco» en 3D: el fondo del mar entre dos murallas de agua, el pueblo que camina y el sol que sale en la otra orilla.
 * Quien guía se queda en el centro y todo lo demás viene hacia acá. Las reglas están en shared/arcade/marrojo.ts; aquí solo se ve.
 */
import {
  AdditiveBlending, Color, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, MirroredRepeatWrapping, Mesh, NormalBlending, PlaneGeometry, SRGBColorSpace, ShaderMaterial, TextureLoader, Vector3,
  type Texture,
} from "three";
import { ANIMALES, GENTE, MAR, type EstadoMar } from "@shared/arcade/marrojo";
import type { Suceso } from "@shared/arcade/base";
import type { Aire, Escena } from "@/games/mesa3d/escena";
import type { Mesa3D } from "@/games/mesa3d/Lienzo";
import type { Bucle } from "./bucle";
import { FIGURAS, HOJA } from "./mar-hoja";

export const AIRE_MAR: Aire = { pared: "#5d6f72", piso: "#6b5a41", ventana: "#ffe3b0", cielo: "#cfe0ea", sol: "#ffe2b0", hojas: false };
type Figura = keyof typeof FIGURAS;
/** Cuánto mide cada píxel de la hoja: Moisés con su vara, casi dos varas de alto. */
const MIDE = 1.86 / 420, BRUMA = new Color("#f3d3a0"), P = new Vector3();
/** Hasta dónde se ve y por dónde empieza lo que ya pasó. */
const LEJOS = MAR.vista + 6, ATRAS = 9;
const azar = (a: number, b: number) => a + Math.random() * (b - a);
/** Un número fijo de 0 a 1 para cada quien. */
const suyo = (i: number, k: number) => {
  const x = Math.sin(i * 91.7 + k * 47.3) * 9631.17;
  return x - Math.floor(x);
};
type Trazo = { f: Figura; x: number; y: number; z: number; alto: number; ancho?: number; giro?: number; modo?: 0 | 1 | 2; paso?: number; zona?: number; borde?: number; color?: [number, number, number]; a?: number };

/** Muchas figuras de la misma hoja en una sola malla: paradas (0), acostadas en la arena (1) o dentro del agua (2). */
class Figuras {
  private n = 0;
  private g = new InstancedBufferGeometry();
  private d: Record<"aSitio" | "aForma" | "aUv" | "aTinte" | "aPaso", InstancedBufferAttribute>;
  readonly malla: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  constructor(u: ShaderMaterial["uniforms"], private tope: number, brilla = false) {
    const p = new PlaneGeometry(1, 1).translate(0, 0.5, 0), hace = () => new InstancedBufferAttribute(new Float32Array(tope * 4), 4);
    this.g.index = p.index;
    this.g.setAttribute("position", p.getAttribute("position"));
    this.g.setAttribute("uv", p.getAttribute("uv"));
    this.d = { aSitio: hace(), aForma: hace(), aUv: hace(), aTinte: hace(), aPaso: hace() };
    for (const [k, a] of Object.entries(this.d)) this.g.setAttribute(k, a);
    this.malla = new Mesh(this.g, new ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false, depthTest: !brilla, side: DoubleSide, blending: brilla ? AdditiveBlending : NormalBlending, defines: brilla ? { BRILLA: 1 } : {},
      vertexShader: `attribute vec4 aSitio, aForma, aUv, aTinte, aPaso;
varying vec2 vQ; varying vec4 vUvs, vTinte, vPaso; varying float vBruma;
void main() {
  vQ = uv; vUvs = aUv; vTinte = aTinte; vPaso = aPaso;
  float c = cos(aForma.y), s = sin(aForma.y);
  vec2 r = vec2(position.x * aSitio.w, position.y * aForma.x);
  vec3 p = aSitio.xyz;
  if (aForma.z > 1.5) { r.y -= .5 * aForma.x; p += vec3(0., r.y, -r.x * aForma.y); }
  else if (aForma.z > .5) { r.y -= .5 * aForma.x; r = mat2(c, s, -s, c) * r; p += vec3(r.x, 0., -r.y); }
  else { r = mat2(c, s, -s, c) * r; p += vec3(r.x, r.y * .966, -r.y * .259); }
  vec4 v = modelViewMatrix * vec4(p, 1.);
  vBruma = smoothstep(18., 62., -v.z);
  gl_Position = projectionMatrix * v;
}`,
      fragmentShader: `uniform sampler2D uHoja; uniform vec3 uBruma, uSol;
varying vec2 vQ; varying vec4 vUvs, vTinte, vPaso; varying float vBruma;
void main() {
  vec2 q = vQ;
  // los pies se levantan uno a la vez
  if (vPaso.y > 0.) q.y -= .05 * smoothstep(vPaso.y, 0., q.y) * max(0., sin(vPaso.x) * (q.x > .5 ? 1. : -1.));
  if (q.y < 0.) discard;
  vec2 u = vUvs.xy + q * vUvs.zw;
  vec4 c = texture2D(uHoja, u);
  float a = c.a * vTinte.a;
  if (a < .008) discard;
  vec3 col = c.rgb * vTinte.rgb;
#ifdef BRILLA
  gl_FragColor = vec4(col, a * (1. - vBruma));
#else
  // el sol viene de frente: el filo de arriba lo agarra y lo de abajo queda en sombra
  float arriba = texture2D(uHoja, u + vec2(0., ${(5 / HOJA.alto).toFixed(5)})).a;
  col *= mix(1., .74 + .3 * smoothstep(0., .55, vQ.y), step(.001, vPaso.z));
  col += uSol * (1. - arriba) * vPaso.z * c.a;
  gl_FragColor = vec4(mix(col, uBruma, vBruma * .82), a * (1. - smoothstep(.9, 1., vBruma)));
#endif
  #include <colorspace_fragment>
}` }));
    this.malla.frustumCulled = false;
  }
  limpia() {
    this.n = 0;
  }
  pon({ f, x, y, z, alto, ancho, giro = 0, modo = 0, paso = 0, zona = 0, borde = 0, color, a = 1 }: Trazo) {
    if (this.n >= this.tope) return;
    const [hx, hy, w, h] = FIGURAS[f], i = this.n++, d = this.d;
    d.aSitio.setXYZW(i, x, y, z, ancho ?? (alto * w) / h);
    d.aForma.setXYZW(i, alto, giro, modo, 0);
    d.aUv.setXYZW(i, hx / HOJA.ancho, 1 - (hy + h) / HOJA.alto, w / HOJA.ancho, h / HOJA.alto);
    d.aTinte.setXYZW(i, color?.[0] ?? 1, color?.[1] ?? 1, color?.[2] ?? 1, a);
    d.aPaso.setXYZW(i, paso, zona, borde, 0);
  }
  sube() {
    for (const a of Object.values(this.d)) a.needsUpdate = true;
    this.g.instanceCount = this.n;
  }
  suelta() {
    this.g.dispose();
    this.malla.material.dispose();
  }
}

/** Una chispa, una gota o una bocanada de polvo. */
type Mota = { f: Figura; brilla: boolean; x: number; y: number; m: number; vx: number; vy: number; vm: number; t: number; dura: number; de: number; a: number; color: [number, number, number]; pesa: number };
/** Alguien de la fila: dónde va y dónde le toca. */
type Persona = { f: Figura; x: number; d: number; k: number; vuelve: number };
type Avisos = { suceso: (s: Suceso, x: number, y: number) => void; cuadro: () => void };

export class Mar3D implements Mesa3D {
  private u = {
    uHoja: { value: null as Texture | null }, uAgua: { value: null as Texture | null }, uArena: { value: null as Texture | null }, uOrilla: { value: null as Texture | null },
    uBruma: { value: BRUMA }, uSol: { value: new Color("#ffd694").multiplyScalar(0.55) }, uVa: { value: 0 }, uT: { value: 0 }, uFin: { value: 0 }, uFuego: { value: 0 }, uViento: { value: 0 }, uX: { value: 0 }, uOjo: { value: 5 }, uVuelta: { value: 0 }, uCae: { value: 0 },
  };
  private bajo: Figuras;
  private paradas: Figuras;
  private brillos: Figuras;
  private agua: Mesh<PlaneGeometry, ShaderMaterial>[] = [];
  private cosas: { dispose(): void }[] = [];
  private orilla!: Mesh<PlaneGeometry, ShaderMaterial>;
  /** El mar visto desde la otra orilla, para cuando se cierra. */
  private mar!: Mesh<PlaneGeometry, ShaderMaterial>;
  private bajando: Promise<void>[] = [];
  private motas: Mota[] = [];
  private gente: Persona[] = [];
  private rastro: { m: number; x: number }[] = [];
  private peces = Array.from({ length: 9 }, (_, i) => ({ m: azar(4, 60), y: azar(1.4, 4.6), lado: i % 2 ? 1 : -1, v: azar(-1.4, 2.6), alto: azar(0.28, 0.62), k: azar(0, 6) }));
  private t = 0;
  private va = 0;
  private x = 0;
  private lx = 0;
  private tiembla = 0;
  private sigue = 0;
  private ojo = { fov: 60, dist: 11, alto: 30, sube: 17 };
  private porUnidad = 60;
  /** A dónde quiere ir quien guía. */
  mano = 0;
  private teclas = 0;
  private yo: { id: number; x: number; de: number } | null = null;

  constructor(private e: Escena, private b: Bucle<EstadoMar>, private avisa: Avisos) {
    const lector = new TextureLoader();
    const trae = (n: string, repite = false) => {
      let t!: Texture;
      this.bajando.push(new Promise((si) => (t = lector.load(`/arte-juegos/v1/accion/${n}.webp`, () => si(), undefined, () => si()))));
      t.colorSpace = SRGBColorSpace;
      if (repite) t.wrapS = t.wrapT = MirroredRepeatWrapping;
      t.anisotropy = repite ? 8 : 4;
      this.cosas.push(t);
      return t;
    };
    this.u.uHoja.value = trae("mar");
    this.u.uAgua.value = trae("mar-agua", true);
    this.u.uArena.value = trae("mar-arena", true);
    this.u.uOrilla.value = trae("mar-orilla");
    this.u.uFin.value = b.e.largo + 5;
    e.camara.far = 460;
    this.cielo();
    this.suelo();
    this.murallas();
    this.cerrado();
    this.bajo = new Figuras(this.u, 150);
    this.paradas = new Figuras(this.u, 220);
    this.brillos = new Figuras(this.u, 200, true);
    [this.bajo, this.paradas, this.brillos].forEach((f, i) => ((f.malla.renderOrder = 10 + i), e.mundo.add(f.malla)));
    e.alPaso = (dt) => this.pasa(dt);
    this.camara(0);
    if (import.meta.env.DEV) Object.assign(window, { __ac: { m: this, b } });
  }
  listas = () => Promise.all(this.bajando);

  // ---------------------------------------------------------------- lo que hay
  private malla(g: PlaneGeometry, orden: number, o: { vertexShader: string; fragmentShader: string; uniforms?: ShaderMaterial["uniforms"]; transparent?: boolean; depthTest?: boolean }) {
    const m = new Mesh(g, new ShaderMaterial({ side: DoubleSide, depthWrite: !o.transparent, ...o, uniforms: { ...this.u, ...o.uniforms } }));
    m.frustumCulled = false;
    m.renderOrder = orden;
    this.cosas.push(g, m.material);
    this.e.mundo.add(m);
    return m;
  }
  /** El amanecer, y la otra orilla con sus palmas, que se acerca. */
  private cielo() {
    this.malla(new PlaneGeometry(900, 420), 0, {
      depthTest: false,
      vertexShader: "varying vec2 vP; uniform float uOjo; void main() { vec3 p = vec3(position.x, position.y + 60., -400.); vP = vec2(p.x, p.y - uOjo) / 400.; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }",
      fragmentShader: `varying vec2 vP; uniform sampler2D uAgua; uniform float uT;
void main() {
  float h = max(0., vP.y);
  vec3 c = mix(vec3(1., .80, .48), vec3(.98, .66, .44), smoothstep(0., .07, h));
  c = mix(c, vec3(.86, .66, .62), smoothstep(.05, .2, h));
  c = mix(c, vec3(.42, .60, .80), smoothstep(.14, .5, h));
  float n = texture2D(uAgua, vec2(vP.x * .35 + uT * .0012, h * 1.7)).g, n2 = texture2D(uAgua, vec2(vP.x * .9 - uT * .001, h * 4.)).g;
  c = mix(c, vec3(1., .84, .66), smoothstep(.34, .8, n * .7 + n2 * .4) * smoothstep(.02, .12, h) * smoothstep(.62, .2, h) * .75);
  float d = length(vP - vec2(0., .045));
  c += vec3(1., .74, .36) * (exp(-d * 9.) * .7 + smoothstep(.034, .029, d) * 1.4);
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}` });
    this.orilla = this.malla(new PlaneGeometry(1, 1).translate(0, 0.5, 0), 1, {
      transparent: true, uniforms: { uClaro: { value: 0 } },
      vertexShader: "varying vec2 vQ; void main() { vQ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: `varying vec2 vQ; uniform sampler2D uOrilla; uniform vec3 uBruma; uniform float uClaro;
void main() {
  vec4 c = texture2D(uOrilla, vQ);
  if (c.a < .01) discard;
  gl_FragColor = vec4(mix(uBruma * 1.06, c.rgb, uClaro), c.a * smoothstep(0., .06, min(vQ.x, 1. - vQ.x)));
  #include <colorspace_fragment>
}` });
  }
  private suelo() {
    const g = new PlaneGeometry(1, 1, 1, 60).rotateX(-Math.PI / 2);
    this.malla(g, 2, {
      vertexShader: `varying float vX, vM, vZ; uniform float uVa, uVuelta;
void main() { vec3 p = vec3(position.x * (90. + 320. * uVuelta), 0., (position.z - .5) * 260. + 14.); vX = p.x; vM = uVa - p.z; vec4 v = modelViewMatrix * vec4(p, 1.); vZ = -v.z; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `varying float vX, vM, vZ; uniform sampler2D uArena, uAgua; uniform vec3 uBruma; uniform float uT, uFin, uFuego, uVa, uX, uViento, uVuelta;
void main() {
  vec3 c = texture2D(uArena, vec2(vX * .185 + .5, vM * .185)).rgb;
  c = pow(c, vec3(1.22)) * vec3(1.05, .93, .80);
  float on = sin(vM * .37 + vX * .6) * sin(vM * .13 - vX * .9) * .5 + .5;
  c *= .82 + .26 * on;
  // de ida, lo seco está adelante; ya del otro lado, está aquí y el mar queda adelante
  float seco = mix(smoothstep(uFin - 1.5, uFin + 5., vM), smoothstep(uFin + 1.5, uFin - 2., vM), uVuelta), d = 3.02 - abs(vX);
  vec3 a = texture2D(uAgua, vec2(vM * .09 + uT * .015, vX * .2 + uT * .03)).rgb, a2 = texture2D(uAgua, vec2(vM * .21 - uT * .03, vX * .33 - uT * .02)).rgb, a3 = texture2D(uAgua, vec2(vM * .62 + uT * .02, vX * .74 - uT * .04)).rgb;
  // la luz que baila en el fondo, como cuando el sol pasa por el agua
  float baila = pow(clamp(1. - abs(a.g - a2.g) * 3.4, 0., 1.), 5.);
  c += vec3(.95, .85, .55) * baila * .16 * (1. - seco);
  // mojada junto al muro, con su reflejo
  float moja = smoothstep(1.7, 0., d) * (1. - seco);
  c = mix(c, c * vec3(.40, .50, .50) + vec3(.02, .17, .18) * (.6 + a.g), moja * .9);
  float orla = d + .24 * sin(vM * .8 + uT * 1.3 + sign(vX)) + (a2.g - .42) * .9 + (a3.g - .42) * .55;
  float espuma = smoothstep(.52, .36, orla) * (.35 + .65 * smoothstep(.30, .52, a3.g + (.5 - orla) * .5)) * (1. - seco), hilo = smoothstep(.07, .0, abs(orla - .80)) * .5 * (1. - seco);
  c = mix(c, vec3(.86, .97, .95) * (.52 + .85 * a3.g), clamp(espuma * .95 + hilo, 0., 1.));
  c = mix(c, vec3(.78, .60, .36) * (.8 + .3 * on), seco * .5);
  // el brillo del sol, de frente
  c += vec3(1., .74, .38) * smoothstep(26., 70., vZ) * smoothstep(3.4, .2, abs(vX)) * (.10 + .30 * pow(a2.g, 2.));
  c += vec3(1., .40, .08) * uFuego * .55 * exp(-length(vec2(vX - uX, vM - uVa)) * .42);
  c = mix(c, uBruma, smoothstep(16., 86., vZ) * .92);
  // visto desde la otra orilla, allá lejos ya es mar
  c = mix(c, vec3(.53, .64, .60), uVuelta * max(smoothstep(74., 96., vZ), smoothstep(44., 46., abs(vX))));
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}` });
  }
  private murallas() {
    for (const lado of [-1, 1]) {
      const g = new PlaneGeometry(1, 1, 90, 22);
      this.agua.push(this.malla(g, 3, {
        transparent: true, uniforms: { uLado: { value: lado } },
        vertexShader: `varying float vH, vM, vZ; uniform float uVa, uT, uLado;
void main() {
  float z = (position.x - .5) * 150. + 12., h = position.y + .5, m = uVa - z;
  vH = h; vM = m;
  float alto = 7.6 + sin(m * .21 + uLado) * .5 + sin(m * .083 + uT * .5 + uLado * 2.) * .5;
  float x = 3.02 + .42 * sin(h * 2.7) - 1.15 * h * h * h;
  x += (sin(m * .5 + uT * 1.1 + h * 3. + uLado) * .09 + sin(m * 1.3 - uT * 1.7 + h * 5.) * .045) * (.25 + h);
  vec4 v = modelViewMatrix * vec4(uLado * x, h * alto, z, 1.);
  vZ = -v.z;
  gl_Position = projectionMatrix * v;
}`,
        fragmentShader: `varying float vH, vM, vZ; uniform sampler2D uAgua; uniform vec3 uBruma; uniform float uT, uFin, uLado, uFuego;
void main() {
  vec2 u = vec2(vM * .040 * uLado, vH * .62 + .1);
  vec3 a = texture2D(uAgua, u + vec2(uT * .010, uT * .035)).rgb;
  vec3 b = texture2D(uAgua, u * vec2(2.1, 1.8) + vec2(-uT * .016, -uT * .06) + a.gb * .10).rgb;
  vec3 e = texture2D(uAgua, u * vec2(3.6, 4.2) + vec2(uT * .02, uT * .10) + b.gb * .12).rgb;
  float n = b.g * .6 + e.g * .4;
  // hondo y oscuro abajo; arriba el sol lo atraviesa
  vec3 c = mix(vec3(.003, .055, .075), vec3(.022, .27, .29), smoothstep(-.05, .8, vH));
  c = mix(c, vec3(.13, .56, .54), smoothstep(.55, 1.1, vH + (n - .4) * .35) * .7);
  c *= .30 + 1.75 * mix(a.g, n, .6);
  // el sol lo atraviesa por donde es más delgado
  c += vec3(.95, .86, .52) * pow(max(0., a.r + b.r - .28), 1.6) * .34 * smoothstep(.2, 1., vH);
  c += vec3(.55, .95, .88) * pow(max(0., n - .36), 2.) * 1.1 * (.3 + vH);
  // chorros que bajan, la cresta y la espuma del pie
  c += vec3(.75, 1., .96) * smoothstep(.54, .80, e.g) * .17 * (.25 + vH);
  float cresta = smoothstep(.915, .99, vH + (b.g - .45) * .10 + (e.g - .45) * .07), golpea = texture2D(uAgua, vec2(vM * .41, vH * 4.6 - uT * .16)).g, pie = smoothstep(.085, .0, vH + (golpea - .45) * .17);
  c = mix(c, vec3(.93, 1., .98) * (.60 + .75 * e.g), cresta * .88);
  c = mix(c, vec3(.80, .96, .94) * (.18 + 1.35 * golpea), pie * .86);
  c += vec3(1., .42, .10) * uFuego * .16 * smoothstep(16., 2., vZ) * (1. - vH);
  c = mix(c, uBruma * vec3(.80, .93, .96), smoothstep(12., 88., vZ) * .72);
  float punta = uFin + 1. + (b.g - .45) * 7. - vH * 5.;
  float al = (1. - smoothstep(.965, 1., vH + (e.g - .45) * .06)) * (1. - smoothstep(punta - .8, punta + .4, vM));
  if (al < .01) discard;
  gl_FragColor = vec4(c, al);
  #include <colorspace_fragment>
}` }));
    }
  }

  /**
   * El mar partido en dos, de frente: las dos murallas y el camino en medio son una sola tela que se levanta. Con `uCae` (0 a 1) se viene
   * abajo de lejos a cerca: la cresta se hincha, las dos olas corren hacia el medio, chocan y el agua queda quieta.
   */
  private cerrado() {
    this.mar = this.malla(new PlaneGeometry(1, 1, 104, 84), 3, {
      vertexShader: `varying vec3 vP; varying float vQ; uniform float uT, uCae;
void main() {
  float s = position.x * 2., a = abs(s), t = position.y + .5;
  float ax = a < .5 ? a * 8.8 : 4.4 + (a - .5) * (a - .5) * 240.;
  float x = sign(s) * ax, z = -4. - pow(t, 1.7) * 116. + .34 * sin(uT * .9 + x * .5) * (1. - t);
  float q = clamp(uCae * 1.6 - (1. - t) * .6, 0., 1.);
  float pie = 3.02 + .18 * sin(z * .5 + uT * 1.1) + .10 * sin(z * 1.3 - uT * 1.7) - 3.7 * smoothstep(0., .55, q), w = .45 + 5.5 * smoothstep(.1, .9, q);
  float y = (5.2 + .25 * sin(z * .21) + .16 * sin(x * .35 + uT * .7 + z * .2)) * mix(1., .04, smoothstep(.3, 1., q)) * smoothstep(pie, pie + w, ax);
  y += 1.3 * exp(-pow((ax - pie - w * .8) / .9, 2.)) * smoothstep(0., .25, q) * (1. - smoothstep(.35, .7, q));
  y += smoothstep(.38, .55, q) * (1. - smoothstep(.6, .95, q)) * (3.2 + 1.5 * sin(z * 1.7) * sin(z * .63 + 2.)) * exp(-ax * ax * .9);
  y += smoothstep(.55, 1., q) * (.34 + .09 * sin(x * .8 + uT * 1.3) * sin(z * .6 - uT) + .05 * sin(z * 1.9 + uT * 2.1 + x));
  y *= smoothstep(0., .035, t);
  vP = vec3(x, y, z); vQ = q;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 1.);
}`,
      fragmentShader: `varying vec3 vP; varying float vQ; uniform sampler2D uAgua; uniform vec3 uBruma; uniform float uT;
void main() {
  if (vP.y < .03) discard;
  vec3 n = abs(normalize(cross(dFdx(vP), dFdy(vP))));
  float k = smoothstep(.3, .78, n.y), lado = mix(vP.z, vP.x + 7., step(n.x, n.z));
  // dos capas torcidas entre sí y sin sus manchas grandes (la misma pintura, borrosa, se le resta): así no se nota dónde se repite
  vec2 g1 = mat2(.80, .60, -.60, .80) * vP.xz * .05 + vec2(uT * .010, uT * .014), g2 = mat2(.42, -.91, .91, .42) * vP.xz * .16 - vec2(uT * .02, uT * .03);
  vec3 fa = texture2D(uAgua, g1).rgb - texture2D(uAgua, g1, 4.).rgb + vec3(.10, .40, .42), fb = texture2D(uAgua, g2 + fa.rg * .1).rgb - texture2D(uAgua, g2, 4.).rgb + vec3(.10, .42, .44);
  vec3 a = mix(texture2D(uAgua, vec2(lado * .05, vP.y * .11 + uT * .05)).rgb, fa, k), b = mix(texture2D(uAgua, vec2(lado * .16, vP.y * .34 + uT * .14) + a.rg * .1).rgb, fb, k);
  vec3 c = mix(vec3(.004, .06, .08), vec3(.03, .30, .32), clamp(vP.y / 5.2, 0., 1.) * (1. - k) + k * .55) * (.4 + 1.6 * mix(a.g, b.g, .5));
  c += vec3(.55, .95, .88) * pow(max(0., b.g - .36), 2.) * 1.3;
  // la espuma: el pie del muro, las crestas que se vienen abajo y el choque
  float cae = smoothstep(.04, .3, vQ) * (1. - smoothstep(.72, 1., vQ)), orilla = mix(1., smoothstep(-8.5, -4.2, vP.z), smoothstep(.6, 1., vQ));
  float espuma = smoothstep(.5, .1, vP.y + (b.g - .42) * 1.1) * .8 * orilla + cae * smoothstep(.34, .60, b.g * .8 + a.g * .25 + .26 * smoothstep(5., 0., abs(vP.x)));
  c = mix(c, vec3(.90, .99, .97) * (.30 + 1.25 * b.g), clamp(espuma, 0., .94));
  // el sol sobre el agua
  c += vec3(1., .78, .42) * k * pow(b.g, 3.) * 2.4 * exp(-pow(vP.x / (2.4 + abs(vP.z) * .14), 2.)) * smoothstep(-3., -26., vP.z);
  gl_FragColor = vec4(mix(c, vec3(.60, .68, .62), smoothstep(-16., -112., vP.z) * .8), 1.);
  #include <colorspace_fragment>
}` });
    this.mar.visible = false;
  }

  // ---------------------------------------------------------------- lo que pasa
  private mota(f: Figura, brilla: boolean, x: number, y: number, m: number, cuantas: number, o: { color?: [number, number, number]; fuerza?: number; de?: number; dura?: number; pesa?: number; a?: number; ancho?: number; sube?: number } = {}) {
    const { color = [1, 1, 1], fuerza = 1, de = 0.2, dura = 0.7, pesa = 6, a = 1, ancho = 0.3, sube = 2.2 } = o;
    for (let i = 0; i < cuantas; i++) {
      const p: Mota = { f, brilla, x: x + azar(-ancho, ancho), y: y + azar(0, ancho), m: m + azar(-ancho, ancho), vx: azar(-1.6, 1.6) * fuerza, vy: azar(0.4, 1) * sube * fuerza, vm: azar(-1, 1) * fuerza, t: 0, dura: dura * azar(0.6, 1.2), de: de * azar(0.6, 1.3), a, color, pesa };
      if (this.motas.length < 170) this.motas.push(p);
      else this.motas[(this.sigue = (this.sigue + 1) % 170)] = p;
    }
  }
  suceso(s: Suceso) {
    const { t: que, x = this.x, z = this.va, n = 0, k } = s;
    if (que === "junta") {
      this.gente.unshift({ f: k as Figura, x, d: this.va - z, k: Math.floor(azar(0, 999)), vuelve: 0 });
      this.mota("punto", true, x, 0.9, z, 9, { color: [1, 0.78, 0.36], de: 0.16, dura: 0.6 });
      this.mota("aro", true, x, 0.05, z, 1, { color: [1, 0.85, 0.5], de: 1.1, dura: 0.4, fuerza: 0, pesa: 0 });
    } else if (que === "familia") this.mota("punto", true, x, 1.3, z, 26, { color: [1, 0.7, 0.25], de: 0.22, dura: 1, fuerza: 1.7 });
    else if (que === "brasa") this.mota("punto", true, x, 0.6, z, 4, { color: [1, 0.55, 0.18], de: 0.16, dura: 0.45 });
    else if (que === "tropieza") {
      this.tiembla = 0.5;
      this.mota("polvo", false, x, 0.2, z, 9, { color: [0.86, 0.72, 0.52], de: 0.7, dura: 0.8, pesa: 0.4, a: 0.75 });
      // los que se rezagan: se ven quedarse
      for (let i = 0; i < Math.min(n, this.gente.length); i++) this.gente[Math.min(this.gente.length - 1, 1 + i * 2)].vuelve = 1;
      while (n < this.gente.filter((p) => p.vuelve === 1).length) this.gente.find((p) => p.vuelve === 1)!.vuelve = 0;
      let faltan = n - this.gente.filter((p) => p.vuelve === 1).length;
      for (const p of this.gente) if (faltan > 0 && !p.vuelve) (p.vuelve = 1), faltan--;
    } else if (que === "alcanzan") {
      const l = this.gente.filter((p) => p.vuelve);
      this.gente = [...this.gente.filter((p) => !p.vuelve), ...l.map((p) => ({ ...p, vuelve: 0, d: Math.max(p.d, 7) }))];
    } else if (que === "rompe") {
      this.tiembla = 0.25;
      this.mota("punto", true, x, 0.6, z, 22, { color: [1, 0.5, 0.14], de: 0.3, dura: 0.8, fuerza: 2.2 });
      this.mota("polvo", false, x, 0.3, z, 7, { color: [0.7, 0.62, 0.5], de: 0.9, dura: 0.8, pesa: 0.5, a: 0.7 });
    } else if (que === "ola" || que === "charco") {
      this.mota("punto", false, x, 0.2, z, que === "ola" ? 26 : 12, { color: [0.9, 1, 1], de: que === "ola" ? 0.3 : 0.18, dura: 0.7, fuerza: que === "ola" ? 2 : 1.2, ancho: que === "ola" ? 0.9 : 0.4, a: 0.9 });
      if (que === "ola") this.tiembla = 0.22;
    } else if (que === "enreda") this.mota("polvo", false, x, 0.2, z, 6, { color: [0.42, 0.46, 0.2], de: 0.35, dura: 0.6, a: 0.8 });
    else if (que === "columna") {
      this.tiembla = 0.3;
      this.mota("punto", true, x, 0.4, z, 50, { color: [1, 0.55, 0.16], de: 0.42, dura: 1.2, fuerza: 2.6, sube: 3.4 });
    } else if (que === "pandero" || que === "viento") this.mota("punto", true, x, 1, z, 22, { color: que === "viento" ? [0.6, 0.95, 1] : [1, 0.82, 0.4], de: 0.26, dura: 0.9, fuerza: 1.8 });
    else if (que === "llego") for (let i = 0; i < 5; i++) this.mota("punto", true, azar(-2, 2), 1.4, this.va + azar(-2, 4), 12, { color: [1, 0.8, 0.4], de: 0.26, dura: 1.4, fuerza: 2, sube: 3 });
    const p = this.e.proyecta(P.set(x, 1.7, this.va - z));
    this.avisa.suceso(s, p.x, p.y);
  }
  private pasa(ms: number): boolean {
    const e = this.b.e, dt = ms / 1000;
    if (!this.b.pausa) {
      if (this.teclas) this.mano = Math.min(MAR.medio, Math.max(-MAR.medio, this.mano + this.teclas * dt * 7.5));
      const k = this.b.corre(ms), antes = this.x;
      // al llegar siguen caminando un poco más
      if (e.fin === 1) this.sigue2 += dt * e.v * Math.max(0, 1 - this.sigue2 / 9);
      if (this.cierre === null) this.va = e.az + (e.z - e.az) * k + this.sigue2;
      if (e.fin === 1 && !this.e.quieto) this.final(dt);
      this.x = e.ax + (e.x - e.ax) * k;
      this.lx += ((this.x - antes) / Math.max(dt, 0.004) - this.lx) * Math.min(1, dt * 12);
      this.t += dt;
      this.tiembla = Math.max(0, this.tiembla - dt);
      this.mueve(dt);
      this.dibuja();
      this.camara(dt);
    }
    this.avisa.cuadro();
    return !this.b.pausa;
  }
  private sigue2 = 0;
  /** El final: cuánto hace que llegaron, cuánto hace que se ve el mar desde la orilla, y lo que ya se dijo. */
  private tras = 0;
  private cierre: number | null = null;
  private dicho = 0;
  /** «Y el mar se cerró» (Éxodo 14:26-28): un destello, y se ve desde la otra orilla, con el pueblo a salvo. */
  private final(dt: number) {
    this.tras += dt;
    const di = (n: number, t: string) => {
      if (this.dicho >= n) return;
      this.dicho = n;
      this.avisa.suceso({ t }, 0, 0);
    };
    if (this.tras > 1.35) di(1, "destello");
    if (this.tras < 1.62) return;
    if (this.cierre === null) {
      this.cierre = 0;
      Object.assign(this.u.uVuelta, { value: 1 });
      this.u.uFin.value = this.va + 4;
      this.orilla.visible = false;
      this.agua.forEach((m) => (m.visible = false));
      this.mar.visible = true;
      this.motas = [];
      for (const p of this.gente) p.x -= this.x;
    }
    const s = (this.cierre += dt), c = Math.min(1, Math.max(0, (s - 1.25) / 3.5)), cae = c * c * (3 - 2 * c);
    this.u.uCae.value = cae;
    if (s > 0.35) di(2, "vara");
    if (s > 1.25) di(3, "cae");
    if (s > 2.9) di(4, "choca");
    if (s > 4.5) di(5, "calma");
    if (s > 7.1) di(6, "listo");
    // el polvo de los carros, allá adentro, hasta que el agua lo tapa
    if (s < 2.6 && Math.random() < dt * 26) this.mota("polvo", false, azar(-1.8, 1.8), 0.1, this.va + azar(30, 44) - s * 5, 1, { color: [0.62, 0.48, 0.32], de: 2.4, dura: 1.1, pesa: -0.5, a: 0.5, sube: 1.4 });
    // por donde va cayendo, salta la espuma
    if (cae > 0.02 && cae < 0.97) {
      const lejos = Math.min(1, Math.max(0, 1 - (cae * 1.6 - 0.5) / 0.6)), m = this.va + 4 + lejos ** 1.7 * 116;
      this.tiembla = Math.max(this.tiembla, 0.1 + 0.5 * (1 - lejos));
      if (Math.random() < dt * 60) this.mota("polvo", false, azar(-2.4, 2.4), azar(0.4, 2.6), m + azar(-4, 2), 2, { color: [0.95, 1, 0.99], de: 1.5 + lejos * 1.6, dura: 0.85, pesa: 5, a: 0.72, sube: 5.4, ancho: 1.4 });
      if (Math.random() < dt * 30) this.mota("punto", true, azar(-2, 2), 1.4, m + azar(-3, 1), 3, { color: [0.8, 1, 1], de: 0.2, dura: 0.9, fuerza: 1.8, sube: 4.4, ancho: 1.6 });
    }
  }
  /** Los que vienen detrás caminan por donde pasó quien guía, en filas de cuatro. */
  private mueve(dt: number) {
    const r = this.rastro;
    r.push({ m: this.va, x: this.x });
    while (r.length > 2 && r[1].m < this.va - 12) r.shift();
    let j = 0;
    this.gente.forEach((p, i) => {
      if (p.vuelve) {
        // se rezaga y sale de la vista
        p.d = Math.min(26, p.d + dt * 6.5);
        return;
      }
      const s = j++, fila = Math.floor(s / 4), d = 1.05 + fila * 1.02 + (s % 2) * 0.4 + suyo(p.k, 1) * 0.26;
      const lado = ([-0.44, 0.46, -1.3, 1.34][s % 4] + (suyo(p.k, 2) - 0.5) * 0.26) * (1 - Math.min(0.25, Math.abs(this.x) * 0.09));
      let a = r.length - 1;
      while (a > 0 && r[a].m > this.va - d) a--;
      const x = Math.min(2.4, Math.max(-2.4, r[a].x + lado));
      p.d += Math.min(dt * 7, Math.max(-dt * 9, d - p.d));
      p.x += (x - p.x) * Math.min(1, dt * (7 - Math.min(4, fila)));
      if (i > 60) p.d = d;
    });
    for (const p of this.peces) {
      p.m += p.v * dt;
      if (p.m < this.va - 8) (p.m = this.va + azar(40, 60)), (p.y = azar(1.4, 4.6)), (p.v = azar(-1.4, 2.6));
      else if (p.m > this.va + 66) p.v = -Math.abs(p.v);
    }
    this.motas = this.motas.filter((p) => (p.t += dt) < p.dura);
    for (const p of this.motas) {
      p.vy -= p.pesa * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.03, p.y + p.vy * dt);
      p.m += p.vm * dt;
    }
    const e = this.b.e;
    if (e.columna && Math.random() < dt * 40) this.mota("punto", true, this.x, 0.2, this.va - azar(0, 2), 1, { color: [1, 0.5, 0.14], de: 0.24, dura: 0.9, ancho: 1, pesa: -2, sube: 1.6 });
    if (e.fin === null && Math.random() < dt * 9) this.mota("polvo", false, this.x + azar(-0.8, 0.8), 0, this.va - azar(0.4, 3), 1, { color: [0.93, 0.82, 0.64], de: 0.34, dura: 0.6, pesa: 0, a: 0.28, sube: 0.5 });
    // los carros levantan polvo a las espaldas
    const lejos = e.z - e.carros;
    if (lejos < 14 && e.fin !== 1 && Math.random() < dt * (46 - lejos * 2.6)) this.mota("polvo", false, azar(-2.6, 2.6), 0, this.va - azar(3.2, 5.4), 1, { color: [0.66, 0.5, 0.32], de: 1.7, dura: 1, pesa: -0.4, a: 0.55 + (14 - lejos) * 0.03, sube: 1.2 });
    const f = e.columna ? Math.min(1, e.columna / 40) : 0;
    this.u.uFuego.value += (f * (0.85 + 0.15 * Math.sin(this.t * 17)) - this.u.uFuego.value) * Math.min(1, dt * 8);
    this.u.uViento.value += ((e.viento ? 1 : 0) - this.u.uViento.value) * Math.min(1, dt * 4);
  }
  private dibuja() {
    const e = this.b.e, va = this.va, T = this.t, { bajo, paradas, brillos } = this, l: Trazo[] = [];
    Object.assign(this.u.uVa, { value: va });
    this.u.uT.value = T;
    this.u.uX.value = this.x;
    [bajo, paradas, brillos].forEach((f) => f.limpia());
    const sombra = (x: number, z: number, w: number, a = 0.42) => bajo.pon({ f: "punto", x, y: 0.012, z: z + 0.16, alto: w * 0.9, ancho: w, modo: 1, color: [0.06, 0.04, 0.02], a });
    const camina = (f: Figura, x: number, z: number, k: number, v = 1, a = 1, giro = 0, salta = 0) => {
      const animal = (ANIMALES as readonly string[]).includes(f), paso = T * (animal ? 11 : 9.2) * v + k * 2.7, alto = FIGURAS[f][3] * MIDE * (animal && f !== "vaca" ? 0.92 : 1);
      sombra(x, z, animal ? 1.05 : 0.8);
      l.push({ f, x, y: Math.abs(Math.sin(paso)) * 0.045 * v + salta, z, alto, giro: Math.sin(paso) * 0.028 * v + giro, paso: v ? paso : 0, zona: animal ? 0.34 : 0.17, borde: 1, a });
    };
    // lo que viene por el camino
    const alla = this.cierre !== null, s = this.cierre ?? 0;
    if (!alla) for (let i = Math.max(0, e.i - 6); i < e.cosas.length; i++) {
      const c = e.cosas[i], z = va - c.z;
      if (z < -LEJOS) break;
      if (z > ATRAS) continue;
      if (c.t === "h") bajo.pon({ f: "charco", x: c.x, y: 0.02, z, alto: c.r * 2.5, ancho: c.r * 2.15, modo: 1, a: 0.92, giro: c.f });
      else if (c.t === "o") {
        const s = c.k ? 1 : -1, va2 = 1 + Math.sin(T * 1.6 + c.f) * 0.05;
        bajo.pon({ f: "espuma", x: c.x + s * 0.35, y: 0.03, z, alto: 3.3, ancho: 3.4 * va2, modo: 1, giro: s > 0 ? Math.PI : 0, a: 0.95 });
      } else if (c.t === "r") {
        if (c.ya === 1 && e.columna) continue;
        const f = c.k ? "roca1" : "roca0", w = 1.42;
        sombra(c.x, z + 0.05, 1.9, 0.6);
        l.push({ f, x: c.x, y: -0.12, z, alto: (w * FIGURAS[f][3]) / FIGURAS[f][2], borde: 0.8, color: [0.92, 0.86, 0.8] });
      } else if (c.t === "c") l.push({ f: c.k ? "alga1" : "alga0", x: c.x, y: -0.08, z, alto: c.k ? 1.42 : 1.12, ancho: 1.42 + Math.sin(T * 2 + c.f) * 0.03, borde: 0.5, a: c.ya ? 0.6 : 1 });
      else if (c.ya === 1) continue;
      else if (c.t === "b") {
        const y = 0.42 + Math.sin(T * 3.2 + c.f) * 0.06, s = 0.5 + Math.sin(T * 11 + c.f * 3) * 0.035;
        brillos.pon({ f: "punto", x: c.x, y: y - 0.32, z, alto: 1.25, color: [1, 0.42, 0.1], a: 0.42 });
        brillos.pon({ f: "brasa", x: c.x, y: y - 0.05, z, alto: s });
        brillos.pon({ f: "punto", x: c.x, y: 0.03, z, alto: 0.8, ancho: 0.9, modo: 1, color: [1, 0.45, 0.12], a: 0.5 });
      } else if (c.t === "p") {
        const y = 0.62 + Math.sin(T * 2.4 + c.f) * 0.09;
        sombra(c.x, z, 0.9);
        brillos.pon({ f: "punto", x: c.x, y: y - 0.72, z, alto: 2.4, color: c.k ? [0.35, 0.85, 1] : [1, 0.72, 0.3], a: 0.5 });
        l.push({ f: "orbe", x: c.x, y: y - 0.22, z: z + 0.01, alto: 1.26 });
        l.push({ f: c.k ? "viento" : "pandero", x: c.x, y: y + (c.k ? 0.03 : 0.02), z: z + 0.02, alto: c.k ? 0.76 : 0.78, giro: c.k ? 0 : Math.sin(T * 9) * 0.18 });
      } else {
        const f = c.t === "a" ? ANIMALES[c.k] : GENTE[c.k], pasado = z > 0.9;
        if (!pasado) brillos.pon({ f: "aro", x: c.x, y: 0.03, z, alto: 1.15 + Math.sin(T * 4 + c.f) * 0.06, ancho: 1.25 + Math.sin(T * 4 + c.f) * 0.06, modo: 1, a: 0.62 });
        camina(f, c.x, z, c.i, 0.7, pasado ? Math.max(0, 1 - (z - 0.9) / 5) : 1);
      }
    }
    // el pueblo y quien lo guía
    let vistos = 0;
    if (alla) {
      // del otro lado: se detienen, miran el mar y, cuando queda quieto, saltan de alegría
      const fiesta = Math.min(1, Math.max(0, (s - 4.5) / 0.5)), vara = Math.min(1, Math.max(0, (s - 0.35) / 0.4)), anda = Math.max(0, 1 - s / 0.8);
      for (const p of this.gente) if (p.d < 12 && vistos++ < 40) camina(p.f, p.x * 1.12, p.d + 0.4, p.k, anda, 1, 0, fiesta * Math.abs(Math.sin(T * 5.4 + p.k)) * 0.34);
      camina("moises", 0, -1.1, 0, anda, 1, -0.06 * vara, 0.1 * vara + fiesta * 0.06 * Math.abs(Math.sin(T * 4)));
      const luz = vara * (1 - fiesta) * (0.75 + 0.25 * Math.sin(T * 9));
      if (luz > 0.02) for (const [alto, a] of [[3.4, 0.34], [1.3, 0.8]]) brillos.pon({ f: "punto", x: 0.42, y: 2.05 - alto / 2, z: -1.1, alto, color: [1, 0.82, 0.45], a: a * luz });
    } else for (const p of this.gente) if (p.d < ATRAS && vistos++ < 34) camina(p.f, p.x, p.d, p.k, 1, 1, -this.lx * 0.012);
    if (!alla) camina("moises", this.x, 0, 0, e.fin === 0.5 || e.fin === 0 ? 0 : 1, 1, -this.lx * 0.022 + (e.freno > 20 ? Math.sin(T * 40) * 0.06 : 0));
    if (e.pandero && !alla) {
      const r = 1.6 + ((T * 2.2) % 1) * 5, a = 1 - ((T * 2.2) % 1);
      brillos.pon({ f: "aro", x: this.x, y: 0.05, z: 0, alto: r, ancho: r, modo: 1, a: a * 0.6 });
    }
    if (this.u.uFuego.value > 0.02) {
      const f = this.u.uFuego.value;
      for (let i = 0; i < 5; i++) brillos.pon({ f: "punto", x: this.x + Math.sin(T * 5 + i * 2) * 0.16, y: -0.4 + i * 1.05, z: 0.3, alto: 2.7 - i * 0.1, ancho: 1.9 - i * 0.12 + Math.sin(T * 13 + i) * 0.15, color: [1, 0.44 + i * 0.03, 0.1], a: f * (0.42 - i * 0.045) });
      brillos.pon({ f: "punto", x: this.x, y: 0.04, z: 0, alto: 5.4, ancho: 5.4, modo: 1, color: [1, 0.45, 0.12], a: f * 0.5 });
    }
    if (this.u.uViento.value > 0.02) for (let i = 0; i < 9; i++) {
      const m = (suyo(i, 3) * 30 + T * 26) % 30, z = -22 + m;
      brillos.pon({ f: "punto", x: (suyo(i, 4) - 0.5) * 5.6, y: 0.3 + suyo(i, 5) * 2.6, z, alto: 0.05, ancho: 0.05, color: [0.8, 1, 1], a: 0 });
      brillos.pon({ f: "punto", x: (suyo(i, 4) - 0.5) * 5.6, y: 0.5 + suyo(i, 5) * 2.6, z, alto: 0.09, ancho: 5, modo: 2, giro: 1, color: [0.75, 0.98, 1], a: this.u.uViento.value * 0.6 });
    }
    for (const p of this.motas) {
      const q = p.t / p.dura, crece = p.f === "polvo" || p.f === "aro" ? 1 + q * (p.f === "aro" ? 1.5 : 1.3) : 1 - q * 0.6, s = p.de * crece, t: Trazo = { f: p.f, x: p.x, y: p.f === "aro" ? 0.05 : p.y - s / 2, z: va - p.m, alto: s, modo: p.f === "aro" ? 1 : 0, color: p.color, a: p.a * (1 - q) };
      if (p.brilla) brillos.pon(t);
      else l.push(t);
    }
    if (!alla) for (const p of this.peces) {
      const z = va - p.m;
      if (z < 6 && z > -LEJOS && p.m < e.largo - 2) bajo.pon({ f: "pez", x: p.lado * (3.0 + 0.36 * Math.sin((p.y / 7.6) * 2.7) - 0.03), y: p.y + Math.sin(T * 0.8 + p.k) * 0.25, z, alto: p.alto, modo: 2, giro: p.v < 0 ? 1 : -1, color: [0.01, 0.12, 0.15], a: 0.42 });
    }
    l.sort((a, b) => a.z - b.z).forEach((x) => paradas.pon(x));
    [bajo, paradas, brillos].forEach((f) => f.sube());
    const falta = Math.max(0, e.largo + 6 - va), D = 34 + falta * 0.4, eye = this.u.uOjo.value, h = (eye * (1 - D / 1200)) / 0.735;
    this.orilla.position.set(0, -0.02, -D);
    this.orilla.scale.set((h * 1536) / 454, h, 1);
    this.orilla.material.uniforms.uClaro.value = 1 - 0.62 * Math.min(1, falta / 260);
  }
  private camara(dt: number) {
    const c = this.e.camara, o = this.ojo, alla = this.cierre !== null, aire = alla ? 1.78 - Math.min(0.24, (this.cierre ?? 0) * 0.04) : 1, dist = o.dist * aire, alto = o.alto + (alla ? 4 : 0), sube = o.sube + (alla ? 4 : 0), a = (alto * Math.PI) / 180, s = this.e.quieto ? 0 : this.tiembla * 0.32, corre = this.u.uViento.value;
    this.cx += ((alla ? 0 : this.x * 0.42) - this.cx) * Math.min(1, dt * (alla ? 60 : 5));
    c.position.set(this.cx + Math.sin(this.t * 61) * s, Math.sin(a) * dist + Math.sin(this.t * 53) * s * 0.6 + (this.e.quieto ? 0 : Math.sin(this.t * 9.2) * 0.018), Math.cos(a) * dist);
    this.u.uOjo.value = c.position.y;
    const b = ((alto - sube) * Math.PI) / 180;
    c.up.set(0, 1, 0);
    c.lookAt(P.set(c.position.x, c.position.y - Math.sin(b) * 10, c.position.z - Math.cos(b) * 10));
    const fov = this.ojo.fov + corre * 5;
    if (Math.abs(c.fov - fov) > 0.01) (c.fov = fov), c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
  }
  private cx = 0;

  // ---------------------------------------------------------------- la mano
  mando = (): number => Math.round((Math.min(MAR.medio, Math.max(-MAR.medio, this.mano)) / MAR.medio) * 100) + 101;
  private lleva(x: number) {
    this.mano = Math.min(MAR.medio, Math.max(-MAR.medio, x));
  }
  baja(ev: PointerEvent) {
    if (this.b.pausa || this.yo) return;
    this.yo = { id: ev.pointerId, x: ev.clientX, de: this.mano };
  }
  arrastra(ev: PointerEvent) {
    if (this.b.pausa) return;
    if (ev.pointerType === "mouse") return this.lleva((ev.clientX - this.e.lienzo.getBoundingClientRect().left - this.e.ancho / 2) / this.porUnidad + this.cx);
    if (this.yo?.id !== ev.pointerId) return;
    this.lleva(this.yo.de + ((ev.clientX - this.yo.x) / this.porUnidad) * 1.35);
    // al llegar a la orilla no se queda con lo que sobró
    if (Math.abs(this.mano) >= MAR.medio) this.yo = { ...this.yo, x: ev.clientX, de: this.mano };
  }
  sube(ev: PointerEvent) {
    if (this.yo?.id === ev.pointerId) this.yo = null;
  }
  tecla(lado: number) {
    this.teclas = lado;
  }
  encuadra() {
    // parado, el camino llena el ancho; acostado, se ve más bajo y más lejos
    const c = this.e.camara, r = this.e.ancho / this.e.alto, ancho = r < 1;
    this.ojo = ancho ? { fov: 60, dist: 0, alto: 31, sube: 18 } : { fov: 46, dist: 0, alto: 25, sube: 13.5 };
    const media = Math.tan((this.ojo.fov * Math.PI) / 360);
    this.ojo.dist = Math.max((ancho ? 6.5 : 0) / r, ancho ? 9 : 7.4) / (2 * media);
    this.porUnidad = this.e.alto / (2 * media * this.ojo.dist);
    c.fov = this.ojo.fov;
    c.updateProjectionMatrix();
    this.camara(0);
    this.dibuja();
    this.e.pide();
  }
  suelta() {
    this.e.alPaso = null;
    [this.bajo, this.paradas, this.brillos].forEach((f) => f.suelta());
    this.cosas.forEach((x) => x.dispose());
  }
}
