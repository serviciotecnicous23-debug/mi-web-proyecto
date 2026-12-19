// (18-dic) Quién enseña cada materia: el maestro pintado que la da en sus lecciones (Pablo, Salomón, Débora, Timoteo,
// Lucas o Priscila, según maestroDe) y, a su lado, el compañero que eligió el alumno. En la página de la materia va su
// tarjeta; en las tarjetas de materias, su foto. Si el maestro todavía no puede enseñar (le faltan sus dibujos), no se
// muestra: la lección la da la llama.
import { ELENCO, FotoActor, maestroDe, puedeEnsenar, useCompanero } from "@/components/academia/actor";

type ConMaestro = { id: string; titulo: string; especialidad?: string | null };

/** La tarjeta del maestro en la página de la materia: su foto con la del compañero del alumno y «Te enseña …». */
export function MaestroDeMateria({ materia, className = "" }: { materia: ConMaestro; className?: string }) {
  const maestro = maestroDe(materia);
  const companero = useCompanero();
  if (!puedeEnsenar(maestro)) return null;
  return (
    <div
      className={`inline-flex items-center gap-3 rounded-2xl border border-ac-borde bg-ac-sup py-1.5 pl-1.5 pr-4 shadow-[var(--ac-sombra)] ${className}`}
      data-testid="materia-maestro"
    >
      <span className="relative flex shrink-0">
        <FotoActor id={maestro} tam={46} />
        {/* (FotoActor ya es relative: la posición va en su envoltorio) */}
        <span className="absolute -right-2.5 -bottom-1.5 flex rounded-full ring-2 ring-ac-sup">
          <FotoActor id={companero} tam={26} pose="atento" />
        </span>
      </span>
      <span className="ml-2 leading-tight">
        <span className="ac-etiqueta block uppercase text-[11px] tracking-wide text-ac-texto-2">Te enseña</span>
        <span className="block font-ac-titulo text-[16px] font-bold">{ELENCO[maestro].nombre}</span>
      </span>
    </div>
  );
}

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
