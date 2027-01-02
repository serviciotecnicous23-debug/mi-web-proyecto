/** ¿Quién soy?: alguien de la Biblia habla detrás del velo, y con cada pista el velo se abre un poco. Las reglas están en shared/mente/soy.ts. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ScrollText } from "lucide-react";
import { SOY, VALE, VELO, type EstadoSoy } from "@shared/mente/soy";
import { POR_NIVEL } from "@shared/mente/base";
import { t, tf } from "@/idioma/contexto";
import { brasas, chispas } from "@/games/chispa";
import { copia } from "./mueve";
import { Errores, Siguiente, quieto, sacude, useSeQueda, useTeclas, useToque } from "./piezas";
import { suena } from "./sonido";
import { polvo, son, temblor } from "./letras2-efectos";
import { Cortina } from "./letras2-cortina";
import type { PropsDeMente } from "./tipos";
import "./mente-3.css";
import "./mente-letras2.css";

export const motor = SOY;
const CARAS = "/arte-juegos/v1/retratos/";

export default function Soy({ e, juega, quieta, lee, ponPista, vuela, di }: PropsDeMente<EstadoSoy>) {
  const acabo = e.fin !== null, [ve, leyendo, sigue] = useSeQueda(e.k, acabo, lee), x = e.van[Math.min(ve, e.van.length - 1)], hecho = x.hecho, con = useToque();
  /** Al descubrir al último, primero se le ve la cara; después sale la galería. */
  const [galeria, setGaleria] = useState(false), [golpes, setGolpes] = useState(0);
  useEffect(() => {
    if (e.fin !== 1) return;
    const y = setTimeout(() => setGaleria(true), quieto() ? 0 : 2700);
    return () => clearTimeout(y);
  }, [e.fin]);
  const plazos = useRef<number[]>([]), luego = (ms: number, f: () => void) => void plazos.current.push(window.setTimeout(f, ms));
  useEffect(() => () => plazos.current.forEach(clearTimeout), []);
  /** La cortina se abre de golpe: suena, tiembla el marco y sale polvo dorado. */
  const descubre = () => {
    son.descubre();
    if (quieto()) return;
    const c = mira.current?.querySelector(".mn-velo");
    if (!c) return;
    luego(180, () => {
      const a = c.getBoundingClientRect();
      chispas(a.left + a.width / 2, a.top + a.height * 0.45, { n: 34, fuerza: 1.4, arriba: 0.5 });
      brasas(a.left + a.width / 2, a.bottom - 20, { n: 20, ancho: a.width * 0.85 });
    });
    luego(840, () => {
      const a = c.getBoundingClientRect();
      son.roca(0);
      polvo(c, a.left + a.width / 2, a.bottom - 14, { n: 14, ancho: a.width * 0.6, salta: 0.6, colores: ["#ffe9a0", "#ffd66b", "#fff6d8"] });
      temblor(c, 5);
    });
  };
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
      descubre();
      vuela(`+${e.puntos - antes}`, mira.current, n === 1 ? "mn-mucho" : "");
      di(tf("Sí: {0}", x.n));
    } else {
      suena.no();
      son.tela(1);
      setGolpes((g) => g + 1);
      // el nombre se desprende y se cae de la lista
      const b = nombres.current?.querySelector<HTMLElement>(`[data-o="${o}"]`);
      if (b && e.fin === null) {
        const es = getComputedStyle(b), caida = copia(b, [{ translate: "0 0", rotate: "0deg", opacity: 1 }, { translate: "0 -10px", rotate: `${o % 2 ? 5 : -5}deg`, opacity: 1, offset: 0.22 }, { translate: `${o % 2 ? 26 : -26}px 190px`, rotate: `${o % 2 ? 38 : -38}deg`, opacity: 0 }], { duration: 720, easing: "cubic-bezier(.4,0,.8,.6)" });
        const clon = (caida?.effect as KeyframeEffect | undefined)?.target as HTMLElement | undefined;
        if (clon) Object.assign(clon.style, { display: "grid", placeItems: "center", background: es.backgroundImage, borderRadius: es.borderRadius, color: es.color, font: es.font });
      }
      sacude(nombres.current?.querySelectorAll(`[data-o="${o}"]`));
      di(e.fin !== null ? tf("Era {0}", x.n) : x.vistas > n ? tf("No es. Otra pista: {0}", x.pistas[x.vistas - 1].t) : t("No es"));
    }
  };
  const otra = () => {
    if (quieta || !juega({ m: 1 })) return;
    suena.papel();
    son.tela(0.7);
    di(x.pistas[x.vistas - 1].t);
  };
  useEffect(() => ponPista(!acabo && x.ops.filter((_, i) => i !== x.si && !x.no.includes(i)).length > 1 ? () => {
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    setGolpes((g) => g + 1);
    di(tf("Quedan {0} nombres", x.ops.length - x.no.length));
  } : null));
  useTeclas(quieta, { tecla(q) { const n = Number(q); if (n >= 1 && n <= x.ops.length) return elige(n - 1), true; if (q === "+" || q === "ArrowDown") return otra(), true; } });
  // cada nombre que se da la cortina se recoge un poco más
  const contando = e.fin === 1 && !galeria;
  useEffect(() => void (e.fin !== null && !contando && e.van.forEach((y, i) => y.hecho && luego(quieto() ? 0 : i * 150, () => suena.luz(i + 2)))), [contando]);
  if (acabo && !contando) return (
    <div className="mn-soy mn-galeria" data-fin={e.fin}>
      <h2>{e.fin === 1 ? t("Todos los que hablaron detrás del velo") : t("Estos eran")}</h2>
      <ul>
        {e.van.map((y, i) => (
          <li key={y.id} data-bien={y.hecho || undefined} style={{ "--i": i } as CSSProperties}><img src={`${CARAS}${y.id}.webp`} alt="" width={160} height={160} /><b data-no-traducir>{y.n}</b><small data-no-traducir>{t(y.pistas[y.pistas.length - 1].ref)}</small></li>
        ))}
      </ul>
    </div>
  );
  const abierta = hecho ? 0.87 : e.nivel === "dificil" ? 0 : Math.min(0.34, (x.vistas - 1) * 0.085), vale = Math.round(VALE[x.vistas - 1] * POR_NIVEL[e.nivel]);
  return (
    <div className="mn-soy">
      <div className="mn-tras" ref={mira}>
        <ol className="mn-caras" aria-label={tf("{0} de {1}", ve + 1, e.van.length)}>{e.van.map((y, i) => <li key={y.id} data-aqui={i === ve || undefined} data-si={y.hecho || undefined}>{y.hecho && i !== ve ? <img src={`${CARAS}cara/${y.id}.webp`} alt="" /> : i + 1}</li>)}</ol>
        <div className="mn-velo" data-hecho={hecho || undefined} key={x.id}>
          <img src={`${CARAS}${x.id}.webp`} alt="" width={640} height={640} draggable={false} />
          {hecho && <s aria-hidden="true" />}
          <Cortina abierta={abierta} pistas={x.vistas} golpes={golpes} />
          {hecho && <b data-no-traducir>{x.n}</b>}
        </div>
      </div>
      <ol className="mn-dichos" ref={lista} aria-label={t("Lo que dice")} aria-live="off">
        {x.pistas.slice(0, hecho ? undefined : x.vistas).map((p, i) => <li key={i} data-ultima={(!hecho && i === x.vistas - 1) || undefined} data-despues={i >= x.vistas || undefined}><p data-no-traducir>{p.t}</p>{hecho && <cite data-no-traducir>{t(p.ref)}</cite>}</li>)}
      </ol>
      <div className="mn-abajo">
        {leyendo || contando ? <div className="mn-listo"><p>{x.ayuda ? tf("Era {0}", x.n) : x.vistas === 1 ? t("¡Con la primera pista!") : tf("Con {0} pistas", x.vistas)}</p>{leyendo && <Siguiente sigue={sigue}>{t("Quién sigue")}</Siguiente>}</div> : (
          <>
            <div className="mn-nombres" key={x.id} ref={nombres} data-n={x.ops.length} data-recien={(x.vistas === 1 && !x.no.length) || undefined} role="group" aria-label="¿Quién es?">
              {x.ops.map((n, o) => <button key={n} type="button" style={{ "--i": o } as CSSProperties} data-o={o} disabled={quieta || x.no.includes(o)} data-no={x.no.includes(o) || undefined} {...con(() => elige(o))} data-no-traducir data-testid={`soy-${o}`}>{n}</button>)}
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
