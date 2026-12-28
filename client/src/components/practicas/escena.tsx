// La escena viva de las prácticas (6-dic-2026):
//   - FondoDeBrasas: brasas que suben detrás de la actividad; con cada acierto seguido son más, más rápidas y más
//     cálidas. Se detiene si la pestaña no se ve y no se dibuja con «movimiento reducido».
//   - Chispas: el estallido de un acierto (y la lluvia del resultado), encima de todo; solo anima mientras hay chispas.
//   - LlamaViva: la llama de la barra de avance, que titila y cambia con la racha (ámbar, naranja, roja y azul).
//   - Seguidas: cuántas van seguidas, con su llama.
import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/** El nivel de la racha: 0 (0 a 2 seguidas), 1 (3 a 5), 2 (6 a 9), 3 (10 o más). */
export const nivelDeRacha = (seguidas: number) => (seguidas >= 10 ? 3 : seguidas >= 6 ? 2 : seguidas >= 3 ? 1 : 0);

/** El tono (HSL) de las chispas para cada nivel de racha: el mismo color que la llama (ámbar, naranja, rojo y azul). */
export const TONO_CHISPAS = [36, 26, 8, 199] as const;

const esOscuro = () => typeof document !== "undefined" && document.documentElement.classList.contains("dark");

/** Prepara un lienzo del tamaño de su caja (con la densidad de la pantalla) y lo vuelve a medir al cambiar. */
function usarLienzo(lienzo: React.RefObject<HTMLCanvasElement | null>) {
  const medida = useRef({ ancho: 0, alto: 0 });
  useEffect(() => {
    const c = lienzo.current;
    if (!c) return;
    const medir = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      medida.current = { ancho: c.clientWidth, alto: c.clientHeight };
      c.width = Math.max(1, Math.round(c.clientWidth * dpr));
      c.height = Math.max(1, Math.round(c.clientHeight * dpr));
      c.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [lienzo]);
  return medida;
}

type Brasa = { x: number; y: number; vx: number; vy: number; fase: number; r: number; vida: number; tono: number };

export function FondoDeBrasas({ intensidad }: { intensidad: number }) {
  const quieto = useReducedMotion();
  const lienzo = useRef<HTMLCanvasElement>(null);
  const medida = usarLienzo(lienzo);
  const fuerza = useRef(intensidad);
  fuerza.current = Math.max(0, Math.min(1, intensidad));

  useEffect(() => {
    if (quieto) return;
    const c = lienzo.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    const brasas: Brasa[] = [];
    let raf = 0;
    let cuadro = 0;
    let oscuro = esOscuro();
    const nueva = (ancho: number, alto: number, abajo = true): Brasa => ({
      x: Math.random() * ancho,
      y: abajo ? alto + 8 : Math.random() * alto,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -(0.35 + Math.random() * 0.8),
      fase: Math.random() * Math.PI * 2,
      r: 0.8 + Math.random() * 2,
      vida: 1,
      tono: 18 + Math.random() * 26,
    });
    const paso = () => {
      raf = requestAnimationFrame(paso);
      const { ancho, alto } = medida.current;
      if (!ancho || !alto) return;
      if (++cuadro % 90 === 0) oscuro = esOscuro();
      const f = fuerza.current;
      const objetivo = Math.round((7 + 40 * f) * Math.min(1.5, (ancho * alto) / (375 * 700)));
      if (!brasas.length) for (let i = 0; i < objetivo / 2; i++) brasas.push(nueva(ancho, alto, false));
      if (brasas.length < objetivo && Math.random() < 0.25 + f * 0.5) brasas.push(nueva(ancho, alto));
      g.clearRect(0, 0, ancho, alto);
      g.globalCompositeOperation = oscuro ? "lighter" : "source-over";
      for (let i = brasas.length - 1; i >= 0; i--) {
        const b = brasas[i];
        b.fase += 0.03;
        b.x += b.vx + Math.sin(b.fase) * 0.3;
        b.y += b.vy * (1 + f * 0.9);
        b.vida -= 0.0016;
        if (b.y < -10 || b.vida <= 0 || brasas.length > objetivo * 1.6) {
          brasas.splice(i, 1);
          continue;
        }
        // más arriba, más apagada; con la racha alta, más amarilla
        const sube = Math.max(0, Math.min(1, b.y / alto));
        const alfa = (oscuro ? 0.55 : 0.4) * b.vida * (0.25 + 0.75 * sube);
        const tono = b.tono + f * 12;
        g.fillStyle = `hsla(${tono}, 100%, ${oscuro ? 60 : 50}%, ${alfa * 0.25})`;
        g.beginPath();
        g.arc(b.x, b.y, b.r * 3.2, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = `hsla(${tono + 8}, 100%, ${oscuro ? 72 : 52}%, ${alfa})`;
        g.beginPath();
        g.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        g.fill();
      }
      g.globalCompositeOperation = "source-over";
    };
    const alVer = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(paso);
    };
    document.addEventListener("visibilitychange", alVer);
    raf = requestAnimationFrame(paso);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", alVer);
    };
  }, [quieto, medida]);

  if (quieto) return null;
  return <canvas ref={lienzo} className="pointer-events-none absolute inset-0 -z-10 h-full w-full" aria-hidden data-testid="fondo-brasas" />;
}

type Chispa = { x: number; y: number; vx: number; vy: number; vida: number; baja: number; r: number; tono: number };
type Onda = { x: number; y: number; r: number; vida: number; tono: number };

export type ChispasRef = {
  /** Un estallido de chispas en (x, y) de la pantalla; fuerza de 0 a 1 (más chispas y más lejos). */
  estallar: (x: number, y: number, fuerza?: number, tono?: number) => void;
};

export const Chispas = forwardRef<ChispasRef>(function Chispas(_, ref) {
  const quieto = useReducedMotion();
  const lienzo = useRef<HTMLCanvasElement>(null);
  const medida = usarLienzo(lienzo);
  const estado = useRef({ chispas: [] as Chispa[], ondas: [] as Onda[], raf: 0 });

  const animar = () => {
    const e = estado.current;
    if (e.raf) return;
    const paso = () => {
      const c = lienzo.current;
      const g = c?.getContext("2d");
      const { ancho, alto } = medida.current;
      if (!c || !g) {
        e.raf = 0;
        return;
      }
      g.clearRect(0, 0, ancho, alto);
      const oscuro = esOscuro();
      g.globalCompositeOperation = oscuro ? "lighter" : "source-over";
      for (let i = e.ondas.length - 1; i >= 0; i--) {
        const o = e.ondas[i];
        o.r += 7;
        o.vida -= 0.045;
        if (o.vida <= 0) {
          e.ondas.splice(i, 1);
          continue;
        }
        g.strokeStyle = `hsla(${o.tono}, 100%, 60%, ${o.vida * 0.55})`;
        g.lineWidth = 3 * o.vida + 0.5;
        g.beginPath();
        g.arc(o.x, o.y, o.r, 0, Math.PI * 2);
        g.stroke();
      }
      for (let i = e.chispas.length - 1; i >= 0; i--) {
        const s = e.chispas[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy = s.vy * 0.96 + 0.09;
        s.vida -= s.baja;
        if (s.vida <= 0) {
          e.chispas.splice(i, 1);
          continue;
        }
        g.fillStyle = `hsla(${s.tono}, 100%, ${oscuro ? 65 : 52}%, ${s.vida})`;
        g.beginPath();
        g.arc(s.x, s.y, s.r * (0.5 + s.vida * 0.5), 0, Math.PI * 2);
        g.fill();
      }
      g.globalCompositeOperation = "source-over";
      if (e.chispas.length || e.ondas.length) e.raf = requestAnimationFrame(paso);
      else {
        g.clearRect(0, 0, ancho, alto);
        e.raf = 0;
      }
    };
    e.raf = requestAnimationFrame(paso);
  };

  useEffect(() => () => cancelAnimationFrame(estado.current.raf), []);

  useImperativeHandle(
    ref,
    () => ({
      estallar(x, y, fuerza = 0.5, tono = 34) {
        if (quieto) return;
        const e = estado.current;
        const n = Math.round(16 + 34 * fuerza);
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          const v = 1.5 + Math.random() * (3.5 + 4.5 * fuerza);
          e.chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.2, vida: 1, baja: 0.014 + Math.random() * 0.02, r: 1.3 + Math.random() * 2.4, tono: tono - 10 + Math.random() * 24 });
        }
        e.ondas.push({ x, y, r: 8, vida: 1, tono });
        animar();
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [quieto],
  );

  if (quieto) return null;
  return <canvas ref={lienzo} className="pointer-events-none fixed inset-0 z-[85] h-full w-full" aria-hidden />;
});

/** Los trazos de la llama (caja de 24×24): la de afuera y la de adentro. Los usa también la tarjeta del logro. */
export const LLAMA_FUERA =
  "M12 1.5C13.2 4.6 17.8 7.2 17.8 12.6C17.8 16.4 15.2 19.5 12 19.5C8.8 19.5 6.2 16.4 6.2 12.9C6.2 9.8 8 8.4 8.9 5.9C9.9 7.3 10.6 8 11.3 8.3C11.3 6 11.4 3.6 12 1.5Z";
export const LLAMA_DENTRO = "M12 9.5C12.8 11.4 15 12.6 15 15.2C15 17 13.7 18.4 12 18.4C10.3 18.4 9 17 9 15.3C9 13.6 10.3 12.6 10.8 11.2C11.3 11.9 11.7 12.2 12 12.3C11.9 11.3 11.9 10.4 12 9.5Z";

const COLORES_LLAMA = [
  { fuera: "#f59e0b", dentro: "#fde68a", brillo: "rgba(245,158,11,0.55)" },
  { fuera: "#f97316", dentro: "#fed7aa", brillo: "rgba(249,115,22,0.6)" },
  { fuera: "#ef4444", dentro: "#fde047", brillo: "rgba(239,68,68,0.65)" },
  { fuera: "#38bdf8", dentro: "#f0f9ff", brillo: "rgba(56,189,248,0.7)" },
];

/** La llama que titila: nivel 0 a 3 (la racha); más grande y de otro color cuanto más alta. */
export function LlamaViva({ nivel = 0, className = "w-7 h-7" }: { nivel?: number; className?: string }) {
  const quieto = useReducedMotion();
  const c = COLORES_LLAMA[Math.max(0, Math.min(3, nivel))];
  const rapidez = 1.3 - nivel * 0.2;
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className={className}
      style={{ filter: `drop-shadow(0 0 ${3 + nivel * 2}px ${c.brillo})`, transformOrigin: "50% 90%" }}
      animate={quieto ? undefined : { scaleY: [1, 1.09, 0.95, 1.06, 1], scaleX: [1, 0.96, 1.03, 0.98, 1], rotate: [0, 1.5, -1.5, 1, 0] }}
      transition={quieto ? undefined : { duration: rapidez, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden
    >
      <path d={LLAMA_FUERA} fill={c.fuera} />
      <path d={LLAMA_DENTRO} fill={c.dentro} />
    </motion.svg>
  );
}

/**
 * Cuántas van seguidas (desde 2), con su llama; salta cada vez que sube. `cede`: al lado va la insignia de la modalidad y,
 * en los teléfonos más angostos, no caben las dos (la llama de la barra ya crece con la racha).
 */
export function Seguidas({ n, cede = false }: { n: number; cede?: boolean }) {
  const quieto = useReducedMotion();
  return (
    <AnimatePresence>
      {n >= 2 && (
        <motion.span
          key={n}
          initial={quieto ? false : { scale: 1.5, opacity: 0.4 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={quieto ? undefined : { scale: 0.6, opacity: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 18 }}
          className={`inline-flex shrink-0 items-center gap-0.5 rounded-full bg-ac-casi-f pl-1 pr-2 py-0.5 text-xs font-black text-ac-casi-t tabular-nums ${cede ? "max-[350px]:hidden" : ""}`}
          aria-label={`Racha de ${n}`}
          title={`Racha de ${n}`}
          data-testid="seguidas"
        >
          <LlamaViva nivel={nivelDeRacha(n)} className="w-4 h-4" />
          {n}
        </motion.span>
      )}
    </AnimatePresence>
  );
}
