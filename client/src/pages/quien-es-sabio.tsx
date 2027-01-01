/** «¿Quién es sabio?», a pantalla completa y con su propia portada (games/sabio/JuegoSabio.tsx), sin pasar por el templo ni la ciudad. */
import { useEffect, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { AvisosDeJuegos } from "@/games/mesa/avisos";
import { JuegoSabio } from "@/games/sabio/JuegoSabio";
import { usarCatalogo } from "@/idioma/contexto";
import "@/games/templo/templo.css";
import { useChispa } from "@/games/chispa";
import "./juegos.css";
import "@/games/vivos.css";
import "./juegos-de-mesa.css";

const BORDES = { "--tpl-st": "var(--app-safe-top)", "--tpl-sb": "var(--app-safe-bottom)", "--tpl-sl": "var(--app-safe-left)", "--tpl-sr": "var(--app-safe-right)" } as CSSProperties;

export default function QuienEsSabio() {
  usarCatalogo("juego");
  useChispa();
  useEffect(() => {
    document.title = "¿Quién es sabio? · Juegos · Avivando el Fuego";
    document.documentElement.style.overflow = "hidden";
    return () => void (document.documentElement.style.overflow = "");
  }, []);
  return createPortal(
    <div className="tpl-juego jm-llena" style={BORDES} data-testid="sabio-directo">
      <JuegoSabio />
      <AvisosDeJuegos />
    </div>,
    document.body,
  );
}
