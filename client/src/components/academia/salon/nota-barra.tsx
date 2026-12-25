// La nota de una materia en una barra (25-dic-2026): cada parte es tan ancha como lo que vale y está llena hasta lo que
// lleva, así se ve de una vez qué falta y qué pesa más. Al tocarla salen las partes con su número. Cuando solo falta el
// examen final, dice con cuánto se aprueba y con cuánto se gana cada medalla. Las cuentas están en
// shared/academia-notas.ts; la nota final la calcula el servidor.
import { useId, useState } from "react";
import { ChevronDown, Medal, Target } from "lucide-react";
import { APRUEBA, type MateriaDetalle } from "@shared/academia-base";
import { ORDEN_PARTES, metasExamen, resumenNota } from "@shared/academia-notas";

/** «En el examen final: con 70 apruebas, con 84 medalla de plata…». Nada, si todavía falta otra parte. */
export function MetasDelExamen({ d }: { d: MateriaDetalle }) {
  const m = metasExamen(d);
  if (!m) return null;
  return (
    <div data-testid="metas-examen">
      <p className="flex items-center gap-2 text-[14px] font-bold"><Target className="h-[18px] w-[18px] shrink-0 text-ac-pri-texto" aria-hidden /> <span>Lo que necesitas en el examen final</span></p>
      <ul className="sa-datos mt-2">
        <li className="sa-chip" data-tono="bien">{`Con ${m.aprobar} apruebas`}</li>
        {m.plata != null && <li className="sa-chip"><Medal aria-hidden /> <span>{`Con ${m.plata}, medalla de plata`}</span></li>}
        {m.oro != null && <li className="sa-chip" data-tono="oro"><Medal aria-hidden /> <span>{`Con ${m.oro}, medalla de oro`}</span></li>}
      </ul>
    </div>
  );
}

export function NotaEnBarra({ d, abierta: deEntrada = false }: { d: MateriaDetalle; abierta?: boolean }) {
  const [abierta, setAbierta] = useState(deEntrada);
  const panel = useId();
  const r = resumenNota(d);
  if (!r.partes.length) return null;
  const partes = [...r.partes].sort((a, b) => ORDEN_PARTES.indexOf(a.parte) - ORDEN_PARTES.indexOf(b.parte));
  return (
    <div data-testid="nota-barra">
      <button type="button" className="sa-nota" onClick={() => setAbierta((a) => !a)} aria-expanded={abierta} aria-controls={panel}>
        <span className="sa-nota-arriba">
          <span>{`Llevas ${r.puntos} de 100 puntos`}</span>
          <span className="inline-flex items-center gap-1">
            <span>{`Apruebas con ${APRUEBA}`}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${abierta ? "rotate-180" : ""}`} aria-hidden />
          </span>
        </span>
        <span className="sa-nota-barra" aria-hidden>
          {partes.map((p) => (
            <i key={p.parte} style={{ flex: p.peso }}>
              <b style={{ width: `${p.nota ?? 0}%` }} />
            </i>
          ))}
        </span>
      </button>
      <div id={panel} hidden={!abierta}>
        <ul className="sa-nota-partes" aria-label="Las partes de tu nota" data-testid="partes-nota">
          {partes.map((p) => (
            <li key={p.parte} data-falta={p.nota == null || undefined}>
              <span><span>{p.corto}</span> <span className="opacity-75">{`${p.peso} %`}</span></span>
              <b>{p.nota ?? "Falta"}</b>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
