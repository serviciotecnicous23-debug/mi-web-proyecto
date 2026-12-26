// La constancia de lo que dio una persona en un año: se arma, se imprime (o se guarda en PDF) y se quita.
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { enMoneda, nombreForma, nombreTipo, totalesPorMoneda, type Constancia } from "@shared/finanzas";
import { enFecha } from "../informe/elegir-fechas";

export function HojaConstancia({ hoja, alTerminar }: { hoja: Constancia; alTerminar: () => void }) {
  useEffect(() => {
    // el navegador necesita un momento para pintarla antes de abrir la impresión
    const espera = window.setTimeout(() => window.print(), 250);
    window.addEventListener("afterprint", alTerminar);
    return () => {
      window.clearTimeout(espera);
      window.removeEventListener("afterprint", alTerminar);
    };
  }, [alTerminar]);
  return createPortal(
    <div className="in-papel" data-testid="hoja-constancia">
      <header>
        <h1>Ministerio Avivando el Fuego</h1>
        <p>Constancia de ofrendas de {hoja.ano}</p>
      </header>
      <p style={{ margin: "14pt 0 10pt" }}>Durante {hoja.ano} recibimos de <b>{hoja.nombre}</b> lo que sigue. Gracias por apoyar la obra.</p>
      <table>
        <thead><tr><th scope="col">Día</th><th scope="col">Monto</th><th scope="col">Qué fue</th><th scope="col">Cómo</th></tr></thead>
        <tbody>{hoja.filas.map((x) => <tr key={x.id}><td>{enFecha(x.dia, { day: "numeric", month: "long" })}</td><td>{enMoneda(x.monto, x.moneda)}</td><td>{nombreTipo("entrada", x.tipo)}</td><td>{nombreForma(x.forma)}</td></tr>)}</tbody>
      </table>
      {totalesPorMoneda(hoja.filas).map((t) => <p key={t.moneda} data-total>Total: <b>{enMoneda(t.total, t.moneda)}</b></p>)}
      <p data-firma>Por el ministerio</p>
      <footer>Hecha el {enFecha(hoja.hoy, { day: "numeric", month: "long", year: "numeric" })}. No es un comprobante para impuestos.</footer>
    </div>,
    document.body,
  );
}
