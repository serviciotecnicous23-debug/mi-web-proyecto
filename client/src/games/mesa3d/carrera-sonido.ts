/**
 * Los sonidos del ludo, el parchís y el backgammon, hechos aquí con osciladores y ruido. Están pensados para la bocina de un teléfono:
 * el cuerpo de cada golpe va entre 400 y 3000 Hz, y lo que va en fila (los pasos, las fichas que se guardan) sube de tono.
 */
import { golpe, nota, soplo } from "../templo/mesa/mesa-sonido";

const az = (a: number, b: number) => a + Math.random() * (b - a);
/** La escala mayor, para lo que sube paso a paso. */
const ESCALA = [0, 2, 4, 5, 7, 9, 11];
const sube = (base: number, k: number) => base * 2 ** ((ESCALA[((k % 7) + 7) % 7] + 12 * Math.floor(k / 7)) / 12);

export const suena = {
  // ---------------------------------------------------------------- el dado
  /** El dado en la mano, antes de soltarlo. */
  agita() {
    for (let i = 0; i < 4; i++) golpe(i * 0.045 + az(0, 0.012), 0.03, az(1500, 2300), 0.3, 2.6);
  },
  /** El dado que pega en la madera (o en otro dado: `hueso`). */
  bota(f = 1, hueso = false) {
    golpe(0, 0.05, hueso ? 2300 : 1150 * az(0.9, 1.12), 0.95 * f, 1.8);
    golpe(0, 0.025, 2900, 0.42 * f, 1.4);
    nota((hueso ? 980 : 520) * az(0.94, 1.06), 0, 0.07, "triangle", 0.2 * f, hueso ? 640 : 290);
  },
  /** El seis (o el número que saca ficha). */
  buena() {
    [784, 1047, 1568].forEach((f, i) => nota(f, i * 0.075, 0.3, "triangle", 0.2 - i * 0.03));
    nota(2093, 0.16, 0.4, "sine", 0.06);
  },
  /** Los dobles: dos notas iguales y una arriba. */
  dobles() {
    [659, 659, 988].forEach((f, i) => nota(f, i * 0.11, 0.24, "triangle", 0.19));
  },

  // ---------------------------------------------------------------- andar
  /** Una casilla: la ficha pisa la piedra, y el tono sube con cada paso (`de`: cuántos van a ser). */
  paso(k: number, de = 6) {
    // en una cuenta larga no se llega tan arriba: sube la mitad
    const f = sube(440, de > 9 ? Math.floor(k / 2) : k);
    golpe(0, 0.035, 1350 + k * 45, 0.42, 2.2);
    nota(f, 0, 0.1, "triangle", 0.17, f * 0.97);
  },
  /** Pasa de un salto por encima de otra. */
  salta() {
    soplo(0, 0.2, 700, 1900, { vol: 0.13, q: 1, sube: 0.5 });
  },
  /** Cae con todo su peso. */
  pisa(f = 1) {
    golpe(0, 0.09, 460, 0.95 * f, 1.1);
    golpe(0, 0.035, 1700, 0.5 * f, 1.3);
    nota(230, 0, 0.14, "triangle", 0.24 * f, 118);
  },
  /** Brinca de su nido. */
  sale() {
    soplo(0, 0.34, 420, 1900, { vol: 0.2, q: 1.1, sube: 0.6 });
    nota(392, 0.02, 0.26, "triangle", 0.12, 820);
  },
  /** Las que comparten la casilla se hacen lugar. */
  roza() {
    golpe(0, 0.05, 900, 0.22, 1.6);
  },
  /** No puede: dos toquecitos que bajan. */
  nones() {
    nota(440, 0, 0.1, "triangle", 0.13, 400);
    nota(349, 0.13, 0.16, "triangle", 0.13, 311);
  },

  // ---------------------------------------------------------------- comer
  /** Tirita de miedo, cada vez más rápido. */
  tirita(ms: number) {
    for (let t = 0, k = 0; k < 1; k = (t * 1000) / ms, t += 0.08 - 0.045 * k) golpe(t, 0.018, az(1500, 2300), 0.2 + 0.28 * k, 2.6);
  },
  /** Toma impulso. */
  impulso(ms: number) {
    soplo(0, ms / 1000, 380, 1500, { vol: 0.2, q: 1, sube: 0.8 });
  },
  /** La pata que escarba, como un toro. */
  escarba() {
    soplo(0, 0.17, 1300, 620, { vol: 0.5, q: 0.8, sube: 0.25 });
  },
  /** El golpe: el hueco de la madera, el chasquido y el cuerpo. */
  golpazo(f = 1) {
    nota(150, 0, 0.2, "triangle", 0.3 * f, 58);
    golpe(0, 0.03, 2500, 1.1 * f, 0.7);
    golpe(0, 0.13, 760, 1.7 * f, 0.8);
    nota(420, 0, 0.12, "square", 0.1 * f, 120);
  },
  /** El acordeón: cada rebote, un resorte más corto. */
  resorte(k = 0) {
    nota(250 + k * 46, 0, 0.19, "triangle", 0.26, 560 + k * 80);
    nota(500 + k * 92, 0.01, 0.14, "sine", 0.09, 1000 + k * 120);
  },
  /** El coletazo: el aire y la bofetada. */
  coletazo() {
    soplo(0, 0.16, 700, 3000, { vol: 0.55, q: 1.2, sube: 0.7 });
  },
  /** Sale volando: un silbido que baja, con su tembleque. */
  vuela(ms: number, gira = false) {
    nota(1500, 0, ms / 1000, "sine", 0.1, 430);
    soplo(0, ms / 1000, 1500, 600, { vol: 0.14, q: 1.4, tiembla: gira ? 22 : 11, sube: 0.15 });
  },
  /** Rebota en la madera. */
  rebota(f = 1) {
    golpe(0, 0.07, 640, 1.1 * f, 1.5);
    golpe(0, 0.03, 1500, 0.5 * f, 2);
    nota(330, 0, 0.1, "triangle", 0.2 * f, 190);
  },
  /** Se bambolea: un toquecito por cada vuelta, más seguidos y más suaves. */
  bambolea(f = 1) {
    golpe(0, 0.03, az(900, 1150), 0.5 * f, 2.4);
  },
  /** Los puntos que se ganan: una escalerita de notas. */
  gana(n = 5) {
    for (let i = 0; i < n; i++) nota(sube(880, i), i * 0.055, 0.16, "triangle", 0.15);
    nota(sube(880, n), n * 0.055, 0.4, "sine", 0.12);
  },
  /** Se pierde la cuenta. */
  pierde() {
    nota(523, 0, 0.16, "triangle", 0.15, 494);
    nota(415, 0.14, 0.18, "triangle", 0.15, 392);
    nota(311, 0.3, 0.3, "triangle", 0.15, 262);
  },

  // ---------------------------------------------------------------- la barrera y los seises
  /** Las dos se juntan: un golpe seco y un brillo. */
  barrera() {
    golpe(0, 0.05, 1250, 1.2, 1.5);
    golpe(0.012, 0.04, 2100, 0.6, 2.2);
    nota(1319, 0.03, 0.5, "sine", 0.1);
    nota(1976, 0.05, 0.42, "sine", 0.055);
  },
  /** Choca contra la barrera y rebota. */
  choca() {
    golpe(0, 0.09, 620, 1.5, 1.1);
    golpe(0, 0.03, 1900, 0.8, 1.4);
    nota(262, 0.02, 0.2, "triangle", 0.24, 165);
  },
  /** El tercer seis: el dado se enoja. */
  enoja(ms: number) {
    for (let t = 0; t < ms / 1000; t += 0.062) golpe(t, 0.03, az(1100, 1500), 0.3 + 0.4 * ((t * 1000) / ms), 2);
    nota(311, 0, ms / 1000, "square", 0.035, 233);
  },
  /** El castigo: tres notas que bajan. */
  castigo() {
    [466, 392, 311].forEach((f, i) => nota(f, i * 0.13, 0.24, "triangle", 0.2, f * 0.94));
    golpe(0, 0.1, 520, 0.9, 1);
  },
  /** Cada tumbo de la ficha que vuelve a casa, más abajo que el anterior. */
  tumbo(k: number) {
    suena.rebota(0.8);
    nota(587 * 2 ** (-k / 4), 0, 0.2, "triangle", 0.14, 587 * 2 ** (-k / 4) * 0.8);
  },

  // ---------------------------------------------------------------- llegar y ganar
  /** La ficha salta a la meta. */
  alcorona() {
    soplo(0, 0.5, 500, 2600, { vol: 0.2, q: 1.1, sube: 0.7 });
    nota(523, 0, 0.5, "sine", 0.12, 1568);
  },
  /** Cae en la meta: el acorde. */
  corona(k = 0) {
    suena.pisa(0.7);
    const b = 523.25 * 2 ** ((k * 2) / 12);
    [1, 1.26, 1.5, 2, 3].forEach((x, i) => nota(b * x, 0.02 + i * 0.035, 1.05 - i * 0.1, i < 3 ? "triangle" : "sine", [0.17, 0.13, 0.12, 0.1, 0.045][i]));
  },
  /** Cada brinco de la ola. */
  ola(k: number) {
    nota(sube(523, k), 0, 0.26, "triangle", 0.15);
    golpe(0, 0.03, 1300, 0.26, 2);
  },

  // ---------------------------------------------------------------- las fichas del backgammon
  /** Una ficha que se apila (`k`: cuántas tiene debajo). */
  clac(k = 0, f = 1) {
    golpe(0, 0.035, 1500 + k * 90, 0.95 * f, 2);
    golpe(0.004, 0.06, 620 + k * 40, 0.6 * f, 1.6);
    golpe(0.032, 0.025, 2200 + k * 90, 0.3 * f, 3);
  },
  /** Se levanta de la pila. */
  levanta() {
    golpe(0, 0.03, 2000, 0.26, 2.4);
  },
  /** Gira como una moneda hasta quedarse. */
  moneda(ms: number) {
    for (let t = 0, d = 0.11; t < ms / 1000; t += d, d *= 0.84) golpe(t, 0.022, 1650 + t * 900, 0.5 * (1 - (t * 1000) / ms) + 0.12, 3);
  },
  /** Resbala por la madera hasta la bandeja. */
  resbala(ms: number) {
    soplo(0, ms / 1000, 900, 1500, { vol: 0.28, q: 0.9, tiembla: 30, sube: 0.3 });
  },
  /** Choca con las que ya salieron: cada una suena más arriba. */
  guarda(k: number, f = 1) {
    suena.clac(0, 0.9 * f);
    nota(sube(392, k), 0.01, 0.3, "triangle", 0.17 * f);
  },
  /** La cuenta del final, ficha por ficha. */
  cuenta(k: number) {
    nota(sube(392, k), 0, 0.2, "triangle", 0.17);
    nota(sube(784, k), 0.005, 0.12, "sine", 0.06);
  },
};
