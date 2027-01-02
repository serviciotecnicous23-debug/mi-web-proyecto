/**
 * «Las escaleras de Jacob» en 3D (shared/mesa/escaleras.ts): una escalinata de diez terrazas con sus cien losas, las escaleras de
 * madera dorada con la luz que les sube por los peldaños, las serpientes (escaleras-serpientes.ts) y, de fichas, personas que
 * caminan, trepan y se resbalan. Arriba, entre nubes, la puerta del cielo de Génesis 28:17. Aquí solo se dibuja: lo que pasa lo
 * cuentan los eventos de la partida, uno detrás de otro.
 */
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute, Group, HemisphereLight, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PlaneGeometry, Points, PointsMaterial, Quaternion, RingGeometry, SRGBColorSpace, SphereGeometry, Sprite, SpriteMaterial, TorusGeometry, Vector3, type Texture,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ESCALERAS, ESCALERAS_JACOB, SERPIENTES, atajoEn, celdaDe, type EscalerasVista, type EvEscaleras } from "@shared/mesa/escaleras";
import { precargarGente } from "../templo/three/gente";
import type { Figura } from "@shared/mesa/figuras";
import type { PoseOut } from "../templo/three/pose";
import { golpe, mesaSonido, nota } from "../templo/mesa/mesa-sonido";
import { colorDe } from "../templo/mesa/vida";
import { Caminante, moldeCaminante } from "./caminante";
import { Dado } from "./dados";
import { chispas } from "./destellos";
import { Serpentario, type Serpiente } from "./escaleras-serpientes";
import { mezcla, sale, suave, type Escena, type Orillas } from "./escena";
import { junta, losa, marco, mueve, reparte, torno } from "./geometria";
import { redondel } from "./materiales";
import { MesaTablero } from "./tablero3d";

type Ev = EvEscaleras & { n: number };
type Tirada = Extract<EvEscaleras, { t: "dado" }>;
type Lugar = { p: Vector3; s: number };

/** Lo que sube cada terraza, el medio de la franja de la salida y el tamaño de la gente. */
const PASO = 0.36, FRENTE = 5.88, TAM = 1.28;
/** Lo que dura cada cosa (ms). La espera de las reglas (`anima` en shared/mesa/escaleras.ts) cuenta con estos tiempos. */
export const MS = { dado: 820, casilla: 250, salir: 320, susto: 260, salto: 260, trepar: (l: number) => 780 + l * 130, caer: (l: number) => 700 + l * 130 };
/** Las losas claras y las de color, como un mosaico de barro y piedra. */
const LOSAS = ["#ecd6a8", "#d08d3e", "#95a35a", "#c96f4e", "#6797a6"];
const ARRIBA = new Vector3(0, 1, 0);
const entre = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const curva = (a: number, b: number, x: number) => {
  const k = entre((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
const centro = (c: number) => {
  const { fila, col } = celdaDe(c);
  return new Vector3(col - 4.5, fila * PASO, 4.5 - fila);
};
/** La altura del suelo en `z`, con los cantos suavizados: por ahí se arrastran las serpientes. */
const cuesta = (z: number) => {
  const u = entre(5 - z, 0, 9.999), f = Math.floor(u);
  return PASO * Math.min(9, f + curva(0.5, 1, u - f));
};
/** Cada escalera: del frente de su casilla al canto de la de arriba, y tan parada como haga falta para librar las terrazas. */
const SUBIDAS = ESCALERAS_JACOB.map((x) => {
  const pie = centro(x.de).add(new Vector3(0, 0.02, 0.38)), punta = centro(x.a).add(new Vector3(0, 0.46, 0.34));
  for (let f = celdaDe(x.de).fila + 1; f <= celdaDe(x.a).fila; f++) {
    const k = (pie.z - (5 - f)) / (pie.z - punta.z);
    punta.y = Math.max(punta.y, pie.y + (f * PASO + 0.09 - pie.y) / k);
  }
  const u = punta.clone().sub(pie), largo = u.length(), s = new Vector3().crossVectors(ARRIBA, u).normalize();
  return { x, pie, punta, largo, lado: s, n: new Vector3().crossVectors(u.normalize(), s), yaw: Math.atan2(u.x, u.z), cae: Math.asin(u.y) };
});
/** Las notas que suben (una escala que siempre cae bien). */
const ESCALA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
const META = centro(ESCALERAS.meta);

/** La partida como estaba antes de la última tirada: así se abre el tablero del final en la ciudad. */
export function antesDeAcabar(v: EscalerasVista) {
  const k = v.eventos.map((x) => x.t).lastIndexOf("dado"), u = v.eventos[k];
  return v.fase === "fin" && u?.t === "dado" ? { k, v: { ...v, fase: "jugando" as const, turno: u.a, pos: v.pos.map((p, a) => (a === u.a ? u.desde : p)) } } : null;
}

export class MesaEscaleras extends MesaTablero {
  static readonly DADO = 0;
  /** Cuando ya bajaron las personas de esta partida (con la red muy lenta, no se espera más de unos segundos). */
  static gente = (l: Figura[]) => precargarGente(l.map((f) => f.de));
  private vista: EscalerasVista | null = null;
  private visto = 0;
  private cola: Ev[] = [];
  private ocupada = false;
  private tanda = 0;
  private reloj = 0;
  private antes = 0;
  private gente: Caminante[] = [];
  private sombras: Mesh[] = [];
  /** Dónde va cada quien en lo que ya se vio. */
  private pos: number[] = [];
  private juega: number | null = null;
  private sigo: Caminante | null = null;
  private dado: Dado;
  /** El dado va dentro de este grupo, que da saltitos cuando le toca a quien mira. */
  private brinca = new Group();
  private serpientes: Serpentario;
  private sueltos = new Map<number, [number, number]>();
  private chispa = redondel("rgba(255,240,200,1)", "rgba(255,190,80,0)");
  private luz = { uReloj: { value: 0 }, uViva: { value: -1 }, uFuerza: { value: 0 } };
  private resplandor: Mesh;
  private motas: Points;
  private puerta = new Group();
  private gloria = 1;
  /** El reloj de los ángeles: en el final van más deprisa. */
  private ronda = 0;
  /** Una franja de luz por terraza, para el final (se hacen la primera vez que hacen falta). */
  private franjas: Mesh[] = [];
  private flecha: Sprite;
  private cuenta: Sprite;
  private sobran: { dispose(): void }[] = [];
  /** ¿A quién sigue la cámara cuando camina? (a quien mira). */
  sigueA: (a: number) => boolean = () => false;
  /** Lo que se va viendo: empieza una tirada o un turno, alguien entra a un atajo, alguien llegó, y todo quedó al día. */
  alPasar: (ev: Ev) => void = () => {};
  alAtajo: (ev: Tirada & { n: number }) => void = () => {};
  alLlegar: (ev: Tirada & { n: number }) => void = () => {};
  /** El final: la puerta del cielo se abre del todo para quien llegó (`alAbrir`), y más tarde, cuando ya se vio, `alAcabar`. */
  alAbrir: (a: number) => void = () => {};
  alAcabar: () => void = () => {};
  /** ¿Se está viendo todavía cómo acabó? (el resultado espera) */
  cuentaFinal = false;
  alCuadrar: (v: EscalerasVista) => void = () => {};

  constructor(e: Escena, rotulo: string, readonly figuras: Figura[]) {
    super(e);
    this.alturas = { parado: 53, ancho: 47 };
    this.dedoPx = 46;
    this.topes = { alto: [30, 80], giro: 28 };
    // el sol abre más: la escalinata es alta y larga
    e.sol.angle = 0.6;
    e.sol.penumbra = 0.7;
    e.sol.target.position.set(0, 1, 0.4);
    e.scene.add(new HemisphereLight("#fff1dc", "#6b5138", 1));
    this.talla(rotulo);
    this.levanta();
    this.serpientes = new Serpentario(SERPIENTES, { centro, cuesta });
    this.fijo.add(this.serpientes.obj);
    this.acomodaCasillas();
    this.resplandor = this.luces();
    this.motas = this.angeles();
    this.cielo();
    this.dado = new Dado(this.m, 0.98);
    this.dado.deja(1, new Vector3(3.62, 0.03, FRENTE), 0.3);
    this.brinca.add(this.dado.obj);
    this.vivas.add(this.brinca);
    // siempre de frente y por encima de todo: la flecha de quien juega y la medalla con lo que falta caminar
    const cartel = (map: Texture) => {
      const o = new Sprite(new SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false }));
      o.renderOrder = 9;
      o.visible = false;
      this.vivas.add(o);
      this.sobran.push(map, o.material);
      return o;
    };
    this.flecha = cartel(punta());
    this.flecha.scale.setScalar(0.62);
    this.cuenta = cartel(medallas());
    this.cuenta.material.map!.repeat.set(1 / 6, 1);
    this.sobran.push(this.chispa);
    if (import.meta.env.DEV) (window as unknown as { __mesa?: unknown }).__mesa = this;
    e.alPaso = (dt) => this.paso(dt);
  }

  // ---------------------------------------------------------------- la escalinata
  private talla(rotulo: string) {
    const m = this.m, nogal = m.de("nogal", { tinte: "#c9a07c", pulido: 0.5, barniz: 0.45 }), bronce = m.metal("#d7ab62", { pulido: 0.66, puro: 0.85 });
    // el cuerpo de cada terraza, de piedra más oscura, y a los lados el pasamanos de nogal que sube con ellas
    const cuerpo: BufferGeometry[] = [], lados: BufferGeometry[] = [], filos: BufferGeometry[] = [];
    for (let f = 0; f < 10; f++) {
      const y = f * PASO, z = 4.5 - f, alto = y + 0.5;
      cuerpo.push(new BoxGeometry(10.1, alto - 0.05, 1).translate(0, y - 0.05 - (alto - 0.05) / 2, z));
      for (const s of [-1, 1]) {
        lados.push(mueve(losa(0.4, 1.004, alto + 0.12, { esquina: 0.05, canto: 0.045, y: y + 0.12, fino: 3 }), s * 5.22, 0, z));
        filos.push(new BoxGeometry(0.035, 0.014, 0.8).translate(s * 5.22, y + 0.124, z));
      }
    }
    lados.push(mueve(losa(10.84, 0.3, 9 * PASO + 0.66, { esquina: 0.05, canto: 0.045, y: 9 * PASO + 0.16 }), 0, 0, -5.14));
    this.mete(reparte(junta(...cuerpo), 5), m.de("caliza", { tinte: "#a98a63", pulido: 0.3, relieve: 0.7 }));
    this.mete(reparte(junta(...lados), 5, { veta: "z" }), m.de("nogal", { tinte: "#c9a07c", pulido: 0.34, barniz: 0.12 }), { sombra: true });
    this.losetas();
    // la franja de la salida: el nombre, un lugar para cada quien y el paño del dado
    this.mete(reparte(mueve(losa(10.84, 1.74, 0.5, { esquina: 0.16, canto: 0.06, y: 0 }), 0, 0, FRENTE), 5), nogal, { sombra: true });
    filos.push(mueve(marco(3.1, 1.42, [2.94, 1.26], 0.04, { esquina: 0.14, canto: 0.01, y: 0.02 }), 3.62, 0, FRENTE));
    this.mete(mueve(reparte(losa(2.98, 1.3, 0.05, { esquina: 0.12, canto: 0.01, y: 0.012 }), 2), 3.62, 0, FRENTE), m.de("lino", { tinte: "#3b6cb0", pulido: 0.08, relieve: 0.9 }));
    this.mete(junta(...filos), bronce, { recibe: false });
    const letra = (txt: string, w: number, h: number, px: number) => {
      const c = document.createElement("canvas");
      c.width = Math.round(w * 200);
      c.height = Math.round(h * 200);
      const k = c.getContext("2d")!;
      k.textAlign = "center";
      k.textBaseline = "middle";
      k.font = `800 ${px}px Georgia, "Times New Roman", serif`;
      (k as unknown as { letterSpacing: string }).letterSpacing = "10px";
      k.fillStyle = "#1c0e05";
      k.fillText(txt, c.width / 2 + 2, c.height / 2 + 3, c.width - 20);
      k.fillStyle = "#f3cf86";
      k.fillText(txt, c.width / 2, c.height / 2, c.width - 20);
      return this.calco(c);
    };
    const t = new Mesh(new PlaneGeometry(3.2, 0.42).rotateX(-Math.PI / 2), letra(rotulo, 3.2, 0.42, 66));
    t.position.set(-2.4, 0.006, FRENTE + 0.58);
    this.fijo.add(t);
    const mesa = this.mesaDePiedra(9.5, -0.5, "#9c9088");
    mesa.position.z = 0.7;
    const som = this.pie(1, -0.485);
    som.scale.set(17.5, 1, 19.5);
    som.position.z = 0.7;
    this.fijo.add(som);
  }
  /** Un dibujo que se pega encima de la piedra o la madera. */
  private calco(c: HTMLCanvasElement) {
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    const m = new MeshStandardMaterial({ map: t, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    this.sobran.push(t, m);
    return m;
  }
  /** Las cien losas en una sola malla (con su color cada una) y, encima, los números. */
  private losetas() {
    const pos: number[] = [], nor: number[] = [], col: number[] = [], uv: number[] = [], num: number[] = [], nuv: number[] = [];
    const cara = (q: number[][], n: number[], c: Color, dx: number, dy: number, k = 1) => {
      for (const i of [0, 1, 2, 0, 2, 3]) {
        const [x, y, z] = q[i];
        pos.push(x, y, z);
        nor.push(...n);
        col.push(c.r * k, c.g * k, c.b * k);
        uv.push((Math.abs(n[1]) > 0.5 ? x : x + z) / 3.4 + dx, (Math.abs(n[1]) > 0.5 ? z : y) / 3.4 + dy);
      }
    };
    let s = 11;
    const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let c = 1; c <= 100; c++) {
      const { fila, col: k } = celdaDe(c), p = centro(c), L = 0.487, a = L - 0.035, y = p.y;
      const t = new Color(c === 100 ? "#ffcf5c" : (fila + k) % 2 === 0 ? LOSAS[0] : LOSAS[1 + ((Math.floor(k / 2) + fila) % 4)]).multiplyScalar(0.93 + azar() * 0.12), dx = azar(), dy = azar();
      const esq = (r: number, h: number) => [[p.x - r, h, p.z + r], [p.x + r, h, p.z + r], [p.x + r, h, p.z - r], [p.x - r, h, p.z - r]];
      const A = esq(a, y), B = esq(L, y - 0.035), C = esq(L, y - 0.16), N = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
      cara(A, [0, 1, 0], t, dx, dy);
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4, [nx, , nz] = N[i];
        cara([B[i], B[j], A[j], A[i]], [nx * 0.707, 0.707, nz * 0.707], t, dx, dy, 1.05);
        cara([C[i], C[j], B[j], B[i]], [nx, 0, nz], t, dx, dy, 0.8);
      }
      // el número, del tamaño de la losa
      const u0 = ((c - 1) % 10) / 10, v0 = 1 - Math.floor((c - 1) / 10) / 10;
      for (const i of [0, 1, 2, 0, 2, 3]) {
        const q = A[i];
        num.push(q[0], y + 0.002, q[2]);
        nuv.push(u0 + (i === 1 || i === 2 ? 0.1 : 0), v0 - (i < 2 ? 0.1 : 0));
      }
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new Float32BufferAttribute(nor, 3));
    g.setAttribute("color", new Float32BufferAttribute(col, 3));
    g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
    this.mete(g, this.m.de("travertino", { pulido: 0.42, relieve: 0.45, sombras: true }), { sombra: true });
    const h = new BufferGeometry();
    h.setAttribute("position", new Float32BufferAttribute(num, 3));
    h.setAttribute("normal", new Float32BufferAttribute(num.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    h.setAttribute("uv", new Float32BufferAttribute(nuv, 2));
    this.mete(h, this.calco(numeros()));
  }

  // ---------------------------------------------------------------- las escaleras, el cielo y las luces
  private levanta() {
    const todas = SUBIDAS.map(({ pie, punta, largo, lado }, k) => {
      const u = punta.clone().sub(pie).normalize(), g: BufferGeometry[] = [], n = Math.max(4, Math.round(largo / 0.3)), fin = punta.clone().addScaledVector(u, 0.16);
      for (const s of [-1, 1]) g.push(palo(pie.clone().addScaledVector(lado, s * 0.245), fin.clone().addScaledVector(lado, s * 0.215), 0.046, 0.04, 10));
      for (let i = 0; i < n; i++) {
        const p = pie.clone().addScaledVector(u, ((i + 0.62) / n) * largo);
        g.push(palo(p.clone().addScaledVector(lado, -0.245), p.clone().addScaledVector(lado, 0.245), 0.029, 0.029, 8));
      }
      const o = junta(...g), p = o.getAttribute("position"), sube = new Float32Array(p.count), v = new Vector3();
      for (let i = 0; i < p.count; i++) sube[i] = v.fromBufferAttribute(p, i).sub(pie).dot(u) / largo;
      o.setAttribute("aSube", new BufferAttribute(sube, 1));
      o.setAttribute("aCual", new BufferAttribute(new Float32Array(p.count).fill(k), 1));
      return o;
    });
    const veta = this.m.tela("roble"), m = new MeshStandardMaterial({ map: veta, bumpMap: veta, bumpScale: 0.5, color: "#c9782b", roughness: 0.46 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.luz);
      s.vertexShader = `attribute float aSube;attribute float aCual;varying float vSube;varying float vCual;\n${s.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\nvSube = aSube;vCual = aCual;");
      s.fragmentShader = `uniform float uReloj;uniform float uViva;uniform float uFuerza;varying float vSube;varying float vCual;\n${s.fragmentShader}`.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        // una luz que sube peldaño por peldaño y deja su estela; en la que alguien trepa, más viva
        float viva = (1.0 - step(0.5, abs(vCual - uViva))) * uFuerza;
        float falta = fract(uReloj * mix(0.17, 0.75, step(0.01, viva)) + vCual * 0.37 - vSube * 0.85);
        totalEmissiveRadiance += vec3(1.0, 0.5, 0.1) * (0.05 + 0.85 * exp(-falta * 6.5) + viva * 0.55);`,
      );
    };
    this.sobran.push(m);
    this.mete(mergeGeometries(todas)!, m, { sombra: true });
  }
  /** El resplandor tibio debajo de cada escalera, y otro más fuerte para la que alguien está trepando. */
  private luces(): Mesh {
    const cinta = (k: number, ancho: number) => {
      const { pie, punta, lado, n } = SUBIDAS[k], a = pie.clone().addScaledVector(n, -0.015), b = punta.clone().addScaledVector(n, -0.015), u = b.clone().sub(a).multiplyScalar(0.09);
      const q = [a.clone().sub(u).addScaledVector(lado, -ancho), a.clone().sub(u).addScaledVector(lado, ancho), b.clone().add(u).addScaledVector(lado, ancho), b.clone().add(u).addScaledVector(lado, -ancho)];
      return [0, 1, 2, 0, 2, 3].flatMap((i) => q[i].toArray());
    };
    const uvs = [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], mancha = redondel("rgba(255,186,58,.95)", "rgba(255,160,40,0)");
    const haz = (p: number[], opacidad: number) => {
      const g = new BufferGeometry();
      g.setAttribute("position", new Float32BufferAttribute(p, 3));
      g.setAttribute("uv", new Float32BufferAttribute(Array.from({ length: p.length / 18 }, () => uvs).flat(), 2));
      const m = new MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, side: DoubleSide, opacity: opacidad });
      this.sobran.push(m);
      return this.mete(g, m, { recibe: false });
    };
    this.sobran.push(mancha);
    haz(SUBIDAS.flatMap((_, k) => cinta(k, 0.56)), 0.42);
    const viva = haz(cinta(0, 1), 0);
    viva.userData.de = SUBIDAS.map((_, k) => new Float32Array(cinta(k, 1)));
    viva.visible = false;
    return viva;
  }
  /** Las luces que suben y bajan por las escaleras («ángeles de Dios que subían y descendían por ella»). */
  private angeles(): Points {
    const n = SUBIDAS.length * 4, g = new BufferGeometry(), m = new PointsMaterial({ map: this.chispa, size: 0.3, vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending });
    g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("color", new BufferAttribute(new Float32Array(n * 3), 3));
    const o = new Points(g, m);
    o.frustumCulled = false;
    this.sobran.push(m);
    this.fijo.add(o);
    return o;
  }
  private muevenAngeles() {
    const P = this.motas.geometry.getAttribute("position"), C = this.motas.geometry.getAttribute("color"), v = new Vector3();
    SUBIDAS.forEach(({ pie, punta, n, lado, largo }, k) => {
      for (let j = 0; j < 4; j++) {
        const i = k * 4 + j, t0 = (this.ronda / (5200 + largo * 900 + j * 700) + j * 0.27 + k * 0.13) % 1, t = j % 2 ? 1 - t0 : t0, b = Math.sin(t * Math.PI) * (0.55 + 0.25 * Math.sin(this.reloj / 300 + i * 2));
        v.lerpVectors(pie, punta, t).addScaledVector(n, 0.17).addScaledVector(lado, Math.sin(this.reloj / 700 + i * 1.7) * 0.13);
        P.setXYZ(i, v.x, v.y, v.z);
        C.setXYZ(i, b, b * 0.86, b * 0.55);
      }
    });
    P.needsUpdate = C.needsUpdate = true;
  }
  /** La puerta de luz en la casilla 100, y las nubes detrás de la última terraza. */
  private cielo() {
    const oro = this.m.metal("#f0c463", { pulido: 0.7, puro: 0.8 }), g: BufferGeometry[] = [new TorusGeometry(0.37, 0.05, 12, 34, Math.PI).translate(0, 0.82, 0), new TorusGeometry(0.37, 0.022, 8, 34, Math.PI).scale(1.24, 1.24, 1).translate(0, 0.82, 0)];
    for (const s of [-1, 1]) g.push(mueve(torno([[0, 0], [0.085, 0], [0.085, 0.05], [0.058, 0.08], [0.05, 0.74], [0.08, 0.78], [0.08, 0.83], [0, 0.83]], 24), s * 0.37, 0, 0));
    this.mete(junta(...g), oro, { sombra: true, en: this.puerta });
    const claro = redondel("rgba(255,250,225,1)", "rgba(255,205,110,0)"), dentro = new MeshBasicMaterial({ map: claro, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide });
    const hueco = new Mesh(new PlaneGeometry(0.95, 1.55), dentro), lejos = new Mesh(new CircleGeometry(1.5, 40), new MeshBasicMaterial({ map: rayos(), transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0.6 }));
    hueco.position.set(0, 0.6, 0);
    lejos.position.set(0, 0.72, -0.08);
    this.puerta.add(lejos, hueco);
    this.puerta.position.set(META.x, META.y, META.z - 0.36);
    this.puerta.scale.setScalar(1.36);
    this.puerta.userData = { lejos, hueco };
    this.fijo.add(this.puerta);
    this.sobran.push(claro, dentro, lejos.material.map!, lejos.material);
    // detrás de la última terraza, el cielo: nubes pintadas que se corren despacio
    const pintura = nubes(), m = new MeshBasicMaterial({ map: pintura, transparent: true, depthWrite: false, side: DoubleSide });
    this.sobran.push(pintura, m);
    [[-4.6, 0.6, -6.1, 5.2, 0], [-0.6, 0.45, -6.5, 6.2, 1], [3.9, 0.65, -6.2, 5.6, 2], [1.7, 0.1, -6, 4.2, 3], [-6.15, -0.75, -4.3, 2.9, 2], [6.2, -0.6, -4.5, 3.1, 0], [6.3, -1.75, -2.6, 2.3, 3], [-6.3, -1.9, -2.3, 2.2, 1]].forEach(([x, y, z, w, k], i) => {
      const g = new PlaneGeometry(w, w / 2), uv = g.getAttribute("uv");
      for (let j = 0; j < uv.count; j++) uv.setXY(j, (uv.getX(j) + (k % 2)) / 2, (uv.getY(j) + (k > 1 ? 1 : 0)) / 2);
      const o = this.mete(g, m, { recibe: false, en: this.nubes });
      o.position.set(x, 9 * PASO + y, z);
      o.rotation.x = -0.7;
      o.userData = { x, v: i % 2 ? 1 : -1 };
    });
    this.fijo.add(this.nubes);
  }
  private nubes = new Group();

  // ---------------------------------------------------------------- los lugares
  /** En cada casilla, el rincón más despejado: que nadie quede parado encima de una serpiente o dentro de una escalera. */
  private acomodaCasillas() {
    const palos = SUBIDAS.flatMap(({ pie, punta, largo }) => {
      const n = Math.ceil(largo / 0.12);
      return Array.from({ length: n + 1 }, (_, i) => ({ p: pie.clone().lerp(punta, i / n), r: 0.27 }));
    });
    const cuerpos = this.serpientes.todas.flatMap((s) => s.pasa(Math.ceil(s.largo / 0.12)).map((p, i, l) => ({ p, r: 0.17 * (1 - i / l.length) + 0.03 })));
    for (let c = 1; c <= 100; c++) {
      const q = centro(c), cerca = [...palos, ...cuerpos].filter(({ p }) => Math.abs(p.x - q.x) < 1 && Math.abs(p.z - q.z) < 1 && p.y > q.y - 0.05 && p.y < q.y + 1.2);
      let mejor: [number, number] = [0, 0], d0 = -9;
      for (let i = -2; i <= 2; i++)
        for (let j = -2; j <= 2; j++) {
          const dx = i * 0.12, dz = j * 0.11, d = Math.min(0.3, ...cerca.map(({ p, r }) => Math.hypot(p.x - q.x - dx, p.z - q.z - dz) - r)) - Math.hypot(dx, dz) * 0.22;
          if (d > d0 + 1e-6) [mejor, d0] = [[dx, dz], d];
        }
      this.sueltos.set(c, mejor);
    }
    // delante de la puerta, en el medio
    this.sueltos.set(100, [0, 0.08]);
  }
  private libre(c: number) {
    const [dx, dz] = this.sueltos.get(c) ?? [0, 0];
    return centro(c).add(new Vector3(dx, 0, dz));
  }
  /** El lugar de cada quien en la salida. */
  private salida = (a: number) => new Vector3(-4.42 + a * (this.pos.length > 4 ? 0.84 : 1.05), 0.012, FRENTE - 0.2);
  /** Dónde va cada quien ahora: si comparten casilla, se reparten. */
  private lugares(): Lugar[] {
    return this.pos.map((c, a) => {
      if (c <= 0) return { p: this.salida(a), s: 1 };
      const juntos = this.pos.flatMap((x, i) => (x === c ? [i] : [])), n = juntos.length, p = this.libre(c);
      if (n < 2) return { p, s: 1 };
      const m = centro(c), an = (juntos.indexOf(a) / n) * Math.PI * 2 + (n === 2 ? 0 : Math.PI / 2);
      return { p: new Vector3(mezcla(p.x, m.x, 0.6) + Math.cos(an) * (n === 2 ? 0.22 : 0.27), m.y, mezcla(p.z, m.z, 0.6) + Math.sin(an) * 0.25), s: n === 2 ? 0.9 : 0.78 };
    });
  }
  /** Los que están quietos se acomodan en su casilla. */
  private acomoda(ms = 240, menos?: number) {
    this.lugares().forEach(({ p, s }, a) => {
      const q = this.gente[a];
      if (a === menos) return;
      const { x, y, z } = q.rig, s0 = q.obj.scale.x;
      if (Math.hypot(x - p.x, y - p.y, z - p.z) < 0.01 && Math.abs(s - s0) < 0.01) return;
      const pon = (k: number) => {
        Object.assign(q.rig, { x: mezcla(x, p.x, k), y: mezcla(y, p.y, k) + Math.sin(k * Math.PI) * 0.07, z: mezcla(z, p.z, k) });
        q.obj.scale.setScalar(mezcla(s0, s, k));
        q.mira();
      };
      if (ms) this.e.anima(ms, (k) => pon(suave(k)));
      else pon(1);
    });
  }
  protected puntos() {
    const f = FRENTE + 0.86, t = 9 * PASO;
    return [new Vector3(-5.42, 0, f), new Vector3(5.42, 0, f), new Vector3(-5.3, -0.5, f), new Vector3(5.3, -0.5, f), new Vector3(-5.42, t + 0.2, -5.2), new Vector3(5.42, t + 0.2, -5.2), new Vector3(META.x, t + 1.42, -4.9)];
  }
  /** Lo que se ve alrededor de quien camina (su cabeza también, que arriba quedan las placas). */
  private cerca(q: Caminante) {
    const { x, y, z } = q.rig, a = this.parado ? 2.5 : 2.9, b = this.parado ? 2.6 : 1.9, cx = entre(x, -5.3 + a, 5.3 - a), cz = entre(z, -4.6 + b, 6.6 - b), cy = cuesta(cz);
    return [new Vector3(cx - a, cy, cz + b), new Vector3(cx + a, cy, cz + b), new Vector3(cx - a, cy + 0.6, cz - b), new Vector3(cx + a, cy + 0.6, cz - b), new Vector3(x, y + 1.17 * TAM + 0.45, z)];
  }
  encuadra(o: Orillas, ms = 0) {
    this.orillas = o;
    // con lugar de sobra a lo alto se mira más desde arriba: las losas se leen mejor
    this.alturas.parado = 50 + 11 * curva(0.95, 1.5, (this.e.alto - o.arriba - o.abajo) / Math.max(1, this.e.ancho - o.lados * 2));
    if (this.enPuerta) this.acercaPuerta(ms || 400);
    else if (!this.sigo) super.encuadra(o, ms);
    else this.e.pide();
  }
  /** En el final, la cámara se queda un rato con quien llegó a la puerta. */
  private enPuerta = false;
  private acercaPuerta(ms: number) {
    const c = new Vector3(META.x + (this.parado ? 0.95 : 1.1), META.y, META.z + 0.4), r = this.parado ? 1.7 : 2.4;
    this.e.encuadra([-1, 1].flatMap((s) => [new Vector3(c.x + s * r, c.y, c.z + 1.4), new Vector3(c.x + s * r, c.y + 1.9, c.z - 0.9)]), { alto: this.parado ? 34 : 27, giro: -12 }, this.orillas, ms);
  }
  mira(cenital: boolean, giro = this.giro, ms = 900) {
    this.sigo = null;
    this.enPuerta = false;
    super.mira(cenital, giro, ms);
  }
  /** La cámara vuelve a mostrar todo. */
  entera(ms = 900) {
    if (!this.sigo) return;
    this.sigo = null;
    super.encuadra(this.orillas, ms);
  }
  private acompana(a: number) {
    if (!this.cenital && !this.e.quieto) this.sigo = this.gente[a];
  }
  /** Lo que se puede tocar: el dado y, para leer lo que enseñan, las escaleras y las serpientes (pie, medio y punta). */
  *sitios() {
    yield MesaEscaleras.DADO;
    for (let k = 0; k < (SUBIDAS.length + SERPIENTES.length) * 4; k++) yield 1 + k;
  }
  sitio(id: number) {
    if (id === MesaEscaleras.DADO) return new Vector3(3.62, 0.5, FRENTE);
    const k = Math.floor((id - 1) / 4), j = (id - 1) % 4, s = SUBIDAS[k];
    if (s) return s.pie.clone().lerp(s.punta, j / 3);
    const q = this.serpientes.todas[k - SUBIDAS.length];
    return j ? q.pasa(3)[j] : q.arriba;
  }
  /** Qué escalera o serpiente se tocó. */
  static atajo = (id: number) => [...ESCALERAS_JACOB, ...SERPIENTES][Math.floor((id - 1) / 4)];

  // ---------------------------------------------------------------- lo que va pasando
  /** `contar`: se abre con la partida ya terminada, a ver la última tirada y cómo ganó (en la ciudad). */
  pon(v: EscalerasVista, contar = false) {
    const antes = contar && !this.vista ? antesDeAcabar(v) : null;
    const ult = v.eventos.length ? v.eventos[v.eventos.length - 1].n : 0, nuevos = v.eventos.filter((x) => x.n > this.visto), primera = !this.vista;
    const falta = primera || v.pos.length !== this.pos.length || ult < this.visto || (nuevos.length > 0 && nuevos[0].n !== this.visto + 1) || [...this.cola, ...nuevos].filter((x) => x.t === "dado").length > 2;
    this.vista = v;
    this.visto = ult;
    if (antes) {
      this.vista = antes.v;
      this.arma();
      this.vista = v;
      this.cola = v.eventos.slice(antes.k);
      return this.sigue();
    }
    if (falta) return this.arma();
    this.cola.push(...nuevos);
    if (!this.ocupada) this.sigue();
  }
  /** Pone a cada quien donde va, sin animar. */
  private arma() {
    const v = this.vista!;
    this.tanda++;
    this.cola = [];
    this.ocupada = false;
    this.e.apura();
    this.cola = [];
    this.ocupada = false;
    if (this.gente.length !== v.pos.length) this.reune(v.pos.length);
    this.pos = [...v.pos];
    this.gente.forEach((q) => this.pies(q));
    this.cuenta.visible = false;
    this.alumbra(-1);
    this.acomoda(0);
    const ult = [...v.eventos].reverse().find((x) => x.t === "dado");
    if (ult?.t === "dado") this.dado.deja(ult.dado, new Vector3(3.62, 0.03, FRENTE));
    this.juega = v.fase === "jugando" ? v.turno : null;
    this.gloria = v.fase === "fin" ? 2.1 : 1;
    this.cuentaFinal = this.enPuerta = false;
    this.entera();
    this.e.pide();
    this.alCuadrar(v);
  }
  private reune(n: number) {
    const molde = moldeCaminante();
    this.gente.forEach((q) => q.obj.removeFromParent());
    this.sombras = [];
    this.gente = Array.from({ length: n }, (_, a) => {
      const som = this.pie(0.82, 0.01), q = new Caminante(this.figuras[a] ?? { de: "aprendiz" }, colorDe(a), molde, som, () => this.e.pide(), TAM);
      this.sombras.push(som);
      (q.disco.material as MeshStandardMaterial).emissive.set(colorDe(a)).multiplyScalar(0.25);
      this.vivas.add(q.obj);
      return q;
    });
    // en la salida, el lugar de cada quien con su color
    this.pos = new Array(n).fill(0);
    this.sitiosDeSalida.clear();
    for (let a = 0; a < n; a++) {
      const p = this.salida(a), aro = new Mesh(new RingGeometry(0.29, 0.35, 40).rotateX(-Math.PI / 2), this.m.metal("#d7ab62", { pulido: 0.66, puro: 0.85 })), fondo = new Mesh(new CircleGeometry(0.29, 36).rotateX(-Math.PI / 2), this.m.liso(`#${new Color(colorDe(a)).multiplyScalar(0.55).getHexString()}`, { pulido: 0.3 }));
      aro.position.copy(p).setY(0.008);
      fondo.position.copy(p).setY(0.006);
      aro.receiveShadow = fondo.receiveShadow = true;
      this.sitiosDeSalida.add(aro, fondo);
    }
    this.fijo.add(this.sitiosDeSalida);
  }
  private sitiosDeSalida = new Group();
  private sigue() {
    const ev = this.cola.shift(), yo = this.tanda;
    if (!ev) {
      this.ocupada = false;
      const v = this.vista!;
      if (v.pos.some((p, a) => p !== this.pos[a])) return this.arma();
      this.juega = v.fase === "jugando" ? v.turno : null;
      this.entera();
      return this.alCuadrar(v);
    }
    this.ocupada = true;
    if (ev.t === "dado") return this.tira(ev, () => yo === this.tanda && this.sigue());
    if (ev.t === "turno") this.juega = ev.a;
    this.alPasar(ev);
    this.sigue();
  }
  /** ¿Le toca a quien mira? */
  private get mia() {
    return !this.ocupada && this.vista?.fase === "jugando" && this.vista.turno === this.vista.yo;
  }
  /** ¿Se está moviendo algo todavía? */
  get movida() {
    return this.ocupada;
  }
  /** Lo que se esté moviendo termina ya (se tocó el dado y no hay que esperar). */
  termina() {
    for (let i = 0; i < 60 && this.ocupada; i++) this.e.apura();
  }
  private tira(ev: Tirada & { n: number }, fin: () => void) {
    // si ya llegó otra tirada (en un aparato lento) va más ligera: así la mesa nunca se queda atrás
    const prisa = this.cola.some((x) => x.t === "dado") ? 0.6 : 1, a = new Vector3(3.5 + Math.random() * 0.24, 0.03, FRENTE + (Math.random() - 0.5) * 0.1);
    this.juega = ev.a;
    this.brinca.position.y = 0;
    this.alPasar(ev);
    mesaSonido.dado();
    this.dado.tira(this.e, ev.dado, new Vector3(6.9, 0.03, FRENTE + 2.6), a, {
      ms: MS.dado * prisa,
      fin: () => {
        chispas(this.e, this.chispa, a.clone().setY(1), { cuantas: 7, fuerza: 0.55, ms: 500 });
        this.camina(ev, prisa, () => {
          const listo = () => {
            this.pos[ev.a] = ev.fin;
            this.pies(this.gente[ev.a]);
            this.acomoda();
            this.alLlegar(ev);
            if (ev.fin === ESCALERAS.meta) this.gana(ev.a);
            fin();
          };
          if (!ev.atajo) return listo();
          this.acompana(ev.a);
          this.alAtajo(ev);
          if (ev.atajo.sube) this.trepa(ev.a, SUBIDAS.findIndex((x) => x.x.id === ev.atajo!.id), ev.fin, prisa, listo);
          else this.resbala(ev.a, this.serpientes.todas.find((x) => x.x.id === ev.atajo!.id)!, ev.fin, prisa, listo);
        });
      },
    });
  }
  /** Otra vez de pie y mirando al frente. */
  private pies(q: Caminante) {
    Object.assign(q.rig, { moving: 0, pose: q.gesto > 0 ? q.rig.pose : "idle", yaw: 0 });
    this.suelto(q, true);
    q.mira();
  }
  /** Mientras trepa o se resbala va en el aire: ni disco, ni aro, ni sombra en el suelo. */
  private suelto(q: Caminante, pisa: boolean) {
    if (pisa) [q.ajuste, q.ladeo] = [null, 0];
    q.disco.visible = q.aro.visible = this.sombras[this.gente.indexOf(q)].visible = pisa;
  }
  private gira(q: Caminante, yaw: number, k: number) {
    const dif = ((((yaw - q.rig.yaw) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    q.rig.yaw += dif * k;
  }
  /** Casilla por casilla; para subir de terraza, un salto. */
  private camina(ev: Tirada, prisa: number, fin: () => void) {
    const q = this.gente[ev.a], n = ev.camino.length, atajo = ev.atajo, de = new Vector3(q.rig.x, q.rig.y, q.rig.z), s0 = q.obj.scale.x;
    const camino = ev.camino.map((c, i) => (i < n - 1 || !atajo ? this.libre(c) : atajo.sube ? SUBIDAS.find((x) => x.x.id === atajo.id)!.pie.clone().setY(centro(c).y) : this.serpientes.todas.find((x) => x.x.id === atajo.id)!.lomo(0.06).p));
    const ms = camino.map((_, i) => (MS.casilla + (i === 0 && ev.desde <= 0 ? MS.salir : 0)) * (prisa < 1 ? Math.min(1, 760 / (n * MS.casilla)) : 1)), total = ms.reduce((x, y) => x + y, 0);
    if (this.sigueA(ev.a)) this.acompana(ev.a);
    Object.assign(q.rig, { moving: 1, pose: "walk" });
    q.gesto = 0;
    this.acomodaLosDemas(ev.a);
    let i0 = -1;
    this.e.anima(total, (k) => {
      let t = k * total, i = 0;
      while (i < n - 1 && t >= ms[i]) t -= ms[i++];
      const u = Math.min(1, t / ms[i]), d = i ? camino[i - 1] : de, h = camino[i], sube = Math.abs(h.y - d.y) > 0.1;
      if (i !== i0) {
        i0 = i;
        mesaSonido.salto(i);
        this.pinta(n - i);
      }
      this.gira(q, Math.atan2(h.x - d.x, h.z - d.z), k >= 1 ? 1 : 0.34);
      const w = sube ? suave(u) : u;
      Object.assign(q.rig, { x: mezcla(d.x, h.x, w), z: mezcla(d.z, h.z, w), y: mezcla(d.y, h.y, sube ? sale(u) : u) + Math.sin(u * Math.PI) * (sube ? 0.3 : 0.06) });
      q.obj.scale.setScalar(mezcla(s0, 1, Math.min(1, k * 4)));
      q.mira();
      const golpecito = 1 + 0.35 * Math.max(0, 1 - u * 3);
      this.cuenta.position.set(q.rig.x, q.rig.y + 1.17 * TAM + 0.42, q.rig.z);
      this.cuenta.scale.setScalar(0.62 * golpecito);
    }, () => {
      this.cuenta.visible = false;
      q.rig.moving = 0;
      q.rig.pose = "idle";
      fin();
    });
  }
  /** Al irse alguien, los que se quedan en su casilla vuelven al medio. */
  private acomodaLosDemas(a: number) {
    const antes = this.pos[a];
    this.pos[a] = -1;
    this.acomoda(240, a);
    this.pos[a] = antes;
  }
  /** Cuántas casillas le faltan, en una medalla encima de la cabeza. */
  private pinta(n: number) {
    this.cuenta.visible = !this.e.quieto;
    this.cuenta.material.map!.offset.x = (entre(n, 1, 6) - 1) / 6;
  }
  /** Enciende de verdad la escalera `k` (−1: ninguna). */
  private alumbra(k: number, fuerza = 1) {
    this.luz.uViva.value = k;
    this.luz.uFuerza.value = k < 0 ? 0 : fuerza;
    this.resplandor.visible = k >= 0;
    if (k < 0) return;
    (this.resplandor.geometry.getAttribute("position") as BufferAttribute).copyArray((this.resplandor.userData.de as Float32Array[])[k]).needsUpdate = true;
    (this.resplandor.material as MeshBasicMaterial).opacity = 0.95 * fuerza;
  }
  /** Sube por la escalera con manos y pies, y se encienden los peldaños que va pisando. */
  private trepa(a: number, k: number, hasta: number, prisa: number, fin: () => void) {
    const q = this.gente[a], { pie, punta, largo, n, lado, yaw, cae } = SUBIDAS[k], fin0 = this.libre(hasta), ms = MS.trepar(largo) * prisa, total = ms + MS.salto, notas = Math.min(12, Math.max(5, Math.round(largo * 1.9)));
    const de = new Vector3(q.rig.x, q.rig.y, q.rig.z), giro0 = q.rig.yaw, tope = pie.clone().lerp(punta, 0.97).addScaledVector(n, 0.04);
    this.suelto(q, false);
    let suena = -1, manos = 0;
    q.ajuste = (p) => trepando(p, manos);
    Object.assign(q.rig, { moving: 0, pose: "idle" });
    this.e.anima(total, (x) => {
      const t = x * total, u = entre(t / ms, 0, 1), entra = curva(0, 0.14, u), v = mezcla(0.03, 0.97, u < 0.9 ? u * (0.86 + 0.14 * u) : u * (0.86 + 0.14 * u)), nota1 = Math.floor(u * notas);
      this.alumbra(k, Math.min(1, u * 5));
      if (t < ms) {
        manos = v * largo * 5.4;
        const p = pie.clone().lerp(punta, v).addScaledVector(n, 0.04).addScaledVector(lado, Math.sin(manos) * 0.03);
        p.lerpVectors(de, p, entra);
        q.ladeo = (Math.PI / 2 - cae) * 0.62 * entra;
        q.rig.yaw = giro0;
        this.gira(q, yaw, entra);
        Object.assign(q.rig, { x: p.x, y: p.y, z: p.z });
        if (nota1 !== suena && nota1 < notas) {
          suena = nota1;
          const f = 523 * 2 ** (ESCALA[Math.min(nota1, ESCALA.length - 1)] / 12);
          nota(f, 0, 0.42, "triangle", 0.15);
          nota(f * 2, 0.01, 0.3, "sine", 0.05);
          if (nota1) chispas(this.e, this.chispa, p, { cuantas: 6, fuerza: 0.5, tam: 0.2, ms: 620 });
        }
      } else {
        // de la punta a la losa, de un salto
        const s = (t - ms) / MS.salto;
        if (q.ajuste) this.suelto(q, true);
        this.gira(q, 0, x >= 1 ? 1 : 0.3);
        Object.assign(q.rig, { x: mezcla(tope.x, fin0.x, s), y: mezcla(tope.y, fin0.y, s) + Math.sin(s * Math.PI) * 0.34, z: mezcla(tope.z, fin0.z, s) });
      }
      q.mira();
    }, () => {
      q.haz("cheer", 1300);
      [1047, 1319, 1568].forEach((f, i) => nota(f, i * 0.05, 0.5, "triangle", 0.12));
      chispas(this.e, this.chispa, fin0, { cuantas: 24, color: "#ffe2a0" });
      chispas(this.e, this.chispa, fin0, { cuantas: 12, color: colorDe(a), fuerza: 0.75, tam: 0.34 });
      this.apaga(k);
      fin();
    });
  }
  /** Se tocó una escalera o una serpiente para leer lo que enseña: la escalera se enciende y la serpiente se asoma. */
  saluda(id: string) {
    const k = SUBIDAS.findIndex((x) => x.x.id === id), s = this.serpientes.todas.find((x) => x.x.id === id);
    if (s) {
      golpe(0, 0.5, 5200, 0.14, 0.7);
      if (this.atiende) return;
      this.atiende = s;
      this.e.anima(900, (x) => {
        s.alza = Math.sin(x * Math.PI) * 0.2;
        s.saca = Math.abs(Math.sin(x * Math.PI * 2));
        if (x >= 1) s.alza = s.saca = 0;
        this.serpientes.mueve([s]);
      }, () => this.atiende === s && (this.atiende = null));
    } else if (k >= 0) {
      [659, 784, 1047].forEach((f, i) => nota(f, i * 0.07, 0.4, "triangle", 0.12));
      if (this.luz.uViva.value < 0) (this.alumbra(k), this.apaga(k));
      for (const t of [0.1, 0.5, 0.95]) chispas(this.e, this.chispa, SUBIDAS[k].pie.clone().lerp(SUBIDAS[k].punta, t), { cuantas: 8, fuerza: 0.6, espera: t * 260 });
    }
  }
  /** La serpiente que está haciendo algo: la que se asoma o la que lleva a alguien encima. */
  private atiende: Serpiente | null = null;
  private apaga(k: number) {
    this.e.anima(900, (x) => this.luz.uViva.value === k && this.alumbra(x >= 1 ? -1 : k, 1 - x));
  }
  /** La serpiente lo sorprende y se resbala por su lomo, sentado, mientras ella ondula. */
  private resbala(a: number, s: Serpiente, hasta: number, prisa: number, fin: () => void) {
    const q = this.gente[a], fin0 = this.libre(hasta), ms = MS.caer(s.largo) * prisa, total = MS.susto + ms + MS.salto, vueltas = Math.max(1, Math.round(s.largo / 2.4)), yaw0 = q.rig.yaw;
    this.suelto(q, false);
    this.atiende = s;
    let brazos = 0, sentado = 0, silbo = false;
    q.ajuste = (p) => resbalando(p, sentado, brazos);
    q.haz("gasp", total);
    this.e.anima(total, (x) => {
      const t = x * total, k = entre((t - MS.susto) / ms, 0, 1), baja = k ** 1.25, { p, yaw, cae } = s.lomo(0.06 + baja * 0.9);
      // la cabeza se le echa encima y enseguida se agacha; el cuerpo da vueltas enteras, para terminar como estaba
      s.alza = t < MS.susto ? Math.sin((t / MS.susto) * Math.PI) * 0.16 : 0;
      s.saca = Math.max(0, Math.sin(Math.min(1, t / 520) * Math.PI));
      s.fase = -baja * vueltas * Math.PI * 2;
      if (x >= 1) s.fase = s.alza = s.saca = 0;
      this.serpientes.mueve([s]);
      if (t >= MS.susto && !silbo && x < 1) {
        silbo = true;
        nota(1100, 0, (ms / 1000) * 1.02, "sine", 0.13, 190);
        nota(1120, 0.02, (ms / 1000) * 0.96, "triangle", 0.05, 200);
        golpe(0, Math.min(1, ms / 1000), 4200, 0.1, 0.6);
      }
      if (t < MS.susto + ms) {
        sentado = curva(0, 0.12, k);
        brazos = t / 90;
        q.rig.yaw = yaw0;
        this.gira(q, yaw, curva(0, 0.1, k));
        q.ladeo = (cae * 0.7 - 0.12) * sentado;
        Object.assign(q.rig, { x: p.x, y: p.y - 0.07 * sentado, z: p.z });
      } else {
        const u = (t - MS.susto - ms) / MS.salto, d = s.lomo(0.96).p;
        if (q.ajuste) this.suelto(q, true);
        this.gira(q, 0, x >= 1 ? 1 : 0.3);
        Object.assign(q.rig, { x: mezcla(d.x, fin0.x, u), y: mezcla(d.y, fin0.y, u) + Math.sin(u * Math.PI) * 0.3, z: mezcla(d.z, fin0.z, u) });
      }
      q.mira();
    }, () => {
      this.atiende = null;
      q.haz("think", 1100);
      golpe(0, 0.12, 420, 0.4, 1.4);
      fin();
    });
  }
  /** Llegó a la cien: la puerta brilla más, todos celebran y la cámara va a verlo. */
  /**
   * Alguien llegó a la 100: se voltea hacia la puerta y levanta los brazos mientras se abre (una nota por peldaño); al abrirse del
   * todo, la luz baja terraza por terraza, con la cámara detrás, y los demás aplauden cuando les pasa por encima.
   */
  private gana(a: number) {
    this.sigo = null;
    this.cuentaFinal = true;
    const q = this.gente[a], otros = this.gente.filter((x) => x !== q), acaba = () => this.cuentaFinal && ((this.cuentaFinal = false), this.alAcabar());
    if (this.e.quieto) {
      this.gloria = 2.1;
      this.gente.forEach((x, i) => x.haz(i === a ? "cheer" : "clap", 5200));
      this.alAbrir(a);
      return void setTimeout(acaba, 1600);
    }
    const ABRE = 620, LLENA = 1500, baja = 120, abierta = ABRE + LLENA;
    this.enPuerta = !this.cenital;
    if (this.enPuerta) this.acercaPuerta(1100);
    // de cara a la puerta, con los brazos en alto
    this.e.anima(520, (k) => ((q.rig.yaw = Math.PI * suave(k)), q.mira()), () => q.haz("cheer", LLENA + 400), 260);
    this.luego(ABRE, () => [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51].forEach((f, i) => nota(f, i * 0.17, 0.7, "triangle", 0.07 + i * 0.008)));
    this.e.anima(LLENA, (k) => (this.gloria = mezcla(1, 1.9, suave(k))), undefined, ABRE);
    for (let i = 0; i < 9; i++) chispas(this.e, this.chispa, new Vector3(META.x + ((i * 7) % 5) * 0.16 - 0.32, META.y + 0.1, META.z - 0.2), { cuantas: 6, color: i % 2 ? "#ffe2a0" : "#fff6dd", fuerza: 0.7, tam: 0.16, ms: 1100, espera: ABRE + i * 160 });
    this.luego(abierta, () => {
      this.e.anima(700, (k) => (this.gloria = k < 0.3 ? mezcla(1.9, 3, sale(k / 0.3)) : mezcla(3, 2.3, suave((k - 0.3) / 0.7))));
      this.e.empuja(0.07, 0);
      golpe(0, 0.5, 900, 0.3, 0.8);
      for (let i = 0; i < 5; i++) chispas(this.e, this.chispa, new Vector3(META.x + (i - 2) * 0.22, META.y + 0.4 + (i % 2) * 0.5, META.z), { cuantas: 22, color: i % 2 ? "#ffe2a0" : colorDe(a), fuerza: 1.25, espera: i * 60 });
      this.alAbrir(a);
      // y se voltea a celebrar con todos
      this.e.anima(460, (k) => ((q.rig.yaw = Math.PI * (1 - suave(k))), q.mira()), () => q.haz("cheer", 8000), 200);
    });
    // la luz baja por las diez terrazas; a cada quien lo alcanza en la suya
    this.franjas.length || this.hazFranjas();
    this.franjas.forEach((o, f) => {
      const en = abierta + 260 + (9 - f) * baja, m = o.material as MeshBasicMaterial;
      this.e.anima(900, (k) => {
        o.visible = k < 1;
        m.opacity = Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.62;
        o.position.y = f * PASO + 0.03 + Math.sin(k * Math.PI) * 0.05;
      }, () => (o.visible = false), en);
      this.luego(en, () => nota(1046.5 * 2 ** (-ESCALA[Math.min(ESCALA.length - 1, 9 - f)] / 12), 0, 0.34, "sine", 0.05));
      if (f % 2) for (const x of [-3.2, 0, 3.2]) chispas(this.e, this.chispa, new Vector3(x + (f % 4) * 0.4, f * PASO + 0.1, 4.5 - f), { cuantas: 6, color: "#ffe2a0", fuerza: 0.6, espera: en + 120 });
    });
    for (const x of otros) {
      const f = Math.min(9, Math.max(0, Math.round(x.rig.y / PASO))), y = x.rig.y, en = abierta + 380 + (9 - f) * baja;
      this.luego(en, () => x.haz("clap", 7000));
      for (const k of [0, 1]) this.e.anima(300, (s) => ((x.rig.y = y + Math.sin(s * Math.PI) * 0.26), x.mira()), () => ((x.rig.y = y), x.mira()), en + k * 340);
    }
    this.luego(abierta + 420, () => this.enPuerta && ((this.enPuerta = false), super.encuadra(this.orillas, 1700)));
    this.luego(abierta + 3000, acaba);
  }
  /** Un toque mientras se ve el final: que salga ya el resultado. */
  apuraFinal() {
    for (let i = 0; i < 12 && this.cuentaFinal; i++) this.e.apura();
  }
  private hazFranjas() {
    const mancha = redondel("rgba(255,236,176,1)", "rgba(255,190,70,0)");
    this.sobran.push(mancha);
    this.franjas = Array.from({ length: 10 }, (_, f) => {
      const m = new MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 }), o = this.mete(new PlaneGeometry(13.5, 1.9).rotateX(-Math.PI / 2), m, { recibe: false });
      o.position.set(0, f * PASO + 0.03, 4.5 - f);
      o.visible = false;
      this.sobran.push(m);
      return o;
    });
  }

  // ---------------------------------------------------------------- lo que se mueve solo
  private paso(dt: number): boolean {
    this.reloj += dt;
    this.luz.uReloj.value = this.reloj / 1000;
    let mueve = false;
    for (const q of this.gente) {
      q.rig.t += dt / 1000;
      if (q.rig.moving) q.rig.phase += dt * 0.0155;
      if (q.gesto > 0 && (q.gesto -= dt) <= 0) q.rig.pose = "idle";
      if (q.gesto > 0 && !q.ajuste) q.mira();
      mueve ||= q.rig.moving > 0 || q.gesto > 0;
    }
    const sigo = this.sigo && !this.cenital;
    if (sigo) this.e.sigue(this.cerca(this.sigo!), { alto: this.parado ? 49 : 42, giro: this.giro }, this.orillas, 1 - Math.exp(-dt / 210));
    // en reposo basta con pocos cuadros por segundo, para cuidar la batería (y ninguno con «reducir movimiento»)
    if (this.e.quieto || this.reloj - this.antes < (this.ocupada || this.mia ? 30 : 75)) return mueve || !!sigo;
    const paso = Math.min(200, this.reloj - this.antes);
    this.antes = this.reloj;
    this.late(paso);
    return true;
  }
  /** La flecha, la gente que respira, las serpientes que miran a quien pasa y las luces. */
  private late(dt: number) {
    const q = this.juega === null ? null : this.gente[this.juega], quien = this.ocupada && q ? q.rig : null;
    this.gente.forEach((x, a) => {
      if (!x.ajuste && !x.rig.moving) x.mira();
      (x.aro.material as MeshBasicMaterial).opacity = a === this.juega ? 0.5 + 0.4 * Math.sin(this.reloj / 260) : 0;
    });
    this.flecha.visible = !!q && !this.ocupada && this.vista?.fase === "jugando";
    if (q && this.flecha.visible) {
      this.flecha.position.set(q.rig.x, q.rig.y + 1.17 * TAM * q.obj.scale.x + 0.42 + Math.abs(Math.sin(this.reloj / 300)) * 0.2, q.rig.z);
    }
    // en el turno de quien mira, el dado invita a tirarlo: un saltito con su rebote cada tanto
    const t = this.reloj % 1700;
    this.brinca.position.y = !this.mia ? 0 : t < 400 ? Math.sin((t / 400) * Math.PI) * 0.3 : t < 600 ? Math.sin(((t - 400) / 200) * Math.PI) * 0.07 : 0;
    this.serpientes.todas.forEach((s, i) => {
      const c = s.arriba, cerca = quien && Math.hypot(quien.x - c.x, quien.z - c.z) < 3.4 ? entre(Math.atan2(quien.x - c.x, quien.z - c.z + 0.3), -1.15, 1.15) : Math.sin(this.reloj / 2300 + i * 1.9) * 0.34;
      s.mira += (cerca - s.mira) * Math.min(1, dt / 190);
      const lame = (this.reloj / 1000 + i * 1.37) % 5.3;
      if (s !== this.atiende) [s.alza, s.saca] = [Math.sin(this.reloj / 900 + i * 2) * 0.022, lame < 0.55 ? Math.sin((lame / 0.55) * Math.PI) : 0];
    });
    this.serpientes.mueve();
    this.ronda += dt * (1 + (this.gloria - 1) * 3.4);
    this.muevenAngeles();
    const { lejos, hueco } = this.puerta.userData as { lejos: Mesh; hueco: Mesh };
    lejos.rotation.z = this.reloj / 9000;
    (lejos.material as MeshBasicMaterial).opacity = Math.min(1, (0.5 + 0.1 * Math.sin(this.reloj / 640)) * this.gloria);
    lejos.scale.setScalar(0.86 + 0.34 * (this.gloria - 1) + 0.03 * Math.sin(this.reloj / 820));
    hueco.scale.set(1 + (this.gloria - 1) * 0.35, 1 + (this.gloria - 1) * 0.2, 1);
    this.nubes.children.forEach((o, i) => (o.position.x = o.userData.x + Math.sin(this.reloj / 9000 + i * 1.3) * 0.22 * o.userData.v));
  }
  suelta() {
    super.suelta();
    this.serpientes.suelta();
    this.sobran.forEach((x) => x.dispose());
  }
}

/** Las manos y los pies, uno después del otro, en los peldaños. */
function trepando(p: PoseOut, f: number) {
  const s = Math.sin(f);
  Object.assign(p, {
    pisa: false, bob: 0, drop: 0.07, tilt: 0.1, twist: s * 0.14, sway: s * 0.07, cabX: -0.5, cabY: 0, cabZ: 0, falda: 0.72, aplasta: 1,
    armL: -2.35 + s * 0.44, armR: -2.35 - s * 0.44, outL: 0.06, outR: 0.06, codoL: 0.72 - s * 0.42, codoR: 0.72 + s * 0.42, dentroL: 0.1, dentroR: 0.1, punoL: 0.8, punoR: 0.8,
    musloL: 0.78 - s * 0.5, musloR: 0.78 + s * 0.5, rodL: 1.08 - s * 0.6, rodR: 1.08 + s * 0.6, abreL: 0.1, abreR: 0.1, telaX: 0, telaZ: -0.03,
  });
}
/** Sentado, con las piernas por delante y los brazos en alto. `k`: cuánto se sentó ya. */
function resbalando(p: PoseOut, k: number, f: number) {
  const a = { drop: 0.39, tilt: -0.14, musloL: 1.4, musloR: 1.46, rodL: 0.3, rodR: 0.18, abreL: 0.16, abreR: 0.16, falda: 0.96, aplasta: 0.72, armL: -2.55 + Math.sin(f) * 0.3, armR: -2.55 - Math.sin(f) * 0.3, outL: 0.5, outR: 0.5, codoL: 0.4, codoR: 0.4, cabX: -0.06 };
  for (const [c, v] of Object.entries(a) as [keyof typeof a, number][]) p[c] = mezcla(p[c], v, k);
  if (k > 0.05) Object.assign(p, { pisa: false, bob: 0, twist: p.twist * (1 - k), telaZ: -0.05 * k });
}

// ---------------------------------------------------------------- las formas
/** Un palo redondo de un punto a otro, con la veta a lo largo. */
function palo(a: Vector3, b: Vector3, r0: number, r1: number, lados: number): BufferGeometry {
  const d = b.clone().sub(a), l = d.length(), g = new CylinderGeometry(r1, r0, l, lados), uv = g.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * l * 0.4 + a.x, uv.getX(i) * 0.12 + a.z);
  return g.applyQuaternion(new Quaternion().setFromUnitVectors(ARRIBA, d.normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}
/** Los números de las losas: grabados, en la esquina de adelante; donde empieza un atajo, con su marca y su orilla de color. */
function numeros(): HTMLCanvasElement {
  const L = 2048, l = L / 10, c = document.createElement("canvas");
  c.width = c.height = L;
  const x = c.getContext("2d")!;
  x.textBaseline = "alphabetic";
  for (let i = 1; i <= 100; i++) {
    const x0 = ((i - 1) % 10) * l, y0 = Math.floor((i - 1) / 10) * l, at = atajoEn(i), cien = i === 100;
    if (at || cien) {
      x.strokeStyle = cien ? "#fff3c8" : at!.sube ? "#d98e0b" : "#b3301c";
      x.lineWidth = 11;
      x.beginPath();
      x.roundRect(x0 + 13, y0 + 13, l - 26, l - 26, 22);
      x.stroke();
      x.fillStyle = cien ? "rgba(255,246,205,.4)" : at!.sube ? "rgba(255,186,58,.34)" : "rgba(206,62,38,.28)";
      x.fill();
    }
    x.font = `800 ${cien ? 84 : 76}px Georgia, "Times New Roman", serif`;
    x.fillStyle = "rgba(255,251,238,.85)";
    x.fillText(String(i), x0 + 23, y0 + l - 23);
    x.fillStyle = "#43270f";
    x.fillText(String(i), x0 + 20, y0 + l - 26);
    if (!at) continue;
    // hacia dónde lleva: una punta para arriba o para abajo junto al número
    const px = x0 + 34 + x.measureText(String(i)).width + 14, py = y0 + l - 51, k = at.sube ? -1 : 1;
    x.fillStyle = at.sube ? "#a86400" : "#a32412";
    x.beginPath();
    x.moveTo(px - 17, py - k * 15);
    x.lineTo(px + 17, py - k * 15);
    x.lineTo(px, py + k * 17);
    x.fill();
  }
  return c;
}
/** La flecha dorada que señala a quien le toca. */
function punta(): Texture {
  const L = 128, c = document.createElement("canvas");
  c.width = c.height = L;
  const x = c.getContext("2d")!, g = x.createLinearGradient(0, 16, 0, 116);
  g.addColorStop(0, "#fff3c0");
  g.addColorStop(0.5, "#ffc93f");
  g.addColorStop(1, "#f0980f");
  x.lineJoin = "round";
  x.beginPath();
  x.moveTo(24, 34);
  x.lineTo(104, 34);
  x.lineTo(64, 104);
  x.closePath();
  x.strokeStyle = "#4a2506";
  x.lineWidth = 34;
  x.stroke();
  x.strokeStyle = x.fillStyle = g;
  x.lineWidth = 16;
  x.stroke();
  x.fill();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
/** Las medallas con lo que falta caminar, del 1 al 6, en una sola tira. */
function medallas(): Texture {
  const L = 128, c = document.createElement("canvas");
  c.width = L * 6;
  c.height = L;
  const x = c.getContext("2d")!;
  x.textAlign = "center";
  x.textBaseline = "middle";
  for (let i = 0; i < 6; i++) {
    const cx = i * L + L / 2, cy = L / 2, g = x.createRadialGradient(cx - 14, cy - 18, 6, cx, cy, 56);
    g.addColorStop(0, "#fff6d6");
    g.addColorStop(0.6, "#f4c95f");
    g.addColorStop(1, "#c98a22");
    x.fillStyle = "#5a340c";
    x.beginPath();
    x.arc(cx, cy, 60, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = g;
    x.beginPath();
    x.arc(cx, cy, 54, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "#43230a";
    x.font = `800 84px Georgia, "Times New Roman", serif`;
    x.fillText(String(i + 1), cx, cy + 5);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
/** Cuatro nubes pintadas a soplos: por abajo la sombra lila del anochecer y por arriba la luz de la puerta. */
function nubes(): Texture {
  const L = 1024, c = document.createElement("canvas");
  c.width = L;
  c.height = L / 2;
  const x = c.getContext("2d")!;
  let s = 41;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const soplo = (px: number, py: number, r: number, color: string, a: number) => {
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, `rgba(${color},${a})`);
    g.addColorStop(0.45, `rgba(${color},${a * 0.72})`);
    g.addColorStop(1, `rgba(${color},0)`);
    x.fillStyle = g;
    x.fillRect(px - r, py - r, r * 2, r * 2);
  };
  for (let k = 0; k < 4; k++) {
    const x0 = (k % 2) * (L / 2) + L / 4, y0 = (k > 1 ? 0 : L / 4) + L / 8 + 26;
    const bolas = Array.from({ length: 22 }, () => {
      const u = azar() * 2 - 1, alto = 1 - u * u;
      return { x: x0 + u * 168, y: y0 - azar() * alto * 62, r: 24 + alto * 30 + azar() * 12 };
    });
    for (const b of bolas) soplo(b.x, b.y + 9, b.r * 1.12, "150,128,178", 0.5);
    for (const b of bolas) soplo(b.x, b.y, b.r, "232,214,228", 0.6);
    for (const b of bolas) soplo(b.x - 4, b.y - b.r * 0.3, b.r * 0.7, "255,240,222", 0.72);
    for (const b of bolas) soplo(b.x - 8, b.y - b.r * 0.46, b.r * 0.36, "255,252,244", 0.6);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
/** La luz que sale de la puerta en todas direcciones (muchos rayos finos). */
function rayos(): Texture {
  const L = 256, c = document.createElement("canvas");
  c.width = c.height = L;
  const x = c.getContext("2d")!, m = L / 2;
  const g = x.createRadialGradient(m, m, 4, m, m, m);
  g.addColorStop(0, "rgba(255,246,214,.95)");
  g.addColorStop(0.25, "rgba(255,220,140,.45)");
  g.addColorStop(1, "rgba(255,190,90,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, L, L);
  x.globalCompositeOperation = "lighter";
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2, r = m * (i % 2 ? 0.96 : 0.7), w = i % 2 ? 0.035 : 0.055, h = x.createRadialGradient(m, m, 10, m, m, r);
    h.addColorStop(0, "rgba(255,236,180,.5)");
    h.addColorStop(1, "rgba(255,210,120,0)");
    x.fillStyle = h;
    x.beginPath();
    x.moveTo(m, m);
    x.lineTo(m + Math.cos(a - w) * r, m + Math.sin(a - w) * r);
    x.lineTo(m + Math.cos(a + w) * r, m + Math.sin(a + w) * r);
    x.fill();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
