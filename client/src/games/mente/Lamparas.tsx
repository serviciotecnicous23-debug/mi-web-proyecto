/** Diez lámparas: la palabra, letra por letra, antes de que se apaguen. Las reglas están en shared/mente/lamparas.ts. */
import { useEffect, useRef, useState } from "react";
import { BookOpen } from "lucide-react";
import { lenguaDeOpciones } from "@shared/mente/base";
import { LAMPARAS, type EstadoLamparas } from "@shared/mente/lamparas";
import { t, tf } from "@/idioma/contexto";
import { Teclado, quieto, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";

export const motor = LAMPARAS;
const ARTE = "/arte-juegos/v1/";

export default function Lamparas({ e, inicio, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoLamparas>) {
  const fila = useRef<HTMLDivElement>(null), letras = useRef<HTMLDivElement>(null);
  /** La palabra recién terminada se queda un momento a la vista antes de pasar a la que sigue. */
  const [vista, setVista] = useState<number | null>(null);
  const acabo = e.fin !== null, k = Math.min(vista ?? e.k, e.palabras.length - 1), p = e.palabras[k], parada = quieta || vista !== null;
  const dichas = vista === null ? e.dichas : "";
  useEffect(() => {
    if (vista === null || acabo) return;
    const x = setTimeout(() => setVista(null), quieto() ? 900 : 1700);
    return () => clearTimeout(x);
  }, [vista, acabo]);

  const tras = (antes: { k: number; lamparas: number; puntos: number }) => {
    const gano = e.puntos - antes.puntos;
    if (e.k > antes.k) {
      setVista(antes.k);
      suena.bien(e.hilo);
      di(tf("La palabra era {0}", e.palabras[antes.k].w));
      vuela(`+${gano}`, letras.current, e.hilo > 1 ? "mn-mucho" : "");
      if (e.lamparas > antes.lamparas) setTimeout(suena.enciende, 350);
    } else if (e.lamparas < antes.lamparas) {
      suena.apaga();
      vuela(t("Se apagó una"), fila.current?.children[e.lamparas]);
      di(tf("Esa letra no está. Quedan {0} lámparas", e.lamparas));
    } else {
      suena.letra();
      if (gano > 0) vuela(`+${gano}`, letras.current);
    }
  };
  const dice = (l: string) => {
    if (parada || e.dichas.includes(l)) return;
    const antes = { k: e.k, lamparas: e.lamparas, puntos: e.puntos };
    if (juega({ l })) tras(antes);
  };
  useEffect(() => {
    ponPista(vista === null && !acabo ? () => {
      const antes = { k: e.k, lamparas: e.lamparas, puntos: e.puntos };
      if (juega({ p: 1 })) (suena.ayuda(), tras(antes));
    } : null);
  });
  useTeclas(parada, { letra: dice });
  return (
    <div className="mn-noche">
      <div className="mn-lamparas" ref={fila} role="img" aria-label={tf("{0} lámparas encendidas de 10", e.lamparas)}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} data-si={i < e.lamparas || undefined} style={{ "--d": `${(i * 137) % 900}ms` } as React.CSSProperties}>
            <img className="mn-fuego" src={`${ARTE}llama.webp`} alt="" /><img className="mn-humo" src={`${ARTE}humo.webp`} alt="" /><img src={`${ARTE}lampara.webp`} alt="" />
          </span>
        ))}
      </div>
      <div className="mn-puerta">
        <ol className="mn-cuenta" aria-label={tf("Palabra {0} de {1}", k + 1, e.palabras.length)}>{e.palabras.map((x, i) => <li key={i} data-si={x.hecha || undefined} data-va={i === k || undefined} />)}</ol>
        <p className="mn-carta" data-no-traducir>{p.pista}{(p.hecha || (acabo && e.fin !== 1)) && <small><BookOpen aria-hidden="true" /> {p.ref}</small>}</p>
        <div className="mn-ranuras" ref={letras} style={{ "--n": p.l.length } as React.CSSProperties} data-hecha={p.hecha || undefined} translate="no" aria-label={p.hecha ? p.w : [...p.l].map((x) => (dichas.includes(x) ? x : "_")).join(" ")} role="img">
          {[...p.l].map((x, i) => { const si = p.hecha || dichas.includes(x); return <span key={`${k}-${i}`} data-si={si || undefined} data-falto={(acabo && !si) || undefined} style={{ "--i": i } as React.CSSProperties}>{si || acabo ? x : ""}</span>; })}
        </div>
      </div>
      <div className="mn-abajo"><Teclado lengua={lenguaDeOpciones(inicio)} pulsa={dice} quieta={parada} como={(l) => (dichas.includes(l) ? (p.l.includes(l) ? "si" : "no") : undefined)} /></div>
    </div>
  );
}
