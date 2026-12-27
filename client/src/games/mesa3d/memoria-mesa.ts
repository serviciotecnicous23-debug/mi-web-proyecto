/** La memoria bíblica en 3D: las cartas de cuero verde con filo dorado sobre la mesa de roble, que se levantan y se voltean. */
import { CanvasTexture, Group, Mesh, MeshStandardMaterial, SRGBColorSpace, Shape, ShapeGeometry, Vector3, type BufferGeometry } from "three";
import { PAREJAS, type MemoriaVista } from "@shared/mesa/memoria";
import { t } from "../../idioma/contexto";
import { pintada } from "../templo/mesa/pintado";
import { colorDe } from "../templo/mesa/vida";
import { suave, type Escena, type Orillas } from "./escena";
import { losa, marco, reparte } from "./geometria";
import { discoTorneado } from "./fichas-mesas";
import { MesaTablero } from "./tablero3d";

const W = 0.9, H = 1.2, PASO_X = 1.03, PASO_Z = 1.34, GRUESO = 0.05;
type Carta = { obj: Group; frente: Mesh; ficha: Mesh | null; estado: "oculta" | "abierta" | "tomada"; cara: string };

/** Un rectángulo de esquinas redondas, con su foto de lado a lado. */
function lamina(w: number, h: number, r: number): BufferGeometry {
  const s = new Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new ShapeGeometry(s, 6), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + x) / w, (p.getY(i) + y) / h);
  return g;
}
const PX = [252, 336] as const;
function lienzo(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  [c.width, c.height] = PX;
  return [c, c.getContext("2d")!];
}
const textura = (c: HTMLCanvasElement) => {
  const x = new CanvasTexture(c);
  x.colorSpace = SRGBColorSpace;
  x.anisotropy = 4;
  return x;
};
/** El dorso: cuero verde repujado, con doble filo de oro y una lámpara al centro. */
function dorso(): CanvasTexture {
  const [c, x] = lienzo(), [w, h] = PX;
  const g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, h * 0.62);
  g.addColorStop(0, "#2f6a4b");
  g.addColorStop(1, "#17402b");
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    const k = (i * 0.61803) % 1, y = (i * 0.75487) % 1;
    x.fillStyle = i % 2 ? "rgba(0,0,0,.10)" : "rgba(190,240,205,.055)";
    x.beginPath();
    x.arc(k * w, y * h, 1 + (i % 5) * 0.42, 0, 7);
    x.fill();
  }
  x.strokeStyle = "#d9b060";
  x.lineWidth = 5;
  x.strokeRect(17, 17, w - 34, h - 34);
  x.lineWidth = 1.8;
  x.strokeRect(27, 27, w - 54, h - 54);
  x.save();
  x.translate(w / 2, h / 2 + 10);
  x.lineWidth = 4.5;
  x.lineCap = x.lineJoin = "round";
  // la lámpara de barro con su llama
  x.beginPath();
  x.moveTo(-46, 6);
  x.bezierCurveTo(-34, 44, 28, 44, 40, 14);
  x.bezierCurveTo(48, 10, 56, 2, 58, -6);
  x.bezierCurveTo(40, -2, 26, -4, 12, -4);
  x.bezierCurveTo(-10, -12, -32, -10, -46, 6);
  x.stroke();
  x.beginPath();
  x.moveTo(-44, 4);
  x.bezierCurveTo(-74, -10, -72, 30, -38, 22);
  x.stroke();
  x.fillStyle = "#e7c277";
  x.beginPath();
  x.moveTo(60, -10);
  x.bezierCurveTo(44, -26, 58, -40, 60, -62);
  x.bezierCurveTo(76, -40, 78, -22, 60, -10);
  x.fill();
  x.restore();
  return textura(c);
}
/** Parte un texto en renglones que quepan. */
function renglones(x: CanvasRenderingContext2D, texto: string, ancho: number): string[] {
  const r: string[] = [];
  for (const p of texto.split(/\s+/)) {
    const u = r.length ? `${r[r.length - 1]} ${p}` : p;
    if (r.length && x.measureText(u).width <= ancho) r[r.length - 1] = u;
    else r.push(p);
  }
  return r;
}
function cara(par: number, que: "figura" | "verso", alLlegar: () => void): CanvasTexture {
  const [c, x] = lienzo(), [w, h] = PX, p = PAREJAS[par], tx = textura(c);
  x.textAlign = "center";
  x.fillStyle = que === "figura" ? "#fbf3df" : "#f4e6c6";
  x.fillRect(0, 0, w, h);
  x.strokeStyle = "#c69a4c";
  x.lineWidth = 7;
  x.strokeRect(5, 5, w - 10, h - 10);
  if (que === "figura") {
    let tam = 34;
    const nombre = t(p.nombre).toUpperCase();
    do x.font = `900 ${--tam}px Georgia, serif`;
    while (x.measureText(nombre).width > w - 34 && tam > 14);
    x.fillStyle = "#3a2616";
    x.fillText(nombre, w / 2, h - 25);
    const im = new Image();
    im.onload = () => {
      const [a, b] = [w - 30, h - 76], k = Math.max(a / im.width, b / im.height);
      x.save();
      x.beginPath();
      x.rect(15, 15, a, b);
      x.clip();
      x.drawImage(im, 15 + (a - im.width * k) / 2, 15 + (b - im.height * k) / 2, im.width * k, im.height * k);
      x.restore();
      tx.needsUpdate = true;
      alLlegar();
    };
    im.src = pintada(`lo-${p.figura}`);
  } else {
    const i = p.verso.ref.lastIndexOf(" ");
    x.fillStyle = "#7a4a12";
    let tam = 38;
    const libro = t(p.verso.ref.slice(0, i));
    do x.font = `900 ${--tam}px Georgia, serif`;
    while (x.measureText(libro).width > w - 36 && tam > 16);
    x.fillText(libro, w / 2, 62);
    x.font = "900 44px Georgia, serif";
    x.fillText(p.verso.ref.slice(i + 1), w / 2, 110);
    x.fillStyle = "#33220f";
    x.font = "italic 700 19px Georgia, serif";
    renglones(x, t(p.verso.text), w - 44).slice(0, 8).forEach((r, k, l) => x.fillText(k === 7 && l.length === 8 ? `${r}…` : r, w / 2, 150 + k * 22));
  }
  return tx;
}

export class MesaMemoria extends MesaTablero {
  private cartas: Carta[] = [];
  private caras = new Map<string, MeshStandardMaterial>();
  private hoja = lamina(W - 0.03, H - 0.03, 0.06).rotateX(-Math.PI / 2);
  private cuerpo = losa(W, H, GRUESO, { esquina: 0.07, canto: 0.015, y: GRUESO / 2, fino: 3 });
  private cuero = new MeshStandardMaterial({ map: dorso(), roughness: 0.52, metalness: 0.08 });
  private vacia = new MeshStandardMaterial({ color: "#efe2c6", roughness: 0.6 });
  private disco = discoTorneado(0.42).scale(0.13, 0.13, 0.13);
  private forma = { c: 0, f: 0 };
  private tabla = new Group();

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 66, ancho: 52 };
    this.dedoPx = 80;
    this.fijo.add(this.tabla);
    (["roble", "nogal", "caliza"] as const).forEach((n) => this.m.tela(n));
  }
  protected puntos() {
    const x = (this.forma.c * PASO_X) / 2 + 0.38, z = (this.forma.f * PASO_Z) / 2 + 0.38;
    return [[-x, -z], [x, -z], [-x, z], [x, z]].map(([a, b]) => new Vector3(a, 0, b));
  }
  /** Reparte las cartas en las filas que las dejan más grandes en esta pantalla. */
  private reparte(o: Orillas) {
    const n = this.cartas.length;
    if (!n || this.e.alto < 10) return;
    const w = this.e.ancho - o.lados * 2, h = this.e.alto - o.arriba - o.abajo, k = Math.sin(((this.parado ? this.alturas.parado : this.alturas.ancho) * Math.PI) / 180);
    let mejor = { c: 6, f: Math.ceil(n / 6) }, tam = 0;
    for (let c = 3; c <= 12; c++) {
      const f = Math.ceil(n / c), s = Math.min(w / (c * PASO_X + 0.76), h / ((f * PASO_Z + 0.76) * k)) * (1 - 0.012 * (c * f - n));
      if (s > tam) [mejor, tam] = [{ c, f }, s];
    }
    if (mejor.c === this.forma.c && mejor.f === this.forma.f) return;
    this.forma = mejor;
    this.tabla.clear();
    const [a, b] = [mejor.c * PASO_X + 0.2, mejor.f * PASO_Z + 0.2];
    this.mete(reparte(losa(a, b, 0.3, { esquina: 0.12, canto: 0.02, y: 0 }), 5), this.m.de("roble", { tinte: "#b08a62", pulido: 0.4, barniz: 0.2 }), { en: this.tabla });
    this.mete(reparte(marco(a + 0.56, b + 0.56, [a, b], 0.68, { esquina: 0.24, canto: 0.07, y: 0.1 }), 5), this.m.de("nogal", { tinte: "#c9a07c", pulido: 0.5, barniz: 0.45 }), { sombra: true, en: this.tabla });
    this.tabla.add(this.mesaDePiedra(Math.hypot(a / 2 + 0.28, b / 2 + 0.28) + 0.75, -0.62, "#a39787"));
    this.cartas.forEach((q, i) => q.obj.position.copy(this.sitio(i)));
  }
  encuadra(o: Orillas, ms = 0) {
    const ancho = this.e.ancho, lados = this.parado ? o.lados : ancho >= 1100 ? 304 : this.e.alto < 600 ? ancho * 0.205 : o.lados;
    this.reparte({ ...o, lados });
    super.encuadra({ ...o, lados }, ms);
  }
  /** La pareja encontrada brilla un momento. */
  brilla(cartas: readonly number[]) {
    const luces = cartas.map((i) => this.marcaEn("luz", this.sitio(i), 2.1, -0.02));
    this.luego(1500, () => {
      luces.forEach((l) => l.removeFromParent());
      this.e.pide();
    });
  }
  private juego: number[] = [];
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (i: number) => {
    const { c, f } = this.forma, fila = Math.floor(i / c), en = fila === f - 1 ? this.cartas.length - fila * c : c;
    return new Vector3(((i % c) - (en - 1) / 2) * PASO_X, GRUESO / 2 + 0.004, (fila - (f - 1) / 2) * PASO_Z);
  };
  private material(par: number, que: "figura" | "verso") {
    const k = [par, que].join();
    let m = this.caras.get(k);
    if (!m) this.caras.set(k, (m = new MeshStandardMaterial({ map: cara(par, que, () => this.e.pide()), roughness: 0.55 })));
    return m;
  }
  private nueva(): Carta {
    const obj = new Group(), dentro = new Group();
    const cuerpo = new Mesh(this.cuerpo, this.m.metal("#d1a659", { pulido: 0.6 })), frente = new Mesh(this.hoja, this.vacia), atras = new Mesh(this.hoja, this.cuero);
    frente.position.y = GRUESO / 2 + 0.001;
    atras.rotation.z = Math.PI;
    atras.position.y = -GRUESO / 2 - 0.001;
    cuerpo.castShadow = true;
    frente.receiveShadow = atras.receiveShadow = true;
    dentro.add(cuerpo, frente, atras);
    dentro.rotation.z = Math.PI;
    obj.add(dentro);
    this.vivas.add(obj);
    return { obj, frente, ficha: null, estado: "oculta", cara: "" };
  }
  private voltea(q: Carta, arriba: boolean, ms: number, espera = 0) {
    const d = q.obj.children[0], de = d.rotation.z, a = arriba ? 0 : Math.PI;
    this.e.anima(ms, (k) => {
      d.rotation.z = de + (a - de) * suave(k);
      d.position.y = Math.sin(k * Math.PI) * 0.72;
    }, () => d.position.setY(0), espera);
  }
  pon(v: MemoriaVista) {
    this.e.apura();
    const nueva = this.cartas.length !== v.cartas.length;
    if (nueva) {
      this.vivas.clear();
      this.cartas = v.cartas.map(() => this.nueva());
      this.forma = { c: 0, f: 0 };
      this.encuadra(this.orillas);
    }
    v.cartas.forEach((c, i) => {
      const q = this.cartas[i];
      if (c.estado !== "oculta" && q.cara !== [c.par, c.cara].join()) {
        q.cara = [c.par, c.cara].join();
        q.frente.material = this.material(c.par, c.cara);
      }
      if (q.estado === c.estado) return;
      const antes = q.estado;
      q.estado = c.estado;
      if (c.estado === "oculta") {
        q.ficha?.removeFromParent();
        q.ficha = null;
        return this.voltea(q, false, 420);
      }
      if (antes === "oculta") this.voltea(q, true, nueva ? 0 : 430);
      if (c.estado === "tomada") {
        const y = q.obj.position.y;
        if (!nueva) this.e.anima(640, (k) => q.obj.position.setY(y + Math.sin(k * Math.PI) * 0.6), () => q.obj.position.setY(y), antes === "oculta" ? 430 : 0);
        if (v.puntos.length > 1 && c.de !== null) {
          q.ficha = new Mesh(this.disco, this.m.liso(colorDe(c.de), { pulido: 0.75, barniz: 1 }));
          q.ficha.position.set(W / 2 - 0.14, GRUESO / 2, -H / 2 + 0.14);
          q.ficha.castShadow = true;
          q.obj.add(q.ficha);
        }
      }
    });
    this.e.pide();
  }
  suelta() {
    super.suelta();
    for (const m of [...this.caras.values(), this.cuero, this.vacia]) {
      m.map?.dispose();
      m.dispose();
    }
  }
}
