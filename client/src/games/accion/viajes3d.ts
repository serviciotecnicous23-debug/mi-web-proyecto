/**
 * «Los viajes de Pablo» en 3D: el barco visto desde atrás, el mar con sus olas, las islas que pasan con su nombre y la ciudad que se
 * enciende casa por casa al llegar. Las reglas están en shared/arcade/viajes.ts; aquí solo se ve.
 */
import { Color, DirectionalLight, DynamicDrawUsage, Euler, InstancedMesh, Matrix4, MeshStandardMaterial, Quaternion, ShaderMaterial, Mesh, PlaneGeometry, DoubleSide, Vector3, type BufferGeometry, type Material } from "three";
import { AMIGOS, RUTA, ZARPA, type Cosa, type EstadoViaje } from "@shared/arcade/viajes";
import type { Amigo } from "@shared/arcade/viajes-puertos";
import type { Suceso } from "@shared/arcade/base";
import { mezcla, suave, type Aire, type Escena } from "@/games/mesa3d/escena";
import type { Mesa3D } from "@/games/mesa3d/Lienzo";
import { pedirGente, type NombreGente, type Prenda } from "../templo/three/gente";
import type { Bucle } from "./bucle";
import { Fotos } from "./campo3d";
import { Persona } from "./persona";
import { Barco, bote, cubierta, cuenco, delfin, FAROL, maderos, naveEntera, rocas, Tablas } from "./viajes-barco";
import { ORILLA, Paraje, Ruta } from "./viajes-costas";
import { Ambiente, conAire, entreHoras, GLSL_CIELO, GLSL_MAR, HORAS, Lluvia, Mar, Motas, Rayo, type Hora } from "./viajes-mar";

export const AIRE_VIAJES: Aire = { pared: "#8fb2c6", piso: "#2a5a6c", ventana: "#ffe9c8", cielo: "#cfe2ee", sol: "#ffe9c8", hojas: false };
/** Cuánto mide el barco en la pantalla, y quién va en él. */
const GRANDE = 0.74, M = new Matrix4(), Q = new Quaternion(), QY = new Quaternion(), EU = new Euler(0, 0, 0, "YXZ"), P = new Vector3(), S = new Vector3(), V = new Vector3(), NADA = new Matrix4().makeScale(0, 0, 0);
type C3 = [number, number, number];
const ORO: C3 = [1, 0.74, 0.32], FUEGO: C3 = [1, 0.55, 0.2], ESPUMA: C3 = [0.93, 0.98, 1], VIENTO: C3 = [0.78, 0.96, 1];
const azar = (a: number, b: number) => a + Math.random() * (b - a), ent = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x)), sube = (a: number, b: number, x: number) => { const k = ent((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const SEMBLANTE: Record<Amigo | "pablo" | "piloto", { de: NombreGente; tine: Partial<Record<Prenda, string>> }> = {
  pablo: { de: "hombre2", tine: { tunica: "#e6d8bb", manto: "#7d4f2e" } }, piloto: { de: "hombre1", tine: { tunica: "#3f6b73" } }, bernabe: { de: "hombre3", tine: { tunica: "#b5622c" } }, timoteo: { de: "hombre1", tine: { tunica: "#5f8a4a" } },
  lidia: { de: "mujer1", tine: { tunica: "#7a3fa0", cabeza: "#8d4fb5" } }, priscila: { de: "mujer2", tine: { tunica: "#a8432a" } }, lucas: { de: "hombre2", tine: { tunica: "#3b62a0" } },
};
const EN_EL_MUELLE: [NombreGente, number, number][] = [["mujer1", 3.1, -4.6], ["hombre3", 2.5, -6], ["moza", 3.2, -8.3], ["hombre1", 2.4, -9.6], ["mujer2", 3.0, -11.6], ["hombre2", 2.3, -13]];

/** Muchas copias de una misma forma: se ponen de nuevo en cada cuadro. */
class Copias {
  readonly im: InstancedMesh;
  private n = 0;
  constructor(mundo: Escena["mundo"], g: BufferGeometry, readonly m: Material, private tope: number, sombra = false) {
    this.im = new InstancedMesh(g, m, tope);
    this.im.instanceMatrix.setUsage(DynamicDrawUsage);
    this.im.frustumCulled = false;
    this.im.castShadow = sombra;
    this.im.receiveShadow = true;
    mundo.add(this.im);
  }
  limpia() {
    this.n = 0;
  }
  pon(x: number, y: number, z: number, giro: number, k = 1, ladeo = 0, cabeceo = 0, alto = k) {
    if (this.n < this.tope) this.im.setMatrixAt(this.n++, M.compose(P.set(x, y, z), Q.setFromEuler(EU.set(cabeceo, giro, ladeo)), S.set(k, alto, k)));
  }
  sube() {
    this.im.count = this.n;
    this.im.instanceMatrix.needsUpdate = true;
  }
  suelta() {
    this.im.geometry.dispose();
    this.m.dispose();
    this.im.dispose();
  }
}
/** La ola grande que cierra el paso, con su hueco. */
class Olona {
  readonly m: Mesh<PlaneGeometry, ShaderMaterial>;
  constructor(e: Escena, a: Ambiente) {
    this.m = new Mesh(new PlaneGeometry(2, 1, 90, 18), new ShaderMaterial({
      uniforms: { ...a.u, uHueco: { value: 0 }, uAncho: { value: 2.5 }, uSube: { value: 1 } }, side: DoubleSide, transparent: true,
      vertexShader: `${GLSL_MAR} uniform float uHueco, uAncho, uSube; varying vec3 vP; varying float vA, vX, vT;
void main() {
  float x = position.x * 17., t = position.y * 2., d = abs(x - uHueco) - uAncho;
  float h = uSube * 4.1 * smoothstep(-.35, 1.9, d) * (1. - smoothstep(11., 17., abs(x))) * (.88 + .12 * sin(x * .9 + uT * 2.3));
  float y = h * exp(-t * t * (t > 0. ? 4.6 : 2.2)); vec3 p = vec3(x, y, -t * 3.4 + .36 * y * y / max(.6, h));
  vec4 w = modelMatrix * vec4(p, 1.); vec2 g; w.y += mar(w.xz, g) * .6 - .25 * (1. - smoothstep(.0, .4, y)); vP = w.xyz; vA = y / 4.1; vX = x; vT = t;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
      fragmentShader: `varying vec3 vP; varying float vA, vX, vT; uniform float uT; uniform vec3 uHondo, uClaro; uniform sampler2D uOnda; ${GLSL_CIELO}
void main() {
  vec3 N = normalize(cross(dFdx(vP), dFdy(vP))), Vw = normalize(vP - cameraPosition); if (dot(N, Vw) > 0.) N = -N;
  float n = texture2D(uRuido, vec2(vX * .12, vA * .9 - uT * .22)).b, n2 = texture2D(uRuido, vec2(vX * .31 + .4, vA * 1.7 - uT * .31)).r, r = texture2D(uOnda, vec2(vX * .06, vA * .5 - uT * .05)).z;
  vec3 c = mix(uHondo, uClaro * 1.15, smoothstep(.1, .95, vA) * .85 + (r - .5) * .3);
  c = mix(c, cielo(reflect(Vw, N), false), .10 + .5 * pow(1. - max(0., dot(N, -Vw)), 4.));
  float f = smoothstep(.60, .98, vA + (n2 - .5) * .42) + smoothstep(.5, .95, n) * smoothstep(.12, .7, vA) * .55 + smoothstep(.16, .0, vA + (n2 - .5) * .2) * .55 * step(-.9, vT);
  c = mix(c, vec3(.86, .93, .95) * (.62 + .45 * n2), clamp(f, 0., .94)) + uRayo * vec3(.10, .13, .18);
  gl_FragColor = vec4(c, smoothstep(.015, .09, vA));
  #include <colorspace_fragment>
}`,
    }));
    this.m.frustumCulled = false;
    this.m.visible = false;
    this.m.renderOrder = 2;
    e.mundo.add(this.m);
  }
}

type Gota = { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; dura: number; de: number; a: number; f: 0 | 1 | 2 | 3 | 4 | 5; color: C3; fuerza: number; pesa: number; plano: boolean; brilla: boolean; giro: number; gira: number };
/** Una luz que vuela de un sitio a otro, en arco. */
type Vuela = { de: Vector3; a: Vector3 | (() => Vector3); t: number; dura: number; arco: number; espera: number; tam: number; fin?: () => void };
type Toma = { p: Vector3; m: Vector3; fov: number };
/** Lo que se ve en el puerto. `n`: cuántas casas van encendidas en la ciudad `k`. */
export type VistaPuerto = { i: number; k: number; n: number; naufragio: boolean; lleno: boolean; fin: boolean };
type Avisos = { suceso: (s: Suceso, x: number, y: number) => void; cuadro: () => void; puerto: (p: VistaPuerto | null) => void; casa: (n: number) => void; llena: (k: number) => void; tramo: (i: number) => void };
/** Un letrero sobre lo que se ve: el nombre de una isla, el de la ciudad adonde se va o el de lo que aparece por primera vez. */
export type Rotulo = { x: number; y: number; a: number; k: number };

export class Viajes3D implements Mesa3D {
  readonly a = new Ambiente();
  private fotos = new Fotos();
  private sol = new DirectionalLight("#ffffff", 2);
  private mar: Mar;
  private barco: Barco;
  private tablas: Tablas;
  private brillos: Motas;
  private espumas: Motas;
  private lluvia: Lluvia;
  private rayo: Rayo;
  private copias: Record<"cuenco" | "roca0" | "roca1" | "roca2" | "roca3" | "tronco0" | "tronco1" | "nave0" | "nave1" | "bote" | "delfin", Copias>;
  private olonas: Olona[];
  paraje!: Paraje;
  ruta!: Ruta;
  private gente: { p: Persona; x: number; y: number; z: number; giro: number; pose: "idle" | "cheer" | "wave" | "clap" | "sit"; donde: "barco" | "muelle" | "mar"; t: number }[] = [];
  private amigos = new Map<Amigo, Persona>();
  private gotas: Gota[] = [];
  private vuelan: Vuela[] = [];
  private manadas: { s: number; u: number; t: number; k: number }[] = [];
  private t = 0;
  private i = -1;
  private s = 0;
  private u = 0;
  private cu = 0;
  private ch = 0;
  private tiembla = 0;
  private farol = 0.4;
  private corre = 0;
  private de: Hora = HORAS.manana;
  private a2: Hora = HORAS.ocaso;
  private ojo = { fov: 60, dist: 16, alto: 33, baja: 16 };
  private porUnidad = 30;
  private toma: Toma = { p: new Vector3(), m: new Vector3(), fov: 60 };
  /** La llegada: en qué va, cuánto lleva y a qué paso. */
  private llega: { k: number; fase: "encalla" | "llega" | "prende" | "lee" | "viaja" | "fin"; t: number; salen: number; llegaron: number; de: Toma; a: Toma; ms: number; va: number } | null = null;
  private prisa = 1;
  private zarpar = false;
  private roto = 0;
  mano = 0;
  private teclas = 0;
  private yo: { id: number; x: number; de: number } | null = null;
  private lentos = { n: 0, t: 0, nivel: 0 };

  constructor(private e: Escena, private b: Bucle<EstadoViaje>, private avisa: Avisos) {
    const { a } = this, w = e.mundo, piedra = () => conAire(new MeshStandardMaterial({ vertexColors: true, roughness: 0.86, envMapIntensity: 0.9 }), a, 0.2), palo = () => conAire(new MeshStandardMaterial({ vertexColors: true, roughness: 0.84, side: DoubleSide }), a);
    e.camara.near = 0.6;
    e.camara.far = 640;
    e.renderer.toneMappingExposure = 1.02;
    e.sol.visible = e.sol.castShadow = false;
    e.scene.children.forEach((x) => x instanceof DirectionalLight && (x.visible = false));
    Object.assign(this.sol, { castShadow: true });
    this.sol.shadow.mapSize.set(1536, 1536);
    Object.assign(this.sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 4, far: 90 });
    this.sol.shadow.bias = -0.0008;
    this.sol.shadow.normalBias = 0.03;
    this.sol.shadow.radius = 3;
    w.add(this.sol, this.sol.target);
    this.mar = new Mar(w, a, e.quieto);
    this.barco = new Barco(w);
    this.barco.g.scale.setScalar(GRANDE);
    this.tablas = new Tablas(w, a, 90);
    const r = rocas(), t = maderos(), n = ["#a8432a", "#2f6d78"].map(naveEntera), b0 = bote();
    n.forEach((x) => conAire(x.m, a));
    this.copias = {
      cuenco: new Copias(w, cuenco(), palo(), 90), roca0: new Copias(w, r[0], piedra(), 10), roca1: new Copias(w, r[1], piedra(), 10), roca2: new Copias(w, r[2], piedra(), 10), roca3: new Copias(w, r[3], piedra(), 10),
      tronco0: new Copias(w, t[0], palo(), 8), tronco1: new Copias(w, t[1], palo(), 8), nave0: new Copias(w, n[0].g, n[0].m, 3), nave1: new Copias(w, n[1].g, n[1].m, 3), bote: new Copias(w, b0.geometry, conAire(b0.material as Material, a), 3),
      delfin: new Copias(w, delfin(), conAire(new MeshStandardMaterial({ vertexColors: true, roughness: 0.28, envMapIntensity: 1.3 }), a), 12),
    };
    this.olonas = [0, 1, 2].map(() => new Olona(e, a));
    this.espumas = new Motas(w, a, 420, false, 3);
    this.brillos = new Motas(w, a, 620, true, 5);
    this.lluvia = new Lluvia(w, a);
    this.rayo = new Rayo(w, a);
    this.arma(b.e.i);
    e.alPaso = (dt) => this.pasa(dt);
    if (import.meta.env.DEV) Object.assign(window, { __ac: { m: this, b } });
  }
  async listas() {
    const pone = async (que: { de: NombreGente; tine: Partial<Record<Prenda, string>> }, donde: Escena["mundo"], lejos: boolean) => {
      const m = await pedirGente(que.de), p = new Persona(donde, 0);
      if (m) p.viste(m, lejos), p.tine(que.tine);
      return p;
    };
    const g = this.barco.g, [pablo, piloto, ...resto] = await Promise.all([
      pone(SEMBLANTE.pablo, g, false), pone(SEMBLANTE.piloto, g, false), ...EN_EL_MUELLE.map(([de], i) => pone({ de, tine: { tunica: ["#c9702f", "#e5d3ad", "#5f8a4a", "#7d4f2e", "#8c3b52", "#3b62a0"][i] } }, this.e.mundo, true)),
    ]);
    const subidos = await Promise.all(AMIGOS.map((k) => pone(SEMBLANTE[k], this.e.mundo, false)));
    AMIGOS.forEach((k, i) => this.amigos.set(k, subidos[i]));
    this.gente.push({ p: pablo, x: -0.34, y: cubierta(0.95), z: 0.95, giro: Math.PI, pose: "idle", donde: "barco", t: 0 }, { p: piloto, x: 0.5, y: cubierta(2.05), z: 2.05, giro: Math.PI, pose: "idle", donde: "barco", t: 1.3 });
    EN_EL_MUELLE.forEach(([, x, z], i) => this.gente.push({ p: resto[i], x, y: 0.84, z, giro: 0.1 * i - 0.3, pose: i % 3 ? "cheer" : "wave", donde: "muelle", t: i * 0.7 }));
    await this.fotos.listas();
    this.dibuja(0);
  }

  // ---------------------------------------------------------------- un tramo nuevo
  private arma(i: number) {
    const e = this.b.e, t = e.tramos[i], semilla = (e.semilla + i * 977) >>> 0;
    this.paraje?.suelta();
    this.i = i;
    this.ruta = new Ruta(t.largo, semilla);
    this.paraje = new Paraje(this.e.mundo, this.a, this.fotos, t, this.ruta, semilla, this.e.quieto);
    this.de = HORAS[t.mar];
    this.a2 = t.mar === "noche" ? HORAS.noche : t.mar === "tempestad" ? HORAS.aclara : HORAS.ocaso;
    this.cae = 0;
    this.llega = null;
    this.zarpar = false;
    this.vuelan = [];
    this.gotas = [];
    this.manadas = [];
    this.tablas.limpia();
    this.mano = this.u = this.cu = 0;
    this.s = 0;
    this.ch = this.ruta.rumbo(0);
    this.barco.ver(true);
    this.mar.costa.value = -ORILLA;
    for (const g of this.gente) if (g.donde === "mar") g.donde = "muelle";
    this.avisa.puerto(null);
    this.avisa.tramo(i);
    this.vista(0);
  }
  /** El botón de seguir: la mano le dice al juego que zarpe. */
  zarpa() {
    this.zarpar = true;
  }

  // ---------------------------------------------------------------- lo que salta, lo que brilla
  private gota(x: number, y: number, z: number, n: number, o: Partial<{ f: Gota["f"]; color: C3; v: number; sube: number; dura: number; de: number; a: number; pesa: number; plano: boolean; brilla: boolean; ancho: number; fuerza: number; giro: number; gira: number; vx: number; vz: number }> = {}) {
    const { f = 0, color = ORO, v = 2, sube: s = 2.5, dura = 0.7, de = 0.3, a = 0.02, pesa = 6, plano = false, brilla = true, ancho = 0.2, fuerza = 1, giro, gira = 0, vx = 0, vz = 0 } = o;
    for (let i = 0; i < n; i++) {
      const g = azar(0, 6.283), r = v * Math.sqrt(Math.random());
      this.gotas.push({ x: x + azar(-ancho, ancho), y: y + azar(0, ancho), z: z + azar(-ancho, ancho), vx: vx + Math.cos(g) * r, vy: azar(0.45, 1) * s, vz: vz + Math.sin(g) * r, t: 0, dura: dura * azar(0.7, 1.25), de: de * azar(0.75, 1.25), a, f, color, fuerza, pesa, plano, brilla, giro: giro ?? azar(0, 6), gira });
    }
    if (this.gotas.length > 560) this.gotas.splice(0, this.gotas.length - 560);
  }
  private chapuzon(x: number, z: number, n = 14, v = 2.6) {
    const y = this.a.altura(x, z);
    this.gota(x, y, z, n, { f: 2, color: ESPUMA, v, sube: v * 1.7, dura: 0.7, de: 0.34, a: 0.8, pesa: 11, brilla: false, ancho: 0.5, fuerza: 0.9 });
    this.gota(x, 0.1, z, 1, { f: 3, color: ESPUMA, v: 0, sube: 0, dura: 0.9, de: 0.8, a: 4.6, pesa: 0, plano: true, brilla: false, fuerza: 0.6 });
  }
  /** Dónde está el farol de popa, en el mundo. */
  private enFarol = () => V.set(...FAROL).applyMatrix4(this.barco.g.matrixWorld).clone();
  private sitio(s: number, u: number, alto = 0) {
    const q = this.ruta.lugar(s, u);
    return new Vector3(q.x, this.a.altura(q.x, q.z) + alto, q.z);
  }
  suceso(s: Suceso) {
    const { t: que, x = this.u, z = this.s, n = 0, k } = s, p = this.sitio(z, x, 0.6);
    if (que === "luz") {
      const grande = k === "g";
      for (let i = 0; i < (grande ? 5 : 1); i++) this.vuelan.push({ de: p.clone().add(V.set(azar(-0.3, 0.3), azar(0, 0.4), azar(-0.3, 0.3))), a: this.enFarol, t: 0, dura: 0.42, arco: 1.1, espera: i * 0.05, tam: 0.9, fin: () => void (this.farol = Math.min(1.5, this.farol + 0.07)) });
      this.gota(p.x, p.y, p.z, grande ? 16 : 5, { color: grande ? [1, 0.82, 0.5] : ORO, v: grande ? 2.6 : 1.5, de: grande ? 0.34 : 0.2, dura: 0.5 });
      if (grande) this.gota(p.x, 0.1, p.z, 1, { f: 3, v: 0, sube: 0, pesa: 0, plano: true, de: 1, a: 4, dura: 0.6 });
    } else if (que === "golpe") {
      const medio = this.sitio((z + this.s) / 2 + 0.6, (x + this.u) / 2, 0.3);
      this.tiembla = k === "o" ? 0.75 : 0.6;
      this.roto = 1;
      this.chapuzon(medio.x, medio.z, k === "o" ? 46 : 22, k === "o" ? 4.4 : 3.2);
      if (k !== "o" && k !== "y") this.tablas.salta(medio.x, medio.y + 0.2, medio.z, k === "t" ? 13 : 7, { fuerza: 0.9, tam: 0.8, colores: k === "t" ? ["#6e4a2c", "#7d5735", "#9a683a"] : undefined });
      // las luces que se sueltan caen al agua
      const f = this.enFarol();
      this.gota(f.x, f.y, f.z, Math.min(16, n * 2), { color: FUEGO, v: 3, sube: 4, dura: 1.1, de: 0.34, pesa: 8 });
      this.farol = Math.max(0.3, this.farol * 0.6);
    } else if (que === "toldo") (this.tiembla = 0.35), this.chapuzon(p.x, p.z, 24, 3), this.gota(p.x, p.y + 1, p.z, 12, { color: [1, 0.9, 0.7], de: 0.4 });
    else if (que === "rayo") {
      this.rayo.cae(p.x, p.z, this.e.camara);
      this.chapuzon(p.x, p.z, 34, 4);
      this.gota(p.x, p.y, p.z, 20, { color: [0.7, 0.82, 1], v: 4, sube: 5, de: 0.24, dura: 0.6 });
      this.tiembla = Math.max(this.tiembla, 0.3);
    } else if (que === "viento") this.gota(p.x, p.y + 0.6, p.z, 22, { color: VIENTO, v: 2.5, de: 0.4, dura: 0.9, pesa: 0 });
    else if (que === "amigo") {
      this.gota(p.x, p.y + 0.7, p.z, 26, { color: k === "lidia" ? [0.8, 0.45, 1] : ORO, v: 2.6, sube: 3.4, de: 0.32, dura: 1 });
      if (k === "bernabe") for (let i = 0; i < 8; i++) this.vuelan.push({ de: p.clone(), a: this.enFarol, t: 0, dura: 0.6, arco: 2.2, espera: i * 0.07, tam: 1, fin: () => void (this.farol = Math.min(1.5, this.farol + 0.05)) });
    } else if (que === "refuerzo") {
      // las sogas dan la vuelta al casco, y las tablas vuelven a brillar
      const g = this.barco.g.position;
      for (let i = 0; i < 3; i++) this.gota(g.x, g.y + 0.3 + i * 0.3, g.z - 1.2 + i * 1.2, 14, { color: [1, 0.84, 0.5], v: 2.2, sube: 2.4, de: 0.3, dura: 0.9 });
      this.tablas.salta(g.x, g.y + 0.9, g.z, 6, { fuerza: 0.6, tam: 0.7 });
    } else if (que === "delfines") this.manadas.push({ s: z, u: x, t: 0, k: 1 }), this.gota(p.x, p.y, p.z, 10, { color: [0.6, 0.95, 1] });
    else if (que === "suelta") { const f = this.enFarol(); this.gota(f.x, f.y, f.z, 2, { color: FUEGO, v: 2, de: 0.4, dura: 0.9 }); }
    else if (que === "puerto") this.atraca();
    else if (que === "roto") (this.tiembla = 0.9), this.hunde();
    const c = this.e.proyecta(p);
    this.avisa.suceso(s, c.x, c.y);
  }
  /** El barco se abre en pedazos. */
  private hunde() {
    const g = this.barco.g.position;
    this.tablas.salta(g.x, g.y + 0.7, g.z, 64, { fuerza: 1.15, ancho: 1.6, tam: 1.15, dura: 7, colores: ["#93603a", "#b78753", "#9a3a20", "#6d4327", "#ecd9aa", "#f1e3c4"] });
    this.chapuzon(g.x, g.z, 50, 4.5);
    this.barco.ver(false);
  }

  // ---------------------------------------------------------------- la llegada
  private copia = (t: Toma): Toma => ({ p: t.p.clone(), m: t.m.clone(), fov: t.fov });
  /** Desde dónde se ve entera la ciudad `k`. */
  private tomaPueblo(k: number): Toma {
    const q = this.paraje.pueblos[k], parado = this.e.ancho < this.e.alto, fov = parado ? 56 : 40, t = Math.tan((fov * Math.PI) / 360), r = this.e.ancho / this.e.alto, alto = 2.6 + q.fondo * 0.36;
    // con la pantalla acostada la tarjeta va a la derecha: la ciudad se corre a lo que queda libre
    const libre = parado ? 1 : Math.max(0.56, 1 - 420 / this.e.ancho), D = Math.max((q.ancho + 1.5) / (t * r * libre), (q.fondo * 0.62 + alto + 3) / (2 * t * (parado ? 0.5 : 0.62)), 15), y = this.paraje.alto(q.x, q.d) + 1.2, z = -ORILLA - q.d, inc = parado ? 0.5 : 0.4, corre = (1 - libre) * D * t * r;
    return { p: new Vector3(q.x + corre - (k % 2 ? 1.5 : -1.5), y + Math.sin(inc) * D, z + Math.cos(inc) * D), m: new Vector3(q.x + corre, y - (parado ? 0.13 : 0.05) * D, z), fov };
  }
  private atraca() {
    const malta = this.b.e.tramos[this.i].mar === "tempestad", a = this.tomaPueblo(0);
    this.llega = { k: 0, fase: malta ? "encalla" : "llega", t: 0, salen: 0, llegaron: 0, de: this.copia(this.toma), a, ms: malta ? 4.4 : 2.6, va: 0 };
    this.prisa = 1;
    if (malta) (this.tiembla = 1), this.hunde(), this.naufragos();
    this.cuenta();
  }
  /** «Todos se salvaron saliendo a tierra» (Hechos 27:44): los del muelle son ahora los que llegan nadando. */
  private naufragos() {
    for (const [i, g] of this.gente.entries()) if (g.donde === "muelle") Object.assign(g, { donde: "mar", x: [-3.2, -1.7, -0.4, 1.0, 2.2, 3.6][i - 2], z: [-1.2, 0.4, -2.2, -0.3, 1, -1.8][i - 2], t: 0 });
  }
  private cuenta() {
    const l = this.llega!, e = this.b.e;
    this.avisa.puerto({ i: this.i, k: l.k, n: l.llegaron, naufragio: l.fase === "encalla", lleno: l.llegaron === e.tramos[this.i].pueblos[l.k][1], fin: l.fase === "fin" });
  }
  get enPuerto() {
    return !!this.llega;
  }
  get acabo() {
    return this.llega?.fase === "fin";
  }
  private llegada(dt: number) {
    const l = this.llega!, e = this.b.e, n = e.prendidas[l.k] ?? 0, q = this.paraje.pueblos[l.k];
    l.t += dt * this.prisa;
    l.va = Math.min(1, l.va + (dt * this.prisa) / l.ms);
    const sigue = (fase: NonNullable<Viajes3D["llega"]>["fase"]) => ((l.fase = fase), (l.t = 0), fase !== "prende" && (this.prisa = Math.min(this.prisa, 1.6)), this.cuenta());
    if (l.fase === "encalla" ? l.t > 4.4 : l.fase === "llega" || l.fase === "viaja" ? l.t > (l.fase === "llega" ? 1.5 : 1.15) : false) sigue("prende");
    else if (l.fase === "prende") {
      // las luces salen seguidas, de la popa o de la plaza de la ciudad de atrás, y cada una va a su ventana
      const cada = Math.min(0.1, 2.9 / Math.max(1, n)), de = l.k ? this.paraje.pueblos[l.k - 1].cima : null;
      while (l.salen < n && l.t > l.salen * cada) {
        const i = l.salen++, casa = q.casas[i];
        this.vuelan.push({ de: de ? de.clone().add(V.set(azar(-2, 2), azar(0, 1.5), azar(-1, 1))) : this.enFarol(), a: casa, t: 0, dura: 0.95 + casa.distanceTo(de ?? this.barco.g.position) * 0.012, arco: 4 + azar(0, 2.5), espera: 0, tam: 1.25, fin: () => {
          this.paraje.prende(l.k, i);
          this.gota(casa.x, casa.y, casa.z + 0.2, 5, { v: 1.3, sube: 1.9, de: 0.3, dura: 0.55 });
          l.llegaron++;
          this.avisa.casa(l.llegaron);
          this.cuenta();
        } });
      }
      if (l.llegaron >= n && l.t > 0.6) {
        if (n === e.tramos[this.i].pueblos[l.k][1]) {
          this.paraje.prende(l.k);
          for (let i = 0; i < 4; i++) this.gota(q.cima.x + azar(-3, 3), q.cima.y + azar(0, 2), q.cima.z + azar(-1, 2), 16, { color: i % 2 ? ORO : [1, 0.9, 0.66], v: 4.5, sube: 7, de: 0.46, dura: 1.5, pesa: 5 });
          this.avisa.llena(l.k);
        }
        sigue("lee");
      }
    } else if (l.fase === "lee" && l.t > 2.3) {
      if ((e.prendidas[l.k + 1] ?? 0) > 0) Object.assign(l, { k: l.k + 1, salen: 0, llegaron: 0, de: this.copia(this.toma), a: this.tomaPueblo(l.k + 1), ms: 1.9, va: 0 }), sigue("viaja");
      else sigue("fin");
    }
    // la cámara nunca se queda del todo quieta
    const k = this.e.quieto ? 1 : suave(l.va), d = this.e.quieto ? 0 : Math.sin(this.t * 0.25) * 0.5;
    this.toma.p.lerpVectors(l.de.p, l.a.p, k).add(V.set(d * k, 0, 0));
    this.toma.m.lerpVectors(l.de.m, l.a.m, k);
    this.toma.fov = mezcla(l.de.fov, l.a.fov, k);
    if (l.fase === "encalla") {
      const q2 = this.e.quieto ? 1 : sube(0, 1.4, l.t), g = this.barco.g.position;
      this.toma.p.lerpVectors(l.de.p, V.set(g.x - 5, 7.5, g.z + 13), q2);
      this.toma.m.lerpVectors(l.de.m, V.set(g.x + 0.5, 0.2, g.z - 4.5), q2);
      if (l.t > 3.3) (l.de = this.copia(this.toma)), (l.va = 0), (l.ms = 2.4);
    }
  }

  // ---------------------------------------------------------------- cada cuadro
  private pasa(ms: number): boolean {
    const e = this.b.e, dt = Math.min(0.05, ms / 1000);
    if (!this.b.pausa) {
      if (this.teclas) this.lleva(this.mano + this.teclas * dt * 13);
      const k = this.b.corre(ms), antes = this.u;
      if (e.i !== this.i) this.arma(e.i);
      this.t += dt;
      const ll = this.llega;
      this.s = ll ? e.s + 1.5 * (1 - Math.exp(-ll.t * 2)) : e.as + (e.s - e.as) * k;
      this.u = e.au + (e.u - e.au) * k;
      this.a.u.uT.value = this.t;
      this.corre += ((e.viento && !ll ? 1 : 0) - this.corre) * Math.min(1, dt * 2.4);
      this.tiembla = Math.max(0, this.tiembla - dt * 1.3);
      this.roto = Math.max(0, this.roto - dt * 1.2);
      const gira = ent((this.u - antes) / Math.max(dt, 0.004) / 9, -1, 1);
      this.hora(dt);
      this.navega(dt, gira);
      this.avanza(dt);
      if (this.llega) this.llegada(dt);
      this.vista(dt);
      this.dibuja(dt);
      this.mide(ms);
    }
    this.avisa.cuadro();
    return !this.b.pausa;
  }
  /** La luz del día: al acercarse a la costa va cayendo la tarde. */
  private hora(dt: number) {
    const e = this.b.e, t = e.tramos[this.i], falta = t.largo - e.s, tempestad = t.mar === "tempestad", enTierra = !!this.llega && this.llega.fase !== "encalla";
    // en tierra la hora sigue desde donde iba en el mar hasta ya entrada la noche
    if (enTierra && this.a2 !== HORAS.velada) (this.de = entreHoras(this.de, this.a2, this.cae)), (this.a2 = HORAS.velada), (this.cae = 0);
    const a = this.a2, quiere = this.llega ? 1 : tempestad ? 0 : sube(150, 10, falta) * 0.8;
    this.cae += ent(quiere - this.cae, -dt * 3, dt * (enTierra ? 0.5 * this.prisa : this.llega ? 0.16 : 0.5));
    this.a.pon(this.de, a, this.cae, this.llega ? 0 : this.ch);
    const u = this.a.u, s = u.uSol.value, l = this.sol, alto = Math.max(0.36, s.y);
    l.color.copy(u.uSolC.value).lerp(new Color("#ffffff"), 0.35);
    l.intensity = this.a.luz + u.uRayo.value * 2.5;
    const foco = this.llega && this.llega.fase !== "encalla" ? this.paraje.pueblos[this.llega.k] : null, c = foco ? V.set(foco.x, this.paraje.alto(foco.x, foco.d), -ORILLA - foco.d) : V.copy(this.barco.g.position);
    l.target.position.copy(c);
    l.position.set(c.x + s.x * 40, c.y + alto * 44, c.z + s.z * 40);
    const r = foco ? Math.max(foco.ancho + 3, foco.fondo * 0.8) : 7.5, cam = l.shadow.camera;
    if (Math.abs(cam.right - r) > 0.01) Object.assign(cam, { left: -r, right: r, top: r, bottom: -r }), cam.updateProjectionMatrix();
    this.e.scene.environmentIntensity = this.a.ambiente + u.uRayo.value * 0.5;
    this.mar.sombra.value = Math.min(1, this.a.luz / 2.2);
    this.lluvia.fuerza.value += ((tempestad && !this.llega ? 1 : 0) - this.lluvia.fuerza.value) * Math.min(1, dt * 1.2);
    this.lluvia.ver();
    if (tempestad && !this.llega && Math.random() < dt * 0.22) this.rayo.lejos = azar(0.35, 0.8);
    this.rayo.avanza(dt);
  }
  private cae = 0;
  private navega(dt: number, gira: number) {
    const e = this.b.e, g = this.barco.g, q = this.ruta.lugar(this.s, this.u), h = q.h, sx = Math.sin(h), sz = -Math.cos(h), cx = Math.cos(h), cz = Math.sin(h), A = this.a.altura, L = 1.9, B = 0.7;
    const proa = A(q.x + sx * L, q.z + sz * L), popa = A(q.x - sx * L, q.z - sz * L), der = A(q.x + cx * B, q.z + cz * B), izq = A(q.x - cx * B, q.z - cz * B);
    g.position.set(q.x, (proa + popa) * 0.3 + (der + izq) * 0.2 - 0.06, q.z);
    const quieto = this.e.quieto ? 0.4 : 1, giro = gira * 0.42, sacude = this.roto * Math.sin(this.t * 34) * 0.1 * quieto;
    Q.setFromEuler(EU.set(Math.atan2(proa - popa, L * 2) * quieto + this.corre * 0.05, -h - giro, Math.atan2(der - izq, B * 2) * 0.55 * quieto + gira * 0.2 + sacude));
    g.quaternion.slerp(Q, dt ? Math.min(1, dt * 9) : 1);
    g.updateMatrixWorld();
    this.mar.barco.set(q.x, q.z, Math.sin(h + giro), Math.cos(h + giro));
    this.barco.mueve(dt, { viento: this.llega ? 0.25 : 0.85 + this.corre * 0.75, gira, purpura: e.purpura > 0, toldo: e.toldo, quieto: this.e.quieto });
    const v = this.llega ? 3 * Math.exp(-this.llega.t * 2) : e.v, f = v / 12;
    if (this.llega?.fase === "encalla" || e.fin === 0 || e.fin === 0.5) return void (this.mar.va.value = 0);
    // la estela se abre a los dos lados, y la proa parte el agua
    this.mar.va.value = Math.min(1.25, f);
    this.estela += dt * (8 + v * 1.4 + Math.max(0, popa - proa) * 30);
    while (this.estela > 1) {
      this.estela--;
      const l = Math.random() < 0.5 ? -1 : 1;
      if (Math.random() < 0.7 * f) this.gota(q.x + sx * 1.9 + cx * l * 0.3, 0.1, q.z + sz * 1.9 + cz * l * 0.3, 1, { f: 2, color: ESPUMA, v: 0.3, sube: 1.5 * f + Math.max(0, popa - proa) * 2.4, pesa: 7, brilla: false, de: 0.26, a: 0.7, dura: 0.55, fuerza: 0.75, ancho: 0.12, vx: cx * l * 1.7 * f, vz: cz * l * 1.7 * f });
    }
    if (this.corre > 0.3 && Math.random() < dt * 26) { const p = this.sitio(this.s + azar(3, 24), this.u + azar(-7, 7), azar(0.6, 4)); this.gota(p.x, p.y, p.z, 1, { f: 4, color: VIENTO, v: 0, sube: 0, pesa: 0, de: 0.05, a: 0.05, dura: 0.5, fuerza: 0.8, ancho: 0, giro: 0, vx: sx * 9, vz: sz * 9 }); }
  }
  private estela = 0;
  private avanza(dt: number) {
    for (const p of this.gotas) {
      p.t += dt;
      p.vy -= p.pesa * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.giro += p.gira * dt;
    }
    this.gotas = this.gotas.filter((p) => p.t < p.dura);
    for (const p of this.vuelan) p.espera > 0 ? (p.espera -= dt * this.prisa) : (p.t += dt * this.prisa);
    const l = this.vuelan.filter((p) => p.t >= p.dura);
    this.vuelan = this.vuelan.filter((p) => p.t < p.dura);
    l.forEach((p) => p.fin?.());
    for (const m of this.manadas) m.t += dt;
    this.manadas = this.manadas.filter((m) => m.t < 5.5);
    this.tablas.avanza(dt);
    this.farol += (Math.min(1.35, 0.42 + Math.min(80, this.b.e.luces) * 0.0115) - this.farol) * Math.min(1, dt * 1.6);
    this.paraje.mueve(dt, this.e.camara.quaternion);
  }

  // ---------------------------------------------------------------- lo que se dibuja
  private dibuja(dt: number) {
    const { a, brillos: B, espumas: F, copias: K, ruta } = this, e = this.b.e, T = this.t, quieto = this.e.quieto;
    for (const c of Object.values(K)) c.limpia();
    B.limpia();
    F.limpia();
    const bajos = this.mar.bajos;
    let nb = 0;
    const bajo = (x: number, z: number, r: number, w: number) => nb < bajos.length && bajos[nb++].set(x, z, r, w);
    // la ruta, que se ve brillar en el agua
    if (!this.llega) for (let s = Math.ceil((this.s + 3) / 6.5) * 6.5; s < Math.min(this.s + 130, ruta.largo - 4); s += 6.5) {
      const q = ruta.lugar(s, 0), on = 0.5 + 0.5 * Math.sin(s * 0.16 - T * 4.6);
      F.pon({ x: q.x, y: 0.05, z: q.z, tam: 0.34, largo: 7.4, f: 4, color: [1, 0.84, 0.42], a: (0.3 + 0.5 * on ** 3) * sube(2, 9, s - this.s) * sube(130, 70, s - this.s), giro: -q.h, plano: true });
    }
    const olonas = [...this.olonas];
    for (let i = Math.max(0, e.k - 8); i < e.cosas.length; i++) {
      const c = e.cosas[i], ds = c.s - this.s;
      if (this.llega && c.t === "d") continue;
      if (ds > 150) break;
      if (ds < -16) continue;
      this.cosa(c, ds, T, bajo, olonas, quieto);
    }
    olonas.forEach((o) => (o.m.visible = false));
    for (const i of this.paraje.islas) if (Math.abs(i.s - this.s) < 130) bajo(i.x, i.z, i.r, 2);
    for (; nb < bajos.length; nb++) bajos[nb].z = 0;
    if (!this.llega) for (const m of this.manadas) this.delfines(this.s + 9 + m.t * 1.4, m.u, m.t + 0.25, T, sube(5.5, 4, m.t));
    for (const c of Object.values(K)) c.sube();
    // el farol, que crece con las luces
    const f = this.enFarol(), late = 1 + 0.07 * Math.sin(T * 13) + 0.05 * Math.sin(T * 21), fr = this.farol * late, purpura = e.purpura > 0, oro: C3 = purpura ? [0.86, 0.5, 1] : [1, 0.66, 0.26];
    if (this.barco.g.children[0].visible) {
      B.pon({ x: f.x, y: f.y, z: f.z, tam: 0.4 + fr * 0.22, f: 1, color: [1, 1, 1], largo: 1.35 });
      B.pon({ x: f.x, y: f.y, z: f.z, tam: 1 + fr * 2.5, f: 0, color: oro, a: 0.5 });
      B.pon({ x: f.x, y: 0.06, z: f.z + 0.7, tam: 3 + fr * 4.6, f: 0, color: oro, a: 0.24 * fr, plano: true });
      if (e.iman) for (let i = 0; i < 2; i++) { const k = (T * 0.9 + i * 0.5) % 1; B.pon({ x: this.barco.g.position.x, y: 0.1, z: this.barco.g.position.z, tam: 2 + (1 - k) * 9, f: 3, color: [1, 0.86, 0.5], a: k * 0.5, plano: true }); }
    }
    for (const p of this.vuelan) {
      if (p.espera > 0) continue;
      const k = p.t / p.dura, a2 = typeof p.a === "function" ? p.a() : p.a;
      for (let i = 0; i < 5; i++) {
        const q = Math.max(0, k - i * 0.035), w = q * q * (3 - 2 * q);
        B.pon({ x: mezcla(p.de.x, a2.x, w), y: mezcla(p.de.y, a2.y, w) + Math.sin(q * Math.PI) * p.arco, z: mezcla(p.de.z, a2.z, w), tam: p.tam * (i ? 0.55 - i * 0.07 : 1), f: 0, color: i ? FUEGO : oro, a: i ? 0.5 - i * 0.08 : 1 });
      }
    }
    for (const p of this.gotas) {
      const k = p.t / p.dura, al = Math.min(1, k * 8) * (1 - k ** 1.6) * p.fuerza;
      (p.brilla ? B : F).pon({ x: p.x, y: p.plano ? 0.05 : p.y, z: p.z, tam: p.de + (p.a - p.de) * k ** 0.7, f: p.f, color: p.color, a: al, giro: p.giro, plano: p.plano, largo: p.f === 4 ? 18 : 1 });
    }
    // las casas prendidas alumbran a su alrededor
    if (this.llega) {
      const l = this.llega;
      for (let k = Math.max(0, l.k - 1); k <= l.k; k++) for (let i = 0, n = k < l.k ? (e.prendidas[k] ?? 0) : l.salen; i < n; i++) { const c = this.paraje.pueblos[k].casas[i]; if (k < l.k || this.prendida(k, i)) { const v2 = Math.sin(T * 7 + i * 2.1); B.pon({ x: c.x, y: c.y, z: c.z + 0.25, tam: 1.7 + 0.1 * v2, f: 0, color: [1, 0.62, 0.24], a: 0.42 }); B.pon({ x: c.x, y: c.y - 0.5, z: c.z + 0.7, tam: 4.4 + 0.2 * v2, f: 0, color: [1, 0.44, 0.12], a: 0.17 }); } }
    }
    B.sube();
    F.sube();
    this.personas(dt);
    this.mar.sigue(this.e.camara, this.llega ? 0 : this.ch);
    a.u.uT.value = T;
    this.e.renderer.shadowMap.needsUpdate = this.lentos.nivel < 2;
  }
  private listasYa = new Set<string>();
  private prendida(k: number, i: number) {
    const id = `${this.i}.${k}.${i}`;
    if (this.listasYa.has(id)) return true;
    // la que todavía tiene su luz en camino, no
    const c = this.paraje.pueblos[k].casas[i];
    if (this.vuelan.some((v) => v.a === c)) return false;
    this.listasYa.add(id);
    return true;
  }
  private cosa(c: Cosa, ds: number, T: number, bajo: (x: number, z: number, r: number, w: number) => unknown, olonas: Olona[], quieto: boolean) {
    const { brillos: B, espumas: F, copias: K, ruta } = this, q = ruta.lugar(c.s, c.u), y = this.a.altura(q.x, q.z), sale = sube(150, 118, ds), late = Math.sin(T * 3 + c.f);
    if (c.t === "l" || c.t === "g") {
      if (c.ya) return;
      const g = c.t === "g", k = (g ? 2.1 : 1.35) * sale, ll = y + (g ? 0.56 : 0.34);
      K.cuenco.pon(q.x, y + 0.06 * k, q.z, c.f, k, Math.sin(T * 1.7 + c.f) * 0.12, Math.cos(T * 1.3 + c.f) * 0.1);
      const arde = (1 + 0.07 * Math.sin(T * 15 + c.f * 9)) * sale;
      F.pon({ x: q.x, y: 0.04, z: q.z, tam: g ? 5.6 : 3.1, f: 0, color: [1, 0.56, 0.14], a: 0.62 * sale, plano: true });
      F.pon({ x: q.x, y: ll + 0.22 * k, z: q.z, tam: (g ? 3.3 : 1.9) + late * 0.12, f: 0, color: [1, 0.6, 0.16], a: 0.72 * sale });
      F.pon({ x: q.x, y: ll + 0.34 * k, z: q.z, tam: (g ? 1.75 : 1.16) * arde, f: 1, color: [1, 1, 1], largo: 1.3 });
      B.pon({ x: q.x, y: ll + 0.2 * k, z: q.z, tam: (g ? 1.5 : 0.95) * arde, f: 0, color: [1, 0.66, 0.24], a: 0.7 * sale });
      if (g) B.pon({ x: q.x, y: 0.1, z: q.z, tam: 3.1 + late * 0.3, f: 3, color: ORO, a: 0.6, plano: true });
    } else if (c.t === "r") {
      K[`roca${c.k % 4}` as "roca0"].pon(q.x, -0.42, q.z, c.f, c.r * 0.98, 0, 0, c.r * 0.92);
      bajo(q.x, q.z, c.r * 1.08, 0);
    } else if (c.t === "a") bajo(q.x, q.z, c.r, 1);
    else if (c.t === "t") {
      if (c.ya === 1) return;
      K[c.k ? "tronco1" : "tronco0"].pon(q.x, y + 0.04, q.z, -q.h + Math.sin(T * 0.5 + c.f) * 0.3, 1.05, Math.sin(T * 1.9 + c.f) * 0.14, Math.cos(T * 1.5 + c.f) * 0.3);
      F.pon({ x: q.x, y: 0.03, z: q.z, tam: 3 + late * 0.2, f: 3, color: ESPUMA, a: 0.34, plano: true });
    } else if (c.t === "n") {
      const giro = -q.h + (c.a > 0 ? Math.PI / 2 : -Math.PI / 2);
      K[c.k ? "nave1" : "nave0"].pon(q.x, y - 0.1, q.z, giro, 0.7, Math.sin(T * 1.2 + c.f) * 0.07, Math.cos(T + c.f) * 0.05);
      F.pon({ x: q.x + Math.cos(q.h) * c.a * 2.6, y: 0.04, z: q.z + Math.sin(q.h) * c.a * 2.6, tam: 2.2, largo: 2, f: 2, color: ESPUMA, a: 0.4, plano: true, giro: Math.PI / 2 - q.h });
    } else if (c.t === "m") {
      F.pon({ x: q.x, y: 0.05, z: q.z, tam: c.r * 2.9, f: 5, color: [0.86, 0.96, 1], a: 0.95 * sale, plano: true });
      if (!quieto && Math.random() < 0.25) { const g = azar(0, 6.28), r = azar(1, c.r); this.gota(q.x + Math.cos(g) * r, 0.2, q.z + Math.sin(g) * r, 1, { f: 2, color: ESPUMA, v: 0.3, sube: 1.2, brilla: false, de: 0.2, a: 0.5, dura: 0.5, fuerza: 0.7 }); }
    } else if (c.t === "v") {
      // tres flechas de aire que corren hacia adelante
      if (c.ya === 1) return;
      for (let i = 0; i < 3; i++) {
        const k = (T * 0.75 + i / 3) % 1, p = ruta.lugar(c.s - 2.6 + k * 6, c.u), al = Math.sin(k * Math.PI) * 0.85 * sale;
        for (const l of [-1, 1]) { const w = ruta.lugar(c.s - 2.6 + k * 6 - 0.75, c.u + l * 0.82); B.pon({ x: w.x, y: 0.22, z: w.z, tam: 0.62, largo: 3.9, f: 4, color: VIENTO, a: al, giro: -p.h + l * 0.86, plano: true }); }
      }
      B.pon({ x: q.x, y: 0.12, z: q.z, tam: 6.4, f: 0, color: [0.4, 0.85, 1], a: 0.34 * sale, plano: true });
      for (let i = 0; i < 4; i++) { const g = T * 2.4 + i * 1.57; B.pon({ x: q.x + Math.cos(g) * 1.5, y: y + 0.9 + 0.3 * Math.sin(g * 1.3), z: q.z + Math.sin(g) * 1.5, tam: 0.5, f: 0, color: VIENTO, a: 0.7 * sale }); }
    } else if (c.t === "c") {
      const k = AMIGOS[c.k], p = this.amigos.get(k);
      if (c.ya === 1) return void p?.ver(false);
      const mece = Math.sin(T * 1.6 + c.f) * 0.08;
      K.bote.pon(q.x, y - 0.02, q.z, -q.h + 0.5, 1.15, mece, 0);
      F.pon({ x: q.x, y: 0.03, z: q.z, tam: 3.4 + late * 0.2, f: 3, color: ESPUMA, a: 0.3, plano: true });
      B.pon({ x: q.x, y: 0.08, z: q.z, tam: 4.6 + late * 0.3, f: 3, color: k === "lidia" ? [0.8, 0.5, 1] : ORO, a: 0.55 * sale, plano: true });
      if (p?.lista) {
        p.ver(ds < 120 && ds > -6);
        Object.assign(p.rig, { x: q.x, y: y + 0.12, z: q.z, yaw: -q.h, t: T + c.f, pose: "wave", scale: 0.74, moving: 0 });
        p.posa(false);
      }
    } else if (c.t === "o") {
      if (ds < -7) return;
      const o = olonas.shift();
      if (!o) return;
      // se le viene encima: llega a su sitio justo cuando el barco llega al suyo
      const s = c.s + Math.max(0, ds) * 0.3, w = ruta.lugar(s, 0);
      o.m.visible = true;
      o.m.position.set(w.x, 0, w.z);
      o.m.rotation.y = -w.h;
      Object.assign(o.m.material.uniforms.uHueco, { value: c.u });
      o.m.material.uniforms.uAncho.value = c.r;
      o.m.material.uniforms.uSube.value = sube(150, 100, ds) * sube(-7, -1, ds);
      for (const l of [-1, 1]) if (ds < 60 && Math.random() < 0.3) { const m = ruta.lugar(s, c.u + l * (c.r + azar(1, 5))); this.gota(m.x, 3.6, m.z, 1, { f: 2, color: ESPUMA, v: 1, sube: 1.6, pesa: 5, brilla: false, de: 0.5, a: 1.5, dura: 0.8, fuerza: 0.6 }); }
    } else if (c.t === "y") {
      if (c.ya) return;
      const cerca = sube(52, 6, ds), k = (T * (1 + cerca * 1.6) + c.f) % 1;
      B.pon({ x: q.x, y: 0.1, z: q.z, tam: c.r * 2.25, f: 3, color: [0.72, 0.84, 1], a: 0.85 * sale, plano: true });
      B.pon({ x: q.x, y: 0.1, z: q.z, tam: c.r * 2.25 * (1 - k), f: 3, color: [0.85, 0.92, 1], a: 0.8 * k * sale, plano: true });
      B.pon({ x: q.x, y: 0.1, z: q.z, tam: c.r * 3.4, f: 0, color: [0.4, 0.58, 1], a: (0.3 + 0.5 * cerca * (0.5 + 0.5 * Math.sin(T * 26))) * sale, plano: true });
    } else if (c.t === "d" && !c.ya) this.delfines(c.s, c.u, 1, T, sale);
  }
  /** Tres delfines que saltan uno tras otro. */
  private delfines(s: number, u: number, t: number, T: number, a: number) {
    for (let i = 0; i < 3; i++) {
      const f = (T * 0.62 + i * 0.31) % 1, k = f / 0.62;
      if (k > 1) continue;
      const s2 = s + i * 1.1 + k * 3.4, l = u + (i - 1) * 1.7, q = this.ruta.lugar(s2, l), y = this.a.altura(q.x, q.z), alto = Math.sin(k * Math.PI) * 1.75 - 0.35;
      this.copias.delfin.pon(q.x, y + alto * Math.min(1, t * 2), q.z, -q.h, 0.95 * a, 0, (0.5 - k) * 2.1);
      if ((k < 0.09 || k > 0.91) && Math.random() < 0.55) this.chapuzon(q.x, q.z, 3, 1.7);
    }
  }
  private personas(dt: number) {
    const T = this.t, ll = this.llega, barco = this.barco.g.children[0].visible;
    // quien espera más adelante no se ve hasta que su bote aparece
    const hay = new Set(this.b.e.cosas.filter((c) => c.t === "c" && c.ya !== 1 && c.s - this.s < 120 && c.s - this.s > -6).map((c) => AMIGOS[c.k]));
    this.amigos.forEach((p, k) => hay.has(k) || p.ver(false));
    for (const g of this.gente) {
      const p = g.p, r = p.rig;
      if (!p.lista) continue;
      r.t = T + g.t * 3;
      r.moving = 0;
      if (g.donde === "barco") {
        // si el barco se partió en el mar, flotan entre las tablas y saludan: nadie se pierde
        const flota = !barco && !ll;
        p.ver(barco || flota);
        Object.assign(r, flota ? { x: g.x * 2.6, y: -0.55 + Math.sin(T * 2.1 + g.z) * 0.07, z: 0.8 + g.z * 0.5, yaw: g.x * 0.5, scale: 1.15, pose: g.x < 0 ? "wave" : "cheer" } : { x: g.x, y: g.y, z: g.z, yaw: g.giro, scale: 0.8, pose: ll || this.corre > 0.5 ? "cheer" : "idle" });
      } else if (g.donde === "muelle") {
        const cerca = this.ruta.largo - this.s < 120;
        p.ver(cerca);
        if (!cerca) continue;
        Object.assign(r, { x: g.x, y: g.y, z: g.z, yaw: g.giro, scale: 0.72, pose: g.pose });
      } else {
        // nadando hasta la playa, y de pie al llegar
        g.t += dt;
        const k = sube(0.6, 4.6, g.t), z = mezcla(g.z, -ORILLA - 2.4, k), d = -ORILLA - z, suelo = this.paraje.alto(g.x, d), agua = this.a.altura(g.x, z), y = Math.max(suelo, agua - 0.72);
        p.ver(true);
        Object.assign(r, { x: g.x, y, z, yaw: Math.PI, scale: 0.72, pose: (["bow", "cheer"] as const)[+(k < 1)], moving: k < 1 ? 1 : 0, phase: g.t * 5 });
        if (k < 0.9 && Math.random() < dt * 6) this.chapuzon(g.x, z, 3, 1.3);
      }
      p.posa(false);
    }
  }

  // ---------------------------------------------------------------- la cámara
  private vista(dt: number) {
    const c = this.e.camara, o = this.ojo, t = this.toma, quieto = this.e.quieto;
    if (!this.llega) {
      this.cu += (this.u * 0.66 - this.cu) * (dt ? Math.min(1, dt * 4.4) : 1);
      const h = this.ruta.rumbo(this.s + 7);
      this.ch += (h - this.ch) * (dt ? Math.min(1, dt * 2.6) : 1);
      const q = this.ruta.lugar(this.s, this.cu), a = (o.alto * Math.PI) / 180, b = ((o.alto - o.baja) * Math.PI) / 180, D = o.dist * (1 + this.corre * 0.06), sx = Math.sin(this.ch), sz = -Math.cos(this.ch);
      t.p.set(q.x - sx * Math.cos(a) * D, Math.sin(a) * D + this.barco.g.position.y * 0.35, q.z - sz * Math.cos(a) * D);
      t.m.set(t.p.x + sx * Math.cos(b) * 20, t.p.y - Math.sin(b) * 20, t.p.z + sz * Math.cos(b) * 20);
      t.fov = o.fov + this.corre * 6;
    }
    const s = quieto ? 0 : this.tiembla ** 1.5 * 0.5;
    c.position.copy(t.p).add(V.set(Math.sin(this.t * 61) * s, Math.sin(this.t * 53) * s * 0.7, 0));
    c.up.set(0, 1, 0);
    c.lookAt(t.m);
    if (Math.abs(c.fov - t.fov) > 0.01 || !dt) (c.fov = t.fov), c.updateProjectionMatrix();
    c.updateMatrixWorld(true);
  }
  /** Dónde queda en la pantalla un punto del mundo, y cuánto se ve (0: no se ve). */
  private enPantalla(x: number, y: number, z: number): { x: number; y: number; d: number } | null {
    const c = this.e.camara;
    V.set(x, y, z);
    const d = V.distanceTo(c.position);
    if (V.clone().applyMatrix4(c.matrixWorldInverse).z > -1) return null;
    const p = this.e.proyecta(V);
    return { ...p, d };
  }
  /** Los nombres: el de la ciudad adonde se va, el de cada isla y el de lo que aparece. Los pide la pantalla en cada cuadro. */
  rotuloMeta(): Rotulo {
    const falta = this.ruta.largo - this.s, lejos = Math.min(falta, 200), q = this.ruta.lugar(this.s + lejos, 0), p = this.enPantalla(q.x, 3 + sube(200, 60, falta) * 9, q.z - (falta < 200 ? ORILLA + 9 : 0));
    return p ? { x: p.x, y: p.y, a: this.llega ? 0 : 1, k: falta } : { x: 0, y: 0, a: 0, k: falta };
  }
  rotuloIsla(i: number): Rotulo {
    const q = this.paraje.islas[i], p = q && this.enPantalla(q.x, q.alto + 1.5, q.z);
    return p && !this.llega ? { x: p.x, y: p.y, a: sube(150, 105, p.d) * sube(17, 30, p.d), k: 1 } : { x: 0, y: 0, a: 0, k: 0 };
  }
  rotuloCosa(i: number): Rotulo {
    const c = this.b.e.cosas[i], ds = c ? c.s - this.s : -99;
    if (!c || c.ya || ds < -1 || ds > 66 || this.llega) return { x: 0, y: 0, a: 0, k: 0 };
    const s = c.t === "o" ? c.s + Math.max(0, ds) * 0.3 : c.s, q = this.ruta.lugar(s, c.u), p = this.enPantalla(q.x, c.t === "c" ? 2.5 : c.t === "o" ? 1.6 : 1.9, q.z);
    return p ? { x: p.x, y: p.y, a: sube(66, 52, ds) * sube(-1, 4, ds), k: 1 } : { x: 0, y: 0, a: 0, k: 0 };
  }

  // ---------------------------------------------------------------- la mano
  mando = (): number => (this.zarpar ? ZARPA : Math.round((this.mano / RUTA.medio) * 100) + 101);
  private lleva(x: number) {
    this.mano = ent(x, -RUTA.medio, RUTA.medio);
  }
  baja(ev: PointerEvent) {
    if (this.b.pausa) return;
    if (this.llega) return void (this.prisa = 3.2);
    if (this.yo) return;
    this.yo = { id: ev.pointerId, x: ev.clientX, de: this.mano };
  }
  arrastra(ev: PointerEvent) {
    if (this.b.pausa || this.llega) return;
    if (ev.pointerType === "mouse") return this.lleva((ev.clientX - this.e.lienzo.getBoundingClientRect().left - this.e.ancho / 2) / this.porUnidad + this.cu);
    if (this.yo?.id !== ev.pointerId) return;
    this.lleva(this.yo.de + ((ev.clientX - this.yo.x) / this.porUnidad) * 1.5);
    // al llegar a la orilla no se queda con lo que sobró
    if (Math.abs(this.mano) >= RUTA.medio) this.yo = { ...this.yo, x: ev.clientX, de: this.mano };
  }
  sube(ev: PointerEvent) {
    if (this.yo?.id === ev.pointerId) this.yo = null;
  }
  tecla(lado: number) {
    this.teclas = lado;
  }
  encuadra() {
    // parado, la ruta cabe de lado a lado; acostado, se ve más bajo y más lejos
    const c = this.e.camara, r = this.e.ancho / this.e.alto, parado = r < 1;
    this.ojo = parado ? { fov: 60, dist: 0, alto: 33, baja: 15.5 } : { fov: 46, dist: 0, alto: 25, baja: 11 };
    const media = Math.tan((this.ojo.fov * Math.PI) / 360);
    this.ojo.dist = parado ? Math.max(8.6 / r, 13) / (2 * media) : 17.5 / (2 * media) * 0.82;
    this.porUnidad = this.e.alto / (2 * media * this.ojo.dist);
    if (this.llega) (this.llega.a = this.tomaPueblo(this.llega.k)), (this.llega.de = this.copia(this.llega.a));
    c.fov = this.ojo.fov;
    c.updateProjectionMatrix();
    this.vista(0);
    this.dibuja(0);
    this.e.pide();
  }
  /** Si el aparato no da abasto, baja de a poco: primero la nitidez y al final las sombras. */
  private mide(ms: number) {
    const l = this.lentos;
    if (ms > 200 || l.nivel > 2) return;
    l.n++;
    l.t += ms;
    if (l.n < 90) return;
    if (l.t / l.n > 27) {
      l.nivel++;
      this.e.nitidez = [2, 1.4, 1.1, 1][l.nivel];
      this.e.mide(this.e.ancho, this.e.alto);
    }
    l.n = l.t = 0;
  }
  suelta() {
    this.e.alPaso = null;
    this.paraje.suelta();
    for (const x of [this.mar, this.barco, this.tablas, this.brillos, this.espumas, this.lluvia, this.rayo, ...Object.values(this.copias), ...this.gente.map((g) => g.p), ...this.amigos.values()]) x.suelta();
    this.olonas.forEach((o) => (o.m.geometry.dispose(), o.m.material.dispose()));
    this.fotos.suelta();
  }
}
