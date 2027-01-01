/**
 * La mesa de «Jubileo» en 3D (docs/jubileo.md): un tablero con las pinturas de cada lugar, la ciudad con el templo en el centro y,
 * de fichas, personas que caminan casilla por casilla con la túnica de su color. Las casas se levantan en el bancal, por dentro
 * de cada lugar. Las pinturas y los nombres quedan siempre derechos, en los cuatro lados. Aquí solo se dibuja: lo que pasa lo
 * cuentan los eventos de la partida, uno detrás de otro.
 */
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, ConeGeometry, CylinderGeometry, DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, Points,
  PointsMaterial, SRGBColorSpace, SphereGeometry, TorusGeometry, Vector3,
} from "three";
import { CARCEL, CASILLAS, GRUPOS, VUELTA } from "@shared/mesa/jubileo-tablero";
import { MS_J, type EvJubileo, type VistaJubileo } from "@shared/mesa/jubileo";
import { Caminante, moldeCaminante } from "./caminante";
import type { NombreGente } from "../templo/three/gente";
import { mesaSonido as suena } from "../templo/mesa/mesa-sonido";
import { Dado } from "./dados";
import { mezcla, sale, suave, type Escena, type Orillas } from "./escena";
import { junta, losa, marco, mueve, oscurece, pinta, reparte } from "./geometria";
import { redondel } from "./materiales";
import { MesaTablero } from "./tablero3d";
import { avanzaFoto, fotoDe, type Foto } from "./jubileo-foto";

/** Medidas: la esquina, la mitad del tablero (nueve casillas de 1 por lado) y el bancal de las casas. */
const K = 1.7, H = K + 4.5, BANCAL = 0.56, ALTO = 0.06;
export const COLORES_J = ["#e2a32b", "#2f7fd0", "#c8413b", "#3f9a5a", "#8a56b8", "#e07fa5"] as const;
export const FICHAS_J: NombreGente[] = ["aprendiz", "mujer1", "hombre1", "moza", "levita", "anciana"];
const ARTE = "/arte-juegos/v1/jubileo/";

const ladoDe = (c: number) => Math.floor(c / 10) % 4;
const esEsquina = (c: number) => c % 10 === 0;
/** El centro de una casilla (con `adentro`, corrido hacia el centro del tablero). Se empieza abajo a la izquierda y se va hacia la derecha. */
export function centro(c: number, adentro = 0): Vector3 {
  const k = c % 10, o = H - K / 2 - adentro, a = k === 0 ? -(H - K / 2) : -H + K + k - 0.5;
  return [new Vector3(a, ALTO, o), new Vector3(o, ALTO, -a), new Vector3(-a, ALTO, -o), new Vector3(-o, ALTO, a)][ladoDe(c)];
}
/** El ancho y el fondo de una casilla. */
const medida = (c: number): [number, number] => (esEsquina(c) ? [K, K] : ladoDe(c) % 2 ? [K, 1] : [1, K]);
/** Dónde se para cada uno cuando comparten la casilla. */
const JUNTOS: [number, number][][] = [
  [[0, 0]], [[-0.23, 0.02], [0.23, 0.02]], [[-0.23, 0.22], [0.23, 0.22], [0, -0.24]], [[-0.23, 0.24], [0.23, 0.24], [-0.23, -0.24], [0.23, -0.24]],
  [[-0.23, 0.42], [0.23, 0.42], [-0.23, 0], [0.23, 0], [0, -0.42]], [[-0.23, 0.42], [0.23, 0.42], [-0.23, 0], [0.23, 0], [-0.23, -0.42], [0.23, -0.42]],
];

export type Pintor = { nombre: (c: number) => string; precio: (c: number) => string; letra: string };

export class MesaJubileo extends MesaTablero {
  static readonly DADOS = 100;
  protected alturas = { parado: 56, ancho: 47 };
  protected dedoPx = 26;
  protected topes: { alto: [number, number]; giro: number } = { alto: [26, 84], giro: 180 };
  private gente: Caminante[] = [];
  private casas: Group[] = [];
  private velos: Mesh[] = [];
  /** El listón de la orilla, con el color de quien tiene el lugar. */
  private listones: Mesh[] = [];
  private altar: Mesh;
  private lamparas: { llama: Mesh; luz: number }[] = [];
  private fuego: PointLight;
  private monton: Mesh;
  private dados: Dado[];
  private foto: Foto | null = null;
  private cola: (EvJubileo & { n: number })[] = [];
  private visto = -1;
  private vista: VistaJubileo | null = null;
  private corriendo = false;
  /** A quién acompaña la cámara. */
  private sigo: Caminante | null = null;
  private reloj = 0;
  private antes = 0;
  /** Cada cosa que pasa, cuando le toca verse, con la foto de cómo queda la partida. */
  alPasar: (ev: EvJubileo, f: Foto) => void = () => {};
  alTerminar: (ev: number) => void = () => {};
  /** ¿Se queda quieto hasta que alguien lo cierre? (la tarjeta de quien juega en este teléfono). */
  espera: (ev: EvJubileo) => boolean = () => false;
  /** ¿La cámara acompaña a esta persona? */
  sigueA: (a: number) => boolean = () => true;
  private sigueLuego: (() => void) | null = null;
  private lienzo = document.createElement("canvas");
  private tablero: CanvasTexture;
  private arte = new Image();
  private chispa = redondel("rgba(255,240,200,1)", "rgba(255,190,80,0)");

  constructor(e: Escena, n: number, readonly pintor: Pintor) {
    super(e);
    const m = this.m, piedra = m.de("caliza", { tinte: "#eadcc0", pulido: 0.3, relieve: 0.55, sombras: true });
    // la luz pareja que necesitan las personas (sus pinturas no brillan)
    e.scene.add(new HemisphereLight("#fff4df", "#6b5138", 1.1));
    this.mesaDePiedra(9.8, -0.62);
    this.sombraBajo(13.4, 13.4, -0.62);
    this.mete(reparte(losa(13.3, 13.3, 0.56, { esquina: 0.55, canto: 0.1, y: -0.6 }), 5), m.de("nogal", { pulido: 0.55, barniz: 0.35 }), { sombra: true });
    this.mete(reparte(marco(13.3, 13.3, [12.5, 12.5], 0.16, { esquina: 0.55, canto: 0.05, y: -0.04 }), 5, { veta: "z" }), m.de("nogal", { tinte: "#c9a680", pulido: 0.6, barniz: 0.4 }), { sombra: true });
    // las casillas: una losa por lugar, con su pintura y su nombre en el idioma de cada quien
    this.lienzo.width = this.lienzo.height = devicePixelRatio > 1.4 && ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) >= 4 ? 3072 : 2048;
    this.tablero = new CanvasTexture(this.lienzo);
    this.tablero.colorSpace = SRGBColorSpace;
    this.tablero.anisotropy = 8;
    const losas = junta(...CASILLAS.map((_, c) => {
      const p = centro(c), [w, d] = medida(c);
      return mueve(losa(w - 0.035, d - 0.035, 0.08, { esquina: 0.05, canto: 0.018, y: ALTO - 0.08 }), p.x, 0, p.z);
    }));
    const pos = losas.getAttribute("position"), uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) uv.set([(pos.getX(i) + H) / (2 * H), 1 - (pos.getZ(i) + H) / (2 * H)], i * 2);
    losas.setAttribute("uv", new BufferAttribute(uv, 2));
    this.mete(losas, new MeshStandardMaterial({ map: this.tablero, roughness: 0.5, envMapIntensity: 0.8 }), { sombra: true });
    this.dibuja();
    this.arte.onload = () => (this.dibuja(), this.e.pide());
    this.arte.src = `${ARTE}tablero.webp`;
    // el bancal donde se levantan las casas, y la tierra de adentro
    const b = H - K;
    this.mete(reparte(marco(b * 2, b * 2, [(b - BANCAL) * 2, (b - BANCAL) * 2], 0.1, { esquina: 0.05, canto: 0.03, y: 0 }), 3), m.de("caliza", { tinte: "#d9c39a", pulido: 0.25, relieve: 0.6 }), { sombra: true });
    this.mete(reparte(losa((b - BANCAL) * 2, (b - BANCAL) * 2, 0.05, { esquina: 0.05, canto: 0.02 }), 4), m.de("travertino", { tinte: "#cdb083", pulido: 0.2, relieve: 0.9 }));
    this.mete(junta(ciudad(), esquinas()), piedra, { sombra: true });
    this.mete(oros(), m.metal("#e9b949", { pulido: 0.72, sombras: true, puro: 0.85 }), { sombra: true });
    this.mete(verdes(), m.liso("#ffffff", { pulido: 0.1, sombras: true }), { sombra: true });
    this.mete(reja(), m.metal("#6d6a68", { pulido: 0.5, puro: 0.8 }), { sombra: true });
    // lo que hay para espigar: un montón de monedas que crece
    this.monton = this.mete(monton(), m.metal("#f0c04a", { pulido: 0.7, puro: 0.85 }), { sombra: true, en: this.vivas });
    this.monton.position.copy(centro(20)).add(new Vector3(0.42, 0, 0.36));
    // las siete lámparas del jubileo, delante del muro
    const arcilla = m.liso("#b06a3a", { pulido: 0.4 }), poste = m.de("caliza", { tinte: "#d9c39a", pulido: 0.25 });
    const llama = new SphereGeometry(0.085, 12, 10).scale(0.8, 1.75, 0.8);
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.72, z = 1.72;
      this.mete(mueve(new CylinderGeometry(0.15, 0.08, 0.11, 18), x, 0.62, z), arcilla, { sombra: true });
      this.mete(mueve(new CylinderGeometry(0.08, 0.13, 0.52, 14), x, 0.31, z), poste, { sombra: true });
      const f = this.mete(llama, new MeshBasicMaterial({ color: "#ffd27a" }), { en: this.vivas });
      f.position.set(x, 0.8, z);
      f.scale.setScalar(0.001);
      this.lamparas.push({ llama: f, luz: 0 });
    }
    this.fuego = new PointLight("#ffb35a", 0, 7, 1.5);
    this.fuego.position.set(0, 1.4, 2.5);
    e.scene.add(this.fuego);
    // los velos de lo empeñado, y el lugar de las casas
    const velo = new MeshBasicMaterial({ color: "#140d08", transparent: true, opacity: 0.66, depthWrite: false });
    this.altar = this.mete(llama, new MeshBasicMaterial({ color: "#ff8a2b" }), { en: this.vivas });
    this.altar.position.set(0, 0.7, -1.05);
    CASILLAS.forEach((_, c) => {
      const g = new Group();
      g.position.copy(centro(c, K / 2 + BANCAL / 2)).setY(0.1);
      g.rotation.y = (ladoDe(c) * Math.PI) / 2;
      this.vivas.add(g);
      this.casas.push(g);
      const [w, d] = medida(c), v = new Mesh(new PlaneGeometry(w - 0.04, d - 0.04).rotateX(-Math.PI / 2), velo);
      v.position.copy(centro(c)).setY(ALTO + 0.004);
      v.visible = false;
      this.fijo.add(v);
      this.velos.push(v);
      const t = new Mesh(new BoxGeometry(0.9, 0.07, 0.13), m.liso("#ffffff", { pulido: 0.45 }));
      // en el marco de madera, junto a la casilla: así no tapa el nombre
      t.position.copy(centro(c, -K / 2 - 0.13)).setY(0.15);
      t.rotation.y = (ladoDe(c) * Math.PI) / 2;
      t.visible = false;
      t.castShadow = true;
      this.fijo.add(t);
      this.listones.push(t);
    });
    const molde = moldeCaminante();
    for (let a = 0; a < n; a++) {
      const p = new Caminante(FICHAS_J[a % FICHAS_J.length], COLORES_J[a % COLORES_J.length], molde, this.pie(0.85, 0.008), () => this.e.pide());
      this.vivas.add(p.obj);
      this.gente.push(p);
    }
    this.dados = [0, 1].map(() => new Dado(m, 0.66));
    this.dados.forEach((d, i) => (d.deja(i ? 3 : 5, new Vector3(-0.5 + i, 0.05, 3), 0.4 - i * 0.7), this.vivas.add(d.obj)));
    e.alPaso = this.paso;
  }
  /** Cuando ya bajaron las piedras y la pintura del tablero. */
  listas = () => Promise.all([this.m.listas(), this.arte.decode().catch(() => {})]);

  // ---------------------------------------------------------------- el lienzo de las casillas
  private dibuja() {
    const x = this.lienzo.getContext("2d")!, S = 2048 / (H * 2), hay = this.arte.complete && this.arte.naturalWidth > 0, letra = this.pintor.letra;
    x.setTransform(this.lienzo.width / 2048, 0, 0, this.lienzo.width / 2048, 0, 0);
    x.fillStyle = "#3a2a1c";
    x.fillRect(0, 0, 2048, 2048);
    const parte = (s: string, w: number, px: number) => {
      x.font = `800 ${px}px ${letra}`;
      const r: string[] = [];
      for (const p of s.split(" ")) {
        const y = r.length ? `${r[r.length - 1]} ${p}` : p;
        if (r.length && x.measureText(y).width <= w) r[r.length - 1] = y;
        else r.push(p);
      }
      return r;
    };
    CASILLAS.forEach((k, c) => {
      const p = centro(c), l = ladoDe(c), q = esEsquina(c), [mw, md] = medida(c), w = mw * S, d = md * S, x0 = (p.x + H) * S - w / 2, y0 = (p.z + H) * S - d / 2;
      x.save();
      x.beginPath();
      x.rect(x0, y0, w, d);
      x.clip();
      // la franja de su color, del lado de adentro, y el letrero abajo: claro en las tierras, de color en lo demás
      const color = k.t === "tierra" ? GRUPOS[k.g].color : null, f = color ? 0.31 * S : 0;
      const nombre = this.pintor.nombre(c), pie = this.pintor.precio(c), tx = l % 2 ? (l === 1 ? f : 0) : 0, tw = w - (l % 2 ? f : 0);
      let px = q ? 36 : l % 2 ? 29 : 27, r = parte(nombre, tw - 14, px);
      while (px > 14 && (r.length > (q || l % 2 ? 2 : 3) || r.some((y) => x.measureText(y).width > tw - 12))) r = parte(nombre, tw - 12, --px);
      const alto = r.length * px * 1.02 + (pie ? 25 : 0) + 13, y1 = y0 + d - (l === 2 ? f : 0) - alto, arriba = y0 + (l === 0 ? f : 0);
      const letrero = color || q ? "#fbf0d9" : k.t === "camino" ? "#5d4f42" : k.t === "estanque" ? "#17747a" : k.t === "carta" ? (k.m === "providencia" ? "#5b3d92" : "#9a4027") : "#8a611d";
      if (hay) {
        // en la hoja del tablero hay dos cortes por lugar: parado (los lados de abajo y arriba) y acostado
        const [cx, cy, cw, ch] = q ? [(c / 10) * 300, 0, 300, 300] : l % 2 ? [(c % 10) * 300 - 300, 300 + Math.floor(l / 2) * 180, 300, 180] : [(c % 10) * 180 - 180, 660 + (l / 2) * 300, 180, 300];
        const vw = tw, vh = y1 - arriba + 3, e = Math.max(vw / cw, vh / ch);
        x.filter = "brightness(1.16) saturate(1.14)";
        x.drawImage(this.arte, cx + (cw - vw / e) / 2, cy + (ch - vh / e) * 0.42, vw / e, vh / e, x0 + tx, arriba, vw, vh);
        x.filter = "none";
      } else {
        x.fillStyle = "#cdb083";
        x.fillRect(x0, y0, w, d);
      }
      if (color) {
        x.fillStyle = color;
        const [fx, fy, fw, fh] = [[x0, y0, w, f], [x0, y0, f, d], [x0, y0 + d - f, w, f], [x0 + w - f, y0, f, d]][l];
        x.fillRect(fx, fy, fw, fh);
        x.fillStyle = "#00000040";
        if (l % 2) x.fillRect(l === 1 ? fx + fw - 4 : fx, fy, 4, fh);
        else x.fillRect(fx, l ? fy : fy + fh - 4, fw, 4);
      }
      // el nombre y el precio, siempre derechos
      const claro = letrero === "#fbf0d9";
      x.fillStyle = letrero;
      x.fillRect(x0 + tx, y1, tw, alto);
      x.fillStyle = claro ? "#c9a25e" : "#ffffff55";
      x.fillRect(x0 + tx, y1, tw, 3);
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillStyle = claro ? "#2f1c0c" : "#fffaf0";
      x.font = `800 ${px}px ${letra}`;
      r.forEach((y, i) => x.fillText(y, x0 + tx + tw / 2, y1 + 8 + (i + 0.5) * px * 1.02));
      if (pie) {
        x.font = `800 23px ${letra}`;
        x.fillStyle = claro ? "#8a4f12" : "#ffe3a3";
        x.fillText(pie, x0 + tx + tw / 2, y1 + alto - 16);
      }
      x.restore();
    });
    this.tablero.needsUpdate = true;
  }

  // ---------------------------------------------------------------- la cámara
  protected puntos() {
    return [new Vector3(-6.5, 0, 6.5), new Vector3(6.5, 0, 6.5), new Vector3(-6.4, 0.4, -6.4), new Vector3(6.4, 0.4, -6.4)];
  }
  /** Lo que se ve alrededor de quien camina. */
  private cerca(p: Caminante) {
    const { x, z } = p.rig, a = 2.5, cx = Math.max(-3.9, Math.min(3.9, x)), cz = Math.max(-4, Math.min(4.3, z));
    return [new Vector3(cx - a, 0, cz - a), new Vector3(cx + a, 0, cz - a), new Vector3(cx - a, 0, cz + a), new Vector3(cx + a, 0, cz + a)];
  }
  encuadra(o: Orillas, ms = 0) {
    this.orillas = o;
    if (!this.sigo) super.encuadra(o, ms);
    else this.e.pide();
  }
  entera(ms = 900) {
    if (!this.sigo) return;
    this.sigo = null;
    super.encuadra(this.orillas, ms);
  }
  *sitios() {
    yield MesaJubileo.DADOS;
    for (let c = 0; c < VUELTA; c++) yield c;
  }
  sitio(c: number) {
    return c === MesaJubileo.DADOS ? new Vector3(0, 0.3, 3) : centro(c);
  }

  // ---------------------------------------------------------------- lo que se ve de la partida
  /** Dónde se para `a` en esa casilla, con los demás que están ahí. */
  private lugar(a: number, c: number, f = this.foto!): Vector3 {
    const preso = f.preso[a] > 0 && c === CARCEL, ahi = f.pos.flatMap((p, b) => (b === a || (p === c && !f.fuera[b] && f.preso[b] > 0 === preso) ? [b] : [])), [x, z] = JUNTOS[Math.min(6, ahi.length) - 1][ahi.indexOf(a)];
    const v = centro(c);
    if (c === CARCEL) return v.add(preso ? new Vector3(-0.3 + x * 0.7, 0, -0.32 + z * 0.7) : new Vector3(0.56, 0, 0.56 - ahi.indexOf(a) * 0.42));
    if (c === 0) v.z += 0.35;
    return v.add(ladoDe(c) % 2 && !esEsquina(c) ? new Vector3(z, 0, x) : new Vector3(x, 0, z));
  }
  private quietos(ms = 320) {
    const f = this.foto!;
    this.gente.forEach((p, a) => {
      if (f.fuera[a] || p.rig.moving) return;
      const q = this.lugar(a, f.pos[a]), { x, z } = p.rig;
      if (Math.hypot(q.x - x, q.z - z) < 0.02) return;
      this.e.anima(ms, (k) => (Object.assign(p.rig, { x: mezcla(x, q.x, suave(k)), z: mezcla(z, q.z, suave(k)) }), p.mira()));
    });
  }
  private coloca() {
    const f = this.foto!;
    this.gente.forEach((p, a) => {
      const q = this.lugar(a, f.pos[a]);
      Object.assign(p.rig, { x: q.x, y: ALTO, z: q.z, yaw: 0, moving: 0, pose: "idle" });
      p.obj.visible = !f.fuera[a];
      p.mira();
    });
  }
  /** Las casas y la bandera de un lugar (con `nueva`, lo último cae del cielo y rebota). */
  private viste(c: number, nueva: "casa" | "bandera" | null = null) {
    const f = this.foto!, n = f.casas[c], g = this.casas[c], due = f.dueno[c], piedra = this.m.liso("#ffffff", { pulido: 0.3, sombras: true });
    g.clear();
    this.velos[c].visible = f.empeno[c] > 0;
    this.listones[c].visible = due !== null;
    if (due !== null) {
      this.listones[c].material = this.m.liso(COLORES_J[due], { pulido: 0.45 });
      const b = new Mesh(BANDERA(due), piedra);
      b.position.set(n ? -0.43 : 0, 0, n ? -0.16 : 0);
      b.scale.setScalar(f.empeno[c] ? 0.7 : n ? 1 : 1.3);
      // las banderas miran siempre hacia quien juega
      b.rotation.y = (-ladoDe(c) * Math.PI) / 2;
      g.add(b);
    }
    if (n === 5) g.add(new Mesh(PALACIO(), piedra));
    else if (n) {
      const cae = nueva === "casa" ? 1 : 0;
      if (n - cae) g.add(new Mesh(CASITAS(n - cae, n), piedra));
      if (cae) g.add(new Mesh(CASITAS(1, n, n - 1), piedra));
    }
    g.children.forEach((o) => (o.castShadow = o.receiveShadow = true));
    const ultima = nueva === "bandera" ? g.children[0] : g.children[g.children.length - 1];
    if (nueva && ultima) {
      const y = ultima.position.y, s = ultima.scale.x;
      this.e.anima(560, (k) => {
        ultima.position.y = y + (1 - sale(Math.min(1, k * 1.35))) * 1.7;
        const r = k > 0.62 ? Math.sin(((k - 0.62) / 0.38) * Math.PI) * 0.22 : 0;
        ultima.scale.set(s * (1 + r), s * (1 - r), s * (1 + r));
      });
      this.chispas(this.casas[c].position, due === null ? "#ffe2a0" : COLORES_J[due], 380);
    }
    this.e.pide();
  }
  /** Un puñado de chispas que saltan y caen. */
  private chispas(en: Vector3, color: string, espera = 0, n = 26) {
    if (this.e.quieto) return;
    const g = new BufferGeometry(), v = new Float32Array(n * 3), vel = Array.from({ length: n }, () => [(Math.random() - 0.5) * 2.6, 1.6 + Math.random() * 2.1, (Math.random() - 0.5) * 2.6]);
    g.setAttribute("position", new BufferAttribute(v, 3));
    const m = new PointsMaterial({ map: this.chispa, color, size: 0.24, transparent: true, depthWrite: false, blending: AdditiveBlending }), o = new Points(g, m), p = en.clone();
    o.frustumCulled = false;
    o.visible = false;
    this.e.scene.add(o);
    this.e.anima(900, (k) => {
      o.visible = true;
      const t = k * 0.9;
      vel.forEach(([a, b, c], i) => v.set([p.x + a * t, p.y + 0.15 + b * t - 3.4 * t * t, p.z + c * t], i * 3));
      g.getAttribute("position").needsUpdate = true;
      m.opacity = 1 - k * k;
    }, () => {
      o.removeFromParent();
      g.dispose();
      m.dispose();
    }, espera);
  }
  /** Una bandada que sale del templo y se va por el cielo. */
  private palomas() {
    if (this.e.quieto) return;
    const blanco = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, side: DoubleSide }), cuerpo = new SphereGeometry(0.07, 10, 8).scale(0.75, 0.75, 1.9), ala = new BufferGeometry(), todas = new Group();
    ala.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0.07, 0, 0, -0.08, 0.3, 0.02, -0.04]), 3));
    ala.computeVertexNormals();
    const aves = Array.from({ length: 16 }, (_, i) => {
      const g = new Group(), a = [new Mesh(ala, blanco), new Mesh(ala, blanco)];
      a[1].scale.x = -1;
      g.add(new Mesh(cuerpo, blanco), ...a);
      todas.add(g);
      return { g, a, an: (i / 16) * Math.PI * 2, v: 0.75 + Math.random() * 0.5, h: 2.6 + Math.random() * 2.4, f: Math.random() * 6 };
    });
    this.e.scene.add(todas);
    this.e.anima(4800, (k) => {
      for (const b of aves) {
        const t = Math.max(0, k * 1.15 - b.f * 0.025), r = 0.3 + t * 7 * b.v, an = b.an + t * 2.6;
        b.g.position.set(Math.cos(an) * r, 1.5 + b.h * Math.sin(Math.min(1, t * 1.1) * 1.5), -2 + Math.sin(an) * r * 0.9 + t * 2);
        b.g.rotation.set(0, Math.PI / 2 - an - 1.25, 0);
        const s = Math.sin(k * 120 * b.v + b.f) * 0.85;
        b.a[0].rotation.z = s;
        b.a[1].rotation.z = -s;
        b.g.scale.setScalar(Math.min(1.5, t * 12) * (k > 0.9 ? (1 - k) * 10 : 1) + 0.001);
      }
    }, () => {
      todas.removeFromParent();
      [cuerpo, ala, blanco].forEach((x) => x.dispose());
    }, 3100);
  }
  private enciende(n: number) {
    this.lamparas.forEach((l, i) => (l.luz = i < n ? 1 : 0));
  }
  private llena(q: number) {
    const s = q > 0 ? 0.55 + Math.min(1, q / 500) * 0.75 : 0.001, de = this.monton.scale.x;
    if (Math.abs(s - de) > 0.001) this.e.anima(420, (k) => this.monton.scale.setScalar(mezcla(de, s, sale(k))));
  }
  private paso = (dt: number) => {
    this.reloj += dt;
    const f = this.foto;
    let mueve = false;
    for (const [a, p] of this.gente.entries()) {
      p.rig.t += dt / 1000;
      if (p.rig.moving) p.rig.phase += dt * 0.0125;
      if (p.gesto > 0 && (p.gesto -= dt) <= 0) p.rig.pose = "idle";
      const vivo = p.rig.moving > 0 || p.gesto > 0;
      mueve ||= vivo;
      (p.aro.material as MeshBasicMaterial).opacity = f?.turno === a ? 0.5 + 0.4 * Math.sin(this.reloj / 260) : 0;
      if (vivo) p.mira();
    }
    this.lamparas.forEach((l, i) => {
      const x = l.llama.scale.x, y = l.llama.scale.y, a = l.luz ? 0.94 + 0.1 * Math.sin(this.reloj / 90 + i * 2.1) : 0.001;
      l.llama.scale.set(mezcla(x, a, 0.25), mezcla(y, a * (1 + 0.12 * Math.sin(this.reloj / 60 + i)), 0.3), mezcla(x, a, 0.25));
    });
    this.altar.scale.set(1.25 + 0.12 * Math.sin(this.reloj / 110), 1.15 + 0.2 * Math.sin(this.reloj / 73), 1.25 + 0.12 * Math.cos(this.reloj / 95));
    this.fuego.intensity = mezcla(this.fuego.intensity, this.lamparas.filter((l) => l.luz).length * 1.7, 0.1);
    if (this.sigo && !this.cenital) {
      this.e.sigue(this.cerca(this.sigo), { alto: this.parado ? 47 : 40, giro: this.giro }, this.orillas, 1 - Math.exp(-dt / 230));
      return true;
    }
    if (mueve || this.corriendo) return true;
    // respirar y las llamas van a pocos cuadros por segundo, para cuidar la batería
    if (this.e.quieto || this.reloj - this.antes < 90) return false;
    this.antes = this.reloj;
    for (const p of this.gente) p.mira();
    return true;
  };

  /** Llegó la partida: lo que falta por contar se pone en fila; si es la primera vez, se arma como está. */
  pon(v: VistaJubileo) {
    this.vista = v;
    if (!this.foto || v.ev < this.visto || (v.ev > this.visto && !v.eventos.some((x) => x.n === this.visto + 1))) return this.arma(v);
    this.cola.push(...v.eventos.filter((x) => x.n > this.visto + this.cola.length));
    if (!this.corriendo) this.cuenta();
  }
  private arma(v: VistaJubileo) {
    this.cola = [];
    this.corriendo = false;
    this.sigueLuego = null;
    this.visto = v.ev;
    this.foto = fotoDe(v);
    if (v.dados) this.dados.forEach((d, i) => d.deja(v.dados![i], new Vector3(-0.5 + i, 0.05, 3)));
    CASILLAS.forEach((_, c) => this.viste(c));
    this.enciende(v.lamparas);
    this.llena(v.rincon);
    this.coloca();
    this.alTerminar(v.ev);
  }
  /** Sigue con lo que viene (se cerró la tarjeta). */
  continua() {
    const s = this.sigueLuego;
    this.sigueLuego = null;
    s?.();
  }
  private pausa(ms: number, fn: () => void) {
    const v = this.e.anima(1, () => {}, fn, ms);
    // sin animaciones, igual hay que dar tiempo a leer
    if (this.e.quieto) v.espera = Math.min(ms, 1600);
  }
  private cuenta() {
    const ev = this.cola.shift();
    if (!ev) {
      const f = (this.foto = fotoDe(this.vista!));
      this.corriendo = false;
      this.enciende(f.lamparas);
      this.llena(f.rincon);
      if (this.vista!.fase !== "comprar" && this.vista!.fase !== "subasta") this.entera();
      this.alTerminar(this.visto);
      return this.e.pide();
    }
    this.corriendo = true;
    this.visto = ev.n;
    this.foto = avanzaFoto(this.foto!, ev);
    const ms = this.muestra(ev);
    this.alPasar(ev, this.foto);
    if (this.espera(ev)) return void (this.sigueLuego = () => this.cuenta());
    this.pausa(ms, () => this.cuenta());
  }
  private muestra(ev: EvJubileo): number {
    const p = "a" in ev && ev.a !== null ? this.gente[ev.a] : null;
    switch (ev.t) {
      case "turno": this.entera(700); return MS_J.turno;
      case "otra": this.entera(700); p?.haz("cheer", 700); return MS_J.turno;
      case "dados":
        suena.dados(2);
        this.dados.forEach((d, i) => d.tira(this.e, ev.v[i], new Vector3(2.7 + i * 0.7, 0.05, 4.6 + i * 0.3), new Vector3(-0.58 + i * 1.1, 0.05, 2.9 + (i ? 0.16 : -0.05)), { ms: 1000, espera: i * 70 }));
        return MS_J.dados;
      case "mueve": return this.camina(ev.a, ev.de, ev.k);
      case "compra": suena.sello(); this.viste(ev.c, "bandera"); p?.haz("cheer", 900); return MS_J.compra;
      case "subasta": suena.martillo(); return MS_J.compra;
      case "puja": suena.pieza(); p?.haz("point", 420); return MS_J.puja;
      case "paso": return MS_J.puja;
      case "remate": suena.martillo(); if (p) (this.viste(ev.c, "bandera"), p.haz("cheer", 900)); return MS_J.remate;
      case "casa": suena.pieza(); this.viste(ev.c, "casa"); return MS_J.casa;
      case "vende": suena.monedas(3); this.viste(ev.c); return MS_J.casa;
      case "empena":
      case "rescata": suena.monedas(3); this.viste(ev.c); return MS_J.casa;
      case "trato": p?.haz("talk", 700); this.gente[ev.x.de].haz("offer", 700); return MS_J.trato;
      case "acuerdo":
        if (ev.si) {
          suena.sello();
          [...ev.x.da.c, ...ev.x.pide.c].forEach((c) => this.viste(c, "bandera"));
          for (const a of [ev.x.de, ev.x.a]) this.gente[a].haz("clap", 900);
        }
        return MS_J.compra;
      case "lampara": suena.lampara(ev.k); this.enciende(ev.k); this.chispas(new Vector3((ev.k - 4) * 0.72, 0.8, 1.72), "#ffc860", 0, 16); return MS_J.lampara;
      case "jubileo":
        suena.bocina();
        this.entera(800);
        this.enciende(7);
        CASILLAS.forEach((_, c) => this.velos[c].visible && this.viste(c));
        this.gente.forEach((x) => x.haz("cheer", 4600));
        this.palomas();
        for (let i = 0; i < 6; i++) this.chispas(new Vector3((i - 2.5) * 1.3, 0.9, -0.6 + (i % 2) * 1.2), COLORES_J[i], 300 + i * 420, 30);
        return MS_J.jubileo;
      case "carcel": {
        const q = p!, a = this.lugar(ev.a, CARCEL), { x, z } = q.rig;
        q.haz("gasp", 1500);
        if (this.sigueA(ev.a)) this.sigo = q;
        this.e.anima(1000, (k) => {
          const s = suave(k);
          Object.assign(q.rig, { x: mezcla(x, a.x, s), z: mezcla(z, a.z, s), y: ALTO + Math.sin(k * Math.PI) * 2.4 });
          q.mira();
        }, () => {
          suena.reja();
          this.quietos();
        });
        return MS_J.carcel;
      }
      case "sale": suena.bien(); p?.haz("cheer", 700); this.quietos(500); return MS_J.corto;
      case "preso": p?.haz("think", 700); return MS_J.corto;
      case "quiebra": suena.mal(); CASILLAS.forEach((_, c) => this.viste(c)); this.e.anima(700, (k) => p!.obj.scale.setScalar(Math.max(0.001, 1 - k * k)), () => (p!.obj.visible = false)); return MS_J.quiebra;
      case "carta": suena.carta(); return MS_J.carta;
      case "jornal":
      case "cobra": suena.monedas(4); p?.haz("cheer", 700); return MS_J.moneda;
      case "espiga": suena.monedas(8); this.llena(0); this.chispas(this.monton.position, "#ffd45e"); p?.haz("cheer", 900); return MS_J.compra;
      case "paga": suena.monedas(3); p?.haz("offer", 700); if (ev.x === null) this.llena(this.foto!.rincon); return MS_J.moneda;
      case "debe": suena.mal(); p?.haz("gasp", 700); return MS_J.corto;
      case "descanso": suena.bien(); return MS_J.compra;
      case "fin": this.entera(); p?.haz("cheer", 4000); return 0;
      default: return MS_J.corto;
    }
  }
  private camina(a: number, de: number, n: number): number {
    const p = this.gente[a], pasos = Math.abs(n), s = Math.sign(n), ms = MS_J.paso * Math.min(14, pasos), hasta = (de + n + VUELTA) % VUELTA;
    const camino = Array.from({ length: pasos }, (_, i) => (i === pasos - 1 ? this.lugar(a, hasta) : centro((de + s * (i + 1) + VUELTA) % VUELTA))), sale0 = new Vector3(p.rig.x, 0, p.rig.z);
    if (this.sigueA(a)) this.sigo = p;
    let i0 = -1;
    Object.assign(p.rig, { moving: 1, pose: "walk" });
    p.gesto = 0;
    this.e.anima(ms, (k) => {
      const x = Math.min(pasos - 1e-6, k * pasos), i = Math.floor(x), u = x - i, d = i ? camino[i - 1] : sale0, h = camino[i];
      if (i !== i0) (i0 = i), suena.salto(i % 6);
      const dif = ((((Math.atan2(h.x - d.x, h.z - d.z) - p.rig.yaw) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      Object.assign(p.rig, { x: mezcla(d.x, h.x, u), z: mezcla(d.z, h.z, u), yaw: p.rig.yaw + dif * 0.3 });
      p.mira();
    }, () => {
      Object.assign(p.rig, { moving: 0, pose: "idle", yaw: 0 });
      p.mira();
      this.quietos();
    });
    this.quietos();
    return ms + 200;
  }
  suelta() {
    super.suelta();
    this.tablero.dispose();
    this.chispa.dispose();
  }
}

// ---------------------------------------------------------------- las formas
const una = (haz: () => BufferGeometry) => { let g: BufferGeometry | null = null; return () => (g ??= haz()).clone(); };
const caja = (w: number, h: number, d: number, x: number, y: number, z: number, color: string) => pinta(mueve(new BoxGeometry(w, h, d), x, y + h / 2, z), color);
const BANDERAS = COLORES_J.map((color) => una(() => junta(pinta(mueve(new CylinderGeometry(0.016, 0.02, 0.62, 8), 0, 0.31, 0), "#6b4a2b"), pinta(mueve(new BoxGeometry(0.27, 0.19, 0.016), 0.145, 0.5, 0), color), pinta(mueve(new SphereGeometry(0.03, 10, 8), 0, 0.63, 0), "#e9b949"))));
const BANDERA = (a: number) => BANDERAS[a % BANDERAS.length]();
const PIEDRAS = ["#ead9b6", "#f0e2c4", "#e0cba2", "#eedcb9"];
/** Una casa de piedra: la puerta, la ventana, el pretil de la azotea o su cúpula. */
function casa(w: number, h: number, color: string, cupula: boolean, puerta = true): BufferGeometry[] {
  const g = [caja(w, h, w, 0, 0, 0, color), caja(w * 1.08, h * 0.09, w * 1.08, 0, h * 0.96, 0, "#cdb387")];
  if (puerta) g.push(caja(w * 0.26, h * 0.5, 0.012, -w * 0.16, 0, w / 2, "#5a3a20"), caja(w * 0.2, h * 0.2, 0.012, w * 0.24, h * 0.52, w / 2, "#3a2a1c"));
  if (cupula) g.push(pinta(mueve(new SphereGeometry(w * 0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0, h * 1.03, 0), "#f6ecd6"));
  return g;
}
const UNA_CASA = [0, 1, 2, 3].map((i) => una(() => junta(...casa(0.19, 0.2 + (i % 2) * 0.04, PIEDRAS[i], i % 2 === 0))));
/** `n` casas en hilera, en un lugar que tiene `de` (desde la número `i0`). */
const CASITAS = (n: number, de: number, i0 = 0) => junta(...Array.from({ length: n }, (_, k) => mueve(UNA_CASA[(k + i0) % 4](), (k + i0 - (de - 1) / 2) * 0.23 + 0.04, 0, 0.05)));
const PALACIO = una(() => {
  const g = [caja(0.86, 0.07, 0.42, 0.02, 0, 0, "#d6bf92"), caja(0.66, 0.36, 0.3, 0.02, 0.07, -0.03, "#f2e6cb"), caja(0.78, 0.06, 0.4, 0.02, 0.43, 0, "#e9b949")];
  for (let i = 0; i < 5; i++) g.push(pinta(mueve(new CylinderGeometry(0.024, 0.028, 0.36, 10), -0.3 + i * 0.16, 0.25, 0.16), "#fffaf0"));
  g.push(pinta(mueve(new SphereGeometry(0.15, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0.02, 0.49, -0.02), "#f0c04a"), caja(0.12, 0.22, 0.014, 0.02, 0.07, 0.125, "#6b3a1c"));
  return junta(...g);
});
/** Jerusalén: el muro con sus torres y sus puertas, las casas apretadas y, arriba, la explanada con el templo. */
function ciudad(): BufferGeometry {
  let s = 41;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647), g: BufferGeometry[] = [], W = 3.05, Z0 = -3.35, Z1 = 1.28;
  const muro = (x0: number, z0: number, x1: number, z1: number) => {
    const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 0.19), gira = Math.atan2(-(z1 - z0), x1 - x0), m = [caja(l, 0.42, 0.17, 0, 0, 0, "#dcc698")];
    for (let i = 0; i < n; i += 2) m.push(caja(l / n, 0.09, 0.17, (i + 0.5) * (l / n) - l / 2, 0.42, 0, "#e6d3a9"));
    m.push(caja(0.3, 0.3, 0.19, 0, 0, 0, "#5b3c22"), caja(0.42, 0.06, 0.2, 0, 0.3, 0, "#f0e2c4"));
    g.push(...m.map((x) => mueve(x.rotateY(gira), (x0 + x1) / 2, 0.05, (z0 + z1) / 2)));
  };
  const torre = (x: number, z: number, h: number) => g.push(caja(0.42, h, 0.42, x, 0.05, z, "#e3cfa3"), caja(0.5, 0.08, 0.5, x, 0.05 + h, z, "#f0e2c4"), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => caja(0.13, 0.1, 0.13, x + a * 0.18, 0.13 + h, z + b * 0.18, "#e6d3a9")));
  muro(-W, Z1, 0, Z1); muro(0, Z1, W, Z1); muro(W, Z1, W, -1.05); muro(W, -1.05, W, Z0); muro(W, Z0, 0, Z0); muro(0, Z0, -W, Z0); muro(-W, Z0, -W, -1.05); muro(-W, -1.05, -W, Z1);
  [[-W, Z1], [W, Z1], [-W, Z0], [W, Z0]].forEach(([x, z]) => torre(x, z, 0.72));
  [[0, Z1], [0, Z0], [-W, -1.05], [W, -1.05]].forEach(([x, z]) => torre(x, z, 0.58));
  // las casas, en hileras torcidas, dejando libre la explanada
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
    const x = -2.6 + i * 0.64 + (azar() - 0.5) * 0.2, z = -2.95 + j * 0.62 + (azar() - 0.5) * 0.18;
    if ((Math.abs(x) < 1.65 && z < -0.35) || (Math.abs(x - 1.75) < 0.62 && z > 0.25)) continue;
    const w = 0.34 + azar() * 0.17, h = 0.2 + azar() * 0.3;
    g.push(...casa(w, h, PIEDRAS[Math.floor(azar() * 4)], azar() < 0.38).map((o) => mueve(o.rotateY((Math.floor(azar() * 4) * Math.PI) / 2 + (azar() - 0.5) * 0.3), x, 0.05, z)));
  }
  // los toldos del mercado, de azotea en azotea, y el brocal del estanque
  const TELAS = ["#b8412f", "#2c6a9c", "#d99a2b", "#7a55a3", "#3f8a5f", "#c9683a"];
  for (const [x, z, a, k] of [[-2.25, -0.7, 0.3, 0], [-1.95, 0.45, -0.2, 2], [-1.1, 0.35, 0.15, 1], [-0.45, 0.72, -0.1, 5], [0.45, 0.3, 0.2, 3], [0.75, 0.85, -0.25, 0], [2.3, -0.55, 0.1, 4], [2.35, -1.75, -0.3, 2], [-2.3, -2.2, 0.2, 3], [-1.6, 0.95, 0.1, 4], [2.05, -2.85, 0.15, 1], [-0.05, 0.05, 0, 2]] as const)
    for (const s of [0, 1, 2]) g.push(mueve(caja(0.17, 0.018, 0.44, (s - 1) * 0.165, 0, 0, s === 1 ? "#f4e7cb" : TELAS[k]).rotateZ((s - 1) * -0.16).rotateY(a), x, 0.56 - (s === 1 ? 0 : 0.014), z));
  for (const s of [-1, 1]) g.push(caja(1, 0.1, 0.09, 1.75, 0.05, 0.72 + s * 0.3, "#f0e2c4"), caja(0.09, 0.1, 0.6, 1.75 + s * 0.46, 0.05, 0.72, "#f0e2c4"));
  g.push(caja(0.84, 0.05, 0.52, 1.75, 0.05, 0.72, "#2f95a8"));
  // la explanada, los pórticos y la casa
  g.push(caja(3, 0.34, 2.5, 0, 0.05, -1.9, "#e8d7b2"), caja(1, 0.1, 0.34, 0, 0.05, -0.5, "#dcc698"), caja(1, 0.2, 0.18, 0, 0.05, -0.6, "#dcc698"));
  for (let i = 0; i < 11; i++) for (const x of [-1.38, 1.38]) g.push(pinta(mueve(new CylinderGeometry(0.034, 0.04, 0.3, 8), x, 0.54, -3 + i * 0.22), "#fffaf0"));
  for (const x of [-1.38, 1.38]) g.push(caja(0.2, 0.06, 2.42, x, 0.69, -1.9, "#b5653a"));
  g.push(caja(1.06, 0.12, 1.5, 0, 0.39, -2.12, "#f2e6cb"), caja(0.72, 0.92, 1.05, 0, 0.51, -2.25, "#fff8ea"), caja(0.98, 1.08, 0.3, 0, 0.51, -1.68, "#fffaf0"), caja(0.26, 0.6, 0.02, 0, 0.51, -1.52, "#6a2f1c"));
  g.push(caja(0.36, 0.17, 0.36, 0.0, 0.39, -1.05, "#b9a27a"));
  return junta(...g);
}
/** Lo que brilla: las cornisas, las columnas del pórtico y el altar. */
function oros(): BufferGeometry {
  const g = [mueve(new BoxGeometry(1.04, 0.07, 0.36), 0, 1.6, -1.68), mueve(new BoxGeometry(0.78, 0.05, 1.1), 0, 1.44, -2.25), mueve(new BoxGeometry(0.34, 0.05, 0.03), 0, 1.15, -1.51)];
  for (const x of [-0.24, 0.24]) g.push(mueve(new CylinderGeometry(0.045, 0.05, 0.78, 14), x, 0.92, -1.45), mueve(new SphereGeometry(0.07, 12, 8), x, 1.34, -1.45));
  for (let i = 0; i < 7; i++) g.push(mueve(new ConeGeometry(0.025, 0.09, 6), -0.42 + i * 0.14, 1.68, -1.68));
  return oscurece(junta(...g), 1);
}
function verdes(): BufferGeometry {
  let s = 97;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647), g: BufferGeometry[] = [];
  const pon = (x: number, z: number, k: number, cipres: boolean) => {
    const c = ["#5d7a45", "#6f8a52", "#4d6b3e", "#7d9560"][Math.floor(azar() * 4)];
    g.push(pinta(mueve(new CylinderGeometry(0.02 * k, 0.03 * k, 0.16 * k, 6), x, 0.05 + 0.08 * k, z), "#6b4a2b"));
    if (cipres) g.push(pinta(mueve(new ConeGeometry(0.09 * k, 0.55 * k, 9), x, 0.05 + 0.4 * k, z), "#3f5c38"));
    else for (let i = 0; i < 3; i++) g.push(pinta(mueve(new SphereGeometry((0.11 + azar() * 0.05) * k, 9, 7), x + (azar() - 0.5) * 0.17 * k, 0.05 + (0.22 + azar() * 0.09) * k, z + (azar() - 0.5) * 0.17 * k), c));
  };
  for (let i = 0; i < 46; i++) {
    const an = azar() * Math.PI * 2, r = 3.45 + azar() * 0.42, x = Math.max(-3.75, Math.min(3.75, Math.cos(an) * r * 1.15)), z = Math.max(-3.8, Math.sin(an) * r - 0.5);
    if (z > 1.35 && Math.abs(x) < 3.2) continue;
    pon(x, z, 0.8 + azar() * 0.7, azar() < 0.25);
  }
  return junta(...g);
}
/** La puerta de las Ovejas, en la salida, y el muro de la cárcel. */
function esquinas(): BufferGeometry {
  const p = centro(0), c = centro(CARCEL), g: BufferGeometry[] = [], y = ALTO;
  for (const s of [-1, 1]) g.push(caja(0.34, 0.95, 0.34, p.x + s * 0.6, y, p.z - 0.5, "#e6d3a9"), caja(0.42, 0.08, 0.42, p.x + s * 0.6, y + 0.95, p.z - 0.5, "#f0e2c4"), ...[-1, 1].map((k) => caja(0.13, 0.11, 0.38, p.x + s * 0.6 + k * 0.12, y + 1.03, p.z - 0.5, "#e6d3a9")));
  g.push(caja(0.9, 0.26, 0.26, p.x, y + 0.72, p.z - 0.5, "#dcc698"), caja(0.94, 0.06, 0.3, p.x, y + 0.98, p.z - 0.5, "#f0e2c4"));
  g.push(caja(1.02, 0.08, 1.02, c.x - 0.3, y, c.z - 0.32, "#8f8272"));
  for (const s of [-1, 1]) g.push(caja(1.02, 0.09, 0.1, c.x - 0.3, y + 1.24, c.z - 0.32 + s * 0.46, "#a89a86"), caja(0.1, 0.09, 0.82, c.x - 0.3 + s * 0.46, y + 1.24, c.z - 0.32, "#a89a86"));
  return junta(...g);
}
/** Las rejas de la cárcel. */
function reja(): BufferGeometry {
  const c = centro(CARCEL), g: BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    const t = -0.44 + i * 0.176;
    g.push(mueve(new CylinderGeometry(0.02, 0.02, 1.18, 8), c.x - 0.3 + t, ALTO + 0.66, c.z - 0.32 + s * 0.46), mueve(new CylinderGeometry(0.02, 0.02, 1.18, 8), c.x - 0.3 + s * 0.46, ALTO + 0.66, c.z - 0.32 + t));
  }
  // el techo también es de barrotes: desde arriba se ve quién está adentro
  for (const t of [-0.23, 0, 0.23]) g.push(mueve(new CylinderGeometry(0.018, 0.018, 0.9, 8).rotateX(Math.PI / 2), c.x - 0.3 + t, ALTO + 1.28, c.z - 0.32));
  return junta(...g);
}
function monton(): BufferGeometry {
  let s = 13;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647), g: BufferGeometry[] = [];
  for (let i = 0; i < 34; i++) {
    const r = azar() ** 0.7 * 0.3, a = azar() * Math.PI * 2, o = new CylinderGeometry(0.075, 0.075, 0.022, 14);
    g.push(mueve(o.rotateZ((azar() - 0.5) * 0.7).rotateX((azar() - 0.5) * 0.7), Math.cos(a) * r, 0.02 + (0.3 - r) * 0.55 * azar() + 0.02, Math.sin(a) * r));
  }
  return junta(...g, ...[0, 1, 2].map((i) => mueve(new TorusGeometry(0.05, 0.012, 6, 14).rotateX(Math.PI / 2), 0.1 - i * 0.1, 0.05, 0.3)));
}
