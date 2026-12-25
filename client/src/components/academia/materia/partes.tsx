// Las partes de una materia inscrita (25-dic-2026): cada una con su título, cómo va, qué le falta y su botón. Lo cerrado
// dice qué lo abre y lleva ahí. Todo lo decide el servidor; el orden y los estados salen de shared/academia-ruta.ts.
import type { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, Award, Check, CheckCircle2, ChevronDown, CircleDashed, ClipboardList, Headphones, ListChecks, Lock, PenLine, PlayCircle, RotateCcw, Timer, type LucideIcon } from "lucide-react";
import { APRUEBA, ESCRITO_BREVE, MINI_PRUEBA, SUFICIENCIA, esLeccionPublica, examenDe, medallaDe, parteEscrita, textoSegundos, type MateriaDetalle } from "@shared/academia-base";
import type { PasoRuta, RutaMateria } from "@shared/academia-ruta";
import { tiempoTexto } from "@/components/academia/api";
import { IrAlPaso } from "@/components/academia/ruta-materia";
import { MetasDelExamen } from "@/components/academia/salon/nota-barra";
import { useCamino } from "@/components/practicas/api";
import { EstrellasDeLeccion } from "@/components/practicas/camino";

/** El encabezado de cada parte: su ícono con el estado, su título y cómo va. */
export function CabezaParte({ icono: Icono, titulo, detalle, estado, toca, lado }: {
  icono: LucideIcon; titulo: ReactNode; detalle?: ReactNode; estado?: PasoRuta["estado"]; toca?: boolean; lado?: ReactNode;
}) {
  return (
    <div className="mt-cabeza" data-estado={estado} data-toca={toca || undefined}>
      <i aria-hidden>{estado === "hecho" ? <Check strokeWidth={3} /> : estado === "cerrado" ? <Lock /> : <Icono />}</i>
      <div>
        <h2>{titulo}</h2>
        {detalle && <p>{detalle}</p>}
      </div>
      {toca ? <span className="sa-toca">Te toca</span> : lado}
    </div>
  );
}

/**
 * Lo que falta para abrir algo, una cosa por renglón, y el botón que lleva a hacerlo: lo que toca ahora en la materia o,
 * con `leer`, la lección que sigue (el escrito solo pide lecciones).
 */
export function LoQueFalta({ titulo, faltan, ruta, leer = false, testId }: { titulo: string; faltan: string[]; ruta: RutaMateria | null; leer?: boolean; testId?: string }) {
  const toca = (leer && ruta?.pasos.find((p) => p.clave === "lecciones" && p.boton)) || ruta?.siguiente;
  return (
    <div className="mt-faltan">
      <p>{titulo}</p>
      <ul className="sa-faltan" data-testid={testId}>
        {faltan.map((f) => <li key={f}><CircleDashed aria-hidden /> <span>{f}</span></li>)}
      </ul>
      {toca?.href && toca.boton && (
        <IrAlPaso href={toca.href} className="sa-boton"><span>{toca.boton}</span> <ArrowRight aria-hidden /></IrAlPaso>
      )}
    </div>
  );
}

/**
 * Las lecciones, unidas por su línea: terminada, la que toca, por hacer o cerrada. La que ya se leyó y no tiene su
 * práctica lleva el botón para hacerla. Sin inscripción, se abre la primera (la que se puede leer gratis).
 */
export function LeccionesMateria({ d, ruta }: { d: MateriaDetalle; ruta: RutaMateria | null }) {
  const m = d.materia;
  const inscrito = !!d.inscrita;
  const camino = useCamino(inscrito ? m.id : undefined).data;
  const actual = inscrito ? m.lecciones.findIndex((l) => !l.completada) : -1;
  const tocaLeer = !ruta?.siguiente || ruta.siguiente.clave === "lecciones";
  const paso = ruta?.pasos.find((p) => p.clave === "lecciones");
  return (
    <section id="lecciones" className="mt-parte" data-testid="materia-lecciones">
      <CabezaParte
        icono={PlayCircle}
        titulo={inscrito ? paso?.titulo ?? "Lecciones" : "Las lecciones"}
        detalle={inscrito ? paso?.detalle : "Se abren al inscribirte en la materia."}
        estado={paso?.estado}
        toca={ruta?.siguiente?.clave === "lecciones"}
      />
      <ol className="sa-tarjeta mt-lecciones">
        {m.lecciones.map((l, i) => {
          const gratis = !inscrito && esLeccionPublica(m.nivel, i);
          const abre = m.disponible && (inscrito || d.docente || gratis);
          const toca = i === actual && tocaLeer;
          const parada = camino?.paradas.find((p) => p.leccion.id === l.id);
          const practicar = !!parada?.existe && parada.abierta && parada.mejor == null && l.completada;
          const cuerpo = (
            <>
              <b aria-hidden>{l.completada ? <Check strokeWidth={3.2} /> : abre ? i + 1 : <Lock />}</b>
              <span>
                <strong><span className="sr-only">{`Lección ${i + 1}: `}</span>{l.titulo}</strong>
                <small>
                  <span>{l.base}</span>
                  <span>{`${l.minutos} min`}</span>
                  {!!l.escuchar && (
                    <span className="text-ac-pri-texto" title="Se puede escuchar con la voz de la academia" data-testid={`leccion-voz-${l.id}`}>
                      <Headphones aria-hidden /> <span className="sr-only">Para escuchar: </span>{`${l.escuchar} min`}
                    </span>
                  )}
                </small>
                {inscrito && <EstrellasDeLeccion materiaId={m.id} leccionId={l.id} />}
              </span>
              {toca ? <span className="sa-toca">Te toca</span> : gratis ? <span className="sa-chip" data-tono="bien">Abierta</span> : null}
            </>
          );
          return (
            <li key={l.id} data-hecha={l.completada || undefined} data-toca={toca || undefined} data-cerrada={!abre || undefined} data-testid={`leccion-${l.id}`}>
              {abre ? (
                <Link href={`/academia/leccion/${l.id}`} className="mt-leccion">{cuerpo}</Link>
              ) : (
                <div className="mt-leccion">{cuerpo}</div>
              )}
              {practicar && (
                <Link href={`/academia/practica/${l.id}`} className="sa-boton" data-tono="oro" data-testid={`leccion-practicar-${l.id}`}><span>Practicar</span></Link>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Las mini pruebas (Nivel 2 en adelante): su mejor nota, los intentos y el botón, o lo que falta para darla. */
export function MiniPruebas({ d, ruta }: { d: MateriaDetalle; ruta: RutaMateria | null }) {
  if (!d.minis.length) return null;
  const paso = ruta?.pasos.find((p) => p.clave === "minis");
  return (
    <section id="mini-pruebas" className="mt-parte" data-testid="materia-minis">
      <CabezaParte icono={ListChecks} titulo={paso?.titulo ?? "Mini pruebas"} detalle={`Juntas valen el ${d.pesos.mini} % de tu nota.`} estado={paso?.estado} toca={ruta?.siguiente?.clave === "minis"} />
      <div className="sa-tarjeta mt-cuerpo">
        <ul className="mt-pruebas">
          {d.minis.map((x) => {
            const cerrada = !x.enCurso && !x.intentos && x.falta.length > 0;
            return (
              <li key={x.n} data-testid="materia-mini" data-n={x.n}>
                {x.mejor != null ? (
                  <span className="sa-medalla" data-medalla={medallaDe(x.mejor) ?? undefined} aria-hidden>{x.mejor}</span>
                ) : (
                  <span className="sa-num" data-apagado={cerrada || undefined} aria-hidden>{cerrada ? <Lock /> : x.n}</span>
                )}
                <div>
                  <strong>{`Lecciones ${x.lecciones[0]} a ${x.lecciones[x.lecciones.length - 1]}`}</strong>
                  <p>{x.mejor != null ? `Mejor nota: ${x.mejor}` : "Todavía sin dar"} · <span>{`${x.intentos} de ${MINI_PRUEBA.intentos} intentos`}</span></p>
                  {x.falta.map((f) => <p key={f}>{`Te falta ${f}.`}</p>)}
                  {x.cerrado && <p>{x.cerrado}</p>}
                </div>
                {!cerrada && (
                  <Link href={`/academia/mini/${d.materia.id}/${x.n}`} className="sa-boton" data-tono={x.enCurso || (!x.intentos && !x.cerrado) ? undefined : "suave"} data-testid="materia-ir-mini">
                    <span>{x.enCurso ? "Seguir" : x.intentos ? "Ver" : "Hacerla"}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mt-dice">{`Son ${MINI_PRUEBA.objetivas} preguntas, ${textoSegundos(MINI_PRUEBA)}. En cada intento salen preguntas nuevas y cuenta el mejor.`}</p>
      </div>
    </section>
  );
}

/** El escrito breve (Nivel 2 en adelante). */
export function EscritoBreve({ d, ruta }: { d: MateriaDetalle; ruta: RutaMateria | null }) {
  const b = d.breve;
  if (!b) return null;
  const paso = ruta?.pasos.find((p) => p.clave === "breve");
  return (
    <section id="escrito" className="mt-parte" data-testid="materia-breve">
      <CabezaParte icono={PenLine} titulo="El escrito breve" detalle={`Vale el ${d.pesos.escritos} % de tu nota.`} estado={paso?.estado} toca={ruta?.siguiente?.clave === "breve"} />
      <div className="sa-tarjeta mt-cuerpo">
        <p className="mt-dice">{`Una respuesta de 80 a 300 palabras, con tus palabras y con citas de la Biblia. Tienes ${ESCRITO_BREVE.entregas} entregas y cuenta la mejor.`}</p>
        {b.entregas > 0 && (
          <ul className="sa-datos">
            <li className="sa-chip" data-tono="bien">{b.mejor != null ? `Mejor nota: ${b.mejor}` : "Entregado"}</li>
            <li className="sa-chip">{`${b.entregas} de ${b.maxEntregas} entregas`}</li>
          </ul>
        )}
        {b.falta.length > 0 && !b.entregas ? (
          <LoQueFalta titulo="Para escribirlo te falta:" faltan={b.falta} ruta={ruta} leer />
        ) : (
          <Link href={`/academia/escrito/${d.materia.id}`} className="sa-boton" data-tono={b.entregas ? "suave" : undefined} data-testid="materia-ir-escrito">
            <span>{b.entregas ? "Ver mi escrito" : "Escribirlo"}</span> <ArrowRight aria-hidden />
          </Link>
        )}
      </div>
    </section>
  );
}

/** El examen final: qué falta para abrirlo, cuánto hay que sacar y su botón. */
export function ExamenMateria({ d, ruta }: { d: MateriaDetalle; ruta: RutaMateria | null }) {
  const m = d.materia;
  const medida = examenDe(m);
  const ex = d.examen;
  const paso = ruta?.pasos.find((p) => p.clave === "examen");
  const toca = ruta?.siguiente?.clave === "examen";
  const puede = !!ex && (ex.enCurso || (!ex.aprobado && !ex.falta.length && ex.espera <= 0 && !ex.cerrado));
  return (
    <section id="examen" className="mt-parte" data-testid="materia-examen">
      <CabezaParte icono={ClipboardList} titulo="El examen final" detalle={`Vale el ${d.pesos.final} % de tu nota.`} estado={paso?.estado} toca={toca} />
      <div className="sa-tarjeta mt-cuerpo">
        <ul className="sa-datos">
          <li className="sa-chip" data-tono="niv">{`${medida.objetivas} preguntas con reloj`}</li>
          <li className="sa-chip" data-tono="niv">{medida.escritas === 1 ? "1 respuesta escrita" : `${medida.escritas} respuestas escritas`}</li>
          <li className="sa-chip" data-tono="niv">{`Se aprueba con ${APRUEBA}`}</li>
        </ul>
        {!ex ? (
          <p className="mt-dice">Entra con tu cuenta para dar el examen.</p>
        ) : ex.aprobado ? (
          <p className="mt-bien" data-testid="materia-aprobada-via"><CheckCircle2 aria-hidden /> <span>{d.via === "suficiencia" ? "Aprobaste la materia por suficiencia." : "Aprobaste el examen y la materia."}</span></p>
        ) : ex.falta.length && !ex.enCurso ? (
          <LoQueFalta titulo="Para abrirlo te falta:" faltan={ex.falta} ruta={ruta} testId="ruta-faltan-examen" />
        ) : ex.espera > 0 ? (
          <p className="mt-espera"><Timer aria-hidden /> <span>{`Podrás intentarlo otra vez en ${tiempoTexto(ex.espera)}.`}</span></p>
        ) : ex.repasar.length ? (
          <p className="mt-espera"><RotateCcw aria-hidden /> <span>{ex.repasar.length === 1 ? "Antes de intentarlo otra vez, vuelve a leer una lección de la materia." : `Antes de intentarlo otra vez, vuelve a leer ${ex.repasar.length} lecciones de la materia.`}</span></p>
        ) : null}
        <MetasDelExamen d={d} />
        {ex && ex.intentos > 0 && (
          <ul className="sa-datos">
            <li className="sa-chip">{ex.intentos === 1 ? "1 intento" : `${ex.intentos} intentos`}</li>
            {ex.mejor != null && <li className="sa-chip">{`Mejor nota: ${ex.mejor}`}</li>}
          </ul>
        )}
        {ex && (puede || ex.aprobado || ex.intentos > 0) && (
          <Link href={`/academia/examen/${m.id}`} className={puede ? "campus-cta" : "sa-boton"} data-tono={puede ? undefined : "suave"} data-testid="materia-ir-examen">
            <span>{ex.enCurso ? "Seguir con el examen" : puede ? "Ir al examen final" : "Ver el examen"}</span> <ArrowRight aria-hidden />
          </Link>
        )}
      </div>
      <details className="sa-tarjeta sa-detalle mt-2.5">
        <summary><ClipboardList aria-hidden style={{ color: "var(--niv)" }} /> <span>Cómo es el examen</span> <ChevronDown aria-hidden /></summary>
        <ul>
          <li>{`Parte A: ${medida.objetivas} preguntas objetivas, ${textoSegundos(medida)}, repartidas por todas las lecciones.`}</li>
          <li>{`Parte B: ${parteEscrita(medida)}, desde tu celular y con corrección automática.`}</li>
          <li>{`La parte objetiva vale el ${medida.pesoObjetiva} % del examen y la escrita, el ${100 - medida.pesoObjetiva} %.`}</li>
        </ul>
      </details>
    </section>
  );
}

/** El examen de suficiencia: para quien ya sabe lo que enseña la materia (una sola vez, antes del examen final). */
export function Suficiencia({ d }: { d: MateriaDetalle }) {
  if (!d.suficiencia) return null;
  return (
    <details className="sa-tarjeta sa-detalle mt-3.5" open={d.suficiencia.enCurso || undefined} data-testid="materia-suficiencia">
      <summary><Award aria-hidden style={{ color: "var(--niv)" }} /> <span>¿Ya sabes lo que enseña esta materia?</span> <ChevronDown aria-hidden /></summary>
      <div className="mt-dentro">
        <p>{`Puedes aprobarla con el examen de suficiencia: ${SUFICIENCIA.objetivas} preguntas de todas sus lecciones y ${SUFICIENCIA.escritas} respuestas escritas, después de aprender su versículo.`}</p>
        <p>{`Se aprueba con ${SUFICIENCIA.apruebaObjetiva} en las preguntas y ${SUFICIENCIA.apruebaEscrita} en lo escrito, y se da una sola vez. Si no apruebas, la cursas como siempre.`}</p>
        <Link href={`/academia/suficiencia/${d.materia.id}`} className="sa-boton" data-tono="suave" data-testid="materia-ir-suficiencia">
          <span>{d.suficiencia.enCurso ? "Seguir con la suficiencia" : "Ver el examen de suficiencia"}</span> <ArrowRight aria-hidden />
        </Link>
      </div>
    </details>
  );
}
