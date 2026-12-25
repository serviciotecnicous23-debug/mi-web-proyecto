// (18-dic) Quién enseña cada materia: el maestro pintado que la da en sus lecciones (Pablo, Salomón, Débora, Timoteo,
// Lucas o Priscila, según maestroDe). En las tarjetas de materias va su foto; en la página de la materia, su portada
// (materia/portada.tsx). Si el maestro todavía no puede enseñar (le faltan sus dibujos), no se muestra.
import { ELENCO, FotoActor, maestroDe, puedeEnsenar } from "@/components/academia/actor";

type ConMaestro = { id: string; titulo: string; especialidad?: string | null };

/** La foto pequeña del maestro en las tarjetas de materias (con su nombre para los lectores de pantalla). */
export function FotoMaestro({ materia, tam = 34, className = "" }: { materia: ConMaestro; tam?: number; className?: string }) {
  const maestro = maestroDe(materia);
  if (!puedeEnsenar(maestro)) return null;
  return (
    <span className={`inline-flex shrink-0 ${className}`} title={ELENCO[maestro].nombre} data-testid="foto-maestro">
      <FotoActor id={maestro} tam={tam} className="ring-2 ring-ac-sup shadow-sm" />
      <span className="sr-only">
        <span>Te enseña</span> {ELENCO[maestro].nombre}
      </span>
    </span>
  );
}
