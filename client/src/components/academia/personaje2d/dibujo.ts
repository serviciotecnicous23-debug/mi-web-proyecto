// Del personaje al SVG (sin React ni DOM): el mismo texto sirve para la foto quieta (una <img>), para el primer cuadro
// de la vista viva y para las pruebas. Las figuras se arman una vez por aspecto y los retratos se recuerdan.
import { huellaAspecto, type Aspecto } from "@shared/academia-personaje";
import { figuraAlumno } from "./alumno";
import { figuraLlama } from "./llama";
import { figuraAlumnoPintada } from "./pintado";
import { canalesQuietos, marco, type Canales, type Encuadre, type Figura, type Fondo } from "./rig";
import type { Estado } from "./estados";
import { aTexto, Pinceles } from "./svg";

/** Quién se dibuja: el alumno con su aspecto, o una de las figuras de la academia. */
export type Quien = { tipo: "alumno"; aspecto: Aspecto } | { tipo: "llama" };

const figuras = new Map<string, Figura>();

export function claveQuien(q: Quien): string {
  return q.tipo === "alumno" ? `a:${huellaAspecto(q.aspecto)}` : q.tipo;
}

export function figuraDe(q: Quien): Figura {
  const k = claveQuien(q);
  let f = figuras.get(k);
  if (!f) {
    // (el pintado cuando todo lo que lleva ya está pintado; si no, el de formas de siempre)
    f = q.tipo === "alumno" ? (figuraAlumnoPintada(q.aspecto) ?? figuraAlumno(q.aspecto)) : figuraLlama();
    if (figuras.size > 200) figuras.clear();
    figuras.set(k, f);
  }
  return f;
}

export type OpcionesSVG = {
  prefijo: string;
  encuadre: Encuadre;
  fondo?: Fondo;
  ancho?: number;
  alto?: number;
  titulo?: string;
};

/** El SVG entero de un cuadro. Las piezas que se mueven llevan data-r. */
export function svgTexto(fig: Figura, c: Canales, t: number, o: OpcionesSVG): string {
  const f0 = marco(c, fig, t);
  const p = new Pinceles(o.prefijo);
  const cuerpo = fig
    .dibujar(f0, p, o.fondo ?? "nada")
    .map(aTexto)
    .join("");
  const defs = aTexto(p.nodo());
  const [x, y, w, h] = fig.vistas[o.encuadre];
  // (la cara llena su círculo; lo demás se apoya abajo, con los pies en el piso)
  const ajuste = o.encuadre === "cara" || o.encuadre === "pecho" ? "xMidYMid slice" : "xMidYMax meet";
  const tam = o.ancho && o.alto ? ` width="${o.ancho}" height="${o.alto}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="${ajuste}"${tam} aria-hidden="true" focusable="false" style="overflow:visible">${defs}${cuerpo}</svg>`;
}

const retratos = new Map<string, string>();

/** La foto quieta (url de datos) de un estado ya asentado. Se recuerda. */
export function retratoURL(q: Quien, encuadre: Encuadre, estado: Estado = "reposo", fondo: Fondo = "nada"): string {
  const k = `${claveQuien(q)}|${encuadre}|${estado}|${fondo}`;
  const ya = retratos.get(k);
  if (ya) return ya;
  const fig = figuraDe(q);
  const svg = svgTexto(fig, canalesQuietos(fig.m, estado), 0, {
    prefijo: "r",
    encuadre,
    fondo,
  });
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  if (retratos.size > 400) retratos.clear();
  retratos.set(k, url);
  return url;
}

/** ¿Se dibuja con piezas pintadas? Entonces su foto quieta va dentro de la página (retratoSVG), no en una <img>. */
export const esPintado = (q: Quien) => !!figuraDe(q).pintada;

const textos = new Map<string, string>();

/**
 * La foto quieta como SVG para poner dentro de la página (las imágenes pintadas no cargan dentro de una <img>). Cada
 * lugar de la página lleva su `prefijo` (los degradados y recortes no se pisan entre fotos). Se recuerda.
 */
export function retratoSVG(q: Quien, encuadre: Encuadre, prefijo: string, estado: Estado = "reposo", fondo: Fondo = "nada"): string {
  const k = `${claveQuien(q)}|${encuadre}|${estado}|${fondo}|${prefijo}`;
  const ya = textos.get(k);
  if (ya) return ya;
  const fig = figuraDe(q);
  const svg = svgTexto(fig, canalesQuietos(fig.m, estado), 0, { prefijo, encuadre, fondo });
  if (textos.size > 400) textos.clear();
  textos.set(k, svg);
  return svg;
}
