/** Una sala en línea de «Las doce tribus», «Esgrima bíblica» o «¿Quién soy?», jugada desde afuera: las mismas pantallas, a pantalla entera. */
import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { JUEGOS, type SalaVista } from "@shared/juegos-grupo";
import { t, tf } from "@/idioma/contexto";
import { LoGanado } from "@/games/camino/camino";
import { Final, type FilaFinal } from "@/games/mesa/pagina";
import { juegosRed } from "@/games/templo/juegos-red";
import { sinRobot } from "@/games/templo/mesa/vida";
import { suena } from "@/games/mente/sonido";
import { BotonCharla, CharlaDelFinal } from "@/games/voz/Charla";
import { Emblema } from "./Emblema";
import { JuegoDePreguntas, rondaDe, type Vista } from "./Juego";
import { Marco } from "./Marco";
import { MIRAR } from "./Partida";
import { deSala, genteDe, useHace } from "./enred";
import { suenaPregunta } from "./sonido";

export default function EnSala({ sala, salir, otra }: { sala: SalaVista; salir: () => void; otra: () => void }) {
  const ultima = useRef<Vista | null>(null), { aviso, hace } = useHace(), ahora = deSala(sala), r = sala.estado === "fin" ? sala.resultado : null;
  // al terminar se queda la última pregunta: detrás del resultado se ve la escena celebrando
  if (ahora) ultima.current = ahora;
  const p = ultima.current, juego = sala.juego as Vista["juego"], def = JUEGOS[juego], yo = r?.puestos.find((x) => x.yo), gane = !!yo?.gano;
  const ganan = r ? (r.tribus ? [...new Set(r.puestos.filter((x) => x.gano && x.tribu !== null).map((x) => x.tribu!))] : r.puestos.filter((x) => x.gano).map((x) => x.pj)) : null, marcha = !!r?.tribus && !!ganan?.length;
  const [cuadro, setCuadro] = useState(false);
  const acabo = !!r;
  useEffect(() => {
    if (!acabo) return setCuadro(false);
    if (marcha) suenaPregunta.marcha();
    else if (gane) suena.gana();
    else suena.pierde();
    const id = setTimeout(() => setCuadro(true), marcha ? 4200 : 1300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acabo]);
  const filas: FilaFinal[] = !r ? [] : r.tribus
    ? [...r.tribus].sort((a, b) => b.puntos - a.puntos).map((x) => ({ nombre: `${t(x.nombre)}${x.miembros.length ? ` · ${x.miembros.map(sinRobot).join(", ")}` : ""}`, n: x.n, gano: ganan!.includes(x.n), cara: <Emblema id={x.id} tam={42} />, detalle: tf(x.puntos === 1 ? "{0} punto" : "{0} puntos", x.puntos) }))
    : r.puestos.map((x) => ({ nombre: x.nombre, n: x.pj, gano: x.gano, detalle: tf(x.gano && r.puestos.some((y) => y !== x && y.puntos === x.puntos) ? "{0} puntos, y en menos tiempo" : x.puntos === 1 ? "{0} punto" : "{0} puntos", x.puntos) }));
  const tribu = ganan?.length === 1 && r?.tribus?.find((x) => x.n === ganan[0]);
  return (
    <Marco juego={juego} nombre={t(def.nombre)} ronda={p && !r && p.fase !== "preparar" ? rondaDe(p) : null} salir={salir} charla={<BotonCharla sala={sala} />} suena={!r}>
      {p ? <JuegoDePreguntas p={p} queda={() => juegosRed.restante(p.restanteMs)} hace={hace} fin={ganan} gente={genteDe(sala)} />
        : !r && <div className="jm-tapa"><p className="jm-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Preparando el juego…</p></div>}
      {aviso && <p className="jm-aviso" role="status">{aviso}</p>}
      {r && (cuadro || !p) && (
        <Final gane={gane} mirar={MIRAR[juego]} verso={def.verso}
          titulo={tribu ? (gane ? tf("¡Ganó tu tribu: {0}!", t(tribu.nombre)) : tf("¡Ganó la tribu de {0}!", t(tribu.nombre))) : gane && (ganan?.length ?? 0) < 2 ? t("¡Ganaste!") : r.titulo} filas={filas}
          premio={<><CharlaDelFinal sala={sala} />{r.mio && r.mio.gozo > 0 && <p className="jm-premio">+{r.mio.gozo} de gozo para tu personaje</p>}{r.mio && juego !== "quien" && <LoGanado juego={juego} partida={null} />}</>}
          otra={sala.soyAnfitrion ? otra : null} salir={salir} />
      )}
    </Marco>
  );
}
