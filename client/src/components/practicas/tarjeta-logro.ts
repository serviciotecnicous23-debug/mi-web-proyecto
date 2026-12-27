// La tarjeta para compartir un logro de la academia (6-dic-2026). Es una imagen de 1080×1350, el tamaño de una
// publicación de Instagram o de un estado de WhatsApp. Lleva:
//   - el fuego de fondo con sus brasas;
//   - la llama;
//   - el título del resultado;
//   - la nota en su anillo y las estrellas;
//   - la materia y la lección;
//   - la fecha y la dirección de la academia.
// No lleva el nombre del alumno. Los textos salen en la lengua de la página (t()).
// Se dibuja en el teléfono, sin pedir nada al servidor, y se comparte con el menú del teléfono o se guarda.
import { t } from "@/idioma/contexto";
import { LLAMA_DENTRO, LLAMA_FUERA } from "./escena";

export type DatosLogro = {
  /** El título del resultado («¡Dominado!», «¡Reto dominado!»…), ya escrito. */
  titulo: string;
  materia: string;
  leccion: string | null;
  puntaje: number;
  /** Las estrellas de la lección (0 a 3), o null si el modo no las da (práctica final, reto). */
  estrellas: number | null;
  /** El reto de dominio: lleva su sello en vez de estrellas. */
  reto: boolean;
  /** Para la fecha (la de la lengua de la página). */
  locale: string;
};

const ANCHO = 1080;
const ALTO = 1350;
// (las letras de la academia: --font-ac-titulo y --font-ac-ui)
const DISPLAY = `"Plus Jakarta Sans", "Archivo", system-ui, sans-serif`;
const SANS = `"Inter", "Archivo", system-ui, sans-serif`;
export const NOMBRE_ARCHIVO = "logro-academia-avivando-el-fuego.png";

/** Un azar que siempre da lo mismo para la misma semilla (las brasas no cambian si se vuelve a dibujar). */
function azarCon(semilla: number) {
  let a = semilla | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

async function cargarFuentes() {
  const f = (document as Document & { fonts?: FontFaceSet }).fonts;
  if (!f?.load) return;
  await Promise.race([
    Promise.all([f.load(`800 80px "Plus Jakarta Sans"`), ...[500, 600, 700, 800].map((peso) => f.load(`${peso} 38px "Inter"`))]),
    new Promise((ok) => window.setTimeout(ok, 1500)),
  ]).catch(() => undefined);
}

function rectanguloRedondo(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/** Parte un texto en renglones que caben en `ancho` (como mucho `max`; el último con «…» si no cabe). */
function renglones(g: CanvasRenderingContext2D, texto: string, ancho: number, max: number): string[] {
  const palabras = texto.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let linea = "";
  for (const p of palabras) {
    const prueba = linea ? `${linea} ${p}` : p;
    if (g.measureText(prueba).width <= ancho || !linea) linea = prueba;
    else {
      out.push(linea);
      linea = p;
    }
  }
  if (linea) out.push(linea);
  if (out.length <= max) return out;
  const cortadas = out.slice(0, max);
  let ultima = cortadas[max - 1];
  while (ultima.length > 1 && g.measureText(`${ultima}…`).width > ancho) ultima = ultima.slice(0, -1);
  cortadas[max - 1] = `${ultima.trimEnd()}…`;
  return cortadas;
}

/** El título en una línea: baja la letra hasta que cabe (como mínimo 52 px; si no, en dos renglones). */
function titulo(g: CanvasRenderingContext2D, texto: string, y: number) {
  let tam = 88;
  g.font = `800 ${tam}px ${DISPLAY}`;
  while (tam > 52 && g.measureText(texto).width > 920) {
    tam -= 4;
    g.font = `800 ${tam}px ${DISPLAY}`;
  }
  const lineas = renglones(g, texto, 920, 2);
  lineas.forEach((l, k) => g.fillText(l, ANCHO / 2, y + (k - (lineas.length - 1) / 2) * tam * 1.05));
}

function llama(g: CanvasRenderingContext2D, cx: number, cy: number, escala: number) {
  g.save();
  g.translate(cx - 12 * escala, cy - 10.5 * escala);
  g.scale(escala, escala);
  g.shadowColor = "rgba(249,115,22,0.9)";
  g.shadowBlur = 18;
  const fuera = g.createLinearGradient(0, 2, 0, 20);
  fuera.addColorStop(0, "#fbbf24");
  fuera.addColorStop(0.6, "#f97316");
  fuera.addColorStop(1, "#dc2626");
  g.fillStyle = fuera;
  g.fill(new Path2D(LLAMA_FUERA));
  g.shadowBlur = 0;
  g.fillStyle = "#fef3c7";
  g.fill(new Path2D(LLAMA_DENTRO));
  g.restore();
}

function anillo(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, puntaje: number) {
  g.save();
  g.lineWidth = 30;
  g.lineCap = "round";
  g.strokeStyle = "rgba(255,255,255,0.1)";
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.stroke();
  const p = Math.max(0, Math.min(100, puntaje)) / 100;
  if (p > 0) {
    const fuego = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    fuego.addColorStop(0, "#fde047");
    fuego.addColorStop(0.5, "#f97316");
    fuego.addColorStop(1, "#dc2626");
    g.strokeStyle = fuego;
    g.shadowColor = "rgba(249,115,22,0.85)";
    g.shadowBlur = 34;
    g.beginPath();
    g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
    g.stroke();
  }
  g.restore();
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#ffffff";
  g.font = `800 ${puntaje === 100 ? 124 : 144}px ${DISPLAY}`;
  g.fillText(String(puntaje), cx, cy - 12);
  g.fillStyle = "rgba(255,255,255,0.72)";
  g.font = `600 40px ${SANS}`;
  g.fillText("/ 100", cx, cy + 82);
  g.textBaseline = "alphabetic";
}

function estrella(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, llena: boolean) {
  g.save();
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  g.closePath();
  if (llena) {
    g.shadowColor = "rgba(251,191,36,0.9)";
    g.shadowBlur = 24;
    g.fillStyle = "#fbbf24";
    g.fill();
  } else {
    g.strokeStyle = "rgba(255,255,255,0.3)";
    g.lineWidth = 4;
    g.lineJoin = "round";
    g.stroke();
  }
  g.restore();
}

/** Dibuja la tarjeta del logro y la da como imagen PNG. */
export async function dibujarLogro(d: DatosLogro): Promise<Blob> {
  await cargarFuentes();
  const c = document.createElement("canvas");
  c.width = ANCHO;
  c.height = ALTO;
  const g = c.getContext("2d");
  if (!g) throw new Error("sin lienzo");

  // el fondo: de la noche arriba a las brasas abajo
  const fondo = g.createLinearGradient(0, 0, 0, ALTO);
  fondo.addColorStop(0, "#130602");
  fondo.addColorStop(0.55, "#2a0c03");
  fondo.addColorStop(1, "#4a1403");
  g.fillStyle = fondo;
  g.fillRect(0, 0, ANCHO, ALTO);
  const brillo = g.createRadialGradient(ANCHO / 2, ALTO + 120, 40, ANCHO / 2, ALTO + 120, 950);
  brillo.addColorStop(0, "rgba(251,146,60,0.8)");
  brillo.addColorStop(0.45, "rgba(234,88,12,0.28)");
  brillo.addColorStop(1, "rgba(234,88,12,0)");
  g.fillStyle = brillo;
  g.fillRect(0, 0, ANCHO, ALTO);
  // las brasas
  const azar = azarCon(d.puntaje * 7919 + d.materia.length * 31 + 13);
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 95; i++) {
    const x = azar() * ANCHO;
    const y = ALTO * (0.2 + azar() * 0.8);
    const r = 1.4 + azar() * 4.2;
    const a = (0.15 + azar() * 0.6) * (y / ALTO);
    const tono = 18 + azar() * 26;
    g.fillStyle = `hsla(${tono}, 100%, 60%, ${a * 0.28})`;
    g.beginPath();
    g.arc(x, y, r * 3.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = `hsla(${tono + 8}, 100%, 72%, ${a})`;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalCompositeOperation = "source-over";
  // el marco fino
  g.strokeStyle = "rgba(251,191,36,0.32)";
  g.lineWidth = 3;
  rectanguloRedondo(g, 34, 34, ANCHO - 68, ALTO - 68, 44);
  g.stroke();

  // arriba: la academia y la llama
  g.textAlign = "center";
  g.fillStyle = "#fbbf24";
  g.font = `700 34px ${SANS}`;
  const conEspacio = g as CanvasRenderingContext2D & { letterSpacing?: string };
  if ("letterSpacing" in conEspacio) conEspacio.letterSpacing = "5px";
  g.fillText(t("Academia Avivando el Fuego").toUpperCase(), ANCHO / 2, 122);
  if ("letterSpacing" in conEspacio) conEspacio.letterSpacing = "0px";
  llama(g, ANCHO / 2, 256, 8.2);

  // el título y la nota
  g.fillStyle = "#ffffff";
  titulo(g, d.titulo, 452);
  anillo(g, ANCHO / 2, 688, 160, d.puntaje);

  // las estrellas o el sello del reto
  if (d.estrellas != null) {
    [0, 1, 2].forEach((i) => estrella(g, ANCHO / 2 + (i - 1) * 118, 932, 44, i < d.estrellas!));
  } else if (d.reto) {
    const texto = t("Reto de dominio").toUpperCase();
    g.font = `800 32px ${SANS}`;
    const w = g.measureText(texto).width + 70;
    const sello = g.createLinearGradient(ANCHO / 2 - w / 2, 0, ANCHO / 2 + w / 2, 0);
    sello.addColorStop(0, "#facc15");
    sello.addColorStop(1, "#d97706");
    g.fillStyle = sello;
    rectanguloRedondo(g, ANCHO / 2 - w / 2, 897, w, 66, 33);
    g.fill();
    g.fillStyle = "#451a03";
    g.fillText(texto, ANCHO / 2, 941);
  }

  // la materia y la lección (entre las dos, tres renglones como mucho)
  g.fillStyle = "#ffffff";
  g.font = `800 46px ${DISPLAY}`;
  const materia = renglones(g, d.materia, 900, 2);
  let y = 1042;
  for (const l of materia) {
    g.fillText(l, ANCHO / 2, y);
    y += 54;
  }
  if (d.leccion) {
    g.fillStyle = "rgba(255,255,255,0.84)";
    g.font = `500 37px ${SANS}`;
    renglones(g, d.leccion, 900, 3 - materia.length).forEach((l, k) => g.fillText(l, ANCHO / 2, y + k * 48));
  }

  // abajo: la fecha y la dirección
  g.fillStyle = "rgba(255,255,255,0.74)";
  g.font = `500 32px ${SANS}`;
  g.fillText(new Date().toLocaleDateString(d.locale, { day: "numeric", month: "long", year: "numeric" }), ANCHO / 2, 1232);
  g.fillStyle = "#fbbf24";
  g.font = `700 36px ${SANS}`;
  g.fillText("ministerioavivandoelfuego.com/academia", ANCHO / 2, 1282);

  return await new Promise<Blob>((ok, mal) => c.toBlob((b) => (b ? ok(b) : mal(new Error("sin imagen"))), "image/png"));
}

/** ¿El teléfono deja compartir esta imagen con su menú (WhatsApp, Instagram…)? */
export function puedeCompartirImagen(blob: Blob): boolean {
  try {
    const archivo = new File([blob], NOMBRE_ARCHIVO, { type: "image/png" });
    return typeof navigator.share === "function" && !!navigator.canShare?.({ files: [archivo] });
  } catch {
    return false;
  }
}

/** Abre el menú de compartir del teléfono con la imagen. Da false si el alumno lo cerró sin compartir. */
export async function compartirImagen(blob: Blob, texto: string): Promise<boolean> {
  const archivo = new File([blob], NOMBRE_ARCHIVO, { type: "image/png" });
  try {
    await navigator.share({ files: [archivo], text: texto });
    return true;
  } catch {
    return false;
  }
}

/** Guarda la imagen en el equipo (en el teléfono queda en descargas o en fotos). */
export function guardarImagen(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = NOMBRE_ARCHIVO;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 5000);
}
