/**
 * La mesa de la generala en 3D (pedido de Luis, 31-dic-2026): una bandeja de nogal forrada de un tejido, el cubilete de cuero que se
 * agita y suelta los dados, y el riel donde esperan los que se guardan. Los dados ruedan de verdad (generala-dados.ts); qué número sale
 * lo deciden las reglas. Lo que pasa se cuenta con los eventos de la partida, uno detrás de otro; si falta alguno, se acomoda todo de
 * una vez, sin animar.
 */
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, ConeGeometry, Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, Points, PointsMaterial, Quaternion,
  RepeatWrapping, SRGBColorSpace, SphereGeometry, Vector3, type Material, type Texture,
} from "three";
import { CATEGORIAS_GENERALA, puntosGenerala, type CatGenerala, type EvGenerala, type GeneralaVista } from "@shared/mesa/generala";
import { golpe, mesaSonido as suena, nota } from "../templo/mesa/mesa-sonido";
import { Dado } from "./dados";
import { mezcla, sale, suave, type Escena, type Orillas } from "./escena";
import { rueda, type Caja, type Rodada } from "./generala-dados";
import { contorno, cuenco, junta, oscurece, reparte, tabla, torno } from "./geometria";
import { redondel } from "./materiales";
import { MesaTablero } from "./tablero3d";

/** La pieza de nogal: el hueco del paño y, hacia quien juega, el riel con sus cinco nidos. El dado mide 1. */
const ANCHO = 8.1, HONDO = 8.9, CANTO = 0.5, PANO = { a: 3.7, b: 3.2, z: -0.96 }, RIEL = { y: 0.13, z: 3.34, paso: 1.44 };
const CAJA: Caja = { x0: -3.62, x1: 3.62, z0: -4.08, z1: 2.16, estorbo: { x: 2.42, z: -2.9, r: 1.12 } };
/** Adentro del cubilete se ven un poco más chicos: así caben los cinco. */
const DENTRO = 0.62;
const NADIE = [false, false, false, false, false], Y = new Vector3(0, 1, 0);
/** El medio del cubilete cuando descansa en su esquina, y cuando alguien lo tiene en la mano (uno, o quien está enfrente). */
const CASA = new Vector3(2.42, 1.12, -2.9), MIA = new Vector3(0.35, 2.75, 1.15), SUYA = new Vector3(-0.35, 2.75, -2.6);
const ALLA = new Vector3(-0.1, 0, -1).normalize(), ACA = new Vector3(0.1, 0, 1).normalize();
/** Dónde se ponen los dados que nadie vio caer (al abrir la mesa a media partida). */
const SUELTOS: [number, number, number][] = [[-2.55, -2.6, 0.3], [-0.6, -3, -0.35], [-1.75, -0.45, 0.8], [0.45, -0.95, 0.15], [2.3, 0.5, -0.5]];

type Ev = EvGenerala & { n: number };
/** Cómo va la partida hasta donde ya se contó. */
export type FotoG = Pick<GeneralaVista, "fase" | "turno" | "tiros" | "dados" | "guardados" | "planilla">;
export const fotoG = (v: GeneralaVista): FotoG => ({ fase: v.fase, turno: v.turno, tiros: v.tiros, dados: v.dados, guardados: v.guardados, planilla: v.planilla });
const avanza = (f: FotoG, e: EvGenerala): FotoG => {
  if (e.t === "turno") return { ...f, fase: "jugando", turno: e.a, tiros: 0, dados: [0, 0, 0, 0, 0], guardados: NADIE };
  if (e.t === "tiro") return { ...f, turno: e.a, tiros: e.tiro, dados: e.dados, guardados: e.quedan };
  if (e.t === "fin") return { ...f, fase: "fin" };
  const k = CATEGORIAS_GENERALA.indexOf(e.t === "anoto" ? e.cat : "generala"), x = e.t === "anoto" ? e.puntos : 50;
  return { ...f, planilla: f.planilla.map((l, a) => (a === e.a ? l.map((y, i) => (i === k ? (e.t === "anoto" ? x : (y ?? x)) : y)) : l)) };
};
/** La partida como estaba antes de la última anotación: así se abre la mesa del final en la ciudad. */
export function antesDeAcabar(v: GeneralaVista) {
  const t = v.eventos.map((x) => x.t), k = Math.max(t.lastIndexOf("anoto"), t.lastIndexOf("servida")), u = v.eventos[k];
  if (v.fase !== "fin" || (u?.t !== "anoto" && u?.t !== "servida")) return null;
  const casa = CATEGORIAS_GENERALA.indexOf(u.t === "anoto" ? u.cat : "generala");
  return { k, v: { ...v, fase: "jugando" as const, turno: u.a, planilla: v.planilla.map((l, a) => (a === u.a ? l.map((y, i) => (i === casa ? null : y)) : l)) } };
}
/** La jugada grande que acaba de salir, si todavía le sirve a quien tiró. */
const grande = (f: FotoG, a: number): CatGenerala | null => {
  const l = f.planilla[a], ya = (l[9] ?? 0) > 0;
  return (["generala", "doble", "poker", "full", "escalera"] as const).find((c) => l[CATEGORIAS_GENERALA.indexOf(c)] == null && puntosGenerala(c, f.dados, false, ya) > 0) ?? null;
};

// ---------------------------------------------------------------- los sonidos de esta mesa
const az = (a: number, b: number) => a + Math.random() * (b - a);
/** Un dado que pega adentro del cubilete: el hueso contra el hueso y el cuero que lo apaga. */
const cascabel = (f: number) => {
  golpe(0, 0.03, az(1700, 3000), 0.06 + 0.15 * f, 3);
  golpe(0.004, 0.05, az(260, 430), 0.05 + 0.13 * f, 1.3);
};
const posa = () => (golpe(0, 0.09, 230, 0.34, 1.2), golpe(0.012, 0.04, 820, 0.12, 2));
const ESCALA = [523, 587, 659, 784, 880, 1047, 1175, 1319];

// ---------------------------------------------------------------- el tejido y el cuero, pintados aquí
function lienzo(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}
const foto = (c: HTMLCanvasElement) => {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
/** El tapete tejido a mano: fondo azul de añil, orilla de barro con su greca y unos hilos dorados. */
function tejido(): Texture {
  const W = 1024, H = 720, [c, x] = lienzo(W, H);
  x.fillStyle = "#2b5468";
  x.fillRect(0, 0, W, H);
  const marco = (d: number, g: number, color: string) => {
    x.strokeStyle = color;
    x.lineWidth = g;
    x.strokeRect(d + g / 2, d + g / 2, W - 2 * d - g, H - 2 * d - g);
  };
  // rombos del mismo azul, apenas más claros: se ven de cerca y no estorban a los dados
  x.strokeStyle = "rgba(190,225,232,.085)";
  x.lineWidth = 3;
  for (let i = -8; i < 30; i++) {
    for (const s of [1, -1]) {
      x.beginPath();
      x.moveTo(i * 60, s > 0 ? 0 : H);
      x.lineTo(i * 60 + H, s > 0 ? H : 0);
      x.stroke();
    }
  }
  marco(0, 74, "#2b5468");
  marco(0, 14, "#e5d2a8");
  marco(14, 40, "#a8482c");
  marco(54, 5, "#e2b45a");
  marco(64, 3, "#e5d2a8");
  // la greca
  x.strokeStyle = "#f0dcb0";
  x.lineWidth = 5;
  x.lineJoin = "miter";
  const greca = (largo: number, pon: (a: number, b: number) => [number, number]) => {
    const n = Math.round(largo / 28);
    x.beginPath();
    for (let i = 0; i <= n; i++) x.lineTo(...pon(34 + (i / n) * largo, i % 2 ? 22 : 46));
    x.stroke();
  };
  greca(W - 68, (a, b) => [a, b]);
  greca(W - 68, (a, b) => [a, H - b]);
  greca(H - 68, (a, b) => [b, a]);
  greca(H - 68, (a, b) => [W - b, a]);
  // la trama: un hilo por encima y otro por debajo
  let n = 11;
  const azar = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < H; i += 3) (x.fillStyle = i % 6 ? `rgba(255,250,235,${0.02 + azar() * 0.05})` : `rgba(0,8,14,${0.05 + azar() * 0.09})`), x.fillRect(0, i, W, 1.6);
  for (let i = 0; i < W; i += 3) (x.fillStyle = i % 6 ? `rgba(255,250,235,${0.015 + azar() * 0.04})` : `rgba(0,8,14,${0.04 + azar() * 0.07})`), x.fillRect(i, 0, 1.6, H);
  return foto(c);
}
/** El cuero del cubilete: su grano, dos costuras y una rama de olivo repujada alrededor. */
function cuero(): Texture {
  const W = 1024, H = 384, [c, x] = lienzo(W, H);
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#9a5a30");
  g.addColorStop(0.5, "#86491f");
  g.addColorStop(1, "#693413");
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  let n = 23;
  const azar = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9000; i++) {
    x.fillStyle = i % 2 ? "rgba(255,214,160,.055)" : "rgba(36,12,2,.075)";
    x.beginPath();
    x.ellipse(azar() * W, azar() * H, 2 + azar() * 4, 1.5 + azar() * 3, azar() * 3, 0, 7);
    x.fill();
  }
  const costura = (y: number) => {
    x.fillStyle = "rgba(30,10,2,.55)";
    x.fillRect(0, y - 5, W, 10);
    for (let i = 0; i < W; i += 21) {
      x.fillStyle = "#f2dcae";
      x.beginPath();
      x.ellipse(i + 8, y, 7.5, 2.7, 0.1, 0, 7);
      x.fill();
    }
  };
  costura(34);
  costura(H - 30);
  // la rama: un tallo que ondula y sus hojas, hundidas y con el filo claro
  const tallo = (u: number) => H * 0.5 + Math.sin((u / W) * Math.PI * 8) * 20;
  const hoja = (px: number, py: number, a: number, tinta: string, d: number) => {
    x.save();
    x.translate(px + d, py + d);
    x.rotate(a);
    x.fillStyle = tinta;
    x.beginPath();
    x.moveTo(0, 0);
    x.quadraticCurveTo(24, -17, 50, 0);
    x.quadraticCurveTo(24, 17, 0, 0);
    x.fill();
    x.restore();
  };
  for (const [tinta, d] of [["rgba(28,9,1,.72)", -2], ["#e8b868", 1.5]] as const) {
    x.strokeStyle = tinta;
    x.lineWidth = 5;
    x.beginPath();
    for (let u = -10; u <= W + 10; u += 8) x.lineTo(u + d, tallo(u) + d);
    x.stroke();
    for (let u = 0; u < W; u += 42.66) for (const s of [1, -1]) hoja(u, tallo(u), s * 0.85 + Math.cos((u / W) * Math.PI * 8) * 0.4, tinta, d);
    x.fillStyle = tinta;
    for (let u = 21; u < W; u += 85.33) {
      x.beginPath();
      x.arc(u + d, tallo(u) - 26 + d, 8, 0, 7);
      x.fill();
    }
  }
  const t = foto(c);
  t.wrapS = RepeatWrapping;
  return t;
}
/** Una cinta plana entre dos contornos. */
function cinta(a: [number, number][], b: [number, number][], y: number): BufferGeometry {
  const v: number[] = [], n = a.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    for (const [x, z] of [a[i], a[j], b[i], a[j], b[j], b[i]]) v.push(x, y, z);
  }
  const g = new BufferGeometry(), p = new Float32Array(v), uy = (v[5] - v[2]) * (v[6] - v[0]) - (v[3] - v[0]) * (v[8] - v[2]);
  // de cara hacia arriba, vaya el contorno para donde vaya
  if (uy < 0) for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) [p[i + 3 + k], p[i + 6 + k]] = [p[i + 6 + k], p[i + 3 + k]];
  g.setAttribute("position", new BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}
/** Envuelve una foto alrededor de una pieza de torno: una vuelta entera, de abajo arriba. */
function envuelve(g: BufferGeometry, alto: number): BufferGeometry {
  const p = g.getAttribute("position"), uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    const u = [0, 1, 2].map((k) => Math.atan2(p.getX(i + k), p.getZ(i + k)) / (Math.PI * 2) + 0.5), alta = Math.max(...u);
    for (let k = 0; k < 3; k++) uv.set([alta - u[k] > 0.5 ? u[k] + 1 : u[k], p.getY(i + k) / alto], (i + k) * 2);
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  return g;
}

export class MesaGenerala extends MesaTablero {
  static readonly CUBILETE = 5;
  protected topes: { alto: [number, number]; giro: number } = { alto: [30, 84], giro: 60 };
  private dados: Dado[];
  /** Cómo hay que girar el dado para cada número (la cuenta la hace `Dado`). */
  private cara: Quaternion[];
  /** Dónde está cada dado: en el cubilete, en el paño o en el riel. */
  private en: ("cubilete" | "pano" | "riel")[] = Array(5).fill("cubilete");
  private nidos: (number | null)[] = Array(5).fill(null);
  private giros = [0, 0, 0, 0, 0];
  /** Dónde está (o adónde va) cada uno, y el número de su último movimiento: uno nuevo deja sin efecto al anterior. */
  private donde = Array.from({ length: 5 }, () => new Vector3());
  private vez = [0, 0, 0, 0, 0];

  private foto: FotoG | null = null;
  private vista: GeneralaVista | null = null;
  private cola: Ev[] = [];
  private visto = -1;
  private corre = false;
  private festejada: CatGenerala | null = null;
  /** Lo que se está guardando ahora (quien juega en este aparato lo va cambiando). */
  private guardados = NADIE;
  /** Empieza a verse algo que pasó. */
  alEmpezar: (ev: Ev, f: FotoG) => void = () => {};
  /** Ya se vio: los dados se quedaron quietos, los puntos se anotaron. */
  alPasar: (ev: Ev, f: FotoG, grande: CatGenerala | null) => void = () => {};
  alTerminar: (f: FotoG) => void = () => {};
  /** Se puso todo como está, sin contarlo: al llegar, o si se perdió algo. */
  alArmar: (fin: boolean) => void = () => {};
  private tanda = 0;

  // el cubilete se mueve con un resorte hacia donde tiene que estar; agitarlo le suma un temblor
  private cubilete = new Group();
  private cuerpo = new Group();
  private c = { p: CASA.clone(), v: new Vector3(), a: 0, va: 0, rumbo: ALLA.clone(), bate: 0, t: 0, son: 0, dibuja: 0 };
  private meta = { p: CASA.clone(), a: 0, k: 150 };
  private enMano = false;
  private agitando = 0;
  /** Cuándo terminan de entrar los dados al cubilete. */
  private listo = 0;
  private reloj = 0;
  private agarre: { id: number; x: number; y: number; t: number; vx: number; vz: number; d: Vector3; movido: boolean } | null = null;
  /** ¿Quien mira puede tomar el cubilete ahora? */
  puedeAgitar = false;
  alAgitar: () => void = () => {};
  /** Soltó el cubilete con el dedo: hacia dónde lo lanzó (o nada, si solo lo tocó). */
  alSoltar: () => void = () => {};
  private lance: { rumbo: Vector3; fuerza: number } | null = null;

  private tapado = 0;
  private cerca: Vector3[] | null = null;
  private propios: { dispose(): void }[] = [];
  private chispa = redondel("rgba(255,240,200,1)", "rgba(255,190,80,0)");
  private luz = new PointLight("#ffd48a", 0, 14, 1.4);

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 64, ancho: 54 };
    this.dedoPx = 34;
    const nogal = { tinte: "#b3a08c", pulido: 0.5, relieve: 0.3 }, madera = this.m.de("nogal", { ...nogal, barniz: 0.45 }), oscura = this.m.de("nogal", { ...nogal, tinte: "#9c8a77", sombras: true });
    const hueco = contorno(PANO.a, PANO.b, 11, 120), nido = contorno(0.645, 0.645, 5, 44), nidos = [0, 1, 2, 3, 4].map((i) => ({ x: (i - 2) * RIEL.paso, z: RIEL.z, borde: nido }));
    this.mete(reparte(tabla(ANCHO, HONDO, 0.9, [{ x: 0, z: PANO.z, borde: hueco }, ...nidos], { esquina: 0.62, canto: 0.085, y: CANTO }), 5), madera, { sombra: true });
    this.mete(reparte(cuenco(hueco, [[1, CANTO - 0.06], [0.998, 0.2], [0.994, -0.01]], 0.55), 5).translate(0, 0, PANO.z), oscura);
    // el tapete
    const tela = tejido(), lino = this.m.tela("lino");
    lino.repeat.set(5, 3.5);
    const pano = new MeshStandardMaterial({ map: tela, bumpMap: lino, bumpScale: 0.7, roughness: 0.94 });
    this.propios.push(tela, pano);
    this.mete(new PlaneGeometry(PANO.a * 2, PANO.b * 2).rotateX(-Math.PI / 2), pano).position.set(0, 0, PANO.z);
    // los nidos del riel, con su fondo de la misma lana
    const fondo = new MeshStandardMaterial({ color: "#5d2a1b", bumpMap: lino, bumpScale: 0.6, roughness: 0.95, vertexColors: true });
    this.propios.push(fondo);
    const pared = junta(...nidos.map((h) => cuenco(nido, [[1, CANTO - 0.06], [0.985, RIEL.y + 0.02], [0.96, RIEL.y]], 0.7).translate(h.x, 0, h.z)));
    this.mete(reparte(pared, 4), oscura);
    this.mete(reparte(junta(...nidos.map((h) => oscurece(new PlaneGeometry(1.27, 1.27).rotateX(-Math.PI / 2).translate(h.x, RIEL.y + 0.002, h.z), 1))), 2), fondo);
    // un hilo de latón alrededor del paño
    this.mete(cinta(contorno(PANO.a + 0.16, PANO.b + 0.16, 11, 120), contorno(PANO.a + 0.1, PANO.b + 0.1, 11, 120), CANTO + 0.004).translate(0, 0, PANO.z), this.m.metal("#d8ad5f", { pulido: 0.66, puro: 0.75 }));
    this.mesaDePiedra(12.5, -0.4).material = this.m.de("roble", { tinte: "#b98f62", pulido: 0.42, relieve: 0.35, barniz: 0.15 });
    this.sombraBajo(ANCHO, HONDO, -0.4);
    this.adornos();

    // el cubilete
    const piel = cuero(), forro = this.m.liso("#4a2614", { pulido: 0.16, sombras: true });
    const fuera = new MeshPhysicalMaterial({ map: piel, bumpMap: piel, bumpScale: 1.1, roughness: 0.52, clearcoat: 0.22, clearcoatRoughness: 0.45 });
    this.propios.push(piel, fuera);
    const quieta = (g: BufferGeometry, m: Material) => this.mete(g, m, { sombra: true, en: this.cuerpo });
    quieta(envuelve(torno([[0.0, 0], [0.84, 0], [0.9, 0.03], [0.925, 0.1], [0.965, 0.9], [1.04, 2.02]], 64), 2.04), fuera);
    quieta(torno([[1.03, 2.0], [1.085, 2.03], [1.1, 2.1], [1.07, 2.17], [1.0, 2.19], [0.945, 2.15], [0.93, 2.06]], 64), this.m.liso("#5b2c12", { pulido: 0.5, barniz: 0.3 }));
    const adentro = torno([[0.945, 2.1], [0.9, 1.5], [0.82, 0.5], [0.76, 0.32], [0, 0.3]], 56), col = adentro.getAttribute("position"), luz = new Float32Array(col.count * 3);
    for (let i = 0; i < col.count; i++) luz.fill(0.28 + 0.72 * (col.getY(i) / 2.1) ** 1.6, i * 3, i * 3 + 3);
    adentro.setAttribute("color", new BufferAttribute(luz, 3));
    quieta(adentro, forro);
    this.cuerpo.position.y = -1.12;
    this.cubilete.add(this.cuerpo);
    this.vivas.add(this.cubilete);

    this.dados = Array.from({ length: 5 }, () => new Dado(this.m, 1));
    this.cara = [1, 1, 2, 3, 4, 5, 6].map((v) => (this.dados[0].deja(v, new Vector3(), 0), this.dados[0].obj.quaternion.clone()));
    this.dados.forEach((_, i) => this.adentro(i));
    this.luz.position.set(0, 3.2, PANO.z);
    e.scene.add(this.luz);
    this.coloca();
  }
  /** Una mesa de casa: un cuenco de aceitunas y unas granadas. */
  private adornos() {
    const barro = this.m.de("caliza", { tinte: "#b3683e", pulido: 0.35, relieve: 0.35 }), dentro = this.m.liso("#6f3a20", { pulido: 0.3 });
    const plato = (x: number, z: number, s: number) => {
      const g = new Group();
      this.mete(reparte(torno([[0, 0], [0.55, 0], [0.62, 0.05], [1.05, 0.42], [1.24, 0.72], [1.22, 0.78], [1.14, 0.74]], 52), 1.6), barro, { sombra: true, en: g });
      this.mete(torno([[1.14, 0.74], [0.95, 0.44], [0.5, 0.2], [0, 0.16]], 52), dentro, { en: g });
      g.position.set(x, -0.4, z);
      g.scale.setScalar(s);
      this.fijo.add(g);
      return g;
    };
    const aceitunas = plato(-2.3, -7.1, 0.98), verdes = [this.m.liso("#6d7a35", { pulido: 0.62, barniz: 0.5 }), this.m.liso("#3a2a35", { pulido: 0.66, barniz: 0.6 })];
    const bolas: BufferGeometry[][] = [[], []];
    for (let i = 0; i < 34; i++) {
      const r = Math.sqrt((i % 17) / 17) * 0.86, a = i * 2.4, y = i < 17 ? 0.42 : 0.62;
      bolas[i % 3 ? 0 : 1].push(new SphereGeometry(0.17, 14, 10).scale(1, 0.92, 1.28).rotateY(i * 1.7).translate(Math.cos(a) * r * (i < 17 ? 1 : 0.72), y + (i % 4) * 0.03, Math.sin(a) * r * (i < 17 ? 1 : 0.72)));
    }
    bolas.forEach((b, i) => this.mete(junta(...b), verdes[i], { sombra: true, en: aceitunas }));
    // la granada: su corona seca arriba, recostada para que se vea
    const piel = this.m.de("marmol", { tinte: "#a83a2c", pulido: 0.5, relieve: 0.16, barniz: 0.35 }), seca = this.m.liso("#9a6a3c", { pulido: 0.2 });
    const granada = (x: number, z: number, s: number, giro: number) => {
      const g = new Group(), fruta = new Group(), puntas: BufferGeometry[] = [torno([[0.2, 0.5], [0.17, 0.64], [0.22, 0.74], [0.15, 0.7], [0.1, 0.6], [0, 0.58]], 24)];
      for (let i = 0; i < 6; i++) puntas.push(new ConeGeometry(0.1, 0.27, 4).scale(1, 1, 0.45).translate(0, 0.13, 0).rotateX(0.5).translate(0, 0.7, 0.17).rotateY((i / 6) * Math.PI * 2));
      this.mete(new SphereGeometry(0.62, 34, 26).scale(1, 0.93, 1), piel, { sombra: true, en: fruta });
      this.mete(junta(...puntas), seca, { sombra: true, en: fruta });
      fruta.rotation.set(0.75, giro, 0.2, "YXZ");
      g.add(fruta, this.pie(1.5, -0.57));
      g.position.set(x, -0.4 + 0.58 * s, z);
      g.scale.setScalar(s);
      this.fijo.add(g);
    };
    granada(1.55, -7.2, 1, 0.5);
    granada(2.95, -6.65, 0.92, -0.6);
    granada(-6.3, 2.7, 1.05, 0.9);
  }

  // ---------------------------------------------------------------- la cámara
  protected puntos() {
    if (this.cerca) return this.cerca;
    const x = ANCHO / 2, z = HONDO / 2, l = [[-x, -z], [x, -z], [-x, z], [x, z]].map(([a, b]) => new Vector3(a, CANTO, b));
    return [...l, new Vector3(CASA.x, 2.3, CASA.z - 0.9)];
  }
  /** Cuánto tapa la hoja de la planilla desde abajo: la mesa se acomoda para que los dados se sigan viendo. */
  tapa(px: number) {
    // si la hoja no deja sitio (teléfonos cortos), la mesa se queda como está: los dados también se ven en la hoja
    if (px && this.e.alto - this.base.arriba - px < 150) px = 0;
    if (this.tapado === px) return;
    this.tapado = px;
    this.cerca = px ? this.alto() : null;
    super.encuadra(this.libres, 480);
  }
  private base: Orillas = { arriba: 90, abajo: 90, lados: 8 };
  private get libres(): Orillas {
    // en pantalla grande, la gente va a la izquierda y la planilla a la derecha
    const { ancho, alto } = this.e, lados = ancho >= 1100 && alto > 600 ? Math.max(this.base.lados, Math.min(470, ancho * 0.272)) : this.base.lados;
    return { ...this.base, lados, abajo: Math.max(this.base.abajo, this.tapado) };
  }
  encuadra(o: Orillas, ms = 0) {
    this.base = o;
    super.encuadra(this.libres, ms);
  }
  /** Los dados a la vista, con un poco de aire. */
  private alrededor(aire = 0.9): Vector3[] {
    return this.dados.flatMap((_, i) => (this.en[i] === "cubilete" ? [] : [-1, 1].flatMap((a) => [-1, 1].map((b) => new Vector3(this.donde[i].x + a * aire, 0.5, this.donde[i].z + b * aire))))).concat(this.en.every((x) => x === "cubilete") ? [new Vector3(-3, 0, -3), new Vector3(3, 0, 3)] : []);
  }
  /** Con la hoja abierta: la bandeja de lado a lado, y de fondo solo hasta donde hay dados. */
  private alto(): Vector3[] {
    const z = this.alrededor(1.1).map((p) => p.z), x = ANCHO / 2;
    return [Math.min(...z), Math.max(...z)].flatMap((b) => [new Vector3(-x, 0.5, b), new Vector3(x, 0.5, b)]);
  }
  /** La cámara baja y se arrima a los dados un momento, y vuelve. */
  private acerca(ms: number, baja: number) {
    if (this.tapado || this.e.quieto) return;
    const l = this.alrededor(1), m = Math.max(...l.map((p) => Math.abs(p.x))) * 0.94;
    this.e.encuadra([...l.map((p) => p.setX(Math.max(-m, Math.min(m, p.x)))), new Vector3(-m, 0.5, l[0].z), new Vector3(m, 0.5, l[0].z)], { alto: (this.parado ? this.alturas.parado : this.alturas.ancho) - baja, giro: this.giro - baja * 0.35 }, this.libres, 560);
    this.luego(ms, () => {
      this.cerca = this.tapado ? this.alto() : null;
      super.encuadra(this.libres, 640);
    });
  }

  // ---------------------------------------------------------------- el cubilete
  /** Hacia dónde mira la boca. */
  private arriba = (a = this.c.a) => Y.clone().applyAxisAngle(new Vector3(this.c.rumbo.z, 0, -this.c.rumbo.x), a);
  private boca = () => this.c.p.clone().addScaledVector(this.arriba(), 1.2);
  private va(p: Vector3, a = 0, k = 150) {
    this.meta = { p: p.clone(), a, k };
    if (this.e.quieto) {
      this.c.p.copy(p);
      this.c.a = a;
      this.coloca();
      return this.e.pide();
    }
    this.e.alPaso = this.paso;
    this.e.pide();
  }
  private coloca() {
    const { p, a, rumbo, bate: b, t } = this.c, o = this.cubilete, vivo = this.enMano && !b ? 1 : 0;
    o.position.set(p.x + Math.sin(t * 31) * 0.24 * b, p.y + Math.abs(Math.sin(t * 25)) * 0.22 * b + Math.sin(t * 2.3) * 0.07 * vivo, p.z + Math.cos(t * 23) * 0.15 * b);
    o.quaternion.setFromAxisAngle(new Vector3(rumbo.z, 0, -rumbo.x), a + Math.sin(t * 27) * 0.15 * b + Math.sin(t * 1.9) * 0.05 * vivo);
    o.rotateZ(Math.cos(t * 31) * -0.22 * b + Math.sin(t * 2.7) * 0.06 * vivo);
  }
  private paso = (dt: number): boolean => {
    const c = this.c, m = this.meta, s0 = Math.min(0.06, dt / 1000), n = Math.max(1, Math.ceil(s0 / 0.011)), s = s0 / n, freno = 1.7 * Math.sqrt(m.k);
    this.reloj += dt;
    for (let i = 0; i < n; i++) {
      c.v.addScaledVector(m.p, m.k * s).addScaledVector(c.p, -m.k * s).multiplyScalar(1 - freno * s);
      c.p.addScaledVector(c.v, s);
      c.va = (c.va + (m.a - c.a) * m.k * s) * (1 - freno * s);
      c.a += c.va * s;
    }
    c.t += s0;
    c.bate += (this.agitando - c.bate) * Math.min(1, s0 * 15);
    if (this.agitando) {
      if ((c.son -= dt) < 0) {
        const llenos = this.cuerpo.children.length - 3;
        if (llenos) cascabel(Math.min(1, c.bate) * (this.yo === this.foto?.turno ? 1 : 0.45));
        c.son = az(70, 130) / (1 + llenos * 0.22 * c.bate);
      }
      // los dados brincan adentro
      this.dados.forEach(({ obj: o }, i) => {
        if (o.parent !== this.cuerpo) return;
        const q = this.lugarDentro(i);
        o.position.set(q.x + Math.sin(c.t * 29 + i * 2) * 0.16 * c.bate, q.y + Math.abs(Math.sin(c.t * 24 + i * 1.7)) * 0.5 * c.bate, q.z + Math.cos(c.t * 26 + i * 3) * 0.16 * c.bate);
        o.rotateX(s0 * 17 * c.bate).rotateZ(s0 * (11 + i * 2) * c.bate);
      });
    } else if (c.bate < 0.02) c.bate = 0;
    const lejos = c.p.distanceTo(m.p) + Math.abs(c.a - m.a) + c.v.length() * 0.1 + c.bate;
    if (lejos < 0.006) {
      c.p.copy(m.p);
      c.v.set(0, 0, 0);
      c.a = m.a;
      c.va = 0;
      if (!this.enMano) {
        this.e.alPaso = null;
        this.coloca();
        return true;
      }
      // esperando en la mano apenas respira: pocos cuadros, para cuidar la batería
      if ((c.dibuja += dt) < 42) return false;
      c.dibuja = 0;
    }
    this.coloca();
    return true;
  };
  /** Tres abajo y dos encima, según cuántos hay antes que él. */
  private lugarDentro = (i: number) => {
    const k = this.dados.filter((d, j) => j < i && d.obj.parent === this.cuerpo).length, a = k < 3 ? k * 2.094 + 0.6 : (k - 3) * Math.PI + 0.9, r = k < 3 ? 0.42 : 0.32;
    return new Vector3(Math.cos(a) * r, k < 3 ? 0.66 : 1.2, Math.sin(a) * r);
  };
  /** Mete un dado en el cubilete. */
  private adentro(i: number) {
    const o = this.dados[i].obj;
    this.vez[i]++;
    this.en[i] = "cubilete";
    this.nidos = this.nidos.map((x) => (x === i ? null : x));
    this.cuerpo.add(o);
    o.position.copy(this.lugarDentro(i));
    o.scale.setScalar(DENTRO);
    o.rotation.set(i * 1.3, i * 2.1, i * 0.7);
  }
  /** Los dados que no se guardan vuelven al cubilete. Devuelve cuánto tarda. */
  private recoge(cuales: number[], f = 1): number {
    let k = 0;
    for (const i of cuales) {
      if (this.en[i] === "cubilete") continue;
      const o = this.dados[i].obj, de = o.position.clone(), espera = k++ * 38 * f, mia = ++this.vez[i];
      this.nidos = this.nidos.map((x) => (x === i ? null : x));
      this.en[i] = "cubilete";
      this.e.anima(290 * f, (t) => {
        if (this.vez[i] !== mia) return;
        const b = this.boca(), s = suave(t);
        o.position.set(mezcla(de.x, b.x, s), mezcla(de.y, b.y, sale(t)) + Math.sin(t * Math.PI) * 1.15, mezcla(de.z, b.z, s));
        o.scale.setScalar(1 - (1 - DENTRO) * t * t);
        if (t < 1) o.rotateX(0.2).rotateZ(0.13);
      }, () => {
        if (this.vez[i] !== mia) return;
        this.adentro(i);
        cascabel(0.8);
      }, espera);
    }
    const ms = k && !this.e.quieto ? (290 + (k - 1) * 38) * f + 20 : 0;
    this.listo = Math.max(this.listo, this.reloj + ms);
    return ms;
  }
  /** Quien juega aprieta el botón o toma el cubilete: recoge los dados sueltos y empieza a agitar. */
  agita() {
    if (this.agitando) return;
    this.listo = Math.max(this.listo, this.reloj + (this.e.quieto ? 0 : 320));
    this.enMano = true;
    this.agitando = 1;
    this.c.son = 0;
    this.c.rumbo.copy(ALLA);
    if (!this.agarre) this.va(MIA, 0.12, 190);
    this.recoge([0, 1, 2, 3, 4].filter((i) => !this.guardados[i]));
  }
  /** No se pudo tirar (se acabó el tiempo, se cortó la señal): todo vuelve a como estaba. */
  deshace() {
    this.agitando = 0;
    this.agarre = null;
    this.e.apura();
    if (this.vista) this.arma(this.vista);
  }
  /** Inclina el cubilete y suelta los dados que le tocan, cada uno con su número. Devuelve cuánto tardan en quedarse quietos. */
  private lanza(ids: number[], dados: number[], mio: boolean, f: number): number {
    const c = this.c, l = (mio && this.lance) || { rumbo: mio ? ALLA : ACA, fuerza: az(6, 9) };
    this.lance = null;
    c.rumbo.copy(l.rumbo);
    c.bate *= 0.3;
    this.agitando = 0;
    this.enMano = false;
    const centro = new Vector3(Math.min(2.4, Math.max(-2.6, c.p.x)), 1.95, Math.min(1.15, Math.max(-2.9, c.p.z))), boca = centro.clone().addScaledVector(l.rumbo, 0.45);
    this.va(centro.clone().setY(2.35).addScaledVector(l.rumbo, 0.2), 2.05, 420);
    const r: Rodada = rueda({ n: ids.length, boca, rumbo: l.rumbo, fuerza: l.fuerza }, CAJA), ms = r.ms * f, antes = 75 * f;
    r.golpes.slice(0, 34).forEach((g) => {
      const t = (antes + g.t * f) / 1000, v = 0.05 + g.f * 0.3;
      if (g.que === "pano") golpe(t, 0.05, az(520, 880), v, 1.7);
      else if (g.que === "madera") golpe(t, 0.05, az(900, 1400), v * 1.15, 2.6);
      else golpe(t, 0.03, az(2300, 3300), v * 0.8, 4);
    });
    const mias = ids.map((i, k) => (this.donde[i].copy(r.dados[k].fin).setY(0), ++this.vez[i]));
    const S = ids.map((i, k) => r.dados[k].arriba.clone().multiply(this.cara[dados[i]])), q = new Quaternion(), p = new Vector3(), de: Vector3[] = [];
    this.e.anima(ms, (k) => {
      const x = k * (r.cuadros - 1), a = Math.min(r.cuadros - 2, Math.floor(x)), s = x - a;
      ids.forEach((i, j) => {
        const d = r.dados[j], o = this.dados[i].obj, t = k * r.ms - d.sale;
        if (t < 0 || this.vez[i] !== mias[j]) return;
        if (this.en[i] === "cubilete") {
          de[j] = o.getWorldPosition(new Vector3());
          this.en[i] = "pano";
          this.vivas.add(o);
        }
        o.position.fromArray(d.p, a * 3).lerp(p.fromArray(d.p, a * 3 + 3), s);
        o.quaternion.fromArray(d.q, a * 4).slerp(q.fromArray(d.q, a * 4 + 4), s).multiply(S[j]);
        // del cubilete al aire: crece a su tamaño mientras sale
        const fuera = Math.min(1, t / 95);
        o.scale.setScalar(mezcla(DENTRO, 1, fuera));
        if (fuera < 1 && de[j]) o.position.lerpVectors(de[j], p.copy(o.position), fuera);
      });
    }, () => ids.forEach((i, j) => {
      if (this.vez[i] !== mias[j]) return;
      const d = r.dados[j], o = this.dados[i].obj;
      this.en[i] = "pano";
      this.vivas.add(o);
      o.scale.setScalar(1);
      this.giros[i] = d.giro;
      this.dados[i].deja(dados[i], this.donde[i], d.giro);
    }), antes);
    this.luego(antes + 250 * f, () => this.aCasa());
    return this.e.quieto ? 0 : antes + ms + 20;
  }
  private aCasa() {
    if (this.agitando) return;
    this.va(CASA, 0, 130);
    this.luego(330, posa);
  }

  // ---------------------------------------------------------------- guardar
  private enNido = (k: number) => new Vector3((k - 2) * RIEL.paso, RIEL.y, RIEL.z);
  /** Un sitio libre del paño, lejos de los otros dados. */
  private libre(i: number): Vector3 {
    const otros = this.donde.filter((_, k) => k !== i && this.en[k] === "pano"), b = CAJA.estorbo!;
    let mejor = new Vector3(0, 0, -1), d0 = -1;
    for (let k = 0; k < 80; k++) {
      const p = new Vector3(-2.8 + (k % 10) * 0.62, 0, -3.2 + Math.floor(k / 10) * 0.64);
      if (Math.hypot(p.x - b.x, p.z - b.z) < b.r + 0.8) continue;
      const d = Math.min(3, ...otros.map((o) => Math.hypot(o.x - p.x, o.z - p.z))) - Math.hypot(p.x, p.z + 0.9) * 0.04;
      if (d > d0) [mejor, d0] = [p, d];
    }
    return mejor;
  }
  /** Salta de un sitio a otro dando una vuelta entera, y cae con su mismo número (`crece`: sale con el tamaño que tenía en el cubilete). */
  private brinca(i: number, v: number, a: Vector3, giro: number, { ms = 360, sube = 1.5, espera = 0, crece = false, fin = undefined as (() => void) | undefined } = {}) {
    const o = this.dados[i].obj, d = this.dados[i], q = new Quaternion(), eje = new Vector3(), mia = ++this.vez[i];
    this.donde[i].copy(a);
    let de: Vector3 | null = null, q0 = new Quaternion(), q1 = new Quaternion();
    this.e.anima(ms, (k) => {
      if (this.vez[i] !== mia) return;
      if (!de) {
        de = o.position.clone();
        q0 = o.quaternion.clone();
        q1 = new Quaternion().setFromAxisAngle(Y, giro).multiply(this.cara[v]);
        eje.set(a.z - de.z, 0, de.x - a.x);
        if (eje.lengthSq() < 0.01) eje.set(1, 0, 0);
        eje.normalize();
      }
      const s = suave(k);
      o.position.set(mezcla(de.x, a.x, s), mezcla(de.y, a.y + 0.5, s) + Math.sin(k * Math.PI) * sube, mezcla(de.z, a.z, s));
      o.quaternion.setFromAxisAngle(eje, s * Math.PI * 2).multiply(q.slerpQuaternions(q0, q1, s));
      // se aplasta un poquito al caer
      const r = k > 0.86 ? Math.sin(((k - 0.86) / 0.14) * Math.PI) * 0.11 : 0, t = crece ? mezcla(DENTRO, 1, Math.min(1, k * 2.4)) : 1;
      o.scale.set((1 + r * 0.6) * t, (1 - r) * t, (1 + r * 0.6) * t);
    }, () => {
      if (this.vez[i] !== mia) return;
      o.scale.setScalar(1);
      this.giros[i] = giro;
      d.deja(v, this.donde[i], giro);
      fin?.();
    }, espera);
  }
  /** Cambia los que se guardan: los nuevos saltan al riel y los que se sueltan vuelven al paño. Devuelve cuánto tarda. */
  guarda(quedan: boolean[], dados = this.foto?.dados ?? [], f = 1): number {
    let k = 0;
    this.guardados = quedan;
    // los iguales, juntos: se acomodan por número
    const orden = [0, 1, 2, 3, 4].sort((a, b) => dados[a] - dados[b] || a - b);
    for (const i of orden) {
      const esta = this.en[i] === "riel";
      if (quedan[i] === esta || !dados[i]) continue;
      const espera = k++ * 55 * f;
      if (quedan[i]) {
        const nido = this.nidos.indexOf(null);
        if (this.en[i] === "cubilete") this.sale(i);
        this.nidos[nido] = i;
        this.en[i] = "riel";
        const s = nido;
        this.brinca(i, dados[i], this.enNido(nido), 0, { ms: 340 * f, espera, fin: () => (suena.ficha(), nota(ESCALA[s], 0, 0.16, "triangle", 0.09)) });
      } else {
        this.nidos = this.nidos.map((x) => (x === i ? null : x));
        const a = this.libre(i);
        this.en[i] = "pano";
        this.brinca(i, dados[i], a, az(-0.6, 0.6), { ms: 320 * f, espera, fin: () => golpe(0, 0.05, 640, 0.24, 1.8) });
      }
    }
    return k ? (340 + (k - 1) * 55) * f : 0;
  }
  /** Saca un dado del cubilete sin lanzarlo (se iba a tirar y al final se guardó). */
  private sale(i: number) {
    const o = this.dados[i].obj, p = o.getWorldPosition(new Vector3());
    this.vivas.add(o);
    o.position.copy(p);
    o.scale.setScalar(1);
    this.en[i] = "pano";
  }

  // ---------------------------------------------------------------- contar lo que pasa
  private yo: number | null = null;
  /**
   * Llegó la partida: lo que falta por contar se pone en fila; la primera vez (o si se perdió algo), se arma como está.
   * `contar`: se abre con la partida ya terminada, a ver los últimos puntos y cómo ganó (en la ciudad).
   */
  pon(v: GeneralaVista, contar = false) {
    const ult = v.eventos[v.eventos.length - 1]?.n ?? 0, sigue = this.visto + this.cola.length, antes = contar && !this.foto ? antesDeAcabar(v) : null;
    this.vista = v;
    this.yo = v.yo;
    if (antes) {
      this.arma(antes.v);
      this.visto = v.eventos[antes.k].n - 1;
      this.cola = v.eventos.slice(antes.k);
      return this.cuenta();
    }
    if (!this.foto || ult < this.visto || (ult > sigue && !v.eventos.some((x) => x.n === sigue + 1))) return this.arma(v);
    this.cola.push(...v.eventos.filter((x) => x.n > sigue));
    if (this.cola.length > 9 || document.hidden) return this.arma(v);
    if (!this.corre) this.cuenta();
  }
  private arma(v: GeneralaVista) {
    // lo que iba a medias ya no cuenta
    this.cola = [];
    this.tanda++;
    this.e.apura();
    this.corre = this.cuentaFinal = false;
    this.agarre = null;
    this.agitando = 0;
    this.c.bate = 0;
    this.visto = v.eventos[v.eventos.length - 1]?.n ?? 0;
    this.foto = fotoG(v);
    this.guardados = v.tiros ? v.guardados : NADIE;
    this.nidos = Array(5).fill(null);
    this.dados.forEach((d, i) => {
      if (!v.dados[i]) return this.adentro(i);
      const nido = this.guardados[i] ? this.nidos.indexOf(null) : -1;
      if (nido >= 0) this.nidos[nido] = i;
      this.en[i] = nido >= 0 ? "riel" : "pano";
      this.vivas.add(d.obj);
      d.obj.scale.setScalar(1);
      const [x, z, g] = SUELTOS[i];
      this.vez[i]++;
      d.deja(v.dados[i], this.donde[i].copy(nido >= 0 ? this.enNido(nido) : new Vector3(x, 0, z)), (this.giros[i] = nido >= 0 ? 0 : g));
    });
    this.reposa();
    this.alArmar(v.fase === "fin");
    this.alTerminar(this.foto);
    this.e.pide();
  }
  /** El cubilete, donde le toca: en la mano de quien va a tirar, o en su esquina. */
  private reposa() {
    const f = this.foto!, tira = f.fase === "jugando" && f.tiros === 0, mio = f.turno === this.yo;
    if (this.agitando && mio) return;
    this.enMano = tira;
    this.agitando = 0;
    this.c.rumbo.copy(mio ? ALLA : ACA);
    this.va(tira ? (mio ? MIA : SUYA) : CASA, tira ? 0.16 : 0);
  }
  /** Espera y sigue. Con «reducir movimiento» no hay nada que esperar, salvo lo que se lee (`lee`). */
  private pausa(ms: number, fn: () => void, lee = false) {
    const t = this.tanda, v = this.e.anima(1, () => {}, () => t === this.tanda && fn(), ms);
    if (this.e.quieto && lee) v.espera = Math.min(ms * 1.5, 1200);
  }
  private cuenta() {
    const ev = this.cola.shift();
    if (!ev) {
      this.corre = false;
      this.foto = fotoG(this.vista!);
      return this.alTerminar(this.foto);
    }
    this.corre = true;
    this.visto = ev.n;
    this.foto = avanza(this.foto!, ev);
    this.muestra(ev, () => this.cuenta());
  }
  private muestra(ev: Ev, sigue: () => void) {
    const f = this.foto!, mio = "a" in ev && ev.a === this.yo, tiros = this.cola.filter((x) => x.t === "tiro").length;
    this.alEmpezar(ev, f);
    if (ev.t === "turno") {
      this.festejada = null;
      this.guardados = NADIE;
      const ms = this.recoge([0, 1, 2, 3, 4], tiros ? 0.6 : 1);
      this.reposa();
      this.alPasar(ev, f, null);
      // a quien le toca no se le hace esperar
      return mio ? sigue() : this.pausa(Math.max(ms, 120), sigue, true);
    }
    if (ev.t === "tiro") {
      // si vienen más tiros en la fila (se acabó el reloj, llegó tarde la señal), va más rápido; la servida gana en el acto: también
      const servida = this.cola.some((x) => x.t === "servida"), k = tiros > 1 ? 0.45 : tiros || servida ? 0.62 : 1, ids = ev.quedan.flatMap((g, i) => (g ? [] : [i])), cae = () => {
        // lo mismo que ya se celebró en el tiro anterior no se repite
        const sale = grande(f, ev.a), jugada = sale === this.festejada ? null : sale;
        this.festejada = sale;
        this.alPasar(ev, f, jugada);
        if (jugada) this.celebra(jugada);
        else if (mio) this.saluda(f.dados);
        if (mio) sigue();
        else this.pausa(this.e.quieto ? 900 : 130 * k, sigue, true);
      };
      let antes = this.guarda(ev.quedan, f.dados.map((d, i) => (ev.quedan[i] ? d : 0)), k);
      const agitaba = this.agitando > 0;
      if (mio && !agitaba) this.c.rumbo.copy(ALLA);
      else if (!mio) this.c.rumbo.copy(ACA);
      if (!agitaba || !mio) this.va(mio ? MIA : SUYA, 0.14, 210);
      this.enMano = true;
      antes = Math.max(antes, this.recoge(ids, k));
      if (!this.e.quieto) this.agitando = Math.max(this.agitando, mio ? 1 : 0.85);
      // quien ya venía agitando no espera: solo lo justo para que los dados alcancen a entrar
      const pide = mio && agitaba ? Math.max(antes, this.listo - this.reloj) : antes + (mio ? 260 : 230 * k);
      return this.pausa(Math.max(1, servida ? Math.min(140, pide) : pide), () => this.pausa(this.lanza(ids, f.dados, mio, k), cae));
    }
    if (ev.t === "anoto") {
      const bueno = ev.puntos >= 20;
      this.alPasar(ev, f, null);
      return this.pausa(mio ? 620 : bueno ? 1050 : 720, sigue, true);
    }
    if (ev.t === "servida") {
      this.alPasar(ev, f, "generala");
      return this.pausa(1200, sigue, true);
    }
    this.alPasar(ev, f, null);
    sigue();
    if (ev.t === "fin") this.remata();
  }

  // ---------------------------------------------------------------- cómo acaba
  /** ¿Se está viendo todavía cómo acabó? (el resultado espera) */
  cuentaFinal = false;
  /** Se levantó el cubilete y los dados cayeron en fila: se dice quién ganó; y más tarde, cuando ya se vio, `alAcabar`. */
  alDestapar: () => void = () => {};
  alAcabar: () => void = () => {};
  /** Los cinco al cubilete, una última sacudida, y cae boca abajo; un silencio, se levanta y los dados saltan en fila. */
  private remata() {
    this.cuentaFinal = true;
    const acaba = () => this.cuentaFinal && ((this.cuentaFinal = false), this.alAcabar()), servida = this.vista!.servida !== null;
    if (this.e.quieto || servida) {
      // la generala servida ya se celebró: no hace falta nada más
      if (!servida) this.alDestapar();
      return this.e.quieto ? void setTimeout(acaba, 1600) : this.luego(1700, acaba);
    }
    const caras = this.foto!.dados.map((d) => d || 6), Z = PANO.z + 0.3, fila = (k: number) => new Vector3((k - 2) * 1.34, 0, Z), cuadro = [-1, 1].flatMap((s) => [new Vector3(s * 3.5, 0, Z + 1.6), new Vector3(s * 3.3, 2.5, Z - 1)]);
    this.foto = { ...this.foto!, dados: caras };
    // si los últimos puntos son de quien mira, primero se cierra su hoja
    let vez = 0;
    const cuando = () => (this.tapado && vez++ < 14 ? this.luego(240, cuando) : this.luego(vez ? 420 : 560, empieza)), empieza = () => {
      this.cerca = cuadro;
      this.e.encuadra(cuadro, { alto: this.parado ? 52 : 42, giro: this.giro }, this.libres, 1000);
      this.c.rumbo.copy(ACA);
      this.enMano = true;
      this.va(new Vector3(0, 2.7, Z), 0.14, 150);
      const entran = this.recoge([0, 1, 2, 3, 4], 1.3);
      this.agitando = 1.1;
      const voltea = entran + 760, cae = voltea + 340, abre = cae + 800;
      this.luego(voltea, () => {
        this.agitando = 0;
        this.c.bate *= 0.3;
        this.va(new Vector3(0, 4, Z), Math.PI, 170);
        golpe(0, 0.3, 700, 0.12, 0.7);
      });
      this.luego(cae, () => this.va(new Vector3(0, 1.07, Z), Math.PI, 620));
      this.luego(cae + 110, () => {
        // boca abajo contra el paño: se siente
        golpe(0, 0.18, 130, 0.6, 0.8);
        golpe(0.01, 0.06, 480, 0.3, 1.6);
        this.e.anima(260, (k) => this.e.empuja(Math.sin(k * Math.PI) * 0.045, 0));
        for (let i = 0; i < 8; i++) this.chispas(new Vector3(Math.cos(i * 0.785) * 1.15, 0.12, Z + Math.sin(i * 0.785) * 1.15), "#e9c98e", 0, 5);
      });
      this.luego(abre, () => {
        this.va(new Vector3(0, 4.4, Z - 0.6), Math.PI, 300);
        this.luego(330, () => ((this.enMano = false), this.c.rumbo.copy(ALLA), this.aCasa()));
        [0, 1, 2, 3, 4].sort((a, b) => caras[a] - caras[b] || a - b).forEach((i, k) => {
          const o = this.dados[i].obj;
          this.sale(i);
          o.scale.setScalar(DENTRO);
          o.position.set((k < 3 ? k - 1 : k - 3.5) * 0.64, k < 3 ? 0.31 : 0.93, Z + (k % 2) * 0.1);
          this.brinca(i, caras[i], fila(k), 0, { ms: 640, sube: 2.5, espera: 40 + k * 85, crece: true, fin: () => {
            nota(ESCALA[k + 2], 0, 0.4, "triangle", 0.15);
            golpe(0, 0.05, 620, 0.26, 1.8);
            this.chispas(fila(k).setY(0.5), k % 2 ? "#ffe2a0" : "#ffb648", 0, 16);
          } });
        });
        this.e.anima(2600, (k) => (this.luz.intensity = Math.sin(Math.min(1, k * 2) * Math.PI * 0.5) * (1 - k) * 85), () => (this.luz.intensity = 0), 260);
        this.luego(1060, () => this.alDestapar());
        this.luego(1500, () => this.saltan([0, 1, 2, 3, 4].sort((a, b) => caras[a] - caras[b] || a - b), 0.95, 80, true));
        this.luego(3300, acaba);
        this.luego(3500, () => {
          this.cerca = null;
          super.encuadra(this.libres, 1100);
        });
      });
    };
    cuando();
  }
  /** Un toque mientras se ve el final: que salga ya el resultado. */
  apuraFinal() {
    for (let i = 0; i < 12 && this.cuentaFinal; i++) this.e.apura();
    // el cubilete no tiene prisa: si iba de camino, se pone ya en su sitio para no pasar por encima de los dados
    this.c.p.copy(this.meta.p);
    this.c.v.set(0, 0, 0);
    this.c.a = this.meta.a;
    this.c.va = this.c.bate = this.agitando = 0;
    this.coloca();
    this.e.pide();
  }

  // ---------------------------------------------------------------- lo bueno
  /** Los iguales dan un saltito, para que se vea de un vistazo lo que salió. */
  private saluda(dados: number[]) {
    const veces = (v: number) => dados.filter((d) => d === v).length, v = [6, 5, 4, 3, 2, 1].reduce((m, x) => (veces(x) > veces(m) ? x : m), 6);
    if (veces(v) > 2) this.saltan(dados.flatMap((d, i) => (d === v ? [i] : [])), 0.45, 55);
  }
  private saltan(ids: number[], alto: number, cada: number, chispas = false) {
    ids.forEach((i, k) => {
      const a = this.donde[i].clone(), v = this.foto!.dados[i];
      this.brinca(i, v, a, this.giros[i], { ms: chispas ? 430 : 260, sube: alto, espera: k * cada, fin: () => {
        nota(ESCALA[k + (chispas ? 2 : 0)], 0, 0.3, "triangle", chispas ? 0.15 : 0.07);
        golpe(0, 0.04, 700, 0.16, 2);
        if (chispas) this.chispas(a.clone().setY(0.6), k % 2 ? "#ffe2a0" : "#ffb648", 0, 18);
      } });
    });
  }
  private celebra(que: CatGenerala) {
    const dados = this.foto!.dados, todos = [0, 1, 2, 3, 4].sort((a, b) => dados[a] - dados[b]);
    const de = dados.find((x) => dados.filter((y) => y === x).length >= 4), ids = que === "poker" ? todos.filter((i) => dados[i] === de) : todos, mucho = que === "generala" || que === "doble";
    this.saltan(ids, mucho ? 2.1 : 1.15, mucho ? 110 : 85, true);
    this.acerca(mucho ? 1800 : 1000, mucho ? 22 : 13);
    this.e.anima(mucho ? 2200 : 1100, (k) => (this.luz.intensity = Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * (1 - k) * (mucho ? 90 : 42)), () => (this.luz.intensity = 0));
    if (!mucho) return;
    for (let r = 0; r < 3; r++) this.luego(480 + r * 330, () => {
      if (!this.foto?.dados[0]) return;
      for (let i = 0; i < 4; i++) this.chispas(new Vector3(Math.cos(i * 1.57 + r) * 2.4, 0.4, PANO.z + Math.sin(i * 1.57 + r) * 1.7), ["#ffd45e", "#ff9d3c", "#fff1c2", "#ffb648"][i], i * 40, 26);
    });
  }
  /** Un puñado de chispas que saltan y caen. */
  private chispas(en: Vector3, color: string, espera = 0, n = 24) {
    if (this.e.quieto) return;
    const g = new BufferGeometry(), v = new Float32Array(n * 3), vel = Array.from({ length: n }, () => [(Math.random() - 0.5) * 4, 2.2 + Math.random() * 3.4, (Math.random() - 0.5) * 4]);
    g.setAttribute("position", new BufferAttribute(v, 3));
    const m = new PointsMaterial({ map: this.chispa, color, size: 0.5, transparent: true, depthWrite: false, blending: AdditiveBlending }), o = new Points(g, m);
    o.frustumCulled = false;
    o.visible = false;
    this.e.scene.add(o);
    this.e.anima(860, (k) => {
      o.visible = true;
      const t = k * 0.86;
      vel.forEach(([a, b, c], i) => v.set([en.x + a * t, en.y + b * t - 5 * t * t, en.z + c * t], i * 3));
      g.getAttribute("position").needsUpdate = true;
      m.opacity = 1 - k * k;
    }, () => {
      o.removeFromParent();
      g.dispose();
      m.dispose();
    }, espera);
  }
  /** Dónde se ven los dados, en píxeles del lienzo (de ahí salen los puntos que vuelan a la planilla). */
  centro(): { x: number; y: number } {
    const l = this.donde.filter((_, i) => this.en[i] !== "cubilete");
    return this.e.proyecta(l.length ? l.reduce((s, d) => s.add(d), new Vector3()).divideScalar(l.length) : new Vector3(0, 0.5, PANO.z));
  }

  // ---------------------------------------------------------------- los dedos
  sitios = () => [0, 1, 2, 3, 4];
  sitio = (i: number) => this.donde[i].clone().setY(this.donde[i].y + 0.6);
  /** Los que se pueden guardar brillan un poco por debajo; los del riel llevan su aro. */
  marca(si: boolean) {
    this.borraMarcas();
    if (!si) return;
    this.donde.forEach((p, i) => {
      if (this.en[i] === "riel") this.marcaEn("luz", p.clone().setY(CANTO), 2, 0.012);
      else if (this.en[i] === "pano") this.marcaEn("luz", p, 1.9, 0.008);
    });
  }
  baja(ev: PointerEvent) {
    // un dado junto al cubilete gana: tomar el cubilete recogería los sueltos
    if (this.agarre || !this.puedeAgitar || this.apunta(ev.clientX, ev.clientY, this.sirve) !== null || !this.e.toca(ev.clientX, ev.clientY, [this.cuerpo])) return super.baja(ev);
    const p = this.e.enMesa(ev.clientX, ev.clientY, 2.2);
    this.agarre = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, t: performance.now(), vx: 0, vz: 0, d: this.c.p.clone().sub(p), movido: false };
    this.alAgitar();
  }
  arrastra(ev: PointerEvent) {
    const g = this.agarre;
    if (!g || g.id !== ev.pointerId) return super.arrastra(ev);
    const ya = performance.now(), dt = Math.max(1, ya - g.t) / 1000, a = this.e.enMesa(g.x, g.y, 2.2), b = this.e.enMesa(ev.clientX, ev.clientY, 2.2);
    if (Math.hypot(ev.clientX - g.x, ev.clientY - g.y) < 2 && !g.movido) return;
    g.movido = true;
    // la velocidad del dedo dice qué tan fuerte se agita y hacia dónde salen
    const s = Math.min(1, dt * 14);
    g.vx = mezcla(g.vx, (b.x - a.x) / dt, s);
    g.vz = mezcla(g.vz, (b.z - a.z) / dt, s);
    [g.x, g.y, g.t] = [ev.clientX, ev.clientY, ya];
    this.agitando = Math.min(1.35, 0.35 + Math.hypot(g.vx, g.vz) * 0.06);
    const p = b.add(g.d);
    this.va(new Vector3(Math.min(3.1, Math.max(-3.1, p.x)), 2.75, Math.min(2.8, Math.max(-3.4, p.z))), 0.1, 420);
  }
  sube(ev: PointerEvent) {
    const g = this.agarre;
    if (!g || g.id !== ev.pointerId) return super.sube(ev);
    this.agarre = null;
    const v = Math.hypot(g.vx, g.vz);
    this.lance = g.movido && v > 4 && performance.now() - g.t < 90 ? { rumbo: new Vector3(g.vx / v, 0, g.vz / v), fuerza: Math.min(13, 5.5 + v * 0.22) } : null;
    this.alSoltar();
  }

  suelta() {
    super.suelta();
    this.e.alPaso = null;
    this.chispa.dispose();
    this.propios.forEach((x) => x.dispose());
  }
}
