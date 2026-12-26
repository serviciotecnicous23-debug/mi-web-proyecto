/**
 * El emblema de Jerusalén en línea: una ilustración vectorial con luz de atardecer que se mueve con CSS (liviana para cualquier
 * teléfono) y se queda quieta si el teléfono pide menos movimiento. Las portadas son pinturas (docs/arte-de-los-juegos.md).
 */
import { useId } from "react";

const ESTILO = `
.tc-est{animation:tc-titila 3.4s ease-in-out infinite}
@keyframes tc-titila{50%{opacity:.2}}
@keyframes tc-luz{0%{opacity:.5}100%{opacity:1}}
.tc-puerta{animation:tc-luz 3.2s ease-in-out infinite alternate}
@media (prefers-reduced-motion:reduce){.tc-anim *{animation:none!important}}
`;

/** El emblema de «Jerusalén en línea»: un medallón de oro con la ciudad amurallada y el templo bajo el cielo de noche. */
export function EmblemaJerusalen({ className = "" }: { className?: string }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  const id = (n: string) => `ej${u}${n}`;
  const url = (n: string) => `url(#${id(n)})`;
  const almenas = [7, 11, 15, 33, 37, 41];
  return (
    <svg viewBox="0 0 48 48" className={`tc-anim ${className}`} aria-hidden="true">
      <style>{ESTILO}</style>
      <defs>
        <linearGradient id={id("oro")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset=".45" stopColor="#e9b949" />
          <stop offset=".75" stopColor="#8a5a0c" />
          <stop offset="1" stopColor="#f3c95a" />
        </linearGradient>
        <linearGradient id={id("cielo")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d1838" />
          <stop offset=".65" stopColor="#24407a" />
          <stop offset="1" stopColor="#6a4a7a" />
        </linearGradient>
        <linearGradient id={id("muro")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe7a0" />
          <stop offset="1" stopColor="#c98a24" />
        </linearGradient>
        <clipPath id={id("dentro")}>
          <circle cx="24" cy="24" r="20.4" />
        </clipPath>
      </defs>
      <circle cx="24" cy="24" r="23" fill={url("oro")} />
      <g clipPath={url("dentro")}>
        <rect width="48" height="48" fill={url("cielo")} />
        {[[12, 12], [34, 10], [20, 8], [39, 18], [9, 21]].map(([x, y], i) => (
          <circle key={i} className="tc-est" cx={x} cy={y} r=".6" fill="#fff6dc" style={{ animationDelay: `${i * -0.7}s` }} />
        ))}
        <circle cx="35" cy="13.5" r="3" fill="#fff4d2" />
        <circle cx="36.4" cy="12.6" r="2.6" fill="#16264f" />
        <rect x="17" y="22" width="14" height="12" fill={url("muro")} />
        <rect x="20.5" y="15" width="7" height="19" fill={url("muro")} />
        <rect x="19.8" y="14" width="8.4" height="1.6" fill="#fff6d6" />
        <rect className="tc-puerta" x="22.9" y="27" width="2.2" height="4.6" fill="#fff8e0" />
        <rect x="4" y="33" width="40" height="15" fill={url("muro")} />
        {almenas.map((x) => (
          <rect key={x} x={x} y="31.4" width="2.2" height="1.8" fill="#ffe7a0" />
        ))}
        <rect x="9" y="29" width="5" height="5" fill={url("muro")} />
        <rect x="34" y="29" width="5" height="5" fill={url("muro")} />
        <path d="M4 33.3 H44" stroke="#fffbe6" strokeWidth=".5" opacity=".8" />
        <rect x="22.4" y="37" width="3.2" height="11" rx="1.6" fill="#7a4a12" opacity=".75" />
      </g>
      <circle cx="24" cy="24" r="20.4" fill="none" stroke="#000" strokeOpacity=".3" strokeWidth=".6" />
      <path d="M6.5 17 A19 19 0 0 1 17 6.5" stroke="#fff" strokeWidth="1" fill="none" opacity=".55" strokeLinecap="round" />
    </svg>
  );
}
