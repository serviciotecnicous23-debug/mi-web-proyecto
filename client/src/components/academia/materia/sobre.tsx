// Lo que hay detrás de una materia (25-dic-2026): lo que se aprende, con qué se estudia, lo que forma y su bibliografía,
// en partes que se abren al tocarlas; su presentación para quien todavía no se inscribe; y la materia de antes y la que
// sigue en su plan.
import type { ReactNode } from "react";
import { Link } from "wouter";
import {
  ArrowLeft, ArrowRight, Award, BookMarked, BookOpen, CheckCircle2, ChevronDown, ClipboardList, Flame, GraduationCap, Headphones, Library, ListChecks, ScrollText, Sprout, Star, Target, Users, Video, type LucideIcon,
} from "lucide-react";
import { APRUEBA, MINI_PRUEBA, NOMBRE_COMPONENTE, examenDe, miniPruebasDe, tieneEscritoBreve, type AcademiaEstado, type MateriaDetalle, type Pesos } from "@shared/academia-base";
import { NOMBRE_CORTO, ORDEN_PARTES } from "@shared/academia-notas";
import { useAcademiaEstado } from "@/components/academia/api";
import { CabezaParte } from "@/components/academia/materia/partes";
import { explicacionNota } from "@/components/academia/tu-nota";

const BLOOM: Record<string, string> = { recordar: "Recordar", comprender: "Comprender", aplicar: "Aplicar", analizar: "Analizar", evaluar: "Evaluar", crear: "Crear" };
const ICONO_RECURSO: Record<string, LucideIcon> = { video: Video, audio: Headphones, lectura: BookOpen, guia: ScrollText };

function Parte({ icono: Icono, titulo, abierta, testId, children }: { icono: LucideIcon; titulo: string; abierta?: boolean; testId?: string; children: ReactNode }) {
  return (
    <details className="sa-detalle" open={abierta} data-testid={testId}>
      <summary><Icono aria-hidden /> <span>{titulo}</span> <ChevronDown aria-hidden /></summary>
      <div className="mt-dentro">{children}</div>
    </details>
  );
}

type Libro = { autor: string; titulo: string; editorial?: string; nota?: string };
const Libros = ({ lista }: { lista: Libro[] }) => (
  <ul className="mt-puntos" data-tono="niv">
    {lista.map((b) => (
      <li key={b.titulo}><Library aria-hidden /> <span>{b.autor}, <em>{b.titulo}</em>{b.editorial ? ` (${b.editorial})` : ""}{b.nota ? `. ${b.nota}` : ""}</span></li>
    ))}
  </ul>
);

/** «Sobre la materia»: lo que se aprende, los recursos, lo que forma y la bibliografía. */
export function SobreMateria({ d, presentada = false }: { d: MateriaDetalle; /** Lo que se aprende ya va arriba, abierto. */ presentada?: boolean }) {
  const s = d.materia.silabo;
  if (!s) return null;
  return (
    <section id="sobre" className="mt-parte" data-testid="materia-sobre">
      <CabezaParte icono={BookMarked} titulo="Sobre la materia" />
      <div className="sa-tarjeta mt-sobre">
        {!presentada && (
          <Parte icono={Target} titulo="Lo que vas a aprender" testId="sobre-objetivos">
            <p>{s.proposito}</p>
            <ul className="mt-puntos">
              {s.objetivos.map((o) => <li key={o.id}><CheckCircle2 aria-hidden /> <span><span>{o.texto}</span> <small>({BLOOM[o.bloom]})</small></span></li>)}
            </ul>
          </Parte>
        )}
        <Parte icono={BookOpen} titulo="Con qué vas a estudiar" testId="sobre-recursos">
          <ul className="mt-puntos" data-tono="niv">
            {s.recursos.map((r) => {
              const Icono = ICONO_RECURSO[r.tipo] ?? BookOpen;
              return (
                <li key={r.titulo}>
                  <Icono aria-hidden />
                  <span>
                    {!r.url ? <span>{r.titulo}</span> : r.url.startsWith("/") ? <Link href={r.url}>{r.titulo}</Link> : <a href={r.url} target="_blank" rel="noopener noreferrer">{r.titulo}</a>}
                    <small className="block"><span>{r.fuente}</span>{r.minutos ? <> · <span>{`${r.minutos} min`}</span></> : null}</small>
                  </span>
                </li>
              );
            })}
          </ul>
          <Link href={`/academia/recursos?materia=${encodeURIComponent(d.materia.id)}`} className="sa-boton" data-tono="suave" data-testid="sobre-todos-los-recursos">
            <Library aria-hidden /> <span>Ver todos sus recursos</span>
          </Link>
        </Parte>
        <Parte icono={Sprout} titulo="Lo que forma en ti" testId="sobre-dimensiones">
          <dl className="mt-tres">
            <div><dt>Conocer</dt><dd>{s.dimensiones.conocer}</dd></div>
            <div><dt>Ser</dt><dd>{s.dimensiones.ser}</dd></div>
            <div><dt>Hacer</dt><dd>{s.dimensiones.hacer}</dd></div>
          </dl>
        </Parte>
        <Parte icono={Library} titulo="Bibliografía" testId="sobre-bibliografia">
          <p className="mt-sub">Básica</p>
          <Libros lista={s.bibliografia.basica} />
          {s.bibliografia.complementaria.length > 0 && (
            <>
              <p className="mt-sub">Complementaria</p>
              <Libros lista={s.bibliografia.complementaria} />
            </>
          )}
        </Parte>
      </div>
    </section>
  );
}

function Paso({ icono: Icono, titulo, children }: { icono: LucideIcon; titulo: ReactNode; children: ReactNode }) {
  return (
    <li>
      <i aria-hidden><Icono /></i>
      <div><strong>{titulo}</strong><p>{children}</p></div>
    </li>
  );
}

/** «Lo que vas a aprender», abierto: es lo primero que ve quien todavía no se inscribe. */
export function LoQueAprenderas({ d }: { d: MateriaDetalle }) {
  const s = d.materia.silabo;
  if (!s) return null;
  return (
    <section className="mt-parte" data-testid="materia-presentacion">
      <CabezaParte icono={Target} titulo="Lo que vas a aprender" />
      <div className="sa-tarjeta mt-cuerpo">
        <p className="mt-dice">{s.proposito}</p>
        <ul className="mt-puntos">
          {s.objetivos.map((o) => <li key={o.id}><CheckCircle2 aria-hidden /> <span>{o.texto}</span></li>)}
        </ul>
      </div>
    </section>
  );
}

/** Cómo se estudia, de la primera lección a la insignia. */
export function AsiVasAEstudiar({ d }: { d: MateriaDetalle }) {
  const m = d.materia;
  const medida = examenDe(m);
  const minis = miniPruebasDe(m).length;
  const cada = Math.round(m.lecciones.reduce((a, l) => a + l.minutos, 0) / Math.max(1, m.lecciones.length));
  return (
    <section className="mt-parte" data-testid="materia-como-se-estudia">
      <CabezaParte icono={Flame} titulo="Así vas a estudiar" />
      <div className="sa-tarjeta mt-cuerpo">
        <ol className="mt-asi">
          <Paso icono={BookOpen} titulo={m.lecciones.length === 1 ? "1 lección" : `${m.lecciones.length} lecciones cortas`}>{`Unos ${cada} minutos cada una, para leer o escuchar, con un repaso al final.`}</Paso>
          {d.pesos.practicas > 0 && <Paso icono={Flame} titulo="Una práctica por lección">Ejercicios cortos que suman estrellas y nota. Puedes repetirlos: vale tu mejor intento.</Paso>}
          {d.pesos.practicas > 0 && <Paso icono={Star} titulo="La práctica final">Mezcla todas las lecciones y empieza por lo que más te cuesta: es el repaso antes del examen.</Paso>}
          {m.memoria && <Paso icono={ScrollText} titulo="Un versículo de memoria">{`${m.memoria}: lo lees varias veces y después lo armas sin mirar.`}</Paso>}
          {minis > 0 && <Paso icono={ListChecks} titulo={minis === 1 ? "Una mini prueba" : `${minis} mini pruebas`}>{`De ${MINI_PRUEBA.objetivas} preguntas, con ${MINI_PRUEBA.intentos} intentos: cuenta el mejor.`}</Paso>}
          {tieneEscritoBreve(m) && <Paso icono={BookMarked} titulo="Un escrito breve">De 80 a 300 palabras, con tus palabras y con citas de la Biblia.</Paso>}
          <Paso icono={ClipboardList} titulo="El examen final">{`${medida.objetivas} preguntas con reloj y una parte escrita, desde tu teléfono. Se aprueba con ${APRUEBA}.`}</Paso>
          <Paso icono={Award} titulo="Tu insignia">Al aprobarla queda en tu vitrina, con tu nota y tu medalla.</Paso>
        </ol>
      </div>
    </section>
  );
}

/** Cuánto vale cada parte de la nota, en una barra. */
export function ComoSaleLaNota({ d }: { d: MateriaDetalle }) {
  const partes = ORDEN_PARTES.filter((k) => d.pesos[k] > 0);
  // (una sola serie de tono: la que más pesa, más oscura; el nombre y el número van al lado, no solo el color)
  const tono = (k: keyof Pesos) => 1 - partes.indexOf(k) * 0.14;
  return (
    <section className="mt-parte" data-testid="como-se-evalua">
      <CabezaParte icono={ListChecks} titulo="Cómo sale tu nota" detalle={`Se aprueba con ${APRUEBA} de 100.`} />
      <div className="sa-tarjeta mt-cuerpo">
        <div className="mt-pesos" aria-hidden>{partes.map((k) => <i key={k} title={NOMBRE_CORTO[k]} style={{ flex: d.pesos[k], opacity: tono(k) }} />)}</div>
        <ul className="mt-pesos-l">
          {partes.map((k) => <li key={k}><i style={{ opacity: tono(k) }} aria-hidden /> <span>{NOMBRE_COMPONENTE[k]}</span> <b>{`${d.pesos[k]} %`}</b></li>)}
        </ul>
        <p className="mt-dice text-[13px]!">{explicacionNota(d)}</p>
      </div>
    </section>
  );
}

/** Para quién es y a qué ritmo se estudia. */
export function ParaQuienEs({ d }: { d: MateriaDetalle }) {
  const { nivel, especialidad } = d.lugar;
  return (
    <section className="mt-parte" data-testid="materia-para-quien">
      <CabezaParte icono={Users} titulo="Para quién es" />
      <div className="sa-tarjeta mt-cuerpo">
        <ul className="mt-razones">
          {nivel && (
            <li>
              <Users aria-hidden />
              <div>
                <strong>{`Nivel ${nivel.n} · ${nivel.nombre}`}</strong>
                <p><span>{`${nivel.para}.`}</span> <span>{d.requisitos.length ? `Para inscribirte hace falta ${d.requisitos.join(" y ")}.` : nivel.n === 1 ? "No pide nada antes." : ""}</span></p>
              </div>
            </li>
          )}
          {especialidad && (
            <li>
              <Users aria-hidden />
              <div>
                <strong>{`Especialidad · ${especialidad.nombre}`}</strong>
                <p>
                  <span>Puedes tomarla sola o con las otras de la especialidad.</span>{" "}
                  {d.requisitos.length > 0 && <span>{`Para inscribirte hace falta ${d.requisitos.join(" y ")}.`}</span>}{" "}
                  <Link href={`/academia/especialidad/${especialidad.id}`}>Ver la especialidad</Link>
                </p>
              </div>
            </li>
          )}
          <li>
            <GraduationCap aria-hidden />
            <div><strong>A tu ritmo</strong><p>Estudias cuando puedas, desde el teléfono o la computadora. Lleva una o dos materias a la vez.</p></div>
          </li>
          {nivel && (
            <li>
              <Award aria-hidden />
              <div><strong>Con certificado</strong><p>Al completar el nivel recibes su certificado, con un código que cualquiera puede verificar.</p></div>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}

/** Las materias que tiene al lado en su nivel o en su especialidad. */
function vecinas(e: Pick<AcademiaEstado, "niveles" | "especialidades">, id: string) {
  const lista = [...e.niveles.map((n) => n.materias), ...e.especialidades.map((x) => x.materias)].find((l) => l.some((m) => m.id === id)) ?? [];
  const i = lista.findIndex((m) => m.id === id);
  return { antes: i > 0 ? lista[i - 1] : null, sigue: i >= 0 ? lista[i + 1] ?? null : null };
}

/** La materia de antes, la que sigue y, en las puntas, su nivel o su especialidad. */
export function EnElPlan({ d }: { d: MateriaDetalle }) {
  const e = useAcademiaEstado().data;
  if (!e) return null;
  const { antes, sigue } = vecinas(e, d.materia.id);
  const { nivel, especialidad } = d.lugar;
  const todo = nivel ? [`/academia/nivel/${nivel.n}`, `Ver todo el Nivel ${nivel.n}`] : especialidad ? [`/academia/especialidad/${especialidad.id}`, "Ver toda la especialidad"] : null;
  return (
    <nav className="mt-plan" aria-label="Otras materias" data-testid="materia-vecinas">
      {antes && <Link href={`/academia/materia/${antes.id}`} data-lado="antes"><small><ArrowLeft aria-hidden /> <span>Materia anterior</span></small> <span>{antes.titulo}</span></Link>}
      {sigue ? (
        <Link href={`/academia/materia/${sigue.id}`} data-lado="sigue"><small><span>Materia siguiente</span> <ArrowRight aria-hidden /></small> <span>{sigue.titulo}</span></Link>
      ) : todo ? (
        <Link href={todo[0]} data-lado="sigue"><small><span>Su lugar en el plan</span> <ArrowRight aria-hidden /></small> <span>{todo[1]}</span></Link>
      ) : null}
    </nav>
  );
}
