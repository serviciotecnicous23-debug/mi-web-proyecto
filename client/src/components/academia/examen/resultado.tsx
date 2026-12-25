// El resultado de un examen recién terminado (25-dic-2026): la nota con sus dos partes, lo que hizo en la nota de la
// materia, lo que sigue y qué conviene volver a leer, y debajo la revisión completa. Todo llega ya calculado del
// servidor (server/academia-examen.ts): aquí solo se muestra.
import { useState } from "react";
import { ArrowRight, BookOpen, Clock, Compass, Eye, ListChecks, Medal, PenLine, RotateCcw } from "lucide-react";
import { APRUEBA, MINI_PRUEBA, SUFICIENCIA, medallaDe, type Medalla, type ResultadoExamen } from "@shared/academia-base";
import { paraRepasar } from "@shared/academia-examen";
import { useCompanero } from "@/components/academia/actor";
import { tiempoTexto, useMateria } from "@/components/academia/api";
import type { ConsultaExamen, DestinoExamen } from "@/components/academia/examen/destino";
import { AntesDelExamen } from "@/components/academia/examen/inicio";
import { LoQueConviene, PedirRevision, RevisionEscritas, RevisionPreguntas } from "@/components/academia/examen/revision";
import { IrAlPaso, LoQueSigue, useRutaMateria } from "@/components/academia/ruta-materia";
import { NotaEnBarra } from "@/components/academia/salon/nota-barra";
import { Aro } from "@/components/academia/salon/piezas";
import { companeroActivo } from "@/components/practicas/companero";
import { DICHOS_DIAGNOSTICO, DICHOS_EXAMEN, EscenaResultado } from "@/components/practicas/escena-actores";
import "@/components/practicas/inicio.css";
import "./examen.css";

const MEDALLAS: Record<Medalla, string> = { oro: "Medalla de oro", plata: "Medalla de plata", bronce: "Medalla de bronce" };

/** El titular y las frases de debajo (cada una aparte, para traducirlas). `bien`: se celebra. */
function veredicto(tipo: DestinoExamen["tipo"], r: ResultadoExamen, aprueba: number, mejor: number, quedan: number): { bien: boolean; titulo: string; texto: string[] } {
  const otra = r.espera ? `Podrás darlo otra vez en ${tiempoTexto(r.espera)}, con otras preguntas.` : "Puedes darlo otra vez cuando quieras, con otras preguntas.";
  if (tipo === "diagnostico") return { bien: true, titulo: "¡Listo!", texto: ["Ya tienes tu sugerencia de por dónde empezar. Esto no es una nota."] };
  if (tipo === "suficiencia") {
    return r.aprobado
      ? { bien: true, titulo: "¡Aprobaste la materia por suficiencia!", texto: ["Ya tienes su insignia, y la materia cuenta para tu nivel."] }
      : { bien: false, titulo: "Esta vez no alcanzó", texto: [`Pedía ${SUFICIENCIA.apruebaObjetiva} en la parte A y ${SUFICIENCIA.apruebaEscrita} en la parte B a la vez.`, "Ahora cursa la materia: lo que ya sabes te va a ayudar."] };
  }
  if (tipo === "mini") {
    return {
      bien: r.nota >= APRUEBA,
      titulo: r.nota >= 95 ? "¡Excelente!" : r.nota >= 85 ? "¡Muy bien!" : r.nota >= APRUEBA ? "¡Buen trabajo!" : "Vas aprendiendo",
      texto: [`Cuenta tu mejor intento: ${mejor}.`, quedan > 1 ? `Te quedan ${quedan} intentos, con preguntas nuevas.` : quedan === 1 ? "Te queda 1 intento, con preguntas nuevas." : "Ya usaste todos tus intentos."],
    };
  }
  if (tipo === "integral") {
    return r.aprobado
      ? { bien: true, titulo: "¡Aprobaste el examen integral!", texto: ["Mira lo que falta para cerrar el nivel."] }
      : { bien: false, titulo: "Esta vez no alcanzó", texto: [`El examen integral se aprueba con ${aprueba}.`, otra] };
  }
  if (r.materia?.aprobada) return { bien: true, titulo: "¡Aprobaste la materia!", texto: [`Tu nota final es ${r.materia.nota}.`, "Su insignia ya está en tus logros."] };
  if (r.materia && r.nota >= aprueba) {
    return { bien: false, titulo: "Pasaste el examen, pero falta un poco", texto: [`Tu nota de la materia es ${r.materia.nota} y se aprueba con ${aprueba}.`, otra] };
  }
  return { bien: false, titulo: "Esta vez no alcanzó", texto: [`El examen final se aprueba con ${aprueba}.`, otra] };
}

const bajarA = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

const enMinutos = (s: number) => (s < 60 ? `${s} s` : `${Math.round(s / 60)} min`);

/** `alInicio`: volver a la entrada, para darlo otra vez. */
export function ResultadoDeExamen({ destino, q, r, refrescar, alInicio }: { destino: DestinoExamen; q: ConsultaExamen; r: ResultadoExamen; refrescar: () => void; alInicio: () => void }) {
  const { estado } = q;
  const t = destino.tipo;
  const dos = estado.medida.escritas > 0;
  const companero = useCompanero();
  const [conCompanero] = useState(companeroActivo);
  const d = useMateria(t === "materia" ? destino.materia?.id : undefined).data;
  const ruta = useRutaMateria(t === "materia" ? destino.materia?.id : undefined);
  const mejor = Math.max(r.nota, estado.mejor ?? 0);
  const quedan = Math.max(0, (estado.tope ?? MINI_PRUEBA.intentos) - (r.intento ?? estado.intentos));
  const v = veredicto(t, r, estado.aprueba, mejor, quedan);
  const por = t === "integral" ? ("materia" as const) : ("leccion" as const);
  const repaso = paraRepasar(r.revision, por)[0];
  // cuánto tardó: lo trae el registro del intento, que llega al volver a preguntar
  const mio = q.historial?.at(-1);
  const segundos = mio && r.intento != null && mio.n === r.intento ? mio.segundos : null;
  const hayRevision = r.revision.length > 0;
  // la medalla de un examen final es la de la materia (con toda su nota), y solo si la aprobó
  const medalla = t === "materia" ? (r.materia?.aprobada ? medallaDe(r.materia.nota) : null) : t === "diagnostico" ? null : r.medalla;
  // (en la mini prueba, lo que toca es seguir con la materia: su botón está en «Lo que sigue», aquí debajo)
  const conRepaso = !v.bien && !!repaso && t !== "mini";

  return (
    <div data-testid="examen-resultado" data-bien={v.bien || undefined}>
      <header className="sa-hero pr-portada ex-portada ex-final">
        <EscenaResultado companero={conCompanero ? companero : null} festejo={v.bien} dichos={t === "diagnostico" ? DICHOS_DIAGNOSTICO : DICHOS_EXAMEN} />
        <div className="pr-panel">
          <p className="sa-ante"><span>{destino.de}</span> · <span>{destino.titulo}</span></p>
          {t !== "diagnostico" && (
            <div className="ex-aro" role="img" aria-label={`Nota ${r.nota} de 100`}>
              <Aro pct={r.nota} tam={128} grosor={11} color={v.bien ? "#ffcf5a" : "#ffffffd9"}><b>{r.nota}</b></Aro>
            </div>
          )}
          <h1 tabIndex={-1} id="examen-veredicto">{v.titulo}</h1>
          <p className="ex-dice" data-testid={t === "materia" ? "materia-veredicto" : `${t}-veredicto`}>{v.texto.map((x, k) => <span key={k}>{k ? " " : ""}{x}</span>)}</p>
          <ul className="sa-datos">
            {medalla && <li className="sa-chip" data-tono="oro"><Medal aria-hidden /> <span>{MEDALLAS[medalla]}</span></li>}
            <li className="sa-chip" data-testid={t === "diagnostico" ? "diagnostico-aciertos" : undefined}><ListChecks aria-hidden /> <span>{`${r.aciertos} de ${r.de} bien`}</span></li>
            {segundos != null && <li className="sa-chip"><Clock aria-hidden /> <span>{`Tardaste ${enMinutos(segundos)}`}</span></li>}
          </ul>
          {dos && (
            <dl className="ex-partes">
              <div>
                <dt><span>Parte A</span> <small>{`vale ${estado.medida.pesoObjetiva} %`}</small></dt>
                <dd><b>{r.objetiva}</b><i aria-hidden><em style={{ width: `${r.objetiva}%` }} /></i></dd>
              </div>
              <div>
                <dt><span>Parte B</span> <small>{`vale ${100 - estado.medida.pesoObjetiva} %`}</small></dt>
                <dd><b>{r.escrita}</b><i aria-hidden><em style={{ width: `${r.escrita}%` }} /></i></dd>
              </div>
            </dl>
          )}
          <div className="mt-hacer">
            {t === "diagnostico" ? (
              <IrAlPaso href="/academia/diagnostico" className="campus-cta" testId="diagnostico-ver"><Compass aria-hidden /> <span>Ver mi sugerencia</span></IrAlPaso>
            ) : t === "integral" && r.aprobado ? (
              <IrAlPaso href={destino.volver.href} className="campus-cta" testId="integral-ver-nivel"><span>Ver lo que falta del nivel</span> <ArrowRight aria-hidden /></IrAlPaso>
            ) : conRepaso ? (
              <IrAlPaso href={por === "materia" ? `/academia/materia/${repaso.id}` : `/academia/leccion/${repaso.id}`} className="campus-cta" testId="examen-repasar-ya">
                <BookOpen aria-hidden /> <span>{por === "materia" ? `Repasar «${repaso.titulo}»` : `Repasar la lección ${repaso.n}`}</span>
              </IrAlPaso>
            ) : null}
            <div className="mt-hacer-dos">
              {(hayRevision || r.escritas.length > 0) && (
                <button type="button" className="sa-boton" data-tono="vidrio" onClick={() => bajarA("examen-revision")} data-testid="examen-ver-revision"><Eye aria-hidden /> <span>Ver la revisión</span></button>
              )}
              {t === "mini" && quedan > 0 && (
                <button type="button" className="sa-boton" data-tono="vidrio" onClick={alInicio} data-testid="examen-otra-vez"><RotateCcw aria-hidden /> <span>Darla otra vez</span></button>
              )}
            </div>
          </div>
        </div>
      </header>

      {t === "materia" && d && !r.materia?.aprobada && (
        <section className="mt-parte" data-testid="examen-nota-materia">
          <div className="sa-tarjeta mt-cuerpo">
            <h2 className="ex-h2">Tu nota de la materia</h2>
            <NotaEnBarra d={d} abierta />
          </div>
          <div className="sa-avisos"><AntesDelExamen d={d} ruta={ruta} salvo={ruta?.siguiente?.clave} /></div>
        </section>
      )}

      {destino.materia && t !== "diagnostico" && <LoQueSigue materiaId={destino.materia.id} materia={destino.materia.titulo} aqui={window.location.pathname} />}

      {t === "materia" && d && r.materia?.aprobada && (
        <section className="mt-parte" data-testid="examen-nota-final">
          <div className="sa-tarjeta mt-cuerpo">
            <h2 className="ex-h2">Cómo quedó tu nota</h2>
            <NotaEnBarra d={d} abierta />
          </div>
        </section>
      )}

      {t !== "diagnostico" && <LoQueConviene revision={r.revision} por={por} />}

      <div id="examen-revision" className="ex-ancla">
        {hayRevision ? (
          <>
            <RevisionPreguntas revision={r.revision} partes={dos} />
            <RevisionEscritas escritas={r.escritas} />
          </>
        ) : (
          <p className="sa-aviso ex-sin-revision" data-testid="sin-revision">
            <i aria-hidden>{t === "diagnostico" ? <ListChecks /> : <PenLine />}</i>
            <span>
              {t === "diagnostico"
                ? "Las preguntas de esta prueba no se muestran: salen de los exámenes de las materias."
                : "Las preguntas de la suficiencia no se muestran: salen del examen final de la materia."}
            </span>
          </p>
        )}
        {t !== "diagnostico" && t !== "mini" && (r.nota < 100 || q.apelacion) && <PedirRevision base={destino.base} apelacion={q.apelacion} apelable={q.apelable} alPedir={refrescar} />}
      </div>
    </div>
  );
}
