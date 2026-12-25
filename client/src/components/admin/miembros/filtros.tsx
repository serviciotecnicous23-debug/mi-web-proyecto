// Una pastilla que filtra: se ve como un botón y abre la lista de opciones del propio aparato (en el teléfono, la rueda o la
// hoja de siempre). Con algo elegido se pinta entera y dice qué es.
import { ChevronDown, type LucideIcon } from "lucide-react";
import "./miembros.css";

export type OpcionFiltro = { id: string; texto: string; /** Cuántas hay. */ n?: number };

export function FiltroLista({ icono: Icono, nombre, vacio, valor, opciones, alElegir, siempre = false, testId }: {
  icono: LucideIcon;
  /** Lo que dice cuando no filtra: «Rol». */
  nombre: string;
  /** La primera opción, la que no filtra: «Todos los roles». Sin ella, siempre hay algo elegido (el orden). */
  vacio?: string;
  valor: string;
  opciones: readonly OpcionFiltro[];
  alElegir: (valor: string) => void;
  /** Dice siempre `nombre`, sin pintarse (para el orden). */
  siempre?: boolean;
  testId: string;
}) {
  const puesta = siempre ? undefined : opciones.find((o) => o.id === valor);
  return (
    <span className="mi-filtro" data-puesto={puesta ? "" : undefined}>
      <Icono aria-hidden="true" />
      {puesta?.texto ?? nombre}
      <ChevronDown aria-hidden="true" />
      <select aria-label={nombre} value={valor} onChange={(e) => alElegir(e.target.value)} data-testid={testId}>
        {vacio && <option value="">{vacio}</option>}
        {opciones.map((o) => <option key={o.id} value={o.id}>{o.n == null ? o.texto : `${o.texto} (${o.n})`}</option>)}
      </select>
    </span>
  );
}
