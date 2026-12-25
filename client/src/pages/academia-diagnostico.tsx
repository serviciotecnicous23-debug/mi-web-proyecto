// La prueba diagnóstica (server/academia-diagnostico.ts; rediseñada el 25-dic-2026): qué es, mi último resultado con la
// sugerencia de por dónde empezar, cómo me fue en cada materia y cuáles podría aprobar por suficiencia. La prueba misma
// está en /academia/diagnostico/prueba.
import { useState } from "react";
import { Link } from "wouter";
import { ArrowRight, Award, BarChart3, Check, Clock, Compass, ListChecks, Play, Repeat, ShieldCheck, Sprout, Target } from "lucide-react";
import { DIAGNOSTICO, NOMBRE_ACADEMIA, textoSegundos, type DiagnosticoMateria } from "@shared/academia-base";
import { useCompanero } from "@/components/academia/actor";
import { baseDiagnostico, useDiagnostico, useMapaAcademia } from "@/components/academia/api";
import { PantallaExamen } from "@/components/academia/examen";
import { CabezaParte } from "@/components/academia/materia/partes";
import { PaginaCerrada } from "@/components/academia/pagina-cerrada";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada } from "@/components/academia/ui";
import { Layout } from "@/components/layout";
import { companeroActivo } from "@/components/practicas/companero";
import { DICHOS_DIAGNOSTICO, EscenaSalon } from "@/components/practicas/escena-actores";
import { Volver } from "@/components/volver";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";
import "@/components/academia/materia/materia.css";
import "@/components/practicas/inicio.css";
import "@/components/academia/examen/examen.css";

const fechaLarga = (iso: string) => new Date(iso).toLocaleDateString("es", { day: "numeric", month: "long" });

export function AcademiaDiagnosticoPrueba() {
  return (
    <PantallaExamen
      destino={{
        base: baseDiagnostico,
        tipo: "diagnostico",
        titulo: "Prueba diagnóstica",
        de: NOMBRE_ACADEMIA,
        volver: { href: "/academia/diagnostico", texto: "La prueba diagnóstica" },
        nivel: null,
        detalle: `${DIAGNOSTICO.porMateria} preguntas de cada materia de los Niveles 1 y 2.`,
      }}
    />
  );
}

/** Cómo le fue en cada materia, por nivel: un punto por cada pregunta, lleno si la respondió bien. */
function PorMateria({ materias }: { materias: DiagnosticoMateria[] }) {
  const nombres = useMapaAcademia().data?.niveles;
  const niveles = [...new Set(materias.map((m) => m.nivel))].sort((a, b) => (a ?? 9) - (b ?? 9));
  return (
    <section className="mt-parte" data-testid="diagnostico-materias">
      <CabezaParte icono={BarChart3} titulo="Cómo te fue en cada materia" detalle="Un punto por cada pregunta: lleno, si la respondiste bien." />
      <div className="ex-niveles">
        {niveles.map((n) => {
          const suyas = materias.filter((m) => m.nivel === n);
          const bien = suyas.reduce((s, m) => s + m.aciertos, 0);
          const de = suyas.reduce((s, m) => s + m.de, 0);
          const nombre = nombres?.find((x) => x.n === n)?.nombre;
          return (
            <div key={n ?? 0} className="sa-tarjeta" data-nivel={n ?? 0}>
              <h3><span>{nombre ? `Nivel ${n} · ${nombre}` : n ? `Nivel ${n}` : "Especialidades"}</span> <b>{`${bien} de ${de}`}</b></h3>
              <ul>
                {suyas.map((m) => (
                  <li key={m.id}>
                    <Link href={`/academia/materia/${m.id}`}>{m.titulo}</Link>
                    <span role="img" aria-label={`${m.aciertos} de ${m.de} bien`}>
                      {Array.from({ length: m.de }, (_, i) => <i key={i} data-si={i < m.aciertos || undefined} />)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function AcademiaDiagnostico() {
  const q = useDiagnostico();
  const companero = useCompanero();
  const [conCompanero] = useState(companeroActivo);
  useTituloAcademia("Prueba diagnóstica");
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  if (!q.data) {
    const sinCuenta = q.error?.status === 401;
    return (
      <PaginaCerrada
        titulo="Prueba diagnóstica"
        mensaje={sinCuenta ? "Entra con tu cuenta y, con unas pocas preguntas, sabrás por dónde te conviene empezar. Es gratis." : q.error?.message ?? "No se pudo abrir la prueba."}
        volver={{ a: "/academia", texto: "Academia" }}
        icono={Compass}
        testId="diagnostico-sin-cuenta"
      >
        {sinCuenta ? (
          <>
            <a href={registroUrl("/academia/diagnostico")} className="campus-cta"><span>Crear mi cuenta gratis</span> <ArrowRight aria-hidden /></a>
            <a href={loginUrl("/academia/diagnostico")} className="sa-enlace">Ya tengo cuenta: entrar</a>
          </>
        ) : (
          <button type="button" className="campus-cta" onClick={() => void q.refetch()}><span>Intentar otra vez</span></button>
        )}
      </PaginaCerrada>
    );
  }
  const d = q.data;
  const u = d.ultimo;
  const s = u?.sugerencia;
  // el servidor los calcula con el tiempo de cada pregunta (más si es larga); si no llegan, el tiempo base
  const minutos = Math.max(5, 5 * Math.round((d.minutos ?? (d.preguntas * DIAGNOSTICO.segundos) / 60) / 5));
  const puede = !u?.repetirDesde;
  return (
    <Layout>
      <div className="sa campus-pagina pr-pagina ex-pagina" data-nivel={s?.nivel ?? 0} data-vista="diagnostico" data-testid="pagina-diagnostico">
        <Volver a="/academia" texto="Academia" />
        <header className="sa-hero pr-portada ex-portada" data-escena="">
          <EscenaSalon companero={conCompanero ? companero : null} hola={u ? DICHOS_DIAGNOSTICO.listo : DICHOS_DIAGNOSTICO.hola} consejos={DICHOS_DIAGNOSTICO.consejos} alto={132} testid="escena-diagnostico" />
          <div className="pr-panel" data-testid={u ? "diagnostico-resultado" : undefined}>
            <p className="sa-ante">{u ? `Tu resultado del ${fechaLarga(u.fecha)}` : NOMBRE_ACADEMIA}</p>
            <h1>Prueba diagnóstica</h1>
            <ul className="sa-datos">
              {u ? (
                <li className="sa-chip" data-tono="oro"><ListChecks aria-hidden /> <span>{`${u.aciertos} de ${u.de} bien`}</span></li>
              ) : (
                <>
                  <li className="sa-chip"><ListChecks aria-hidden /> <span>{`${d.preguntas} preguntas`}</span></li>
                  <li className="sa-chip"><Clock aria-hidden /> <span>{`Unos ${minutos} min`}</span></li>
                  <li className="sa-chip"><ShieldCheck aria-hidden /> <span>Sin nota</span></li>
                </>
              )}
            </ul>
            <p className="ex-dice" data-testid={s ? "diagnostico-sugerencia" : undefined}>
              {s ? s.texto : "Responde lo que sepas y te decimos por dónde te conviene empezar y qué materias ya conoces."}
            </p>
            <div className="mt-hacer">
              {s?.empezar && (
                <Link href={`/academia/materia/${s.empezar.materiaId}`} className="campus-cta" data-testid="diagnostico-ir">
                  <Sprout aria-hidden /> <span><span>Empezar por aquí</span> <small>{s.empezar.titulo}</small></span>
                </Link>
              )}
              {puede ? (
                <Link href="/academia/diagnostico/prueba" className={s?.empezar ? "sa-boton" : "campus-cta"} data-tono={s?.empezar ? "vidrio" : undefined} data-testid="diagnostico-empezar">
                  {u ? <Repeat aria-hidden /> : <Play fill="currentColor" aria-hidden />} <span>{u ? "Repetir la prueba" : "Hacer la prueba"}</span>
                </Link>
              ) : (
                <p className="pr-nota-pie">{`La puedes repetir desde el ${fechaLarga(u!.repetirDesde!)}.`}</p>
              )}
            </div>
          </div>
        </header>

        {!!s?.suficiencia.length && (
          <section className="mt-parte" data-testid="diagnostico-suficiencia">
            <CabezaParte icono={Award} titulo="Podrías aprobarlas de una vez" detalle="Respondiste todo bien en estas materias: si ya las dominas, da su examen de suficiencia." />
            <div className="sa-tarjeta ex-repasar">
              <ul>
                {s.suficiencia.map((m) => (
                  <li key={m.materiaId}>
                    <Link href={`/academia/suficiencia/${m.materiaId}`}>
                      <i aria-hidden><Check strokeWidth={3} /></i>
                      <span><strong>{m.titulo}</strong> <small>Ver su examen de suficiencia</small></span>
                      <ArrowRight aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {u && <PorMateria materias={u.porMateria} />}

        {puede && (
          <section className="mt-parte" data-testid="diagnostico-como-es">
            <CabezaParte icono={Compass} titulo="Cómo es" detalle={`${DIAGNOSTICO.porMateria} preguntas de cada materia de los Niveles 1 y 2.`} />
            <ul className="sa-tarjeta ex-como">
              <li><i aria-hidden><ListChecks /></i><span><strong>{`${d.preguntas} preguntas`}</strong> <small>{`Una por pantalla, ${textoSegundos(DIAGNOSTICO)}.`}</small></span></li>
              <li><i aria-hidden><Target /></i><span><strong>Solo sugiere</strong> <small>No aprueba nada, no tiene nota y no cambia tu avance.</small></span></li>
              <li><i aria-hidden><Repeat /></i><span><strong>{`La puedes repetir cada ${DIAGNOSTICO.diasEntre} días`}</strong> <small>Así ves cuánto has crecido.</small></span></li>
            </ul>
          </section>
        )}
      </div>
    </Layout>
  );
}
