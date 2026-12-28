/** Crucigrama: fichas de marfil sobre nogal. El tablero y la cuenta están en shared/mente/crucigrama.ts; aquí, lo que se escribe. */
import { useEffect, useRef, useState } from "react";
import { BookOpen, List, SpellCheck, X } from "lucide-react";
import { lenguaDeOpciones } from "@shared/mente/base";
import { CRUCIGRAMA, type EstadoCrucigrama } from "@shared/mente/crucigrama";
import { t, tf } from "@/idioma/contexto";
import { Pistero, Teclado, useLado, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";

export const motor = CRUCIGRAMA;

export default function Crucigrama({ e, inicio, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoCrucigrama>) {
  const [caja, lado] = useLado(e.w, e.h, 54), tablero = useRef<HTMLDivElement>(null), salto = useRef(0);
  /** Las letras que escribió la persona y todavía no son de una palabra terminada. */
  const escrito: Record<number, string> = extra?.escrito ?? {};
  const [k, setK] = useState(() => Math.max(0, e.palabras.findIndex((p) => !p.hecha))), [c, setC] = useState(() => e.palabras[k].c.find((x) => !e.fijas[x] && !escrito[x]) ?? e.palabras[k].c[0]);
  const [mal, setMal] = useState<{ c: number[]; n: number } | null>(null), [oro, setOro] = useState<number[]>([]), [todas, setTodas] = useState(false);
  const p = e.palabras[k], acabo = e.fin !== null;
  const letra = (i: number) => (e.fijas[i] ? e.letras[i] : (escrito[i] ?? ""));
  const pon = (x: Record<number, string>) => guarda({ escrito: x });

  const elige = (i: number, casilla?: number) => {
    clearTimeout(salto.current);
    const q = e.palabras[i];
    setK(i);
    setC(casilla ?? q.c.find((x) => !letra(x)) ?? q.c.find((x) => !e.fijas[x]) ?? q.c[0]);
  };
  const pasa = (x: number) => {
    const l = e.palabras.flatMap((q, i) => (!q.hecha || i === k ? [i] : [])), i = l.indexOf(k);
    elige(l[(i + x + l.length) % l.length]);
    suena.toca();
  };
  const toca = (i: number) => {
    clearTimeout(salto.current);
    const de = e.palabras.flatMap((q, n) => (q.c.includes(i) ? [n] : []));
    if (!de.length) return;
    // tocar la misma casilla cambia de sentido; una nueva sigue en el que se iba
    const n = i === c && de.length > 1 ? de.find((x) => x !== k)! : (de.find((x) => x === k) ?? de.find((x) => e.palabras[x].v === p.v && !e.palabras[x].hecha) ?? de.find((x) => !e.palabras[x].hecha) ?? de[0]);
    setK(n);
    setC(i);
    suena.toca();
  };
  /** Mira si con lo escrito quedó alguna palabra: la termina, o avisa si no era. */
  const revisa = (x: Record<number, string>, i: number) => {
    const val = (n: number) => (e.fijas[n] ? e.letras[n] : x[n]);
    let bien = false, malas: number[] = [];
    for (const [n, q] of e.palabras.entries()) {
      if (q.hecha || !q.c.includes(i) || q.c.some((y) => !val(y))) continue;
      if (q.c.every((y) => val(y) === e.letras[y])) {
        const antes = e.puntos;
        if (!juega({ i: n })) continue;
        bien = true;
        setOro(q.c);
        suena.bien(e.hilo - 1);
        vuela(`+${e.puntos - antes}`, tablero.current?.querySelector(`[data-c="${q.c[Math.floor(q.c.length / 2)]}"]`), q.l.length > 7 ? "mn-mucho" : "");
        di(tf("Bien: {0}", q.w));
      } else if (n === k || inicio.nivel === "facil") malas = q.c.filter((y) => !e.fijas[y] && val(y) !== e.letras[y]);
    }
    if (malas.length && !bien && inicio.nivel !== "dificil") {
      suena.no();
      setMal({ c: inicio.nivel === "facil" ? malas : p.c, n: Date.now() });
    }
    return bien;
  };
  const escribe = (l: string) => {
    if (quieta) return;
    clearTimeout(salto.current);
    // sobre una letra ya puesta: si es la misma se salta, y si no, va a la casilla que sigue vacía
    const aqui = !e.fijas[c] ? c : l === e.letras[c] ? undefined : [...p.c.slice(p.c.indexOf(c)), ...p.c].find((n) => !letra(n));
    if (aqui === undefined) return avanza(1);
    const x = { ...escrito, [aqui]: l };
    suena.letra();
    pon(x);
    if (revisa(x, aqui)) {
      if (e.fin !== null) return;
      // a la siguiente que falte, empezando por las que se cruzan con esta
      const n = e.palabras.findIndex((q) => !q.hecha && q.c.some((y) => p.c.includes(y))), m = n < 0 ? e.palabras.findIndex((q) => !q.hecha) : n;
      if (p.hecha && m >= 0) salto.current = window.setTimeout(() => elige(m), 420);
      return;
    }
    avanza(1, x, aqui);
  };
  const avanza = (d: number, x = escrito, desde = c) => {
    const i = p.c.indexOf(desde), val = (n: number) => e.fijas[n] || !!x[n];
    if (d > 0) {
      const libre = p.c.slice(i + 1).find((n) => !val(n)) ?? p.c.slice(0, i).find((n) => !val(n)) ?? p.c[Math.min(p.c.length - 1, i + 1)];
      setC(libre);
    } else setC(p.c[Math.max(0, i - 1)]);
  };
  const borra = () => {
    if (quieta) return;
    const aqui = escrito[c] && !e.fijas[c] ? c : [...p.c.slice(0, p.c.indexOf(c))].reverse().find((n) => !e.fijas[n]);
    if (aqui === undefined) return;
    const x = { ...escrito };
    delete x[aqui];
    suena.borra();
    pon(x);
    setC(aqui);
  };
  useEffect(() => {
    // la de la casilla en la que está; si ya tiene su letra, la primera que falte en la palabra
    const cual = !e.fijas[c] ? c : p.c.find((x) => !e.fijas[x]);
    ponPista(!acabo && cual !== undefined ? () => {
      const antes = e.puntos;
      if (!juega({ l: cual })) return;
      suena.ayuda();
      if (e.puntos > antes) vuela(`+${e.puntos - antes}`, tablero.current?.querySelector(`[data-c="${cual}"]`));
      if (e.fin === null) p.hecha ? elige(e.palabras.findIndex((q) => !q.hecha)) : avanza(1, escrito, cual);
    } : null);
  });
  useTeclas(quieta || todas, {
    letra: escribe,
    borra,
    tecla(q) {
      const d = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] } as Record<string, [number, number]>)[q];
      if (d) {
        const x = (c % e.w) + d[0], y = Math.floor(c / e.w) + d[1], n = y * e.w + x;
        if (p.v === (d[0] ? 1 : 0) && e.palabras.some((z) => z.c.includes(c) && z.v !== p.v)) toca(c);
        else if (x >= 0 && y >= 0 && x < e.w && y < e.h && e.letras[n]) toca(n);
        return true;
      }
      if (q === "Tab" || q === "Enter") return pasa(1), true;
    },
  });
  const revisar = () => {
    const malas = Object.entries(escrito).filter(([i, l]) => !e.fijas[+i] && l !== e.letras[+i]).map(([i]) => +i);
    if (!Object.keys(escrito).some((i) => !e.fijas[+i])) return vuela(t("Todavía no hay letras que revisar"));
    juega({ r: 1 });
    if (!malas.length) return suena.bien(), vuela(t("Vas bien: todas van"));
    suena.no();
    setMal({ c: malas, n: Date.now() });
    di(tf("{0} letras no van", malas.length));
  };
  // las letras que no iban se borran cuando acaba de verse cuáles eran (en Fácil y al revisar)
  useEffect(() => {
    if (!mal) return;
    const x = setTimeout(() => {
      const quita = mal.c.filter((i) => !e.fijas[i] && escrito[i] && escrito[i] !== e.letras[i]);
      if (inicio.nivel === "facil" && quita.length) {
        const y = { ...escrito };
        quita.forEach((i) => delete y[i]);
        pon(y);
        setC(quita[0]);
      }
      setMal(null);
    }, 900);
    return () => clearTimeout(x);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mal]);

  const cual = (q: typeof p) => `${q.n} ${q.v ? "↓" : "→"}`, num = new Map(e.palabras.map((q) => [q.c[0], q.n]));
  const lista = (v: 0 | 1) => (
    <section><h3>{v ? "Hacia abajo" : "De lado"}</h3><ol data-no-traducir>{e.palabras.map((q, i) => q.v === v && <li key={i}><button type="button" data-si={q.hecha || undefined} aria-current={i === k || undefined} onClick={() => (elige(i), setTodas(false))}><b>{q.n}</b><span>{q.pista}{q.hecha ? <em> {q.w}</em> : <small> ({q.l.length})</small>}</span></button></li>)}</ol></section>
  );
  return (
    <div className="mn-cruci">
      <div className="mn-hueco" ref={caja}>
        <div ref={tablero} className="mn-casillas" data-fin={e.fin ?? undefined} style={{ "--lado": `${lado}px`, "--w": e.w } as React.CSSProperties} role="grid" aria-label={t("El crucigrama")} translate="no" data-testid="cruci-tablero">
          {e.letras.map((l, i) => l ? (
            <button key={i} type="button" role="gridcell" data-c={i} tabIndex={i === c ? 0 : -1} disabled={quieta && !acabo} onClick={() => toca(i)} data-va={(!acabo && p.c.includes(i)) || undefined} data-aqui={(!acabo && i === c) || undefined} data-fija={e.fijas[i] || undefined} data-mal={mal?.c.includes(i) || undefined} data-oro={oro.includes(i) || undefined} data-falto={(e.fin === 0 && !e.fijas[i]) || undefined} style={oro.includes(i) ? ({ "--n": oro.indexOf(i) } as React.CSSProperties) : undefined} aria-label={letra(i) || t("vacía")}>
              {num.has(i) && <i>{num.get(i)}</i>}{e.fin === 0 ? l : letra(i)}
            </button>
          ) : <span key={i} aria-hidden="true" />)}
        </div>
      </div>
      <aside className="mn-todas" data-abierta={todas || undefined}>
        <header><h2>Todas las pistas</h2><button type="button" onClick={() => setTodas(false)} aria-label="Cerrar"><X aria-hidden="true" /></button></header>
        {lista(0)}{lista(1)}
      </aside>
      <div className="mn-abajo">
        <Pistero antes={() => pasa(-1)} sigue={() => pasa(1)} quieta={quieta} titulo={<><span translate="no">{cual(p)}</span> · {tf("{0} letras", p.l.length)}</>} pie={p.cita && <small className="mn-cita" data-no-traducir><BookOpen aria-hidden="true" /> {p.ref}</small>}><span data-no-traducir>{p.pista}</span></Pistero>
        <div className="mn-mandos">
          <button type="button" onClick={() => (setTodas(true), suena.papel())} disabled={quieta}><List aria-hidden="true" /> Todas</button>
          <button type="button" onClick={() => (juega({ c: k }), suena.papel())} disabled={quieta || p.cita || p.hecha} data-testid="cruci-cita"><BookOpen aria-hidden="true" /> Cita</button>
          <button type="button" onClick={revisar} disabled={quieta} data-testid="cruci-revisar"><SpellCheck aria-hidden="true" /> Revisar</button>
        </div>
        <Teclado lengua={lenguaDeOpciones(inicio)} pulsa={escribe} borra={borra} quieta={quieta} />
      </div>
    </div>
  );
}
