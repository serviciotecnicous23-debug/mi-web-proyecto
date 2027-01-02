/**
 * Cómo suena el dominó: marfil contra piedra. Está hecho para la bocina de un teléfono, que no da lo hondo: el chasquido va arriba
 * (2000 a 3000 Hz) y el cuerpo del golpe entre 500 y 1500 Hz. El doble, que cae atravesado, suena más grave.
 */
import { golpe, nota, soplo } from "../templo/mesa/mesa-sonido";

const azar = (a: number, b: number) => a + Math.random() * (b - a);
/** Dos fichas que se tocan. */
const clac = (t: number, f = 1, tono = 1) => (golpe(t, 0.026, 2300 * tono * azar(0.94, 1.06), 0.5 * f, 2.6), golpe(t + 0.002, 0.05, 1050 * tono * azar(0.96, 1.04), 0.62 * f, 1.8));
/** Una escala que nunca suena mal, para lo que se cuenta de a uno. */
const ESCALA = [0, 2, 4, 7, 9];
const grado = (i: number) => 523 * 2 ** ((ESCALA[i % 5] + 12 * Math.floor(i / 5)) / 12);

export const dominoSonido = {
  /** Las fichas boca abajo que dan vueltas en la mesa, con su ruido de piedritas. */
  revuelve(ms: number) {
    const d = ms / 1000;
    soplo(0, d, 900, 1300, { vol: 0.55, q: 0.7, tiembla: 13 });
    for (let t = 0.02; t < d; t += azar(0.016, 0.046)) clac(t, azar(0.5, 1.5) * Math.sin((t / d) * Math.PI) ** 0.5, azar(0.85, 1.5));
  },
  /** Una ficha que llega a su atril (`i`: cuántas van). */
  llega(i = 0) {
    clac(0, 1.05, 1.12 + (i % 7) * 0.035);
  },
  /** Se levanta del atril. */
  alza() {
    golpe(0, 0.022, 2700, 0.4, 3);
    soplo(0.01, 0.16, 700, 1500, { vol: 0.12, q: 0.9 });
  },
  /** Resbala por la piedra hasta la fila. */
  resbala(ms: number) {
    soplo(0, ms / 1000, 1500, 900, { vol: 0.6, q: 0.9, tiembla: 38, sube: 0.15 });
  },
  /** Encaja contra la otra, sin golpear. */
  encaja(doble = false) {
    clac(0, 2.1, doble ? 0.78 : 1);
    clac(0.05, 0.7, 1.25);
  },
  /** La ficha golpeada contra la mesa: el chasquido, el cuerpo de la piedra y las demás que repican. */
  golpea(f = 1, doble = false) {
    const g = doble ? 0.74 : 1;
    golpe(0, 0.02, 2900 * g, 1.5 * f, 0.7);
    golpe(0, 0.075, 1250 * g, 2.1 * f, 0.9);
    golpe(0, 0.13, 620 * g, 1.9 * f, 1);
    nota(430 * g, 0, 0.1, "triangle", 0.3 * f, 150 * g);
    nota(170 * g, 0, 0.2, "sine", 0.4 * f, 62);
    for (let i = 0; i < Math.round(2 + 5 * f); i++) clac(0.055 + i * azar(0.022, 0.045), 0.4 * f * 0.78 ** i, azar(0.9, 1.35));
  },
  /** El martillazo: la mesa entera lo siente, y las fichas de la fila brincan y vuelven a caer. */
  martillo(f = 1, doble = false) {
    this.golpea(1.05 * f, doble);
    soplo(0.01, 0.5, 900, 260, { vol: 0.55 * f, q: 0.7, sube: 0.03 });
    for (let i = 0; i < 9; i++) clac(0.19 + azar(0, 0.2), azar(0.15, 0.36) * f, azar(0.8, 1.3));
  },
  /** El último golpe de la mano: el más grande, y la campanada de quien se quedó sin fichas. */
  domino() {
    this.martillo(1.15, true);
    for (const [i, h] of [523, 659, 784, 1047, 1319].entries()) nota(h, 0.12 + i * 0.055, 1.1, "triangle", 0.15);
    nota(2093, 0.42, 0.9, "sine", 0.07);
  },
  /** La ola que corre por la fila (`k`: de 0 a 1, qué tan lejos va). */
  ola(k: number) {
    clac(0, 0.95 * (1 - k * 0.5), 1 + k * 0.5);
  },
  /** Quien pasa toca la mesa con la ficha. */
  toca(i = 0) {
    golpe(0, 0.055, i ? 720 : 800, 2.2, 1.5);
    golpe(0, 0.02, 2200, 0.65, 1.4);
    nota(i ? 330 : 350, 0, 0.07, "triangle", 0.28, 190);
  },
  /** Una ficha que sale del pozo. */
  roba() {
    soplo(0, 0.2, 900, 1500, { vol: 0.75, q: 1, tiembla: 30 });
    clac(0.02, 1.2, 1.2);
  },
  /** ¡Le queda una sola! */
  una() {
    nota(1319, 0, 0.5, "triangle", 0.16);
    nota(1976, 0.09, 0.7, "sine", 0.1);
  },
  /** La tranca: la fila se aprieta ficha contra ficha, cada vez más arriba. */
  aprieta(k: number) {
    clac(0, 1.1, 0.8 + k * 0.6);
    nota(300 + 260 * k, 0, 0.09, "triangle", 0.1);
  },
  /** Ya no cabe nada: un golpe sordo y las dos puntas que se encienden. */
  cierra() {
    golpe(0, 0.1, 560, 3, 1.1);
    golpe(0, 0.03, 1900, 1, 0.9);
    clac(0.01, 1.2, 0.7);
    nota(440, 0.05, 0.55, "triangle", 0.2, 392);
    nota(554, 0.05, 0.55, "triangle", 0.16, 494);
  },
  /** Un atril que se vuelca y enseña sus fichas. */
  vuelca() {
    clac(0, 1.05, azar(0.9, 1.2));
  },
  /** Cada ficha que se cuenta canta un grado más arriba. */
  cuenta(i: number) {
    nota(grado(i % 13), 0, 0.16, "triangle", 0.2);
    golpe(0, 0.02, 2400, 0.32, 2.6);
  },
  /** Los puntos salen volando hacia el marcador… */
  vuelan() {
    soplo(0, 0.5, 600, 2200, { vol: 0.26, q: 1.2, sube: 0.7 });
  },
  /** …y llegan. */
  anota() {
    for (const [i, h] of [784, 988, 1175, 1568].entries()) nota(h, i * 0.05, 0.42, "triangle", 0.17);
    clac(0, 0.5, 1.2);
  },
  /** La fila que se cae: cada ficha un poco más arriba que la anterior. */
  cae(k: number) {
    clac(0, 1.6 + 0.8 * k, 0.78 + 0.62 * k);
    nota(330 * 2 ** (k * 1.6), 0, 0.1, "triangle", 0.13);
  },
  /** Se pone de pie. */
  para(k: number) {
    clac(0, 0.8, 1.1 + k * 0.5);
  },
};
