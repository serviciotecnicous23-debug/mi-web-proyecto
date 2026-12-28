/** Cinco panes y dos peces: con siete letras se arman palabras, y comen cinco mil. Las reglas están en shared/mente/panes.ts. */
import { useEffect, useRef, useState } from "react";
import { Delete, Shuffle, Users } from "lucide-react";
import { CESTAS, GENTE, PANES, comieron, faltanDe, racionDe, type EstadoPanes } from "@shared/mente/panes";
import { t, tf } from "@/idioma/contexto";
import { num, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-2.css";

export const motor = PANES;
const ARTE = "/arte-juegos/v1/mente/";
const PIEZAS = ["pan1", "pan2", "pan3", "pan1", "pan2", "pez1", "pez2"];
/** Cómo se acomodan en la mesa: tres panes arriba; abajo, un pez en cada punta. */
const LUGARES = [0, 1, 2, 5, 3, 4, 6];

export default function Panes({ e, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoPanes>) {
  const orden: number[] = extra?.orden ?? [0, 1, 2, 3, 4, 5, 6], acabo = e.fin !== null, gente = comieron(e);
  const [va, setVa] = useState(""), [dice, setDice] = useState<string | null>(null), mesa = useRef<HTMLDivElement>(null), lista = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!dice) return;
    const x = setTimeout(() => setDice(null), 1700);
    return () => clearTimeout(x);
  }, [dice]);
  const pulsa = (l: string) => {
    if (quieta || !e.letras.includes(l) || va.length > 15) return;
    setDice(null);
    setVa((x) => x + l);
    suena.letra();
  };
  const borra = () => {
    if (!va || quieta) return;
    setVa((x) => x.slice(0, -1));
    suena.borra();
  };
  const no = (x: string) => {
    setDice(x);
    setVa("");
    suena.no();
    di(x);
  };
  /** Lo que se ve y se oye cuando una palabra reparte pan. */
  const tras = (cestas: number) => {
    const h = e.halladas.at(-1)!;
    vuela(tf("+{0} personas", num(h.n)), mesa.current, racionDe(h.l) > 4 ? "mn-mucho" : "");
    suena.bien(Math.min(8, h.l.length - 4 + (e.cestas > cestas ? 3 : 0)));
    di(tf("{0}: comieron {1} más", h.w, num(h.n)));
    lista.current?.scrollTo({ top: 0 });
  };
  const reparte = () => {
    if (quieta || !va) return;
    if (va.length < 4) return no(t("Muy corta: cuatro letras o más"));
    if (e.halladas.some((h) => h.l === va)) return no(tf("«{0}» ya la repartiste", va));
    const antes = e.cestas;
    if (!juega({ w: va })) return no(tf("«{0}» no está en nuestra lista", va));
    setVa("");
    setDice(null);
    tras(antes);
  };
  useEffect(() => ponPista(!acabo ? () => {
    const antes = e.cestas, van = e.halladas.length;
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    setVa("");
    if (e.halladas.length > van) tras(antes);
    else di(tf("Empieza con {0} y tiene {1} letras", e.ayuda!.l.slice(0, e.ayuda!.n), e.ayuda!.l.length));
  } : null));
  useTeclas(quieta, { letra: pulsa, borra, tecla: (q) => (q === "Enter" ? (reparte(), true) : q === " " ? (mezcla(), true) : undefined) });
  const mezcla = () => {
    const x = [...orden];
    for (let i = 6; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [x[i], x[j]] = [x[j], x[i]];
    }
    suena.papel();
    guarda({ orden: x });
  };
  const faltan = acabo ? faltanDe(e) : [];
  return (
    <div className="mn-panes" data-fin={e.fin ?? undefined}>
      <div className="mn-multitud">
        <p><Users aria-hidden="true" /><b translate="no">{num(gente)}</b> <span>{tf("de {0} ya comieron", num(GENTE))}</span></p>
        <div className="mn-barra" role="progressbar" aria-label={t("Cuántos comieron")} aria-valuemin={0} aria-valuemax={GENTE} aria-valuenow={gente}><i style={{ width: `${(gente / GENTE) * 100}%` }} /></div>
        <div className="mn-doce" role="img" aria-label={tf("{0} cestas llenas de {1}", e.cestas, CESTAS)}>{Array.from({ length: CESTAS }, (_, i) => <img key={i} src={`${ARTE}${i < e.cestas ? "cesta-llena" : "cesta"}.webp`} alt="" data-si={i < e.cestas || undefined} style={{ "--i": i } as React.CSSProperties} />)}</div>
      </div>
      <ul className="mn-dichas" ref={lista} aria-label={t("Tus palabras")} data-no-traducir>
        {[...e.halladas].reverse().map((h) => <li key={h.l} data-larga={h.l.length > 5 || undefined} data-ayuda={h.ayuda || undefined}>{h.w}</li>)}
        {faltan.map(([l, w]) => <li key={l} data-falto>{w}</li>)}
      </ul>
      <div className="mn-panera" ref={mesa}>
        <p className="mn-armada" data-mal={dice ? "" : undefined} aria-live="polite">
          {dice ? <span>{dice}</span> : va ? [...va].map((l, i) => <b key={i} translate="no">{l}</b>) : e.ayuda && !acabo ? <><span>Pista:</span>{[...e.ayuda.l].map((l, i) => <b key={i} translate="no" data-hueco={i >= e.ayuda!.n || undefined}>{i < e.ayuda!.n ? l : ""}</b>)}</> : <span>{acabo ? e.halladas.some((h) => h.w === e.clave) ? t("¡Todos comieron y se saciaron!") : tf("Con las siete letras: {0}", e.clave) : t("Toca las letras y arma palabras")}</span>}
        </p>
        <div className="mn-panecillos">
          {LUGARES.map((k) => (
            <button key={k} type="button" disabled={quieta} data-pez={k > 4 || undefined} onPointerDown={(ev) => (ev.preventDefault(), pulsa(e.letras[orden[k]]))} onClick={(ev) => ev.detail === 0 && pulsa(e.letras[orden[k]])} translate="no" aria-label={e.letras[orden[k]]} data-testid={`pan-${e.letras[orden[k]]}`}>
              <img src={`${ARTE}${PIEZAS[k]}.webp`} alt="" draggable={false} /><b>{e.letras[orden[k]]}</b>
            </button>
          ))}
        </div>
        <div className="mn-mandos">
          <button type="button" onClick={borra} disabled={quieta || !va}><Delete aria-hidden="true" /> Borrar</button>
          <button type="button" onClick={mezcla} disabled={quieta}><Shuffle aria-hidden="true" /> Mezclar</button>
          <button type="button" className="mn-si" onClick={reparte} disabled={quieta || !va} data-testid="panes-repartir">Repartir</button>
        </div>
      </div>
    </div>
  );
}
