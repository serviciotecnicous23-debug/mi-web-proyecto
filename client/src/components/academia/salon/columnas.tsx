// Las notas de sus intentos, en columnas (25-dic-2026): la mejor, encendida, y una línea en la nota que se pide. La usan
// la práctica de una lección y los exámenes. Los estilos están en salon.css.
import type { ReactNode } from "react";
import "./salon.css";

const dia = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short" }).replace(".", "");

/** `datos`, del más viejo al más nuevo; `marca`, un ícono junto a la nota; `meta`, la nota de la línea (si se pide una). */
export function ColumnasNotas({ datos, meta }: { datos: { nota: number; fecha: string; marca?: ReactNode }[]; meta?: number }) {
  const mejor = Math.max(...datos.map((x) => x.nota));
  const cual = datos.findIndex((x) => x.nota === mejor);
  return (
    <ol className="sa-columnas" data-meta={meta != null || undefined}>
      {datos.map((x, i) => (
        <li key={i} data-mejor={i === cual || undefined}>
          <span>{x.marca}{x.nota}</span>
          <i style={{ height: `calc((100% - 36px) * ${Math.max(3, x.nota) / 100})` }} aria-hidden />
          <small>{dia(x.fecha)}</small>
        </li>
      ))}
      {meta != null && <li className="sa-columnas-meta" style={{ bottom: `calc(18px + (100% - 58px) * ${meta / 100})` }} aria-hidden><span>{meta}</span></li>}
    </ol>
  );
}
