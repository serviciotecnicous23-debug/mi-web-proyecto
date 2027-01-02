/** Doce piedras del Jordán: de una palabra a otra, cambiando una letra cada vez. Las reglas están en shared/mente/piedras.ts. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Undo2 } from "lucide-react";
import { DOCE, PIEDRAS, enQueVa, lejosDe, rioDe, type EstadoPiedras } from "@shared/mente/piedras";
import { t, tf } from "@/idioma/contexto";
import { brasas, chispas } from "@/games/chispa";
import { copia, lanza } from "./mueve";
import { Teclado, quieto, useTeclas } from "./piezas";
import { suena } from "./sonido";
import { gotas, ondas, polvo, son, temblor } from "./letras2-efectos";
import type { PropsDeMente } from "./tipos";
import "./mente-2.css";
import "./mente-letras2.css";

export const motor = PIEDRAS;
const ARTE = "/arte-juegos/v1/mente/";
/** El memorial: cinco abajo, cuatro encima y tres arriba, cada una en su hueco (del centro, en anchos de piedra). */
const MONTON = [[5, 0], [4, 1], [3, 2]].flatMap(([n, fila]) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * 0.86, fila * 0.54] as const));

/** Las doce piedras caen en la orilla de una en una, con su golpe y su polvo. */
function Memorial() {
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (quieto()) return;
    const plazos = [...(caja.current?.querySelectorAll("img") ?? [])].map((p, i) => window.setTimeout(() => {
      son.roca(i);
      const r = p.getBoundingClientRect();
      polvo(caja.current, r.left + r.width / 2, r.bottom - 6, { n: i < 5 ? 9 : 5, ancho: r.width, salta: 0.5 });
      temblor(caja.current, i === 11 ? 6 : 2.5);
    }, 250 + i * 170 + 320));
    plazos.push(window.setTimeout(() => {
      son.oro();
      const r = caja.current?.querySelector("img:last-of-type")?.getBoundingClientRect();
      if (r) (chispas(r.left + r.width / 2, r.top + r.height / 2, { n: 30, fuerza: 1.2, arriba: 0.6 }), brasas(r.left + r.width / 2, r.top, { n: 18, ancho: 180 }));
    }, 250 + 11 * 170 + 560));
    return () => plazos.forEach(clearTimeout);
  }, []);
  return (
    <div className="pd-memorial" ref={caja} aria-hidden="true">
      <i />
      <div>{MONTON.map(([x, y], i) => <img key={i} src={`${ARTE}piedra${((i * 2) % 3) + 1}.webp`} alt="" style={{ "--x": x, "--y": y, "--i": i, "--g": `${i % 2 ? 24 : -30}deg`, zIndex: i } as CSSProperties} />)}</div>
    </div>
  );
}

export default function Piedras({ e, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoPiedras>) {
  /** El paso recién cruzado se queda un momento a la vista. */
  const [vista, setVista] = useState<number | null>(null), [i, setI] = useState<number | null>(null), [mal, setMal] = useState<{ w: string; dice: string } | null>(null);
  const acabo = e.fin !== null, k = Math.min(vista ?? e.k, e.cruces.length - 1), c = e.cruces[k], va = enQueVa(c), r = rioDe(e.l), parada = quieta || vista !== null, camino = useRef<HTMLOListElement>(null), letras = useRef<HTMLDivElement>(null);
  const bien = (x: string) => r.w.get(x) ?? x;
  /** Al terminar los tres cruces, primero se ve el último camino y después se levanta el memorial. */
  const [monton, setMonton] = useState(false), gano = e.fin === 1;
  /** La piedra que acaba de salir de las letras hacia el río. */
  const [sale, setSale] = useState<{ de: DOMRect; n: number } | null>(null);
  const vistaDesde = useRef(0), plazos = useRef<number[]>([]), luego = (ms: number, f: () => void) => void plazos.current.push(window.setTimeout(f, ms));
  useEffect(() => () => plazos.current.forEach(clearTimeout), []);
  useEffect(() => {
    if (vista === null || acabo) return;
    vistaDesde.current = performance.now();
    const x = setTimeout(() => setVista(null), quieto() ? 900 : 2300);
    return () => clearTimeout(x);
  }, [vista, acabo]);
  useEffect(() => {
    if (!gano) return;
    if (quieto()) return setMonton(true);
    const x = setTimeout(() => setMonton(true), 1500);
    return () => clearTimeout(x);
  }, [gano]);
  useEffect(() => {
    if (!mal) return;
    const x = setTimeout(() => setMal(null), 1900);
    return () => clearTimeout(x);
  }, [mal]);
  // entre llaves: en los navegadores nuevos «scrollTo» devuelve una promesa, y un efecto no puede devolver nada
  useEffect(() => {
    if (!sale) camino.current?.scrollTo({ top: 9999, behavior: quieto() ? "auto" : "smooth" });
  }, [c.pasos.length, k]);

  /** La piedra vuela de las letras al río, salpica y se queda de paso; si con ella se cruzó, el camino entero salta en ola. */
  useLayoutEffect(() => {
    const ol = camino.current;
    if (!sale || !ol || quieto()) return;
    ol.scrollTop = 9999;
    const pisadas = [...ol.querySelectorAll<HTMLElement>("li:not([data-orilla])")], li = pisadas.at(-1);
    if (!li) return;
    const ms = 430, hasta = li.getBoundingClientRect(), cruzo = e.cruces[k].hecho;
    li.animate([{ opacity: 0 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }], { duration: ms, fill: "backwards" });
    lanza(ol, `${ARTE}piedra${((pisadas.length - 1) % 3) + 1}.webp`, sale.de, hasta, { ms, arco: 90, giro: sale.n % 2 ? 340 : -320, de: 74, a: Math.min(150, hasta.width * 0.8) });
    luego(ms, () => {
      if (!li.isConnected) return;
      const a = li.getBoundingClientRect(), x = a.left + a.width / 2, y = a.top + a.height * 0.72;
      // entra pesada: se hunde, sube y se queda flotando
      li.animate([{ scale: "1.12 .78", transform: "translateY(-4px)" }, { scale: ".96 1.05", transform: "translateY(9px)", offset: 0.28 }, { scale: "1.02 .98", transform: "translateY(-3px)", offset: 0.6 }, { scale: "1", transform: "translateY(0)" }], { duration: 520, easing: "ease-out" });
      son.chapuzon();
      gotas(ol, x, y, { n: 15, fuerza: 1.05 });
      ondas(ol, x, y, { ancho: a.width * 1.15, n: 3 });
    });
    if (cruzo) {
      const todas = [...ol.querySelectorAll<HTMLElement>("li")], paso = Math.min(110, 900 / todas.length);
      todas.forEach((p, n) => {
        p.animate([{ transform: "translateY(0)", filter: "brightness(1)" }, { transform: "translateY(-14px) scale(1.07)", filter: "brightness(1.35) drop-shadow(0 0 10px #ffd66b)", offset: 0.4 }, { transform: "translateY(4px)", offset: 0.75 }, { transform: "translateY(0)", filter: "brightness(1)" }], { duration: 460, delay: ms + 330 + n * paso });
        luego(ms + 330 + n * paso + 340, () => {
          if (!p.isConnected) return;
          const a = p.getBoundingClientRect();
          suena.pasa(n);
          ondas(ol, a.left + a.width / 2, a.bottom - 8, { ancho: a.width * 0.9, n: 1 });
        });
      });
    }
  }, [sale]);

  /** La que no vale cae al río y se hunde. */
  const hunde = () => {
    const ol = camino.current, o = letras.current?.getBoundingClientRect(), u = ol?.querySelector("li:last-child")?.getBoundingClientRect(), caja = ol?.getBoundingClientRect();
    if (!ol || !o || !caja || quieto()) return;
    const x = caja.left + caja.width * 0.62, y = Math.min(caja.bottom - 36, Math.max(caja.top + 40, (u?.bottom ?? caja.top) + 46));
    lanza(ol, `${ARTE}piedra${(c.pasos.length % 3) + 1}.webp`, o, new DOMRect(x - 35, y - 29, 70, 58), { ms: 380, arco: 60, giro: 200, de: 70, a: 66, al: () => {
      son.hunde();
      gotas(ol, x, y + 8, { n: 9, fuerza: 0.8 });
      ondas(ol, x, y + 10, { ancho: 96, n: 2 });
      const capa = ol.closest(".mn")!, p = new Image();
      p.src = `${ARTE}piedra${(c.pasos.length % 3) + 1}.webp`;
      p.alt = "";
      Object.assign(p.style, { position: "fixed", left: `${x - 33}px`, top: `${y - 28}px`, width: "66px", height: "56px", objectFit: "contain", zIndex: "6", pointerEvents: "none" });
      capa.append(p);
      const a = p.animate([{ translate: "0 0", scale: "1", opacity: 1, filter: "brightness(1)" }, { translate: "-6px 14px", rotate: "-22deg", scale: ".82", opacity: 0.8, filter: "brightness(.6) blur(1px) hue-rotate(40deg)", offset: 0.4 }, { translate: "5px 40px", rotate: "18deg", scale: ".45", opacity: 0, filter: "brightness(.25) blur(3px) hue-rotate(80deg)" }], { duration: 760, easing: "ease-in", fill: "forwards" });
      a.onfinish = a.oncancel = () => p.remove();
    } });
  };
  const tras = (antes: { k: number; puntos: number }, de: DOMRect | undefined) => {
    setI(null);
    setMal(null);
    if (de) setSale({ de, n: performance.now() | 0 });
    if (e.k > antes.k) {
      setVista(antes.k);
      const hecho = e.cruces[antes.k];
      suena.bien(6);
      vuela(`+${e.puntos - antes.puntos}`, letras.current, hecho.pasos.length <= hecho.par ? "mn-mucho" : "");
      di(tf("Cruzaste en {0} piedras", hecho.pasos.length));
    } else (suena.piedra(), di(tf("Pisaste {0}", bien(enQueVa(e.cruces[e.k])))));
  };
  /** De dónde sale la piedra: de la letra que se cambió. */
  const desde = (n: number | null) => (letras.current?.children[n ?? 1] as HTMLElement | undefined)?.getBoundingClientRect();
  const cambia = (l: string) => {
    if (parada) return;
    if (i === null) return setMal({ w: va, dice: t("Primero toca la letra que quieres cambiar") }), suena.toca(), temblor(letras.current, 5);
    if (va[i] === l) return setI(null);
    const w = va.slice(0, i) + l + va.slice(i + 1), antes = { k: e.k, puntos: e.puntos }, de = desde(i);
    // la letra nueva cae en su sitio
    letras.current?.children[i]?.animate([{ translate: "0 -22px", scale: "1.15" }, { translate: "0 3px", scale: "1.06 .9", offset: 0.7 }, { translate: "0 0", scale: "1" }], { duration: 240, easing: "ease-in" });
    if (juega({ w })) return tras(antes, de);
    const dice = c.pasos.length >= DOCE ? t("Ya pusiste las doce piedras: vuelve una atrás") : w === c.a || c.pasos.includes(w) ? tf("«{0}» ya la pisaste", bien(w)) : tf("«{0}» no está en nuestra lista", w);
    setMal({ w, dice });
    suena.no();
    hunde();
    di(dice);
  };
  /** La piedra de más arriba sale del agua, chorreando. */
  const levanta = () => {
    const li = camino.current && [...camino.current.querySelectorAll<HTMLElement>("li:not([data-orilla])")].at(-1);
    if (!li || quieto()) return;
    const a = li.getBoundingClientRect(), x = a.left + a.width / 2;
    // la copia sale de la lista: se lleva puesta su piedra
    Object.assign(li.style, { background: "var(--p) center/100% 100% no-repeat", display: "grid", placeItems: "center", font: "800 18px var(--font-sans)", color: "#24303a" });
    copia(li, [{ translate: "0 0", rotate: "0deg", opacity: 1 }, { translate: "0 -30px", rotate: "-8deg", opacity: 1, offset: 0.35 }, { translate: "34px 30px", rotate: "40deg", opacity: 0 }], { duration: 520, easing: "ease-in-out" });
    gotas(camino.current, x, a.bottom - 14, { n: 8, fuerza: 0.6 });
    ondas(camino.current, x, a.bottom - 10, { ancho: a.width, n: 2 });
  };
  const vuelve = () => {
    if (parada || !c.pasos.length) return;
    levanta();
    if (!juega({ u: 1 })) return;
    setI(null);
    setMal(null);
    setSale(null);
    suena.agua();
    di(tf("Volviste a {0}", bien(enQueVa(c))));
  };
  useEffect(() => ponPista(!acabo && vista === null ? () => {
    const antes = { k: e.k, puntos: e.puntos }, van = c.pasos.length, de = desde(null);
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    if (c.pasos.length < van) (setI(null), setSale(null), setMal({ w: enQueVa(c), dice: t("Por ahí no alcanzan las piedras: volviste una atrás") }));
    else tras(antes, de);
  } : null));
  useTeclas(parada, {
    letra: cambia,
    borra: vuelve,
    tecla(q) {
      const d = q === "ArrowRight" ? 1 : q === "ArrowLeft" ? -1 : 0;
      if (d) return setI(((i ?? (d > 0 ? -1 : 0)) + d + va.length) % va.length), true;
    },
  });
  /** Si no pudo, el camino más corto que había. */
  const salida = acabo && e.fin !== 1 && !c.hecho ? corto(r, c.a, c.b) : null;
  const ve = mal && mal.w.length === va.length ? mal.w : va, piedras = salida ?? c.pasos;
  return (
    // un toque cuando ya se vio el camino pasa al siguiente, sin esperar
    <div className="mn-jordan" onPointerDown={() => vista !== null && !acabo && performance.now() - vistaDesde.current > 900 && setVista(null)}>
      <div className="mn-orilla">
        <ol className="mn-cuenta" aria-label={tf("Orilla {0} de {1}", k + 1, e.cruces.length)}>{e.cruces.map((x, n) => <li key={n} data-si={x.hecho || undefined} data-va={n === k || undefined} />)}</ol>
        <p><small>Llega a</small><span className="mn-meta" translate="no" role="img" aria-label={bien(c.b)}>{[...c.b].map((l, n) => <b key={n} data-si={ve[n] === l || undefined}>{l}</b>)}</span><small>{tf("Se puede con {0} piedras", c.par)}</small></p>
      </div>
      {monton ? <div className="mn-camino pd-memorial-caja"><Memorial /></div> : (
        <ol className="mn-camino" ref={camino} aria-label={t("Las piedras que pisaste")} data-no-traducir data-hecho={c.hecho || undefined}>
          <li data-orilla><span>{bien(c.a)}</span></li>
          {piedras.map((w, n) => <li key={`${n}-${w}`} style={{ "--p": `url(${ARTE}piedra${(n % 3) + 1}.webp)`, "--i": n } as CSSProperties} data-ultima={n === piedras.length - 1 || undefined} data-falto={!!salida || undefined}><span>{bien(w)}</span></li>)}
        </ol>
      )}
      <div className="mn-abajo">
        <div className="mn-letras" ref={letras} data-mal={(mal && mal.w !== va) || undefined} data-hecha={c.hecho || undefined} translate="no">
          {[...ve].map((l, n) => <button key={n} type="button" disabled={parada} aria-pressed={i === n} data-igual={l === c.b[n] || undefined} style={{ "--i": n } as CSSProperties} onClick={() => (setI(i === n ? null : n), suena.toca())} aria-label={tf("Letra {0}: {1}", n + 1, l)}>{l}</button>)}
        </div>
        <div className="mn-estado mn-dice"><p aria-live="polite">{mal ? mal.dice : c.hecho ? c.pasos.length <= c.par ? t("¡Directo! No se puede con menos") : tf("Cruzaste en {0} piedras", c.pasos.length) : i === null ? t("Toca la letra que quieres cambiar") : t("Ahora, la letra nueva")}</p><button type="button" onClick={vuelve} disabled={parada || !c.pasos.length} data-testid="piedras-volver"><Undo2 aria-hidden="true" /> Volver</button></div>
        <Teclado lengua={e.l} pulsa={cambia} quieta={parada} />
      </div>
    </div>
  );
}
/** El camino más corto entre dos palabras, por las corrientes. */
function corto(r: ReturnType<typeof rioDe>, a: string, b: string): string[] {
  const d = lejosDe(r, b, true), l: string[] = [];
  for (let x = a; x !== b; ) {
    const y = (r.v.get(x) ?? []).filter((z) => d.has(z)).sort((p, q) => d.get(p)! - d.get(q)!)[0];
    if (!y || l.length > DOCE) break;
    l.push((x = y));
  }
  return l;
}
