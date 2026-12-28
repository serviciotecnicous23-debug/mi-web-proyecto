/** Doce piedras del Jordán: de una palabra a otra, cambiando una letra cada vez. Las reglas están en shared/mente/piedras.ts. */
import { useEffect, useRef, useState } from "react";
import { Undo2 } from "lucide-react";
import { DOCE, PIEDRAS, enQueVa, lejosDe, rioDe, type EstadoPiedras } from "@shared/mente/piedras";
import { t, tf } from "@/idioma/contexto";
import { Teclado, quieto, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-2.css";

export const motor = PIEDRAS;
const ARTE = "/arte-juegos/v1/mente/";

export default function Piedras({ e, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoPiedras>) {
  /** El paso recién cruzado se queda un momento a la vista. */
  const [vista, setVista] = useState<number | null>(null), [i, setI] = useState<number | null>(null), [mal, setMal] = useState<{ w: string; dice: string } | null>(null);
  const acabo = e.fin !== null, k = Math.min(vista ?? e.k, e.cruces.length - 1), c = e.cruces[k], va = enQueVa(c), r = rioDe(e.l), parada = quieta || vista !== null, camino = useRef<HTMLOListElement>(null), letras = useRef<HTMLDivElement>(null);
  const bien = (x: string) => r.w.get(x) ?? x;
  useEffect(() => {
    if (vista === null || acabo) return;
    const x = setTimeout(() => setVista(null), quieto() ? 900 : 1900);
    return () => clearTimeout(x);
  }, [vista, acabo]);
  useEffect(() => {
    if (!mal) return;
    const x = setTimeout(() => setMal(null), 1500);
    return () => clearTimeout(x);
  }, [mal]);
  // entre llaves: en los navegadores nuevos «scrollTo» devuelve una promesa, y un efecto no puede devolver nada
  useEffect(() => {
    camino.current?.scrollTo({ top: 9999, behavior: quieto() ? "auto" : "smooth" });
  }, [c.pasos.length, k]);

  const tras = (antes: { k: number; puntos: number }) => {
    setI(null);
    setMal(null);
    if (e.k > antes.k) {
      setVista(antes.k);
      const hecho = e.cruces[antes.k];
      suena.bien(6);
      vuela(`+${e.puntos - antes.puntos}`, letras.current, hecho.pasos.length <= hecho.par ? "mn-mucho" : "");
      di(tf("Cruzaste en {0} piedras", hecho.pasos.length));
    } else (suena.piedra(), setTimeout(suena.agua, 90), di(tf("Pisaste {0}", bien(enQueVa(e.cruces[e.k])))));
  };
  const cambia = (l: string) => {
    if (parada) return;
    if (i === null) return setMal({ w: va, dice: t("Primero toca la letra que quieres cambiar") }), suena.toca();
    if (va[i] === l) return setI(null);
    const w = va.slice(0, i) + l + va.slice(i + 1), antes = { k: e.k, puntos: e.puntos };
    if (juega({ w })) return tras(antes);
    const dice = c.pasos.length >= DOCE ? t("Ya pusiste las doce piedras: vuelve una atrás") : w === c.a || c.pasos.includes(w) ? tf("«{0}» ya la pisaste", bien(w)) : tf("«{0}» no está en nuestra lista", w);
    setMal({ w, dice });
    suena.no();
    di(dice);
  };
  const vuelve = () => {
    if (parada || !c.pasos.length || !juega({ u: 1 })) return;
    setI(null);
    setMal(null);
    suena.agua();
    di(tf("Volviste a {0}", bien(enQueVa(c))));
  };
  useEffect(() => ponPista(!acabo && vista === null ? () => {
    const antes = { k: e.k, puntos: e.puntos }, van = c.pasos.length;
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    if (c.pasos.length < van) (setI(null), setMal({ w: enQueVa(c), dice: t("Por ahí no alcanzan las piedras: volviste una atrás") }));
    else tras(antes);
  } : null));
  useTeclas(parada, {
    letra: cambia,
    borra: vuelve,
    tecla(q) {
      const d = q === "ArrowRight" ? 1 : q === "ArrowLeft" ? -1 : 0;
      if (d) return setI(((i ?? (d > 0 ? -1 : 0)) + d + va.length) % va.length), true;
    },
  });
  /** Si no pudo, el camino más corto que había. */
  const salida = acabo && e.fin !== 1 && !c.hecho ? corto(r, c.a, c.b) : null;
  const ve = mal && mal.w.length === va.length ? mal.w : va, piedras = salida ?? c.pasos;
  return (
    <div className="mn-jordan">
      <div className="mn-orilla">
        <ol className="mn-cuenta" aria-label={tf("Orilla {0} de {1}", k + 1, e.cruces.length)}>{e.cruces.map((x, n) => <li key={n} data-si={x.hecho || undefined} data-va={n === k || undefined} />)}</ol>
        <p><small>Llega a</small><span className="mn-meta" translate="no" role="img" aria-label={bien(c.b)}>{[...c.b].map((l, n) => <b key={n} data-si={ve[n] === l || undefined}>{l}</b>)}</span><small>{tf("Se puede con {0} piedras", c.par)}</small></p>
      </div>
      <ol className="mn-camino" ref={camino} aria-label={t("Las piedras que pisaste")} data-no-traducir data-hecho={c.hecho || undefined}>
        <li data-orilla><span>{bien(c.a)}</span></li>
        {piedras.map((w, n) => <li key={`${n}-${w}`} style={{ "--p": `url(${ARTE}piedra${(n % 3) + 1}.webp)`, "--i": n } as React.CSSProperties} data-ultima={n === piedras.length - 1 || undefined} data-falto={!!salida || undefined}><span>{bien(w)}</span></li>)}
      </ol>
      <div className="mn-abajo">
        <div className="mn-letras" ref={letras} data-mal={(mal && mal.w !== va) || undefined} data-hecha={c.hecho || undefined} translate="no">
          {[...ve].map((l, n) => <button key={n} type="button" disabled={parada} aria-pressed={i === n} data-igual={l === c.b[n] || undefined} style={{ "--i": n } as React.CSSProperties} onClick={() => (setI(i === n ? null : n), suena.toca())} aria-label={tf("Letra {0}: {1}", n + 1, l)}>{l}</button>)}
        </div>
        <div className="mn-estado mn-dice"><p aria-live="polite">{mal ? mal.dice : c.hecho ? c.pasos.length <= c.par ? t("¡Directo! No se puede con menos") : tf("Cruzaste en {0} piedras", c.pasos.length) : i === null ? t("Toca la letra que quieres cambiar") : t("Ahora, la letra nueva")}</p><button type="button" onClick={vuelve} disabled={parada || !c.pasos.length} data-testid="piedras-volver"><Undo2 aria-hidden="true" /> Volver</button></div>
        <Teclado lengua={e.l} pulsa={cambia} quieta={parada} />
      </div>
    </div>
  );
}
/** El camino más corto entre dos palabras, por las corrientes. */
function corto(r: ReturnType<typeof rioDe>, a: string, b: string): string[] {
  const d = lejosDe(r, b, true), l: string[] = [];
  for (let x = a; x !== b; ) {
    const y = (r.v.get(x) ?? []).filter((z) => d.has(z)).sort((p, q) => d.get(p)! - d.get(q)!)[0];
    if (!y || l.length > DOCE) break;
    l.push((x = y));
  }
  return l;
}
