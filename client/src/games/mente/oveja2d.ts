/**
 * La noche de «La oveja perdida», dibujada en un lienzo plano. Las figuras son de día: la noche la pone una capa de luz que se
 * multiplica encima (azul de luna para lo que ya se vio, casi negro para lo que no, y ámbar donde llega la lámpara), con la sombra
 * que hacen los peñascos. Al terminar amanece, y se ve todo el mapa.
 */
import { AGUA, CERCA, MATA, OLIVO, PENASCO, POZO, RUMBOS, SUELO, VADO, lugarEnFila, radio, type EstadoOveja, type SucesoNoche } from "@shared/mente/oveja";
import { HOJA } from "./oveja-hoja";
import { quieto } from "./piezas";

type Que = keyof typeof HOJA;
type Movil = { x: number; y: number; ax: number; ay: number; de: number; dura: number; mira: 1 | -1 };
type Onda = { x: number; y: number; de: number; fuerte: boolean };
/** Lo alto de una casilla contra lo ancho: se mira un poco desde arriba. */
const K = 0.82;
/** Puntos de la capa de luz por casilla. */
const G = 6;
const azarDe = (i: number, k = 0) => { let t = Math.imul(i + 1, 374761393) ^ Math.imul(k + 7, 668265263); t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
const suave = (t: number) => t * t * (3 - 2 * t);
const tope = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export async function traeFiguras(): Promise<HTMLImageElement[]> {
  return Promise.all(["mente/oveja", "mente/oveja-suelo", "mente/oveja-agua"].map(async (n) => {
    const i = new Image();
    i.src = `/arte-juegos/v1/${n}.webp`;
    await i.decode();
    return i;
  }));
}

export class Noche2D {
  private c: CanvasRenderingContext2D;
  private luz = document.createElement("canvas");
  private lc: CanvasRenderingContext2D;
  private datos: ImageData | null = null;
  private alumbra = new Float32Array(0);
  /** Una sombra de orilla suave, para poner debajo de todo. */
  private mancha = document.createElement("canvas");
  private W = 0; private H = 0; private dpr = 1;
  s = 56;
  cam = { x: 0, y: 0 };
  private quien: Movil;
  private suyas: Movil[]; private lobos: Movil[];
  /** Cuánto se ve ya cada casilla (0 a 1): lo nuevo aparece poco a poco. */
  private brillo: Float32Array;
  private ondas: Onda[] = []; private chispas: { x: number; y: number; de: number; n: number }[] = [];
  private dia = 0; private r = 3; private antes = 0; private suelo: CanvasPattern | null = null; private corriente: CanvasPattern | null = null;
  /** Al final, el mapa se corre con el dedo. */
  corre = { x: 0, y: 0 };
  /** El tamaño de casilla sin el acercamiento, y cuánto se acerca ahora. */
  private base = 56; private z = 1;
  /** Lo que se está viendo: la huella que brilla, el polvo de los pasos, el susto, la oveja que corre a los hombros y la llegada a casa. */
  private pisadas: { x: number; y: number; de: number; rumbo: number }[] = [];
  private polvo: { x: number; y: number; de: number }[] = [];
  private asusta = -1e9;
  private llega: { i: number; de: number; x: number; y: number } | null = null;
  private casa = -1e9;
  /** Cuándo terminó (para contar el final antes de que amanezca). */
  private acabo = 0;

  constructor(private lienzo: HTMLCanvasElement, private hoja: HTMLImageElement, private img: HTMLImageElement, private imgAgua: HTMLImageElement, private e: EstadoOveja) {
    this.c = lienzo.getContext("2d")!;
    this.lc = this.luz.getContext("2d")!;
    this.brillo = Float32Array.from(e.visto, (v) => (v ? 1 : 0));
    this.mancha.width = this.mancha.height = 96;
    const m = this.mancha.getContext("2d")!, g = m.createRadialGradient(48, 48, 6, 48, 48, 48);
    g.addColorStop(0, "rgba(18,12,10,1)");
    g.addColorStop(0.5, "rgba(18,12,10,.8)");
    g.addColorStop(1, "rgba(18,12,10,0)");
    m.fillStyle = g;
    m.fillRect(0, 0, 96, 96);
    const quieta = (x: number, y: number): Movil => ({ x, y, ax: x, ay: y, de: 0, dura: 1, mira: 1 });
    this.quien = quieta(e.x, e.y);
    this.suyas = e.ovejas.map((o) => quieta(o.x, o.y));
    this.lobos = e.lobos.map((l) => quieta(l.x, l.y));
    this.sincroniza(0, 1);
    this.cam = { x: e.x, y: e.y - 0.6 };
    this.r = radio(e);
    this.mide();
  }
  mide() {
    const b = this.lienzo.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    if (!b.width || !b.height) return;
    (this.W = b.width), (this.H = b.height), (this.dpr = dpr);
    this.lienzo.width = Math.round(b.width * dpr);
    this.lienzo.height = Math.round(b.height * dpr);
    this.base = tope(Math.min(b.width / 6.9, b.height / 5.9), 40, 92);
    this.s = this.base * this.z;
    this.datos = null;
  }
  /** Adónde va cada quien después de una jugada. */
  sincroniza(ahora: number, dura: number) {
    const { e } = this, a = (m: Movil, x: number, y: number) => {
      if (m.ax === x && m.ay === y) return;
      const p = this.en(m, ahora);
      if (Math.abs(x - p.x) > 0.05) m.mira = x > p.x ? 1 : -1;
      Object.assign(m, { x: p.x, y: p.y, ax: x, ay: y, de: ahora, dura: Math.max(1, dura * Math.max(1, Math.hypot(x - p.x, y - p.y) * 0.55)) });
    };
    // cada paso levanta un poco de polvo, y la huella que se pisa se enciende
    if (ahora && (this.quien.ax !== e.x || this.quien.ay !== e.y)) {
      this.polvo.push({ x: e.x, y: e.y, de: ahora });
      const h = e.huella[e.y * e.w + e.x];
      if (h) this.pisadas.push({ x: e.x, y: e.y, de: ahora, rumbo: h - 1 });
    }
    a(this.quien, e.x, e.y);
    if (e.mira % 2) this.quien.mira = e.mira === 1 ? 1 : -1;
    e.ovejas.forEach((o, i) => {
      const k = e.fila.indexOf(i);
      if (o.est === 1 && k >= 0) a(this.suyas[i], ...lugarEnFila(e, k));
      else if (o.est === 0) a(this.suyas[i], o.x, o.y);
      // las que ya llegaron, dentro del corral
      else if (o.est === 2) a(this.suyas[i], e.puerta.x + [-0.4, 0.42, 0, 0.62, -0.62][i % 5], e.puerta.y - [1.2, 1.28, 1.5, 1.68, 1.72][i % 5]);
      else a(this.suyas[i], e.x, e.y);
    });
    e.lobos.forEach((l, i) => a(this.lobos[i], l.x, l.y));
  }
  suceso(q: SucesoNoche, ahora: number) {
    if (q.t === "balido" || q.t === "responde") this.ondas.push({ x: q.x!, y: q.y!, de: ahora, fuerte: q.t === "responde" });
    if (q.t === "halla" || q.t === "olivo" || q.t === "pozo") this.chispas.push({ x: this.e.x, y: this.e.y, de: ahora, n: 12 });
    if (q.t === "casa") (this.chispas.push({ x: this.e.puerta.x, y: this.e.puerta.y - 1, de: ahora, n: 26 }), (this.casa = ahora));
    if (q.t === "susto" || q.t === "derrama") this.asusta = ahora;
    // la que se halla corre hasta el pastor desde donde estaba
    if (q.t === "halla" && !quieto()) {
      const p = this.en(this.suyas[q.i!], ahora);
      this.llega = { i: q.i!, de: ahora, x: p.x, y: p.y };
    }
  }
  /** Un toque salta lo que se esté contando. */
  apura() {
    this.llega = null;
    this.asusta = this.casa = -1e9;
    if (this.e.fin !== null) (this.acabo = -1e9), (this.dia = 1);
  }
  private en(m: Movil, ahora: number) {
    const t = tope((ahora - m.de) / m.dura, 0, 1);
    return { x: m.x + (m.ax - m.x) * t, y: m.y + (m.ay - m.y) * t, va: t < 1 };
  }
  aPantalla = (x: number, y: number): [number, number] => [(x - this.cam.x) * this.s + this.W / 2, (y - this.cam.y) * this.s * K + this.H * 0.54];
  casilla = (px: number, py: number): [number, number] => [Math.round((px - this.W / 2) / this.s + this.cam.x), Math.round((py - this.H * 0.54) / (this.s * K) + this.cam.y)];

  /** Una figura parada en (x, y), con su `alto` en casillas. */
  private pinta(q: Que, x: number, y: number, alto: number, { voltea = false, gira = 0, sube = 0, alfa = 1, gordo = 1 } = {}) {
    const [a, b, w, h] = HOJA[q], [px, py] = this.aPantalla(x, y), hh = alto * this.s, ww = ((hh * w) / h) * gordo, { c } = this;
    c.save();
    c.globalAlpha = alfa;
    c.translate(px, py - sube * this.s);
    if (voltea) c.scale(-1, 1);
    if (gira) c.rotate(gira);
    c.drawImage(this.hoja, a, b, w, h, -ww / 2, -hh, ww, hh);
    c.restore();
  }
  private sombra(x: number, y: number, ancho: number, alfa = 0.4) {
    // se va para el lado contrario a la lámpara
    const { c, s } = this, q = this.en(this.quien, this.antes), dx = x - q.x, dy = y - q.y, l = Math.hypot(dx, dy) || 1, f = l < this.r + 1 ? Math.min(0.4, 0.12 + l * 0.08) : 0.05, [px, py] = this.aPantalla(x + (dx / l) * f, y + (dy / l) * f);
    c.globalAlpha = alfa;
    c.drawImage(this.mancha, px - ancho * s * 0.68, py - ancho * s * 0.31, ancho * s * 1.36, ancho * s * 0.62);
    c.globalAlpha = 1;
  }

  cuadro(ahora: number) {
    const { c, e, s, W, H } = this;
    if (!W) return;
    const dt = Math.min(0.05, (ahora - this.antes) / 1000 || 0.016), quien = this.en(this.quien, ahora), calma = quieto();
    this.antes = ahora;
    if (e.fin !== null && !this.acabo) this.acabo = this.acabo || ahora;
    // antes de amanecer se ve el final: las ovejas brincan en el corral bajo las estrellas (o la lámpara se ahoga)
    const ido = e.fin === null ? 0 : ahora - this.acabo, espera = calma ? 0 : e.fin === 1 ? 2600 : 1300;
    this.dia = e.fin === null ? 0 : Math.max(this.dia, ido < espera ? 0 : Math.min(1, this.dia + dt / (calma ? 0.2 : 2.2)));
    // la cámara se acerca cuando se encuentra una y cuando llegan a casa
    const hallando = this.llega && ahora - this.llega.de < 1500, fiesta = e.fin === 1 && ido < espera + 700 && !calma;
    this.z += ((hallando ? 1.24 : fiesta ? 1.14 : 1) - this.z) * (1 - Math.exp(-dt * 4));
    this.s = this.base * this.z;
    const va = 1 - Math.exp(-dt * 5.5), mx = fiesta ? e.puerta.x : quien.x, my = fiesta ? e.puerta.y - 0.4 : quien.y - 0.35;
    this.cam.x += (mx + this.corre.x - this.cam.x) * va;
    this.cam.y += (my + this.corre.y - this.cam.y) * va;
    this.r += (radio(e) - this.r) * (1 - Math.exp(-dt * 3));
    // el susto: la lámpara se ahoga un instante y todo se sacude
    const susto = ahora - this.asusta, ahogo = calma || susto > 900 ? 1 : susto < 260 ? 1 - (susto / 260) * 0.88 : susto < 420 ? 0.12 : Math.min(1, 0.12 + ((susto - 420) / 420) * 0.88 + (Math.sin(susto / 28) > 0 ? 0.12 : -0.1));
    const sacude = calma || susto > 420 ? 0 : (1 - susto / 420) * 7;
    for (let i = 0; i < this.brillo.length; i++) if (e.visto[i] && this.brillo[i] < 1) this.brillo[i] = Math.min(1, this.brillo[i] + dt * 3.4);
    const [x0, y0] = this.casilla(-s * 0.6, -s * 0.4), [x1, y1] = this.casilla(W + s * 0.6, H + s * 2.2), dia = suave(this.dia);
    const alfa = (i: number) => Math.max(this.brillo[i], dia);

    c.setTransform(this.dpr, 0, 0, this.dpr, sacude * Math.sin(susto / 17) * this.dpr, sacude * 0.6 * Math.cos(susto / 23) * this.dpr);
    // el suelo
    this.suelo ??= c.createPattern(this.img, "repeat");
    const k = (s * 6.5) / 1024, [ox, oy] = this.aPantalla(0, 0);
    this.suelo!.setTransform(new DOMMatrix([k, 0, 0, k * K, ox, oy]));
    c.fillStyle = this.suelo!;
    c.fillRect(0, 0, W, H);
    this.agua(x0, y0, x1, y1, ahora);
    // las huellas
    c.fillStyle = "rgba(38,24,14,.72)";
    for (let y = Math.max(0, y0); y <= Math.min(e.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(e.w - 1, x1); x++) {
      const i = y * e.w + x;
      if (!e.huella[i] || alfa(i) < 0.1 || e.suelo[i] !== SUELO) continue;
      const [dx, dy] = RUMBOS[e.huella[i] - 1], a = Math.atan2(dy, dx);
      for (const [f, l] of [[-0.27, -0.1], [0.02, 0.11], [0.3, -0.08]]) {
        const [px, py] = this.aPantalla(x + dx * f - dy * l, y + dy * f + dx * l);
        c.save();
        c.translate(px, py);
        c.scale(1, K);
        c.rotate(a);
        for (const m of [-1, 1]) {
          c.beginPath();
          c.ellipse(0, m * s * 0.031, s * 0.062, s * 0.024, m * 0.2, 0, 7);
          c.fill();
        }
        c.restore();
      }
    }
    // las figuras, de atrás para adelante
    type Cosa = { y: number; f: () => void };
    const l: Cosa[] = [], pon = (y: number, f: () => void) => l.push({ y, f });
    for (let y = Math.max(0, y0); y <= Math.min(e.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(e.w - 1, x1); x++) {
      const i = y * e.w + x, a = Math.min(1, alfa(i) * 1.5), q = e.suelo[i];
      if (a < 0.03) continue;
      const n = azarDe(i), m = azarDe(i, 1), jx = (azarDe(i, 2) - 0.5) * 0.16;
      if (q === PENASCO) {
        const jy = (azarDe(i, 3) - 0.5) * 0.22, otra = azarDe(i, 4), cual = (v: number): Que => (v < 0.34 ? "pena" : v < 0.72 ? "pena2" : "pena3");
        pon(y + 0.36 + jy, () => (this.sombra(x, y + 0.2 + jy, 1.35, 0.6), this.pinta(cual(n), x + jx * 1.6, y + 0.44 + jy, 1.08 + m * 0.55, { voltea: m > 0.5, alfa: a, gordo: 1.12 + azarDe(i, 5) * 0.55 })));
        // una más chica al lado, para que no parezcan una cerca
        if (otra < 0.62) pon(y + 0.3 - jy, () => this.pinta(cual((n * 7) % 1), x + (otra < 0.31 ? -0.46 : 0.46), y + 0.36 - jy, 0.62 + otra * 0.5, { voltea: m < 0.5, alfa: a, gordo: 1.5 }));
      }
      else if (q === MATA) pon(y + 0.3, () => (this.sombra(x, y + 0.22, 0.86, 0.34), this.pinta(n < 0.4 ? "mata" : n < 0.75 ? "mata2" : "espino2", x + jx, y + 0.38, 0.78 + m * 0.14, { voltea: m > 0.5, alfa: a })));
      else if (q === OLIVO) pon(y + 0.28, () => (this.sombra(x, y + 0.12, 1.5, 0.42), this.pinta(n < 0.5 ? "olivo" : "olivo2", x, y + 0.36, 2.15, { alfa: a, gira: calma ? 0 : Math.sin(ahora / 1500 + i) * 0.012 })));
      else if (q === POZO) pon(y + 0.05, () => (this.sombra(x, y + 0.2, 1.1), this.pinta("pozo", x, y + 0.42, 0.92, { alfa: a })));
      else if (q === SUELO && n < 0.07 && !e.huella[i]) pon(y - 0.1, () => this.pinta("hierba", x + jx * 2, y + 0.12, 0.42, { alfa: a, voltea: m > 0.5 }));
    }
    const { puerta } = e, ac = Math.min(1, alfa((puerta.y - 1) * e.w + puerta.x) * 1.5);
    if (ac > 0.03) {
      pon(puerta.y - 0.6, () => (this.sombra(puerta.x, puerta.y - 1.1, 3.5, 0.45), this.pinta("corral", puerta.x, puerta.y - 0.5, 2.42, { alfa: ac })));
      if (e.cantaro > 0 && e.fin === null) pon(puerta.y - 0.1, () => (this.sombra(puerta.x + 1.5, puerta.y - 0.25, 0.6), this.pinta("cantaro", puerta.x + 1.5, puerta.y - 0.12, 0.62, { alfa: ac })));
    }
    const llega = this.llega && ahora - this.llega.de < 1150 ? this.llega : null;
    e.ovejas.forEach((o, i) => {
      if (e.hombros === i || llega?.i === i) return;
      const m = this.suyas[i], p = this.en(m, ahora), j = Math.round(p.y) * e.w + Math.round(p.x), a = o.est === 0 ? Math.min(1, alfa(j) * 1.5) : 1, brinca = p.va && !calma ? Math.abs(Math.sin(ahora / 85 + i)) * 0.07 : 0;
      if (a < 0.03) return;
      pon(o.est === 2 ? e.puerta.y - 0.58 + p.y * 0.001 : p.y + 0.3, () => {
        if (o.est !== 2) this.sombra(p.x, p.y + 0.24, 0.78, 0.36);
        const resuella = calma ? 0 : Math.sin(ahora / 700 + i * 2) * 0.012;
        if (o.est === 0) {
          this.pinta(o.herida ? "herida" : i % 2 ? "echada" : "cordero", p.x, p.y + 0.36, (o.herida ? 0.62 : i % 2 ? 0.52 : 0.66) + resuella, { alfa: a, voltea: i % 3 === 1 });
          if (o.enredada) this.pinta("espino", p.x + 0.2, p.y + 0.5, 0.62, { alfa: a * 0.95 });
        } else {
          // las que ya están en casa celebran, cada una a su tiempo
          const t = (ahora - this.casa - i * 180) / 340, salto = o.est === 2 && !calma && ((t > 0 && t < 3) || (fiesta && t > 0)) ? Math.abs(Math.sin(t * Math.PI)) * 0.3 : 0;
          this.pinta(i % 2 ? "cordero" : "oveja", p.x, p.y + 0.36, (o.est === 2 ? 0.52 : 0.68) + resuella, { voltea: m.mira > 0, sube: brinca + salto });
        }
      });
    });
    e.lobos.forEach((b, i) => {
      const p = this.en(this.lobos[i], ahora), a = Math.max(tope((this.r + 0.55 - Math.hypot(p.x - quien.x, p.y - quien.y)) / 0.7, 0, 1), dia);
      if (a > 0.03) pon(p.y + 0.3, () => (this.sombra(p.x, p.y + 0.24, 1.05, 0.4), this.pinta("lobo", p.x, p.y + 0.38, 0.8, { voltea: this.lobos[i].mira < 0, alfa: a, sube: p.va && !calma ? Math.abs(Math.sin(ahora / 90)) * 0.05 : 0 })));
      void b;
    });
    pon(quien.y + 0.32, () => {
      const lado = e.mira % 2 === 1, q: Que = lado ? "lado" : e.mira === 0 ? "espalda" : "pastor", paso = quien.va && !calma ? Math.sin(ahora / 95) : 0, sube = Math.abs(paso) * 0.045;
      this.sombra(quien.x, quien.y + 0.26, 0.74, 0.45);
      // la que lleva en los hombros le rodea el cuello: de frente asoma por los dos lados; de lado y de espaldas se ve entera
      const frente = q === "pastor", carga = () => { if (e.hombros !== null && llega?.i !== e.hombros) this.pinta("cordero2", quien.x - (lado ? 0.13 * this.quien.mira : 0), quien.y + 0.38, frente ? 0.6 : 0.5, { sube: sube + (frente ? 0.86 : lado ? 0.92 : 0.84), voltea: this.quien.mira < 0, gira: paso * 0.03, gordo: frente ? 1.45 : 1.08 }); };
      if (frente) carga();
      this.pinta(q, quien.x, quien.y + 0.38, 1.52, { voltea: lado && this.quien.mira < 0, gira: paso * 0.022, sube });
      if (!frente) carga();
    });
    // corre hacia ti, brinca de gusto y (si va en hombros) sube de un salto
    if (llega) {
      const t = ahora - llega.de, corre = tope(t / 620, 0, 1), salta = tope((t - 620) / 500, 0, 1), arriba = e.hombros === llega.i;
      const fin = arriba ? quien : this.en(this.suyas[llega.i], ahora), lado = llega.x < quien.x ? -0.55 : 0.55;
      const x = corre < 1 ? llega.x + (quien.x + lado - llega.x) * suave(corre) : quien.x + lado + (fin.x - quien.x - lado) * salta;
      const y = corre < 1 ? llega.y + (quien.y - llega.y) * suave(corre) : quien.y + (fin.y - quien.y) * salta + (arriba ? 0 : 0);
      const sube = corre < 1 ? Math.abs(Math.sin(corre * Math.PI * 4)) * 0.2 : Math.sin(salta * Math.PI) * 0.9 + (arriba ? salta * 0.85 : 0);
      pon(y + (salta > 0.5 && arriba ? 0.5 : 0.31), () => {
        this.sombra(x, y + 0.24, 0.7, 0.36 * (1 - Math.min(1, sube)));
        this.pinta(salta > 0 ? "cordero2" : "oveja", x, y + 0.38, 0.66, { voltea: corre < 1 ? quien.x > llega.x : lado < 0, sube, gira: calma ? 0 : Math.sin(t / 70) * 0.08 });
      });
    }
    // el polvo de los pasos
    this.polvo = this.polvo.filter((q) => ahora - q.de < 520);
    if (!calma) for (const q of this.polvo) {
      const t = (ahora - q.de) / 520;
      pon(q.y + 0.33, () => {
        c.fillStyle = `rgba(214,186,140,${0.5 * (1 - t)})`;
        for (let i = 0; i < 5; i++) {
          const [px, py] = this.aPantalla(q.x + (azarDe(i, 7) - 0.5) * (0.3 + t * 0.7), q.y + 0.34 - t * 0.12 * azarDe(i, 8));
          c.beginPath();
          c.arc(px, py, s * (0.03 + 0.06 * t), 0, 7);
          c.fill();
        }
      });
    }
    l.sort((a, b) => a.y - b.y).forEach((q) => q.f());

    // ---- la noche
    const lx = quien.x + (e.mira === 1 ? 0.3 : e.mira === 3 ? -0.3 : 0), ly = quien.y + (e.mira === 0 ? -0.2 : 0.1), tiembla = calma ? 1 : 1 + Math.sin(ahora / 130) * 0.012 + Math.sin(ahora / 47) * 0.008;
    const apagada = e.fin !== null && e.fin !== 1 && !calma ? tope(1 - (ahora - this.acabo) / 900, 0, 1) * (Math.sin(ahora / 40) > -0.4 ? 1 : 0.6) : 1;
    this.capaDeLuz(x0 - 1, y0 - 2, x1 + 1, y1 + 1, lx, ly, this.r * tiembla * ahogo * Math.max(0.15, apagada), dia);
    if (dia > 0.05) {
      // el sol que sale
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, `rgba(255,196,120,${0.3 * dia})`);
      g.addColorStop(1, "rgba(255,196,120,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
    c.globalCompositeOperation = "lighter";
    if (dia < 1) {
      const [px, py] = this.aPantalla(lx, ly), alto = e.mira === 0 ? 0.95 : 0.82, g = c.createRadialGradient(px, py - alto * s, 0, px, py - alto * s, s * 1.15);
      const llama = (1 - dia) * ahogo * apagada;
      g.addColorStop(0, `rgba(255,214,140,${0.75 * llama})`);
      g.addColorStop(0.16, `rgba(255,170,80,${0.3 * llama})`);
      g.addColorStop(1, "rgba(255,140,40,0)");
      c.fillStyle = g;
      c.beginPath();
      c.arc(px, py - alto * s, s * 1.15, 0, 7);
      c.fill();
      // los ojos de los lobos, que se ven antes que ellos
      e.lobos.forEach((b, i) => {
        const p = this.en(this.lobos[i], ahora), d = Math.hypot(p.x - quien.x, p.y - quien.y);
        if (d < this.r || d > 7.2 || (!calma && (ahora + i * 900) % 3600 < 140)) return;
        const [ex, ey] = this.aPantalla(p.x, p.y), f = tope((7.2 - d) / 1.6, 0, 1) * (1 - dia) * (b.huye ? 0.4 : 1);
        for (const m of [-1, 1]) {
          const h = c.createRadialGradient(ex + m * s * 0.075, ey - s * 0.26, 0, ex + m * s * 0.075, ey - s * 0.26, s * 0.1);
          h.addColorStop(0, `rgba(255,240,150,${f})`);
          h.addColorStop(0.35, `rgba(240,190,50,${0.75 * f})`);
          h.addColorStop(1, "rgba(200,120,0,0)");
          c.fillStyle = h;
          c.beginPath();
          c.arc(ex + m * s * 0.075, ey - s * 0.26, s * 0.1, 0, 7);
          c.fill();
        }
      });
    }
    // las huellas que se pisan brillan y se van apagando
    this.pisadas = this.pisadas.filter((q) => ahora - q.de < 1600);
    for (const q of this.pisadas) {
      const t = (ahora - q.de) / 1600, [dx, dy] = RUMBOS[q.rumbo], a = Math.atan2(dy, dx);
      for (const [f, l] of [[-0.27, -0.1], [0.02, 0.11], [0.3, -0.08]]) {
        const [px, py] = this.aPantalla(q.x + dx * f - dy * l, q.y + dy * f + dx * l), h = c.createRadialGradient(px, py, 0, px, py, s * 0.17);
        h.addColorStop(0, `rgba(255,236,170,${0.95 * (1 - t)})`);
        h.addColorStop(1, "rgba(255,180,60,0)");
        c.fillStyle = h;
        c.beginPath();
        c.ellipse(px, py, s * 0.17, s * 0.1, a, 0, 7);
        c.fill();
      }
      // y señalan hacia dónde siguen
      if (!calma) {
        const [px, py] = this.aPantalla(q.x + dx * (0.3 + t * 1.1), q.y + dy * (0.3 + t * 1.1));
        c.fillStyle = `rgba(255,240,190,${0.8 * (1 - t)})`;
        c.beginPath();
        c.arc(px, py, s * 0.035, 0, 7);
        c.fill();
      }
    }
    // al llegar a casa, las estrellas: titilan arriba y alguna cruza el cielo
    const gozo = e.fin === 1 ? ahora - this.acabo : ahora - this.casa;
    if (!calma && gozo < (e.fin === 1 ? 5200 : 2200)) {
      const f = Math.min(1, gozo / 250, ((e.fin === 1 ? 5200 : 2200) - gozo) / 500);
      for (let i = 0; i < 34; i++) {
        const px = azarDe(i, 40) * W, py = azarDe(i, 41) * H * 0.42, r = (0.9 + azarDe(i, 42) * 2.2) * (0.6 + 0.4 * Math.sin(ahora / 130 + i * 2.3));
        c.fillStyle = `rgba(255,244,206,${f * (1 - dia * 0.6)})`;
        c.beginPath();
        for (let k = 0; k < 8; k++) c.lineTo(px + Math.cos((k * Math.PI) / 4) * r * (k % 2 ? 0.8 : 2.4), py + Math.sin((k * Math.PI) / 4) * r * (k % 2 ? 0.8 : 2.4));
        c.fill();
      }
      for (let i = 0; i < 4; i++) {
        const t = (gozo - 300 - i * 520) / 800;
        if (t <= 0 || t >= 1) continue;
        const x = W * (0.1 + azarDe(i, 50) * 0.5) + t * W * 0.45, y = H * (0.04 + azarDe(i, 51) * 0.18) + t * H * 0.14, g = c.createLinearGradient(x - 70, y - 22, x, y);
        g.addColorStop(0, "rgba(255,240,200,0)");
        g.addColorStop(1, `rgba(255,248,220,${Math.sin(Math.PI * t)})`);
        c.strokeStyle = g;
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x - 70, y - 22);
        c.lineTo(x, y);
        c.stroke();
      }
    }
    // el camino que enseñó la pista
    e.guia.forEach(([x, y], i) => {
      const [px, py] = this.aPantalla(x, y), f = 0.68 + 0.32 * Math.sin(ahora / 240 - i * 0.8), h = c.createRadialGradient(px, py, 0, px, py, s * 0.24);
      h.addColorStop(0, `rgba(255,246,200,${0.95 * f})`);
      h.addColorStop(0.3, `rgba(255,200,90,${0.6 * f})`);
      h.addColorStop(1, "rgba(255,170,40,0)");
      c.fillStyle = h;
      c.beginPath();
      c.arc(px, py, s * 0.24, 0, 7);
      c.fill();
    });
    // las chispas de lo que se encuentra
    this.chispas = this.chispas.filter((q) => ahora - q.de < 900);
    for (const q of this.chispas) for (let i = 0; i < q.n; i++) {
      const t = (ahora - q.de) / 900, a = (i / q.n) * 6.283 + q.de, r = s * (0.3 + t * (0.7 + azarDe(i, 3) * 0.9)), [px, py] = this.aPantalla(q.x, q.y);
      c.fillStyle = `rgba(255,220,130,${(1 - t) * 0.9})`;
      c.beginPath();
      c.arc(px + Math.cos(a) * r, py - s * 0.4 - s * t * 0.5 + Math.sin(a) * r * 0.7, s * 0.035 * (1 - t * 0.5), 0, 7);
      c.fill();
    }
    c.globalCompositeOperation = "source-over";
    // los balidos: de dónde vienen
    this.ondas = this.ondas.filter((q) => ahora - q.de < (q.fuerte ? 2600 : 1700));
    for (const q of this.ondas) {
      const t = (ahora - q.de) / (q.fuerte ? 2600 : 1700), dx = q.x - quien.x, dy = q.y - quien.y, l = Math.hypot(dx, dy) || 1, d = Math.min(l, 2.7), [px, py] = this.aPantalla(quien.x + (dx / l) * d, quien.y - 0.25 + (dy / l) * d), a = Math.atan2(dy * K, dx), f = Math.sin(Math.PI * Math.min(1, t * 1.15)) * (q.fuerte ? 1 : 0.8);
      c.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const r = s * (0.18 + (((t * (q.fuerte ? 3 : 2) + i / 3) % 1) * 0.5));
        c.strokeStyle = `rgba(255,238,200,${f * (1 - r / (s * 0.72))})`;
        c.lineWidth = s * 0.055;
        c.beginPath();
        c.arc(px, py, r, a + Math.PI - 0.85, a + Math.PI + 0.85);
        c.stroke();
      }
    }
  }
  private agua(x0: number, y0: number, x1: number, y1: number, ahora: number) {
    const { c, e, s } = this, moja = (x: number, y: number) => { const q = e.suelo[y * e.w + x]; return q === AGUA || q === VADO; };
    // la orilla no es recta: cada casilla pone unas cuantas manchas, y la siguiente se le junta
    const charca = (borde: number) => {
      c.beginPath();
      for (let y = Math.max(0, y0); y <= Math.min(e.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(e.w - 1, x1); x++) if (moja(x, y)) {
        const i = y * e.w + x, b = borde * s;
        for (let k = 0; k < 5; k++) {
          const [px, py] = this.aPantalla(x + (azarDe(i, k + 10) - 0.5) * 0.62, y + (azarDe(i, k + 20) - 0.5) * 0.5), r = (0.4 + azarDe(i, k + 30) * 0.13) * s + b;
          c.moveTo(px + r, py);
          c.ellipse(px, py, r, r * K, 0, 0, 7);
        }
        const [px, py] = this.aPantalla(x, y);
        if (x + 1 < e.w && moja(x + 1, y)) c.rect(px, py - s * K * 0.36 - b * K, s, s * K * 0.72 + 2 * b * K);
        if (y + 1 < e.h && moja(x, y + 1)) c.rect(px - s * 0.36 - b, py, s * 0.72 + 2 * b, s * K);
      }
      c.fill();
    };
    // la tierra mojada, cada vez más oscura, y luego el agua
    c.fillStyle = "rgba(48,32,20,.2)";
    for (const b of [0.2, 0.13, 0.07, 0.03]) charca(b);
    this.corriente ??= c.createPattern(this.imgAgua, "repeat");
    const k = (s * 3.4) / 512, [ox, oy] = this.aPantalla(0, 0);
    this.corriente!.setTransform(new DOMMatrix([k, 0, 0, k * K * 0.7, ox + ahora * 0.006, oy + Math.sin(ahora / 1700) * 3]));
    c.fillStyle = this.corriente!;
    charca(-0.02);
    // más honda en medio que en la orilla
    c.fillStyle = "rgba(18,44,50,.22)";
    for (const b of [-0.1, -0.2]) charca(b);
    c.strokeStyle = "rgba(235,250,255,.4)";
    c.lineWidth = Math.max(1, s * 0.022);
    c.lineCap = "round";
    for (let y = Math.max(0, y0); y <= Math.min(e.h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(e.w - 1, x1); x++) if (moja(x, y)) {
      const i = y * e.w + x;
      for (let k = 0; k < 2; k++) {
        const t = (ahora / 2600 + azarDe(i, k)) % 1, [px, py] = this.aPantalla(x - 0.42 + t * 0.6, y - 0.24 + azarDe(i, k + 4) * 0.5);
        c.globalAlpha = Math.sin(Math.PI * t);
        c.beginPath();
        c.moveTo(px, py);
        c.quadraticCurveTo(px + s * 0.09, py - s * 0.03, px + s * 0.18, py);
        c.stroke();
      }
      c.globalAlpha = 1;
      if (e.suelo[i] === VADO) for (const [a, b, r] of [[-0.22, -0.16, 0.2], [0.2, -0.04, 0.17], [-0.06, 0.24, 0.19]]) {
        const [px, py] = this.aPantalla(x + a, y + b);
        c.fillStyle = "rgba(20,34,40,.5)";
        c.beginPath();
        c.ellipse(px, py + s * 0.05, r * s, r * s * 0.66, 0, 0, 7);
        c.fill();
        c.fillStyle = "#b9aa90";
        c.beginPath();
        c.ellipse(px, py, r * s, r * s * 0.62, 0, 0, 7);
        c.fill();
        c.fillStyle = "rgba(255,248,230,.4)";
        c.beginPath();
        c.ellipse(px - r * s * 0.2, py - r * s * 0.16, r * s * 0.55, r * s * 0.26, 0, 0, 7);
        c.fill();
      }
    }
  }
  /** Se calcula en pequeño y se estira: así la luz sale suave. */
  private capaDeLuz(x0: number, y0: number, x1: number, y1: number, lx: number, ly: number, r: number, dia: number) {
    const { e, c, s } = this, w = (x1 - x0) * G, h = (y1 - y0) * G;
    if (w < 1 || h < 1) return;
    if (this.luz.width !== w || this.luz.height !== h || !this.datos) {
      (this.luz.width = w), (this.luz.height = h);
      this.datos = this.lc.createImageData(w, h);
      this.alumbra = new Float32Array(w * h);
    }
    const p = this.datos.data, A = this.alumbra, R = r + 0.75, tapa = (x: number, y: number) => { const q = e.suelo[y * e.w + x]; return q === PENASCO || q === CERCA; };
    const visto = (x: number, y: number) => (x < 0 || y < 0 || x >= e.w || y >= e.h ? 0 : this.brillo[y * e.w + x]);
    // primero, hasta dónde llega la lámpara
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const dx = x0 + (i + 0.5) / G - lx, dy = y0 + (j + 0.5) / G - ly, d = Math.hypot(dx, dy);
      let I = 0;
      if (d < R) {
        I = Math.min(1, Math.pow(1 - d / R, 0.62) * 1.32);
        const n = Math.ceil(d / 0.28);
        let sombra = 0;
        for (let k = 1; k < n; k++) if (tapa(Math.round(lx + (dx * k) / n), Math.round(ly + (dy * k) / n))) sombra += 0.28;
        I *= 1 - tope((sombra - 0.8) / 0.9, 0, 1);
      }
      A[j * w + i] = I;
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const wx = x0 + (i + 0.5) / G, wy = y0 + (j + 0.5) / G, fx = Math.floor(wx), fy = Math.floor(wy), a = wx - fx, b = wy - fy, q = j * w + i;
      // lo que ya se vio queda a la luz de la luna
      const v = (visto(fx, fy) * (1 - a) + visto(fx + 1, fy) * a) * (1 - b) + (visto(fx, fy + 1) * (1 - a) + visto(fx + 1, fy + 1) * a) * b;
      // la orilla de la sombra, borrosa
      const I = i && j && i < w - 1 && j < h - 1 ? (A[q] * 2 + A[q - 1] + A[q + 1] + A[q - w] + A[q + w] + (A[q - w - 1] + A[q - w + 1] + A[q + w - 1] + A[q + w + 1]) * 0.7) / 8.8 : A[q];
      const o = (j * w + i) * 4, base = v * (1 - I * 0.7), n = 1 - dia;
      p[o] = Math.min(255, (6 + 56 * base + 252 * I) * n + 255 * dia);
      p[o + 1] = Math.min(255, (9 + 70 * base + 208 * I) * n + 240 * dia);
      p[o + 2] = Math.min(255, (20 + 112 * base + 146 * I) * n + 220 * dia);
      p[o + 3] = 255;
    }
    this.lc.putImageData(this.datos, 0, 0);
    const [px, py] = this.aPantalla(x0, y0);
    c.globalCompositeOperation = "multiply";
    c.imageSmoothingQuality = "high";
    c.drawImage(this.luz, px, py, (x1 - x0) * s, (y1 - y0) * s * K);
    c.globalCompositeOperation = "source-over";
  }
}
