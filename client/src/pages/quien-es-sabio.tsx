/**
 * «¿Quién es sabio?» directo desde su tarjeta, sin pasar por el templo ni la ciudad (pedido de Luis, 26-dic-2026): el mismo
 * concurso de la casa de la sabiduría (games/templo/SabioUI.tsx), a pantalla completa. Los duelos, las llamadas para pedir
 * consejo y las invitaciones llegan por la conexión de los juegos de afuera (games/mesa/conexion.ts).
 */
import { useEffect, useRef, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Loader2 } from "lucide-react";
import { gameStore, useGame } from "@/games/templo/store";
import { SabioView } from "@/games/templo/SabioUI";
import { LlamadaEntrante, RetoEntrante } from "@/games/templo/SabioLlamada";
import { sabioRed } from "@/games/templo/sabio-red";
import { useConexionMesa, usePuerta } from "@/games/mesa/conexion";
import { PuertaCerrada } from "@/games/mesa/puerta";
import { usarCatalogo } from "@/idioma/contexto";
import "@/games/templo/templo.css";
import "./juegos.css";
import "./juegos-de-mesa.css";

const BORDES = { "--tpl-st": "env(safe-area-inset-top, 0px)", "--tpl-sb": "env(safe-area-inset-bottom, 0px)", "--tpl-sl": "env(safe-area-inset-left, 0px)", "--tpl-sr": "env(safe-area-inset-right, 0px)" } as CSSProperties;

export default function QuienEsSabio() {
  usarCatalogo("juego");
  useEffect(() => {
    document.title = "¿Quién es sabio? · Juegos · Avivando el Fuego";
  }, []);
  const [puerta, mirar] = usePuerta();
  useConexionMesa(puerta === "lista", (m) => sabioRed.recibir(m));
  const { modal, toasts } = useGame();
  const [, ir] = useLocation();
  const abierto = useRef(false);
  // la ventana del concurso es la misma del juego: al cerrarla (gameStore.close) se vuelve a los juegos
  useEffect(() => {
    if (puerta !== "lista") return;
    gameStore.reemplazar({ kind: "sabio" });
    abierto.current = true;
    document.documentElement.style.overflow = "hidden";
    return () => {
      abierto.current = false;
      document.documentElement.style.overflow = "";
      gameStore.close();
    };
  }, [puerta]);
  useEffect(() => {
    if (abierto.current && !modal) ir("/juegos");
  }, [modal, ir]);

  if (puerta === "lista")
    return createPortal(
      <div className="tpl-juego jm-llena" style={BORDES} data-testid="sabio-directo">
        <SabioView />
        <LlamadaEntrante />
        <RetoEntrante />
        <div className="jm-avisos" role="status">{toasts.map((t) => <p key={t.id} className="jm-aviso">{t.text}</p>)}</div>
      </div>,
      document.body,
    );
  return (
    <div className="jm">
      <div className="jm-cabeza"><Link href="/juegos"><ArrowLeft aria-hidden="true" /> Juegos</Link></div>
      <div className="jm-preparar">
        <div className="jm-cubierta">
          <img src="/arte-juegos/v1/sabio.webp" alt="" width={960} height={540} />
          <div><h1 className="font-serif italic">¿Quién es sabio?</h1><p>El gran concurso de la Biblia: solo, en duelo o en grupo.</p></div>
        </div>
        {puerta === "mirando" ? (
          <p className="jm-espera"><Loader2 className="animate-spin" aria-hidden="true" /> Abriendo la casa de la sabiduría…</p>
        ) : (
          <PuertaCerrada puerta={puerta} seguir={mirar} entrar="Con tu cuenta se guardan tus gradas y tu gozo, y puedes retar a tus amistades." revision="Podrás concursar cuando la Administración apruebe tu cuenta. Mientras tanto puedes jugar los juegos de mesa contra la computadora." />
        )}
      </div>
    </div>
  );
}
