// «Practicar» (server/academia-practicas.ts): la práctica del día (lo que el motor trae para no olvidar), los juegos
// libres (Carrera de la luz y Racha), el camino de cada materia y los logros (8-dic: «Mis logros», con el personaje).
// Los logros se ganan aprendiendo, nunca por entrar. (12-dic) Las metas del día, debajo de la práctica del día.
// (17-dic) El tutor, entre la práctica del día y las metas. (18-dic) La llama y el compañero presentan la práctica del día,
// los juegos llevan su personaje y el camino de cada materia la foto de su maestro. (22-dic) Lo que toca va primero: la
// práctica del día (o, si no hay repasos, la práctica que le falta en su materia) y, después de las metas, «Mis logros».
import { useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Brain, Flame, Heart, Lock, Timer } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { useAcademiaEstado } from "@/components/academia/api";
import { loginUrl } from "@/lib/login-redirect";
import { PRACTICAS } from "@shared/practicas";
import { useResumenDelDia } from "@/components/practicas/api";
import { TarjetaMisLogros } from "@/components/academia/logros";
import { TarjetaMetas } from "@/components/practicas/metas";
import { TarjetaTutor } from "@/components/practicas/tutor";
import { MenuAcademia } from "@/components/academia/menu-academia";
import { Volver } from "@/components/volver";
import { DICHOS_PRACTICAR, EscenaSalon } from "@/components/practicas/escena-actores";
import { companeroActivo } from "@/components/practicas/companero";
import { FotoActor, useCompanero } from "@/components/academia/actor";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import { IrAlPaso, useRutaMateria } from "@/components/academia/ruta-materia";

const cuando = (iso: string) => {
  const dias = Math.ceil((Date.parse(iso) - Date.now()) / 86_400_000);
  return dias <= 0 ? "hoy" : dias === 1 ? "mañana" : `en ${dias} días`;
};

const BOTON_FUEGO =
  "mt-4 inline-flex min-h-[48px] px-6 py-2.5 items-center gap-2 rounded-2xl leading-tight bg-white font-ac-ui text-[16px] font-extrabold text-[#a8360f] shadow-[0_4px_0_#a8360f] transition hover:-translate-y-px active:translate-y-[3px] active:shadow-[0_1px_0_#a8360f]";

/** Sin repasos para hoy: lo que sí puede hacer ahora en la materia en que va (22-dic): su práctica pendiente o su lección. */
function LoQueToca({ materiaId, leccionId }: { materiaId: string; leccionId: string | null }) {
  const ruta = useRutaMateria(materiaId);
  if (!ruta) return null;
  const p = ruta.pasos.find((x) => (x.clave === "practicas" || x.clave === "final") && x.estado === "abierto" && x.boton && x.href);
  const href = p?.href ?? (leccionId ? `/academia/leccion/${leccionId}` : null);
  if (!href) return null;
  return (
    <IrAlPaso href={href} className={BOTON_FUEGO} testId="practicar-lo-que-toca">
      {p ? p.boton : "Ir a mi lección"} <ArrowRight className="w-4 h-4 shrink-0" />
    </IrAlPaso>
  );
}

export default function AcademiaPracticar() {
  useTituloAcademia("Practicar");
  const quieto = useReducedMotion();
  const e = useAcademiaEstado();
  const conSesion = !!e.data?.conSesion;
  const dia = useResumenDelDia(conSesion);
  const companero = useCompanero();
  const [conCompanero] = useState(companeroActivo);
  if (e.isLoading) return <Cargando />;
  if (e.error?.status === 403 || (e.data && !e.data.abierta && !e.data.vistaPrevia)) return <PantallaCerrada />;
  const materias = (e.data?.niveles ?? []).flatMap((n) => n.materias).concat((e.data?.especialidades ?? []).flatMap((x) => x.materias)).filter((m) => m.estado === "en-curso" || m.estado === "aprobada");
  const d = dia.data;
  // la materia en que va (la elige el servidor), si ya está inscrito en ella
  const sigue = e.data?.continuar;
  const voy = sigue && materias.some((m) => m.id === sigue.materiaId && m.estado === "en-curso") ? sigue : null;
  const momento = !d ? null : d.pendientes > 0 ? "toca" : d.total > 0 ? "alDia" : "nuevo";
  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-16" data-testid="practicar">
        <Volver a="/academia/salon" texto="Mi salón" />
        <MenuAcademia actual="practicar" className="mt-3" />
        <h1 className="titulo-academia text-3xl md:text-4xl mt-3 flex items-center gap-2">
          <Flame className="w-8 h-8 text-ac-fuego" fill="currentColor" fillOpacity={0.25} /> Practicar
        </h1>
        <p className="text-muted-foreground mt-2">Recordar lo aprendido, en días espaciados y jugando, es lo que hace que no se te olvide.</p>
        {!!e.data?.alumno?.racha && (
          <p className="ac-chip mt-3">
            <Flame className="w-4 h-4 text-ac-fuego" fill="currentColor" /> Racha de {e.data.alumno.racha} {e.data.alumno.racha === 1 ? "día" : "días"}
          </p>
        )}
        {e.data?.alumno?.graciaHoy && (
          <p className="mt-2 text-sm font-semibold text-ac-casi-t" data-testid="practicar-gracia">
            Ayer no estudiaste: hoy tienes tu día de gracia. Practica hoy y tu racha sigue.
          </p>
        )}

        {!conSesion ? (
          <div className="ac-tarjeta mt-6 p-6 text-center">
            <Lock className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="mt-2">Entra con tu cuenta para practicar.</p>
            <a href={loginUrl("/academia/practicar")} className="mt-4 ac-btn px-8">Entrar</a>
          </div>
        ) : (
          <>
            {/* (18-dic) la llama y el compañero presentan la práctica del día, pegados a su tarjeta de fuego */}
            <motion.div initial={quieto ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5 overflow-hidden rounded-3xl shadow-[0_10px_24px_#de431d2e]">
            {momento ? (
              <EscenaSalon
                key={momento}
                companero={conCompanero ? companero : null}
                hola={DICHOS_PRACTICAR[momento]}
                consejos={DICHOS_PRACTICAR.consejos}
                alto={150}
                className="rounded-none shadow-none"
                testid="escena-practicar"
              />
            ) : (
              <div className="ac-escena rounded-none shadow-none" style={{ height: 150 }} aria-hidden />
            )}
            <div className="p-5 text-[#3a1500] bg-[linear-gradient(135deg,#ffda70,#ff8a24_55%,#de431d)]" data-testid="practica-del-dia">
              <p className="ac-etiqueta flex items-center gap-1.5 text-[12px] uppercase tracking-wide"><Brain className="w-4 h-4" /> Práctica del día</p>
              {d && d.pendientes > 0 ? (
                <>
                  <p className="font-ac-titulo text-2xl font-extrabold mt-1">Hoy te tocan {Math.min(d.pendientes, PRACTICAS.porDia)} {Math.min(d.pendientes, PRACTICAS.porDia) === 1 ? "actividad" : "actividades"}</p>
                  <p className="text-sm mt-1">Lo que ya practicaste vuelve, mezclado, para que quede firme. Unos 5 minutos.</p>
                  <Link
                    href="/academia/practicar/dia"
                    className={BOTON_FUEGO}
                    data-testid="empezar-dia"
                  >
                    Empezar <ArrowRight className="w-4 h-4" />
                  </Link>
                </>
              ) : (
                <>
                  <p className="font-ac-titulo text-2xl font-extrabold mt-1">{d && d.total > 0 ? "¡Estás al día!" : "Todavía no hay repasos"}</p>
                  <p className="text-sm mt-1">
                    {d && d.total > 0 ? `El próximo repaso llega ${d.proxima ? cuando(d.proxima) : "pronto"}.` : "Cuando hagas la práctica de una lección, sus actividades vuelven aquí a los 1, 3, 7, 15, 30 y 60 días."}
                  </p>
                  {d && voy && <LoQueToca materiaId={voy.materiaId} leccionId={voy.leccionId} />}
                  {d && !materias.length && (
                    <Link href={e.data?.alumno ? "/academia/salon" : "/academia"} className={BOTON_FUEGO} data-testid="practicar-ver-materias">
                      Ver las materias <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  )}
                </>
              )}
              {d && d.total > 0 && <p className="text-xs mt-3 opacity-90">{d.firmes} de {d.total} actividades ya están firmes (las recuerdas después de 30 días).</p>}
            </div>
            </motion.div>
            <p className="mt-2 text-sm text-muted-foreground">
              También tienes el <Link href="/academia/repaso-del-dia" className="font-semibold text-ac-pri-texto underline underline-offset-2">Repaso del día</Link> con las preguntas de tus lecciones.
            </p>

            {/* (17-dic) el tutor: repasar lo que se pasó en las prácticas */}
            <TarjetaTutor activo={conSesion} className="mt-5" />

            <TarjetaMetas activo={conSesion} className="mt-5" />

            <TarjetaMisLogros activo={conSesion} className="mt-5" />

            <h2 className="ac-h-seccion mt-8 mb-3">Juegos</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <Link href="/academia/practicar/juego/carrera" className="ac-tarjeta flex items-start gap-3 p-4 transition hover:-translate-y-0.5 hover:border-ac-pri" data-testid="juego-carrera">
                <FotoActor id="aguila" tam={52} pose="feliz" />
                <span className="min-w-0">
                <p className="ac-h-tarjeta flex items-center gap-1.5"><Timer className="w-4 h-4 text-ac-fuego" /> Carrera de la luz</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{PRACTICAS.carreraSegundos} segundos para acertar todo lo que puedas de lo que ya estudiaste.</p>
                </span>
              </Link>
              <Link href="/academia/practicar/juego/racha" className="ac-tarjeta flex items-start gap-3 p-4 transition hover:-translate-y-0.5 hover:border-ac-pri" data-testid="juego-racha">
                <FotoActor id="llama" tam={52} pose="feliz" />
                <span className="min-w-0">
                <p className="ac-h-tarjeta flex items-center gap-1.5"><Heart className="w-4 h-4 text-ac-mal-t" /> Racha</p>
                <p className="mt-0.5 text-sm text-muted-foreground">Preguntas seguidas hasta que se apaguen tus {PRACTICAS.rachaVidas} llamas.</p>
                </span>
              </Link>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Los juegos son libres: compites contra tu propia marca y no cambian tu nota.</p>

            {materias.length > 0 && (
              <>
                <h2 className="ac-h-seccion mt-8 mb-3">El camino de tus materias</h2>
                <div className="grid gap-2">
                  {materias.map((m) => (
                    <Link key={m.id} href={`/academia/materia/${m.id}#camino-practicas`} className="ac-tarjeta flex items-center gap-3 p-3 transition hover:border-ac-pri">
                      <FotoMaestro materia={m} tam={36} />
                      <span className="flex-1 font-semibold text-[15px]">{m.titulo}</span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    </Link>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
