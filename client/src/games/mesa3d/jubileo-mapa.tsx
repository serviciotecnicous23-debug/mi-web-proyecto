/** El mapita de la vuelta de «Jubileo»: de quién es cada lugar y dónde está cada quien. Al tocarlo se ve el tablero entero. */
import { ZoomIn, ZoomOut } from "lucide-react";
import { CASILLAS } from "@shared/mesa/jubileo-tablero";
import { esEsquina, ladoDe, trajeDe } from "./jubileo-casillas";
import type { Foto } from "./jubileo-foto";

/** El centro de una casilla en el mapa: las esquinas miden 3 y las demás, 2 (24 por lado, con el centro en 0, 0). */
function centro(c: number, hondo = 10.5): [number, number] {
  const k = c % 10, a = k === 0 ? -10.5 : -10 + k * 2;
  return ([[a, hondo], [hondo, -a], [-a, -hondo], [-hondo, a]] as const)[ladoDe(c)] as [number, number];
}
export function MapaJ({ f, colores, entero, alTocar }: { f: Foto; colores: readonly string[]; entero: boolean; alTocar: () => void }) {
  const gente = f.pos.map((c, a) => ({ a, c })).filter(({ a }) => !f.fuera[a]);
  return (
    <button type="button" className="jb-mapa" aria-pressed={entero} onClick={alTocar} data-testid="jubileo-mapa">
      <svg viewBox="-12.6 -12.6 25.2 25.2" aria-hidden="true">
        {CASILLAS.map((k, c) => {
          const [x, y] = centro(c), l = ladoDe(c), [w, h] = esEsquina(c) ? [3, 3] : l % 2 ? [3, 2] : [2, 3], d = f.dueno[c], { fuerte, claro } = trajeDe(c);
          const [bx, by, bw, bh] = l === 0 ? [x - 1, y - 1.5, 2, 1] : l === 1 ? [x - 1.5, y - 1, 1, 2] : l === 2 ? [x - 1, y + 0.5, 2, 1] : [x + 0.5, y - 1, 1, 2];
          return (
            <g key={c} opacity={f.empeno[c] ? 0.45 : 1}>
              <rect x={x - w / 2 + 0.1} y={y - h / 2 + 0.1} width={w - 0.2} height={h - 0.2} rx={0.35} fill={d !== null ? colores[d] : k.t === "tierra" ? claro : fuerte} />
              {k.t === "tierra" && <rect x={bx + 0.1} y={by + 0.1} width={bw - 0.2} height={bh - 0.2} rx={0.3} fill={fuerte} />}
              {f.casas[c] > 0 && <circle cx={x + (l === 1 ? 0.5 : l === 3 ? -0.5 : 0)} cy={y + (l === 0 ? 0.5 : l === 2 ? -0.5 : 0)} r={0.55} fill="#fff" />}
            </g>
          );
        })}
        {gente.map(({ a, c }) => {
          const juntos = gente.filter((x) => x.c === c), i = juntos.findIndex((x) => x.a === a), [x, y] = centro(c), g = (i - (juntos.length - 1) / 2) * 1.7;
          return <circle key={a} className="jb-punto" data-toca={f.turno === a || undefined} cx={x + (ladoDe(c) % 2 ? 0 : g)} cy={y + (ladoDe(c) % 2 ? g : 0)} r={1.6} fill={colores[a]} stroke="#fff" strokeWidth={0.65} />;
        })}
      </svg>
      <span>{entero ? <ZoomIn aria-hidden="true" /> : <ZoomOut aria-hidden="true" />} {entero ? "De cerca" : "Ver todo"}</span>
    </button>
  );
}
