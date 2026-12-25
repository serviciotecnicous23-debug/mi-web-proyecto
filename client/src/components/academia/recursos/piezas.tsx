// Las piezas de los recursos de estudio (25-dic-2026): el video con su miniatura, que se ve en una ventana de la misma
// página; la lectura o la guía, que abre su enlace; y la materia, con la cara de quien la enseña y todo lo suyo adentro.
import { useId, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, BookMarked, BookOpen, ChevronDown, ChevronRight, ExternalLink, FileText, Headphones, Play, Video, type LucideIcon } from "lucide-react";
import type { MateriaResumen } from "@shared/academia-base";
import { cuentaPorTipo, videoDeYoutube, type RecursoListado, type TipoRecurso } from "@shared/academia-recursos";
import { marcar } from "@shared/buscar-texto";
import { CaraMateria } from "@/components/academia/plan/fila-materia";
import { Ventana } from "@/components/academia/salon/ventana";
import { VideoYouTube } from "@/components/academia/video-youtube";
import "./recursos.css";

export const ICONO_RECURSO: Record<TipoRecurso, LucideIcon> = { video: Video, audio: Headphones, lectura: BookOpen, guia: FileText, ampliada: BookMarked };
const NOMBRE: Record<TipoRecurso, [string, string]> = {
  video: ["video", "videos"],
  lectura: ["lectura", "lecturas"],
  ampliada: ["lectura ampliada", "lecturas ampliadas"],
  guia: ["guía", "guías"],
  audio: ["audio", "audios"],
};

/** El texto con lo encontrado resaltado. */
export const Marcado = ({ texto, ts }: { texto: string; ts: string[] }) => (
  <>{marcar(texto, ts).map((p, i) => (p.m ? <mark key={i}>{p.t}</mark> : <span key={i}>{p.t}</span>))}</>
);

/** Cuántos hay de cada tipo: el ícono con su número (y dicho con palabras para el lector de pantalla). */
export function Cuentas({ lista }: { lista: readonly RecursoListado[] }) {
  return (
    <span className="re-cuentas">
      {cuentaPorTipo(lista).map(({ tipo, n }) => {
        const I = ICONO_RECURSO[tipo];
        return <span key={tipo}><I aria-hidden /> <b>{n}</b> <span className="sr-only">{NOMBRE[tipo][n === 1 ? 0 : 1]}</span></span>;
      })}
    </span>
  );
}

/** La miniatura del video. Si la imagen no llega, queda el botón de ver sobre el color de la materia. */
function Miniatura({ video, minutos }: { video: string; minutos: number | null }) {
  return (
    <span className="re-mini" aria-hidden>
      <img src={`https://i.ytimg.com/vi/${video}/mqdefault.jpg`} alt="" loading="lazy" decoding="async" width={320} height={180} onError={(ev) => { ev.currentTarget.style.visibility = "hidden"; }} />
      <i><Play /></i>
      {minutos != null && <b>{`${minutos} min`}</b>}
    </span>
  );
}

const leccionDe = (r: RecursoListado) => (r.leccion ? `Lección ${r.leccion.n}` : null);

/** Un video en su tarjeta, para la tira de arriba: se ve de qué lección y de qué materia es. */
export function TarjetaVideo({ r, alVer }: { r: RecursoListado; alVer: (r: RecursoListado) => void }) {
  const video = videoDeYoutube(r.url);
  if (!video) return null;
  return (
    <button type="button" className="re-tarjeta" onClick={() => alVer(r)} data-nivel={r.materia.nivel ?? undefined} data-testid="recurso-ahora">
      <Miniatura video={video} minutos={r.minutos} />
      <small>{r.leccion && <><span>{leccionDe(r)}</span> · </>}<span>{r.materia.titulo}</span></small>
      <strong>{r.titulo}</strong>
    </button>
  );
}

/** Un recurso en su renglón. El video se ve aquí mismo; lo de la web abre su página y lo de afuera, otra pestaña. */
export function FilaRecurso({ r, ts = [], alVer }: { r: RecursoListado; ts?: string[]; alVer: (r: RecursoListado) => void }) {
  const video = videoDeYoutube(r.url);
  const I = ICONO_RECURSO[r.tipo];
  const texto = (
    <span>
      <strong><Marcado texto={r.titulo} ts={ts} /></strong>
      <small><Marcado texto={r.fuente} ts={ts} /></small>
      {r.leccion ? (
        <small className="re-leccion"><span>{leccionDe(r)}</span> · <Marcado texto={r.leccion.titulo} ts={ts} /></small>
      ) : (
        !video && r.minutos != null && <small>{`${r.minutos} min`}</small>
      )}
    </span>
  );
  const icono = <i aria-hidden><I /></i>;
  return (
    <li data-testid="recurso" data-tipo={r.tipo}>
      {video ? (
        <button type="button" className="re-fila" onClick={() => alVer(r)}><Miniatura video={video} minutos={r.minutos} />{texto}</button>
      ) : r.url?.startsWith("/") ? (
        <Link href={r.url} className="re-fila">{icono}{texto}<ChevronRight aria-hidden /></Link>
      ) : r.url ? (
        <a href={r.url} target="_blank" rel="noopener noreferrer" className="re-fila">{icono}{texto}<ExternalLink aria-hidden /><span className="sr-only">(se abre en otra pestaña)</span></a>
      ) : (
        <div className="re-fila">{icono}{texto}</div>
      )}
    </li>
  );
}

/** Los recursos de una materia: su cara, cuántos hay y, al tocarla, todos en el orden de las lecciones. */
export function GrupoMateria({ m, numero, lista, ts = [], abiertaAlEntrar = false, fija = false, alVer }: {
  m: MateriaResumen; numero: number; lista: readonly RecursoListado[]; ts?: string[];
  abiertaAlEntrar?: boolean;
  /** La única de la página: sin plegarse. */
  fija?: boolean;
  alVer: (r: RecursoListado) => void;
}) {
  const [abierta, setAbierta] = useState(abiertaAlEntrar);
  const panel = useId();
  const cabeza = (
    <>
      <CaraMateria m={m} numero={numero} cerrada={false} />
      <span>
        <strong><Marcado texto={m.titulo} ts={ts} /></strong>
        <Cuentas lista={lista} />
      </span>
    </>
  );
  return (
    <li className="re-grupo" data-nivel={m.nivel ?? undefined} data-esp={m.especialidad} data-testid={`recursos-grupo-${m.id}`}>
      {fija ? (
        <div className="re-grupo-abrir">{cabeza}</div>
      ) : (
        <button type="button" className="re-grupo-abrir" onClick={() => setAbierta((a) => !a)} aria-expanded={abierta} aria-controls={panel} data-testid={`recursos-plegar-${m.id}`}>
          {cabeza}<ChevronDown aria-hidden />
        </button>
      )}
      <div id={panel} hidden={!abierta && !fija}>
        {(abierta || fija) && (
          <>
            <ul className="re-filas">{lista.map((r, i) => <FilaRecurso key={`${r.url ?? r.titulo}-${i}`} r={r} ts={ts} alVer={alVer} />)}</ul>
            {!fija && <Link href={`/academia/materia/${m.id}`} className="re-ir"><span>Ir a la materia</span> <ArrowRight aria-hidden /></Link>}
          </>
        )}
      </div>
    </li>
  );
}

/** El video, sin salir de la página; abajo, el que sigue en la materia y el botón para ir a su lección. */
export function VentanaVideo({ r, sigue, destino, alVer, alCerrar }: {
  r: RecursoListado;
  /** El siguiente video de la misma materia. */
  sigue: RecursoListado | null;
  /** A dónde lleva el botón: su lección si la puede leer, o su materia. */
  destino: { href: string; texto: string };
  alVer: (r: RecursoListado) => void;
  alCerrar: () => void;
}) {
  const video = videoDeYoutube(r.url)!;
  return (
    <Ventana
      titulo={r.titulo}
      sobre={r.fuente}
      ancha
      testId="recurso-video"
      alCerrar={alCerrar}
      pie={(v) => <Link href={destino.href} className="sa-boton" onClick={v.ir(destino.href)} data-testid="recurso-ir"><span>{destino.texto}</span> <ArrowRight aria-hidden /></Link>}
    >
      {() => (
        <>
          <VideoYouTube key={video} id={video} titulo={r.titulo} enLeccion={false} />
          <p className="re-de">{r.leccion && <><span>{leccionDe(r)}</span> · </>}<span>{r.materia.titulo}</span></p>
          {sigue && (
            <div className="re-sigue" data-testid="recurso-sigue">
              <p>El video que sigue</p>
              <ul className="re-filas"><FilaRecurso r={sigue} alVer={alVer} /></ul>
            </div>
          )}
        </>
      )}
    </Ventana>
  );
}
