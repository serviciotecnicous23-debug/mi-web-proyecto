// Los 66 libros por grupos, con lo que cada quien lleva leído, y la ventana para elegir el capítulo.
import { useState } from "react";
import { Check, ChevronLeft, Search } from "lucide-react";
import { trasCerrarCapa } from "@/lib/navegacion";
import { BIBLE_BOOK_CHAPTERS, BIBLE_VERSIONS, bibleBookLabel, type BibleVersion } from "@shared/bible";
import { normalizar } from "@shared/buscar-texto";
import { GRUPOS_LIBROS, type Capitulo } from "@shared/lectura";
import { useGuardado } from "./datos";
import { Hoja } from "./hoja";

export type Avance = Record<string, number[]>;

/** Antiguo o Nuevo Testamento, por grupos. Con `busca`, los que coinciden de los dos. */
export function ListaDeLibros({ avance, busca = "", actual, alTocar }: { avance?: Avance; busca?: string; actual?: string; alTocar: (libro: string) => void }) {
  const [testamento, setTestamento] = useGuardado<"antiguo" | "nuevo">("avivando:testamento", "nuevo", (x) => x === "antiguo" || x === "nuevo");
  const q = normalizar(busca).trim();
  const grupos = GRUPOS_LIBROS.filter((g) => (q ? true : g.testamento === testamento))
    .map((g) => ({ ...g, libros: g.libros.filter((l) => !q || normalizar(l).includes(q)) })).filter((g) => g.libros.length);
  return (
    <div className="bi-libros">
      {!q && (
        <div className="pa-modo grid! w-full" role="group" aria-label="Testamento">
          {(["antiguo", "nuevo"] as const).map((t) => (
            <button key={t} type="button" aria-pressed={testamento === t} onClick={() => setTestamento(t)} data-testid={`testamento-${t}`}>{t === "antiguo" ? "Antiguo Testamento" : "Nuevo Testamento"}</button>
          ))}
        </div>
      )}
      {!grupos.length && <p className="bi-nada">Ningún libro se llama así.</p>}
      {grupos.map((g) => (
        <section key={g.nombre} aria-label={g.nombre}>
          <h3>{g.nombre}</h3>
          <ul>
            {g.libros.map((l) => {
              const total = BIBLE_BOOK_CHAPTERS[l];
              const leidos = avance?.[l]?.length ?? 0;
              return (
                <li key={l}>
                  <button type="button" onClick={() => alTocar(l)} data-listo={leidos >= total || undefined} aria-current={l === actual || undefined} data-testid={`libro-${normalizar(l).replace(" ", "-")}`}>
                    <b>{bibleBookLabel(l)}</b>
                    {leidos >= total ? <i role="img" aria-label="Leído completo"><Check aria-hidden="true" /></i> : <small>{leidos ? `${leidos}/${total}` : total}</small>}
                    {leidos > 0 && leidos < total && <span aria-hidden="true" style={{ width: `${(100 * leidos) / total}%` }} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Elegir el libro y el capítulo (y la versión, dentro del lector). */
export function VentanaCapitulos({ libro: inicial, capitulo, avance, version, alCambiarVersion, alElegir, alCerrar }: {
  libro: string; capitulo?: number; avance?: Avance; version?: BibleVersion; alCambiarVersion?: (v: BibleVersion) => void; alElegir: (c: Capitulo) => void; alCerrar: () => void;
}) {
  const [libro, setLibro] = useState<string | null>(inicial);
  const [busca, setBusca] = useState("");
  const leidos = new Set(libro ? avance?.[libro] : []);
  const total = libro ? BIBLE_BOOK_CHAPTERS[libro] : 0;
  return (
    <Hoja titulo={libro ? bibleBookLabel(libro) : "Los libros de la Biblia"} detalle={!libro ? "Toca un libro para ver sus capítulos" : leidos.size ? `Has leído ${leidos.size} de ${total} capítulos` : total === 1 ? "Tiene un solo capítulo" : `Elige uno de sus ${total} capítulos`} alCerrar={alCerrar} testId="ventana-capitulos">
      {(cerrar) => (
        <>
          {version && alCambiarVersion && libro && (
            <div className="bi-versiones" role="group" aria-label="Versión de la Biblia">
              {(Object.keys(BIBLE_VERSIONS) as BibleVersion[]).map((v) => (
                <button key={v} type="button" aria-pressed={v === version} title={BIBLE_VERSIONS[v].desc} onClick={() => alCambiarVersion(v)} data-testid={`version-${v}`} translate="no">{BIBLE_VERSIONS[v].label}</button>
              ))}
            </div>
          )}
          {libro ? (
            <>
              <div className="bi-capitulos">
                {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button" aria-current={(libro === inicial && n === capitulo) || undefined} data-leido={leidos.has(n) || undefined} aria-label={leidos.has(n) ? `Capítulo ${n}, leído` : `Capítulo ${n}`}
                    onClick={() => { cerrar(); trasCerrarCapa(() => alElegir({ libro, capitulo: n })); }} data-testid={`capitulo-${n}`}>
                    {n}{leidos.has(n) && <Check aria-hidden="true" />}
                  </button>
                ))}
              </div>
              <button type="button" className="ps-suave w-full" onClick={() => setLibro(null)} data-testid="otros-libros"><ChevronLeft aria-hidden="true" />Otro libro</button>
            </>
          ) : (
            <>
              <label className="bi-buscar"><Search aria-hidden="true" /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar un libro" aria-label="Buscar un libro" enterKeyHint="search" data-testid="buscar-libro" /></label>
              <ListaDeLibros avance={avance} busca={busca} actual={inicial} alTocar={setLibro} />
            </>
          )}
        </>
      )}
    </Hoja>
  );
}
