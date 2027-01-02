/** Lo que se ve en «El racimo de Escol»: la parra colgada del palo, la guía del tiro, la fruta que cae y la canasta de los espías. */
import { ABRE, FRUTAS, LADOS, MIEL, ORILLA, PALO, PODA, RACIMO, VID, lugar, trayecto, type EstadoEscol } from "@shared/arcade/escol";
import type { Suceso } from "@shared/arcade/base";
import type { Bucle } from "./bucle";
import { pinta, sello, type Escena2D } from "./Lienzo2D";

const JUGO = ["#7b4a9e", "#e0403f", "#f08a86", "#8fbf3f", "#b8712e", "#f2cf3b", "#8a6a44", "#7b4a9e"];
const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
type Gota = { x: number; y: number; vx: number; vy: number; r: number; t: number; de: number; c: string };

export class Escol2D implements Escena2D {
  private u = 30;
  private x0 = 0;
  private y0 = 0;
  private w = 0;
  private h = 0;
  private fotos: Record<string, HTMLImageElement> = {};
  private sellos: Record<string, HTMLCanvasElement> = {};
  private fondo: HTMLCanvasElement | null = null;
  private fino = 1;
  private t = 0;
  /** Hacia dónde apunta (de 0 a LADOS), y si se ve la guía. */
  lado = LADOS / 2;
  private ve = false;
  private dedo: number | null = null;
  private gotas: Gota[] = [];
  private golpe: { x: number; y: number; t: number } | null = null;
  private bajo = 0;
  private entra = 1;
  /** Lo que la mano quiere hacer en el cuadro que sigue. */
  private pide = 0;
  /** Lo que se está viendo: la cámara lenta del racimo, la sacudida, las manchas de jugo, las ondas y la escena del final. */
  private lento = 0;
  private temblor = 0;
  private manchas: { x: number; y: number; t: number; c: string; r: number }[] = [];
  private ondas: { x: number; y: number; t: number; c: string; r: number }[] = [];
  private cierre = -1;
  private tecla = 0;
  private corre = 0;
  constructor(private b: Bucle<EstadoEscol>, private av: { cuadro: () => void }) {
    if (import.meta.env.DEV) Object.assign(window, { __ac: { m: this, b } });
  }
  async listas() {
    const l = [...FRUTAS.map((f) => `accion/fr-${f}`), "accion/fr-nudo", "accion/fr-racimo", "accion/fr-hoja", "accion/fr-miel", "accion/fr-podadera", "accion/fr-canasta", "mesa/tx-caoba"];
    const i = await Promise.all(l.map(pinta));
    l.forEach((n, k) => (this.fotos[n.split("/")[1]] = i[k]));
    this.sella();
  }
  private sella() {
    const u = this.u, f = this.fotos, s = this.sellos, n = this.fino;
    if (!f["fr-uva"] || !this.w) return;
    FRUTAS.forEach((x, k) => (s[k] = sello(f[`fr-${x}`], u * 1.03, n, 1.6)));
    s[PALO] = sello(f["fr-nudo"], u * 1.02, n, 1.6);
    s[RACIMO] = sello(f["fr-racimo"], u * 3.2, n, 4);
    s[MIEL] = sello(f["fr-miel"], u * 1.05, n, 1.6);
    s[PODA] = sello(f["fr-podadera"], u * 1.3, n, 1.6);
    s.hoja = sello(f["fr-hoja"], u * 1.7, n, 2);
    s.canasta = sello(f["fr-canasta"], u * 4.2, n, 2);
    // el tablero de vidrio oscuro y el palo de madera no cambian: se pintan una vez
    const l = document.createElement("canvas"), c = l.getContext("2d")!, W = VID.ancho * u, H = 18.4 * u;
    l.width = Math.ceil((W + u) * n);
    l.height = Math.ceil(H * n);
    c.scale(n, n);
    c.translate(u / 2, u);
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#131c0bb8");
    g.addColorStop(0.62, "#18210e96");
    g.addColorStop(1, "#231a0fb0");
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(-u * 0.12, -u * 0.5, W + u * 0.24, H - u * 0.6, u * 0.5);
    c.fill();
    c.strokeStyle = "#f6e2b02e";
    c.lineWidth = 1.5;
    c.stroke();
    this.fondo = l;
  }
  encuadra(w: number, h: number, tapa: { arriba: number; abajo: number }, fino: number) {
    const alto = h - tapa.arriba - tapa.abajo;
    this.w = w;
    this.h = h;
    this.fino = fino;
    this.u = Math.min((w - 6) / (VID.ancho + 0.3), alto / 18);
    this.x0 = (w - VID.ancho * this.u) / 2;
    this.y0 = tapa.arriba + (alto - 18 * this.u) / 2 + this.u * 0.95;
    this.sella();
  }
  /** Un punto de la parra, en la pantalla. */
  en = (x: number, y: number): [number, number] => [this.x0 + x * this.u, this.y0 + y * this.u];

  // ---------------------------------------------------------------- la mano
  mando(): number {
    if (this.tecla) {
      this.corre = Math.min(9, this.corre + 0.35);
      this.lado = Math.max(0, Math.min(LADOS, this.lado + this.tecla * this.corre));
      this.ve = true;
    } else this.corre = 1.5;
    const m = this.pide;
    this.pide = 0;
    return m;
  }
  gira = (d: number) => void (this.tecla = d);
  /** −1 cambia, −2 miel, −3 podadera. */
  haz = (m: number) => void (this.pide = m);
  lanza() {
    if (this.b.e.tiro || this.b.e.fase !== "juego") return;
    this.pide = Math.round(this.lado) + 1;
  }
  private apunta(x: number, y: number) {
    const [cx, cy] = this.en(VID.ancho / 2, VID.mano), a = Math.atan2(x - cx, Math.max(this.u * 0.2, cy - y));
    this.lado = Math.max(0, Math.min(LADOS, (a / ABRE / 2 + 0.5) * LADOS));
    this.ve = true;
  }
  private otra(x: number, y: number) {
    const [nx, ny] = this.en(VID.ancho / 2 + 2.1, VID.mano + 0.45);
    return Math.hypot(x - nx, y - ny) < Math.max(24, this.u);
  }
  baja(x: number, y: number, ev: PointerEvent) {
    if (this.dedo !== null || this.b.pausa || (ev.pointerType === "mouse" && ev.button)) return;
    this.dedo = ev.pointerId;
    if (!this.otra(x, y)) this.apunta(x, y);
  }
  mueve(x: number, y: number, ev: PointerEvent) {
    if (this.dedo === ev.pointerId ? this.ve : ev.pointerType === "mouse" && this.dedo === null) this.apunta(x, y);
  }
  sube(x: number, y: number, ev: PointerEvent) {
    if (this.dedo !== ev.pointerId) return;
    this.dedo = null;
    const ver = this.ve, [, cy] = this.en(0, VID.mano);
    if (ev.pointerType !== "mouse") this.ve = false;
    if (ev.type === "pointercancel" || this.b.pausa) return;
    if (this.otra(x, y) && (!ver || ev.pointerType === "mouse")) return this.haz(-1);
    // soltar por debajo de la mano es arrepentirse
    if (ver && y < cy + this.u * 0.9) this.lanza();
  }

  // ---------------------------------------------------------------- lo que pasa
  suceso(s: Suceso) {
    const calma = quieto();
    if (s.t === "suelta") {
      const j = JUGO[Number(s.k)] ?? "#fff";
      this.salpica(s.x!, s.z!, j, 11);
      if (!calma && this.manchas.length < 40) (this.manchas.push({ x: s.x!, y: s.z!, t: 0, c: j, r: 0.5 + Math.random() * 0.25 }), this.ondas.push({ x: s.x!, y: s.z!, t: 0, c: "#fff4d6", r: 1 }));
    } else if (s.t === "pega") this.golpe = { x: s.x!, y: s.z!, t: 0 };
    else if (s.t === "corta" && !calma) {
      const n = s.n ?? 0;
      this.temblor = Math.max(this.temblor, Math.min(0.2, 0.04 + n * 0.009));
      if (s.x !== undefined) this.ondas.push({ x: s.x, y: s.z!, t: 0, c: "#ffd978", r: Math.min(3.4, 1.4 + n * 0.14) });
    } else if (s.t === "racimo" && !calma) ((this.lento = 1.15), (this.temblor = 0.22));
    else if (s.t === "crece") ((this.bajo = 1), calma || (this.temblor = 0.1));
    else if (s.t === "otra") this.entra = 1;
    else if (s.t === "canasta") {
      const gordo = s.k === String(RACIMO);
      this.salpica(s.x!, s.z! - 0.4, gordo ? JUGO[RACIMO] : "#ffe08a", gordo ? 60 : 4);
      if (gordo && !calma) {
        this.temblor = 0.42;
        this.ondas.push({ x: s.x!, y: s.z! - 0.5, t: 0, c: "#ffd978", r: 4.2 });
        for (let i = 0; i < 14; i++) this.manchas.push({ x: s.x! + (Math.random() - 0.5) * 3.4, y: s.z! - 0.4 + Math.random() * 0.5, t: 0, c: "#d9b98a", r: 0.25 + Math.random() * 0.4 });
      }
    }
  }
  /** Empieza el final: ganando, los dos espías cruzan con el racimo; perdiendo, la parra se apaga. */
  final() {
    this.cierre = quieto() ? -1 : 0;
    this.ve = false;
  }
  private salpica(x: number, y: number, c: string, n: number) {
    if (this.gotas.length > 260 || quieto()) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 3.5, t = 0.35 + Math.random() * 0.35;
      this.gotas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, r: 0.05 + Math.random() * 0.09, t, de: t, c });
    }
  }

  // ---------------------------------------------------------------- pintar
  private pon(c: CanvasRenderingContext2D, k: string | number, x: number, y: number, giro = 0, por = 1, volteada = false) {
    const s = this.sellos[k];
    if (!s) return;
    const w = (s.width / this.fino) * por, h = (s.height / this.fino) * por, [px, py] = this.en(x, y);
    if (!giro && !volteada) return c.drawImage(s, px - w / 2, py - h / 2, w, h);
    c.save();
    c.translate(px, py);
    if (volteada) c.scale(-1, 1);
    c.rotate(giro);
    c.drawImage(s, -w / 2, -h / 2, w, h);
    c.restore();
  }
  pinta(c: CanvasRenderingContext2D, dt: number) {
    // la cámara lenta son menos milisegundos para el mismo juego: sus cuadros no cambian
    const e = this.b.e, s = dt / 1000, a = this.b.corre(this.lento > 0 ? dt * 0.32 : dt), u = this.u, calma = quieto();
    this.lento = Math.max(0, this.lento - s);
    this.av.cuadro();
    if (!this.fondo) return;
    this.t += s;
    if (this.cierre >= 0) this.cierre += s;
    // la sacudida, y un temblor pequeño cuando el próximo tiro en falso la baja
    this.temblor = Math.max(0, this.temblor - s * 0.75);
    const avisa = !calma && e.fin === null && e.nivel.crece - e.secas === 1 && this.t % 1.7 < 0.45 ? 0.05 : 0, tm = this.temblor + avisa;
    c.save();
    if (tm > 0) c.translate(Math.sin(this.t * 61) * tm * u, Math.cos(this.t * 47) * tm * u * 0.6);
    c.imageSmoothingQuality = "high";
    c.drawImage(this.fondo, this.x0 - u / 2, this.y0 - u, this.fondo.width / this.fino, this.fondo.height / this.fino);
    this.bajo = Math.max(0, this.bajo - s * 3.2);
    this.entra = Math.max(0, this.entra - s * 1.5);
    if (this.golpe && (this.golpe.t += s) > 0.6) this.golpe = null;
    const cae = -VID.alto * this.bajo * this.bajo - 13 * this.entra * this.entra * this.entra;
    /** Dónde se ve cada fruta: la parra se mece, y el golpe de la que llega corre por las de al lado. */
    const mueve = (x: number, y: number): [number, number] => {
      let dx = calma ? 0 : Math.sin(this.t * 1.1 + y * 0.28) * y * 0.0055, dy = cae;
      const g = this.golpe;
      if (g && !calma) {
        const qx = x - g.x, qy = y - g.y, d = Math.hypot(qx, qy);
        if (d < 3.4 && d > 0.05) {
          const k = (Math.exp(-g.t * 8) * Math.sin(g.t * 26) * 0.17 * (1 - d / 3.4)) / d;
          dx += qx * k;
          dy += qy * k - 0;
        }
      }
      return [x + dx, y + dy];
    };
    // la línea a la que no debe llegar
    const lim = VID.pierde * VID.alto + 0.35, cerca = e.red.length >= VID.pierde - 2;
    c.save();
    c.setLineDash([u * 0.28, u * 0.24]);
    c.lineWidth = Math.max(1.5, u * 0.05);
    c.strokeStyle = cerca ? `rgba(255,120,84,${0.65 + 0.35 * Math.sin(this.t * 6)})` : "#fff4d638";
    c.beginPath();
    c.moveTo(...this.en(0.25, lim));
    c.lineTo(...this.en(VID.ancho - 0.25, lim));
    c.stroke();
    c.restore();
    // hojas entre la fruta
    c.save();
    c.beginPath();
    c.rect(this.x0 - u * 0.4, this.y0 - u * 0.25, VID.ancho * u + u * 0.8, this.h);
    c.clip();
    // las manchas de jugo, detrás de la fruta
    this.manchas = this.manchas.filter((m) => (m.t += s) < 0.9);
    for (const m of this.manchas) {
      const [px, py] = this.en(m.x, m.y), r = u * m.r * (0.5 + Math.min(1, m.t * 9) * 0.5);
      c.globalAlpha = 0.5 * (1 - m.t / 0.9);
      c.fillStyle = m.c;
      c.beginPath();
      c.arc(px, py, r, 0, 7);
      for (let i = 0; i < 6; i++) {
        const g = i * 1.13 + m.x, d = r * (1.15 + (i % 3) * 0.2);
        c.moveTo(px + Math.cos(g) * d + r * 0.22, py + Math.sin(g) * d);
        c.arc(px + Math.cos(g) * d, py + Math.sin(g) * d, r * 0.22, 0, 7);
      }
      c.fill();
    }
    c.globalAlpha = 0.92;
    e.red.forEach((r, f) => r.forEach((k, i) => {
      if (k < 0 || (i * 5 + k * 3 + r.length) % 4) return;
      const [x, y] = mueve(...lugar(e, f, i));
      this.pon(c, "hoja", x + ((i % 3) - 1) * 0.42, y + 0.18, ((i * 7 + k * 3) % 12) * 0.52, 0.86);
    }));
    c.globalAlpha = 1;
    e.red.forEach((r, f) => r.forEach((k, i) => {
      if (k < 0 || k === ORILLA || k === RACIMO) return;
      const [x, y] = mueve(...lugar(e, f, i));
      this.pon(c, k, x, y, k === PALO ? i : (((i * 13 + k * 5) % 5) - 2) * 0.13);
    }));
    e.red.forEach((r, f) => r.forEach((k, i) => {
      if (k !== RACIMO) return;
      const [x, y] = mueve(...lugar(e, f, i)), brilla = 1 + (calma ? 0 : Math.sin(this.t * 2.2 + i) * 0.012), [px, py] = this.en(x, y), g = c.createRadialGradient(px, py, u * 0.6, px, py, u * 2.1);
      g.addColorStop(0, "#ffdf8a66");
      g.addColorStop(1, "#ffdf8a00");
      c.fillStyle = g;
      c.fillRect(px - u * 2.1, py - u * 2.1, u * 4.2, u * 4.2);
      this.pon(c, RACIMO, x, y, 0, brilla);
    }));
    c.restore();
    this.palo(c);
    this.guia(c, e);
    // perdiendo, la parra se queda sin luz
    const apaga = this.cierre >= 0 && e.fin !== 1 ? Math.min(1, this.cierre / 1.2) : 0;
    if (apaga) {
      c.fillStyle = `rgba(22,14,8,${apaga * 0.66})`;
      c.fillRect(0, 0, this.w, this.h);
      for (let i = 0; i < 12; i++) {
        const t = (this.cierre * 0.75 + i * 0.173) % 1.3;
        c.globalAlpha = apaga * 0.8 * (1 - t / 1.3);
        this.pon(c, "hoja", 0.6 + ((i * 2.7) % VID.ancho), 1 + t * 11, i + this.cierre * 2 + i, 0.55);
      }
      c.globalAlpha = 1;
    }
    // lo que cae, y la canasta por delante
    for (const x of e.caen) {
      const cx = x.ax + (x.x - x.ax) * a, cy = x.ay + (x.y - x.ay) * a + (this.cierre > 0 ? 7 * this.cierre * this.cierre : 0);
      // el racimo grande pesa: deja su estela de luz al caer
      if (x.k === RACIMO && !calma) {
        const [px, py] = this.en(cx, cy), g = c.createRadialGradient(px, py, u * 0.4, px, py, u * 2.6);
        g.addColorStop(0, "#ffd978aa");
        g.addColorStop(1, "#ffd97800");
        c.fillStyle = g;
        c.fillRect(px - u * 2.6, py - u * 2.6, u * 5.2, u * 5.2);
        for (let i = 3; i > 0; i--) {
          c.globalAlpha = 0.16 * (4 - i);
          this.pon(c, RACIMO, cx, cy - i * 0.55, (cx + cy - i * 0.55) * 0.9, 0.92);
        }
        c.globalAlpha = 1;
      }
      this.pon(c, x.k, cx, cy, (x.x + x.y) * 0.9, x.k === RACIMO ? 1.06 : 1);
    }
    // las ondas de cada corte
    this.ondas = this.ondas.filter((o) => (o.t += s) < 0.5);
    for (const o of this.ondas) {
      const [px, py] = this.en(o.x, o.y), t = o.t / 0.5;
      c.globalAlpha = 1 - t;
      c.strokeStyle = o.c;
      c.lineWidth = Math.max(1.5, u * 0.16 * (1 - t));
      c.beginPath();
      c.arc(px, py, u * o.r * (0.25 + 0.75 * (1 - (1 - t) ** 3)), 0, 7);
      c.stroke();
    }
    c.globalAlpha = 1;
    const paso = calma ? 0 : this.t * 7;
    const gana = this.cierre >= 0 && e.fin === 1;
    if (!gana) this.pon(c, "canasta", e.canasta.ax + (e.canasta.x - e.canasta.ax) * a, VID.suelo - 0.5 - Math.abs(Math.sin(paso)) * 0.05, Math.sin(paso) * 0.012, 1, e.canasta.va < 0);
    if (this.cierre < 0) this.mano(c, e);
    const s0 = e.tiro;
    if (s0) this.pon(c, s0.k, s0.ax + (s0.x - s0.ax) * a, s0.ay + (s0.y - s0.ay) * a, s0.k === PODA ? this.t * 14 : this.t * 5);
    // el jugo
    this.gotas = this.gotas.filter((g) => (g.t -= s) > 0);
    for (const g of this.gotas) {
      g.vy += 12 * s;
      g.x += g.vx * s;
      g.y += g.vy * s;
      const [px, py] = this.en(g.x, g.y);
      c.globalAlpha = Math.min(1, (g.t / g.de) * 1.6);
      c.fillStyle = g.c;
      c.beginPath();
      c.arc(px, py, Math.max(1.2, g.r * u), 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
    if (gana) this.vuelta(c, this.cierre);
    c.restore();
  }
  /** Los dos espías cruzan despacio llevando en el palo un racimo enorme, entre rayos de luz y fruta que cae. */
  private vuelta(c: CanvasRenderingContext2D, t: number) {
    const u = this.u, W = VID.ancho, entra = Math.min(1, t / 0.5);
    const g = c.createLinearGradient(0, 0, 0, this.h);
    g.addColorStop(0, `rgba(255,206,110,${0.5 * entra})`);
    g.addColorStop(0.55, `rgba(150,92,30,${0.62 * entra})`);
    g.addColorStop(1, `rgba(40,24,8,${0.75 * entra})`);
    c.fillStyle = g;
    c.fillRect(-u, -u, this.w + 2 * u, this.h + 2 * u);
    const [sx, sy] = this.en(W / 2, 7.4);
    c.fillStyle = `rgba(255,238,180,${0.13 * entra})`;
    for (let i = 0; i < 11; i++) {
      const a = t * 0.25 + (i * Math.PI * 2) / 11;
      c.beginPath();
      c.moveTo(sx, sy);
      c.arc(sx, sy, u * 11, a, a + 0.22);
      c.fill();
    }
    // lluvia de uvas
    for (let i = 0; i < 26; i++) {
      const v = (t * (0.28 + (i % 5) * 0.05) + i * 0.137) % 1;
      c.globalAlpha = entra * 0.9;
      this.pon(c, i % 6, (i * 1.87) % W, -1 + v * 17, i + t * 2, 0.5);
    }
    c.globalAlpha = 1;
    // entran por la izquierda y llegan al centro con el paso marcado: uno delante, otro detrás, y el racimo colgando del palo
    const f = this.fotos["fr-canasta"];
    if (f) {
      const va = Math.min(1, t / 2.2), paso = t * 8, q = (u * 4.4) / f.height, hueco = u * 3.1, izq = f.width * 0.41, der = f.width * 0.4;
      const ancho = (izq + der) * q + hueco, x = -ancho + (W / 2 - ancho / u / 2) * u + ancho + this.x0 - (1 - va) ** 2 * (W * u), sube = (k: number) => (va < 1 ? Math.abs(Math.sin(paso + k)) * u * 0.16 : 0);
      const top = this.y0 + u * 8, palo = top + f.height * q * 0.167;
      c.save();
      c.shadowColor = "#000a";
      c.shadowBlur = u * 0.45;
      c.shadowOffsetY = u * 0.15;
      c.drawImage(f, 0, 0, izq, f.height, x, top - sube(0), izq * q, f.height * q);
      c.drawImage(f, f.width - der, 0, der, f.height, x + izq * q + hueco, top - sube(1.6), der * q, f.height * q);
      c.strokeStyle = "#7a5230";
      c.lineWidth = Math.max(3, u * 0.14);
      c.beginPath();
      c.moveTo(x + izq * q - 2, palo - sube(0));
      c.lineTo(x + izq * q + hueco + 2, palo - sube(1.6));
      c.stroke();
      const pende = Math.sin(paso * 0.5) * 0.09 * (1.1 - va * 0.7), mx = x + izq * q + hueco / 2, my = palo - (sube(0) + sube(1.6)) / 2;
      c.translate(mx, my);
      c.rotate(pende);
      const s = this.sellos[RACIMO], por = 1.3 + (va >= 1 ? Math.sin(t * 5) * 0.02 : 0);
      if (s) {
        const w = (s.width / this.fino) * por, h = (s.height / this.fino) * por;
        c.drawImage(s, -w / 2, -h * 0.12, w, h);
      }
      c.restore();
    }
  }
  /** El palo de donde cuelga todo, con sus hojas. */
  private palo(c: CanvasRenderingContext2D) {
    const u = this.u, [x, y] = this.en(-0.32, -0.62), w = (VID.ancho + 0.64) * u, h = u * 0.62, f = this.fotos["tx-caoba"];
    c.save();
    c.shadowColor = "#000a";
    c.shadowBlur = u * 0.35;
    c.shadowOffsetY = u * 0.14;
    c.fillStyle = "#6d4424";
    c.beginPath();
    c.roundRect(x, y, w, h, h / 2);
    c.fill();
    c.shadowColor = "transparent";
    c.clip();
    if (f) c.drawImage(f, x, y - h, w, w * (f.height / f.width));
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#ffe2b066");
    g.addColorStop(0.35, "#ffd79a14");
    g.addColorStop(1, "#1a0d0499");
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    c.restore();
    for (const [hx, hy, gi, p] of [[0.3, -0.5, 0.4, 0.8], [2.2, -0.72, 2.7, 0.62], [4.1, -0.45, 5.4, 0.7], [6.6, -0.7, 1.5, 0.66], [8.9, -0.48, 3.6, 0.82]] as const) this.pon(c, "hoja", hx, hy, gi + (quieto() ? 0 : Math.sin(this.t * 1.3 + hx) * 0.05), p);
  }
  private guia(c: CanvasRenderingContext2D, e: EstadoEscol) {
    if (!this.ve || e.tiro || e.fase !== "juego" || e.fin !== null || this.b.pausa) return;
    const u = this.u, { va, en } = trayecto(e, Math.round(this.lado)), cada = u * 0.52;
    let sobra = cada * (1 + (this.t * 1.6) % 1), n = 0;
    c.fillStyle = e.mano === PODA ? "#ffd1b8" : "#fff6da";
    c.shadowColor = "#000b";
    c.shadowBlur = 3;
    for (let i = 1; i < va.length; i++) {
      const [x1, y1] = this.en(...va[i - 1]), [x2, y2] = this.en(...va[i]), l = Math.hypot(x2 - x1, y2 - y1);
      for (; sobra < l; sobra += cada) {
        c.globalAlpha = Math.max(0.28, 0.95 - n++ * 0.016);
        c.beginPath();
        c.arc(x1 + ((x2 - x1) * sobra) / l, y1 + ((y2 - y1) * sobra) / l, Math.max(1.6, u * 0.075), 0, 7);
        c.fill();
      }
      sobra -= l;
    }
    c.shadowBlur = 0;
    if (en) {
      c.globalAlpha = 0.5;
      this.pon(c, e.mano, ...en);
      c.globalAlpha = 0.95;
      const [x, y] = this.en(...en);
      c.strokeStyle = "#fff6da";
      c.lineWidth = Math.max(1.5, u * 0.06);
      c.beginPath();
      c.arc(x, y, u * 0.5, 0, 7);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  /** Lo que se tiene en la mano, sobre su aro, y lo que sigue. */
  private mano(c: CanvasRenderingContext2D, e: EstadoEscol) {
    const u = this.u, [x, y] = this.en(VID.ancho / 2, VID.mano), aro = (px: number, py: number, r: number) => {
      const g = c.createLinearGradient(px, py - r, px, py + r);
      g.addColorStop(0, "#ffe6a8");
      g.addColorStop(0.5, "#c98d35");
      g.addColorStop(1, "#7c4c16");
      c.save();
      c.shadowColor = "#000a";
      c.shadowBlur = u * 0.3;
      c.shadowOffsetY = u * 0.1;
      c.fillStyle = g;
      c.beginPath();
      c.arc(px, py, r, 0, 7);
      c.fill();
      c.restore();
      c.fillStyle = "#2a1b0f";
      c.beginPath();
      c.arc(px, py, r * 0.86, 0, 7);
      c.fill();
    };
    aro(x, y, u * 0.82);
    if (!e.tiro && e.fase === "juego") this.pon(c, e.mano, VID.ancho / 2, VID.mano, 0, 1.12);
    if (e.mano >= 6 && !e.tiro) return;
    const [nx, ny] = this.en(VID.ancho / 2 + 2.1, VID.mano + 0.45);
    aro(nx, ny, u * 0.56);
    this.pon(c, e.sigue, VID.ancho / 2 + 2.1, VID.mano + 0.45, 0, 0.78);
  }
}
