// La declaración de fe del Ministerio Avivando el Fuego (shared/academia-declaracion.ts): lo que la academia enseña.
// Mientras la Administración no la apruebe en el panel, se muestra como borrador, con los puntos que debe confirmar.
// (25-dic-2026) Cada artículo se abre al tocarlo y sus citas muestran el pasaje (Reina-Valera 1960) ahí mismo.
import { useState } from "react";
import { Link } from "wouter";
import { AlertTriangle, BookOpen, BookOpenText, ChevronRight, ScrollText, ShieldCheck } from "lucide-react";
import { Layout } from "@/components/layout";
import { useDeclaracion } from "@/components/academia/api";
import { CabezaPartes, Parte, usePartes } from "@/components/academia/documento/plegables";
import { Ventana } from "@/components/academia/salon/ventana";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { TextoDeCita } from "@/components/cuaderno/texto";
import { Volver } from "@/components/volver";
import { NOMBRE_ACADEMIA } from "@shared/academia-base";
import { DECLARACION_FE } from "@shared/academia-declaracion";
import { citaVisible, enlaceBiblia, parsearCita, type Cita } from "@shared/citas";

const fechaLarga = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
const IDS = DECLARACION_FE.articulos.map((a) => `articulo-${a.n}`);

/** Una cita: al tocarla muestra su pasaje; si no se reconoce, queda escrita. */
function CitaDelArticulo({ texto, alAbrir }: { texto: string; alAbrir: (c: Cita) => void }) {
  const c = parsearCita(texto);
  if (!c) return <span className="dc-cita" data-no-traducir>{texto}</span>;
  return <button type="button" className="dc-cita" onClick={() => alAbrir(c)} data-testid="declaracion-cita"><BookOpen aria-hidden /> <span>{texto}</span></button>;
}

export default function AcademiaDeclaracion() {
  const q = useDeclaracion();
  useTituloAcademia("Declaración de fe");
  const partes = usePartes(IDS, IDS[0]);
  const [cita, setCita] = useState<Cita | null>(null);
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  const aprobada = q.data?.aprobacion ?? null;
  return (
    <Layout>
      <article className="sa campus-pagina dc-pagina" data-nivel={0} data-testid="declaracion-fe">
        <Volver a="/academia" texto="Academia" />
        <header className="sa-hero dc-hero">
          <p className="sa-ante">{NOMBRE_ACADEMIA}</p>
          <h1 tabIndex={-1}>{DECLARACION_FE.titulo}</h1>
          <p>{DECLARACION_FE.intro}</p>
          {aprobada && (
            <div className="sa-datos">
              <span className="sa-chip" data-testid="declaracion-aprobada"><ShieldCheck aria-hidden /> <span><span>{`Aprobada el ${fechaLarga(aprobada.fecha)}`}</span> · <span data-no-traducir>{aprobada.por}</span></span></span>
            </div>
          )}
        </header>

        {q.data && !aprobada && (
          <div className="sa-avisos" role="note" data-testid="declaracion-borrador">
            <div className="sa-aviso">
              <i aria-hidden><AlertTriangle /></i>
              <span>
                Borrador
                <small>{q.data?.cambio ? "El texto cambió después de su aprobación: falta aprobarlo otra vez." : "Falta que la Administración del Ministerio la apruebe."}</small>
                <small>Los puntos marcados «A confirmar» son en los que las iglesias pentecostales difieren: los decide el Ministerio antes de aprobarla.</small>
              </span>
            </div>
          </div>
        )}

        <section aria-labelledby="declaracion-articulos">
          <CabezaPartes id="declaracion-articulos" titulo="Lo que creemos" partes={partes} testId="declaracion-todo" />
          <div className="dc-partes">
            {DECLARACION_FE.articulos.map((a) => (
              <Parte key={a.n} id={`articulo-${a.n}`} marca={a.n} titulo={a.titulo} partes={partes} testId="declaracion-articulo">
                <p className="dc-texto">{a.texto}</p>
                <div className="dc-citas">{a.refs.map((r) => <CitaDelArticulo key={r} texto={r} alAbrir={setCita} />)}</div>
                {!aprobada && "aConfirmar" in a && a.aConfirmar && (
                  <p className="dc-confirmar" data-testid="declaracion-a-confirmar"><strong>A confirmar:</strong> <span>{a.aConfirmar}</span></p>
                )}
              </Parte>
            ))}
          </div>
        </section>

        <div className="mt-6 grid gap-2.5">
          <Link href="/academia/reglamento" className="sa-aviso" data-testid="declaracion-reglamento">
            <i aria-hidden><ScrollText /></i>
            <span>El reglamento académico<small>Cómo se estudia, se evalúa y se avanza en la academia.</small></span>
            <ChevronRight aria-hidden />
          </Link>
        </div>
        <p className="dc-version"><span>{`Versión del ${fechaLarga(`${DECLARACION_FE.version}T12:00:00`)}`}</span> · <span>Citas de la Reina-Valera 1960</span></p>
      </article>
      {cita && (
        <Ventana
          titulo={citaVisible(cita)}
          sobre="Reina-Valera 1960"
          testId="declaracion-pasaje"
          alCerrar={() => setCita(null)}
          pie={(v) => <Link href={enlaceBiblia(cita)} className="sa-boton" onClick={v.ir(enlaceBiblia(cita))}><BookOpenText aria-hidden /> <span>Leer el capítulo completo</span></Link>}
        >
          {() => <div className="dc-pasaje" data-no-traducir><TextoDeCita cita={cita} /></div>}
        </Ventana>
      )}
    </Layout>
  );
}
