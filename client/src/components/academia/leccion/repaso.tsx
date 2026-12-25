// El repaso de una lección (rediseñado el 25-dic-2026): mientras no se lee, dice cuánto falta para que se abra; después,
// una pregunta a la vez, con sus respuestas como en las prácticas. Al terminar enseña cómo le fue y el botón para
// completar la lección, y al volver a ella quedan las respuestas para estudiarlas. Todo lo corrige el servidor.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, BookOpen, Check, CheckCircle2, ChevronDown, CircleAlert, Clock, ListChecks, PartyPopper, PlayCircle } from "lucide-react";
import { segundosDeLectura, type BloqueoRepaso, type LeccionVista, type RespuestaRepaso } from "@shared/academia-base";
import { responderRepaso } from "@/components/academia/api";
import { asomar, bajarA } from "@/components/academia/materia/indice";
import { CabezaParte } from "@/components/academia/materia/partes";
import { Aro, Tramos } from "@/components/academia/salon/piezas";

type Pregunta = LeccionVista["repaso"][number];
/** Lo ya respondido bien: si fue a la primera y su respuesta con la explicación. */
export type Hechas = Record<string, { primera: boolean; resuelta: NonNullable<Pregunta["resuelta"]> }>;

export const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, Math.ceil(s)) % 60).padStart(2, "0")}`;
export const repasoAbierto = (b: BloqueoRepaso | null) => !b || (b.lectura <= 0 && (b.video == null || b.video <= 0));

/** Mientras no se lee la lección (y no se ve el video, si tiene), el repaso queda cerrado: lo cuenta el servidor. */
function RepasoCerrado({ b, minutos }: { b: BloqueoRepaso; minutos: number }) {
  const total = segundosDeLectura(minutos);
  const faltaVideo = b.videoPide != null && b.video != null && b.video > 0;
  return (
    <div className="sa-tarjeta mt-cuerpo" role="status" data-testid="repaso-cerrado">
      <div className="le-espera sa-clara">
        <Aro pct={100 - (100 * b.lectura) / Math.max(1, total)} tam={78} grosor={7}>
          <b>{b.lectura > 0 ? mmss(b.lectura) : <Check aria-hidden />}</b>
        </Aro>
        <div>
          <strong>El repaso se abre cuando termines la lección</strong>
          <p>{b.videoPide ? "Lee la lección con calma y mira el video: así el repaso te sirve de verdad." : "Lee la lección con calma: así el repaso te sirve de verdad."}</p>
        </div>
      </div>
      <ul className="mt-puntos">
        <li data-testid="repaso-falta-lectura">
          {b.lectura > 0 ? <Clock className="le-falta" aria-hidden /> : <CheckCircle2 aria-hidden />}
          <span>{b.lectura > 0 ? `Lectura: faltan ${mmss(b.lectura)}` : "Lectura: lista"}</span>
        </li>
        {b.videoPide != null && b.video != null && (
          <li data-testid="repaso-falta-video">
            {faltaVideo ? <PlayCircle className="le-falta" aria-hidden /> : <CheckCircle2 aria-hidden />}
            <span>
              {!faltaVideo
                ? "Video: listo"
                : b.videoPide >= 120
                  ? `Video: mira de corrido sus primeros 2 minutos (faltan ${mmss(b.video)}; adelantarlo no cuenta)`
                  : `Video: mira de corrido sus primeros ${mmss(b.videoPide)} (faltan ${mmss(b.video)}; adelantarlo no cuenta)`}
              {faltaVideo && b.sinVideo != null && b.sinVideo > 0 && (
                <small className="block" data-testid="repaso-sin-video">{`¿No carga el video? El repaso se abre igual en ${mmss(b.sinVideo)}.`}</small>
              )}
            </span>
          </li>
        )}
      </ul>
      <button type="button" className="sa-boton" data-tono="suave" onClick={() => bajarA("lectura")}><BookOpen aria-hidden /> <span>Volver a la lectura</span></button>
    </div>
  );
}

function UnaPregunta({ leccionId, p, n, de, hechas, alResolver, alBloquear, alSeguir }: {
  leccionId: string; p: Pregunta; n: number; de: number; hechas: number; alResolver: (r: RespuestaRepaso, sinFallar: boolean) => void; alBloquear: (b: BloqueoRepaso) => void; /** A la que sigue (null: era la última). */ alSeguir: (() => void) | null;
}) {
  const [malas, setMalas] = useState<number[]>([]);
  const [buena, setBuena] = useState<{ k: number; r: RespuestaRepaso } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const quieto = useReducedMotion();
  // al contestar, lo que dice y el botón para seguir quedan a la vista
  const dice = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!buena && !malas.length) return;
    const t = window.setTimeout(() => asomar(dice.current), 60);
    return () => window.clearTimeout(t);
  }, [buena, malas.length]);
  const responder = async (k: number) => {
    if (buena || ocupado || malas.includes(k)) return;
    setOcupado(true);
    setError(null);
    try {
      const r = await responderRepaso(leccionId, p.id, k);
      if (r.bien) {
        setBuena({ k, r });
        alResolver(r, malas.length === 0);
      } else setMalas((xs) => [...xs, k]);
    } catch (e: any) {
      if (e?.status === 409 && e.datos?.bloqueo) alBloquear(e.datos.bloqueo as BloqueoRepaso);
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <motion.div initial={quieto ? false : { opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }} data-testid={`repaso-${p.id}`}>
      <Tramos hechos={hechas} de={de} sigue={!buena} etiqueta={`${hechas} de ${de} preguntas`}>{`Pregunta ${n} de ${de}`}</Tramos>
      <p className="le-pregunta" id={`pregunta-${p.id}`} tabIndex={-1} data-no-traducir>{p.texto}</p>
      <div className="le-opciones" role="group" aria-labelledby={`pregunta-${p.id}`} data-no-traducir>
        {p.opciones.map((op, k) => {
          const estado = buena?.k === k ? "bien" : malas.includes(k) ? "mal" : buena ? "apagada" : "normal";
          return (
            <button key={k} type="button" className="ac-opcion" data-estado={estado} data-opcion={k} disabled={!!buena || ocupado || malas.includes(k)} onClick={() => void responder(k)}>
              <span className="ac-letra" aria-hidden>{estado === "bien" ? <Check className="h-4 w-4" strokeWidth={3} /> : String.fromCharCode(65 + k)}</span>
              <span className="min-w-0 flex-1">{op}</span>
            </button>
          );
        })}
      </div>
      <div ref={dice}>
        <div aria-live="polite">
          {buena ? (
            <div className="le-respuesta" data-bien="">
              <p><CheckCircle2 aria-hidden /> <strong>¡Correcto!</strong></p>
              <p data-no-traducir>{buena.r.explica} <small>({buena.r.ref})</small></p>
            </div>
          ) : malas.length > 0 ? (
            <div className="le-respuesta">
              <p><CircleAlert aria-hidden /> <strong>Todavía no: vuelve a intentarlo.</strong></p>
              <button type="button" onClick={() => bajarA("lectura")}>Volver a la lectura</button>
            </div>
          ) : null}
          {error && <p className="le-error">{error}</p>}
        </div>
        {buena && alSeguir && (
          <button type="button" className="sa-boton le-siguiente" onClick={alSeguir} data-testid="repaso-siguiente"><span>Siguiente pregunta</span> <ArrowRight aria-hidden /></button>
        )}
      </div>
    </motion.div>
  );
}

/** Las preguntas que ya respondió, con su respuesta y por qué: para estudiarlas al volver a la lección. */
function Resueltas({ preguntas, hechas }: { preguntas: Pregunta[]; hechas: Hechas }) {
  return (
    <details className="sa-detalle le-resueltas" data-testid="repaso-resueltas">
      <summary><ListChecks aria-hidden /> <span>Ver las preguntas con su respuesta</span> <ChevronDown aria-hidden /></summary>
      <ol data-no-traducir>
        {preguntas.map((p) => {
          const h = hechas[p.id];
          if (!h) return null;
          return (
            <li key={p.id}>
              <p>{p.texto}</p>
              <p><CheckCircle2 aria-hidden /> <b>{h.resuelta.correcta}</b></p>
              <p>{h.resuelta.explica} <small>({h.resuelta.ref})</small></p>
            </li>
          );
        })}
      </ol>
    </details>
  );
}

/**
 * `children`: el botón que sigue cuando ya respondió todas (completar la lección). `terminada`: ya la completó, y aquí
 * solo quedan las respuestas para estudiarlas.
 */
export function RepasoLeccion({ l, bloqueo, hechas, terminada, alResolver, alBloquear, children }: {
  l: LeccionVista; bloqueo: BloqueoRepaso | null; hechas: Hechas; terminada: boolean; alResolver: (id: string, h: Hechas[string]) => void; alBloquear: (b: BloqueoRepaso) => void; children?: ReactNode;
}) {
  const n = l.repaso.length;
  const listas = l.repaso.filter((p) => hechas[p.id]).length;
  const primeras = l.repaso.filter((p) => hechas[p.id]?.primera).length;
  const todas = listas === n;
  const abierto = repasoAbierto(bloqueo);
  // la que se está respondiendo: al abrir la página, la primera que falta (con todas hechas, ninguna)
  const [viendo, setViendo] = useState(() => l.repaso.findIndex((p) => !hechas[p.id]));
  const caja = useRef<HTMLDivElement>(null);
  const listo = useRef<HTMLDivElement>(null);
  const estaban = useRef(todas);
  const cambio = useRef(false);
  // al acertar la última, queda a la vista cómo le fue y el botón para completar la lección
  useEffect(() => {
    if (!todas || estaban.current) return;
    estaban.current = true;
    const t = window.setTimeout(() => asomar(listo.current), 120);
    return () => window.clearTimeout(t);
  }, [todas]);
  useEffect(() => {
    if (!cambio.current) return;
    cambio.current = false;
    const t = caja.current?.querySelector<HTMLElement>(".le-pregunta");
    t?.focus({ preventScroll: true });
    if (t && t.getBoundingClientRect().top < 150) bajarA("repaso");
  }, [viendo]);
  if (!n) return children ? <section id="repaso" className="mt-parte" data-testid="repaso">{children}</section> : null;
  const p = viendo >= 0 ? l.repaso[viendo] : null;
  const siguiente = l.repaso.findIndex((x, i) => i !== viendo && !hechas[x.id]);
  return (
    <section id="repaso" className="mt-parte" data-testid="repaso">
      <CabezaParte
        icono={ListChecks}
        titulo="Repaso"
        detalle={
          todas
            ? `${primeras} de ${n} a la primera.`
            : terminada
              ? "Ya completaste la lección: respóndelo si quieres repasar."
              : `${n} preguntas. Cuenta lo que aciertes a la primera.`
        }
        estado={todas || terminada ? "hecho" : abierto ? "abierto" : "cerrado"}
        toca={abierto && !todas && !terminada && !l.docente}
      />
      {terminada && todas && !p ? (
        <div className="sa-tarjeta"><Resueltas preguntas={l.repaso} hechas={hechas} /></div>
      ) : !abierto && bloqueo ? (
        <RepasoCerrado b={bloqueo} minutos={l.leccion.minutos} />
      ) : (
        <div className="sa-tarjeta">
          {p && (
            <div ref={caja} className="mt-cuerpo le-repaso">
              <UnaPregunta
                key={p.id}
                leccionId={l.leccion.id}
                p={p}
                n={viendo + 1}
                de={n}
                hechas={listas}
                alResolver={(r, sinFallar) => alResolver(p.id, { primera: r.primera ?? sinFallar, resuelta: { correcta: r.correcta, explica: r.explica, ref: r.ref } })}
                alBloquear={alBloquear}
                alSeguir={
                  siguiente < 0
                    ? null
                    : () => {
                        cambio.current = true;
                        setViendo(siguiente);
                      }
                }
              />
            </div>
          )}
          {todas && (
            <div ref={listo} className="le-listo" data-solo={!p || undefined} data-testid="repaso-listo">
              <div>
                <i aria-hidden><PartyPopper /></i>
                <span>
                  <strong>¡Repaso completo!</strong>
                  <small>{primeras === n ? "Las acertaste todas a la primera." : `Acertaste ${primeras} de ${n} a la primera.`}</small>
                </span>
              </div>
              {children}
            </div>
          )}
          {todas && !p && <Resueltas preguntas={l.repaso} hechas={hechas} />}
        </div>
      )}
    </section>
  );
}
