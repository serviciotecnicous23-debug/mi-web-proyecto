/**
 * Los alfabetos de la Biblia (26-dic-2026), para las lecciones de griego y hebreo: cada letra con su nombre y su sonido, y las
 * palabras de la lección escritas con ellas. Los nombres de las letras, la lectura y el sentido de las palabras son los de la
 * lección. El sonido es el que se enseña en la mayoría de los seminarios (en griego, la pronunciación erasmiana).
 */
import type { AlfabetoVista } from "@shared/academia-base";

type Letra = readonly [signos: string, nombre: string, suena: string];
type Palabra = readonly [escrita: string, leida: string, significa: string, nota?: string];
type AlfabetoDef = { titulo: string; pie: string; letras: readonly Letra[]; palabras: readonly Palabra[] };

// Los signos van separados por un espacio: en griego, mayúscula y minúscula (y la sigma final); en hebreo, la letra y su forma final.
export const ALFABETOS: Readonly<Record<AlfabetoVista["lengua"], AlfabetoDef>> = {
  griego: {
    titulo: "El alfabeto griego, letra por letra",
    pie: "Se lee de izquierda a derecha. Los sonidos son los que se enseñan en la mayoría de los seminarios; en la Grecia de hoy, algunas letras suenan distinto.",
    letras: [
      ["Α α", "alfa", "a"],
      ["Β β", "beta", "b"],
      ["Γ γ", "gamma", "g de gato"],
      ["Δ δ", "delta", "d"],
      ["Ε ε", "épsilon", "e breve"],
      ["Ζ ζ", "zeta", "ds"],
      ["Η η", "eta", "e larga"],
      ["Θ θ", "theta", "z española"],
      ["Ι ι", "iota", "i"],
      ["Κ κ", "kappa", "k"],
      ["Λ λ", "lambda", "l"],
      ["Μ μ", "mi", "m"],
      ["Ν ν", "ni", "n"],
      ["Ξ ξ", "xi", "x"],
      ["Ο ο", "ómicron", "o breve"],
      ["Π π", "pi", "p"],
      ["Ρ ρ", "ro", "r"],
      ["Σ σ ς", "sigma", "s"],
      ["Τ τ", "tau", "t"],
      ["Υ υ", "ípsilon", "u francesa"],
      ["Φ φ", "fi", "f"],
      ["Χ χ", "ji", "j"],
      ["Ψ ψ", "psi", "ps"],
      ["Ω ω", "omega", "o larga"],
    ],
    palabras: [
      ["λόγος", "lógos", "verbo, palabra", "La sigma tiene otra forma cuando va al final: ς."],
      ["ἀγάπη", "ágape", "amor", "En español decimos ágape; en griego, la fuerza va en la segunda a: agápe."],
      ["χάρις", "cháris", "gracia", "La ch de cháris suena como nuestra j."],
      ["πίστις", "pístis", "fe"],
      ["εὐαγγέλιον", "euangélion", "evangelio, buena noticia", "Dos gammas seguidas suenan ng."],
      ["ἐκκλησία", "ekklesía", "iglesia, asamblea"],
      ["μετάνοια", "metánoia", "arrepentimiento"],
      ["κοινωνία", "koinonía", "comunión"],
    ],
  },
  hebreo: {
    titulo: "El alfabeto hebreo, letra por letra",
    pie: "Se lee de derecha a izquierda. Cinco letras cambian de forma al final de la palabra: aquí van sus dos formas.",
    letras: [
      ["א", "álef", "muda"],
      ["ב", "bet", "b, v"],
      ["ג", "guímel", "g de gato"],
      ["ד", "dálet", "d"],
      ["ה", "he", "h soplada"],
      ["ו", "vav", "v; o, u"],
      ["ז", "zayin", "s zumbada"],
      ["ח", "jet", "j"],
      ["ט", "tet", "t"],
      ["י", "yod", "y; i"],
      ["כ ך", "kaf", "k, j"],
      ["ל", "lámed", "l"],
      ["מ ם", "mem", "m"],
      ["נ ן", "nun", "n"],
      ["ס", "sámej", "s"],
      ["ע", "ayin", "muda"],
      ["פ ף", "pe", "p, f"],
      ["צ ץ", "tsade", "ts"],
      ["ק", "qof", "k"],
      ["ר", "resh", "r"],
      ["ש", "shin", "sh, s"],
      ["ת", "tav", "t"],
    ],
    palabras: [
      ["שָׁלוֹם", "shalom", "paz, plenitud", "Los puntos y las rayitas son las vocales que añadieron los masoretas."],
      ["יהוה", "YHWH", "el nombre propio de Dios", "La Reina-Valera lo traduce Jehová."],
      ["אֱלֹהִים", "Elohim", "Dios"],
      ["תּוֹרָה", "torá", "instrucción, ley"],
      ["רוּחַ", "rúaj", "espíritu, viento, aliento"],
      ["נֶפֶשׁ", "néfesh", "alma, vida, persona"],
      ["אָמֵן", "amén", "firme, digno de confianza"],
    ],
  },
};

/** Las letras de una palabra, sin acentos ni vocales, con el número de cada una en su alfabeto. */
function letrasDe(escrita: string, letras: readonly Letra[]) {
  return [...escrita.normalize("NFD").replace(/\p{M}/gu, "")].map((signo) => ({
    signo,
    cual: letras.findIndex(([signos]) => signos.split(" ").includes(signo)),
  }));
}

/** Un alfabeto, listo para la página. */
export function armarAlfabeto(lengua: AlfabetoVista["lengua"]): AlfabetoVista {
  const { titulo, pie, letras, palabras } = ALFABETOS[lengua];
  return {
    lengua,
    titulo,
    pie,
    letras: letras.map(([signos, nombre, suena]) => ({ signos: signos.split(" "), nombre, suena })),
    palabras: palabras.map(([escrita, leida, significa, nota]) => ({ escrita, leida, significa, ...(nota && { nota }), letras: letrasDe(escrita, letras) })),
  };
}
