/** Mosaicos: con las cuentas de cada fila y cada columna se descubre un dibujo. Las reglas están en shared/mente/mosaico.ts. */
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Square, X } from "lucide-react";
import { COLORES, CUADROS } from "@shared/mente/cuadros";
import { MOSAICO, lineasDe, sigueEn, type EstadoMosaico, type Linea } from "@shared/mente/mosaico";
import { t, tf } from "@/idioma/contexto";
import { agarra, useLado, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";
import "./mente-2.css";

export const motor = MOSAICO;

export default function Mosaico({ e, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoMosaico>) {
  const lineas = useMemo(() => lineasDe(e), [e]), filas = lineas.filter((l) => !l.v), columnas = lineas.filter((l) => l.v);
  const ancho = Math.max(...filas.map((l) => l.p.reduce((a, n) => a + (n > 9 ? 16 : 8) + 6, 4))), alto = Math.max(...columnas.map((l) => l.p.length)) * 16 + 6;
  const [caja, lado] = useLado(e.w, e.h, 46, ancho + 14, alto + 14), tablero = useRef<HTMLDivElement>(null);
  const equis: number[] = extra?.equis ?? [], acabo = e.fin !== null, cuadro = CUADROS.find((q) => q.id === e.cuadro)!;
  const [pone, setPone] = useState<"llena" | "equis">("llena"), [previa, setPrevia] = useState<number[]>([]), [cursor, setCursor] = useState<number | null>(null), [luz, setLuz] = useState<Linea | null>(null), [mal, setMal] = useState<number | null>(null);
  const dedo = useRef<{ id: number; a: number; equis: boolean; van: number[] } | null>(null);
  const lista = (l: Linea) => l.c.every((i) => !e.color[i] || e.puestas[i] === 1);
  const hechas = new Set(lineas.filter(lista).flatMap((l) => l.c));
  const mira = previa.at(-1) ?? cursor;
  useEffect(() => {
    if (!luz && mal === null) return;
    const x = setTimeout(() => (setLuz(null), setMal(null)), luz ? 2600 : 700);
    return () => clearTimeout(x);
  }, [luz, mal]);

  /** Llena los cuadritos en orden, y se detiene en el primero que no era. */
  const llena = (van: number[]) => {
    const antes = lineas.filter(lista).length;
    if (van.length === 1 && equis.includes(van[0])) return suena.borra(), guarda({ equis: equis.filter((x) => x !== van[0]) });
    let puso = 0;
    for (const c of van) {
      if (e.fin !== null || e.puestas[c] || equis.includes(c)) continue;
      const fallas = e.fallas;
      if (!juega({ c })) return;
      if (e.fallas > fallas) {
        setMal(c);
        suena.no();
        vuela(t("Ahí no va"), tablero.current?.children[c]);
        return di(t("Ahí no va"));
      }
      puso++;
    }
    if (!puso) return;
    const van2 = lineas.filter(lista).length;
    if (van2 > antes) (suena.bien(Math.min(7, van2 - antes + 1)), di(tf("Completaste {0} líneas", van2 - antes)));
    else suena.letra();
  };
  const marca = (van: number[]) => {
    const quita = equis.includes(van[0]), libres = van.filter((c) => !e.puestas[c]);
    if (!libres.length) return;
    suena.toca();
    guarda({ equis: quita ? equis.filter((c) => !libres.includes(c)) : [...new Set([...equis, ...libres])] });
  };
  const celda = (ev: PointerEvent) => {
    const r = tablero.current!.getBoundingClientRect(), x = Math.floor(((ev.clientX - r.left) / r.width) * e.w), y = Math.floor(((ev.clientY - r.top) / r.height) * e.h);
    return x >= 0 && y >= 0 && x < e.w && y < e.h ? y * e.w + x : null;
  };
  /** Del primero hasta donde va el dedo, derecho por la fila o por la columna. */
  const tramo = (a: number, b: number) => {
    const dx = (b % e.w) - (a % e.w), dy = Math.floor(b / e.w) - Math.floor(a / e.w), paso = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * e.w;
    return Array.from({ length: Math.max(Math.abs(dx), Math.abs(dy)) + 1 }, (_, i) => a + i * paso);
  };
  const pinta = (van: number[]) => ((dedo.current!.van = van), setPrevia(van));
  const baja = (ev: PointerEvent) => {
    if (quieta || (dedo.current && !ev.isPrimary)) return;
    const a = celda(ev);
    if (a === null) return;
    agarra(tablero.current!, ev.pointerId);
    dedo.current = { id: ev.pointerId, a, equis: pone === "equis" || ev.button === 2, van: [] };
    setCursor(null);
    pinta([a]);
  };
  const mueve = (ev: PointerEvent) => {
    const d = dedo.current;
    if (!d || d.id !== ev.pointerId) return;
    // fuera del tablero se suelta sin poner nada
    const b = celda(ev), van = b === null ? [] : tramo(d.a, b);
    if (van.length !== d.van.length || van.at(-1) !== d.van.at(-1)) pinta(van);
  };
  const suelta = (ev: PointerEvent) => {
    const d = dedo.current;
    // otro dedo que se levanta no suelta lo que pinta este
    if (!d || d.id !== ev.pointerId) return;
    dedo.current = null;
    setPrevia([]);
    if (quieta || !d.van.length || ev.type === "pointercancel") return;
    if (d.equis) marca(d.van);
    else llena(d.van);
  };
  useEffect(() => ponPista(!acabo ? () => {
    const { linea } = sigueEn(e);
    if (!juega({ p: 1 })) return;
    suena.ayuda();
    const c = e.dadas.at(-1)!;
    if (equis.includes(c)) guarda({ equis: equis.filter((x) => x !== c) });
    setLuz(linea ?? null);
    if (linea) di(linea.v ? tf("Mira la columna {0}", linea.n + 1) : tf("Mira la fila {0}", linea.n + 1));
  } : null));
  useTeclas(quieta, {
    tecla(q) {
      const d = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: e.w, ArrowUp: -e.w } as Record<string, number>)[q];
      if (d) {
        const c = cursor ?? 0, n = cursor === null ? 0 : c + d;
        if (n < 0 || n >= e.color.length || (Math.abs(d) === 1 && cursor !== null && Math.floor(n / e.w) !== Math.floor(c / e.w))) return true;
        setCursor(n);
        di(tf("Fila {0}, columna {1}: {2}", Math.floor(n / e.w) + 1, (n % e.w) + 1, e.puestas[n] > 0 ? t("lleno") : e.puestas[n] < 0 || equis.includes(n) ? t("con equis") : t("vacío")));
        return true;
      }
      if (cursor === null) return;
      if (q === " " || q === "Enter") return llena([cursor]), true;
      if (q === "x" || q === "X") return marca([cursor]), true;
    },
  });
  const cuentas = (l: Linea) => <li key={l.n} data-hecha={lista(l) || undefined} data-va={(mira !== null && l.c.includes(mira)) || undefined} data-luz={(luz?.v === l.v && luz.n === l.n) || undefined}>{(l.p.length ? l.p : [0]).map((n, i) => <b key={i}>{n}</b>)}</li>;
  return (
    <div className="mn-mosaico" data-fin={e.fin ?? undefined}>
      <div className="mn-hueco" ref={caja}>
        <div className="mn-marco" style={{ "--lado": `${lado}px`, "--w": e.w, "--h": e.h, "--cx": `${ancho}px`, "--cy": `${alto}px` } as React.CSSProperties}>
          <span className="mn-esquina" translate="no">{acabo ? "" : `${Math.round((e.puestas.filter((x) => x > 0).length / e.color.filter(Boolean).length) * 100)}%`}</span>
          <ol className="mn-columnas" translate="no" aria-label={t("Las cuentas de las columnas")}>{columnas.map(cuentas)}</ol>
          <ol className="mn-filas" translate="no" aria-label={t("Las cuentas de las filas")}>{filas.map(cuentas)}</ol>
          <div ref={tablero} className="mn-cuadritos" role="grid" aria-label={t("El mosaico")} tabIndex={0} onPointerDown={baja} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={suelta} onContextMenu={(ev) => ev.preventDefault()} data-testid="mosaico-tablero">
            {e.color.map((x, i) => (
              <i key={i} data-si={e.puestas[i] === 1 || undefined} data-dada={e.dadas.includes(i) || undefined} data-x={e.puestas[i] < 0 ? "mal" : equis.includes(i) ? "suya" : hechas.has(i) && !e.puestas[i] ? "sola" : undefined} data-mal={mal === i || undefined}
                data-previa={previa.includes(i) || undefined} data-cursor={cursor === i || undefined} data-cruz={(mira !== null && (i % e.w === mira % e.w || Math.floor(i / e.w) === Math.floor(mira / e.w))) || undefined} data-luz={luz?.c.includes(i) || undefined}
                data-derecha={((i % e.w) % 5 === 4 && i % e.w < e.w - 1) || undefined} data-abajo={(Math.floor(i / e.w) % 5 === 4 && i < e.w * (e.h - 1)) || undefined} style={{ "--c": x ? COLORES[x] : undefined, "--i": (i % e.w) + Math.floor(i / e.w) } as React.CSSProperties} />
            ))}
          </div>
        </div>
      </div>
      <div className="mn-abajo">
        {acabo ? <p className="mn-carta mn-titulo"><b>{t(cuadro.nombre)}</b><small>{t(cuadro.ref)}</small></p> : (
          <div className="mn-mandos mn-dos" role="radiogroup" aria-label={t("Qué pones")}>
            <button type="button" role="radio" aria-checked={pone === "llena"} aria-pressed={pone === "llena"} onClick={() => (setPone("llena"), suena.toca())} disabled={quieta} data-testid="mosaico-llena"><Square fill="currentColor" aria-hidden="true" /> Llenar</button>
            <button type="button" role="radio" aria-checked={pone === "equis"} aria-pressed={pone === "equis"} onClick={() => (setPone("equis"), suena.toca())} disabled={quieta} data-testid="mosaico-equis"><X aria-hidden="true" /> Equis</button>
          </div>
        )}
      </div>
    </div>
  );
}
