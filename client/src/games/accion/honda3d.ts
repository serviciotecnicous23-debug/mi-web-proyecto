/**
 * «La honda de David» en 3D: un pinball de mármol negro con líneas de oro, su mueble de nogal, los rebotadores de bronce, el arroyo
 * que corre por el riel y Goliat al fondo, detrás de su armadura. Las reglas están en shared/arcade/honda.ts; aquí solo se ve, y las
 * paredes salen de las mismas piezas con que se juega.
 */
import {
  AdditiveBlending, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Path, PlaneGeometry, PointLight, Quaternion, RepeatWrapping, SRGBColorSpace, Shape, SphereGeometry, TextureLoader, TubeGeometry, Vector3, BufferAttribute, BufferGeometry, type Material, type Texture,
} from "three";
import { ARMAS, ARRIBA, BLANCOS, CAMPO, PALETA, PIEDRAS, PIEZAS, R, REPOSO, RIEL, TOPES, TRES, enRiel, type EstadoHonda, type Pieza } from "@shared/arcade/honda";
import type { Suceso } from "@shared/arcade/base";
import { cargaFiguras } from "@/games/mesa3d/figuras";
import { junta, losa, mueve, reparte, torno, type Perfil } from "@/games/mesa3d/geometria";
import { mezcla, sale, suave, tramo, type Aire, type Escena, type Orillas, type Pose } from "@/games/mesa3d/escena";
import type { Mesa3D } from "@/games/mesa3d/Lienzo";
import { Materiales, redondel, sombraCuadrada } from "@/games/mesa3d/materiales";
import { Polvo } from "@/games/mesa3d/polvo";
import type { Bucle } from "./bucle";
import { Cascajo, Estelas, Luces, aroDeLuz } from "./efectos";

export const AIRE_HONDA: Aire = { pared: "#2a2c44", piso: "#1c130d", ventana: "#ffbe7d", cielo: "#3c4b80", sol: "#ffe3bd", fuerza: 0.95, hojas: false };
const ARTE = "/arte-juegos/v1/accion/";
const A = CAMPO.arco, FIN = 9.2, ANCHO = 9.9, LARGO = 17.8;
const M = new Matrix4(), Q = new Quaternion(), Q2 = new Quaternion(), P = new Vector3(), S = new Vector3(), Y = new Vector3(0, 1, 0), C = new Color(), C2 = new Color();
const EJE = new Vector3();
const v3 = (x: number, y: number, z: number) => new Vector3(x, y, z);

// ---------------------------------------------------------------- la caída de Goliat
/** En segundos: la piedra le da en la frente, se va hacia atrás, se tambalea, cae sobre su rostro (1 Samuel 17:49) y la cámara vuelve. */
const CAIDA = { frente: 0.34, atras: 0.78, vacila: 1.62, suelo: 2.0, vuelve: 2.95, ya: 3.5 };
/** Lo que mira la cámara mientras cae, y lo que mira siempre. */
const DE_CERCA = [v3(-1.95, 0.2, -1), v3(1.95, 0.2, -1), v3(-1.5, 2.5, -4.3), v3(1.5, 2.5, -4.3)], CASCO = v3(0, 3.9, -4.2), CAIDO = [v3(-2.5, 0, 0.9), v3(2.5, 0, 0.9), v3(-2, 1.7, -4.6), v3(2, 1.7, -4.6)], TODA = [v3(-4.95, 0.9, -9.8), v3(5.85, 0.9, -9.8), v3(-4.95, 0.6, 9.45), v3(5.85, 0.6, 9.45)];
/** Cómo va en el segundo `s`: cuánto se inclina (0 de pie, 1 en el suelo) y cuánto se ladea. */
function seCae(s: number): [number, number] {
  const { frente, atras, vacila, suelo } = CAIDA;
  if (s < frente + 0.08) return [0, 0];
  if (s < atras) return [-0.24 * sale(tramo(s, frente + 0.08, atras)), 0.05 * tramo(s, frente, atras)];
  if (s < vacila) {
    const k = tramo(s, atras, vacila);
    // de un pie al otro, cada vez más inclinado hacia adelante
    return [mezcla(-0.24, 0.1, suave(k)) + Math.sin(k * Math.PI * 4) * 0.025, 0.05 * (1 - k) + Math.sin(k * Math.PI * 2) * 0.27 * (1 - k * 0.3)];
  }
  if (s < suelo) return [mezcla(0.1, 1, tramo(s, vacila, suelo) ** 2.1), 0];
  return [1 - Math.sin(tramo(s, suelo, suelo + 0.3) * Math.PI) * 0.08, 0];
}
// ---------------------------------------------------------------- el piso pintado
/** El mármol con sus líneas de oro. Devuelve la foto del color y la de lo metálico (verde: lo áspero; azul: lo metálico). */
function piso(marmol: CanvasImageSource | null): [CanvasTexture, CanvasTexture] {
  const U = 116, W = Math.round(ANCHO * U), H = Math.round(LARGO * U);
  const lienzo = () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    return c;
  };
  const c1 = lienzo(), c2 = lienzo(), a = c1.getContext("2d")!, b = c2.getContext("2d")!;
  const fondo = a.createLinearGradient(0, 0, 0, H);
  fondo.addColorStop(0, "#171d33");
  fondo.addColorStop(0.5, "#0f1322");
  fondo.addColorStop(1, "#0b0d17");
  a.fillStyle = fondo;
  a.fillRect(0, 0, W, H);
  if (marmol) {
    a.globalCompositeOperation = "lighten";
    a.globalAlpha = 0.75;
    a.drawImage(marmol, 0, 0, W, W);
    a.save();
    a.translate(0, 2 * W);
    a.scale(1, -1);
    a.drawImage(marmol, 0, 0, W, W);
    a.restore();
    a.globalAlpha = 1;
    a.globalCompositeOperation = "source-over";
  }
  b.fillStyle = "rgb(0,70,0)";
  b.fillRect(0, 0, W, H);
  const oro = a.createLinearGradient(0, 0, W, H);
  ["#f6d594", "#c98f45", "#f1c67c", "#a8712f", "#eec583", "#c08740"].forEach((x, i) => oro.addColorStop(i / 5, x));
  // en unidades de la mesa: x hacia la derecha y z hacia abajo
  for (const c of [a, b]) c.setTransform(U, 0, 0, U, 4.5 * U, 8.6 * U);
  for (const c of [a, b]) (c.lineCap = "round"), (c.lineJoin = "round");
  type Dibujo = (c: CanvasRenderingContext2D) => void;
  const traza = (g: number, d: Dibujo, color?: string) => {
    for (const c of [a, b]) {
      c.lineWidth = g;
      c.strokeStyle = c === a ? (color ?? oro) : color ? "rgb(0,60,30)" : "rgb(0,86,235)";
      c.beginPath();
      d(c);
      c.stroke();
    }
  };
  const llena = (d: Dibujo, color?: string, metal = !color) => {
    for (const c of [a, b]) {
      c.fillStyle = c === a ? (color ?? oro) : metal ? "rgb(0,80,235)" : "rgb(0,64,0)";
      c.beginPath();
      d(c);
      c.fill();
    }
  };
  /** Lo mismo a los dos lados del centro. */
  const lados = (g: number, d: (c: CanvasRenderingContext2D, x: (n: number) => number) => void, color?: string) => {
    for (const s of [1, -1]) traza(g, (c) => d(c, (n) => n * s), color);
  };
  // la orilla, con doble línea
  for (const [m, g] of [[0.2, 0.05], [0.34, 0.022]])
    traza(g, (c) => {
      c.moveTo(-4.5 + m, 9.2);
      c.lineTo(-4.5 + m, A.z);
      c.arc(A.x, A.z, A.r - m, Math.PI, 2 * Math.PI);
      c.lineTo(A.x + A.r - m, A.z + 0.3);
    });
  traza(0.022, (c) => (c.moveTo(4.34, -1), c.lineTo(4.34, 9.2)));
  // el abanico entre las paletas
  for (let i = -5; i <= 5; i++) {
    const w = 0.105, an = i * 0.235, rayo = (r: number, s: number): [number, number] => [Math.sin(an + s) * r, 9.6 - Math.cos(an + s) * r];
    if (i % 2 === 0) llena((c) => (c.moveTo(...rayo(1.35, 0)), c.lineTo(...rayo(4.1, w)), c.arc(0, 9.6, 4.1, an + w - Math.PI / 2, an - w - Math.PI / 2, true), c.closePath()), "#5e3a18", true), traza(0.024, (c) => (c.moveTo(...rayo(1.35, 0)), c.lineTo(...rayo(4.1, w)), c.arc(0, 9.6, 4.1, an + w - Math.PI / 2, an - w - Math.PI / 2, true), c.closePath()));
    else traza(0.028, (c) => (c.moveTo(...rayo(1.5, 0)), c.lineTo(...rayo(4.1, w * 0.8)), c.arc(0, 9.6, 4.1, an + w * 0.8 - Math.PI / 2, an - w * 0.8 - Math.PI / 2, true), c.closePath()));
  }
  for (const [r, g] of [[4.24, 0.05], [4.38, 0.02]]) traza(g, (c) => c.arc(0, 9.6, r, -Math.PI / 2 - 1.32, -Math.PI / 2 + 1.32));
  // las puntas del centro, que señalan al gigante
  for (const [z, h, w] of [[2.75, 2.5, 1.3], [0.35, 1.5, 0.78]]) {
    traza(0.05, (c) => (c.moveTo(0, z - h), c.lineTo(w, z), c.lineTo(-w, z), c.closePath()));
    traza(0.02, (c) => (c.moveTo(0, z - h - 0.34), c.lineTo(w + 0.24, z + 0.13), c.lineTo(-w - 0.24, z + 0.13), c.closePath()));
    llena((c) => (c.moveTo(0, z - h * 0.62), c.lineTo(w * 0.42, z - 0.2), c.lineTo(-w * 0.42, z - 0.2), c.closePath()));
  }
  // las curvas que suben desde las paletas hacia las bocas
  for (const [k, g] of [[0, 0.045], [0.14, 0.02], [0.26, 0.02]]) {
    lados(g, (c, x) => (c.moveTo(x(1.95 + k), 4.9), c.bezierCurveTo(x(1.55 + k), 3.1, x(3.75 + k * 0.4), 1.9, x(2.62 + k), -0.55)));
    lados(g, (c, x) => (c.moveTo(x(3.62), 3.1 - k), c.bezierCurveTo(x(3.5 - k), 2, x(3.75 - k), 0.8, x(4.12 - k * 0.6), -1.4)));
  }
  // los aros de los rebotadores y del gigante
  for (const t of TOPES) for (const [r, g] of [[0.92, 0.045], [1.04, 0.018]]) traza(g, (c) => (c.moveTo(t.x + r, t.z), c.arc(t.x, t.z, r, 0, 7)));
  for (const [r, g] of [[1.62, 0.045], [1.76, 0.018]]) traza(g, (c) => c.arc(0, -3.3, r, 0.42, Math.PI - 0.42));
  // el agua que entra al arroyo, y la tienda del campamento
  for (let i = 0; i < 3; i++)
    traza(0.028, (c) => {
      for (let k = 0; k <= 26; k++) {
        const s = k / 26, x = -2.42 + (i - 1) * 0.3 - s * 0.32 + Math.sin(s * 13 + i) * 0.07, z = 0.35 - s * 2.7;
        if (k) c.lineTo(x, z);
        else c.moveTo(x, z);
      }
    }, ["#2f6796", "#5d9fd0", "#2f6796"][i]);
  traza(0.045, (c) => (c.moveTo(1.98, 0.42), c.lineTo(2.4, -0.38), c.lineTo(2.82, 0.42), c.closePath(), c.moveTo(2.4, -0.38), c.lineTo(2.26, 0.42), c.moveTo(2.4, -0.38), c.lineTo(2.54, 0.42)));
  // los ojales de las luces y los números del multiplicador
  for (const l of LAMPARAS) {
    llena((c) => c.arc(l.x, l.z, l.r + 0.055, 0, 7));
    llena((c) => c.arc(l.x, l.z, l.r + 0.012, 0, 7), "#05060a");
  }
  a.textAlign = "center";
  a.textBaseline = "middle";
  a.font = "700 .3px Georgia, serif";
  a.fillStyle = "#f0cd8e";
  LAMPARAS.filter((l) => l.q === "por").forEach((l) => a.fillText(`×${l.i + 2}`, l.x, l.z + 0.42));
  const uno = new CanvasTexture(c1), otro = new CanvasTexture(c2);
  uno.colorSpace = SRGBColorSpace;
  uno.anisotropy = otro.anisotropy = 8;
  return [uno, otro];
}

// ---------------------------------------------------------------- las luces de la mesa
type Lampara = { q: "piedra" | "luz" | "por" | "arroyo" | "campo" | "blanco" | "salva" | "arco" | "fuerza" | "lado"; i: number; x: number; z: number; r: number; c: string };
const LAMPARAS: Lampara[] = [
  ...Array.from({ length: PIEDRAS }, (_, i) => ({ q: "piedra" as const, i, x: (i - 2) * 0.52, z: 4.95 - Math.abs(i - 2) ** 2 * 0.07, r: 0.13, c: "#fff1d6" })),
  ...[-4.2, -3.45, 3.45, 4.2].map((x, i) => ({ q: "luz" as const, i, x, z: 4.42, r: 0.13, c: "#ffb347" })),
  ...[0, 1, 2, 3].map((i) => ({ q: "por" as const, i, x: (i - 1.5) * 0.6, z: 3.55, r: 0.12, c: "#ff9a3d" })),
  ...[0, 1, 2].map((i) => ({ q: "arroyo" as const, i, x: -2.02 + i * -0.02, z: 1.35 - i * 0.42, r: 0.12, c: "#6fc7ff" })),
  ...[0, 1, 2].map((i) => ({ q: "campo" as const, i, x: 2.02 + i * 0.02, z: 1.35 - i * 0.42, r: 0.12, c: "#ffc56b" })),
  ...BLANCOS.map((b, i) => ({ q: "blanco" as const, i, x: b.x * 1.06, z: b.z + 0.55 - Math.abs(b.x) * 0.06, r: 0.1, c: "#ff7a4a" })),
  { q: "salva", i: 0, x: 0, z: 8.02, r: 0.17, c: "#7fe3a1" },
  ...Array.from({ length: 17 }, (_, i) => ({ q: "arco" as const, i, x: A.x - Math.cos(0.12 + (i / 16) * 2.9) * 4.05, z: A.z - Math.sin(0.12 + (i / 16) * 2.9) * 4.05, r: 0.085, c: "#ffbe63" })),
  ...Array.from({ length: 8 }, (_, i) => ({ q: "fuerza" as const, i, x: CAMPO.calle, z: 6.6 - i * 1.12, r: 0.085, c: "#ffd48a" })),
  ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => ({ q: "lado" as const, i, x: s * (4.02 - i * 0.0), z: -0.55 - i * 0.42, r: 0.085, c: "#ffbe63" }))),
];

// ---------------------------------------------------------------- formas
/** La orilla del campo (por arriba es un arco), con `m` de más hacia afuera. En el plano (x, −z). */
function orilla<T extends Path>(f: T, m: number): T {
  f.moveTo(-4.5 - m, -FIN - m);
  f.lineTo(-4.5 - m, -A.z);
  f.absarc(A.x, -A.z, A.r + m, Math.PI, 0, true);
  f.lineTo(A.x + A.r + m, -FIN - m);
  f.closePath();
  return f;
}
const acuesta = (s: Shape, alto: number, canto: number, arriba: number, fino = 3) => {
  const g = new ExtrudeGeometry(s, { depth: Math.max(0.001, alto - 2 * canto), bevelEnabled: canto > 0, bevelThickness: canto, bevelSize: canto, bevelSegments: fino, curveSegments: 40 });
  g.rotateX(-Math.PI / 2);
  return g.translate(0, arriba - alto + canto, 0);
};
/** Una pared: el segmento con su grueso y las puntas redondas. */
function pared(p: Pieza, alto: number, mas = 0): BufferGeometry {
  const dx = p.x2 - p.x1, dz = p.z2 - p.z1, l = Math.hypot(dx, dz), r = p.r + mas;
  const g = losa(l + 2 * r, 2 * r, alto, { esquina: r * 0.98, canto: Math.min(0.025, r * 0.4), y: alto });
  g.rotateY(-Math.atan2(dz, dx));
  return mueve(g, (p.x1 + p.x2) / 2, 0, (p.z1 + p.z2) / 2);
}
/** Canales alrededor, como una columna. */
function acanala(g: BufferGeometry, n: number, hondo: number, de: number, a: number): BufferGeometry {
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), k = y > de && y < a ? 1 - hondo * (0.5 + 0.5 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * n)) : 1;
    p.setXYZ(i, p.getX(i) * k, y, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}
/** La paleta: ancha en el eje y fina en la punta, hacia +x. */
function paleta(largo: number, menos: number): Shape {
  const a = PALETA.eje - menos, b = PALETA.punta - menos, f = Math.acos((a - b) / largo), s = new Shape();
  s.absarc(0, 0, a, f, 2 * Math.PI - f, false);
  s.absarc(largo, 0, b, -f, f, false);
  s.closePath();
  return s;
}
/** La cota de malla de Goliat (1 Samuel 17:5): una túnica corta, y encima sus filas de escamas. */
function cota(): [BufferGeometry, BufferGeometry] {
  const s = new Shape(), e: BufferGeometry[] = [];
  s.moveTo(-0.23, 0);
  s.lineTo(0.23, 0);
  s.lineTo(0.2, 0.34);
  s.quadraticCurveTo(0.2, 0.45, 0.28, 0.53);
  s.lineTo(0.16, 0.62);
  s.quadraticCurveTo(0, 0.47, -0.16, 0.62);
  s.lineTo(-0.28, 0.53);
  s.quadraticCurveTo(-0.2, 0.45, -0.2, 0.34);
  s.closePath();
  for (let f = 0; f < 8; f++)
    for (let c = 0, n = 6 + (f % 2); c < n; c++) {
      const x = (c - (n - 1) / 2) * 0.068, y = 0.075 + f * 0.062;
      if (y > 0.44 && Math.abs(x) < 0.09) continue;
      e.push(new CylinderGeometry(0.043, 0.043, 0.016, 14).rotateX(Math.PI / 2 - 0.3).translate(x, y, 0.062 - x * x * 0.5));
    }
  return [new ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -0.05), junta(...e)];
}
function lonas(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 8;
  const x = c.getContext("2d")!;
  for (let i = 0; i < 16; i++) (x.fillStyle = i % 2 ? "#e9d6b4" : "#8a5333"), x.fillRect(i * 8, 0, 8, 8);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
function agua(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 32;
  const x = c.getContext("2d")!;
  x.fillStyle = "#1d5c96";
  x.fillRect(0, 0, 256, 32);
  for (let i = 0; i < 70; i++) {
    x.fillStyle = `rgba(${190 + Math.random() * 60},235,255,${0.12 + Math.random() * 0.5})`;
    const px = Math.random() * 256, w = 8 + Math.random() * 34, py = Math.random() * 32;
    for (const d of [0, -256]) x.fillRect(px + d, py, w, 1 + Math.random() * 1.6);
  }
  const t = new CanvasTexture(c);
  t.wrapS = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  return t;
}

export type Avisos = { suceso: (s: Suceso, x: number, y: number) => void; cuadro: () => void };

export class Honda3D implements Mesa3D {
  private mat = new Materiales();
  private propios: { dispose(): void }[] = [];
  private figuras: Promise<void>;
  private marmol: Promise<void>;
  private focos!: InstancedMesh;
  private halos!: InstancedMesh;
  private prende = new Float32Array(LAMPARAS.length);
  private fiesta = 0;
  private reloj = 0;
  private topes: { g: Group; cinta: MeshStandardMaterial; golpe: number; medalla?: Mesh; salto: number }[] = [];
  private triangulos: { cinta: MeshStandardMaterial; golpe: number }[] = [];
  private flips: Group[] = [];
  private armas: { g: Group; p: Group; y: number; suelta: Group; vuela: { v: Vector3; eje: Vector3; va: number; t: number } | null }[] = [];
  private gigante = new Group();
  private cae = 0;
  /** Por dónde se le pega a la frente, lo que lo empujan los golpes (como un resorte) y cuánto le queda de golpear el suelo con su lanza. */
  private frente = v3(0, 2, 0.3);
  private vaiven = { a: 0, va: 0, l: 0, vl: 0 };
  private ufano = 0;
  /** La caída que se está viendo: el segundo en que va, desde dónde saltó la piedra, cuál es y qué tan aprisa se cuenta. */
  private acto: { t: number; de: Vector3; a: Vector3; id: number; prisa: number; dicho: number; gana: Suceso | null } | null = null;
  private cerca = false;
  private o: Orillas | null = null;
  private lejos: Pose | null = null;
  /** De 0 a 1: cuánto se apagó la mesa. `noche`: desde cuándo se está apagando por tramos (se perdió la piedra). */
  private apagon = 0;
  private noche = -1;
  private temblor = 0;
  private brinco = 0;
  private olas: { x: number; z: number; t: number; v: number; c: Color | null; f: number }[] = [];
  private sol = 0;
  private carpa = new Group();
  private infla = 0;
  private girador = new Group();
  private tirador = new Group();
  private rio!: CanvasTexture;
  private bolas: { g: Mesh; sombra: Mesh }[] = [];
  private luces: PointLight[] = [];
  private cascajo: Cascajo;
  private polvo: Luces;
  private aros: Luces;
  private tierra: Polvo;
  private estelas: Estelas;
  private tiembla = 0;
  private sombras = 3;
  private ritmo = 1;
  private dedos = new Map<number, number>();
  private teclas = 0;

  constructor(private e: Escena, private b: Bucle<EstadoHonda>, private avisa: Avisos) {
    e.sol.position.set(-7, 22, 9);
    e.sol.angle = 0.56;
    e.sol.shadow.camera.far = 46;
    const lector = new TextureLoader();
    let ya = () => {};
    this.marmol = new Promise<void>((si) => (ya = si));
    const t = lector.load(`${ARTE}t-negro.webp`, () => ya(), undefined, () => ya());
    this.propios.push(t);
    this.mueble();
    const suelo = this.pon(new PlaneGeometry(ANCHO, LARGO).rotateX(-Math.PI / 2), new MeshStandardMaterial({ color: "#0f1322", roughness: 0.3 }), undefined, false);
    suelo.receiveShadow = true;
    suelo.position.set(A.x, 0, LARGO / 2 - 8.6);
    this.marmol = this.marmol.then(() => {
      const [color, metal] = piso((t.image as CanvasImageSource) ?? null);
      const m = new MeshStandardMaterial({ map: color, metalnessMap: metal, roughnessMap: metal, metalness: 1, roughness: 1, envMapIntensity: 1.15 });
      (suelo.material as Material).dispose();
      suelo.material = m;
      this.propios.push(color, metal, m);
    });
    this.paredes();
    this.rebotan();
    this.riel();
    this.loQueCorre();
    this.lamparas();
    this.figuras = this.talla();
    this.cascajo = new Cascajo(e.mundo, 90);
    this.polvo = new Luces(e.mundo);
    this.aros = new Luces(e.mundo, 14, aroDeLuz());
    this.tierra = new Polvo(e);
    this.sol = e.sol.intensity;
    this.estelas = new Estelas(e.mundo, 4, 24, 0.13);
    e.alPaso = (dt) => this.pasa(dt);
    if (import.meta.env.DEV) Object.assign(window, { __ac: { m: this, b } });
  }
  listas = () => Promise.all([this.mat.listas(), this.figuras, this.marmol]).then(() => this.tierra.prepara());

  // ---------------------------------------------------------------- lo que hay
  private pon(g: BufferGeometry, m: Mesh["material"], en: Group = this.e.mundo, sombra = true) {
    const x = new Mesh(g, m);
    x.castShadow = x.receiveShadow = sombra;
    en.add(x);
    return x;
  }
  private basico(p: ConstructorParameters<typeof MeshBasicMaterial>[0]) {
    const m = new MeshBasicMaterial(p);
    this.propios.push(m);
    if (p?.map) this.propios.push(p.map);
    return m;
  }
  private brilla(color: string, fuerza: number) {
    const m = new MeshStandardMaterial({ color, emissive: color, emissiveIntensity: fuerza, roughness: 0.4 });
    this.propios.push(m);
    return m;
  }
  private oro = () => this.mat.metal("#d9a14d", { puro: 0.74, pulido: 0.72 });
  private bronce = () => this.mat.metal("#a8703a", { puro: 0.66, pulido: 0.6 });

  private mueble() {
    const nogal = this.mat.de("nogal", { tinte: "#c98f63", pulido: 0.5, relieve: 0.5, barniz: 0.35 });
    // el cajón de nogal, con el hueco del campo
    const caja = new Shape();
    const x0 = -5.3, x1 = 6.2, z0 = 9.45, z1 = -9.95, r = 0.55;
    caja.moveTo(x0 + r, z1);
    caja.lineTo(x1 - r, z1);
    caja.absarc(x1 - r, z1 + r, r, -Math.PI / 2, 0, false);
    caja.lineTo(x1, z0 - r);
    caja.absarc(x1 - r, z0 - r, r, 0, Math.PI / 2, false);
    caja.lineTo(x0 + r, z0);
    caja.absarc(x0 + r, z0 - r, r, Math.PI / 2, Math.PI, false);
    caja.lineTo(x0, z1 + r);
    caja.absarc(x0 + r, z1 + r, r, Math.PI, Math.PI * 1.5, false);
    caja.holes.push(orilla(new Path(), 0.1));
    this.pon(reparte(acuesta(caja, 2.2, 0.1, 0.9), 5, { veta: "z" }), nogal);
    // su filo de bronce, por dentro
    const filo = orilla(new Shape(), 0.17);
    filo.holes.push(orilla(new Path(), 0.03));
    this.pon(acuesta(filo, 0.96, 0.02, 0.96, 2), this.oro());
    // los vidrios rojos de los costados
    const rojo = this.mat.liso("#6d1512", { pulido: 0.88, barniz: 1 }), tira = losa(0.3, 1.5, 0.05, { esquina: 0.06, canto: 0.02, y: 0.94 });
    for (const x of [-4.94, 5.84]) for (let i = 0; i < 6; i++) this.pon(mueve(tira.clone(), x, 0, -2.6 + i * 1.72), rojo, undefined, false);
    // las esquinas de arriba: abanicos de bronce
    for (const s of [-1, 1]) {
      const g = new Group();
      for (let i = 0; i < 6; i++) {
        const w = this.pon(mueve(losa(0.9, 0.07, 0.05, { esquina: 0.03, canto: 0.02, y: 0.95 }), 0.75, 0, 0), i % 2 ? this.oro() : this.bronce(), g, false);
        w.rotation.y = 0.12 + (i * 1.33) / 5;
      }
      g.position.set(A.x + s * 5.2, 0, -8.95);
      g.rotation.y = s < 0 ? Math.PI * 1.5 : Math.PI;
      this.e.mundo.add(g);
      const foco = this.pon(new SphereGeometry(0.2, 18, 12), this.brilla("#ffc679", 1.6), undefined, false);
      foco.position.set(A.x + s * 5.2, 0.98, -8.95);
    }
    // el delantal de abajo, que tapa por dónde se van las piedras
    for (const s of [-1, 1]) {
      const d = new Shape();
      d.moveTo(4.55 * s, -7.15);
      d.quadraticCurveTo(2.9 * s, -8.15, 0.98 * s, -8.72);
      d.lineTo(0.98 * s, -9.4);
      d.lineTo(4.55 * s, -9.4);
      d.closePath();
      this.pon(reparte(acuesta(d, 0.5, 0.03, 0.62), 5), nogal);
      const f = new Shape();
      f.moveTo(4.4 * s, -7.5);
      f.quadraticCurveTo(2.9 * s, -8.4, 1.2 * s, -8.92);
      f.lineTo(1.2 * s, -8.98);
      f.quadraticCurveTo(2.9 * s, -8.47, 4.4 * s, -7.6);
      f.closePath();
      this.pon(acuesta(f, 0.04, 0.008, 0.65, 1), this.oro(), undefined, false);
    }
    this.pon(mueve(new PlaneGeometry(2.4, 1.4).rotateX(-Math.PI / 2), 0, 0.012, 9.2), this.basico({ color: "#020203" }), undefined, false);
    const s = this.pon(new PlaneGeometry(20, 27).rotateX(-Math.PI / 2), this.basico({ map: sombraCuadrada(), transparent: true, depthWrite: false, opacity: 0.85 }), undefined, false);
    s.position.set(1, -1.35, 0.9);
    s.renderOrder = -1;
  }
  private paredes() {
    const guias = PIEZAS.filter((p) => p.v === "guia"), rocas = PIEZAS.filter((p) => p.v === "roca" && !p.q);
    this.pon(junta(...guias.map((p) => pared(p, 0.44))), this.oro());
    const piedra = this.mat.de("travertino", { tinte: "#d8bd92", pulido: 0.3, relieve: 1.1 });
    this.pon(reparte(junta(...rocas.map((p) => pared(p, 0.62, 0.02))), 1.6), piedra);
    this.pon(junta(...rocas.map((p) => mueve(pared({ ...p, r: 0.035 }, 0.03), 0, 0.615, 0))), this.oro(), undefined, false);
    // el pedestal del gigante, en dos gradas
    for (const [m, y, h] of [[0.05, 0.6, 0.6], [-0.13, 0.76, 0.2]]) {
      const s = new Shape();
      s.moveTo(-0.85 - m, 2.95 - m);
      s.lineTo(0.85 + m, 2.95 - m);
      s.lineTo(0.55 + m, 4.65);
      s.lineTo(0, 4.95 + m);
      s.lineTo(-0.55 - m, 4.65);
      s.closePath();
      this.pon(reparte(acuesta(s, h, 0.025, y), 1.6), piedra);
    }
    // el techo de las bocas: lajas de piedra
    for (const s of [-1, 1]) {
      const t = new Shape();
      t.moveTo(3.5 * s, 3.85);
      t.lineTo(2.4 * s, 3.2);
      t.lineTo(2.33 * s, 2.5);
      t.lineTo(3.42 * s, 2.5);
      t.closePath();
      this.pon(reparte(acuesta(t, 0.1, 0.03, 0.68), 1.6), piedra);
    }
    // la compuerta de la calle
    const puerta = PIEZAS.find((p) => p.q === "puerta")!;
    this.pon(mueve(pared(puerta, 0.32), 0, 0.12, 0), this.bronce());
  }
  private rebotan() {
    const oro = this.oro(), bronce = this.bronce();
    // los rebotadores: tres gradas de bronce, su cinta de luz y la cúpula acanalada
    const base = torno([[0, 0], [0.72, 0], [0.74, 0.03], [0.72, 0.09], [0.66, 0.11], [0.64, 0.17], [0.58, 0.19], [0.55, 0.2]], 56);
    const cupula = acanala(torno([[0.5, 0.4], [0.7, 0.4], [0.74, 0.43], [0.74, 0.47], [0.71, 0.53], [0.64, 0.6], [0.57, 0.64], [0.54, 0.65], [0.54, 0.62], [0, 0.62]], 192), 32, 0.075, 0.475, 0.63);
    const cinta = torno([[0.56, 0.19], [0.585, 0.24], [0.585, 0.36], [0.56, 0.41]], 48);
    for (const t of TOPES) {
      const g = new Group(), m = this.brilla("#ff9d45", 0.9);
      this.pon(base, oro, g);
      this.pon(cinta, m, g, false);
      this.pon(cupula, bronce, g);
      this.pon(mueve(new CylinderGeometry(0.56, 0.56, 0.02, 48), 0, 0.652, 0), oro, g, false);
      this.pon(mueve(new CylinderGeometry(0.52, 0.52, 0.02, 48), 0, 0.66, 0), this.mat.liso("#241409", { pulido: 0.5 }), g, false);
      g.position.set(t.x, 0, t.z);
      this.e.mundo.add(g);
      this.topes.push({ g, cinta: m, golpe: 0, salto: 0 });
    }
    // las piezas de tres puntas: mármol rojo en marco de bronce, con la liga alrededor
    const rojo = this.mat.de("marmol", { tinte: "#8e2620", pulido: 0.75, relieve: 0.1, barniz: 1 }), liga = this.mat.liso("#f1e4cc", { pulido: 0.35 });
    const [ax, az, bx, bz, cx, cz] = TRES, mx = (ax + bx + cx) / 3, mz = (az + bz + cz) / 3;
    for (const s of [-1, 1]) {
      const tri = (k: number) => {
        const f = new Shape(), q = [[ax, az], [bx, bz], [cx, cz]].map(([x, z]) => [(mx + (x - mx) * k) * s, -(mz + (z - mz) * k)]);
        q.forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y)));
        f.closePath();
        return f;
      };
      const m = this.brilla("#ff8a3a", 0.5);
      this.pon(acuesta(tri(1.02), 0.12, 0.02, 0.13), oro);
      this.pon(acuesta(tri(0.86), 0.2, 0.01, 0.3), m, undefined, false);
      this.pon(acuesta(tri(1.06), 0.1, 0.03, 0.46), oro);
      this.pon(reparte(acuesta(tri(0.78), 0.1, 0.03, 0.52), 1.5), rojo);
      const c = new CatmullRomCurve3([[ax, az - 0.1], [ax + 0.09, az + 0.06], [bx + 0.1, bz - 0.05], [bx + 0.05, bz + 0.1], [cx + 0.05, cz + 0.1], [cx - 0.09, cz + 0.02], [cx - 0.02, cz - 0.09], [ax - 0.09, az - 0.02]].map(([x, z]) => v3(x * s, 0.27, z)), true, "catmullrom", 0.12);
      this.pon(new TubeGeometry(c, 90, 0.05, 8, true), liga);
      this.triangulos.push({ cinta: m, golpe: 0 });
    }
    // las paletas
    const marfil = this.mat.liso("#f3e6cc", { pulido: 0.62, barniz: 0.9 }), caucho = this.mat.liso("#5b1511", { pulido: 0.3 }), L = this.b.e.nivel.largo;
    const eje = torno([[0, 0], [0.17, 0], [0.18, 0.02], [0.17, 0.06], [0.1, 0.09], [0, 0.1]], 28);
    for (let i = 0; i < 2; i++) {
      const g = new Group();
      this.pon(acuesta(paleta(L, 0.03), 0.34, 0.03, 0.44), marfil, g, false);
      this.pon(acuesta(paleta(L, 0.02), 0.13, 0.02, 0.32), caucho, g, false);
      this.pon(mueve(eje.clone(), 0, 0.44, 0), oro, g, false);
      this.pon(mueve(losa(L * 0.62, 0.05, 0.02, { esquina: 0.024, canto: 0.006, y: 0.452 }), L * 0.55, 0, 0), oro, g, false);
      g.position.set(i ? CAMPO.eje.x : -CAMPO.eje.x, 0.02, CAMPO.eje.z);
      this.e.mundo.add(g);
      this.flips.push(g);
      const s = this.pon(mueve(new PlaneGeometry(L * 1.3, 0.8).rotateX(-Math.PI / 2), L / 2, 0.012 - 0.02, 0.1), this.basico({ map: redondel("rgba(0,0,0,.7)", "rgba(0,0,0,0)"), transparent: true, depthWrite: false }), g, false);
      s.renderOrder = 1;
    }
    // la honda de la calle: una placa que gira
    this.pon(losa(0.82, 0.05, 0.4, { esquina: 0.02, canto: 0.015, y: 0.2 }), bronce, this.girador, false);
    this.pon(new SphereGeometry(0.13, 18, 12).scale(1, 1, 0.45), oro, this.girador, false);
    this.pon(new CylinderGeometry(0.025, 0.025, 0.96, 10).rotateZ(Math.PI / 2), oro, this.girador, false);
    this.girador.position.set(-4.04, 0.34, CAMPO.sensor);
    this.e.mundo.add(this.girador);
    // el tirador
    this.pon(new CylinderGeometry(0.055, 0.055, 1.6, 14).rotateX(Math.PI / 2).translate(0, 0, 0.8), oro, this.tirador, false);
    this.pon(new CylinderGeometry(0.2, 0.2, 0.1, 24).rotateX(Math.PI / 2), bronce, this.tirador, false);
    const muelle: Vector3[] = [];
    for (let k = 0; k <= 90; k++) muelle.push(v3(Math.cos(k * 0.55) * 0.13, Math.sin(k * 0.55) * 0.13, 0.1 + k * 0.0125));
    this.pon(new TubeGeometry(new CatmullRomCurve3(muelle), 200, 0.022, 5), this.mat.metal("#dfe3e8", { pulido: 0.75 }), this.tirador, false);
    this.tirador.position.set(CAMPO.calle, 0.27, 7.93);
    this.e.mundo.add(this.tirador);
  }
  private riel() {
    const oro = this.oro(), eje = RIEL.filter((_, i) => i % 3 === 0 || i === RIEL.length - 1), lado = (d: number, y = 0) => eje.map((p, i) => {
      const a = eje[Math.max(0, i - 1)], b = eje[Math.min(eje.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      return v3(p.x - ((b.z - a.z) / l) * d, p.y + y, p.z + ((b.x - a.x) / l) * d);
    });
    for (const d of [-0.24, 0.24]) this.pon(new TubeGeometry(new CatmullRomCurve3(lado(d, 0.02)), 220, 0.036, 7), oro);
    // el agua corre entre los dos rieles
    const a = lado(-0.21, -0.2), b = lado(0.21, -0.2), g = new BufferGeometry(), pos: number[] = [], uv: number[] = [], ix: number[] = [];
    a.forEach((p, i) => {
      pos.push(p.x, p.y, p.z, b[i].x, b[i].y, b[i].z);
      uv.push(eje[i].s / 5, 0, eje[i].s / 5, 1);
      if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    });
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
    g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    this.rio = agua();
    const m = new MeshStandardMaterial({ map: this.rio, emissive: "#2f86cc", emissiveMap: this.rio, emissiveIntensity: 0.55, roughness: 0.12, transparent: true, opacity: 0.62, side: DoubleSide, depthWrite: false });
    this.propios.push(m, this.rio);
    const cinta = this.pon(g, m, undefined, false);
    cinta.renderOrder = 3;
    // los travesaños y sus patas
    const palos: BufferGeometry[] = [];
    for (let i = 3; i < eje.length - 1; i += 4) {
      const p = eje[i], q = lado(0)[i + 1], an = Math.atan2(q.z - p.z, q.x - p.x);
      palos.push(new CylinderGeometry(0.022, 0.022, 0.5, 6).rotateX(Math.PI / 2).rotateY(-an).translate(p.x, p.y - 0.2, p.z));
      if (i % 8 === 3) palos.push(new CylinderGeometry(0.045, 0.06, p.y - 0.2, 10).translate(p.x, (p.y - 0.2) / 2, p.z));
    }
    this.pon(junta(...palos), this.bronce());
    // las piedras de la boca del arroyo y la tienda del campamento
    const roca = this.mat.de("caliza", { tinte: "#b7b9bd", pulido: 0.45, relieve: 0.8 }), cantos: BufferGeometry[] = [];
    for (let i = 0; i < 11; i++) {
      const az = (k: number) => Math.abs(Math.sin(i * 12.9 + k * 78.2)), r = 0.1 + az(1) * 0.13;
      cantos.push(new IcosahedronGeometry(r, 2).scale(1.2, 0.62, 0.95).rotateY(az(2) * 3).translate(-3.42 + az(3) * 1.02, 0.7 + az(4) * 0.03, -3.62 + az(3) * 0.55 + az(5) * 0.42));
    }
    this.pon(reparte(junta(...cantos), 1.2), roca);
    const lona = lonas(), tela = new MeshStandardMaterial({ map: lona, roughness: 0.9, side: DoubleSide });
    this.propios.push(lona, tela);
    const carpa = this.carpa;
    const falda: Perfil = [[0.74, 0], [0.56, 0.2], [0.36, 0.48], [0.17, 0.8], [0.03, 1.04]];
    const g2 = torno(falda, 6, 0.42, Math.PI * 2 - 0.84);
    this.pon(g2, tela, carpa);
    this.pon(mueve(new ConeGeometry(0.4, 0.72, 5), 0, 0.36, 0), this.brilla("#ff9b3f", 1.1), carpa, false);
    this.pon(mueve(new SphereGeometry(0.055, 12, 8), 0, 1.07, 0), oro, carpa, false);
    carpa.position.set(2.92, 0.66, -3.02);
    carpa.rotation.y = 0.12;
    this.e.mundo.add(carpa);
  }
  private loQueCorre() {
    const marmol = this.mat.de("marmol", { tinte: "#fbf3e4", pulido: 0.82, relieve: 0.05, barniz: 1 }), mancha = this.basico({ map: redondel("rgba(0,0,0,.85)", "rgba(0,0,0,0)"), transparent: true, depthWrite: false });
    const bola = reparte(new SphereGeometry(R, 30, 20), 0.9), suelo = new PlaneGeometry(1.05, 1.05).rotateX(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const g = this.pon(bola, marmol, undefined, false), sombra = this.pon(suelo, mancha, undefined, false);
      sombra.renderOrder = 1;
      g.visible = sombra.visible = false;
      this.bolas.push({ g, sombra });
    }
    for (const c of ["#ffd9a6", "#ff9a4a"]) {
      const l = new PointLight(c, 0, 6, 1.4);
      this.luces.push(l);
      this.e.mundo.add(l);
    }
  }
  private lamparas() {
    this.focos = new InstancedMesh(new SphereGeometry(1, 16, 8).scale(1, 0.32, 1), new MeshStandardMaterial({ color: "#000", roughness: 0.2, metalness: 0 }), LAMPARAS.length);
    // cada foco alumbra con su propio color
    (this.focos.material as MeshStandardMaterial).onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", "").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vColor.rgb;");
    };
    this.halos = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.basico({ map: redondel("rgba(255,255,255,.9)", "rgba(255,255,255,0)"), transparent: true, blending: AdditiveBlending, depthWrite: false }), LAMPARAS.length);
    this.propios.push(this.focos.material as Material);
    LAMPARAS.forEach((l, i) => {
      this.focos.setMatrixAt(i, M.compose(P.set(l.x, 0.005, l.z), Q.identity(), S.setScalar(l.r)));
      this.halos.setMatrixAt(i, M.compose(P.set(l.x, 0.03, l.z), Q, S.setScalar(l.r * 7.5)));
      this.focos.setColorAt(i, C.set("#000"));
      this.halos.setColorAt(i, C);
    });
    this.halos.renderOrder = 4;
    this.focos.frustumCulled = this.halos.frustumCulled = false;
    this.e.mundo.add(this.focos, this.halos);
  }
  /** El gigante, su armadura y las tres medallas de los rebotadores, talladas en bronce a partir de las pinturas. */
  private async talla() {
    const f = await cargaFiguras(`${ARTE}honda`).catch(() => null);
    if (!f) return;
    const bronce = this.mat.metal("#c08a4e", { puro: 0.62, pulido: 0.56, sombras: true }), claro = this.mat.metal("#f0c078", { puro: 0.6, pulido: 0.6, sombras: true });
    const oscuro = this.mat.liso("#17120f", { pulido: 0.55 }), claro2 = this.oro(), claro3 = this.mat.metal("#f0c078", { puro: 0.6, pulido: 0.6 });
    const cuerpo = f.get("goliat")!;
    cuerpo.computeBoundingBox();
    this.frente.set(0, cuerpo.boundingBox!.max.y * 0.9, cuerpo.boundingBox!.max.z * 0.5);
    this.pon(cuerpo, bronce, this.gigante);
    this.gigante.position.set(0, 0.76, -3.28);
    this.e.mundo.add(this.gigante);
    ARMAS.forEach((n, i) => {
      const g = new Group(), b = BLANCOS[i], giro = -Math.atan(b.m);
      // el blanco es la base oscura; encima, la pieza recostada para que se vea entera desde arriba
      this.pon(losa(0.52, 0.14, 0.34, { esquina: 0.05, canto: 0.02, y: 0.34 }), oscuro, g);
      this.pon(losa(0.52, 0.03, 0.05, { esquina: 0.012, canto: 0.006, y: 0.2 }), claro2, g, false).position.z = 0.07;
      const p = new Group();
      if (n === "coraza") cota().forEach((x, k) => this.pon(x, k ? claro3 : this.bronce(), p));
      else this.pon(f.get(n)!, claro, p);
      p.position.set(0, 0.36, 0.05);
      p.rotation.x = -0.95;
      p.scale.setScalar(1.22);
      g.add(p);
      g.position.set(b.x, 0, b.z);
      g.rotation.y = giro;
      this.e.mundo.add(g);
      const suelta = new Group(), otra = p.clone();
      otra.position.set(0, -0.2, 0);
      suelta.add(otra);
      suelta.visible = false;
      this.e.mundo.add(suelta);
      this.armas.push({ g, p, y: 0, suelta, vuela: null });
    });
    TOPES.forEach((t, i) => {
      const m = this.pon(f.get(t.k)!, claro, this.topes[i].g);
      m.position.y = 0.655;
      this.topes[i].medalla = m;
    });
    this.sombras = 3;
  }

  // ---------------------------------------------------------------- cada paso
  suceso(s: Suceso) {
    const { x = 0, z = 0, n = 0 } = s, menos = this.e.quieto ? 0.3 : 1;
    const luz = (color: string, a: number, b: number, dura: number, fuerza: number, y = 0.5) => this.polvo.pon(x, y, z, color, { a, b, dura, fuerza });
    if (s.t === "tope") {
      this.topes[n].golpe = 1;
      if (!this.topes[n].salto && !this.e.quieto) this.topes[n].salto = 1;
      const t = TOPES[n];
      this.polvo.pon(t.x, 0.4, t.z, "#ffab52", { a: 1.6, b: 3.4, dura: 0.3, fuerza: 0.75 });
      this.aros.pon(t.x, 0.06, t.z, "#ffbe6a", { a: 1.5, b: 4, dura: 0.42, fuerza: 0.9 * menos });
      this.polvo.chispas(x, 0.5, z, "#ffd9a0", Math.round(4 * menos), 4);
    } else if (s.t === "honda") {
      this.triangulos[n].golpe = 1;
      luz("#ff8f45", 0.6, 2.2, 0.26, 0.6);
    } else if (s.t === "blanco") {
      this.cascajo.salta(x, 0.4, z, "#c08a4e", Math.round(6 * menos), { tam: 0.6, ancho: 0.2, fuerza: 0.8 });
      luz("#ffc070", 0.5, 2, 0.35, 0.7);
      this.aros.pon(x, 0.3, z, "#ff9a5a", { a: 0.6, b: 3, dura: 0.4, fuerza: 0.9 * menos });
      this.sueltaPieza(n);
      // la pieza era suya: el gigante la siente
      this.sacude(2.6, x);
      this.sombras = 24;
    } else if (s.t === "armadura") {
      this.fiesta = 1.4;
      this.tiembla = this.e.quieto ? 0 : 0.9;
      this.sacude(3.4, -x);
      this.ola(0, -2.4, "#ff8a4a");
    } else if (s.t === "gigante") {
      if (this.e.quieto) (this.fiesta = 3), this.polvo.chispas(0, 1.6, -3.2, "#ffe2a4", 5, 6), this.di("pega"), this.di("suelo", n);
      else this.empiezaACaer(x, z, n);
    } else if (s.t === "firme") this.polvo.chispas(x, 0.6, z, "#ffd9a0", Math.round(7 * menos), 3.5), this.sacude(1.5, x);
    else if (s.t === "vuelve" || s.t === "armado" || s.t === "escudero") {
      this.sombras = 40;
      if (s.t === "vuelve") this.tierra.echa(P.set(0, 0.8, -3), { cuantas: 12, color: "#d9bd92", radio: 0.7, fuerza: 1, sube: 0.7, tam: 0.8, ms: 900, denso: 0.4 });
    } else if (s.t === "arroyo") luz("#7fd0ff", 0.8, 2.8, 0.5, 0.8), this.polvo.chispas(x, 0.6, z, "#bfe8ff", Math.round(14 * menos), 4.6), this.ola(x, z, "#6fc7ff", 19, 0, 0.8);
    else if (s.t === "campamento") {
      luz("#ffbf6a", 0.8, 3, 0.6, 0.9, 0.8);
      this.infla = 1;
      this.ola(x, z, "#ffc56b", 19, 0, 0.8);
      // lo que sale de la tienda: panes y quesos (1 Samuel 17:17-18)
      if (s.k === "pan" || s.k === "panes") this.cascajo.salta(2.92, 1.5, -2.4, s.k === "pan" ? "#c98a45" : "#f4dfa0", Math.round(10 * menos), { tam: 1.7, ancho: 0.25, fuerza: 0.95, vx: -0.8, vz: 1.8 });
    } else if (s.t === "suelta" || s.t === "baja") (this.infla = s.t === "suelta" ? 0.7 : this.infla), luz("#ffe0ad", 0.4, 1.4, 0.3, 0.5);
    else if (s.t === "vuelta" || s.t === "varias" || s.t === "por") {
      this.fiesta = Math.max(this.fiesta, s.t === "varias" ? 3 : 0.5);
      // las luces se encienden por tramos, de abajo hacia el gigante
      if (s.t === "por") [0, 0.2].forEach((d) => this.ola(0, 5.2, "#ffb04a", 13, d));
      else this.ola(x, z, s.t === "varias" ? "#8fd6ff" : undefined, 17);
    } else if (s.t === "salvada") {
      this.polvo.pon(0, 0.4, 8.3, "#7fe3a1", { a: 0.8, b: 3.4, dura: 0.6, fuerza: 0.8 });
      this.ola(0, 9.2, "#7fe3a1", 17);
    } else if (s.t === "cae") {
      this.noche = 0;
      if (!n && !this.e.quieto && !this.b.e.tumbado) this.ufano = 2.3;
    } else if (s.t === "gana") {
      // si Goliat todavía está cayendo, se celebra cuando toque el suelo
      if (this.acto) return void (this.acto.gana = s);
      this.fiesta = 4;
      this.ola(0, 5.2, undefined, 13);
    }
    else if (s.t === "chocan") this.polvo.chispas(x, 0.3, z, "#fff0d0", Math.round(3 * menos), 2.6);
    const p = this.e.proyecta(P.set(x, 0.6, z));
    this.avisa.suceso(s, p.x, p.y);
  }
  /** Algo que solo se ve y se oye (no es de las reglas): el golpe en la frente, una pieza que rebota, la lanza contra el suelo. */
  private di(t: string, n?: number, en = P.set(0, 1, -3)) {
    const p = this.e.proyecta(en);
    this.avisa.suceso({ t, n }, p.x, p.y);
  }
  /** Una onda de luz que corre por la mesa y va encendiendo los focos a su paso. */
  private ola(x: number, z: number, c?: string, v = 15, espera = 0, f = 1) {
    if (this.e.quieto) return;
    this.olas.push({ x, z, t: -espera, v, c: c ? new Color(c) : null, f });
    if (!espera) this.aros.pon(x, 0.05, z, c ?? "#ffd9a0", { a: 1, b: 34, dura: 17 / v, fuerza: 0.5 * f });
  }
  /** El golpe lo echa para atrás y lo ladea hacia el otro lado. */
  private sacude(f: number, x: number) {
    if (this.e.quieto || this.acto) return;
    this.vaiven.va -= f;
    this.vaiven.vl += (x < 0 ? 1 : -1) * f * 0.55;
  }
  /** La pieza de armadura sale dando vueltas y rebota en la mesa. */
  private sueltaPieza(n: number) {
    const a = this.armas[n], b = BLANCOS[n];
    if (!a || this.e.quieto) return;
    const lado = b.x ? Math.sign(b.x) : n % 2 ? 1 : -1;
    a.p.visible = false;
    a.suelta.visible = true;
    a.suelta.position.set(b.x, 0.62, b.z);
    a.suelta.quaternion.identity();
    a.suelta.scale.setScalar(1.35);
    a.vuela = { v: v3(lado * (1.2 + Math.abs(b.x) * 1.3), 8.4 + (n % 3) * 0.6, 1.9 + (n % 2) * 0.7), eje: v3(0.8, 0.35 * lado, -0.5 * lado).normalize(), va: 9 + n * 0.8, t: 0 };
  }
  private vuelan(dt: number) {
    for (const a of this.armas) {
      const u = a.vuela, g = a.suelta;
      if (!u) continue;
      u.t += dt;
      u.v.y -= 16 * dt;
      g.position.addScaledVector(u.v, dt);
      if (g.position.y < 0.24 && u.v.y < 0) {
        const f = -u.v.y;
        g.position.y = 0.24;
        u.v.set(u.v.x * 0.55, f > 1.6 ? f * 0.38 : 0, u.v.z * 0.55);
        u.va *= 0.45;
        if (f > 1.6) this.di("pieza", f, g.position), this.polvo.chispas(g.position.x, 0.2, g.position.z, "#ffd9a0", 4, 2.6);
      }
      g.quaternion.premultiply(Q2.setFromAxisAngle(u.eje, u.va * dt));
      // no estorba la vista: se va en un destello
      if (u.t > 1.75) g.scale.setScalar(Math.max(0.001, 1.35 * (1 - (u.t - 1.75) / 0.22)));
      if (u.t > 1.97) (a.vuela = null), (g.visible = false), this.polvo.pon(g.position.x, 0.3, g.position.z, "#ffcf8a", { a: 0.3, b: 1.5, dura: 0.3, fuerza: 0.7 });
      this.sombras = Math.max(this.sombras, 2);
    }
  }

  // ---------------------------------------------------------------- la caída, de cerca
  /** ¿Va una piedra derecho al gigante, ya sin armadura? Entonces todo se hace lento y la cámara se acerca. */
  private vaDerecho() {
    const e = this.b.e;
    return !this.e.quieto && !e.tumbado && e.fase === "juego" && e.blancos.every(Boolean) && e.bolas.some((b) => b.m === 0 && b.vz < -6 && b.z < -0.1 && b.z > -2.9 && Math.abs(b.x + (b.vx * (-2.65 - b.z)) / b.vz) < 0.86);
  }
  private acerca(lado: number, ms: number) {
    this.cerca = true;
    // acostado manda el alto: hay que contar también con la cabeza
    if (this.o) this.e.lleva(this.e.resuelve(this.e.ancho > this.e.alto ? [...DE_CERCA, CASCO] : DE_CERCA, { alto: 45, giro: lado * 11 }, this.o), ms);
  }
  private aleja(ms: number) {
    this.cerca = false;
    if (this.lejos) this.e.lleva(this.lejos, ms);
  }
  private empiezaACaer(x: number, z: number, ronda: number) {
    const cual = this.b.e.bolas.reduce<{ i: number; d: number }>((m, b) => (Math.hypot(b.x - x, b.z - z) < m.d ? { i: b.i, d: Math.hypot(b.x - x, b.z - z) } : m), { i: -1, d: 1 });
    this.gigante.updateWorldMatrix(true, false);
    const a = this.gigante.localToWorld(this.frente.clone()).sub(this.e.mundo.position);
    Object.assign(this.vaiven, { a: 0, va: 0, l: 0, vl: 0 });
    this.acto = { t: 0, de: v3(x, R, z), a, id: cual.i, prisa: ronda > 1 ? 1.25 : 1, dicho: 0, gana: null };
    this.ritmo = 0;
    this.polvo.chispas(x, 0.4, z, "#ffe2a4", 8, 4);
    if (!this.cerca) this.acerca(x < 0 ? -1 : 1, 300);
  }
  /** Lo que va pasando mientras cae. Devuelve a qué paso anda el juego. */
  private cuenta(dt: number): number {
    const a = this.acto!, s = (a.t += dt * a.prisa), { frente, vacila, suelo, vuelve, ya } = CAIDA;
    const di = (n: number, en: number, f: () => void) => {
      if (a.dicho === n - 1 && s >= en) (a.dicho = n), f();
    };
    di(1, frente, () => {
      const { x, y, z } = a.a;
      this.polvo.pon(x, y, z, "#fff3d0", { a: 0.8, b: 4.4, dura: 0.34, fuerza: 1.6 });
      this.polvo.chispas(x, y, z, "#ffe2a4", 16, 6);
      this.cascajo.salta(x, y, z, "#d9a14d", 8, { tam: 0.55, ancho: 0.12, fuerza: 0.8, vz: 1.5 });
      this.temblor = 0.55;
      this.di("pega", 0, a.a);
    });
    di(2, vacila - 0.12, () => {
      this.di("silba");
      if (this.o) this.e.lleva(this.e.resuelve(CAIDO, { alto: 48, giro: this.e.vista.giro * 0.6 }, this.o), 430);
    });
    di(3, suelo, () => {
      this.temblor = 1;
      this.brinco = 1;
      this.fiesta = a.gana ? 4 : 2.2;
      this.tierra.echa(P.set(0, 0.3, -1.5), { cuantas: 46, color: "#efd9b0", radio: 1, fuerza: 5.6, sube: 0.7, tam: 1.5, ms: 1250, anillo: true, denso: 0.85 });
      this.tierra.echa(P.set(0, 0.8, -1.7), { cuantas: 26, color: "#f6e6c6", radio: 1.1, fuerza: 1.5, sube: 1.9, tam: 1.35, ms: 1500, denso: 0.7 });
      this.cascajo.salta(0, 0.75, -1.3, "#d8bd92", 30, { tam: 1.1, ancho: 0.9, fuerza: 1 });
      [0, 0.22, 0.44].forEach((d, i) => this.ola(0, -1.8, i === 1 ? "#ff9a3d" : "#ffd98a", 15, d));
      this.topes.forEach((t) => ((t.golpe = 1), (t.salto = 1)));
      this.infla = 1;
      this.di("suelo", this.b.e.ronda);
    });
    di(4, vuelve + (a.gana ? 0.5 : 0), () => this.aleja(a.gana ? 900 : 560));
    di(5, vuelve + 0.5, () => {
      const g = a.gana;
      if (g) (a.gana = null), this.avisa.suceso(g, innerWidth / 2, innerHeight / 2);
    });
    if (s >= ya + (this.b.e.fase === "gana" ? 0.6 : 0)) {
      this.acto = null;
      this.cae = 1;
    }
    return s < frente + 0.08 ? 0 : s < vuelve ? 0.045 : mezcla(0.045, 1, suave(tramo(s, vuelve + 0.1, ya)));
  }
  /** Goliat va cayendo, pero todavía no toca el suelo. */
  get cayendo() {
    return !!this.acto && this.acto.t < CAIDA.suelo;
  }
  /** Todavía se está contando algo: el cuadro del resultado espera. */
  get contando() {
    return !!this.acto || this.ufano > 0.1;
  }
  private pasa(ms: number): boolean {
    const dt = ms / 1000;
    this.reloj += dt;
    if (!this.b.pausa) {
      if (this.acto) this.ritmo = this.cuenta(dt);
      else if (this.vaDerecho()) {
        this.ritmo = Math.min(this.ritmo, 0.3);
        if (!this.cerca) this.acerca(this.b.e.bolas[0]?.x < 0 ? -1 : 1, 420);
      } else {
        this.ritmo = Math.min(1, this.ritmo + dt * 2.2);
        if (this.ufano && this.ufano < 2 && !this.cerca) this.acerca(1, 650);
        else if (this.cerca && !this.ufano && this.b.e.fin === null) this.aleja(380);
      }
      const k = this.b.corre(ms * this.ritmo);
      this.dibuja(k, dt);
      this.vuelan(dt);
    }
    this.cascajo.avanza(dt);
    this.polvo.avanza(dt);
    this.aros.avanza(dt);
    const hayTierra = this.tierra.pasa(ms);
    this.fiesta = Math.max(0, this.fiesta - dt);
    if (this.sombras > 0) {
      this.sombras--;
      this.e.renderer.shadowMap.needsUpdate = true;
    }
    this.avisa.cuadro();
    return !this.b.pausa || this.cascajo.activos || this.polvo.activas || this.aros.activas || hayTierra;
  }
  private dibuja(k: number, dt: number) {
    const e = this.b.e, van: { de: object; x: number; z: number }[] = [];
    this.bolas.forEach(({ g, sombra }, i) => {
      const b = e.bolas[i];
      g.visible = sombra.visible = !!b && b.m !== 2;
      if (!b || b.m === 2) return;
      let x = mezcla(b.ax, b.x, k), z = mezcla(b.az, b.z, k), y = R;
      if (b.m === 1) {
        const q = enRiel(mezcla(b.as, b.s, k));
        (x = q.x), (z = q.z), (y = q.y + 0.08);
      } else if (b.m === 3) z += e.carga * 0.34;
      // rueda sobre lo que avanzó
      const dx = x - g.position.x, dz = z - g.position.z, d = Math.hypot(dx, dz);
      if (d > 1e-4 && d < 2) g.quaternion.premultiply(Q2.setFromAxisAngle(EJE.set(dz / d, 0, -dx / d), d / R));
      const cae = Math.max(0, z - 8.85), a = this.acto;
      if (this.brinco > 0 && b.m === 0) y += Math.sin((1 - this.brinco) * Math.PI) * 0.45;
      g.position.set(x, y - cae * 1.5, z);
      // la que le dio a Goliat salta hasta su frente y vuelve a caer donde va de verdad
      if (a && b.i === a.id && a.t < CAIDA.atras + 0.35) {
        const ida = a.t < CAIDA.frente + 0.06, q = ida ? tramo(a.t, 0, CAIDA.frente) : tramo(a.t, CAIDA.frente + 0.06, CAIDA.atras + 0.35);
        if (ida) g.position.lerpVectors(a.de, a.a, q).setY(mezcla(a.de.y, a.a.y, q) + Math.sin(q * Math.PI) * 0.55);
        else g.position.set(mezcla(a.a.x, x, q), mezcla(a.a.y, R, q * q) + Math.sin(q * Math.PI) * 0.5, mezcla(a.a.z, z, q));
        if (ida && q < 1) this.polvo.pon(g.position.x, g.position.y, g.position.z, "#ffe6b8", { a: 0.62, b: 0.08, dura: 0.34, fuerza: 0.9 });
        sombra.visible = false;
        return;
      }
      sombra.position.set(x + 0.08, 0.02, z + 0.06);
      (sombra.material as MeshBasicMaterial).opacity = 1;
      sombra.scale.setScalar(1 + (y - R) * 0.5);
      if (cae) sombra.visible = false;
      if (b.m === 0 && e.fase === "juego") van.push({ de: b, x, z });
    });
    this.estelas.pinta(van, 0.16, "#ffe0b0", 0.42, 0.26);
    // las paletas, el tirador y la honda
    e.flips.forEach((f, i) => {
      const a = mezcla(f.aa, f.a, k);
      this.flips[i].rotation.y = i ? Math.PI + a : -a;
    });
    this.tirador.position.z = 7.93 + (e.bolas.some((b) => b.m === 3) ? e.carga : 0) * 0.34;
    this.girador.rotation.x = mezcla(e.giro.aa, e.giro.a, k) * Math.PI;
    // los golpes se apagan
    this.topes.forEach((t) => {
      t.golpe = Math.max(0, t.golpe - dt * 5);
      t.cinta.emissiveIntensity = 0.85 + Math.sin(this.reloj * 2.2 + t.g.position.x) * 0.15 + t.golpe * 3;
      t.g.scale.set(1 + t.golpe * 0.05, 1 - t.golpe * 0.13, 1 + t.golpe * 0.05);
      // la medalla del león, del oso o del arpa salta y da la vuelta, como una moneda
      if (t.medalla && t.salto > 0) {
        t.salto = Math.max(0, t.salto - dt * 2.3);
        const k = 1 - t.salto;
        t.medalla.position.y = 0.655 + 4 * k * (1 - k) * 0.95;
        t.medalla.rotation.x = suave(k) * Math.PI * 2;
        this.sombras = Math.max(this.sombras, 1);
      }
    });
    if (this.infla > 0) {
      this.infla = Math.max(0, this.infla - dt * 1.7);
      const q = this.infla * Math.sin(this.infla * 15) * 0.16;
      this.carpa.scale.set(1 + q, 1 - q * 1.2, 1 + q);
      this.sombras = Math.max(this.sombras, 1);
    }
    this.triangulos.forEach((t) => {
      t.golpe = Math.max(0, t.golpe - dt * 6);
      t.cinta.emissiveIntensity = 0.45 + t.golpe * 3.2;
    });
    // la armadura baja y sube
    let movio = false;
    this.armas.forEach((a, i) => {
      const va = e.blancos[i] ? -1.35 : 0;
      if (a.y === va) return;
      movio = true;
      a.y = va < a.y ? Math.max(va, a.y - dt * 7) : Math.min(va, a.y + dt * 3.2);
      a.g.position.y = a.y;
      a.g.visible = a.y > -1.3;
      if (!va) a.p.visible = true;
    });
    // el gigante: recostado de cara a quien juega. Al recibir la piedra se va un poco hacia atrás y cae «sobre su rostro» (1 Samuel 17:49)
    const u0 = this.vaiven, h = Math.min(dt, 0.033);
    u0.va += (-170 * u0.a - 9 * u0.va) * h;
    u0.vl += (-140 * u0.l - 7 * u0.vl) * h;
    u0.a += u0.va * h;
    u0.l += u0.vl * h;
    let baja: number, ladea = u0.l, sube = 0;
    if (this.acto) [baja, ladea] = seCae(this.acto.t);
    else {
      this.cae = e.tumbado > 0 ? 1 : Math.max(0, this.cae - dt * 1.1);
      baja = e.tumbado > 0 ? 1 : sale(this.cae);
    }
    // se acabaron las piedras: el gigante sigue en pie y da dos golpes en el suelo con su lanza. Dan ganas de volver a intentarlo
    if (this.ufano > 0) {
      const antes = this.ufano;
      this.ufano = Math.max(0, antes - dt);
      for (const en of [1.3, 0.72]) {
        const k = 1 - (this.ufano - en) / 0.4;
        if (k > 0 && k < 1) (sube = Math.sin(k ** 1.6 * Math.PI) * 0.34), (baja = -0.06 * Math.sin(k * Math.PI));
        if (antes > en && this.ufano <= en) {
          this.temblor = 0.6;
          this.tierra.echa(P.set(-0.5, 0.85, -2.6), { cuantas: 12, color: "#ecd6ae", radio: 0.3, fuerza: 1.8, sube: 0.5, tam: 0.7, ms: 700, anillo: true, denso: 0.6 });
          this.di("lanza");
        }
      }
    }
    const abierto = e.blancos.every(Boolean) && !e.tumbado, giro = mezcla(-0.7, 1.5, baja) + (this.acto ? 0 : u0.a);
    if (abierto && !this.e.quieto && !this.acto) ladea += Math.sin(this.reloj * 9) * 0.02;
    if (Math.abs(this.gigante.rotation.x - giro) + Math.abs(this.gigante.rotation.z - ladea) + Math.abs(sube) > 1e-4) movio = true;
    this.gigante.rotation.x = giro;
    this.gigante.rotation.z = ladea;
    this.gigante.position.set(-ladea * 0.5, 0.76 + sube + Math.max(0, baja) * 0.42, -3.28 - Math.max(0, baja) * 1.15);
    if (movio) this.sombras = Math.max(this.sombras, 2);
    if (this.rio) this.rio.offset.x -= dt * 0.55;
    // la luz que acompaña a la piedra y la que descubre al gigante
    const u = van[0];
    this.luces[0].intensity = mezcla(this.luces[0].intensity, u ? 6 : 0, Math.min(1, dt * 9));
    if (u) this.luces[0].position.set(u.x, 1.1, u.z);
    this.luces[1].intensity = mezcla(this.luces[1].intensity, this.acto || this.ufano ? 34 : abierto ? 26 + Math.sin(this.reloj * 8) * 10 : 7, Math.min(1, dt * 5));
    this.luces[1].position.set(0, 2.4, -2.1);
    // la mesa se apaga mientras Goliat cae, y se vuelve a encender con el golpe
    const oscuro = this.acto && this.acto.t < CAIDA.suelo ? 1 : this.ufano ? 0.95 : this.cerca && !this.acto ? 0.6 : 0;
    this.apagon += (oscuro - this.apagon) * Math.min(1, dt * (oscuro ? 7 : 16));
    this.e.sol.intensity = this.sol * (1 - this.apagon * 0.52);
    if (this.noche >= 0) {
      this.noche += dt;
      if (e.fase === "saque") (this.noche = -1), this.ola(CAMPO.calle, 7.6, undefined, 17);
    }
    for (const o of this.olas) {
      const ya = o.t >= 0;
      o.t += dt;
      if (!ya && o.t >= 0) this.aros.pon(o.x, 0.05, o.z, o.c ? `#${o.c.getHexString()}` : "#ffd9a0", { a: 1, b: 34, dura: 17 / o.v, fuerza: 0.5 * o.f });
    }
    this.olas = this.olas.filter((o) => o.t * o.v < 22);
    this.brinco = Math.max(0, this.brinco - dt * 2.6);
    if (this.temblor > 0) {
      this.temblor = Math.max(0, this.temblor - dt * 1.9);
      const f = this.temblor * this.temblor;
      this.e.empuja(f * (0.045 + 0.03 * Math.sin(this.reloj * 41)), f * 0.02 * Math.sin(this.reloj * 57));
    }
    this.alumbra(dt);
    if (this.tiembla > 0) {
      this.tiembla = Math.max(0, this.tiembla - dt * 2.4);
      const t = this.tiembla * 0.09;
      this.e.mundo.position.set((Math.random() - 0.5) * t, 0, (Math.random() - 0.5) * t);
    }
  }
  /** Qué luces van prendidas, y con cuánto. */
  private alumbra(dt: number) {
    const e = this.b.e, t = this.reloj, parpadea = Math.sin(t * 7) > 0 ? 1 : 0.12, abierto = e.blancos.every(Boolean) && !e.tumbado, vivas = e.piedras - (e.fase === "saque" || e.bolas.length ? 0 : 0);
    LAMPARAS.forEach((l, i) => {
      let v = 0;
      if (l.q === "piedra") v = l.i < vivas ? 0.75 : 0.03;
      else if (l.q === "luz") v = e.luces[l.i] ? 1 : 0.07;
      else if (l.q === "por") v = e.por >= l.i + 2 ? 1 : 0.06;
      else if (l.q === "arroyo") v = e.varias ? parpadea : l.i < e.arroyo ? 1 : l.i === e.arroyo ? 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 4)) : 0.08;
      else if (l.q === "campo") v = 0.15 + 0.6 * Math.max(0, Math.sin(t * 4 - l.i * 0.9));
      else if (l.q === "blanco") v = abierto ? (Math.floor(t * 9) % 5 === l.i ? 1 : 0.2) : e.blancos[l.i] ? 0.05 : 0.8;
      else if (l.q === "salva") v = e.salva > 0 && e.fase !== "cae" ? (e.salva < 180 ? parpadea : 0.95) : 0.04;
      else if (l.q === "fuerza") v = e.fase === "saque" || e.carga ? (l.i / 8 < e.carga - 0.02 ? 1 : 0.1 + 0.25 * Math.max(0, Math.sin(t * 5 - l.i * 0.8))) : 0.07;
      else v = 0.2 + 0.32 * Math.max(0, Math.sin(t * 1.7 - l.i * 0.55)) ** 3;
      if (this.fiesta > 0 && l.q !== "piedra" && l.q !== "salva") v = Math.max(v, (Math.floor(t * 14) + l.i) % 3 === 0 ? 1 : 0.1);
      // se apaga por tramos, de abajo hacia arriba, cuando se pierde la piedra
      if (this.noche >= 0 && l.q !== "piedra" && (9.4 - l.z) / 17 < this.noche) v *= 0.04;
      v *= 1 - this.apagon * 0.94;
      C.set(l.c);
      for (const o of this.olas) {
        if (o.t < 0) continue;
        const d = Math.hypot(l.x - o.x, l.z - o.z) - o.t * o.v, k = d > 0 ? 1 - d / 0.6 : 1 + d / 2.6;
        if (k <= 0) continue;
        v = Math.max(v, k * 1.25 * o.f);
        if (o.c) C.lerp(o.c, k * 0.8);
      }
      const p = (this.prende[i] += (v - this.prende[i]) * Math.min(1, dt * 18));
      this.focos.setColorAt(i, C2.copy(C).multiplyScalar(0.05 + p * 1.5));
      this.halos.setColorAt(i, C.multiplyScalar(p * p * 0.75));
    });
    this.focos.instanceColor!.needsUpdate = this.halos.instanceColor!.needsUpdate = true;
  }

  // ---------------------------------------------------------------- la mano
  /** 1 la paleta izquierda, 2 la derecha, 4 el tirador (mientras la piedra espera, cualquier toque tira). */
  mando(): number {
    let m = this.teclas & 3;
    for (const l of this.dedos.values()) m |= l;
    const espera = this.b.e.bolas.some((b) => b.m === 3 && !b.sola);
    if (espera && (this.dedos.size || this.teclas & 4)) m |= 4;
    return m;
  }
  tecla(bit: number, si: boolean) {
    this.teclas = si ? this.teclas | bit : this.teclas & ~bit;
  }
  baja(ev: PointerEvent) {
    const r = this.e.lienzo.getBoundingClientRect();
    this.dedos.set(ev.pointerId, ev.clientX - r.left < r.width / 2 ? 1 : 2);
  }
  arrastra() {}
  sube(ev: PointerEvent) {
    this.dedos.delete(ev.pointerId);
  }
  /** Al pausar no se queda nada apretado. */
  descansa() {
    this.dedos.clear();
    this.teclas = 0;
  }
  encuadra(o: Orillas, ms = 0) {
    this.o = o;
    this.lejos = this.e.resuelve(TODA, { alto: 70, giro: 0 }, o);
    if (!this.cerca) this.e.lleva(this.lejos, ms);
  }
  suelta() {
    this.e.alPaso = null;
    this.cascajo.suelta();
    this.polvo.suelta();
    this.aros.suelta();
    this.tierra.suelta();
    this.estelas.suelta();
    this.propios.forEach((p) => p.dispose());
    this.mat.suelta();
  }
}
