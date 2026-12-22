import {IconoCampus, claveCampus} from "@/components/academia/iconos-campus";
import {GuiaCampus, AtajosSalon, PatioAcademia} from "@/components/academia/campus";
// Mi salón (/academia/salon): la casa del alumno inscrito en la academia. Lo pidió Luis (15-nov): «su salón… su
// espacio con diferentes recursos»; y se rehízo el 13-dic-2026 («que se vean las cosas claras como sus materias… las
// notas… bien diseñada y de una manera práctica»): es la única entrada del alumno (la portada /academia lo trae aquí),
// y de arriba abajo va lo que más se usa: seguir donde iba, lo de hoy, sus materias con su nota, su camino, las
// herramientas, el tiempo de estudio, el cuaderno y los certificados. Casi todo sale de lo que la academia ya sabe; el
// tiempo de estudio se guarda en server/academia-salon.ts. El plan del rediseño está en docs/academia-rediseno.md.
import { EscenaSalon } from "@/components/practicas/escena-actores";
import { companeroActivo } from "@/components/practicas/companero";
import { useCompanero } from "@/components/academia/actor";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight, Award, BookOpen, BookOpenCheck, Brain, CalendarCheck2, CheckCircle2, ChevronDown, ChevronRight, ClipboardList, Compass, FileText, Flame,
  GraduationCap, Highlighter, IdCard, Layers, Library, ListChecks, NotebookPen, PenLine, PlayCircle, ScrollText, Search, Timer, Trophy, Users,
} from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { loginUrl } from "@/lib/login-redirect";
import { PRACTICAS } from "@shared/practicas";
import type { AcademiaEstado, MateriaResumen } from "@shared/academia-base";
import type { Aspecto } from "@shared/academia-personaje";
import {
  cambiarMetaEstudio, sumarEstudio, useAcademiaEstado, useActividades, useCarne, useCertificados, useDiagnostico, useEspecialidad, useEstudio, useMateria, useRepasoDelDia,
  useRepasoVersiculos,
} from "@/components/academia/api";
import { TarjetaAcompanados } from "@/components/academia/mentores";
import { BarraAvance, Cargando, NotaMedalla, PantallaCerrada } from "@/components/academia/ui";
import { MisAsignacionesPortada } from "@/components/academia/asignaciones";
import { TarjetaMisLogros } from "@/components/academia/logros";
import { FotoPersonaje } from "@/components/academia/personaje2d";
import { PartesNota } from "@/components/academia/tu-nota";
import { PasoCorto, useRutaMateria } from "@/components/academia/ruta-materia";
import { MapaDeNiveles } from "@/components/academia/salon/mapa-niveles";
import { useResumenDelDia } from "@/components/practicas/api";
import { TarjetaTutor } from "@/components/practicas/tutor";
import { Temporizador, temporizadorEnMarcha } from "@/components/academia/salon/temporizador";
import { SemanaEstudio } from "@/components/academia/salon/semana";
import { useCuaderno, useResaltados } from "@/components/cuaderno/api";
import { EmblemaAcademia } from "@/components/academia/emblema";
import { BotonMensajes, CarteleraSalon } from "@/components/academia/cartelera";
import { AnilloFuego, Brasas, Contador, FichaIcono } from "@/components/academia/vivo";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import { Actor, ELENCO, maestroDe, puedeEnsenar } from "@/components/academia/actor";

type Icono = React.ComponentType<{ className?: string }>;
type Continuar = NonNullable<AcademiaEstado["continuar"]>;

const enlaceContinuar = (c: Continuar) => (c.nivel ? `/academia/nivel/${c.nivel}` : c.leccionId ? `/academia/leccion/${c.leccionId}` : `/academia/materia/${c.materiaId}`);
const textoContinuar = (c: Continuar, aprobadas: number) =>
  c.nivel
    ? c.titulo === "Lo que falta para cerrar el nivel"
      ? "Ver lo que falta"
      : `Cerrar el nivel: ${c.titulo.toLowerCase()}`
    : c.inscribirse
      ? aprobadas
        ? "Inscribirme en la siguiente materia"
        : "Inscribirme en mi primera materia"
      : c.leccionId
        ? `Continuar: lección ${c.n} de ${c.de}`
        : "Prepararme para el examen final"; // (13-dic) lleva a la materia: ahí «Tu nota» dice lo que falta antes del examen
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

/** Una fila de «Para hoy»: todo el renglón se toca (cómodo en el teléfono). */
function ItemHoy({ href, icono: I, children, testId, fuerte = true }: { href: string; icono: Icono; children: React.ReactNode; testId?: string; fuerte?: boolean }) {
  return (
    <li>
      <Link href={href} className="campus-tarea flex items-center gap-3 py-2.5 min-h-[44px] group" data-testid={testId}>
        {claveCampus(href) ? <IconoCampus tipo={claveCampus(href)}/> : <FichaIcono icono={I} tam="sm" fuerte/>}
        <span className={`flex-1 min-w-0 text-sm leading-snug group-hover:underline ${fuerte ? "font-medium" : "text-muted-foreground"}`}>{children}</span>
        <span className="campus-ir" aria-hidden><ChevronRight size={18} strokeWidth={3}/></span>
      </Link>
    </li>
  );
}

// ---------------------------------------------------------------- lo de hoy

/** Lo que una materia en curso tiene listo para hoy: una mini prueba, el escrito breve o el examen final. */
function PendientesMateria({ id }: { id: string }) {
  const q = useMateria(id);
  const d = q.data;
  if (!d) return null;
  const items: { href: string; texto: string; icono: Icono }[] = [];
  for (const m of d.minis) if (!m.falta.length && m.mejor == null && !m.cerrado) items.push({ href: `/academia/mini/${id}/${m.n}`, texto: `Mini prueba ${m.n} de «${d.materia.titulo}» lista`, icono: ListChecks });
  if (d.breve && !d.breve.falta.length && d.breve.entregas === 0) items.push({ href: `/academia/escrito/${id}`, texto: `El escrito breve de «${d.materia.titulo}»`, icono: PenLine });
  if (d.examen && !d.examen.falta.length && !d.examen.aprobado) items.push({ href: `/academia/examen/${id}`, texto: `El examen final de «${d.materia.titulo}» está listo`, icono: ClipboardList });
  if (!d.versiculo?.aprendido && d.materia.lecciones.every((l) => l.completada)) items.push({ href: `/academia/materia/${id}`, texto: `Aprender el versículo de «${d.materia.titulo}»`, icono: BookOpen });
  return (
    <>
      {items.map((x) => (
        <ItemHoy key={x.href + x.texto} href={x.href} icono={x.icono} testId="salon-pendiente">
          {x.texto}
        </ItemHoy>
      ))}
    </>
  );
}

/** El trabajo final de una especialidad con sus cinco materias aprobadas, si ya se puede entregar y no se entregó. */
function TrabajoFinalPendiente({ id }: { id: string }) {
  const q = useEspecialidad(id);
  const d = q.data;
  const t = d?.trabajo;
  if (!d || !t || d.certificado || t.cerrado || t.falta.length || t.entregas > 0) return null;
  return (
    <ItemHoy href={`/academia/especialidad/${id}#trabajo-final`} icono={Award} testId="salon-trabajo-final">
      El trabajo final de «{d.nombre}» está listo
    </ItemHoy>
  );
}

const fechaLarga = (aaaammdd: string) => new Date(`${aaaammdd}T12:00:00`).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });

/** Las actividades del nivel en curso: las devueltas, para corregirlas, y la defensa del proyecto, si ya tiene fecha. */
function ActividadesDeHoy({ nivel }: { nivel: number }) {
  const q = useActividades(nivel);
  const a = q.data;
  if (!a) return null;
  const devueltas = [a.evangelismo, a.ensenanza, a.consolidacion, a.sermon, a.proyecto].reduce((s, c) => s + (c?.devueltas ?? 0), 0);
  const defensa = a.proyecto?.defensa ?? null;
  if (!devueltas && !defensa) return null;
  return (
    <>
      {devueltas > 0 && (
        <ItemHoy href={`/academia/nivel/${nivel}`} icono={ListChecks} testId="salon-actividad-devuelta">
          {devueltas === 1 ? "Una actividad del nivel volvió para que la corrijas" : `${devueltas} actividades del nivel volvieron para que las corrijas`}
        </ItemHoy>
      )}
      {defensa && (
        <ItemHoy href={`/academia/nivel/${nivel}`} icono={CalendarCheck2} testId="salon-defensa">
          La defensa de tu proyecto: {fechaLarga(defensa.fecha)} a las {defensa.hora}
        </ItemHoy>
      )}
    </>
  );
}

// ---------------------------------------------------------------- mis materias

/** Una materia en curso: su avance, las partes de su nota y lo que sigue. */
function MateriaEnCurso({ id, resumen }: { id: string; resumen: MateriaResumen }) {
  const q = useMateria(id);
  const d = q.data;
  // (16-dic) lo que toca de verdad: la práctica que quedó, la lección, la práctica final (obligatoria), el versículo o el examen
  const ruta = useRutaMateria(id);
  const hechas = d ? d.materia.lecciones.filter((l) => l.completada).length : resumen.hechas;
  const total = d ? d.materia.lecciones.length : resumen.lecciones;
  const siguiente = d?.materia.lecciones.find((l) => !l.completada);
  const lugar = resumen.nivel ? `Nivel ${resumen.nivel}` : d?.lugar.especialidad?.nombre ?? "Especialidad";
  let paso: { href: string; texto: string; icono: Icono } | null = null;
  if (d) {
    if (siguiente) paso = { href: `/academia/leccion/${siguiente.id}`, texto: `Sigue: ${siguiente.titulo}`, icono: PlayCircle };
    else if (d.examen && !d.examen.falta.length && !d.examen.aprobado) paso = { href: `/academia/examen/${id}`, texto: "El examen final está listo", icono: ClipboardList };
    else paso = { href: `/academia/materia/${id}`, texto: "Lecciones terminadas: mira lo que falta", icono: CheckCircle2 };
  }
  return (
    // min-w-0: el «Sigue: …» largo se corta con «…» en vez de ensanchar la tarjeta (en el teléfono se salía unos 10 px)
    <div className="glass-card p-4 flex flex-col gap-2.5 min-w-0" data-testid={`salon-materia-${id}`}>
      <div className="flex items-start gap-3">
        {/* (18-dic) el maestro que la enseña */}
        <FotoMaestro materia={resumen} tam={40} className="mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground">{lugar}</p>
          <Link href={`/academia/materia/${id}`} className="font-semibold leading-snug hover:underline">
            {resumen.titulo}
          </Link>
        </div>
        <span className="rounded-full bg-ac-info-f text-ac-info-t px-2.5 py-0.5 text-xs font-semibold shrink-0">En curso</span>
      </div>
      <BarraAvance valor={hechas} de={total} etiqueta={`${hechas} de ${total} lecciones`} />
      {d ? <PartesNota d={d} /> : q.isLoading ? <div className="h-5 w-2/3 rounded-full bg-muted animate-pulse" /> : null}
      {ruta?.siguiente?.href ? (
        <PasoCorto ruta={ruta} leccion={siguiente?.titulo} />
      ) : paso ? (
        <Link href={paso.href} className="pt-3 pb-3 -mt-2.5 -mb-3 text-sm font-semibold inline-flex items-center gap-1.5 text-ac-pri-texto hover:underline" data-testid="salon-materia-sigue">
          <paso.icono className="w-4 h-4 shrink-0" /> <span className="truncate">{paso.texto}</span>
        </Link>
      ) : (
        <Link href={`/academia/materia/${id}`} className="campus-abrir mt-0.5 text-sm font-semibold inline-flex items-center gap-1.5 text-ac-pri-texto hover:underline">
          <GraduationCap className="w-4 h-4" /> Abrir la materia
        </Link>
      )}
    </div>
  );
}

/** Las materias aprobadas, plegadas: cada una con su nota. */
function Aprobadas({ materias }: { materias: MateriaResumen[] }) {
  const [abierta, setAbierta] = useState(false);
  if (!materias.length) return null;
  const conNota = materias.filter((m) => m.nota != null);
  const promedio = conNota.length ? Math.round(conNota.reduce((s, m) => s + (m.nota ?? 0), 0) / conNota.length) : null;
  return (
    <div className="glass-card mt-3" data-testid="salon-aprobadas">
      <button type="button" onClick={() => setAbierta((a) => !a)} aria-expanded={abierta} className="w-full flex items-center gap-3 p-4 text-left">
        <CheckCircle2 className="w-5 h-5 text-ac-bien-b shrink-0" />
        <span className="flex-1 min-w-0">
          <span className="block font-semibold">{materias.length === 1 ? "1 materia aprobada" : `${materias.length} materias aprobadas`}</span>
          {promedio != null && <span className="block text-xs text-muted-foreground">Tu promedio: {promedio}</span>}
        </span>
        <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${abierta ? "rotate-180" : ""}`} />
      </button>
      {abierta && (
        <ul className="px-4 pb-3 divide-y divide-border/60">
          {materias.map((m) => (
            <li key={m.id}>
              <Link href={`/academia/materia/${m.id}`} className="flex items-center gap-3 py-2.5 group">
                <span className="flex-1 min-w-0 text-sm font-medium leading-snug group-hover:underline">{m.titulo}</span>
                {m.nota != null ? <NotaMedalla nota={m.nota} medalla={m.medalla} /> : <span className="text-xs text-muted-foreground">Convalidada</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- mi camino

function MiCamino({ e }: { e: AcademiaEstado }) {
  const actual =
    e.niveles.find((n) => !n.cierre?.completado && n.materias.some((m) => m.estado !== "en-preparacion")) ?? e.niveles.find((n) => !n.cierre?.completado) ?? null;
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
      {/* (16-dic) cada materia del nivel con lo que le toca, y los demás niveles plegados (los cerrados dicen qué piden) */}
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
            <Link href="/academia/inscripcion?volver=%2Facademia%2Fsalon">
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

  const todas = [...e.niveles.flatMap((n) => n.materias), ...e.especialidades.flatMap((x) => x.materias)];
  // (18-dic) el maestro de la materia que sigue (con su especialidad, para que sea el mismo de la página de la materia)
  const materiaSigue = e.continuar ? (todas.find((m) => m.id === e.continuar!.materiaId) ?? { id: e.continuar.materiaId, titulo: e.continuar.materia }) : null;
  const maestroSigue = materiaSigue && !e.continuar?.nivel ? maestroDe(materiaSigue) : null;
  const conMaestroSigue = maestroSigue && puedeEnsenar(maestroSigue) ? maestroSigue : null;
  const enCurso = todas.filter((m) => m.estado === "en-curso");
  const aprobadas = todas.filter((m) => m.estado === "aprobada");
  // las especialidades con sus cinco materias aprobadas (su trabajo final) y el nivel en curso (sus actividades)
  const especialidadesListas = e.especialidades.filter((x) => x.materias.length > 0 && x.materias.every((m) => m.estado === "aprobada")).map((x) => x.id);
  const nivelEnCurso = e.niveles.find((n) => n.cierre && !n.cierre.completado && n.materias.some((m) => m.estado !== "en-preparacion"))?.n ?? null;
  const nombre = carne.data?.nombre ?? "";
  const primerNombre = nombre.split(/\s+/)[0] ?? "";
  const pendientesVersos = versos.data?.pendientes ?? 0;
  const pendientesRepaso = Math.min(repasoDia.data?.pendientes ?? 0, 10);
  const pendientesPractica = Math.min(practicaDia.data?.pendientes ?? 0, PRACTICAS.porDia);
  const aspecto = datosAspecto?.aspecto ?? null;
  const cifras: { icono: Icono; valor: string; texto: string; vivo?: boolean }[] = [
    { icono: Flame, valor: String(e.alumno?.racha ?? 0), texto: (e.alumno?.racha ?? 0) === 1 ? "día seguido" : "días seguidos", vivo: (e.alumno?.racha ?? 0) > 0 },
    { icono: BookOpenCheck, valor: String(e.alumno?.leccionesHechas ?? 0), texto: (e.alumno?.leccionesHechas ?? 0) === 1 ? "lección" : "lecciones" },
    { icono: Timer, valor: estudio.data ? `${estudio.data.totalSemana}′` : "—", texto: "esta semana" },
  ];

  const guia = { maestro: conMaestroSigue ?? "bernabe", animal: conCompaneroSalon ? companeroSalon : "leon" } as const;

  return (
    <Layout>
      {/* El orden lo fijó Luis (22-dic-2026): la escena, quién soy, la cartelera, «Sigue donde ibas» (con el botón de
          inscribirse en la primera pantalla del teléfono) y «Para hoy». Lo nuevo va después, nunca en medio.
          Lo vigila server/academia-orden-paginas.test.ts. */}
      <div className="campus-salon max-w-5xl mx-auto px-4 pt-4 pb-16" data-testid="salon">
        <Bloque i={0} className="campus-saludo">
          {/* (18-dic) la llama y el compañero reciben al alumno */}
          <div className="campus-compania">
            <EscenaSalon companero={conCompaneroSalon ? companeroSalon : null} />
          </div>
          {/* quién soy en la academia */}
          <header className="rounded-3xl p-4 md:p-6 bg-[linear-gradient(160deg,#2b2040,#181420)] text-white relative overflow-hidden" data-testid="salon-encabezado">
            {/* (13-dic) dos luces que se mueven despacio, brasas que suben y el emblema vivo de marca de agua */}
            <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-orange-500/30 blur-3xl av-aurora" aria-hidden="true" />
            <div className="absolute -left-20 -bottom-28 w-56 h-56 rounded-full bg-[#9161da]/25 blur-3xl av-aurora av-aurora-2" aria-hidden="true" />
            <Brasas />
            <EmblemaAcademia animado className="absolute -right-3 -bottom-5 w-28 h-28 opacity-[0.2] pointer-events-none" />
            <div className="relative flex items-center gap-3.5">
              <Link href={aspecto ? "/academia/logros" : "/academia/personaje"} className="shrink-0 rounded-full" aria-label={aspecto ? "Mis logros y mi personaje" : "Crear mi personaje"}>
                <AnilloFuego>
                  {aspecto ? (
                    <FotoPersonaje aspecto={aspecto} nombre={nombre} tam={60} />
                  ) : carne.data?.foto ? (
                    <img src={carne.data.foto} alt="" className="w-[60px] h-[60px] rounded-full object-cover" />
                  ) : (
                    <span className="w-[60px] h-[60px] rounded-full bg-[#3a2a5c] flex items-center justify-center font-bold text-lg text-[#f1e8ff]">{iniciales(nombre || "A")}</span>
                  )}
                </AnilloFuego>
              </Link>
              <div className="flex-1 min-w-0">
                <p className="text-amber-200/90 text-xs truncate">Mi salón · {e.matricula!.numero}</p>
                <h1 tabIndex={-1} data-guia-foco className="font-ac-titulo text-2xl md:text-3xl font-extrabold leading-tight truncate">{primerNombre ? `Hola, ${primerNombre}` : "Mi salón"}</h1>
                <p className="text-orange-100/90 text-xs mt-0.5 truncate">
                  {e.matricula!.estatus.texto}
                  {e.matricula!.estatus.honores ? " · Cuadro de honor" : ""}
                </p>
              </div>
              <BotonMensajes />
            </div>
            <ul className="relative mt-3.5 grid grid-cols-3 gap-2" data-testid="salon-cifras">
              {cifras.map((c) => (
                <li key={c.texto} className="rounded-xl bg-gradient-to-b from-white/[0.12] to-white/[0.04] ring-1 ring-inset ring-white/10 px-2.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <span className="font-ac-titulo text-xl font-extrabold leading-tight flex items-center gap-1 tabular-nums">
                    <c.icono className={`w-4 h-4 text-orange-300 shrink-0 ${c.vivo ? "av-titila" : ""}`} />
                    <Contador texto={c.valor} />
                  </span>
                  <span className="block text-[11px] text-orange-100/80 leading-tight">{c.texto}</span>
                </li>
              ))}
            </ul>
            {e.alumno?.graciaHoy && (
              <p className="relative mt-3 text-xs font-semibold text-amber-200" data-testid="salon-gracia">
                Ayer no estudiaste: hoy tienes tu día de gracia. Estudia hoy y tu racha sigue.
              </p>
            )}
          </header>
        </Bloque>

        {/* (13-dic) la cartelera: los anuncios de la academia y el aviso de los mensajes nuevos */}
        <Bloque i={1}>
          <CarteleraSalon />
        </Bloque>

        <div className="campus-agenda">
        {/* sigue donde ibas */}
        <Bloque i={1}>
          {e.continuar ? (
            <section className="mt-4 relative overflow-hidden rounded-3xl border border-ac-pri/30 bg-gradient-to-br from-ac-pri-suave to-ac-sup p-4 md:p-5 shadow-[var(--ac-sombra)]" aria-labelledby="salon-sigue" data-testid="salon-lo-que-sigue">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p id="salon-sigue" className="data-label flex items-center gap-1.5 text-ac-pri-texto">
                    <PlayCircle className="w-3.5 h-3.5" /> Sigue donde ibas
                  </p>
                  <p className="font-ac-titulo text-xl md:text-2xl font-extrabold mt-1.5 leading-snug">{e.continuar.titulo}</p>
                  <p className="text-sm text-muted-foreground">{e.continuar.materia}</p>
                </div>
                {/* (18-dic) su maestro, a la vista */}
                {conMaestroSigue && (
                  <span className="flex shrink-0 flex-col items-center gap-1" data-testid="salon-sigue-maestro">
                    <Actor id={conMaestroSigue} alto={108} ancho={100} estado="explica" tocable etiqueta={"Saludar a "+ELENCO[conMaestroSigue].nombre} sinSignos/>
                    <span className="text-[11px] font-bold text-ac-texto-2">{ELENCO[conMaestroSigue].nombre}</span>
                  </span>
                )}
              </div>
              {!!e.continuar.leccionId && e.continuar.de > 0 && (
                <div className="mt-3 max-w-sm">
                  <BarraAvance valor={Math.max(0, e.continuar.n - 1)} de={e.continuar.de} />
                </div>
              )}
              {/* (13-dic) un solo enlace con forma de botón (antes un botón dentro de un enlace) */}
              <Button asChild size="lg" className="fire-btn-primary av-destello-solo h-12 px-6 mt-4 w-full sm:w-auto" data-guia="continuar" data-testid="salon-continuar">
                <Link href={enlaceContinuar(e.continuar)}>
                  <PlayCircle className="w-5 h-5 mr-2" /> {textoContinuar(e.continuar, e.alumno?.materiasAprobadas ?? 0)}
                </Link>
              </Button>
            </section>
          ) : (
            <section className="mt-4 glass-card p-4 flex items-center gap-3" data-guia="al-dia" data-testid="salon-sin-pendientes">
              <CheckCircle2 className="w-6 h-6 text-ac-bien-b shrink-0" />
              <p className="text-sm">No tienes nada pendiente por ahora. ¡Buen trabajo!</p>
            </section>
          )}
        </Bloque>

        {/* para hoy */}
        <Bloque i={2}>
          <section className="mt-6" aria-labelledby="salon-hoy">
            <Titulo id="salon-hoy" texto="Para hoy" icono={CalendarCheck2} />
            <div className="glass-card px-4 py-1.5">
              <ul className="peer divide-y divide-border/60" data-testid="salon-para-hoy">
                {pendientesPractica > 0 && (
                  <ItemHoy href="/academia/practicar/dia" icono={Flame} testId="salon-practica-dia">
                    Práctica del día: {pendientesPractica} {pendientesPractica === 1 ? "actividad" : "actividades"} para no olvidar
                  </ItemHoy>
                )}
                {pendientesVersos > 0 && (
                  <ItemHoy href="/academia/repaso" icono={BookOpen}>
                    Repasar {pendientesVersos === 1 ? "1 versículo" : `${pendientesVersos} versículos`} de memoria
                  </ItemHoy>
                )}
                {pendientesRepaso > 0 && (
                  <ItemHoy href="/academia/repaso-del-dia" icono={Brain} testId="salon-repaso-del-dia">
                    Repaso del día: {pendientesRepaso} {pendientesRepaso === 1 ? "pregunta" : "preguntas"} de tus lecciones
                  </ItemHoy>
                )}
                {enCurso.map((m) => (
                  <PendientesMateria key={m.id} id={m.id} />
                ))}
                {especialidadesListas.map((id) => (
                  <TrabajoFinalPendiente key={id} id={id} />
                ))}
                {nivelEnCurso && nivelEnCurso > 1 ? <ActividadesDeHoy nivel={nivelEnCurso} /> : null}
                {diag.data && !diag.data.ultimo && (
                  <ItemHoy href="/academia/diagnostico" icono={Compass} fuerte={false}>
                    ¿Por dónde sigo? La prueba diagnóstica
                  </ItemHoy>
                )}
              </ul>
              {/* (solo cuando ya llegó lo de hoy, para no anunciarlo mientras carga) */}
              {versos.data && repasoDia.data && practicaDia.data && (
                <p className="hidden peer-empty:flex items-center gap-2 py-3 text-sm text-muted-foreground" data-testid="salon-hoy-al-dia">
                  <CheckCircle2 className="w-4 h-4 text-ac-bien-b shrink-0" /> Estás al día: nada pendiente para hoy.
                </p>
              )}
            </div>
          </section>
        </Bloque>

        </div>

        {/* (22-dic) la guía y los atajos a lo que sigue en la página */}
        <GuiaCampus lugar="salon" {...guia} />
        <AtajosSalon />

        {/* (17-dic) el tutor: lo que se le pasó en las prácticas, para repasarlo con él (no es obligatorio) */}
        <Bloque i={2}>
          <TarjetaTutor activo={inscrito} className="mt-6" />
        </Bloque>

        {/* mis materias */}
        <Bloque i={3}>
          <section className="mt-6" aria-labelledby="salon-materias">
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
            {enCurso.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {enCurso.map((m) => (
                  <MateriaEnCurso key={m.id} id={m.id} resumen={m} />
                ))}
              </div>
            ) : (
              <div className="glass-card p-4 text-sm">
                <p className="text-muted-foreground">No tienes materias en curso ahora.</p>
                <Link href="/academia/catalogo" className="mt-2 inline-flex items-center gap-1 font-semibold text-ac-pri-texto hover:underline">
                  <Search className="w-4 h-4" /> Buscar mi siguiente materia
                </Link>
              </div>
            )}
            <Aprobadas materias={aprobadas} />
          </section>
        </Bloque>

        {/* mi personaje y mis logros */}
        <Bloque i={4}>
          <TarjetaMisLogros activo={inscrito} className="mt-6" />
        </Bloque>

        {/* mi camino */}
        <Bloque i={5}>
          <section className="mt-6" aria-labelledby="salon-camino-titulo">
            <Titulo id="salon-camino-titulo" texto="Mi camino" icono={Compass} accion={<EnlaceTitulo href="/academia/catalogo">Catálogo</EnlaceTitulo>} />
            <MiCamino e={e} />
          </section>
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
          <GuiaCampus lugar="salon" enlace {...guia} />
        </nav>
      </div>
    </Layout>
  );
}
