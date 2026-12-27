// La portada de la Academia Avivando el Fuego (docs/academia.md), para quien todavía no estudia: quien ya está inscrito
// entra a su salón (/academia/salon, desde el 13-dic-2026) y llega aquí solo con ?portada=1. Desde el 22-dic-2026 va en
// este orden, por pedido de Luis («lo primero que vean sea en dónde acceder, cómo inscribirse, sepan dónde buscar… la
// información que va a adquirir y en qué se va a preparar»):
// - qué es la academia y el botón dorado (inscribirse, o entrar a su salón), en la primera pantalla del teléfono;
// - «Empieza en 3 pasos», con el paso en que va;
// - el buscador y el plan de estudios: cada nivel plegado, el suyo abierto, y cada materia con lo que trae y su botón;
// - «Especialidades» y «Cómo se estudia y se evalúa».
// (25-dic) rehecha con el diseño del salón: lo que se recibe, las preguntas de siempre y el botón que acompaña en el
// teléfono van después o por encima, sin cambiar ese orden. Las piezas están en components/academia/portada/.
import { Link, Redirect, useSearch } from "wouter";
import { Award, BookOpen, ScrollText, Search } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { loginUrl } from "@/lib/login-redirect";
import { LEMA } from "@shared/academia-base";
import { useAcademiaEstado } from "@/components/academia/api";
import { MisAsignacionesPortada } from "@/components/academia/asignaciones";
import { estaInscrito } from "@/components/academia/boton-materia";
import { BuscarAcademia } from "@/components/academia/buscar-academia";
import { GuiaCampus, PatioAcademia } from "@/components/academia/campus";
import { EmblemaAcademia } from "@/components/academia/emblema";
import { IconoCampus, type ClaveCampus } from "@/components/academia/iconos-campus";
import { TarjetaAcompanados } from "@/components/academia/mentores";
import { PestanasClases } from "@/components/academia/pestanas-clases";
import { BarraEntrada, BotonEntrada, EmpiezaAqui, RecienAbiertas } from "@/components/academia/portada/entrada";
import { Especialidades, IdeasDeBusqueda, NivelPlegable, TituloEtapa } from "@/components/academia/portada/plan";
import { AsiSeEvalua, CaminoDeUnaMateria, Cierre, LoQueRecibes, Preguntas } from "@/components/academia/portada/saber";
import { nivelActual } from "@/components/academia/salon/mapa-niveles";
import { AvisoVistaPrevia, Cargando, PantallaCerrada } from "@/components/academia/ui";
import { NoCargo } from "@/components/academia/pagina-cerrada";
import { Contador } from "@/components/academia/vivo";

export default function AcademiaPage() {
  const q = useAcademiaEstado();
  useTituloAcademia(null);
  // (13-dic) quien ya estudia entra a su salón; la portada sigue a la mano con ?portada=1 (el enlace del pie del salón)
  const verPortada = new URLSearchParams(useSearch()).has("portada");
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!q.data) return <NoCargo q={q} volver={{ a: "/", texto: "Inicio" }} />;
  const e = q.data;
  if (e.conSesion && e.matricula && e.ficha && !verPortada) return <Redirect to="/academia/salon" replace />;
  // las de los niveles y las de las especialidades, como las cuenta el catálogo al que lleva la cifra
  const totalMaterias = e.niveles.reduce((a, n) => a + n.materias.length, 0) + e.especialidades.reduce((a, s) => a + s.materias.length, 0);
  const inscrito = estaInscrito(e);
  const actual = nivelActual(e);
  const cifras: { id: string; v: string; t: string; ayuda: string; href: string; icono: ClaveCampus }[] = [
    { id: "niveles", v: String(e.niveles.length), t: "Niveles", ayuda: "Ver el plan", href: "#plan", icono: "camino" },
    { id: "materias", v: String(totalMaterias), t: "Materias", ayuda: "Ver el catálogo", href: "/academia/catalogo", icono: "versos" },
    { id: "especialidades", v: String(e.especialidades.length), t: "Especialidades", ayuda: "Ver cuáles son", href: "/academia/catalogo?ver=especialidades", icono: "honor" },
    { id: "gratis", v: "$0", t: "Gratis", ayuda: "Cómo se estudia", href: "#metodo", icono: "materias" },
  ];

  return (
    <Layout>
      <div className="sa" data-testid="pagina-academia">
        {/* El orden lo pidió Luis (22-dic-2026): qué es la academia y el botón de inscribirse, en la primera pantalla del
            teléfono; cómo empezar; dónde buscar, y las materias a la vista con su botón. Nada grande va antes.
            Lo vigila server/academia-orden-paginas.test.ts. */}
        <div className="campus-portada">
          <div className="po-marco">
            {e.conSesion && <PestanasClases actual="academia" className="mb-4" />}
            <section aria-labelledby="campus-nombre" className="po-hero">
              <PatioAcademia />
              <div className="po-presentacion">
                <p className="po-kicker"><EmblemaAcademia animado className="h-6 w-6" /> <span>Instituto de formación ministerial</span></p>
                <h1 id="campus-nombre" tabIndex={-1} data-guia-foco data-testid="academia-titulo">Academia <span>Avivando el Fuego</span></h1>
                <blockquote>«{LEMA.frase}» <cite>{LEMA.ref}</cite></blockquote>
                <p>Estudia la Biblia a tu ritmo, desde los primeros pasos de la fe hasta el ministerio.</p>
                <div className="po-acciones">
                  <BotonEntrada e={e} lugar="arriba" />
                  {!e.conSesion && <a href={loginUrl("/academia")} className="po-ya" data-testid="portada-entrar">Ya tengo cuenta: entrar</a>}
                </div>
              </div>
            </section>
            <nav aria-label="La academia en números" className="campus-cifras">
              {cifras.map((c) => {
                const cuerpo = (
                  <>
                    <IconoCampus tipo={c.icono} />
                    <strong><Contador texto={c.v} /></strong>
                    <span>{c.t}</span>
                    <span className="sr-only">{c.ayuda}</span>
                  </>
                );
                return c.href.startsWith("/academia")
                  ? <Link key={c.id} href={c.href} data-testid={`portada-cifra-${c.id}`}>{cuerpo}</Link>
                  : <a key={c.id} href={c.href} data-testid={`portada-cifra-${c.id}`}>{cuerpo}</a>;
              })}
            </nav>
            {!inscrito && <EmpiezaAqui e={e} />}
            {!inscrito && <GuiaCampus lugar="academia" />}
          </div>
          {e.vistaPrevia && <AvisoVistaPrevia />}
          <RecienAbiertas lista={e.recienAbiertas ?? []} />
          {e.conSesion && (
            <div className="po-marco">
              <TarjetaAcompanados activo className="mt-2" />
              <MisAsignacionesPortada activo />
            </div>
          )}

          {/* ═══ PLAN DE ESTUDIOS ═══ */}
          <section id="plan" className="po-seccion" data-testid="portada-plan">
            <p className="po-ante">Plan de estudios</p>
            <h2 tabIndex={-1}>Tu camino de formación</h2>
            <p className="po-texto">Cinco niveles en tres etapas. Toca un nivel para ver sus materias.</p>
            <BuscarAcademia id="portada-buscar" />
            <IdeasDeBusqueda />
            {e.etapas.map((etapa, i) => (
              <div key={etapa.id} className="po-etapa">
                <TituloEtapa etapa={etapa} numero={i + 1} />
                <div className="pl-niveles">
                  {e.niveles.filter((n) => n.etapa === etapa.id).map((n) => (
                    <NivelPlegable key={n.n} e={e} n={n} aqui={n.n === actual?.n} abiertoAlInicio={actual ? n.n === actual.n : n.n === 1} />
                  ))}
                </div>
              </div>
            ))}
          </section>

          {/* ═══ ESPECIALIDADES ═══ */}
          <Especialidades e={e} />

          {/* ═══ CÓMO SE ESTUDIA ═══ */}
          <section id="metodo" className="po-seccion">
            <p className="po-ante">Método</p>
            <h2 tabIndex={-1}>Cómo se estudia y se evalúa</h2>
            <CaminoDeUnaMateria />
            <AsiSeEvalua />
          </section>

          <LoQueRecibes e={e} />
          <Preguntas e={e} />

          <div className="po-pie">
            <Cierre e={e} />
            <nav aria-label="Más de la academia" className="sa-mas">
              <Link href="/academia/reglamento" data-testid="academia-reglamento"><ScrollText aria-hidden /> <span>Reglamento académico</span></Link>
              <Link href="/academia/declaracion-de-fe" data-testid="academia-declaracion"><BookOpen aria-hidden /> <span>Declaración de fe</span></Link>
              <Link href="/academia/verificar"><Award aria-hidden /> <span>Verificar un documento</span></Link>
              <Link href="/academia/recursos" data-testid="academia-recursos"><Search aria-hidden /> <span>Recursos de estudio</span></Link>
              <GuiaCampus lugar="academia" enlace />
            </nav>
          </div>
        </div>
      </div>
      {!inscrito && <BarraEntrada e={e} />}
    </Layout>
  );
}
