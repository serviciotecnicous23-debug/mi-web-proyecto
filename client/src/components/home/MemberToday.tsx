// El inicio de quien tiene cuenta, lo personal primero (rehecho el 25-dic): el siguiente paso en la academia, la lectura de hoy con su
// plan y su racha, «Hoy con los hermanos» (orar y compartir, 26-dic), las clases, lo que viene y los accesos. La portada de quien llega
// sin cuenta es PortadaVisita.tsx.
import {
  ArrowRight, BookOpen, BookOpenText, CalendarCheck2, CalendarDays, Check, ChevronRight, Clock, Flame, GraduationCap, HandHeart, PenLine, Presentation, Radio,
  RefreshCw, UsersRound,
} from "lucide-react";
import { Link } from "wouter";
import { Recorrido } from "@/components/academia/recorrido";
import { FilaApp } from "@/components/app-movil/descarga";
import { Semana } from "@/components/biblioteca/planes-piezas";
import { Cara, Fichas, Renglon } from "@/components/home/piezas";
import { useAuth } from "@/hooks/use-auth";
import { useClubSummary, useInicioAcademia, useMensajesSinLeer, useMyEnrollments, usePlanesDeHoy } from "@/hooks/use-portada";
import { usarCatalogo } from "@/idioma/contexto";
import { useAcademiaVisible } from "@/lib/academia-visible";
import { ACCESOS } from "@/lib/secciones";
import { bibleBookLabel } from "@shared/bible";
import type { ClubSummary } from "@shared/club";
import type { PlanEnLista } from "@shared/lectura";

/** `dia` y `mes` salen en su cuadrito; sin ellos (la radio, o cuando no hay nada anunciado) va un icono. */
export type TodayAgendaItem = { key: string; d: string; t: string; s: string; href: string; dia?: string; mes?: string; cuando?: string };

const lector = (libro: string, capitulo: number, plan?: number) => `/biblioteca?libro=${encodeURIComponent(libro)}&cap=${capitulo}${plan ? `&plan=${plan}` : ""}`;

function saludo(hora: number) {
  if (hora < 12) return "Buenos días";
  if (hora < 19) return "Buenas tardes";
  return "Buenas noches";
}

function plural(n: number, uno: string, varios: string) {
  return `${n} ${n === 1 ? uno : varios}`;
}

/**
 * Lo primero de Inicio (24-dic, pedido de Luis: que lo próximo que se vea sea cómo inscribirse y por dónde sigue): el
 * siguiente paso en la academia, uno solo, con su botón dorado (GET /api/academia/inicio).
 */
function SiguientePaso() {
  // (los nombres de las materias y las lecciones están en el catálogo de la academia)
  usarCatalogo("academia");
  const { data: d, isLoading } = useInicioAcademia(true);
  if (isLoading) return <div className="hy-hueco" aria-hidden="true" />;
  if (!d) return null;
  const m = d.materia;
  const pct = m && m.lecciones ? Math.round((m.hechas / m.lecciones) * 100) : 0;
  if (d.paso === "inscribirse") {
    return (
      <section className="hy-academia" aria-labelledby="hoy-academia" data-testid="today-academia" data-paso={d.paso}>
        <GraduationCap aria-hidden="true" />
        <p className="hy-academia-sobre"><GraduationCap aria-hidden="true" /> <span>Academia Avivando el Fuego</span></p>
        <h2 id="hoy-academia">{d.conMatricula ? "Completa tu inscripción" : "Inscríbete en la academia"}</h2>
        <p className="hy-academia-texto">Toma un minuto, es gratis y queda aprobada al instante. Después se abre tu primera lección.</p>
        <div className="my-4"><Recorrido actual={1} /></div>
        <Link href="/academia/inscripcion?empezar=1" className="boton-dorado" data-testid="today-inscribirme">
          <span>Inscribirme ahora</span> <ArrowRight aria-hidden="true" />
        </Link>
      </section>
    );
  }
  if (d.paso === "elegir") {
    return (
      <section className="hy-academia" aria-labelledby="hoy-academia" data-testid="today-academia" data-paso={d.paso}>
        <GraduationCap aria-hidden="true" />
        <p className="hy-academia-sobre"><GraduationCap aria-hidden="true" /> <span>{d.aprobadas ? "Tu siguiente materia" : "Tu primera materia"}</span></p>
        <h2 id="hoy-academia">{m?.titulo ?? "Tu academia"}</h2>
        <p className="hy-academia-texto">{d.aprobadas ? "Ya puedes inscribirte en la que sigue." : "Ya eres parte de la academia. Ahora inscríbete en tu primera materia."}</p>
        <Link href="/academia/salon" className="boton-dorado mt-4" data-testid="today-elegir-materia">
          <span>Ver mi materia e inscribirme</span> <ArrowRight aria-hidden="true" />
        </Link>
      </section>
    );
  }
  return (
    <section className="hy-academia" aria-labelledby="hoy-academia" data-testid="today-academia" data-paso={d.paso}>
      <GraduationCap aria-hidden="true" />
      <p className="hy-academia-sobre"><GraduationCap aria-hidden="true" /> <span>{m?.titulo}</span></p>
      <h2 id="hoy-academia">{d.leccion ? <><span>Lección</span> {d.leccion.n}: <span>{d.leccion.titulo}</span></> : "Te falta tu examen"}</h2>
      {m && (
        <>
          <div className="hy-academia-avance" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de la materia"><span style={{ width: `${Math.max(pct, 3)}%` }} /></div>
          <p className="hy-academia-texto">{`${m.hechas} de ${m.lecciones} lecciones`}</p>
        </>
      )}
      <Link href={d.leccion ? `/academia/leccion/${d.leccion.id}` : `/academia/materia/${m?.id}`} className="boton-dorado mt-3" data-testid="today-seguir">
        <span>{d.leccion ? (m?.hechas ? "Seguir estudiando" : "Empezar mi lección") : "Ir a mi materia"}</span> <ArrowRight aria-hidden="true" />
      </Link>
      <Link href="/academia/salon" className="hy-academia-enlace" data-testid="today-salon"><span>Ver mi salón</span> <ChevronRight aria-hidden="true" /></Link>
    </section>
  );
}

/**
 * La lectura de hoy: la que toca en su plan o la que sugiere el club, con la semana y la racha. Con un plan, si además va en
 * un desafío del club que hoy pide otro capítulo, ese va en un renglón al pie (sin plan, la tarjeta ya propone ese capítulo).
 */
function Lectura({ club, plan }: { club: ClubSummary; plan?: PlanEnLista }) {
  const toca = plan && (plan.hoy.find((c) => !c.hecho) ?? plan.sigue);
  const [libro, cap] = toca ? [toca.libro, toca.capitulo] : [club.suggested.book, club.suggested.chapter];
  const racha = club.streak.current;
  const como = plan?.estado === "atrasado" ? (plan.atraso === 1 ? "Te falta 1 capítulo" : `Te faltan ${plan.atraso} capítulos`) : plan?.estado === "listo-hoy" ? "Listo por hoy" : plan?.estado === "al-dia" ? "Vas al día"
    : plan?.estado === "a-su-ritmo" && club.streak.readToday ? "Ya leíste hoy" : null;
  const delClub = toca
    ? club.challenges.flatMap((c) => (c.joined && c.status === "activo" ? c.todayReading : [])).find((r) => !r.read && !(r.book === libro && r.chapter === cap))
    : undefined;
  const capituloDelClub = delClub && `${bibleBookLabel(delClub.book)} ${delClub.chapter}`;
  return (
    <section className="hy-lectura" aria-labelledby="hoy-lectura" data-testid="today-reading">
      <BookOpenText aria-hidden="true" />
      <div>
        <small>{toca ? plan!.titulo : club.streak.readToday ? "Ya leíste hoy. Sigue cuando quieras" : club.suggested.reason}</small>
        <h2 id="hoy-lectura">{`${bibleBookLabel(libro)} ${cap}`}</h2>
        {toca && <p><span>{`Día ${plan!.dia} de ${plan!.dias}`}</span>{como && <span>{como}</span>}</p>}
      </div>
      <Link href={lector(libro, cap, toca ? plan!.id : undefined)} className="hy-leer" data-testid="button-today-read"><BookOpen aria-hidden="true" />Leer</Link>
      <Semana s={club} clase="hy-semana"><Flame aria-hidden="true" /><b>{racha === 0 ? "Empieza hoy tu racha" : racha === 1 ? "1 día de racha" : `${racha} días seguidos`}</b></Semana>
      {delClub && (
        <Link href={lector(delClub.book, delClub.chapter)} className="hy-del-club" data-testid="today-del-club">
          <UsersRound aria-hidden="true" />
          <span><b>Desafío del club</b><span>{`Hoy toca ${capituloDelClub}.`}</span></span>
          <ChevronRight aria-hidden="true" />
        </Link>
      )}
    </section>
  );
}

/**
 * Hoy con los hermanos (26-dic-2026, en lugar de los «Desafíos de hoy», que confundían): las dos invitaciones que sí dan
 * fruto, orar por la petición de un hermano y contar en el club lo que Dios le habló. Cada una lleva al lugar exacto y,
 * cuando ya se hizo, se queda con su marca «Hecho». Lo que cuenta lo decide el servidor (`comunidadHoy`, server/club.ts),
 * con las reglas de siempre: «Oré por esto» en la petición de otro, y publicar o comentar en el club.
 */
function HoyConLosHermanos({ club }: { club: ClubSummary }) {
  // (mientras se publica una versión nueva, el servidor de antes todavía no lo manda: se ve como no hecho)
  const { oro, compartio } = club.comunidadHoy ?? { oro: false, compartio: false };
  return (
    <section className="hy-tarjeta" aria-labelledby="hoy-hermanos" data-testid="today-hermanos">
      <div className="hy-titulo"><h2 id="hoy-hermanos">Hoy con los hermanos</h2></div>
      <div className="hy-lista">
        {oro ? (
          <Renglon href="/oracion#muro" icono={Check} hecho titulo="Hoy oraste por los hermanos" detalle={<><span>Hecho</span><span>¡Gracias! Puedes orar por más.</span></>} testId="today-orar" />
        ) : (
          <Renglon href="/oracion#muro" icono={HandHeart} titulo="Ora por alguien" detalle="Toca «Oré por esto» en una petición del muro de oración." testId="today-orar" />
        )}
        {compartio ? (
          <Renglon href="/biblioteca?tab=club#reflexiones" icono={Check} hecho titulo="Hoy compartiste con el club" detalle={<><span>Hecho</span><span>Míralo en el club.</span></>} testId="today-compartir" />
        ) : (
          <Renglon href="/biblioteca?tab=club&escribir=1" icono={PenLine} titulo="¿Qué te habló Dios hoy?" detalle="Compártelo con el club de lectura." testId="today-compartir" />
        )}
      </div>
    </section>
  );
}

export function MemberToday({ agenda }: { agenda: TodayAgendaItem[] }) {
  const { user } = useAuth();
  const conLaAcademia = useAcademiaVisible();
  const active = !!user?.isActive;
  const { data: club, isLoading: cargandoClub, isError: clubFallo, isFetching: buscandoClub, refetch: recargarClub } = useClubSummary(active);
  const { data: planes = [] } = usePlanesDeHoy(active);
  const { data: enrollments } = useMyEnrollments();
  const sinLeer = useMensajesSinLeer(active);

  const now = new Date();
  const cuenta = (user?.displayName || user?.username || "").trim();
  // el saludo nunca dice un correo (algunas cuentas viejas tienen el correo como usuario): sin nombre, solo «Buenos días».
  // (la cara sí sigue con `cuenta`: solo toma su primera letra)
  const nombre = cuenta.includes("@") ? "" : cuenta.split(/\s+/)[0];
  const fecha = now.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
  const lista = Array.isArray(enrollments) ? (enrollments as any[]) : [];
  const clases = lista.filter((e) => e.status === "aprobado").slice(0, 2);
  const pendientes = lista.filter((e) => e.status === "solicitado").length;
  const completadas = lista.filter((e) => e.status === "completado").length;
  const plan = planes.find((p) => p.estado !== "completo" && p.estado !== "por-empezar");

  return (
    <div className="hy" data-dos="" data-testid="member-today">
      <header className="hy-saludo">
        <Link href="/perfil" aria-label="Ver mi perfil"><Cara nombre={cuenta} foto={user?.avatarUrl} /></Link>
        <div>
          <p>{fecha}</p>
          <h1>{saludo(now.getHours())}{nombre ? <>, <span translate="no">{nombre}</span></> : null}</h1>
        </div>
      </header>

      <div className="hy-columna">
        {conLaAcademia && <SiguientePaso />}
        {!active && (
          <p className="hy-aviso" data-testid="today-pending">
            <Clock aria-hidden="true" />
            <span>Tu cuenta está en revisión. Ya puedes estudiar en la academia; la comunidad, los mensajes y Jerusalén en línea se abren cuando la Administración la apruebe.</span>
          </p>
        )}
        {cargandoClub && <div className="hy-hueco" aria-hidden="true" />}
        {active && clubFallo && !club && (
          <div className="hy-aviso" data-tono="mal" role="alert" data-testid="today-club-error">
            <BookOpenText aria-hidden="true" />
            <div>
              <p>No se pudo cargar tu lectura de hoy.</p>
              <button type="button" className="hy-reintentar" disabled={buscandoClub} onClick={() => void recargarClub()} data-testid="today-club-reintentar">
                <RefreshCw aria-hidden="true" />Probar otra vez
              </button>
            </div>
          </div>
        )}
        {club && <Lectura club={club} plan={plan} />}
        {club && !plan && <SinPlan />}
        {/* solo las cuentas aprobadas: el servidor no deja orar en el muro ni escribir en el club a una cuenta en revisión */}
        {active && club && <HoyConLosHermanos club={club} />}
      </div>

      <div className="hy-columna">
        {/* (24-dic) con la academia abierta, las clases en vivo salen solo si la persona está en alguna */}
        {(!conLaAcademia || lista.length > 0) && (
          <section className="hy-tarjeta" aria-labelledby="hoy-clases" data-testid="today-classes">
            <div className="hy-titulo"><h2 id="hoy-clases">{conLaAcademia ? "Mis clases en vivo" : "Mis clases"}</h2><Link href="/mis-capacitaciones">Ver todas</Link></div>
            {clases.length > 0 ? (
              <div className="hy-lista">{clases.map((e) => <Renglon key={e.id} href={`/aula/${e.courseId}`} icono={Presentation} titulo={e.course?.title || "Mi clase"} detalle="Ir al aula" />)}</div>
            ) : (
              <p className="hy-nota">
                {pendientes > 0
                  ? `Tienes ${plural(pendientes, "solicitud", "solicitudes")} esperando aprobación. `
                  : completadas > 0
                    ? `Completaste ${plural(completadas, "curso", "cursos")}. ¿Seguimos con otro? `
                    : conLaAcademia ? "Aún no estás en ninguna clase en vivo. " : "Aún no estás en ninguna clase. "}
                <Link href="/capacitaciones">Ver capacitaciones</Link>
              </p>
            )}
          </section>
        )}

        <section className="hy-tarjeta" aria-labelledby="hoy-agenda" data-testid="today-agenda">
          <div className="hy-titulo"><h2 id="hoy-agenda">Próximas actividades</h2><Link href="/calendario">Calendario</Link></div>
          <div className="hy-lista">
            {agenda.map((a) => (
              <Renglon key={a.key} href={a.href} titulo={a.t} detalle={a.cuando ?? a.s} icono={a.key === "radio" ? Radio : CalendarDays}
                antes={a.dia ? <span className="hy-fecha" aria-hidden="true"><b>{a.dia}</b><small>{a.mes}</small></span> : undefined} />
            ))}
          </div>
        </section>

        <Fichas partes={ACCESOS} nombre="Accesos rápidos" cuentas={{ "/mensajes": sinLeer }} />
        <FilaApp />
      </div>
    </div>
  );
}

/** Sin plan en marcha: la invitación a leer con uno. */
function SinPlan() {
  return (
    <Link href="/biblioteca?tab=planes" className="hy-tarjeta hy-fila" data-testid="today-sin-plan">
      <i aria-hidden="true"><CalendarCheck2 /></i>
      <span><b>Lee con un plan</b><small>Los Evangelios, Salmos, toda la Biblia en un año… te dice qué toca cada día.</small></span>
      <ChevronRight aria-hidden="true" />
    </Link>
  );
}
