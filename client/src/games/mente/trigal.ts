/**
 * El trigal que se mece al pie de la pantalla: tres filas de espigas, cada una con su resorte, que siguen el viento, las ráfagas y la mano
 * que lleva la gavilla. La luz sube con la racha. Se pinta a 30 cuadros por segundo y descansa cuando se le pide; con «reducir movimiento»,
 * se queda quieto.
 */
import { quieto } from "@/games/chispa";

type Tallo = { x: number; l: number; s: number; cual: number; fase: number; cae: number; hoja: number; a: number; va: number };
/** De la fila del fondo a la de adelante: cuánto sube, a qué distancia va cada tallo, de qué tamaño es la espiga, y sus colores. */
const FILAS = [
  { alto: 0.375, paso: 7, s: 0.33, tono: "#8a4f0c", tinte: 0.5, palo: "#865a1e", grueso: 1.5 },
  { alto: 0.31, paso: 9.5, s: 0.42, tono: "#b8740f", tinte: 0.34, palo: "#a8762a", grueso: 2 },
  { alto: 0.23, paso: 14, s: 0.54, tono: "#e59a24", tinte: 0.26, palo: "#c8954a", grueso: 2.6 },
];
const W = 84, H = 150;

export class Trigal {
  private g: CanvasRenderingContext2D;
  private filas: Tallo[][] = [];
  private tintas: HTMLCanvasElement[] = [];
  private rafagas: { x: number; v: number; f: number }[] = [];
  private motas = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), v: 0.4 + Math.random(), r: 0.8 + Math.random() * 1.6, f: Math.random() * 7 }));
  private mano = { x: 0, k: 0, va: 0 };
  private w = 0;
  private h = 0;
  private escala = 1;
  private luz = 0;
  private sube = 0;
  private t = Math.random() * 20;
  private otra = 2;
  private id = 0;
  private antes = 0;
  private mira: ResizeObserver;
  constructor(private lienzo: HTMLCanvasElement) {
    this.g = lienzo.getContext("2d")!;
    const im = new Image();
    im.onload = () => {
      // las mismas espigas, más oscuras mientras más lejos
      this.tintas = FILAS.map(({ tono, tinte }) => {
        const c = document.createElement("canvas"), p = c.getContext("2d")!;
        c.width = W * 4;
        c.height = H;
        p.drawImage(im, 0, 0);
        p.globalCompositeOperation = "source-atop";
        p.globalAlpha = tinte;
        p.fillStyle = tono;
        p.fillRect(0, 0, W * 4, H);
        return c;
      });
      this.pinta();
    };
    im.src = "/arte-juegos/v1/mente/trigo-espigas.webp";
    this.mira = new ResizeObserver(() => this.siembra());
    this.mira.observe(lienzo);
  }
  private siembra() {
    const { lienzo: c } = this, w = c.clientWidth, h = c.clientHeight, alto = Math.min(h / 0.6, w * 2.3);
    if (!w || !h || (w === this.w && h === this.h)) return;
    ((this.w = w), (this.h = h), (this.escala = Math.min(1.5, devicePixelRatio || 1)));
    c.width = Math.round(w * this.escala);
    c.height = Math.round(h * this.escala);
    this.filas = FILAS.map((f, k) => Array.from({ length: Math.ceil((w + 50) / f.paso) }, (_, i): Tallo => {
      const x = -25 + (i + Math.random() * 0.8) * f.paso, orilla = Math.abs((2 * x) / w - 1) ** 1.7;
      return { x, l: alto * f.alto * (0.8 + 0.42 * orilla) * (0.88 + Math.random() * 0.24), s: f.s * (0.88 + Math.random() * 0.24) * Math.min(1.25, Math.max(0.8, alto / 700)), cual: Math.floor(Math.random() * 4), fase: Math.random() * 6, cae: (Math.random() - 0.5) * 0.3, hoja: Math.random() < 0.34 ? (Math.random() < 0.5 ? -1 : 1) * (0.7 + k * 0.25) : 0, a: 0, va: 0 };
    }));
    this.pinta();
  }
  /** Hacia dónde va la mano, de −1 a 1, y por dónde anda. */
  sigue(k: number, x = this.w / 2) {
    this.mano.va = Math.max(-1, Math.min(1, k));
    if (k) this.mano.x = x;
  }
  /** Una ráfaga que cruza el campo: `de` −1 sopla hacia la izquierda y 1 hacia la derecha; `x`, desde dónde. */
  sopla(de: -1 | 1, f = 0.34, x = de > 0 ? -140 : this.w + 140) {
    if (this.rafagas.length < 5) this.rafagas.push({ x, v: de * (this.w * 0.55 + 260), f: f * de });
  }
  brilla(k: number) {
    this.sube = k;
    if (!this.id) ((this.luz = k), this.pinta());
  }
  anima(si: boolean) {
    cancelAnimationFrame(this.id);
    this.id = 0;
    if (!si || quieto()) return;
    this.antes = performance.now();
    this.id = requestAnimationFrame(this.paso);
  }
  apaga() {
    this.anima(false);
    this.mira.disconnect();
  }
  private paso = (ya: number) => {
    this.id = requestAnimationFrame(this.paso);
    if (ya - this.antes < 31) return;
    const s = Math.min(0.05, (ya - this.antes) / 1000), m = this.mano, ancho = Math.max(150, this.w * 0.3);
    this.antes = ya;
    this.t += s;
    this.luz += (this.sube - this.luz) * Math.min(1, s * 2.4);
    m.k += (m.va - m.k) * Math.min(1, s * 7);
    // cada tanto pasa el viento por su cuenta
    if (this.t > this.otra) ((this.otra = this.t + 3.4 + Math.random() * 3), this.sopla(Math.random() < 0.72 ? 1 : -1, 0.17 + Math.random() * 0.12));
    for (const r of this.rafagas) r.x += r.v * s;
    this.rafagas = this.rafagas.filter((r) => r.x > -420 && r.x < this.w + 420);
    for (const fila of this.filas) for (const q of fila) {
      let a = 0.05 * Math.sin(this.t * 1.05 + q.x * 0.011 + q.fase * 0.25) + 0.032 * Math.sin(this.t * 2.1 + q.x * 0.023 + q.fase);
      for (const r of this.rafagas) a += r.f * Math.exp(-(((q.x - r.x) / 115) ** 2));
      a += m.k * 0.36 * Math.exp(-(((q.x - m.x) / ancho) ** 2));
      q.va += ((a - q.a) * 46 - q.va * 5.4) * s;
      q.a += q.va * s;
    }
    this.pinta();
  };
  private pinta() {
    const { g, w, h, escala: e } = this;
    if (!w || !this.tintas.length) return;
    g.setTransform(e, 0, 0, e, 0, 0);
    g.clearRect(0, 0, w, h);
    g.lineCap = "round";
    const y = h + 6;
    this.filas.forEach((fila, k) => {
      const f = FILAS[k], im = this.tintas[k];
      g.strokeStyle = f.palo;
      g.lineWidth = f.grueso;
      g.beginPath();
      for (const q of fila) {
        const mx = q.x + q.l * 0.55 * Math.sin(q.a * 0.3), my = y - q.l * 0.55;
        g.moveTo(q.x, y);
        g.quadraticCurveTo(mx, my, q.x + q.l * Math.sin(q.a), y - q.l * Math.cos(q.a));
        if (!q.hoja) continue;
        const d = Math.sign(q.hoja), z = Math.abs(q.hoja) * 30;
        g.moveTo(mx, my + 14);
        g.quadraticCurveTo(mx + d * z * 0.4, my - z * 0.6, mx + d * z + q.a * 46, my - z * 0.1);
      }
      g.stroke();
      for (const q of fila) {
        const mx = q.x + q.l * 0.55 * Math.sin(q.a * 0.3), my = y - q.l * 0.55, px = q.x + q.l * Math.sin(q.a), py = y - q.l * Math.cos(q.a), r = Math.atan2(px - mx, my - py) + q.cae, c = Math.cos(r) * q.s * e, s = Math.sin(r) * q.s * e;
        g.setTransform(c, s, -s, c, px * e, py * e);
        g.drawImage(im, q.cual * W, 0, W, H, -W / 2, 3 - H, W, H);
      }
      g.setTransform(e, 0, 0, e, 0, 0);
    });
    // la luz de la racha en las espigas, y la sombra al pie
    g.globalCompositeOperation = "source-atop";
    const luz = g.createLinearGradient(0, h * 0.25, 0, h);
    luz.addColorStop(0, `rgba(255,214,110,${(0.06 + 0.34 * this.luz).toFixed(3)})`);
    luz.addColorStop(0.5, `rgba(255,170,50,${(0.16 * this.luz).toFixed(3)})`);
    luz.addColorStop(0.62, "rgba(64,30,6,.16)");
    luz.addColorStop(1, "rgba(52,24,6,.78)");
    g.fillStyle = luz;
    g.fillRect(0, 0, w, h);
    // el polvo de la siega, que flota a contraluz
    g.globalCompositeOperation = "lighter";
    g.fillStyle = "#ffd98a";
    const n = 9 + Math.round(25 * this.luz);
    for (let i = 0; i < n; i++) {
      const p = this.motas[i], x = ((p.x + this.t * 0.012 * p.v + 0.02 * Math.sin(this.t * 0.7 + p.f)) % 1) * w, z = h * (1 - ((p.y + this.t * 0.03 * p.v) % 1)) * 0.86;
      g.globalAlpha = (0.3 + 0.4 * this.luz) * (0.5 + 0.5 * Math.sin(this.t * 1.6 + p.f));
      g.beginPath();
      g.arc(x, z, p.r * (1 + this.luz * 0.5), 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
  }
}
