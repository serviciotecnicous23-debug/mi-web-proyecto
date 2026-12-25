// El plan de estudios en la portada: cada etapa con sus niveles en sus bandas (las del catálogo), abierto el del alumno
// o el primero, y las especialidades.
import { useState } from "react";
import { Link } from "wouter";
import { ChevronDown, Flame, HandHeart, Sprout, type LucideIcon } from "lucide-react";
import type { AcademiaEstado, EtapaId } from "@shared/academia-base";
import { ListaEspecialidades } from "@/components/academia/plan/especialidad";
import { BandaNivel } from "@/components/academia/plan/nivel";
import "./portada.css";

const ICONO_ETAPA: Record<EtapaId, LucideIcon> = { raices: Sprout, servicio: HandHeart, ministerio: Flame };

export function TituloEtapa({ etapa, numero }: { etapa: AcademiaEstado["etapas"][number]; numero: number }) {
  const Icono = ICONO_ETAPA[etapa.id as EtapaId] ?? Sprout;
  return (
    <div className="po-etapa-t">
      <i aria-hidden><Icono /></i>
      <div className="min-w-0">
        <h3><span>{`Etapa ${numero}`}</span> · <span>{etapa.nombre}</span></h3>
        <p><span>{etapa.idea}</span> <cite className="not-italic">({etapa.base})</cite></p>
      </div>
    </div>
  );
}

/** Un nivel de la portada: su banda, que se abre y se cierra sola (en el catálogo solo hay una abierta a la vez). */
export function NivelPlegable({ e, n, aqui, abiertoAlInicio }: { e: AcademiaEstado; n: AcademiaEstado["niveles"][number]; aqui: boolean; abiertoAlInicio: boolean }) {
  const [abierto, setAbierto] = useState(abiertoAlInicio);
  return <BandaNivel e={e} n={n} aqui={aqui} abierta={abierto} alTocar={() => setAbierto(!abierto)} titulo="h4" />;
}

/** Ideas para buscar (cada una encuentra varias materias en el catálogo). La búsqueda va siempre en español, como el contenido. */
const IDEAS = ["Oración", "Familia", "Espíritu Santo", "Romanos", "Predicar", "Niños", "Liderazgo", "Matrimonio"];

export function IdeasDeBusqueda() {
  return (
    <div className="po-ideas" role="group" aria-label="Ideas para buscar" data-testid="portada-ideas">
      {IDEAS.map((t) => <Link key={t} href={`/academia/catalogo?q=${encodeURIComponent(t.toLowerCase())}`}>{t}</Link>)}
    </div>
  );
}

export function Especialidades({ e }: { e: AcademiaEstado }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <section id="especialidades" className="po-seccion" aria-labelledby="portada-especialidades">
      <h2 id="portada-especialidades" data-guia="especialidades">Especialidades</h2>
      <p className="po-texto">Prepárate para el ministerio al que Dios te llama. Cada una tiene 5 materias y un trabajo final, y da su certificado.</p>
      <div className="po-esps" data-plegada={!abierto || undefined}>
        <ListaEspecialidades e={e} />
        <button type="button" className="sa-boton" data-tono="suave" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} data-testid="especialidades-abrir">
          <span>{abierto ? "Ver menos" : `Ver las ${e.especialidades.length} especialidades`}</span> <ChevronDown aria-hidden />
        </button>
      </div>
    </section>
  );
}
