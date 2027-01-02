// Escribirle a una persona desde donde la Administración la vea (Miembros, su ficha, los alumnos), sea o no su amiga
// (1-ene-2027; docs/mensajes-de-la-administracion.md). `useMensajeDirecto` abre la ventana, que se carga al usarla.
import { lazy, Suspense, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

const VentanaMensaje = lazy(() => import("./ventana-mensaje").then((m) => ({ default: m.VentanaMensaje })));

export type AQuien = {
  id: number;
  nombre: string;
  foto?: string | null;
  /** Lo que sale debajo de su nombre. */
  detalle?: string;
  /** Desde la academia: mandarle mejor un aviso de la academia, con sus mensajes listos. */
  avisoDeLaAcademia?: () => void;
};

export function useMensajeDirecto(): { escribirle: (a: AQuien) => void; ventana: ReactNode } {
  const [a, setA] = useState<AQuien | null>(null);
  return {
    escribirle: setA,
    ventana: a && (
      <Suspense fallback={<div className="fixed inset-0 z-50 grid place-items-center bg-black/60" role="status" aria-label="Abriendo"><Loader2 className="h-8 w-8 animate-spin text-white" /></div>}>
        <VentanaMensaje a={a} alCerrar={() => setA(null)} />
      </Suspense>
    ),
  };
}
