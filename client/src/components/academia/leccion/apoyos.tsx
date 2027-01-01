// El material que acompaña a la lectura (26-dic-2026): los mapas del atlas, los esquemas y los alfabetos que van entre los bloques
// de la lección (server/academia/apoyos.ts). No llevan data-bloque: ni se narran ni se marcan en el cuaderno. El atlas se baja
// aparte, cuando la lección trae un mapa; si no carga, la lección sigue y se puede intentar otra vez.
import { Component, lazy, Suspense, useState, type ReactNode } from "react";
import { Map as IconoMapa } from "lucide-react";
import type { ApoyoVista, LeccionVista } from "@shared/academia-base";
import type { MapaVista } from "@shared/academia-atlas";
import { Alfabeto } from "@/components/academia/leccion/alfabeto";
import { BloqueLeccion } from "@/components/academia/leccion/bloques";
import { Fichas } from "@/components/academia/leccion/fichas";

const traerAtlas = () => lazy(() => import("@/components/academia/atlas/atlas").then((m) => ({ default: m.Atlas })));
let Atlas = traerAtlas();

class SiFalla extends Component<{ children: ReactNode; otra: ReactNode }, { fallo: boolean }> {
  state = { fallo: false };
  static getDerivedStateFromError() {
    return { fallo: true };
  }
  render() {
    return this.state.fallo ? this.props.otra : this.props.children;
  }
}

/** El sitio del mapa mientras baja: con su título y su tamaño, para que la lectura no salte. */
function SitioDelMapa({ mapa, children }: { mapa: MapaVista; children?: ReactNode }) {
  return (
    <figure className="sa-tarjeta le-esquema">
      <figcaption><i aria-hidden="true"><IconoMapa /></i> <span>{mapa.titulo}</span></figcaption>
      <div className="le-mapa-espera" style={{ aspectRatio: `1 / ${mapa.proporcion}` }}>{children}</div>
    </figure>
  );
}

function MapaDeLeccion({ mapa }: { mapa: MapaVista }) {
  const [vez, setVez] = useState(0);
  const otraVez = () => { Atlas = traerAtlas(); setVez((v) => v + 1); };
  return (
    <SiFalla key={vez} otra={<SitioDelMapa mapa={mapa}><p>No se pudo abrir el mapa.</p><button type="button" className="sa-boton" data-tono="suave" onClick={otraVez}><span>Intentar otra vez</span></button></SitioDelMapa>}>
      <Suspense fallback={<SitioDelMapa mapa={mapa} />}><Atlas mapa={mapa} /></Suspense>
    </SiFalla>
  );
}

/** Los apoyos que van después del bloque `tras` (−1: antes del primero). `guia`: ver Alfabeto. */
export function Apoyos({ apoyos, tras, guia }: { apoyos: ApoyoVista[] | undefined; tras: number; guia?: LeccionVista["materia"] }) {
  return (
    <>
      {apoyos?.map((a, i) => {
        if (a.tras !== tras) return null;
        if ("mapa" in a) return <MapaDeLeccion key={i} mapa={a.mapa} />;
        if ("alfabeto" in a) return <Alfabeto key={i} a={a.alfabeto} guia={guia} />;
        if ("fichas" in a) return <Fichas key={i} a={a} />;
        return <BloqueLeccion key={i} b={a.bloque} />;
      })}
    </>
  );
}
