/** El cordón de grana: los hechos de la Biblia, colgados en el orden en que pasaron. Las reglas están en shared/mente/cordon.ts. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { CORDON, LARGO, type Colgado, type EstadoCordon } from "@shared/mente/cordon";
import { t, tf } from "@/idioma/contexto";
import { chispasDe, vibra } from "@/games/chispa";
import { golpe } from "@/games/templo/mesa/mesa-sonido";
import { pintura } from "./cordon-dibujos";
import { Hilo, reparte, type Llegada, type Lugar } from "./cordon-hilo";
import { letraQueCabe, llega, useCaja, useCuelga, useOcio } from "./mueve";
import { Errores, quieto, useArrastre, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import { useCierre } from "./demas3";
import { suena3 } from "./demas3-sonido";
import "./mente-6.css";
import "./mente-demas3.css";

export const motor = CORDON;

export default function Cordon({ e, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoCordon>) {
  const acabo = e.fin !== null, i = acabo ? -1 : e.mano[0], toca = e.hechos[i] as Colgado | undefined, faltan = e.mano.length;
  const todo = useRef<HTMLDivElement>(null), pared = useRef<HTMLDivElement>(null), lienzo = useRef<HTMLCanvasElement>(null), carta = useRef<HTMLDivElement>(null), hilo = useRef<Hilo | null>(null), llegan = useRef(new Map<number, Llegada>());
  const [aqui, setAqui] = useState<number | null>(null), { w: W, h: H } = useCaja(todo), { w, h } = useCaja(pared);
  // al terminar se ven todos, también los que no alcanzó a colgar
  const van = acabo ? e.hechos.map((_, k) => k).sort((a, b) => e.hechos[a].o - e.hechos[b].o) : e.puestos, orden = van.join();
  const p = useMemo(() => (w > 60 && h > 60 ? reparte(van.length, w, h) : null), [van.length, w, h]), letras = useMemo(() => p && medidas(van.map((k) => e.hechos[k].t), p.cw, p.ch), [p, orden]);
  const puede = (d: number) => !acabo && (!e.entre || (d >= e.entre[0] && d <= e.entre[1]));

  useLayoutEffect(() => {
    const x = (hilo.current = new Hilo(lienzo.current!, pared.current!, (id) => {
      golpe(0, 0.05, 1700, 0.15, 2.2);
      golpe(0.02, 0.12, 3200, 0.05, 0.7);
      chispasDe(pared.current?.querySelector(`[data-hecho="${id}"] .mn6-broche`), { n: 9, fuerza: 0.6 });
    }));
    // las pinturas se piden de una vez: al tocarle a cada una, ya está
    for (const x of e.hechos) new Image().src = pintura(x.ref).src;
    e.puestos.forEach((id, k) => llegan.current.set(id, { tarda: 90 + k * 70 }));
    return () => x.para();
  }, []);
  useLayoutEffect(() => {
    if (!p) return;
    // los que faltaron bajan al final, de uno en uno
    if (acabo) van.forEach((id, k) => !e.puestos.includes(id) && llegan.current.set(id, { tarda: 120 + k * 60 }));
    hilo.current!.pon(p, van, llegan.current);
    llegan.current = new Map();
  }, [p, orden]);
  useEffect(() => hilo.current!.anima(!quieta || acabo), [quieta, acabo]);
  // al terminar: si están todos, el cordón se tensa de punta a punta y se encienden los hechos uno por uno, para leer la historia seguida
  const [contado, setContado] = useState(false), [lee, setLee] = useState<number | null>(null), cuenta = acabo && !contado && !quieto();
  const paso = Math.max(620, Math.min(950, 7200 / Math.max(1, van.length)));
  useCierre(cuenta, e.fin === 1 ? 1300 + van.length * paso + 1300 : 3800, () => setContado(true));
  useEffect(() => {
    if (!cuenta || e.fin !== 1) return;
    const x = [window.setTimeout(() => {
      suena3.tensa();
      vibra(20);
      hilo.current!.tira(null, 130);
    }, 650), window.setTimeout(() => hilo.current!.recorre(van.length * paso, (k) => {
      setLee(k);
      suena.luz(k);
      hilo.current!.empuja(van[k], k % 2 ? 1.1 : -1.1);
      const c = pared.current?.querySelector(`[data-hecho="${van[k]}"]`);
      for (const y of pared.current?.querySelectorAll("[data-ya]") ?? []) y.removeAttribute("data-ya");
      c?.setAttribute("data-luce", "");
      c?.setAttribute("data-ya", "");
    }), 1250)];
    return () => x.forEach(clearTimeout);
  }, [cuenta]);
  useEffect(() => {
    if (!contado) return;
    setLee(null);
    for (const y of pared.current?.querySelectorAll("[data-luce]") ?? []) (y.removeAttribute("data-luce"), y.removeAttribute("data-ya"));
  }, [contado]);
  /** El que se acaba de fallar iba entre estos dos: se señalan un momento. */
  const [vecinos, setVecinos] = useState<{ a?: number; b?: number; n: number } | null>(null), plazos = useRef<number[]>([]);
  useEffect(() => () => plazos.current.forEach(clearTimeout), []);

  const cuelga = (d: number) => {
    if (quieta || !toca) return;
    const antes = e.puntos, x = toca, broche = pared.current?.querySelector(`[data-lugar="${d}"] [data-marca]`), de = (vuelo.current?.querySelector(".mn6-hecho") ?? carta.current)?.getBoundingClientRect(), vecinos: [number | null, number | null] = [e.puestos[d - 1] ?? null, e.puestos[d] ?? null];
    if (!juega({ d })) return;
    setAqui(null);
    hilo.current!.abre(null);
    llegan.current.set(i, x.bien ? { de } : { de, mal: vecinos });
    plazos.current.forEach(clearTimeout);
    setVecinos(null);
    const luego = (ms: number, f: () => void) => quieto() ? f() : void plazos.current.push(window.setTimeout(f, ms));
    if (x.bien) {
      // al llegar, el cordón se tensa y hace su nudo
      luego(460, () => (hilo.current!.tira(i, 110), suena3.tensa(), vibra(16)));
    } else {
      luego(240, () => (hilo.current!.tira(i, -150), suena3.afloja()));
      // cuando ya resbaló a su sitio, se ve entre cuáles iba
      luego(900, () => {
        const k = e.puestos.indexOf(i);
        setVecinos({ a: e.puestos[k - 1], b: e.puestos[k + 1], n: Date.now() });
        plazos.current.push(window.setTimeout(() => setVecinos(null), 3000));
      });
    }
    if (x.bien) {
      suena.bien(Math.min(8, e.hilo));
      vuela(e.hilo > 2 ? tf("¡{0} seguidos! +{1}", e.hilo, e.puntos - antes) : `+${e.puntos - antes}`, broche ?? null, e.hilo > 4 ? "mn-mucho" : "");
    } else suena.no();
    const sigue = e.fin === null ? ` ${t("¿Cuándo pasó?")} ${e.hechos[e.mano[0]].t}` : "";
    di(tf(x.bien ? "Bien: {0}" : "Ahí no iba. Ya está en su lugar: {0}", x.t) + sigue);
  };
  /** Los broches abiertos brincan, uno tras otro: ahí se puede colgar. */
  const llama = () => {
    if (!quieto()) pared.current?.querySelectorAll(".mn6-hueco:not([data-no]) [data-marca]>b").forEach((x, k) => x.animate([{ scale: 1 }, { scale: 1.7, offset: 0.35 }, { scale: 0.9, offset: 0.7 }, { scale: 1 }], { duration: 520, delay: k * 45, easing: "ease-out" }));
  };
  const { con, mano, vuelo } = useArrastre(quieta, { toca: () => (suena.papel(), llama()), suelta: (_, en) => (en ? cuelga(Number(en.dataset.lugar)) : (hilo.current!.abre(null), suena.papel(), llega(carta.current, vuelo.current?.querySelector(".mn6-hecho")?.getBoundingClientRect(), { ms: 420, arco: 8 }))) });
  const mece = useCuelga(mano !== null, 15), ocio = useOcio(quieta);
  useEffect(() => void (ocio && (llama(), hilo.current!.brisa())), [ocio]);
  // el lugar que se escoge se abre: con el dedo encima, con las flechas o con el ratón
  const abre = (d: number | null, otra = false) => hilo.current!.abre((d !== null && p?.lugares.find((l) => l.d === d && l.otra === otra)) || null);
  useEffect(() => abre(aqui), [aqui, p]);
  useEffect(() => {
    if (mano === null) return;
    suena.papel();
    const mira = () => {
      const x = pared.current?.querySelector<HTMLElement>("[data-encima]");
      abre(x ? Number(x.dataset.lugar) : null, x?.dataset.otra !== undefined);
    };
    addEventListener("pointermove", mira);
    return () => (removeEventListener("pointermove", mira), abre(null));
  }, [mano, p]);
  useEffect(() => ponPista(!acabo && (!e.entre || e.entre[0] < e.entre[1]) ? () => {
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    setAqui(null);
    di(enCuantos(e.entre!));
    requestAnimationFrame(llama);
  } : null));
  useTeclas(quieta, {
    tecla(q) {
      const baja = q === "ArrowDown" || q === "ArrowRight";
      if (baja || q === "ArrowUp" || q === "ArrowLeft") {
        const l = Array.from({ length: e.puestos.length + 1 }, (_, d) => d).filter(puede), n = l.indexOf(aqui ?? -1);
        return suena.toca(), setAqui(l[(n + (baja ? 1 : l.length + (n < 0 ? 0 : -1))) % l.length]), true;
      }
      if (q === "Enter" && aqui !== null) return cuelga(aqui), true;
    },
  });
  const hueco = (l: Lugar, n: number) => {
    const { d, otra } = l, no = !puede(d), [a, b] = mano !== null ? l.todo : [l.a, l.b], punta = d === 0 ? t("Antes") : d === n && l.libre > 46 ? t("Después") : "";
    return (
      <li key={`h${d}${otra}`} className="mn6-hueco" data-no={no || undefined} aria-hidden={otra || undefined}>
        <button type="button" tabIndex={otra ? -1 : undefined} disabled={quieta || no} data-lugar={no ? undefined : d} data-otra={otra || undefined} data-aqui={(aqui === d && !otra) || undefined} style={{ left: a, width: b - a, top: p!.filas[l.f] - 26, height: p!.alto }} onClick={() => cuelga(d)} onPointerEnter={(ev) => ev.pointerType === "mouse" && mano === null && abre(d, otra)} onPointerLeave={() => mano === null && abre(aqui)} onFocus={(ev) => ev.currentTarget.matches(":focus-visible") && abre(d)} onBlur={() => abre(aqui)} aria-label={d === 0 ? t("Antes de todos") : d === n ? t("Después de todos") : tf("Entre «{0}» y «{1}»", e.hechos[e.puestos[d - 1]].t, e.hechos[e.puestos[d]].t)} data-testid={otra ? undefined : `cordon-${d}`}>
          <i data-marca data-f={l.f} data-x={l.x} style={{ left: l.x - a }}><b /><em>{t("Aquí")}</em>{punta && l.libre > 46 && <small>{punta}</small>}</i>
        </button>
      </li>
    );
  };
  // la carta de la mano, del tamaño que deja la pantalla
  const echado = W > H * 1.4 && H < 430, mw = echado ? Math.min(176, W * 0.22) : Math.min(216, W * 0.44), mh = echado ? Math.min(176, H * 0.56) : Math.max(112, Math.min(184, H * (W > 700 ? 0.25 : 0.205))), suya = toca && medidas([toca.t], mw, mh);
  return (
    <div className="mn6-cordon" data-fin={e.fin ?? undefined} data-cuenta={(cuenta && e.fin === 1) || undefined} data-lleva={mano !== null || undefined} data-entre={!!e.entre || undefined} ref={todo}>
      <div className="mn6-pared" ref={pared}>
        {e.fin === 1 && <i className="mn6-ventana" aria-hidden="true" />}
        <canvas ref={lienzo} aria-hidden="true" />
        <ol aria-label={t("El cordón, del primero al último")}>
          {p && van.map((k, n) => {
            const x = e.hechos[k];
            return [
              ...(acabo ? [] : p.lugares.filter((l) => l.d === n).map((l) => hueco(l, van.length))),
              <li key={k} className="mn6-hecho" data-hecho={k} data-bien={x.bien === true || undefined} data-mal={x.bien === false || undefined} data-falto={!e.puestos.includes(k) || undefined} data-vecino={(!acabo && (vecinos?.a === k || vecinos?.b === k)) || undefined} style={{ width: p.cw, height: p.ch }}><Carta x={x} foto={letras!.foto} letra={letras!.letra[n]} w={p.cw} cita />{x.bien && <i className="mn6-nudo" aria-hidden="true" />}{!acabo && (vecinos?.a === k || vecinos?.b === k) && <em key={vecinos.n} className="mn6-vecino">{vecinos.a === k ? t("Antes") : t("Después")}</em>}</li>,
            ];
          })}
          {p && !acabo && p.lugares.filter((l) => l.d === van.length).map((l) => hueco(l, van.length))}
        </ol>
      </div>
      {toca && suya ? (
        <div className="mn6-mano">
          <p className="mn6-cuando"><small>¿Cuándo pasó?</small><b data-aviso={!!e.entre || undefined}>{e.entre ? enCuantos(e.entre) : faltan === 1 ? t("Es el último") : tf("Faltan {0}", faltan)}</b></p>
          <div className="mn6-monton" style={{ width: mw, height: mh }}>
            {Array.from({ length: Math.min(3, faltan - 1) }, (_, k) => <i key={k} style={{ "--k": k + 1 } as CSSProperties} aria-hidden="true" />)}
            <div key={i} className="mn6-hecho" ref={carta} data-va={mano !== null || undefined} data-testid="cordon-carta" {...con(i)}><Carta x={toca} foto={suya.foto} letra={suya.letra[0]} w={mw} /></div>
          </div>
          <Errores van={LARGO[e.nivel].fallas - e.quedan} de={LARGO[e.nivel].fallas} />
        </div>
      ) : lee !== null ? <p className="mn6-dicho mn6-historia" key={lee} data-no-traducir aria-hidden="true"><b>{e.hechos[van[lee]].t}</b><cite>{lee + 1} · {t(e.hechos[van[lee]].ref)}</cite></p> : <p className="mn6-dicho">{e.fin === 1 ? t("Todos en su lugar, del primero al último") : t("Así iban, del primero al último")}</p>}
      <div className="mn-vuelo mn6-alza" ref={vuelo} aria-hidden="true">{mano !== null && toca && suya && <div ref={mece}><div className="mn6-hecho" style={{ width: mw, height: mh }}><Carta x={toca} foto={suya.foto} letra={suya.letra[0]} w={mw} /></div></div>}</div>
    </div>
  );
}
const enCuantos = ([de, a]: [number, number]) => (de === a ? t("Solo queda un lugar") : tf("Va en uno de {0} lugares", a - de + 1));
/** Cuánto mide la pintura y qué tan grande va cada letra para que todos los textos quepan enteros en cartas de `w`×`h`. */
function medidas(textos: string[], w: number, h: number): { foto: number; letra: number[] } {
  for (let k = 0.6; ; k -= 0.05) {
    const foto = Math.round((h - 16) * k), letra = textos.map((x) => letraQueCabe(x, w - 15, h - foto - 25, 19, 10.5)), menor = Math.min(...letra);
    if (menor >= (k > 0.34 ? 13 : 12) || foto < 24) return { foto, letra: letra.map((x) => Math.min(x, menor + 2.5)) };
  }
}
/** Un hecho: su pintura, lo que pasó y, ya colgado, dónde leerlo. */
function Carta({ x, foto, letra, w, cita }: { x: Colgado; foto: number; letra: number; w: number; cita?: boolean }) {
  const { src, mira } = pintura(x.ref), ref = t(x.ref);
  return (
    <div data-no-traducir>
      <i className="mn6-broche" aria-hidden="true" />
      <span className="mn6-foto" style={{ height: foto }}><img src={src} alt="" style={{ objectPosition: mira }} draggable={false} />{cita && <cite style={{ fontSize: Math.min(12.5, (w - 26) / (ref.length * 0.53)) }}>{ref}</cite>}</span>
      <p style={{ fontSize: letra }}>{x.t}</p>
    </div>
  );
}
