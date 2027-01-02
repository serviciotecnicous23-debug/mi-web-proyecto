/**
 * El cordón de grana, de verdad: cómo se reparte en renglones, cuánto se comba con el peso de cada carta y cómo se mece. Va pintado en su
 * lienzo, detrás de las cartas, y es quien las mueve; en cuanto todo está quieto deja de trabajar. Con «reducir movimiento» solo se coloca.
 */
import { quieto } from "@/games/chispa";

/** Un lugar entre dos cartas: `x`, en medio del hueco; `a` y `b`, hasta dónde llega el dedo; `todo`, hasta dónde mientras se lleva una carta. */
export type Lugar = { d: number; f: number; x: number; a: number; b: number; todo: [number, number]; /** Lo ancho del hueco. */ libre: number; /** El mismo lugar, al empezar el renglón de abajo. */ otra: boolean };
export type Reparto = { w: number; h: number; cw: number; ch: number; alto: number; filas: number[]; cartas: { f: number; x: number }[]; lugares: Lugar[] };

const TOPE = 236;
/** Reparte `n` cartas en renglones, como las palabras de un cuento: las columnas que dejan las cartas más grandes, y si da casi igual, en menos renglones. */
export function reparte(n: number, w: number, h: number): Reparto {
  let va: { c: number; f: number; cw: number; ch: number; comba: number; vale: number } | null = null;
  for (let c = Math.min(2, n); c <= Math.min(n, 8); c++) {
    const f = Math.ceil(n / c), comba = 10 + 2.6 * Math.min(c, n), junta = w / c < 130 ? 13 : w / c < 170 ? 17 : 24, ch = Math.min((h - comba) / f - 20, TOPE * 1.25), cw = Math.min(TOPE, (w - junta * (c + 1)) / c, ch * 1.34), vale = Math.min(cw, ch * 1.08);
    if (!va || vale > va.vale * (f < va.f ? 0.92 : 1.02)) va = { c, f, cw, ch: Math.min(ch, cw * 1.32), comba, vale };
  }
  const { c, f, cw, ch, comba } = va!, alto = Math.min((h - comba) / f, ch + 74), sobra = (h - comba - alto * f) * 0.42, paso = w / c, filas = Array.from({ length: f }, (_, i) => sobra + i * alto + 3 + Math.max(0, alto - ch - 18) * 0.4);
  const cartas = Array.from({ length: n }, (_, i) => ({ f: Math.floor(i / c), x: ((i % c) + 0.5) * paso })), lugares: Lugar[] = [];
  for (let r = 0; r < f; r++) {
    const van = Math.min(c, n - r * c);
    for (let k = 0; k <= van; k++) {
      const izq = k ? (k - 0.5) * paso + cw / 2 : -6, der = k < van ? (k + 0.5) * paso - cw / 2 : van < c ? Math.min(w + 6, izq + 96) : w + 6, x = (izq + der) / 2, medio = Math.max(23, Math.min(paso * 0.27, (der - izq) / 2 + 20));
      const fin = k === van && van === c;
      lugares.push({ d: r * c + k, f: r, x, a: !k ? -8 : fin ? Math.min(x - medio, w - 38) : x - medio, b: fin ? w + 8 : !k ? Math.max(x + medio, 38) : x + medio, todo: [k ? (k - 0.5) * paso : -40, k < van ? (k + 0.5) * paso : w + 40], libre: der - izq, otra: k === 0 && r > 0 });
    }
  }
  return { w, h, cw, ch, alto, filas, cartas, lugares };
}

/** Cada renglón es una cuerda de 33 puntos: cada uno tira de los de al lado, y las cartas pesan donde cuelgan. El paso es siempre igual: si cambia de un cuadro a otro, la cuerda se descontrola. */
const N = 33, M = N - 1, TIRA = 6400, PROPIO = 480, ROZA = 3, FIBRA = 16, DT = 0.004;
type Fila = { base: number; va: number; y: Float64Array; v: Float64Array; nace: number; sale: boolean };
type Carta = {
  el: HTMLElement; f: number; x: number;
  /** Lo que le falta para llegar a su sitio, su tamaño y lo ladeada que va. */
  ox: number; oy: number; vx: number; vy: number; s: number; vs: number; a: number; va: number;
  llega: boolean; /** Recién puesta donde no iba: se queda ahí hasta que se cumpla `hasta`, y luego se va sola a su lugar. */ mal: { f: number; x: number; hasta: number } | null;
};
/** Una carta que llega: de dónde sale, cuánto espera y, si no iba ahí, entre cuáles la pusieron. */
export type Llegada = { de?: DOMRect | null; tarda?: number; mal?: [antes: number | null, despues: number | null] };

export class Hilo {
  private g: CanvasRenderingContext2D;
  private filas: Fila[] = [];
  private cartas = new Map<number, Carta>();
  private marcas = new Map<HTMLElement, { f: number; x: number }>();
  private p: Reparto | null = null;
  private id = 0;
  private antes = 0;
  /** Cuánto se sale el cordón por la izquierda, y cuánto mide en total. */
  private margen = 24;
  private largo = 1;
  private abierto: { f: number; x: number } | null = null;
  private luz: { t0: number; ms: number; k: number; pasa: (i: number) => void } | null = null;
  private dorado = 0;
  private duerme = false;
  private resto = 0;
  private otra = false;
  private alLlegar: (id: number) => void;
  constructor(private lienzo: HTMLCanvasElement, private caja: HTMLElement, alLlegar: (id: number) => void) {
    this.g = lienzo.getContext("2d")!;
    this.alLlegar = alLlegar;
  }
  /** Cuelga las cartas de `ids`, por orden, en su reparto. Las que ya estaban se corren por el cordón; las nuevas llegan de `nuevas`. */
  pon(p: Reparto, ids: number[], nuevas: Map<number, Llegada>) {
    const primera = !this.p, calma = quieto(), viejo = this.p;
    this.p = p;
    // va de orilla a orilla de la pantalla
    const cerca = this.caja.getBoundingClientRect(), pant = (this.caja.closest(".mn") ?? this.caja).getBoundingClientRect();
    this.margen = cerca.left - pant.left + 24;
    this.largo = p.w + this.margen + pant.right - cerca.right + 24;
    const dpr = Math.min(2, devicePixelRatio || 1), W = this.largo, H = p.h + 60;
    this.lienzo.style.cssText = `left:${-this.margen}px;top:-40px;width:${W}px;height:${H}px`;
    if (this.lienzo.width !== Math.round(W * dpr) || this.lienzo.height !== Math.round(H * dpr)) ((this.lienzo.width = Math.round(W * dpr)), (this.lienzo.height = Math.round(H * dpr)));
    const donde = new Map([...this.cartas].map(([i, c]) => [i, this.centro(c, viejo!)] as const));
    p.filas.forEach((y, f) => {
      const r = this.filas[f];
      if (r) return void ((r.base = y), (r.sale = false), (calma || primera) && (r.va = y));
      this.filas[f] = { base: y, va: y, y: new Float64Array(N), v: new Float64Array(N), nace: primera || calma ? 1 : 0, sale: false };
      this.reposa(f, []);
    });
    for (let f = p.filas.length; f < this.filas.length; f++) this.filas[f].sale = true;
    const van = new Map<number, Carta>();
    ids.forEach((id, i) => {
      const el = this.caja.querySelector<HTMLElement>(`[data-hecho="${id}"]`), { f, x } = p.cartas[i], v = this.cartas.get(id), n = nuevas.get(id);
      if (!el) return;
      const c: Carta = v ?? { el, f, x, ox: 0, oy: 0, vx: 0, vy: 0, s: 1, vs: 0, a: 0, va: 0, llega: true, mal: null };
      c.el = el;
      van.set(id, c);
      if (calma) return void ((c.f = f), (c.x = x), (c.ox = c.oy = 0), (c.s = 1), (c.mal = null));
      if (v && viejo) {
        // se queda donde se ve, y de ahí se corre
        const [cx, cy] = donde.get(id)!, s = (v.s * viejo.cw) / p.cw;
        ((c.f = f), (c.x = x), (c.s = s), (c.mal = null));
        ((c.ox = cx - x), (c.oy = cy - this.alto(f, x) - (s * p.ch) / 2));
        return;
      }
      c.llega = false;
      if (n?.de?.width) ((c.s = Math.min(1.7, Math.max(0.6, n.de.height / p.ch))), (c.ox = n.de.left + n.de.width / 2 - cerca.left - x), (c.oy = n.de.top + n.de.height / 2 - cerca.top - this.alto(f, x) - (c.s * p.ch) / 2));
      else ((c.oy = -140 - Math.random() * 60), (c.a = 0.2));
      if (n?.tarda) c.mal = { f: -1, x: 0, hasta: performance.now() + n.tarda };
    });
    this.cartas = van;
    // la que se puso donde no iba cuelga un momento allí, entre esas dos
    for (const [id, n] of nuevas) {
      const c = van.get(id);
      if (!c || !n.mal || calma) continue;
      const i = n.mal[0] === null ? undefined : van.get(n.mal[0]), d = n.mal[1] === null ? undefined : van.get(n.mal[1]), paso = p.w / Math.max(1, Math.round(p.w / (p.cartas[1]?.f === 0 ? p.cartas[1].x - p.cartas[0].x : p.w)));
      const en = i && d && i.f === d.f ? { f: i.f, x: (i.x + d.x) / 2 } : i ? { f: i.f, x: Math.min(p.w - p.cw * 0.42, i.x + paso * 0.5) } : { f: d!.f, x: Math.max(p.cw * 0.42, d!.x - paso * 0.5) };
      const [cx, cy] = [c.x + c.ox, this.alto(c.f, c.x) + c.oy];
      c.mal = { ...en, hasta: performance.now() + 640 };
      ((c.ox = cx - en.x), (c.oy = cy - this.alto(en.f, en.x)));
    }
    this.marcas.clear();
    for (const m of this.caja.querySelectorAll<HTMLElement>("[data-marca]")) this.marcas.set(m, { f: Number(m.dataset.f), x: Number(m.dataset.x) });
    if (calma) {
      this.filas.length = p.filas.length;
      for (let f = 0; f < p.filas.length; f++) this.reposa(f, [...van.values()].filter((c) => c.f === f));
      for (const c of van.values()) c.a = this.cuesta(c.f, c.x);
    }
    // recién montadas ya se ven en su sitio, sin esperar al primer cuadro
    this.coloca();
    this.pinta();
    if (!calma) this.anda();
  }
  /** La fuerza con que pesa una carta. */
  private peso = () => 3900 * Math.max(0.8, Math.min(1.7, (this.p!.cw * this.p!.ch) / 17000));
  private nodo = (x: number) => Math.max(0.01, Math.min(M - 0.01, ((x + this.margen) / this.largo) * M));
  /** Deja un renglón como quedaría en reposo con esas cartas. */
  private reposa(f: number, cs: Carta[]) {
    const r = this.filas[f], cargas = [...Array.from({ length: M - 1 }, (_, i) => [i + 1, PROPIO]), ...cs.map((c) => [this.nodo(c.x), this.peso()])];
    for (let i = 0; i < N; i++) ((r.y[i] = cargas.reduce((s, [u, q]) => s + (q * Math.min(i, u) * (M - Math.max(i, u))) / (M * TIRA), 0)), (r.v[i] = 0));
  }
  private alto(f: number, x: number) {
    const r = this.filas[f], u = this.nodo(x), i = Math.floor(u);
    return r.va + r.y[i] + (r.y[i + 1] - r.y[i]) * (u - i);
  }
  /** Lo inclinado que va el cordón ahí: las cartas se ladean un poco con él. */
  private cuesta(f: number, x: number) {
    const r = this.filas[f], i = Math.max(0, Math.min(M - 2, Math.round(this.nodo(x)) - 1)), dx = (this.largo / M) * 2;
    return Math.atan((r.y[i + 2] - r.y[i]) / dx) * 0.3;
  }
  private sitio(c: Carta): { f: number; x: number } {
    return c.mal && c.mal.f >= 0 ? c.mal : c;
  }
  private centro(c: Carta, p: Reparto): [number, number] {
    const { f, x } = this.sitio(c);
    return [x + c.ox, this.alto(f, x) + c.oy + (c.s * p.ch) / 2];
  }
  /** Abre el lugar sobre el que va la carta: las de al lado se apartan. */
  abre(l: { f: number; x: number } | null) {
    if (l?.f === this.abierto?.f && l?.x === this.abierto?.x) return;
    this.abierto = l;
    this.anda();
  }
  /** Un empujoncito: al tocar una carta, o cuando pasa la brisa. */
  empuja(id: number, fuerza: number) {
    const c = this.cartas.get(id);
    if (!c || quieto()) return;
    c.va += fuerza;
    this.golpea(c.f, c.x, Math.abs(fuerza) * 34);
    this.anda();
  }
  /** El renglón de esa carta da un tirón y se queda vibrando (`f` mayor que cero, se tensa hacia arriba) o se afloja (menor, cede). Sin carta, todos. */
  tira(id: number | null, f: number) {
    if (quieto()) return;
    const c = id === null ? undefined : this.cartas.get(id);
    this.filas.forEach((r, k) => {
      if (c && c.f !== k) return;
      for (let i = 1; i < M; i++) r.v[i] -= f * Math.sin((Math.PI * i) / M);
    });
    this.anda();
  }
  brisa() {
    let i = 0;
    for (const id of this.cartas.keys()) this.empuja(id, 0.5 + Math.sin(i++ * 1.1) * 0.35);
  }
  private golpea(f: number, x: number, v: number) {
    const r = this.filas[f], u = this.nodo(x);
    for (let i = 1; i < M; i++) r.v[i] += v * Math.max(0, 1 - Math.abs(i - u) / 5);
  }
  /** Una luz recorre el cordón del primero al último; avisa al pasar por cada carta. */
  recorre(ms: number, pasa: (i: number) => void) {
    if (quieto()) return;
    this.luz = { t0: performance.now(), ms, k: 0, pasa };
    this.anda();
  }
  /** Con el juego en pausa, el cordón también espera. */
  anima(si: boolean) {
    this.duerme = !si;
    if (si) this.anda();
    else this.para();
  }
  private anda() {
    // a media vuelta (una carta que llega, la luz que pasa) no se empieza otra: se sigue con esta
    this.otra = true;
    if (this.id || this.duerme || !this.p || quieto()) return;
    this.antes = performance.now();
    this.id = requestAnimationFrame(this.paso);
  }
  para() {
    cancelAnimationFrame(this.id);
    this.id = 0;
  }
  private paso = (ya: number) => {
    const p = this.p!, s = Math.min(0.034, Math.max(0, (ya - this.antes) / 1000)), veces = Math.floor((this.resto += s) / DT), P = this.peso();
    this.antes = ya;
    this.resto -= veces * DT;
    this.otra = false;
    let mueve = !!this.luz;
    for (const c of this.cartas.values()) {
      if (!c.mal || ya < c.mal.hasta) continue;
      // ya se vio dónde no iba: ahora viaja a su lugar
      if (c.mal.f >= 0) ((c.ox = c.mal.x + c.ox - c.x), (c.oy = this.alto(c.mal.f, c.mal.x) + c.oy - this.alto(c.f, c.x)), (c.vy = -420), (c.llega = false));
      c.mal = null;
    }
    const cargas = this.filas.map(() => [] as [number, number][]);
    for (const c of this.cartas.values()) {
      if (c.mal && c.mal.f < 0) continue;
      const { f, x } = this.sitio(c), k = 1 - Math.min(1, Math.hypot(c.ox - this.aparte(c), c.oy) / 60);
      if (k > 0) cargas[f]?.push([this.nodo(x), P * k]);
    }
    this.filas.forEach((r, f) => {
      const { y, v } = r, F = new Float64Array(N).fill(PROPIO);
      for (const [u, q] of cargas[f]) { const i = Math.floor(u); ((F[i] += q * (1 - u + i)), (F[i + 1] += q * (u - i))); }
      for (let t = 0; t < veces; t++) {
        for (let i = 1, atras = 0; i < M; i++) { const yo = v[i]; v[i] += (TIRA * (y[i - 1] + y[i + 1] - 2 * y[i]) + F[i] - ROZA * yo + FIBRA * (atras + v[i + 1] - 2 * yo)) * DT; atras = yo; }
        for (let i = 1; i < M; i++) y[i] += v[i] * DT;
      }
      for (let i = 1; i < M; i++) if (Math.abs(v[i]) > 1.2) mueve = true;
      r.va += (r.base - r.va) * Math.min(1, s * 11);
      r.nace = r.sale ? r.nace - s * 5 : Math.min(1, r.nace + s * 3.4);
      if (Math.abs(r.base - r.va) > 0.3 || r.nace < 1) mueve = true;
    });
    while (this.filas.length > p.filas.length && this.filas[this.filas.length - 1].nace <= 0) this.filas.pop();
    for (const [id, c] of this.cartas) {
      if (c.mal && c.mal.f < 0) { mueve = true; continue; }
      const { f, x } = this.sitio(c), tx = this.aparte(c), ts = c.mal ? 0.94 : this.abierto?.f === f ? 0.95 : 1, tira = c.llega ? 150 : 118, freno = c.llega ? 17 : 14.5;
      for (let t = 0; t < veces; t++) {
        ((c.vx += (-(c.ox - tx) * tira - c.vx * freno) * DT), (c.ox += c.vx * DT));
        ((c.vy += (-c.oy * tira - c.vy * freno) * DT), (c.oy += c.vy * DT));
        ((c.vs += ((ts - c.s) * 190 - c.vs * 17) * DT), (c.s += c.vs * DT));
        const ta = this.cuesta(f, x) + (c.mal ? 0.07 : 0) - Math.max(-0.2, Math.min(0.2, c.vx * 0.00035));
        ((c.va += ((ta - c.a) * 62 - c.va * 3.4) * DT), (c.a += c.va * DT));
      }
      const lejos = Math.hypot(c.ox - tx, c.oy);
      // al llegar, el cordón se hunde con el golpe y se queda meciendo
      if (!c.llega && lejos < 9) ((c.llega = true), this.golpea(f, x, Math.min(520, 190 + Math.abs(c.vy) * 0.7)), (c.va += (c.vx > 0 ? 1 : -1) * 0.9), !c.mal && this.alLlegar(id));
      if (lejos > 0.4 || Math.abs(c.vx) + Math.abs(c.vy) > 3 || Math.abs(c.va) > 0.02 || Math.abs(ts - c.s) > 0.002) mueve = true;
      if (c.mal) mueve = true;
    }
    this.coloca();
    this.pinta(ya);
    this.id = (mueve || this.otra) && !this.duerme ? requestAnimationFrame(this.paso) : 0;
  };
  /** Cuánto se aparta una carta del lugar que se abre en su renglón. */
  private aparte(c: Carta) {
    const o = this.abierto, { f, x } = this.sitio(c);
    if (!o || o.f !== f || c.mal) return 0;
    const d = x - o.x, paso = this.p!.w / 3;
    return Math.sign(d) * Math.min(30, this.p!.cw * 0.17) * Math.max(0.35, 1.35 - Math.abs(d) / (paso * 1.6));
  }
  private coloca() {
    const { cw } = this.p!;
    for (const c of this.cartas.values()) {
      const { f, x } = this.sitio(c), espera = c.mal && c.mal.f < 0;
      c.el.style.transform = `translate(${(x + c.ox - cw / 2).toFixed(2)}px,${(this.alto(f, x) + c.oy).toFixed(2)}px) rotate(${c.a.toFixed(4)}rad) scale(${c.s.toFixed(4)})`;
      c.el.style.visibility = espera ? "hidden" : "";
      c.el.style.zIndex = c.mal || !c.llega ? "3" : "";
    }
    for (const [el, { f, x }] of this.marcas) if (this.filas[f]) el.style.transform = `translate(-50%,${(this.alto(f, x) - this.p!.filas[f]).toFixed(2)}px)`;
  }
  /** El cordón: dos cabos de lana torcidos, con su sombra en la pared; y la luz, cuando lo recorre. */
  private pinta(ya = performance.now()) {
    const { g, lienzo, margen } = this, p = this.p!, dpr = lienzo.width / lienzo.clientWidth || 1, W = this.largo, gr = Math.max(1, Math.min(1.45, W / 620));
    g.setTransform(dpr, 0, 0, dpr, 0, 40 * dpr);
    g.clearRect(0, -40, W, p.h + 60);
    g.lineCap = "round";
    g.lineJoin = "round";
    // por dónde va la luz
    const l = this.luz, largo = W * p.filas.length, va = l ? Math.min(1, (ya - l.t0) / l.ms) : 0, en = l ? (va < 0.5 ? 2 * va * va * 0.5 + va * 0.5 : 1 - (2 * (1 - va) * (1 - va) * 0.5 + (1 - va) * 0.5)) * largo : 0;
    if (l) {
      for (let i = l.k; i < p.cartas.length && p.cartas[i].f * W + p.cartas[i].x + margen < en; i++) (l.pasa(i), (l.k = i + 1));
      this.dorado = en;
      if (va >= 1) this.luz = null;
    }
    this.filas.forEach((r, f) => {
      if (r.nace <= 0) return;
      const y = (x: number) => { const u = Math.max(0, Math.min(M - 0.001, (x / W) * M)), i = Math.floor(u), t = u - i, a = r.y[Math.max(0, i - 1)], b = r.y[i], c = r.y[i + 1], d = r.y[Math.min(M, i + 2)]; return r.va + 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
      const linea = (dx: number, dy: number, hasta = W) => { g.beginPath(); for (let x = -8; x <= hasta + 8; x += 8) g.lineTo(x + dx, y(x) + dy); };
      g.globalAlpha = Math.max(0, r.nace) * 0.3;
      g.strokeStyle = "#3a1504";
      for (const [q, k] of [[13, 1], [7, 1]]) { linea(4 * gr, 10 * gr); g.lineWidth = q * gr * k; g.stroke(); }
      g.globalAlpha = Math.max(0, r.nace);
      linea(0, 0);
      g.strokeStyle = "#4d0a12";
      g.lineWidth = 10.5 * gr;
      g.stroke();
      // los cabos: cada uno asoma ladeado, oscuro abajo y claro arriba
      const paso = 7.4 * gr, cabos = (rx: number, ry: number, dx: number, dy: number, color: string) => {
        g.fillStyle = color;
        g.beginPath();
        for (let x = 0; x < W; x += paso) { const cy = y(x), q = Math.atan2(y(x + 4) - y(x - 4), 8) - 0.72; g.moveTo(x + dx + Math.cos(q) * rx * gr, cy + dy + Math.sin(q) * rx * gr); g.ellipse(x + dx, cy + dy, rx * gr, ry * gr, q, 0, 6.3); }
        g.fill();
      };
      cabos(6.5, 3.5, 0, 0, "#a5172a");
      cabos(5.2, 2.1, -0.5 * gr, -0.9 * gr, "#cf3044");
      cabos(3, 0.85, -0.7 * gr, -1.9 * gr, "#f38a90");
      const pasado = Math.min(W, this.dorado - f * W);
      if (pasado > 0) {
        g.globalCompositeOperation = "lighter";
        linea(0, -1, pasado);
        g.strokeStyle = "#ffb53c";
        g.globalAlpha = 0.34;
        g.lineWidth = 7 * gr;
        g.stroke();
        if (l && en >= f * W && en < (f + 1) * W) {
          const x = en - f * W, h = y(x), luz = g.createRadialGradient(x, h, 0, x, h, 62 * gr);
          luz.addColorStop(0, "#fffbe8");
          luz.addColorStop(0.16, "#ffdf8acc");
          luz.addColorStop(1, "#ff9a2000");
          g.globalAlpha = 1;
          g.fillStyle = luz;
          g.fillRect(x - 62 * gr, h - 62 * gr, 124 * gr, 124 * gr);
        }
        g.globalCompositeOperation = "source-over";
      }
    });
    g.globalAlpha = 1;
  }
}
