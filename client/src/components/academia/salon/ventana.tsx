// La ventana de las páginas del alumno (25-dic-2026): sube desde abajo en el teléfono y queda en el centro en la
// computadora. La cierran su botón, el botón atrás del teléfono, la tecla Escape y tocar fuera. `ir` sirve para sus
// enlaces: la página nueva toma el lugar de la ventana en el historial, y «Volver» regresa a la página, no a la ventana.
import type { MouseEvent, ReactNode } from "react";
import { X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { irDesdeCapa, useCerrarConAtras } from "@/lib/navegacion";
import "./salon.css";

export type DeVentana = {
  cerrar: () => void;
  /** Cierra y, cuando ya se quitó del historial, hace algo más (abrir otra ventana). */
  luego: (accion: () => void) => void;
  /** Para el `onClick` de un enlace de adentro. */
  ir: (href: string) => (e: MouseEvent<HTMLAnchorElement>) => void;
};

/** Las salidas de una ventana que se cierra con el botón atrás. */
export function useDeVentana(alCerrar: () => void): DeVentana {
  const cerrarYa = useCerrarConAtras(alCerrar);
  return {
    cerrar: () => cerrarYa(),
    luego: (accion) => cerrarYa(() => { alCerrar(); accion(); }),
    ir: (href) => (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      cerrarYa(() => {
        alCerrar();
        irDesdeCapa(href);
      });
    },
  };
}

export function Ventana({ titulo, sobre, testId, ancha, clase = "", alCerrar, children, pie }: {
  titulo: string;
  /** Una línea debajo del título. */
  sobre?: string;
  testId?: string;
  /** Más ancha en la computadora (la de un video). */
  ancha?: boolean;
  /** Con los colores de otra parte de la web («pa-sitio»: la Biblioteca). */
  clase?: string;
  alCerrar: () => void;
  children: (v: DeVentana) => ReactNode;
  /** Lo que queda fijo abajo (los botones de guardar). */
  pie?: (v: DeVentana) => ReactNode;
}) {
  const v = useDeVentana(alCerrar);
  return (
    <Sheet open onOpenChange={(abierta) => { if (!abierta) v.cerrar(); }}>
      <SheetContent side="bottom" className={`sa sa-ventana ${clase} [&>button.absolute]:hidden`} data-ancha={ancha || undefined} onOpenAutoFocus={(e) => e.preventDefault()} data-testid={testId}>
        <header className="sa-ventana-arriba">
          <div className="min-w-0 flex-1">
            <SheetTitle className="sa-ventana-t">{titulo}</SheetTitle>
            <SheetDescription className={sobre ? "sa-ventana-d" : "sr-only"}>{sobre ?? titulo}</SheetDescription>
          </div>
          <button type="button" className="sa-ventana-cerrar" onClick={() => v.cerrar()} aria-label="Cerrar" data-testid="ventana-cerrar"><X aria-hidden /></button>
        </header>
        <div className="sa-ventana-cuerpo">{children(v)}</div>
        {pie && <footer className="sa-ventana-pie">{pie(v)}</footer>}
      </SheetContent>
    </Sheet>
  );
}
