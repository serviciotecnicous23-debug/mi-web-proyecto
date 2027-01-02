/** Los sonidos de Trigo, Familias, Panes y Cordón que no traen los demás: con cuerpo entre 400 y 3000 Hz, para la bocina de un teléfono. */
import { golpe, nota } from "@/games/templo/mesa/mesa-sonido";

export const suena3 = {
  /** La cuerda que ata la gavilla. */
  ata: () => (golpe(0, 0.06, 1500, 0.3, 2), golpe(0.05, 0.05, 2400, 0.2, 2), nota(420, 0, 0.08, "triangle", 0.14, 640)),
  /** Un bulto que cae con su peso; `n` sube el tono. */
  bulto: (n = 0) => (golpe(0, 0.09, 520 + Math.min(n, 24) * 35, 0.4, 1.1), nota(300 + Math.min(n, 24) * 14, 0, 0.12, "sine", 0.18, 180)),
  /** La raíz que se arranca y el fuego que la prende. */
  quema() {
    golpe(0.05, 0.16, 620, 0.34, 1);
    golpe(0.34, 0.5, 900, 0.16, 0.6);
    for (let i = 0; i < 9; i++) golpe(0.36 + i * 0.07 + ((i * 37) % 11) / 300, 0.025, 2000 + ((i * 53) % 9) * 130, 0.2, 2.5);
  },
  viento: () => (golpe(0, 0.7, 800, 0.12, 0.5), golpe(0.12, 0.6, 1500, 0.08, 0.7)),
  /** Una puerta de madera que se cierra. */
  puerta: () => (golpe(0, 0.16, 430, 0.5, 1.2), nota(190, 0, 0.22, "triangle", 0.22, 120)),
  /** Una hoja seca que cae dando vueltas. */
  seca: () => [0, 0.14, 0.31, 0.5].forEach((t, i) => golpe(t, 0.07, 2900 - i * 260, 0.13 - i * 0.015, 1.4)),
  /** El pan que se parte: corteza que cruje. */
  pan: () => [0, 0.025, 0.06].forEach((t, i) => golpe(t, 0.045, 1900 - i * 420, 0.3, 1.8)),
  /** El cordón que se tensa, y el que se afloja. */
  tensa: () => (nota(440, 0, 0.18, "triangle", 0.18, 660), golpe(0, 0.04, 2200, 0.16, 2)),
  afloja: () => nota(520, 0, 0.4, "triangle", 0.14, 270),
};
