// El botón «Volver» de cada página (9-dic-2026): grande y claro, y lleva a la página anterior de verdad, a la misma
// altura en que se dejó (client/src/lib/navegacion.ts). Si se llegó directo (un enlace, una notificación), lleva a `a`
// y también la deja donde estaba la última vez.
import { ArrowLeft } from "lucide-react";
import { useLocation, useSearch } from "wouter";
import { anteriorDistinta, volverAtras } from "@/lib/navegacion";

export function Volver({
  a, texto, porRuta = false, className = "",
}: {
  a: string;
  /** Adónde lleva si no hay página anterior. */
  texto: string;
  /** Sale de la página aunque haya pasos de ella en el historial (la misma ruta con otra búsqueda). */
  porRuta?: boolean;
  className?: string;
}) {
  const [, navegar] = useLocation();
  // (también cuando cambia solo la búsqueda: la página anterior pudo cambiar)
  useSearch();
  // la página de antes de verdad (sin contar las entradas de esta misma página); si se llegó directo, `a`
  const previa = anteriorDistinta(porRuta);
  const destino = previa ? previa.entrada.titulo : texto;
  return (
    <a
      href={a}
      onClick={(e) => {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (!volverAtras(porRuta)) navegar(a, { state: { volver: true } });
      }}
      className={`inline-flex max-w-full items-center gap-2 min-h-11 py-1.5 pl-1.5 pr-4 rounded-full border border-border bg-card/80 backdrop-blur-sm text-sm shadow-sm hover:bg-muted active:scale-[0.98] transition ${className}`}
      data-testid="volver"
    >
      <span className="w-8 h-8 shrink-0 rounded-full bg-foreground/[0.07] flex items-center justify-center" aria-hidden="true">
        <ArrowLeft className="w-[18px] h-[18px]" />
      </span>
      <span className="font-semibold shrink-0">Volver</span>
      {destino && <span className="min-w-0 truncate text-muted-foreground">{destino}</span>}
    </a>
  );
}
