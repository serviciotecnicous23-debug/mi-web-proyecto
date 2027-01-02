/**
 * La pantalla del tres en raya (shared/mesa/tres-en-raya.ts): un tablero de madera con nueve hoyos tallados (sin líneas
 * que se crucen) y dos fichas propias, la llama (el fuego) y la gota (el agua viva): nada con forma de equis, que es una
 * cruz. La ficha cae en su hoyo con su sonido, se ve la tuya asomando antes de jugar, la última jugada lleva su aro y la
 * línea ganadora se traza con luz de oro, mientras las del que perdió se deshacen.
 */
import { useEffect, useRef } from "react";
import type { VistaTres } from "@shared/mesa/tres-en-raya";
import type { PantallaMesaProps } from "./index";
import { mesaSonido } from "./mesa-sonido";
import { Placa, useJugadaNueva, useMiTurno } from "./vida";
import { TECLAS_FINAL, useCuentaFinal } from "./contando";
import { PIEDRA, pintada } from "./pintado";

const NOMBRE = ["la llama", "la gota"] as const;

/** La llama (ámbar con su fuego adentro) y la gota (zafiro con su agua). */
export function FichaTres({ quien, className = "", style }: { quien: 0 | 1; className?: string; style?: React.CSSProperties }) {
  return <img src={pintada(`tr-${quien}`)} alt="" draggable={false} className={`mesa-pieza ${className}`} style={style} />;
}

/** El centro de cada hoyo (en %), con el relleno del 5 % y la separación del 6 %. */
const CENTRO = [18, 50, 82];

export function TresEnRayaPantalla({ vista, jugadas, jugar, ultima, ocupado, asientos, juegan, miAsiento, contar }: PantallaMesaProps<VistaTres, number>) {
  const libres = new Set(ocupado ? [] : jugadas);
  const linea = vista.linea ?? [];
  const enLinea = new Set(linea);
  const { seVe, contando } = useCuentaFinal(linea.length > 0 || vista.tablero.every((x) => x !== null), linea.length ? 2200 : 1300, contar), gano = linea.length ? vista.tablero[linea[0]] : null;
  const mio = (miAsiento ?? 0) as 0 | 1;
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento));
  useJugadaNueva(ultima, () => mesaSonido.pieza());
  // la línea ganadora suena una vez, cuando aparece
  const habiaLinea = useRef(linea.length > 0);
  useEffect(() => {
    if (linea.length && !habiaLinea.current) setTimeout(() => mesaSonido.linea(), 250);
    habiaLinea.current = linea.length > 0;
  }, [linea.length]);

  const a = linea.length ? Math.min(...linea) : -1;
  const b = linea.length ? Math.max(...linea) : -1;
  const p1 = a >= 0 ? { x: CENTRO[a % 3], y: CENTRO[Math.floor(a / 3)] } : null;
  const p2 = b >= 0 ? { x: CENTRO[b % 3], y: CENTRO[Math.floor(b / 3)] } : null;
  // la línea pasa un poco más allá de las fichas de las puntas
  const ext = p1 && p2 ? { x1: p1.x - (p2.x - p1.x) * 0.12, y1: p1.y - (p2.y - p1.y) * 0.12, x2: p2.x + (p2.x - p1.x) * 0.12, y2: p2.y + (p2.y - p1.y) * 0.12 } : null;

  return (
    <div className="flex flex-col items-center gap-2.5" data-testid="mesa-tres-en-raya">
      {contando && <span hidden data-contando />}
      <div className="mesa-dos">
        {([0, 1] as const).map((n) => (
          <Placa key={n} nombre={asientos[n]?.nombre ?? `Asiento ${n + 1}`} n={n} bot={!!asientos[n]?.bot} activo={juegan.includes(n)} yo={n === miAsiento} detalle={NOMBRE[n]}>
            <FichaTres quien={n} className="h-8 w-8 shrink-0" />
          </Placa>
        ))}
      </div>
      <div
        className="relative aspect-square w-full max-w-[24rem] select-none rounded-[26px] p-[5%] shadow-[inset_0_2px_0_rgba(255,255,255,0.18),inset_0_-6px_12px_rgba(0,0,0,0.35),0_12px_26px_rgba(0,0,0,0.35)]"
        style={{ background: PIEDRA }}
      >
        <div className="relative grid h-full w-full grid-cols-3 grid-rows-3 gap-[6%]">
          {vista.tablero.map((c, i) => {
            const puedo = libres.has(i);
            const esUltima = ultima?.jugada === i && !enLinea.has(i);
            return (
              <button
                key={i}
                type="button"
                disabled={!puedo}
                onClick={() => jugar(i)}
                aria-label={c === null ? `Hoyo ${i + 1}, libre` : `Hoyo ${i + 1}: ${NOMBRE[c]}`}
                className={`group relative rounded-full transition-transform duration-150 ${puedo ? "cursor-pointer active:scale-95" : "cursor-default"}`}
                style={{
                  background: enLinea.has(i) ? "radial-gradient(circle at 50% 42%, #7a4e14, #b67c1f 70%, #e9b949)" : "radial-gradient(circle at 50% 38%, #4a2f18, #7d5730 60%, #a87f4c)",
                  boxShadow: "inset 0 5px 9px rgba(0,0,0,.65), inset 0 -2px 3px rgba(255,220,160,.12), 0 1px 0 rgba(255,235,200,.22)",
                }}
                data-testid={`mesa-celda-${i}`}
              >
                {/* (la vista previa es solo CSS: si se cambiara lo que hay bajo el dedo al pasar, el toque se perdería) */}
                {c === null && puedo && (
                  <>
                    <span className="pointer-events-none absolute left-1/2 top-1/2 h-[12%] w-[12%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-200/30 transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0" aria-hidden="true" />
                    <FichaTres quien={mio} className="pointer-events-none absolute inset-[13%] h-[74%] w-[74%] opacity-0 transition-opacity group-hover:opacity-40 group-focus-visible:opacity-40" />
                  </>
                )}
                {c !== null && (
                  <FichaTres
                    key={`${i}-${c}`}
                    quien={c}
                    className={`absolute inset-[11%] h-[78%] w-[78%] drop-shadow-[0_3px_2px_rgba(0,0,0,0.55)] ${enLinea.has(i) ? "tres-brilla" : ""}`}
                    style={enLinea.has(i) ? undefined : seVe && gano !== null && c !== gano ? { animation: `mesa-deshace 520ms ${950 + ((i * 5) % 4) * 90}ms ease-in both` } : { animation: "tres-cae 380ms cubic-bezier(.25,1.5,.45,1)" }}
                  />
                )}
                {esUltima && <span className="pointer-events-none absolute inset-[-5%] rounded-full ring-[3px] ring-amber-300/80" />}
              </button>
            );
          })}
        </div>
        {ext && (
          <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
            <line x1={ext.x1} y1={ext.y1} x2={ext.x2} y2={ext.y2} stroke="rgba(255,236,160,.55)" strokeWidth="9" strokeLinecap="round" pathLength={1} className="tres-traza" style={{ filter: "blur(2px)" }} />
            <line x1={ext.x1} y1={ext.y1} x2={ext.x2} y2={ext.y2} stroke="#ffe69a" strokeWidth="3.2" strokeLinecap="round" pathLength={1} className="tres-traza" />
          </svg>
        )}
      </div>
      <style>{`
@keyframes tres-cae { 0% { transform: scale(1.5) translateY(-14%); opacity: 0 } 60% { transform: scale(.92) translateY(2%); opacity: 1 } 100% { transform: scale(1) translateY(0) } }
@keyframes tres-traza { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
.tres-traza { stroke-dasharray: 1; stroke-dashoffset: 0; animation: tres-traza .55s .15s ease-out backwards; }
@keyframes tres-brilla { 0%, 100% { filter: drop-shadow(0 0 3px rgba(255,230,140,.6)) } 50% { filter: drop-shadow(0 0 10px rgba(255,230,140,1)) } }
.tres-brilla { animation: tres-brilla 1.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .tres-traza, .tres-brilla { animation: none } }
${TECLAS_FINAL}`}</style>
    </div>
  );
}
