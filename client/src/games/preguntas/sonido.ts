/** Los sonidos propios de los juegos de preguntas; los de acertar y fallar son los de los juegos de mente (mente/sonido.ts). */
import { golpe, nota } from "@/games/templo/mesa/mesa-sonido";
import { vibra } from "@/games/chispa";

/** Los tambores del final: la marcha de la tribu que va delante. */
const tambor = (en: number, vol = 0.34) => (golpe(en, 0.13, 170, vol, 1), nota(96, en, 0.16, "sine", vol * 0.7, 58));

export const suenaPregunta = {
  /** El cuerno que llama a la tribu que sigue. */
  turno: () => (nota(294, 0, 0.2, "triangle", 0.13, 330), nota(440, 0.17, 0.42, "triangle", 0.15, 466), nota(220, 0.17, 0.42, "sine", 0.1)),
  /** El robo: el cuerno de alarma y un redoble. */
  robo: () => (nota(196, 0, 0.22, "sawtooth", 0.05, 392), nota(392, 0.2, 0.5, "sawtooth", 0.055, 415), [0.02, 0.11, 0.2, 0.27, 0.33, 0.38].forEach((t) => golpe(t, 0.05, 240, 0.26, 1.4)), vibra([30, 50, 30])),
  /** «¡Lo sé!»: cada quien tiene su nota, para saber quién tocó sin mirar. */
  sabe: (n: number) => (nota([392, 494, 587, 659, 784, 880][n % 6], 0, 0.32, "triangle", 0.22), nota([392, 494, 587, 659, 784, 880][n % 6] * 1.5, 0.07, 0.36, "triangle", 0.14), golpe(0, 0.05, 900, 0.24), vibra(28)),
  /** El corazón, en los últimos segundos. */
  late: (queda: number) => (golpe(0, 0.09, 130, 0.42, 1), nota(70, 0, 0.1, "sine", 0.3, 48), golpe(0.17, 0.08, 110, 0.28, 1), queda <= 2 && vibra(12)),
  /** Otra pista. */
  pista: () => (golpe(0, 0.16, 3600, 0.12, 0.7), nota(587, 0.03, 0.2, "sine", 0.07)),
  /** La respuesta quedó puesta. */
  puesta: () => (golpe(0, 0.05, 620, 0.26, 1.2), nota(330, 0, 0.1, "triangle", 0.1)),
  marcha: () => {
    [0, 0.42, 0.84, 1.05, 1.26, 1.68, 2.1, 2.52, 2.73, 2.94].forEach((t, i) => tambor(t, i % 3 ? 0.26 : 0.36));
    [[294, 0], [440, 0.42], [440, 0.84], [587, 1.26], [523, 1.89], [440, 2.1], [587, 2.52]].forEach(([f, t]) => (nota(f, t, 0.46, "triangle", 0.15), nota(f / 2, t, 0.46, "sine", 0.09)));
  },
};
