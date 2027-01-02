/**
 * Los sonidos del reversi, el go y el mancala (originales, hechos aquí): hueso que pega seco en la madera, piedra que hace «tac» en el
 * tablero hueco y tintinea al caer sobre otra, semillas de vidrio que llueven en su hoyo. En las rachas cada golpe suena más alto que el
 * anterior, y todo lleva su cuerpo entre 400 y 3000 Hz, que es lo que da la bocina de un teléfono.
 */
import { batallaSonido, golpe, nota, soplo } from "../templo/mesa/mesa-sonido";

const azar = (a: number, b: number) => a + Math.random() * (b - a);
/** La nota `i` de una escala de cinco, que siempre suena bien, desde `base`. */
const ESCALA = [0, 2, 4, 7, 9];
const sube = (i: number, base: number, tope = 16) => {
  const k = Math.min(Math.max(0, i), tope);
  return base * 2 ** ((ESCALA[k % 5] + 12 * Math.floor(k / 5)) / 12);
};

export const reversiSonido = {
  /** Sale de la fila de su bandeja. */
  saca() {
    golpe(0, 0.018, 2900, 0.3, 2);
    golpe(0.03, 0.02, 2300, 0.24, 2);
    soplo(0.02, 0.2, 700, 1500, { vol: 0.09, q: 0.9, sube: 0.7 });
  },
  /** El golpe seco contra la madera. */
  posa(f = 1) {
    golpe(0, 0.02, 2500, 0.75 * f, 1);
    golpe(0, 0.06, 1000, 1.25 * f, 1.2);
    golpe(0, 0.09, 340, 0.8 * f, 1);
    nota(430, 0, 0.09, "triangle", 0.17 * f, 250);
  },
  /** Cae ya volteada: la que sigue suena más alto. */
  voltea(i: number, f = 1) {
    const t = sube(i, 440, 14);
    nota(t, 0, 0.24, "triangle", 0.15 * f);
    nota(t * 2, 0.004, 0.13, "sine", 0.06 * f);
    golpe(0, 0.028, 1750, 0.42 * f, 1.6);
  },
  /** El tablero entero lo siente. */
  cimbra() {
    batallaSonido.golpazo(0.42);
    for (const [f, v] of [[392, 0.1], [523, 0.1], [659, 0.09], [784, 0.08]] as const) nota(f, 0.02, 0.75, "triangle", v);
  },
  /** La esquina se clava, y un brillo corre por los dos bordes. */
  esquina() {
    for (let i = 0; i < 9; i++) nota(sube(i, 784, 12), 0.05 + i * 0.062, 0.2, "sine", 0.085);
    nota(1568, 0.66, 0.9, "sine", 0.13);
    nota(2352, 0.67, 0.6, "sine", 0.05);
  },
  /** No tiene dónde poner: dos golpecitos en la bandeja y dos notas que bajan. */
  pasa() {
    golpe(0, 0.05, 820, 0.5, 1.8);
    golpe(0.15, 0.05, 700, 0.42, 1.8);
    nota(523, 0.02, 0.2, "triangle", 0.12);
    nota(415, 0.2, 0.34, "triangle", 0.12);
  },
  /** Se barren hacia las dos orillas. */
  recoge(cuantas: number) {
    soplo(0, 0.5, 420, 1100, { vol: 0.26, q: 0.8, tiembla: 24, sube: 0.5 });
    for (let i = 0; i < Math.min(18, cuantas); i++) golpe(0.22 + i * 0.022 + azar(0, 0.015), 0.022, azar(1500, 2600), 0.28, 1.8);
  },
  /** Una ficha contada (`sola`: la cuenta ya solo sigue para quien ganó). */
  cuenta(i: number, sola: boolean) {
    nota(330 * 2 ** (Math.min(i, 44) / 24), 0, sola ? 0.2 : 0.1, "triangle", sola ? 0.17 : 0.1);
    golpe(0, 0.022, sola ? 1500 : 1950, sola ? 0.6 : 0.36, 1.6);
  },
  /** La raya dorada donde quedó cada quien. */
  frontera() {
    soplo(0, 0.34, 900, 2600, { vol: 0.12, q: 1.6, sube: 0.7 });
    nota(988, 0.06, 0.4, "sine", 0.1);
  },
  /** Las que sobran, de alegría. */
  sobra(i: number) {
    nota(sube(i, 523, 14), 0, 0.2, "triangle", 0.13);
    golpe(0, 0.02, 2100, 0.22, 1.8);
  },
};

export const goSonido = {
  /** Una piedra que sale de entre las otras en su cuenco. */
  saca() {
    for (let i = 0; i < 3; i++) golpe(i * 0.026 + azar(0, 0.01), 0.018, azar(1900, 3000), 0.32, 2.2);
  },
  /** El «tac» hondo: piedra contra un tablero grueso y hueco. */
  tac(f = 1) {
    golpe(0, 0.016, 2700, 0.85 * f, 1);
    golpe(0, 0.05, 880, 1.45 * f, 1.5);
    golpe(0, 0.11, 420, 1.25 * f, 1.6);
    nota(620, 0, 0.075, "triangle", 0.2 * f, 330);
    nota(212, 0, 0.26, "sine", 0.3 * f, 176);
  },
  /** Se desliza un pelito hasta su cruce. */
  desliza() {
    soplo(0, 0.11, 1900, 1100, { vol: 0.2, q: 1.5, sube: 0.2 });
  },
  /** Las de un grupo en peligro tiritan. */
  tirita(ms: number, f = 1) {
    for (let t = 0; t < ms / 1000; t += 0.052) golpe(t, 0.014, azar(2000, 3000), 0.4 * f, 3);
    nota(311, 0, ms / 1000, "triangle", 0.05 * f, 262);
  },
  /** El grupo se afloja. */
  afloja() {
    golpe(0, 0.05, 640, 0.7, 1.4);
    soplo(0, 0.2, 500, 1300, { vol: 0.16, q: 0.9, sube: 0.7 });
  },
  /** Una que se levanta. */
  alza(i: number) {
    nota(sube(i, 392, 15), 0, 0.14, "sine", 0.07, sube(i, 392, 15) * 1.5);
  },
  /** Cae en la tapa, sobre las otras. */
  cae(i: number, f = 1) {
    const t = sube(i, 784, 11);
    golpe(0, 0.02, 2700, 0.62 * f, 1.6);
    golpe(0.004, 0.035, 1250, 0.55 * f, 1.8);
    nota(t, 0, 0.2, "sine", 0.13 * f);
    nota(t * 2.76, 0.002, 0.09, "sine", 0.045 * f);
    golpe(0.07, 0.016, 3000, 0.22 * f, 2);
  },
  /** Cayó un grupo grande. */
  grande(n: number) {
    const f = Math.min(1, 0.55 + n * 0.035);
    golpe(0, 0.12, 560, 1.2 * f, 1);
    for (const [q, v] of [[392, 0.1], [587, 0.1], [784, 0.09], [1175, 0.06]] as const) nota(q, 0.01, 0.9, "triangle", v * f);
  },
  /** La piedra que se ofrece al pasar. */
  ofrece() {
    nota(440, 0, 0.3, "sine", 0.09, 587);
  },
  /** Toca la tapa con suavidad. */
  toca() {
    golpe(0, 0.05, 760, 0.85, 2);
    nota(523, 0, 0.3, "triangle", 0.12);
  },
  /** Un punto que se enciende. */
  punto(i: number, blanca: boolean) {
    nota(sube(i % 11, blanca ? 659 : 392, 11), 0, 0.15, blanca ? "sine" : "triangle", 0.1);
    golpe(0, 0.016, blanca ? 2600 : 1700, 0.2, 2);
  },
  /** El medio punto de las blancas. */
  medio() {
    nota(1319, 0, 0.14, "sine", 0.12);
    nota(1760, 0.07, 0.4, "sine", 0.12);
  },
  /** Ganó quien tiene más tablero. */
  gana() {
    [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.075, 0.5, "triangle", 0.13));
    nota(262, 0, 0.8, "triangle", 0.12);
  },
};

export const mancalaSonido = {
  /** Un puñado que sale de su hoyo. */
  puno(n: number) {
    soplo(0, 0.2, 600, 1500, { vol: 0.14, q: 0.9, sube: 0.6 });
    for (let i = 0; i < Math.min(9, n + 2); i++) {
      const t = i * 0.02 + azar(0, 0.014);
      golpe(t, 0.018, azar(1700, 3200), 0.34, 2);
      nota(azar(1500, 2600), t, 0.05, "sine", 0.035);
    }
  },
  /** Una semilla que cae en su hoyo; con otras adentro, tintinea. */
  semilla(i: number, hay: number) {
    const t = sube(i, 659, 13);
    nota(t, 0, 0.19, "sine", 0.15);
    nota(t * 2.4, 0.002, 0.08, "sine", 0.05);
    golpe(0, 0.04, 760, 0.62, 1.6);
    golpe(0, 0.016, 2500, 0.38, 1.8);
    if (hay > 1) golpe(0.055, 0.016, azar(2300, 3100), 0.26, 2);
  },
  /** La última cayó en su granero. */
  granero() {
    [659, 831, 988, 1319].forEach((f, i) => nota(f, i * 0.07, 0.5, "triangle", 0.13));
    nota(1976, 0.28, 0.7, "sine", 0.07);
  },
  /** Queda sola un instante. */
  sola() {
    nota(1175, 0, 0.5, "sine", 0.085, 1245);
    nota(1760, 0.1, 0.4, "sine", 0.04);
  },
  /** El puñado salta. */
  salta(f: number) {
    golpe(0, 0.07, 620, 1.3 * f, 1.1);
    golpe(0, 0.025, 2100, 0.8 * f, 1);
    nota(330, 0, 0.14, "triangle", 0.2 * f, 196);
    soplo(0.02, 0.44, 420, 1900, { vol: 0.3 * f, q: 0.9, sube: 0.7 });
  },
  /** La lluvia en el granero: una por una, cada vez más alto. */
  llueve(i: number, total: number) {
    const t = sube(i + Math.max(0, 9 - total), 523, 16);
    nota(t, 0, 0.17, "triangle", 0.12);
    nota(t * 2.4, 0.002, 0.07, "sine", 0.04);
    golpe(0, 0.03, azar(900, 1300), 0.5, 1.8);
    golpe(0, 0.014, 2700, 0.3, 2);
  },
  /** El montón se asienta. */
  asienta(f: number) {
    golpe(0, 0.1, 480, 1.1 * f, 1);
    for (const [q, v] of [[523, 0.1], [784, 0.09], [1047, 0.07]] as const) nota(q, 0.01, 0.7, "triangle", v * f);
  },
  /** La mano barre un hoyo al pasar. */
  barre(i: number) {
    soplo(0, 0.17, 520 + i * 60, 1200 + i * 120, { vol: 0.18, q: 0.9, tiembla: 26, sube: 0.5 });
    golpe(0.03, 0.02, azar(1700, 2800), 0.34, 2);
  },
  /** Los dos graneros cuentan a la vez. */
  cuenta(i: number, sola: boolean) {
    nota(392 * 2 ** (Math.min(i, 40) / 22), 0, sola ? 0.2 : 0.09, "triangle", sola ? 0.17 : 0.11);
    golpe(0, 0.018, sola ? 1700 : 2300, sola ? 0.5 : 0.3, 1.8);
  },
  /** El que ganó desborda de luz. */
  desborda() {
    soplo(0, 0.5, 500, 2600, { vol: 0.2, q: 0.9, sube: 0.85 });
    [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, 0.06 + i * 0.07, 0.6, "triangle", 0.12));
    nota(2093, 0.44, 0.9, "sine", 0.06);
  },
};
