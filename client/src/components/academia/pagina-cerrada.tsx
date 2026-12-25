// La página de la academia que todavía no se puede abrir (25-dic-2026): cuál es, por qué, y el botón que lo resuelve ahí
// mismo. Sirve para la lección, la práctica y los exámenes; los estilos están en salon/salon.css.
import type { ReactNode } from "react";
import { Lock, type LucideIcon } from "lucide-react";
import { Layout } from "@/components/layout";
import { tonoDe } from "@/components/academia/salon/piezas";
import { Volver } from "@/components/volver";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";

/** `ante`: el renglón de arriba (de qué materia es); `children`: los botones; `debajo`: algo más, fuera de la tarjeta. */
export function PaginaCerrada({ ante, titulo, mensaje, volver, nivel = null, icono: Icono = Lock, children, debajo, testId }: {
  ante?: ReactNode; titulo: string; mensaje: ReactNode; volver: { a: string; texto: string }; nivel?: number | null; icono?: LucideIcon; children?: ReactNode; debajo?: ReactNode; testId?: string;
}) {
  return (
    <Layout>
      <div className="sa campus-pagina mx-auto max-w-xl px-4 pb-20 pt-6" data-nivel={tonoDe({ nivel })} data-testid={testId}>
        <Volver a={volver.a} texto={volver.texto} />
        <div className="sa-tarjeta sa-puerta">
          <i aria-hidden><Icono /></i>
          {ante && <p className="sa-puerta-ante">{ante}</p>}
          <h1>{titulo}</h1>
          <p>{mensaje}</p>
          {children}
        </div>
        {debajo}
      </div>
    </Layout>
  );
}
