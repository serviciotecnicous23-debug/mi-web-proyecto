// La puerta de «En el mapa»: el dibujo del atlas se baja solo cuando toca una de estas actividades. Mientras baja, su
// sitio ya está; si no carga (sin señal), «Cargarla otra vez» lo vuelve a pedir.
import { lazy, Suspense, type ComponentType, type CSSProperties, type LazyExoticComponent } from "react";
import type { PropsPieza, VistaPieza } from "./piezas";
import "@/components/academia/atlas/atlas.css";

type Props = PropsPieza<VistaPieza<"mapa">>;
let ElMapa: LazyExoticComponent<ComponentType<Props>> = traer();
function traer(): LazyExoticComponent<ComponentType<Props>> {
  return lazy(() =>
    import("./mapa-para-tocar")
      .then((m) => ({ default: m.MapaParaTocar }))
      .catch((e) => {
        ElMapa = traer();
        throw e;
      }),
  );
}

export function EnElMapa(props: Props) {
  const Mapa = ElMapa;
  return (
    <Suspense fallback={<div className="atl-lamina fj-mapa" data-quieto style={{ "--atl-alto": props.vista.mapa.proporcion } as CSSProperties} aria-hidden="true" />}>
      <Mapa {...props} />
    </Suspense>
  );
}
