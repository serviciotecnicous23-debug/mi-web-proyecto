// La ventana para confirmar lo que no se puede deshacer: borrar una iglesia, una región, una publicación, un movimiento de
// Finanzas, rechazar o desactivar. Se usa en el panel de administración y en el resto de la web, con botones grandes para
// el teléfono. `pedir` la abre; `ventana` se pone una vez en la página (o en el componente que tiene los botones).
import { useCallback, useRef, useState, type ReactNode } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/** Lo que se confirma: un título, qué pasa, el texto del botón y la acción. */
export type Confirmacion = { titulo: string; detalle: string; boton: string; accion: () => void; /** (13-dic) «normal»: el botón naranja, para lo que no borra (enviar). */ tono?: "normal"; /** El botón de quedarse, si «Cancelar» no se entiende. */ cancelar?: string };

export function useConfirmar(): { pedir: (c: Confirmacion) => void; ventana: ReactNode } {
  const [c, setC] = useState<Confirmacion | null>(null);
  // (27-dic) Lo que tenía el foco al preguntar: la ventana no tiene botón de Radix que la abra, así que al cerrarla el foco
  // caía al principio de la página. Vuelve ahí si sigue en la página y nadie más tomó el foco (otra ventana que se abrió).
  const antes = useRef<HTMLElement | null>(null);
  // ¿ya está preguntando? Con la pregunta abierta, el botón atrás la vuelve a pedir y el foco ya está en ella: se queda lo
  // de la primera vez (si no, al cerrarla el foco volvía a un botón que ya no existe y se perdía)
  const preguntando = useRef(false);
  const pedir = useCallback((n: Confirmacion) => {
    if (!preguntando.current) antes.current = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    preguntando.current = true;
    setC(n);
  }, []);
  const cerrarPregunta = () => {
    preguntando.current = false;
    setC(null);
  };
  const devolverFoco = (e: Event) => {
    const el = antes.current;
    antes.current = null;
    const suelto = !document.activeElement || document.activeElement === document.body;
    if (el?.isConnected && suelto) {
      e.preventDefault();
      el.focus({ preventScroll: true });
    }
  };
  const ventana = (
    <AlertDialog open={!!c} onOpenChange={(v) => !v && cerrarPregunta()}>
      <AlertDialogContent className="w-[calc(100vw-1.5rem)] max-w-md rounded-2xl" data-testid="confirmar-accion" onCloseAutoFocus={devolverFoco}>
        <AlertDialogHeader>
          <AlertDialogTitle>{c?.titulo}</AlertDialogTitle>
          <AlertDialogDescription>{c?.detalle}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col-reverse sm:flex-row gap-2">
          <AlertDialogCancel className="h-12 mt-0">{c?.cancelar ?? "Cancelar"}</AlertDialogCancel>
          <AlertDialogAction className={c?.tono === "normal" ? "h-12 fire-btn-primary" : "h-12 bg-destructive text-destructive-foreground hover:bg-destructive/90"} onClick={() => { c?.accion(); cerrarPregunta(); }} data-testid="confirmar-si">
            {c?.boton}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
  return { pedir, ventana };
}
