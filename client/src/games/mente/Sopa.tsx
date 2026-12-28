/** Sopa de letras: se desliza el dedo de punta a punta. Las reglas y el tablero están en shared/mente/sopa.ts. */
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { SOPA, type EstadoSopa } from "@shared/mente/sopa";
import { t, tf } from "@/idioma/contexto";
import { Papelito, Pistero, agarra, quieto, useLado, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";

export const motor = SOPA;
/** Las tintas con que se marca cada palabra. */
const TINTAS = ["#e8833a", "#3f8fc4", "#5da55a", "#c65c8e", "#c9a227", "#7d6bc4", "#2fa39a", "#d2553f", "#8a9a3b", "#5b7fd1", "#b8743a", "#a3539f", "#3d9a6c", "#cf7f9b"];
const PASOS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] as const;
/** Adónde llega el trazo: la casilla en línea recta más cerca del dedo, sin salirse del tablero. */
function hasta(e: EstadoSopa, a: number, x: number, y: number): number {
  const ax = a % e.w, ay = Math.floor(a / e.w), dx = x - ax - 0.5, dy = y - ay - 0.5;
  if (Math.hypot(dx, dy) < 0.55) return a;
  const [ux, uy] = PASOS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
  let n = Math.max(0, Math.round((dx * ux + dy * uy) / (ux * ux + uy * uy)));
  while (n && (ax + ux * n < 0 || ay + uy * n < 0 || ax + ux * n >= e.w || ay + uy * n >= e.h)) n--;
  return (ay + uy * n) * e.w + ax + ux * n;
}

export default function Sopa({ e, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoSopa>) {
  const [caja, lado] = useLado(e.w, e.h, 50, 20), tablero = useRef<HTMLDivElement>(null), dedo = useRef<{ a: number; b: number } | null>(null), cual = useRef(-1);
  const [trazo, setTrazo] = useState<{ a: number; b: number } | null>(null), [punta, setPunta] = useState<number | null>(null), [mala, setMala] = useState<{ a: number; b: number; n: number } | null>(null);
  const [mira, setMira] = useState<number | null>(null), [cursor, setCursor] = useState<number | null>(null);
  const faltan = e.palabras.filter((p) => !p.hallada).length, acabo = e.fin !== null;
  // en «Solo pistas» se ve una a la vez: la que se eligió o la primera que falta
  const k = mira !== null && !e.palabras[mira].hallada ? mira : e.palabras.findIndex((p) => !p.hallada);
  const pasa = (x: number) => {
    const l = e.palabras.flatMap((p, i) => (p.hallada ? [] : [i])), i = l.indexOf(k);
    if (l.length) setMira(l[(i + x + l.length) % l.length]);
  };
  const usa = new Set(e.palabras.flatMap((p) => (p.hallada || acabo ? p.c : [])));
  const libres = useMemo(() => {
    const de = new Set(e.palabras.flatMap((p) => p.c));
    return new Map(e.letras.flatMap((_, i) => (de.has(i) ? [] : [i])).map((c, i) => [c, i]));
  }, [e]);

  useEffect(() => {
    ponPista(faltan && e.palabras[k].ayuda < 2 ? () => (juega({ p: k }), suena.ayuda(), di(t("Mira el tablero: una letra se encendió"))) : null);
  });
  // al terminar, las letras que sobran se encienden de una en una
  useEffect(() => {
    if (e.fin !== 1 || quieto()) return;
    const n = libres.size, x = setInterval(() => suena.luz(Math.floor(Math.random() * 9)), 2400 / Math.max(12, n / 2)), y = setTimeout(() => clearInterval(x), 2500);
    return () => (clearInterval(x), clearTimeout(y));
  }, [acabo, e, libres]);

  const prueba = (a: number, b: number) => {
    setPunta(null);
    const antes = e.puntos;
    if (juega({ a, b })) {
      const p = e.palabras.find((x) => (x.c[0] === a && x.c.at(-1) === b) || (x.c[0] === b && x.c.at(-1) === a))!;
      suena.bien(e.hilo - 1);
      vuela(e.hilo > 1 && !acabo ? tf("¡Al hilo ×{0}! +{1}", e.hilo, e.puntos - antes) : `+${e.puntos - antes}`, tablero.current?.children[1 + p.c[Math.floor(p.c.length / 2)]], e.hilo > 2 ? "mn-mucho" : "");
      di(tf("Encontraste {0}", p.w));
    } else {
      suena.no();
      setMala({ a, b, n: Date.now() });
    }
  };
  const donde = (ev: PointerEvent) => {
    const r = tablero.current!.getBoundingClientRect();
    return [((ev.clientX - r.left) / r.width) * e.w, ((ev.clientY - r.top) / r.height) * e.h] as const;
  };
  // el trazo vive en `dedo`: un dedo rápido suelta antes de que la pantalla se vuelva a pintar
  const pinta = (x: { a: number; b: number } | null) => ((dedo.current = x), setTrazo(x));
  const baja = (ev: PointerEvent) => {
    if (quieta || (dedo.current && !ev.isPrimary)) return;
    const [x, y] = donde(ev), a = Math.min(e.h - 1, Math.max(0, Math.floor(y))) * e.w + Math.min(e.w - 1, Math.max(0, Math.floor(x)));
    cual.current = ev.pointerId;
    agarra(tablero.current!, ev.pointerId);
    setCursor(null);
    pinta({ a, b: a });
    suena.pasa(0);
  };
  const mueve = (ev: PointerEvent) => {
    const d = dedo.current;
    if (!d || cual.current !== ev.pointerId) return;
    const [x, y] = donde(ev), b = hasta(e, d.a, x, y);
    if (b === d.b) return;
    pinta({ a: d.a, b });
    suena.pasa(Math.max(Math.abs((b % e.w) - (d.a % e.w)), Math.abs(Math.floor(b / e.w) - Math.floor(d.a / e.w))));
  };
  const suelta = (ev: PointerEvent) => {
    // otro dedo que se levanta no suelta lo que raya este
    if (!dedo.current || cual.current !== ev.pointerId) return;
    const { a, b } = dedo.current;
    pinta(null);
    if (quieta) return;
    if (a !== b) return prueba(a, b);
    // de a toques: una punta y luego la otra
    if (punta === null || punta === a) return setPunta(punta === a ? null : a);
    const recta = hasta(e, punta, (a % e.w) + 0.5, Math.floor(a / e.w) + 0.5);
    if (recta === a) prueba(punta, a);
    else setPunta(a);
  };
  useTeclas(quieta, {
    tecla(q) {
      const d = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: e.w, ArrowUp: -e.w } as Record<string, number>)[q];
      if (d) {
        const c = cursor ?? 0, n = c + d;
        if (n >= 0 && n < e.letras.length && (Math.abs(d) > 1 || Math.floor(n / e.w) === Math.floor(c / e.w))) setCursor(cursor === null ? 0 : n);
        return true;
      }
      if ((q === "Enter" || q === " ") && cursor !== null) {
        if (punta === null || punta === cursor) setPunta(punta === cursor ? null : cursor);
        else prueba(punta, cursor);
        return true;
      }
    },
  });

  const linea = (a: number, b: number) => ({ x1: (a % e.w) + 0.5, y1: Math.floor(a / e.w) + 0.5, x2: (b % e.w) + 0.5, y2: Math.floor(b / e.w) + 0.5 });
  return (
    <div className="mn-sopa" data-modo={e.conPistas ? "pistas" : "lista"}>
      <div className="mn-lista">
        {acabo && e.fin === 1 && e.trozo ? <Papelito titulo="Las letras que sobraron dicen:" texto={e.trozo.t} cita={e.trozo.ref} /> : e.conPistas && !acabo ? (
          <>
            <Pistero antes={() => pasa(-1)} sigue={() => pasa(1)} quieta={quieta} titulo={tf("{0} letras · faltan {1}", e.palabras[k].l.length, faltan)}><span data-no-traducir>{e.palabras[k][e.nivel === "dificil" ? "dificil" : "facil"]}</span></Pistero>
            <ul className="mn-halladas" data-no-traducir>{e.palabras.map((p, i) => (p.hallada ? <li key={p.l} style={{ "--tinta": TINTAS[i] } as React.CSSProperties} data-si>{p.w}</li> : null))}</ul>
          </>
        ) : (
          <ul className="mn-palabras" aria-label={t("Palabras que buscas")} data-no-traducir>
            {e.palabras.map((p, i) => <li key={p.l}><button type="button" disabled={!!p.hallada || quieta} data-si={p.hallada || undefined} data-falto={(acabo && !p.hallada) || undefined} aria-pressed={i === mira} style={{ "--tinta": TINTAS[i] } as React.CSSProperties} onClick={() => (setMira(i === mira ? null : i), suena.toca())}>{p.w}</button></li>)}
          </ul>
        )}
      </div>
      <div className="mn-hueco" ref={caja}>
        <div ref={tablero} className="mn-hoja" data-fin={e.fin ?? undefined} style={{ "--lado": `${lado}px`, "--w": e.w, width: lado * e.w, height: lado * e.h } as React.CSSProperties} role="grid" aria-label={t("El tablero de letras")} tabIndex={0} translate="no" onPointerDown={baja} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={(ev) => cual.current === ev.pointerId && pinta(null)} data-testid="sopa-tablero">
          <svg viewBox={`0 0 ${e.w} ${e.h}`} aria-hidden="true">
            {e.palabras.map((p, i) => (p.hallada || acabo) && <line key={p.l} {...linea(p.c[0], p.c.at(-1)!)} stroke={p.hallada ? TINTAS[i] : "#8d8072"} pathLength={1} className="mn-capsula" data-falto={!p.hallada || undefined} />)}
            {mala && <line key={mala.n} {...linea(mala.a, mala.b)} className="mn-capsula mn-mala" stroke="#c0392b" onAnimationEnd={() => setMala(null)} />}
            {trazo && <line {...linea(trazo.a, trazo.b)} className="mn-capsula mn-trazo" stroke="#f2a81d" />}
          </svg>
          {e.letras.map((l, i) => {
            const pide = e.palabras.some((p) => !p.hallada && !acabo && ((p.ayuda > 0 && p.c[0] === i) || (p.ayuda > 1 && p.c.at(-1) === i)));
            return <span key={i} role="gridcell" data-usa={usa.has(i) || undefined} data-punta={punta === i || undefined} data-cursor={cursor === i || undefined} data-pide={pide || undefined} style={libres.has(i) ? ({ "--n": libres.get(i), "--de": libres.size } as React.CSSProperties) : undefined}>{l}</span>;
          })}
        </div>
      </div>
    </div>
  );
}
