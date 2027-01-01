/** El trigo y la cizaña: cada gavilla a su cesta, llevándola con el dedo o tocando la cesta. Las reglas están en shared/mente/trigo.ts. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from "react";
import { Check, Play, X } from "lucide-react";
import { SIEGA, TRIGO, type Carta, type EstadoTrigo } from "@shared/mente/trigo";
import { t, tf } from "@/idioma/contexto";
import { hojas } from "@/games/chispa";
import { golpe } from "@/games/templo/mesa/mesa-sonido";
import { copia, letraQueCabe, llega, useCaja, useOcio } from "./mueve";
import { Errores, agarra, quieto, sacude, useTeclas, useToque } from "./piezas";
import { suena } from "./sonido";
import { Trigal } from "./trigal";
import type { PropsDeMente } from "./tipos";
import "./mente-6.css";

export const motor = TRIGO;
const PAJA = ["#f3cf74", "#d9a441", "#fff0c0", "#b87f2a"], LADOS = [0, 1] as const;

export default function Trigo({ e, juega, quieta, lee, ponPista, vuela, di }: PropsDeMente<EstadoTrigo>) {
  const acabo = e.fin !== null, x = e.tandas[e.k], c = e.i >= 0 && !acabo ? x.cartas[e.i] : null, con = useToque();
  const todo = useRef<HTMLDivElement>(null), lienzo = useRef<HTMLCanvasElement>(null), campo = useRef<Trigal | null>(null), era = useRef<HTMLDivElement>(null), letrero = useRef<HTMLDivElement>(null), grande = useRef<DOMRect | null>(null), { w, h } = useCaja(era);
  /** La que no iba, con dónde iba; y la fiesta de la última, antes de enseñar el repaso. */
  const [mala, setMala] = useState<{ n: number; c: Carta; de: string } | null>(null), cuenta = useRef(0), [fiesta, setFiesta] = useState(false);
  // mientras se lee la pregunta de la tanda, el reloj espera: al tocar «Empezar» primero echa a andar, y luego sale la gavilla
  const [va, setVa] = useState(false), leyendo = !acabo && !c && !va, repasa = acabo && !fiesta;
  useLayoutEffect(() => {
    lee(leyendo);
    return () => lee(false);
  }, [leyendo, lee]);
  const cesta = (l: number) => todo.current?.querySelector<HTMLElement>(`.mn6-cesta[data-l="${l}"]`) ?? null;

  useEffect(() => {
    if (repasa) return;
    const f = (campo.current = new Trigal(lienzo.current!));
    return () => f.apaga();
  }, [repasa]);
  useEffect(() => campo.current?.anima(leyendo || fiesta || !quieta), [leyendo, fiesta, quieta, repasa]);
  useEffect(() => campo.current?.brilla(fiesta ? 1 : Math.min(1, e.hilo / 9)), [e.hilo, fiesta, repasa]);

  /** La gavilla se va a su cesta; la que no iba ahí rebota en el borde y salta a la suya. */
  const lanza = (l: 0 | 1, bien: boolean) => {
    const el = gav.current, a = el?.parentElement?.getBoundingClientRect(), { x: mx, y: my, a: ma } = lleva.donde(), va = bien ? l : ((1 - l) as 0 | 1);
    if (!el || !a) return;
    el.style.setProperty("--va", l ? "1" : "-1");
    el.dataset.ok = bien ? "si" : "no";
    const a1 = (k: number) => { const r = cesta(k)?.querySelector(".mn6-c-cuerpo")?.getBoundingClientRect() ?? a; return [r.left + r.width / 2 - a.left - a.width / 2, r.top + r.height * 0.2 - a.top - a.height / 2] as const; };
    const [dx, dy] = a1(l), [ex, ey] = a1(va), q = l ? 1 : -1, en = (x: number, y: number, g: number, s: number, o: Keyframe = {}): Keyframe => ({ transform: `translate(${x}px,${y}px) rotate(${g}deg) scale(${s})`, ...o });
    const sale = [en(mx, my, ma, 1, { easing: "cubic-bezier(.2,.6,.5,1)" }), en(mx + (dx - mx) * 0.3, my - 34, ma + q * 5, 0.9, { offset: bien ? 0.34 : 0.15, easing: "cubic-bezier(.5,0,.9,.6)" })];
    if (bien) {
      copia(el, [...sale, en(dx, dy, q * 24, 0.2)], { de: a, duration: 440 });
      golpe(0.42, 0.14, 2500, 0.13, 0.6);
      brinca(l, 410);
      const r = cesta(l)?.getBoundingClientRect();
      if (r) hojas(r.left + r.width / 2, r.top + 20, { n: 8, colores: PAJA, ancho: 70, fuerza: 0.9, espera: 400 });
    } else {
      copia(el, [...sale, en(dx, dy - 10, q * 16, 0.42, { offset: 0.4, easing: "cubic-bezier(.2,.7,.5,1)" }), en((dx + ex) / 2, Math.min(dy, ey) - 120, -q * 9, 0.5, { offset: 0.7, easing: "cubic-bezier(.5,0,.8,.5)" }), en(ex, ey, -q * 14, 0.2)], { de: a, duration: 1050 });
      golpe(0.42, 0.09, 420, 0.24);
      golpe(1.03, 0.14, 2500, 0.1, 0.6);
      // si con esa se acabó, las cestas ya no están
      setTimeout(() => { const q = cesta(l); if (q) sacude([q]); }, quieto() ? 0 : 400);
      brinca(va, 1030);
    }
    campo.current?.sopla(l ? 1 : -1, 0.3, a.left + a.width / 2);
  };
  const brinca = (l: number, tarda: number) => void (!quieto() && cesta(l)?.querySelector(".mn6-c-cuerpo")?.animate([{ scale: "1" }, { scale: "1.1 .84", offset: 0.22 }, { scale: ".95 1.09", offset: 0.5 }, { scale: "1.02 .97", offset: 0.76 }, { scale: "1" }], { duration: 440, delay: tarda, easing: "ease-out" }));
  /** Manda la gavilla a un lado. Devuelve si se fue. */
  const manda = (l: 0 | 1): boolean => {
    if (quieta || !c) return false;
    const antes = e.puntos, de = x.de, ultima = e.i === x.cartas.length - 1;
    if (!juega({ l })) return false;
    const bien = c.a === c.l;
    lanza(l, bien);
    lleva.suelta();
    if (bien) {
      suena.bien(Math.min(8, e.hilo));
      vuela(`+${e.puntos - antes}`, cesta(l), e.hilo > 6 ? "mn-mucho" : "");
      setMala(null);
    } else {
      suena.no();
      setMala({ n: ++cuenta.current, c, de: de[c.l] });
      di(tf("No: «{0}» iba en {1}", c.t, de[c.l]));
    }
    if (e.fin === 1) setFiesta(true);
    else if (ultima && e.fin === null) guarda();
    return true;
  };
  /** Se acabó la tanda: las dos cestas se van llenas arriba, a la cuenta, y quedan vacías para la que sigue. */
  const guarda = () => LADOS.forEach((l) => {
    const de = cesta(l)?.querySelector(".mn6-c-cuerpo"), r = de?.getBoundingClientRect(), a = todo.current?.querySelector(".mn6-tandas")?.children[e.k - 1]?.getBoundingClientRect();
    if (r && a) copia(de, [{ transform: "none" }, { transform: "none", offset: 0.4, easing: "cubic-bezier(.3,-.4,.7,.6)" }, { transform: `translate(${a.left + a.width / 2 - r.left - r.width / 2}px,${a.top + a.height / 2 - r.top - r.height / 2}px) scale(.12)` }], { duration: 1150 });
  });
  useEffect(() => {
    if (!va || quieta) return;
    setVa(false);
    if (!juega({ s: 1 })) return;
    suena.papel();
    setMala(null);
    di(`${x.t} ${x.cartas[0].t}`);
  });
  // la última: la luz entera y las cestas brincando, y luego el repaso
  useEffect(() => {
    if (!fiesta) return;
    const van = [0, 1, 2, 3, 4].map((k) => window.setTimeout(() => {
      brinca(k % 2, 0);
      campo.current?.sopla(k % 2 ? -1 : 1, 0.34);
      hojas(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * 0.3, { n: 12, colores: PAJA, ancho: innerWidth * 0.5 });
    }, 430 + k * 260));
    van.push(window.setTimeout(() => setFiesta(false), 1850));
    return () => van.forEach(clearTimeout);
  }, [fiesta]);
  // la pregunta cae con fuerza; al empezar, se sube a su sitio
  useLayoutEffect(() => {
    const el = letrero.current;
    if (!el) return;
    if (c) return void llega(el, grande.current, { ms: 420, arco: 0 });
    if (quieto()) return;
    const cae = e.k ? 620 : 140;
    el.animate([{ translate: `0 ${-el.getBoundingClientRect().bottom - 30}px`, rotate: "-5deg", easing: "cubic-bezier(.5,0,.9,.6)" }, { translate: "0 0", rotate: "1.5deg", scale: "1.06 .88", offset: 0.5, easing: "ease-out" }, { translate: "0 -16px", rotate: "-1.2deg", scale: ".98 1.05", offset: 0.68, easing: "ease-in" }, { translate: "0 0", scale: "1.02 .97", offset: 0.86 }, { translate: "0 0", rotate: "0deg", scale: "1" }], { duration: 640, delay: cae, fill: "backwards" });
    golpe((cae + 310) / 1000, 0.16, 300, 0.42, 1);
    golpe((cae + 320) / 1000, 0.26, 2300, 0.1, 0.5);
    const id = setTimeout(() => {
      const r = el.getBoundingClientRect();
      for (const k of [0.08, 0.92]) hojas(r.left + r.width * k, r.bottom - 8, { n: 9, colores: PAJA, ancho: 50 });
      campo.current?.sopla(-1, 0.4, innerWidth * 0.5);
      campo.current?.sopla(1, 0.4, innerWidth * 0.5);
    }, cae + 310);
    return () => clearTimeout(id);
  }, [!c, e.k]);
  useEffect(() => ponPista(c && !c.ayuda ? () => {
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    brinca(c.l, 0);
    di(tf("Va en {0}", x.de[c.l]));
  } : null));
  useTeclas(quieta, { tecla: (q) => (c ? (q === "ArrowLeft" ? (manda(0), true) : q === "ArrowRight" ? (manda(1), true) : undefined) : undefined) });
  const gav = useRef<HTMLDivElement>(null), lleva = useLleva(gav, quieta, {
    mueve(k, px) {
      campo.current?.sigue(k, px);
      for (const l of LADOS) cesta(l)?.toggleAttribute("data-encima", Math.abs(k) >= 1 && (k > 0 ? 1 : 0) === l);
    },
    manda,
  });
  const ocio = useOcio(quieta || !c);
  useEffect(() => void (ocio && LADOS.forEach((l) => brinca(l, l * 260))), [ocio]);

  if (repasa) return (
    <div className="mn6-cosecha" data-fin={e.fin ?? undefined}>
      {e.tandas.map((y) => (
        <section key={y.id}>
          <h2 data-no-traducir>{y.t}</h2>
          <div>{LADOS.map((l) => <div key={l} data-l={l}><h3 data-no-traducir>{y.de[l]}</h3><ul>{y.cartas.map((z, i) => z.l === l && <li key={i} data-bien={z.a === z.l || undefined} data-mal={(z.a !== null && z.a !== z.l) || undefined}><p data-no-traducir>{z.t}</p>{z.ref && <cite data-no-traducir>{t(z.ref)}</cite>}</li>)}</ul></div>)}</div>
        </section>
      ))}
    </div>
  );
  // la gavilla y su tablilla, del tamaño que deja la pantalla
  const g = Math.max(120, Math.min(350, w * 0.88, h * 1.04)), tw = Math.min(w - 12, Math.max(g * 0.9, Math.min(300, w * 0.86))), th = Math.max(84, g * 0.43), guardadas = (l: 0 | 1) => x.cartas.filter((z, i) => (acabo ? i <= e.i : i < e.i) && z.l === l && z.a === l).length;
  return (
    <div className="mn6-trigo" data-lee={leyendo || va || undefined} data-fiesta={fiesta || undefined} data-ocio={ocio || undefined} style={{ "--racha": fiesta ? 1 : Math.min(1, e.hilo / 9) } as CSSProperties} ref={todo}>
      <i className="mn6-sol" aria-hidden="true" />
      <canvas className="mn6-trigal" ref={lienzo} aria-hidden="true" />
      <div className="mn6-t-arriba">
        <p className="mn6-tandas" aria-label={tf("Tanda {0} de {1}", e.k + 1, e.tandas.length)}>{e.tandas.map((y, i) => <i key={y.id} data-si={i < e.k || undefined} style={{ "--va": i < e.k || acabo ? 1 : i === e.k ? Math.max(0, e.i) / y.cartas.length : 0 } as CSSProperties} />)}</p>
        <Errores van={SIEGA[e.nivel].fallas - e.quedan} de={SIEGA[e.nivel].fallas} />
      </div>
      {!c && !acabo ? (
        <div className="mn6-pregunta" key={`p${e.k}`}>
          {mala && <Mala {...mala} />}
          <div className="mn6-letrero" data-grande ref={letrero}><small>{tf("Tanda {0} de {1}", e.k + 1, e.tandas.length)}</small><h2 data-no-traducir>{x.t}</h2></div>
          <button type="button" className="mn-sigue" autoFocus disabled={va} onClick={() => ((grande.current = letrero.current!.getBoundingClientRect()), setVa(true))} data-testid="trigo-empieza"><Play aria-hidden="true" /> {e.k ? t("Otra tanda") : t("Empezar")}</button>
        </div>
      ) : !acabo && <div className="mn6-letrero" ref={letrero}><h2 data-no-traducir>{x.t}</h2></div>}
      <div className="mn6-era" ref={era}>
        {fiesta && <div className="mn6-haces" aria-hidden="true">{[1, 0, 2].map((i) => <img key={i} src="/arte-juegos/v1/mente/trigo-gavilla.webp" alt="" width={400} height={405} style={{ "--i": i } as CSSProperties} />)}</div>}
        {c && w > 0 && (
          <div key={`${e.k}-${e.i}`} className="mn6-gav" style={{ width: tw, height: g }}>
            <div className="mn6-gav-m" ref={gav} data-testid="trigo-carta" {...lleva.con}>
              <div>
                <img src="/arte-juegos/v1/mente/trigo-gavilla.webp" alt="" width={400} height={405} style={{ width: g, height: g }} draggable={false} />
                <div className="mn6-tabla" style={{ height: th }}>
                  <b data-no-traducir style={{ fontSize: letraQueCabe(c.t, tw - 40, th - 26, 38, 14, { peso: 800, renglon: 1.16 }) }}>{c.t}</b>
                  {LADOS.map((l) => <em key={l} data-l={l} data-no-traducir aria-hidden="true">{x.de[l]}</em>)}
                </div>
                <i className="mn6-marca" aria-hidden="true"><Check className="si" /><X className="no" /></i>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="mn6-aviso-t">{c && mala && <Mala {...mala} />}</div>
      {LADOS.map((l) => (
        <button key={l} type="button" className="mn6-cesta" data-l={l} disabled={quieta || !c} data-luz={(c?.ayuda && c.l === l) || undefined} {...con(() => manda(l))} data-testid={`trigo-${l}`}>
          <span className="mn6-c-cuerpo">
            <img src="/arte-juegos/v1/mente/trigo-cesta-atras.webp" alt="" width={440} height={330} draggable={false} />
            <span className="mn6-mies" key={e.k}>{Array.from({ length: guardadas(l) }, (_, i) => <i key={i} style={{ "--x": MIES[i % MIES.length][0], "--g": `${MIES[i % MIES.length][1]}deg`, "--y": MIES[i % MIES.length][2], "--q": i % 4 } as CSSProperties} />)}</span>
            <img src="/arte-juegos/v1/mente/trigo-cesta.webp" alt="" width={440} height={330} draggable={false} />
            <b key={`n${e.k}`} data-no-traducir style={{ "--largo": x.de[l].length } as CSSProperties}>{x.de[l]}</b>
          </span>
        </button>
      ))}
    </div>
  );
}
/** Dónde se acomoda cada espiga en la cesta: a lo ancho, su giro y lo que asoma. */
const MIES = [[0.5, 2, 1], [0.34, -13, 0.9], [0.67, 15, 0.94], [0.43, -5, 1.14], [0.59, 8, 1.1], [0.24, -23, 0.72], [0.77, 25, 0.74], [0.51, -2, 1.26], [0.38, -17, 1.04], [0.63, 18, 1.02]] as const;
const Mala = ({ n, c, de }: { n: number; c: Carta; de: string }) => <p key={n} className="mn6-mala" data-no-traducir><b>{c.t}</b><span>{de}{c.ref && ` · ${t(c.ref)}`}</span></p>;

/**
 * Lo que se lleva pesa: va detrás del dedo con un resorte, se ladea según por dónde se agarró y, si se suelta sin decidir, vuelve con un
 * rebote. Pasado el borde, o con un tirón rápido, se manda a ese lado.
 */
function useLleva(el: RefObject<HTMLElement | null>, quieta: boolean, f: { mueve: (k: number, x: number) => void; manda: (l: 0 | 1) => boolean }) {
  const s = useRef({ x: 0, y: 0, vx: 0, vy: 0, a: 0, tx: 0, ty: 0, p: -1, ix: 0, iy: 0, en: 0, asa: 1, id: 0, antes: 0 }).current, hace = useRef(f);
  hace.current = f;
  const BORDE = 62;
  const pinta = () => {
    const e = el.current;
    if (!e) return;
    e.style.transform = s.x || s.y || s.a ? `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px) rotate(${s.a.toFixed(2)}deg)` : "";
    e.style.setProperty("--va", Math.max(-1, Math.min(1, s.x / BORDE)).toFixed(3));
    hace.current.mueve(s.p < 0 ? 0 : s.tx / BORDE, s.ix + s.x);
  };
  const paso = (ya: number) => {
    const t = Math.min(0.034, (ya - s.antes) / 1000), n = Math.max(1, Math.round(t / 0.005)), d = t / n, [k, r] = s.p >= 0 ? [520, 34] : [230, 15];
    s.antes = ya;
    for (let i = 0; i < n; i++) {
      ((s.vx += ((s.tx - s.x) * k - s.vx * r) * d), (s.x += s.vx * d));
      ((s.vy += ((s.ty - s.y) * k - s.vy * r) * d), (s.y += s.vy * d));
      s.a += ((s.x * 0.085 + s.vx * 0.011) * s.asa - s.a) * Math.min(1, d * 16);
    }
    s.a = Math.max(-30, Math.min(30, s.a));
    s.id = 0;
    if (s.p < 0 && Math.abs(s.x) + Math.abs(s.y) < 0.5 && Math.abs(s.vx) + Math.abs(s.vy) < 6) ((s.x = s.y = s.vx = s.vy = s.a = 0), pinta());
    else (pinta(), (s.id = requestAnimationFrame(paso)));
  };
  const anda = () => {
    if (quieto()) return (s.x = s.tx), (s.y = s.ty), pinta();
    if (!s.id) ((s.antes = performance.now()), (s.id = requestAnimationFrame(paso)));
  };
  useEffect(() => () => cancelAnimationFrame(s.id), [s]);
  const deja = (ev: PointerEvent) => {
    if (s.p !== ev.pointerId) return;
    const dx = ev.clientX - s.ix, rapido = Math.abs(dx) > 26 && Math.abs(dx) / Math.max(1, ev.timeStamp - s.en) > 0.45;
    ((s.p = -1), (s.tx = s.ty = 0));
    if (ev.type === "pointerup" && (Math.abs(dx) > BORDE || rapido) && hace.current.manda(dx < 0 ? 0 : 1)) return;
    if (Math.abs(dx) > 12) suena.toca();
    anda();
  };
  return {
    donde: () => s,
    /** Ya se fue: la que sigue empieza en su sitio. */
    suelta() {
      cancelAnimationFrame(s.id);
      Object.assign(s, { x: 0, y: 0, vx: 0, vy: 0, a: 0, tx: 0, ty: 0, p: -1, id: 0 });
      hace.current.mueve(0, 0);
    },
    con: {
      onPointerDown: (ev: PointerEvent) => {
        if (quieta || s.p >= 0 || ev.button) return;
        const r = ev.currentTarget.getBoundingClientRect();
        agarra(ev.currentTarget, ev.pointerId);
        Object.assign(s, { p: ev.pointerId, ix: ev.clientX - s.x, iy: ev.clientY - s.y, en: ev.timeStamp, asa: ev.clientY > r.top + r.height * 0.72 ? -0.7 : 1 });
        suena.papel();
      },
      onPointerMove: (ev: PointerEvent) => {
        if (s.p !== ev.pointerId) return;
        ((s.tx = ev.clientX - s.ix), (s.ty = (ev.clientY - s.iy) * 0.7));
        anda();
      },
      onPointerUp: deja,
      onPointerCancel: deja,
    },
  };
}
