/** Los nueve frutos: cada uno una vez por fila, por columna y por huerto. Las reglas están en shared/mente/frutos.ts. */
import { useEffect, useRef, useState } from "react";
import { Eraser, Pencil } from "lucide-react";
import { lenguaDeOpciones } from "@shared/mente/base";
import { FRUTOS, FRUTOS_JUEGO, vecinasDe, yaProbado, type EstadoFrutos } from "@shared/mente/frutos";
import { versosDe } from "@shared/mente/versos";
import { idiomaActual, t, tf } from "@/idioma/contexto";
import { Papelito, useLado, useTeclas } from "./piezas";
import { suena } from "./sonido";
import type { PropsDeMente } from "./tipos";

export const motor = FRUTOS_JUEGO;
const arte = (f: number) => `/arte-juegos/v1/mente/fruto-${FRUTOS[f].id}.webp`;
/** «Paz» y «Fe» también son nombres de persona, y el traductor no toca los nombres: esos dos van escritos aquí. */
const PROPIOS: Record<string, Record<string, string>> = { paz: { en: "Peace", pt: "Paz", fr: "Paix", it: "Pace", de: "Friede", ht: "Lapè" }, fe: { en: "Faith", pt: "Fé", fr: "Foi", it: "Fede", de: "Glaube", ht: "Lafwa" } };
const entero = (f: number) => PROPIOS[FRUTOS[f].id]?.[idiomaActual().codigo] ?? t(FRUTOS[f].nombre);
/** El nombre, con el lugar por donde se parte si no cabe (en las siete lenguas). */
const nombre = (f: number) => entero(f).replace(/(dumbre|suffering|midade|nidade?|ran[cç][ae]|ranza|planza|ness|keit|herrschung|nimità|nité)$/, "\u00AD$1");

export default function Frutos({ e, inicio, juega, quieta, extra, guarda, ponPista, vuela, di }: PropsDeMente<EstadoFrutos>) {
  const [caja, lado] = useLado(e.n, e.n, 62, 18), tablero = useRef<HTMLDivElement>(null), acabo = e.fin !== null;
  /** Lo apuntado con el lápiz en cada casilla: un bit por fruto. */
  const notas: Record<number, number> = extra?.notas ?? {};
  const [c, setC] = useState<number | null>(null), [lapiz, setLapiz] = useState(false), [mal, setMal] = useState<{ c: number; v: number } | null>(null), [verso, setVerso] = useState<number | null>(null);
  const cerca = c === null ? [] : vecinasDe(e.n, e.w, e.h)[c], mira = c === null ? 0 : e.puestas[c];
  const quedan = (v: number) => e.sol.filter((x, i) => x === v && !e.puestas[i]).length;
  useEffect(() => {
    if (!mal) return;
    const x = setTimeout(() => setMal(null), 700);
    return () => clearTimeout(x);
  }, [mal]);
  useEffect(() => {
    if (verso === null || acabo) return;
    const x = setTimeout(() => setVerso(null), 6500);
    return () => clearTimeout(x);
  }, [verso, acabo]);
  const donde = (i: number) => tablero.current?.children[i];
  // con las flechas, el foco va con la casilla
  useEffect(() => {
    if (c !== null && tablero.current?.contains(document.activeElement)) (tablero.current.children[c] as HTMLElement).focus({ preventScroll: true });
  }, [c]);
  const tras = (i: number, antes: { puntos: number; completos: number }) => {
    const y = { ...notas }, v = e.sol[i];
    delete y[i];
    for (const k of vecinasDe(e.n, e.w, e.h)[i]) if (y[k]) y[k] &= ~(1 << v);
    guarda({ notas: y });
    if (e.completos.length > antes.completos) {
      setVerso(e.cuales[v - 1]);
      suena.bien(6);
      di(tf("Completaste {0}", entero(e.cuales[v - 1])));
    } else suena.bien(Math.min(e.hilo, 5) - 1);
    if (e.puntos > antes.puntos) vuela(`+${e.puntos - antes.puntos}`, donde(i), e.completos.length > antes.completos ? "mn-mucho" : "");
  };
  const pon = (v: number) => {
    if (quieta) return;
    if (c === null || e.puestas[c]) return vuela(t("Toca primero una casilla vacía"));
    if (lapiz) {
      suena.toca();
      return guarda({ notas: { ...notas, [c]: (notas[c] ?? 0) ^ (1 << v) } });
    }
    const antes = { puntos: e.puntos, completos: e.completos.length }, fallas = e.fallas, ya = yaProbado(e, c, v);
    if (!ya && !juega({ c, v })) return;
    // el que ya se probó en esta casilla vuelve a temblar, pero no se cuenta otra vez
    if (ya || e.fallas > fallas) (suena.no(), setMal({ c, v }), di(t("Ahí no va")));
    else tras(c, antes);
  };
  const borra = () => {
    if (quieta || c === null || !notas[c]) return;
    const y = { ...notas };
    delete y[c];
    suena.borra();
    guarda({ notas: y });
  };
  useEffect(() => ponPista(!acabo ? () => {
    // en la casilla elegida; si no hay, en la primera vacía
    const i = c !== null && !e.puestas[c] ? c : e.puestas.indexOf(0), antes = { puntos: e.puntos, completos: e.completos.length };
    if (!juega({ p: i })) return;
    setC(i);
    suena.ayuda();
    tras(i, antes);
  } : null));
  useTeclas(quieta, {
    borra,
    tecla(q) {
      const d = ({ ArrowRight: 1, ArrowLeft: -1, ArrowDown: e.n, ArrowUp: -e.n } as Record<string, number>)[q];
      if (d) {
        const n = (c ?? 0) + (c === null ? 0 : d);
        if (n >= 0 && n < e.sol.length && (Math.abs(d) > 1 || Math.floor(n / e.n) === Math.floor((c ?? 0) / e.n))) setC(n);
        return true;
      }
      if (/^[1-9]$/.test(q) && +q <= e.n) return pon(+q), true;
      if (q === " ") return setLapiz(!lapiz), true;
    },
  });
  const v = verso === null || acabo ? undefined : versosDe(lenguaDeOpciones(inicio))[FRUTOS[verso].v];
  return (
    <div className="mn-frutos">
      <div className="mn-hueco" ref={caja}>
        <div ref={tablero} className="mn-huerto" role="grid" aria-label={t("El huerto")} data-fin={e.fin ?? undefined} style={{ "--lado": `${lado}px`, "--w": e.n } as React.CSSProperties} data-testid="frutos-tablero">
          {e.sol.map((x, i) => {
            const y = e.puestas[i] || (e.fin === 0 ? x : 0), cx = i % e.n, cy = Math.floor(i / e.n);
            return (
              <button key={i} type="button" role="gridcell" tabIndex={i === (c ?? 0) ? 0 : -1} disabled={quieta} onClick={() => (setC(i), suena.toca())}
                data-dada={e.dadas[i] || undefined} data-aqui={i === c || undefined} data-cerca={cerca.includes(i) || undefined} data-igual={(mira > 0 && y === mira) || undefined} data-mal={mal?.c === i || undefined} data-derecha={(cx % e.w === e.w - 1 && cx < e.n - 1) || undefined} data-abajo={(cy % e.h === e.h - 1 && cy < e.n - 1) || undefined} data-falto={(e.fin === 0 && !e.puestas[i]) || undefined}
                style={{ "--i": cx + cy } as React.CSSProperties} aria-label={tf("Fila {0}, columna {1}: {2}", cy + 1, cx + 1, y ? entero(e.cuales[y - 1]) : t("vacía"))}>
                {mal?.c === i ? <img src={arte(e.cuales[mal.v - 1])} alt="" /> : y ? <img src={arte(e.cuales[y - 1])} alt="" draggable={false} /> : notas[i] ? <span>{e.cuales.map((f, k) => <i key={f}>{(notas[i] >> (k + 1)) & 1 ? <img src={arte(f)} alt="" /> : null}</i>)}</span> : null}
              </button>
            );
          })}
        </div>
        {/* encima del tablero, para que nada se mueva debajo del dedo; en la mitad donde no se acaba de jugar */}
        {v && verso !== null && <div className="mn-dicho" data-abajo={(c !== null && c < e.sol.length / 2) || undefined} onClick={() => setVerso(null)}><Papelito titulo={entero(verso)} texto={t(v.t)} cita={t(v.ref)} /></div>}
      </div>
      <div className="mn-abajo">
        <div className="mn-mandos">
          <button type="button" aria-pressed={lapiz} onClick={() => (setLapiz(!lapiz), suena.toca())} disabled={quieta} data-testid="frutos-lapiz"><Pencil aria-hidden="true" /> Lápiz</button>
          <button type="button" onClick={borra} disabled={quieta || c === null || !notas[c]}><Eraser aria-hidden="true" /> Borrar</button>
        </div>
        <div className="mn-cesta" role="group" aria-label={t("Los frutos")}>
          {e.cuales.map((f, i) => { const n = quedan(i + 1); return <button key={f} type="button" disabled={quieta || !n} data-igual={mira === i + 1 || undefined} onClick={() => pon(i + 1)} data-testid={`fruto-${i + 1}`}><img src={arte(f)} alt="" /><b data-no-traducir>{nombre(f)}</b><i translate="no">{n}</i></button>; })}
        </div>
      </div>
    </div>
  );
}
