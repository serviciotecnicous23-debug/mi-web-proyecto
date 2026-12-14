// La pantalla de un examen de la academia: compromiso de honradez, Parte A objetiva con reloj, Parte B escrita con
// corrección automática y el resultado con la revisión completa. Sirve para el examen final de una materia
// (pages/academia-examen.tsx) y para el examen integral de un nivel (pages/academia-integral.tsx): el mismo motor del
// servidor (server/academia-examen.ts).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, CheckCircle2, CircleMinus, ClipboardCheck, Clock, Layers, MessageSquareQuote, PenLine, ShieldCheck, Timer, XCircle } from "lucide-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { loginUrl } from "@/lib/login-redirect";
import { useTituloAcademia } from "@/components/academia/titulo";
import {
  DIAGNOSTICO, DIAS_APELACION, MINI_PRUEBA, SUFICIENCIA, parteEscrita, textoSegundos, type Apelable, type ApelacionVista, type EscritaExamen, type MapaAcademia,
  type PasoExamen, type PreguntaExamen, type ResultadoExamen,
} from "@shared/academia-base";
import { empezarExamen, entregarEscrita, pasoExamen, pedirRevision, responderExamen, tiempoTexto, useExamen, useMapaAcademia } from "@/components/academia/api";
import { Cargando, NotaMedalla, PantallaCerrada } from "@/components/academia/ui";
import { useEstudioAuto } from "@/components/academia/estudio-auto";

const LETRAS = ["A", "B", "C", "D", "E", "F"];

/** Qué examen es y adónde se vuelve. */
export type DestinoExamen = {
  /** La ruta del examen en el servidor (baseExamen o baseIntegral). */
  base: string;
  tipo: "materia" | "integral" | "suficiencia" | "diagnostico" | "mini";
  titulo: string;
  volver: { href: string; texto: string };
  /** Una línea más en «Antes de empezar» (por ejemplo, de dónde salen las preguntas). */
  detalle?: string;
};

/** Cuenta hacia atrás desde `inicial` segundos; avisa una vez al llegar a cero. */
function useReloj(clave: string, inicial: number, alTerminar: () => void) {
  const [quedan, setQuedan] = useState(inicial);
  const fin = useRef(alTerminar);
  fin.current = alTerminar;
  useEffect(() => {
    setQuedan(inicial);
    const hasta = Date.now() + inicial * 1000;
    let avisado = false;
    const t = window.setInterval(() => {
      const s = Math.max(0, Math.round((hasta - Date.now()) / 1000));
      setQuedan(s);
      if (s === 0 && !avisado) {
        avisado = true;
        fin.current();
      }
    }, 250);
    return () => window.clearInterval(t);
  }, [clave, inicial]);
  return quedan;
}

function Reloj({ quedan, total }: { quedan: number; total: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  const frac = total ? quedan / total : 0;
  const color = frac < 0.2 ? "#dc2626" : frac < 0.5 ? "#f59e0b" : "#ff7a1a";
  const mm = Math.floor(quedan / 60);
  const ss = String(quedan % 60).padStart(2, "0");
  return (
    <div className="relative w-14 h-14 shrink-0" role="timer" aria-label={`Quedan ${quedan} segundos`}>
      <svg viewBox="0 0 52 52" className="w-14 h-14 -rotate-90">
        <circle cx="26" cy="26" r={r} fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="4" />
        <circle cx="26" cy="26" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold">{total >= 120 ? `${mm}:${ss}` : quedan}</span>
    </div>
  );
}

function Objetiva({ p, alResponder, ocupado }: { p: PreguntaExamen; alResponder: (k: number) => void; ocupado: boolean }) {
  const [elegida, setElegida] = useState<number | null>(null);
  useEffect(() => setElegida(null), [p.id]);
  const quedan = useReloj(p.id, p.quedan, () => alResponder(-1));
  return (
    <div data-testid="examen-objetiva">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div>
          <p className="data-label">Parte A · Pregunta {p.n} de {p.de}</p>
          <div className="w-48 h-1.5 rounded-full bg-muted mt-2 overflow-hidden"><div className="h-full bg-orange-500" style={{ width: `${(100 * (p.n - 1)) / p.de}%` }} /></div>
        </div>
        <Reloj quedan={quedan} total={p.segundos} />
      </div>
      <h2 className="text-xl md:text-2xl font-semibold leading-snug mb-5" data-testid="examen-pregunta">{p.texto}</h2>
      <div className="grid gap-2.5">
        {p.opciones.map((op, k) => (
          <button
            key={k}
            type="button"
            onClick={() => setElegida(k)}
            disabled={ocupado}
            className={`text-left rounded-xl border px-4 py-3.5 text-[16px] flex gap-3 items-start min-h-[52px] transition ${elegida === k ? "border-orange-500 bg-orange-500/10" : "border-border hover:border-orange-400"}`}
            data-opcion={k}
          >
            <span className={`w-7 h-7 shrink-0 rounded-full border flex items-center justify-center text-sm font-semibold ${elegida === k ? "bg-orange-500 text-white border-orange-500" : ""}`}>{LETRAS[k]}</span>
            <span className="pt-0.5">{op}</span>
          </button>
        ))}
      </div>
      <div className="mt-5 flex justify-end">
        <Button size="lg" className="fire-btn-primary h-12 px-8" disabled={elegida == null || ocupado} onClick={() => elegida != null && alResponder(elegida)} data-testid="examen-responder">
          Responder
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mt-3">No se dice si acertaste hasta terminar el examen. Si se acaba el tiempo, la pregunta cuenta como no respondida.</p>
    </div>
  );
}

function Escrita({ e, alEntregar, ocupado }: { e: EscritaExamen; alEntregar: (texto: string, pegado: boolean) => void; ocupado: boolean }) {
  const [texto, setTexto] = useState("");
  const [pegado, setPegado] = useState(false);
  const ref = useRef({ texto, pegado });
  ref.current = { texto, pegado };
  useEffect(() => {
    setTexto("");
    setPegado(false);
  }, [e.id]);
  const quedan = useReloj(e.id, e.quedan, () => alEntregar(ref.current.texto, ref.current.pegado));
  const palabras = texto.trim() ? texto.trim().split(/\s+/).length : 0;
  return (
    <div data-testid="examen-escrita">
      <div className="flex items-center justify-between gap-3 mb-4">
        <p className="data-label">Parte B · {e.tipo === "breve" ? "Escrito breve" : "Respuesta escrita"} {e.n} de {e.de}</p>
        <Reloj quedan={quedan} total={e.minutos * 60} />
      </div>
      <h2 className="text-xl md:text-2xl font-semibold leading-snug mb-4" data-testid="examen-pregunta-escrita">{e.texto}</h2>
      <Textarea
        value={texto}
        onChange={(ev) => setTexto(ev.target.value.slice(0, 3000))}
        onPaste={() => setPegado(true)}
        rows={7}
        placeholder="Escribe con tus palabras. Puedes citar versículos (por ejemplo, Efesios 2:8)."
        className="text-[16px] leading-7"
        data-testid="examen-texto"
      />
      <div className="flex flex-wrap items-center justify-between gap-2 mt-2 text-sm">
        <span className={palabras < e.min ? "text-orange-600 dark:text-orange-300" : palabras > e.max ? "text-orange-600 dark:text-orange-300" : "text-emerald-700 dark:text-emerald-300"}>
          {palabras} palabras · entre {e.min} y {e.max}
        </span>
        {pegado && <span className="text-xs text-orange-700 dark:text-orange-300 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> Pegaste texto: quedará para revisión.</span>}
      </div>
      <div className="mt-5 flex justify-end">
        <Button size="lg" className="fire-btn-primary h-12 px-8" disabled={ocupado || palabras < 3} onClick={() => alEntregar(texto, pegado)} data-testid="examen-entregar">
          Entregar respuesta
        </Button>
      </div>
      <p className="text-xs text-muted-foreground mt-3">La corrige el sistema al instante, idea por idea. Si queda dudosa, la revisa la Administración de la academia.</p>
    </div>
  );
}

function Veredicto({ r, destino, aprueba }: { r: ResultadoExamen; destino: DestinoExamen; aprueba: number }) {
  const otraVez = `Repasa lo que falló y vuelve a intentarlo ${r.espera ? `en ${tiempoTexto(r.espera)}` : "cuando quieras"}: el próximo intento trae otras preguntas.`;
  if (destino.tipo === "suficiencia") {
    return (
      <div className={`mt-5 rounded-xl p-4 ${r.aprobado ? "bg-emerald-500/10" : "bg-orange-500/10"}`} data-testid="suficiencia-veredicto">
        {r.aprobado ? (
          <>
            <p className="font-semibold flex justify-center items-center gap-2 text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="w-5 h-5" /> ¡Aprobaste la materia por suficiencia con {r.nota}!</p>
            <p className="text-sm mt-1">Ya tienes su certificado, que dice «aprobada por suficiencia».</p>
          </>
        ) : (
          <>
            <p className="font-semibold">No alcanzó: la suficiencia pide {SUFICIENCIA.apruebaObjetiva} en la parte A y {SUFICIENCIA.apruebaEscrita} en la parte B a la vez.</p>
            <p className="text-sm mt-1">Era una sola oportunidad. Ahora cursa la materia: sus lecciones te esperan, y lo que ya sabes te va a ayudar.</p>
          </>
        )}
      </div>
    );
  }
  if (r.materia) {
    return (
      <div className={`mt-5 rounded-xl p-4 ${r.materia.aprobada ? "bg-emerald-500/10" : "bg-orange-500/10"}`}>
        {r.materia.aprobada ? (
          <p className="font-semibold flex justify-center items-center gap-2 text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="w-5 h-5" /> ¡Aprobaste la materia con {r.materia.nota}!</p>
        ) : (
          <>
            <p className="font-semibold">Tu nota de la materia es {r.materia.nota}: se aprueba con {aprueba}.</p>
            <p className="text-sm mt-1">{otraVez}</p>
          </>
        )}
      </div>
    );
  }
  if (destino.tipo === "mini") {
    return (
      <div className="mt-5 rounded-xl p-4 bg-orange-500/10" data-testid="mini-veredicto">
        <p className="font-semibold">De tus intentos cuenta el mejor, y entra en la nota de la materia.</p>
        <p className="text-sm mt-1">Mira abajo la explicación de cada pregunta: el próximo intento trae preguntas nuevas.</p>
      </div>
    );
  }
  if (destino.tipo === "diagnostico") {
    return (
      <div className="mt-5 rounded-xl p-4 bg-orange-500/10" data-testid="diagnostico-veredicto">
        <p className="font-semibold">¡Listo! Ya tienes tu sugerencia de por dónde empezar.</p>
        <Link href="/academia/diagnostico"><Button className="fire-btn-primary mt-3">Ver mi sugerencia</Button></Link>
      </div>
    );
  }
  if (destino.tipo !== "integral") return null;
  return (
    <div className={`mt-5 rounded-xl p-4 ${r.aprobado ? "bg-emerald-500/10" : "bg-orange-500/10"}`} data-testid="integral-veredicto">
      {r.aprobado ? (
        <>
          <p className="font-semibold flex justify-center items-center gap-2 text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="w-5 h-5" /> ¡Aprobaste el examen integral!</p>
          <p className="text-sm mt-1">Mira en la página del nivel lo que falta para cerrarlo.</p>
          <Link href={destino.volver.href}><Button className="fire-btn-primary mt-3" data-testid="integral-ver-nivel">Ver lo que falta</Button></Link>
        </>
      ) : (
        <>
          <p className="font-semibold">El examen integral se aprueba con {aprueba}.</p>
          <p className="text-sm mt-1">{otraVez}</p>
        </>
      )}
    </div>
  );
}

/** Una respuesta escrita ya corregida: la nota, idea por idea, la cita, los avisos, la revisión y la respuesta modelo. */
export function EscritaCorregida({ w }: { w: ResultadoExamen["escritas"][number] }) {
  return (
    <div className="glass-card p-5 mb-4" data-testid="revision-escrita">
      <p className="font-medium mb-2">{w.pregunta}</p>
      <blockquote className="border-l-4 border-orange-500/50 pl-3 text-[15px] italic mb-3 whitespace-pre-wrap">{w.texto || "(sin respuesta)"}</blockquote>
      <p className="font-semibold mb-2">Nota: {w.nota} <span className="text-muted-foreground font-normal">· {w.palabras} palabras</span></p>
      <ul className="space-y-1 text-sm mb-2">
        {w.ideas.map((idea) => (
          <li key={idea.texto} className="flex items-start gap-2">
            {idea.ok ? <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" aria-label="La dijiste" /> : idea.medio ? <CircleMinus className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" aria-label="A medias" /> : <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" aria-label="Faltó" />}
            <span>{idea.texto}{!idea.ok && idea.medio && <span className="ml-1 text-xs font-semibold text-amber-700 dark:text-amber-300">(a medias: vale la mitad)</span>}</span>
          </li>
        ))}
        {w.cita.pedida && (
          <li className="flex items-start gap-2">{w.cita.valida ? <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" /> : <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />}<span>Una cita bíblica que lo enseñe{w.cita.encontrada ? `: ${w.cita.encontrada}` : ""}</span></li>
        )}
      </ul>
      {w.avisos.map((a) => <p key={a} className="text-sm text-orange-700 dark:text-orange-300">{a}</p>)}
      {w.revision && (
        <p className="text-sm mt-2 rounded-lg bg-sky-500/10 px-3 py-2 flex items-start gap-2" data-testid="escrita-revisada">
          <ShieldCheck className="w-4 h-4 mt-0.5 text-sky-600 shrink-0" />
          <span>La revisó la Administración de la academia: tu nota pasó de {w.revision.antes} a {w.revision.nota}. Motivo: «{w.revision.motivo}»</span>
        </p>
      )}
      {w.revisar && !w.revision && <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Quedó para que la revise la Administración de la academia; la nota puede cambiar.</p>}
      {w.modelo && <p className="text-sm mt-3"><span className="font-semibold">Una respuesta modelo:</span> {w.modelo}</p>}
    </div>
  );
}

function Resultado({ r, destino, aprueba }: { r: ResultadoExamen; destino: DestinoExamen; aprueba: number }) {
  return (
    <div data-testid="examen-resultado">
      <div className="glass-card p-6 text-center">
        <p className="data-label mb-3">{destino.tipo === "diagnostico" ? "Resultado de la prueba" : destino.tipo === "mini" ? "Resultado de la mini prueba" : "Resultado del examen"}</p>
        {destino.tipo === "diagnostico" ? (
          <>
            <p className="font-display text-5xl font-bold" data-testid="diagnostico-aciertos">{r.aciertos} de {r.de}</p>
            <p className="text-sm text-muted-foreground mt-2">respuestas bien. No es una nota: solo sirve para saber por dónde empezar.</p>
          </>
        ) : (
          <>
            <div className="flex justify-center"><NotaMedalla nota={r.nota} medalla={r.medalla} grande /></div>
            <p className="text-sm text-muted-foreground mt-4">
              {r.aciertos} de {r.de} bien ({r.objetiva}){destino.tipo === "mini" ? "" : ` · Parte B escrita: ${r.escrita}`}
            </p>
          </>
        )}
        <Veredicto r={r} destino={destino} aprueba={aprueba} />
        <div className="mt-5"><Link href={destino.volver.href}><Button variant="outline">Volver: {destino.volver.texto}</Button></Link></div>
      </div>

      {r.revision.length === 0 && (
        <p className="glass-card p-4 mt-8 text-sm text-muted-foreground" data-testid="sin-revision">
          {destino.tipo === "diagnostico"
            ? "Las preguntas de la prueba diagnóstica no se muestran: salen de los exámenes de las materias."
            : "Las preguntas de la suficiencia no se muestran: salen del banco del examen final de la materia, que se da si no se aprueba."}
        </p>
      )}
      {r.revision.length > 0 && <h3 className="font-display text-2xl font-bold mt-10 mb-4">Revisión de la parte A</h3>}
      <ol className="space-y-3">
        {r.revision.map((x, i) => (
          <li key={i} className="glass-card p-4" data-testid="revision-objetiva">
            <p className="font-medium mb-2 flex gap-2">{x.bien ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <XCircle className="w-5 h-5 text-red-500 shrink-0" />}<span>{i + 1}. {x.texto}</span></p>
            <ul className="space-y-1 text-sm ml-7">
              {x.opciones.map((op, k) => (
                <li key={k} className={k === x.correcta ? "text-emerald-700 dark:text-emerald-300 font-medium" : k === x.elegida ? "text-red-600 line-through" : "text-muted-foreground"}>
                  {LETRAS[k]}. {op}{k === x.correcta ? " ✓" : ""}
                </li>
              ))}
            </ul>
            {x.elegida < 0 && <p className="text-xs text-orange-700 dark:text-orange-300 ml-7 mt-1">{x.tarde ? "Se acabó el tiempo." : "No respondida."}</p>}
            <p className="text-sm mt-2 ml-7">{x.explica} <span className="text-muted-foreground">({x.ref})</span></p>
          </li>
        ))}
      </ol>

      {r.escritas.length > 0 && (
        <>
          <h3 className="font-display text-2xl font-bold mt-10 mb-4">Revisión de la parte B</h3>
          {r.escritas.map((w, i) => <EscritaCorregida key={i} w={w} />)}
        </>
      )}
    </div>
  );
}

const fechaLarga = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long" });

/** Pedir que se revise el último intento (una vez por examen, dentro de DIAS_APELACION días), y cómo va ese pedido. */
function PedirRevision({ base, apelacion, apelable, alPedir }: { base: string; apelacion: ApelacionVista | null; apelable: Apelable; alPedir: () => void }) {
  const [abierto, setAbierto] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (apelacion) {
    return (
      <section className={`glass-card p-5 mt-6 border ${apelacion.estado === "pendiente" ? "border-orange-500/40" : "border-emerald-500/40"}`} data-testid="examen-apelacion" data-estado={apelacion.estado}>
        <p className="font-semibold flex items-center gap-2"><MessageSquareQuote className="w-4 h-4 text-orange-600" /> {apelacion.estado === "pendiente" ? "Pediste que se revise este examen" : "Respondieron tu pedido de revisión"}</p>
        <p className="text-sm text-muted-foreground mt-1">El {fechaLarga(apelacion.creada)} escribiste: «{apelacion.mensaje}»</p>
        {apelacion.estado === "pendiente" ? (
          <p className="text-sm mt-2">La Administración de la academia lo está revisando. Te llegará un aviso a la campana con la respuesta.</p>
        ) : (
          <p className="text-sm mt-2"><span className="font-semibold">Respuesta{apelacion.resuelta ? ` (${fechaLarga(apelacion.resuelta)})` : ""}:</span> {apelacion.respuesta}</p>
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
      setAbierto(false);
      alPedir();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <section className="glass-card p-5 mt-6" data-testid="examen-pedir-revision">
      <p className="font-semibold flex items-center gap-2"><MessageSquareQuote className="w-4 h-4 text-orange-600" /> ¿No estás de acuerdo con tu nota?</p>
      <p className="text-sm text-muted-foreground mt-1">
        Puedes pedir que la Administración de la academia revise este examen, una sola vez{apelable.hasta ? `, hasta el ${fechaLarga(apelable.hasta)}` : ` y dentro de los ${DIAS_APELACION} días`}.
      </p>
      {abierto ? (
        <div className="mt-3 space-y-2">
          <Textarea
            value={mensaje} onChange={(e) => setMensaje(e.target.value)} rows={3} maxLength={1000} className="text-[16px]"
            placeholder="Cuéntanos qué quieres que se revise y por qué. Por ejemplo: en la respuesta escrita expliqué la idea del arrepentimiento con otras palabras."
            data-testid="apelacion-mensaje"
          />
          <div className="flex flex-wrap gap-2">
            <Button className="fire-btn-primary" onClick={enviar} disabled={ocupado || mensaje.trim().length < 15} data-testid="apelacion-enviar">{ocupado ? "Enviando…" : "Pedir la revisión"}</Button>
            <Button variant="ghost" onClick={() => setAbierto(false)} disabled={ocupado}>Cancelar</Button>
          </div>
          {error && <p className="text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}
        </div>
      ) : (
        <Button variant="outline" className="mt-3" onClick={() => setAbierto(true)} data-testid="apelacion-abrir">Pedir que se revise</Button>
      )}
    </section>
  );
}

function SinExamen({ mensaje, volver, entrar = false }: { mensaje: ReactNode; volver: DestinoExamen["volver"]; entrar?: boolean }) {
  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <p className="text-lg mb-5">{mensaje}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {/* sin cuenta: el botón para entrar y volver aquí (antes solo decía «Entra con tu cuenta») */}
          {entrar && <Button asChild className="fire-btn-primary"><a href={loginUrl()}>Entrar</a></Button>}
          <Button asChild variant="outline"><Link href={volver.href}>Volver: {volver.texto}</Link></Button>
        </div>
      </div>
    </Layout>
  );
}

/**
 * Un examen con su título y su «Volver» sacados del mapa de la academia (useMapaAcademia), así la página no carga el
 * catálogo. `destino` lo arma con el mapa (null: ese examen no existe) o, si el mapa no llegó, con textos generales
 * (`mapa` null): el examen funciona igual. El examen se pide a la vez que el mapa, y la pantalla usa esa misma consulta:
 * un solo pedido (con una segunda consulta, la pantalla lo volvía a pedir si el examen llegaba antes que el mapa).
 */
export function PantallaExamenConMapa({ base, destino }: { base: string | undefined; destino: (mapa: MapaAcademia | null) => DestinoExamen | null }) {
  const mapa = useMapaAcademia();
  const q = useExamen(base);
  if (mapa.isLoading) return <Cargando />;
  if (mapa.error?.status === 403) return <PantallaCerrada mensaje={mapa.error.message} />;
  return <Pantalla destino={destino(mapa.data ?? null)} q={q} />;
}

/** La pantalla completa de un examen. */
export function PantallaExamen({ destino }: { destino: DestinoExamen | null }) {
  useEstudioAuto(); // (13-dic) el tiempo de estudio se cuenta solo
  const q = useExamen(destino?.base);
  return <Pantalla destino={destino} q={q} />;
}

function Pantalla({ destino, q }: { destino: DestinoExamen | null; q: ReturnType<typeof useExamen> }) {
  const qc = useQueryClient();
  // la materia, si el título del examen no la dice ya (el integral y la diagnóstica no son de una materia)
  useTituloAcademia(
    !destino ? "Examen"
      : destino.tipo === "integral" || destino.tipo === "diagnostico" || destino.titulo.includes(destino.volver.texto) ? destino.titulo
        : `${destino.titulo} · ${destino.volver.texto}`,
  );
  const [paso, setPaso] = useState<PasoExamen | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [compromiso, setCompromiso] = useState(false);
  const [verUltimo, setVerUltimo] = useState(false);

  // Al volver a la página con un examen en curso, retomarlo donde quedó.
  useEffect(() => {
    if (destino && q.data?.estado.enCurso && !paso) {
      pasoExamen(destino.base).then(setPaso).catch((e) => setError(e.message));
    }
  }, [q.data?.estado.enCurso]);

  useEffect(() => {
    if (paso?.paso === "fin") void qc.invalidateQueries({ queryKey: ["academia"] });
    window.scrollTo({ top: 0 });
  }, [paso?.paso === "fin" ? "fin" : paso?.paso === "objetiva" ? paso.pregunta.id : paso?.paso === "escrita" ? paso.escrita.id : ""]);

  if (!destino) return <SinExamen mensaje="No se encontró el examen." volver={{ href: "/academia", texto: "la academia" }} />;
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!q.data) return <SinExamen mensaje={q.error?.message ?? "No se encontró el examen."} volver={destino.volver} entrar={q.error?.status === 401} />;
  const { estado, ultimo } = q.data;
  const medida = estado.medida;
  const base = destino.base;

  const accion = async (fn: () => Promise<PasoExamen>) => {
    if (ocupado) return;
    setOcupado(true);
    setError(null);
    try {
      setPaso(await fn());
    } catch (e: any) {
      setError(e.message);
      void q.refetch();
    } finally {
      setOcupado(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 pt-6 pb-16">
        <Link href={destino.volver.href} className="text-sm text-muted-foreground hover:underline inline-flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> {destino.volver.texto}</Link>
        <h1 className="titulo-academia text-3xl md:text-4xl mt-4 mb-6 flex items-center gap-3"><ClipboardCheck className="w-8 h-8 text-orange-500" /> {destino.titulo}</h1>

        {error && <div className="glass-card p-4 mb-5 border border-orange-500/40 text-sm" role="alert">{error}</div>}

        {paso?.paso === "objetiva" && <Objetiva p={paso.pregunta} ocupado={ocupado} alResponder={(k) => accion(() => responderExamen(base, k))} />}
        {paso?.paso === "escrita" && <Escrita e={paso.escrita} ocupado={ocupado} alEntregar={(t, pg) => accion(() => entregarEscrita(base, t, pg))} />}
        {paso?.paso === "fin" && (
          <>
            <Resultado r={paso.resultado} destino={destino} aprueba={estado.aprueba} />
            {destino.tipo !== "diagnostico" && destino.tipo !== "mini" && <PedirRevision base={base} apelacion={q.data.apelacion} apelable={q.data.apelable} alPedir={() => void q.refetch()} />}
          </>
        )}

        {!paso && !estado.enCurso && (
          <div className="space-y-5" data-testid="examen-inicio">
            {estado.aprobado ? (
              <div className="glass-card p-5">
                <p className="font-semibold flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-5 h-5" /> {destino.tipo === "integral" ? "Ya aprobaste el examen integral." : "Ya aprobaste esta materia."}
                </p>
              </div>
            ) : (
              <div className="glass-card p-5">
                <h2 className="font-semibold text-lg mb-3">Antes de empezar</h2>
                <ul className="space-y-2 text-[15px]">
                  {destino.detalle && <li className="flex gap-2"><Layers className="w-4 h-4 mt-1 text-orange-500 shrink-0" />{destino.detalle}</li>}
                  <li className="flex gap-2"><Timer className="w-4 h-4 mt-1 text-orange-500 shrink-0" />{medida.escritas > 0 ? "Parte A: " : ""}{medida.objetivas} preguntas, una por pantalla, {textoSegundos(medida)}.</li>
                  {medida.escritas > 0 && (
                    <li className="flex gap-2"><PenLine className="w-4 h-4 mt-1 text-orange-500 shrink-0" />Parte B: {parteEscrita(medida)}, con tus palabras.</li>
                  )}
                  <li className="flex gap-2"><Clock className="w-4 h-4 mt-1 text-orange-500 shrink-0" />Hazlo con tiempo y sin interrupciones: el reloj sigue aunque cierres la página.</li>
                  <li className="flex gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-1 text-orange-500 shrink-0" />
                    {destino.tipo === "suficiencia"
                      ? `Se aprueba con ${SUFICIENCIA.apruebaObjetiva} en la parte A y ${SUFICIENCIA.apruebaEscrita} en la parte B, a la vez. Es una sola oportunidad: si no apruebas, cursas la materia.`
                      : destino.tipo === "diagnostico"
                        ? `No tiene nota para aprobar ni cambia nada: al terminar verás por dónde te conviene empezar. Se puede repetir cada ${DIAGNOSTICO.diasEntre} días.`
                        : destino.tipo === "mini"
                          ? `No se aprueba ni se reprueba: tienes ${MINI_PRUEBA.intentos} intentos, cada uno con preguntas nuevas, y cuenta el mejor. Al terminar ves la explicación de cada pregunta.`
                        : `Se aprueba con ${estado.aprueba}. Al terminar verás la revisión completa, con la explicación de cada pregunta.`}
                  </li>
                </ul>
                {estado.cerrado && <p className="mt-4 text-sm text-orange-700 dark:text-orange-300" data-testid="examen-cerrado">{estado.cerrado}</p>}
                {!estado.cerrado && estado.falta.length > 0 && <p className="mt-4 text-sm text-orange-700 dark:text-orange-300">{destino.tipo === "mini" || destino.tipo === "diagnostico" ? "Para darla" : "Para darlo"} te falta {estado.falta.join(" y ")}.</p>}
                {estado.falta.includes("inscribirte en la academia") && (
                  <Link href={`/academia/inscripcion?volver=${encodeURIComponent(window.location.pathname)}`}>
                    <Button className="fire-btn-primary mt-3" data-testid="examen-inscribirme">Inscribirme en la academia</Button>
                  </Link>
                )}
                {estado.falta.some((f) => f.startsWith("inscribirte en esta materia") || f === "aprender el versículo de memoria") && destino.tipo === "suficiencia" && (
                  <Link href={destino.volver.href}><Button className="fire-btn-primary mt-3" data-testid="examen-ir-materia">Ir a la materia</Button></Link>
                )}
                {estado.falta.includes("inscribirte en esta materia") && (
                  <Link href={destino.volver.href}><Button className="fire-btn-primary mt-3" data-testid="examen-inscribirme-materia">Inscribirme en la materia</Button></Link>
                )}
                {estado.espera > 0 && <p className="mt-4 text-sm text-orange-700 dark:text-orange-300">Podrás intentarlo otra vez en {tiempoTexto(estado.espera)}.</p>}
                {estado.repasar.length > 0 && <p className="mt-4 text-sm text-orange-700 dark:text-orange-300">Antes de intentarlo otra vez, vuelve a leer las lecciones de la materia.</p>}
                {!estado.cerrado && !estado.falta.length && !estado.espera && !estado.repasar.length && (
                  <>
                    <label className="mt-5 flex items-start gap-3 rounded-xl border border-border p-4 cursor-pointer" data-testid="examen-compromiso">
                      <Checkbox checked={compromiso} onCheckedChange={(v) => setCompromiso(v === true)} className="mt-0.5" />
                      <span className="text-[15px]">
                        <strong>Compromiso de honradez.</strong> Haré este examen yo solo, sin ayuda de otras personas ni copiar, de corazón, como para el Señor y no para los hombres (Colosenses 3:23).
                      </span>
                    </label>
                    <Button size="lg" className="fire-btn-primary h-12 px-8 mt-4" disabled={!compromiso || ocupado} onClick={() => accion(() => empezarExamen(base))} data-testid="examen-empezar">
                      {destino.tipo === "diagnostico" ? "Empezar la prueba" : destino.tipo === "mini" ? "Empezar la mini prueba" : "Empezar el examen"}
                    </Button>
                  </>
                )}
                <p className="text-xs text-muted-foreground mt-4">Intentos: {estado.intentos}{estado.mejor != null ? ` · Mejor nota: ${estado.mejor}` : ""}</p>
              </div>
            )}
            {ultimo && (
              <div>
                <Button variant="outline" onClick={() => setVerUltimo(!verUltimo)}>{verUltimo ? "Ocultar" : "Ver"} la revisión del último intento</Button>
                {verUltimo && (
                  <div className="mt-6">
                    <Resultado r={ultimo} destino={destino} aprueba={estado.aprueba} />
                    <PedirRevision base={base} apelacion={q.data.apelacion} apelable={q.data.apelable} alPedir={() => void q.refetch()} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
