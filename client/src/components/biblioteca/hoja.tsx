// La ventana que sube desde abajo (elegir el capítulo, la letra): se cierra con su botón, tocando fuera, con Escape y con el botón
// atrás del teléfono. En la computadora sale en el centro.
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useCerrarConAtras } from "@/lib/navegacion";

export function Hoja({ titulo, detalle, alCerrar, testId, children }: { titulo: string; detalle: string; alCerrar: () => void; testId: string; children: (cerrar: () => void) => ReactNode }) {
  const cerrarYa = useCerrarConAtras(alCerrar);
  return (
    <Sheet open onOpenChange={(abierta) => { if (!abierta) cerrarYa(); }}>
      <SheetContent side="bottom" className="pa pa-sitio bi-hoja [&>button.absolute]:hidden" onOpenAutoFocus={(e) => e.preventDefault()} data-testid={testId}>
        <header className="bi-hoja-cabeza">
          <div><SheetTitle>{titulo}</SheetTitle><SheetDescription>{detalle}</SheetDescription></div>
          <button type="button" onClick={() => cerrarYa()} aria-label="Cerrar" data-testid={`${testId}-cerrar`}><X aria-hidden="true" /></button>
        </header>
        <div className="bi-hoja-cuerpo">{children(() => cerrarYa())}</div>
      </SheetContent>
    </Sheet>
  );
}
