// El personaje de estudio (8-dic-2026, pedido de Luis: «un personaje que con los estudios se vaya vistiendo»): un
// aprendiz dibujado en SVG con las proporciones de la guía visual (6 cabezas, cara sobria, ropa de la época), que
// respira, parpadea y mueve el manto con otro ritmo. Se viste con las piezas de shared/academia-logros.ts.
// Nada que parezca una cruz: las correas van paralelas, la faja cuelga en V, las fogatas se arman en pirámide y las
// estrellas del cielo son puntos.
import { useId, type ReactNode } from "react";
import { PERSONAJE_INICIAL, type Personaje as DatosPersonaje } from "@shared/academia-logros";

export const PIELES: readonly [string, string][] = [
  ["#f3d7bb", "#dcb593"],
  ["#e6bf98", "#cc9d74"],
  ["#cf9c70", "#b07d53"],
  ["#ad774e", "#8f5f3b"],
  ["#83573a", "#6a442b"],
  ["#5e3d28", "#4a2f1f"],
];
export const PELOS: readonly [string, string][] = [
  ["#231a15", "#120d0a"],
  ["#3e2b1f", "#2a1c13"],
  ["#5f4029", "#45301d"],
  ["#8a4527", "#6c341b"],
  ["#a98250", "#8a6a3f"],
  ["#bdb7ad", "#9d978e"],
];
const TUNICAS: Record<string, { c: string; s: string; borde?: string; franja?: string }> = {
  lino: { c: "#e8dec8", s: "#cfc2a6" },
  lana: { c: "#cbb896", s: "#ad9a78" },
  ocre: { c: "#c38d45", s: "#a2722f" },
  olivo: { c: "#727c48", s: "#5a6337" },
  jacinto: { c: "#4f6c90", s: "#3d5675" },
  grana: { c: "#9c3e37", s: "#7f2f29" },
  franjas: { c: "#e5dac2", s: "#cbbd9f", franja: "#a8763a" },
  purpura: { c: "#6f4069", s: "#563152" },
  "lino-fino": { c: "#f6f1e6", s: "#ddd3bf", borde: "#c9a24a" },
};
const MANTOS: Record<string, { c: string; s: string; borde?: string }> = {
  lana: { c: "#8b7151", s: "#6e583e" },
  viaje: { c: "#5f6a3d", s: "#4b542f" },
  jacinto: { c: "#3f5b7e", s: "#2f4663", borde: "#c39a4a" },
  grana: { c: "#8b3631", s: "#6e2925" },
  real: { c: "#5f355a", s: "#4a2846", borde: "#d0a94f" },
  blanco: { c: "#f5f1e8", s: "#ddd5c4", borde: "#d3b25c" },
};
const FAJAS: Record<string, { c: string; s: string; raya?: string; brillo?: string; cuerda?: boolean }> = {
  cuerda: { c: "#b39b74", s: "#8f7a57", cuerda: true },
  ocre: { c: "#c1893f", s: "#9c6c2c" },
  jacinto: { c: "#46658a", s: "#354e6c" },
  tejida: { c: "#9c4a3a", s: "#7c3a2d", raya: "#d8b46a" },
  oro: { c: "#c9a24a", s: "#a07f33", brillo: "#f0d68a" },
};

type Pose = "dos" | "frente" | "lado" | "libre";
const POSES: Record<string, Pose> = {
  rollo: "dos", "gran-rollo": "dos", tablilla: "frente", pluma: "frente", lampara: "frente", gavilla: "frente",
  arpa: "frente", shofar: "frente", cayado: "lado", antorcha: "lado", cantaro: "lado", nada: "libre",
};

const ESTILOS = `
.pj-respira{animation:pj-respira 4.4s ease-in-out infinite;transform-box:view-box;transform-origin:100px 284px}
@keyframes pj-respira{0%,100%{transform:scale(1,1)}50%{transform:scale(1.006,1.014)}}
.pj-cabeza{animation:pj-cabeza 7.3s ease-in-out infinite;transform-box:view-box;transform-origin:100px 78px}
@keyframes pj-cabeza{0%,100%{transform:rotate(0)}30%{transform:rotate(-2deg)}62%{transform:rotate(1.4deg)}}
.pj-ojos{animation:pj-parpadeo 5.2s infinite;transform-box:view-box;transform-origin:100px 53px}
@keyframes pj-parpadeo{0%,93%,100%{transform:scaleY(1)}95.5%{transform:scaleY(.12)}}
.pj-manto{animation:pj-manto 4.4s ease-in-out infinite;animation-delay:-.55s;transform-box:view-box;transform-origin:100px 88px}
@keyframes pj-manto{0%,100%{transform:skewX(0)}50%{transform:skewX(1.2deg)}}
.pj-llama{animation:pj-llama .9s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}
@keyframes pj-llama{0%{transform:scale(1,1)}50%{transform:scale(.93,1.09)}100%{transform:scale(1.05,.95)}}
.pj-flota{animation:pj-flota 3.3s ease-in-out infinite}
@keyframes pj-flota{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.pj-brilla{animation:pj-brilla 2.6s ease-in-out infinite}
@keyframes pj-brilla{0%,100%{opacity:.3}50%{opacity:1}}
.pj-aura{animation:pj-aura 3.8s ease-in-out infinite;transform-box:view-box;transform-origin:100px 170px}
@keyframes pj-aura{0%,100%{transform:scale(1);opacity:.8}50%{transform:scale(1.045);opacity:1}}
.pj-celebra{animation:pj-celebra 1.15s cubic-bezier(.3,.7,.4,1) 1;transform-box:view-box;transform-origin:100px 284px}
@keyframes pj-celebra{0%{transform:translateY(0) scale(1,1)}18%{transform:translateY(2px) scale(1.03,.96)}45%{transform:translateY(-16px) scale(.98,1.03)}70%{transform:translateY(0) scale(1.02,.98)}86%{transform:translateY(-3px)}100%{transform:translateY(0)}}
.pj-chispa{animation:pj-chispa 1.6s ease-out 1 both;transform-box:fill-box;transform-origin:center}
@keyframes pj-chispa{0%{transform:scale(0);opacity:0}25%{transform:scale(1.15);opacity:1}100%{transform:scale(.6) translateY(-10px);opacity:0}}
.pj-quieto *,.pj-quieto{animation:none!important}
@media (prefers-reduced-motion:reduce){.pj *,.pj{animation:none!important}}
`;

/** Una estrella de 5 puntas (nunca de 4: de 4 parece una cruz). */
function estrella(cx: number, cy: number, r: number): string {
  const p: string[] = [];
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rr = k % 2 ? r * 0.45 : r;
    p.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M ${p.join(" L ")} Z`;
}

const llama = (x: number, y: number, h: number) =>
  `M ${x} ${y} C ${x - h * 0.42} ${y - h * 0.3} ${x - h * 0.16} ${y - h * 0.72} ${x} ${y - h} C ${x + h * 0.2} ${y - h * 0.68} ${x + h * 0.44} ${y - h * 0.32} ${x} ${y} Z`;

// ---------------------------------------------------------------- los fondos

function Fondo({ id, g }: { id: string; g: string }) {
  const cielo = (a: string, b: string, c?: string) => (
    <linearGradient id={`${g}-cielo`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={a} />
      {c && <stop offset=".62" stopColor={b} />}
      <stop offset="1" stopColor={c ?? b} />
    </linearGradient>
  );
  const piso = (c: string, y = 252) => <rect x="0" y={y} width="200" height={300 - y} fill={c} />;
  switch (id) {
    case "fondo:olivar":
      return (
        <g>
          <defs>{cielo("#bcd3df", "#efe6d2")}</defs>
          <rect width="200" height="300" fill={`url(#${g}-cielo)`} />
          <path d="M0 214 Q50 190 100 206 T200 198 V260 H0 Z" fill="#a9b38a" />
          <path d="M0 240 Q60 222 120 236 T200 232 V300 H0 Z" fill="#8f9b6b" />
          {[[30, 214, 1], [170, 206, 1.1], [128, 200, 0.6]].map(([x, y, e], k) => (
            <g key={k} transform={`translate(${x} ${y}) scale(${e})`}>
              <path d="M-3 40 Q-5 22 0 10 Q2 24 4 40 Z" fill="#6b5a44" />
              <ellipse cx="-9" cy="2" rx="14" ry="10" fill="#7d8c66" />
              <ellipse cx="8" cy="-2" rx="15" ry="11" fill="#8a9a72" />
              <ellipse cx="0" cy="-10" rx="12" ry="9" fill="#93a37b" />
              <circle cx="-4" cy="-6" r="1.4" fill="#4d5a3a" />
              <circle cx="7" cy="1" r="1.4" fill="#4d5a3a" />
            </g>
          ))}
          {piso("#c8b88c", 262)}
        </g>
      );
    case "fondo:muralla":
      return (
        <g>
          <defs>{cielo("#c8d8e2", "#f1e6d0")}</defs>
          <rect width="200" height="300" fill={`url(#${g}-cielo)`} />
          <rect x="0" y="150" width="200" height="104" fill="#d8c7a2" />
          {Array.from({ length: 10 }, (_, k) => <rect key={k} x={k * 21 + 2} y="140" width="12" height="12" fill="#d8c7a2" />)}
          <rect x="150" y="104" width="44" height="150" fill="#cdb993" />
          {[0, 1, 2].map((k) => <rect key={k} x={152 + k * 15} y="94" width="10" height="11" fill="#cdb993" />)}
          {[172, 196, 220].map((y) => <path key={y} d={`M0 ${y} H200`} stroke="#bfa97f" strokeWidth="1" opacity=".55" />)}
          <path d="M22 254 V214 Q38 192 54 214 V254 Z" fill="#6f5a42" />
          <rect x="166" y="132" width="8" height="14" rx="4" fill="#7a6447" />
          {piso("#c9b48a", 254)}
        </g>
      );
    case "fondo:monte":
      return (
        <g>
          <defs>
            {cielo("#b9c6d8", "#f3c98d", "#f8e2bd")}
            <radialGradient id={`${g}-sol`}><stop offset="0" stopColor="#fbe3a8" /><stop offset="1" stopColor="#fbe3a8" stopOpacity="0" /></radialGradient>
          </defs>
          <rect width="200" height="300" fill={`url(#${g}-cielo)`} />
          <circle cx="150" cy="170" r="44" fill={`url(#${g}-sol)`} />
          <circle cx="150" cy="170" r="17" fill="#f7d58e" />
          <path d="M0 200 L40 150 L70 178 L110 128 L160 190 L200 160 V300 H0 Z" fill="#8d7f73" />
          <path d="M0 236 Q50 206 100 226 T200 214 V300 H0 Z" fill="#a1907c" />
          {piso("#b9a27c", 262)}
        </g>
      );
    case "fondo:fogata":
      return (
        <g>
          <defs>
            {cielo("#3d4a68", "#7b6a72", "#c88e5e")}
            <radialGradient id={`${g}-luz`}><stop offset="0" stopColor="#f6b25e" stopOpacity=".75" /><stop offset="1" stopColor="#f6b25e" stopOpacity="0" /></radialGradient>
          </defs>
          <rect width="200" height="300" fill={`url(#${g}-cielo)`} />
          {[[24, 30], [60, 18], [130, 40], [176, 24], [96, 12]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="1.1" fill="#f3e6c6" className="pj-brilla" style={{ animationDelay: `${k * 0.5}s` }} />)}
          <path d="M8 236 L30 198 L52 236 Z" fill="#8b6f55" />
          <path d="M30 198 L36 236 H24 Z" fill="#6f5642" />
          <path d="M150 238 L170 206 L190 238 Z" fill="#7d6450" />
          <rect x="0" y="238" width="200" height="62" fill="#5f4b3c" />
          <ellipse cx="164" cy="276" rx="34" ry="14" fill={`url(#${g}-luz)`} />
          {[150, 157, 164, 171, 178].map((x, k) => <ellipse key={k} cx={x} cy={282} rx="4" ry="2.6" fill="#8a8178" />)}
          <path d="M156 280 L164 262 L172 280" stroke="#5a3d26" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d={llama(164, 279, 22)} fill="#e8833a" className="pj-llama" />
          <path d={llama(164, 279, 14)} fill="#f7c65e" className="pj-llama" style={{ animationDelay: "-.4s" }} />
        </g>
      );
    case "fondo:desierto":
      return (
        <g>
          <defs>{cielo("#e8a76a", "#f3cf98", "#f7e6c6")}</defs>
          <rect width="200" height="300" fill={`url(#${g}-cielo)`} />
          <circle cx="50" cy="160" r="20" fill="#f8dca0" opacity=".95" />
          <path d="M0 206 Q60 182 120 204 T200 196 V300 H0 Z" fill="#d9b27a" />
          <path d="M0 246 Q70 224 140 244 T200 240 V300 H0 Z" fill="#c99d63" />
        </g>
      );
    case "fondo:noche":
      return (
        <g>
          <defs>{cielo("#1d2742", "#34405f", "#5a5a6e")}</defs>
          <rect width="200" height="300" fill={`url(#${g}-cielo)`} />
          {[[18, 30, 1.4], [44, 64, 1], [70, 22, 1.2], [30, 110, 0.9], [120, 30, 1.1], [178, 98, 1.3], [188, 34, 0.9], [96, 54, 0.8], [160, 130, 1], [12, 156, 1.1], [60, 140, 0.8], [140, 88, 0.9]].map(([x, y, r], k) => (
            <circle key={k} cx={x} cy={y} r={r} fill="#f5ecd2" className={k % 3 === 0 ? "pj-brilla" : undefined} style={{ animationDelay: `${k * 0.37}s` }} />
          ))}
          <circle cx="154" cy="58" r="12" fill="#f1e6c8" />
          <circle cx="160" cy="53" r="11" fill="#212c48" />
          <path d="M0 230 Q60 206 120 226 T200 218 V300 H0 Z" fill="#232a3d" />
          {piso("#2c3247", 262)}
        </g>
      );
    case "fondo:templo":
      return (
        <g>
          <defs>{cielo("#cfe0ea", "#f3e6cb")}</defs>
          <rect width="200" height="300" fill={`url(#${g}-cielo)`} />
          <rect x="34" y="70" width="132" height="166" fill="#e6d6b2" />
          <rect x="34" y="62" width="132" height="10" fill="#d2bd92" />
          <path d="M70 236 V120 Q100 100 130 120 V236 Z" fill="#5c4a6e" />
          <path d="M70 236 V120 Q100 100 130 120 V236" fill="none" stroke="#c9a24a" strokeWidth="2.4" />
          {[22, 178].map((x) => (
            <g key={x}>
              <rect x={x - 7} y="92" width="14" height="144" fill="#a8814e" />
              <rect x={x - 4} y="92" width="3" height="144" fill="#d4b07a" opacity=".7" />
              <ellipse cx={x} cy="88" rx="11" ry="7" fill="#b88f55" />
              <circle cx={x - 6} cy="86" r="2" fill="#8f3a32" />
              <circle cx={x} cy="84" r="2" fill="#8f3a32" />
              <circle cx={x + 6} cy="86" r="2" fill="#8f3a32" />
            </g>
          ))}
          <rect x="0" y="236" width="200" height="8" fill="#d8c59c" />
          <rect x="0" y="244" width="200" height="56" fill="#e2d2ad" />
          <path d="M0 262 H200 M0 282 H200" stroke="#cdb98f" strokeWidth="1" />
        </g>
      );
    default:
      return (
        <g>
          <defs>
            <linearGradient id={`${g}-muro`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efe3c9" /><stop offset="1" stopColor="#dccaa6" /></linearGradient>
            <linearGradient id={`${g}-ventana`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfe0ea" /><stop offset="1" stopColor="#f3e7cf" /></linearGradient>
            <radialGradient id={`${g}-luz`} cx=".8" cy=".2" r=".9"><stop offset="0" stopColor="#fff4d6" stopOpacity=".55" /><stop offset="1" stopColor="#fff4d6" stopOpacity="0" /></radialGradient>
          </defs>
          <rect width="200" height="300" fill={`url(#${g}-muro)`} />
          {[46, 92, 138, 184, 230].map((y) => <path key={y} d={`M0 ${y} H200`} stroke="#cdb995" strokeWidth="1" opacity=".5" />)}
          <path d="M142 104 V58 Q158 38 174 58 V104 Z" fill={`url(#${g}-ventana)`} stroke="#c6b088" strokeWidth="2" />
          <rect x="10" y="118" width="46" height="5" rx="1.5" fill="#8a6a48" />
          {[18, 30, 42].map((x) => (
            <g key={x}>
              <circle cx={x} cy="111" r="5.5" fill="#e8d8b4" stroke="#b8996a" strokeWidth="1" />
              <circle cx={x} cy="111" r="1.6" fill="#a8875a" />
            </g>
          ))}
          <rect width="200" height="300" fill={`url(#${g}-luz)`} />
          {piso("#cbb48c", 252)}
          <path d="M0 252 H200" stroke="#b39c72" strokeWidth="1.4" />
        </g>
      );
  }
}

// ---------------------------------------------------------------- el pelo, la barba y el tocado

function PeloAtras({ estilo, c }: { estilo: string; c: [string, string] }) {
  if (estilo === "largo") return <path d="M82 46 C80 70 76 100 72 112 Q100 122 128 112 C124 100 120 70 118 46 Z" fill={c[1]} />;
  if (estilo === "ondulado") return <path d="M82 44 C79 60 80 72 84 80 Q100 86 116 80 C120 72 121 60 118 44 Z" fill={c[1]} />;
  if (estilo === "rizado")
    return <path d="M76 52 C70 36 80 20 96 21 C104 15 122 20 125 36 C132 44 128 62 122 70 Q100 78 78 70 C72 64 72 58 76 52 Z" fill={c[1]} />;
  if (estilo === "recogido") return <circle cx="100" cy="30" r="9" fill={c[1]} />;
  return null;
}

function PeloFrente({ estilo, c }: { estilo: string; c: [string, string] }) {
  switch (estilo) {
    case "rapado":
      return <path d="M84 47 C84 36 91 30.5 100 30.5 C109 30.5 116 36 116 47 C112 40 107 37.5 100 37.5 C93 37.5 88 40 84 47 Z" fill={c[0]} opacity=".72" />;
    case "rizado":
      return (
        <path
          d="M82.5 50 C80 40 85 30 94 29 C96 25 104 25 106 29 C115 30 120 40 117.5 50 C115 46 113 43 110 42 C108 45 104 44 102 41 C99 44 95 44 93 41 C90 43 87 46 82.5 50 Z"
          fill={c[0]}
        />
      );
    case "largo":
      return (
        <g fill={c[0]}>
          <path d="M83 52 C82 37 90 29 100 29 C110 29 118 37 117 52 C115 44 110 38 101 37.5 C100 41 98 41 96 38 C90 40 86 45 83 52 Z" />
          <path d="M83 50 C81 64 81 78 79 92 L84 92 C85 78 86 64 87 52 Z" />
          <path d="M117 50 C119 64 119 78 121 92 L116 92 C115 78 114 64 113 52 Z" />
        </g>
      );
    case "ondulado":
      return (
        <g fill={c[0]}>
          <path d="M82.5 52 C81 37 89 28.5 100 28.5 C111 28.5 119 37 117.5 52 C115 45 112 41 106 40 C103 43 98 43 95 40 C90 41 85 45 82.5 52 Z" />
          <path d="M83 50 C81 58 82 66 85 72 L88 70 C86 64 86 58 87 52 Z" />
          <path d="M117 50 C119 58 118 66 115 72 L112 70 C114 64 114 58 113 52 Z" />
        </g>
      );
    case "recogido":
      return <path d="M83.5 50 C83 36 90 29.5 100 29.5 C110 29.5 117 36 116.5 50 C113 42 108 38.5 100 38.5 C92 38.5 87 42 83.5 50 Z" fill={c[0]} />;
    default:
      return (
        <g fill={c[0]}>
          <path d="M83.5 50 C83 36 90 29 100 29 C110 29 117 36 116.5 50 C114 43 110 39 103 39 C99 41 94 41 92 39.5 C88 41 85 45 83.5 50 Z" />
          <path d="M83.6 49 L84.6 57 L86.2 56 L85.6 49 Z" />
          <path d="M116.4 49 L115.4 57 L113.8 56 L114.4 49 Z" />
        </g>
      );
  }
}

function Barba({ estilo, c }: { estilo: string; c: [string, string] }) {
  if (estilo === "corta")
    return (
      <g fill={c[0]}>
        <path d="M84.5 55 Q85.5 70 100 74.5 Q114.5 70 115.5 55 Q113 64 108 66.5 Q100 69.5 92 66.5 Q87 64 84.5 55 Z" />
        <path d="M94.5 62.6 Q100 60.6 105.5 62.6 Q100 64.2 94.5 62.6 Z" />
      </g>
    );
  if (estilo === "larga")
    return (
      <g fill={c[0]}>
        <path d="M84.5 55 Q85 72 92 80 Q100 90 108 80 Q115 72 115.5 55 Q113 64 108 66.5 Q100 69.5 92 66.5 Q87 64 84.5 55 Z" />
        <path d="M94.5 62.6 Q100 60.6 105.5 62.6 Q100 64.2 94.5 62.6 Z" />
        <path d="M96 76 Q100 82 104 76" stroke={c[1]} strokeWidth="0.8" fill="none" opacity=".7" />
      </g>
    );
  return null;
}

function Tocado({ id }: { id: string }) {
  switch (id) {
    case "cabeza:velo":
      return (
        <g>
          <path d="M80 54 C78 30 90 23.5 100 23.5 C110 23.5 122 30 120 54 L124 92 Q117 97 110 89 L113 56 C112 40 108 33.5 100 33.5 C92 33.5 88 40 87 56 L90 89 Q83 97 76 92 Z" fill="#e6dcc6" />
          <path d="M87 56 C88 40 92 33.5 100 33.5 C108 33.5 112 40 113 56" fill="none" stroke="#cbbd9f" strokeWidth="1.4" />
          <path d="M80 60 L77 90 M120 60 L123 90" stroke="#cbbd9f" strokeWidth="1" opacity=".8" />
        </g>
      );
    case "cabeza:cinta":
      return (
        <g>
          <path d="M83.5 44.5 Q100 38 116.5 44.5 L116.5 48.5 Q100 42 83.5 48.5 Z" fill="#46658a" />
          <path d="M116 46 L124 54 L121 56 Z M116 47 L121 58 L118 59 Z" fill="#354e6c" />
        </g>
      );
    case "cabeza:turbante":
      return (
        <g>
          <path d="M81.5 47 C79 28 91 21 100 21 C109 21 121 28 118.5 47 Q100 40 81.5 47 Z" fill="#ece3cf" />
          <path d="M84 40 Q100 30 116 37 M83 44 Q99 35 117 42 M88 30 Q102 26 113 31" stroke="#cdbf9f" strokeWidth="1.3" fill="none" />
          <path d="M81.5 47 Q100 40 118.5 47 L118 50 Q100 43.5 82 50 Z" fill="#c9b994" />
        </g>
      );
    case "cabeza:olivo": {
      const hojas: [number, number, number][] = [
        [84, 47, 60], [86.5, 42, 40], [90, 38.5, 25], [94.5, 36.5, 10], [105.5, 36.5, -10], [110, 38.5, -25], [113.5, 42, -40], [116, 47, -60],
      ];
      return (
        <g>
          <path d="M84 49 Q100 32 116 49" fill="none" stroke="#5a6337" strokeWidth="1.4" />
          {hojas.map(([x, y, a], k) => (
            <ellipse key={k} cx={x} cy={y} rx="3.6" ry="1.6" transform={`rotate(${a} ${x} ${y})`} fill={k % 2 ? "#7d8a52" : "#6f7a45"} />
          ))}
          <circle cx="97.5" cy="35.6" r="1.4" fill="#4d5a3a" />
          <circle cx="102.5" cy="35.6" r="1.4" fill="#4d5a3a" />
        </g>
      );
    }
    case "cabeza:diadema":
      return (
        <g>
          <path d="M84 45 Q100 38.5 116 45 L116 48.4 Q100 42 84 48.4 Z" fill="#c9a24a" />
          <path d="M86 45.4 Q100 40 114 45.4" stroke="#f0d68a" strokeWidth=".9" fill="none" />
          <circle cx="100" cy="42" r="2.6" fill="#4f6c90" stroke="#f0d68a" strokeWidth=".9" />
        </g>
      );
    default:
      return null;
  }
}

// ---------------------------------------------------------------- la ropa

function Calzado({ id, piel }: { id: string; piel: [string, string] }) {
  const suela = id === "calzado:cuero" ? "#5e4130" : id === "calzado:camino" ? "#6b4c33" : "#8a6a48";
  const correa = id === "calzado:cuero" ? "#4a3224" : id === "calzado:camino" ? "#553a26" : "#6e5236";
  const pie = (x: number, lado: 1 | -1) => (
    <g key={x}>
      <path d={`M${x - 4.6} 240 L${x - 4.2} 273 L${x + 4.4} 273 L${x + 4.6} 240 Z`} fill={piel[0]} />
      <path d={`M${x - 4.4 - lado * 2} 284 Q${x - lado * 9} 284.5 ${x - lado * 9.5} 280.5 Q${x - lado * 8} 276 ${x} 274 Q${x + lado * 6} 276 ${x + lado * 5} 284 Z`} fill={piel[0]} />
      <path d={`M${x - lado * 11} 285.6 Q${x - lado * 10} 281.6 ${x} 282 Q${x + lado * 7} 282 ${x + lado * 6.5} 285.6 Z`} fill={suela} />
      <path d={`M${x - lado * 8.4} 279.4 Q${x - lado * 1} 276.4 ${x + lado * 5} 279.6`} stroke={correa} strokeWidth={id === "calzado:cuero" ? 2.1 : 1.5} fill="none" strokeLinecap="round" />
      <path d={`M${x - 4.6} 271.6 Q${x} 273.8 ${x + 4.6} 271.6`} stroke={correa} strokeWidth="1.5" fill="none" />
      {id === "calzado:camino" && (
        <>
          <path d={`M${x - 4.5} 266.4 Q${x} 268.6 ${x + 4.5} 266.4`} stroke={correa} strokeWidth="1.5" fill="none" />
          <path d={`M${x - 4.4} 261.2 Q${x} 263.4 ${x + 4.4} 261.2`} stroke={correa} strokeWidth="1.5" fill="none" />
        </>
      )}
    </g>
  );
  return <g>{[pie(91, 1), pie(109, -1)]}</g>;
}

function Tunica({ id }: { id: string }) {
  const t = TUNICAS[id.split(":")[1]] ?? TUNICAS.lino;
  return (
    <g>
      <path d="M86 80 Q100 87 114 80 L128 84 Q134.5 86 135 94 L133 138 Q136 190 142 238 Q100 247 58 238 Q64 190 67 138 L65 94 Q65.5 86 72 84 Z" fill={t.c} />
      {t.franja && (
        <g fill={t.franja} opacity=".85">
          <path d="M80 84 L84 83 L82 240.8 L77.6 240.4 Q78.6 160 80 84 Z" />
          <path d="M120 84 L116 83 L118 240.8 L122.4 240.4 Q121.4 160 120 84 Z" />
        </g>
      )}
      <path d="M67 138 Q64 190 58 238 Q66 239.6 74 240.4 Q70 190 74 140 Z" fill={t.s} opacity=".55" />
      <path d="M133 138 Q136 190 142 238 Q136 239.4 130 240 Q131 190 128 140 Z" fill={t.s} opacity=".45" />
      <path d="M90 152 Q87.5 196 83 240 M110 152 Q112.5 196 117 240" stroke={t.s} strokeWidth="1.3" fill="none" opacity=".75" />
      <path d="M90 80.6 Q100 92 110 80.6 Q100 86.4 90 80.6 Z" fill={t.s} />
      {t.borde && <path d="M58.6 236.6 Q100 245.6 141.4 236.6" stroke={t.borde} strokeWidth="2.6" fill="none" />}
      {t.borde && <path d="M89.6 80.8 Q100 91 110.4 80.8" stroke={t.borde} strokeWidth="1.6" fill="none" />}
    </g>
  );
}

function Faja({ id }: { id: string }) {
  const f = FAJAS[id.split(":")[1]] ?? FAJAS.cuerda;
  if (f.cuerda)
    return (
      <g>
        <path d="M66.6 139.6 Q100 145 133.4 139.6 L133.4 143 Q100 148.4 66.6 143 Z" fill={f.c} />
        <circle cx="119" cy="145" r="2.6" fill={f.s} />
        <path d="M118 147 Q115.6 158 112.6 166 M120.2 147 Q123.6 157 126.4 164" stroke={f.c} strokeWidth="2" strokeLinecap="round" fill="none" />
      </g>
    );
  return (
    <g>
      <path d="M66.4 136 Q100 142 133.6 136 L133.6 146.4 Q100 152.4 66.4 146.4 Z" fill={f.c} />
      {f.raya && <path d="M67 139.6 Q100 145.6 133 139.6 M67 143 Q100 149 133 143" stroke={f.raya} strokeWidth="1.1" fill="none" />}
      {f.brillo && <path d="M70 138.4 Q100 144 130 138.4" stroke={f.brillo} strokeWidth="1.2" fill="none" />}
      <path d="M116 146 Q113.5 160 110 171 L115.4 172 Q119 160 120.4 148 Z" fill={f.s} />
      <path d="M121 146.6 Q125 158 128.6 167.6 L124 169.4 Q120.6 158 118.4 148 Z" fill={f.c} />
      <ellipse cx="119" cy="146.6" rx="4.2" ry="3.4" fill={f.s} />
    </g>
  );
}

function MantoAtras({ id }: { id: string }) {
  const m = MANTOS[id.split(":")[1]];
  if (!m) return null;
  return <path d="M70 86 Q55 150 50 250 Q100 259 150 250 Q145 150 130 86 Z" fill={m.s} />;
}

function MantoFrente({ id }: { id: string }) {
  const m = MANTOS[id.split(":")[1]];
  if (!m) return null;
  // (una sola pieza: baja del hombro en diagonal hasta la cintura y cuelga por el lado; su orilla dobla sin cruzarse)
  return (
    <g>
      <path d="M68 84 Q74 83 79 87 Q104 118 131 136 L131 150 Q112 141 97 129 Q99 180 95 238 L70 241 Q61 160 63 100 Q63.6 88 68 84 Z" fill={m.c} />
      <path d="M79 87 Q104 118 131 136 L131 150 Q112 141 97 129 Q88 116 79 87 Z" fill={m.s} opacity=".22" />
      <path d="M82 124 Q86 172 82 236" stroke={m.s} strokeWidth="1.2" fill="none" opacity=".8" />
      {m.borde && <path d="M131 150 Q112 141 97 129 Q99 180 95 238" stroke={m.borde} strokeWidth="2.4" fill="none" strokeLinejoin="round" />}
    </g>
  );
}

// ---------------------------------------------------------------- los brazos y lo que lleva en la mano

const MANGAS: Record<"izq" | "der", Record<Pose, { manga: string; brazo: string; mano: [number, number] }>> = {
  izq: {
    dos: { manga: "M72 88 Q58 103 56 127 L68 131 Q70 112 77 96 Z", brazo: "M60 124 Q70 137 84 135.5 L84.5 144.5 Q67 146 58.5 133 Z", mano: [87, 140] },
    frente: { manga: "M70 86 Q58 104 56 130 L69 133 Q70 112 76 95 Z", brazo: "M57.5 128 Q56 145 57.5 158 L66 158 Q67 145 68.5 131 Z", mano: [61.8, 162] },
    lado: { manga: "M70 86 Q58 104 56 130 L69 133 Q70 112 76 95 Z", brazo: "M57.5 128 Q56 145 57.5 158 L66 158 Q67 145 68.5 131 Z", mano: [61.8, 162] },
    libre: { manga: "M70 86 Q58 104 56 130 L69 133 Q70 112 76 95 Z", brazo: "M57.5 128 Q56 145 57.5 158 L66 158 Q67 145 68.5 131 Z", mano: [61.8, 162] },
  },
  der: {
    dos: { manga: "M128 88 Q142 103 144 127 L132 131 Q130 112 123 96 Z", brazo: "M140 124 Q130 137 116 135.5 L115.5 144.5 Q133 146 141.5 133 Z", mano: [113, 140] },
    frente: { manga: "M128 88 Q142 103 144 127 L132 131 Q130 112 123 96 Z", brazo: "M140 124 Q130 137 116 135.5 L115.5 144.5 Q133 146 141.5 133 Z", mano: [113, 140] },
    lado: { manga: "M130 86 Q142 104 144 130 L131 133 Q130 112 124 95 Z", brazo: "M142.5 128 Q144 145 142.5 158 L134 158 Q133 145 131.5 131 Z", mano: [138.2, 162] },
    libre: { manga: "M130 86 Q142 104 144 130 L131 133 Q130 112 124 95 Z", brazo: "M142.5 128 Q144 145 142.5 158 L134 158 Q133 145 131.5 131 Z", mano: [138.2, 162] },
  },
};

function Objeto({ id, g }: { id: string; g: string }) {
  switch (id) {
    case "mano:rollo":
    case "mano:gran-rollo": {
      const grande = id === "mano:gran-rollo";
      const [y1, y2] = grande ? [123, 157] : [128, 152];
      return (
        <g>
          <rect x="85" y={y1 + 2} width="30" height={y2 - y1 - 4} fill="#efe4c8" stroke="#cdb98f" strokeWidth=".8" />
          {[0, 1, 2, 3, grande ? 4 : -1, grande ? 5 : -1].filter((k) => k >= 0).map((k) => (
            <path key={k} d={`M89 ${y1 + 7 + k * 4.6} H${k % 2 ? 106 : 111}`} stroke="#8b7355" strokeWidth=".9" opacity=".55" />
          ))}
          {[82.5, 117.5].map((x) => (
            <g key={x}>
              <rect x={x - 3.6} y={y1} width="7.2" height={y2 - y1} rx="3.4" fill={grande ? "#c9ad7c" : "#dcc69c"} />
              <rect x={x - 1.1} y={y1 - (grande ? 4 : 2.5)} width="2.2" height={y2 - y1 + (grande ? 8 : 5)} rx="1" fill="#8a6a48" />
              {grande && <circle cx={x} cy={y1 - 4.6} r="2.4" fill="#c9a24a" />}
              {grande && <circle cx={x} cy={y2 + 4.6} r="2.4" fill="#c9a24a" />}
            </g>
          ))}
        </g>
      );
    }
    case "mano:tablilla":
      return (
        <g transform="rotate(-12 102 132)">
          <rect x="89" y="120" width="28" height="22" rx="2.4" fill="#9b6f45" />
          <rect x="92" y="123" width="22" height="16" rx="1.2" fill="#4c3d2e" />
          {[127, 131, 135].map((y, k) => <path key={y} d={`M95 ${y} H${k === 1 ? 106 : 110}`} stroke="#d9c49b" strokeWidth=".9" opacity=".8" />)}
        </g>
      );
    case "mano:pluma":
      return (
        <g>
          <path d="M114 141 L100.5 117.5" stroke="#b89a62" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M100.5 117.5 L98.6 114.2" stroke="#2b211c" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M74.5 141 Q72 149 75.5 155 L82 154 Q84 147 81.5 141 Z" fill="#6b4a2f" />
          <rect x="74.2" y="138.6" width="7.8" height="3.4" rx="1.2" fill="#4a3324" />
        </g>
      );
    case "mano:lampara":
      return (
        <g>
          <defs>
            <radialGradient id={`${g}-lampara`}><stop offset="0" stopColor="#fbd27a" stopOpacity=".9" /><stop offset="1" stopColor="#fbd27a" stopOpacity="0" /></radialGradient>
          </defs>
          <circle cx="102" cy="124" r="15" fill={`url(#${g}-lampara)`} className="pj-brilla" />
          <path d="M101 133 Q104 128 112 129 Q122 128 124 133 Q119 138.6 110 138.6 Q103 138 101 133 Z" fill="#b9773f" />
          <path d="M101 133 L97.6 131.2 Q96.8 133 99 134.6 Z" fill="#a0632f" />
          <ellipse cx="111.5" cy="130.6" rx="3.4" ry="1.3" fill="#7d4a24" />
          <path d={llama(98.6, 131, 10)} fill="#f2a43f" className="pj-llama" />
          <path d={llama(98.6, 131, 6)} fill="#fbe29a" className="pj-llama" style={{ animationDelay: "-.3s" }} />
        </g>
      );
    case "mano:gavilla":
      return (
        <g>
          {[-3, -1, 1, 3].map((d, k) => <path key={k} d={`M${120 + d} 158 L${104 + d * 1.6} 114`} stroke="#c8a556" strokeWidth="1.4" />)}
          {[[101, 112], [104, 109], [107.5, 111], [99, 116.5], [110, 115]].map(([x, y], k) => (
            <ellipse key={k} cx={x} cy={y} rx="2.2" ry="5" transform={`rotate(-20 ${x} ${y})`} fill={k % 2 ? "#d9b86a" : "#cfa955"} />
          ))}
          <path d="M108 142 Q113.4 144.6 118.6 141.4 L119.4 145 Q113.6 148.4 108.6 145.6 Z" fill="#8a6a3a" />
        </g>
      );
    case "mano:arpa":
      return (
        <g>
          <path d="M92 150 Q90 130 92 114 Q94 110 97 113 Q96 130 98 148 Z" fill="#9b6a3c" />
          <path d="M116 150 Q118 130 116 114 Q114 110 111 113 Q112 130 110 148 Z" fill="#9b6a3c" />
          <path d="M94.4 113.4 Q104 108.6 113.6 113.4 L113.4 116.4 Q104 112 94.6 116.4 Z" fill="#7d5330" />
          {[98.6, 102.2, 105.8, 109.4].map((x) => <path key={x} d={`M${x} 114.6 V152`} stroke="#efe2c0" strokeWidth=".7" />)}
          <path d="M90 150 H118 Q117 160 104 161 Q91 160 90 150 Z" fill="#b07c48" />
        </g>
      );
    case "mano:shofar":
      return (
        <g>
          <path d="M117 143 C104 147.6 91 141 86.6 127.6 L91.4 125.6 C95.6 136.6 106 140.6 115.4 137 Z" fill="#dcc7a2" />
          {[[96, 136.6], [102, 139.6], [108, 141]].map(([x, y], k) => <path key={k} d={`M${x} ${y - 4} q1.6 3 1 6`} stroke="#b8a07a" strokeWidth="1" fill="none" />)}
          <ellipse cx="88.8" cy="126.4" rx="3" ry="2" transform="rotate(-24 88.8 126.4)" fill="#c9b086" />
        </g>
      );
    case "mano:cayado":
      return (
        <path
          d="M140.6 284 L140.6 106 C140.6 94 147 89 153 90 C160 91 162 98 159 104 C157 108 153 108 152 105"
          stroke="#7a5533" strokeWidth="3.6" strokeLinecap="round" fill="none"
        />
      );
    case "mano:antorcha":
      return (
        <g>
          <defs>
            <radialGradient id={`${g}-antorcha`}><stop offset="0" stopColor="#f6b25e" stopOpacity=".85" /><stop offset="1" stopColor="#f6b25e" stopOpacity="0" /></radialGradient>
          </defs>
          <circle cx="139" cy="104" r="20" fill={`url(#${g}-antorcha)`} className="pj-brilla" />
          <path d="M139 182 V118" stroke="#6e4b2e" strokeWidth="4.2" strokeLinecap="round" />
          <rect x="134.6" y="112" width="8.8" height="9" rx="2" fill="#8a6e4b" />
          <path d={llama(139, 113, 20)} fill="#e8833a" className="pj-llama" />
          <path d={llama(139, 113, 12)} fill="#f7c65e" className="pj-llama" style={{ animationDelay: "-.35s" }} />
        </g>
      );
    case "mano:cantaro":
      return (
        <g>
          <path d="M134 164 Q129 172 129.4 182 Q130 197 139 198 Q148 197 148.6 182 Q149 172 144 164 Z" fill="#b56f43" />
          <path d="M130 178 Q139 181 148 178" stroke="#8e5233" strokeWidth="2.2" fill="none" />
          <rect x="134.4" y="160" width="9.2" height="5" rx="2" fill="#a2603a" />
          <path d="M143.6 164 Q151 162 149 172" stroke="#a2603a" strokeWidth="2" fill="none" />
        </g>
      );
    default:
      return null;
  }
}

function Mano({ x, y, piel }: { x: number; y: number; piel: [string, string] }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx="4.8" ry="5.2" fill={piel[0]} />
      <ellipse cx={x + (x < 100 ? 3 : -3)} cy={y - 3.2} rx="1.8" ry="2.6" transform={`rotate(${x < 100 ? 30 : -30} ${x} ${y})`} fill={piel[1]} />
    </g>
  );
}

// ---------------------------------------------------------------- los compañeros y el resplandor

function Oveja() {
  return (
    <g>
      <ellipse cx="38" cy="285" rx="22" ry="3.4" fill="#000" opacity=".16" />
      {[24, 30, 42, 48].map((x) => <rect key={x} x={x} y="272" width="3.4" height="12" rx="1.4" fill="#3d322b" />)}
      <g fill="#f1ece2">
        <circle cx="36" cy="265" r="11" />
        <circle cx="26" cy="263" r="8.6" />
        <circle cx="46" cy="261" r="8.6" />
        <circle cx="32" cy="256" r="8.4" />
        <circle cx="42" cy="270" r="8.2" />
        <circle cx="28" cy="271" r="7.4" />
      </g>
      <circle cx="30" cy="268" r="5" fill="#ddd4c4" opacity=".6" />
      <g className="pj-flota">
        <ellipse cx="57" cy="257" rx="5.8" ry="7.4" transform="rotate(16 57 257)" fill="#3d322b" />
        <ellipse cx="51.6" cy="252.4" rx="3.4" ry="1.6" transform="rotate(-30 51.6 252.4)" fill="#3d322b" />
        <ellipse cx="62.8" cy="253.6" rx="3.4" ry="1.6" transform="rotate(30 62.8 253.6)" fill="#3d322b" />
        <circle cx="56" cy="250" r="3.6" fill="#f1ece2" />
        <circle cx="59.2" cy="256.4" r="1.1" fill="#f5efe3" />
      </g>
    </g>
  );
}

function Paloma() {
  return (
    <g className="pj-flota">
      <path d="M60 79.6 Q52 80.6 49.6 77 L56 76.4 Z" fill="#e3ded3" />
      <ellipse cx="66" cy="78" rx="7" ry="4.2" fill="#f4f1ea" />
      <path d="M63 76.6 Q68 72.6 73.4 76.4 Q68 79 63 76.6 Z" fill="#e3ded3" />
      <circle cx="72" cy="74" r="3" fill="#f4f1ea" />
      <path d="M74.8 74.2 L77.4 75 L74.8 75.6 Z" fill="#d39a5a" />
      <circle cx="72.8" cy="73.4" r=".6" fill="#2b211c" />
    </g>
  );
}

function Aura({ id, g }: { id: string; g: string }) {
  if (id === "aura:resplandor")
    return (
      <g className="pj-aura">
        <defs>
          <radialGradient id={`${g}-aura`}><stop offset="0" stopColor="#fff2c8" stopOpacity=".95" /><stop offset=".6" stopColor="#f6dc94" stopOpacity=".45" /><stop offset="1" stopColor="#f6dc94" stopOpacity="0" /></radialGradient>
        </defs>
        <ellipse cx="100" cy="150" rx="78" ry="122" fill={`url(#${g}-aura)`} />
      </g>
    );
  if (id === "aura:fuego")
    return (
      <g className="pj-aura">
        <defs>
          <linearGradient id={`${g}-fuego`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#c8502e" stopOpacity=".85" /><stop offset=".55" stopColor="#ec9a3e" stopOpacity=".6" /><stop offset="1" stopColor="#f7cf6a" stopOpacity="0" /></linearGradient>
        </defs>
        {[[100, 286, 230], [70, 286, 170], [130, 286, 176], [52, 286, 118], [148, 286, 124]].map(([x, y, h], k) => (
          <path key={k} d={llama(x, y, h)} fill={`url(#${g}-fuego)`} className="pj-llama" style={{ animationDelay: `${-k * 0.23}s`, animationDuration: `${1.1 + k * 0.17}s` }} />
        ))}
      </g>
    );
  return null;
}

function Chispas() {
  const puntos: [number, number, number, boolean][] = [
    [62, 40, 4.6, true], [140, 34, 5.4, true], [48, 96, 3, false], [152, 92, 3.4, false], [76, 18, 2.6, false], [128, 14, 3, true], [36, 150, 2.4, false], [164, 146, 2.8, true],
  ];
  return (
    <g>
      {puntos.map(([x, y, r, e], k) =>
        e ? (
          <path key={k} d={estrella(x, y, r)} fill="#f2c14e" className="pj-chispa" style={{ animationDelay: `${0.25 + k * 0.08}s` }} />
        ) : (
          <circle key={k} cx={x} cy={y} r={r} fill="#f7d77e" className="pj-chispa" style={{ animationDelay: `${0.25 + k * 0.08}s` }} />
        ),
      )}
    </g>
  );
}

// ---------------------------------------------------------------- el personaje

export function Personaje({
  p = PERSONAJE_INICIAL,
  alto = 240,
  quieto = false,
  celebrar = false,
  soloCara = false,
  sinFondo = false,
  className = "",
  etiqueta = "Tu personaje de estudio",
}: {
  p?: DatosPersonaje;
  alto?: number;
  quieto?: boolean;
  /** Salta de alegría (cuando gana algo). */
  celebrar?: boolean;
  /** Solo la cabeza (para las listas). */
  soloCara?: boolean;
  sinFondo?: boolean;
  className?: string;
  etiqueta?: string;
}) {
  const g = `pj${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const piel = PIELES[p.piel] ?? PIELES[2];
  const pelo = PELOS[p.colorPelo] ?? PELOS[1];
  const objeto = p.mano.split(":")[1] ?? "rollo";
  const pose = POSES[objeto] ?? "libre";
  const izq = MANGAS.izq[pose];
  const der = MANGAS.der[pose];
  const t = TUNICAS[p.tunica.split(":")[1]] ?? TUNICAS.lino;
  const ancho = soloCara ? alto : (alto * 200) / 300;
  const velo = p.cabeza === "cabeza:velo";
  const cuerpo: ReactNode = (
    <>
      <ellipse cx="100" cy="286" rx="42" ry="5" fill="#000" opacity=".18" />
      <g className="pj-manto"><MantoAtras id={p.manto} /></g>
      {!velo && <PeloAtras estilo={p.pelo} c={pelo} />}
      <Calzado id={p.calzado} piel={piel} />
      <path d="M93.5 66 L93.5 82 Q100 86.6 106.5 82 L106.5 66 Z" fill={piel[1]} />
      <Tunica id={p.tunica} />
      <Faja id={p.faja} />
      <g className="pj-manto"><MantoFrente id={p.manto} /></g>
      <g className="pj-cabeza">
        <ellipse cx="83.4" cy="54" rx="2.6" ry="4.2" fill={piel[1]} />
        <ellipse cx="116.6" cy="54" rx="2.6" ry="4.2" fill={piel[1]} />
        <path d="M100 31.5 C110 31.5 116.5 39 116.5 50 C116.5 61 110 72.5 100 72.5 C90 72.5 83.5 61 83.5 50 C83.5 39 90 31.5 100 31.5 Z" fill={piel[0]} />
        <path d="M86 60 Q90 70 100 72.4 Q93 70 88.4 62 Z" fill={piel[1]} opacity=".5" />
        <g className="pj-ojos">
          {[93.5, 106.5].map((x) => (
            <g key={x}>
              <path d={`M${x - 3.8} 53.2 Q${x} 49.6 ${x + 3.8} 53.2 Q${x} 55.8 ${x - 3.8} 53.2 Z`} fill="#f7f1e8" />
              <ellipse cx={x} cy="53" rx="2" ry="2.3" fill="#2b211c" />
              <circle cx={x + 0.7} cy="52.2" r=".7" fill="#fff" />
            </g>
          ))}
        </g>
        <path d="M89.4 47.6 Q93.5 45.4 97.4 47.2 M102.6 47.2 Q106.5 45.4 110.6 47.6" stroke={pelo[0]} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <path d="M100 54.6 Q98.4 59.6 100.2 60.6 Q101.6 60.8 102 60.2" stroke={piel[1]} strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <Barba estilo={p.barba} c={pelo} />
        <path d="M96.4 64.8 Q100 66.9 103.6 64.8" stroke="#8a4b3a" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        {!velo && <PeloFrente estilo={p.pelo} c={pelo} />}
        {velo && <path d="M87 50 C88 41 93 36 100 36 C107 36 112 41 113 50 C110 45 106 42.6 100 42.6 C94 42.6 90 45 87 50 Z" fill={pelo[0]} />}
        <Tocado id={p.cabeza} />
      </g>
      <path d={izq.manga} fill={t.c} />
      <path d={izq.manga} fill={t.s} opacity=".35" />
      <path d={izq.brazo} fill={piel[0]} />
      <path d={der.manga} fill={t.c} />
      <path d={der.manga} fill={t.s} opacity=".25" />
      <path d={der.brazo} fill={piel[0]} />
      <Objeto id={p.mano} g={g} />
      <Mano x={izq.mano[0]} y={izq.mano[1]} piel={piel} />
      <Mano x={der.mano[0]} y={der.mano[1]} piel={piel} />
      {p.companero === "companero:paloma" && <Paloma />}
    </>
  );
  return (
    <svg
      viewBox={soloCara ? "74 20 52 58" : "0 0 200 300"}
      width={ancho}
      height={alto}
      role="img"
      aria-label={etiqueta}
      className={`pj ${quieto ? "pj-quieto" : ""} ${className}`}
      data-testid="personaje"
    >
      <style>{ESTILOS}</style>
      {!sinFondo && !soloCara && <Fondo id={p.fondo} g={g} />}
      {!soloCara && <Aura id={p.aura} g={g} />}
      <g className={celebrar ? "pj-celebra" : undefined}>
        <g className="pj-respira">{cuerpo}</g>
      </g>
      {!soloCara && p.companero === "companero:oveja" && <Oveja />}
      {celebrar && !quieto && <Chispas />}
    </svg>
  );
}
