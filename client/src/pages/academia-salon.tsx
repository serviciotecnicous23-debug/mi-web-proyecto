// Mi salón (/academia/salon): la casa del alumno inscrito en la academia. Lo pidió Luis (15-nov): «su salón… su
// espacio con diferentes recursos»; se rehízo el 13-dic-2026 y otra vez el 22-dic-2026: «que las materias estén a la
// vista, que cuando entre alguien nuevo sepa de una vez dónde inscribirse… y al que ya tiene la continuación, ese resumen
// claro entre las materias y la información que lleva». De arriba abajo: quién soy, el menú, la materia que toca con su
// botón dorado, mis materias (el nivel con cada una), y después el camino, el tutor, los logros y las herramientas.
// Los personajes solo guían (qué hacer ahora y el recorrido). Casi todo sale de lo que la academia ya sabe; el tiempo de
// estudio se guarda en server/academia-salon.ts. El plan está en docs/academia-rediseno.md.
import { IconoCampus, claveCampus } from "@/components/academia/iconos-campus";
import { GuiaCampus, PatioAcademia } from "@/components/academia/campus";
import { companeroActivo } from "@/components/practicas/companero";
import { useCompanero } from "@/components/academia/actor";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight, Award, BookOpen, BookOpenCheck, Brain, CalendarCheck2, CheckCircle2, ChevronDown, ChevronRight, Compass, FileText, Flame,
  GraduationCap, Highlighter, IdCard, Layers, Library, ListChecks, NotebookPen, ScrollText, Search, Timer, Trophy, Users,
} from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { loginUrl } from "@/lib/login-redirect";
import { PRACTICAS } from "@shared/practicas";
import type { AcademiaEstado } from "@shared/academia-base";
import type { Aspecto } from "@shared/academia-personaje";
import {
  cambiarMetaEstudio, sumarEstudio, useAcademiaEstado, useActividades, useCarne, useCertificados, useDiagnostico, useEspecialidad, useEstudio, useRepasoDelDia,
  useRepasoVersiculos,
} from "@/components/academia/api";
import { TarjetaAcompanados } from "@/components/academia/mentores";
import { BarraAvance, Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { MisAsignacionesPortada } from "@/components/academia/asignaciones";
import { TarjetaMisLogros } from "@/components/academia/logros";
import { FotoPersonaje } from "@/components/academia/personaje2d";
import { MenuAcademia } from "@/components/academia/menu-academia";
import { MapaDeNiveles, nivelActual } from "@/components/academia/salon/mapa-niveles";
import { MateriaPrincipal } from "@/components/academia/salon/materia-principal";
import { MisMaterias } from "@/components/academia/salon/mis-materias";
import { useResumenDelDia } from "@/components/practicas/api";
import { TarjetaTutor } from "@/components/practicas/tutor";
import { Temporizador, temporizadorEnMarcha } from "@/components/academia/salon/temporizador";
import { SemanaEstudio } from "@/components/academia/salon/semana";
import { useCuaderno, useResaltados } from "@/components/cuaderno/api";
import { EmblemaAcademia } from "@/components/academia/emblema";
import { BotonMensajes, CarteleraSalon } from "@/components/academia/cartelera";
import { AnilloFuego, Contador, FichaIcono } from "@/components/academia/vivo";

type Icono = React.ComponentType<{ className?: string }>;

const iniciales = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

/** Cada bloque entra suave, uno tras otro (quieto si el teléfono pide menos movimiento). */
function Bloque({ i, children, className = "" }: { i: number; children: React.ReactNode; className?: string }) {
  const quieto = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={quieto ? false : { opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 26, mass: 0.9, delay: quieto ? 0 : Math.min(i, 8) * 0.06 }}
    >
      {children}
    </motion.div>
  );
}

/** El título de cada parte del salón, con un enlace a la derecha. */
function Titulo({ id, texto, icono: I, accion }: { id: string; texto: string; icono: Icono; accion?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-2.5">
      <h2 id={id} tabIndex={-1} className="font-display text-xl font-bold flex items-center gap-2.5">
        <FichaIcono icono={I} tam="sm" fuerte /> {texto}
      </h2>
      {accion}
    </div>
  );
}

function EnlaceTitulo({ href, children, testId }: { href: string; children: React.ReactNode; testId?: string }) {
  return (
    <Link href={href} className="text-sm font-medium text-ac-pri-texto inline-flex items-center gap-0.5 hover:underline shrink-0 py-3 -my-3" data-testid={testId}>
      {children} <ChevronRight className="w-4 h-4" />
    </Link>
  );
}

/** Un aviso con algo que espera una respuesta: todo el renglón se toca (cómodo en el teléfono). */
function Aviso({ href, icono: I, children, testId }: { href: string; icono: Icono; children: React.ReactNode; testId?: string }) {
  return (
    <li>
      <Link href={href} className="campus-tarea flex items-center gap-3 py-2.5 min-h-[44px] group" data-testid={testId}>
        {claveCampus(href) ? <IconoCampus tipo={claveCampus(href)}/> : <FichaIcono icono={I} tam="sm" fuerte/>}
        <span className="flex-1 min-w-0 text-sm leading-snug font-medium group-hover:underline">{children}</span>
        <span className="campus-ir" aria-hidden><ChevronRight size={18} strokeWidth={3}/></span>
      </Link>
    </li>
  );
}

// ---------------------------------------------------------------- los avisos (solo si hay algo que responder)

/** El trabajo final de una especialidad con sus cinco materias aprobadas, si ya se puede entregar y no se entregó. */
function AvisoTrabajoFinal({ id }: { id: string }) {
  const q = useEspecialidad(id);
  const d = q.data;
  const t = d?.trabajo;
  if (!d || !t || d.certificado || t.cerrado || t.falta.length || t.entregas > 0) return null;
  return (
    <Aviso href={`/academia/especialidad/${id}#trabajo-final`} icono={Award} testId="salon-trabajo-final">
      El trabajo final de «{d.nombre}» está listo
    </Aviso>
  );
}

const fechaLarga = (aaaammdd: string) => new Date(`${aaaammdd}T12:00:00`).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });

/** Las actividades del nivel en curso: las devueltas, para corregirlas, y la defensa del proyecto, si ya tiene fecha. */
function AvisosDelNivel({ nivel }: { nivel: number }) {
  const q = useActividades(nivel);
  const a = q.data;
  if (!a) return null;
  const devueltas = [a.evangelismo, a.ensenanza, a.consolidacion, a.sermon, a.proyecto].reduce((s, c) => s + (c?.devueltas ?? 0), 0);
  const defensa = a.proyecto?.defensa ?? null;
  if (!devueltas && !defensa) return null;
  return (
    <>
      {devueltas > 0 && (
        <Aviso href={`/academia/nivel/${nivel}`} icono={ListChecks} testId="salon-actividad-devuelta">
          {devueltas === 1 ? "Una actividad del nivel volvió para que la corrijas" : `${devueltas} actividades del nivel volvieron para que las corrijas`}
        </Aviso>
      )}
      {defensa && (
        <Aviso href={`/academia/nivel/${nivel}`} icono={CalendarCheck2} testId="salon-defensa">
          La defensa de tu proyecto: {fechaLarga(defensa.fecha)} a las {defensa.hora}
        </Aviso>
      )}
    </>
  );
}

// ---------------------------------------------------------------- mi camino

function MiCamino({ e }: { e: AcademiaEstado }) {
  const actual = nivelActual(e);
  const aprobadasActual = actual ? actual.materias.filter((m) => m.estado === "aprobada").length : 0;
  // las especialidades que ya empezó
  const especialidades = e.especialidades.filter((x) => x.materias.some((m) => m.estado === "en-curso" || m.estado === "aprobada"));
  return (
    <section className="glass-card p-4" aria-label="Los cinco niveles" data-testid="salon-camino">
      <ol className="flex items-center">
        {e.niveles.map((n, i) => {
          const hecho = !!n.cierre?.completado;
          const esActual = n.n === actual?.n;
          return (
            <li key={n.n} className={`flex items-center ${i < e.niveles.length - 1 ? "flex-1" : ""}`}>
              <Link
                href={`/academia/nivel/${n.n}`}
                aria-label={`Nivel ${n.n}: ${n.nombre}`}
                aria-current={esActual ? "step" : undefined}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-display font-bold shrink-0 transition active:scale-95 ${
                  hecho
                    ? "bg-[linear-gradient(135deg,#9161da,#6537b3)] text-white"
                    : esActual
                      ? "border-2 border-ac-pri bg-ac-pri-suave text-ac-pri-texto"
                      : "border border-border text-muted-foreground"
                }`}
              >
                {hecho ? <CheckCircle2 className="w-5 h-5" /> : n.n}
              </Link>
              {i < e.niveles.length - 1 && <span className={`flex-1 h-0.5 mx-1 rounded-full ${hecho ? "bg-ac-pri" : "bg-border"}`} aria-hidden />}
            </li>
          );
        })}
      </ol>
      {actual && (
        <p className="mt-3 text-sm font-semibold" data-testid="salon-mi-nivel">
          {`Vas en el Nivel ${actual.n} · ${aprobadasActual} de ${actual.materias.length} materias aprobadas`}
        </p>
      )}
      {/* (16-dic) los demás niveles, plegados con sus materias; los cerrados dicen qué piden */}
      <MapaDeNiveles niveles={e.niveles} actual={actual?.n ?? null} />
      {especialidades.map((x) => {
        const aprobadas = x.materias.filter((m) => m.estado === "aprobada").length;
        return (
          <Link key={x.id} href={`/academia/especialidad/${x.id}`} className="mt-2 pt-2 border-t border-border/60 flex items-center gap-3 group">
            <Layers className="w-4 h-4 text-ac-pri-texto shrink-0" />
            <span className="flex-1 min-w-0">
              <span className="block text-sm font-semibold group-hover:underline truncate">{x.nombre}</span>
              <span className="block text-xs text-muted-foreground">
                {aprobadas} de {x.materias.length} materias aprobadas
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
          </Link>
        );
      })}
      <Link href="/academia/catalogo?ver=especialidades" className="mt-2 inline-flex items-center gap-1.5 min-h-11 text-sm font-semibold text-ac-pri-texto hover:underline" data-testid="salon-especialidades">
        <Layers className="w-4 h-4" /> {`Ver las ${e.especialidades.length} especialidades`}
      </Link>
    </section>
  );
}

// ---------------------------------------------------------------- las herramientas, el tiempo de estudio y el cuaderno

/** Una herramienta en la cuadrícula: el ícono, su nombre y, si tiene algo para hoy, cuántos. */
function Herramienta({ href, icono: I, titulo, aviso }: { href: string; icono: Icono; titulo: string; aviso?: number }) {
  return (
    <Link
      href={href}
      className="group relative flex flex-col items-center gap-1.5 rounded-2xl border border-border/70 bg-gradient-to-b from-card to-card/50 px-1.5 pt-3 pb-2.5 text-center shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-ac-pri/60 hover:shadow-[0_10px_24px_-14px_rgba(234,88,12,0.55)] active:translate-y-0 active:scale-[0.97]"
      data-testid="salon-herramienta"
    >
      {claveCampus(href) ? <IconoCampus tipo={claveCampus(href)}/> : <FichaIcono icono={I} tam="lg"/>}
      <span className="campus-etiqueta">{titulo}</span><ChevronRight aria-hidden className="campus-flecha" size={16}/>
      {!!aviso && aviso > 0 && (
        <span className="absolute top-1.5 right-1.5 min-w-5 h-5 rounded-full bg-[#de431d] px-1 text-[11px] font-bold text-white flex items-center justify-center" aria-label={`${aviso} para hoy`}>
          {aviso > 9 ? "9+" : aviso}
        </span>
      )}
    </Link>
  );
}

/** El temporizador y la semana, plegados en una fila (se abre al tocarla; si hay una sesión corriendo, abierto). */
function SesionDeEstudio({ inscrito }: { inscrito: boolean }) {
  const qc = useQueryClient();
  const { toast } = useToast();
  const estudio = useEstudio(inscrito);
  const [abierta, setAbierta] = useState(temporizadorEnMarcha);
  const alSumar = async (minutos: number) => {
    const r = await sumarEstudio(minutos);
    qc.setQueryData(["academia", "estudio"], r);
  };
  const alCambiarMeta = async (meta: number) => {
    try {
      const r = await cambiarMetaEstudio(meta);
      qc.setQueryData(["academia", "estudio"], r);
    } catch (err: any) {
      toast({ title: "No se pudo cambiar la meta", description: err?.message, variant: "destructive" });
    }
  };
  const e = estudio.data;
  return (
    <section className="glass-card" data-testid="salon-sesion">
      <button type="button" onClick={() => setAbierta((a) => !a)} aria-expanded={abierta} className="w-full flex items-center gap-3 p-4 text-left" data-testid="salon-sesion-abrir">
        <FichaIcono icono={Timer} tam="lg" />
        <span className="flex-1 min-w-0">
          <span className="block font-semibold">Tu tiempo de estudio</span>
          <span className="block text-xs text-muted-foreground">{e ? `Hoy ${e.hoy} min · ${e.totalSemana} de ${e.meta} esta semana` : "Se cuenta solo mientras estudias"}</span>
        </span>
        <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${abierta ? "rotate-180" : ""}`} />
      </button>
      {e && !abierta && (
        <div className="px-4 pb-4 -mt-1">
          <BarraAvance valor={Math.min(e.totalSemana, e.meta)} de={e.meta} />
          <p className="text-[11px] text-muted-foreground mt-1.5">Se cuenta solo mientras lees, practicas, repasas o das un examen.</p>
        </div>
      )}
      {/* (plegado se esconde sin desmontarse: el reloj de enfoque sigue contando) */}
      <div hidden={!abierta} className="px-4 pb-4">
        {e && <SemanaEstudio e={e} alCambiarMeta={alCambiarMeta} />}
        {/* (13-dic) el tiempo se cuenta solo; el reloj de enfoque queda para estudiar fuera de la pantalla */}
        <div className={e ? "mt-5 pt-4 border-t border-border/60" : ""}>
          <p className="font-semibold text-sm">Reloj de enfoque</p>
          <p className="text-xs text-muted-foreground mt-0.5 mb-3">
            Para estudiar fuera de la pantalla, con un libro o la Biblia impresa: al terminar se suman tus minutos. Mientras corre, el conteo automático espera para no contar dos veces.
          </p>
          <Temporizador alSumar={alSumar} />
        </div>
      </div>
    </section>
  );
}

function MiCuaderno() {
  const [, setLocation] = useLocation();
  const notas = useCuaderno({ vista: "todas" });
  const res = useResaltados();
  // una nota en blanco, con su título y su texto: se crea con lo primero que se escribe (sin plantillas ni preguntas)
  const nueva = () => setLocation("/academia/cuaderno?nueva=1");
  const lista = (notas.data?.notas ?? []).slice(0, 3);
  return (
    <section className="glass-card p-4" data-testid="salon-mi-cuaderno">
      <div className="flex items-center justify-between gap-2 mb-2">
        <h3 id="salon-cuaderno" tabIndex={-1} className="font-semibold flex items-center gap-2.5">
          <FichaIcono icono={NotebookPen} tam="sm" /> Mi cuaderno
        </h3>
        <EnlaceTitulo href="/academia/cuaderno">Abrir</EnlaceTitulo>
      </div>
      {lista.length ? (
        <ul className="divide-y divide-border/60" data-testid="salon-cuaderno">
          {lista.map((n) => (
            <li key={n.id}>
              <Link href={`/academia/cuaderno?nota=${n.id}`} className="block py-2 hover:bg-muted/40 rounded-md -mx-1 px-1">
                <span className="font-medium text-sm block truncate">{n.titulo || "Sin título"}</span>
                {n.extracto && <span className="text-xs text-muted-foreground line-clamp-1">{n.extracto}</span>}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Toma apuntes de tus clases, resalta las lecciones y guarda lo que Dios te habla. Se guarda solo y lo ves en todos tus equipos.</p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm" className="fire-btn-primary" onClick={nueva} data-testid="salon-nueva-nota">
          <NotebookPen className="w-4 h-4 mr-1.5" /> Notas de clase
        </Button>
        {!!res.data?.length && (
          <Link href="/academia/cuaderno" className="text-xs text-muted-foreground inline-flex items-center gap-1 hover:underline">
            <Highlighter className="w-3.5 h-3.5" /> {res.data.length} {res.data.length === 1 ? "resaltado" : "resaltados"}
          </Link>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- la página

export default function AcademiaSalon() {
  const companeroSalon = useCompanero();
  const [conCompaneroSalon] = useState(companeroActivo);
  const q = useAcademiaEstado();
  useTituloAcademia("Mi salón");
  const e = q.data;
  const inscrito = !!e?.matricula && !!e?.ficha;
  const carne = useCarne(inscrito);
  const estudio = useEstudio(inscrito);
  const versos = useRepasoVersiculos(inscrito);
  const repasoDia = useRepasoDelDia(inscrito);
  const practicaDia = useResumenDelDia(inscrito);
  const diag = useDiagnostico(inscrito);
  const docs = useCertificados(inscrito);
  const { data: datosAspecto } = useQuery<{ aspecto: Aspecto | null } | null>({ queryKey: ["/api/academia/aspecto"], staleTime: 5 * 60_000, enabled: inscrito });
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!e) return <Cargando />;
  if (!e.conSesion || !inscrito) {
    return (
      <Layout>
        <div className="campus-acceso max-w-xl mx-auto px-4 py-20 text-center">
          <PatioAcademia entrada/>
          <h1 className="font-display text-2xl font-bold mt-4">Tu salón de la academia</h1>
          <p className="text-muted-foreground mt-2 mb-6">
            {e.conSesion
              ? "Tu salón se abre al inscribirte: ahí tienes lo que sigue, tus materias con sus notas, tu cuaderno, tu tiempo de estudio y tus documentos."
              : "Entra con tu cuenta para abrir tu salón."}
          </p>
          {e.conSesion ? (
            <Link href={enlaceInscripcion("/academia/salon")}>
              <Button className="fire-btn-primary h-12 px-7">Inscribirme en la academia</Button>
            </Link>
          ) : (
            <a href={loginUrl("/academia/salon")}>
              <Button className="fire-btn-primary h-12 px-7">Entrar</Button>
            </a>
          )}
          <p className="mt-6">
            <Link href="/academia?portada=1" className="text-sm text-muted-foreground hover:underline">
              Conocer la academia
            </Link>
          </p>
        </div>
      </Layout>
    );
  }

  // las especialidades con sus cinco materias aprobadas (su trabajo final) y el nivel en curso (sus actividades)
  const especialidadesListas = e.especialidades.filter((x) => x.materias.length > 0 && x.materias.every((m) => m.estado === "aprobada")).map((x) => x.id);
  const nivelEnCurso = e.niveles.find((n) => n.cierre && !n.cierre.completado && n.materias.some((m) => m.estado !== "en-preparacion"))?.n ?? null;
  const nombre = carne.data?.nombre ?? "";
  const primerNombre = nombre.split(/\s+/)[0] ?? "";
  const pendientesVersos = versos.data?.pendientes ?? 0;
  const pendientesRepaso = Math.min(repasoDia.data?.pendientes ?? 0, 10);
  const pendientesPractica = Math.min(practicaDia.data?.pendientes ?? 0, PRACTICAS.porDia);
  const aspecto = datosAspecto?.aspecto ?? null;
  const lecciones = e.alumno?.leccionesHechas ?? 0;
  const racha = e.alumno?.racha ?? 0;
  const cifras: { icono: Icono; valor: string; texto: string; vivo?: boolean }[] = [
    { icono: Flame, valor: String(racha), texto: racha === 1 ? "día seguido" : "días seguidos", vivo: racha > 0 },
    { icono: BookOpenCheck, valor: String(lecciones), texto: lecciones === 1 ? "lección" : "lecciones" },
    { icono: Timer, valor: estudio.data ? `${estudio.data.totalSemana}′` : "—", texto: "esta semana" },
  ];
  // recién llegado: sin lecciones terminadas ni materias aprobadas. Ve primero qué hacer; los números y los premios, después
  const recien = !lecciones && !e.alumno?.materiasAprobadas;
  const animal = conCompaneroSalon ? companeroSalon : "leon";

  return (
    <Layout>
      {/* El orden lo pidió Luis (22-dic-2026): lo primero es la materia que toca, con su botón, y enseguida las materias
          del nivel con su resumen y dónde inscribirse. En la primera pantalla del teléfono cabe el botón dorado: nada
          grande (dibujos, avisos largos) va antes. Lo vigila server/academia-orden-paginas.test.ts. */}
      <div className="campus-salon max-w-5xl mx-auto px-4 pt-4 pb-16" data-testid="salon">
        <Bloque i={0} className="campus-saludo">
          {/* quién soy en la academia, en poco espacio */}
          <header className="relative overflow-hidden text-white" data-testid="salon-encabezado">
            <EmblemaAcademia animado className="absolute -right-3 -bottom-5 w-24 h-24 opacity-[0.18] pointer-events-none" />
            <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2.5">
              <Link href={aspecto ? "/academia/logros" : "/academia/personaje"} className="shrink-0 rounded-full" aria-label={aspecto ? "Mis logros y mi personaje" : "Crear mi personaje"}>
                <AnilloFuego>
                  {aspecto ? (
                    <FotoPersonaje aspecto={aspecto} nombre={nombre} tam={46} />
                  ) : carne.data?.foto ? (
                    <img src={carne.data.foto} alt="" className="w-[46px] h-[46px] rounded-full object-cover" />
                  ) : (
                    <span className="w-[46px] h-[46px] rounded-full bg-[#3a2a5c] flex items-center justify-center font-bold text-base text-[#f1e8ff]">{iniciales(nombre || "A")}</span>
                  )}
                </AnilloFuego>
              </Link>
              <div className="flex-1 min-w-0">
                <h1 tabIndex={-1} data-guia-foco className="font-ac-titulo text-xl md:text-2xl font-extrabold leading-tight truncate">{primerNombre ? `Hola, ${primerNombre}` : "Mi salón"}</h1>
                <p className="text-orange-100/90 text-xs leading-snug mt-0.5 line-clamp-2">
                  {e.matricula!.estatus.texto}
                  {e.matricula!.estatus.honores ? " · Cuadro de honor" : ""}
                </p>
              </div>
              <BotonMensajes />
              {!recien && (
                <ul className="basis-full grid grid-cols-3 gap-2 md:basis-auto" data-testid="salon-cifras">
                  {cifras.map((c) => (
                    <li key={c.texto}>
                      <c.icono className={`w-4 h-4 text-orange-300 shrink-0 ${c.vivo ? "av-titila" : ""}`} />
                      <span className="font-extrabold tabular-nums"><Contador texto={c.valor} /></span>
                      <span className="truncate text-orange-100/85">{c.texto}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {e.alumno?.graciaHoy && (
              <p className="relative mt-2.5 text-xs font-semibold text-amber-200" data-testid="salon-gracia">
                Ayer no estudiaste: hoy tienes tu día de gracia. Estudia hoy y tu racha sigue.
              </p>
            )}
          </header>
        </Bloque>

        {/* el menú: lo mismo, en el mismo orden, en cada página principal de la academia */}
        <MenuAcademia actual="salon" practicar={pendientesPractica} className="mt-3" />

        {/* (13-dic) la cartelera: el anuncio más nuevo en un renglón y el aviso de los mensajes sin leer */}
        <CarteleraSalon />

        {/* la materia que toca, con su botón */}
        <Bloque i={1}>
          <MateriaPrincipal e={e} />
        </Bloque>

        {/* lo que espera una respuesta suya: el trabajo final, una actividad devuelta, la fecha de su defensa */}
        <ul className="mt-3 grid grid-cols-1 gap-2.5 empty:hidden" data-testid="salon-avisos">
          {especialidadesListas.map((id) => (
            <AvisoTrabajoFinal key={id} id={id} />
          ))}
          {nivelEnCurso && nivelEnCurso > 1 ? <AvisosDelNivel nivel={nivelEnCurso} /> : null}
        </ul>

        {/* (22-dic) el recorrido: a quien acaba de llegar se le abre solo una vez; a los demás se les ofrece */}
        <GuiaCampus lugar="salon" animal={animal} sola={recien} />

        {/* mis materias: el nivel con cada una, su resumen y dónde inscribirse */}
        <Bloque i={2}>
          <section className="mt-7" aria-labelledby="salon-materias">
            <Titulo
              id="salon-materias"
              texto="Mis materias"
              icono={GraduationCap}
              accion={
                <EnlaceTitulo href="/academia/expediente" testId="salon-ver-notas">
                  Mis notas
                </EnlaceTitulo>
              }
            />
            <MisMaterias e={e} diagnostico={!!diag.data && !diag.data.ultimo} />
          </section>
        </Bloque>

        {/* mi camino: los demás niveles y las especialidades */}
        <Bloque i={3}>
          <section className="mt-7" aria-labelledby="salon-camino-titulo">
            <Titulo id="salon-camino-titulo" texto="Mi camino" icono={Compass} accion={<EnlaceTitulo href="/academia/catalogo">Catálogo</EnlaceTitulo>} />
            <MiCamino e={e} />
          </section>
        </Bloque>

        {/* (17-dic) el tutor: lo que se le pasó en las prácticas, para repasarlo con él (no es obligatorio) */}
        <Bloque i={4}>
          <TarjetaTutor activo={inscrito && !recien} className="mt-7" />
        </Bloque>

        {/* mi personaje y mis logros (la invitación a crear el personaje espera a la primera lección terminada) */}
        <Bloque i={5}>
          <TarjetaMisLogros activo={inscrito} className="mt-6" />
        </Bloque>

        {/* las asignaciones de los cursos de la Escuela (si tiene) y a quién acompaña como mentor (si acompaña a alguien) */}
        <div className="mt-2">
          <MisAsignacionesPortada activo />
        </div>
        <div className="-mx-4">
          <TarjetaAcompanados activo={inscrito} />
        </div>

        {/* mis herramientas */}
        <Bloque i={6}>
          <section className="mt-6 campus-recursos" aria-labelledby="salon-herramientas">
            <Titulo id="salon-herramientas" texto="Mis herramientas" icono={Library} />
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
              <Herramienta href="/academia/practicar" icono={Flame} titulo="Practicar" aviso={pendientesPractica} />
              <Herramienta href="/academia/repaso-del-dia" icono={Brain} titulo="Repaso del día" aviso={pendientesRepaso} />
              <Herramienta href="/academia/repaso" icono={BookOpen} titulo="Mis versículos" aviso={pendientesVersos} />
              <Herramienta href="/academia/cuaderno" icono={NotebookPen} titulo="Mi cuaderno" />
              <Herramienta href="/academia/expediente" icono={FileText} titulo="Mis notas" />
              <Herramienta href="/academia/carne" icono={IdCard} titulo="Mi carné" />
              <Herramienta href="/biblioteca" icono={Library} titulo="La Biblia" />
              <Herramienta href="/academia/recursos" icono={BookOpenCheck} titulo="Recursos" />
              <Herramienta href="/academia/catalogo" icono={Search} titulo="Catálogo" />
              <Herramienta href="/academia/cuadro-de-honor" icono={Trophy} titulo="Cuadro de honor" />
              <Herramienta href="/capacitaciones" icono={Users} titulo="Clases en vivo" />
              <Herramienta href="/academia/reglamento" icono={ScrollText} titulo="Reglamento" />
            </div>
          </section>
        </Bloque>

        {/* el tiempo de estudio y el cuaderno */}
        <Bloque i={7}>
          <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-2 items-start">
            <SesionDeEstudio inscrito={inscrito} />
            <MiCuaderno />
          </div>
        </Bloque>

        {!!docs.data?.length && (
          <section className="mt-6" aria-labelledby="salon-certificados">
            <Titulo id="salon-certificados" texto="Mis certificados" icono={Award} />
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {docs.data.slice(0, 6).map((d) => (
                <li key={d.codigo}>
                  <Link href={`/academia/certificado/${d.codigo}`} className="glass-card p-3 flex items-center gap-2 hover:border-ac-pri transition" data-testid="certificado-enlace">
                    {d.tipo === "nivel" ? <GraduationCap className="w-5 h-5 text-ac-pri-texto" /> : d.tipo === "especialidad" ? <Layers className="w-5 h-5 text-ac-pri-texto" /> : <Award className="w-5 h-5 text-ac-pri-texto" />}
                    <span className="text-sm font-medium flex-1 min-w-0 truncate">{d.titulo}</span>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* lo demás */}
        <nav aria-label="Más de la academia" className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <Link href="/academia/diagnostico" className="inline-flex items-center gap-1.5 hover:underline">
            <Compass className="w-4 h-4" /> Prueba diagnóstica
          </Link>
          <Link href="/academia/inscripcion" className="inline-flex items-center gap-1.5 hover:underline" data-testid="salon-mi-inscripcion">
            <IdCard className="w-4 h-4" /> Mi inscripción
          </Link>
          <Link href="/academia?portada=1" className="inline-flex items-center gap-1.5 hover:underline" data-testid="salon-portada">
            <GraduationCap className="w-4 h-4" /> La portada de la academia
          </Link>
          <GuiaCampus lugar="salon" enlace animal={animal} />
        </nav>
      </div>
    </Layout>
  );
}
