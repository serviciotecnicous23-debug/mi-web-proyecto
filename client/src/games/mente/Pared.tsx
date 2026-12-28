/** La escritura en la pared: un versículo en señales. Las reglas están en shared/mente/pared.ts. */
import { useEffect, useMemo, useRef, useState } from "react";
import { lenguaDeOpciones, letrasDe } from "@shared/mente/base";
import { PARED, type EstadoPared } from "@shared/mente/pared";
import { t, tf } from "@/idioma/contexto";
import { Errores, Papelito, Teclado, quieto, useTeclas } from "./piezas";
import { TRAZOS } from "./senales";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";

export const motor = PARED;
const Senal = ({ n }: { n: number }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={TRAZOS[n]} /></svg>;

export default function Pared({ e, inicio, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoPared>) {
  const pared = useRef<HTMLDivElement>(null), acabo = e.fin !== null;
  /** El texto en palabras, y cada una en letras; lo que no es letra (comas, puntos) se queda a la vista. */
  const palabras = useMemo(() => e.t0.split(/\s+/).map((w) => [...w].map((x) => ({ x, l: letrasDe(x) }))), [e]);
  const orden = useMemo(() => [...new Set(letrasDe(e.t0))], [e]);
  const [cual, setCual] = useState<string>(() => orden.find((x) => !e.sabidas.includes(x))!), [mal, setMal] = useState(0);
  const falta = (x: string) => !e.sabidas.includes(x), veces = [...letrasDe(e.t0)].filter((x) => x === cual).length;
  useEffect(() => {
    if (!mal) return;
    const x = setTimeout(() => setMal(0), 520);
    return () => clearTimeout(x);
  }, [mal]);

  // si ninguna de las que tocan está a la vista, la pared se desliza hasta la primera
  useEffect(() => {
    const m = pared.current!, r = m.getBoundingClientRect(), l = [...m.querySelectorAll(`[data-l="${cual}"]`)].map((x) => x.getBoundingClientRect());
    if (l.length && !l.some((x) => x.top >= r.top && x.bottom <= r.bottom)) m.scrollBy({ top: l[0].top - r.top - r.height / 3, behavior: quieto() ? "auto" : "smooth" });
  }, [cual]);

  const pasa = (x: number, desde = cual) => {
    const l = orden.filter((y) => falta(y) || y === desde), i = l.indexOf(desde);
    setCual(l[(i + x + l.length) % l.length]);
  };
  const donde = () => pared.current?.querySelector(`[data-l="${cual}"]`);
  const dice = (l: string) => {
    if (quieta || !falta(cual) || e.sabidas.includes(l)) return;
    const antes = e.puntos, fallas = e.fallas, ya = !!e.probadas[cual]?.includes(l);
    if (!ya && !juega({ s: e.clave[cual], l })) return;
    // la que ya se probó en esta señal vuelve a temblar, pero no se cuenta otra vez
    if (ya || e.fallas > fallas) {
      suena.no();
      setMal(Date.now());
      return di(tf("No es la {0}", l));
    }
    suena.bien(e.hilo - 1);
    vuela(`+${e.puntos - antes}`, donde(), e.hilo > 3 ? "mn-mucho" : "");
    di(tf("Sí: es la {0}", l));
    const n = orden.slice(orden.indexOf(cual)).find(falta) ?? orden.find(falta);
    if (n) setCual(n);
  };
  useEffect(() => ponPista(!acabo && falta(cual) ? () => {
    juega({ p: e.clave[cual] });
    suena.ayuda();
    const n = orden.find(falta);
    if (n) setCual(n);
  } : null));
  useTeclas(quieta, { letra: dice, tecla: (q) => (q === "ArrowRight" ? (pasa(1), true) : q === "ArrowLeft" ? (pasa(-1), true) : undefined) });
  return (
    <div className="mn-pared">
      <div className="mn-estado">
        {acabo ? <span /> : <p className="mn-esta" data-mal={mal || undefined}><span><Senal n={e.clave[cual]} /></span>{veces === 1 ? t("Sale una vez") : tf("Sale {0} veces", veces)}</p>}
        <Errores van={Math.min(e.fallas, e.errores)} de={e.errores} />
      </div>
      <div className="mn-muro" ref={pared} data-fin={e.fin ?? undefined} data-largo={e.t0.length > 70 || undefined} translate="no" data-testid="pared-muro">
        <div>
          {palabras.map((w, i) => (
            <span key={i} className="mn-palabra">
              {w.map(({ x, l }, j) => l ? (
                <button key={j} type="button" data-l={l} tabIndex={-1} disabled={quieta} data-va={(!acabo && l === cual) || undefined} data-si={!falta(l) || undefined} data-suya={e.suyas.includes(l) || undefined} data-falto={(acabo && falta(l)) || undefined} onClick={() => (setCual(l), suena.toca())} aria-label={!falta(l) || acabo ? x : tf("Señal {0}", e.clave[l] + 1)}><b>{!falta(l) || acabo ? x : ""}</b><Senal n={e.clave[l]} /></button>
              ) : <i key={j}>{x}</i>)}
            </span>
          ))}
        </div>
      </div>
      {acabo ? <Papelito texto={e.t0} cita={e.ref} /> : <div className="mn-abajo"><Teclado lengua={lenguaDeOpciones(inicio)} pulsa={dice} quieta={quieta} como={(l) => (e.sabidas.includes(l) ? "si" : e.probadas[cual]?.includes(l) ? "no" : undefined)} /></div>}
    </div>
  );
}
