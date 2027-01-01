/** La entrada a «Todos a la vez» (shared/vivo.ts) desde la página de cada juego de mente o de acción. */
import { ChevronRight } from "lucide-react";
import { Link } from "wouter";
import { esVivo, salaDeVivo } from "@shared/vivo";

export function ConOtros({ juego }: { juego: string }) {
  if (!esVivo(juego)) return null;
  return (
    <Link className="jm-otros" href={salaDeVivo(juego)} data-testid="juego-con-otros">
      <span aria-hidden="true">{[0, 4, 7].map((n) => <img key={n} src={`/arte-juegos/v1/animal${n}.webp`} alt="" width={38} height={38} />)}</span>
      <span><b>Jugar con otros</b><small>Todos a la vez, cada uno en su teléfono</small></span><ChevronRight aria-hidden="true" />
    </Link>
  );
}
