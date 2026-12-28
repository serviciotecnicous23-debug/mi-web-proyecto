/** El trigo y la cizaña: cada carta a su cesta, deslizándola o tocando la cesta. Las reglas están en shared/mente/trigo.ts. */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Flame, Play } from "lucide-react";
import { SIEGA, TRIGO, type Carta, type EstadoTrigo } from "@shared/mente/trigo";
import { t, tf } from "@/idioma/contexto";
import { Errores, agarra, quieto, useTeclas, useToque } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-3.css";

export const motor = TRIGO;

export default function Trigo({ e, juega, quieta, lee, ponPista, vuela, di }: PropsDeMente<EstadoTrigo>) {
  const acabo = e.fin !== null, x = e.tandas[e.k], c = e.i >= 0 && !acabo ? x.cartas[e.i] : null, con = useToque();
  const carta = useRef<HTMLDivElement>(null), dedo = useRef<{ p: number; x: number; en: number } | null>(null), cestas = useRef<HTMLDivElement>(null);
  /** La que se acaba de mandar: sale volando a su lado. Y la que no iba, con dónde iba. */
  const [sale, setSale] = useState<{ n: number; c: Carta; a: 0 | 1 } | null>(null), [mala, setMala] = useState<{ n: number; c: Carta; de: string } | null>(null), cuenta = useRef(0);
  // mientras se lee la pregunta de la tanda, el reloj espera: al tocar «Empezar» primero echa a andar, y luego sale la carta
  const [va, setVa] = useState(false), leyendo = !acabo && !c && !va;
  useLayoutEffect(() => {
    lee(leyendo);
    return () => lee(false);
  }, [leyendo, lee]);
  const manda = (l: 0 | 1) => {
    if (quieta || !c) return;
    const antes = e.puntos, de = x.de;
    if (!juega({ l })) return;
    setSale({ n: ++cuenta.current, c, a: l });
    if (c.a === c.l) {
      suena.bien(Math.min(8, e.hilo));
      vuela(`+${e.puntos - antes}`, cestas.current?.children[l], e.hilo > 6 ? "mn-mucho" : "");
      setMala(null);
    } else {
      suena.no();
      setMala({ n: cuenta.current, c, de: de[c.l] });
      di(tf("No: «{0}» iba en {1}", c.t, de[c.l]));
    }
  };
  useEffect(() => {
    if (!va || quieta) return;
    setVa(false);
    if (!juega({ s: 1 })) return;
    suena.papel();
    setMala(null);
    setSale(null);
    di(`${x.t} ${x.cartas[0].t}`);
  });
  useEffect(() => ponPista(c && !c.ayuda ? () => {
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    di(tf("Va en {0}", x.de[c.l]));
  } : null));
  useTeclas(quieta, { tecla: (q) => (c ? (q === "ArrowLeft" ? (manda(0), true) : q === "ArrowRight" ? (manda(1), true) : undefined) : undefined) });
  // la carta sigue al dedo; si se suelta cerca, vuelve
  const mueve = (dx: number) => {
    const el = carta.current;
    if (el) ((el.style.translate = dx ? `${dx}px` : ""), (el.style.rotate = dx ? `${dx / 22}deg` : "")), (el.dataset.va = Math.abs(dx) > 60 ? (dx < 0 ? "0" : "1") : "");
    [...(cestas.current?.children ?? [])].forEach((b, i) => b.toggleAttribute("data-encima", Math.abs(dx) > 60 && (dx < 0 ? 0 : 1) === i));
  };
  const suelta = (ev: PointerEvent) => {
    const d = dedo.current;
    if (d?.p !== ev.pointerId) return;
    dedo.current = null;
    const dx = ev.clientX - d.x, rapido = Math.abs(dx) > 28 && Math.abs(dx) / Math.max(1, ev.timeStamp - d.en) > 0.45;
    mueve(0);
    if (ev.type === "pointerup" && (Math.abs(dx) > 60 || rapido)) manda(dx < 0 ? 0 : 1);
  };
  if (acabo) return (
    <div className="mn-trigo mn-cosecha" data-fin={e.fin}>
      {e.tandas.map((y) => (
        <section key={y.id}>
          <h2 data-no-traducir>{y.t}</h2>
          <ol className="mn-repaso">{y.cartas.map((z, i) => <li key={i} data-bien={z.a === z.l || undefined} data-mal={(z.a !== null && z.a !== z.l) || undefined}><p data-no-traducir>{z.t}</p><b data-no-traducir>{y.de[z.l]} {z.ref && <cite>{t(z.ref)}</cite>}</b></li>)}</ol>
        </section>
      ))}
    </div>
  );
  return (
    <div className="mn-trigo">
      <div className="mn-estado mn-dice">
        <p className="mn-tandas" aria-label={tf("Tanda {0} de {1}", e.k + 1, e.tandas.length)}>{e.tandas.map((y, i) => <i key={y.id} data-si={i < e.k || undefined} style={i === e.k ? ({ "--va": Math.max(0, e.i) / y.cartas.length } as React.CSSProperties) : undefined} />)}</p>
        <span className="mn-hilo" data-si={e.hilo > 1 || undefined} key={e.hilo}><Flame aria-hidden="true" /> {e.hilo}</span>
        <Errores van={SIEGA[e.nivel].fallas - e.quedan} de={SIEGA[e.nivel].fallas} />
      </div>
      {!c ? (
        <div className="mn-pregunta" key={e.k}>
          {mala && <Mala {...mala} />}
          <div className="mn-carta"><small>{tf("Tanda {0} de {1}", e.k + 1, e.tandas.length)}</small><b data-no-traducir>{x.t}</b></div>
          <div className="mn-lados"><span data-no-traducir><ArrowLeft aria-hidden="true" /> {x.de[0]}</span><span data-no-traducir>{x.de[1]} <ArrowRight aria-hidden="true" /></span></div>
          <button type="button" className="mn-sigue" autoFocus disabled={va} onClick={() => setVa(true)} data-testid="trigo-empieza"><Play aria-hidden="true" /> {e.k ? t("Otra tanda") : t("Empezar")}</button>
        </div>
      ) : (
        <>
          <p className="mn-que" data-no-traducir>{x.t}</p>
          <div className="mn-monton">
            {e.i + 1 < x.cartas.length && <div className="mn-hoja-c" data-abajo />}
            <div key={`${e.k}-${e.i}`} ref={carta} className="mn-hoja-c" data-testid="trigo-carta" onPointerDown={(ev) => { if (quieta || dedo.current || ev.button) return; dedo.current = { p: ev.pointerId, x: ev.clientX, en: ev.timeStamp }; agarra(ev.currentTarget, ev.pointerId); }} onPointerMove={(ev) => dedo.current?.p === ev.pointerId && mueve(ev.clientX - dedo.current.x)} onPointerUp={suelta} onPointerCancel={suelta}><b data-no-traducir data-largo={c.t.length > 34 || undefined}>{c.t}</b></div>
            {sale && !quieto() && <div key={sale.n} className="mn-hoja-c mn-sale" data-a={sale.a} data-mal={sale.a !== sale.c.l || undefined} aria-hidden="true"><b data-no-traducir>{sale.c.t}</b></div>}
          </div>
          <div className="mn-aviso-c">{mala && <Mala {...mala} />}</div>
          <div className="mn-cestas" ref={cestas}>
            {([0, 1] as const).map((l) => <button key={l} type="button" disabled={quieta} data-luz={(c.ayuda && c.l === l) || undefined} {...con(() => manda(l))} data-testid={`trigo-${l}`}><img src="/arte-juegos/v1/mente/cesta.webp" alt="" draggable={false} /><b data-no-traducir>{x.de[l]}</b></button>)}
          </div>
        </>
      )}
    </div>
  );
}
const Mala = ({ n, c, de }: { n: number; c: Carta; de: string }) => <p key={n} className="mn-mala-c" data-no-traducir><b>{c.t}</b><span>{de}{c.ref && ` · ${t(c.ref)}`}</span></p>;
