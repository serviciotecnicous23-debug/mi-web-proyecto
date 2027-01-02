/** El trigo y la cizaña: cada gavilla a su cesta, llevándola con el dedo o tocando la cesta. Las reglas están en shared/mente/trigo.ts. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from "react";
import { Check, Play, X } from "lucide-react";
import { SIEGA, TRIGO, type Carta, type EstadoTrigo } from "@shared/mente/trigo";
import { t, tf } from "@/idioma/contexto";
import { brasas, chispas, hojas, vibra } from "@/games/chispa";
import { golpe } from "@/games/templo/mesa/mesa-sonido";
import { copia, letraQueCabe, llega, useCaja, useOcio } from "./mueve";
import { Errores, agarra, quieto, sacude, useTeclas, useToque } from "./piezas";
import { suena } from "./sonido";
import { Trigal } from "./trigal";
import { useCierre } from "./demas3";
import { suena3 } from "./demas3-sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-6.css";
import "./mente-demas3.css";

export const motor = TRIGO;
const PAJA = ["#f3cf74", "#d9a441", "#fff0c0", "#b87f2a"], LADOS = [0, 1] as const;

export default function Trigo({ e, juega, quieta, lee, ponPista, vuela, di }: PropsDeMente<EstadoTrigo>) {
  const acabo = e.fin !== null, x = e.tandas[e.k], c = e.i >= 0 && !acabo ? x.cartas[e.i] : null, con = useToque();
  const todo = useRef<HTMLDivElement>(null), lienzo = useRef<HTMLCanvasElement>(null), campo = useRef<Trigal | null>(null), era = useRef<HTMLDivElement>(null), letrero = useRef<HTMLDivElement>(null), grande = useRef<DOMRect | null>(null), { w, h } = useCaja(era);
  /** La que no iba, con dónde iba; y el final que se cuenta (la siega, o la última que no iba) antes de enseñar el repaso. */
  const [mala, setMala] = useState<{ n: number; c: Carta; de: string; en: number } | null>(null), cuenta = useRef(0), [fiesta, setFiesta] = useState<"" | "siega" | "mala">("");
  // mientras se lee la pregunta de la tanda, el reloj espera: al tocar «Empezar» primero echa a andar, y luego sale la gavilla
  const [va, setVa] = useState(false), leyendo = !acabo && !c && !va, repasa = acabo && !fiesta;
  // el aviso de la que no iba se queda lo que se tarda en leerlo, aunque se sigan mandando otras
  const dura = (m: { c: Carta; de: string }) => Math.max(2800, (m.c.t.length + m.de.length + 14) * 60);
  useEffect(() => {
    if (!mala || leyendo || acabo) return;
    const x = setTimeout(() => setMala(null), Math.max(0, mala.en + dura(mala) - performance.now()));
    return () => clearTimeout(x);
  }, [mala, leyendo, acabo]);
  const buenas = e.tandas.flatMap((y) => y.cartas).filter((z) => z.a === z.l).length, malas = e.tandas.flatMap((y) => y.cartas.filter((z) => z.a !== null && z.a !== z.l).map((z) => ({ c: z, de: y.de[z.l] })));
  /** Cada cuánto entra una gavilla al granero, y lo que dura la escena entera. */
  const paso = Math.min(140, 2700 / Math.max(1, buenas)), largo = fiesta === "siega" ? 1350 + buenas * paso + (malas.length ? 2200 + malas.length * 1100 : 1100) : 3600;
  useCierre(!!fiesta, largo, () => setFiesta(""));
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
  useEffect(() => campo.current?.anima(leyendo || !!fiesta || !quieta), [leyendo, fiesta, quieta, repasa]);
  useEffect(() => campo.current?.brilla(fiesta ? 1 : Math.min(1, e.hilo / 9)), [e.hilo, fiesta, repasa]);

  /** La gavilla buena se ata, toma impulso y cae en su cesta con todo su peso; la que no iba es cizaña: se arranca con su raíz y arde. */
  const lanza = (l: 0 | 1, bien: boolean) => {
    const el = gav.current, a = el?.parentElement?.getBoundingClientRect(), { x: mx, y: my, a: ma } = lleva.donde(), q = l ? 1 : -1;
    if (!el || !a) return;
    el.style.setProperty("--va", l ? "1" : "-1");
    el.dataset.ok = bien ? "si" : "no";
    const a1 = (k: number) => { const r = cesta(k)?.querySelector(".mn6-c-cuerpo")?.getBoundingClientRect() ?? a; return [r.left + r.width / 2 - a.left - a.width / 2, r.top + r.height * 0.2 - a.top - a.height / 2] as const; };
    const [dx, dy] = a1(l), en = (x: number, y: number, g: number, s: number | string, o: Keyframe = {}): Keyframe => ({ transform: `translate(${x}px,${y}px) rotate(${g}deg) scale(${s})`, ...o });
    if (bien) {
      // se ata (un instante quieta), toma aire hacia arriba y cae en la cesta; tres maneras de voltear, según cuántas van
      const giro = [24, -16, 40][e.i % 3] * q, alto = [40, 58, 32][e.i % 3];
      copia(el, [en(mx, my, ma, 1), en(mx, my - 4, ma, "1.1 .9", { offset: 0.14 }), en(mx, my - 4, ma, "1.1 .9", { offset: 0.27, easing: "cubic-bezier(.2,.6,.5,1)" }), en(mx + (dx - mx) * 0.35, my - alto, ma + giro / 3, 0.78, { offset: 0.52, easing: "cubic-bezier(.55,0,1,.6)" }), en(dx, dy, giro, 0.2, { offset: 0.92, opacity: 1 }), en(dx, dy + 8, giro, "0.2 .14", { opacity: 0 })], { de: a, duration: 660 });
      suena3.ata();
      golpe(0.6, 0.13, 2500, 0.15, 0.6);
      setTimeout(() => { suena3.bulto(e.hilo); vibra(16); const r = cesta(l)?.getBoundingClientRect(); if (r) (hojas(r.left + r.width / 2, r.top + 18, { n: 9, colores: PAJA, ancho: 70, fuerza: 1 }), chispas(r.left + r.width / 2, r.top + 26, { n: 7, colores: PAJA, fuerza: 0.7, arriba: 0.6 })); }, quieto() ? 0 : 590);
      brinca(l, 590);
    } else {
      // dos tirones y sale con la raíz; arde arriba, lejos de la que sigue y del aviso
      const bx = q * a.width * 0.3, by = -a.height * 0.3;
      copia(el, [en(mx, my, ma, 1, { filter: "none" }), en(mx, my + 10, ma, "1.07 .9", { offset: 0.08, filter: "sepia(.6) brightness(.85)" }), en(mx, my - 22, ma - 7, "0.95 1.06", { offset: 0.16 }), en(mx, my - 12, ma + 5, 0.98, { offset: 0.23, easing: "cubic-bezier(.2,.8,.3,1)" }), en(bx, by, q * 14, 0.46, { offset: 0.42, filter: "sepia(1) brightness(.8) saturate(2)" }), en(bx, by - 6, q * 9, 0.47, { offset: 0.6, filter: "sepia(1) brightness(1.15) saturate(4) hue-rotate(-18deg)" }), en(bx, by, q * 13, 0.44, { offset: 0.78, filter: "sepia(1) brightness(.35)" }), en(bx, by + 26, q * 30, "0.16 .04", { opacity: 0, filter: "brightness(.1)" })], { de: a, duration: 1450 });
      suena3.quema();
      const fx = a.left + a.width / 2 + bx, fy = a.top + a.height / 2 + by;
      brasas(fx, fy + 16, { n: 14, colores: FUEGO, ancho: 100, fuerza: 1.1, espera: 560 });
      brasas(fx, fy + 10, { n: 10, colores: FUEGO, ancho: 70, espera: 820 });
      chispas(fx, fy, { n: 12, colores: ["#6b4a2a", "#3d2a18", "#a8743a"], fuerza: 0.7, espera: 1150 });
      // si con esa se acabó, las cestas ya no están
      setTimeout(() => { const k = cesta(l); if (k) sacude([k]); }, quieto() ? 0 : 200);
    }
    campo.current?.sopla(l ? 1 : -1, 0.3, a.left + a.width / 2);
  };
  /** La racha hace soplar el viento: cada tres seguidas pasa una ráfaga con pajas por todo el trigal. */
  const ventarron = (n: number) => {
    if (quieto()) return;
    const q = (n / 3) % 2 ? 1 : -1;
    suena3.viento();
    for (const [k, f] of [[0, 0.6], [200, 0.45], [420, 0.3]]) setTimeout(() => campo.current?.sopla(q as 1 | -1, f), k);
    for (let k = 0; k < 4; k++) hojas(innerWidth * (q > 0 ? 0.05 + k * 0.2 : 0.95 - k * 0.2), innerHeight * (0.5 + (k % 2) * 0.12), { n: Math.min(12, 4 + n), colores: PAJA, ancho: 90, fuerza: 1.4, espera: k * 110 });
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
      setMala((m) => (m && performance.now() - m.en < dura(m) ? m : null));
      if (e.hilo && e.hilo % 3 === 0) ventarron(e.hilo);
    } else {
      suena.no();
      setMala({ n: ++cuenta.current, c, de: de[c.l], en: performance.now() });
      di(tf("No: «{0}» iba en {1}", c.t, de[c.l]));
    }
    if (e.fin !== null && !quieto()) setFiesta((["mala", "siega"] as const)[+(e.fin === 1)]);
    else if (ultima) guarda();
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
  // la siega: las gavillas entran al granero una por una, contando; al final se cierra la puerta
  const [dentro, setDentro] = useState(0), puerta = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (fiesta !== "siega") return;
    const van = Array.from({ length: buenas }, (_, i) => window.setTimeout(() => {
      setDentro(i + 1);
      suena3.bulto(i);
      puerta.current?.animate([{ scale: "1" }, { scale: "1.07 .93", offset: 0.3 }, { scale: ".98 1.02", offset: 0.65 }, { scale: "1" }], 200);
      const r = puerta.current?.getBoundingClientRect();
      if (r) chispas(r.left + r.width / 2, r.bottom - 14, { n: 4, colores: PAJA, fuerza: 0.5, arriba: 0.5 });
    }, 1150 + i * paso));
    van.push(window.setTimeout(() => {
      suena3.puerta();
      vibra(24);
      const r = puerta.current?.getBoundingClientRect();
      if (r) for (let k = 0; k < 3; k++) hojas(r.left + r.width * (k / 2), r.top, { n: 11, colores: PAJA, ancho: 70, fuerza: 1.3, espera: k * 0.08 });
      campo.current?.sopla(1, 0.5);
      campo.current?.sopla(-1, 0.5);
    }, 1250 + buenas * paso));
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
    <div className="mn6-trigo" data-lee={leyendo || va || undefined} data-fiesta={fiesta || undefined} data-ocio={ocio || undefined} style={{ "--racha": fiesta === "siega" ? 1 : Math.min(1, e.hilo / 9) } as CSSProperties} ref={todo}>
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
        {fiesta === "mala" && mala && <div className="mn6-ultima"><Mala {...mala} /></div>}
        {c && w > 0 && (
          <div key={`${e.k}-${e.i}`} className="mn6-gav" style={{ width: tw, height: g }}>
            <div className="mn6-gav-m" ref={gav} data-testid="trigo-carta" {...lleva.con}>
              <div>
                <img src="/arte-juegos/v1/mente/trigo-gavilla.webp" alt="" width={400} height={405} style={{ width: g, height: g }} draggable={false} />
                <div className="mn6-tabla" style={{ height: th }}>
                  <b data-no-traducir style={{ fontSize: letraQueCabe(c.t, tw - 40, th - 26, 38, 14, { peso: 800, renglon: 1.16 }) }}>{c.t}</b>
                  {LADOS.map((l) => <em key={l} data-l={l} data-no-traducir aria-hidden="true">{x.de[l]}</em>)}
                </div>
                <i className="mn6-atado" aria-hidden="true" />
                <Raiz />
                <i className="mn6-marca" aria-hidden="true"><Check className="si" /><X className="no" /></i>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="mn6-aviso-t">{c && mala && <Mala {...mala} />}</div>
      {fiesta === "siega" && (
        <div className="mn6-siega" data-testid="trigo-siega">
          <div className="mn6-granero" ref={puerta}>
            <Granero />
            <div className="mn6-entran" aria-hidden="true">{Array.from({ length: buenas }, (_, i) => <img key={i} src="/arte-juegos/v1/mente/trigo-gavilla.webp" alt="" style={{ animationDelay: `${730 + i * paso}ms`, "--x": ((i * 137) % 100) - 50 } as CSSProperties} />)}</div>
          </div>
          <p className="mn6-cuenta-g"><b translate="no" key={dentro}>{dentro}</b> <span>{t("en el granero")}</span></p>
          {malas.length > 0 && (
            <div className="mn6-repasa" style={{ animationDelay: `${1300 + buenas * paso}ms` }}>
              <h3>Para repasar con calma</h3>
              <ul data-no-traducir>{malas.map((m, i) => <li key={i}><b>{m.c.t}</b><span>{m.de}{m.c.ref && ` · ${t(m.c.ref)}`}</span></li>)}</ul>
            </div>
          )}
        </div>
      )}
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
const FUEGO = ["#ffd25e", "#ff8a1f", "#ff4d12", "#fff1c2"];
/** El manojo de raíces, con su terrón, que asoma debajo de la cizaña al arrancarla. */
const Raiz = () => (
  <svg className="mn6-raiz" viewBox="0 0 120 70" aria-hidden="true">
    <path d="M30 6q30-9 60 0q-6 17-30 19q-24-2-30-19z" fill="#5a3a1e" />
    <g fill="none" stroke="#e8d3a6" strokeWidth="3.4" strokeLinecap="round"><path d="M46 18q-8 14-22 20q-6 3-9 11" /><path d="M54 22q2 16-8 27q-4 5-2 14" /><path d="M64 22q-2 20 9 30q4 5 2 13" /><path d="M74 18q10 12 24 16q8 3 10 13" /><path d="M36 30q-2 9 3 16M88 31q-2 9-8 14" strokeWidth="2" /></g>
    <g fill="#5a3a1e"><circle cx="22" cy="56" r="3.4" /><circle cx="61" cy="63" r="2.6" /><circle cx="98" cy="58" r="3" /></g>
  </svg>
);
/** El granero, con la puerta abierta. */
const Granero = () => (
  <svg viewBox="0 0 220 190" aria-hidden="true">
    <path d="M8 88L110 12l102 76" fill="none" stroke="#5d2f16" strokeWidth="18" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M24 88L110 26l86 62v96H24z" fill="#a8532a" />
    <path d="M44 88v96M64 74v110M156 74v110M176 88v96" stroke="#7d3a1c" strokeWidth="2.4" />
    <path d="M8 88L110 12l102 76" fill="none" stroke="#e8b45a" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx="110" cy="62" r="15" fill="#3a1b0a" stroke="#f3d9a0" strokeWidth="4" />
    <path d="M68 184V98q0-8 8-8h68q8 0 8 8v86z" fill="#2a1304" stroke="#f3d9a0" strokeWidth="5" />
    <path d="M68 98L44 106v74l24 4zM152 98l24 8v74l-24 4z" fill="#8a3f1e" stroke="#f3d9a0" strokeWidth="3" strokeLinejoin="round" />
    <path d="M10 186h200" stroke="#6d4a1c" strokeWidth="7" strokeLinecap="round" />
  </svg>
);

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
