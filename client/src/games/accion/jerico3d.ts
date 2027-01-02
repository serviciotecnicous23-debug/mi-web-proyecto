/**
 * «Las murallas de Jericó» en 3D: un tablero de pizarra con su línea de oro y su marco de caliza, el muro de piedras de verdad y
 * la barra de travertino con puntas de bronce. Las reglas están en shared/arcade/jerico.ts; aquí solo se ve.
 */
import {
  AdditiveBlending, BoxGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight,
  Quaternion, RingGeometry, SRGBColorSpace, SphereGeometry, TextureLoader, TubeGeometry, Vector3, type BufferGeometry, type Material, type Texture,
} from "three";
import { LLENO, REGALOS, TAB, type EstadoJerico, type Regalo, type Tipo } from "@shared/arcade/jerico";
import type { Suceso } from "@shared/arcade/base";
import { junta, losa, marco, mueve, reparte, torno } from "@/games/mesa3d/geometria";
import { mezcla, suave, type Aire, type Escena, type Orillas } from "@/games/mesa3d/escena";
import type { Mesa3D } from "@/games/mesa3d/Lienzo";
import { Materiales, redondel, sombraCuadrada } from "@/games/mesa3d/materiales";
import { parte } from "@/games/mesa3d/pedazos";
import { Polvo } from "@/games/mesa3d/polvo";
import type { Bucle } from "./bucle";
import { Cascajo, Estelas, Luces, aroDeLuz } from "./efectos";
import { DERRUMBE, Murallas } from "./jerico-murallas";
import { Trozos } from "./trozos";

export const AIRE_JERICO: Aire = { pared: "#6d543b", piso: "#33251a", ventana: "#ffd9a2", cielo: "#c8b49c", sol: "#ffe2b8", fuerza: 1.05 };
const COLOR: Record<Tipo, string> = { c: "#e9dcc6", a: "#a65a43", o: "#c4934a", v: "#4f7a67", b: "#6c6f7e", x: "#8f6d3a", m: "#cdbb9d", R: "#e9cfa0" };
const TIPOS: Tipo[] = ["c", "a", "o", "v", "b", "x", "m"];
const TOPE = 60, ALTO = 0.5, BAJO = TAB.pierde + 0.25;
const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), Y = new Vector3(0, 1, 0), C = new Color();
const NADA = new Matrix4().makeScale(0, 0, 0);
/** El final, en segundos desde que se rompe la última piedra: las siete bocinas, el grito, el derrumbe, la casa que queda y el resultado. */
const FINAL = { camara: 0.3, bocina: 0.6, cada: 0.2, grito: 2.2, cae: 2.85, calma: 2.85 + DERRUMBE + 0.25, casa: 7, ya: 9 };
/** Lo que se ve mientras cae la muralla: el tablero con sitio alrededor para que las piedras caigan. */
const AFUERA = [-6.9, 6.9].flatMap((x) => [new Vector3(x, 0, TAB.arriba - 2), new Vector3(x, 0, BAJO + 2)]);
/** Un número fijo de 0 a 1 para cada piedra: su tono, su pedazo de foto y lo torcida que quedó. */
const suyo = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** Que cada copia sea una piedra distinta: otro pedazo de la foto, su grano, sus poros y sus orillas gastadas. */
function desfasa<T extends Material>(m: T, poros: number, base = 0): T {
  m.onBeforeCompile = (s) => {
    s.uniforms.uPoros = { value: poros };
    s.uniforms.uBase = { value: base };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec2 aDes;\nuniform float uBase;\nvarying vec3 vPiedra;\nvarying vec2 vDes;")
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvPiedra = position + vec3(0., uBase, 0.);\nvDes = aDes;\n#ifdef USE_MAP\nvMapUv += aDes;\n#endif\n#ifdef USE_BUMPMAP\nvBumpMapUv += aDes;\n#endif");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vPiedra;
varying vec2 vDes;
uniform float uPoros;
float azarP(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruidoP(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(azarP(i), azarP(i + vec2(1., 0.)), f.x), mix(azarP(i + vec2(0., 1.)), azarP(i + vec2(1.)), f.x), f.y); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
vec2 q = vPiedra.xz + vPiedra.yy * vec2(.3, .8);
float grano = ruidoP(q * 5. + vDes * 40.) * .6 + ruidoP(q * 17. + vDes * 70.) * .4;
float poro = smoothstep(.7, .8, ruidoP(q * vec2(8., 27.) + vDes * 90.)) * uPoros;
vec2 orilla = abs(vPiedra.xz) - vec2(${TAB.medioX}, ${TAB.medioZ});
float filo = smoothstep(-.09, -.015, max(orilla.x, orilla.y)) * smoothstep(.3, .46, vPiedra.y);
diffuseColor.rgb *= .7 + .6 * grano;
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.5 + .05, filo * (.25 + .6 * grano));
diffuseColor.rgb *= (1. - .5 * poro) * (.5 + .5 * smoothstep(-.05, .4, vPiedra.y));`);
  };
  m.customProgramCacheKey = () => "piedra-suelta";
  return m;
}
/** Las rajaduras que le salen a una piedra dura cuando aguanta un golpe. */
function rajaduras(): Texture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const x = c.getContext("2d")!;
  x.strokeStyle = "rgba(12,7,4,.92)";
  x.lineCap = "round";
  const raja = (px: number, py: number, a: number, l: number, g: number) => {
    x.lineWidth = g;
    x.beginPath();
    x.moveTo(px, py);
    for (let i = 0; i < 5; i++) {
      a += (Math.random() - 0.5) * 1.1;
      px += Math.cos(a) * l;
      py += Math.sin(a) * l * 0.8;
      x.lineTo(px, py);
      if (g > 2 && Math.random() < 0.55) {
        x.stroke();
        raja(px, py, a + (Math.random() < 0.5 ? 0.9 : -0.9), l * 0.6, g * 0.55);
        x.lineWidth = g;
        x.beginPath();
        x.moveTo(px, py);
      }
    }
    x.stroke();
  };
  for (let i = 0; i < 5; i++) raja(118 + Math.random() * 24, 60, (i / 5) * Math.PI * 2, 24, 4.4);
  return new CanvasTexture(c);
}
/** Una franja de luz de orillas suaves (la onda del grito, el escudo). */
function franja(): Texture {
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 64;
  const x = c.getContext("2d")!, g = x.createLinearGradient(0, 0, 0, 64);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.3, "rgba(255,255,255,1)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 8, 64);
  return new CanvasTexture(c);
}

export type Avisos = { suceso: (s: Suceso, x: number, y: number) => void; cuadro: () => void };

export class Jerico3D implements Mesa3D {
  private mat = new Materiales();
  private propios: { dispose(): void }[] = [];
  private muros = new Map<Tipo, InstancedMesh>();
  private sitio: { m: InstancedMesh; k: number }[] = [];
  private grietas!: InstancedMesh;
  private casa = new Group();
  private aros: Mesh[] = [];
  private bolas: { g: Mesh; sombra: Mesh }[] = [];
  private acero!: MeshStandardMaterial;
  private barra = new Group();
  private cuerpo!: Mesh;
  private filo!: Mesh;
  private puntas: Mesh[] = [];
  private bajo!: Mesh;
  private fichas: { g: Group; cara: Mesh<CircleGeometry, MeshBasicMaterial>; i: number; t: number }[] = [];
  private fotos = new Map<Regalo, Texture>();
  private onda!: Mesh<PlaneGeometry, MeshBasicMaterial>;
  private escudo!: Mesh<BoxGeometry, MeshBasicMaterial>;
  private luz = new PointLight("#ffcf8e", 0, 4.4, 1.5);
  private cascajo: Cascajo;
  private polvo: Luces;
  /** Las piedras rotas, el polvo de verdad y los aros de luz que corren por la mesa. */
  private trozos: Trozos;
  private tierra: Polvo;
  private ondas: Luces;
  private murallas: Murallas;
  /** El marco entero, que al final se cambia por las piedras de la muralla. */
  private entero: Mesh[] = [];
  private o: Orillas | null = null;
  /** Qué tan rápido va la partida: en los golpes grandes, más despacio. */
  private ritmo = 1;
  private lento = 0;
  /** El final: los segundos que lleva (-1: no ha empezado) y cuántas bocinas sonaron. */
  private fin = -1;
  private sonaron = 0;
  private paso = 0;
  private salto = false;
  private sacude = new Map<number, number>();
  private resorte = { y: 0, v: 0, lado: 0 };
  private reloj = 0;
  private sol0 = 1;
  private estelas: Estelas;
  private nace = 0;
  private naciendo = true;
  private tiembla = 0;
  private sombras = 0;
  private yo: { id: number; x: number; de: number; movio: number } | null = null;
  /** A dónde quiere ir la barra, y si tocó para sacar o gritar. */
  mano = 0;
  toco = false;
  private teclas = 0;
  private esperando = 0;

  constructor(private e: Escena, private b: Bucle<EstadoJerico>, private avisa: Avisos) {
    e.sol.position.set(-9.5, 22, 8);
    e.sol.angle = 0.56;
    e.sol.shadow.camera.far = 46;
    this.tablero();
    this.piedras();
    this.lacasa();
    this.loQueCorre();
    this.cascajo = new Cascajo(e.mundo);
    this.polvo = new Luces(e.mundo);
    this.estelas = new Estelas(e.mundo, 7, 30, 0.13);
    this.ondas = new Luces(e.mundo, 16, aroDeLuz());
    this.tierra = new Polvo(e);
    this.sol0 = e.sol.intensity;
    // la misma piedra del muro, partida en cinco
    const entera = reparte(losa(TAB.medioX * 2, TAB.medioZ * 2, ALTO, { esquina: 0.1, canto: 0.055, y: ALTO, fino: 2 }), 2.3);
    entera.setAttribute("color", new Float32BufferAttribute(new Float32Array(entera.getAttribute("position").count * 3).fill(1), 3));
    this.trozos = new Trozos(e.mundo, parte(entera, { n: 5, mide: 2.3 }), this.mat.de("travertino", { pulido: 0.3, relieve: 1, sombras: true }));
    this.murallas = new Murallas(e.mundo, this.suya(desfasa(this.mat.de("travertino", { tinte: "#e0c89c", pulido: 0.24, relieve: 1.4 }).clone(), 1, 0.34)), BAJO);
    e.mundo.add(this.luz);
    this.levanta();
    e.alPaso = (dt) => this.pasa(dt);
    if (import.meta.env.DEV) Object.assign(window, { __ac: { m: this, b } });
  }
  listas = () => Promise.all([this.mat.listas(), ...[...this.fotos.values()].map((t) => t.userData.lista as Promise<void>)]).then(() => this.calienta());
  /** El primer grito no se traba: lo que todavía no se ha visto queda preparado. */
  private calienta() {
    this.trozos.prepara(true);
    this.murallas.prepara(true);
    this.e.renderer.compile(this.e.scene, this.e.camara);
    this.trozos.prepara(false);
    this.murallas.prepara(false);
    this.tierra.prepara();
  }

  // ---------------------------------------------------------------- lo que hay
  private pon(g: BufferGeometry, m: Mesh["material"], en: Group = this.e.mundo, sombra = true) {
    const x = new Mesh(g, m);
    x.castShadow = x.receiveShadow = sombra;
    en.add(x);
    return x;
  }
  private suya<T extends Material>(m: T): T {
    this.propios.push(m);
    return m;
  }
  private basico(p: ConstructorParameters<typeof MeshBasicMaterial>[0]) {
    const m = new MeshBasicMaterial(p);
    this.propios.push(m);
    if (p?.map) this.propios.push(p.map);
    return m;
  }
  private tablero() {
    const largo = BAJO - TAB.arriba, medio = (BAJO + TAB.arriba) / 2, fin = 8.95;
    const oro = this.mat.metal("#d8a14e", { puro: 0.72, pulido: 0.72 }), piedra = this.mat.de("caliza", { tinte: "#d9c4a0", pulido: 0.28, relieve: 0.9 });
    // el piso de pizarra y el foso de abajo
    const piso = this.pon(reparte(losa(10.1, fin - TAB.arriba, 0.4, { esquina: 0.02, canto: 0.01 }), 10.6), this.mat.de("pizarra", { tinte: "#7d828c", pulido: 0.42, relieve: 0.5 }));
    piso.position.z = (fin + TAB.arriba) / 2;
    const foso = this.pon(new BoxGeometry(10.2, 0.1, 1.4), this.basico({ color: "#070504" }), undefined, false);
    foso.position.set(0, -0.72, 9.4);
    // el marco, con su canto de bronce
    const m = this.pon(reparte(marco(11.3, largo + 1.6, [10, largo], 1.5, { esquina: 0.42, canto: 0.12, y: 0.66 }), 4.4), piedra);
    m.position.z = medio;
    const canto = this.pon(marco(10.16, largo + 0.16, [10, largo], 0.1, { esquina: 0.02, canto: 0.02, y: 0.685 }), oro);
    canto.position.z = medio;
    this.entero = [m, canto, foso];
    // la línea de oro y las siete vueltas
    const linea = this.pon(marco(9.5, 17.2, [9.42, 17.12], 0.02, { esquina: 0.02, canto: 0.004, y: 0.012 }), oro, undefined, false);
    linea.receiveShadow = true;
    linea.position.z = -0.1;
    const luz = new MeshStandardMaterial({ color: "#f0bd62", emissive: "#d2832a", emissiveIntensity: 0.9, metalness: 0.6, roughness: 0.35 }), apagado = this.mat.metal("#7d6741", { puro: 0.55, pulido: 0.4 });
    this.propios.push(luz);
    for (let i = 0; i < 7; i++) {
      const o = this.pon(new RingGeometry(0.62 + i * 0.3, 0.665 + i * 0.3, 90).rotateX(-Math.PI / 2), apagado, undefined, false);
      o.receiveShadow = true;
      o.position.set(0, 0.011, 3.1);
      o.userData = { luz, apagado };
      this.aros.push(o);
    }
    this.pon(new CircleGeometry(0.2, 40).rotateX(-Math.PI / 2), oro, undefined, false).position.set(0, 0.011, 3.1);
    // la sombra sobre la arena
    const s = this.pon(new PlaneGeometry(17.5, largo * 1.4).rotateX(-Math.PI / 2), this.basico({ map: sombraCuadrada(), transparent: true, depthWrite: false, opacity: 0.8 }), undefined, false);
    s.position.set(0.7, -0.9, medio + 0.7);
    s.renderOrder = -1;
  }
  private piedras() {
    const forma = reparte(losa(TAB.medioX * 2, TAB.medioZ * 2, ALTO, { esquina: 0.1, canto: 0.055, y: ALTO, fino: 3 }), 2.3);
    const de: Record<string, MeshStandardMaterial> = {
      c: this.mat.de("travertino", { pulido: 0.42, relieve: 0.8 }), a: this.mat.de("travertino", { pulido: 0.26, relieve: 1.3 }), o: this.mat.de("travertino", { pulido: 0.34, relieve: 1 }),
      v: this.mat.de("marmol", { pulido: 0.74, relieve: 0.2, barniz: 0.7 }), b: this.mat.de("caliza", { pulido: 0.42, relieve: 1.2 }), x: this.mat.metal("#ffffff", { puro: 0.62, pulido: 0.5 }), m: this.mat.de("caliza", { pulido: 0.2, relieve: 1.4 }),
    };
    for (const t of TIPOS) {
      const m = new InstancedMesh(forma.clone(), desfasa(de[t].clone(), t === "v" || t === "x" ? 0.15 : 1), TOPE);
      this.propios.push(m.material as Material);
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      m.geometry.setAttribute("aDes", new InstancedBufferAttribute(new Float32Array(TOPE * 2).map((_, i) => suyo(i, 3)), 2));
      m.setColorAt(0, C.set("#fff"));
      this.muros.set(t, m);
      this.e.mundo.add(m);
    }
    const raja = rajaduras();
    this.grietas = new InstancedMesh(new PlaneGeometry(1.02, 0.5).rotateX(-Math.PI / 2), this.basico({ map: raja, transparent: true, depthWrite: false }), TOPE);
    this.grietas.frustumCulled = false;
    this.grietas.renderOrder = 2;
    this.e.mundo.add(this.grietas);
  }
  /** La casa de Rahab: blanqueada, con su terraza y el cordón rojo que cuelga de la ventana. */
  private lacasa() {
    const cal = this.mat.de("caliza", { tinte: "#fff0d2", pulido: 0.22, relieve: 0.6 }), rojo = new MeshStandardMaterial({ color: "#d3201f", emissive: "#7a0a0a", emissiveIntensity: 0.55, roughness: 0.6 });
    this.propios.push(rojo);
    const w = TAB.medioX * 2, d = TAB.medioZ * 2;
    this.pon(reparte(junta(losa(w, d, 0.62, { esquina: 0.07, canto: 0.04, y: 0.62 }), marco(w, d, [w - 0.24, d - 0.2], 0.16, { esquina: 0.06, canto: 0.025, y: 0.75 })), 2.2), cal, this.casa);
    this.pon(mueve(new BoxGeometry(0.3, 0.02, 0.18), -0.2, 0.632, -0.04), this.basico({ color: "#2a1408" }), this.casa, false);
    const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
    this.pon(new TubeGeometry(new CatmullRomCurve3([v(-0.2, 0.67, -0.04), v(0.05, 0.7, 0.05), v(0.2, 0.7, -0.09), v(0.33, 0.75, 0.12), v(0.33, 0.77, 0.27), v(0.34, 0.5, 0.35), v(0.32, 0.06, 0.36)]), 40, 0.047, 8), rojo, this.casa);
    this.pon(mueve(new SphereGeometry(0.075, 14, 10), 0.32, 0.08, 0.37), rojo, this.casa);
    this.casa.visible = false;
    this.e.mundo.add(this.casa);
  }
  private loQueCorre() {
    this.acero = new MeshStandardMaterial({ color: "#e4e8ee", metalness: 1, roughness: 0.13 });
    this.propios.push(this.acero);
    const mancha = redondel("rgba(0,0,0,.75)", "rgba(0,0,0,0)"), negra = this.basico({ map: mancha, transparent: true, depthWrite: false });
    const redonda = new SphereGeometry(0.235, 26, 18), suelo = new PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2);
    for (let i = 0; i < 7; i++) {
      const g = this.pon(redonda, this.acero, undefined, false), sombra = this.pon(suelo, negra, undefined, false);
      g.visible = sombra.visible = false;
      this.bolas.push({ g, sombra });
    }
    // la barra: se estira el cuerpo, y las puntas van a sus lados
    const trav = this.mat.de("travertino", { tinte: "#fff3df", pulido: 0.5, relieve: 0.7 }), oro = this.mat.metal("#e0aa56", { puro: 0.76, pulido: 0.76 });
    this.cuerpo = this.pon(reparte(losa(1, 0.56, 0.42, { esquina: 0.03, canto: 0.02, y: 0.44 }), 1.4), trav, this.barra);
    this.filo = this.pon(mueve(new BoxGeometry(1, 0.02, 0.07), 0, 0.445, 0), oro, this.barra);
    const punta = junta(losa(0.42, 0.66, 0.5, { esquina: 0.2, canto: 0.08, y: 0.5 }), mueve(losa(0.09, 0.72, 0.54, { esquina: 0.03, canto: 0.02, y: 0.53 }), 0.24, 0, 0));
    for (const s of [1, -1]) {
      const p = this.pon(punta, oro, this.barra);
      p.rotation.y = s < 0 ? Math.PI : 0;
      this.puntas.push(p);
    }
    // su sombra va con ella (la del sol solo se vuelve a dibujar cuando algo se rompe)
    this.barra.traverse((x) => (x.castShadow = false));
    this.bajo = this.pon(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.basico({ map: sombraCuadrada(), transparent: true, depthWrite: false, opacity: 0.85 }), undefined, false);
    this.barra.position.z = TAB.pala;
    this.e.mundo.add(this.barra);
    // los regalos: una medalla de bronce con su pintura
    const lector = new TextureLoader(), aro = torno([[0, 0.02], [0.44, 0.02], [0.5, 0.06], [0.5, 0.13], [0.46, 0.16], [0.42, 0.13], [0, 0.13]], 40), fondo = this.basico({ color: "#2b1b12" });
    for (const { id } of REGALOS) {
      let ya = () => {};
      const lista = new Promise<void>((si) => (ya = si)), x = lector.load(`/arte-juegos/v1/accion/re-${id}.webp`, () => ya(), undefined, () => ya());
      x.colorSpace = SRGBColorSpace;
      x.userData = { lista };
      this.fotos.set(id, x);
      this.propios.push(x);
    }
    for (let i = 0; i < 3; i++) {
      const g = new Group(), cara = new Mesh(new CircleGeometry(0.4, 36).rotateX(-Math.PI / 2), new MeshBasicMaterial({ transparent: true, map: this.fotos.get("pan")! }));
      this.pon(aro, oro, g);
      this.pon(mueve(new CircleGeometry(0.43, 36).rotateX(-Math.PI / 2), 0, 0.134, 0), fondo, g, false);
      cara.position.y = 0.16;
      g.add(cara);
      g.visible = false;
      this.propios.push(cara.material);
      this.e.mundo.add(g);
      this.fichas.push({ g, cara, i: -1, t: 9 });
    }
    const luz = franja();
    this.onda = this.pon(new PlaneGeometry(10, 2.6).rotateX(-Math.PI / 2), this.basico({ map: luz, color: "#ffc66b", transparent: true, blending: AdditiveBlending, depthWrite: false }), undefined, false) as typeof this.onda;
    this.onda.position.y = 0.75;
    this.onda.renderOrder = 6;
    this.onda.visible = false;
    this.escudo = this.pon(new BoxGeometry(9.9, 0.16, 0.12), this.basico({ color: "#ffd27a", transparent: true, opacity: 0.9 }), undefined, false) as typeof this.escudo;
    this.escudo.position.set(0, 0.2, TAB.escudo);
    this.escudo.visible = false;
  }

  /** Reparte las copias entre las piedras del muro que toca. */
  private levanta() {
    const cuantas = new Map<Tipo, number>();
    this.sitio = this.b.e.ladrillos.map((l) => {
      if (l.t === "R") return { m: this.grietas, k: -1 };
      const m = this.muros.get(l.t)!, k = cuantas.get(l.t) ?? 0;
      cuantas.set(l.t, k + 1);
      m.setColorAt(k, C.set(COLOR[l.t]).multiplyScalar(0.86 + suyo(l.i + 60 * this.b.e.vuelta, 1) * 0.26));
      return { m, k };
    });
    for (const [t, m] of this.muros) {
      m.count = cuantas.get(t) ?? 0;
      m.visible = m.count > 0;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
    this.aros.forEach((a, i) => (a.material = i <= this.b.e.muros[this.b.e.vuelta] ? a.userData.luz : a.userData.apagado));
    this.nace = this.e.quieto ? 9 : 0;
    this.naciendo = true;
  }
  private acomoda() {
    const e = this.b.e, final = this.fin >= 0, baja = e.fase === "vuelta" && !final ? Math.max(0, 1 - e.espera / 45) : 0;
    let g = 0;
    e.ladrillos.forEach((l, i) => {
      const { m, k } = this.sitio[i], casa = l.t === "R";
      if (l.v <= 0 || (!casa && this.fin > FINAL.grito)) return casa ? void (this.casa.visible = false) : void m.setMatrixAt(k, NADA);
      const n = Math.min(1, Math.max(0, (this.nace - l.fila * 0.075 - Math.abs(l.x) * 0.022) / 0.42)), s = n * (1 + Math.sin(n * Math.PI) * 0.14);
      const cerca = e.onda === null ? 0 : Math.max(0, 1 - Math.abs(l.z - e.onda) / 1.5);
      const y = (n - 1) * 0.9 + cerca * 0.34 - baja * 1.4, duele = this.sacude.get(l.i) ?? 0, dx = duele && Math.sin(duele * 74) * duele * 0.34;
      if (casa) {
        this.casa.visible = s > 0.02;
        this.casa.position.set(l.x + dx, y, l.z);
        this.casa.scale.setScalar(Math.max(0.001, s));
        this.casa.rotation.z = (5 - l.v) * 0.012;
        return;
      }
      Q.setFromAxisAngle(Y, (suyo(l.i, 2) - 0.5) * 0.028);
      m.setMatrixAt(k, M.compose(P.set(l.x + dx, y, l.z), Q, S.set(s, s * (0.9 + suyo(l.i, 5) * 0.2), s)));
      const golpes = l.t === "v" ? 2 : l.t === "b" ? 3 : 1;
      if (l.v < golpes) this.grietas.setMatrixAt(g++, M.compose(P.set(l.x + dx, y + ALTO * (0.9 + suyo(l.i, 5) * 0.2) + 0.012, l.z), Q.setFromAxisAngle(Y, l.i % 2 ? Math.PI : 0), S.setScalar(l.v === golpes - 1 ? 0.92 : 1.12)));
    });
    this.grietas.count = g;
    this.grietas.instanceMatrix.needsUpdate = true;
    for (const m of this.muros.values()) if (m.count) m.instanceMatrix.needsUpdate = true;
    this.sombras = 2;
  }

  // ---------------------------------------------------------------- cada paso
  suceso(s: Suceso) {
    const { x = 0, z = 0 } = s, k = (s.k ?? "c") as Tipo, menos = this.e.quieto ? 0.3 : 1;
    if (s.t === "rompe") {
      // los pedazos salen para donde iba la bola (o la onda del grito, que empuja más)
      const grito = this.b.e.onda !== null, b = this.b.e.bolas.reduce<{ x: number; z: number; vx: number; vz: number } | null>((a, c) => (!a || Math.hypot(c.x - x, c.z - z) < Math.hypot(a.x - x, a.z - z) ? c : a), null);
      if (this.e.quieto) this.cascajo.salta(x, 0.35, z, COLOR[k], 3, { tam: 1.05 });
      else {
        this.trozos.rompe(x, 0, z, COLOR[k], grito ? { vz: -4.6, sube: 5.6, abre: 2.6 } : { vx: (b?.vx ?? 0) * 0.28, vz: -Math.abs(b?.vz ?? 8) * 0.24 });
        this.cascajo.salta(x, 0.35, z, COLOR[k], 4, { tam: 0.72 });
        this.tierra.echa(P.set(x, 0.35, z), { cuantas: 3, color: COLOR[k], radio: 0.4, fuerza: 0.9, sube: 0.7, tam: 0.95, ms: 620, denso: 0.42 });
      }
      if (this.b.e.fase === "juego" && !this.b.e.ladrillos.some((l) => l.v > 0 && l.t !== "R" && l.t !== "x")) this.lento = 0.62;
      this.polvo.pon(x, 0.5, z, COLOR[k], { a: 0.7, b: 2.1, dura: 0.42, fuerza: 0.5 });
      this.polvo.chispas(x, 0.6, z, "#ffd58c", Math.round(4 * menos));
      this.acomoda();
    } else if (s.t === "grieta" || s.t === "muralla") {
      this.cascajo.salta(x, 0.45, z, COLOR[k], Math.round(4 * menos), { tam: 0.7, fuerza: 0.7 });
      this.polvo.pon(x, 0.6, z, s.t === "muralla" ? "#ffc46a" : COLOR[k], { a: 0.6, b: 1.5, dura: 0.3, fuerza: 0.45 });
      if (s.t === "grieta") {
        this.hiere(x, z);
        this.tierra.echa(P.set(x, 0.5, z), { cuantas: 2, color: COLOR[k], radio: 0.3, fuerza: 0.7, sube: 0.5, tam: 0.6, ms: 480, denso: 0.34 });
        this.acomoda();
      }
    } else if (s.t === "cimiento") this.polvo.chispas(x, 0.6, z, "#ffe2a8", Math.round(6 * menos), 4);
    else if (s.t === "casa" || s.t === "casaCae") {
      this.polvo.pon(x, 0.85, z, "#ff5a3c", { a: 0.8, b: 2.4, dura: 0.5, fuerza: 0.8 });
      if (s.t === "casaCae") {
        this.cascajo.salta(x, 0.5, z, "#c3201f", 5);
        if (this.e.quieto) this.cascajo.salta(x, 0.5, z, COLOR.R, 6);
        else this.trozos.rompe(x, 0, z, COLOR.R, { vz: -1.4, sube: 4.8 }), this.tierra.echa(P.set(x, 0.4, z), { cuantas: 9, color: "#f2dfbd", radio: 0.6, fuerza: 1.2, sube: 0.9, tam: 1.2, ms: 950, denso: 0.55 });
        this.tiembla = Math.max(this.tiembla, this.e.quieto ? 0 : 0.5);
      } else this.hiere(x, z);
      this.acomoda();
    } else if (s.t === "pala") {
      this.polvo.pon(x, 0.5, TAB.pala - 0.3, "#ffd99a", { a: 0.4, b: 1.3, dura: 0.22, fuerza: 0.5 });
      // la barra cede con el peso de la bola, más del lado donde le pegó
      if (!this.e.quieto) (this.resorte.v = -2.6), (this.resorte.lado = (x - this.b.e.pala.x) / (this.b.e.pala.ancho / 2));
    } else if (s.t === "pared") this.polvo.pon(x, 0.45, z, "#ffdba6", { a: 0.25, b: 0.95, dura: 0.2, fuerza: 0.4 });
    else if (s.t === "escudo") {
      for (let i = -4; i <= 4; i++) this.polvo.pon(i * 1.1, 0.4, TAB.escudo, "#ffcf70", { a: 0.6, b: 1.9, dura: 0.5, fuerza: 0.8 });
    } else if (s.t === "regalo") {
      this.polvo.chispas(x, 0.6, TAB.pala, "#ffe0a0", Math.round(12 * menos), 4.5);
      this.polvo.pon(x, 0.6, TAB.pala, "#ffcc6a", { a: 0.6, b: 2.8, dura: 0.5, fuerza: 0.8 });
      this.ondas.pon(x, 0.5, TAB.pala, "#ffcc6a", { a: 0.8, b: 4, dura: 0.5, fuerza: 0.7 * menos });
      if (!this.e.quieto) this.resorte.v = -1.7;
    } else if (s.t === "grito") {
      this.tiembla = this.e.quieto ? 0 : 1.1;
      for (const [i, c] of ["#ffe0a0", "#ffc061", "#ff9d3c"].entries()) this.ondas.pon(0, 0.3, TAB.pala, c, { a: 1, b: 26 - i * 6, dura: 1.1 + i * 0.16, fuerza: 0.5 * menos });
    } else if (s.t === "cae") {
      this.tierra.echa(P.set(x, 0.1, 9), { cuantas: 8, color: "#c9ab7d", radio: 0.35, fuerza: 0.9, sube: 1, tam: 0.9, ms: 800, denso: 0.45 });
      this.tiembla = Math.max(this.tiembla, this.e.quieto ? 0 : 0.34);
    }
    else if (s.t === "vuelta") {
      if (this.b.e.vuelta + 1 >= this.b.e.muros.length && !this.e.quieto) this.fin = 0;
      else {
        this.tiembla = Math.max(this.tiembla, this.e.quieto ? 0 : 0.9);
        for (let i = 0; i < 5; i++) this.tierra.echa(P.set(i * 2.1 - 4.2, 0.25, TAB.primera + 1.4), { cuantas: 9, color: "#e6cfa6", radio: 1.2, fuerza: 1.6, sube: 0.9, tam: 1.9, ms: 1350, denso: 0.6 });
        this.ondas.pon(0, 0.3, TAB.primera + 1.2, "#ffd28a", { a: 1, b: 24, dura: 0.9, fuerza: 0.6 * menos });
      }
    } else if (s.t === "muro") this.levanta();
    const p = this.e.proyecta(P.set(x, 0.6, z));
    this.avisa.suceso(s, p.x, p.y);
  }
  /** La piedra que aguantó el golpe se queda temblando un momento. */
  private hiere(x: number, z: number) {
    const l = this.b.e.ladrillos.find((l) => l.x === x && l.z === z);
    if (l && !this.e.quieto) this.sacude.set(l.i, 0.3);
  }
  /** Lo que avisa el final a la pantalla, con el centro de la mesa como sitio. */
  private dice(t: string, n = 0) {
    const p = this.e.proyecta(P.set(0, 0.6, 0));
    this.avisa.suceso({ t, n }, p.x, p.y);
  }
  private mira(a: Vector3[], alto: number, giro: number, ms: number) {
    if (this.o) this.e.lleva(this.e.resuelve(a, { alto, giro }, this.o), ms);
  }
  /** Todavía se está viendo caer la muralla: el cuadro del resultado espera. */
  get contando() {
    return this.fin >= 0 && this.fin < (this.b.e.ladrillos.some((l) => l.t === "R" && l.v > 0) ? FINAL.ya : FINAL.casa) && !this.salto;
  }
  /**
   * «Entonces el pueblo gritó, y los sacerdotes tocaron las bocinas… y el muro se derrumbó» (Josué 6:20): suenan las siete, una por una,
   * con sus siete vueltas encendidas; viene el grito, las piedras se marcan y tiemblan, y la muralla se viene abajo por tramos.
   */
  private termina(dt: number) {
    const antes = this.fin, s = (this.fin = antes + dt), pasa = (t: number) => antes < t && s >= t;
    if (pasa(FINAL.camara)) this.mira(AFUERA, 52, -7, 2100);
    if (pasa(FINAL.cae)) this.mira(AFUERA, 47, 7, 3000);
    while (this.sonaron < 7 && s >= FINAL.bocina + this.sonaron * FINAL.cada) {
      const i = this.sonaron++;
      this.aros[i].material = this.aros[i].userData.luz;
      this.ondas.pon(0, 0.1, 3.1, "#ffcf7d", { a: 1.2 + i * 0.6, b: 7 + i * 2.2, dura: 0.62, fuerza: 0.6 });
      this.dice("bocina", i + 1);
    }
    if (pasa(FINAL.grito)) {
      this.entero.forEach((m) => (m.visible = false));
      this.acomoda();
      for (const l of this.b.e.ladrillos) if (l.v > 0 && l.t !== "R") this.trozos.rompe(l.x, 0, l.z, COLOR[l.t], { sube: 5 });
      for (const [i, c] of ["#fff0c8", "#ffc76c", "#ff9a3a"].entries()) this.ondas.pon(0, 0.35 + i * 0.05, 3.1, c, { a: 1, b: 38 - i * 8, dura: 1.15 + i * 0.2, fuerza: 0.85 });
      this.tiembla = 1.5;
      this.dice("gritan");
    }
    if (s > FINAL.grito) {
      if (pasa(FINAL.cae)) (this.tiembla = 2.3), this.dice("derrumba");
      this.murallas.pinta(s - FINAL.cae, Math.min(1, (s - FINAL.grito) * 2.4), (p) => {
        // no todas levantan polvo: con una de cada dos ya se tapa el tramo entero
        if (this.paso++ % 2) return;
        this.tierra.echa(p, { cuantas: 3, color: "#d9bb88", radio: 0.9, fuerza: 2, sube: 1.3, tam: 3.9, ms: 2300, denso: 0.95 });
        if (this.paso % 8 === 1) this.cascajo.salta(p.x, 0.1, p.z, "#d2b98e", 3, { tam: 0.9 }), this.dice("golpea", this.paso);
      });
      this.sombras = 2;
    }
    if (pasa(FINAL.calma)) {
      const casa = this.b.e.ladrillos.find((l) => l.t === "R" && l.v > 0);
      if (casa) {
        // de toda la ciudad, solo queda en pie la casa de Rahab: la cámara se acerca a verla
        const abajo = this.e.ancho > this.e.alto ? 2 : 3.4;
        this.mira([-2, 2].flatMap((x) => [new Vector3(casa.x + x, 0.8, casa.z - 1.3), new Vector3(casa.x + x, 0, casa.z + abajo)]), 40, 13, 2100);
        for (let i = 0; i < 3; i++) this.ondas.pon(casa.x, 0.2, casa.z, "#ffe2a4", { a: 0.6, b: 4 + i * 2.4, dura: 1.1 + i * 0.5, fuerza: 0.8 });
        this.polvo.chispas(casa.x, 0.9, casa.z, "#ffdf9a", 14, 3.4);
      }
      this.dice("cayo");
    }
    if (pasa(FINAL.casa) && this.b.e.ladrillos.some((l) => l.t === "R" && l.v > 0)) this.dice("queda");
  }
  private pasa(ms: number): boolean {
    const e = this.b.e, dt = ms / 1000;
    if (!this.b.pausa) {
      this.reloj += dt;
      if (this.teclas) this.mano = Math.min(5, Math.max(-5, this.mano + this.teclas * dt * 15));
      // la última piedra se ve despacio; y cuando la onda del grito llega al muro, también
      this.lento = Math.max(0, this.lento - dt);
      const quiere = this.lento > 0 ? 0.24 : !this.e.quieto && e.onda !== null && e.onda < -1.5 ? 0.42 : 1;
      this.ritmo = quiere < this.ritmo ? quiere : Math.min(quiere, this.ritmo + dt * 2.4);
      const k = this.b.corre(ms * this.ritmo);
      if (this.fin >= 0 && this.lento <= 0) this.termina(dt);
      for (const [i, t] of this.sacude) t > dt ? this.sacude.set(i, t - dt) : this.sacude.delete(i);
      if (this.naciendo) {
        this.nace += dt;
        if (this.nace > 1.35) this.naciendo = false;
      }
      if (this.naciendo || this.sacude.size || e.onda !== null || (e.fase === "vuelta" && e.espera < 46 && this.fin < 0)) this.acomoda();
      this.dibuja(k, dt);
    }
    this.cascajo.avanza(dt);
    this.polvo.avanza(dt);
    this.ondas.avanza(dt);
    if (this.trozos.activos) this.trozos.avanza(dt * Math.max(0.45, this.ritmo)), (this.sombras = 2);
    const hayTierra = this.tierra.pasa(ms);
    if (this.sombras > 0) {
      this.sombras--;
      this.e.renderer.shadowMap.needsUpdate = true;
    }
    this.avisa.cuadro();
    return !this.b.pausa || this.cascajo.activos || this.polvo.activas || this.ondas.activas || this.trozos.activos || hayTierra;
  }
  private dibuja(k: number, dt: number) {
    const e = this.b.e, llama = e.llama > 0;
    this.acero.emissive.set(llama ? "#ff6a14" : "#000");
    this.acero.emissiveIntensity = llama ? 1.6 : 0;
    const van: { de: object; x: number; z: number }[] = [];
    this.bolas.forEach(({ g, sombra }, i) => {
      const b = e.bolas[i];
      g.visible = sombra.visible = !!b;
      if (!b) return;
      const x = mezcla(b.ax, b.x, k), z = mezcla(b.az, b.z, k), cae = Math.max(0, z - 8.9);
      g.position.set(x, 0.25 - cae * 1.6, z);
      sombra.position.set(x + 0.1, 0.02, z + 0.06);
      if (cae) sombra.visible = false;
      if (e.fase === "juego") van.push({ de: b, x, z });
      if (llama && Math.random() < 0.5) this.polvo.pon(x + Math.random() * 0.2 - 0.1, 0.3, z, "#ff7a1c", { a: 0.42, b: 0.1, dura: 0.35, vx: Math.random() - 0.5, vz: 1.2 });
    });
    this.estelas.pinta(van, 0.2, llama ? "#ff7d20" : "#ffe3b4", llama ? 0.78 : 0.52, llama ? 0.6 : 0.3);
    const u = van[0];
    this.luz.intensity = mezcla(this.luz.intensity, u ? (llama ? 26 : 7) : 0, Math.min(1, dt * 9));
    if (u) this.luz.position.set(u.x, 1.1, u.z);
    this.luz.color.set(llama ? "#ff8a3a" : "#ffd9a6");
    // la barra
    const p = e.pala, w = p.ancho, r = this.resorte;
    r.v += (-r.y * 420 - r.v * 17) * dt;
    r.y = Math.min(0.1, Math.max(-0.16, r.y + r.v * dt));
    this.barra.position.set(mezcla(p.ax, p.x, k), r.y, TAB.pala);
    this.barra.rotation.z = r.y * 0.34 * r.lado;
    this.bajo.position.set(this.barra.position.x + 0.16, 0.014, TAB.pala + 0.1);
    this.bajo.scale.set(w * 1.36, 1, 1.15);
    this.cuerpo.scale.x = this.filo.scale.x = w - 0.66;
    this.puntas[0].position.x = -(w / 2 - 0.2);
    this.puntas[1].position.x = w / 2 - 0.2;
    // los regalos que caen
    this.fichas.forEach((f, i) => {
      const r = e.regalos[i];
      f.g.visible = !!r;
      if (!r) return void (f.i = -1);
      if (f.i !== r.i) {
        f.i = r.i;
        f.t = 0;
        f.cara.material.map = this.fotos.get(r.t)!;
      }
      // sale de la piedra de un salto, dando una vuelta, y después baja meciéndose
      const z = mezcla(r.az, r.z, k), n = this.e.quieto ? 1 : Math.min(1, (f.t += dt * this.ritmo) / 0.55);
      f.g.position.set(r.x, 0.62 + Math.sin(n * Math.PI) * 1.3, z);
      f.g.scale.setScalar(0.35 + 0.65 * Math.min(1, n * 2.2));
      f.g.rotation.set(0.2 + Math.sin(z * 2.4) * 0.16 - (1 - suave(n)) * Math.PI * 2, 0, Math.sin(z * 1.7) * 0.2);
    });
    this.onda.visible = e.onda !== null;
    if (e.onda !== null) this.onda.position.z = e.onda + 0.6;
    this.escudo.visible = e.escudo;
    this.escudo.material.opacity = 0.62 + Math.sin(e.n * 0.12) * 0.22;
    // el temblor se siente en la cámara, y se apaga solo
    if (this.tiembla > 0) {
      this.tiembla = Math.max(0, this.tiembla - dt);
      const f = Math.min(1, this.tiembla) ** 2;
      this.e.empuja(f * (0.014 + 0.012 * Math.sin(this.reloj * 43)), f * 0.008 * Math.sin(this.reloj * 59));
    }
    // sin más bolas, el sol se va bajando sobre el muro que quedó en pie
    const sol = this.sol0 * (e.fase === "cae" && e.vidas <= 0 ? 0.42 : 1);
    if (Math.abs(this.e.sol.intensity - sol) > 0.01) this.e.sol.intensity = mezcla(this.e.sol.intensity, sol, Math.min(1, dt * 3.4));
  }

  // ---------------------------------------------------------------- la mano
  /** Lo que lee la partida en cada cuadro. */
  mando = (): number => {
    const t = this.toco ? 1 : 0;
    this.toco = false;
    return Math.round((Math.min(5, Math.max(-5, this.mano)) + 5) * 64) * 2 + t;
  };
  private en = (ev: PointerEvent) => this.e.enMesa(ev.clientX, ev.clientY, 0.3).x;
  private tope() {
    const m = 5 - this.b.e.pala.ancho / 2;
    this.mano = Math.min(m, Math.max(-m, this.mano));
  }
  baja(ev: PointerEvent) {
    if (this.b.pausa) return;
    // ya cayó la muralla: con un toque se pasa al resultado
    if (this.fin > FINAL.cae + 0.5) return void (this.salto = true);
    // el segundo dedo grita
    if (this.yo && this.yo.id !== ev.pointerId) return void (this.toco = true);
    const x = this.en(ev);
    this.yo = { id: ev.pointerId, x, de: this.mano, movio: 0 };
    if (ev.pointerType === "mouse") this.mano = x;
    this.tope();
  }
  arrastra(ev: PointerEvent) {
    if (this.b.pausa) return;
    if (ev.pointerType === "mouse") this.mano = this.en(ev);
    else if (this.yo?.id === ev.pointerId) {
      const d = this.en(ev) - this.yo.x;
      this.yo.movio = Math.max(this.yo.movio, Math.abs(d));
      this.mano = this.yo.de + d * 1.3;
      // al llegar a la orilla no se queda con lo que sobró
      const m = 5 - this.b.e.pala.ancho / 2;
      if (Math.abs(this.mano) > m) this.yo = { ...this.yo, x: this.en(ev), de: Math.sign(this.mano) * m };
    }
    this.tope();
  }
  sube(ev: PointerEvent) {
    if (this.yo?.id !== ev.pointerId) return;
    this.yo = null;
    if (ev.type === "pointerup" && (this.b.e.fase === "saque" || (ev.pointerType === "mouse" && this.b.e.grito >= LLENO))) this.toco = true;
  }
  tecla(lado: number) {
    this.teclas = lado;
  }
  encuadra(o: Orillas, ms = 0) {
    this.o = o;
    if (this.fin > FINAL.camara) return this.e.encuadra(AFUERA, { alto: 54, giro: 0 }, o, ms);
    const p = [-5.62, 5.62].flatMap((x) => [new Vector3(x, 0.66, TAB.arriba - 0.8), new Vector3(x, 0.66, BAJO + 0.8), new Vector3(x, -0.4, BAJO + 0.8)]);
    this.e.encuadra(p, { alto: this.e.ancho > this.e.alto ? 72 : 73, giro: 0 }, o, this.esperando++ ? ms : 0);
  }
  suelta() {
    this.e.alPaso = null;
    this.cascajo.suelta();
    this.trozos.suelta();
    this.tierra.suelta();
    this.ondas.suelta();
    this.murallas.suelta();
    this.polvo.suelta();
    this.estelas.suelta();
    this.propios.forEach((x) => x.dispose());
    this.muros.forEach((m) => m.dispose());
    this.grietas.dispose();
    this.mat.suelta();
  }
}
