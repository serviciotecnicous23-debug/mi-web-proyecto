// El escrito breve de una materia del Nivel 2 en adelante (server/academia-escrito.ts; rediseñado el 25-dic-2026): la
// consigna, escribir con el contador de palabras, entregar y ver la corrección idea por idea. Hay 2 entregas y cuenta la
// mejor; la respuesta modelo se ve después de la última. Al terminar dice qué sigue en la materia.
import { useState } from "react";
import { Link, useParams } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowRight, CheckCircle2, CircleDashed, Lock, PenLine, Quote, Repeat, Target } from "lucide-react";
import { useCompanero } from "@/components/academia/actor";
import { entregarEscrito, noLlego, useEscrito, useMapaAcademia } from "@/components/academia/api";
import { Escribir, fuePegado } from "@/components/academia/examen/escribir";
import { EscritaCorregida } from "@/components/academia/examen/revision";
import { useEstudioAuto } from "@/components/academia/estudio-auto";
import { useInscribirme } from "@/components/academia/inscribir-materia";
import { CabezaParte } from "@/components/academia/materia/partes";
import { NoCargo, PaginaCerrada } from "@/components/academia/pagina-cerrada";
import { IrAlPaso, LoQueSigue, useRutaMateria } from "@/components/academia/ruta-materia";
import { MedallaNota, tonoDe } from "@/components/academia/salon/piezas";
import { useTituloAcademia } from "@/components/academia/titulo";
import { Cargando, PantallaCerrada, enlaceInscripcion } from "@/components/academia/ui";
import { Layout } from "@/components/layout";
import { companeroActivo } from "@/components/practicas/companero";
import { DICHOS_ESCRITO, EscenaSalon } from "@/components/practicas/escena-actores";
import { Volver } from "@/components/volver";
import { loginUrl, registroUrl } from "@/lib/login-redirect";
import "@/components/academia/campus.css";
import "@/components/academia/salon/salon.css";
import "@/components/academia/materia/materia.css";
import "@/components/practicas/inicio.css";
import "@/components/academia/examen/examen.css";

export default function AcademiaEscrito() {
  useEstudioAuto(); // (13-dic) el tiempo de estudio se cuenta solo
  const { materiaId } = useParams<{ materiaId: string }>();
  const qc = useQueryClient();
  const q = useEscrito(materiaId);
  const nivel = useMapaAcademia().data?.materias[materiaId ?? ""]?.nivel ?? null;
  const ruta = useRutaMateria(materiaId, !!q.data);
  const companero = useCompanero();
  const [conCompanero] = useState(companeroActivo);
  const { inscribir, ocupada } = useInscribirme();
  useTituloAcademia(q.data ? `Escrito breve · ${q.data.materia.titulo}` : "Escrito breve");
  if (q.isLoading) return <Cargando />;
  if (q.error?.status === 403) return <PantallaCerrada mensaje={q.error.message} />;
  const materia = materiaId ? `/academia/materia/${materiaId}` : "/academia";
  if (noLlego(q)) return <NoCargo q={q} volver={{ a: materia, texto: "la materia" }} />;
  if (!q.data) {
    const sinCuenta = q.error?.status === 401;
    return (
      <PaginaCerrada
        titulo="Escrito breve"
        mensaje={sinCuenta ? "Con tu cuenta gratis estudias la materia, entregas tu escrito y guardas tu nota." : q.error?.message ?? "No se pudo abrir el escrito."}
        volver={{ a: materia, texto: "la materia" }}
        nivel={nivel}
        icono={PenLine}
        testId="escrito-sin-cuenta"
      >
        {sinCuenta ? (
          <>
            <a href={loginUrl()} className="campus-cta"><span>Entrar con mi cuenta</span> <ArrowRight aria-hidden /></a>
            <a href={registroUrl(materia)} className="sa-enlace">Crear mi cuenta gratis</a>
          </>
        ) : (
          <Link href={materia} className="campus-cta"><span>Ir a la materia</span> <ArrowRight aria-hidden /></Link>
        )}
      </PaginaCerrada>
    );
  }
  const v = q.data;
  // (con la nota completa ya no hay nada que mejorar: no se le pide la segunda entrega)
  const completa = v.mejor === 100;
  const puede = !v.falta.length && !v.cerrado && !completa;
  const entregar = async (texto: string, pegado: boolean) => {
    const nueva = await entregarEscrito(v.materia.id, texto, pegado);
    qc.setQueryData(["academia", "escrito", materiaId], nueva);
    void qc.invalidateQueries({ queryKey: ["academia", "materia", v.materia.id] });
    void qc.invalidateQueries({ queryKey: ["academia", "estado"] });
    window.setTimeout(() => document.getElementById("escrito-resultado")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };
  const bajo = (v.mejor ?? 0) < 70;
  const ultima = v.ultimo?.escritas[0];
  const todas = !!ultima && ultima.ideas.every((x) => x.ok) && (!ultima.cita.pedida || ultima.cita.valida);
  const sigue = v.entregas > 0 && <LoQueSigue materiaId={v.materia.id} materia={v.materia.titulo} aqui={window.location.pathname} />;
  const faltaCuenta = v.falta.some((f) => f.startsWith("inscribirte en la academia"));
  const faltaMateria = v.falta.some((f) => f.startsWith("inscribirte en esta materia"));
  const leer = ruta?.pasos.find((p) => p.clave === "lecciones" && p.boton);
  return (
    <Layout>
      <div className="sa campus-pagina pr-pagina ex-pagina" data-nivel={tonoDe({ nivel })} data-vista="escrito" data-testid="pagina-escrito">
        <Volver a={materia} texto={v.materia.titulo} />
        <header className="sa-hero pr-portada ex-portada" data-escena={puede || undefined}>
          {puede && <EscenaSalon companero={conCompanero ? companero : null} hola={DICHOS_ESCRITO.hola} consejos={DICHOS_ESCRITO.consejos} alto={124} testid="escena-escrito" />}
          <div className="pr-panel">
            {!puede && <i className="ex-candado" aria-hidden>{v.entregas ? <CheckCircle2 /> : <Lock />}</i>}
            <p className="sa-ante">{v.materia.titulo}</p>
            <h1>Escrito breve</h1>
            <ul className="sa-datos">
              {v.mejor != null && <li className="sa-chip" data-tono="oro"><Target aria-hidden /> <span>{`Tu mejor: ${v.mejor}`}</span></li>}
              <li className="sa-chip"><PenLine aria-hidden /> <span>{`De ${v.min} a ${v.max} palabras`}</span></li>
              <li className="sa-chip"><Repeat aria-hidden /> <span>{`Entregas: ${v.entregas} de ${v.maxEntregas}`}</span></li>
            </ul>
            {v.falta.length > 0 ? (
              <div className="mt-hacer">
                <div className="ex-falta" data-testid="escrito-falta">
                  <p>Para entregarlo te falta:</p>
                  <ul>{v.falta.map((f) => <li key={f}><CircleDashed aria-hidden /> <span>{f}</span></li>)}</ul>
                </div>
                {faltaCuenta ? (
                  <Link href={enlaceInscripcion(window.location.pathname)} className="campus-cta"><span>Inscribirme en la academia</span> <ArrowRight aria-hidden /></Link>
                ) : faltaMateria ? (
                  <button type="button" className="campus-cta" onClick={() => void inscribir(v.materia, true)} disabled={!!ocupada}><span>{ocupada ? "Inscribiendo…" : "Inscribirme en la materia"}</span> <ArrowRight aria-hidden /></button>
                ) : (
                  <IrAlPaso href={leer?.href ?? materia} className="campus-cta" testId="escrito-ir-leccion"><span>{leer?.boton ?? "Ir a la materia"}</span> <ArrowRight aria-hidden /></IrAlPaso>
                )}
              </div>
            ) : completa ? (
              <p className="ex-dice" data-testid="escrito-completo">¡Tienes la nota completa! No hace falta entregarlo otra vez.</p>
            ) : v.cerrado ? (
              <p className="ex-dice" data-testid="escrito-cerrado">{v.cerrado}</p>
            ) : (
              <>
                <p className="ex-dice">{!v.entregas ? "Una sola respuesta, con tus palabras y con citas de la Biblia. Entra en tu nota de la materia." : bajo ? "Mejora lo que faltó: cuenta la mejor de tus dos entregas." : "Si quieres, mejóralo: cuenta la mejor de tus dos entregas."}</p>
                {v.entregas > 0 && bajo && (
                  <div className="mt-hacer">
                    <button type="button" className="campus-cta" onClick={() => document.getElementById("escribir")?.scrollIntoView({ behavior: "smooth", block: "start" })} data-testid="escrito-ir-mejorar">
                      <PenLine aria-hidden /> <span>Mejorar mi escrito</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </header>

        {v.ultimo && ultima && (
          <section className="mt-parte" id="escrito-resultado" data-testid="escrito-resultado">
            <CabezaParte
              icono={PenLine}
              titulo={v.entregas >= v.maxEntregas ? "Tu última entrega" : "Tu primera entrega"}
              detalle={todas ? "Dijiste todas las ideas que se pedían." : v.entregas < v.maxEntregas ? "Mira qué ideas faltaron. La respuesta modelo se ve después de la última." : "Idea por idea: lo que dijiste, lo que quedó a medias y lo que faltó."}
              lado={<MedallaNota nota={v.ultimo.nota} medalla={v.ultimo.medalla} />}
            />
            <div className="ex-revision">{v.ultimo.escritas.map((w, i) => <EscritaCorregida key={i} w={w} sola />)}</div>
          </section>
        )}

        {/* con buena nota, primero lo que sigue en la materia; si no, primero mejorarlo */}
        {(!puede || !bajo) && sigue}

        <section className="mt-parte">
          <div className="sa-tarjeta ex-consigna" data-testid="escrito-consigna">
            <Quote aria-hidden />
            <div>
              <h2>La consigna</h2>
              <p data-solo-fijos>{v.pregunta}</p>
            </div>
          </div>
        </section>

        {puede && (
          <Escribir
            key={v.entregas}
            que={`escrito:${v.materia.id}`}
            titulo={v.entregas ? "Tu segunda entrega" : "Tu respuesta"}
            min={v.min}
            max={v.max}
            entrega={v.entregas + 1}
            de={v.maxEntregas}
            anterior={ultima ? { texto: ultima.texto, pegado: fuePegado(ultima.avisos) } : null}
            prefijo="escrito"
            alEntregar={entregar}
          />
        )}

        {puede && bajo && sigue}
      </div>
    </Layout>
  );
}
