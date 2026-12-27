/**
 * Los íconos del juego (docs/guia-visual.md, sección 10): cada emoji de las pantallas y de los datos se dibuja con su
 * ícono pintado, de una sola lámina (docs/arte-de-los-juegos.md, `iconos.webp`; el lugar de cada uno, en iconos-pintados.ts).
 * Lo que no es una cosa (volver a empezar, un aviso, el teléfono) queda con su ícono de línea (lucide).
 * Nada en forma de cruz: por eso el gozo es una llama y no la estrella de cuatro puntas, y no se usan la espada (su
 * guarda), la balanza (poste con travesaño), las estrellitas de cuatro puntas ni los íconos de iglesia o del «+».
 *
 * `<Ico e="🏠" />` dibuja el ícono de un emoji (o el emoji si todavía no tiene); `<ConIcono texto="🏠 Tu casa" />` cambia los
 * emojis de un texto por sus íconos; `<Gozo n={120} />` es la moneda del juego.
 */
import type { ComponentType, CSSProperties, ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  Brain, CircleQuestionMark, Ear, Flag, Frown, ListOrdered, Pointer, RotateCcw, Rows3, Smartphone, Thermometer, TriangleAlert, Wind,
} from "lucide-react";
import { useIdioma } from "@/idioma/contexto";
import { ATLAS, DE_EMOJI, LUGAR, type Pintado } from "./iconos-pintados";

/** Los que se quedan de línea (toman este color). */
const DE_LINEA: Record<string, { c: ComponentType<{ className?: string; "aria-hidden"?: boolean }>; color: string }> = {
  "👂": { c: Ear, color: "#b47a4a" },
  "📱": { c: Smartphone, color: "#8a7a6a" },
  "🔁": { c: RotateCcw, color: "#a8783a" },
  "🔄": { c: RotateCcw, color: "#a8783a" },
  "⚠": { c: TriangleAlert, color: "#e09a1f" },
  "❓": { c: CircleQuestionMark, color: "#b47a4a" },
  "😔": { c: Frown, color: "#7f8fb0" },
  "❌": { c: Frown, color: "#c2604a" },
  "🏁": { c: Flag, color: "#4f8a3f" },
  "🌡": { c: Thermometer, color: "#c2452f" },
  "🔢": { c: ListOrdered, color: "#a8783a" },
  "👉": { c: Pointer, color: "#b47a4a" },
  "🤔": { c: Brain, color: "#8a6ab0" },
  "🧠": { c: Brain, color: "#8a6ab0" },
  "💨": { c: Wind, color: "#8a9aaa" },
  "🟫": { c: Rows3, color: "#8a5a32" },
};

/** El mismo emoji sin el selector de variante (el que decide si va en color). */
const limpio = (e: string | null | undefined) => (e ?? "").replace(/\ufe0f/g, "");

/** La lámina corrida hasta el lugar de un ícono: sirve en cualquier tamaño. */
function lamina(id: Pintado): CSSProperties {
  const i = LUGAR[id];
  return {
    backgroundImage: `url(${ATLAS.url})`,
    backgroundSize: `${ATLAS.columnas * 100}% ${ATLAS.filas * 100}%`,
    backgroundPosition: `${((i % ATLAS.columnas) / (ATLAS.columnas - 1)) * 100}% ${(Math.floor(i / ATLAS.columnas) / (ATLAS.filas - 1)) * 100}%`,
  };
}

/** Un ícono pintado por su nombre. Mide 1,45 veces la letra: crece con ella. */
export function Pintadito({ id, className = "" }: { id: Pintado; className?: string }) {
  return <span className={`inline-block h-[1.45em] w-[1.45em] shrink-0 bg-no-repeat align-[-0.38em] ${className}`} style={lamina(id)} aria-hidden="true" />;
}

/** ¿Tiene ícono este emoji? */
export function tieneIcono(e: string): boolean {
  const k = limpio(e);
  return k in DE_EMOJI || k in DE_LINEA;
}

/** El ícono de un emoji (o el emoji mismo si todavía no tiene). Toma el tamaño de la letra. */
export function Ico({ e, className = "" }: { e: string; className?: string }) {
  const k = limpio(e);
  const pintado = DE_EMOJI[k];
  if (pintado) return <Pintadito id={pintado} className={className} />;
  const linea = DE_LINEA[k];
  if (!linea) return <span className={className} aria-hidden="true">{e}</span>;
  const C = linea.c;
  return (
    <span className={`inline-flex shrink-0 items-center justify-center align-[-0.15em] ${className}`} style={{ color: linea.color }} aria-hidden="true">
      <C className="h-[1.15em] w-[1.15em]" aria-hidden />
    </span>
  );
}

/** Los emojis que tienen ícono, los más largos primero, con su selector de variante o sin él (para separarlos del texto). */
const CON_ICONO = new RegExp(
  `(${[...Object.keys(DE_EMOJI), ...Object.keys(DE_LINEA)]
    .sort((a, b) => b.length - a.length)
    .map((e) => [...e].map((c) => (c === "\u200d" ? c : `${c}\ufe0f?`)).join(""))
    .join("|")})`,
  "gu",
);

/** Un texto con sus emojis dibujados como íconos. El que va al principio queda separado: es la imagen de lo que dice. */
export function ConIcono({ texto, className = "" }: { texto: string; className?: string }) {
  // la frase se traduce entera, antes de sacarle los dibujos: en pedazos ya no estaría en el catálogo
  const { t } = useIdioma();
  if (!texto) return null;
  const puesto = t(texto);
  const listo = puesto === texto ? undefined : "";
  const partes = puesto.split(CON_ICONO);
  if (partes.length === 1) return <>{texto}</>;
  const cuerpo = (desde: number) => partes.slice(desde).map((x, i) => ((i + desde) % 2 ? <Ico key={i} e={x} /> : x));
  if (partes[0]) return <span className={className || undefined} data-no-traducir={listo}>{cuerpo(0)}</span>;
  partes[2] = partes[2].trimStart();
  return (
    <span className={`inline-flex items-center gap-1.5 align-middle ${className}`} data-no-traducir={listo}>
      <Ico e={partes[1]} />
      <span>{cuerpo(2)}</span>
    </span>
  );
}

/** La moneda del juego: la llama del gozo y la cantidad. */
export function Gozo({ n, className = "" }: { n: ReactNode; className?: string }) {
  return (
    <span className={`whitespace-nowrap tabular-nums ${className}`}>
      <Pintadito id="gozo" className="mr-[0.22em]" />
      {n}
    </span>
  );
}

// ---------------------------------------------------------------- para lo que se arma como HTML (los letreros 3D)
const hechos = new Map<string, string | null>();

/** El dibujo (HTML) del ícono de un emoji, o null si no tiene. Se dibuja una vez y se guarda. */
export function htmlDeIcono(e: string): string | null {
  if (hechos.has(e)) return hechos.get(e) ?? null;
  let html: string | null = null;
  if (tieneIcono(e) && typeof document !== "undefined") {
    try {
      const div = document.createElement("div");
      const raiz = createRoot(div);
      flushSync(() => raiz.render(<Ico e={e} />));
      html = div.innerHTML || null;
      raiz.unmount();
    } catch {
      html = null;
    }
  }
  hechos.set(e, html);
  return html;
}

/** Un texto en HTML (los letreros y las burbujas del mundo): sus emojis pasan a su ícono. */
export function htmlConIcono(html: string): string {
  return html.replace(CON_ICONO, (e) => {
    const ico = htmlDeIcono(e);
    return ico ? `<span class="tpl-ico">${ico}</span>` : e;
  });
}

/** Escribe un texto con sus íconos en un letrero del mundo 3D. */
export function rotular(el: HTMLElement, texto: string): void {
  const html = htmlConIcono(texto.replace(/[&<>]/g, (c) => (c === "&" ? "&amp;" : c === "<" ? "&lt;" : "&gt;")));
  if (el.dataset.rotulo === html) return;
  el.dataset.rotulo = html;
  el.innerHTML = html;
}
