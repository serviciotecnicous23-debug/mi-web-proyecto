// Una fila de «Mi perfil» (26-dic-2026): ícono, nombre, una línea de cómo va y la flecha. Se toca entera. Lo de abajo
// (los chips «Mis notas» y «Mi carné» de la academia) va fuera del enlace, para que cada cosa se toque sola.
import type { ReactNode } from "react";
import { Link } from "wouter";
import { ChevronRight, type LucideIcon } from "lucide-react";
import "./perfil.css";

/** Cada pieza en su propio `<span>`: el punto lo pone la hoja de estilos y el traductor busca cada frase sola. */
export const Partes = ({ lista }: { lista: string[] }) => <>{lista.map((p) => <span key={p}>{p}</span>)}</>;

function Dentro({ icono: Icono, titulo, partes }: { icono: LucideIcon; titulo: string; partes?: ReactNode }) {
  return (
    <>
      <i aria-hidden="true"><Icono /></i>
      <span><b>{titulo}</b>{partes && <small>{partes}</small>}</span>
    </>
  );
}

export function Fila({ href, icono, titulo, partes, testId, children }: { href: string; icono: LucideIcon; titulo: string; partes?: ReactNode; testId: string; children?: ReactNode }) {
  return (
    <li className="pf-fila" data-testid={testId}>
      <Link href={href} className="pf-toca">
        <Dentro icono={icono} titulo={titulo} partes={partes} />
        <ChevronRight className="pf-flecha" aria-hidden="true" />
      </Link>
      {children && <div className="pf-sub">{children}</div>}
    </li>
  );
}

/** La misma fila, para lo que abre una ventana o hace algo ahí mismo (cerrar la sesión). */
export function FilaBoton({ alTocar, icono, titulo, partes, testId, ocupado = false, flecha = true }: { alTocar: () => void; icono: LucideIcon; titulo: string; partes?: ReactNode; testId: string; ocupado?: boolean; flecha?: boolean }) {
  return (
    <li className="pf-fila">
      <button type="button" className="pf-toca" onClick={alTocar} disabled={ocupado} aria-haspopup={flecha ? "dialog" : undefined} data-testid={testId}>
        <Dentro icono={icono} titulo={titulo} partes={partes} />
        {flecha && <ChevronRight className="pf-flecha" aria-hidden="true" />}
      </button>
    </li>
  );
}
