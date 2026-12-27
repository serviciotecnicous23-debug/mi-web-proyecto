/** Al ganar: pide la pieza de colección que dio la partida y la muestra en 3D (shared/mesa/colecciones.ts). */
import { Suspense, lazy, useEffect, useRef, useState } from "react";
import type { PartidaJugada } from "@shared/mesa/repetir";
import { VITRINAS } from "@shared/mesa/colecciones";
import { ganarPieza, type Ganada } from "./mis-piezas";

const PiezaGanada = lazy(() => import("./Vitrina").then((m) => ({ default: m.PiezaGanada })));

/** `partida` null: fue en línea (la pieza ya la decidió la sala). */
export function PremioDeVitrina({ juego, partida }: { juego: string; partida: PartidaJugada | null }) {
  const [pieza, setPieza] = useState<Ganada>(null);
  const pedida = useRef(false);
  useEffect(() => {
    if (pedida.current || !VITRINAS[juego]) return;
    pedida.current = true;
    void ganarPieza(juego, partida).then(setPieza);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [juego]);
  return pieza && <Suspense fallback={null}><PiezaGanada juego={juego} coleccion={pieza.coleccion} pieza={pieza.pieza} /></Suspense>;
}
