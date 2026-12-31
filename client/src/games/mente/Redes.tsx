/** La red y las cestas: dieciséis peces que van de a cuatro, según lo que tienen en común. Las reglas están en shared/mente/redes.ts. */
import { useEffect, useRef, useState } from "react";
import { Shuffle, X } from "lucide-react";
import { OPORTUNIDADES, REDES, type EstadoRedes } from "@shared/mente/redes";
import { t, tf } from "@/idioma/contexto";
import { Errores, sacude, useDoble, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-2.css";

export const motor = REDES;
const ARTE = "/arte-juegos/v1/mente/";
/** Las palabras largas van en letra más chica (se parten solo por donde lo dice su guion escondido). */
const largo = (w: string) => { const n = Math.max(...w.split(/[ \u00ad]/).map((x) => x.length)); return n > 7 ? Math.min(n, 12) : undefined; };

/** Para leerla en voz alta, sin los guiones escondidos. */
const dicho = (w: string) => w.replace(/\u00ad/g, "");

export default function Redes({ e, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoRedes>) {
  const orden: number[] = extra?.orden ?? e.peces.map((_, i) => i), acabo = e.fin !== null, red = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<number[]>([]), [dice, setDice] = useState<string | null>(null), [cursor, setCursor] = useState<number | null>(null);
  const libres = orden.filter((i) => !e.cestas[e.peces[i].c]?.hecha), doble = useDoble();
  useEffect(() => {
    if (!dice) return;
    const x = setTimeout(() => setDice(null), 2400);
    return () => clearTimeout(x);
  }, [dice]);
  const toca = (i: number) => {
    if (quieta) return;
    setDice(null);
    if (sel.includes(i)) suena.toca();
    else if (sel.length === 4) suena.no();
    else suena.pasa(sel.length);
    // sobre lo que haya en ese momento: dos dedos casi a la vez no se pisan
    setSel((s) => (s.includes(i) ? s.filter((x) => x !== i) : s.length === 4 ? s : [...s, i]));
  };
  const mal = () => (suena.no(), sacude(red.current?.querySelectorAll("[aria-pressed=true]")));
  const echa = () => {
    if (quieta || sel.length !== 4 || doble()) return;
    const antes = { puntos: e.puntos, hechas: e.cestas.filter((c) => c.hecha).length };
    if (!juega({ g: sel })) return mal(), setDice(t("Esos cuatro ya los echaste juntos"));
    if (e.cestas.filter((c) => c.hecha).length > antes.hechas) {
      const c = e.cestas[e.peces[sel[0]].c];
      vuela(`+${e.puntos - antes.puntos}`, red.current, "mn-mucho");
      suena.agua();
      setTimeout(() => suena.bien(antes.hechas * 2), 120);
      di(tf("Cesta llena: {0}", c.nombre));
      setDice(null);
      return setSel([]);
    }
    const x = e.casi ? t("¡Casi! Tres sí van juntos") : t("Esos cuatro no van en la misma cesta");
    mal();
    setDice(x);
    di(x);
  };
  const mezcla = () => {
    const x = [...orden];
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    suena.agua();
    guarda({ orden: x });
  };
  useEffect(() => ponPista(!acabo && e.cestas.some((c) => !c.hecha && c.ve < 3) ? () => {
    const antes = e.cestas.map((c) => c.ve);
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    const c = e.cestas.find((x, i) => x.ve > antes[i])!;
    di(c.ve === 1 ? tf("Una cesta lleva: {0}", c.nombre) : tf("Van en «{0}»: {1}", c.nombre, e.peces.filter((_, i) => marcado(i) === e.cestas.indexOf(c)).map((p) => dicho(p.w)).join(", ")));
  } : null));
  useTeclas(quieta, {
    borra: () => setSel(sel.slice(0, -1)),
    tecla(q) {
      const d = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 } as Record<string, number>)[q];
      if (d) return setCursor((x) => { const n = (x ?? -d) + d; return n >= 0 && n < libres.length ? n : x; }), true;
      if (q === " " && cursor !== null && libres[cursor] !== undefined) return toca(libres[cursor]), true;
      if (q === "Enter") return echa(), true;
    },
  });
  /** Los que ya se sabe que van juntos, por una pista: los dos primeros de esa cesta, y después los cuatro. */
  const marcado = (i: number) => { const c = e.peces[i].c, x = e.cestas[c]; return x && !x.hecha && x.ve > 1 && e.peces.flatMap((p, n) => (p.c === c ? [n] : [])).indexOf(i) < (x.ve - 1) * 2 ? c : undefined; };
  const ve = (c: number) => e.cestas[c].hecha || acabo || e.cestas[c].ve > 0;
  return (
    <div className="mn-red" data-fin={e.fin ?? undefined}>
      <ul className="mn-cestos" aria-label={t("Las cestas")}>
        {e.cestas.map((c, k) => (
          <li key={c.id} data-hecha={c.hecha || undefined} data-falto={(acabo && !c.hecha) || undefined} data-ve={ve(k) || undefined} data-tono={k}>
            <img src={`${ARTE}${c.hecha ? "cesta-llena" : "cesta"}.webp`} alt="" />
            <p data-no-traducir={ve(k) || undefined}>{ve(k) ? <b>{c.nombre}</b> : <b>{t("Cesta por descubrir")}</b>}{(c.hecha || acabo) && <><cite>{t(c.ref)}</cite><span>{e.peces.filter((p) => p.c === k).map((p) => p.w.replaceAll("\u00ad", "")).join(" · ")}</span></>}</p>
          </li>
        ))}
      </ul>
      {(!acabo || libres.some((i) => e.peces[i].c < 0)) && (
        <div className="mn-malla" ref={red} role="group" aria-label={t("Los peces")} data-no-traducir>
          {libres.filter((i) => !acabo || e.peces[i].c < 0).map((i, n) => (
            <button key={i} type="button" disabled={quieta} aria-pressed={sel.includes(i)} aria-label={marcado(i) === undefined ? undefined : tf("{0}: va en «{1}»", dicho(e.peces[i].w), e.cestas[marcado(i)!].nombre)} data-cursor={cursor === n || undefined} data-tono={marcado(i)} data-largo={largo(e.peces[i].w)} onClick={() => toca(i)} style={{ "--i": n } as React.CSSProperties} data-testid={`pez-${i}`}><span>{e.peces[i].w}</span></button>
          ))}
        </div>
      )}
      <div className="mn-abajo">
        <div className="mn-estado mn-dice"><p aria-live="polite">{dice ?? (acabo ? e.peces.some((p) => p.c < 0) ? t("Esos dos vuelven al agua: no iban en ninguna") : "" : tf("Escoge cuatro que vayan juntos · {0} de 4", sel.length))}</p><Errores van={OPORTUNIDADES[e.nivel] - e.quedan} de={OPORTUNIDADES[e.nivel]} /></div>
        <div className="mn-mandos">
          <button type="button" onClick={() => (setSel([]), suena.borra())} disabled={quieta || !sel.length}><X aria-hidden="true" /> Soltar</button>
          <button type="button" onClick={mezcla} disabled={quieta}><Shuffle aria-hidden="true" /> Mezclar</button>
          <button type="button" className="mn-si" onClick={echa} disabled={quieta || sel.length !== 4} data-testid="redes-echar">A la cesta</button>
        </div>
      </div>
    </div>
  );
}
