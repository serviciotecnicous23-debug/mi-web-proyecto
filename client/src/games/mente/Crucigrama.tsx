/** Crucigrama: fichas de marfil sobre nogal. El tablero y la cuenta están en shared/mente/crucigrama.ts; aquí, lo que se escribe. */
import { useEffect, useReducer, useRef, useState } from "react";
import { BookOpen, List, SpellCheck, X } from "lucide-react";
import { lenguaDeOpciones } from "@shared/mente/base";
import { CRUCIGRAMA, type EstadoCrucigrama } from "@shared/mente/crucigrama";
import { t, tf } from "@/idioma/contexto";
import { ORO, anillo, brasas, chispas, chispasDe } from "@/games/chispa";
import { pum, son, useLuego, vuelaFicha } from "./letras1-comun";
import { Pistero, Teclado, quieto, useLado, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-letras1.css";

export const motor = CRUCIGRAMA;
/** Donde caben todas las pistas al lado del tablero (la misma medida que en mente.css). */
const COLUMNA = "(min-width:900px) and (min-height:561px) and (orientation:landscape)";

/** Los colores de una casilla al voltearse: como estaba, y de oro. */
const ANTES = { azul: "linear-gradient(150deg,#dff0ff,#b5d9f3)", oro: "linear-gradient(150deg,#ffe9ae,#eebb55)" }, BRILLO = "linear-gradient(150deg,#fffef2,#ffdc6e)";
/** Tres vueltas distintas para la palabra buena: de canto, de lado y con un salto girando. */
const VUELTAS: [string, string][] = [["rotateX(90deg)", "rotateX(-14deg)"], ["rotateY(90deg)", "rotateY(-16deg)"], ["rotate(180deg) scale(.7)", "rotate(368deg)"]];

export default function Crucigrama({ e, inicio, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoCrucigrama>) {
  const [caja, lado] = useLado(e.w, e.h, 54), tablero = useRef<HTMLDivElement>(null), pistas = useRef<HTMLElement>(null), cierra = useRef<HTMLButtonElement>(null);
  const [, pinta] = useReducer((x: number) => x + 1, 0);
  /**
   * La palabra y la casilla en que se está, y las letras escritas que todavía no son de una palabra terminada. Va en una
   * referencia porque dos teclas seguidas llegan antes de que la pantalla se vuelva a pintar.
   */
  const ahora = useRef<{ k: number; c: number; escrito: Record<number, string> }>(null!);
  if (!ahora.current) {
    const escrito: Record<number, string> = extra?.escrito ?? {}, k = Math.max(0, e.palabras.findIndex((p) => !p.hecha));
    ahora.current = { k, c: e.palabras[k].c.find((x) => !e.fijas[x] && !escrito[x]) ?? e.palabras[k].c[0], escrito };
  }
  const { k, c } = ahora.current, p = e.palabras[k], acabo = e.fin !== null;
  /** Lo que tiembla, y las letras que se borran después. `n`: cuántas veces se había movido el cursor. */
  const [mal, setMal] = useState<{ c: number[]; quita: Record<number, string>; n: number; dura: number } | null>(null);
  const [todas, setTodas] = useState(false);
  /** La última casilla escrita: de ahí sale la ola de luz del final. */
  const luego = useLuego(), ultima = useRef(0);
  const movido = useRef(0), tocada = useRef(0);
  /** Al terminar una palabra se salta a otra un momento después, para que se vea. Quien sigue escribiendo salta ya. */
  const salto = useRef<{ id: number; a: number; l: string; en: number } | null>(null);
  const quitaSalto = () => {
    clearTimeout(salto.current?.id);
    salto.current = null;
  };
  useEffect(() => quitaSalto, []);

  const letra = (i: number) => (e.fijas[i] ? e.letras[i] : (ahora.current.escrito[i] ?? ""));
  const pon = (x: Record<number, string>) => ((ahora.current.escrito = x), guarda({ escrito: x }));
  const ve = (k: number, c: number) => {
    Object.assign(ahora.current, { k, c });
    movido.current++;
    pinta();
  };
  const elige = (i: number) => {
    quitaSalto();
    const q = e.palabras[i];
    ve(i, q.c.find((x) => !letra(x)) ?? q.c.find((x) => !e.fijas[x]) ?? q.c[0]);
  };
  /** Terminó la palabra en que se estaba: a otra que falte, empezando por las que se cruzan con ella. */
  const sigue = (l = "") => {
    const c = e.palabras[ahora.current.k].c, n = e.palabras.findIndex((q) => !q.hecha && q.c.some((y) => c.includes(y))), a = n < 0 ? e.palabras.findIndex((q) => !q.hecha) : n;
    quitaSalto();
    if (a >= 0) salto.current = { a, l, en: performance.now(), id: window.setTimeout(() => elige(a), 420) };
  };
  const pasa = (x: number) => {
    const { k } = ahora.current, l = e.palabras.flatMap((q, i) => (!q.hecha || i === k ? [i] : []));
    elige(l[(l.indexOf(k) + x + l.length) % l.length]);
    suena.toca();
  };
  const toca = (i: number) => {
    const { k, c } = ahora.current, de = e.palabras.flatMap((q, n) => (q.c.includes(i) ? [n] : [])), en = performance.now(), doble = i === c && en - tocada.current < 250;
    tocada.current = en;
    if (!de.length || doble) return;
    quitaSalto();
    // tocar la misma casilla cambia de sentido; una nueva sigue en el que se iba
    ve(i === c && de.length > 1 ? de.find((x) => x !== k)! : (de.find((x) => x === k) ?? de.find((x) => e.palabras[x].v === e.palabras[k].v && !e.palabras[x].hecha) ?? de.find((x) => !e.palabras[x].hecha) ?? de[0]), i);
    suena.toca();
  };
  const avanza = (desde: number) => {
    const { k } = ahora.current, q = e.palabras[k].c, i = q.indexOf(desde), vacia = (n: number) => !letra(n);
    ve(k, q.slice(i + 1).find(vacia) ?? q.slice(0, i).find(vacia) ?? q[Math.min(q.length - 1, i + 1)]);
  };
  const casilla = (i: number) => tablero.current?.querySelector<HTMLElement>(`[data-c="${i}"]`);
  /** La letra cae en su casilla: la ficha se aplasta un poco y suena a madera. */
  const cae = (i: number, otra = false) => {
    ultima.current = i;
    if (!otra) son.toc(i);
    if (!quieto()) requestAnimationFrame(() => {
      casilla(i)?.querySelector("b")?.animate([{ translate: "0 -70%", scale: "1.7", opacity: 0.3 }, { translate: "0 8%", scale: "1.15 .72", opacity: 1, offset: 0.55 }, { translate: "0 -6%", scale: ".95 1.08", offset: 0.78 }, { translate: "0 0", scale: "1" }], { duration: 300 });
      casilla(i)?.animate([{ scale: "1" }, { scale: "1", offset: 0.4 }, { scale: "1.1 .86", offset: 0.6 }, { scale: ".97 1.04", offset: 0.8 }, { scale: "1" }], { duration: 300 });
    });
  };
  /** Las palabras que quedaron bien: sus casillas se agachan y se dan la vuelta a oro, en ola; donde se cruzan con otra, salta una chispa. */
  const voltea = (hechas: number[], yaOro: boolean[]) => {
    const vistas = new Set<number>();
    for (const n of hechas) {
      const q = e.palabras[n], como = VUELTAS[(e.palabras.filter((x) => x.hecha).length + n) % VUELTAS.length];
      q.c.forEach((i, k) => {
        if (vistas.has(i)) return;
        vistas.add(i);
        const el = casilla(i), tarda = k * 75, de = yaOro[i] ? ANTES.oro : ANTES.azul;
        if (!quieto()) el?.animate([
          { transform: "none", background: de },
          { transform: "translateY(3px) scale(1.04,.86)", background: de, offset: 0.16 },
          { transform: `translateY(-10px) ${como[0]}`, background: de, offset: 0.42 },
          { transform: `translateY(-10px) ${como[0]}`, background: BRILLO, offset: 0.43 },
          { transform: `translateY(-7px) ${como[1]} scale(1.16)`, background: BRILLO, offset: 0.66 },
          { transform: "translateY(2px) scale(1.06,.92)", background: ANTES.oro, offset: 0.86 },
          { transform: "none", background: ANTES.oro },
        ], { duration: 560, delay: tarda, fill: "backwards", easing: "ease-in-out" });
        luego(tarda + 240, () => son.voltea(k + e.hilo - 1));
        if (e.palabras.some((z, m) => m !== n && z.c.includes(i))) luego(tarda + 420, () => {
          const r = casilla(i)?.getBoundingClientRect();
          if (r) (chispas(r.left + r.width / 2, r.top + r.height / 2, { n: 11, fuerza: 0.6 }), anillo(r.left + r.width / 2, r.top + r.height / 2, r.width * 0.95));
        });
      });
    }
    const largo = vistas.size * 75 + 380;
    luego(largo, () => {
      suena.bien(e.hilo - 1);
      pum(tablero.current, 1.022, 320);
      for (const i of vistas) chispasDe(casilla(i), { n: 3, fuerza: 0.35 });
    });
  };
  const tiembla = (c: number[], quita: number[], dura = 900) => setMal((m) => ({ c: [...new Set([...(m?.c ?? []), ...c])], quita: { ...m?.quita, ...Object.fromEntries(quita.map((i) => [i, letra(i)])) }, n: movido.current, dura }));
  /** Con la letra que se acaba de poner en `i`, ¿quedó alguna palabra? La termina, o avisa si no era. */
  const revisa = (i: number) => {
    const { k } = ahora.current, hechas: number[] = [], malas: number[] = [], yaOro = [...e.fijas];
    for (const [n, q] of e.palabras.entries()) {
      if (q.hecha || !q.c.includes(i) || q.c.some((y) => !letra(y))) continue;
      if (q.c.every((y) => letra(y) === e.letras[y])) {
        const antes = e.puntos;
        if (!juega({ i: n })) continue;
        hechas.push(n);
        vuela(`+${e.puntos - antes}`, tablero.current?.querySelector(`[data-c="${q.c[Math.floor(q.c.length / 2)]}"]`), q.l.length > 7 ? "mn-mucho" : "");
        di(tf("Bien: {0}", q.w));
      } else if (inicio.nivel === "facil") malas.push(...q.c.filter((y) => letra(y) !== e.letras[y]));
      else if (inicio.nivel === "normal" && n === k) malas.push(...q.c);
    }
    if (hechas.length) voltea(hechas, yaOro);
    // en Fácil se ve cuáles no van, y se borran; en Normal, solo que la palabra no es
    else if (malas.length) suena.no(), son.grieta(), tiembla(malas, inicio.nivel === "facil" ? malas : []);
  };
  const escribe = (l: string) => {
    if (quieta) return;
    if (salto.current) {
      // la misma letra otra vez es un toque doble, no la primera de la otra palabra
      if (l === salto.current.l && performance.now() - salto.current.en < 300) return;
      elige(salto.current.a);
    }
    // sobre una letra ya puesta: si es la misma se salta, y si no, va a la casilla que sigue vacía
    const { k, c, escrito } = ahora.current, q = e.palabras[k], aqui = !e.fijas[c] ? c : l === e.letras[c] ? undefined : [...q.c.slice(q.c.indexOf(c)), ...q.c].find((n) => !letra(n));
    if (aqui === undefined) return avanza(c);
    pon({ ...escrito, [aqui]: l });
    cae(aqui);
    avanza(aqui);
    revisa(aqui);
    if (e.fin === null && q.hecha) sigue(l);
  };
  const borra = () => {
    if (quieta || salto.current) return;
    const { k, c, escrito } = ahora.current, q = e.palabras[k].c, aqui = escrito[c] && !e.fijas[c] ? c : q.slice(0, q.indexOf(c)).reverse().find((n) => !e.fijas[n]);
    if (aqui === undefined) return;
    const x = { ...escrito };
    delete x[aqui];
    suena.borra();
    ve(k, aqui);
    pon(x);
  };
  useEffect(() => {
    ponPista(acabo ? null : () => {
      if (salto.current) elige(salto.current.a);
      else if (e.palabras[ahora.current.k].hecha) elige(e.palabras.findIndex((q) => !q.hecha));
      // la de la casilla en que se está, si le falta o no era; si no, la primera así de la palabra
      const { k, c } = ahora.current, q = e.palabras[k], falta = (i: number) => !e.fijas[i] && letra(i) !== e.letras[i], cual = falta(c) ? c : q.c.find(falta), antes = e.puntos;
      if (cual === undefined || !juega({ l: cual })) return;
      suena.ayuda();
      cae(cual, true);
      if (e.puntos > antes) vuela(`+${e.puntos - antes}`, tablero.current?.querySelector(`[data-c="${cual}"]`));
      avanza(cual);
      revisa(cual);
      if (e.fin === null && q.hecha) sigue();
    });
  });
  useTeclas(quieta || todas, {
    letra: escribe,
    borra,
    tecla(q) {
      const d = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] } as Record<string, [number, number]>)[q];
      if (d) {
        const { k, c } = ahora.current, v = e.palabras[k].v, x = (c % e.w) + d[0], y = Math.floor(c / e.w) + d[1], n = y * e.w + x;
        tocada.current = 0;
        if (v === (d[0] ? 1 : 0) && e.palabras.some((z) => z.c.includes(c) && z.v !== v)) toca(c);
        else if (x >= 0 && y >= 0 && x < e.w && y < e.h && e.letras[n]) toca(n);
        return true;
      }
      if (q === "Enter") return pasa(1), true;
    },
  });
  // quien va por el tablero con el teclado o con un lector lleva el foco a la casilla en que está
  useEffect(() => {
    if (tablero.current?.contains(document.activeElement)) tablero.current.querySelector<HTMLElement>(`[data-c="${c}"]`)?.focus({ preventScroll: true });
  }, [c]);
  // en la lista de todas, la de la palabra en que se está queda a la vista
  useEffect(() => {
    const l = pistas.current!, b = l.querySelector("[aria-current]");
    if (!b || !l.clientHeight) return;
    const r = l.getBoundingClientRect(), x = b.getBoundingClientRect();
    if (x.top < r.top + 64 || x.bottom > r.bottom - 8) l.scrollBy({ top: x.top - r.top - r.height / 2, behavior: quieto() ? "auto" : "smooth" });
  }, [k, todas]);
  const revisar = () => {
    const mias = Object.keys(ahora.current.escrito).map(Number).filter((i) => !e.fijas[i]);
    if (!mias.length) return vuela(t("Todavía no hay letras que revisar"));
    if (!juega({ r: 1 })) return;
    const malas = mias.filter((i) => letra(i) !== e.letras[i]);
    // las buenas asienten, una tras otra
    if (!quieto()) mias.filter((i) => !malas.includes(i)).forEach((i, k) => casilla(i)?.animate([{ translate: "0 0" }, { translate: "0 5px", scale: "1.05 .9" }, { translate: "0 -3px" }, { translate: "0 2px" }, { translate: "0 0" }], { duration: 460, delay: k * 35 }));
    if (!malas.length) return suena.bien(), vuela(t("Vas bien: todas van"));
    suena.no();
    son.grieta();
    tiembla(malas, malas, 1500);
    di(malas.length === 1 ? t("Una letra no va") : tf("{0} letras no van", malas.length));
  };
  // las letras que no iban se borran cuando acaba de verse cuáles eran, si nadie las ha cambiado ya
  useEffect(() => {
    if (!mal) return;
    const x = setTimeout(() => {
      const { k, escrito } = ahora.current, fuera = Object.keys(mal.quita).map(Number).filter((i) => !e.fijas[i] && escrito[i] === mal.quita[i]), aqui = fuera.find((i) => e.palabras[k].c.includes(i));
      // las que no iban se sueltan y caen
      for (const i of fuera) {
        const r = casilla(i)?.getBoundingClientRect();
        if (r) vuelaFicha(mal.quita[i], "mn-l1-caida", r, new DOMRect(r.left + ((i % 3) - 1) * 14, r.top + r.height * 2.4, r.width, r.height), { ms: 520, arco: 22, giro: i % 2 ? 70 : -70, seVa: true });
      }
      if (fuera.length) pon(Object.fromEntries(Object.entries(escrito).filter(([i]) => !fuera.includes(+i))));
      if (aqui !== undefined && movido.current === mal.n) ve(k, aqui);
      setMal(null);
    }, mal.dura);
    return () => clearTimeout(x);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mal]);
  // la hoja de todas las pistas: se cierra con Escape (antes que la pausa) y sola, si al girar ya caben al lado
  useEffect(() => {
    if (!todas) return;
    const antes = document.activeElement as HTMLElement | null, m = matchMedia(COLUMNA);
    const tecla = (ev: KeyboardEvent) => ev.key === "Escape" && (ev.stopImmediatePropagation(), setTodas(false)), gira = () => m.matches && setTodas(false);
    cierra.current?.focus();
    addEventListener("keydown", tecla, true);
    m.addEventListener("change", gira);
    return () => {
      removeEventListener("keydown", tecla, true);
      m.removeEventListener("change", gira);
      antes?.focus();
    };
  }, [todas]);

  // al completarlo, una ola de luz sale de la última casilla y después las palabras se encienden una por una
  useEffect(() => {
    if (e.fin !== 1 || quieto()) return;
    const u = ultima.current, lejos = (i: number) => Math.hypot((i % e.w) - (u % e.w), Math.floor(i / e.w) - Math.floor(u / e.w));
    const todasC = e.letras.flatMap((l, i) => (l ? [i] : [])), hondo = Math.max(...todasC.map(lejos));
    const luz = (i: number, tarda: number, alto: number) => casilla(i)?.animate([{ translate: "0 0", scale: "1", background: ANTES.oro }, { translate: `0 ${-alto}px`, scale: "1.16", background: BRILLO, boxShadow: "0 0 16px 4px #ffd66b", offset: 0.4 }, { translate: "0 1px", scale: ".97", background: ANTES.oro, offset: 0.75 }, { translate: "0 0", scale: "1", background: ANTES.oro }], { duration: 520, delay: tarda });
    const EMPIEZA = 1050;
    for (const i of todasC) luz(i, EMPIEZA + lejos(i) * 85, 9);
    for (let d = 0; d <= hondo; d += 1) luego(EMPIEZA + d * 85, () => son.voltea(Math.round((d / hondo) * 11)));
    const tras = EMPIEZA + hondo * 85 + 420, cada = Math.min(190, 1500 / e.palabras.length);
    e.palabras.forEach((q, n) => {
      q.c.forEach((i, k) => luz(i, tras + n * cada + k * 22, 5));
      luego(tras + n * cada, () => son.campana(n % 10));
    });
    luego(tras + e.palabras.length * cada + 200, () => {
      suena.bien(6);
      pum(tablero.current, 1.04, 500);
      const r = tablero.current?.getBoundingClientRect();
      if (r) for (let i = 0; i < 4; i++) brasas(r.left + r.width * (0.14 + i * 0.24), r.top + r.height, { n: 14, ancho: 60, fuerza: 1.8, colores: ORO, espera: i * 110 });
      chispasDe(tablero.current, { n: 46, fuerza: 1.2 });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e.fin]);

  const cual = (q: typeof p) => `${q.n} ${q.v ? "↓" : "→"}`, num = new Map(e.palabras.map((q) => [q.c[0], q.n]));
  const lista = (v: 0 | 1) => (
    <section><h3>{v ? "Hacia abajo" : "De lado"}</h3><ol data-no-traducir>{e.palabras.map((q, i) => q.v === v && <li key={i}><button type="button" data-si={q.hecha || undefined} aria-current={i === k || undefined} onClick={() => (elige(i), setTodas(false))}><b>{q.n}</b><span>{q.pista}{q.hecha ? <em> {q.w}</em> : <small> ({q.l.length})</small>}</span></button></li>)}</ol></section>
  );
  return (
    <div className="mn-cruci">
      <div className="mn-hueco" ref={caja}>
        <div ref={tablero} className="mn-casillas" data-fin={e.fin ?? undefined} style={{ "--lado": `${lado}px`, "--w": e.w } as React.CSSProperties} role="grid" aria-label={t("El crucigrama")} translate="no" data-testid="cruci-tablero">
          {e.letras.map((l, i) => l ? (
            <button key={i} type="button" role="gridcell" data-c={i} tabIndex={i === c ? 0 : -1} disabled={quieta && !acabo} onClick={() => toca(i)} data-va={(!acabo && p.c.includes(i)) || undefined} data-aqui={(!acabo && i === c) || undefined} data-fija={e.fijas[i] || undefined} data-mal={mal?.c.includes(i) || undefined} data-falto={(e.fin === 0 && !e.fijas[i]) || undefined} aria-label={(e.fin === 0 ? l : letra(i)) || t("vacía")}>
              {num.has(i) && <i>{num.get(i)}</i>}<b>{e.fin === 0 ? l : letra(i)}</b>
            </button>
          ) : <span key={i} aria-hidden="true" />)}
        </div>
      </div>
      <aside ref={pistas} className="mn-todas" data-abierta={todas || undefined} aria-label={t("Todas las pistas")}>
        <header><h2>Todas las pistas</h2><button type="button" ref={cierra} onClick={() => setTodas(false)} aria-label="Cerrar"><X aria-hidden="true" /></button></header>
        {lista(0)}{lista(1)}
      </aside>
      <div className="mn-abajo">
        <Pistero antes={() => pasa(-1)} sigue={() => pasa(1)} quieta={quieta} titulo={<><span translate="no">{cual(p)}</span> · {tf("{0} letras", p.l.length)}</>} pie={p.cita && <small className="mn-cita" data-no-traducir><BookOpen aria-hidden="true" /> {p.ref}</small>}><span data-no-traducir>{p.pista}</span></Pistero>
        <div className="mn-mandos">
          <button type="button" className="mn-ver-todas" onClick={() => (setTodas(true), suena.papel())} disabled={quieta}><List aria-hidden="true" /> Todas</button>
          <button type="button" onClick={() => (juega({ c: k }), suena.papel())} disabled={quieta || p.cita || p.hecha} data-testid="cruci-cita"><BookOpen aria-hidden="true" /> Cita</button>
          <button type="button" onClick={revisar} disabled={quieta} data-testid="cruci-revisar"><SpellCheck aria-hidden="true" /> Revisar</button>
        </div>
        <Teclado lengua={lenguaDeOpciones(inicio)} pulsa={escribe} borra={borra} quieta={quieta} />
      </div>
    </div>
  );
}
