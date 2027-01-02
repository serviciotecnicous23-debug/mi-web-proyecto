/**
 * Cómo suena la memoria: papel de hoja que se dobla, un golpe seco al asentar y campanitas cuando dos se encuentran. Hecho para la
 * bocina de un teléfono: el cuerpo entre 400 y 3000 Hz.
 */
import { golpe, nota, soplo } from "../templo/mesa/mesa-sonido";

export const memoriaSonido = {
  /** La hoja que se levanta y se dobla (`tapa`: de vuelta, un poco más hondo). */
  dobla(tapa = false) {
    soplo(0, 0.26, tapa ? 2600 : 1500, tapa ? 1200 : 3000, { vol: 0.42, q: 0.9, tiembla: 31, sube: 0.35 });
  },
  asienta() {
    golpe(0, 0.035, 1500, 0.55, 2.4);
    golpe(0.012, 0.07, 620, 0.5, 2);
  },
  /** Se levantan antes de volar. */
  impulso() {
    soplo(0, 0.5, 600, 2000, { vol: 0.32, q: 1.1, sube: 0.7 });
  },
  /** Ya están de cara: ¡pareja! (`racha`: cada una seguida suena un poco más arriba). */
  pareja(racha = 0) {
    const s = 2 ** (Math.min(racha, 5) / 12);
    [659, 880, 1109].forEach((f, i) => nota(f * s, i * 0.08, 0.4, "triangle", 0.17));
  },
  /** Se juntan de golpe. */
  junta(racha = 0) {
    const s = 2 ** (Math.min(racha, 5) / 12);
    golpe(0, 0.03, 2400, 0.9, 1);
    golpe(0, 0.09, 900, 1.2, 1.4);
    nota(420, 0, 0.12, "triangle", 0.2, 200);
    [1319, 1760, 2093].forEach((f, i) => nota(f * s, 0.03 + i * 0.045, 0.5, "sine", 0.09));
  },
  /** Salen volando al letrero… */
  vuela() {
    soplo(0, 0.45, 700, 2400, { vol: 0.26, q: 1.2, sube: 0.6 });
  },
  /** …y llegan. */
  llega(racha = 0) {
    const s = 2 ** (Math.min(racha, 5) / 12);
    nota(988 * s, 0, 0.16, "triangle", 0.18);
    nota(1319 * s, 0.08, 0.32, "triangle", 0.18);
    golpe(0, 0.03, 1700, 0.35, 3);
  },
  /** No eran: dos toquecitos de madera, hacia abajo. */
  falla() {
    golpe(0, 0.06, 700, 0.9, 3);
    nota(520, 0, 0.1, "triangle", 0.14, 420);
    golpe(0.15, 0.07, 520, 0.9, 3);
    nota(420, 0.15, 0.16, "triangle", 0.14, 320);
  },
  /** Una carta de la cascada que rebota en el suelo. */
  rebota(k: number) {
    golpe(0, 0.025, 1300 + 1500 * k, 0.28, 3);
    nota(523 * 2 ** (k * 1.5), 0, 0.09, "triangle", 0.07);
  },
};
