// El alfabeto griego o el hebreo dentro de la lección (26-dic-2026; los datos, en server/academia/alfabetos.ts): cada letra con
// su nombre y su sonido, y las palabras de la lección para leerlas letra por letra. La palabra que se toca enciende sus letras
// en la tabla. En hebreo todo va de derecha a izquierda, como se lee.
import { useState } from "react";
import { Languages } from "lucide-react";
import type { AlfabetoVista } from "@shared/academia-base";
import { Esquema } from "@/components/academia/leccion/bloques";

const ESCRITURA = { griego: { lang: "el", dir: "ltr" }, hebreo: { lang: "he", dir: "rtl" } } as const;

export function Alfabeto({ a }: { a: AlfabetoVista }) {
  const [cual, setCual] = useState(0);
  const idioma = ESCRITURA[a.lengua];
  const palabra = a.palabras[cual];
  const suyas = new Set(palabra.letras.map((l) => l.cual));
  return (
    <Esquema icono={Languages} titulo={a.titulo} testId="esquema-alfabeto">
      <ol role="list" className="le-letras" dir={idioma.dir}>
        {a.letras.map((l, i) => (
          <li key={l.nombre} data-suya={suyas.has(i) || undefined}>
            <b {...idioma}>{l.signos.join(" ")}</b>{" "}
            <span dir="ltr">{l.nombre}</span>{" "}
            <small dir="ltr">{l.suena}</small>{" "}
          </li>
        ))}
      </ol>
      <p className="le-letras-pie">{a.pie}</p>
      <p className="le-palabras-t">Toca una palabra y léela letra por letra</p>
      <div className="le-palabras" role="group" aria-label="Palabras de la lección">
        {a.palabras.map((p, i) => (
          <button key={p.leida} type="button" aria-pressed={i === cual} onClick={() => setCual(i)}>
            <b {...idioma}>{p.escrita}</b> <span>{p.leida}</span>
          </button>
        ))}
      </div>
      <div className="le-palabra" aria-live="polite">
        <ol role="list" key={palabra.leida} dir={idioma.dir}>
          {palabra.letras.map((l, i) => (
            <li key={i} style={{ animationDelay: `${i * 45}ms` }}>
              <b {...idioma}>{l.signo}</b> <span dir="ltr">{a.letras[l.cual]?.nombre}</span>{" "}
            </li>
          ))}
        </ol>
        <p><strong>{palabra.leida}</strong>: {palabra.significa}.{palabra.nota && ` ${palabra.nota}`}</p>
      </div>
    </Esquema>
  );
}
