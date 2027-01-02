/** Sopa de letras: se desliza el dedo de punta a punta. Las reglas y el tablero están en shared/mente/sopa.ts. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { letrasDe } from "@shared/mente/base";
import { SOPA, type EstadoSopa } from "@shared/mente/sopa";
import { t, tf } from "@/idioma/contexto";
import { ORO, anillo, chispas, chispasDe, hojas } from "@/games/chispa";
import { pum, son, useLuego, vuelaFicha } from "./letras1-comun";
import { Papelito, Pistero, agarra, quieto, useLado, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-letras1.css";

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

/** Las casillas de un trazo, de una punta a la otra. */
function celdas(w: number, a: number, b: number): number[] {
  const ax = a % w, ay = Math.floor(a / w), dx = (b % w) - ax, dy = Math.floor(b / w) - ay, n = Math.max(Math.abs(dx), Math.abs(dy));
  return Array.from({ length: n + 1 }, (_, i) => (ay + Math.round((dy * i) / (n || 1))) * w + ax + Math.round((dx * i) / (n || 1)));
}
/** Tres maneras de saltar de las letras halladas: en ola, dando la vuelta y estirándose. Cuál toca sale de cuántas van. */
const SALTOS: Keyframe[][] = [
  [{ translate: "0 0", scale: "1" }, { translate: "0 12%", scale: "1.15 .8", offset: 0.15 }, { translate: "0 -55%", scale: "1.35", offset: 0.5 }, { translate: "0 -55%", scale: "1.35", offset: 0.65 }, { translate: "0 0", scale: "1" }],
  [{ transform: "none", scale: "1" }, { transform: "rotateY(180deg) translateY(-40%)", scale: "1.35", offset: 0.4 }, { transform: "rotateY(360deg) translateY(-40%)", scale: "1.35", offset: 0.7 }, { transform: "rotateY(360deg)", scale: "1" }],
  [{ scale: "1", translate: "0 0" }, { scale: "1.4 .65", translate: "0 14%", offset: 0.2 }, { scale: ".8 1.6", translate: "0 -45%", offset: 0.5 }, { scale: "1.25 1.25", translate: "0 -35%", offset: 0.68 }, { scale: "1", translate: "0 0" }],
];

export default function Sopa({ e, juega, quieta, ponPista, vuela, di }: PropsDeMente<EstadoSopa>) {
  const [caja, lado] = useLado(e.w, e.h, 50, 20), tablero = useRef<HTMLDivElement>(null), dedo = useRef<{ a: number; b: number } | null>(null), cual = useRef(-1);
  const [trazo, setTrazo] = useState<{ a: number; b: number } | null>(null), [punta, setPunta] = useState<number | null>(null), [mala, setMala] = useState<{ a: number; b: number; n: number } | null>(null);
  const [mira, setMira] = useState<number | null>(null), [cursor, setCursor] = useState<number | null>(null);
  const faltan = e.palabras.filter((p) => !p.hallada).length, acabo = e.fin !== null;
  const luego = useLuego(), lista = useRef<HTMLDivElement>(null);
  /** La recién hallada (su cartel se tacha cuando le llegan las letras) y si ya se muestra el papel de las que sobran. */
  const [nueva, setNueva] = useState<number | null>(null), [papel, setPapel] = useState(false);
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
  // al terminar, las letras que sobran se encienden de una en una y van escribiendo el versículo en su papel
  const paso = Math.min(90, 2500 / Math.max(1, libres.size)), ESPERA = 1350;
  useEffect(() => {
    if (e.fin !== 1) return setPapel(false);
    if (quieto()) return setPapel(true);
    luego(1050, () => (setPapel(true), son.rueda()));
    for (let i = 0; i < libres.size; i += 2) luego(ESPERA + i * paso, () => son.traza(Math.round((i / libres.size) * 12)));
    luego(ESPERA + libres.size * paso + 250, () => {
      son.campana(2);
      pum(tablero.current, 1.025, 420);
      const r = tablero.current?.getBoundingClientRect();
      if (r) for (let i = 0; i < 3; i++) hojas(r.left + r.width * (0.2 + i * 0.3), r.top + 8, { n: 14, colores: [...ORO, "#fff6dc", "#e8a33a"], ancho: 140, espera: i * 160 });
      chispasDe(lista.current?.querySelector(".mn-papelito"), { n: 30 });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [e.fin]);
  const casilla = (c: number) => tablero.current?.querySelector<HTMLElement>(`[data-i="${c}"]`);
  /** La palabra hallada: sus letras saltan en ola, vuelan a su cartel de la lista y el cartel se tacha. */
  const halla = (i: number) => {
    const p = e.palabras[i], n = p.c.length, estilo = p.hallada % 3;
    setNueva(i);
    pum(tablero.current, 1.018, 300, 60);
    if (quieto()) return;
    p.c.forEach((c, k) => {
      casilla(c)?.animate(SALTOS[estilo], { duration: 520, delay: k * 45, easing: "ease-in-out" });
      luego(k * 45 + 230, () => {
        son.traza(k + 2);
        const r = casilla(c)?.getBoundingClientRect();
        if (r) chispas(r.left + r.width / 2, r.top + r.height / 2, { n: 4, fuerza: 0.35, colores: [TINTAS[i], ...ORO] });
      });
    });
    const sale = 420 + n * 20;
    luego(sale, () => {
      const cartel = lista.current?.querySelector(`[data-w="${i}"]`)?.getBoundingClientRect();
      if (!cartel) return;
      p.c.forEach((c, k) => {
        const de = casilla(c)?.getBoundingClientRect(), ancho = cartel.width / n;
        vuelaFicha(e.letras[c], "mn-l1-letra", de, new DOMRect(cartel.left + ancho * k, cartel.top, ancho, cartel.height * 0.75), { tarda: k * 30, ms: 430, arco: 40 + (k % 2) * 22, giro: estilo === 1 ? 360 : k % 2 ? 14 : -14 });
      });
    });
    luego(sale + 430 + n * 30, () => {
      const x = lista.current?.querySelector(`[data-w="${i}"]`);
      son.tacha();
      pum(x, 1.22, 380);
      chispasDe(x, { n: 16, fuerza: 0.6, colores: [TINTAS[i], ...ORO] });
      const r = x?.getBoundingClientRect();
      if (r) anillo(r.left + r.width / 2, r.top + r.height / 2, 44, TINTAS[i]);
    });
  };
  /** El trazo que no era: se quiebra en pedazos y sus letras tiemblan al volver. */
  const falla = (a: number, b: number) => {
    const n = Date.now();
    setMala({ a, b, n });
    son.grieta();
    if (!quieto()) celdas(e.w, a, b).forEach((c, k) => casilla(c)?.animate([{ translate: "0 -14%", color: "#b02a1c" }, { translate: "-3px 6%", color: "#b02a1c", offset: 0.2 }, { translate: "3px -2%", offset: 0.4 }, { translate: "-3px 0", offset: 0.6 }, { translate: "2px 0", offset: 0.8 }, { translate: "0 0" }], { duration: 520, delay: k * 22 }));
    luego(800, () => setMala((m) => (m?.n === n ? null : m)));
  };

  const prueba = (a: number, b: number) => {
    setPunta(null);
    const antes = e.puntos;
    if (juega({ a, b })) {
      const p = e.palabras.find((x) => (x.c[0] === a && x.c.at(-1) === b) || (x.c[0] === b && x.c.at(-1) === a))!;
      suena.bien(e.hilo - 1);
      halla(e.palabras.indexOf(p));
      vuela(e.hilo > 1 && !acabo ? tf("¡Al hilo ×{0}! +{1}", e.hilo, e.puntos - antes) : `+${e.puntos - antes}`, casilla(p.c[Math.floor(p.c.length / 2)]), e.hilo > 2 ? "mn-mucho" : "");
      di(tf("Encontraste {0}", p.w));
    } else {
      suena.no();
      falla(a, b);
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
    son.traza(0);
  };
  const mueve = (ev: PointerEvent) => {
    const d = dedo.current;
    if (!d || cual.current !== ev.pointerId) return;
    const [x, y] = donde(ev), b = hasta(e, d.a, x, y);
    if (b === d.b) return;
    pinta({ a: d.a, b });
    son.traza(celdas(e.w, d.a, b).length - 1);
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
  const tr = new Set(trazo ? celdas(e.w, trazo.a, trazo.b) : []);
  return (
    <div className="mn-sopa" data-modo={e.conPistas ? "pistas" : "lista"}>
      <div className="mn-lista" ref={lista}>
        {acabo && e.fin === 1 && e.trozo && papel ? (
          <figure className="mn-papelito mn-l1-papel" data-no-traducir>
            <figcaption>{t("Las letras que sobraron dicen:")}</figcaption>
            <p aria-label={e.trozo.t}>{e.trozo.t.split(" ").map((x, k, todas) => {
              let van = letrasDe(todas.slice(0, k).join("")).length;
              return <span key={k} aria-hidden="true">{[...x].map((l, j) => <i key={j} style={{ animationDelay: `${ESPERA - 1050 + Math.max(0, (letrasDe(l) ? van++ : van - 1)) * paso}ms` }}>{l}</i>)} </span>;
            })}</p>
            <cite style={{ animationDelay: `${ESPERA - 1050 + libres.size * paso}ms` }}>{e.trozo.ref}</cite>
          </figure>
        ) : e.conPistas && !acabo ? (
          <>
            <Pistero antes={() => pasa(-1)} sigue={() => pasa(1)} quieta={quieta} titulo={tf("{0} letras · faltan {1}", e.palabras[k].l.length, faltan)}><span data-no-traducir>{e.palabras[k][e.nivel === "dificil" ? "dificil" : "facil"]}</span></Pistero>
            <ul className="mn-halladas" data-no-traducir>{e.palabras.map((p, i) => (p.hallada ? <li key={p.l} data-w={i} style={{ "--tinta": TINTAS[i] } as CSSProperties} data-si data-nueva={nueva === i || undefined}>{p.w}</li> : null))}</ul>
          </>
        ) : (
          <ul className="mn-palabras" aria-label={t("Palabras que buscas")} data-no-traducir>
            {e.palabras.map((p, i) => <li key={p.l}><button type="button" data-w={i} data-nueva={nueva === i || undefined} disabled={!!p.hallada || quieta} data-si={p.hallada || undefined} data-falto={(acabo && !p.hallada) || undefined} aria-pressed={i === mira} style={{ "--tinta": TINTAS[i] } as CSSProperties} onClick={() => (setMira(i === mira ? null : i), suena.toca())}>{p.w}</button></li>)}
          </ul>
        )}
      </div>
      <div className="mn-hueco" ref={caja}>
        <div ref={tablero} className="mn-hoja" data-fin={e.fin ?? undefined} style={{ "--lado": `${lado}px`, "--w": e.w, "--paso": `${paso}ms`, width: lado * e.w, height: lado * e.h } as CSSProperties} role="grid" aria-label={t("El tablero de letras")} tabIndex={0} translate="no" onPointerDown={baja} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={(ev) => cual.current === ev.pointerId && pinta(null)} data-testid="sopa-tablero">
          <svg viewBox={`0 0 ${e.w} ${e.h}`} aria-hidden="true">
            {e.palabras.map((p, i) => (p.hallada || acabo) && <line key={p.l} {...linea(p.c[0], p.c.at(-1)!)} stroke={p.hallada ? TINTAS[i] : "#8d8072"} pathLength={1} className="mn-capsula" data-falto={!p.hallada || undefined} />)}
            {mala && celdas(e.w, mala.a, mala.b).slice(1).map((c, k, l) => (
              <line key={`${mala.n}-${k}`} {...linea(k ? l[k - 1] : mala.a, c)} className="mn-capsula mn-l1-roto" stroke="#c0392b" style={{ "--dx": `${(((k * 53) % 7) - 3) * 0.14}px`, "--g": `${((k * 71) % 11) * 9 - 45}deg`, "--d": `${k * 28}ms` } as CSSProperties} />
            ))}
            {trazo && <line {...linea(trazo.a, trazo.b)} className="mn-capsula mn-l1-halo" stroke="#ffcf3f" />}
            {trazo && <line {...linea(trazo.a, trazo.b)} className="mn-capsula mn-trazo" stroke="#f2a81d" />}
          </svg>
          {trazo && <i className="mn-l1-punta" aria-hidden="true" style={{ left: ((trazo.b % e.w) + 0.5) * lado, top: (Math.floor(trazo.b / e.w) + 0.5) * lado }} />}
          {e.letras.map((l, i) => {
            const pide = e.palabras.some((p) => !p.hallada && !acabo && ((p.ayuda > 0 && p.c[0] === i) || (p.ayuda > 1 && p.c.at(-1) === i)));
            return <span key={i} role="gridcell" data-i={i} data-tr={tr.has(i) || undefined} data-usa={usa.has(i) || undefined} data-punta={punta === i || undefined} data-cursor={cursor === i || undefined} data-pide={pide || undefined} style={libres.has(i) ? ({ "--n": libres.get(i), "--de": libres.size } as CSSProperties) : undefined}>{l}</span>;
          })}
        </div>
      </div>
    </div>
  );
}
