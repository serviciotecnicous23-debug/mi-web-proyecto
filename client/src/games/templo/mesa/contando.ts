/**
 * El final de las mesas de fichas planas (las de respaldo, donde no hay 3D): mientras se ve cómo se ganó, el resultado espera
 * (`data-contando`). Una partida que se abre ya terminada no cuenta nada.
 */
import { useEffect, useState } from "react";

/** `seVe`: el final se vio aquí, con sus animaciones. `contando`: todavía se está viendo. */
export function useCuentaFinal(fin: boolean, ms: number, contar = false) {
  const [vieja, setVieja] = useState(fin && !contar), [conto, setConto] = useState(false);
  useEffect(() => {
    if (!fin) {
      setVieja(false);
      setConto(false);
      return;
    }
    if (vieja) return;
    const t = setTimeout(() => setConto(true), matchMedia("(prefers-reduced-motion: reduce)").matches ? Math.min(ms, 900) : ms);
    return () => clearTimeout(t);
  }, [fin, vieja, ms]);
  const seVe = fin && !vieja;
  return { seVe, contando: seVe && !conto };
}

/** Las que pierden se van (`mesa-sevan`), y las que ganan dan un brinco (`mesa-brinca`). */
export const TECLAS_FINAL = `
@keyframes mesa-sevan { to { transform: translateY(var(--baja, 720%)) rotate(var(--gira, 40deg)) } }
@keyframes mesa-deshace { 30% { transform: rotate(-9deg) scale(1.04); opacity: 1 } to { transform: rotate(14deg) scale(.35); opacity: 0 } }
@keyframes mesa-ladea { 45% { transform: rotate(-7deg) } to { transform: rotate(24deg) translateY(12%); filter: grayscale(.8) brightness(.72) } }
@keyframes mesa-brinca { 0%, 100% { transform: translateY(0) } 42% { transform: translateY(-34%) scale(1.06) } 78% { transform: translateY(3%) scale(.97) } }
@media (prefers-reduced-motion: reduce) { [style*="mesa-sevan"], [style*="mesa-deshace"], [style*="mesa-ladea"], [style*="mesa-brinca"] { animation: none !important } }
`;
