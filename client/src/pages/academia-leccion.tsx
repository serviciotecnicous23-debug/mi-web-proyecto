// Una lección de la academia (rediseñada el 25-dic-2026): la portada con lo que toca, la voz, un camino que se queda
// arriba (leer, tu respuesta, el repaso y la práctica) y, al terminar, lo que sigue. Lo decide todo el servidor.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Flame, ListChecks, PenLine } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { useToast } from "@/hooks/use-toast";
import { idYouTube, type BloqueoRepaso, type LeccionEnEspera, type LeccionVista } from "@shared/academia-base";
import { avanceVideo, completarLeccion, inscribirmeEnMateria, noLlego, useLeccion } from "@/components/academia/api";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { HerramientasLectura, useTamanoLetra, type EstadoLectura } from "@/components/academia/lectura";
import { GuiaFinLeccion, GuiaLeccion } from "@/components/academia/guia-leccion";
import { CuadernoEnLeccion, useMarcasDeLeccion } from "@/components/cuaderno/en-leccion";
import { usePracticaLeccion } from "@/components/practicas/api";
import { Volver } from "@/components/volver";
import { useSeguirDondeIbas } from "@/components/academia/seguir-donde-ibas";
import { LoQueSigue } from "@/components/academia/ruta-materia";
import { Indice, bajarA, type ParteIndice } from "@/components/academia/materia/indice";
import { CabezaParte } from "@/components/academia/materia/partes";
import { ParaLaVida, useParaLaVida } from "@/components/academia/leccion/para-la-vida";
import { AccionesPortada, AvisosLeccion, InscribirseAlFinal, LeccionEnEsperaDe, LecturaLeccion, ObjetivosLeccion, PortadaLeccion, PracticaDeLaLeccion, Vecinas } from "@/components/academia/leccion/partes";
import { NoCargo, PaginaCerrada, ParteNoCargo } from "@/components/academia/pagina-cerrada";
import { RepasoLeccion, mmss, repasoAbierto, type Hechas } from "@/components/academia/leccion/repaso";
import { tonoDe } from "@/components/academia/salon/piezas";
import "@/components/academia/campus.css";
import "@/components/academia/leccion/leccion.css";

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
        // (13-dic) el servidor suma este tiempo también al estudio del día
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ segundos }), credentials: "include", keepalive: true,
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

/** Lo que falta para abrir el repaso: la lectura baja sola cada segundo; el video, con lo que cuenta el servidor. */
function useBloqueo(l: LeccionVista) {
  const [bloqueo, setBloqueo] = useState<BloqueoRepaso | null>(l.bloqueo);
  // (el servidor lleva la cuenta de verdad: al volver a pedir la lección, manda la suya)
  useEffect(() => setBloqueo(l.bloqueo), [l.bloqueo]);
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
  const falta = !!bloqueo && bloqueo.video != null && bloqueo.video > 0;
  const { conSesion } = l;
  const id = l.leccion.id;
  const alVerVideo = useCallback(
    async (segundos: number) => {
      if (!falta) return;
      if (!conSesion) {
        // sin cuenta no se guarda: se cuenta aquí
        setBloqueo((b) => (b && b.videoPide != null ? { ...b, video: Math.max(0, b.videoPide - segundos) } : b));
        return;
      }
      try {
        const r = await avanceVideo(id, segundos);
        setBloqueo((b) => (b ? { ...b, video: b.sinVideo === 0 ? 0 : r.falta } : b));
      } catch {
        // se vuelve a intentar con el próximo aviso
      }
    },
    [falta, conSesion, id],
  );
  return { bloqueo, setBloqueo, alVerVideo };
}

const yaHechas = (l: LeccionVista): Hechas => Object.fromEntries(l.repaso.flatMap((p) => (p.resuelta ? [[p.id, { primera: p.primera, resuelta: p.resuelta }]] : [])));

export default function AcademiaLeccion() {
  const { leccionId } = useParams<{ leccionId: string }>();
  const q = useLeccion(leccionId);
  useTituloAcademia(q.data?.leccion.titulo ?? "Lección");
  if (q.isLoading) return <Cargando />;
  if (q.data) return <Leccion key={`${q.data.cuenta}:${q.data.leccion.id}`} l={q.data} />;
  const e = q.error;
  if (e?.status === 403) return <PantallaCerrada mensaje={e.message} />;
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: "/academia", texto: "Academia" }} />;
  const espera = e?.datos?.leccion as LeccionEnEspera | undefined;
  if (e && espera) return <LeccionEnEsperaDe l={espera} falta={e.status === 401 ? "cuenta" : e.datos?.inscripcion === false ? "academia" : "materia"} />;
  return (
    <PaginaCerrada titulo="No encontramos esta lección" mensaje={e?.message ?? "No se encontró la lección."} volver={{ a: "/academia", texto: "Academia" }}>
      <Link href="/academia/salon" className="campus-cta"><span>Ir a mi salón</span> <ArrowRight aria-hidden /></Link>
    </PaginaCerrada>
  );
}

function Leccion({ l }: { l: LeccionVista }) {
  const id = l.leccion.id;
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  // la práctica de la lección (server/academia-practicas.ts): se abre al completarla
  const practica = usePracticaLeccion(id);
  const prac = practica.data;
  const [hechas, setHechas] = useState<Hechas>(() => yaHechas(l));
  const vida = useParaLaVida(l);
  const [ocupada, setOcupada] = useState(false);
  const { bloqueo, setBloqueo, alVerVideo } = useBloqueo(l);
  // el cuaderno: lo que el alumno resaltó (pintado en el texto) y el texto donde puede seleccionar
  const texto = useRef<HTMLElement | null>(null);
  const marcas = useMarcasDeLeccion(id, l.conSesion);
  // el tiempo de lectura (solo del alumno que tiene su avance en la lección)
  useTiempoDeLectura(id, !!l.progreso);
  // el tamaño de la letra de la lectura, recordado en este aparato
  const [tamano, setTamano] = useTamanoLetra();
  const [voz, setVoz] = useState<EstadoLectura>("parado");
  const [suena, setSuena] = useState(false);
  const [viendo, setViendo] = useState<string | null>(null);
  const seguir = useSeguirDondeIbas(id, true);

  const terminada = !!l.progreso?.completada;
  const alumno = l.conSesion && !l.docente && l.matriculado && l.inscrita;
  const todas = l.repaso.every((p) => hechas[p.id]);
  const abierto = repasoAbierto(bloqueo);
  // el primer video de YouTube es el que cuenta para abrir el repaso
  const videoQueCuenta = l.bloques.findIndex((b) => b.t === "video" && !!idYouTube(b.url));

  const inscribir = async () => {
    setOcupada(true);
    try {
      await inscribirmeEnMateria(l.materia.id);
      await qc.invalidateQueries({ queryKey: ["academia"] });
      toast({ title: `Te inscribiste en «${l.materia.titulo}»`, description: "Ya puedes completar esta lección y seguir con las demás." });
    } catch (e: any) {
      toast({ title: "No se pudo inscribir", description: e.message, variant: "destructive" });
    } finally {
      setOcupada(false);
    }
  };
  const terminar = async () => {
    setOcupada(true);
    try {
      const suya = vida.porEntregar();
      const r = await completarLeccion(id, suya);
      if (r.reflexion) vida.llego(r.reflexion);
      await qc.invalidateQueries({ queryKey: ["academia"] });
      // con práctica sin hacer, primero la práctica (es lo que hace que la lección no se olvide): la página la saluda
      if (prac?.existe && !prac.guiada && !prac.prueba) {
        await qc.invalidateQueries({ queryKey: ["practicas"] });
        setLocation(`/academia/practica/${id}?tras=1`);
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
      setOcupada(false);
    }
  };

  const conPractica = !!prac?.existe;
  const practicada = prac?.mejor != null;
  const partes: ParteIndice[] = [
    { ancla: "lectura", nombre: "Leer", icono: BookOpen, estado: terminada || (!!l.progreso && abierto) ? "hecho" : "abierto", toca: !terminada && !abierto },
    { ancla: "para-la-vida", nombre: "Para la vida", icono: PenLine, estado: vida.texto.trim() && l.progreso ? "hecho" : "abierto" },
    ...(l.repaso.length
      ? [{ ancla: "repaso", nombre: "Repaso", icono: ListChecks, estado: terminada || todas ? ("hecho" as const) : abierto ? ("abierto" as const) : ("cerrado" as const), toca: !terminada && abierto && !l.docente, dato: !abierto && bloqueo && bloqueo.lectura > 0 ? mmss(bloqueo.lectura) : undefined }]
      : []),
    ...(conPractica ? [{ ancla: "practica", nombre: "Práctica", icono: Flame, estado: practicada ? ("hecho" as const) : terminada ? ("abierto" as const) : ("cerrado" as const), toca: terminada && !practicada }] : []),
  ];

  return (
    <Layout>
      <article ref={texto} className="sa campus-pagina le-pagina" data-nivel={tonoDe(l.materia)} data-testid="leccion">
        <Volver a={`/academia/materia/${l.materia.id}`} texto={l.materia.titulo} />
        <PortadaLeccion l={l}>
          {(terminada || seguir || (alumno && abierto && !todas && Object.keys(hechas).length > 0)) && (
            <AccionesPortada l={l} enRepaso={alumno && abierto && !todas && Object.keys(hechas).length > 0} seguir={seguir} />
          )}
        </PortadaLeccion>
        <AvisosLeccion l={l} />
        <HerramientasLectura
          contenedor={texto}
          tamano={tamano}
          alCambiarTamano={setTamano}
          narracion={l.narracion}
          leccion={{ id, titulo: l.leccion.titulo, materia: l.materia.titulo }}
          alCambiarEstado={setVoz}
          alCambiarActivo={setSuena}
          alTerminar={() => bajarA("repaso")}
        />
        <div className="le-dos">
          <Indice partes={partes} etiqueta="Las partes de la lección" lee="lectura" suelto={suena} alVer={setViendo} testId="leccion-indice" />
          <div className="le-principal">
            {/* (17-dic) el maestro presenta lo que se aprende; el compañero saluda, lee con el alumno y al tocarlo da un consejo */}
            <ObjetivosLeccion objetivos={l.objetivos} escena={<GuiaLeccion activo={l.conSesion && !l.docente} lectura={voz} materia={l.materia} />} />
            <LecturaLeccion l={l} tamano={tamano} marcas={marcas} alVerVideo={alVerVideo} videoQueCuenta={videoQueCuenta} />
            <ParaLaVida l={l} tamano={tamano} vida={vida} />
            <RepasoLeccion
              l={l}
              bloqueo={bloqueo}
              hechas={hechas}
              terminada={terminada}
              alResolver={(p, h) => setHechas((x) => ({ ...x, [p]: h }))}
              alBloquear={setBloqueo}
            >
              {alumno && !terminada && (
                <button type="button" className="campus-cta" onClick={() => void terminar()} disabled={ocupada} data-testid="leccion-completar">
                  <span>{ocupada ? "Guardando…" : "Completar la lección"}</span> <ArrowRight aria-hidden />
                </button>
              )}
            </RepasoLeccion>
            {conPractica && prac && <PracticaDeLaLeccion p={prac} l={l} />}
            {/* (es obligatoria para el examen final: si no llegó, se dice) */}
            {alumno && !practica.isLoading && noLlego(practica) && (
              <section id="practica" className="mt-parte" data-testid="leccion-practica-no-llego">
                <CabezaParte icono={Flame} titulo="Práctica de la lección" />
                <ParteNoCargo q={practica} />
              </section>
            )}
            {/* (16-dic) terminada la lección: lo que toca en la materia, la materia y el salón */}
            {alumno && terminada && (
              <LoQueSigue
                materiaId={l.materia.id}
                materia={l.materia.titulo}
                aqui={`/academia/leccion/${id}`}
                escena={<GuiaFinLeccion activo materia={l.materia} />}
              />
            )}
            {!alumno && !l.docente && <InscribirseAlFinal l={l} inscribir={() => void inscribir()} ocupada={ocupada} />}
            <Vecinas l={l} />
          </div>
        </div>
      </article>
      {l.conSesion && <CuadernoEnLeccion leccionId={id} leccionTitulo={l.leccion.titulo} contenedor={texto} aparte={viendo === "repaso" || viendo === "practica"} />}
    </Layout>
  );
}
