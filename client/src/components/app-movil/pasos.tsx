// Pasos con número o dibujo, uno debajo del otro.
import type { LucideIcon } from "lucide-react";

export type Paso = { icono?: LucideIcon; titulo: string; texto?: string; boton?: { texto: string; href: string } };

export function Pasos({ pasos }: { pasos: Paso[] }) {
  return (
    <ol className="ap-pasos">
      {pasos.map(({ icono: Icono, titulo, texto, boton }, i) => (
        <li key={titulo}>
          <i aria-hidden="true">{Icono ? <Icono /> : i + 1}</i>
          <div>
            <b>{titulo}</b>
            {texto && <small>{texto}</small>}
            {boton && <a href={boton.href} target="_blank" rel="noopener noreferrer">{boton.texto}</a>}
          </div>
        </li>
      ))}
    </ol>
  );
}
