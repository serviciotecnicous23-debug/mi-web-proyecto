/** «¿Quién soy?» entre varios en el mismo aparato: el botón va en su página (/juegos/biblia/soy), al lado de «Jugar con otros». */
import { useEffect, useState } from "react";
import * as Ventana from "@radix-ui/react-dialog";
import { ChevronRight, Play, UsersRound, X } from "lucide-react";
import { CUANTAS, RELOJES, opcionesPreguntas, type RelojLocal } from "@shared/preguntas-local";
import { tf } from "@/idioma/contexto";
import { Fichas } from "@/games/mesa/fichas";
import { Nombres } from "@/games/mesa/pagina";
import Partida from "./Partida";
import { guardaGente, leeGente, leerGuardada, type Config, type Guardada } from "./guardado";
import "./preguntas.css";

export function Varios() {
  const [abierta, setAbierta] = useState(false), [gente, setGente] = useState<string[]>(() => leeGente("quien") ?? ["", ""]), [op, setOp] = useState(() => opcionesPreguntas("quien"));
  const [juega, setJuega] = useState<{ cfg: Config; e: Guardada | null; llave: number } | null>(null), [guardada, setGuardada] = useState(() => leerGuardada("quien"));
  useEffect(() => {
    if (new URLSearchParams(location.search).has("varios")) setAbierta(true);
  }, []);
  const abre = (cfg: Config, e: Guardada | null = null) => (setAbierta(false), setJuega({ cfg, e, llave: Date.now() }));
  const jugar = () => {
    guardaGente("quien", gente);
    abre({ juego: "quien", sillas: gente.map((g, i) => ({ nombre: g.trim() || tf("Jugador {0}", i + 1), bot: null })), nivel: "normal", opciones: op });
  };
  return (
    <>
      <button type="button" className="jm-otros jq-varios" onClick={() => setAbierta(true)} data-testid="soy-varios">
        <i aria-hidden="true"><UsersRound /></i><span><b>Varios en este teléfono</b><small>De 2 a 6 personas: cada una con su botón «¡Lo sé!»</small></span><ChevronRight aria-hidden="true" />
      </button>
      {juega && <Partida key={juega.llave} cfg={juega.cfg} inicial={juega.e} otra={() => abre(juega.cfg)} salir={() => (setGuardada(leerGuardada("quien")), setJuega(null))} />}
      <Ventana.Root open={abierta} onOpenChange={setAbierta}>
        <Ventana.Portal>
          <Ventana.Overlay className="cj-fondo" />
          <Ventana.Content className="cj-hoja jm jq-hojita" aria-describedby={undefined} data-testid="soy-varios-hoja">
            <div className="cj-desliza"><div className="cj-cuerpo">
              <Ventana.Title className="font-serif italic">Varios en este teléfono</Ventana.Title>
              {guardada && <button type="button" className="jm-seguir" onClick={() => abre(guardada.cfg, guardada)}><span><small>Tienes una partida sin terminar</small><b>Seguir jugando</b></span><Play aria-hidden="true" /></button>}
              <Nombres gente={gente} setGente={setGente} min={2} max={6} />
              <Fichas titulo="Cuántos personajes" valores={CUANTAS.quien.map((n) => ({ id: String(n), nombre: String(n) }))} elegido={String(op.preguntas)} elegir={(v) => setOp({ ...op, preguntas: Number(v) })} />
              <Fichas titulo="El reloj" valores={(Object.keys(RELOJES) as RelojLocal[]).map((r) => ({ id: r, nombre: RELOJES[r] }))} elegido={op.reloj} elegir={(reloj) => setOp({ ...op, reloj })} />
              <details className="jm-como"><summary>Cómo se juega</summary><ul>
                <li>Las pistas salen solas, de la más difícil a la más fácil, y el velo se va abriendo.</li>
                <li>Quien lo sabe toca su botón «¡Lo sé!» y elige el nombre. Mientras contesta, el reloj espera.</li>
                <li>Con una sola pista vale 100 puntos, y cada pista le quita 20. Quien falla espera al siguiente.</li>
                <li>En una computadora, cada persona tiene su tecla, y los nombres se escogen con los números.</li>
              </ul></details>
            </div></div>
            <div className="cj-pega"><button type="button" className="jg-jugar jm-ya" onClick={jugar} data-testid="soy-varios-jugar"><Play aria-hidden="true" /> Jugar</button></div>
            <Ventana.Close className="cj-cerrar" aria-label="Cerrar"><X aria-hidden="true" /></Ventana.Close>
          </Ventana.Content>
        </Ventana.Portal>
      </Ventana.Root>
    </>
  );
}
