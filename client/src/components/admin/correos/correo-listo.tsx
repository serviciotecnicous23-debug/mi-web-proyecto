// Los correos listos en cualquier lista de personas: `useCorreoListo` abre la ventana para escribirles (se carga al
// usarla). Lo que ya recibió cada una está en su ficha: correos-de-ficha.tsx.
import { lazy, Suspense, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { PlantillaId } from "@shared/correos";

const VentanaCorreo = lazy(() => import("./ventana-correo").then((m) => ({ default: m.VentanaCorreo })));

/** Abre la ventana con una persona o con un grupo; sin `plantilla`, sale elegido el correo que le toca. */
export type EscribirCorreo = (ids: readonly number[], plantilla?: PlantillaId, grupo?: string) => void;

export function useCorreoListo(): { escribir: EscribirCorreo; ventana: ReactNode } {
  const [pedido, setPedido] = useState<{ ids: readonly number[]; plantilla?: PlantillaId; grupo?: string } | null>(null);
  return {
    escribir: (ids, plantilla, grupo) => setPedido({ ids, plantilla, grupo }),
    ventana: pedido && (
      <Suspense fallback={<div className="fixed inset-0 z-50 grid place-items-center bg-black/60" role="status" aria-label="Abriendo"><Loader2 className="h-8 w-8 animate-spin text-white" /></div>}>
        <VentanaCorreo {...pedido} alCerrar={() => setPedido(null)} />
      </Suspense>
    ),
  };
}
