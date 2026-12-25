// La revisión de un examen (25-dic-2026): cada pregunta con lo que respondió, la correcta y por qué, y la lección de
// donde sale; las respuestas escritas, idea por idea; lo que conviene volver a leer, y el pedido de que lo revise una
// persona. `EscritaCorregida` la usan también el escrito breve y el trabajo final de una especialidad.
import { useId, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, BookOpen, Check, CheckCircle2, ChevronDown, CircleMinus, Clock, MessageSquareQuote, PenLine, Quote, ShieldCheck, Sparkles, X } from "lucide-react";
import { DIAS_APELACION, type Apelable, type ApelacionVista, type ResultadoExamen, type RevisionObjetiva } from "@shared/academia-base";
import { paraRepasar } from "@shared/academia-examen";
import { pedirRevision } from "@/components/academia/api";
import { contarPalabras } from "@/components/academia/examen/palabras";
import { CabezaParte } from "@/components/academia/materia/partes";
import "@/components/academia/salon/salon.css";
import "@/components/academia/materia/materia.css";
import "./examen.css";

const LETRAS = ["A", "B", "C", "D", "E", "F"];
const fechaLarga = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long" });

// ---------------------------------------------------------------- qué conviene volver a leer

/** Las lecciones (o las materias, en el integral) donde falló, con su enlace. Nada, si no falló o no se sabe cuáles son. */
export function LoQueConviene({ revision, por, max = 4 }: { revision: RevisionObjetiva[]; por: "leccion" | "materia"; max?: number }) {
  const [todas, setTodas] = useState(false);
  const lista = paraRepasar(revision, por);
  if (!lista.length) return null;
  const visibles = todas ? lista : lista.slice(0, max);
  return (
    <section className="mt-parte" data-testid="examen-repasar">
      <CabezaParte
        icono={BookOpen}
        titulo="Lo que te conviene repasar"
        detalle={por === "materia" ? "Las materias donde fallaste, de la que más te costó a la que menos." : "Las lecciones donde fallaste, de la que más te costó a la que menos."}
      />
      <div className="sa-tarjeta ex-repasar">
        <ul>
          {visibles.map((x) => (
            <li key={x.id}>
              <Link href={por === "materia" ? `/academia/materia/${x.id}` : `/academia/leccion/${x.id}`}>
                <i aria-hidden>{por === "materia" ? <BookOpen /> : x.n}</i>
                <span>
                  <strong>{por === "leccion" && <span className="sr-only">{`Lección ${x.n}: `}</span>}{x.titulo}</strong>
                  <small>{x.fallos === 1 ? `Fallaste 1 de ${x.de}` : `Fallaste ${x.fallos} de ${x.de}`}</small>
                </span>
                <ArrowRight aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        {lista.length > max && (
          <button type="button" className="campus-mas" onClick={() => setTodas((t) => !t)} aria-expanded={todas}>
            {todas ? "Ver menos" : `Ver las ${lista.length}`} <ChevronDown className={todas ? "rotate-180" : ""} aria-hidden />
          </button>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- la parte A

function UnaPregunta({ x, n }: { x: RevisionObjetiva; n: number }) {
  const opcion = (k: number, estado: "bien" | "mal" | "otra") => (
    <li key={k} data-estado={estado}>
      <b aria-hidden>{LETRAS[k]}</b>
      <span>
        {estado !== "otra" && <small>{estado === "mal" ? "Tu respuesta" : x.bien ? "Tu respuesta, y es la correcta" : "La correcta"}</small>}
        <span data-solo-fijos>{x.opciones[k]}</span>
      </span>
      {estado === "bien" ? <Check strokeWidth={3} aria-hidden /> : estado === "mal" ? <X strokeWidth={3} aria-hidden /> : null}
    </li>
  );
  const otras = x.opciones.map((_, k) => k).filter((k) => k !== x.correcta && k !== x.elegida);
  return (
    <li className="sa-tarjeta ex-revisada" data-bien={x.bien || undefined} data-testid="revision-objetiva">
      <div className="ex-revisada-arriba">
        <i role="img" aria-label={x.bien ? "Acertaste" : "Fallaste"}>{x.bien ? <Check strokeWidth={3} /> : <X strokeWidth={3} />}</i>
        <h4><span>{n}.</span> <span data-solo-fijos>{x.texto}</span></h4>
      </div>
      {x.elegida < 0 && <p className="ex-sin"><Clock aria-hidden /> <span>{x.tarde ? "Se acabó el tiempo." : "Quedó sin responder."}</span></p>}
      <ul className="ex-revisada-o">
        {!x.bien && x.elegida >= 0 && opcion(x.elegida, "mal")}
        {x.correcta >= 0 && opcion(x.correcta, "bien")}
      </ul>
      {x.explica && (
        <p className="ex-porque"><span data-solo-fijos>{x.explica}</span> {x.ref && <cite data-solo-fijos>{x.ref}</cite>}</p>
      )}
      <div className="ex-revisada-pie">
        {otras.length > 0 && (
          <details>
            <summary><span>Ver las otras opciones</span> <ChevronDown aria-hidden /></summary>
            <ul className="ex-revisada-o">{otras.map((k) => opcion(k, "otra"))}</ul>
          </details>
        )}
        {x.leccion && !x.bien && (
          <Link href={`/academia/leccion/${x.leccion.id}`} className="ex-leccion">
            <BookOpen aria-hidden /> <span>{`Repasar la lección ${x.leccion.n}`}</span>
          </Link>
        )}
      </div>
    </li>
  );
}

/** La parte de preguntas: primero, las que falló (con un toque, todas). */
export function RevisionPreguntas({ revision, partes }: { revision: RevisionObjetiva[]; /** Si el examen tiene también parte escrita. */ partes: boolean }) {
  const falladas = revision.filter((x) => !x.bien).length;
  const [ver, setVer] = useState<"falladas" | "todas">(falladas ? "falladas" : "todas");
  const base = useId();
  if (!revision.length) return null;
  return (
    <section className="mt-parte" data-testid="revision-a">
      <CabezaParte
        icono={CheckCircle2}
        titulo={partes ? "Revisión de la parte A" : "Revisión de tus respuestas"}
        detalle={falladas ? `Acertaste ${revision.length - falladas} de ${revision.length}. Mira por qué en las que fallaste.` : `Acertaste las ${revision.length}. ¡Muy bien!`}
        estado={falladas ? undefined : "hecho"}
      />
      {falladas > 0 && falladas < revision.length && (
        <div className="sa-segmentos ex-filtro" role="tablist" aria-label="Qué preguntas ver">
          {(["falladas", "todas"] as const).map((v) => (
            <button key={v} type="button" role="tab" id={`${base}-${v}`} aria-selected={ver === v} aria-controls={`${base}-lista`} onClick={() => setVer(v)} data-testid={`revision-${v}`}>
              <span>{v === "falladas" ? "Las que fallé" : "Todas"}</span> <small>{v === "falladas" ? falladas : revision.length}</small>
            </button>
          ))}
        </div>
      )}
      <ol className="ex-revision" id={`${base}-lista`}>
        {revision.map((x, i) => (ver === "todas" || !x.bien ? <UnaPregunta key={i} x={x} n={i + 1} /> : null))}
      </ol>
    </section>
  );
}

// ---------------------------------------------------------------- lo que escribió

/** Una respuesta escrita ya corregida: la nota, idea por idea, la cita, los avisos, la revisión y la respuesta modelo. */
/** `sola`: la pregunta y la nota ya están a la vista en la página (el escrito breve). */
export function EscritaCorregida({ w, sola }: { w: ResultadoExamen["escritas"][number]; sola?: boolean }) {
  // (contadas igual que al escribirla: la corrección separa «8-9» en dos)
  const palabras = contarPalabras(w.texto);
  // un escrito largo se muestra plegado: lo que importa es la corrección, que va debajo
  const larga = palabras > 90;
  const [entera, setEntera] = useState(false);
  return (
    <article className="sa sa-tarjeta ex-escrita" data-testid="revision-escrita">
      {!sola && (
        <div className="ex-escrita-arriba">
          <h4 data-solo-fijos>{w.pregunta}</h4>
          <b data-tono={w.nota >= 70 ? "bien" : "casi"} aria-label={`Nota ${w.nota} de 100`}>{w.nota}</b>
        </div>
      )}
      <blockquote data-plegada={(larga && !entera) || undefined}><Quote aria-hidden /> <span data-solo-fijos>{w.texto || <i>Sin respuesta</i>}</span></blockquote>
      <p className="ex-escrita-n">
        <span>{palabras === 1 ? "1 palabra" : `${palabras} palabras`}</span>
        {larga && <button type="button" onClick={() => setEntera((x) => !x)} aria-expanded={entera} data-testid="escrita-entera">{entera ? "Ver menos" : "Ver todo lo que escribí"}</button>}
      </p>
      <ul className="ex-ideas">
        {w.ideas.map((idea) => (
          <li key={idea.texto} data-estado={idea.ok ? "bien" : idea.medio ? "casi" : "mal"}>
            {idea.ok ? <Check strokeWidth={3} aria-label="La dijiste" /> : idea.medio ? <CircleMinus aria-label="A medias" /> : <X strokeWidth={3} aria-label="Faltó" />}
            <span><span data-solo-fijos>{idea.texto}</span>{!idea.ok && idea.medio && <small>A medias: vale la mitad</small>}</span>
          </li>
        ))}
        {w.cita.pedida && (
          <li data-estado={w.cita.valida ? "bien" : "mal"}>
            {w.cita.valida ? <Check strokeWidth={3} aria-label="La dijiste" /> : <X strokeWidth={3} aria-label="Faltó" />}
            <span><span>Una cita bíblica que lo enseñe</span>{w.cita.encontrada && <small>{w.cita.encontrada}</small>}</span>
          </li>
        )}
      </ul>
      {w.avisos.map((a) => <p key={a} className="ex-aviso">{a}</p>)}
      {w.revision && (
        <p className="ex-revisada-por" data-testid="escrita-revisada">
          <ShieldCheck aria-hidden />
          <span>
            <span>{`La Administración la revisó: tu nota pasó de ${w.revision.antes} a ${w.revision.nota}.`}</span> <q>{w.revision.motivo}</q>
          </span>
        </p>
      )}
      {w.revisar && !w.revision && <p className="ex-revisada-por"><ShieldCheck aria-hidden /> <span>La Administración la va a revisar: la nota puede cambiar.</span></p>}
      {w.modelo && (
        <details className="ex-modelo">
          <summary><Sparkles aria-hidden /> <span>Ver una respuesta modelo</span> <ChevronDown aria-hidden /></summary>
          <p data-solo-fijos>{w.modelo}</p>
        </details>
      )}
    </article>
  );
}

export function RevisionEscritas({ escritas }: { escritas: ResultadoExamen["escritas"] }) {
  if (!escritas.length) return null;
  return (
    <section className="mt-parte">
      <CabezaParte icono={PenLine} titulo="Revisión de la parte B" detalle="Idea por idea: lo que dijiste, lo que quedó a medias y lo que faltó." />
      <div className="ex-revision">{escritas.map((w, i) => <EscritaCorregida key={i} w={w} />)}</div>
    </section>
  );
}

// ---------------------------------------------------------------- que lo revise una persona

/** Pedir que se revise el último intento (una vez por examen, dentro de DIAS_APELACION días), y cómo va ese pedido. */
export function PedirRevision({ base, apelacion, apelable, alPedir }: { base: string; apelacion: ApelacionVista | null; apelable: Apelable; alPedir: () => void }) {
  const [mensaje, setMensaje] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (apelacion) {
    const espera = apelacion.estado === "pendiente";
    return (
      <section className="sa-tarjeta ex-apelacion" data-estado={apelacion.estado} data-testid="examen-apelacion">
        <h3><MessageSquareQuote aria-hidden /> <span>{espera ? "Pediste que se revise este examen" : "Respondieron tu pedido de revisión"}</span></h3>
        <p className="ex-apelacion-yo"><small>{`Lo escribiste el ${fechaLarga(apelacion.creada)}`}</small><span data-solo-fijos>{apelacion.mensaje}</span></p>
        {espera ? (
          <p>La Administración lo está revisando. Te avisaremos en la campana cuando responda.</p>
        ) : (
          <p className="ex-apelacion-yo" data-suya="">{apelacion.resuelta && <small>{`Respuesta del ${fechaLarga(apelacion.resuelta)}`}</small>}<span data-solo-fijos>{apelacion.respuesta}</span></p>
        )}
      </section>
    );
  }
  if (!apelable.puede) return null;
  const enviar = async () => {
    setOcupado(true);
    setError(null);
    try {
      await pedirRevision(base, mensaje);
      alPedir();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <details className="sa-tarjeta sa-detalle ex-pedir" data-testid="examen-pedir-revision">
      <summary data-testid="apelacion-abrir"><MessageSquareQuote aria-hidden /> <span>¿No estás de acuerdo con tu nota?</span> <ChevronDown aria-hidden /></summary>
      <div>
        <p>{apelable.hasta ? `Una persona de la Administración puede revisarlo. Se pide una sola vez, hasta el ${fechaLarga(apelable.hasta)}.` : `Una persona de la Administración puede revisarlo. Se pide una sola vez, dentro de los ${DIAS_APELACION} días.`}</p>
        <textarea
          className="ex-texto" value={mensaje} onChange={(e) => setMensaje(e.target.value)} rows={3} maxLength={1000}
          placeholder="Cuéntanos qué quieres que se revise y por qué. Por ejemplo: en la respuesta escrita expliqué la idea del arrepentimiento con otras palabras."
          aria-label="Qué quieres que se revise y por qué" data-testid="apelacion-mensaje"
        />
        <button type="button" className="sa-boton" onClick={() => void enviar()} disabled={ocupado || mensaje.trim().length < 15} data-testid="apelacion-enviar">{ocupado ? "Enviando…" : "Pedir la revisión"}</button>
        {error && <p className="ex-mal" role="alert">{error}</p>}
      </div>
    </details>
  );
}
