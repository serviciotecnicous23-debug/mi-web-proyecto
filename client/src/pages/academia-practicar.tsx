// «Practicar» (/academia/practicar): solo lo que cuenta en la nota (24-dic-2026, pedido de Luis: «que lo esencial sea las
// lecciones, las prácticas, los exámenes, las evaluaciones y reparar los errores»). De arriba abajo: la práctica que toca
// ahora con su botón, el tutor para corregir los errores, las prácticas de cada materia con su nota y lo que le falta,
// cómo funcionan y «Mis logros». Casi todo sale de una consulta (GET /api/academia/practicas/mias).
// Se retiraron de aquí la práctica del día, las metas de hoy y los juegos libres: no daban nota y confundían.
import { useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, CheckCircle2, ChevronDown, Crown, Flame, Lock } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { BarraAvance, Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { useAcademiaEstado } from "@/components/academia/api";
import { loginUrl } from "@/lib/login-redirect";
import { queToca, type PracticasDeMateria, type TocaPracticar } from "@shared/practicas";
import { useMisPracticas } from "@/components/practicas/api";
import { TarjetaMisLogros } from "@/components/academia/logros";
import { TarjetaTutor } from "@/components/practicas/tutor";
import { ComoFuncionanLasPracticas } from "@/components/practicas/como-funcionan";
import { MenuAcademia } from "@/components/academia/menu-academia";
import { Volver } from "@/components/volver";
import { DICHOS_PRACTICAR, EscenaSalon } from "@/components/practicas/escena-actores";
import { companeroActivo } from "@/components/practicas/companero";
import { useCompanero } from "@/components/academia/actor";
import { FotoMaestro } from "@/components/academia/maestro-materia";
import { IrAlPaso } from "@/components/academia/ruta-materia";

const BOTON_FUEGO =
  "mt-4 inline-flex min-h-[48px] px-6 py-2.5 items-center gap-2 rounded-2xl leading-tight bg-white font-ac-ui text-[16px] font-extrabold text-[#a8360f] shadow-[0_4px_0_#a8360f] transition hover:-translate-y-px active:translate-y-[3px] active:shadow-[0_1px_0_#a8360f]";

/** La tarjeta de fuego: la práctica que toca ahora, de qué materia es y su botón. Una sola cosa a la vez. */
function LoQueToca({ toca, inscrito, aprobadas }: { toca: TocaPracticar | null; inscrito: boolean; aprobadas: number }) {
  const materia = toca && <p className="mt-1 text-[15px] font-semibold leading-snug">{toca.materia.titulo}</p>;
  if (toca?.tipo === "practica" && toca.leccion) {
    return (
      <>
        <p className="font-ac-titulo text-2xl font-extrabold mt-1 leading-tight">{`Práctica de la lección ${toca.leccion.n}`}</p>
        {materia}
        <p className="text-sm mt-1">Cuenta en tu nota, y vale tu mejor intento.</p>
        <IrAlPaso href={`/academia/practica/${toca.leccion.id}`} className={BOTON_FUEGO} testId="practicar-lo-que-toca">
          Hacer la práctica <ArrowRight className="w-4 h-4 shrink-0" />
        </IrAlPaso>
      </>
    );
  }
  if (toca?.tipo === "final") {
    return (
      <>
        <p className="font-ac-titulo text-2xl font-extrabold mt-1 leading-tight">La práctica final</p>
        {materia}
        <p className="text-sm mt-1">Mezcla todas las lecciones y empieza por lo que más te cuesta. Cuenta en tu nota.</p>
        <IrAlPaso href={`/academia/practicar/mision/${toca.materia.id}`} className={BOTON_FUEGO} testId="practicar-lo-que-toca">
          Hacer la práctica final <ArrowRight className="w-4 h-4 shrink-0" />
        </IrAlPaso>
      </>
    );
  }
  if (toca) {
    const leer = toca.tipo === "leer" ? toca.leccion : null;
    return (
      <>
        <p className="font-ac-titulo text-2xl font-extrabold mt-1 leading-tight">¡Vas al día con tus prácticas!</p>
        {materia}
        <p className="text-sm mt-1">{leer ? `La próxima se abre al terminar la lección ${leer.n}.` : "Ya hiciste todas las de esta materia: mira lo que te falta para aprobarla."}</p>
        <Link href={leer ? `/academia/leccion/${leer.id}` : `/academia/materia/${toca.materia.id}`} className={BOTON_FUEGO} data-testid="practicar-lo-que-toca">
          {leer ? `Ir a la lección ${leer.n}` : "Ir a la materia"} <ArrowRight className="w-4 h-4 shrink-0" />
        </Link>
      </>
    );
  }
  return (
    <>
      <p className="font-ac-titulo text-2xl font-extrabold mt-1 leading-tight">{aprobadas ? "¡Vas al día con tus prácticas!" : "Todavía no tienes prácticas"}</p>
      <p className="text-sm mt-1">
        {aprobadas ? "Elige tu próxima materia: cada lección trae su práctica." : inscrito ? "Cada lección trae su práctica. Inscríbete en una materia y termina su primera lección." : "Cada lección trae su práctica. Primero, inscríbete en la academia."}
      </p>
      <Link href={inscrito ? "/academia/salon" : enlaceInscripcion("/academia/salon")} className={BOTON_FUEGO} data-testid="practicar-ver-materias">
        {inscrito ? "Ver las materias" : "Inscribirme en la academia"} <ArrowRight className="w-4 h-4 shrink-0" />
      </Link>
    </>
  );
}

/** Lo que le falta de las prácticas de una materia, en una frase. */
function Falta({ p }: { p: PracticasDeMateria }) {
  const una = p.pendientes[0];
  const hecho = !una && p.final?.estado !== "abierta" && !p.siguiente;
  return (
    <span className={`mt-2 flex items-start gap-1.5 text-sm leading-snug ${una || p.final?.estado === "abierta" ? "font-semibold text-ac-pri-texto" : "text-muted-foreground"}`}>
      {hecho && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ac-bien-t" aria-hidden />}
      <span>
        {una
          ? p.pendientes.length === 1
            ? `Te falta la práctica de la lección ${una.n}.`
            : `Te faltan ${p.pendientes.length} prácticas. Empieza por la de la lección ${una.n}.`
          : p.final?.estado === "abierta"
            ? "Te falta la práctica final."
            : p.siguiente
              ? `Vas al día. La próxima se abre al terminar la lección ${p.siguiente.n}.`
              : "Ya las hiciste todas. Puedes repetirlas: vale tu mejor intento."}
      </span>
    </span>
  );
}

/** Las prácticas de una materia que cursa: cuántas lleva, su nota y lo que falta. Toda la tarjeta lleva a su camino. */
function PracticasMateria({ p }: { p: PracticasDeMateria }) {
  const total = p.lecciones + (p.final ? 1 : 0);
  const hechas = p.hechas + (p.final?.estado === "hecha" ? 1 : 0);
  return (
    <Link href={`/academia/materia/${p.materia.id}#camino-practicas`} className="ac-tarjeta block p-4 transition hover:border-ac-pri" data-testid="practicas-materia">
      <span className="flex items-center gap-3">
        <FotoMaestro materia={p.materia} tam={42} />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-[15px] leading-snug">{p.materia.titulo}</span>
          <span className="block text-xs text-muted-foreground mt-0.5">{`${hechas} de ${total} prácticas hechas`}</span>
        </span>
        {p.nota != null && (
          <span className="shrink-0 text-right leading-none">
            <span className="block font-ac-titulo text-2xl font-extrabold tabular-nums">{p.nota}</span>
            <span className="block mt-1 text-[11px] text-muted-foreground">en prácticas</span>
          </span>
        )}
        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
      </span>
      <span className="mt-3 block">
        <BarraAvance valor={hechas} de={total} />
      </span>
      <Falta p={p} />
      {!p.cuenta && <span className="mt-1 block text-xs text-muted-foreground">En esta materia las prácticas son un repaso: no cambian tu nota.</span>}
    </Link>
  );
}

/** Las materias aprobadas, plegadas: lo que todavía puede sumar con el reto de dominio. */
function Aprobadas({ lista }: { lista: PracticasDeMateria[] }) {
  if (!lista.length) return null;
  return (
    <details className="group mt-3 rounded-3xl border border-ac-borde bg-ac-sup" data-testid="practicas-aprobadas">
      <summary className="flex cursor-pointer list-none items-center gap-2 p-4 font-bold [&::-webkit-details-marker]:hidden">
        <Crown className="h-5 w-5 shrink-0 text-ac-casi-t" aria-hidden />
        <span className="flex-1">{lista.length === 1 ? "1 materia aprobada" : `${lista.length} materias aprobadas`}</span>
        <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <p className="px-4 pb-2 text-sm text-muted-foreground">Con el reto de dominio de cada lección todavía puedes sumar puntos extra a tu nota.</p>
      <ul className="px-2 pb-2">
        {lista.map((p) => (
          <li key={p.materia.id}>
            <Link href={`/academia/materia/${p.materia.id}#camino-practicas`} className="flex items-center gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-ac-sup-2">
              <FotoMaestro materia={p.materia} tam={34} />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold leading-snug">{p.materia.titulo}</span>
                {p.extra && (
                  <span className="block text-xs text-muted-foreground">
                    {p.extra.puede > 0
                      ? p.extra.tiene > 0
                        ? `Ya sumaste ${p.extra.tiene} puntos extra. Puedes sumar hasta ${p.extra.puede} más.`
                        : `Puedes sumar hasta ${p.extra.puede} puntos extra.`
                      : "Ya tienes la nota más alta."}
                  </span>
                )}
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function AcademiaPracticar() {
  useTituloAcademia("Practicar");
  const quieto = useReducedMotion();
  const e = useAcademiaEstado();
  const conSesion = !!e.data?.conSesion;
  const inscrito = !!(e.data?.matricula && e.data?.ficha);
  const mias = useMisPracticas(conSesion);
  const companero = useCompanero();
  const [conCompanero] = useState(companeroActivo);
  if (e.isLoading) return <Cargando />;
  if (e.error?.status === 403 || (e.data && !e.data.abierta && !e.data.vistaPrevia)) return <PantallaCerrada />;
  const actual = e.data?.continuar?.materiaId ?? null;
  const d = mias.data;
  const cursa = (d?.materias ?? []).filter((m) => m.estado === "en-curso");
  // la materia en que va, primero (la elige el servidor)
  const enCurso = [...cursa.filter((m) => m.materia.id === actual), ...cursa.filter((m) => m.materia.id !== actual)];
  const aprobadas = (d?.materias ?? []).filter((m) => m.estado === "aprobada");
  const toca = d ? queToca(d.materias, actual) : null;
  const momento = !d ? null : toca?.tipo === "practica" || toca?.tipo === "final" ? "toca" : toca || aprobadas.length ? "alDia" : "nuevo";
  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 pt-6 pb-16" data-testid="practicar">
        <Volver a="/academia/salon" texto="Mi salón" />
        <MenuAcademia actual="practicar" className="mt-3" />
        <h1 className="titulo-academia text-3xl md:text-4xl mt-3 flex items-center gap-2">
          <Flame className="w-8 h-8 text-ac-fuego" fill="currentColor" fillOpacity={0.25} /> Practicar
        </h1>
        <p className="text-muted-foreground mt-2">Aquí está todo lo que practicas y cuenta en tu nota: la práctica de cada lección, la práctica final y corregir tus errores.</p>

        {!conSesion ? (
          <div className="ac-tarjeta mt-6 p-6 text-center">
            <Lock className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="mt-2">Entra con tu cuenta para practicar.</p>
            <a href={loginUrl("/academia/practicar")} className="mt-4 ac-btn px-8">Entrar</a>
          </div>
        ) : (
          <>
            {/* la llama y el compañero presentan la práctica que toca, pegados a su tarjeta de fuego */}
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
              <div className="min-h-[190px] p-5 text-[#3a1500] bg-[linear-gradient(135deg,#ffda70,#ff8a24_55%,#de431d)]" data-testid="practica-que-toca">
                <p className="ac-etiqueta flex items-center gap-1.5 text-[12px] uppercase tracking-wide"><Flame className="w-4 h-4" aria-hidden /> Tu próxima práctica</p>
                {d ? (
                  <LoQueToca toca={toca} inscrito={inscrito} aprobadas={aprobadas.length} />
                ) : mias.isError ? (
                  <>
                    <p className="font-ac-titulo text-xl font-extrabold mt-1">No se pudieron cargar tus prácticas</p>
                    <button type="button" onClick={() => void mias.refetch()} className={BOTON_FUEGO}>Volver a intentar</button>
                  </>
                ) : (
                  <p className="mt-3 h-8 w-3/4 animate-pulse rounded-xl bg-white/30" aria-hidden />
                )}
              </div>
            </motion.div>

            {/* reparar los errores: el tutor los repasa y suma a la nota de prácticas */}
            <TarjetaTutor activo={conSesion} className="mt-5" />

            {(enCurso.length > 0 || aprobadas.length > 0) && (
              <section className="mt-8" aria-labelledby="mis-practicas">
                <h2 id="mis-practicas" className="ac-h-seccion mb-3">Tus prácticas en cada materia</h2>
                {enCurso.length > 0 && (
                  <div className="grid gap-3">
                    {enCurso.map((p) => (
                      <PracticasMateria key={p.materia.id} p={p} />
                    ))}
                  </div>
                )}
                <Aprobadas lista={aprobadas} />
              </section>
            )}

            <ComoFuncionanLasPracticas className="mt-6" />

            <TarjetaMisLogros activo={conSesion} className="mt-5" />
          </>
        )}
      </div>
    </Layout>
  );
}
