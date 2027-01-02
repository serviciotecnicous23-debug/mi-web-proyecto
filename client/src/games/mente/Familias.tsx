/** De generación en generación: cada familia de la Biblia es un olivo, con su gente en las ramas. Las reglas están en shared/mente/familias.ts. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FAMILIAS, HUECOS, nombreEn, type EstadoFamilias, type Rama } from "@shared/mente/familias";
import { t, tf } from "@/idioma/contexto";
import { anillo, hojas, quieto } from "@/games/chispa";
import { golpe } from "@/games/templo/mesa/mesa-sonido";
import { Follaje, madera, planta, savia } from "./olivo";
import { copia, llega, useCaja, useCuelga, useOcio, useSeCorren } from "./mueve";
import { Errores, Siguiente, sacude, useArrastre, useAviso, useSeQueda, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import { useCierre } from "./demas3";
import { suena3 } from "./demas3-sonido";
import "./mente-6.css";
import "./mente-demas3.css";

export const motor = FAMILIAS;
/** El que se acaba de poner, y de dónde salió su placa. */
type Nuevo = { d: number; de: DOMRect | null; ayuda?: boolean };
const casaDe = (r: Rama, d: number) => r.casas.findIndex((c) => c.g.includes(d));
/** En qué generación va una casa: 0, la de quien empieza la familia. */
const hondoDe = (r: Rama, c: number): number => (r.casas[c].de < 0 ? 0 : 1 + hondoDe(r, r.casas[c].de));
/** El final: cuánto sube la savia por generación, cuánto se tarda en florecer y cuánto se lee cada generación. */
const SUBE = 380, FLOR = 1100, LEE = 850;
const SECA = ["#a8742f", "#c99a4a", "#7d5320"];

export default function Familias({ e, juega, quieta, lee, ponPista, vuela, di }: PropsDeMente<EstadoFamilias>) {
  const acabo = e.fin !== null, [ve, leyendo, sigue] = useSeQueda(e.k, acabo, lee), [otra, setOtra] = useState<number | null>(null), k = acabo && otra !== null ? otra : ve, r = e.ramas[k], caja = useRef<HTMLDivElement>(null);
  const [quien, setQuien] = useState<number | null>(null), [lugar, setLugar] = useState<number | null>(null), [nuevo, setNuevo] = useState<Nuevo | null>(null);
  const [aviso, avisa] = useAviso(di), [contado, setContado] = useState(false);
  useEffect(() => (setQuien(null), setLugar(null), setNuevo(null)), [k]);
  // al terminar, el árbol se cuenta (ganando: sube la savia, florece y se leen los nombres de arriba abajo) antes del resultado
  const gens = 1 + Math.max(...r.casas.map((_, c) => hondoDe(r, c)));
  useCierre(acabo && !contado && !quieto(), e.fin === 1 ? 900 + gens * (SUBE + LEE) + FLOR : 3800, () => setContado(true));
  const placa = (g: number) => caja.current?.querySelector<HTMLElement>(`[data-id="${g}"]>span`) ?? null;
  const pone = (g: number, d: number) => {
    const antes = e.puntos, donde = caja.current?.querySelector(`[data-lugar="${d}"]`), n = nombreEn(r, g), lleva = vuelo.current?.querySelector<HTMLElement>(".mn6-placa>span"), suya = placa(g), de = (lleva ?? suya)?.getBoundingClientRect() ?? null;
    setQuien(null);
    setLugar(null);
    if (quieta || !juega({ g, d })) return;
    if (r.puesto[d] === g) {
      suena.bien(Math.min(8, e.hilo));
      golpe(0.3, 0.22, 3200, 0.07, 0.6);
      vuela(`+${e.puntos - antes}`, donde, e.hilo > 5 ? "mn-mucho" : "");
      setNuevo({ d, de });
      di(tf("Bien: {0}", n));
    } else {
      suena.no();
      sacude(donde ? [donde] : null);
      cae(g, donde, (lleva ?? suya)?.parentElement, suya?.parentElement, lleva?.parentElement?.getBoundingClientRect() ?? null);
      avisa(tf(g < r.gente.length ? "{0} no va ahí" : "{0} no es de esta familia", n));
    }
  };
  /** El que no iba se suelta de la rama como una hoja seca: el de la familia baja meciéndose hasta su cordel; el otro, hasta el suelo. */
  const cae = (g: number, donde: Element | null | undefined, hoja: HTMLElement | null | undefined, suya: HTMLElement | null | undefined, soltado: DOMRect | null) => {
    const s = donde?.getBoundingClientRect(), m = hoja?.getBoundingClientRect();
    if (!hoja || !s || !m || quieto()) return;
    const de = soltado ?? new DOMRect(s.left + s.width / 2 - m.width / 2, s.top + s.height / 2 - m.height / 2, m.width, m.height), ajeno = g >= r.gente.length, a = suya?.getBoundingClientRect() ?? m;
    const dx = ajeno ? 34 : a.left - de.left, dy = ajeno ? Math.max(200, innerHeight - de.top - 40) : a.top - de.top, ms = ajeno ? 1500 : 1150;
    const en = (p: number, lado: number, gira: number, q: number): Keyframe => ({ translate: `${dx * p + lado}px ${dy * q}px`, rotate: `${gira}deg`, filter: "sepia(1) saturate(2.2) brightness(.78)", offset: p, opacity: 1 });
    copia(hoja, [{ translate: "0px 0px", rotate: "0deg", filter: "none" }, en(0.24, 34, -26, 0.16), en(0.48, -36, 24, 0.44), en(0.72, 24, -15, 0.7), { translate: `${dx}px ${dy}px`, rotate: ajeno ? "62deg" : "0deg", filter: ajeno ? "sepia(1) brightness(.8)" : "none", opacity: ajeno ? 0 : 1 }], { duration: ms, de, easing: "cubic-bezier(.4,.1,.6,1)" });
    if (!ajeno) suya?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.98 }, { opacity: 1 }], ms);
    hojas(s.left + s.width / 2, s.top + s.height / 2, { n: 7, colores: SECA, ancho: s.width, fuerza: 0.45 });
    suena3.seca();
  };
  const tocaNombre = (g: number) => (lugar !== null ? pone(g, lugar) : (suena.toca(), setQuien(quien === g ? null : g)));
  const tocaLugar = (d: number) => (quien !== null ? pone(quien, d) : (suena.toca(), setLugar(lugar === d ? null : d)));
  const { con, mano, vuelo } = useArrastre(quieta, { toca: tocaNombre, suelta: (g, en) => (en ? pone(g, Number(en.dataset.lugar)) : (llega(placa(g), vuelo.current?.querySelector(".mn6-placa>span")?.getBoundingClientRect(), { ms: 380, arco: 6 }), setQuien(g))) });
  const cuelga = useCuelga(mano !== null), ocio = useOcio(quieta);
  useEffect(() => ponPista(!acabo && r.puesto.includes(null) ? () => {
    const d = r.puesto.indexOf(null);
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    setNuevo({ d, de: placa(r.puesto[d]!)?.getBoundingClientRect() ?? null, ayuda: true });
    setQuien(null);
    setLugar(null);
    di(tf("{0} ya está en su lugar", nombreEn(r, r.puesto[d]!)));
  } : null));
  useTeclas(quieta, { tecla: (q) => (q === "Escape" && (quien !== null || lugar !== null) ? (setQuien(null), setLugar(null), true) : undefined) });
  return (
    <div className="mn6-familias" data-fin={e.fin ?? undefined} data-hecho={leyendo || undefined} data-busca={quien !== null || mano !== null || ocio || undefined} data-ocio={ocio || undefined} ref={caja}>
      <div className="mn6-cabeza">
        <div>
          <h2 data-no-traducir>{r.t}</h2>
          <p data-aviso={(!acabo && (!!aviso || lugar !== null)) || undefined}>{!acabo && aviso ? aviso : !acabo && lugar !== null ? dicho(r, lugar) : <><cite data-no-traducir>{t(r.ref)}</cite> · {tf("Familia {0} de {1}", k + 1, e.ramas.length)}</>}</p>
        </div>
        {!acabo && <Errores van={HUECOS[e.nivel].fallas - e.quedan} de={HUECOS[e.nivel].fallas} />}
      </div>
      <Olivo key={r.id} r={r} cuenta={e.fin === 1 && !contado} lleno={acabo} pausa={quieta && !leyendo && !acabo} quieta={quieta} lugar={lugar} lleva={mano !== null} nuevo={nuevo} toca={tocaLugar} />
      {r.casas.some((c) => c.esposa) && <p className="mn6-leyenda"><i aria-hidden="true" />{t("Lazo dorado: sus esposas")}</p>}
      <Cordel key={`c${r.id}`} nombres={!acabo && !leyendo}>
        {acabo ? (
          <div className="mn6-otras">{e.ramas.map((x, i) => <button key={x.id} type="button" aria-pressed={i === k} aria-label={x.t} onClick={() => setOtra(i)} data-no-traducir>{i + 1}</button>)}</div>
        ) : leyendo ? (
          <div className="mn6-listo"><p>{r.fallas || r.ayudas ? t("¡Ya están todos!") : t("¡Todos, y sin fallar!")}</p><Siguiente sigue={sigue}>{t("Otra familia")}</Siguiente></div>
        ) : r.mano.map((g, i) => (
          <button key={g} type="button" className="mn6-placa" style={{ "--i": i } as CSSProperties} data-id={g} data-mano={mano === g || undefined} aria-pressed={quien === g} disabled={quieta} {...con(g)} data-no-traducir data-testid={`familias-g${g}`}><span>{nombreEn(r, g)}</span></button>
        ))}
      </Cordel>
      <div className="mn-vuelo mn6-llevo" ref={vuelo} aria-hidden="true">{mano !== null && <div ref={cuelga}><div className="mn6-placa"><span>{nombreEn(r, mano)}</span></div></div>}</div>
    </div>
  );
}

/** Quién falta en un lugar, dicho por sus padres o su pareja. */
function dicho(r: Rama, d: number) {
  const k = r.casas[casaDe(r, d)], otro = k.g.find((x) => x !== d), padres = k.de < 0 ? [] : r.casas[k.de].g.flatMap((x) => (r.puesto[x] === null ? [] : [nombreEn(r, r.puesto[x]!)]));
  if (otro !== undefined && r.puesto[otro] !== null) return tf("Falta la pareja de {0}", nombreEn(r, r.puesto[otro]!));
  if (k.de < 0) return t("Falta quien empieza la familia");
  if (k.esposa) return padres.length ? tf("Falta una esposa de {0}", padres[0]) : t("Falta una esposa");
  return padres.length ? tf("Falta alguien que nació de {0}", padres.join(", ")) : t("Falta alguien de la familia");
}

/** Cuánto tarda una rama en salir después de la de abajo, y en llegar. */
const SALE = 130, LLEGA = 430;
/** El árbol: la madera en SVG, las hojas en su lienzo, y la gente en sus medallones. Crece al llegar; una casa completa echa hojas, y la familia entera florece. */
function Olivo({ r, cuenta, lleno, pausa, quieta, lugar, lleva, nuevo, toca }: { r: Rama; cuenta: boolean; lleno: boolean; pausa: boolean; quieta: boolean; lugar: number | null; lleva: boolean; nuevo: Nuevo | null; toca: (d: number) => void }) {
  const caja = useRef<HTMLDivElement>(null), lienzo = useRef<HTMLCanvasElement>(null), palo = useRef<SVGGElement>(null), luz = useRef<SVGGElement>(null), guia = useRef<SVGPathElement>(null), hoja = useRef<Follaje | null>(null), crecio = useRef(false), movio = useRef(false), { w, h } = useCaja(caja);
  const p = useMemo(() => (w > 60 && h > 60 ? planta(r, w, h, Math.min(128, Math.max(92, w * 0.36))) : null), [r, w, h]);
  // los medallones brotan con las ramas; los que se ponen después llegan de otra manera
  if (nuevo) movio.current = true;
  const viva = (c: number) => lleno || r.casas[c].g.every((d) => r.puesto[d] !== null), todos = !r.puesto.includes(null);
  useEffect(() => {
    const f = (hoja.current = new Follaje(lienzo.current!));
    f.enciende();
    return () => f.apaga();
  }, []);
  // crece una sola vez: si cambia el tamaño de la pantalla, sale ya crecido
  useEffect(() => {
    if (!p) return;
    const primera = !crecio.current && !quieto(), pon = (k: (c: number) => number) => Object.entries(madera(p, k)).forEach(([cual, d]) => palo.current?.querySelector(`.${cual}`)?.setAttribute("d", d));
    hoja.current!.siembra(r, p, w, h, viva, primera ? (c) => p.hondo[c] * SALE + 300 : null);
    if (todos) hoja.current!.florece();
    crecio.current = true;
    if (!primera) return pon(() => 1);
    let id = 0;
    const t0 = performance.now(), fin = Math.max(...p.hondo) * SALE + LLEGA, paso = () => {
      const va = performance.now() - t0;
      pon(va >= fin ? () => 1 : (c) => 1 - (1 - Math.max(0, Math.min(1, (va - p.hondo[c] * SALE) / LLEGA))) ** 2.4);
      if (va < fin) id = requestAnimationFrame(paso);
    };
    paso();
    golpe(0, 0.3, 900, 0.05, 0.5);
    return () => cancelAnimationFrame(id);
  }, [p]);
  useEffect(() => hoja.current!.anima(!pausa), [pausa]);
  // al rendirse o al fallar la última, todo sale con sus hojas
  useEffect(() => {
    if (lleno) r.casas.forEach((_, c) => hoja.current!.brota(c, 120 * (p?.hondo[c] ?? 0)));
  }, [lleno]);
  useLayoutEffect(() => {
    if (!nuevo || !p) return;
    const c = casaDe(r, nuevo.d), m = caja.current?.querySelector(`[data-d="${nuevo.d}"]`), f = hoja.current!, [x, y] = p.gente[nuevo.d], b = caja.current!.getBoundingClientRect();
    if (!m) return;
    llega(m.querySelector("b"), nuevo.de, { ms: 500 });
    if (!quieto()) {
      m.querySelector("i")?.animate([{ scale: ".7", rotate: "y 90deg" }, { scale: "1.16", rotate: "y -14deg", offset: 0.55 }, { scale: ".96", rotate: "y 5deg", offset: 0.8 }, { scale: "1", rotate: "y 0deg" }], { duration: 560, delay: 130, fill: "backwards", easing: "ease-out" });
      // la luz sube por la rama, desde sus padres
      const d = savia(p, c);
      luz.current?.querySelectorAll("path").forEach((l) => (l.setAttribute("d", d), l.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.55, easing: "ease-in" }, { strokeDashoffset: 0, opacity: 0 }], { duration: 1050, easing: "cubic-bezier(.3,0,.4,1)" })));
      hojas(b.left + x, b.top + y - p.D * 0.3, { n: 8, fuerza: 0.6, ancho: p.D * 1.3, espera: 260 });
    }
    if (viva(c)) f.brota(c, 300);
    else f.sacude(c);
    // le brotan dos hojas nuevas junto al nombre
    const brote = window.setTimeout(() => m.removeAttribute("data-brote"), 1600);
    m.setAttribute("data-brote", "");
    if (!todos) return () => clearTimeout(brote);
    // la familia completa: la savia sube generación por generación, florece de la raíz a la copa y, si era la última, se leen los nombres
    const van: number[] = [brote], alto = Math.max(...p.hondo), luego = (ms: number, k: () => void) => van.push(window.setTimeout(k, quieto() ? 0 : ms));
    const de = (h: number) => caja.current?.querySelectorAll<HTMLElement>(`[data-h="${h}"]`) ?? [];
    if (!quieto()) for (let h = 0; h <= alto; h++) luego(520 + h * SUBE, () => {
      const camino = r.casas.map((_, q) => (p.hondo[q] === h ? savia(p, q) : "")).join("");
      luz.current?.querySelectorAll("path").forEach((l) => (l.setAttribute("d", camino), l.animate([{ strokeDashoffset: 1, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.7 }, { strokeDashoffset: 0, opacity: 0 }], { duration: SUBE + 160 })));
      de(h).forEach((x) => {
        x.animate([{ scale: "1" }, { scale: "1.22", offset: 0.35, easing: "ease-in" }, { scale: ".94", offset: 0.7 }, { scale: "1" }], { duration: 480, delay: 160 });
        const q = x.getBoundingClientRect();
        anillo(q.left + q.width / 2, q.top + q.height / 2, q.width * 0.85);
      });
      suena.luz(h * 2 + 2);
    });
    luego(520 + (alto + 1) * SUBE, () => {
      const tarda = f.florece();
      f.puntas(14).forEach(([px, py], i) => hojas(px, py, { n: 2, colores: ["#fffdf2", "#fff0d6", "#ffe3ea"], fuerza: 0.5, ancho: 30, espera: (i / 14) * tarda }));
    });
    if (cuenta && !quieto()) for (let i = 0; i <= alto; i++) luego(520 + (alto + 1) * SUBE + FLOR + i * LEE, () => {
      de(alto - i + 1).forEach((x) => x.removeAttribute("data-lee"));
      de(alto - i).forEach((x) => x.setAttribute("data-lee", ""));
      suena.pasa(alto - i + 2);
    });
    return () => van.forEach(clearTimeout);
  }, [nuevo]);
  // al saltar o acabar la lectura, nadie queda señalado
  useEffect(() => void (!cuenta && caja.current?.querySelectorAll("[data-lee]").forEach((x) => x.removeAttribute("data-lee"))), [cuenta]);
  // la rama del lugar escogido se enciende, y también la del que está debajo de la placa que se lleva
  useEffect(() => {
    const g = guia.current;
    if (!g || !p) return;
    const pinta = (d: number | null) => (d === null ? g.removeAttribute("d") : g.setAttribute("d", savia(p, casaDe(r, d))));
    pinta(lugar);
    if (!lleva) return;
    const mira = () => { const x = caja.current?.querySelector<HTMLElement>("[data-encima]"); pinta(x ? Number(x.dataset.lugar) : null); };
    addEventListener("pointermove", mira);
    return () => (removeEventListener("pointermove", mira), pinta(null));
  }, [lugar, lleva, p]);
  const medalla = (c: number, d: number) => {
    const g = r.puesto[d] ?? (lleno ? d : null), cara = g === null ? "" : r.retratos[g], n = g === null ? "" : r.gente[g], [x, y] = p!.gente[d], dos = r.casas[c].g.length > 1;
    const estilo = { left: x, top: y, ...(!movio.current && { animation: `mn6-brota .5s ${p!.hondo[c] * SALE + 240}ms cubic-bezier(.3,1.5,.5,1) backwards` }) } as CSSProperties;
    return g === null ? (
      <button key={d} type="button" className="mn6-meda mn6-falta" data-h={p!.hondo[c]} style={estilo} data-lugar={d} aria-pressed={lugar === d} disabled={quieta} onClick={() => toca(d)} aria-label={dicho(r, d)} data-testid={`familias-d${d}`}><i className="font-serif">?</i>{r.casas[c].esposa && <small>{t("Esposa")}</small>}</button>
    ) : (
      <span key={d} className="mn6-meda" style={estilo} data-h={p!.hondo[c]} data-d={d} data-dado={r.dados.includes(d) || undefined} data-falto={r.puesto[d] === null || undefined}>
        {cara ? <i><img src={`/arte-juegos/v1/retratos/cara/${cara}.webp`} alt="" width={160} height={160} draggable={false} /></i> : <Sello n={n} tono={TONOS[(g * 3 + r.id.length) % TONOS.length]} />}
        <b data-no-traducir style={{ fontSize: Math.max(10.5, Math.min(p!.letra, ((dos ? Math.min(p!.cabe, p!.D * 1.1) : p!.cabe) - 12) / (n.length * 0.56))) }}>{n}</b>
      </span>
    );
  };
  return (
    <div className="mn6-olivo" ref={caja} style={p ? ({ "--d": `${p.D}px` } as CSSProperties) : undefined}>
      <svg className="mn6-loma" viewBox="0 0 1400 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d={PASTO[2]} fill="#4d632c" /></svg>
      <canvas ref={lienzo} aria-hidden="true" />
      <svg className="mn6-madera" aria-hidden="true">
        <defs><linearGradient id="mn6-madera" x1="0" y1="1" x2="0" y2="0"><stop stopColor="#5b4634" /><stop offset=".55" stopColor="#77614a" /><stop offset="1" stopColor="#8b7558" /></linearGradient></defs>
        <g ref={palo}><path className="bulto" fill="url(#mn6-madera)" /><path className="sombra" fill="#33231a" opacity=".5" /><path className="luz" fill="#cbb088" opacity=".5" /><path className="vetas" fill="none" stroke="#2c1e15" strokeWidth="1.1" strokeLinecap="round" opacity=".42" /></g>
        {p && r.casas.map((c, i) => c.esposa && <path key={i} className="mn6-lazo" d={savia(p, i)} />)}
        <path ref={guia} className="mn6-guia" />
        <g ref={luz} className="mn6-savia"><path pathLength={1} /><path pathLength={1} /></g>
      </svg>
      <svg className="mn6-loma mn6-frente" viewBox="0 0 1400 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d={PASTO[0]} fill="#5d7434" /><path d={PASTO[1]} fill="#7f9644" />{FLORES.map(([x, y, c]) => <g key={x}><circle cx={x} cy={y} r="3.1" fill={c} stroke="#fff" strokeWidth="2.6" strokeDasharray="1.7 1.5" /></g>)}</svg>
      {p && r.casas.map((c, i) => c.g.map((d) => medalla(i, d)))}
      {p && r.casas.map((c, i) => c.g.length > 1 && <Anillos key={`n${i}`} x={p.casas[i][0]} y={p.casas[i][1] + p.D * 0.2} nace={p.hondo[i] * SALE + 480} />)}
    </div>
  );
}
/** Los dos anillos que unen a una pareja. */
const Anillos = ({ x, y, nace }: { x: number; y: number; nace: number }) => (
  <svg className="mn6-anillos" viewBox="0 0 30 20" style={{ left: x, top: y, "--nace": `${nace}ms` } as CSSProperties} aria-hidden="true"><g fill="none" strokeWidth="3.6"><g stroke="#6b4210"><circle cx="10.5" cy="10" r="6.6" /><circle cx="19.5" cy="10" r="6.6" /></g><g stroke="#ffd36a" strokeWidth="2.2"><circle cx="10.5" cy="10" r="6.6" /><path d="M26.1 10a6.6 6.6 0 1 1-4-6.1" /></g></g></svg>
);

const TONOS = ["#a9502f", "#5f7230", "#3b5b86", "#a8741f", "#87394a", "#2d706b", "#6a4783"];
/** La corona de olivo que rodea la inicial: nueve hojas por lado, de abajo hacia arriba. */
const CORONA = [-1, 1].flatMap((s) => Array.from({ length: 9 }, (_, i) => {
  const a = Math.PI / 2 + s * (0.24 + i * 0.265), r = 38.5 + (i % 2 ? 2.6 : -2.6), x = 50 + Math.cos(a) * r, y = 50 + Math.sin(a) * r, b = a + s * (Math.PI / 2 + (i % 2 ? -0.42 : 0.42)), q = (u: number, v: number) => `${(x + Math.cos(b) * u - Math.sin(b) * v).toFixed(1)} ${(y + Math.sin(b) * u + Math.cos(b) * v).toFixed(1)}`;
  return `M${q(-6.4, 0)}Q${q(0, 4.6)} ${q(6.8, 0)}Q${q(0, -4.6)} ${q(-6.4, 0)}`;
})).join("");
/** Quien no tiene retrato lleva un sello de barro con su inicial. */
const Sello = ({ n, tono }: { n: string; tono: string }) => (
  <i className="mn6-sello" style={{ "--tono": tono } as CSSProperties}><svg viewBox="0 0 100 100" aria-hidden="true"><path d={CORONA} /><circle cx="50" cy="50" r="27.5" /></svg><em className="font-serif" translate="no" aria-hidden="true">{n[0]}</em></i>
);

/** El cordel de donde cuelgan las placas, entre dos estacas: uno por fila, con su comba. Guarda su alto hasta que se acaba la familia, para que el árbol no salte. */
function Cordel({ children, nombres }: { children: ReactNode; nombres: boolean }) {
  const caja = useRef<HTMLDivElement>(null), { w } = useCaja(caja), [filas, setFilas] = useState<number[]>([]), [alto, setAlto] = useState<{ w: number; h: number } | null>(null);
  useSeCorren(caja);
  useLayoutEffect(() => {
    const c = caja.current!, l = [...c.querySelectorAll<HTMLElement>(".mn6-placa")], f = [...new Set(l.map((x) => x.offsetTop))];
    // las del medio cuelgan un poco más abajo, que es donde el cordel se comba
    for (const x of l) x.style.setProperty("--y", `${comba((x.offsetLeft + x.offsetWidth / 2) / c.clientWidth).toFixed(1)}px`);
    if (String(f) !== String(filas)) setFilas(f);
    if (l.length && w && alto?.w !== w) setAlto({ w, h: c.offsetHeight });
  });
  return (
    <div className="mn6-cordel"><div>
      {filas.length > 0 && w > 0 && (
        <svg className="mn6-cuerdas" aria-hidden="true">
          {[10, w - 10].map((x) => <path key={x} d={`M${x} ${filas[0] - 20}V${filas[filas.length - 1] + 54}`} className="mn6-estaca" />)}
          {filas.map((y) => <g key={y}>{["#5d4320", "#e7cf9a"].map((c, i) => <path key={c} d={`M10 ${y - 3}Q${w / 2} ${y - 3 + HONDA * 2} ${w - 10} ${y - 3}`} fill="none" stroke={c} strokeWidth={i ? 2 : 4} strokeDasharray={i ? "5 2.5" : undefined} />)}</g>)}
        </svg>
      )}
      <div className="mn6-placas" ref={caja} role="group" aria-label={nombres ? "Los nombres que faltan" : undefined} style={alto?.w === w ? { minHeight: alto.h } : undefined}>{children}</div>
    </div></div>
  );
}
/** Cuánto baja el cordel en el medio, y en cada punto de su largo. */
const HONDA = 7, comba = (k: number) => HONDA * 4 * k * (1 - k);
/** Las florecitas del pasto. */
const FLORES = Array.from({ length: 26 }, (_, i) => [26 + i * 54 + ((i * 37) % 31), 42 + ((i * 23) % 15), i % 3 ? "#f4c542" : "#ef9fb0"] as const);
/** El pasto del borde de la loma: el de adelante, en dos verdes, y el de atrás. */
const PASTO = [0, 1, 2].map((n) => {
  let s = 41 + n * 17, d = `M0 60V${26 + n * 6}`;
  const azar = () => ((s = (s * 16807) % 2147483647) % 1000) / 1000;
  for (let x = 0; x < 1400; x += 5 + azar() * 7) { const y = 24 + n * 8 + Math.sin(x / 190 + n) * 6, l = 7 + azar() * 13, i = (azar() - 0.5) * 9; d += `L${x.toFixed(0)} ${y.toFixed(0)}Q${(x + 1.5 + i * 0.3).toFixed(1)} ${(y - l * 0.6).toFixed(1)} ${(x + 2.5 + i).toFixed(1)} ${(y - l).toFixed(1)}Q${(x + 3 + i * 0.4).toFixed(1)} ${(y - l * 0.5).toFixed(1)} ${(x + 5).toFixed(0)} ${y.toFixed(0)}`; }
  return `${d}V60Z`;
});
