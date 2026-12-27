// La puerta de «En el mapa»: el dibujo del atlas se baja solo cuando toca una de estas actividades. Mientras baja, su
// sitio ya está, con lo que va encima (así nada brinca al llegar); si no carga (sin señal), «Cargarla otra vez» lo vuelve a
// pedir.
import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from "react";
import { MapPin } from "lucide-react";
import { Avance } from "./partes";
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
  const { paso, pasos } = props.vista;
  return (
    <div data-testid="pieza-mapa">
      <Avance paso={paso} pasos={pasos}>{`Pregunta ${paso + 1} de ${pasos}`}</Avance>
      <p className="fj-ahora !mt-0"><MapPin aria-hidden /> <span data-fijo>Toca el lugar en el mapa.</span></p>
      <Suspense fallback={<div className="atl-lamina fj-mapa" data-quieto data-ver-entero="" aria-hidden="true" />}>
        <Mapa {...props} />
      </Suspense>
    </div>
  );
}
