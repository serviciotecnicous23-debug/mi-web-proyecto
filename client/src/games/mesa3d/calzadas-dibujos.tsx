/**
 * Los dibujos de «Restaurador de calzadas», todos en SVG y hechos para este juego (docs/calzadas.md): las losas de cada terreno, las
 * calzadas que se unen, las casas, la casa de Dios etapa por etapa, los bienes y el símbolo de cada familia. La luz viene de arriba a
 * la izquierda. Nada lleva forma de cruz: los símbolos van en un medallón; el único asta es el del pueblo unido, con su pendón de tres puntas.
 *
 * Cada lugar mide 100 de ancho y está un poco acostado (`S`), como quien mira la mesa sentado. Arriba va el paisaje y la casa; abajo,
 * la calzada: así se ven las dos cosas.
 */
import type { ReactNode } from "react";
import { FILA } from "@shared/mesa/calzadas-mapa";

const S = 0.86, H = (100 / Math.sqrt(3)) * S, V = H / 2;
/** Lo que baja cada fila, y cuánto sobresale una losa ya descubierta. */
export const BAJA = 100 * FILA * S, GRUESO = 9;
export const ALTO_LOSA = H;
const PUNTAS: [number, number][] = [[0, -H], [50, -V], [50, V], [0, H], [-50, V], [-50, -V]];
const r1 = (n: number) => Math.round(n * 10) / 10;
/** El contorno de un lugar, con las esquinas suaves. */
export function hexa(k = 1, r = 7): string {
  const p = PUNTAS.map(([x, y]) => [x * k, y * k]);
  return `${p.map(([x, y], i) => {
    const [ax, ay] = p[(i + 5) % 6], [bx, by] = p[(i + 1) % 6], da = Math.hypot(ax - x, ay - y), db = Math.hypot(bx - x, by - y);
    return `${i ? "L" : "M"}${r1(x + ((ax - x) * r) / da)} ${r1(y + ((ay - y) * r) / da)}Q${r1(x)} ${r1(y)} ${r1(x + ((bx - x) * r) / db)} ${r1(y + ((by - y) * r) / db)}`;
  }).join("")}Z`;
}
const CARA = hexa(0.975), ORILLA = hexa(0.935, 6);

/** Los lados, en el orden de los vecinos: izquierda, derecha, los dos de arriba y los dos de abajo. `LINDE`, la raya de cada uno, donde cambia la región. */
const LINDE = [[5, 4], [1, 2], [5, 0], [0, 1], [3, 4], [2, 3]].map(([a, b]) => {
  const [x1, y1] = PUNTAS[a], [x2, y2] = PUNTAS[b], e = (p: number, q: number, t: number) => r1((p + (q - p) * t) * 0.945);
  return `M${e(x1, x2, 0.1)} ${e(y1, y2, 0.1)}L${e(x1, x2, 0.9)} ${e(y1, y2, 0.9)}`;
});
export const LADOS: [number, number][] = [[-50, 0], [50, 0], [-25, -V * 1.5], [25, -V * 1.5], [-25, V * 1.5], [25, V * 1.5]];

/** Las cuatro familias: su símbolo, su color y los dos tonos con que se dibuja. */
export const FAMILIAS = [
  { id: "espiga", nombre: "Espiga", color: "#d9960f", claro: "#ffd25e", hondo: "#8f5c04" },
  { id: "racimo", nombre: "Racimo", color: "#7d4bb3", claro: "#bd92ec", hondo: "#4b2777" },
  { id: "granada", nombre: "Granada", color: "#cf3a35", claro: "#ff8f7f", hondo: "#841a1c" },
  { id: "palmera", nombre: "Palmera", color: "#148a7c", claro: "#63d6c0", hondo: "#08544c" },
] as const;

const pares = (n: number, f: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => f(i));
/** El símbolo de la familia, dentro de una caja de 24. Se pinta del color de la letra; `hueco`, lo que va calado. */
export function Simbolo({ a, hueco = FAMILIAS[a].hondo }: { a: number; hueco?: string }) {
  switch (FAMILIAS[a].id) {
    case "espiga":
      return (
        <g fill="currentColor">
          <path d="M11.2 22.5V8h1.6v14.5z" />
          <ellipse cx="12" cy="4.6" rx="2" ry="3.6" />
          {[7.4, 11.6, 15.8].map((y) => <g key={y}><ellipse cx="8.1" cy={y} rx="1.9" ry="3.7" transform={`rotate(-34 8.1 ${y})`} /><ellipse cx="15.9" cy={y} rx="1.9" ry="3.7" transform={`rotate(34 15.9 ${y})`} /></g>)}
        </g>
      );
    case "racimo":
      return (
        <g fill="currentColor">
          <path d="M12 7.5C11.6 5 12.4 3 14.2 1.6l1.1 1.2C13.9 4 13.5 5.4 13.6 7.4z" />
          <path d="M12.6 5.4C9.8 1.8 6 2 3.6 3.6 5.2 7 9 8 12.6 5.4z" />
          {[[6.3, 10], [12, 9.4], [17.7, 10], [9, 14.1], [15, 14.1], [12, 18.4]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2.9" />)}
          {[[5.5, 9.1], [11.2, 8.5], [16.9, 9.1], [8.2, 13.2], [14.2, 13.2], [11.2, 17.5]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r=".8" fill={hueco} opacity=".55" />)}
        </g>
      );
    case "granada":
      return (
        <g fill="currentColor">
          <path d="M8 1.6l2.4 2.1L12 1l1.6 2.7L16 1.6l-.5 5.1h-7z" />
          <path d="M12 5.6c5.4 0 9 3.6 9 8.4 0 5-4.1 8.6-9 8.6S3 19 3 14c0-4.8 3.6-8.4 9-8.4z" />
          <path d="M12.6 9.6c3.6 1.2 4.4 6.6.9 9.9-3.4-1.6-4.3-7-.9-9.9z" fill={hueco} />
          {[[12.9, 12], [14.3, 14.3], [12.4, 15], [13.6, 17.2]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1" />)}
        </g>
      );
    default:
      return (
        <g fill="currentColor">
          <path d="M11.4 9.5c.9 4 .8 8.4-.9 13h3.3c1-4.4 1-9 .1-13z" />
          <path d="M12.3 9.4C9.6 4.6 5 4.4 1.6 7.6c3.9-.7 7.2.2 10.7 1.8z" />
          <path d="M12.3 9.4c2.7-4.8 7.3-5 10.7-1.8-3.9-.7-7.2.2-10.7 1.8z" />
          <path d="M12.3 9.6C8.4 9 4.7 11.2 3.8 15.4 6.5 12.3 9.4 11 12.3 9.6z" />
          <path d="M12.3 9.6c3.9-.6 7.6 1.6 8.5 5.8-2.7-3.1-5.6-4.4-8.5-5.8z" />
          <path d="M12.3 9.5C10.3 6.2 10.6 3.3 12.6 1c1.7 2.7 1.6 5.6-.3 8.5z" />
        </g>
      );
  }
}
/** El medallón de la familia, en el mapa (`r`, su radio). Con doble aro, una aldea. */
export function Medalla({ a, r = 11, doble }: { a: number; r?: number; doble?: boolean }) {
  const f = FAMILIAS[a], k = (r * 1.34) / 24;
  return (
    <g>
      <circle cy="1.6" r={r + 1} fill="#1a0e04" opacity=".4" />
      {doble && <circle r={r + 3} fill="#ffe09a" stroke="#8a5a14" strokeWidth=".8" />}
      <circle r={r} fill={`url(#cz-f${a})`} stroke="#fff6de" strokeWidth="1.7" />
      <g transform={`scale(${k}) translate(-12 -12)`} color="#fffaf0"><Simbolo a={a} /></g>
    </g>
  );
}

// ---------------------------------------------------------------- lo que crece y lo que quedó en cada terreno
function Cedro({ x, y, s = 1, t = 0 }: { x: number; y: number; s?: number; t?: number }) {
  const [c, m, h] = [["#7fae4c", "#4b7f38", "#2c5a2c"], ["#93ba58", "#5f9140", "#396a31"], ["#6a9d4a", "#3d7036", "#234d2a"]][t];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="2.6" cy=".4" rx="8.4" ry="2.7" fill="#16260f" opacity=".34" />
      <path d="M-1.3 0v-6h2.6v6z" fill="#6d4726" />
      {[[0, 8], [5.8, 6.6], [11.2, 5]].map(([b, a]) => (
        <g key={b} transform={`translate(0 ${-b})`}>
          <path d={`M0 -13.5L${a} -3.2Q${a * 0.5} -1.6 0 -2.2Q${-a * 0.5} -1.6 ${-a} -3.2Z`} fill={h} />
          <path d={`M0 -13.5L${a * 0.36} -2.7Q${-a * 0.2} -2 ${-a * 0.55} -2.1L${-a} -3.2Z`} fill={m} />
          <path d={`M0 -13.5L${-a * 0.3} -4.2L${-a} -3.2Z`} fill={c} />
        </g>
      ))}
    </g>
  );
}
function Encina({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="2.6" cy=".4" rx="8.6" ry="2.6" fill="#16260f" opacity=".32" />
      <path d="M-1.4 0l.4-7h2l.5 7z" fill="#6d4726" />
      <path d="M-8 -9.5c-.6-4 2.4-6 4.4-5.6 1.2-4 7.4-4 8.4-.2 3.4 0 5 3.2 3.4 6-1 2.6-4.8 3-6.6 1.9-2.4 1.6-8.6 1.7-9.6-2.1z" fill="#3f7433" />
      <path d="M-8 -9.5c-.6-4 2.4-6 4.4-5.6 1.2-4 5.8-4 6.8-1.2-3.4 0-4.2 3.8-6.8 4-2.2.2-3 2.4-4.4 2.8z" fill="#86b250" />
    </g>
  );
}
const Mata = ({ x, y, c = "#5d8a3c" }: { x: number; y: number; c?: string }) => <path d={`M${x - 3} ${y}q-.6-3-2-4M${x - 1} ${y}q0-3.6-.6-5.6M${x + 1} ${y}q.4-3 1.8-4.8`} stroke={c} strokeWidth="1.3" strokeLinecap="round" fill="none" />;
const Canto = ({ x, y, s = 1, c = "#d9cbae", h = "#9c8a6c" }: { x: number; y: number; s?: number; c?: string; h?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="1.4" cy="1.4" rx="5.4" ry="1.9" fill="#2a1a08" opacity=".3" />
    <path d="M-5 1l1.2-4.4L.6-5.4 4.6-2.8 5 1z" fill={h} />
    <path d="M-5 1l1.2-4.4L.6-5.4 1.6-1.2-1.4 1z" fill={c} />
  </g>
);
/** Un tambor de columna: lo que mide de alto y, si está cortada, el corte torcido. */
const Columna = ({ x, y, alto, rota }: { x: number; y: number; alto: number; rota?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="3" cy=".8" rx="7.6" ry="2.4" fill="#2a1a08" opacity=".32" />
    <path d="M-6 0v-2.4h12V0q-6 2.6-12 0z" fill="#b59c74" />
    <path d={rota ? `M-4.3 -2v${-alto}l2.6 2.4 2.4-3 3.6 3.4V-2q-4.3 1.8-8.6 0z` : `M-4.3 -2v${-alto}h8.6V-2q-4.3 1.8-8.6 0z`} fill="url(#cz-columna)" />
    <path d={`M-1.6 -1.4v${-alto + 4}M1.3 -1.4v${-alto + 4}`} stroke="#8f7852" strokeWidth=".7" opacity=".7" />
    {!rota && <path d={`M-6 ${-alto - 2}h12l-1.6 2.6h-8.8z`} fill="#f2e4c4" stroke="#a88e64" strokeWidth=".5" />}
  </g>
);
/** Un lienzo de muro caído: el contorno escalonado, las hiladas y la luz en lo alto de cada piedra. */
const Muro = ({ d, filas, luz }: { d: string; filas: string; luz: string }) => (
  <g>
    <path d={d} transform="translate(3.4 1.8)" fill="#3a2610" opacity=".34" />
    <path d={d} fill="url(#cz-muro)" />
    <path d={filas} stroke="#8d744d" strokeWidth=".9" fill="none" opacity=".85" />
    <path d={luz} stroke="#fff4d8" strokeWidth="2.2" fill="none" strokeLinecap="round" />
  </g>
);
/** Un manojo de espigas atado, de pie en `x`, `y`. */
function Gavilla({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="2" cy=".2" rx="6.6" ry="2" fill="#4a2c08" opacity=".36" />
      <path d="M0-5L-5 .2M0-5L-1.8.8M0-5L1.8.8M0-5L5 .2" stroke="#b97c20" strokeWidth="1.5" strokeLinecap="round" />
      {[-30, 30, -11, 11].map((r, i) => (
        <g key={r} transform={`translate(0 -5.4) rotate(${r})`} stroke="#8a5510" strokeWidth=".55">
          <path d="M0 0V-7" stroke="#c98f2a" strokeWidth="1.2" />
          {[[-1.7, -6.6, -30], [1.7, -6.6, 30], [-1.7, -9.6, -30], [1.7, -9.6, 30], [0, -12.8, 0]].map(([gx, gy, t]) => <ellipse key={`${gx}${gy}`} cx={gx} cy={gy} rx="1.45" ry="2.35" transform={`rotate(${t} ${gx} ${gy})`} fill={i < 2 ? "#eab03c" : "#ffdc74"} />)}
        </g>
      ))}
      <path d="M-2.7-7.4q2.7 1.5 5.4 0v2.7q-2.7 1.5-5.4 0z" fill="#b5462c" stroke="#7a2a18" strokeWidth=".5" />
    </g>
  );
}
/** Las hileras del campo: cada una tapa los pies de la de atrás. */
const Hilera = ({ y, de, a, c }: { y: number; de: number; a: number; c: string }) => (
  <g>
    <path d={`M${de} ${y + 1.6}Q${(de + a) / 2} ${y + 6} ${a} ${y + 1.6}`} stroke="#8a5a16" strokeWidth="4" fill="none" opacity=".36" strokeLinecap="round" />
    {pares(Math.floor((a - de) / 5.2), (i) => {
      const x = de + 2.6 + i * 5.2, b = y + 3.4 * (1 - ((x - (de + a) / 2) / ((a - de) / 2)) ** 2), t = ((i * 7) % 5) - 2;
      return (
        <g key={i} transform={`translate(${r1(x)} ${r1(b)}) rotate(${t * 3.2})`}>
          <path d="M0 1V-8" stroke="#b97c20" strokeWidth="1.2" />
          <path d="M0-16.5c2 1.7 2.6 6 0 9.8-2.6-3.8-2-8.1 0-9.8z" fill={c} />
          <path d="M-1.9-12.6l1.9 1.5 1.9-1.5M-1.9-9.9L0-8.4l1.9-1.5" stroke="#a8681a" strokeWidth=".7" fill="none" />
        </g>
      );
    })}
  </g>
);
const Flor = ({ x, y, c = "#ff7f93" }: { x: number; y: number; c?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0v4.6" stroke="#4f8a3c" strokeWidth="1.1" />
    {pares(5, (i) => <ellipse key={i} cy="-1.9" rx="1.3" ry="1.9" fill={c} transform={`rotate(${i * 72})`} />)}
    <circle r="1.1" fill="#ffe28a" />
  </g>
);

/** Con qué losa se dibuja un lugar cubierto: después de los seis terrenos (TERRENOS). Jerusalén es la que sigue. */
export const CUBIERTO = 6;
/** El suelo de cada terreno (y el polvo de lo cubierto) y lo que va en medio, que se quita al levantar una casa. Tres maneras de casi todos. */
const SUELO: ((v: number) => ReactNode)[] = [
  // monte
  (v) => (
    <>
      <path d="M-52 2Q-34-34-10-19 8-43 30-25 44-22 54-4V-60H-52z" fill="#a9c87a" opacity=".55" />
      <path d={["M-54 14Q-40-22-16-9 2-30 24-13 40-16 54 10V52H-54z", "M-54 8Q-30-30-4-11 16-24 34-9 46-8 54 12V52H-54z", "M-54 12Q-44-12-26-14-4-31 12-11 34-24 54 6V52H-54z"][v]} fill="url(#cz-loma)" />
      <path d="M-54 30Q-20 12 10 24T54 20V54H-54z" fill="#47753a" opacity=".38" />
      <Mata x={-22} y={34} c="#8fb65a" /><Mata x={26} y={30} c="#8fb65a" /><Mata x={2} y={40} c="#8fb65a" />
      {[[[-37, -3, 0.95, 1], [-26, -15, 0.8, 2], [35, -2, 1, 0], [25, -15, 0.78, 1], [-40, 14, 0.9, 0], [40, 15, 0.86, 2]], [[-34, -8, 1, 0], [-41, 9, 0.86, 1], [28, -13, 0.86, 2], [39, 0, 1, 1], [34, 17, 0.8, 0], [-22, -18, 0.72, 2]], [[-38, 2, 1.05, 2], [-25, -10, 0.84, 1], [37, 8, 1, 0], [26, -8, 0.9, 1], [-36, 19, 0.76, 1], [15, -20, 0.7, 2]]][v].map(([x, y, s, t]) => <Cedro key={x} x={x} y={y} s={s} t={t} />)}
    </>
  ),
  // ruinas
  (v) => (
    <>
      <path d="M-36 8l15-6 16 5-5 11-19 3zM-2 20l17-6 15 8-10 10-18-2zM-30 28l13-4 9 8-8 8zM22 4l15 1 5 9-14 2zM8 37l11-2 4 5-10 4z" fill="#ecdcb6" stroke="#a88d61" strokeWidth=".8" opacity=".9" />
      <path d="M-44-6q14 6 26 2M14 30l6 7M-16 12l4 8" stroke="#8f744a" strokeWidth=".9" fill="none" opacity=".6" />
      <Mata x={-40} y={22} c="#8f9a4e" /><Mata x={37} y={27} c="#8f9a4e" />
      {[<><Columna x={37} y={2} alto={17} rota /><Canto x={-41} y={7} s={1.1} /><Canto x={28} y={10} /><Canto x={-31} y={14} s={0.7} /></>,
        <><Columna x={-39} y={4} alto={22} /><Canto x={38} y={4} s={1.2} /><Canto x={29} y={11} s={0.8} /><Canto x={-28} y={12} s={0.8} /></>,
        <><Columna x={-38} y={3} alto={13} rota /><Columna x={39} y={3} alto={20} /><Canto x={-28} y={11} /><Canto x={30} y={13} s={0.7} /></>][v]}
    </>
  ),
  // campo
  (v) => (
    <>
      {[10, 18, 26, 34, 42].map((y, i) => <path key={y} d={`M-54 ${y + 2}Q${v * 12 - 12} ${y - 7} 54 ${y + 2}`} stroke={i % 2 ? "#c8902f" : "#f6dc8c"} strokeWidth="2.6" fill="none" opacity=".75" />)}
      {pares(14, (i) => <path key={i} d={`M${-41 + i * 6.3} ${14 + ((i * 11) % 24)}v-3.6`} stroke="#a8702080" strokeWidth="1.2" />)}
      <Hilera y={-27} de={-26 - v * 2} a={27} c="#f2c552" />
      {[<><Gavilla x={-38} y={8} /><Gavilla x={38} y={11} s={0.92} /></>, <><Gavilla x={39} y={6} s={1.05} /><Gavilla x={-40} y={15} s={0.86} /></>, <><Gavilla x={-37} y={3} s={0.95} /><Gavilla x={-29} y={11} s={0.8} /><Gavilla x={40} y={9} s={0.95} /></>][v]}
    </>
  ),
  // fuente
  () => (
    <>
      <path d="M-54 6Q-20-16 8-10T54-4V54H-54z" fill="#67a54a" opacity=".5" />
      <Encina x={-36} y={-6} s={1.05} /><Encina x={37} y={-9} s={0.9} />
      <path d="M-18-16l5-13 9-4 8 2 9 1 7 13z" fill="#8c7d68" /><path d="M-18-16l5-13 9-4 3 8-6 9z" fill="#c4b698" /><path d="M4-31l9 1 7 13-10 1z" fill="#73654f" />
      <ellipse cy="-4" rx="31" ry="15" fill="#254c22" opacity=".38" />
      <ellipse cy="-6" rx="29" ry="14" fill="#a8987a" /><ellipse cy="-7" rx="29" ry="14" fill="none" stroke="#efe2c4" strokeWidth="4.6" strokeDasharray="9 1.6" />
      <ellipse cy="-6.5" rx="25" ry="11.3" fill="url(#cz-agua)" />
      <path d="M-4-29q4 2 8 0l2 17q-6 3-12 0z" fill="#c9f3ff" opacity=".92" /><path d="M-1-28l-.6 17M2.4-28l1 16" stroke="#6cc4de" strokeWidth="1" />
      <ellipse cy="-10" rx="9" ry="3.2" fill="#fff" opacity=".75" />
      <path d="M-18-5q5-3 10 0M8-1q5-3 10 0M-8 1q4-2.4 8 0" stroke="#e6fbff" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <Mata x={-30} y={4} c="#3f7c33" /><Mata x={31} y={3} c="#3f7c33" /><Flor x={-39} y={12} c="#fff" /><Flor x={39} y={12} c="#ffd1e0" /><Flor x={-30} y={19} c="#ffd1e0" />
      <Mata x={-14} y={36} c="#c5e08a" /><Mata x={18} y={33} c="#c5e08a" />
    </>
  ),
  // desierto
  (v) => (
    <>
      <path d="M-54-4Q-30-30-4-16 20-34 54-12V-60H-54z" fill="#fbeac2" />
      <path d={v ? "M-54 2Q-22-26 6-8 30-22 54-2V54H-54z" : "M-54-2Q-34-20-12-10 14-32 54 0V54H-54z"} fill="url(#cz-duna)" />
      <path d={v ? "M6-8Q-4 2 12 14 30 20 54 10V-2Q30-22 6-8z" : "M14-22Q6-6 18 6 34 14 54 8V0Q30-20 14-22z"} fill="#c68d49" opacity=".42" />
      <path d="M-54 22Q-24 4 2 18T54 20V54H-54z" fill="#f4d79c" opacity=".8" /><path d="M-40 30q12-5 24 0M4 36q14-6 28-1M-20 40q8-3 16 0" stroke="#c08c4c" strokeWidth="1.2" fill="none" opacity=".7" strokeLinecap="round" />
      <Canto x={-38} y={6} s={1.2} c="#e6c594" h="#a9793f" /><Canto x={38} y={12} c="#e6c594" h="#a9793f" />
      <g stroke="#7a5a30" strokeWidth="1.5" fill="none" strokeLinecap="round"><path d="M35-4v-8m0 2l-6-6m6 4l5-7m-5 1l-2-6" /></g>
      <path d="M26-18q4-6 9-3 6-4 9 1 4 3 0 5-9 3-17 1-3-1-1-4z" fill="#8f9b52" />
    </>
  ),
  // el pueblo: su calle empedrada, entre la tierra roja
  () => (
    <>
      <path d="M-54 12Q-20-6 8 2T54 8V54H-54z" fill="#b57c52" opacity=".22" />
      <path d="M-9 4l9-3 9 3 3 9-5 5H-7l-5-5zM-26 8l11-3 2 7-10 3zM15 5l11 2-3 8-10-3zM-38 4l8-1 2 6-9 1zM30 6l8 2-2 6-8-2zM-20 22l11-2 3 6-10 3zM9 20l11 2-2 6-11-2z" fill="#f6dfc0" stroke="#a87650" strokeWidth=".8" opacity=".85" />
      <Mata x={-37} y={18} c="#9a9a4c" /><Mata x={36} y={22} c="#9a9a4c" />
    </>
  ),
  // cubierto: el polvo de tantos años (la última manera, sin la pregunta: ahí se sabe que hay un pueblo)
  (v) => (
    <>
      <g transform={`rotate(${v * 60} 0 0) scale(1 ${v ? 1 : 0.94})`}>
        {[[-26, -14, 30, 17], [20, -20, 32, 16], [30, 12, 30, 17], [-18, 20, 34, 17], [4, 2, 26, 15]].map(([x, y, a, b]) => <ellipse key={x} cx={x} cy={y} rx={a} ry={b} fill="url(#cz-niebla)" />)}
      </g>
      <path d="M-34 6q7-5 14 0M18 24q8-5 15 0M-22 29q6-4 12 0M24-10q6-4 12 0M-22-24q6-4 12 0" stroke="#fff6e0" strokeWidth="1.9" fill="none" opacity=".42" strokeLinecap="round" />
      {v < 3 && <><path d="M-7.5-9.5C-7.5-20 9-20 9-9.8 9-2.5.6-2.8.6 5M.6 12.4v.2" transform="translate(0 2)" stroke="#5f4a31" strokeWidth="5" fill="none" opacity=".26" strokeLinecap="round" /><path d="M-7.5-9.5C-7.5-20 9-20 9-9.8 9-2.5.6-2.8.6 5M.6 12.4v.2" stroke="#fff3d6" strokeWidth="4.2" fill="none" opacity=".5" strokeLinecap="round" /></>}
    </>
  ),
];
const MEDIO: ((v: number) => ReactNode)[] = [
  (v) => [[[-10, -8, 1.15, 1], [6, -14, 1, 2], [15, -3, 1.15, 0], [-18, 4, 0.95, 2], [2, 2, 1.05, 1]], [[-12, -3, 1.15, 2], [1, -13, 1.05, 1], [13, -6, 1.1, 0], [22, 3, 0.9, 1], [-1, 3, 0.95, 0]], [[-12, -14, 0.95, 0], [3, -8, 1.2, 1], [-9, 2, 1.05, 1], [14, 1, 1.05, 2], [22, -4, 0.8, 0]]][v].sort((a, b) => a[1] - b[1]).map(([x, y, s, t]) => <Cedro key={x} x={x} y={y} s={s} t={t} />),
  (v) => [
    <Muro key="a" d="M-27 4V-23h7v-7h13v8h7v8h8v8h8V4z" filas="M-27-3.5h43M-27-10.5h35M-27-17h28M-20-23.5h13M-19 4v-7.5m11 7.5v-7.5M4 4v-7.5M-14-3.5v-7M-3-3.5v-7M9-3.5v-2M-21-10.5V-17m11 6.5V-17M-15-17v-6.5" luz="M-26-23h6M-20-30H-8M-6-22H0M1-14h7M9-6h6.5" />,
    <g key="b">
      <path d="M-24 5v-17a24 22 0 0 1 24-22l2 9-8 2a14 13 0 0 0-8 11v17z" transform="translate(3.4 1.6)" fill="#3a2610" opacity=".34" />
      <path d="M-24 5v-17a24 22 0 0 1 24-22l2 9-8 2a14 13 0 0 0-8 11v17z" fill="url(#cz-muro)" /><path d="M-24-3h10M-24-11h10M-22-20l9 4M-15-28l6 8M-6-33l3 9" stroke="#8d744d" strokeWidth=".9" /><path d="M-23-12a23 21 0 0 1 22-21" stroke="#fff4d8" strokeWidth="2" fill="none" />
      <Columna x={17} y={4} alto={12} rota /><g transform="translate(7 7) rotate(-9)"><rect x="-9" y="-3.6" width="17" height="6.4" rx="3" fill="url(#cz-columna2)" /><ellipse cx="8" cy="-.4" rx="2" ry="3.2" fill="#efe0bc" stroke="#a88e64" strokeWidth=".5" /></g>
    </g>,
    <g key="c">
      <Muro d="M-25 2v-15h6v-9h9v14h5V2zM6 3v-27h7v-5h9v8h5V3z" filas="M-25-5h20M-25-12h15M6-4h21M6-11h21M6-18h21M-17 2v-7M-20-5v-7M13 3v-7M20-4v-7M12-11v-7M20-18v-7" luz="M-24-13h4.5M-18-22h7M7-24h5M14-29h7M23-21h3.5" />
      <Canto x={-2} y={4} s={0.9} />
    </g>,
  ][v],
  (v) => <><Hilera y={-15} de={-33 + v} a={33} c="#ffd968" /><Hilera y={-3} de={-28} a={29 - v} c="#ffe48a" /></>,
  () => null,
  (v) => (v ? <Canto x={-4} y={0} s={1.5} c="#ecd0a2" h="#b07f45" /> : <><Canto x={-8} y={-2} s={1.1} c="#ecd0a2" h="#b07f45" /><Canto x={3} y={2} s={0.7} c="#ecd0a2" h="#b07f45" /></>),
  () => null,
  () => null,
];
/** Cuántas maneras de dibujar tiene cada terreno, y de qué color es su tierra (arriba, abajo y los dos costados de la losa). */
const MANERAS = [3, 3, 3, 1, 2, 1, 4];
const TIERRA = [["#b9d27c", "#5d9244", "#6d7d43", "#4a5a30"], ["#ecd9ae", "#bb9c6c", "#a98a5c", "#7d6340"], ["#ffe08a", "#d9a03e", "#b07c36", "#835725"], ["#b7dd78", "#62a04a", "#6f8a48", "#4c6431"], ["#f8e3b0", "#dcae6a", "#bd8f52", "#8f6637"], ["#eecba4", "#c08c62", "#a5734c", "#7c5234"], ["#bca687", "#8f7859", "#80694c", "#604c35"], ["#fbefcf", "#dcbf8a", "#c2a06a", "#947345"]];
/** El dibujo que le toca a cada lugar: fijo, para que no cambie al descubrir otro. */
export const maneraDe = (h: number, k: number) => ((h * 7) % 11) % MANERAS[k];

/** Los dibujos que se repiten, una sola vez en la página. */
export function Moldes() {
  return (
    <svg className="cz-moldes" width="0" height="0" aria-hidden="true">
      <defs>
        {TIERRA.map(([c, h], k) => <radialGradient key={k} id={`cz-t${k}`} cx=".3" cy=".2" r=".95"><stop stopColor={c} /><stop offset="1" stopColor={h} /></radialGradient>)}
        {FAMILIAS.map((f, a) => <radialGradient key={a} id={`cz-f${a}`} cx=".35" cy=".28" r=".85"><stop stopColor={f.claro} /><stop offset=".55" stopColor={f.color} /><stop offset="1" stopColor={f.hondo} /></radialGradient>)}
        {FAMILIAS.map((f, a) => <linearGradient key={a} id={`cz-l${a}`} x2="1" y2=".6"><stop stopColor={f.claro} /><stop offset=".6" stopColor={f.color} /></linearGradient>)}
        <linearGradient id="cz-loma" x2=".7" y2="1"><stop stopColor="#a3c464" /><stop offset=".5" stopColor="#6c9c48" /><stop offset="1" stopColor="#467a3a" /></linearGradient>
        <linearGradient id="cz-duna" x2=".8" y2="1"><stop stopColor="#ffe9b6" /><stop offset="1" stopColor="#dca862" /></linearGradient>
        <linearGradient id="cz-muro" x2=".9" y2="1"><stop stopColor="#fbf0d3" /><stop offset=".55" stopColor="#d9c195" /><stop offset="1" stopColor="#a98c5f" /></linearGradient>
        <linearGradient id="cz-columna"><stop stopColor="#fff6dd" /><stop offset=".45" stopColor="#e3cfa6" /><stop offset="1" stopColor="#a1865a" /></linearGradient>
        <linearGradient id="cz-columna2" x2="0" y2="1"><stop stopColor="#fff6dd" /><stop offset=".45" stopColor="#e3cfa6" /><stop offset="1" stopColor="#a1865a" /></linearGradient>
        <linearGradient id="cz-agua" x2=".4" y2="1"><stop stopColor="#a8f0fb" /><stop offset=".45" stopColor="#46b6d8" /><stop offset="1" stopColor="#1d7fb0" /></linearGradient>
        <linearGradient id="cz-pared" x2=".3" y2="1"><stop stopColor="#fffaec" /><stop offset="1" stopColor="#e6d2a8" /></linearGradient>
        <linearGradient id="cz-sombra" x2=".4" y2="1"><stop stopColor="#c8ad7c" /><stop offset="1" stopColor="#9a7d50" /></linearGradient>
        <linearGradient id="cz-terraza" x2="1" y2="1"><stop stopColor="#fff3d2" /><stop offset="1" stopColor="#dcc18d" /></linearGradient>
        <linearGradient id="cz-oro" x2=".5" y2="1"><stop stopColor="#fff3b8" /><stop offset=".5" stopColor="#f2bd45" /><stop offset="1" stopColor="#b87a17" /></linearGradient>
        <linearGradient id="cz-cedro" x2="0" y2="1"><stop stopColor="#c98a4e" /><stop offset="1" stopColor="#7c4a22" /></linearGradient>
        <radialGradient id="cz-niebla"><stop stopColor="#fff4dc" stopOpacity=".62" /><stop offset=".55" stopColor="#f0dfbf" stopOpacity=".3" /><stop offset="1" stopColor="#e6d2ad" stopOpacity="0" /></radialGradient>
        <radialGradient id="cz-luz"><stop stopColor="#fff4c4" stopOpacity=".95" /><stop offset=".4" stopColor="#ffd774" stopOpacity=".55" /><stop offset="1" stopColor="#ffb83d" stopOpacity="0" /></radialGradient>
        <clipPath id="cz-borde"><path d={CARA} /></clipPath>
        {[0, 1, 2].map((i) => <g key={i} id={`cz-b${i}`}><Bien i={i} /></g>)}
        {SUELO.map((f, k) => pares(MANERAS[k], (v) => <g key={v} id={`cz-s${k}-${v}`} clipPath="url(#cz-borde)">{f(v)}</g>))}
        {MEDIO.map((f, k) => pares(MANERAS[k], (v) => <g key={v} id={`cz-m${k}-${v}`}>{f(v)}</g>))}
      </defs>
    </svg>
  );
}

/** Una losa: los costados, la cara con su terreno, el aro del color de quien vive ahí y, encima, la calzada. `limite`: los lados donde cambia la región. */
export function Losa({ k, v, sube, suyo, llena, limite, children }: { k: number; v: number; sube: number; suyo?: number; llena: boolean; limite?: number[]; children?: ReactNode }) {
  const t = Math.min(k, CUBIERTO + 1), y = -sube, f = suyo === undefined ? null : FAMILIAS[suyo];
  return (
    <>
      <path d={`M-48.7 ${V * 0.6 + y}V${V * 0.72}Q-48.7 ${V * 0.97}-43 ${V * 0.97 + 2.8}L0 ${H * 0.975}V${y}z`} fill={TIERRA[t][2]} />
      <path d={`M48.7 ${V * 0.6 + y}V${V * 0.72}Q48.7 ${V * 0.97} 43 ${V * 0.97 + 2.8}L0 ${H * 0.975}V${y}z`} fill={TIERRA[t][3]} />
      <g transform={`translate(0 ${y})`}>
        <path d={CARA} fill={`url(#cz-t${t})`} />
        {t <= CUBIERTO && <use href={`#cz-s${t}-${v}`} />}
        <g clipPath="url(#cz-borde)">
          <path d={`M-48.7 ${V}V${-V}L0 ${-H * 0.975}`} fill="none" stroke="#fffbe9" strokeWidth="4" opacity=".5" />
          <path d={`M48.7 ${-V}V${V}L0 ${H * 0.975}`} fill="none" stroke="#3a2208" strokeWidth="3" opacity=".2" />
        </g>
        {f ? <><path d={ORILLA} fill="none" stroke={f.hondo} strokeWidth="6.4" opacity=".55" /><path d={ORILLA} fill="none" stroke={f.color} strokeWidth="4.6" /><path d={hexa(0.945, 6)} fill="none" stroke={f.claro} strokeWidth="1" opacity=".8" /></> : null}
        {limite?.map((i) => <path key={i} d={LINDE[i]} stroke="#fff3d0" strokeWidth="2.6" strokeDasharray="1 5.4" strokeLinecap="round" />)}
        {children}
        {llena && t <= CUBIERTO && <use href={`#cz-m${t}-${v}`} />}
      </g>
    </>
  );
}

// ---------------------------------------------------------------- las calzadas
const NUDO = 14;
const codo = ([x, y]: [number, number], y0 = NUDO) => [x * (y < 0 ? 0.92 : 0.42), y < 0 ? y0 * 0.7 : y0 + (y - y0) * 0.5];
const tramo = (l: [number, number], y0 = NUDO) => `M0 ${y0}Q${codo(l, y0).map(r1).join(" ")} ${r1(l[0])} ${r1(l[1])}`;
/** Por dónde va un camino entero: de la puerta de Jerusalén, que está en el lugar `l[0]`, al nudo del último. `en`: dónde está cada uno; `lado`: por cuál se pasa de uno al siguiente. */
export function camino(l: number[], en: (h: number) => [number, number], lado: (de: number, a: number) => number): string {
  return l.slice(1).map((h, i) => {
    const [x0, y0] = en(l[i]), [x, y] = en(h), de = LADOS[lado(l[i], h)], a = LADOS[lado(h, l[i])], [cx, cy] = codo(de), [dx, dy] = codo(a);
    return `${i ? `Q${r1(x0 + cx)} ${r1(y0 + cy)} ` : "M"}${r1(x0 + de[0])} ${r1(y0 + de[1])}Q${r1(x + dx)} ${r1(y + dy)} ${r1(x)} ${r1(y + NUDO)}`;
  }).join("");
}
/** Una calzada de losas que sale hacia los lados `hacia`; sin ninguno, una plazuela. El borde es del color de quien la abrió. */
export function Calzada({ a, hacia, y0 = NUDO }: { a: number | null; hacia: number[]; y0?: number }) {
  const d = hacia.map((i) => tramo(LADOS[i], y0)).join(""), f = a === null ? { color: "#c8ac78", hondo: "#8a6d42" } : FAMILIAS[a];
  const plaza = (r: number) => `M${r1(-r * 1.3)} ${y0}a${r1(r * 1.3)} ${r} 0 1 0 ${r1(r * 2.6)} 0a${r1(r * 1.3)} ${r} 0 1 0 ${r1(-r * 2.6)} 0z`;
  return (
    <g fill="none">
      <g stroke="#2e1c0a" opacity=".3" transform="translate(1.4 1.8)"><path d={d} strokeWidth="16.6" /><path d={plaza(6)} strokeWidth="6" fill="#2e1c0a" /></g>
      <g stroke={f.hondo}><path d={d} strokeWidth="15.8" /><path d={plaza(6)} strokeWidth="6" fill={f.hondo} /></g>
      <g stroke={f.color}><path d={d} strokeWidth="14" /><path d={plaza(6)} strokeWidth="4.4" fill={f.color} /></g>
      <path d={d} stroke="#a38a62" strokeWidth="9.8" /><path d={plaza(6.3)} fill="#a38a62" />
      <path d={d} stroke="#f6ead0" strokeWidth="8.6" strokeDasharray="5.4 1.1" />
      <path d={d} stroke="#a38a62" strokeWidth=".9" />
      <path d={plaza(5.5)} fill="#f2e3c2" />
      <path d={`M-4.8 ${y0 - 3.8}l3 2.8L-5.8 ${y0 + 2.2}M4.2 ${y0 - 4.4}L1.4 ${y0}l4.2 3M-1.4 ${y0 + 1.2}L0 ${y0 + 5.2}`} stroke="#a38a62" strokeWidth=".9" />
    </g>
  );
}

// ---------------------------------------------------------------- las casas
/** Una casa de techo plano, como las de Judá: escalera por fuera, pretil y un toldo del color de la familia. */
function Hogar({ a, x = 0, y = 0, s = 1, alto = 19, escalera = true }: { a: number; x?: number; y?: number; s?: number; alto?: number; escalera?: boolean }) {
  const f = FAMILIAS[a], t = -alto;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-15 1l8 5h22l9-7-6-3z" fill="#231305" opacity=".36" />
      <path d={`M-15 0V${t}h20V4z`} fill="url(#cz-pared)" /><path d={`M5 4V${t}l11-5V-3z`} fill="url(#cz-sombra)" />
      <path d={`M-15 ${t}l10-5h21l-11 5z`} fill="url(#cz-terraza)" />
      <path d={`M-16 ${t + 2.6}v-4.4h21.4v4.4zM5.4 ${t + 2.6}v-4.4L17 ${t - 7}v4.2z`} fill="#f4e4bf" stroke="#a98c5c" strokeWidth=".6" />
      <path d="M-10 2v-9.5q3.2-3.4 6.4 0V3z" fill="#4c2c14" /><path d="M-9 2v-9q2.2-2 4.4 0V2.6z" fill="#7a4a22" />
      <rect x="-1" y={t + 6} width="3.6" height="4.4" rx="1.6" fill="#4c2c14" className="cz-ventana" /><path d={`M9 ${t + 7}l3.4-1.5v4.6L9 ${t + 11.6}z`} fill="#4c2c14" className="cz-ventana" />
      {escalera && <path d={`M16-3v-4h-2.7v-3.6h-2.7v-3.4H8V2.7z`} fill="#dcc598" stroke="#8d7146" strokeWidth=".6" />}
      <path d={`M-12 ${t - 2}v-8M1 ${t - 2}v-8M11 ${t - 6.5}v-8`} stroke="#7a5228" strokeWidth="1.4" />
      <path d={`M-14 ${t - 9}l9-5.6h19l-10 5.6z`} fill={`url(#cz-l${a})`} stroke={f.hondo} strokeWidth=".6" /><path d={`M-14 ${t - 9}h18v3.2l-2.6 1.5-2.6-1.5-2.6 1.5-2.5-1.5-2.6 1.5-2.5-1.5-2.6 1.5z`} fill={f.color} /><path d={`M4 ${t - 9}l10-5.6v3.2l-3 3-2.6-.4-2 2.6-2.4.4z`} fill={f.hondo} />
      <path d={`M-9.5 ${t - 9}l9-5.6M-4.5 ${t - 9}l9-5.6`} stroke="#fff3d0" strokeWidth="1.2" opacity=".7" />
    </g>
  );
}
/** Una casa (1) o una aldea (2), con el medallón de su familia. */
export function Casa({ a, alto }: { a: number; alto: number }) {
  return alto === 1 ? (
    <><Hogar a={a} x={-3} y={1} s={1.08} /><g transform="translate(23 -28)"><Medalla a={a} /></g></>
  ) : (
    <>
      <Hogar a={a} x={17} y={-12} s={0.8} alto={22} escalera={false} /><Hogar a={a} x={-19} y={-9} s={0.84} escalera={false} /><Hogar a={a} x={1} y={5} s={1.02} alto={17} />
      <g transform="translate(29 1)"><ellipse cx="1" cy="2.6" rx="8" ry="3.4" fill="#231305" opacity=".34" /><path d="M-6.5-4v5q6.5 4.6 13 0v-5z" fill="url(#cz-columna)" /><ellipse cy="-4" rx="6.5" ry="2.9" fill="#f7ecd0" stroke="#a88e64" strokeWidth=".6" /><ellipse cy="-4" rx="4.2" ry="1.7" fill="#2f86ae" /></g>
      <g transform="translate(-31 -32)"><Medalla a={a} r={11.5} doble /></g>
    </>
  );
}

// ---------------------------------------------------------------- el pueblo de cada región
/** Un cuarto de techo plano, sin toldo: las casas del pueblo son de todos. */
const Cuarto = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M0 0V${-h}h${w}V0z`} fill="url(#cz-pared)" /><path d={`M${w} 0V${-h}l7-4V-4z`} fill="url(#cz-sombra)" /><path d={`M0 ${-h}l7-4h${w}l-7 4z`} fill="url(#cz-terraza)" />
    <path d={`M-.8 ${-h + 1.6}v-3.6h${w + 1.4}v3.6z`} fill="#e9c296" stroke="#a5734c" strokeWidth=".6" />
    <rect x={w * 0.34} y={-h + 4.6} width="3.6" height="4.6" rx="1.7" fill="#4c2c14" className="cz-ventana" />
  </g>
);
/**
 * El pueblo de una región, con su puerta: caído (medio enterrado, si su lugar sigue cubierto) o, ya unido con Jerusalén, otra vez en pie y
 * con el pendón de quien lo unió («alzad pendón a los pueblos», Isaías 62:10).
 */
export function Pueblo({ a = -1, enterrado }: { a?: number; enterrado?: boolean }) {
  if (a < 0) return (
    <g>
      <ellipse cx="2" cy="2" rx="40" ry="9" fill="#2a1608" opacity=".3" />
      {/* las casas sin techo, con las vigas al aire */}
      <path d="M-35 1V-15l4-3 3 4 4-7 5 5 3-2V1z" fill="#dba87c" /><path d="M-16 1V-16l5-4V-3z" fill="#96643f" /><path d="M-34-15l3.6-2.4M-27-14.6l3-5M-22.6-19.6l3.6 3.6" stroke="#ffe3c0" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-30 1v-9q2.6-3 5.2 0v9z" fill="#4c2c14" /><path d="M-29-16l-4-9M-20-17l4-10M-24-18l-1-8" stroke="#6d4423" strokeWidth="2" strokeLinecap="round" />
      <path d="M18 0V-12l5-5 3 4 6-5 4 7V0z" fill="#dba87c" /><path d="M36 0v-11l4-3v11z" fill="#96643f" /><path d="M18.6-12l4.4-4.4M26-12.6l5.6-4.6" stroke="#ffe3c0" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="25" y="-8" width="5" height="5" rx="1" fill="#4c2c14" /><path d="M24-14l6-9M33-16l5-5" stroke="#6d4423" strokeWidth="2" strokeLinecap="round" />
      {/* la puerta, rota: un lado en pie, con lo que queda del arco, y el otro a medias */}
      <path d="M-5 4V-12h11V4z" fill="#3d2211" opacity=".85" />
      <path d="M-14 5V-27l3-3 4 2 4-2v3q5-6 10-4l-2 5.4q-6-1-8 6V5z" fill="url(#cz-muro)" /><path d="M6 5V-12l3-4 3 3 4-2V5z" fill="url(#cz-muro)" />
      <path d="M-14-4h10.6M-14-12h10.6M-14-20h10.6M6-4h10M6-11h10M-9 5v-9M-6-12v-8M11 5v-9" stroke="#8d744d" strokeWidth=".9" /><path d="M-13-28l2-1.6 4 1.6 3.6-1.8M7-13l2-2.6 3 2.6 3.4-1.6" stroke="#fff6de" strokeWidth="1.9" fill="none" strokeLinecap="round" />
      <path d="M-4 7l13-5 2 3.4L-2 10z" fill="#8d5a30" stroke="#5f3817" strokeWidth=".7" />
      <Canto x={-22} y={7} s={1.1} c="#e8d0ac" h="#a5825a" /><Canto x={22} y={6} c="#e8d0ac" h="#a5825a" /><Canto x={-36} y={6} s={0.7} c="#e8d0ac" h="#a5825a" />
      {enterrado && <path d="M-46 11q1-12 15-11 8-7 17 1 8-7 16-1 9-8 18-1 9-5 14 1 11 0 12 10 0 8-46 9T-46 11z" fill="#b39a77" />}
      {enterrado && <path d="M-44 9q4-8 14-7 7-5 15 1M-6 3q6-4 12-1M18 2q9-6 16 0 8 0 10 6" stroke="#dcc7a2" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity=".9" />}
    </g>
  );
  const f = FAMILIAS[a];
  return (
    <g>
      <path d="M-36 3l8 5h64l8-8-6-3z" fill="#2a1608" opacity=".3" />
      <Cuarto x={-13} y={-10} w={22} h={15} /><Cuarto x={-37} y={0} w={20} h={18} /><Cuarto x={17} y={-1} w={16} h={15} />
      {/* la puerta, en pie */}
      <path d="M-14 5V-25h28V5z" fill="url(#cz-pared)" /><path d="M14 5V-25l5-3.4V1z" fill="url(#cz-sombra)" /><path d="M-15-24v-6h5v2.6h4V-30h5v2.6h4V-30h5v2.6h4V-30h3v6zM15-24v-6l5-3.4v5.6z" fill="#f8ebca" stroke="#a98c5c" strokeWidth=".7" />
      <path d="M-7 5V-10q7-8.6 14 0V5z" fill="#4c2c14" /><path d="M-7 5V-10q2-2.6 4-3.8V5zM7 5V-10q-2-2.6-4-3.8V5z" fill="#a66a38" />
      <path d="M-8.6-10q8.6-10.6 17.2 0" stroke="#c99a5e" strokeWidth="2.4" fill="none" /><path d="M-14-4h6M8-4h6M-14-12h5M9-12h5M-14-19h28" stroke="#a98c5c" strokeWidth=".7" />
      {/* el pendón */}
      <g className="cz-pendon"><path d="M0-28V-58" stroke="#6d4423" strokeWidth="2.2" strokeLinecap="round" /><path d="M1-58q9 4 27 9-16 6-27 9z" fill={`url(#cz-l${a})`} stroke={f.hondo} strokeWidth="1" strokeLinejoin="round" /><g transform="translate(2.4 -54.4) scale(.46)" color="#fffaf0"><Simbolo a={a} /></g></g>
    </g>
  );
}
/** Cuánto falta para unirlo: una piedra por cada lugar del camino más fácil, del color de quien la abrió u oscura si todavía falta. */
export function Faltan({ pasos }: { pasos: number[] }) {
  const w = pasos.length * 11.4 + 3.4;
  return (
    <g>
      <rect x={-w / 2} y="-7" width={w} height="14.6" rx="7.3" fill="#1a0e04" opacity=".35" transform="translate(.8 1.8)" />
      <rect x={-w / 2} y="-7" width={w} height="14" rx="7" fill="#fff6e0" stroke="#6b4522" strokeWidth="1.2" />
      {pasos.map((a, i) => <ellipse key={i} cx={-w / 2 + 7.4 + i * 11.4} rx="4.6" ry="4.4" fill={a < 0 ? "#b5a48c" : FAMILIAS[a].color} stroke={a < 0 ? "#6f5d48" : FAMILIAS[a].hondo} strokeWidth="1.1" />)}
    </g>
  );
}

// ---------------------------------------------------------------- Jerusalén y la casa de Dios
const Torre = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-6 2v-15h8v17z" fill="url(#cz-pared)" /><path d="M2 4v-17l5-2.4V1z" fill="url(#cz-sombra)" />
    <path d="M-7-12v-5.6h2.5v2.2h2v-2.2h2.4v2.2h2v-2.2h1.2V-12zM3-12v-5.7l5-2.2v5.5z" fill="#f6e8c6" stroke="#a98c5c" strokeWidth=".6" />
  </g>
);
/** La ciudad: seis torres, y entre torre y torre, la puerta por donde entra la calzada. */
export function Ciudad({ parte }: { parte: "atras" | "delante" }) {
  const muro = (x1: number, y1: number, x2: number, y2: number, k: number) => {
    const dx = (x2 - x1) * 0.27, dy = (y2 - y1) * 0.27;
    return [[x1, y1, x1 + dx, y1 + dy], [x2 - dx, y2 - dy, x2, y2]].map(([a, b, c, d], i) => <g key={`${k}${i}`}><path d={`M${a} ${b}V${b - 9}L${c} ${d - 9}V${d}z`} fill={[0, 3, 5].includes(k) ? "url(#cz-sombra)" : "url(#cz-muro)"} /><path d={`M${a} ${b - 9}L${c} ${d - 9}`} stroke="#fff5da" strokeWidth="2.6" strokeDasharray="2.6 1.8" /></g>);
  };
  const w = 43, v = 21.5, h = 42;
  return parte === "atras" ? (
    <>{muro(-w, -v, 0, -h, 0)}{muro(0, -h, w, -v, 1)}<Torre x={0} y={-h + 3} /><Torre x={-w} y={-v + 2} /><Torre x={w} y={-v + 2} />{muro(-w, -v, -w, v, 3)}{muro(w, -v, w, v, 2)}</>
  ) : (
    <>{muro(-w, v, 0, h, 4)}{muro(0, h, w, v, 5)}<Torre x={-w} y={v + 2} /><Torre x={w} y={v + 2} /><Torre x={0} y={h + 2} /></>
  );
}
const Sillares = ({ d }: { d: string }) => <path d={d} stroke="#a98c5c" strokeWidth=".7" fill="none" opacity=".8" />;
/** La casa de Dios con `n` etapas hechas (0: solo quedaban ruinas; 1, el altar; 2, los cimientos; 3, los muros; 4, el techo; 5, dedicada). */
export function CasaDeDios({ n }: { n: number }) {
  return (
    <g>
      {n === 5 && <><circle cy="-34" r="52" fill="url(#cz-luz)" />{pares(12, (i) => <path key={i} d="M-1.8-36L0-58l1.8 22z" fill="#ffe08a" opacity=".55" transform={`translate(0 -34) rotate(${i * 30 - 165}) scale(${i % 2 ? 0.86 : 1})`} />)}</>}
      {n < 2 && <g opacity=".95"><Columna x={-17} y={-15} alto={13} rota /><Columna x={18} y={-17} alto={9} rota /><Canto x={-4} y={-20} s={1.1} /><Canto x={8} y={-14} s={0.8} /><Canto x={-27} y={-8} s={0.7} /><path d="M-12-11h9v-4h7v3h8" stroke="#a98c5c" strokeWidth="2" fill="none" /></g>}
      {n >= 2 && (
        <g>
          {/* el atrio, con el altar delante; el cimiento, de piedras grandes */}
          <path d="M-35 15l6-21 62-5 6 19-8 9h-60z" fill="#3a2610" opacity=".22" /><path d="M-35 13l6-20 62-5 6 18-8 9h-60z" fill="#ecdcb4" stroke="#b99c68" strokeWidth=".7" />
          <path d="M-33 7l69-3M-31 1l66-3M-24 14l2-9M-13 15l1-9M19 15l-1-9M30 14l-2-10M-28 6l1-6M28 3l-1-5" stroke="#b99c68" strokeWidth=".7" opacity=".75" />
          <path d="M-29-1l3-6h48l10-6v6L24 2h-50z" fill="#3a2610" opacity=".28" />
          <path d="M-26-4v-7h46v9h-46z" fill="url(#cz-pared)" /><path d="M20-2v-9l12-8v8z" fill="url(#cz-sombra)" /><path d="M-26-11l12-8h46l-12 8z" fill="url(#cz-terraza)" />
          <Sillares d="M-26-6.5h46M-17-11v4.5M-5-11v4.5M8-11v4.5M-22-6.5v4.5M-10-6.5v4.5M2-6.5v4.5M13-6.5v4.5M26-15v7" />
          {n === 2 && <g><Canto x={-10} y={-14} s={0.7} /><Canto x={18} y={-14} s={0.8} /><path d="M-2-14h9v-4h-9zM7-14l3-2v-4l-3 2z" fill="#e8d5ab" stroke="#a98c5c" strokeWidth=".6" /></g>}
        </g>
      )}
      {n >= 3 && (
        <g>
          <path d="M17-13v-27l12-8v27z" fill="url(#cz-sombra)" /><path d="M-22-12v-27h39v27z" fill="url(#cz-pared)" />
          <Sillares d="M-22-19h39M-22-26h39M-22-33h39M-14-12v-7M14-12v-7M-18-19v-7M9-19v-7M-13-26v-7M13-26v-7M-18-33v-6M6-33v-6M23-17v-27" />
          {n === 3 && <><path d="M-22-39l12-8h39l-12 8z" fill="#8a6c42" /><path d="M-19-40l9-5.6h33l-8 5.6z" fill="#5f4526" />{/* la escalera de los albañiles, recostada */}<path d="M-33-8l9-33M-27-7l9-33M-31.6-13l6 1M-30.2-18l6 1M-28.8-23l6 1M-27.4-28l6 1M-26-33l6 1" stroke="#8a5c2c" strokeWidth="1.5" /></>}
          <path d="M-9-12v-17q6.5-5.6 13 0v17z" fill="#5a3716" />
        </g>
      )}
      {n >= 4 && (
        <g>
          <path d="M-22-39l12-8h39l-12 8z" fill="url(#cz-cedro)" /><path d="M-17-41.6l11-7M-9-41l11-7M-1-41l11-7M7-41l11-7" stroke="#5f3817" strokeWidth="1" />
          <path d="M-24-37v-5h42v5zM18-37v-5l13-8.6v5z" fill="#f8ebca" stroke="#a98c5c" strokeWidth=".7" />
          {/* el pórtico, más alto que la casa */}
          <path d="M-15-12v-37h25v37z" fill="url(#cz-pared)" /><path d="M10-12v-37l7-4.6v37z" fill="url(#cz-sombra)" /><path d="M-16-48v-5h27v5zM11-48v-5l8-5v5z" fill={n === 5 ? "url(#cz-oro)" : "#f8ebca"} stroke="#a98c5c" strokeWidth=".7" />
          <path d="M-9-12v-21q6.5-6.6 13 0v21z" fill="#4c2c14" /><path d="M-7.5-12v-20q5-5 10 0v20z" fill={n === 5 ? "url(#cz-oro)" : "#8a552a"} /><path d="M-2.5-12v-23" stroke="#5a3716" strokeWidth=".9" />
          {[-12.5, 7.5].map((x) => <g key={x}><path d={`M${x - 2.2}-12v-31h4.4v31z`} fill="url(#cz-columna)" /><path d={`M${x - 3.4}-43h6.8v-3.4h-6.8zM${x - 3.4}-10.5h6.8v-2.6h-6.8z`} fill="url(#cz-oro)" /></g>)}
        </g>
      )}
      {n === 5 && <><path d="M-24-37v-5h42v5z" fill="url(#cz-oro)" stroke="#a98c5c" strokeWidth=".6" />{[-19, 13.5].map((x) => <path key={x} d={`M${x}-18v-10q2.5-2.6 5 0v10z`} fill="#ffcf5c" className="cz-ventana" />)}</>}
      {/* el altar, de piedras enteras */}
      {n > 0 && (
        <g transform={n > 1 ? "translate(-2 10)" : "translate(0 2)"}>
          <path d="M-13 2h22l8-5-3-3z" fill="#231305" opacity=".34" /><path d="M-12 1v-3.6h20V1z" fill="#ead8ae" /><path d="M8 1v-3.6l5-3v3.6z" fill="#a98c5f" /><path d="M-12-2.6l5-3h20l-5 3z" fill="#f8ecd0" />
          <path d="M-8-3.6v-9H5v9z" fill="url(#cz-pared)" /><path d="M5-3.6v-9l4.6-2.8v9z" fill="url(#cz-sombra)" /><path d="M-8-12.6l4.6-2.8h13L5-12.6z" fill="#6b4a28" /><Sillares d="M-8-8h13M-2-3.6V-8M-5-8v-4.6M2-8v-4.6" />
          <path d="M-9-12l.6-3.4 2 .8v2.6zM3.6-12l.6-3.4 2 .8v2.6z" fill="#fff3d2" stroke="#a98c5c" strokeWidth=".5" />
        </g>
      )}
    </g>
  );
}
/** El cuadro que ocupa la casa de Dios en cada etapa, para verla sola. */
export const CUADROS = ["", "-32 -34 64 40", "-40 -28 84 48", "-42 -52 88 74", "-42 -62 88 84", "-58 -92 116 116"];
/** El fuego del altar, aparte, para que se mueva sin repintar lo demás. Su sitio depende de las etapas hechas. */
export const dondeFuego = (n: number): [number, number] => (n > 1 ? [-1.5, -3] : [0.5, -11]);
export const Fuego = () => (
  <>
    <ellipse cy="-5" rx="17" ry="15" fill="url(#cz-luz)" opacity=".8" />
    <path d="M-5.6 0c-2-5 1.6-6.6 1.2-10.6C-1.4-9-.6-6.6-.4-5 .6-7 .8-9.6 0-13 4-10 7.4-4.6 5 0 2 1.8-2.8 1.8-5.6 0z" fill="#ff8a1f" />
    <path d="M-3 0c-1-3 .8-4.2.8-6.4C0-5 .4-3.6.4-2.6 1.2-3.8 1.4-5 1.2-7 3.2-4.8 4-2 2.8 0 1 1-1.4 1-3 0z" fill="#ffe27a" />
  </>
);
/** Las flores que le salen al desierto cuando alguien vive ahí (Isaías 35:1). */
export const Flores = () => <>{[[-36, -2], [-29, 9], [-40, 14], [33, 4], [40, 16], [27, 17], [-16, 24], [20, 28]].map(([x, y], i) => <Flor key={x} x={x} y={y} c={["#ff7f93", "#ffb3c4", "#fff0f3"][i % 3]} />)}</>;

// ---------------------------------------------------------------- los bienes
const LENA = (x: number, y: number) => <g transform={`translate(${x} ${y})`}><path d="M0-3.7h12.5v7.4H0z" fill="url(#cz-cedro)" /><path d="M2.5-1.4h8M4 1.2h7.5" stroke="#5f3817" strokeWidth=".8" /><ellipse rx="2.9" ry="3.7" fill="#f4d6a2" stroke="#7c4a22" strokeWidth="1" /><ellipse rx="1.2" ry="1.6" fill="none" stroke="#b9824a" strokeWidth=".9" /></g>;
/** Madera, piedra o trigo, en una caja de 24. */
export function Bien({ i }: { i: number }) {
  return i === 0 ? <>{LENA(4.3, 17.5)}{LENA(8.3, 17.5)}{LENA(6.2, 10.4)}</>
    : i === 1 ? (
      <><path d="M1.5 13.5l5-2.7h7l-2.5 2.7v7.5h-9.5z" fill="#f3e6c8" /><path d="M11 13.5l2.5-2.7v7.4L11 21z" fill="#9a8159" /><path d="M1.5 13.5H11V21H1.5z" fill="#d8c193" /><path d="M12 13.5l4-2.7h6.5l-2 2.7V21H12z" fill="#efe0bd" /><path d="M20.5 13.5l2-2.7v7.4l-2 2.8z" fill="#8d744d" /><path d="M12 13.5h8.5V21H12z" fill="#cbb283" /><path d="M6.5 5.5l4-2.5h8l-2.5 2.5V12H6.5z" fill="#fff6de" /><path d="M16 5.5L18.5 3v6.5L16 12z" fill="#a98c5f" /><path d="M6.5 5.5H16V12H6.5z" fill="#e6d2a8" /></>
    ) : <g transform="translate(12 22.4) scale(1.2)"><Gavilla x={0} y={0} /></g>;
}
export const Icono = ({ i, tam = 22 }: { i: number; tam?: number }) => <svg viewBox="0 0 24 24" width={tam} height={tam} aria-hidden="true" className="cz-bien"><Bien i={i} /></svg>;
export const Insignia = ({ a, tam = 20 }: { a: number; tam?: number }) => <svg viewBox="-13 -13 26 26" width={tam} height={tam} aria-hidden="true" className="cz-insignia"><Medalla a={a} /></svg>;
