// La página de una especialidad (server/academia-especialidad.ts): sus cinco materias con el avance del alumno, el
// trabajo final que las integra y el Certificado de Especialidad, que sale solo con las cinco materias y el trabajo
// aprobados. El trabajo se escribe aquí, con el contador de palabras: hay 3 entregas y cuenta la mejor; la respuesta
// modelo se ve después de la última.
import { useState } from "react";
import { Link, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Award, PenLine, Send } from "lucide-react";
import { Layout } from "@/components/layout";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { loginUrl } from "@/lib/login-redirect";
import { NOMBRE_ACADEMIA, medallaDe, type EspecialidadDetalle } from "@shared/academia-base";
import { entregarTrabajo, useAcademiaEstado, useEspecialidad } from "@/components/academia/api";
import { AccesoEspecialidades, IconoEspecialidad, MateriasEspecialidad, nivelHecho } from "@/components/academia/especialidades";
import { EscritaCorregida } from "@/components/academia/examen/revision";
import { AvisoInscripcion, AvisoVistaPrevia, BarraAvance, Cargando, NotaMedalla, PantallaCerrada } from "@/components/academia/ui";
import { Volver } from "@/components/volver";

const palabras = (t: string) => t.split(/\s+/).filter(Boolean).length;

function TrabajoFinal({ d }: { d: EspecialidadDetalle }) {
  const qc = useQueryClient();
  const [texto, setTexto] = useState("");
  const [pegado, setPegado] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = d.trabajo!;
  const n = palabras(texto);
  const puede = d.conSesion && !t.falta.length && !t.cerrado;
  const entregar = async () => {
    setOcupado(true);
    setError(null);
    try {
      const nueva = await entregarTrabajo(d.id, texto, pegado);
      qc.setQueryData(["academia", "especialidad", d.id], nueva);
      void qc.invalidateQueries({ queryKey: ["academia", "estado"] });
      void qc.invalidateQueries({ queryKey: ["academia", "certificados"] });
      setTexto("");
      setPegado(false);
      document.getElementById("trabajo-final")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  };
  return (
    <section id="trabajo-final" className="space-y-4 scroll-mt-24" data-testid="trabajo-final">
      <div>
        <h2 className="font-display text-2xl font-bold flex items-center gap-2"><PenLine className="w-6 h-6 text-ac-fuego" /> El trabajo final</h2>
        <p className="text-muted-foreground mt-1">
          Un escrito de {t.min} a {t.max} palabras que une lo aprendido en las cinco materias, con tus palabras y con citas de la Biblia. Se entrega con las
          cinco materias aprobadas. Lo corrige el sistema idea por idea y lo puede revisar la Administración. Tienes {t.maxEntregas} entregas y cuenta la
          mejor; se aprueba con 70. No tiene reloj: escríbelo con calma.
        </p>
      </div>

      <div className="glass-card p-5" data-testid="trabajo-consigna">
        <p className="data-label mb-2">La consigna</p>
        <p className="text-[16px] leading-7">{t.pregunta}</p>
        {d.conSesion && <p className="text-xs text-muted-foreground mt-3">Entregas: {t.entregas} de {t.maxEntregas}{t.mejor != null ? ` · Mejor nota: ${t.mejor}` : ""}</p>}
      </div>

      {t.ultimo && (
        <div data-testid="trabajo-resultado">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <h3 className="font-display text-xl font-bold">{t.entregas >= t.maxEntregas ? "Tu última entrega" : `Tu entrega ${t.entregas} de ${t.maxEntregas}`}</h3>
            <NotaMedalla nota={t.ultimo.nota} medalla={t.ultimo.medalla} />
          </div>
          {t.ultimo.escritas.map((w, i) => <EscritaCorregida key={i} w={w} />)}
          {t.entregas < t.maxEntregas && !d.certificado && (
            <p className="text-sm text-muted-foreground">Mira qué ideas faltaron y vuelve a escribirlo: cuenta la mejor de tus entregas. La respuesta modelo se muestra después de la última.</p>
          )}
        </div>
      )}

      {d.conSesion && t.falta.length > 0 && <p className="glass-card p-4 text-sm" data-testid="trabajo-falta">Para entregarlo te falta {t.falta.join(" y ")}.</p>}
      {t.cerrado && <p className="glass-card p-4 text-sm" data-testid="trabajo-cerrado">{t.cerrado}</p>}

      {puede && (
        <div className="glass-card p-5 space-y-3" data-testid="trabajo-formulario">
          <label className="text-sm font-medium block" htmlFor="trabajo-texto">{t.entregas ? `Tu entrega ${t.entregas + 1} de ${t.maxEntregas}` : "Tu trabajo final"}</label>
          <Textarea
            id="trabajo-texto"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onPaste={() => setPegado(true)}
            rows={18}
            maxLength={14000}
            className="text-[16px] leading-7"
            data-testid="trabajo-texto"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className={n < t.min || n > t.max ? "text-ac-pri-texto" : "text-ac-bien-t"} data-testid="trabajo-palabras">
              {n} palabras (de {t.min} a {t.max})
            </span>
            {pegado && <span className="text-xs text-muted-foreground">Pegaste texto: queda anotado para la revisión.</span>}
          </div>
          <Button className="fire-btn-primary" disabled={ocupado || n < t.min || n > t.max} onClick={entregar} data-testid="trabajo-entregar">
            <Send className="w-4 h-4 mr-1.5" /> {ocupado ? "Corrigiendo…" : "Entregar"}
          </Button>
          {error && <p role="alert" className="text-sm text-ac-mal-t">{error}</p>}
        </div>
      )}
    </section>
  );
}

export default function AcademiaEspecialidad() {
  const { especialidadId } = useParams<{ especialidadId: string }>();
  const q = useEspecialidad(especialidadId);
  // (las materias con su botón y su candado, del mismo estado que usan la portada y el catálogo)
  const e = useAcademiaEstado().data;
  const esp = e?.especialidades.find((x) => x.id === especialidadId);
  useTituloAcademia(q.data ? `Especialidad · ${q.data.nombre}` : "Especialidad");
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!q.data) {
    return (
      <Layout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center">
          <p className="text-lg mb-5">{q.error?.message ?? "No se encontró la especialidad."}</p>
          <Link href="/academia"><Button variant="outline">Volver a la academia</Button></Link>
        </div>
      </Layout>
    );
  }
  const d = q.data;
  const total = d.materias.length;
  const listas = d.materias.filter((m) => m.estado !== "en-preparacion").length;
  const volver = `/academia/especialidad/${d.id}`;
  return (
    <Layout>
      {d.vistaPrevia && <AvisoVistaPrevia />}
      <div className="campus-pagina max-w-5xl mx-auto px-4 pt-6 pb-16 space-y-8">
        <Volver a="/academia" texto={NOMBRE_ACADEMIA} />
        <header>
          <p className="data-label text-ac-pri-texto">Especialidad</p>
          <h1 className="titulo-academia text-3xl md:text-4xl mt-1.5 flex items-center gap-3"><IconoEspecialidad id={d.id} /> {d.nombre}</h1>
          <p className="text-muted-foreground mt-2 max-w-3xl">{d.resumen}</p>
          <p className="text-sm text-muted-foreground mt-2 max-w-3xl">
            Tiene {total} materias y un trabajo final. Con las {total} y el trabajo final aprobados, recibes el Certificado de Especialidad en {d.nombre}.
          </p>
        </header>

        {!d.conSesion && (
          <div className="glass-card p-4 flex flex-col sm:flex-row sm:items-center gap-3" role="note">
            <p className="text-sm flex-1">Entra con tu cuenta para ver tu avance en la especialidad.</p>
            <a href={loginUrl(volver)}><span className="ac-btn min-h-[44px] px-5 text-sm cursor-pointer">Entrar</span></a>
          </div>
        )}
        {d.conSesion && d.trabajo?.falta.includes("inscribirte en la academia") && (
          <AvisoInscripcion texto="Para estudiar la especialidad y guardar tu avance, primero inscríbete en la academia." volver={volver} />
        )}

        {d.certificado && (
          <section className="glass-card p-5 flex flex-col sm:flex-row sm:items-center gap-4 border border-ac-pri/30" data-testid="especialidad-certificado">
            {d.nota != null && <NotaMedalla nota={d.nota} medalla={medallaDe(d.nota)} />}
            <div className="flex-1">
              <p className="font-semibold flex items-center gap-2"><Award className="w-5 h-5 text-ac-fuego" /> Completaste la especialidad{d.honores ? ", con honores" : ""}</p>
              <p className="text-sm text-muted-foreground">Tu nota es el promedio de las {total} materias y del trabajo final.</p>
            </div>
            <Link href={`/academia/certificado/${d.certificado}`}><Button className="fire-btn-primary">Ver mi certificado <ArrowRight className="w-4 h-4 ml-1.5" /></Button></Link>
          </section>
        )}

        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-2xl font-bold">Las materias</h2>
            {d.conSesion ? (
              <div className="w-full sm:w-64"><BarraAvance valor={d.aprobadas} de={total} etiqueta={`${d.aprobadas} de ${total} materias aprobadas`} /></div>
            ) : (
              <span className="text-sm text-muted-foreground">{listas < total ? `${listas} de ${total} materias abiertas` : `${total} materias y un trabajo final`}</span>
            )}
          </div>
          {e && esp ? (
            <>
              {/* (24-dic) quien no completó el Nivel 1 ve qué le falta; los demás, sus materias con el botón */}
              {nivelHecho(e) < 1 && <AccesoEspecialidades e={e} />}
              <MateriasEspecialidad e={e} materias={esp.materias} />
            </>
          ) : (
            <div className="h-72 rounded-2xl bg-muted animate-pulse" aria-hidden />
          )}
        </section>

        {d.trabajo ? (
          <TrabajoFinal d={d} />
        ) : (
          <section className="glass-card p-5" data-testid="trabajo-en-preparacion">
            <h2 className="font-display text-xl font-bold flex items-center gap-2"><PenLine className="w-5 h-5 text-ac-fuego" /> El trabajo final</h2>
            <p className="text-sm text-muted-foreground mt-1">Se publica cuando la especialidad tenga sus {total} materias listas.</p>
          </section>
        )}
      </div>
    </Layout>
  );
}
