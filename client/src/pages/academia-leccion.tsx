// Una lección de la academia: objetivos, lectura con versículos y medios, idea clave, aplicación, repaso y terminar.
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Eye, Flame, IdCard, Lightbulb, ListChecks, Lock, PenLine, PlayCircle, Save, Target, CircleAlert } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import { idYouTube, type BloqueoRepaso, type LeccionVista, type RespuestaRepaso } from "@shared/academia-base";
import { avanceVideo, completarLeccion, guardarReflexion, inscribirmeEnMateria, responderRepaso, useLeccion } from "@/components/academia/api";
import { BarraAvance, BloqueLeccion, Cargando, Minutos, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { HerramientasLectura, useTamanoLetra, type EstadoLectura } from "@/components/academia/lectura";
import { GuiaFinLeccion, GuiaLeccion } from "@/components/academia/guia-leccion";
import { CuadernoEnLeccion, useMarcasDeLeccion } from "@/components/cuaderno/en-leccion";
import { conMarcas } from "@/components/cuaderno/marcas";
import { usePracticaLeccion } from "@/components/practicas/api";
import { Estrellas } from "@/components/practicas/resultado";
import { Volver } from "@/components/volver";
import { SeguirDondeIbas } from "@/components/academia/seguir-donde-ibas";
import { temporizadorEnMarcha } from "@/components/academia/salon/temporizador";
import { LoQueSigue } from "@/components/academia/ruta-materia";

type Intento = { elegida: number; r: RespuestaRepaso };

const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, Math.ceil(s)) % 60).padStart(2, "0")}`;

/** Mientras no se lee la lección (y no se ve el video, si tiene), el repaso queda cerrado: lo cuenta el servidor. */
function RepasoCerrado({ lectura, video, videoPide, sinVideo }: { lectura: number; video: number | null; videoPide: number | null; sinVideo: number | null }) {
  return (
    <div className="glass-card p-5 border border-ac-pri/30" role="status" data-testid="repaso-cerrado">
      <p className="font-semibold flex items-center gap-2"><Lock className="w-4 h-4 text-ac-fuego" /> El repaso se abre cuando termines la lección</p>
      <p className="text-sm text-muted-foreground mt-1">Lee la lección con calma{videoPide ? " y mira el video" : ""}: así el repaso te sirve de verdad.</p>
      <ul className="mt-3 space-y-1.5 text-sm">
        <li className="flex items-center gap-2" data-testid="repaso-falta-lectura">
          {lectura > 0 ? <Clock className="w-4 h-4 text-ac-fuego" /> : <CheckCircle2 className="w-4 h-4 text-ac-bien-b" />}
          {lectura > 0 ? `Lectura: faltan ${mmss(lectura)}` : "Lectura: lista"}
        </li>
        {videoPide != null && video != null && (
          <li className="flex items-center gap-2" data-testid="repaso-falta-video">
            {video > 0 ? <PlayCircle className="w-4 h-4 text-ac-fuego" /> : <CheckCircle2 className="w-4 h-4 text-ac-bien-b" />}
            {video > 0
              ? `Video: mira de corrido sus primeros ${videoPide >= 120 ? "2 minutos" : mmss(videoPide)} (faltan ${mmss(video)}; adelantarlo no cuenta)`
              : "Video: listo"}
          </li>
        )}
        {videoPide != null && video != null && video > 0 && sinVideo != null && sinVideo > 0 && (
          <li className="text-xs text-muted-foreground pl-6" data-testid="repaso-sin-video">¿No carga el video? El repaso se abre igual en {mmss(sinVideo)}.</li>
        )}
      </ul>
    </div>
  );
}

function PreguntaRepaso({ leccionId, p, n, alResponder, alBloquear }: { leccionId: string; p: LeccionVista["repaso"][number]; n: number; alResponder: (bien: boolean, todas: boolean) => void; alBloquear: (b: BloqueoRepaso) => void }) {
  const [intentos, setIntentos] = useState<Intento[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resuelta = p.hecha || intentos.some((i) => i.r.bien);
  const ultimo = intentos[intentos.length - 1];
  const responder = async (k: number) => {
    if (resuelta || ocupado) return;
    setOcupado(true);
    setError(null);
    try {
      const r = await responderRepaso(leccionId, p.id, k);
      setIntentos((xs) => [...xs, { elegida: k, r }]);
      alResponder(r.bien, r.todas);
    } catch (e: any) {
      if (e?.status === 409 && e.datos?.bloqueo) alBloquear(e.datos.bloqueo as BloqueoRepaso);
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <div className="glass-card p-5" data-testid={`repaso-${p.id}`}>
      <p className="font-medium mb-3" data-no-traducir><span className="text-ac-fuego mr-1">{n}.</span> {p.texto}</p>
      <div className="grid gap-2" data-no-traducir>
        {p.opciones.map((op, k) => {
          const elegidaMal = intentos.some((i) => i.elegida === k && !i.r.bien);
          const elegidaBien = intentos.some((i) => i.elegida === k && i.r.bien);
          return (
            <button
              key={k}
              type="button"
              disabled={resuelta || elegidaMal || ocupado}
              onClick={() => responder(k)}
              className={`text-left rounded-xl border px-4 py-3 text-[15px] transition min-h-[48px] ${
                elegidaBien ? "border-ac-bien-b bg-ac-bien-f" : elegidaMal ? "border-ac-mal-b bg-ac-mal-f line-through opacity-70" : "border-border hover:border-ac-pri"
              }`}
              data-opcion={k}
            >
              {op}
            </button>
          );
        })}
      </div>
      {ultimo && (
        <div className={`mt-3 rounded-xl p-3 text-sm ${ultimo.r.bien ? "bg-ac-bien-f" : "bg-ac-pri-suave"}`} role="status">
          <p className="font-semibold flex items-center gap-1.5 mb-1">
            {ultimo.r.bien ? <><CheckCircle2 className="w-4 h-4 text-ac-bien-b" /> ¡Correcto!</> : <><CircleAlert className="w-4 h-4 text-ac-pri-texto" /> Todavía no: vuelve a intentarlo.</>}
          </p>
          {ultimo.r.bien && <p>{ultimo.r.explica} <span className="text-muted-foreground">({ultimo.r.ref})</span></p>}
        </div>
      )}
      {p.hecha && !intentos.length && <p className="mt-3 text-sm text-ac-bien-t flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Ya la respondiste bien.</p>}
      {error && <p className="mt-2 text-sm text-ac-mal-t">{error}</p>}
    </div>
  );
}

/**
 * El tiempo de lectura de la lección, para el informe del alumno en el panel: cada cinco segundos con la página a la
 * vista y algún uso en los últimos dos minutos (desplazar, tocar o escribir) suma; se manda cada minuto y al salir.
 */
function useTiempoDeLectura(leccionId: string | undefined, activo: boolean) {
  useEffect(() => {
    if (!leccionId || !activo) return;
    let acumulado = 0;
    let ultimoUso = Date.now();
    const usar = () => { ultimoUso = Date.now(); };
    const enviar = () => {
      if (acumulado < 5) return;
      const segundos = Math.round(acumulado);
      acumulado = 0;
      void fetch(`/api/academia/leccion/${encodeURIComponent(leccionId)}/tiempo`, {
        // (13-dic) el servidor suma este tiempo también al estudio del día, salvo con el reloj de enfoque en marcha
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ segundos, enfoque: temporizadorEnMarcha() }), credentials: "include", keepalive: true,
      }).catch(() => undefined);
    };
    const reloj = window.setInterval(() => {
      if (document.visibilityState !== "visible" || Date.now() - ultimoUso > 120_000) return;
      acumulado += 5;
      if (acumulado >= 60) enviar();
    }, 5000);
    const alOcultar = () => { if (document.visibilityState === "hidden") enviar(); };
    window.addEventListener("scroll", usar, { passive: true });
    window.addEventListener("pointerdown", usar);
    window.addEventListener("keydown", usar);
    document.addEventListener("visibilitychange", alOcultar);
    return () => {
      window.clearInterval(reloj);
      window.removeEventListener("scroll", usar);
      window.removeEventListener("pointerdown", usar);
      window.removeEventListener("keydown", usar);
      document.removeEventListener("visibilitychange", alOcultar);
      enviar();
    };
  }, [leccionId, activo]);
}

export default function AcademiaLeccion() {
  const { leccionId } = useParams<{ leccionId: string }>();
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const q = useLeccion(leccionId);
  // la práctica de la lección (server/academia-practicas.ts): se abre al completarla
  const prac = usePracticaLeccion(leccionId);
  useTituloAcademia(q.data?.leccion.titulo ?? "Lección");
  const [bien, setBien] = useState<Set<string>>(new Set());
  const [reflexion, setReflexion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [terminando, setTerminando] = useState(false);
  // lo que falta para abrir el repaso: la lectura baja sola cada segundo; el video, con lo que cuenta el servidor
  const [bloqueo, setBloqueo] = useState<BloqueoRepaso | null>(null);
  // el cuaderno: lo que el alumno resaltó (pintado en el texto) y el texto donde puede seleccionar
  const texto = useRef<HTMLElement | null>(null);
  const marcas = useMarcasDeLeccion(leccionId, !!q.data?.conSesion);
  // el tiempo de lectura (solo del alumno inscrito: el que tiene su avance en la lección)
  useTiempoDeLectura(leccionId, !!q.data?.progreso);
  // el tamaño de la letra de la lectura (A− y A+), recordado en este aparato
  const [tamano, setTamano] = useTamanoLetra();
  const [lectura, setLectura] = useState<EstadoLectura>("parado");

  useEffect(() => {
    if (q.data) {
      setBien(new Set(q.data.repaso.filter((p) => p.hecha).map((p) => p.id)));
      setReflexion(q.data.progreso?.reflexion ?? "");
      setBloqueo(q.data.bloqueo);
      // (9-dic) ya no sube aquí: una lección nueva abre arriba y a la que se vuelve queda donde estaba (lib/navegacion.ts)
    }
  }, [q.data?.leccion.id]);

  // la lectura y la espera sin video bajan solas cada segundo (el servidor lleva la cuenta de verdad)
  const corre = !!bloqueo && (bloqueo.lectura > 0 || ((bloqueo.video ?? 0) > 0 && (bloqueo.sinVideo ?? 0) > 0));
  useEffect(() => {
    if (!corre) return;
    const t = window.setInterval(
      () =>
        setBloqueo((b) => {
          if (!b) return b;
          const sinVideo = b.sinVideo == null ? null : Math.max(0, b.sinVideo - 1);
          return { ...b, lectura: Math.max(0, b.lectura - 1), sinVideo, video: sinVideo === 0 ? 0 : b.video };
        }),
      1000,
    );
    return () => window.clearInterval(t);
  }, [corre]);

  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (q.error?.status === 401) {
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <p className="text-lg mb-5">{q.error.message}</p>
          <a href={loginUrl()}><Button className="fire-btn-primary">Entrar</Button></a>
        </div>
      </Layout>
    );
  }
  if (q.error?.status === 409) {
    const datos = q.error.datos ?? {};
    const materia = typeof datos.materiaId === "string" ? `/academia/materia/${datos.materiaId}` : "/academia";
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center" data-testid="leccion-cerrada">
          <Lock className="w-12 h-12 mx-auto text-ac-fuego" />
          <p className="text-lg mt-4 mb-6">{q.error.message}</p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            {datos.inscripcion === false ? (
              <Link href={enlaceInscripcion(materia)}><Button className="fire-btn-primary h-12 px-7 w-full" data-testid="leccion-inscribirme-academia"><IdCard className="w-4 h-4 mr-2" /> Inscribirme en la academia</Button></Link>
            ) : (
              <Link href={materia}><Button className="fire-btn-primary h-12 px-7 w-full" data-testid="leccion-ir-materia">Ver la materia e inscribirme <ArrowRight className="w-4 h-4 ml-2" /></Button></Link>
            )}
            <Link href="/academia"><Button variant="outline" className="h-12 w-full">Volver a la academia</Button></Link>
          </div>
        </div>
      </Layout>
    );
  }
  if (!q.data) {
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <p className="text-lg mb-5">{q.error?.message ?? "No se encontró la lección."}</p>
          <Link href="/academia"><Button variant="outline">Volver a la academia</Button></Link>
        </div>
      </Layout>
    );
  }
  const l = q.data;
  const conSesion = l.conSesion;
  const materia = `/academia/materia/${l.materia.id}`;
  const todas = l.repaso.every((p) => bien.has(p.id));
  const completada = !!l.progreso?.completada;
  const repasoAbierto = !bloqueo || (bloqueo.lectura <= 0 && (bloqueo.video == null || bloqueo.video <= 0));
  // el primer video de YouTube es el que cuenta para abrir el repaso
  const videoQueCuenta = l.bloques.findIndex((b) => b.t === "video" && !!idYouTube(b.url));
  const alVerVideo = async (segundos: number) => {
    if (!bloqueo || bloqueo.video == null || bloqueo.video <= 0) return;
    if (!conSesion) {
      // sin cuenta no se guarda: se cuenta aquí
      setBloqueo((b) => (b && b.videoPide != null ? { ...b, video: Math.max(0, b.videoPide - segundos) } : b));
      return;
    }
    try {
      const r = await avanceVideo(l.leccion.id, segundos);
      setBloqueo((b) => (b ? { ...b, video: b.sinVideo === 0 ? 0 : r.falta } : b));
    } catch {
      // se vuelve a intentar con el próximo aviso
    }
  };

  const guardar = async () => {
    setGuardando(true);
    try {
      await guardarReflexion(l.leccion.id, reflexion);
      toast({ title: "Tu nota quedó guardada", description: "Solo tú la puedes ver." });
    } catch (e: any) {
      toast({ title: "No se pudo guardar", description: e.message, variant: "destructive" });
    } finally {
      setGuardando(false);
    }
  };
  const inscribir = async () => {
    setTerminando(true);
    try {
      await inscribirmeEnMateria(l.materia.id);
      await qc.invalidateQueries({ queryKey: ["academia"] });
      toast({ title: `Te inscribiste en «${l.materia.titulo}»`, description: "Ya puedes completar esta lección y seguir con las demás." });
    } catch (e: any) {
      toast({ title: "No se pudo inscribir", description: e.message, variant: "destructive" });
    } finally {
      setTerminando(false);
    }
  };
  const terminar = async () => {
    setTerminando(true);
    try {
      const r = await completarLeccion(l.leccion.id, reflexion);
      await qc.invalidateQueries({ queryKey: ["academia"] });
      // con práctica sin hacer, primero la práctica (es lo que hace que la lección no se olvide): la página la saluda
      const p = prac.data;
      if (p?.existe && !p.guiada && !p.prueba) {
        await qc.invalidateQueries({ queryKey: ["practicas"] });
        setLocation(`/academia/practica/${l.leccion.id}?tras=1`);
        return;
      }
      toast({
        title: "¡Lección completada!",
        description: r.siguiente ? "Sigue con la próxima cuando quieras." : "Terminaste las lecciones: mira en la materia lo que falta.",
      });
      setLocation(r.siguiente ? `/academia/leccion/${r.siguiente}` : `/academia/materia/${l.materia.id}`);
    } catch (e: any) {
      toast({ title: "Todavía no", description: e.message, variant: "destructive" });
    } finally {
      setTerminando(false);
    }
  };

  return (
    <Layout>
      <article ref={texto} className="max-w-3xl mx-auto px-4 pt-6 pb-16" data-testid="leccion">
        <Volver a={`/academia/materia/${l.materia.id}`} texto={l.materia.titulo} />
        <SeguirDondeIbas leccionId={l.leccion.id} listo />
        <div className="mt-4 mb-2 flex items-center justify-between gap-3">
          <p className="data-label">Lección {l.leccion.n} de {l.leccion.de}</p>
          <Minutos min={l.leccion.minutos} />
        </div>
        <BarraAvance valor={l.leccion.n} de={l.leccion.de} />
        <h1 className="titulo-academia text-3xl md:text-4xl mt-6 mb-2" data-testid="leccion-titulo" data-narra="titulo">{l.leccion.titulo}</h1>
        <p className="text-sm text-muted-foreground mb-4">{l.leccion.base}</p>
        {/* con key: al pasar a otra lección, la lectura en voz alta empieza de cero (y la anterior se detiene) */}
        <HerramientasLectura
          key={l.leccion.id}
          contenedor={texto}
          tamano={tamano}
          alCambiarTamano={setTamano}
          narracion={l.narracion}
          leccion={{ id: l.leccion.id, titulo: l.leccion.titulo, materia: l.materia.titulo }}
          alCambiarEstado={setLectura}
        />
        {/* (17-dic) el compañero de estudio: saluda, lee con el alumno y al tocarlo da un consejo */}
        <GuiaLeccion key={`guia-${l.leccion.id}`} activo={conSesion && !l.docente} lectura={lectura} materia={l.materia} />

        {!conSesion && l.publica && (
          <div className="glass-card p-4 mb-6 text-sm">Estás leyendo una lección abierta. <a href={loginUrl()} className="text-ac-pri-texto font-medium hover:underline">Entra o crea tu cuenta</a> para guardar tu avance y recibir tu certificado.</div>
        )}
        {l.docente && (
          <div className="glass-card p-4 mb-6 text-sm flex items-start gap-3 border border-ac-info-b/40" role="note" data-testid="leccion-vista-docente">
            <Eye className="w-5 h-5 text-ac-info-b shrink-0" />
            <span><strong>Vista de la Administración.</strong> Lees la lección sin estar inscrito, para revisarla: puedes responder el repaso, pero no se guarda nada. Para cursarla como alumno, inscríbete en la materia.</span>
          </div>
        )}

        <section className="glass-card p-5 mb-8" data-narra="objetivos">
          <p className="data-label mb-2 flex items-center gap-1.5"><Target className="w-3.5 h-3.5" /> Al terminar esta lección podrás</p>
          <ul className="space-y-1.5" data-no-traducir>{l.objetivos.map((o) => <li key={o} className="flex gap-2 text-[15px]"><span className="text-ac-fuego">•</span>{o}</li>)}</ul>
        </section>

        {/* la lectura, con el tamaño de letra que eligió el alumno */}
        <div style={tamano !== 1 ? { zoom: tamano } : undefined} data-testid="leccion-lectura">
        <section className="mb-6">
          <p className="data-label mb-2">Para empezar</p>
          <p className="text-lg leading-8 italic" data-bloque={-1} data-no-traducir>{marcas.get(-1) ? conMarcas(l.paraEmpezar, marcas.get(-1)) : l.paraEmpezar}</p>
        </section>

        <section data-no-traducir>
          {l.bloques.map((b, i) => (
            <div key={i} data-bloque={i}>
              <BloqueLeccion b={b} alVerVideo={i === videoQueCuenta ? alVerVideo : undefined} marcas={marcas.get(i)} />
            </div>
          ))}
        </section>

        <section className="my-10 rounded-2xl p-6 text-center bg-gradient-to-br from-ac-casi-f to-ac-sup border border-ac-casi-b/40" data-testid="idea-clave">
          <p className="data-label mb-2 flex justify-center items-center gap-1.5"><Lightbulb className="w-4 h-4" /> La idea clave</p>
          <p className="font-display text-xl md:text-2xl font-semibold leading-snug" data-bloque={-2} data-no-traducir>{marcas.get(-2) ? conMarcas(l.ideaClave, marcas.get(-2)) : l.ideaClave}</p>
        </section>

        <section className="mb-10" data-narra="vida">
          <h2 className="font-display text-2xl font-bold mb-2 flex items-center gap-2"><PenLine className="w-5 h-5 text-ac-fuego" /> Para la vida</h2>
          <p className="text-[16px] leading-7 mb-3" data-no-traducir>{l.paraLaVida.texto}</p>
          <label className="block text-sm font-medium mb-2" htmlFor="reflexion" data-no-traducir>{l.paraLaVida.pregunta}</label>
          {conSesion && !l.docente ? (
            <>
              <Textarea id="reflexion" value={reflexion} onChange={(e) => setReflexion(e.target.value.slice(0, 2000))} rows={4} placeholder="Escribe aquí tu respuesta (solo tú la puedes ver)" />
              <div className="mt-2 flex items-center gap-3">
                <Button variant="outline" size="sm" onClick={guardar} disabled={guardando}><Save className="w-4 h-4 mr-1" /> Guardar mi nota</Button>
                <span className="text-xs text-muted-foreground">Es privada: no tiene nota ni la ve nadie más.</span>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Con tu cuenta puedes guardar tu respuesta en tu diario privado.</p>
          )}
        </section>
        </div>

        <section className="mb-10 scroll-mt-[calc(var(--app-nav-h)+1rem)]" data-testid="repaso">
          <h2 className="font-display text-2xl font-bold mb-1 flex items-center gap-2"><ListChecks className="w-5 h-5 text-ac-fuego" /> Repaso</h2>
          <p className="text-sm text-muted-foreground mb-4">Responde bien cada pregunta para terminar la lección. Cuenta lo que aciertes a la primera.</p>
          {!repasoAbierto && bloqueo ? (
            <RepasoCerrado lectura={bloqueo.lectura} video={bloqueo.video} videoPide={bloqueo.videoPide} sinVideo={bloqueo.sinVideo} />
          ) : (
            <div className="space-y-4">
              {l.repaso.map((p, i) => (
                <PreguntaRepaso
                  key={p.id}
                  leccionId={l.leccion.id}
                  p={p}
                  n={i + 1}
                  alResponder={(ok) => {
                    if (ok) setBien((s) => new Set(s).add(p.id));
                  }}
                  alBloquear={(b) => setBloqueo(b)}
                />
              ))}
            </div>
          )}
        </section>

        {prac.data?.existe && (
          <section className="mb-8 rounded-3xl border-2 border-ac-pri/30 bg-gradient-to-br from-ac-pri-suave to-ac-sup p-5" data-testid="leccion-practica">
            <div className="flex items-start gap-3">
              <span className="w-11 h-11 rounded-2xl bg-[linear-gradient(135deg,#ffda70,#ff8a24_55%,#de431d)] text-[#3a1500] shadow-[0_3px_0_#a8360f] flex items-center justify-center shrink-0"><Flame className="w-6 h-6" fill="currentColor" fillOpacity={0.3} /></span>
              <div className="flex-1">
                <h2 className="font-display text-xl font-bold leading-tight">Práctica de la lección</h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {prac.data.actividades} actividades con lo que enseña esta lección, unos {prac.data.minutos} minutos. {prac.data.obligatoria
                    ? "Es obligatoria para el examen final y entra en tu nota (vale tu mejor intento)."
                    : prac.data.aprobada
                      ? "Ya aprobaste la materia: practica cuando quieras."
                      : prac.data.cuentaEnNota
                        ? "Entra en tu nota (vale tu mejor intento)."
                        : ""}
                </p>
                <div className="mt-2"><Estrellas n={prac.data.estrellas} /></div>
              </div>
            </div>
            {prac.data.falta && !completada ? (
              <p className="mt-3 text-sm flex items-center gap-1.5 text-muted-foreground"><Lock className="w-4 h-4" /> Se abre cuando completes la lección.</p>
            ) : (
              <Button asChild className="fire-btn-primary h-11 mt-3 w-full sm:w-auto" data-testid="leccion-ir-practica">
                <Link href={`/academia/practica/${l.leccion.id}`}>
                  {prac.data.guiada ? (prac.data.estrellas >= 3 ? "Ver la práctica" : "Seguir practicando") : "Practicar ahora"} <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            )}
          </section>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
          {l.anterior ? (
            <Link href={`/academia/leccion/${l.anterior}`}><Button variant="outline" className="w-full sm:w-auto"><ArrowLeft className="w-4 h-4 mr-1" /> Lección anterior</Button></Link>
          ) : <span />}
          {conSesion && l.docente ? (
            <Link href={materia}><Button variant="outline" size="lg" className="h-12 w-full">Volver a la materia</Button></Link>
          ) : conSesion && !l.matriculado ? (
            <Link href={enlaceInscripcion(materia)}>
              <Button size="lg" className="fire-btn-primary h-12 w-full" data-testid="leccion-inscribirme-academia">Inscribirme para guardar mi avance <ArrowRight className="w-4 h-4 ml-2" /></Button>
            </Link>
          ) : conSesion && !l.inscrita ? (
            <Button size="lg" className="fire-btn-primary h-12" onClick={inscribir} disabled={terminando} data-testid="leccion-inscribirme-materia">
              {terminando ? "Inscribiendo…" : "Inscribirme en esta materia"} <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : conSesion ? (
            <Button size="lg" className="fire-btn-primary h-12" onClick={terminar} disabled={!todas || terminando} data-testid="leccion-completar">
              {completada ? "Seguir" : "Completar lección"} <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <div className="grid gap-1 text-center">
              <a href={registroUrl(enlaceInscripcion(materia))}><Button size="lg" className="fire-btn-primary h-12 w-full" data-testid="leccion-inscribirme-gratis">Inscribirme gratis para seguir <ArrowRight className="w-4 h-4 ml-2" /></Button></a>
              <a href={loginUrl()} className="inline-flex items-center justify-center min-h-11 text-sm font-semibold text-ac-pri-texto underline underline-offset-4">Ya tengo cuenta: entrar</a>
            </div>
          )}
        </div>
        {conSesion && !l.docente && !l.matriculado && (
          <p className="text-xs text-muted-foreground mt-2 text-right">Sin inscripción puedes leer esta lección y practicar el repaso; para completarla y guardar tu avance, inscríbete en la academia y en la materia.</p>
        )}
        {conSesion && !l.docente && l.matriculado && !l.inscrita && (
          <p className="text-xs text-muted-foreground mt-2 text-right">Esta lección se lee sin inscribirte; para completarla y seguir con las demás, inscríbete en la materia. Tu repaso no se pierde.</p>
        )}
        {conSesion && l.inscrita && l.matriculado && !todas && <p className="text-xs text-muted-foreground mt-2 text-right">Termina el repaso para continuar.</p>}
        {/* (16-dic) terminada la lección: lo que toca en la materia, la materia y el salón */}
        {conSesion && completada && l.inscrita && l.matriculado && !l.docente && (
          <>
            <GuiaFinLeccion key={`fin-${l.leccion.id}`} activo materia={l.materia} />
            <LoQueSigue materiaId={l.materia.id} materia={l.materia.titulo} aqui={`/academia/leccion/${l.leccion.id}`} />
          </>
        )}
      </article>
      {conSesion && <CuadernoEnLeccion leccionId={l.leccion.id} leccionTitulo={l.leccion.titulo} contenedor={texto} />}
    </Layout>
  );
}
