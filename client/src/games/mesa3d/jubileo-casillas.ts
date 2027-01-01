/**
 * Lo que va pintado en las casillas de «Jubileo» (pedido de Luis, 31-dic-2026: «no se ven las letras ni las propiedades»). Cada una tiene
 * el color de su grupo, su nombre en letra gruesa y un dibujo claro; el precio va en una placa aparte, que se vuelve del color de quien
 * la compra y dice lo que cuesta caer ahí. Hay dos hojas con los mismos sitios: la de cerca, con nombres, y la de lejos, sin ellos.
 */
import { BufferAttribute, BufferGeometry, CanvasTexture, SRGBColorSpace, TextureLoader, type Texture } from "three";
import { CASILLAS, GRUPOS } from "@shared/mesa/jubileo-tablero";

const ARTE = "/arte-juegos/v1/jubileo2/";
/** Cómo están puestos los dibujos en `dibujos.webp`: de a 8 por fila, en cuadros de 256. */
const ORDEN = "salida arauna obed ofrendas sion jope juicio providencia bosque cedro carcel ancho hornos hananeel babilonia pescado siloe vieja aguas rincon betfage simon marta jerico meson betesda zaqueo emaus alguacil mnason salomon hermosa gaza bernabe tributo maria alto".split(" ");
export const claveDe = (c: number): string => { const k = CASILLAS[c]; return "id" in k ? k.id : k.t === "carta" ? k.m : k.t; };
export const dibujoDe = (clave: string) => `${ARTE}d-${clave}.webp`;

export const esEsquina = (c: number) => c % 10 === 0;
export const ladoDe = (c: number) => Math.floor(c / 10) % 4;
/** Los colores de una casilla: el fuerte (donde va el nombre) y el claro (donde va el dibujo). */
export function trajeDe(c: number): { fuerte: string; claro: string } {
  const k = CASILLAS[c];
  switch (k.t) {
    case "tierra": return { fuerte: FUERTE[k.g], claro: CLARO[k.g] };
    case "camino": return { fuerte: "#5f5245", claro: "#eee3d1" };
    case "estanque": return { fuerte: "#12727b", claro: "#d3f0ee" };
    case "carta": return k.m === "providencia" ? { fuerte: "#5f3f9e", claro: "#e9def9" } : { fuerte: "#a8431f", claro: "#fbe0cf" };
    case "tributo": return { fuerte: "#4d565f", claro: "#e6eaee" };
    case "salida": return { fuerte: "#2d7a46", claro: "#dff3dd" };
    case "carcel": return { fuerte: "#3f4a5a", claro: "#dfe5ec" };
    case "rincon": return { fuerte: "#a8690c", claro: "#fdeeba" };
    default: return { fuerte: "#98291f", claro: "#fadcd5" };
  }
}
/** El color de cada grupo, un poco más hondo para que la letra blanca se lea encima. */
const FUERTE = ["#8a5230", "#1f7fa3", "#9c3a7c", "#c05f0c", "#b5302b", "#997400", "#2c7d45", "#3049a8"];
const CLARO = ["#f5e3d3", "#d9f0f8", "#f8dff0", "#fde6cc", "#fbdcd8", "#fbf0bf", "#daf1de", "#dde4fa"];
if (FUERTE.length !== GRUPOS.length) throw new Error("FUERTE");

/** En las casillas paradas, dónde se juntan el dibujo y el nombre (ahí va la placa del precio). */
const RAYA = 300;
/** Los pedazos de la hoja del centro: el nombre del juego y el dorso de los dos mazos (u0, v0, u1, v1). */
export const CENTRO = { titulo: [0, 0.6, 1, 1], providencia: [0, 0, 0.5, 0.6], ofrendas: [0.5, 0, 1, 0.6] } satisfies Record<string, Pedazo>;
type Pedazo = [u0: number, v0: number, u1: number, v1: number];
/** Cada unidad del tablero son 300 píxeles de la hoja: 18 casillas paradas, 18 acostadas y 4 esquinas. */
const U = 300, ANCHO = 4096, ALTO = 2048;
type Celda = [x: number, y: number, w: number, h: number];
const CELDAS: Celda[] = (() => {
  let p = 0, a = 0, e = 0;
  return CASILLAS.map((_, c): Celda => {
    if (esEsquina(c)) return [1524 + e++ * 514, 516, 510, 510];
    if (ladoDe(c) % 2) { const i = a++; return [(i % 7) * 514 + 2, 1030 + Math.floor(i / 7) * 304, 510, 300]; }
    const i = p++;
    return [(i % 13) * 304 + 2, Math.floor(i / 13) * 514 + 2, 300, 510];
  });
})();
/** Pone en la losa de una casilla (centrada en 0, 0) su pedazo de la hoja. */
export function vistela(g: BufferGeometry, c: number, w: number, d: number): BufferGeometry {
  const [x, y, cw, ch] = CELDAS[c], p = g.getAttribute("position"), uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) uv.set([(x + (p.getX(i) / w + 0.5) * cw) / ANCHO, 1 - (y + (p.getZ(i) / d + 0.5) * ch) / ALTO], i * 2);
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  return g;
}

/** Una losa con el pedazo entero de una imagen encima (la de arriba de la imagen es la de atrás). */
export function plana(g: BufferGeometry, w: number, d: number): BufferGeometry {
  const p = g.getAttribute("position"), uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) uv.set([p.getX(i) / w + 0.5, 0.5 - p.getZ(i) / d], i * 2);
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  return g;
}

const LETRA = "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const lienzo = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: w, height: h });
function textura(c: HTMLCanvasElement) {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** Cuánto se aprieta la letra a lo ancho: así un nombre largo entra más grande. */
const APRIETA = 0.88;
/** Parte un nombre en renglones que quepan en `w` por `h`, con la letra más grande que se pueda (y pocos renglones, si da casi igual). */
function renglones(x: CanvasRenderingContext2D, s: string, w: number, h: number, px0: number, min: number): { l: string[]; px: number } {
  // un nombre con guion («Obed-edom») también se puede partir ahí
  const trozos = s.split(" ").flatMap((p) => p.split(/(?<=-)/).map((t, i) => ({ t, pega: i > 0 })));
  x.font = `700 100px ${LETRA}`;
  const mide = (y: string) => (x.measureText(y).width * APRIETA) / 100;
  let mejor: { l: string[]; px: number } | null = null;
  // todas las maneras de partirlo, de un renglón a cuatro
  for (let m = 0; m < 1 << (trozos.length - 1); m++) {
    const l = [trozos[0].t];
    for (let i = 1; i < trozos.length; i++) if (m & (1 << (i - 1))) l.push(trozos[i].t);
    else l[l.length - 1] += (trozos[i].pega ? "" : " ") + trozos[i].t;
    if (l.length > 4) continue;
    const px = Math.min(px0, h / (l.length * INTERLINEA), w / Math.max(...l.map(mide)));
    if (!mejor || px * (1 - 0.07 * l.length) > mejor.px * (1 - 0.07 * mejor.l.length)) mejor = { l, px };
  }
  return { l: mejor!.l, px: Math.max(min, mejor!.px) };
}
const INTERLINEA = 1;
/** Un letrero en letra gruesa, centrado en (cx, cy), que cabe en `w` por `h`. */
function letrero(x: CanvasRenderingContext2D, s: string, cx: number, cy: number, w: number, h: number, px0: number, min: number, color = "#fff", sombra = "rgba(0,0,0,.45)") {
  const { l, px } = renglones(x, s, w, h, px0, min);
  x.font = `700 ${px}px ${LETRA}`;
  x.textAlign = "center";
  x.textBaseline = "alphabetic";
  l.forEach((y, i) => {
    const k = Math.min(APRIETA, w / x.measureText(y).width);
    x.save();
    x.translate(cx, cy + (i - (l.length - 1) / 2) * px * INTERLINEA + px * 0.35);
    x.scale(k, 1);
    x.fillStyle = color;
    x.shadowColor = sombra;
    x.shadowBlur = px * 0.06;
    x.shadowOffsetY = px * 0.035;
    x.fillText(y, 0, 0);
    x.restore();
  });
}
const mezclaColor = (a: string, b: string, k: number) => {
  const n = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * k)).join(",")})`;
};
function redondo(x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(a + r, b);
  x.arcTo(a + w, b, a + w, b + h, r);
  x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r);
  x.arcTo(a, b, a + w, b, r);
  x.closePath();
}

export class Casillas {
  private c: HTMLCanvasElement;
  private l: HTMLCanvasElement;
  readonly cerca: CanvasTexture;
  readonly lejos: CanvasTexture;
  private m = lienzo(1024, 640);
  /** El nombre del juego y el dorso de los mazos. */
  readonly centro = textura(this.m);
  private dibujos = new Image();
  /** El campo de adentro, con los cuatro caminos y el piso de la ciudad. */
  readonly suelo: Texture;
  /** Cuando ya está todo pintado con los dibujos y la letra de verdad. */
  readonly listas: Promise<unknown>;
  constructor(private textos: { nombre: (c: number) => string; titulo: string; mazos: { providencia: string; ofrendas: string } }, fina: boolean, alPintar: () => void) {
    const k = fina ? 1 : 0.5;
    this.c = lienzo(ANCHO * k, ALTO * k);
    this.l = lienzo(ANCHO * 0.5, ALTO * 0.5);
    this.cerca = textura(this.c);
    this.lejos = textura(this.l);
    this.dibujos.src = `${ARTE}dibujos.webp`;
    this.pinta();
    let ya: () => void;
    const suelo = new Promise<void>((si) => (ya = si));
    this.suelo = new TextureLoader().load(`${ARTE}suelo.webp`, () => ya(), undefined, () => ya());
    this.suelo.colorSpace = SRGBColorSpace;
    this.suelo.anisotropy = 8;
    this.listas = Promise.all([suelo, this.dibujos.decode().catch(() => {}), document.fonts?.load(`700 40px ${LETRA}`).catch(() => {}), document.fonts?.load(`900 40px 'Archivo Expanded'`).catch(() => {})]).then(() => (this.pinta(), alPintar()));
  }
  private dibujo(x: CanvasRenderingContext2D, clave: string, cx: number, cy: number, t: number) {
    if (!this.dibujos.complete || !this.dibujos.naturalWidth) return;
    const i = ORDEN.indexOf(clave);
    // la sombra en el piso, y el dibujo encima
    x.save();
    x.translate(cx, cy + t * 0.44);
    x.scale(1, 0.2);
    const s = x.createRadialGradient(0, 0, 0, 0, 0, t * 0.46);
    s.addColorStop(0, "rgba(70,40,10,.34)");
    s.addColorStop(1, "rgba(70,40,10,0)");
    x.fillStyle = s;
    x.fillRect(-t / 2, -t / 2, t, t);
    x.restore();
    x.drawImage(this.dibujos, (i % 8) * 256, Math.floor(i / 8) * 256, 256, 256, cx - t / 2, cy - t / 2, t, t);
  }
  private pinta() {
    for (const [lienzo, lejos] of [[this.c, false], [this.l, true]] as const) {
      const x = lienzo.getContext("2d")!, k = lienzo.width / ANCHO;
      x.setTransform(k, 0, 0, k, 0, 0);
      x.imageSmoothingQuality = "high";
      x.clearRect(0, 0, ANCHO, ALTO);
      CASILLAS.forEach((_, c) => {
        const [a, b, w, h] = CELDAS[c];
        x.save();
        x.beginPath();
        x.rect(a - 2, b - 2, w + 4, h + 4);
        x.clip();
        x.translate(a, b);
        if (lejos) this.deLejos(x, c, w, h);
        else this.deCerca(x, c, w, h);
        x.restore();
      });
    }
    this.pintaCentro();
    this.cerca.needsUpdate = this.lejos.needsUpdate = this.centro.needsUpdate = true;
  }
  private pintaCentro() {
    const x = this.m.getContext("2d")!, { titulo, mazos } = this.textos;
    x.clearRect(0, 0, 1024, 640);
    // el nombre, como tallado y dorado en la piedra
    x.save();
    x.font = `900 190px 'Archivo Expanded', ${LETRA}`;
    x.textAlign = "center";
    const s = titulo.toUpperCase(), k = Math.min(1, 960 / x.measureText(s).width), oro = x.createLinearGradient(0, 50, 0, 200);
    oro.addColorStop(0, "#e9b64a");
    oro.addColorStop(0.5, "#b9791d");
    oro.addColorStop(1, "#8a5212");
    x.translate(512, 192);
    x.scale(k, 1);
    x.lineJoin = "round";
    x.lineWidth = 16;
    x.strokeStyle = "#fff3d3";
    x.shadowColor = "rgba(70,40,10,.55)";
    x.shadowBlur = 14;
    x.shadowOffsetY = 8;
    x.strokeText(s, 0, 0);
    x.shadowColor = "transparent";
    x.setTransform(k, 0, 0, 1, 512, 192);
    x.fillStyle = oro;
    x.fillText(s, 0, 0);
    x.restore();
    (["providencia", "ofrendas"] as const).forEach((m, i) => {
      x.save();
      x.translate(i * 512, 256);
      x.beginPath();
      x.rect(0, 0, 512, 384);
      x.clip();
      const g = x.createRadialGradient(256, 150, 10, 256, 192, 330), [a, b] = m === "providencia" ? ["#8c6ad0", "#4b2f86"] : ["#d9683a", "#86300f"];
      g.addColorStop(0, a);
      g.addColorStop(1, b);
      x.fillStyle = g;
      x.fillRect(0, 0, 512, 384);
      redondo(x, 20, 20, 472, 344, 34);
      x.lineWidth = 7;
      x.strokeStyle = "#ffe2a0";
      x.stroke();
      this.dibujo(x, m, 256, 148, 232);
      letrero(x, mazos[m], 256, 306, 430, 80, 74, 40);
      x.restore();
    });
  }
  /** El papel claro donde va el dibujo, con luz en el medio. */
  private papel(x: CanvasRenderingContext2D, claro: string, a: number, b: number, w: number, h: number) {
    x.fillStyle = claro;
    x.fillRect(a - 2, b - 2, w + 4, h + 4);
    const g = x.createRadialGradient(a + w / 2, b + h * 0.45, 0, a + w / 2, b + h * 0.45, Math.max(w, h) * 0.62);
    g.addColorStop(0, "rgba(255,255,255,.95)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(a - 2, b - 2, w + 4, h + 4);
  }
  private banda(x: CanvasRenderingContext2D, fuerte: string, a: number, b: number, w: number, h: number) {
    const g = x.createLinearGradient(0, b, 0, b + h);
    g.addColorStop(0, mezclaColor(fuerte, "#ffffff", 0.13));
    g.addColorStop(1, mezclaColor(fuerte, "#000000", 0.12));
    x.fillStyle = g;
    x.fillRect(a - 2, b, w + 4, h + 2);
  }
  private deCerca(x: CanvasRenderingContext2D, c: number, w: number, h: number) {
    const { fuerte, claro } = trajeDe(c), k = CASILLAS[c], nombre = this.textos.nombre(c), placa = "precio" in k || k.t === "tributo", clave = claveDe(c);
    if (esEsquina(c)) {
      this.papel(x, claro, 0, 0, w, h);
      this.dibujo(x, clave, w / 2, 176, 340);
      this.banda(x, fuerte, 0, 352, w, h - 352);
      x.fillStyle = "#ffe2a0";
      x.fillRect(-2, 348, w + 4, 7);
      letrero(x, nombre, w / 2, 431, w - 40, 146, 76, 34);
    } else if (ladoDe(c) % 2) {
      // acostada: el dibujo del lado de afuera y el nombre del lado de la ciudad
      const der = ladoDe(c) === 1, di = 206, dx = der ? w - di : 0, nx = der ? 0 : di, nw = w - di;
      this.papel(x, claro, dx, 0, di, h);
      this.dibujo(x, clave, dx + di / 2, h * 0.47, 196);
      this.banda(x, fuerte, nx, -2, nw, h + 2);
      x.fillStyle = "#ffe2a0";
      x.fillRect(der ? nw - 3 : nx - 3, -2, 6, h + 4);
      letrero(x, nombre, nx + nw / 2, placa ? 98 : h / 2, nw - 24, placa ? 166 : 250, 62, 32);
    } else {
      this.papel(x, claro, 0, 0, w, RAYA);
      this.dibujo(x, clave, w / 2, placa ? 130 : 148, placa ? 250 : 272);
      this.banda(x, fuerte, 0, RAYA, w, h - RAYA);
      x.fillStyle = "#ffe2a0";
      x.fillRect(-2, RAYA - 3, w + 4, 6);
      letrero(x, nombre, w / 2, placa ? 423 : 404, w - 26, placa ? 160 : 190, 62, 32);
    }
  }
  /** Desde lejos no se lee un nombre: queda el color, el dibujo bien grande y el lugar de la placa. */
  private deLejos(x: CanvasRenderingContext2D, c: number, w: number, h: number) {
    const { fuerte, claro } = trajeDe(c), clave = claveDe(c), k = CASILLAS[c], placa = "precio" in k || k.t === "tributo";
    this.banda(x, fuerte, 0, -2, w, h + 2);
    const caja = (a: number, b: number, cw: number, ch: number, r: number) => {
      x.save();
      redondo(x, a, b, cw, ch, r);
      x.clip();
      this.papel(x, claro, a, b, cw, ch);
      x.restore();
    };
    if (esEsquina(c)) return caja(26, 26, w - 52, h - 52, 60), this.dibujo(x, clave, w / 2, h / 2, 430);
    if (ladoDe(c) % 2) {
      const der = ladoDe(c) === 1, t = h - 20, a = placa ? (der ? w - t - 10 : 10) : (w - t) / 2;
      caja(a, 10, t, t, 40);
      return this.dibujo(x, clave, a + t / 2, h / 2, t * 0.96);
    }
    const t = w - 20, b = placa ? 10 : (h - t) / 2;
    caja(10, b, t, t, 40);
    this.dibujo(x, clave, w / 2, b + t / 2, t * 0.96);
  }
  suelta() {
    this.cerca.dispose();
    this.lejos.dispose();
    this.centro.dispose();
    this.suelo.dispose();
  }
}

// ---------------------------------------------------------------- las placas del precio
/** Lo que dice una placa: el precio (sin dueño), la renta de ahora (con dueño) o que está empeñada. */
export type Placa = { texto: string; color: string | null; empeno?: boolean };
const PW = 256, PH = 112, COLUMNAS = 4;
/** Una hoja chica con la placa de cada lugar: así una compra no obliga a pintar el tablero entero. */
export class Placas {
  private c = lienzo(PW * COLUMNAS, PH * 8);
  readonly textura = textura(this.c);
  private dicho = new Map<number, string>();
  constructor(private cuales: number[]) {}
  sitio(c: number): Pedazo {
    const i = this.cuales.indexOf(c), x = (i % COLUMNAS) / COLUMNAS, y = Math.floor(i / COLUMNAS) / 8;
    return [x, 1 - y - 1 / 8, x + 1 / COLUMNAS, 1 - y];
  }
  /** Cambia lo que dice una placa; devuelve si cambió. */
  pon(c: number, p: Placa): boolean {
    const clave = `${p.texto}|${p.color}|${p.empeno}`;
    if (this.dicho.get(c) === clave) return false;
    this.dicho.set(c, clave);
    const x = this.c.getContext("2d")!, i = this.cuales.indexOf(c);
    x.save();
    x.translate((i % COLUMNAS) * PW, Math.floor(i / COLUMNAS) * PH);
    x.clearRect(0, 0, PW, PH);
    x.shadowColor = "rgba(40,20,0,.5)";
    x.shadowBlur = 8;
    x.shadowOffsetY = 4;
    redondo(x, 10, 8, PW - 20, PH - 22, (PH - 22) / 2);
    x.fillStyle = p.empeno ? "#8b8379" : (p.color ?? "#fff8e6");
    x.fill();
    x.shadowColor = "transparent";
    x.lineWidth = 6;
    x.strokeStyle = p.color || p.empeno ? "#fff6df" : "#d9a441";
    x.stroke();
    letrero(x, p.texto, PW / 2, PH / 2 - 3, PW - 52, 90, 74, 30, p.color || p.empeno ? "#fff" : "#3a2208", p.color || p.empeno ? "rgba(0,0,0,.4)" : "transparent");
    x.restore();
    this.textura.needsUpdate = true;
    return true;
  }
  /** Cuando ya llegó la letra: se pinta todo otra vez. */
  olvida() {
    this.dicho.clear();
  }
  suelta() {
    this.textura.dispose();
  }
}
/** Un cuadro acostado en el tablero, con su pedazo de una hoja. */
export function cuadro(x: number, y: number, z: number, w: number, d: number, [u0, v0, u1, v1]: Pedazo): BufferGeometry {
  const g = new BufferGeometry(), a = w / 2, b = d / 2;
  g.setAttribute("position", new BufferAttribute(new Float32Array([x - a, y, z + b, x + a, y, z + b, x + a, y, z - b, x - a, y, z + b, x + a, y, z - b, x - a, y, z - b]), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(Array.from({ length: 6 }, () => [0, 1, 0]).flat()), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1]), 2));
  return g;
}
