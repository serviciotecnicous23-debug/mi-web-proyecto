// Los signos que acompañan a los personajes ilustrados: «!» de sorpresa, los puntitos de pensar, chispas, notas,
// la idea y el confeti. Van encima, junto a la cabeza, y nunca tapan nada que se toque. Sin cruces: las chispas son
// estrellas de cinco puntas y círculos, nunca de cuatro.
import { AnimatePresence, motion } from "motion/react";
import type { Signo } from "./elenco";

const ESTRELLA = "M12 1.8l2.9 6.2 6.7.8-5 4.6 1.4 6.6L12 16.7 6 20l1.4-6.6-5-4.6 6.7-.8z";
const COLORES = ["#FFC857", "#FF9B4A", "#7444CD", "#4DB788", "#609BD4", "#F2A8C4"];

function Estrella({ tam, color }: { tam: number; color: string }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" aria-hidden>
      <path d={ESTRELLA} fill={color} stroke="#7a3d00" strokeWidth={1.2} strokeLinejoin="round" />
    </svg>
  );
}

function Nota({ tam }: { tam: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" aria-hidden>
      <ellipse cx="8" cy="18" rx="4.2" ry="3.3" fill="#7444CD" transform="rotate(-18 8 18)" />
      <path d="M11.6 17V3.5c3.2 1 5.6 3 6.6 6.2-1.8-1.4-3.8-2-5.2-2.1V17" fill="#7444CD" />
    </svg>
  );
}

/** El signo de un momento (cambiar `n` lo repite). `x`, `y`: junto a la cabeza, en píxeles del cuadro. */
export function Signos({ tipo, n, x, y, tam }: { tipo: Signo | null; n: number; x: number; y: number; tam: number }) {
  const s = Math.max(14, tam);
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <AnimatePresence>
        {tipo === "exclama" && (
          <motion.div
            key={`e${n}`}
            className="absolute grid place-items-center rounded-full border-2 border-[#7a3d00] bg-[#FFC857] font-black text-[#5a2a00] shadow-sm"
            style={{ left: x, top: y - s * 0.4, width: s * 1.05, height: s * 1.05, fontSize: s * 0.75, lineHeight: 1 }}
            initial={{ scale: 0, rotate: -12, opacity: 0 }}
            animate={{ scale: [0, 1.25, 1], rotate: [-12, 6, 0], opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.34, 1.32, 0.64, 1] }}
          >
            !
          </motion.div>
        )}
        {tipo === "piensa" && (
          <motion.div key={`p${n}`} className="absolute flex items-end gap-[3px]" style={{ left: x, top: y - s * 0.2 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {[0.32, 0.44, 0.58].map((f, i) => (
              <motion.span
                key={i}
                className="block rounded-full border border-[#665477]/40 bg-white"
                style={{ width: s * f, height: s * f }}
                animate={{ y: [0, -3, 0], opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.22, ease: "easeInOut" }}
              />
            ))}
          </motion.div>
        )}
        {tipo === "chispas" &&
          [
            [-0.9, 0.1, 0.8, 0],
            [0.5, -0.5, 1, 0.08],
            [1.2, 0.5, 0.65, 0.16],
          ].map(([dx, dy, f, d], i) => (
            <motion.div
              key={`c${n}-${i}`}
              className="absolute"
              style={{ left: x + dx * s, top: y + dy * s }}
              initial={{ scale: 0, rotate: -30, opacity: 0 }}
              animate={{ scale: [0, 1.15, 0.9, 0], rotate: [-30, 0, 15, 25], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.1, delay: d, ease: "easeOut" }}
            >
              <Estrella tam={s * f} color={COLORES[i % 2]} />
            </motion.div>
          ))}
        {tipo === "notas" &&
          [0, 1, 2].map((i) => (
            <motion.div
              key={`n${n}-${i}`}
              className="absolute"
              style={{ left: x + (i - 1) * s * 0.7, top: y }}
              initial={{ y: 0, opacity: 0, rotate: -10 }}
              animate={{ y: -s * 1.6, opacity: [0, 1, 0], rotate: 10 }}
              transition={{ duration: 1.6, delay: i * 0.45, repeat: 1, ease: "easeOut" }}
            >
              <Nota tam={s * 0.9} />
            </motion.div>
          ))}
        {tipo === "idea" && (
          <motion.div
            key={`i${n}`}
            className="absolute"
            style={{ left: x, top: y - s * 0.6 }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.2, 1], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.5, times: [0, 0.2, 0.3, 1] }}
          >
            <svg width={s * 1.2} height={s * 1.2} viewBox="0 0 24 24" aria-hidden>
              <path d="M12 3.5a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V17h5.2v-.7c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5z" fill="#FFC857" stroke="#7a3d00" strokeWidth="1.2" />
              <rect x="9.4" y="18" width="5.2" height="2.6" rx="1.2" fill="#C99A48" />
            </svg>
          </motion.div>
        )}
        {tipo === "confeti" &&
          Array.from({ length: 12 }, (_, i) => {
            const ang = (i / 12) * Math.PI * 2 + 0.3;
            const r = s * (1.6 + (i % 3) * 0.5);
            return (
              <motion.span
                key={`f${n}-${i}`}
                className="absolute block"
                style={{ left: x, top: y + s * 0.3, width: i % 3 === 0 ? s * 0.32 : s * 0.22, height: s * 0.22, background: COLORES[i % COLORES.length], borderRadius: i % 2 ? 999 : 3 }}
                initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
                animate={{ x: Math.cos(ang) * r, y: [0, Math.sin(ang) * r - s * 0.6, Math.sin(ang) * r + s * 1.4], opacity: [1, 1, 0], rotate: (i % 2 ? 1 : -1) * 220, scale: 1 }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              />
            );
          })}
      </AnimatePresence>
    </div>
  );
}
