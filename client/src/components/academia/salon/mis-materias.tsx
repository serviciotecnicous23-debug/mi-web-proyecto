// «Mis materias» en el salón (22-dic-2026, pedido de Luis: «que las materias estén a la vista… dónde inscribirse, el
// resumen, lo que vas a ver»; rediseñado el 25-dic): el nivel en que va, con lo que lleva y lo que recibe al cerrarlo, y
// cada materia en su renglón con su botón. Al tocar el renglón se abre ahí mismo: si ya la empezó, sus pasos y su nota;
// si no, lo que se aprende y sus lecciones. Lo aprobado queda en una tira de medallas.
import { useId, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronDown, ChevronRight, Compass, Search } from "lucide-react";
import type { AcademiaEstado, MateriaResumen } from "@shared/academia-base";
import { useMateria } from "@/components/academia/api";
import { BuscarAcademia } from "@/components/academia/buscar-academia";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { LeccionesALaVista, LoQueAprendes, RecursosALaVista } from "@/components/academia/materia-a-la-vista";
import { IrAlPaso, useRutaMateria } from "@/components/academia/ruta-materia";
import { horas } from "@/components/academia/salon/cabecera";
import { nivelActual } from "@/components/academia/salon/mapa-niveles";
import { NotaEnBarra } from "@/components/academia/salon/nota-barra";
import { PasosMateria } from "@/components/academia/salon/pasos-materia";
import { Aro, MedallaNota, Tramos, tonoDe } from "@/components/academia/salon/piezas";

const AlFinal = ({ id }: { id: string }) => (
  <Link href={`/academia/materia/${id}`} className="campus-enlace -mb-2">
    <span>Ver la materia completa</span> <ArrowRight aria-hidden />
  </Link>
);

/** Un renglón de la lista: su número, su nombre y un detalle; se abre al tocarlo. `pie`: su avance y su botón. */
function Fila({ m, numero, apagada = false, detalle, tono, pie, abierta, alAbrir, children }: {
  m: MateriaResumen; numero: number; apagada?: boolean; detalle: ReactNode; tono?: "toca"; pie?: ReactNode; abierta: boolean; alAbrir: () => void; children: () => ReactNode;
}) {
  const panel = useId();
  return (
    <li className="sa-fila" data-nivel={tonoDe(m)} data-estado={m.estado} data-testid={`salon-materia-${m.id}`}>
      <div className="sa-fila-arriba">
        <span className="sa-num" data-apagado={apagada || undefined} aria-hidden>{numero}</span>
        <button type="button" className="sa-fila-abrir" aria-expanded={abierta} aria-controls={panel} onClick={alAbrir} data-testid={`materia-abrir-${m.id}`}>
          <span>
            <span className="sa-fila-t">{m.titulo}</span>
            <span className="sa-fila-d" data-tono={tono}>{detalle}</span>
          </span>
          <ChevronDown aria-hidden />
        </button>
      </div>
      {pie && <div className="sa-fila-pie">{pie}</div>}
      <div id={panel} hidden={!abierta} className="sa-dentro">{abierta && children()}</div>
    </li>
  );
}

const Esperando = () => <div className="h-28 rounded-xl bg-muted/70 animate-pulse" aria-hidden />;
const SinDatos = () => <p className="text-sm text-ac-texto-2">No se pudo cargar. Ábrela para verla completa.</p>;

/** Una materia empezada, por dentro: sus pasos (también los cerrados responden) y su nota hasta ahora. */
function DentroEnCurso({ id }: { id: string }) {
  const q = useMateria(id);
  const ruta = useRutaMateria(id);
  const d = q.data;
  if (!d) return q.isLoading ? <Esperando /> : <><SinDatos /><AlFinal id={id} /></>;
  const hechas = d.materia.lecciones.some((l) => l.completada);
  return (
    <div className="grid gap-4">
      {ruta && <PasosMateria d={d} ruta={ruta} />}
      {hechas && <NotaEnBarra d={d} />}
      <AlFinal id={id} />
    </div>
  );
}

/** Una materia sin empezar, por dentro: lo que se aprende, sus lecciones y con qué se estudia. */
function DentroNueva({ id }: { id: string }) {
  const q = useMateria(id);
  const d = q.data;
  if (!d) return q.isLoading ? <Esperando /> : <><SinDatos /><AlFinal id={id} /></>;
  return (
    <div className="grid gap-4">
      <LoQueAprendes d={d} />
      <LeccionesALaVista d={d} />
      <RecursosALaVista d={d} />
      <AlFinal id={id} />
    </div>
  );
}

/** El renglón de una materia empezada: lo que le toca y «Seguir». */
function FilaEnCurso({ m, numero, lugar, abierta, alAbrir }: { m: MateriaResumen; numero: number; lugar?: string; abierta: boolean; alAbrir: () => void }) {
  const d = useMateria(m.id).data;
  const ruta = useRutaMateria(m.id);
  const paso = ruta?.siguiente ?? null;
  const hechas = d ? d.materia.lecciones.filter((l) => l.completada).length : m.hechas;
  const total = d?.materia.lecciones.length ?? m.lecciones;
  const leccion = d?.materia.lecciones.find((l) => !l.completada);
  const sigue = paso?.clave === "lecciones" && leccion ? leccion.titulo : paso?.titulo;
  return (
    <Fila
      m={m}
      numero={numero}
      abierta={abierta}
      alAbrir={alAbrir}
      tono="toca"
      detalle={
        <>
          {lugar && <><span>{lugar}</span> ·</>}
          {sigue ? <span data-testid="salon-materia-sigue"><span>Te toca:</span> <span>{sigue}</span></span> : <span>En curso</span>}
        </>
      }
      pie={
        <>
          <Tramos hechos={hechas} de={total} sigue={!paso || paso.clave === "lecciones"} etiqueta={`${hechas} de ${total} lecciones`}>{`${hechas} de ${total}`}</Tramos>
          <IrAlPaso href={paso?.href ?? (leccion ? `/academia/leccion/${leccion.id}` : `/academia/materia/${m.id}`)} className="sa-boton" testId={`materia-seguir-${m.id}`}>
            <span>{hechas ? "Seguir" : "Empezar"}</span> <ArrowRight aria-hidden />
          </IrAlPaso>
        </>
      }
    >
      {() => <DentroEnCurso id={m.id} />}
    </Fila>
  );
}

const Trae = ({ m }: { m: MateriaResumen }) => (
  <>
    {m.lecciones > 0 && <span>{m.lecciones === 1 ? "1 lección" : `${m.lecciones} lecciones`}</span>}
    {!!m.minutos && <> · <span>{`${m.minutos} min`}</span></>}
  </>
);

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
                  apagada={cerrada}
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
