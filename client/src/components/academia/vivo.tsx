// La academia viva (13-dic-2026, pedido de Luis: «la animación la siento muy básica… los logotipos, las cositas…
// algo más actual… bastante profesional»; docs/academia-rediseno.md). Piezas pequeñas que comparten el salón y las
// demás páginas: brasas que suben, el anillo de fuego de la foto, números que cuentan y las fichas de los íconos.
// Las animaciones son de styles.css (clases av-*) y de Motion; con «reducir movimiento», todo queda quieto.
import { useEffect, useState, type ComponentType, type CSSProperties, type ReactNode } from "react";
import { animate, useReducedMotion } from "motion/react";

/** Brasas que suben despacio por un fondo oscuro (posición, deriva, duración y pausa fijas: no cambian al dibujar). */
const BRASAS = [
  { izq: 8, dx: 14, dur: 6.5, pausa: 0 },
  { izq: 19, dx: -10, dur: 7.8, pausa: 2.4 },
  { izq: 33, dx: 18, dur: 6.1, pausa: 4.1 },
  { izq: 47, dx: -8, dur: 8.4, pausa: 1.2 },
  { izq: 61, dx: 12, dur: 7.1, pausa: 3.3 },
  { izq: 74, dx: -16, dur: 6.8, pausa: 5.2 },
  { izq: 86, dx: 9, dur: 7.6, pausa: 0.7 },
  { izq: 94, dx: -6, dur: 6.3, pausa: 2.9 },
];
export function Brasas() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {BRASAS.map((b) => (
        <span
          key={b.izq}
          className="av-brasa"
          style={{ left: `${b.izq}%`, "--av-dx": `${b.dx}px`, "--av-dur": `${b.dur}s`, "--av-pausa": `${b.pausa}s` } as CSSProperties}
        />
      ))}
    </div>
  );
}

/** Un anillo de fuego que gira alrededor de la foto (o de lo que vaya adentro). */
export function AnilloFuego({ children, fondo = "#2a1207" }: { children: ReactNode; fondo?: string }) {
  return (
    <span className="relative inline-flex rounded-full p-[3px] isolate">
      <span className="absolute inset-0 rounded-full av-anillo -z-10" aria-hidden="true" />
      <span className="relative inline-flex rounded-full" style={{ boxShadow: `0 0 0 2px ${fondo}` }}>
        {children}
      </span>
    </span>
  );
}

/** Un número que cuenta desde cero al aparecer («12», «45′»); lo que no empieza con un número queda tal cual. */
export function Contador({ texto }: { texto: string }) {
  const quieto = useReducedMotion();
  const m = /^(\d+)(.*)$/.exec(texto);
  const fin = m ? Number(m[1]) : 0;
  const resto = m ? m[2] : "";
  const [n, setN] = useState(() => (quieto || !m ? fin : 0));
  useEffect(() => {
    if (!m || quieto || fin === 0) {
      setN(fin);
      return;
    }
    const c = animate(0, fin, { duration: Math.min(1.3, 0.5 + fin / 80), ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [fin, quieto, texto]);
  if (!m) return <>{texto}</>;
  return (
    <span className="tabular-nums">
      {n}
      {resto}
    </span>
  );
}

const TAM = {
  sm: { caja: "w-8 h-8 rounded-lg", icono: "w-4 h-4" },
  md: { caja: "w-9 h-9 rounded-xl", icono: "w-[18px] h-[18px]" },
  lg: { caja: "w-11 h-11 rounded-2xl", icono: "w-5 h-5" },
} as const;

/**
 * La ficha de un ícono: un degradado de fuego con brillo arriba. `fuerte`: la llena (para los títulos); si no, suave
 * (para las filas y los accesos). Dentro de un `group`, al pasar el dedo o el ratón el ícono se mueve un poco.
 */
export function FichaIcono({ icono: I, tam = "md", fuerte = false, className = "" }: { icono: ComponentType<{ className?: string }>; tam?: keyof typeof TAM; fuerte?: boolean; className?: string }) {
  const t = TAM[tam];
  return (
    <span
      className={`relative shrink-0 flex items-center justify-center overflow-hidden ${t.caja} ${
        fuerte
          ? "bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 text-white shadow-[0_6px_16px_-6px_rgba(234,88,12,0.7)]"
          : "bg-gradient-to-br from-orange-500/25 via-amber-400/15 to-orange-600/5 text-orange-600 dark:text-orange-300 ring-1 ring-inset ring-orange-500/25"
      } ${className}`}
      aria-hidden="true"
    >
      <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/25 to-transparent pointer-events-none" />
      <I className={`relative ${t.icono} transition-transform duration-300 ease-out group-hover:scale-110 group-hover:-rotate-6 group-active:scale-95`} />
    </span>
  );
}
