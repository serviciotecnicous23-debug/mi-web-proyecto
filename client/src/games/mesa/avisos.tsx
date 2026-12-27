/**
 * Lo que te mandan tus amistades mientras estás en los juegos de afuera (/juegos, los de mesa y «¿Quién es sabio?»): la
 * llamada para pedir consejo, el reto a un duelo y la invitación a una noche o a una sala. Mantiene abierta la conexión, así
 * que mientras esta pieza está puesta te ven «En los juegos». Las tarjetas se descargan solo cuando llega algo.
 */
import { Suspense, lazy, useEffect } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "wouter";
import { useGame } from "@/games/templo/store";
import { useJuegos } from "@/games/templo/juegos-red";
import { sabioRed, useInvitacionNoche, useLlamadaEntrante, useRetoEntrante } from "@/games/templo/sabio-red";
import { useConexionMesa, usePuerta } from "./conexion";
import "./avisos.css";

const Tarjetas = lazy(() => import("./tarjetas"));
/** Los avisos de adentro empiezan con un dibujito (📞, 🤝): afuera va solo el texto. */
const sinDibujo = (t: string) => t.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, "");

export function AvisosDeJuegos() {
  const [puerta] = usePuerta();
  useConexionMesa(puerta === "lista");
  const [, ir] = useLocation();
  useEffect(() => sabioRed.abrirCon(() => ir("/juegos/quien-es-sabio?modo=atril")), [ir]);
  const { toasts } = useGame();
  const { invitacion } = useJuegos();
  const llamada = useLlamadaEntrante();
  const reto = useRetoEntrante();
  const noche = useInvitacionNoche();
  const llega = !!(llamada || reto || noche || invitacion);
  if (!llega && !toasts.length) return null;
  return createPortal(
    <div className="av">
      {llega && <Suspense fallback={null}><Tarjetas ir={ir} /></Suspense>}
      <div className="av-pie" role="status">{toasts.map((t) => <p key={t.id}>{sinDibujo(t.text)}</p>)}</div>
    </div>,
    document.body,
  );
}
