/**
 * El tiempo de una partida en línea (pedido de Luis, 1-ene-2027), igual en la página de los juegos de mesa y en la mesa de la
 * ciudad: cómo se escribe el reloj, el aviso de que una jugada salió sola y, en las partidas sin tiempo, a quién se espera.
 */
import { useEffect, useRef, useState } from "react";
import type { SalaVista } from "@shared/juegos-grupo";
import type { MesaVista } from "@shared/mesa";
import { juegosRed } from "@/games/templo/juegos-red";

/** «1:30», y en el último minuto «45 s». */
export const enReloj = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : `${s} s`);
/** Los segundos que le quedan a la jugada, si la sala llegó hace `hace` ms (mientras la pantalla todavía cuenta la jugada anterior, el reloj espera lleno). */
export const leQuedan = (m: MesaVista, hace: number) => (m.relojMs === null ? null : Math.ceil(Math.max(0, Math.min(m.turnoMs ?? Infinity, m.relojMs - hace)) / 1000));
/** Es una partida sin tiempo: se puede dejar y volver luego. */
export const sinPrisa = (s: SalaVista | null | undefined) => s?.partida?.juego === "mesa" && s.partida.mesa.turnoMs === null;

/** Dice lo que pasó sin que nadie lo tocara: la jugada que salió sola, o por quién empezó (o dejó) de jugar la computadora. */
export function useAvisosDeMesa(m: MesaVista | undefined, decir: (texto: string) => void) {
  const n = m?.ultima?.n ?? 0, relevos = m?.asientos.filter((a) => a.relevo).map((a) => a.nombre) ?? [];
  const antes = useRef({ n, relevos });
  useEffect(() => {
    const a = antes.current;
    antes.current = { n, relevos };
    if (!m) return;
    const de = m.ultima?.asiento ?? -1, entra = relevos.find((x) => !a.relevos.includes(x)), vuelve = a.relevos.find((x) => !relevos.includes(x));
    if (entra) decir(`La computadora juega por ${entra} hasta que vuelva.`);
    else if (vuelve) decir(`${vuelve} volvió a la partida.`);
    else if (m.ultima?.sola && n !== a.n) decir(de === m.miAsiento ? "Se acabó tu tiempo: la jugada salió sola." : `Se acabó el tiempo de ${m.asientos[de]?.nombre}: la jugada salió sola.`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, relevos.join("|")]);
}

/** Sin tiempo, y a quien le toca no está conectado: se dice, y si ya hace rato, la computadora puede jugar por esa persona hasta que vuelva. */
export function SeEspera({ falta, className }: { falta: NonNullable<MesaVista["falta"]>; className: string }) {
  const [ocupado, setOcupado] = useState(false);
  const relevar = async () => {
    setOcupado(true);
    await juegosRed.accion("/sala/relevo", { pj: falta.pj });
    setOcupado(false);
  };
  return (
    <div className={className} data-testid="mesa-falta">
      <p role="status">{falta.nombre} no está en línea ahora.</p>
      {falta.relevo ? (
        <button type="button" className="mt-2 inline-flex min-h-11 items-center rounded-full bg-[#3a1c4a] px-5 font-bold text-white disabled:opacity-60" disabled={ocupado} onClick={() => void relevar()} data-testid="mesa-relevo">Que juegue la computadora</button>
      ) : (
        <p>Puedes salir y volver luego: la partida espera.</p>
      )}
    </div>
  );
}
