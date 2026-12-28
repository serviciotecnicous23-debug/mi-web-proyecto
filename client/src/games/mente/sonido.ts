/** Los sonidos de los juegos de palabras y mente: suaves, de madera, papel, arpa y campana (se hacen en el momento, sin archivos). */
import { golpe, nota } from "@/games/templo/mesa/mesa-sonido";

const GRADOS = [0, 2, 4, 7, 9];
/** La escala de cinco notas: la `n` sube sin parar y siempre suena bien. */
const f = (n: number, base = 392) => base * 2 ** ((GRADOS[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
const vibra = (x: number | number[]) => {
  try {
    navigator.vibrate?.(x);
  } catch {
    /* no todos los teléfonos dejan */
  }
};
export const suena = {
  /** El dedo que pasa por una letra. */
  pasa: (n: number) => nota(f(n, 523), 0, 0.09, "sine", 0.07),
  /** Una letra que se escribe: una ficha de marfil sobre la mesa. */
  letra: () => (golpe(0, 0.035, 2100, 0.2, 2.4), nota(920, 0, 0.05, "sine", 0.05)),
  borra: () => golpe(0, 0.05, 900, 0.16, 1.4),
  /** Algo salió bien: un arpegio de arpa, más alto mientras más seguidas. */
  bien(n = 0) {
    [0, 1, 2, 4].forEach((k, i) => nota(f(Math.min(n, 8) + k), i * 0.055, 0.42, "triangle", 0.15));
    vibra(14);
  },
  /** No era: dos golpes de madera, sin regaño. */
  no: () => (golpe(0, 0.07, 420, 0.24), golpe(0.1, 0.09, 330, 0.24), vibra([18, 40, 18])),
  toca: () => golpe(0, 0.03, 1500, 0.15, 2),
  ayuda: () => [0, 2, 4].forEach((k, i) => nota(f(k, 659), i * 0.08, 0.3, "sine", 0.1)),
  papel: () => golpe(0, 0.16, 3600, 0.13, 0.7),
  piedra: () => (golpe(0, 0.08, 700, 0.34, 1), nota(140, 0, 0.09, "sine", 0.22, 80)),
  agua: () => (golpe(0, 0.22, 1200, 0.16, 0.8), nota(420, 0.02, 0.16, "sine", 0.08, 860)),
  /** Una lámpara que se apaga, y otra que se enciende. */
  apaga: () => (golpe(0, 0.3, 1700, 0.2, 0.5), nota(330, 0.02, 0.4, "sine", 0.1, 150), vibra(30)),
  enciende: () => (golpe(0, 0.18, 2600, 0.12, 0.6), nota(520, 0.03, 0.35, "sine", 0.1, 1040)),
  /** Las letras que sobran, al encenderse de una en una. */
  luz: (n: number) => nota(f(n % 11, 523), 0, 0.26, "sine", 0.05),
  gana: () => [0, 2, 4, 5, 7, 9].forEach((k, i) => (nota(f(k), i * 0.1, i === 5 ? 1.1 : 0.34, "triangle", 0.17), nota(f(k) / 2, i * 0.1, 0.4, "sine", 0.08))),
  pierde: () => [4, 3, 1, 0].forEach((k, i) => nota(f(k, 330), i * 0.17, 0.42, "triangle", 0.13)),
};
export { vibra };
