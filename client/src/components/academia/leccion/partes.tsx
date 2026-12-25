// Las partes de la página de una lección (25-dic-2026): la portada con su color y lo que toca, lo que se aprende
// presentado por quien enseña, la lectura, «Para la vida» (que se guarda sola), la práctica y lo que sigue. Los estilos
// están en leccion.css; los bloques de la lectura, en bloques.tsx, y el repaso, en repaso.tsx.
import { memo, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, CheckCircle2, CircleAlert, Clock, Eye, Flame, Lightbulb, Lock, LockOpen, PenLine, Target, Video } from "lucide-react";
import type { LeccionEnEspera, LeccionVista } from "@shared/academia-base";
import type { PracticaLeccionVista } from "@shared/practicas";
import { Layout } from "@/components/layout";
import { guardarReflexion, inscribirmeEnMateria } from "@/components/academia/api";
import { BloqueLeccion } from "@/components/academia/leccion/bloques";
import { bajarA } from "@/components/academia/materia/indice";
import { CabezaParte } from "@/components/academia/materia/partes";
import { Tramos, tonoDe } from "@/components/academia/salon/piezas";
import { enlaceInscripcion } from "@/components/academia/ui";
import { conMarcas, type Marca } from "@/components/cuaderno/marcas";
import { Estrellas } from "@/components/practicas/resultado";
import { Volver } from "@/components/volver";
import { useToast } from "@/hooks/use-toast";
import { loginUrl, registroUrl } from "@/lib/login-redirect";

// ---------------------------------------------------------------- la portada

/** `children`: el botón con lo que toca al abrirla (seguir donde iba, el repaso o lo que sigue). */
export function PortadaLeccion({ l, children }: { l: LeccionVista; children?: ReactNode }) {
  const { n, de, minutos, base, titulo } = l.leccion;
  const terminada = !!l.progreso?.completada;
  return (
    <header className="sa-hero mt-portada le-portada">
      <p className="sa-ante"><span>{`Lección ${n} de ${de}`}</span> · <span>{l.materia.titulo}</span></p>
      <h1 data-testid="leccion-titulo" data-narra="titulo">{titulo}</h1>
      <p className="le-base"><BookOpen aria-hidden /> <span>{base}</span></p>
      <Tramos hechos={terminada ? n : n - 1} de={de} sigue={!terminada} etiqueta={`Lección ${n} de ${de}`} />
      <ul className="sa-datos">
        {terminada && <li className="sa-chip" data-tono="bien"><CheckCircle2 aria-hidden /> <span>Terminada</span></li>}
        {!l.conSesion && l.publica && <li className="sa-chip" data-tono="oro"><LockOpen aria-hidden /> <span>Lección abierta</span></li>}
        <li className="sa-chip"><Clock aria-hidden /> <span>{`${minutos} min`}</span></li>
        {l.bloques.some((b) => b.t === "video") && <li className="sa-chip"><Video aria-hidden /> <span>Con video</span></li>}
      </ul>
      {children && <div className="mt-hacer">{children}</div>}
    </header>
  );
}

/** Los avisos de quien la mira sin ser alumno de la materia. */
export function AvisosLeccion({ l }: { l: LeccionVista }) {
  if (l.docente) {
    return (
      <div className="sa-avisos">
        <div className="sa-aviso" data-boton="" role="note" data-testid="leccion-vista-docente">
          <i aria-hidden><Eye /></i>
          <span>
            <span>Vista de la Administración</span>
            <small>Lees la lección sin estar inscrito, para revisarla: puedes responder el repaso, pero no se guarda nada.</small>
          </span>
          <Link href={`/academia/materia/${l.materia.id}`} className="sa-boton" data-tono="suave"><span>Ver la materia</span></Link>
        </div>
      </div>
    );
  }
  if (l.conSesion || !l.publica) return null;
  return (
    <div className="sa-avisos">
      <div className="sa-aviso" data-boton="" role="note">
        <i aria-hidden><LockOpen /></i>
        <span>
          <span>Estás leyendo una lección abierta</span>
          <small>Con tu cuenta guardas tu avance y sigues con las demás.</small>
        </span>
        <a href={loginUrl()} className="sa-boton" data-tono="suave"><span>Entrar o crear mi cuenta</span></a>
      </div>
    </div>
  );
}

/** Lo que se aprende, presentado por quien enseña la lección (`escena`: el maestro y el compañero). */
export function ObjetivosLeccion({ objetivos, escena }: { objetivos: string[]; escena?: ReactNode }) {
  return (
    <section className="sa-tarjeta le-objetivos" aria-labelledby="objetivos-titulo">
      {escena}
      <div data-narra="objetivos">
        <h2 id="objetivos-titulo"><Target aria-hidden /> <span>Al terminar esta lección podrás</span></h2>
        <ul data-no-traducir>{objetivos.map((o) => <li key={o}>{o}</li>)}</ul>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- la lectura

/** La lectura, con el tamaño de letra que eligió el alumno. No se vuelve a dibujar con el reloj del repaso. */
export const LecturaLeccion = memo(function LecturaLeccion({ l, tamano, marcas, alVerVideo, videoQueCuenta }: {
  l: LeccionVista; tamano: number; marcas: Map<number, Marca[]>; alVerVideo: (segundos: number) => void; /** El bloque del video que cuenta para abrir el repaso. */ videoQueCuenta: number;
}) {
  return (
    <div id="lectura" className="mt-parte le-texto" style={tamano !== 1 ? { zoom: tamano } : undefined} data-testid="leccion-lectura">
      <div className="le-empezar">
        <p>Para empezar</p>
        <p data-bloque={-1} data-no-traducir>{conMarcas(l.paraEmpezar, marcas.get(-1))}</p>
      </div>
      <section data-no-traducir>
        {l.bloques.map((b, i) => (
          <div key={i} data-bloque={i}>
            <BloqueLeccion b={b} alVerVideo={i === videoQueCuenta ? alVerVideo : undefined} marcas={marcas.get(i)} />
          </div>
        ))}
      </section>
      <section className="le-idea" data-larga={l.ideaClave.length > 150 || undefined} data-testid="idea-clave">
        <p><Lightbulb aria-hidden /> <span>La idea clave</span></p>
        <p data-bloque={-2} data-no-traducir>{conMarcas(l.ideaClave, marcas.get(-2))}</p>
      </section>
    </div>
  );
});

// ---------------------------------------------------------------- «Para la vida»

const ESPERA = 1800; // (el servidor pide un momento entre una y otra)

/** Su respuesta, privada: se guarda sola mientras escribe, al salir del cuadro y al cerrar la página. */
export function ParaLaVida({ l, tamano, valor, alCambiar }: { l: LeccionVista; tamano: number; valor: string; alCambiar: (texto: string) => void }) {
  const qc = useQueryClient();
  const id = l.leccion.id;
  const puede = l.conSesion && !l.docente;
  const [estado, setEstado] = useState<"" | "escribiendo" | "guardando" | "guardada" | "error">("");
  const guardada = useRef(l.progreso?.reflexion ?? "");
  const ahora = useRef(guardada.current);
  const turno = useRef(0);
  const guardar = useCallback(async () => {
    window.clearTimeout(turno.current);
    const texto = ahora.current;
    if (texto === guardada.current) return;
    setEstado("guardando");
    try {
      await guardarReflexion(id, texto);
      guardada.current = texto;
      qc.setQueryData<LeccionVista>(["academia", "leccion", id], (d) => (d?.progreso ? { ...d, progreso: { ...d.progreso, reflexion: texto } } : d));
      setEstado(ahora.current === texto ? "guardada" : "escribiendo");
    } catch (e: any) {
      if (e?.status === 429) turno.current = window.setTimeout(() => void guardar(), ESPERA);
      else setEstado("error");
    }
  }, [id, qc]);
  const escribir = (texto: string) => {
    ahora.current = texto;
    alCambiar(texto);
    setEstado("escribiendo");
    window.clearTimeout(turno.current);
    turno.current = window.setTimeout(() => void guardar(), ESPERA);
  };
  // al salir de la página con algo sin guardar, se manda igual
  useEffect(() => {
    const mandar = () => {
      if (ahora.current === guardada.current) return;
      const texto = ahora.current;
      void fetch(`/api/academia/leccion/${encodeURIComponent(id)}/reflexion`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ texto }), credentials: "include", keepalive: true,
      }).then((r) => { if (r.ok) guardada.current = texto; }).catch(() => undefined);
    };
    const alOcultar = () => { if (document.visibilityState === "hidden") mandar(); };
    document.addEventListener("visibilitychange", alOcultar);
    return () => {
      document.removeEventListener("visibilitychange", alOcultar);
      window.clearTimeout(turno.current);
      mandar();
    };
  }, [id]);
  return (
    <section id="para-la-vida" className="mt-parte" data-narra="vida" data-testid="para-la-vida">
      <CabezaParte
        icono={PenLine}
        titulo="Para la vida"
        detalle={puede ? "Solo tú puedes ver lo que escribes." : l.docente ? "Cada alumno responde aquí en privado." : "Con tu cuenta puedes guardar tu respuesta en tu diario privado."}
        estado={puede && valor.trim() && estado !== "escribiendo" ? "hecho" : "abierto"}
      />
      <div className="sa-tarjeta mt-cuerpo le-vida" style={tamano !== 1 ? { zoom: tamano } : undefined}>
        <p data-no-traducir>{l.paraLaVida.texto}</p>
        <label htmlFor="reflexion" data-no-traducir>{l.paraLaVida.pregunta}</label>
        {puede && (
          <>
            <textarea id="reflexion" value={valor} onChange={(e) => escribir(e.target.value.slice(0, 2000))} onBlur={() => void guardar()} rows={5} placeholder="Escribe aquí tu respuesta" />
            <p className="le-guarda" data-estado={estado || undefined} role="status" data-testid="reflexion-estado">
              {estado === "guardando" ? (
                <span>Guardando…</span>
              ) : estado === "guardada" ? (
                <><CheckCircle2 aria-hidden /> <span>Guardada</span></>
              ) : estado === "error" ? (
                <><CircleAlert aria-hidden /> <span>No se pudo guardar.</span> <button type="button" onClick={() => void guardar()}>Intentar otra vez</button></>
              ) : (
                <span>Se guarda sola mientras escribes. No lleva nota.</span>
              )}
            </p>
          </>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- la práctica

export function PracticaDeLaLeccion({ p, l }: { p: PracticaLeccionVista; l: LeccionVista }) {
  const terminada = !!l.progreso?.completada;
  const cerrada = !!p.falta && !terminada;
  const hecha = p.mejor != null;
  return (
    <section id="practica" className="mt-parte" data-testid="leccion-practica">
      <CabezaParte
        icono={Flame}
        titulo="Práctica de la lección"
        detalle={`${p.actividades} actividades, unos ${p.minutos} minutos.`}
        estado={cerrada ? "cerrado" : hecha ? "hecho" : "abierto"}
        toca={terminada && !hecha}
        lado={hecha ? <Estrellas n={p.estrellas} /> : undefined}
      />
      <div className="sa-tarjeta mt-cuerpo">
        <p className="mt-dice">
          {p.obligatoria
            ? "Es obligatoria para el examen final y entra en tu nota (vale tu mejor intento)."
            : p.aprobada
              ? "Ya aprobaste la materia: practica cuando quieras."
              : p.cuentaEnNota
                ? "Entra en tu nota (vale tu mejor intento)."
                : "Con ella practicas lo que enseña la lección para que no se te olvide."}
        </p>
        {cerrada ? (
          <p className="mt-espera"><Lock aria-hidden /> <span>Se abre cuando completes la lección.</span></p>
        ) : (
          <Link href={`/academia/practica/${l.leccion.id}`} className="sa-boton le-practicar" data-tono={hecha ? "suave" : undefined} data-testid="leccion-ir-practica">
            <Flame aria-hidden /> <span>{!hecha ? "Practicar ahora" : p.estrellas >= 3 ? "Practicar otra vez" : "Mejorar mis estrellas"}</span>
          </Link>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- el final

/** Para quien la lee sin ser alumno de la materia: el botón para inscribirse y qué gana. */
export function InscribirseAlFinal({ l, inscribir, ocupada }: { l: LeccionVista; inscribir: () => void; ocupada: boolean }) {
  const materia = `/academia/materia/${l.materia.id}`;
  const boton = !l.conSesion ? (
    <a href={registroUrl(enlaceInscripcion(materia))} className="campus-cta" data-testid="leccion-inscribirme-gratis"><span>Inscribirme gratis para seguir</span> <ArrowRight aria-hidden /></a>
  ) : !l.matriculado ? (
    <Link href={enlaceInscripcion(materia)} className="campus-cta" data-testid="leccion-inscribirme-academia"><span>Inscribirme en la academia</span> <ArrowRight aria-hidden /></Link>
  ) : (
    <button type="button" className="campus-cta" onClick={inscribir} disabled={ocupada} data-testid="leccion-inscribirme-materia"><span>{ocupada ? "Inscribiendo…" : "Inscribirme en esta materia"}</span> <ArrowRight aria-hidden /></button>
  );
  return (
    <section className="sa-tarjeta sa-luego le-inscribir" aria-labelledby="inscribir-titulo">
      <h2 id="inscribir-titulo">{l.conSesion && l.matriculado ? "Guarda esta lección en tu avance" : "Sigue con toda la materia"}</h2>
      <p>{l.conSesion ? "Al inscribirte la completas y se abren las demás. Tu repaso no se pierde." : "Es gratis: guardas tu avance, practicas cada lección y recibes tu certificado."}</p>
      {boton}
      {!l.conSesion && <a href={loginUrl()} className="mt-ya le-ya">Ya tengo cuenta: entrar</a>}
    </section>
  );
}

/** De esta lección a la de antes y a la que sigue (que sin inscripción está cerrada). */
export function Vecinas({ l }: { l: LeccionVista }) {
  const sigue = l.siguiente && (l.docente || (l.matriculado && l.inscrita)) ? l.siguiente : null;
  if (!l.anterior && !sigue) return null;
  return (
    <nav className="mt-plan" aria-label="Las lecciones de la materia" data-testid="leccion-vecinas">
      {l.anterior && (
        <Link href={`/academia/leccion/${l.anterior}`}>
          <small><ArrowLeft aria-hidden /> <span>Lección anterior</span></small>
          <span>{l.vecinas.anterior}</span>
        </Link>
      )}
      {sigue && (
        <Link href={`/academia/leccion/${sigue}`} data-lado="sigue">
          <small><span>Lección siguiente</span> <ArrowRight aria-hidden /></small>
          <span>{l.vecinas.siguiente}</span>
        </Link>
      )}
    </nav>
  );
}

/** Los botones de la portada: volver a lo que quedó a medias. */
export function AccionesPortada({ l, enRepaso, seguir }: { l: LeccionVista; /** Ya respondió alguna del repaso y le faltan otras. */ enRepaso: boolean; /** Lleva hasta donde quedó la lectura. */ seguir: (() => void) | null }) {
  if (l.progreso?.completada) {
    return <button type="button" className="sa-boton" data-tono="vidrio" onClick={() => bajarA("lo-que-sigue")} data-testid="portada-lo-que-sigue"><span>Ver lo que sigue</span> <ArrowDown aria-hidden /></button>;
  }
  if (enRepaso) {
    return <button type="button" className="campus-cta" onClick={() => bajarA("repaso")} data-testid="portada-repaso"><span>Seguir con el repaso</span> <ArrowDown aria-hidden /></button>;
  }
  if (!seguir) return null;
  return <button type="button" className="campus-cta" onClick={seguir} data-testid="seguir-donde-ibas"><span>Seguir donde ibas</span> <ArrowDown aria-hidden /></button>;
}

/** La página que no se puede abrir: por qué, y a dónde ir. */
export function PaginaCerrada({ ante, titulo, mensaje, volver, nivel = null, children, testId }: {
  ante?: ReactNode; titulo: string; mensaje: string; volver: { a: string; texto: string }; nivel?: number | null; children?: ReactNode; testId?: string;
}) {
  return (
    <Layout>
      <div className="sa campus-pagina mx-auto max-w-xl px-4 pb-20 pt-6" data-nivel={tonoDe({ nivel })} data-testid={testId}>
        <Volver a={volver.a} texto={volver.texto} />
        <div className="sa-tarjeta le-cerrada">
          <i aria-hidden><Lock /></i>
          {ante && <p className="le-cerrada-ante">{ante}</p>}
          <h1>{titulo}</h1>
          <p>{mensaje}</p>
          {children}
        </div>
      </div>
    </Layout>
  );
}

/** La lección que todavía no se abre (sin cuenta o sin inscripción): cuál es, y el botón que lo resuelve ahí mismo. */
export function LeccionEnEsperaDe({ l, falta }: { l: LeccionEnEspera; falta: "cuenta" | "academia" | "materia" }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [ocupada, setOcupada] = useState(false);
  const materia = `/academia/materia/${l.materiaId}`;
  const inscribir = async () => {
    setOcupada(true);
    try {
      await inscribirmeEnMateria(l.materiaId);
      toast({ title: `Te inscribiste en «${l.materia}»`, description: "Ya puedes leer la lección." });
      await qc.invalidateQueries({ queryKey: ["academia"] });
    } catch (e: any) {
      toast({ title: "No se pudo inscribir", description: e.message, variant: "destructive" });
      setOcupada(false);
    }
  };
  return (
    <PaginaCerrada
      ante={<><span>{`Lección ${l.n} de ${l.de}`}</span> · <span>{l.materia}</span></>}
      titulo={l.titulo}
      mensaje={
        l.requisitos.length
          ? `Para leerla te falta ${l.requisitos.join(" y ")}.`
          : falta === "materia"
            ? "Inscríbete en la materia para leerla: es gratis y se guarda tu avance."
            : falta === "academia"
              ? "Para leerla, inscríbete en la academia: es gratis y toma unos 2 minutos."
              : "Crea tu cuenta gratis para leerla: guardas tu avance y sigues con las demás."
      }
      volver={{ a: materia, texto: l.materia }}
      nivel={l.nivel}
      testId="leccion-cerrada"
    >
      {falta === "cuenta" ? (
        <>
          <a href={registroUrl(enlaceInscripcion(materia))} className="campus-cta" data-testid="leccion-inscribirme-gratis"><span>Crear mi cuenta gratis</span> <ArrowRight aria-hidden /></a>
          <a href={loginUrl()} className="mt-ya le-ya">Ya tengo cuenta: entrar</a>
        </>
      ) : falta === "academia" ? (
        <Link href={enlaceInscripcion(materia)} className="campus-cta" data-testid="leccion-inscribirme-academia"><span>Inscribirme en la academia</span> <ArrowRight aria-hidden /></Link>
      ) : l.requisitos.length ? (
        <Link href={`/academia/nivel/${l.nivelQueFalta}`} className="campus-cta" data-testid="leccion-lo-que-falta"><span>Ver lo que me falta</span> <ArrowRight aria-hidden /></Link>
      ) : (
        <button type="button" className="campus-cta" onClick={() => void inscribir()} disabled={ocupada} data-testid="leccion-inscribirme-materia"><span>{ocupada ? "Inscribiendo…" : "Inscribirme en esta materia"}</span> <ArrowRight aria-hidden /></button>
      )}
      <div className="mt-hacer-dos">
        <Link href={materia} className="sa-boton" data-tono="suave" data-testid="leccion-ir-materia"><span>Ver la materia</span></Link>
        {l.abierta && <Link href={`/academia/leccion/${l.abierta}`} className="sa-boton" data-tono="suave"><span>Leer la primera</span></Link>}
      </div>
    </PaginaCerrada>
  );
}
