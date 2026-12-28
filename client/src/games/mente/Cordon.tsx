/** El cordón de grana: los hechos de la Biblia, colgados en el orden en que pasaron. Las reglas están en shared/mente/cordon.ts. */
import { useEffect, useRef, useState } from "react";
import { CORDON, LARGO, type EstadoCordon } from "@shared/mente/cordon";
import { t, tf } from "@/idioma/contexto";
import { Errores, quieto, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-2.css";

export const motor = CORDON;

export default function Cordon({ e, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoCordon>) {
  const acabo = e.fin !== null, toca = acabo ? undefined : e.hechos[e.mano[0]], tira = useRef<HTMLOListElement>(null);
  const [ult, setUlt] = useState<number | null>(null), [aqui, setAqui] = useState<number | null>(null);
  // el que se acaba de colgar queda a la vista
  useEffect(() => {
    if (ult !== null) tira.current?.querySelector(`[data-hecho="${ult}"]`)?.scrollIntoView({ block: "center", behavior: quieto() ? "auto" : "smooth" });
  }, [ult]);
  // y también el lugar que se escoge con las flechas (de una vez: se pulsan muchas seguidas)
  useEffect(() => {
    if (aqui !== null) tira.current?.querySelector("[data-aqui]")?.scrollIntoView({ block: "center" });
  }, [aqui]);
  const puede = (d: number) => !acabo && (!e.entre || (d >= e.entre[0] && d <= e.entre[1]));
  const cuelga = (d: number) => {
    if (quieta || !toca) return;
    const i = e.mano[0], antes = e.puntos, x = toca;
    if (!juega({ d })) return;
    setAqui(null);
    setUlt(i);
    if (x.bien) {
      suena.bien(Math.min(8, e.hilo));
      vuela(e.hilo > 2 ? tf("¡{0} seguidos! +{1}", e.hilo, e.puntos - antes) : `+${e.puntos - antes}`, null, e.hilo > 4 ? "mn-mucho" : "");
      di(tf("Bien: {0}", x.t));
    } else {
      suena.no();
      di(tf("Ahí no iba. Ya está en su lugar: {0}", x.t));
    }
  };
  useEffect(() => ponPista(!acabo && (!e.entre || e.entre[0] < e.entre[1]) ? () => {
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    setUlt(null);
    di(e.entre![0] === e.entre![1] ? t("Solo queda un lugar") : tf("Va en uno de {0} lugares", e.entre![1] - e.entre![0] + 1));
  } : null));
  useTeclas(quieta, {
    tecla(q) {
      if (q === "ArrowDown" || q === "ArrowUp") {
        const l = Array.from({ length: e.puestos.length + 1 }, (_, d) => d).filter(puede), n = l.indexOf(aqui ?? -1);
        return setAqui(l[(n + (q === "ArrowDown" ? 1 : l.length + (n < 0 ? 0 : -1))) % l.length]), true;
      }
      if (q === "Enter" && aqui !== null) return cuelga(aqui), true;
    },
  });
  const hueco = (d: number) => !acabo && (
    <li key={`h${d}`} className="mn-hueco-c" data-no={!puede(d) || undefined}>
      <button type="button" disabled={quieta || !puede(d)} data-aqui={aqui === d || undefined} onClick={() => cuelga(d)} aria-label={d === 0 ? t("Antes de todos") : d === e.puestos.length ? t("Después de todos") : tf("Entre «{0}» y «{1}»", e.hechos[e.puestos[d - 1]].t, e.hechos[e.puestos[d]].t)} data-testid={`cordon-${d}`}><span>{d === 0 ? t("Antes") : d === e.puestos.length ? t("Después") : t("Aquí")}</span></button>
    </li>
  );
  // al terminar se ven todos, también los que no alcanzó a colgar
  const van = acabo ? e.hechos.map((_, i) => i).sort((a, b) => e.hechos[a].o - e.hechos[b].o) : e.puestos;
  return (
    <div className="mn-cordon" data-fin={e.fin ?? undefined}>
      <div className="mn-mano">
        {toca ? (
          <div className="mn-carta" key={e.mano[0]}><small>¿Cuándo pasó?</small><b data-no-traducir>{toca.t}</b></div>
        ) : <p className="mn-carta">{e.fin === 1 ? t("Todos en su lugar, del primero al último") : t("Así iban, del primero al último")}</p>}
        <div className="mn-estado mn-dice"><p>{acabo ? "" : e.mano.length === 1 ? t("Es el último") : tf("Faltan {0}", e.mano.length)}</p><Errores van={LARGO[e.nivel].fallas - e.quedan} de={LARGO[e.nivel].fallas} /></div>
      </div>
      <ol className="mn-tira" ref={tira} aria-label={t("El cordón, del primero al último")}>
        {hueco(0)}
        {van.map((i, n) => {
          const h = e.hechos[i];
          return [
            <li key={i} className="mn-nudo" data-hecho={i} data-bien={h.bien === true || undefined} data-mal={h.bien === false || undefined} data-ult={i === ult || undefined} data-falto={!e.puestos.includes(i) || undefined} style={{ "--i": n } as React.CSSProperties}><p data-no-traducir>{h.t}</p><cite data-no-traducir>{t(h.ref)}</cite></li>,
            hueco(n + 1),
          ];
        })}
      </ol>
    </div>
  );
}
