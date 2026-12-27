// «Practicar» (/academia/practicar): solo lo que cuenta en la nota (24-dic-2026, pedido de Luis: «que lo esencial sea las
// lecciones, las prácticas, los exámenes, las evaluaciones y reparar los errores»). De arriba abajo: la práctica que toca
// ahora con su botón, los errores por repasar con el tutor (si tiene) y «Tu camino de estrellas»: todas sus materias para
// elegir y, de la elegida, cada práctica con sus estrellas y la práctica final. Después, cómo funcionan y «Mis logros».
// Casi todo sale de una consulta (GET /api/academia/practicas/mias); el camino, de la suya.
// (24-dic) El camino estuvo un día solo en la página de cada materia y Luis lo pidió de vuelta: da puntos, no se esconde.
// Se retiraron de aquí la práctica del día, las metas de hoy y los juegos libres: no daban nota y confundían.
import { useState } from "react";
import { Link } from "wouter";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Flame, Lock } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { useAcademiaEstado } from "@/components/academia/api";
import { loginUrl } from "@/lib/login-redirect";
import { queToca, type TocaPracticar } from "@shared/practicas";
import { useMisPracticas } from "@/components/practicas/api";
import { CaminoDeEstrellas } from "@/components/practicas/camino-materias";
import { TarjetaMisLogros } from "@/components/academia/logros";
import { FilaTutor, TarjetaTutor } from "@/components/practicas/tutor";
import { ComoFuncionanLasPracticas } from "@/components/practicas/como-funcionan";
import { MenuAcademia } from "@/components/academia/menu-academia";
import { Volver } from "@/components/volver";
import { DICHOS_PRACTICAR, EscenaSalon } from "@/components/practicas/escena-actores";
import { companeroActivo } from "@/components/practicas/companero";
import { useCompanero } from "@/components/academia/actor";
import { IrAlPaso } from "@/components/academia/ruta-materia";

const BOTON_FUEGO =
  "mt-3 inline-flex min-h-[48px] px-6 py-2.5 items-center gap-2 rounded-2xl leading-tight bg-white font-ac-ui text-[16px] font-extrabold text-[#a8360f] shadow-[0_4px_0_#a8360f] transition hover:-translate-y-px active:translate-y-[3px] active:shadow-[0_1px_0_#a8360f]";

/** La tarjeta de fuego: la práctica que toca ahora, de qué materia es y su botón. Una sola cosa a la vez. */
function LoQueToca({ toca, inscrito, aprobadas }: { toca: TocaPracticar | null; inscrito: boolean; aprobadas: number }) {
  const materia = toca && <p className="mt-1 text-[15px] font-semibold leading-snug">{toca.materia.titulo}</p>;
  const medias = toca?.leccion?.aMedias ?? toca?.aMedias;
  if (toca?.tipo === "practica" && toca.leccion) {
    return (
      <>
        <p className="font-ac-titulo text-2xl font-extrabold mt-1 leading-tight">{`Práctica de la lección ${toca.leccion.n}`}</p>
        {materia}
        <p className="text-sm mt-1">{medias ? `Quedó a medias: vas en ${medias.hechas} de ${medias.de}.` : "Cuenta en tu nota, y vale tu mejor intento."}</p>
        <IrAlPaso href={`/academia/practica/${toca.leccion.id}`} className={BOTON_FUEGO} testId="practicar-lo-que-toca">
          {medias ? "Seguir la práctica" : "Hacer la práctica"} <ArrowRight className="w-4 h-4 shrink-0" />
        </IrAlPaso>
      </>
    );
  }
  if (toca?.tipo === "final") {
    return (
      <>
        <p className="font-ac-titulo text-2xl font-extrabold mt-1 leading-tight">La práctica final</p>
        {materia}
        <p className="text-sm mt-1">{medias ? `Quedó a medias: vas en ${medias.hechas} de ${medias.de}.` : "Mezcla todas las lecciones y empieza por lo que más te cuesta. Cuenta en tu nota."}</p>
        <IrAlPaso href={`/academia/practicar/mision/${toca.materia.id}`} className={BOTON_FUEGO} testId="practicar-lo-que-toca">
          {medias ? "Seguir la práctica final" : "Hacer la práctica final"} <ArrowRight className="w-4 h-4 shrink-0" />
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
  if (!e.data) return <NoCargo q={e} volver={{ a: "/academia/salon", texto: "Mi salón" }} />;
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
      <div className="sa max-w-2xl mx-auto px-4 pt-6 pb-16" data-testid="practicar">
        <Volver a="/academia/salon" texto="Mi salón" />
        <MenuAcademia actual="practicar" className="mt-3" />
        <h1 className="titulo-academia text-3xl md:text-4xl mt-3 flex items-center gap-2">
          <Flame className="w-8 h-8 text-ac-fuego" fill="currentColor" fillOpacity={0.25} /> Practicar
        </h1>
        <p className="text-muted-foreground mt-1">Cada práctica te da estrellas y cuenta en tu nota.</p>

        {!conSesion ? (
          <div className="ac-tarjeta mt-6 p-6 text-center">
            <Lock className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="mt-2">Entra con tu cuenta para practicar.</p>
            <a href={loginUrl("/academia/practicar")} className="mt-4 ac-btn px-8">Entrar</a>
          </div>
        ) : (
          <>
            {/* la llama y el compañero presentan la práctica que toca, pegados a su tarjeta de fuego */}
            <motion.div initial={quieto ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 overflow-hidden rounded-3xl shadow-[0_10px_24px_#de431d2e]">
              {momento ? (
                <EscenaSalon
                  key={momento}
                  companero={conCompanero ? companero : null}
                  hola={DICHOS_PRACTICAR[momento]}
                  consejos={DICHOS_PRACTICAR.consejos}
                  alto={126}
                  className="rounded-none shadow-none"
                  testid="escena-practicar"
                />
              ) : (
                <div className="ac-escena rounded-none shadow-none" style={{ height: 126 }} aria-hidden />
              )}
              <div className="min-h-[176px] px-5 pb-5 pt-4 text-[#3a1500] bg-[linear-gradient(135deg,#ffda70,#ff8a24_55%,#de431d)]" data-testid="practica-que-toca">
                <p className="ac-etiqueta flex items-center gap-1.5 text-[12px] uppercase tracking-wide"><Flame className="w-4 h-4" aria-hidden /> Tu próxima práctica</p>
                {d ? (
                  <LoQueToca toca={toca} inscrito={inscrito} aprobadas={aprobadas.length} />
                ) : !mias.isLoading ? (
                  <>
                    <p className="font-ac-titulo text-xl font-extrabold mt-1">No se pudieron cargar tus prácticas</p>
                    <button type="button" onClick={() => void mias.refetch()} className={BOTON_FUEGO}>Volver a intentar</button>
                  </>
                ) : (
                  <p className="mt-3 h-8 w-3/4 animate-pulse rounded-xl bg-white/30" aria-hidden />
                )}
              </div>
            </motion.div>

            {/* reparar los errores: si tiene, el tutor va antes del camino; si no, después, a mano para cuando haga falta */}
            <FilaTutor activo={conSesion} className="mt-4" />

            {d && d.materias.length > 0 && (
              <CaminoDeEstrellas materias={[...enCurso, ...aprobadas]} sugerida={toca?.materia.id ?? actual} niveles={(e.data?.niveles ?? []).map((n) => ({ n: n.n, nombre: n.nombre }))} />
            )}

            <TarjetaTutor activo={conSesion} sinErrores className="mt-6" />

            <ComoFuncionanLasPracticas className="mt-5" />

            <TarjetaMisLogros activo={conSesion} className="mt-5" />
          </>
        )}
      </div>
    </Layout>
  );
}
