// El reporte en papel (o en PDF): está siempre en la página, escondido, y es lo único que sale al imprimir.
import { createPortal } from "react-dom";
import { cambioDe } from "@shared/admin-resumen";
import { SECCIONES, cifraDe, conCuales, enPalabras, nombreDeFechas, type DefMedida, type Informe } from "@shared/informe";

const conMayuscula = (x: string) => x.replace(/^./, (y) => y.toUpperCase());

export function HojaInforme({ i }: { i: Informe }) {
  const antes = nombreDeFechas(i.antes);
  return createPortal(
    <div id="hoja-informe" aria-hidden="true">
      <header>
        <h1>Reporte del Ministerio Avivando el Fuego</h1>
        <p>{conMayuscula(nombreDeFechas(i))}. Comparado con {conCuales(i.antes)}.</p>
      </header>
      <ul data-palabras>{enPalabras(i).map((x) => <li key={x}>{x}</li>)}</ul>
      {SECCIONES.map((s) => {
        const listas = i.listas[s.id].filter((l) => l.filas.length > 0);
        return (
          <section key={s.id}>
            <h2>{s.texto}</h2>
            <table>
              <thead><tr><th scope="col">Qué</th><th scope="col">Ahora</th><th scope="col">Antes</th><th scope="col">Cambio</th></tr></thead>
              <tbody>
                {(s.medidas as readonly DefMedida[]).map((d) => {
                  const x = i.series[d.id];
                  return (
                    <tr key={d.id}>
                      <td>{d.dinero ? "Entró, en dólares" : d.id === "participaron" ? "Personas que participaron" : conMayuscula(d.varios)}</td>
                      <td>{cifraDe(d, x.total)}</td>
                      <td>{x.antes == null ? "" : cifraDe(d, x.antes)}</td>
                      <td>{cambioDe(x.total, x.antes, antes, (n) => cifraDe(d, n))?.texto ?? ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {listas.length > 0 && (
              <div data-listas>
                {listas.map((l) => (
                  <section key={l.id}>
                    <h3>{l.titulo}</h3>
                    <ul>{l.filas.map((f) => <li key={f.enlace ?? f.nombre}><span>{f.nombre}</span><b>{cifraDe(l, f.n)}</b></li>)}</ul>
                  </section>
                ))}
              </div>
            )}
          </section>
        );
      })}
      <footer>Hecho el {new Date(`${i.hoy}T12:00:00Z`).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })} en ministerioavivandoelfuego.com</footer>
    </div>,
    document.body,
  );
}
