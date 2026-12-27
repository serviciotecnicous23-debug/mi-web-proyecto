// La portada del tutor (25-dic-2026): Bernabé (o el personaje del alumno) en su estudio, detrás de la mesa, con lo que
// dice en su globo, y debajo el título y los botones. La usan su página, el repaso y quien todavía no estudia.
import type { ReactNode } from "react";
import type { Aspecto } from "@shared/academia-personaje";
import { tieneDibujo } from "@/components/academia/actor";
import { encuadreEscena, lugarTutor } from "./lugares-escena";
import { FiguraTutor, GloboTutor, useTutor } from "./tutor";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";
import "@/components/academia/materia/materia.css";
import "./inicio.css";
import "./tutor.css";

/** Al llegar a su página, el tutor saluda una vez. */
const SALUDO = { estado: "saluda" as const, n: 1 };

const ALTO = 232;
const MESA = 28;
const CUADRO = encuadreEscena("bernabe", ALTO, MESA, true, 1);
const LUGAR = lugarTutor(CUADRO);

/**
 * El estudio: el fondo pintado de la academia (de día o de noche, como el tema), él a la izquierda detrás de la mesa y
 * lo que dice a la derecha. Bernabé pintado se encuadra como los maestros de la lección; el personaje propio del alumno
 * se para detrás de la mesa.
 */
function EscenaTutor({ aspecto, esBernabe, pintado, children }: { aspecto: Aspecto; esBernabe: boolean; pintado: boolean; children: ReactNode }) {
  return (
    <div className="ac-escena relative font-ac-ui" style={{ height: ALTO }}>
      <div className="ac-escena-luz pointer-events-none absolute inset-0" aria-hidden />
      <div className="absolute z-10" style={pintado ? { ...LUGAR.figura, top: CUADRO.top } : { left: "1%", bottom: -14 }}>
        <FiguraTutor aspecto={aspecto} esBernabe={esBernabe} alto={pintado ? CUADRO.alto : ALTO - 6} ancho={pintado ? CUADRO.ancho : undefined} encuadre="cuerpo" girable reaccion={SALUDO} />
      </div>
      <div className="ac-mesa pointer-events-none absolute inset-x-0 bottom-0 z-20" style={{ height: MESA }} aria-hidden />
      {children}
    </div>
  );
}

export function PortadaTutor({ titulo, dice, children, testId }: { titulo: string; /** Lo que dice en su globo. */ dice: string; children: ReactNode; testId?: string }) {
  const { aspecto, esBernabe } = useTutor();
  const pintado = esBernabe && tieneDibujo("bernabe");
  return (
    <header className="sa-hero pr-portada" data-testid={testId}>
      <EscenaTutor aspecto={aspecto} esBernabe={esBernabe} pintado={pintado}>
        {/* (el globo arriba a la derecha, con la colita hacia el tutor: así tiene ancho para leerse de corrido) */}
        <GloboTutor className="absolute right-2.5 top-2.5 z-30 max-[340px]:text-[14px]" style={pintado ? LUGAR.globo : { maxWidth: "55%" }} cola="izq" testId="tutor-saludo">{dice}</GloboTutor>
      </EscenaTutor>
      <div className="pr-panel">
        <p className="sa-ante">{esBernabe ? "Bernabé, tu tutor" : "Tu personaje, tu tutor"}</p>
        <h1>{titulo}</h1>
        {children}
      </div>
    </header>
  );
}
