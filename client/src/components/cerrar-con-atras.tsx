import { useCerrarConAtras } from "@/lib/navegacion";

/** Dentro de una ventana: mientras está abierta, el botón «atrás» del teléfono la cierra en vez de salir de la página. */
export function CerrarConAtras({ alCerrar }: { alCerrar: () => void }) {
  useCerrarConAtras(alCerrar);
  return null;
}
