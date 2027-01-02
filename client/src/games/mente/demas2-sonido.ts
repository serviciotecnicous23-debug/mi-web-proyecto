/** Los sonidos propios de ¿Dónde fue?, Los graneros de José y La oveja perdida: hechos en el momento, con notas y ruido filtrado. */
import { golpe, nota, soplo } from "@/games/templo/mesa/mesa-sonido";

export const son = {
  /** El alfiler que clava el mapa: madera y un toque seco de metal. */
  clava: () => (golpe(0, 0.07, 520, 0.4, 1.2), golpe(0, 0.025, 2600, 0.2, 3), nota(190, 0, 0.12, "triangle", 0.22, 90)),
  /** La línea que corre hasta el lugar: un silbido suave que sube. */
  traza: () => nota(420, 0, 0.62, "sine", 0.06, 880),
  /** Una banderita del recorrido: sube de tono con cada una. */
  marca: (n: number) => (nota(440 * 2 ** (n / 12), 0, 0.22, "triangle", 0.15), golpe(0, 0.03, 1900, 0.12, 2)),
  /** Granos que caen en el granero. */
  granos: (n = 9) => { for (let i = 0; i < n; i++) golpe(0.08 + i * 0.04 + Math.random() * 0.02, 0.03, 1900 + Math.random() * 1500, 0.11, 3); },
  /** Un costal que cae pesado. */
  costal: (t = 0) => (golpe(t, 0.11, 430, 0.34, 0.9), nota(120, t, 0.1, "sine", 0.18, 80)),
  /** La hoja del año que se voltea. */
  hoja: () => (soplo(0, 0.32, 900, 3400, { vol: 0.16 }), golpe(0.34, 0.06, 1300, 0.14, 1)),
  /** La gente que recibe pan y se va contenta. */
  contentos: (n = 0) => [523, 659, 784].forEach((f, i) => nota(f * 2 ** (n / 12), i * 0.09, 0.2, "triangle", 0.11)),
  /** Estrellas al volver a casa. */
  estrellas: () => [1047, 1319, 1568, 2093, 1760].forEach((f, i) => nota(f, i * 0.13, 0.5, "sine", 0.07)),
  /** La oveja que brinca a los hombros. */
  brinco: () => (nota(330, 0, 0.22, "triangle", 0.18, 740), golpe(0.3, 0.07, 500, 0.24)),
  /** El sobresalto: la llama que se ahoga y vuelve. */
  susto: () => (soplo(0, 0.25, 1600, 400, { vol: 0.22 }), soplo(0.42, 0.22, 500, 2200, { vol: 0.13 })),
};
