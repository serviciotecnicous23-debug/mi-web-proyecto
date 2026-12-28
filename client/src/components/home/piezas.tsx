// Las piezas del inicio y de «Más»: la cara de la cuenta, las partes de la web como botones grandes y los renglones.
import type { ReactNode } from "react";
import { CalendarDays, ChevronRight, Radio, type LucideIcon } from "lucide-react";
import { Link } from "wouter";
import type { Seccion, Tono } from "@/lib/secciones";
import type { TodayAgendaItem } from "./MemberToday";
import "./inicio.css";

export function Cara({ nombre, foto, tam = 52 }: { nombre: string; foto?: string | null; tam?: number }) {
  return (
    <span className="hy-cara" style={{ width: tam, height: tam, fontSize: tam * 0.36 }} aria-hidden="true" translate="no">
      {foto ? <img src={foto} alt="" /> : nombre.split(/\s+/).map((x) => x[0]).join("").slice(0, 2).toUpperCase()}
    </span>
  );
}

/** Las partes de la web. `cuentas` lleva, por dirección, lo que hay sin ver. */
export function Fichas({ partes, tono, nombre, cuentas = {} }: { partes: Seccion[]; tono?: Tono; nombre: string; cuentas?: Record<string, number | undefined> }) {
  return (
    <nav className="hy-fichas" data-tono={tono} aria-label={nombre}>
      {partes.map(({ href, label, icon: Icono, enBarra }) => {
        const n = cuentas[href] ?? 0;
        return (
          <Link key={href} href={href} className="hy-ficha" data-en-barra={enBarra} data-testid={`ficha-${href.replace(/^\/|\?tab=/g, "-").replace(/^-/, "")}`}>
            <i aria-hidden="true"><Icono /></i>
            <span>{label}</span>
            {n > 0 && <em><span aria-hidden="true">{n > 99 ? "99+" : n}</span><span className="sr-only">{n === 1 ? "1 sin leer" : `${n} sin leer`}</span></em>}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * Un renglón que lleva a algún lado: a la izquierda su icono (o su fecha), en medio lo que es, a la derecha la flecha.
 * `hecho`: lo de hoy que ya se hizo (su icono va en un círculo verde; el renglón dice además «Hecho» con palabras).
 */
export function Renglon({ href, icono: Icono, antes, titulo, detalle, testId, hecho }: { href: string; icono?: LucideIcon; antes?: ReactNode; titulo: ReactNode; detalle?: ReactNode; testId?: string; hecho?: boolean }) {
  return (
    <Link href={href} className="hy-fila" data-hecho={hecho || undefined} data-testid={testId}>
      {antes ?? (Icono && <i aria-hidden="true"><Icono /></i>)}
      <span><b>{titulo}</b>{detalle && <small>{detalle}</small>}</span>
      <ChevronRight aria-hidden="true" />
    </Link>
  );
}

/** Las próximas actividades, cada una con su fecha; la radio va siempre al final. */
export function Actividades({ agenda }: { agenda: TodayAgendaItem[] }) {
  return (
    <div className="hy-lista">
      {agenda.map((a) => (
        <Renglon key={a.key} href={a.href} titulo={a.t} detalle={a.cuando ?? a.s} icono={a.key === "radio" ? Radio : CalendarDays}
          antes={a.dia ? <span className="hy-fecha" aria-hidden="true"><b>{a.dia}</b><small>{a.mes}</small></span> : undefined} />
      ))}
    </div>
  );
}
