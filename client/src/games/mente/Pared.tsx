/** La escritura en la pared: un versículo en señales. Las reglas están en shared/mente/pared.ts. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { lenguaDeOpciones, letrasDe } from "@shared/mente/base";
import { PARED, type EstadoPared } from "@shared/mente/pared";
import { t, tf } from "@/idioma/contexto";
import { brasas, chispas } from "@/games/chispa";
import { Errores, Papelito, Teclado, quieto, useTeclas } from "./piezas";
import { TRAZOS } from "./senales";
import { suena } from "./sonido";
import { polvo, son, temblor } from "./letras2-efectos";
import type { PropsDeMente } from "./tipos";
import "./mente-letras2.css";

export const motor = PARED;
const Senal = ({ n }: { n: number }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={TRAZOS[n]} /></svg>;

/** La mano que escribe en la pared (Daniel 5:5), con un dedo extendido; y la palma abierta que borra. */
const MANOS = {
  dedo: '<svg viewBox="0 0 64 88"><g fill="#fff3d6"><rect x="23" y="34" width="12.5" height="52" rx="6.2"/><path d="M20 8c3-6 11-8 20-7l17 5c3 8 3 16-1 24l-4 15c-4 5-10 4-12 0l-2 3c-4 4-10 2-11-2l-3 1c-3 0-4-2-4-5z"/><path d="M24 20C14 25 7 36 9 45c2 6 9 5 10-1l7-13z"/></g><g fill="none" stroke="#b98a4a" stroke-width="1.6" stroke-linecap="round" opacity=".75"><path d="M36 33v13M46 31l-1 15M27 74h5M26.500 60h5.500"/></g></svg>',
  palma: '<svg viewBox="0 0 72 88"><g fill="#fff3d6"><rect x="17" y="10" width="11" height="44" rx="5.5"/><rect x="29" y="3" width="11" height="50" rx="5.5"/><rect x="41" y="7" width="11" height="46" rx="5.5"/><rect x="53" y="19" width="10" height="38" rx="5"/><path d="M17 42h46v16c0 10-6 16-11 20l-1 9H28l-1-10C20 72 16 66 13 60L4 46c-2-5 3-9 7-6l6 7z"/></g><g fill="none" stroke="#b98a4a" stroke-width="1.6" stroke-linecap="round" opacity=".7"><path d="M28.500 20v26M40.500 14v32M52.500 24v22M26 66q10 7 26 1"/></g></svg>',
};
/** Pone una mano encima del tablero, la mueve y la quita. `punta`: dónde, dentro del dibujo (de 0 a 1), está lo que toca la pared. */
function mano(en: Element, cual: keyof typeof MANOS, puntos: [x: number, y: number][], { ancho = 52, punta = [0.46, 0.96], tiempos, ms }: { ancho?: number; punta?: number[]; tiempos: number[]; ms: number }) {
  const capa = en.closest(".mn");
  if (!capa || quieto() || !puntos.length) return;
  capa.querySelectorAll(".pl-mano").forEach((x) => x.remove());
  const m = document.createElement("div"), alto = ancho * (cual === "dedo" ? 88 / 64 : 88 / 72);
  m.className = "pl-mano";
  m.dataset.cual = cual;
  m.setAttribute("aria-hidden", "true");
  m.innerHTML = MANOS[cual];
  m.style.width = `${ancho}px`;
  m.style.height = `${alto}px`;
  m.style.transformOrigin = `${punta[0] * 100}% ${punta[1] * 100}%`;
  capa.append(m);
  const en2 = ([x, y]: [number, number], dx = 0, dy = 0, s = 1, g = 24) => ({ transform: `translate(${x - punta[0] * ancho + dx}px,${y - punta[1] * alto + dy}px) rotate(${g}deg) scale(${s})` });
  const giro = cual === "dedo" ? 34 : -8;
  const cuadros: Keyframe[] = [{ ...en2(puntos[0], 46, -54, 1.25, giro), opacity: 0, offset: 0 }];
  puntos.forEach((p, i) => {
    cuadros.push({ ...en2(p, 0, 0, 1, giro - 5), opacity: 1, offset: tiempos[i] / ms });
    cuadros.push({ ...en2(p, cual === "dedo" ? 7 : 0, cual === "dedo" ? 4 : 0, 1.02, giro + 7), opacity: 1, offset: Math.min(1, (tiempos[i] + 70) / ms) });
  });
  cuadros.push({ ...en2(puntos.at(-1)!, 34, -40, 1.12, giro), opacity: 0, offset: 1 });
  const a = m.animate(cuadros, { duration: ms, fill: "both", easing: "linear" });
  a.onfinish = a.oncancel = () => m.remove();
}

export default function Pared({ e, inicio, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoPared>) {
  const pared = useRef<HTMLDivElement>(null), acabo = e.fin !== null, gano = e.fin === 1;
  /** El texto en palabras, y cada una en letras; lo que no es letra (comas, puntos) se queda a la vista. */
  const palabras = useMemo(() => e.t0.split(/\s+/).map((w) => [...w].map((x) => ({ x, l: letrasDe(x) }))), [e]);
  const orden = useMemo(() => [...new Set(letrasDe(e.t0))], [e]);
  const total = useMemo(() => letrasDe(e.t0).length, [e]);
  const [cual, setCual] = useState<string>(() => orden.find((x) => !e.sabidas.includes(x))!);
  /** La letra que no era: en qué señal se escribió, y cuál. */
  const [mal, setMal] = useState<{ l: string; x: string; n: number } | null>(null);
  /** La señal que se acaba de descubrir: se graba en la pared. */
  const [ola, setOla] = useState<{ l: string; n: number } | null>(null);
  const falta = (x: string) => !e.sabidas.includes(x), veces = [...letrasDe(e.t0)].filter((x) => x === cual).length;
  const plazos = useRef<number[]>([]), luego = (ms: number, f: () => void) => void plazos.current.push(window.setTimeout(f, ms));
  useEffect(() => () => (plazos.current.forEach(clearTimeout), document.querySelectorAll(".pl-mano").forEach((x) => x.remove())), []);
  useEffect(() => {
    if (!mal) return;
    const x = setTimeout(() => setMal(null), 1750);
    return () => clearTimeout(x);
  }, [mal]);

  // si ninguna de las que tocan está a la vista, la pared se desliza hasta la primera
  useEffect(() => {
    const m = pared.current!, r = m.getBoundingClientRect(), l = [...m.querySelectorAll(`[data-l="${cual}"]`)].map((x) => x.getBoundingClientRect());
    if (l.length && !l.some((x) => x.top >= r.top && x.bottom <= r.bottom)) m.scrollBy({ top: l[0].top - r.top - r.height / 3, behavior: quieto() ? "auto" : "smooth" });
  }, [cual]);

  /** Los dedos recorren la pared y graban la letra en cada sitio donde sale, uno tras otro. */
  useLayoutEffect(() => {
    const m = pared.current;
    if (!ola || !m || quieto()) return;
    const bs = [...m.querySelectorAll<HTMLElement>(`[data-l="${ola.l}"]`)], paso = Math.min(170, 1050 / bs.length), r = m.getBoundingClientRect();
    const tiempos = bs.map((_, i) => 190 + i * paso), puntos = bs.map((b): [number, number] => {
      const c = b.querySelector("b")!.getBoundingClientRect();
      return [c.left + c.width / 2, Math.max(r.top + 6, Math.min(r.bottom - 6, c.top + c.height * 0.55))];
    });
    mano(m, "dedo", puntos, { tiempos, ms: tiempos.at(-1)! + 330 });
    bs.forEach((b, i) => {
      const letra = b.querySelector("b")!, cuando = tiempos[i];
      // grabada de arriba abajo, al rojo, y se enfría en la pared
      letra.animate([
        { clipPath: "inset(-20% 100% -20% -20%)", color: "#ff6a00", textShadow: "0 0 14px #ffd36b, 0 0 5px #fff", scale: 1.5 },
        { clipPath: "inset(-20% -20% -20% -20%)", color: "#ff6a00", textShadow: "0 0 16px #ffb02e, 0 0 5px #fff", scale: 1.5, offset: 0.38 },
        { color: "#c9560a", textShadow: "0 0 7px #ffb02e", scale: 1, offset: 0.66 },
        { clipPath: "inset(-20% -20% -20% -20%)", color: "#3a1f08", textShadow: "0 0 0 transparent", scale: 1 },
      ], { duration: 820, delay: cuando, fill: "backwards", easing: "ease-out" });
      b.animate([{ background: "#ffd66b00", boxShadow: "0 0 0 0 #ffb02e00" }, { background: "#ffe9b0", boxShadow: "0 0 18px 6px #ffc85a", offset: 0.25 }, { background: "#ffd66b00", boxShadow: "0 0 0 0 #ffb02e00" }], { duration: 700, delay: cuando });
      luego(cuando, () => {
        const c = letra.getBoundingClientRect();
        if (c.bottom < r.top || c.top > r.bottom) return;
        son.graba(e.hilo + i);
        polvo(m, c.left + c.width / 2, c.bottom - 3, { n: 9, ancho: c.width, salta: 0.35, grano: 6, colores: ["#fff4dc", "#a8875c", "#d2b386"] });
        if (i % 2 === 0) temblor(b.parentElement, 2.5);
      });
    });
    if (bs.length > 3) temblor(m, 3, tiempos.at(-1)! + 40);
    // la palabra que queda completa se levanta en ola
    let k = 0;
    for (const p of m.querySelectorAll<HTMLElement>(".mn-palabra")) {
      const suyas = [...p.querySelectorAll<HTMLElement>("button")];
      if (!suyas.some((b) => b.dataset.l === ola.l) || suyas.some((b) => !b.hasAttribute("data-si"))) continue;
      const empieza = tiempos.at(-1)! + 380 + k++ * 110;
      suyas.forEach((b, j) => b.animate([{ translate: "0 0" }, { translate: "0 -8px", offset: 0.4, filter: "drop-shadow(0 0 7px #ffb02e)" }, { translate: "0 1px", offset: 0.78 }, { translate: "0 0" }], { duration: 430, delay: empieza + j * 45 }));
      luego(empieza, () => suena.luz(k + 3));
    }
  }, [ola]);

  /** El final: la escritura arde en oro, letra por letra, y suena mientras avanza. */
  useEffect(() => {
    if (!gano) return;
    const inicioArde = quieto() ? 0 : 1150;
    if (!quieto()) for (let i = 0; i < 9; i++) luego(inicioArde + i * 170, () => son.arde([0, 2, 4, 7, 9, 12, 14, 16, 19][i]));
    luego(inicioArde + 1750, () => {
      son.oro();
      const r = pared.current?.getBoundingClientRect();
      if (r) (brasas(r.left + r.width / 2, r.top + r.height * 0.75, { n: 26, ancho: r.width * 0.85 }), chispas(r.left + r.width / 2, r.top + r.height * 0.4, { n: 24, fuerza: 1.2 }));
    });
  }, [gano]);

  const pasa = (x: number, desde = cual) => {
    const l = orden.filter((y) => falta(y) || y === desde), i = l.indexOf(desde);
    setCual(l[(i + x + l.length) % l.length]);
  };
  const donde = () => pared.current?.querySelector(`[data-l="${cual}"]`);
  /** La letra que no era se escribe, y una palma la borra. */
  const borra = (x: string) => {
    setMal({ l: cual, x, n: performance.now() });
    son.graba(0);
    luego(quieto() ? 0 : 430, () => {
      // con el último error la partida ya se acabó: se ve el versículo, sin palma
      if (e.fin !== null) return;
      const m = pared.current, r = m?.getBoundingClientRect(), c = donde()?.getBoundingClientRect();
      if (!m || !r || !c || quieto()) return;
      const y = Math.max(r.top + 14, Math.min(r.bottom - 14, c.top + c.height * 0.35)), cx = c.left + c.width / 2;
      son.borra();
      mano(m, "palma", [[cx - 24, y], [cx + 20, y - 5], [cx - 14, y + 3], [cx + 26, y]], { ancho: 50, punta: [0.5, 0.45], tiempos: [110, 220, 330, 440], ms: 700 });
      luego(220, () => polvo(m, cx, y + 10, { n: 16, ancho: c.width * 1.6, salta: 0.2 }));
    });
  };
  const dice = (l: string) => {
    if (quieta || !falta(cual) || e.sabidas.includes(l)) return;
    const antes = e.puntos, fallas = e.fallas, ya = !!e.probadas[cual]?.includes(l), senal = cual;
    if (!ya && !juega({ s: e.clave[cual], l })) return;
    // la que ya se probó en esta señal vuelve a temblar, pero no se cuenta otra vez
    if (ya || e.fallas > fallas) {
      suena.no();
      borra(l);
      return di(tf("No es la {0}", l));
    }
    setMal(null);
    setOla({ l: senal, n: performance.now() });
    suena.bien(e.hilo - 1);
    vuela(`+${e.puntos - antes}`, donde(), e.hilo > 3 ? "mn-mucho" : "");
    di(tf("Sí: es la {0}", l));
    const n = orden.slice(orden.indexOf(cual)).find(falta) ?? orden.find(falta);
    if (n) setCual(n);
  };
  useEffect(() => ponPista(!acabo && falta(cual) ? () => {
    if (!juega({ p: e.clave[cual] })) return;
    setMal(null);
    setOla({ l: cual, n: performance.now() });
    suena.ayuda();
    const n = orden.find(falta);
    if (n) setCual(n);
  } : null));
  useTeclas(quieta, { letra: dice, tecla: (q) => (q === "ArrowRight" ? (pasa(1), true) : q === "ArrowLeft" ? (pasa(-1), true) : undefined) });
  /** Qué parte de la escritura ya se lee: la lámpara alumbra más. */
  const luz = [...letrasDe(e.t0)].filter((x) => !falta(x)).length / total;
  let k = 0;
  return (
    <div className="mn-pared pl" data-fin={e.fin ?? undefined} style={{ "--luz": luz } as CSSProperties}>
      <div className="mn-estado">
        {acabo ? <span /> : <p className="mn-esta" data-mal={mal ? "" : undefined} key={mal?.n ?? 0}><span><Senal n={e.clave[mal?.l ?? cual]} /></span>{mal ? tf("No es la {0}", mal.x) : veces === 1 ? t("Sale una vez") : tf("Sale {0} veces", veces)}</p>}
        <Errores van={Math.min(e.fallas, e.errores)} de={e.errores} />
      </div>
      <div className="mn-muro" ref={pared} data-fin={e.fin ?? undefined} data-largo={e.t0.length > 70 || undefined} translate="no" data-testid="pared-muro">
        <div style={{ "--paso": `${Math.round(1700 / total)}ms` } as CSSProperties}>
          {palabras.map((w, i) => (
            <span key={i} className="mn-palabra">
              {w.map(({ x, l }, j) => l ? (
                <button key={j} type="button" data-l={l} tabIndex={-1} disabled={quieta} data-va={(!acabo && l === cual) || undefined} data-si={!falta(l) || undefined} data-suya={e.suyas.includes(l) || undefined} data-falto={(acabo && falta(l)) || undefined} style={{ "--k": k++ } as CSSProperties} onClick={() => (setCual(l), setMal(null), suena.toca())} aria-label={!falta(l) || acabo ? x : tf("Señal {0}", e.clave[l] + 1)}><b>{!falta(l) || acabo ? x : ""}</b>{!acabo && mal?.l === l && falta(l) && <u key={mal.n}>{mal.x}</u>}<Senal n={e.clave[l]} /></button>
              ) : <i key={j}>{x}</i>)}
            </span>
          ))}
        </div>
      </div>
      {acabo ? <Papelito texto={e.t0} cita={e.ref} /> : <div className="mn-abajo"><Teclado lengua={lenguaDeOpciones(inicio)} pulsa={dice} quieta={quieta} como={(l) => (e.sabidas.includes(l) ? "si" : e.probadas[cual]?.includes(l) ? "no" : undefined)} /></div>}
    </div>
  );
}
