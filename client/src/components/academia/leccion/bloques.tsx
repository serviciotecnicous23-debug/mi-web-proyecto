// Los bloques de la lectura de una lección (rediseñados el 25-dic-2026): texto, versículo (de la RV1960 de la web), lista,
// nota, video, audio, imagen y los esquemas (línea de tiempo, cuadro comparativo y pasos). Los estilos están en
// leccion.css. `marcas`: lo que el alumno resaltó en cada bloque (su cuaderno: components/cuaderno).
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { BookOpen, ExternalLink, Headphones, History, ListOrdered, Star, Table2, Video, type LucideIcon } from "lucide-react";
import { idYouTube, type BloqueVista } from "@shared/academia-base";
import { conMarcas, type Marca } from "@/components/cuaderno/marcas";
import { LinkEmbed } from "@/components/media/LinkEmbed";
import { VideoYouTube } from "@/components/academia/video-youtube";

/** Un esquema en su tarjeta, con su título. */
export function Esquema({ icono: Icono, titulo, testId, children }: { icono: LucideIcon; titulo: string; testId?: string; children: ReactNode }) {
  return (
    <figure className="sa-tarjeta le-esquema" data-testid={testId}>
      <figcaption><i aria-hidden="true"><Icono /></i> <span>{titulo}</span></figcaption>
      {children}
    </figure>
  );
}

// Los esquemas pintan lo que el alumno resaltó (conMarcas en cada texto) y cada texto termina en un espacio: así lo que se
// copia o se lleva al cuaderno no sale pegado (la selección une los textos tal cual: components/cuaderno/seleccion.ts).
export function BloqueLeccion({ b, alVerVideo, marcas }: { b: BloqueVista; alVerVideo?: (segundos: number) => void; marcas?: Marca[] }) {
  switch (b.t) {
    case "subtitulo":
      return <h2 className="le-subtitulo">{b.texto}</h2>;
    case "parrafo":
      return <p>{conMarcas(b.texto, marcas)}</p>;
    case "lista":
      return <ul className="le-lista">{b.items.map((x) => <li key={x}>{conMarcas(x, marcas)}</li>)}</ul>;
    case "nota":
      return (
        <aside className="le-nota">
          {b.titulo && <p className="le-nota-t"><Star aria-hidden="true" /> <span>{b.titulo}</span></p>}
          <p>{conMarcas(b.texto, marcas)}</p>
        </aside>
      );
    case "versiculo":
      return (
        <figure className="le-versiculo" data-testid="versiculo">
          <blockquote>{b.texto ? conMarcas(b.texto, marcas) : "No se pudo cargar el texto ahora; ábrelo en la Biblia."}</blockquote>
          <figcaption>
            {/* (si la RV1960 no respondió, el texto es de la RV1909 y la referencia ya lo dice) */}
            <span><b>{b.ref}</b>{!/\([A-Z0-9]+\)$/.test(b.ref) && <span> · RV1960</span>}</span>
            {b.enlace && <Link href={b.enlace}><BookOpen aria-hidden="true" /> <span>Leer el capítulo</span></Link>}
          </figcaption>
        </figure>
      );
    case "video":
      return (
        <figure className="le-video">
          <p><Video aria-hidden="true" /> <span>{b.minutos ? `Video · ${b.minutos} min` : "Video"}</span></p>
          {alVerVideo && idYouTube(b.url) ? <VideoYouTube id={idYouTube(b.url)!} titulo={b.titulo} alProgresar={alVerVideo} /> : <LinkEmbed url={b.url} />}
          <figcaption>
            {b.titulo} · <span>{`Fuente: ${b.fuente}`}</span>{" "}
            <a href={b.url} target="_blank" rel="noopener noreferrer" aria-label={`Abrir el video «${b.titulo}» en otra pestaña`}>
              <span>abrir</span> <ExternalLink aria-hidden="true" />
            </a>
          </figcaption>
        </figure>
      );
    case "audio":
      return (
        <Esquema icono={Headphones} titulo={b.titulo}>
          <audio controls preload="none" src={b.url} className="w-full" />
        </Esquema>
      );
    case "imagen":
      return (
        <figure className="le-imagen">
          <img src={b.src} alt={b.alt} loading="lazy" />
          {b.pie && <figcaption>{b.pie}</figcaption>}
        </figure>
      );
    case "linea":
      return (
        <Esquema icono={History} titulo={b.titulo} testId="esquema-linea">
          {/* role="list": Safari les quita la semántica de lista a las que no tienen viñetas */}
          <ol role="list" className="le-linea">
            {b.eventos.map((e, i) => (
              <li key={i}>
                <p className="le-fecha">{conMarcas(e.fecha, marcas)}{" "}</p>
                <p>{conMarcas(e.texto, marcas)}{e.ref ? <small> ({e.ref})</small> : null}{" "}</p>
              </li>
            ))}
          </ol>
        </Esquema>
      );
    case "cuadro":
      return <Cuadro b={b} marcas={marcas} />;
    case "pasos":
      return (
        <Esquema icono={ListOrdered} titulo={b.titulo} testId="esquema-pasos">
          <ol role="list" className="le-pasos">
            {b.pasos.map((x, i) => (
              // el número se dibuja con CSS (no es texto: no se copia), y el lector de pantalla oye «Paso N»
              <li key={i} data-n={i + 1}>
                <p className="le-paso-t"><span className="sr-only">{`Paso ${i + 1}: `}</span>{conMarcas(x.titulo, marcas)}{" "}</p>
                <p>{conMarcas(x.texto, marcas)}{" "}</p>
              </li>
            ))}
          </ol>
        </Esquema>
      );
  }
}

/**
 * El cuadro comparativo: en la computadora, la tabla; en el teléfono, una tarjeta por fila con cada dato y su columna.
 * Se dibuja una sola de las dos (no las dos con una escondida), para que lo que se selecciona no traiga el texto doble.
 */
const ANGOSTA = "(max-width: 639.98px)";
/** ¿La pantalla es angosta (menos de 640 px)? Se sabe desde el primer dibujo, sin saltos. */
export function useAngosta(): boolean {
  const [angosta, setAngosta] = useState(() => typeof window !== "undefined" && window.matchMedia(ANGOSTA).matches);
  useEffect(() => {
    const mq = window.matchMedia(ANGOSTA);
    const cambio = () => setAngosta(mq.matches);
    cambio();
    mq.addEventListener("change", cambio);
    return () => mq.removeEventListener("change", cambio);
  }, []);
  return angosta;
}

function Cuadro({ b, marcas }: { b: Extract<BloqueVista, { t: "cuadro" }>; marcas?: Marca[] }) {
  const telefono = useAngosta();
  return (
    <Esquema icono={Table2} titulo={b.titulo} testId="esquema-cuadro">
      {!telefono ? (
        <div className="le-tabla">
          <table>
            <thead>
              <tr>{b.columnas.map((c, i) => <th key={i} scope="col">{c}{" "}</th>)}</tr>
            </thead>
            <tbody>
              {b.filas.map((f, i) => (
                <tr key={i}>
                  {f.map((c, k) => (k === 0 ? <th key={k} scope="row">{conMarcas(c, marcas)}{" "}</th> : <td key={k}>{conMarcas(c, marcas)}{" "}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="le-filas">
          {b.filas.map((f, i) => (
            <div key={i}>
              <p>{conMarcas(f[0], marcas)}{" "}</p>
              <dl>
                {f.slice(1).map((c, k) => (
                  <div key={k}>
                    <dt>{b.columnas[k + 1]}{" "}</dt>
                    <dd>{conMarcas(c, marcas)}{" "}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}
    </Esquema>
  );
}
