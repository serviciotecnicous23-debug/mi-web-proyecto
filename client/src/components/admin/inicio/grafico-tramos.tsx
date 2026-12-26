// El gráfico de una medida a lo largo del tiempo: una sola serie de barras, con una marca fina donde iba en el periodo de
// antes. Al pasar el dedo, el puntero o las flechas del teclado, arriba dice el tramo y su cifra; los números, en una tabla.
import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChevronDown } from "lucide-react";
import { cifraDe, cuantosDe, type DefMedida, type Serie } from "@shared/informe";

export function GraficoTramos({ id, def, serie, nombres, ejes, detalle, porCada, ahora, antes }: {
  id: string;
  def: DefMedida;
  serie: Serie;
  /** Cada tramo en palabras («jueves 18 de diciembre») y como va escrito en el eje («18 dic»). */
  nombres: string[];
  ejes: string[];
  /** Lo que dice debajo de la cifra mientras no se señala ningún tramo. */
  detalle: string;
  porCada: string;
  /** Los dos periodos, para la leyenda. */
  ahora: string;
  antes: string;
}) {
  const [i, setI] = useState<number | null>(null);
  const compara = serie.antes != null && serie.valoresAntes.some((v) => v > 0);
  const n = serie.valores.length;
  const tope = Math.max(1, ...serie.valores, ...(compara ? serie.valoresAntes : []));
  const alto = (v: number) => `${(100 * v) / tope}%`;
  const activo = i != null && i < n ? i : null;
  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const c = e.currentTarget.getBoundingClientRect();
    setI(Math.max(0, Math.min(n - 1, Math.floor(((e.clientX - c.left) / c.width) * n))));
  };
  const tecla = (e: KeyboardEvent) => {
    const paso = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (paso) {
      e.preventDefault();
      setI((x) => Math.max(0, Math.min(n - 1, (x ?? (paso > 0 ? -1 : n)) + paso)));
    } else if (e.key === "Escape") setI(null);
  };
  const enEje = [...new Set([0, Math.floor((n - 1) / 2), n - 1])];
  return (
    <section className="ps-tarjeta" data-testid="grafico-medida" data-medida={id}>
      <div className="ig-lectura">
        <b>{cuantosDe(def, activo == null ? serie.total : serie.valores[activo])}</b>
        <span>{activo == null ? detalle : `${nombres[activo]}${compara ? ` · antes, ${cifraDe(def, serie.valoresAntes[activo])}` : ""}`}</span>
      </div>
      <div
        className="ig-grafico"
        role="slider"
        tabIndex={0}
        aria-label={`${def.texto}, por ${porCada}. Con las flechas se recorre.`}
        aria-valuemin={1}
        aria-valuemax={n}
        aria-valuenow={(activo ?? n - 1) + 1}
        aria-valuetext={`${nombres[activo ?? n - 1]}: ${cuantosDe(def, serie.valores[activo ?? n - 1])}`}
        onPointerDown={mover}
        onPointerMove={mover}
        onPointerLeave={(e) => e.pointerType === "mouse" && setI(null)}
        onKeyDown={tecla}
        onBlur={() => setI(null)}
      >
        <span className="ig-tope" aria-hidden="true">{cifraDe(def, tope)}</span>
        {serie.valores.map((v, k) => (
          <span key={k} className="ig-barra" data-activa={activo === k || undefined} data-apagada={(activo != null && activo !== k) || undefined}>
            {v > 0 && <i style={{ height: alto(v) }} />}
            {compara && serie.valoresAntes[k] > 0 && <em style={{ bottom: alto(serie.valoresAntes[k]) }} />}
          </span>
        ))}
      </div>
      <div className="ig-eje" aria-hidden="true">{enEje.map((k) => <span key={k}>{ejes[k]}</span>)}</div>
      {compara && (
        <p className="ig-leyenda">
          <span><i data-que="ahora" aria-hidden="true" />{ahora}</span>
          <span><i data-que="antes" aria-hidden="true" />{antes}</span>
        </p>
      )}
      <details className="ig-tabla">
        <summary>Ver los números <ChevronDown aria-hidden="true" /></summary>
        <div>
          <table>
            <thead><tr><th scope="col">Cuándo</th><th scope="col">{def.texto}</th>{compara && <th scope="col">Antes</th>}</tr></thead>
            <tbody>
              {serie.valores.map((v, k) => ({ v, k })).reverse().map(({ v, k }) => (
                <tr key={k}><th scope="row">{nombres[k]}</th><td>{cifraDe(def, v)}</td>{compara && <td>{cifraDe(def, serie.valoresAntes[k])}</td>}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
