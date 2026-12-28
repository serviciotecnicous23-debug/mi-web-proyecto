/** El rollo de Baruc: los pedazos de un versículo, en su orden. Las reglas están en shared/mente/rollo.ts. */
import { useEffect, useRef, useState } from "react";
import { ROLLO, type EstadoRollo } from "@shared/mente/rollo";
import { t, tf } from "@/idioma/contexto";
import { Errores, quieto } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";

export const motor = ROLLO;

export default function Rollo({ e, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoRollo>) {
  const pliego = useRef<HTMLDivElement>(null), [mal, setMal] = useState<{ i: number; n: number } | null>(null);
  /** El versículo cuya cita se acaba de contestar se queda un momento a la vista. */
  const [visto, setVisto] = useState<number | null>(null);
  /** Desde cuándo se puede contestar la cita: sale donde estaba el último pedazo, y un segundo toque la contestaría. */
  const listas = useRef(0);
  const acabo = e.fin !== null, k = Math.min(visto ?? e.k, e.versos.length - 1), v = e.versos[k], entero = v.puestos === v.trozos.length, parada = quieta || visto !== null;
  useEffect(() => {
    if (visto === null || acabo) return;
    const x = setTimeout(() => setVisto(null), quieto() ? 1200 : 2100);
    return () => clearTimeout(x);
  }, [visto, acabo]);
  useEffect(() => {
    if (!mal) return;
    const x = setTimeout(() => setMal(null), 600);
    return () => clearTimeout(x);
  }, [mal]);

  const pon = (i: number) => {
    if (parada) return;
    const antes = e.puntos, fallas = e.fallas, ya = v.malos.includes(i);
    if (!ya && !juega({ i })) return;
    // el que ya se probó en este lugar vuelve a temblar, pero no se cuenta otra vez
    if (ya || e.fallas > fallas) {
      suena.no();
      setMal({ i, n: Date.now() });
      return di(t("Ese pedazo no va ahí"));
    }
    if (v.puestos === v.trozos.length) ((listas.current = performance.now() + 500), suena.bien(5), di(v.t));
    else (suena.papel(), suena.pasa(v.puestos));
    vuela(`+${e.puntos - antes}`, pliego.current, v.puestos === v.trozos.length ? "mn-mucho" : "");
  };
  const cita = (c: number) => {
    if (parada || performance.now() < listas.current) return;
    const antes = e.puntos;
    if (!juega({ c })) return;
    if (v.citas[c] === v.ref) (suena.bien(3), vuela(`+${e.puntos - antes}`, pliego.current));
    else suena.no();
    di(tf("Es de {0}", v.ref));
    setVisto(e.versos.indexOf(v));
  };
  useEffect(() => ponPista(!entero && !acabo && visto === null ? () => (juega({ p: 1 }), (listas.current = performance.now() + 500), suena.ayuda()) : null));
  return (
    <div className="mn-rollo">
      <div className="mn-estado"><ol className="mn-cuenta" aria-label={tf("Versículo {0} de {1}", k + 1, e.versos.length)}>{e.versos.map((x, i) => <li key={i} data-si={x.cita !== null || undefined} data-va={i === k || undefined} />)}</ol><Errores van={Math.min(e.fallas, e.errores)} de={e.errores} /></div>
      <div className="mn-pliego" ref={pliego} data-entero={entero || undefined} data-no-traducir aria-live="polite">
        <p>
          {v.trozos.slice(0, v.puestos).map((x, i) => <span key={`${k}-${i}`} data-ultimo={(i === v.puestos - 1 && !entero) || undefined}>{x} </span>)}
          {!entero && (acabo ? <span data-falto>{v.trozos.slice(v.puestos).join(" ")}</span> : <i aria-hidden="true" />)}
        </p>
        {(v.cita !== null || (acabo && e.fin !== 1)) && <cite>{v.ref}</cite>}
        {!v.puestos && !acabo && <small>{t("Toca el pedazo con el que empieza")}</small>}
      </div>
      {entero ? (
        <div className="mn-citas" role="group" aria-labelledby="mn-donde">
          <p id="mn-donde">¿De dónde es?</p>
          {v.citas.map((x, i) => <button key={x} type="button" disabled={parada || v.cita !== null} data-bien={(v.cita !== null && x === v.ref) || undefined} data-mal={(v.cita === i && x !== v.ref) || undefined} onClick={() => cita(i)} data-testid={`rollo-cita-${i}`} data-no-traducir>{x}</button>)}
        </div>
      ) : (
        <ul className="mn-pedazos" data-muchos={v.pedazos.length > 8 || undefined} aria-label={t("Los pedazos del versículo")} data-no-traducir>
          {v.pedazos.map((x, i) => <li key={`${k}-${i}`}><button type="button" disabled={parada || x.usado} data-usado={x.usado || undefined} data-mal={mal?.i === i || undefined} onClick={() => pon(i)} style={{ "--g": `${((i * 47) % 5) - 2}deg` } as React.CSSProperties} data-testid={`rollo-pedazo-${i}`}>{x.t}</button></li>)}
        </ul>
      )}
    </div>
  );
}
