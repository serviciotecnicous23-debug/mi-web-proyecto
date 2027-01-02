/** Los sonidos propios de «El racimo de Escol» y de «El salterio» (el arpa no se toca: está en arpa.ts). */
import { golpe, nota, soplo } from "@/games/templo/mesa/mesa-sonido";

export const son2 = {
  /** La fruta que revienta: jugo y, en las seguidas, cada vez más agudo. */
  revienta: (k = 1, n = 3) => {
    const sube = 2 ** ((Math.min(6, k) - 1) / 6);
    soplo(0, 0.16, 1500 * sube, 520 * sube, { vol: 0.2 });
    golpe(0, 0.05, 700 * sube, 0.24, 1.4);
    nota(523 * sube, 0.02, 0.18, "sine", 0.1, 659 * sube);
    if (n >= 8) nota(784 * sube, 0.12, 0.3, "triangle", 0.12);
  },
  /** El racimo grande que se desprende: cruje la rama y baja un silbido. */
  desprende: () => (golpe(0, 0.08, 900, 0.34, 2), golpe(0.07, 0.06, 620, 0.26, 2), nota(880, 0.05, 0.8, "sine", 0.08, 300)),
  /** Y cae en la canasta: pesado. */
  cae: () => (golpe(0, 0.18, 420, 0.5, 0.8), soplo(0, 0.3, 1100, 420, { vol: 0.26 }), nota(110, 0, 0.3, "triangle", 0.22, 70)),
  /** La parra que avisa antes de bajar. */
  cruje: () => [0, 0.13, 0.22].forEach((t, i) => golpe(t, 0.05, 780 - i * 90, 0.16, 3)),
  /** La vuelta de los dos espías con el racimo. */
  marcha: () => [392, 392, 523, 494, 523, 659].forEach((f, i) => (nota(f, i * 0.34, 0.28, "triangle", 0.14), golpe(i * 0.34, 0.05, 520, 0.2))),
  /** Las cuerdas que se apagan solas al acabar el himno. */
  reposa: () => [294, 370, 440, 587].forEach((f, i) => nota(f, i * 0.16, 1.8, "sine", 0.07)),
};
