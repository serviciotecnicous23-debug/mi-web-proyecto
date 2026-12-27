// La página de la academia que todavía no se puede abrir (25-dic-2026): cuál es, por qué, y el botón que lo resuelve ahí
// mismo. Sirve para la lección, la práctica y los exámenes; los estilos están en salon/salon.css.
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CloudOff, Lock, RotateCcw, type LucideIcon } from "lucide-react";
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

type Pedido = { error: Error | null; refetch: () => unknown };
/** «Intentar otra vez»: vuelve a pedir eso y todo lo demás que falló en la página (si no, volvía con huecos). */
function useIntentar(q: Pedido) {
  const qc = useQueryClient();
  return () => {
    void q.refetch();
    void qc.refetchQueries({ type: "active", predicate: (x) => x.state.status === "error" });
  };
}

/**
 * (27-dic) La página no llegó: sin conexión, o el servidor no pudo contestar. Dice qué pasó y deja intentarlo otra vez. Va sin
 * el menú de la academia: el menú vuelve a pedir lo que falló, y la página, al esperarlo, se borraba y lo pedía sin fin.
 */
export function NoCargo({ q, volver }: { q: Pedido; volver: { a: string; texto: string } }) {
  const intentar = useIntentar(q);
  return (
    <PaginaCerrada icono={CloudOff} titulo="No se pudo cargar la página" mensaje={q.error?.message || "Revisa tu conexión e inténtalo otra vez."} volver={volver} testId="no-cargo">
      <button type="button" className="sa-boton" onClick={intentar}><RotateCcw aria-hidden /> <span>Intentar otra vez</span></button>
    </PaginaCerrada>
  );
}

/** Lo mismo para una parte de la página (una lista, una pestaña): la página llegó y esa parte no. */
export function ParteNoCargo({ q }: { q: Pedido }) {
  const intentar = useIntentar(q);
  return (
    <div className="sa-vacio mt-4" role="alert" data-testid="parte-no-cargo">
      <p>{q.error?.message || "Revisa tu conexión e inténtalo otra vez."}</p>
      <button type="button" className="sa-boton mt-3" data-tono="suave" onClick={intentar}><RotateCcw aria-hidden /> <span>Intentar otra vez</span></button>
    </div>
  );
}
