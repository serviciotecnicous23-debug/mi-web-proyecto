/** ¿Quién soy?: alguien de la Biblia habla detrás del velo, y con cada pista el velo se abre un poco. Las reglas están en shared/mente/soy.ts. */
import { useEffect, useRef } from "react";
import { ScrollText } from "lucide-react";
import { SOY, VALE, VELO, type EstadoSoy } from "@shared/mente/soy";
import { POR_NIVEL } from "@shared/mente/base";
import { t, tf } from "@/idioma/contexto";
import { Errores, Siguiente, sacude, useSeQueda, useTeclas, useToque } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-3.css";

export const motor = SOY;
const CARAS = "/arte-juegos/v1/retratos/";

export default function Soy({ e, juega, quieta, lee, ponPista, vuela, di }: PropsDeMente<EstadoSoy>) {
  const acabo = e.fin !== null, [ve, leyendo, sigue] = useSeQueda(e.k, acabo, lee), x = e.van[ve], hecho = x.hecho, con = useToque();
  const lista = useRef<HTMLOListElement>(null), nombres = useRef<HTMLDivElement>(null), mira = useRef<HTMLDivElement>(null);
  // la pista que acaba de llegar queda a la vista
  useEffect(() => {
    const l = lista.current;
    if (l) l.scrollTop = l.scrollHeight;
  }, [x.vistas, ve, hecho]);
  const elige = (o: number) => {
    const antes = e.puntos, n = x.vistas;
    if (quieta || !juega({ o })) return;
    if (x.hecho) {
      suena.bien(Math.min(8, e.hilo + 6 - n));
      vuela(`+${e.puntos - antes}`, mira.current, n === 1 ? "mn-mucho" : "");
      di(tf("Sí: {0}", x.n));
    } else {
      suena.no();
      sacude(nombres.current?.querySelectorAll(`[data-o="${o}"]`));
      di(e.fin !== null ? tf("Era {0}", x.n) : x.vistas > n ? tf("No es. Otra pista: {0}", x.pistas[x.vistas - 1].t) : t("No es"));
    }
  };
  const otra = () => {
    if (quieta || !juega({ m: 1 })) return;
    suena.papel();
    di(x.pistas[x.vistas - 1].t);
  };
  useEffect(() => ponPista(!acabo && x.ops.filter((_, i) => i !== x.si && !x.no.includes(i)).length > 1 ? () => {
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    di(tf("Quedan {0} nombres", x.ops.length - x.no.length));
  } : null));
  useTeclas(quieta, { tecla(q) { const n = Number(q); if (n >= 1 && n <= x.ops.length) return elige(n - 1), true; if (q === "+" || q === "ArrowDown") return otra(), true; } });
  if (acabo) return (
    <div className="mn-soy mn-galeria" data-fin={e.fin}>
      <h2>{e.fin === 1 ? t("Todos los que hablaron detrás del velo") : t("Estos eran")}</h2>
      <ul>
        {e.van.map((y, i) => (
          <li key={y.id} data-bien={y.hecho || undefined} style={{ "--i": i } as React.CSSProperties}><img src={`${CARAS}${y.id}.webp`} alt="" width={160} height={160} /><b data-no-traducir>{y.n}</b><small data-no-traducir>{t(y.pistas[y.pistas.length - 1].ref)}</small></li>
        ))}
      </ul>
    </div>
  );
  const abre = hecho ? 5 : e.nivel === "dificil" ? 0 : x.vistas - 1, vale = Math.round(VALE[x.vistas - 1] * POR_NIVEL[e.nivel]);
  return (
    <div className="mn-soy">
      <div className="mn-tras" ref={mira}>
        <ol className="mn-caras" aria-label={tf("{0} de {1}", ve + 1, e.van.length)}>{e.van.map((y, i) => <li key={y.id} data-aqui={i === ve || undefined} data-si={y.hecho || undefined}>{y.hecho && i !== ve ? <img src={`${CARAS}cara/${y.id}.webp`} alt="" /> : i + 1}</li>)}</ol>
        <div className="mn-velo" data-hecho={hecho || undefined} style={{ "--abre": abre } as React.CSSProperties} key={x.id}>
          <img src={`${CARAS}${x.id}.webp`} alt="" width={640} height={640} draggable={false} />
          <i /><i />
          {hecho && <b data-no-traducir>{x.n}</b>}
        </div>
      </div>
      <ol className="mn-dichos" ref={lista} aria-label={t("Lo que dice")} aria-live="off">
        {x.pistas.slice(0, hecho ? undefined : x.vistas).map((p, i) => <li key={i} data-ultima={(!hecho && i === x.vistas - 1) || undefined} data-despues={i >= x.vistas || undefined}><p data-no-traducir>{p.t}</p>{hecho && <cite data-no-traducir>{t(p.ref)}</cite>}</li>)}
      </ol>
      <div className="mn-abajo">
        {leyendo ? <div className="mn-listo"><p>{x.ayuda ? tf("Era {0}", x.n) : x.vistas === 1 ? t("¡Con la primera pista!") : tf("Con {0} pistas", x.vistas)}</p><Siguiente sigue={sigue}>{t("Quién sigue")}</Siguiente></div> : (
          <>
            <div className="mn-nombres" ref={nombres} data-n={x.ops.length} role="group" aria-label="¿Quién es?">
              {x.ops.map((n, o) => <button key={n} type="button" data-o={o} disabled={quieta || x.no.includes(o)} data-no={x.no.includes(o) || undefined} {...con(() => elige(o))} data-no-traducir data-testid={`soy-${o}`}>{n}</button>)}
            </div>
            <div className="mn-estado mn-dice">
              <button type="button" disabled={quieta || x.vistas >= x.pistas.length} onClick={otra} data-testid="soy-otra"><ScrollText aria-hidden="true" /> Otra pista</button>
              <p className="mn-vale" key={vale}>{tf("Vale {0}", vale)}</p>
              <Errores van={VELO[e.nivel].fallas - e.quedan} de={VELO[e.nivel].fallas} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
