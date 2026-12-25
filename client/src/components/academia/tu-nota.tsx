// La nota de una materia en su página (13-dic-2026; rediseñada el 25-dic): mientras la cursa, la barra con lo que lleva
// cada parte (salon/nota-barra.tsx); aprobada, cómo salió. Las cuentas están en shared/academia-notas.ts; la nota final
// la calcula el servidor.
import { Link } from "wouter";
import { Award, ChevronDown, TrendingUp } from "lucide-react";
import { APRUEBA, type MateriaDetalle } from "@shared/academia-base";
import { ORDEN_PARTES, resumenNota, type ParteNota } from "@shared/academia-notas";
import { InsigniaEnmarcada } from "@/components/academia/insignias";
import { CabezaParte } from "@/components/academia/materia/partes";
import { NotaEnBarra } from "@/components/academia/salon/nota-barra";

/** Cómo se calcula la nota de la materia, en una línea. */
export function explicacionNota(d: Pick<MateriaDetalle, "pesos">): string {
  return [
    `Se aprueba con ${APRUEBA} de nota y el examen final aprobado.`,
    d.pesos.repasos ? "Repasos: 60 por hacerlos todos y hasta 40 más por los aciertos a la primera." : "",
    d.pesos.mini ? "Mini pruebas: el promedio de la mejor nota de cada una (la que no se da cuenta 0)." : "",
    d.pesos.escritos ? "Escrito breve: la mejor de sus entregas." : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** Cada parte de la nota con lo que vale y su barra. */
export function PartesDeLaNota({ partes }: { partes: ParteNota[] }) {
  return (
    <ul className="mt-partes" aria-label="Las partes de tu nota" data-testid="partes-nota">
      {[...partes].sort((a, b) => ORDEN_PARTES.indexOf(a.parte) - ORDEN_PARTES.indexOf(b.parte)).map((p) => (
        <li key={p.parte} data-testid={`tu-nota-${p.parte}`}>
          <span><span>{p.nombre}</span> <small>{`${p.peso} %`}</small></span>
          <b>{p.nota ?? "—"}{p.ajustada ? "*" : ""}</b>
          <i aria-hidden><em style={{ width: `${p.nota ?? 0}%` }} /></i>
        </li>
      ))}
    </ul>
  );
}

/** «Tu nota» en la página de la materia: arriba, para saber siempre cómo va y qué le falta (y, aprobada, cómo salió). */
export function TuNota({ d }: { d: MateriaDetalle }) {
  const r = resumenNota(d);
  const aprobada = r.final != null;
  return (
    <section className="mt-parte mt-al-lado" data-testid="tu-nota">
      <CabezaParte
        icono={TrendingUp}
        titulo={aprobada ? "Cómo salió tu nota" : "Tu nota hasta ahora"}
        detalle={
          aprobada
            ? `Aprobaste con ${r.final}.`
            : r.falta.length === 0 ? "Ya tienes todas las partes." : r.falta.length === 1 ? "Te falta una parte." : `Te faltan ${r.falta.length} partes.`
        }
      />
      <div className="sa-tarjeta mt-cuerpo">
        {!r.explicada ? (
          <p className="mt-dice" data-testid="tu-nota-otra-via">
            {d.via === "suficiencia"
              ? "La aprobaste por el examen de suficiencia: tu nota es la de ese examen."
              : d.via === "convalidada"
                ? "La Administración de la academia la convalidó con esa nota."
                : "Tu nota la registró la Administración de la academia; queda en tu historial."}
          </p>
        ) : aprobada ? (
          <PartesDeLaNota partes={r.partes} />
        ) : (
          <NotaEnBarra d={d} />
        )}
        {r.explicada && r.partes.some((p) => p.ajustada) && (
          <p className="mt-dice text-[13px]!" data-testid="nota-ajustes">* La Administración de la academia ajustó esa parte de tu nota; el motivo queda en tu historial.</p>
        )}
        {d.ajustes?.filter((a) => a.motivo).map((a) => <p key={a.componente} className="mt-dice text-[13px]!">{a.texto}: «{a.motivo}»</p>)}
        {r.explicada && (
          <details className="mt-explica">
            <summary><span>Cómo se calcula</span> <ChevronDown aria-hidden /></summary>
            <p>{explicacionNota(d)}</p>
          </details>
        )}
        {d.insignia && (
          <div className="mt-insignia" data-testid="materia-insignia">
            <InsigniaEnmarcada i={d.insignia} />
            <div>
              <strong>Tu insignia</strong>
              <p>{d.materia.nivel ? "Quedó en tu vitrina. El certificado llega al completar el nivel." : "Quedó en tu vitrina. El certificado llega al completar la especialidad."}</p>
              <Link href="/academia/expediente" className="sa-boton" data-tono="suave"><Award aria-hidden /> <span>Ver mi vitrina</span></Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
