/** Las tarjetas de los avisos de afuera (avisos.tsx), una a la vez: primero la llamada, que tiene menos tiempo. */
import { usarCatalogo } from "@/idioma/contexto";
import { LlamadaEntrante, RetoEntrante } from "@/games/templo/SabioLlamada";
import { InvitaSala } from "@/games/templo/llega";
import { useInvitacionNoche, useLlamadaEntrante, useRetoEntrante } from "@/games/templo/sabio-red";
import { sonido } from "@/games/templo/sabio-sonido";

export default function Tarjetas({ ir }: { ir: (a: string) => void }) {
  usarCatalogo("juego");
  const llamada = useLlamadaEntrante();
  const reto = useRetoEntrante();
  const noche = useInvitacionNoche();
  return (
    <>
      <LlamadaEntrante />
      <RetoEntrante />
      {!llamada && !reto && !noche && <InvitaSala suena={sonido.reto} entrar={(i) => (ir(`/juegos/mesa/sala/${i.codigo}`), null)} />}
    </>
  );
}
