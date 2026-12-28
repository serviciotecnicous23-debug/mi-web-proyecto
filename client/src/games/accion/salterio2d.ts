/**
 * Lo que se ve de «El salterio»: la tabla de nogal que sale de la penumbra, cuatro cuerdas que vibran, y las cuentas de vidrio que
 * bajan por ellas hasta los aros del puente. La sala se va iluminando con el alivio de Saúl.
 */
import type { EstadoSalterio } from "@shared/arcade/salterio";
import { entre, type Suceso } from "@shared/arcade/base";
import type { Bucle } from "./bucle";
import { pinta, type Escena2D } from "./Lienzo2D";

/** Ámbar, agua, coral y uva: [luz, color, sombra]. */
export const VIDRIOS = [["#fff0c2", "#ffb52e", "#8a4a00"], ["#dafff3", "#35cdb0", "#0a5a50"], ["#ffe1d3", "#ff7a52", "#8d2408"], ["#efe4ff", "#a67cff", "#432088"]];
const LEJOS = 0.32, K = 1 / LEJOS - 1;
type Chispa = { x: number; y: number; vx: number; vy: number; t: number; dura: number; c: number };
type Rotulo = { texto: string; t: number; v: number };

export class Salterio2D implements Escena2D {
  private w = 0;
  private h = 0;
  private fino = 1;
  private cx = 0;
  private gap = 0;
  private r = 0;
  private yp = 0;
  private yv = 0;
  private techo = 0;
  private tabla: HTMLCanvasElement | null = null;
  private vidrios: HTMLCanvasElement[] = [];
  private madera: HTMLImageElement | null = null;
  private vibra = [0, 0, 0, 0];
  private brilla = [0, 0, 0, 0];
  private late = 0;
  private luz = 0.3;
  private reloj = 0;
  private chispas: Chispa[] = [];
  private rotulos: (Rotulo | null)[] = [null, null, null, null];
  private numero: { n: number; t: number } | null = null;
  // la mano: qué dedo va en qué cuerda, las teclas, y los toques que todavía no entran en un cuadro
  private dedos = new Map<number, number>();
  private teclas = new Set<number>();
  private cola = [0, 0, 0, 0];
  private ult = 0;
  private quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  private raton = matchMedia("(hover:hover) and (pointer:fine)").matches;
  private letra = getComputedStyle(document.body).fontFamily;
  constructor(private b: Bucle<EstadoSalterio>, private al: { cuadro: (ahora: number) => void }) {}
  async listas() {
    this.madera = await pinta("mesa3d/t-nogal");
    this.arma();
  }

  // ---------------------------------------------------------------- la mano
  mando() {
    let m = 0;
    for (let c = 0; c < 4; c++) {
      if (this.cola[c]) {
        // un toque nuevo necesita que antes la cuerda se haya soltado
        if (!((this.ult >> c) & 1)) (this.cola[c]--, (m |= 1 << c));
      } else if (this.teclas.has(c) || [...this.dedos.values()].includes(c)) m |= 1 << c;
    }
    return (this.ult = m);
  }
  private aprieta(c: number) {
    if (this.cola[c] < 2) this.cola[c]++;
  }
  tecla(c: number, si: boolean) {
    if (si && !this.teclas.has(c)) (this.teclas.add(c), this.aprieta(c));
    else if (!si) this.teclas.delete(c);
  }
  sueltaTodo() {
    this.dedos.clear();
    this.teclas.clear();
    this.cola = [0, 0, 0, 0];
  }
  baja(x: number, _y: number, ev: PointerEvent) {
    if (this.b.pausa) return;
    const c = entre(Math.round((x - this.cx) / this.gap + 1.5), 0, 3);
    this.dedos.set(ev.pointerId, c);
    this.aprieta(c);
  }
  /** Al deslizar el dedo, suena cada cuerda que cruza, como en un arpa. */
  mueve(x: number, _y: number, ev: PointerEvent) {
    const c = this.dedos.get(ev.pointerId);
    if (c === undefined) return;
    const d = (x - this.cx) / this.gap + 1.5 - c;
    if (Math.abs(d) < 0.68) return;
    const otra = entre(c + (d > 0 ? 1 : -1), 0, 3);
    if (otra === c) return;
    this.dedos.set(ev.pointerId, otra);
    this.aprieta(otra);
  }
  sube(_x: number, _y: number, ev: PointerEvent) {
    this.dedos.delete(ev.pointerId);
  }

  // ---------------------------------------------------------------- el tamaño
  encuadra(w: number, h: number, tapa: { arriba: number; abajo: number }, fino: number) {
    const lados = tapa.arriba < 20, ancho = lados ? Math.min(w - 2 * Math.min(300, w * 0.27) - 56, 600) : Math.min(w, 560);
    Object.assign(this, { w, h, fino, cx: w / 2, gap: ancho * 0.238, techo: tapa.arriba + (lados ? -8 : 2) });
    this.r = Math.min(this.gap * 0.37, 38);
    this.yp = h - entre(h * 0.2, 78, 168);
    this.yv = (this.techo - LEJOS * this.yp) / (1 - LEJOS);
    this.arma();
  }
  /** De qué tamaño y dónde se ve lo que está a `t` (0, en el puente; 1, recién salido). */
  private lugar(c: number, t: number) {
    const p = 1 / (1 + K * t);
    return { p, x: this.cx + (c - 1.5) * this.gap * p, y: this.yv + (this.yp - this.yv) * p };
  }
  private arma() {
    if (!this.w || !this.madera) return;
    const { w, h, fino, cx, gap, yp, yv, techo, r } = this, l = document.createElement("canvas"), c = l.getContext("2d")!;
    l.width = Math.round(w * fino);
    l.height = Math.round(h * fino);
    c.scale(fino, fino);
    const medio = (y: number) => 2.12 * gap * ((y - yv) / (yp - yv)), y0 = Math.max(0, techo - 6), paso = 1.5;
    c.imageSmoothingQuality = "high";
    // la madera se acuesta hacia el fondo: cada renglón toma su pedazo de la veta
    for (let y = y0; y < h; y += paso) {
      const p = (y - yv) / (yp - yv), z = (1 / p - 1) / K, v = (((z * 1.35 + 4) % 1) + 1) % 1, m = medio(y);
      c.drawImage(this.madera, 0, v * 767, 768, 1, cx - m, y, m * 2, paso + 0.6);
    }
    c.globalCompositeOperation = "source-atop";
    let g = c.createLinearGradient(0, y0, 0, h);
    [[0, "#120802f2"], [0.35, "#1c0d04c9"], [0.72, "#2412068c"], [1, "#0d0502d9"]].forEach(([a, x]) => g.addColorStop(a as number, x as string));
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // los cantos: una moldura de oro viejo y su sombra
    c.globalCompositeOperation = "source-over";
    for (const s of [-1, 1]) {
      for (const [de, a, color] of [[1, 1.035, "#6d4215"], [1.004, 1.02, "#e2b25c"], [1.02, 1.035, "#3c2208"], [0.965, 1, "#0006"]] as const) {
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(cx + s * medio(y0) * de, y0);
        c.lineTo(cx + s * medio(h) * de, h);
        c.lineTo(cx + s * medio(h) * a, h);
        c.lineTo(cx + s * medio(y0) * a, y0);
        c.fill();
      }
    }
    // al fondo se pierde en la penumbra
    c.globalCompositeOperation = "destination-in";
    g = c.createLinearGradient(0, y0, 0, y0 + (yp - y0) * 0.34);
    g.addColorStop(0, "#0000");
    g.addColorStop(1, "#000");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    this.tabla = l;
    this.vidrios = VIDRIOS.map((x) => vidrio(x, r, fino));
  }

  // ---------------------------------------------------------------- lo que pasa
  suceso(s: Suceso, texto?: string) {
    const c = s.x ?? 0;
    if (s.t === "pulso") {
      this.late = 1;
      this.numero = s.n! >= 1 && s.n! <= 3 ? { n: s.n!, t: 0 } : null;
    } else if (s.t === "toca") {
      const v = Number(s.k);
      this.vibra[c] = 1;
      this.brilla[c] = v / 3;
      this.rotulos[c] = { texto: texto ?? "", t: 0, v };
      const { x, y } = this.lugar(c, 0);
      if (!this.quieto) for (let i = 0; i < 4 + v * 5; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.5, f = (0.09 + Math.random() * 0.3) * (0.7 + v * 0.16);
        this.chispas.push({ x, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f, t: 0, dura: 380 + Math.random() * 420, c });
      }
    } else if (s.t === "aire") this.vibra[c] = Math.max(this.vibra[c], 0.35);
    else if (s.t === "larga") (this.brilla[c] = 1), (this.vibra[c] = 0.7);
  }

  pinta(c: CanvasRenderingContext2D, dt: number) {
    const { b, w, h, yp, r, gap } = this, e = b.e, alfa = b.corre(dt), ahora = e.n - 1 + alfa, viaje = e.nivel.viaje;
    this.al.cuadro(ahora);
    if (!this.tabla) return;
    this.reloj += dt;
    const baja = (x: number, ms: number) => x * Math.exp(-dt / ms), quiere = entre(e.alivio / 100, 0, 1);
    this.luz += (quiere - this.luz) * (1 - Math.exp(-dt / 500));
    this.late = baja(this.late, 160);
    // la luz de las lámparas: crece con el alivio del rey
    let g = c.createRadialGradient(this.cx, h * 0.46, 10, this.cx, h * 0.46, Math.max(w, h) * 0.72);
    g.addColorStop(0, `rgba(255,190,96,${0.05 + this.luz * 0.5})`);
    g.addColorStop(0.5, `rgba(226,130,48,${this.luz * 0.3})`);
    g.addColorStop(1, "rgba(120,50,10,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    if (this.luz < 0.35) {
      c.fillStyle = `rgba(6,4,16,${(0.35 - this.luz) * 1.3})`;
      c.fillRect(0, 0, w, h);
    }
    c.drawImage(this.tabla, 0, 0, w, h);

    // las cuerdas
    for (let k = 0; k < 4; k++) {
      this.vibra[k] = baja(this.vibra[k], 210);
      this.brilla[k] = baja(this.brilla[k], 260);
      const lejos = this.lugar(k, 1), aqui = this.lugar(k, 0), fondo = { x: this.cx + (k - 1.5) * gap * ((h - this.yv) / (yp - this.yv)), y: h }, sostiene = e.tiene[k] >= 0;
      if (this.brilla[k] > 0.03 || sostiene) {
        const f = Math.max(this.brilla[k], sostiene ? 0.5 : 0);
        g = c.createLinearGradient(0, yp, 0, lejos.y);
        g.addColorStop(0, VIDRIOS[k][1] + hex(f * 0.5));
        g.addColorStop(1, VIDRIOS[k][1] + "00");
        c.fillStyle = g;
        poli(c, [aqui.x - r * 0.95, yp], [aqui.x + r * 0.95, yp], [lejos.x + r * 0.95 * LEJOS, lejos.y], [lejos.x - r * 0.95 * LEJOS, lejos.y]);
      }
      g = c.createLinearGradient(0, lejos.y, 0, h);
      g.addColorStop(0, "#c9a05a00");
      g.addColorStop(0.3, "#dcb878b0");
      g.addColorStop(1, "#ffe9bd");
      c.strokeStyle = g;
      const a = (this.quieto ? 0 : this.vibra[k] * 9) + (sostiene && !this.quieto ? 2.4 : 0), lleva = Math.sin(this.reloj * 0.07 + k) * a;
      for (const [d, ancho, al] of a > 0.4 ? ([[a, 1.1, 0.35], [-a, 1.1, 0.35], [lleva, 2.2, 1]] as const) : ([[0, 2.2, 1]] as const)) {
        c.globalAlpha = al;
        c.lineWidth = ancho;
        c.beginPath();
        c.moveTo(lejos.x, lejos.y);
        c.quadraticCurveTo((lejos.x + aqui.x) / 2 + d, lejos.y + (yp - lejos.y) * 0.62, aqui.x, yp);
        c.lineTo(fondo.x, fondo.y);
        c.stroke();
      }
      c.globalAlpha = 1;
    }

    // el puente: un arco de madera clara, y un aro de bronce por cuerda
    const izq = this.cx - gap * 2.02, der = this.cx + gap * 2.02, gordo = Math.max(9, r * 0.36);
    g = c.createLinearGradient(0, yp - gordo, 0, yp + gordo);
    [[0, "#f7dfae"], [0.45, "#c98f45"], [1, "#4d2a0c"]].forEach(([x, y]) => g.addColorStop(x as number, y as string));
    c.fillStyle = "#0007";
    c.beginPath();
    c.ellipse(this.cx, yp + gordo * 1.25, gap * 2.06, gordo * 0.9, 0, 0, 7);
    c.fill();
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(izq, yp - gordo / 2, der - izq, gordo, gordo / 2);
    c.fill();
    for (let k = 0; k < 4; k++) {
      const { x } = this.lugar(k, 0), si = (this.ult >> k) & 1, R = r * (si ? 1.04 : 1.14 + this.late * 0.05);
      c.fillStyle = "#140b06";
      circulo(c, x, yp, R);
      c.fill();
      g = c.createRadialGradient(x, yp, 1, x, yp, R);
      g.addColorStop(0, VIDRIOS[k][1] + (si ? 192 : 58).toString(16));
      g.addColorStop(1, VIDRIOS[k][1] + (si ? "50" : "10"));
      c.fillStyle = g;
      c.fill();
      c.lineWidth = 5;
      c.strokeStyle = "#5b3510";
      c.stroke();
      c.lineWidth = 3;
      c.strokeStyle = si ? "#fff3cf" : this.late > 0.1 ? "#ffd98a" : "#d9a14a";
      c.stroke();
      if (this.raton && !si) {
        c.fillStyle = "#ffeccac0";
        c.font = `800 ${Math.round(r * 0.62)}px ${this.letra}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("DFJK"[k], x, yp + 1);
      }
    }

    // las colas, los lazos entre las que van juntas y las cuentas, de lejos a cerca
    const l = e.p.cuentas, hasta = ahora + viaje;
    let fin = e.i;
    while (fin < l.length && l[fin].n <= hasta) fin++;
    const desde = Math.max(0, e.i - 12);
    for (let i = fin - 1; i >= desde; i--) {
      const q = l[i], v = e.va[i], tiene = e.tiene[q.c] === i, t = (q.n - ahora) / viaje;
      if (q.dura && (v === 0 || tiene || v < 0)) {
        const t1 = Math.max(tiene || t < 0 ? 0 : t, 0), t2 = Math.min(1, (q.n + q.dura - ahora) / viaje);
        if (t2 > t1 && !(v < 0 && t < -0.25)) {
          const a = this.lugar(q.c, t1), z = this.lugar(q.c, t2), an = r * (tiene ? 0.62 : 0.46);
          g = c.createLinearGradient(0, a.y, 0, z.y);
          const col = v < 0 ? "#8d8378" : VIDRIOS[q.c][1];
          g.addColorStop(0, col + (tiene ? "f0" : "b0"));
          g.addColorStop(1, col + "50");
          c.fillStyle = g;
          poli(c, [a.x - an * a.p, a.y], [a.x + an * a.p, a.y], [z.x + an * z.p, z.y], [z.x - an * z.p, z.y]);
          c.beginPath();
          c.ellipse(z.x, z.y, an * z.p, an * z.p * 0.7, 0, Math.PI, 0);
          c.fill();
        }
      }
      if (v > 0) continue;
      const cerca = v < 0 ? entre(1 + t * 5, 0, 1) : entre((1 - t) * 7, 0, 1);
      if (cerca <= 0) continue;
      const { x, y, p } = this.lugar(q.c, t < 0 ? t * 0.55 : t), im = this.vidrios[q.c], d = (im.width / this.fino) * p;
      const par = i > 0 && l[i - 1].n === q.n && !e.va[i - 1] ? this.lugar(l[i - 1].c, Math.max(0, t)) : null;
      if (par && v === 0) {
        c.strokeStyle = `rgba(255,232,180,${0.75 * cerca})`;
        c.lineWidth = 3.5 * p;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo((x + par.x) / 2, y - r * 1.3 * p, par.x, par.y);
        c.stroke();
      }
      c.globalAlpha = v < 0 ? cerca * 0.55 : cerca;
      if (v < 0) c.filter = "grayscale(1)";
      c.drawImage(im, x - d / 2, y - d / 2, d, d);
      c.filter = "none";
      c.globalAlpha = 1;
    }

    // lo que salta al acertar
    for (let k = 0; k < 4; k++) {
      const f = this.brilla[k];
      if (f > 0.05) {
        const { x } = this.lugar(k, 0);
        c.strokeStyle = VIDRIOS[k][0] + hex(f);
        c.lineWidth = 4 * f;
        circulo(c, x, yp, r * (1.15 + (1 - f) * 0.9));
        c.stroke();
      }
      const o = this.rotulos[k];
      if (o && (o.t += dt) < 620) {
        const { x } = this.lugar(k, 0), s = Math.min(1, o.t / 90), va = entre((620 - o.t) / 260, 0, 1);
        c.globalAlpha = va;
        c.font = `900 ${Math.round((o.v === 3 ? 17 : 15) * (0.7 + 0.3 * s))}px ${this.letra}`;
        c.textAlign = "center";
        c.textBaseline = "alphabetic";
        c.lineWidth = 4;
        c.strokeStyle = "#120804d9";
        c.lineJoin = "round";
        const y = yp - r * 1.5 - (this.quieto ? 0 : o.t * 0.022), mitad = c.measureText(o.texto).width / 2 + 6, X = entre(x, mitad, w - mitad);
        c.strokeText(o.texto, X, y);
        c.fillStyle = o.v === 3 ? "#ffe08a" : o.v === 2 ? "#c9f5df" : "#f1dfca";
        c.fillText(o.texto, X, y);
        c.globalAlpha = 1;
      }
    }
    this.chispas = this.chispas.filter((x) => (x.t += dt) < x.dura);
    for (const x of this.chispas) {
      x.vy += dt * 0.00055;
      x.x += x.vx * dt;
      x.y += x.vy * dt;
      c.globalAlpha = 1 - x.t / x.dura;
      c.fillStyle = VIDRIOS[x.c][x.t < 140 ? 0 : 1];
      circulo(c, x.x, x.y, 2.6 * (1 - x.t / x.dura) + 0.6);
      c.fill();
    }
    c.globalAlpha = 1;
    if (this.numero && (this.numero.t += dt) < 700) {
      const q = this.numero, a = Math.min(1, q.t / 120, (700 - q.t) / 260);
      c.globalAlpha = Math.max(0, a);
      c.font = `italic 700 ${Math.round(Math.min(120, h * 0.2))}px Georgia, "Noto Serif", serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = "#ffe7b4";
      c.shadowColor = "#000";
      c.shadowBlur = 24;
      c.fillText(String(q.n), this.cx, this.techo + (yp - this.techo) * 0.68);
      c.shadowBlur = 0;
      c.globalAlpha = 1;
    }
  }
  /** Dónde está una cuerda, para los avisos que vuelan. */
  en = (c: number) => ({ x: this.lugar(c, 0).x, y: this.yp - this.r * 3 });
}

const hex = (x: number) => Math.round(entre(x, 0, 1) * 255).toString(16).padStart(2, "0");
const circulo = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => (c.beginPath(), c.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2));
function poli(c: CanvasRenderingContext2D, ...p: [number, number][]) {
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}
/** Una cuenta de vidrio soplado, con su resplandor y su aro de oro. */
function vidrio([luz, color, sombra]: string[], r: number, fino: number): HTMLCanvasElement {
  const m = r * 1.75, l = document.createElement("canvas"), c = l.getContext("2d")!;
  l.width = l.height = Math.ceil(m * 2 * fino);
  c.scale(fino, fino);
  c.translate(m, m);
  let g = c.createRadialGradient(0, 0, r * 0.7, 0, 0, m);
  g.addColorStop(0, color + "a8");
  g.addColorStop(1, color + "00");
  c.fillStyle = g;
  c.fillRect(-m, -m, m * 2, m * 2);
  g = c.createRadialGradient(-r * 0.32, -r * 0.38, r * 0.06, 0, 0, r);
  [[0, "#ffffff"], [0.16, luz], [0.52, color], [0.86, sombra], [1, sombra]].forEach(([a, x]) => g.addColorStop(a as number, x as string));
  c.fillStyle = g;
  circulo(c, 0, 0, r);
  c.fill();
  // la luz que atraviesa el vidrio y sale por el otro lado
  g = c.createRadialGradient(r * 0.34, r * 0.42, 0, r * 0.34, r * 0.42, r * 0.62);
  g.addColorStop(0, luz + "b0");
  g.addColorStop(1, luz + "00");
  c.fillStyle = g;
  circulo(c, 0, 0, r * 0.95);
  c.fill();
  c.lineWidth = r * 0.11;
  c.strokeStyle = "#ffe6ab";
  circulo(c, 0, 0, r * 0.95);
  c.stroke();
  c.fillStyle = "#ffffffd9";
  c.beginPath();
  c.ellipse(-r * 0.34, -r * 0.46, r * 0.26, r * 0.15, -0.6, 0, 7);
  c.fill();
  return l;
}
