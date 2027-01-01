/** Los juegos de preguntas dentro de la ventana de Jerusalén en línea: las mismas pantallas, sin otra escena en 3D encima de la ciudad. */
import type { SalaVista } from "@shared/juegos-grupo";
import { juegosRed } from "@/games/templo/juegos-red";
import { JuegoDePreguntas } from "./Juego";
import { deSala, genteDe, useHace } from "./enred";

export default function EnCiudad({ sala }: { sala: SalaVista }) {
  const { aviso, hace } = useHace(), p = deSala(sala);
  if (!p) return null;
  return (
    <>
      <div className="jq-dentro"><JuegoDePreguntas p={p} queda={() => juegosRed.restante(p.restanteMs)} hace={hace} gente={genteDe(sala)} dibujo /></div>
      {aviso && <p className="tpl-aviso text-[13px] font-semibold" role="status">{aviso}</p>}
    </>
  );
}
