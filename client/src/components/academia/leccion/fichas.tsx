// Un cuadro largo del material de apoyo (26-dic-2026): en la computadora, la tabla; en el teléfono, sus filas por grupos, que
// se abren al tocarlas, para no llenar dos pantallas. La primera va abierta, y «Abrir todo» las muestra juntas.
import { useState } from "react";
import { ChevronDown, Table2 } from "lucide-react";
import type { ApoyoVista } from "@shared/academia-base";
import { BloqueLeccion, Esquema, useAngosta } from "@/components/academia/leccion/bloques";

export function Fichas({ a }: { a: Extract<ApoyoVista, { fichas: unknown }> }) {
  const telefono = useAngosta();
  const [abiertas, setAbiertas] = useState<ReadonlySet<number>>(new Set([0]));
  if (!telefono) return <BloqueLeccion b={a.bloque} />;
  const { titulo, columnas, filas } = a.bloque;
  const todas = abiertas.size === filas.length;
  const tocar = (n: number) =>
    setAbiertas((s) => {
      const otras = new Set(s);
      if (!otras.delete(n)) otras.add(n);
      return otras;
    });
  let desde = 0;
  const grupos = a.fichas.map(({ nombre, cuantas }) => {
    const primera = desde;
    desde += cuantas;
    return { nombre, filas: filas.slice(primera, desde).map((fila, i) => ({ fila, n: primera + i })) };
  });
  return (
    <Esquema icono={Table2} titulo={titulo} testId="esquema-fichas">
      <div className="le-grupos">
        {grupos.map((g) => (
          <div key={g.nombre} role="group" aria-label={g.nombre}>
            <p>{g.nombre}</p>
            {g.filas.map(({ fila: [nombre, ...datos], n }) => (
              <div key={n} className="le-ficha">
                <button type="button" aria-expanded={abiertas.has(n)} onClick={() => tocar(n)}><span>{nombre}</span> <ChevronDown aria-hidden="true" /></button>
                {abiertas.has(n) && (
                  <dl>
                    {datos.map((c, k) => (
                      <div key={k}>
                        <dt>{columnas[k + 1]}</dt>
                        <dd>{c}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
      <button type="button" className="le-grupos-todo" onClick={() => setAbiertas(new Set(todas ? [] : filas.keys()))}>{todas ? "Cerrar todo" : "Abrir todo"}</button>
    </Esquema>
  );
}
