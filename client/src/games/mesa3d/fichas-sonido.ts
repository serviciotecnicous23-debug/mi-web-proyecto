/**
 * Los sonidos de las damas, el cuatro y el tres en raya (originales, hechos aquí): piedra que raspa y hace «clac», vidrio que tintinea,
 * bronce que rueda y una moneda que gira hasta quedarse quieta. En las rachas, cada golpe suena más alto que el anterior.
 */
import { batallaSonido, golpe, nota, soplo } from "../templo/mesa/mesa-sonido";

const azar = (a: number, b: number) => a + Math.random() * (b - a);
/** Cuánto sube el tono en el golpe `i` de una racha: dos notas de la escala cada vez. */
const sube = (i: number) => 2 ** ((Math.min(i, 6) * 2.4) / 12);

export const damasSonido = {
  /** Se levanta de su casilla. */
  alza() {
    golpe(0, 0.03, 1500, 0.4, 1.6);
    nota(470, 0, 0.09, "sine", 0.06, 720);
  },
  /** Resbala por el mármol. */
  resbala(ms: number, f = 1) {
    soplo(0, ms / 1000, 640, 960, { vol: 0.42 * f, q: 0.9, tiembla: 23, sube: 0.35 });
  },
  /** Se posa: un «clac» de piedra. */
  posa(f = 1) {
    golpe(0, 0.022, 2500, 0.95 * f, 1);
    golpe(0.003, 0.06, 980, 1.2 * f, 1.3);
    golpe(0, 0.08, 300, 0.7 * f, 1);
    nota(590, 0, 0.06, "triangle", 0.13 * f, 300);
  },
  /** Un toquecito de impaciencia: le toca comer. */
  toquecito() {
    golpe(0, 0.025, 1900, 0.28, 1.5);
    golpe(0, 0.04, 760, 0.26, 1.4);
  },
  /** Tirita de miedo. */
  tirita: (ms: number) => batallaSonido.tirita(ms),
  /** Toma impulso y salta. */
  salta(i: number) {
    const t = sube(i);
    soplo(0, 0.34, 300 * t, 1150 * t, { vol: 0.24, q: 0.9, sube: 0.65 });
  },
  /** Arranca y embiste por el piso. */
  embiste(i: number) {
    const t = sube(i);
    soplo(0, 0.3, 380 * t, 1500 * t, { vol: 0.5, q: 0.9, tiembla: 30, sube: 0.85 });
  },
  /** El golpe de la que come: hondo, seco, y una nota que sube con la racha. */
  golpazo(i: number, f = 1) {
    const t = sube(i);
    batallaSonido.golpazo(0.62 * f);
    golpe(0, 0.03, 2700, 0.8 * f, 0.9);
    nota(311 * t, 0, 0.3, "triangle", 0.2 * f, 262 * t);
    nota(622 * t, 0.01, 0.24, "sine", 0.1 * f);
  },
  /** La ficha comida se hace pedazos. */
  rompe: (f = 1) => batallaSonido.rompe("piedra", 0.72 * f),
  cascajo: (f = 1) => batallaSonido.cascajo("piedra", f),
  /** Gira como un trompo por el aire. */
  trompo(ms: number) {
    soplo(0, ms / 1000, 1500, 700, { vol: 0.3, q: 2.2, tiembla: 27, sube: 0.12 });
  },
  /** Pega contra el borde de madera. */
  madera(f = 1) {
    golpe(0, 0.05, 620, 1.5 * f, 1.4);
    golpe(0, 0.03, 1350, 0.9 * f, 1.5);
    nota(196, 0, 0.16, "triangle", 0.24 * f, 128);
  },
  /** Parte en dos a la otra, de canto. */
  sierra(i: number, f = 1) {
    batallaSonido.tajo(0.8 * f);
    this.golpazo(i, 0.8 * f);
  },
  /** Rueda de canto por el piso. */
  rueda(ms: number) {
    soplo(0, ms / 1000, 760, 520, { vol: 0.34, q: 1.1, tiembla: 15, sube: 0.1 });
  },
  /** Cae de canto y se queda temblando hasta acostarse. */
  acuesta(f = 1) {
    for (let k = 0, t = 0; k < 5; k++, t += 0.085 - k * 0.014) {
      golpe(t, 0.02, 1900 + k * 160, 0.62 * f * (1 - k * 0.15), 1.6);
      golpe(t, 0.04, 820, 0.5 * f * (1 - k * 0.15), 1.5);
    }
  },
  /** El trineo de la dama, cada vez más rápido. */
  trineo(ms: number) {
    soplo(0, ms / 1000, 420, 1500, { vol: 0.62, q: 0.8, tiembla: 19, sube: 0.9 });
    nota(180, 0, ms / 1000, "triangle", 0.09, 420);
  },
  /** Frena de lado. */
  derrape(ms: number) {
    soplo(0, ms / 1000, 1700, 620, { vol: 0.62, q: 1.3, tiembla: 41, sube: 0.08 });
  },
  /** La racha: una llamada corta que crece con las que lleva (2, 3, 4…). */
  racha(k: number) {
    const base = 523 * 2 ** (((Math.min(k, 6) - 2) * 2) / 12);
    for (const [i, m] of [1, 1.25, 1.5].entries()) nota(base * m, i * 0.06, 0.22 + i * 0.07, "triangle", 0.15);
    nota(base * 2, 0.18, 0.34, "sine", 0.08);
  },
  /** La segunda ficha cae del cielo y se encaja. */
  cae: () => soplo(0, 0.3, 1900, 620, { vol: 0.3, q: 1.3, sube: 0.8 }),
  encaja() {
    batallaSonido.golpazo(0.5);
    this.posa(1);
    nota(392, 0, 0.5, "triangle", 0.16);
  },
  /** La corona da sus vueltas y se asienta. */
  corona() {
    for (let i = 0; i < 6; i++) nota(1480 + i * 90, i * 0.055, 0.09, "sine", 0.05);
  },
  acorde() {
    for (const [i, f] of [523, 659, 784, 1047].entries()) nota(f, i * 0.035, 0.95 - i * 0.08, "triangle", 0.13);
    nota(2093, 0.14, 0.6, "sine", 0.05);
  },
  /** Las compañeras festejan: cada una, su nota. */
  ola(i: number, f = 1) {
    nota([523, 587, 659, 784, 880, 1047, 1175, 1319][Math.min(i, 7)], 0, 0.2, "triangle", 0.1 * f);
    golpe(0, 0.035, 1100, 0.45 * f, 1.5);
  },
  /** No se puede mover ninguna. */
  trancada() {
    for (const [i, f] of [392, 330, 262].entries()) nota(f, i * 0.17, 0.34, "triangle", 0.17, f * 0.96);
  },
};

export const cuatroSonido = {
  /** La ficha se asoma arriba de su columna. */
  asoma() {
    golpe(0, 0.03, 2100, 0.4, 1.6);
    nota(880, 0, 0.1, "sine", 0.05, 990);
  },
  /** Baja por el vidrio. */
  baja(ms: number) {
    soplo(0, ms / 1000, 700, 1800, { vol: 0.13, q: 1.2, sube: 0.9 });
  },
  /** Choca con la de abajo, y el vidrio tintinea. `f`, de 0 a 1: de qué tan alto viene. */
  choca(f: number) {
    golpe(0, 0.028, 2300, 1.05 * f, 1);
    golpe(0, 0.07, 760, 1.5 * f, 1.2);
    golpe(0, 0.12, 240, 0.9 * f, 1);
    for (const [h, v] of [[587, 0.13], [1245, 0.075], [2093, 0.04]] as const) nota(h * azar(0.985, 1.015), 0, 0.3, "triangle", v * f);
    for (let i = 0; i < 4; i++) nota(azar(2500, 4300), 0.015 + i * 0.03, 0.16, "sine", 0.04 * f);
  },
  /** Se enciende una de las que ganaron. */
  enciende(i: number) {
    const f = [523, 659, 784, 1047, 1319, 1568, 2093][Math.min(i, 6)];
    nota(f, 0, 0.6, "triangle", 0.19);
    nota(f * 2, 0.01, 0.4, "sine", 0.07);
    golpe(0, 0.03, 2600, 0.4, 1.4);
  },
  /** El rayo que las cruza. */
  rayo() {
    soplo(0, 0.4, 700, 3600, { vol: 0.34, q: 1.2, sube: 0.55 });
    for (const [i, f] of [1047, 1319, 1568, 2093].entries()) nota(f, 0.16 + i * 0.045, 0.5, "triangle", 0.1);
  },
  /** Se corre el pestillo y la compuerta se abre. */
  compuerta() {
    golpe(0, 0.03, 1800, 1, 1.2);
    golpe(0.09, 0.035, 1300, 1.1, 1.2);
    nota(233, 0.09, 0.2, "triangle", 0.18, 147);
    soplo(0.1, 0.24, 900, 420, { vol: 0.34, q: 2, tiembla: 34, sube: 0.2 });
    golpe(0.3, 0.1, 420, 1.2, 1);
  },
  /** Una ficha que pega en la mesa o contra otra. */
  rueda(f: number) {
    golpe(0, 0.03, azar(1100, 2400), 0.7 * f, 1.7);
    golpe(0, 0.05, azar(480, 820), 0.7 * f, 1.4);
    nota(azar(520, 1250), 0, 0.14, "triangle", 0.07 * f);
  },
};

export const tresSonido = {
  /** Un brazo de la equis que se clava: seco, piedra y bronce. El segundo suena más alto. */
  brazo(i: number) {
    const t = i ? 1.335 : 1;
    golpe(0, 0.022, 2700, 1.2, 0.9);
    golpe(0, 0.07, 880 * t, 1.6, 1.2);
    golpe(0, 0.12, 230, 1, 1);
    for (const [h, v] of [[392, 0.16], [1046, 0.08], [1760, 0.045]] as const) nota(h * t, 0, 0.32, "triangle", v);
  },
  /** El aro que gira como una moneda: cada vuelta más corta, hasta quedarse quieto. `vueltas`: cuándo pega en la losa (en ms) y con cuánta fuerza. */
  moneda(vueltas: [ms: number, f: number][]) {
    for (const [t, f] of vueltas) {
      golpe(t / 1000, 0.018, 2300, 0.75 * f, 1.5);
      golpe(t / 1000, 0.035, 940, 0.6 * f, 1.5);
      nota(1180, t / 1000, 0.07, "triangle", 0.075 * f);
    }
  },
  /** Queda plano. */
  plano() {
    golpe(0, 0.05, 1050, 1, 1.3);
    nota(523, 0, 0.16, "triangle", 0.12, 440);
  },
  /** La grieta de luz que corre por la losa. */
  grieta(ms: number) {
    soplo(0, ms / 1000, 520, 2800, { vol: 0.5, q: 1, tiembla: 36, sube: 0.8 });
    for (let t = 0; t < ms; t += azar(38, 66)) golpe(t / 1000, 0.022, azar(1500, 3200), 0.45 + (0.35 * t) / ms, 2.1);
    nota(262, 0, ms / 1000, "triangle", 0.1, 784);
  },
  /** Una pieza salta al pasarle la luz por debajo (y la nota sube). */
  salta(i: number) {
    nota([659, 784, 1047][i % 3], 0, 0.5, "triangle", 0.19);
    nota([1319, 1568, 2093][i % 3], 0.02, 0.35, "sine", 0.07);
  },
  /** Las del que perdió se parten y se hunden. */
  quiebra() {
    batallaSonido.rompe("piedra", 0.5);
  },
  /** La losa se ladea, y las piezas corren y topan. */
  ladea(f = 1) {
    soplo(0, 0.3, 420, 700, { vol: 0.45 * f, q: 0.9, tiembla: 18, sube: 0.4 });
  },
  topan(f = 1) {
    for (let i = 0; i < 4; i++) golpe(i * 0.022, 0.03, azar(900, 1900), 0.62 * f, 1.6);
    nota(330, 0, 0.14, "triangle", 0.11 * f, 262);
  },
};
