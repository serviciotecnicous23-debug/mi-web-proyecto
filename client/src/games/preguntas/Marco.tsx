/** La pantalla entera donde se juega: arriba salir o pausa, en qué pregunta va y el sonido; lo demás es del juego. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Maximize, Minimize, Pause } from "lucide-react";
import { tf } from "@/idioma/contexto";
import { musica } from "@/games/accion/sonido";
import { BotonSonido } from "@/games/templo/mesa/vida";

/** La música de cada uno: la de los juegos en grupo, y la de los rápidos en «Esgrima». */
const MUSICA: Record<string, string> = { tribus: "juegos-grupo-2", esgrima: "juegos-rapidos-2", quien: "sabio-tema-2" };

export function Marco({ juego, nombre, ronda, salir, pausa, charla, citas, suena = true, children }: { juego: string; nombre: string; ronda?: [number, number] | null; salir: () => void; /** En un solo aparato, el botón de arriba es la pausa. */ pausa?: () => void; charla?: ReactNode; /** «Con la Biblia en la mano»: se cuentan citas. */ citas?: boolean; suena?: boolean; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null), [llena, setLlena] = useState(false);
  // la página de atrás no se mueve
  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    const mira = () => setLlena(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", mira);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("fullscreenchange", mira);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, []);
  useEffect(() => (suena ? musica(MUSICA[juego], 0.16) : undefined), [juego, suena]);
  // entre pregunta y pregunta nadie toca la pantalla un buen rato: que no se apague
  useEffect(() => {
    let w: WakeLockSentinel | null = null, vivo = true;
    const pide = () => void (!document.hidden && navigator.wakeLock?.request("screen").then((x) => (vivo ? (w = x) : void x.release()), () => {}));
    pide();
    document.addEventListener("visibilitychange", pide);
    return () => {
      vivo = false;
      document.removeEventListener("visibilitychange", pide);
      void w?.release().catch(() => {});
    };
  }, []);
  return createPortal(
    <div ref={caja} className="jq jm-mesa" data-juego={juego} data-testid="preguntas-abierta">
      <header className="jq-cabeza" data-charla={!!charla || undefined}>
        <button type="button" onClick={pausa ?? salir} aria-label={pausa ? "Pausa" : "Salir de la partida"} data-testid="preguntas-pausa">{pausa ? <Pause aria-hidden="true" /> : <ArrowLeft aria-hidden="true" />}</button>
        <h1>{ronda ? <><span className="sr-only">{nombre}. </span><span className="jq-largo">{tf(citas ? "Cita {0} de {1}" : "Pregunta {0} de {1}", ronda[0], ronda[1])}</span><span className="jq-corto" translate="no" aria-hidden="true">{ronda[0]}/{ronda[1]}</span><i aria-hidden="true" style={{ width: `${(ronda[0] / ronda[1]) * 100}%` }} /></> : nombre}</h1>
        {charla}
        {document.fullscreenEnabled && <button type="button" className="jq-llena" onClick={() => void (llena ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})} aria-label={llena ? "Salir de la pantalla completa" : "Pantalla completa"}>{llena ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}</button>}
        <BotonSonido />
      </header>
      {children}
    </div>,
    document.body,
  );
}
