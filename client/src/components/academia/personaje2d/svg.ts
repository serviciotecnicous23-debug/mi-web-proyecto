// El dibujo como datos (docs/academia-personajes-vivos.md): un árbol de SVG que sale igual como texto (las fotos y la
// vista quieta, en una <img>) o como la vista animada (el mismo texto en la página, con las piezas que se mueven
// marcadas con data-r). Así lo puede probar node y no hay dos dibujos distintos del mismo personaje.

export type Valor = string | number | null | undefined | false;
export type Hijo = Nodo | string | null | undefined | false;
export type Nodo = { t: string; a: Record<string, Valor>; h: Hijo[] };

export function el(t: string, a: Record<string, Valor> = {}, ...h: (Hijo | Hijo[])[]): Nodo {
  return { t, a, h: h.flat() };
}
export const g = (a: Record<string, Valor>, ...h: (Hijo | Hijo[])[]) => el("g", a, ...h);

/** Dos decimales: el texto del dibujo queda corto y no cambia por centésimas. */
export const r2 = (v: number) => Math.round(v * 100) / 100;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function aTexto(n: Hijo): string {
  if (!n) return "";
  if (typeof n === "string") return esc(n);
  let s = "<" + n.t;
  for (const k of Object.keys(n.a)) {
    const v = n.a[k];
    if (v === null || v === undefined || v === false) continue;
    s += ` ${k}="${esc(typeof v === "number" ? String(r2(v)) : v)}"`;
  }
  const hijos = n.h.map(aTexto).join("");
  return hijos ? `${s}>${hijos}</${n.t}>` : `${s}/>`;
}

// ---------------------------------------------------------------- colores

function rgb(h: string): [number, number, number] {
  const s = h.replace("#", "");
  const v =
    s.length === 3
      ? s
          .split("")
          .map((c) => c + c)
          .join("")
      : s;
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}
const hex = (r: number, gg: number, b: number) =>
  "#" +
  [r, gg, b]
    .map((x) =>
      Math.max(0, Math.min(255, Math.round(x)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");

export function mezcla(a: string, b: string, t: number): string {
  const x = rgb(a);
  const y = rgb(b);
  return hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
}
/** Hacia un café muy oscuro y cálido (las sombras de caricatura no son grises). */
export const oscuro = (c: string, t: number) => mezcla(c, "#26130c", t);
/** Hacia un blanco cálido. */
export const claro = (c: string, t: number) => mezcla(c, "#fff8ec", t);
/** El contorno de una pieza: su mismo color, mucho más oscuro. */
export const borde = (c: string) => oscuro(c, 0.62);

// ---------------------------------------------------------------- degradados y recortes con nombre único

/**
 * Los degradados y recortes de un dibujo. Cada personaje en la página lleva su prefijo, porque los id de un SVG
 * son de toda la página.
 */
export class Pinceles {
  private lista: Nodo[] = [];
  private hechos = new Map<string, string>();
  private n = 0;
  constructor(private prefijo: string) {}

  id(nombre: string): string {
    return `${this.prefijo}${nombre}${++this.n}`;
  }

  private una(clave: string, hacer: (id: string) => Nodo): string {
    const ya = this.hechos.get(clave);
    if (ya) return ya;
    const id = this.id("p");
    this.lista.push(hacer(id));
    const url = `url(#${id})`;
    this.hechos.set(clave, url);
    return url;
  }

  /** De arriba (o de donde diga) hacia abajo: la luz viene de arriba a la izquierda. */
  lineal(c1: string, c2: string, x1 = 0.2, y1 = 0, x2 = 0.8, y2 = 1): string {
    return this.una(`l${c1}${c2}${x1}${y1}${x2}${y2}`, (id) =>
      el("linearGradient", { id, x1, y1, x2, y2 }, el("stop", { offset: 0, "stop-color": c1 }), el("stop", { offset: 1, "stop-color": c2 })),
    );
  }

  /** Varias paradas: [punto, color, opacidad]. */
  paradas(tipo: "l" | "r", paradas: [number, string, number?][], x: Record<string, number> = {}): string {
    const clave = `${tipo}${JSON.stringify(paradas)}${JSON.stringify(x)}`;
    return this.una(clave, (id) =>
      el(
        tipo === "l" ? "linearGradient" : "radialGradient",
        { id, ...x },
        paradas.map(([o, c, op]) => el("stop", { offset: o, "stop-color": c, "stop-opacity": op ?? 1 })),
      ),
    );
  }

  radial(c1: string, c2: string, cx = 0.42, cy = 0.36, r = 0.7): string {
    return this.paradas(
      "r",
      [
        [0, c1],
        [1, c2],
      ],
      { cx, cy, r },
    );
  }

  /** Un recorte; devuelve la url. El camino puede llevar data-r para moverse. */
  recorte(camino: Nodo): string {
    const id = this.id("c");
    this.lista.push(el("clipPath", { id }, camino));
    return `url(#${id})`;
  }

  nodo(): Nodo {
    return el("defs", {}, this.lista);
  }
}
