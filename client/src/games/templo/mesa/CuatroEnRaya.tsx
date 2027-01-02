/**
 * La pantalla del cuatro en raya (shared/mesa/cuatro-en-raya.ts): el tablero de madera con sus huecos, las fichas de
 * granate y de oro que caen con rebote, la ficha que asoma sobre la columna antes de soltarla, la última jugada marcada y
 * la línea de cuatro que brilla. Al ganar, las cuatro se encienden y las demás caen por debajo, como en la mesa en 3D.
 */
import { useEffect, useRef, useState } from "react";
import { COLUMNAS, FILAS, type VistaCuatro } from "@shared/mesa/cuatro-en-raya";
import type { PantallaMesaProps } from "./index";
import { mesaSonido } from "./mesa-sonido";
import { Placa, useJugadaNueva, useMiTurno } from "./vida";
import { TECLAS_FINAL, useCuentaFinal } from "./contando";
import { MARCO, pintada } from "./pintado";

/** Una ficha: rubí con su granada (el primero) u oro con su espiga. */
function Disco({ quien, fantasma = false, brilla = false }: { quien: 0 | 1; fantasma?: boolean; brilla?: boolean }) {
  return (
    <span
      className={`absolute inset-[3%] rounded-full bg-cover bg-center ${brilla ? "animate-pulse ring-4 ring-amber-200" : ""}`}
      style={{ backgroundImage: `url(${pintada(`cu-${quien}`)})`, boxShadow: brilla ? "0 0 18px rgba(253,230,138,.95)" : "0 3px 5px rgba(0,0,0,.6)", opacity: fantasma ? 0.6 : 1 }}
    />
  );
}

export function CuatroEnRayaPantalla({ vista, jugadas, jugar, ultima, ocupado, asientos, juegan, miAsiento, contar }: PantallaMesaProps<VistaCuatro, number>) {
  const [encima, setEncima] = useState<number | null>(null);
  const puedo = new Set(ocupado ? [] : jugadas);
  const linea = new Set(vista.linea ?? []);
  const { seVe, contando } = useCuentaFinal(linea.size > 0 || vista.t.every((x) => x !== null), linea.size ? 3000 : 2200, contar);
  // la última ficha: la más alta de la columna donde se jugó
  let ultimaCasilla = -1;
  if (typeof ultima?.jugada === "number") for (let f = FILAS - 1; f >= 0 && ultimaCasilla < 0; f--) if (vista.t[f * COLUMNAS + ultima.jugada] !== null) ultimaCasilla = f * COLUMNAS + ultima.jugada;
  const mio = (miAsiento ?? 0) as 0 | 1;
  const alto = 0.62; // la franja de arriba, donde asoma la ficha antes de soltarla (en filas)
  // la ficha suena al llegar al fondo; la línea de cuatro, con su brillo
  useMiTurno(miAsiento !== null && juegan.includes(miAsiento));
  useJugadaNueva(ultima, () => setTimeout(() => mesaSonido.cae(), 300));
  const habiaLinea = useRef(linea.size > 0);
  useEffect(() => {
    if (linea.size && !habiaLinea.current) setTimeout(() => mesaSonido.linea(), 560);
    habiaLinea.current = linea.size > 0;
  }, [linea.size]);
  const ordenLinea = vista.linea ?? [], abre = linea.size ? 1350 : 700;

  return (
    <div className="flex flex-col items-center gap-2" data-testid="mesa-cuatro-en-raya">
      {contando && <span hidden data-contando />}
      <div className="mesa-dos">
        {([0, 1] as const).map((n) => (
          <Placa key={n} nombre={asientos[n]?.nombre ?? `Asiento ${n + 1}`} n={n} bot={!!asientos[n]?.bot} activo={juegan.includes(n)} yo={n === miAsiento}>
            <span className="relative inline-block h-7 w-7 shrink-0">
              <Disco quien={n} />
            </span>
          </Placa>
        ))}
      </div>
      <div className="relative max-w-[30rem] select-none" style={{ width: "min(100%, max(17rem, calc(100dvh - 18rem)))", aspectRatio: `${COLUMNAS} / ${FILAS + alto}` }} onMouseLeave={() => setEncima(null)}>
        <div className="absolute inset-x-[3%] top-0 grid grid-cols-7" style={{ height: `${(alto / (FILAS + alto)) * 100}%` }}>
          {Array.from({ length: COLUMNAS }, (_, c) => (
            <div key={c} className="relative">
              {encima === c && puedo.has(c) && (
                <span className="absolute inset-x-[6%] bottom-0 top-[-20%]">
                  <Disco quien={mio} fantasma />
                </span>
              )}
            </div>
          ))}
        </div>
        <div
          className="absolute inset-x-0 bottom-0 grid grid-cols-7 grid-rows-6 gap-[1.6%] rounded-3xl p-[3%]"
          style={{ top: `${(alto / (FILAS + alto)) * 100}%`, ...MARCO, overflow: seVe ? "clip" : undefined }}
        >
          {Array.from({ length: FILAS * COLUMNAS }, (_, k) => {
            const f = FILAS - 1 - Math.floor(k / COLUMNAS);
            const c = k % COLUMNAS;
            const i = f * COLUMNAS + c;
            const x = vista.t[i];
            const nueva = i === ultimaCasilla;
            return (
              <div key={i} className={`relative rounded-full ${encima === c && puedo.has(c) ? "bg-amber-100/10" : ""}`} style={{ background: "radial-gradient(circle at 50% 38%, #0d0603, #24130a 74%)", boxShadow: "inset 0 5px 8px rgba(0,0,0,.8), 0 0 0 1.5px rgba(255,214,140,.38)" }}>
                {x !== null && (
                  <span
                    key={nueva ? `n-${ultima?.n}` : "q"}
                    className="absolute inset-0"
                    style={nueva && (!linea.size || seVe) ? ({ animation: "cuatro-cae 460ms cubic-bezier(.33,1.35,.55,1)", "--caida": `${-(FILAS - f + alto) * 116}%` } as React.CSSProperties) : undefined}
                  >
                    {/* al abrirse por debajo, las demás caen en cascada: las de abajo primero */}
                    <span className="absolute inset-0" style={seVe && !linea.has(i) ? ({ animation: `mesa-sevan 620ms cubic-bezier(.55,.05,.9,.6) ${abre + c * 55 + f * 32}ms both`, "--gira": `${((i * 37) % 120) - 60}deg` } as React.CSSProperties) : undefined}>
                      <Disco quien={x} brilla={linea.has(i)} />
                    </span>
                  </span>
                )}
                {nueva && !linea.size && <span className="pointer-events-none absolute inset-[-6%] rounded-full ring-2 ring-amber-300/70" />}
                {linea.has(i) && (
                  <span
                    className="pointer-events-none absolute inset-[-20%] rounded-full"
                    style={{ background: "radial-gradient(circle, rgba(255,240,170,.9), rgba(250,200,60,.35) 45%, rgba(250,200,60,0) 70%)", animation: `mesa-destello 800ms ${520 + ordenLinea.indexOf(i) * 170}ms ease-out both` }}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </div>
        <div className="absolute inset-x-[3%] bottom-0 top-0 grid grid-cols-7">
          {Array.from({ length: COLUMNAS }, (_, c) => (
            <button
              key={c}
              type="button"
              disabled={!puedo.has(c)}
              onClick={() => jugar(c)}
              onMouseEnter={() => setEncima(c)}
              onFocus={() => setEncima(c)}
              aria-label={`Soltar la ficha en la columna ${c + 1}`}
              className={`rounded-xl ${puedo.has(c) ? "cursor-pointer hover:bg-amber-200/10" : "cursor-default"}`}
              data-testid={`mesa-columna-${c}`}
            />
          ))}
        </div>
      </div>
      <style>{"@keyframes cuatro-cae{0%{transform:translateY(var(--caida))}70%{transform:translateY(4%)}85%{transform:translateY(-3%)}100%{transform:translateY(0)}}@keyframes mesa-destello{0%{opacity:.95;transform:scale(.6)}100%{opacity:0;transform:scale(1.7)}}" + TECLAS_FINAL}</style>
    </div>
  );
}
