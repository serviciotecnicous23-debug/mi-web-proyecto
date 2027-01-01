/**
 * Lo que llevan iguales las páginas de los juegos de mesa y de los de preguntas: la cabeza, las pestañas, los modos y el cuadro
 * del final.
 */
import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowLeft, BookOpen, Check, Eye, Gem, Medal, Minus, Play, Plus, RotateCcw, Trophy, X } from "lucide-react";
import { t, tf } from "@/idioma/contexto";
import { Cara, Confeti, sinRobot, sinRobots } from "@/games/templo/mesa/vida";
import { CAMINOS } from "@shared/mesa/caminos";
import { VITRINAS } from "@shared/mesa/colecciones";

export function Cabeza({ a, texto, titulo }: { a: string; texto: string; titulo: string }) {
  return (
    <div className="jm-cabeza">
      <Link href={a}><ArrowLeft aria-hidden="true" /> {texto}</Link>
      <h1>{titulo}</h1>
    </div>
  );
}

export type Ver = "jugar" | "historia" | "misiones" | "tabla" | "piezas";
export const PESTANAS: { id: Ver; nombre: string; Icono: typeof Play }[] = [
  { id: "jugar", nombre: "Jugar", Icono: Play },
  { id: "historia", nombre: "Historia", Icono: BookOpen },
  { id: "misiones", nombre: "Misiones", Icono: Medal },
  { id: "tabla", nombre: "Tabla", Icono: Trophy },
  { id: "piezas", nombre: "Piezas", Icono: Gem },
];
export function Pestanas({ id, ver, setVer }: { id: string; ver: Ver; setVer: (v: Ver) => void }) {
  const l = PESTANAS.filter((p) => (p.id === "historia" ? CAMINOS[id].historia : p.id === "piezas" ? VITRINAS[id] : true));
  const lista = useRef<HTMLDivElement>(null);
  const mover = (d: number) => {
    const k = (l.findIndex((p) => p.id === ver) + d + l.length) % l.length;
    setVer(l[k].id);
    (lista.current?.children[k] as HTMLElement | undefined)?.focus();
  };
  return (
    <div ref={lista} className="cj-pestanas" role="tablist" aria-label="Qué ver de este juego" onKeyDown={(ev) => { const d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0; if (d) { ev.preventDefault(); mover(d); } }}>
      {l.map((p) => <button key={p.id} type="button" role="tab" id={`pestana-${p.id}`} aria-selected={p.id === ver} aria-controls="jm-panel" tabIndex={p.id === ver ? 0 : -1} onClick={() => setVer(p.id)} data-testid={`juego-ver-${p.id}`}><p.Icono aria-hidden="true" />{p.nombre}</button>)}
    </div>
  );
}

/** La pestaña que pide la dirección (?ver=historia). */
export const verDeLaRuta = (): Ver => {
  const v = new URLSearchParams(location.search).get("ver") as Ver;
  return PESTANAS.some((p) => p.id === v) ? v : "jugar";
};

/** Contra quién se juega. */
export function Modos<T extends string>({ modos, modo, elegir }: { modos: { id: T; nombre: string; texto: string; Icono: typeof Play }[]; modo: T; elegir: (m: T) => void }) {
  return (
    <div className="jm-modos" role="radiogroup" aria-label="Cómo quieres jugar">
      {modos.map((m) => (
        <button key={m.id} type="button" role="radio" aria-checked={m.id === modo} onClick={() => elegir(m.id)} data-testid={`mesa-modo-${m.id}`}>
          <m.Icono aria-hidden="true" /><span><b>{m.nombre}</b><small>{m.texto}</small></span>{m.id === modo && <Check aria-hidden="true" />}
        </button>
      ))}
    </div>
  );
}

/** Los nombres de quienes comparten el aparato. `cara` y `debajo`: lo que cada juego pone en lugar de la cara, y debajo del nombre. */
export function Nombres({ gente, setGente, min, max, cara, debajo, hueco = (n) => tf("Jugador {0}", n) }: { gente: string[]; setGente: (g: string[]) => void; min: number; max: number; cara?: (i: number) => ReactNode; debajo?: (i: number) => ReactNode; hueco?: (n: number) => string }) {
  return (
    <div className="jm-nombres">
      <b>Quiénes juegan</b>
      {gente.map((g, i) => (
        <Fragment key={i}>
          <label>
            {cara?.(i) ?? <Cara nombre={g || String(i + 1)} n={i} />}
            <input value={g} maxLength={18} placeholder={hueco(i + 1)} aria-label={tf("Nombre del jugador {0}", i + 1)} onChange={(ev) => setGente(gente.map((x, k) => (k === i ? ev.target.value : x)))} />
          </label>
          {debajo?.(i)}
        </Fragment>
      ))}
      {max > min && (
        <p>
          <button type="button" disabled={gente.length <= min} onClick={() => setGente(gente.slice(0, -1))} aria-label="Quitar un jugador"><Minus aria-hidden="true" /></button>
          <button type="button" disabled={gente.length >= max} onClick={() => setGente([...gente, ""])} aria-label="Agregar un jugador"><Plus aria-hidden="true" /></button>
        </p>
      )}
    </div>
  );
}

/** `cara`: en vez de la cara de siempre (el emblema de una tribu). */
export type FilaFinal = { nombre: string; n: number; detalle: string; gano: boolean; cara?: ReactNode };
export function Final({ gane, titulo, filas, premio, verso: v, mirar = "Tablero", sigue, otra, salir }: { gane: boolean; titulo: string; filas: FilaFinal[]; premio?: ReactNode; verso: { text: string; ref: string }; /** Cómo se llama lo que queda detrás de la ventana (null: nada que mirar). */ mirar?: string | null; sigue?: (() => void) | null; otra: (() => void) | null; salir: () => void }) {
  const [ver, setVer] = useState(true), [listo, setListo] = useState(false);
  // la mesa que todavía está contando el final (las regiones, la fiesta) lo dice con `data-contando`: el cuadro no la tapa
  useLayoutEffect(() => {
    if (listo) return;
    const mira = () => document.querySelector("[data-contando]") || setListo(true), t = setInterval(mira, 200);
    mira();
    return () => clearInterval(t);
  }, [listo]);
  if (!listo) return null;
  return (
    <>
    {!ver && <button type="button" className="jm-ver" onClick={() => setVer(true)}><Trophy aria-hidden="true" /> Ver el resultado</button>}
    <div className="jm-final" hidden={!ver} role="dialog" aria-modal="true" aria-labelledby="jm-fin" data-testid="mesa-final">
      <Confeti disparo={gane ? 1 : 0} />
      <div>
        <h2 id="jm-fin" className="font-serif italic">{sinRobots(titulo)}</h2>
        <ol>{filas.map((f) => <li key={f.n} data-gano={f.gano || undefined}>{f.cara ?? <Cara nombre={f.nombre} n={f.n} />}<span><b translate={f.nombre === "Tú" ? undefined : "no"}>{f.nombre === "Tú" ? t("Tú") : sinRobot(f.nombre)}</b><small>{f.detalle}</small></span>{f.gano && <Trophy aria-label="Ganó" />}</li>)}</ol>
        {premio}
        <blockquote data-no-traducir>{t(v.text)}<cite>{t(v.ref)}</cite></blockquote>
        <div className="jm-fin-pie">
          {sigue ? <button type="button" className="jg-jugar jm-ya" onClick={sigue} data-testid="mesa-siguiente"><Play aria-hidden="true" /> Siguiente capítulo</button> : otra && <button type="button" className="jg-jugar jm-ya" onClick={otra} data-testid="mesa-otra"><RotateCcw aria-hidden="true" /> Otra partida</button>}
          <p>{sigue && otra && <button type="button" onClick={otra} data-testid="mesa-otra"><RotateCcw aria-hidden="true" /> Repetir</button>}{mirar && <button type="button" onClick={() => setVer(false)}><Eye aria-hidden="true" /> {mirar}</button>}<button type="button" onClick={salir}><X aria-hidden="true" /> Salir</button></p>
        </div>
      </div>
    </div>
    </>
  );
}
