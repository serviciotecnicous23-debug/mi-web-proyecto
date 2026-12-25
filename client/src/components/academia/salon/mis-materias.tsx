// «Mis materias» en el salón (22-dic-2026, pedido de Luis: «que las materias estén a la vista… dónde inscribirse, el
// resumen, lo que vas a ver»; rediseñado el 25-dic): el nivel en que va, con lo que lleva y lo que recibe al cerrarlo, y
// cada materia en su renglón con su botón (plan/fila-materia.tsx: se abre ahí mismo al tocarlo). Lo aprobado queda en
// una tira de medallas.
import { useId, useState } from "react";
import { Link } from "wouter";
import { ChevronDown, ChevronRight, Compass, Search } from "lucide-react";
import type { AcademiaEstado, MateriaResumen } from "@shared/academia-base";
import { BuscarAcademia } from "@/components/academia/buscar-academia";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { DentroNueva, Fila, FilaEnCurso, Trae } from "@/components/academia/plan/fila-materia";
import { horas } from "@/components/academia/salon/cabecera";
import { nivelActual } from "@/components/academia/salon/mapa-niveles";
import { Aro, MedallaNota } from "@/components/academia/salon/piezas";

type Grupo = { titulo: string; materias: MateriaResumen[] };
const promedioDe = (materias: MateriaResumen[]) => {
  const notas = materias.flatMap((m) => (m.nota != null ? [m.nota] : []));
  return notas.length ? Math.round(notas.reduce((s, n) => s + n, 0) / notas.length) : null;
};

/** Las materias aprobadas: sus medallas en una tira y, al tocarla, cada una con su nota. */
function Aprobadas({ grupos }: { grupos: Grupo[] }) {
  const [abierta, setAbierta] = useState(false);
  const panel = useId();
  const todas = grupos.flatMap((g) => g.materias);
  if (!todas.length) return null;
  const promedio = promedioDe(todas);
  const muestra = [...todas].sort((a, b) => (b.nota ?? 0) - (a.nota ?? 0)).slice(0, 4);
  return (
    <div data-testid="salon-aprobadas">
      <button type="button" className="sa-medallas" onClick={() => setAbierta((a) => !a)} aria-expanded={abierta} aria-controls={panel}>
        <span className="sa-monton" aria-hidden>
          {muestra.map((m) => <MedallaNota key={m.id} nota={m.nota} medalla={m.medalla} />)}
        </span>
        <span>
          <strong>{todas.length === 1 ? "1 materia aprobada" : `${todas.length} materias aprobadas`}</strong>
          {promedio != null && <small>{`Tu promedio: ${promedio}`}</small>}
        </span>
        <ChevronDown aria-hidden />
      </button>
      <div id={panel} hidden={!abierta} className="px-[15px] pb-3 sm:px-5">
        {abierta &&
          grupos.map((g) => (
            <div key={g.titulo}>
              {grupos.length > 1 && <p className="sa-lugar-nivel mt-3">{g.titulo}</p>}
              <ul className="sa-renglones !mt-0">
                {g.materias.map((m) => (
                  <li key={m.id}>
                    <Link href={`/academia/materia/${m.id}`} className="sa-renglon">
                      <MedallaNota nota={m.nota} medalla={m.medalla} />
                      <b>{m.titulo}</b>
                      <ChevronRight aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </div>
  );
}

/** `diagnostico`: todavía no ha hecho la prueba que le dice por dónde empezar. */
export function MisMaterias({ e, diagnostico }: { e: AcademiaEstado; diagnostico: boolean }) {
  const { inscribir, ocupada } = useInscribirme();
  // una abierta a la vez: la página no crece sin fin
  const [vista, setVista] = useState<string | null>(null);
  const abrir = (id: string) => setVista((v) => (v === id ? null : id));
  const nivel = nivelActual(e);
  const c = e.continuar;
  const grupos: Grupo[] = [
    ...e.niveles.map((n) => ({ titulo: `Nivel ${n.n}`, materias: n.materias })),
    ...e.especialidades.map((x) => ({ titulo: x.nombre, materias: x.materias })),
  ];
  // las que lleva fuera del nivel en que va (una especialidad, una electiva), primero; después, las del nivel en su orden
  const deOtraParte = grupos.flatMap((g) => g.materias.filter((m) => m.estado === "en-curso" && !nivel?.materias.some((x) => x.id === m.id)).map((m) => ({ m, lugar: g.titulo })));
  const aprobadas = grupos.map((g) => ({ ...g, materias: g.materias.filter((m) => m.estado === "aprobada") })).filter((g) => g.materias.length);
  const porHacer = nivel ? nivel.materias.map((m, i) => ({ m, numero: i + 1 })).filter(({ m }) => m.estado !== "aprobada") : [];
  const listas = nivel ? nivel.materias.length - porHacer.length : 0;
  // lo que le queda de lecciones en el nivel, por sus minutos
  const minutos = Math.round(porHacer.reduce((s, { m }) => s + (m.minutos ?? 0) * (m.lecciones ? Math.max(0, m.lecciones - m.hechas) / m.lecciones : 1), 0) / 5) * 5;
  return (
    <div data-testid="mis-materias">
      <BuscarAcademia id="salon-buscar" />

      <div className="sa-tarjeta mt-3" data-nivel={nivel?.n ?? 0}>
        {deOtraParte.length > 0 && (
          <ul className="sa-lista" aria-label="Las que llevas en otra parte">
            {deOtraParte.map(({ m, lugar }, i) => (
              <FilaEnCurso key={m.id} m={m} numero={i + 1} lugar={lugar} abierta={vista === m.id} alAbrir={() => abrir(m.id)} />
            ))}
          </ul>
        )}

        {nivel && (
          <div className={`sa-nivel-actual ${deOtraParte.length ? "sa-separado" : ""}`} data-testid="salon-nivel-actual">
            <Aro pct={(100 * listas) / Math.max(1, nivel.materias.length)} tam={68} grosor={7}>
              <span>
                <b>{listas}</b>
                <small>{`de ${nivel.materias.length}`}</small>
              </span>
            </Aro>
            <div className="min-w-0 flex-1">
              <p className="sa-lugar-nivel"><span>{`Nivel ${nivel.n}`}</span> · <span>{nivel.para}</span></p>
              <h3>{nivel.nombre}</h3>
              <p className="sa-recibe">
                {porHacer.length === 0 ? (
                  <span>Aprobaste todas sus materias.</span>
                ) : (
                  <>
                    <span>{porHacer.length === 1 ? "Te falta 1 materia" : `Te faltan ${porHacer.length} materias`}</span>
                    {minutos >= 5 && <> · <span>{`${horas(minutos)} de lecciones`}</span></>}
                  </>
                )}
              </p>
            </div>
          </div>
        )}

        {porHacer.length > 0 && (
          <ul className="sa-lista sa-separado" aria-label="Las materias del nivel" data-testid="salon-lista-materias">
            {porHacer.map(({ m, numero }) => {
              if (m.estado === "en-curso") return <FilaEnCurso key={m.id} m={m} numero={numero} abierta={vista === m.id} alAbrir={() => abrir(m.id)} />;
              const cerrada = m.estado === "en-preparacion";
              const sugerida = !!c?.inscribirse && m.id === c.materiaId;
              return (
                <Fila
                  key={m.id}
                  m={m}
                  numero={numero}
                  cerrada={cerrada}
                  abierta={vista === m.id}
                  alAbrir={() => abrir(m.id)}
                  detalle={cerrada ? <span>En preparación</span> : <span className="line-clamp-2">{m.resumen}</span>}
                  pie={
                    cerrada ? undefined : (
                      <>
                        <span className="sa-fila-d !mt-0">{sugerida ? <span className="sa-chip" data-tono="oro">Te toca esta</span> : <Trae m={m} />}</span>
                        <button type="button" className="sa-boton" onClick={() => void inscribir(m, false)} disabled={!!ocupada} data-testid={`materia-inscribirme-${m.id}`}>
                          {ocupada === m.id ? "Inscribiendo…" : "Inscribirme"}
                        </button>
                      </>
                    )
                  }
                >
                  {() => (cerrada ? <p className="sa-resumen">{m.resumen}</p> : <DentroNueva id={m.id} />)}
                </Fila>
              );
            })}
          </ul>
        )}

        <Aprobadas grupos={aprobadas} />
      </div>

      <div className="mt-2 flex flex-wrap gap-x-5">
        <Link href="/academia/catalogo" className="campus-enlace" data-testid="salon-ver-catalogo">
          <Search aria-hidden /> <span>Ver todas las materias de la academia</span>
        </Link>
        {diagnostico && !aprobadas.length && (
          <Link href="/academia/diagnostico" className="campus-enlace" data-testid="salon-diagnostico">
            <Compass aria-hidden /> <span>¿No sabes por cuál empezar? Haz la prueba diagnóstica</span>
          </Link>
        )}
      </div>
    </div>
  );
}
