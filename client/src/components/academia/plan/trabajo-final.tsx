// El trabajo final de una especialidad (server/academia-especialidad.ts; rehecho el 25-dic-2026): la consigna, escribir
// con calma y la corrección idea por idea, igual que el escrito breve de una materia. Hay 3 entregas y cuenta la mejor;
// la respuesta modelo se ve después de la última. Con las cinco materias y el trabajo aprobados, el certificado sale solo.
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ChevronDown, Hourglass, PenLine, Quote, Repeat, Target } from "lucide-react";
import { APRUEBA, type EspecialidadDetalle } from "@shared/academia-base";
import { entregarTrabajo } from "@/components/academia/api";
import { Escribir, fuePegado } from "@/components/academia/examen/escribir";
import { EscritaCorregida } from "@/components/academia/examen/revision";
import { CabezaParte } from "@/components/academia/materia/partes";
import { MedallaNota } from "@/components/academia/salon/piezas";
import "@/components/academia/salon/salon.css";
import "@/components/academia/materia/materia.css";
import "@/components/academia/examen/examen.css";
import "./plan.css";

export function TrabajoFinal({ d, toca }: { d: EspecialidadDetalle; /** Si es lo que le toca hacer ahora. */ toca: boolean }) {
  const qc = useQueryClient();
  const t = d.trabajo;
  if (!t) {
    return (
      <section className="mt-parte" id="trabajo-final" data-testid="trabajo-en-preparacion">
        <CabezaParte icono={PenLine} titulo="El trabajo final" detalle="Se publica cuando la especialidad tenga todas sus materias listas." estado="cerrado" />
      </section>
    );
  }
  const ultima = t.ultimo?.escritas[0];
  const completa = t.mejor === 100;
  const aprobado = t.mejor != null && t.mejor >= APRUEBA;
  const puede = d.conSesion && !t.falta.length && !t.cerrado && !completa;
  const entregar = async (texto: string, pegado: boolean) => {
    const nueva = await entregarTrabajo(d.id, texto, pegado);
    qc.setQueryData(["academia", "especialidad", d.id], nueva);
    void qc.invalidateQueries({ queryKey: ["academia", "estado"] });
    void qc.invalidateQueries({ queryKey: ["academia", "certificados"] });
    // (con el certificado recién salido, arriba está la fiesta)
    const alCertificado = !!nueva.certificado && !d.certificado;
    window.setTimeout(() => (alCertificado ? window.scrollTo({ top: 0, behavior: "smooth" }) : document.getElementById("trabajo-resultado")?.scrollIntoView({ behavior: "smooth", block: "start" })), 80);
  };
  const cerrado = d.conSesion && t.falta.length > 0;
  const consigna = (
    <div className="pl-consigna" data-testid="trabajo-consigna">
      <Quote aria-hidden />
      <div>
        <h3>La consigna</h3>
        <p data-solo-fijos>{t.pregunta}</p>
      </div>
    </div>
  );
  return (
    <>
      <section className="mt-parte" id="trabajo-final" data-testid="trabajo-final">
        <CabezaParte
          icono={PenLine}
          titulo="El trabajo final"
          detalle="Un solo escrito que une lo que aprendiste en todas las materias."
          estado={aprobado ? "hecho" : cerrado ? "cerrado" : undefined}
          toca={toca}
        />
        <div className="sa-tarjeta mt-cuerpo">
          <ul className="sa-datos">
            <li className="sa-chip"><PenLine aria-hidden /> <span>{`De ${t.min} a ${t.max} palabras`}</span></li>
            <li className="sa-chip"><Hourglass aria-hidden /> <span>Sin reloj</span></li>
            <li className="sa-chip"><Repeat aria-hidden /> <span>{t.entregas ? `Entregas: ${t.entregas} de ${t.maxEntregas}` : `${t.maxEntregas} entregas`}</span></li>
            <li className="sa-chip"><Target aria-hidden /> <span>{`Se aprueba con ${APRUEBA}`}</span></li>
          </ul>
          {cerrado && <p className="mt-dice" data-testid="trabajo-falta">Se abre cuando apruebes todas las materias de la especialidad.</p>}
          {completa && <p className="pl-lista-hecha"><CheckCircle2 aria-hidden /> <span>¡Tienes la nota completa! No hace falta entregarlo otra vez.</span></p>}
          {cerrado || completa ? (
            <details className="pl-como">
              <summary><span>Leer la consigna</span> <ChevronDown aria-hidden /></summary>
              {consigna}
            </details>
          ) : (
            consigna
          )}
          {cerrado || completa ? null : t.cerrado ? (
            <p className="mt-dice" data-testid="trabajo-cerrado">{t.cerrado}</p>
          ) : !t.entregas ? (
            <p className="mt-dice">Escríbelo con tus palabras y con citas de la Biblia. Se corrige al instante y cuenta la mejor de tus entregas.</p>
          ) : null}
        </div>
      </section>

      {t.ultimo && ultima && (
        <section className="mt-parte" id="trabajo-resultado" data-testid="trabajo-resultado">
          <CabezaParte
            icono={PenLine}
            titulo={t.entregas >= t.maxEntregas ? "Tu última entrega" : `Tu entrega ${t.entregas} de ${t.maxEntregas}`}
            detalle={t.entregas < t.maxEntregas ? "Mira qué ideas faltaron. La respuesta modelo se ve después de la última." : "Idea por idea: lo que dijiste, lo que quedó a medias y lo que faltó."}
            lado={<MedallaNota nota={t.ultimo.nota} medalla={t.ultimo.medalla} />}
          />
          <div className="ex-revision">{t.ultimo.escritas.map((w, i) => <EscritaCorregida key={i} w={w} sola />)}</div>
        </section>
      )}

      {puede && (
        <Escribir
          key={t.entregas}
          que={`trabajo:${d.id}`}
          titulo={t.entregas ? `Tu entrega ${t.entregas + 1} de ${t.maxEntregas}` : "Tu trabajo final"}
          min={t.min}
          max={t.max}
          filas={16}
          tope={14000}
          entrega={t.entregas + 1}
          de={t.maxEntregas}
          anterior={ultima ? { texto: ultima.texto, pegado: fuePegado(ultima.avisos) } : null}
          prefijo="trabajo"
          alEntregar={entregar}
        />
      )}
    </>
  );
}
