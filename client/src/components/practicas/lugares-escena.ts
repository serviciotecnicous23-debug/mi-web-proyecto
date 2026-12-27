// Dónde va cada uno en una escena con mesa (la práctica, su resultado, el salón y la lección) y dónde va el globo de quien
// habla. Aparte y sin pantalla, para probarlo con todos los personajes (server/academia-escena-globo.test.ts).
import type { CSSProperties } from "react";
import { ELENCO, datosDe, type IdActor } from "@/components/academia/actor/elenco";

/** Qué parte de cada figura se ve sobre la mesa (la llama es casi toda cabeza; los animales, de la cabeza a la cadera). */
const PARTE_VISIBLE: Partial<Record<IdActor, number>> = { llama: 0.8, paloma: 0.76, abeja: 0.78, pez: 0.8 };

/** El cuadro de un personaje: su alto, su ancho y su arriba, el alto de la figura dibujada (`figura`) y si es de la escena baja. */
export type Cuadro = { alto: number; ancho: number; top: number; figura: number; baja: boolean };

/**
 * Dónde va cada personaje en la escena: la cabeza arriba (la anfitriona un poco más alta) y el cuerpo hasta la mesa, que
 * tapa lo de abajo (lo que queda debajo del borde no se ve).
 */
export function encuadreEscena(id: IdActor, alto: number, mesa: number, grande: boolean, escala: number): Cuadro {
  const cabeza = alto * (escala < 1 ? 0.13 : 0.06);
  const visible = alto - mesa - cabeza;
  const baja = alto < 110;
  if (ELENCO[id].corte === "medio") {
    // (los maestros y Bernabé ya están dibujados de la cintura para arriba)
    const figura = (visible / (grande ? 0.95 : 0.86)) * escala;
    const caja = figura / 0.95;
    return { alto: Math.round(caja), ancho: Math.round(figura * 0.95), top: Math.round(cabeza - (1.02 - 0.95) * caja), figura, baja };
  }
  const parte = Math.min(0.95, (PARTE_VISIBLE[id] ?? 0.7) + (grande ? 0.12 : 0));
  const figura = (visible / parte) * escala;
  const caja = figura / 0.84;
  return { alto: Math.round(caja), ancho: Math.round(figura * 0.86), top: Math.round(cabeza - (0.975 - 0.84) * caja), figura, baja };
}

/**
 * Hasta dónde llega la cara de cada uno (la mejilla, el hocico o el pico; no las orejas, las astas ni la rama) hacia el
 * centro de la escena, desde donde pisa y en fracción de su alto: medido en sus dibujos, en la pose en que más se asoma
 * (casi siempre «atento», que mira al otro).
 */
export const CARA: Record<IdActor, number> = {
  llama: 0.34, leon: 0.41, paloma: 0.36, cordero: 0.39, aguila: 0.38, ciervo: 0.31, hormiga: 0.28, abeja: 0.42, pez: 0.37, camello: 0.45, buey: 0.39,
  pablo: 0.17, salomon: 0.24, debora: 0.22, timoteo: 0.36, lucas: 0.22, priscila: 0.3, bernabe: 0.21,
};

/** Lo que ocupa cada uno en su cuadro, desde el borde de afuera de la escena. */
function medidasDe(id: IdActor, { figura, ancho, baja }: Cuadro) {
  const medio = ancho / 2;
  const cara = medio + figura * CARA[id];
  const d = datosDe(id);
  const r = d?.poses.reposo;
  if (!d || !r) return { cara, quieto: ancho, gestos: ancho, sale: 0, tope: 0, mano: null };
  const k = figura / d.alto;
  const a = d.poses.atento ?? r;
  const s = d.poses.saluda ?? r;
  // (el aire que le queda en su cuadro, por detrás)
  const aire = medio - k * Math.max(r.px, a.px);
  const sale = aire + figura * 0.1;
  // Pablo, Salomón, Débora, Timoteo y Bernabé saludan con la mano de afuera (en la escena baja no se les cuida: ahí el globo
  // necesita todo el ancho)
  const deAfuera = ELENCO[id].corte === "medio" && !baja && s.px > r.px + d.alto * 0.03;
  return {
    /** hacia el centro: su cara, su cuerpo quieto y el más ancho de sus gestos */
    cara,
    quieto: medio + k * Math.max(r.w - r.px, a.w - a.px),
    gestos: medio + k * Math.max(...Object.values(d.poses).map((p) => p.w - p.px)),
    /** hacia afuera, lo que se puede salir: un poco de su espalda (un décimo de su alto) */
    sale,
    /** y lo más que se puede salir: hasta un cuarto de su alto, sin que el borde le toque los ojos */
    tope: Math.max(sale, Math.min(aire + figura * 0.25, medio - k * (r.px - (r.ojos?.x ?? r.px)) - 4)),
    /** desde dónde se le ve entera la mano con que saluda y celebra */
    mano: deAfuera ? k * Math.max(s.px, d.poses.celebra?.px ?? 0) - medio : null,
  };
}
type Medidas = ReturnType<typeof medidasDe>;

const px = (n: number) => `${Math.round(n * 10) / 10}px`;

type Lugares = { escena: CSSProperties; anfitrion: CSSProperties; companero: CSSProperties; globo: { anfitrion: CSSProperties; companero: CSSProperties } };

/**
 * (27-dic) Cómo se reparten el ancho, para que el globo no tape ninguna cara y quepa lo que dice. Si falta lugar (en el
 * teléfono), cada uno se arrima a su borde lo que haga falta; quien saluda con la mano de afuera, solo hasta donde se le ve
 * entera, si las dos caras quedan libres; y si no caben las dos caras, se salen un poco más, primero el compañero. El globo
 * empieza donde terminan los gestos de quien habla; si así tocaría al otro, se acerca a quien habla, pero sin llegar a su
 * cara. En el teléfono mide lo que quede libre (hasta 190 px, para que las frases largas quepan a lo alto); en la escena baja,
 * donde solo caben tres renglones, 156 px por lo menos, aunque un gesto le pase por detrás. Todo en CSS, sin medir la
 * pantalla: `escena` va en la escena y le pone los dos márgenes (`--izq` y `--der`).
 */
export function lugaresEscena(anfitrion: IdActor, cA: Cuadro, companero: IdActor | null, cC: Cuadro | null): Lugares {
  const a = medidasDe(anfitrion, cA);
  if (!companero || !cC) {
    // (al globo le quedan 130 px por lo menos, aunque se agrande la página: ahí también se arrima)
    const left = `min(max(var(--izq) + ${px(a.cara + 4)}, min(var(--izq) + ${px(a.gestos + 4)}, 37%)), 97% - 130px)`;
    const solo = { left, maxWidth: `min(60%, 97% - ${left})` };
    return { escena: { ["--izq" as string]: `clamp(${px(-a.tope)}, 97% - ${px(a.cara + 134)}, 3%)` }, anfitrion: { left: "var(--izq)" }, companero: {}, globo: { anfitrion: solo, companero: solo } };
  }
  const c = medidasDe(companero, cC);
  // lo que sobra sin los dos (quietos) ni el globo (156 px, para que las frases largas no pasen de cinco renglones), por mitad
  const sobra = `(100% - max(41%, 156px) - ${px(a.quieto + c.quieto + 8)}) / 2`;
  const orilla = (x: Medidas) => `clamp(${px(-x.sale)}, ${sobra}, 3%)`;
  // los dos márgenes juntos, con las dos caras libres y el globo en lo menos que mide (el 41 %)
  const cabe = `59% - ${px(a.cara + c.cara + 4)}`;
  const conMano = (x: Medidas, suyo: string, otro: string) => (x.mano === null ? suyo : `max(${suyo}, min(${px(x.mano)}, ${cabe} - ${otro}, 3%))`);
  const izq = conMano(a, orilla(a), orilla(c));
  const der = conMano(c, orilla(c), izq);
  const escena = {
    ["--der" as string]: `max(${px(-c.tope)}, min(${der}, ${cabe} - ${izq}))`,
    ["--izq" as string]: `max(${px(-a.tope)}, min(${izq}, ${cabe} - var(--der)))`,
  };
  const menos = cA.baja ? "max(41%, 156px)" : "41%";
  /** El globo de `yo`, medido desde su borde (`mio`), con el otro en el suyo (`suyo`): dónde empieza y hasta cuánto mide. */
  const globo = (yo: Medidas, mio: string, otro: Medidas, suyo: string) => {
    const libre = `100% - ${suyo} - ${px(otro.quieto + 4)}`;
    const junto = `min(${mio} + ${px(yo.cara + 4)}, (${mio} + ${px(yo.cara - otro.cara)} + 59% - ${suyo}) / 2)`;
    const desde = `max(${junto}, min(${mio} + ${px(yo.gestos + 4)}, ${libre} - ${menos}))`;
    return { desde, maxWidth: `max(41%, min(${libre} - ${desde}, 190px))` };
  };
  const gA = globo(a, "var(--izq)", c, "var(--der)");
  const gC = globo(c, "var(--der)", a, "var(--izq)");
  return {
    escena,
    anfitrion: { left: "var(--izq)" },
    companero: { right: "var(--der)" },
    globo: { anfitrion: { left: gA.desde, maxWidth: gA.maxWidth }, companero: { right: gC.desde, maxWidth: gC.maxWidth } },
  };
}

/**
 * Bernabé en la portada del tutor: solo, con el globo a la derecha (a 10 px del borde y hasta el 55 % del ancho). Si el globo le
 * llegaría a la cara, lo que falta se reparte: él se arrima la mitad y el globo se angosta la otra mitad.
 */
export function lugarTutor(cuadro: Cuadro): { figura: CSSProperties; globo: CSSProperties } {
  const mitad = px((medidasDe("bernabe", cuadro).cara + 14) / 2);
  return { figura: { left: `min(1%, 23% - ${mitad})` }, globo: { maxWidth: `min(55%, max(130px, 77% - ${mitad}))` } };
}
