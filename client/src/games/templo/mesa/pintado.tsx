/**
 * Lo pintado de los juegos de mesa (docs/arte-de-los-juegos.md): las piezas, las maderas, el paño, la piedra y las cartas, con
 * el mismo estilo de las portadas. Vive en client/public/arte-juegos/v1/mesa/ y sirve igual en la ciudad y afuera.
 */
import { memo, type CSSProperties } from "react";

export const pintada = (n: string) => `/arte-juegos/v1/mesa/${n}.webp`;
const fondo = (n: string) => `url(${pintada(n)})`;

/** Una casilla de madera: cada una toma otro pedazo de la tabla, así la veta no se repite. */
export const losa = (oscura: boolean, k: number): CSSProperties => ({
  backgroundColor: oscura ? "#8a4a26" : "#e6b56c",
  backgroundImage: fondo(oscura ? "tx-caoba" : "tx-miel"),
  backgroundSize: "430%",
  backgroundPosition: `${(k * 37) % 101}% ${(k * 59) % 101}%`,
});

/** El marco de nogal con su filete de oro. */
export const MARCO: CSSProperties = {
  background: `${fondo("tx-oscura")} center/cover #4a2a14`,
  boxShadow: "var(--mesa-marco)", // (mesa.css)
};
export const PANO = `linear-gradient(rgba(13, 70, 46, 0.42), rgba(9, 52, 34, 0.42)), ${fondo("tx-pano")} center/cover #14573a`;
export const PIEDRA = `${fondo("tx-piedra")} center/cover #d9b37c`;

/** Una tela, madera o piedra para rellenar un dibujo SVG (`lado`: cuánto mide el cuadro que se repite). */
export function Relleno({ id, de, x = 0, y = 0, lado = 100 }: { id: string; de: string; x?: number; y?: number; lado?: number }) {
  return (
    <pattern id={id} x={x} y={y} width={lado} height={lado} patternUnits="userSpaceOnUse">
      <image href={pintada(de)} width={lado} height={lado} preserveAspectRatio="xMidYMid slice" />
    </pattern>
  );
}

/** La pintura de una carta (la lotería y la memoria). */
export const Figura = memo(function Figura({ id, className = "", titulo = "" }: { id: string; className?: string; titulo?: string }) {
  return <img src={pintada(`lo-${id}`)} alt={titulo} loading="lazy" draggable={false} width={320} height={320} className={`object-cover ${className}`} />;
});
