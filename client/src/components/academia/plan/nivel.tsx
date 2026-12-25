// Un nivel del plan (25-dic-2026): su banda, con el color y el paisaje del nivel, lo que lleva el alumno y, al tocarla,
// para qué prepara, lo que recibe y sus materias con su botón. Un nivel cerrado también responde: dice qué lo abre y
// lleva a lo que toca ahora. Lo usan el catálogo y la portada.
import { useId, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Award, CheckCircle2, ChevronDown, Lock, MapPin, Timer } from "lucide-react";
import type { AcademiaEstado } from "@shared/academia-base";
import { estaInscrito } from "@/components/academia/boton-materia";
import { FilaDelPlan } from "@/components/academia/plan/fila-materia";
import { aprobadasDe, loQueToca, nivelCerrado } from "@/components/academia/salon/mapa-niveles";
import { Tramos } from "@/components/academia/salon/piezas";
import "./plan.css";

type NivelDelPlan = AcademiaEstado["niveles"][number];

/** `aqui`: el nivel en que va. `titulo`: el nivel del encabezado, según la página (h2 o h3). */
export function BandaNivel({ e, n, aqui, abierta, alTocar, titulo: Titulo = "h2" }: {
  e: AcademiaEstado; n: NivelDelPlan; aqui: boolean; abierta: boolean; alTocar: () => void; titulo?: "h2" | "h3";
}) {
  const panel = useId();
  const [vista, setVista] = useState<string | null>(null);
  const hecho = !!n.cierre?.completado;
  const cerrado = nivelCerrado(e.niveles, n.n);
  const aprobadas = aprobadasDe(n.materias);
  const total = n.materias.length;
  const inscrito = estaInscrito(e);
  const toca = cerrado && inscrito ? loQueToca(e) : null;
  return (
    <section className="pl-nivel" id={`nivel-${n.n}`} data-nivel={n.n} data-hecho={hecho || undefined} data-aqui={aqui || undefined} data-testid={`nivel-${n.n}`}>
      <Titulo>
        <button type="button" className="pl-banda" onClick={alTocar} aria-expanded={abierta} aria-controls={panel} data-testid={`nivel-${n.n}-abrir`}>
          <span className="pl-escudo" aria-hidden>{n.n}</span>
          <span>
            <small><span>{`Nivel ${n.n}`}</span> · <span>{n.para}</span></small>
            <strong>{n.nombre}</strong>
            <em>
              {hecho ? (
                <><CheckCircle2 aria-hidden /> <span>Completado</span></>
              ) : aqui && inscrito ? (
                <><MapPin aria-hidden /> <span>{`Vas aquí: ${aprobadas} de ${total}`}</span></>
              ) : cerrado ? (
                <><Lock aria-hidden /> <span>{`Se abre con el Nivel ${n.n - 1}`}</span></>
              ) : (
                <span>{aprobadas ? `${aprobadas} de ${total} aprobadas` : `${total} materias`}</span>
              )}
            </em>
            {!cerrado && inscrito && <Tramos hechos={aprobadas} de={total} etiqueta={`${aprobadas} de ${total} materias aprobadas`} />}
          </span>
          <ChevronDown aria-hidden />
        </button>
      </Titulo>
      <div id={panel} hidden={!abierta} className="pl-dentro">
        {abierta && (
          <>
            <p className="sa-resumen">{n.descripcion}</p>
            <ul className="sa-datos mt-2.5">
              <li className="sa-chip" data-tono="niv"><Award aria-hidden /> <span>{n.recibe}</span></li>
              <li className="sa-chip" data-tono="niv"><Timer aria-hidden /> <span>{n.ritmo}</span></li>
            </ul>
            {cerrado && (
              <div className="sa-cerrado" data-testid="nivel-cerrado">
                <span className="flex items-center gap-2"><Lock className="h-4 w-4 shrink-0" aria-hidden /> <span>{cerrado}</span></span>
                {toca && <Link href={toca.href} className="sa-boton" data-testid="nivel-abrirlo"><span>{toca.texto}</span> <ArrowRight aria-hidden /></Link>}
              </div>
            )}
            <ul className="sa-lista" aria-label={`Las materias del Nivel ${n.n}`}>
              {n.materias.map((m, i) => (
                <FilaDelPlan key={m.id} e={e} m={m} numero={i + 1} yaDicho={!!cerrado} abierta={vista === m.id} alAbrir={() => setVista((v) => (v === m.id ? null : m.id))} />
              ))}
            </ul>
            <Link href={`/academia/nivel/${n.n}`} className="campus-enlace" data-testid={`cierre-nivel-${n.n}`}>
              <span>{hecho ? "Ver el nivel completo" : "Lo que pide este nivel"}</span> <ArrowRight aria-hidden />
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
