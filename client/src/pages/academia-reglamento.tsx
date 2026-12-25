// El reglamento académico de la academia (shared/academia-reglamento.ts, REGLAMENTO): página pública, sin cuenta.
// (25-dic-2026) Primero, lo que más se pregunta en cifras y el código de honor; después, cada sección plegada con su
// ícono. Un enlace con #seccion-4 llega a la suya. Las cifras salen de las mismas reglas que usa el sistema.
import { Link } from "wouter";
import {
  Activity, ArrowRight, Award, BookOpenText, ChevronRight, ClipboardCheck, GraduationCap, HandHeart, Handshake, IdCard, Layers, LockKeyhole, SearchCheck, type LucideIcon,
} from "lucide-react";
import { Layout } from "@/components/layout";
import { useAcademiaEstado } from "@/components/academia/api";
import { estaInscrito } from "@/components/academia/boton-materia";
import { CabezaPartes, Parte, usePartes } from "@/components/academia/documento/plegables";
import { useTituloAcademia } from "@/components/academia/titulo";
import { enlaceInscripcion } from "@/components/academia/ui";
import { Volver } from "@/components/volver";
import { APRUEBA, APRUEBA_INTEGRAL, DIAS_APELACION, HONORES, LEMA, NOMBRE_ACADEMIA } from "@shared/academia-base";
import { CODIGO_HONOR, REGLAMENTO } from "@shared/academia-reglamento";

/** Un ícono por sección, en su orden (los títulos traen su número: «4. La evaluación»). */
const ICONOS: LucideIcon[] = [GraduationCap, IdCard, Layers, ClipboardCheck, Handshake, SearchCheck, Activity, Award, LockKeyhole, BookOpenText, HandHeart];
const SECCIONES = REGLAMENTO.secciones.map((s, i) => ({ ...s, id: `seccion-${i + 1}`, n: i + 1, icono: ICONOS[i] ?? BookOpenText }));
const IDS = SECCIONES.map((s) => s.id);
const fechaLarga = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });

export default function AcademiaReglamento() {
  useTituloAcademia("Reglamento académico");
  // (la página no espera el estado: solo cambia lo del final y la fecha de quien ya se inscribió)
  const e = useAcademiaEstado().data;
  const inscrito = !!e && estaInscrito(e);
  const partes = usePartes(IDS);
  return (
    <Layout>
      <div className="sa campus-pagina dc-pagina" data-nivel={0} data-testid="pagina-reglamento">
        <Volver a={inscrito ? "/academia/salon" : "/academia"} texto={inscrito ? "Mi salón" : "Academia"} />
        <header className="sa-hero dc-hero">
          <p className="sa-ante">{NOMBRE_ACADEMIA}</p>
          <h1 tabIndex={-1} data-testid="reglamento-titulo">{REGLAMENTO.titulo}</h1>
          <blockquote>«{LEMA.frase}» <cite>{LEMA.ref}</cite></blockquote>
          {inscrito && e?.matricula && <div className="sa-datos"><span className="sa-chip" data-testid="reglamento-aceptado"><ClipboardCheck aria-hidden /> <span>{`Lo aceptaste el ${fechaLarga(e.matricula.desde)}`}</span></span></div>}
        </header>

        <section aria-labelledby="reglamento-esencial">
          <div className="sa-titulo"><h2 id="reglamento-esencial">Lo esencial</h2></div>
          <ul className="dc-cifras" data-testid="reglamento-cifras">
            <li><strong>{APRUEBA}</strong><span>para aprobar una materia</span></li>
            <li><strong>{APRUEBA_INTEGRAL}</strong><span>en el examen que cierra cada nivel</span></li>
            <li><strong>{HONORES}</strong><span>de promedio para los honores</span></li>
            <li><strong>{DIAS_APELACION}</strong><span>días para pedir la revisión de una nota</span></li>
          </ul>
        </section>

        <section className="sa-tarjeta dc-honor" aria-labelledby="reglamento-honor" data-testid="reglamento-honor">
          <h2 id="reglamento-honor"><Handshake aria-hidden /> <span>El código de honor</span></h2>
          <blockquote>{CODIGO_HONOR}</blockquote>
          <small>Se acepta al inscribirse y antes de cada examen.</small>
        </section>

        <section aria-labelledby="reglamento-secciones">
          <CabezaPartes id="reglamento-secciones" titulo="El reglamento completo" partes={partes} testId="reglamento-todo" />
          <div className="dc-partes">
            {SECCIONES.map(({ id, icono: Icono, titulo, puntos }) => (
              <Parte key={id} id={id} marca={<Icono />} titulo={titulo} partes={partes} testId="reglamento-seccion">
                <ul>{puntos.map((p) => <li key={p}>{p}</li>)}</ul>
              </Parte>
            ))}
          </div>
        </section>

        <div className="mt-6 grid gap-2.5">
          <Link href="/academia/declaracion-de-fe" className="sa-aviso" data-testid="reglamento-declaracion">
            <i aria-hidden><BookOpenText /></i>
            <span>Lo que la academia enseña<small>La declaración de fe del Ministerio.</small></span>
            <ChevronRight aria-hidden />
          </Link>
          {!inscrito && <Link href={enlaceInscripcion()} className="campus-cta mt-2" data-testid="reglamento-inscribirme"><span>Inscribirme gratis</span> <ArrowRight aria-hidden /></Link>}
        </div>
        <p className="dc-version">{`Versión del ${fechaLarga(`${REGLAMENTO.version}T12:00:00`)}`}</p>
      </div>
    </Layout>
  );
}
