/**
 * El corrector automático de las respuestas escritas de la academia (docs/academia.md, «El corrector»).
 *
 * Sigue la idea de dos sistemas académicos de Moodle: la pregunta «Pattern-match» de la Open University (respuestas
 * cortas comparadas con patrones) y el «Essay (auto-grade)» (nota preliminar por palabras y frases clave, que el
 * profesor puede cambiar). Cada pregunta escrita tiene una CLAVE DE CORRECCIÓN con las ideas que una buena respuesta
 * debe tener, cada una con sus formas aceptadas y su peso. El corrector:
 *
 * - normaliza lo escrito (sin mayúsculas, tildes ni signos) y tolera faltas pequeñas (se escribe en el teléfono): una
 *   letra de diferencia, o lo que suena igual («salbasión», «ijo»); pero si lo escrito es OTRA palabra que existe en las
 *   lecciones («otras» por «obras», «hambre» por «hombre», «personas» por «perdón»), no es una falta y no cuenta
 *   (server/academia-vocabulario.ts); sí cuentan el plural, el femenino y otra persona del verbo;
 * - busca cada idea, con hasta 2 palabras de más entre las palabras de una forma (sin saltar de una oración a otra);
 *   si no está así, la busca con sus palabras en otro orden (todas cerca: vale entera) o a medias (dos tercios de sus
 *   palabras, con 2 que no sean comunes: vale la mitad y se ve en amarillo), siempre que no estén negadas (pedido de
 *   Luis, 26-nov: «lo mismo con otras palabras»);
 * - entiende la negación: «no es un regalo» no cuenta como «es un regalo»; «no es por obras» sí cuenta cuando la idea
 *   es justamente esa (idea `negativa`). Una negación alcanza hasta 3 palabras y nunca pasa de un punto, una coma, «y»,
 *   «pero» o «sino» («no es fácil, pero es un regalo»); «no solo… sino también» no niega lo que sigue; «sin» solo niega
 *   lo que lleva al lado («ayunar sin agua puede ser peligroso»; «sin embargo», «sin duda» y «sin cesar» no niegan);
 * - marca los conceptos errados afirmados («es por obras») y anula la idea que contradicen; con más cuidado, porque un
 *   error mal marcado quita una idea: «no creo que…» y «no es cierto que…» niegan lo que sigue, «no solo porque…» también,
 *   y no se marca si hay una negación metida entre sus palabras;
 * - reconoce las citas bíblicas que escribe el alumno (también abreviadas: «Ef 2:8») y comprueba que existan;
 * - cuida la forma: mínimo de palabras, respuestas que copian la pregunta o que son solo palabras sueltas;
 * - devuelve la nota y una explicación idea por idea, y marca «para revisar» lo dudoso (la nota automática vale
 *   mientras quien tenga el cargo no la cambie).
 *
 * Las claves viven SOLO en el servidor (server/academia/bancos/): el alumno nunca ve las formas aceptadas.
 */
import { BIBLE_BOOK_CHAPTERS, bibleBookLabel } from "@shared/bible";
import { ESCRITA, type CorreccionVista, type TipoEscrita } from "@shared/academia";
import { vocabulario } from "./academia-vocabulario";

export type Idea = {
  id: string;
  peso: number;
  /** Lo que se le devuelve al alumno: la idea en una frase. */
  texto: string;
  /**
   * Las formas aceptadas. Cada forma es una frase de palabras separadas por espacios:
   * - `palabra`: esa palabra (sin tildes; tolera una letra de diferencia desde 5 letras y dos desde 9, y lo que suena
   *   igual desde 4, salvo que lo escrito sea otra palabra que existe);
   * - `raiz*`: cualquier palabra que empiece así (`merec*` = merece, merecemos, merecido…);
   * - `(a|b|c*)`: cualquiera de esas; también de varias palabras: `(tiene que|debe) perdonar`;
   * - `*` sola: cualquier palabra; `llevar*la`: lo que sea en medio (llevarla, llevarnosla…);
   * - los números con guiones o puntos valen como en lo escrito: `252-5400`, `261.101`.
   * Entre dos palabras de la forma puede haber hasta 2 palabras más (entre dos números, ninguna).
   */
  formas: string[];
  /** La idea ya es una negación («no es por obras»): no se descarta por llevar un «no» delante. */
  negativa?: boolean;
};

export type ConceptoErrado = {
  id: string;
  /** Lo que se le explica al alumno si lo afirma. */
  texto: string;
  formas: string[];
  /** La idea que contradice: si el error aparece afirmado, esa idea no cuenta. */
  anula?: string;
};

export type ClaveEscrita = {
  id: string;
  tipo: TipoEscrita;
  pregunta: string;
  ideas: Idea[];
  /** Citas que sostienen la respuesta. Una de estas (o una que se cruce) gana `pesoCita`; otra cita válida, la mitad. */
  citas?: string[];
  pesoCita?: number;
  errores?: ConceptoErrado[];
  /**
   * Para preguntas del tipo «menciona tres de…»: los puntos que ya valen 100 (por ejemplo, 3 ideas de 20 = 60). Sin
   * esto, la nota es la proporción de todos los puntos de la clave.
   */
  basta?: number;
  /** Una respuesta modelo, para la revisión al terminar y para el profesor. */
  modelo: string;
};

export type ResultadoCorreccion = CorreccionVista & {
  /** Para la Dirección académica: qué ideas y errores encontró, y por qué la marcó. */
  detalle: { ideas: string[]; medias: string[]; errores: string[]; marcas: string[]; puntos: number; total: number };
};

// ---------------------------------------------------------------- normalización

/** Sin tildes, en minúsculas; la ñ queda como n (igual en lo escrito y en las claves). */
export function normalizar(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function palabrasDe(s: string): string[] {
  return normalizar(s).replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
}

/** Lo escrito, palabra por palabra, y dónde se corta la frase. */
export type Escrito = {
  ws: string[];
  /** `corte[i]`: entre la palabra i-1 y la i hay un punto, una coma, un punto y coma, dos puntos, un signo de pregunta… */
  corte: boolean[];
  /** `punto[i]`: entre la palabra i-1 y la i termina una oración (punto, punto y coma, signo de pregunta o fin de línea). */
  punto: boolean[];
};

/** Las palabras de lo escrito (las mismas de `palabrasDe`) y los cortes de la frase entre ellas. */
export function analizar(texto: string): Escrito {
  const ws: string[] = [];
  const corte: boolean[] = [];
  const punto: boolean[] = [];
  let cortar = false;
  let terminar = false;
  for (const m of normalizar(texto).matchAll(/[a-z0-9]+|[.,;:?!¿¡()[\]{}\n\r—–…]|\s-+\s/g)) {
    if (/^[a-z0-9]/.test(m[0])) {
      ws.push(m[0]);
      corte.push(cortar);
      punto.push(terminar);
      cortar = terminar = false;
    } else {
      cortar = true;
      if (/[.;?!¿¡\n\r…]/.test(m[0])) terminar = true;
    }
  }
  return { ws, corte, punto };
}

/** Las palabras que niegan lo que viene después. */
const NEGADORES = new Set(["no", "ni", "nunca", "jamas", "sin", "tampoco", "nadie", "nada", "ningun", "ninguna", "ninguno"]);

/**
 * Ahí termina lo que niega una negación: «no es fácil y es un regalo», «no es por obras sino por gracia». (Justo
 * después de la negación sí quedan negadas: «no cuando ya hay un problema», «no porque esté de moda».)
 */
const CIERRAN_NEGACION = new Set(["y", "e", "o", "u", "pero", "sino", "aunque", "porque", "pues", "mientras", "cuando", "entonces"]);

/** «sin embargo», «sin duda», «sin cesar»…: no niegan lo que sigue. */
const SIN_NO_NIEGA = new Set(["embargo", "duda", "dudas", "cesar", "falta", "importar", "excepcion", "dejar", "parar", "reservas", "medida"]);

/** Después de lo que niega «sin», un verbo empieza otra cosa: «ayunar sin agua puede ser peligroso». */
const CORTAN_SIN = new Set(
  "es son era eran fue fueron sera seran esta estan estaba estaban puede pueden podria podrian debe deben tiene tienen hay ha han va van hace hacen produce producen lleva llevan trae traen causa causan sirve sirven".split(
    " ",
  ),
);

/** «no creo que…», «no pienso que…», «no significa que…»: la negación alcanza lo que se cree o se dice. */
const OPINAN = new Set(["creo", "pienso", "considero", "digo", "significa", "implica", "creemos", "pensamos", "decimos"]);

/** «no solo… sino también». */
const SOLO = new Set(["solo", "solamente", "unicamente"]);

/** La negación alcanza hasta 3 palabras (como siempre), pero no pasa de un corte ni de «y», «pero», «sino»… */
const ALCANCE = 3;

/**
 * Qué palabras de lo escrito están negadas, para buscar las ideas: las que están hasta 3 palabras después de una
 * negación, sin pasar de un punto, una coma, «y», «pero» o «sino». Además:
 * - «no solo para los pastores» niega el «solo», no lo demás («Dios no solo perdonó mi pasado» sí dice que perdonó);
 * - «sin» niega solo lo que lleva al lado («ayunar sin agua puede ser peligroso»), y «sin embargo», «sin duda» o
 *   «sin cesar» no niegan;
 * - «de nada» y «de la nada» no niegan.
 * (Nunca niega más que el corrector de antes: solo deja de negar lo que no correspondía.)
 */
export function alcanceNegacion(ws: string[], corte: boolean[]): boolean[] {
  const negada = ws.map(() => false);
  const sigue = (p: number) => p < ws.length && !corte[p];
  for (let q = 0; q < ws.length; q++) {
    const w = ws[q];
    if (!NEGADORES.has(w)) continue;
    if (w === "sin" && sigue(q + 1) && SIN_NO_NIEGA.has(ws[q + 1])) continue;
    if (w === "nada" && q > 0 && !corte[q] && (ws[q - 1] === "de" || (ws[q - 1] === "la" && q > 1 && !corte[q - 1] && ws[q - 2] === "de"))) continue;
    if (w === "no") {
      const solo = sigue(q + 1) && SOLO.has(ws[q + 1]) ? q + 1 : sigue(q + 1) && ws[q + 1] === "es" && sigue(q + 2) && SOLO.has(ws[q + 2]) ? q + 2 : -1;
      if (solo > 0) {
        for (let p = q + 1; p <= solo; p++) negada[p] = true;
        continue;
      }
    }
    for (let p = q + 1; sigue(p) && p - q <= ALCANCE; p++) {
      if (p > q + 1 && CIERRAN_NEGACION.has(ws[p])) break;
      if (w === "sin" && (NEGADORES.has(ws[p]) || (p > q + 1 && CORTAN_SIN.has(ws[p])))) break;
      negada[p] = true;
    }
  }
  return negada;
}

/**
 * Qué palabras están negadas, para los conceptos errados (con cuidado: un error mal marcado anula una idea). Como
 * antes, cualquier negación en las 3 palabras de antes, también «sin» y «no solo» («no solo porque están de moda» no
 * afirma que se eligen por la moda); pero no pasa de un corte, y «no creo que…», «no es cierto que…» o «no significa
 * que…» niegan lo que sigue (hasta 8 palabras): «no creo que la salvación sea por obras».
 */
export function negacionDeErrores(ws: string[], corte: boolean[]): boolean[] {
  const negada = ws.map(() => false);
  const sigue = (p: number) => p < ws.length && !corte[p];
  for (let q = 0; q < ws.length; q++) {
    if (!NEGADORES.has(ws[q])) continue;
    for (let p = q + 1; sigue(p) && p - q <= ALCANCE; p++) negada[p] = true;
    if (ws[q] !== "no") continue;
    // (la palabra k después del «no», si no hay un corte antes)
    const tras = (k: number) => {
      for (let i = 1; i <= k; i++) if (!sigue(q + i)) return "";
      return ws[q + k];
    };
    const [a, b, c] = [tras(1), tras(2), tras(3)];
    const que =
      OPINAN.has(a) && b === "que" ? q + 2 : a === "es" && b === "que" ? q + 2 : a === "es" && (b === "cierto" || b === "verdad" || b === "correcto") && c === "que" ? q + 3 : a === "quiere" && b === "decir" && c === "que" ? q + 3 : -1;
    if (que > 0) for (let p = que + 1; sigue(p) && p - que <= 8 && !CIERRAN_NEGACION.has(ws[p]); p++) negada[p] = true;
  }
  return negada;
}

/** Las palabras más comunes del español: una respuesta casi sin ellas es una lista de palabras sueltas. */
const FUNCIONALES = new Set(
  ("a al algo algun alguna algunas algunos ante antes aqui asi aun aunque cada como con contra cual cuando de del desde donde dos e el ella ellas ellos " +
    "en entre era eres es esa ese eso esta este esto estos estas fue ha han hasta hay he la las le les lo los mas me mi mis mucho muy nada ni no nos nosotros " +
    "o otra otro para pero poco por porque que quien se ser si sin sino sobre solo somos son su sus tambien tan tanto te ti tiene tienen todo todos tu tus " +
    "un una uno unos y ya yo nuestra nuestro nuestras nuestros vamos va van hace hacer puede pueden debe deben estar esta estan").split(" "),
);

/** Distancia de edición (Levenshtein) acotada: devuelve tope+1 en cuanto se pasa. */
export function distancia(a: string, b: string, tope = 2): number {
  if (Math.abs(a.length - b.length) > tope) return tope + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let min = i;
    for (let j = 1; j <= b.length; j++) {
      const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      cur.push(v);
      if (v < min) min = v;
    }
    if (min > tope) return tope + 1;
    prev = cur;
  }
  return prev[b.length];
}

/**
 * Distancia al teclear: como `distancia`, pero dos letras cambiadas de lugar («neustro», «palbaras») son UNA falta
 * (Damerau, alineación óptima). Solo para el corrector de lo escrito.
 */
function distanciaTecleo(a: string, b: string, tope: number): number {
  if (Math.abs(a.length - b.length) > tope) return tope + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    let min = Infinity;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
      d[i][j] = v;
      if (v < min) min = v;
    }
    if (min > tope) return tope + 1;
  }
  return d[a.length][b.length];
}

/**
 * Cómo suena una palabra (ya sin tildes ni mayúsculas), para tolerar las faltas de ortografía de siempre: b y v, s, z y
 * c (ante e, i), y y ll, j y g (ante e, i), k, qu y c (ante a, o, u), la h que no suena y la y final (rey, rei).
 */
export function fonetica(w: string): string {
  return w
    .replace(/ch/g, "\u0001")
    .replace(/h/g, "")
    .replace(/v/g, "b")
    .replace(/ll/g, "y")
    .replace(/qu([ei])/g, "k$1")
    .replace(/gu([ei])/g, "\u0002$1")
    .replace(/g([ei])/g, "j$1")
    .replace(/c([ei])/g, "s$1")
    .replace(/z/g, "s")
    .replace(/x/g, "ks")
    .replace(/c/g, "k")
    .replace(/y$/, "i")
    .replace(/\u0001/g, "ch")
    .replace(/\u0002/g, "g");
}

/**
 * Palabras que solo cambian en la terminación pero NO son la misma: el plural y el femenino sí valen («obras» por
 * «obra», «perdonada» por «perdonado»), estas no.
 */
const DISTINTAS = new Set(
  ["reino reina", "reinos reinas", "reino reinas", "reinos reina", "gracia gracias", "puerta puerto", "puertas puertos", "cuenta cuento", "cuentas cuentos", "pastor pasto", "pastor pastos", "pastores pastos"].flatMap(
    (p) => {
      const [a, b] = p.split(" ");
      return [`${a} ${b}`, `${b} ${a}`];
    },
  ),
);

/**
 * ¿Lo escrito es OTRA palabra que existe (y no una falta al escribir la de la clave)? «otras» no es «obras», ni
 * «hambre» es «hombre», ni «personas» es «perdón*». Valen el plural, el femenino y otra persona del verbo (cambian solo
 * las 2 últimas letras: «obras», «perdonada», «merecen»), menos las de `DISTINTAS`.
 */
function otraPalabra(w: string, token: string, esRaiz: boolean): boolean {
  if (!vocabulario().has(w)) return false;
  // (dos palabras que suenan igual, «rebelado» y «revelado»: es la falta de ortografía de siempre)
  if (esRaiz ? fonetica(w.slice(0, token.length)) === fonetica(token) : fonetica(w) === fonetica(token)) return false;
  if (DISTINTAS.has(`${w} ${token}`)) return true;
  let comun = 0;
  while (comun < w.length && comun < token.length && w[comun] === token[comun]) comun++;
  // (una raíz larga que ya trae parte de la terminación: «esparció» por «esparcid*»; en una corta, como «segur*», el
  // cambio al final ya es otra palabra: «según»)
  if (esRaiz) return token.length < 7 || comun < token.length - 2;
  return comun < Math.max(w.length, token.length) - 2;
}

type Comparador = (w: string) => boolean;

function crearComparador(token: string): Comparador {
  if (token.startsWith("(") && token.endsWith(")")) {
    const alternativas = token.slice(1, -1).split("|").filter(Boolean).map(comparadorDe);
    return (w) => alternativas.some((c) => c(w));
  }
  const estrella = token.indexOf("*");
  if (estrella >= 0 && estrella < token.length - 1) {
    // «*» sola es cualquier palabra; «llevar*la», cualquier cosa en medio
    const re = new RegExp(`^${token.replace(/[^a-z0-9*]/g, "").replace(/\*/g, "[a-z0-9]*")}$`);
    return (w) => re.test(w);
  }
  if (token.endsWith("*")) {
    const raiz = token.slice(0, -1);
    if (!raiz) return () => true;
    // (lo que suena igual: «salb*» por «salv*», si no es otra palabra que existe: «horarios» no es «orar*»; con la raíz
    // terminada en c, g o q no se sabe cómo suena)
    const suena = raiz.length >= 3 && !/[cgq]$/.test(raiz) ? fonetica(raiz) : "";
    return (w) =>
      w.startsWith(raiz) ||
      (suena.length >= 3 && fonetica(w).startsWith(suena) && !vocabulario().has(w)) ||
      (raiz.length >= 5 && w.length >= raiz.length && w[0] === raiz[0] && distanciaTecleo(w.slice(0, raiz.length), raiz, 1) <= 1 && !otraPalabra(w, raiz, true));
  }
  const tolera = token.length >= 9 ? 2 : token.length >= 5 ? 1 : 0;
  const suena = token.length >= 4 ? fonetica(token) : "";
  // (lo que suena igual, «ijo» o «salbasion», si no es otra palabra que existe: «hacia» no es «Asia»)
  return (w) =>
    w === token ||
    (suena.length >= 3 && fonetica(w) === suena && !vocabulario().has(w)) ||
    (tolera > 0 && w[0] === token[0] && distanciaTecleo(w, token, tolera) <= tolera && !otraPalabra(w, token, false));
}

const comparadores = new Map<string, Comparador>();
function comparadorDe(token: string): Comparador {
  let c = comparadores.get(token);
  if (!c) {
    c = crearComparador(token);
    comparadores.set(token, c);
  }
  return c;
}

const expansiones = new Map<string, string[][]>();

/**
 * Las formas sencillas de una forma, palabra por palabra: «(tiene que|debe) perdonar» son «tiene que perdonar» y «debe
 * perdonar»; «(a|b) c» queda igual (una palabra con alternativas). Sin signos: «252-5400» es «252 5400».
 */
export function expandir(forma: string): string[][] {
  let r = expansiones.get(forma);
  if (r) return r;
  let t = normalizar(forma).replace(/[^a-z0-9*()|\s]+/g, " ");
  let prof = 0;
  let bien = true;
  for (const ch of t) {
    if (ch === "(") prof++;
    if (ch === ")") prof--;
    if (prof < 0 || prof > 1) bien = false;
  }
  if (!bien || prof !== 0) t = t.replace(/[()|]/g, " ");
  const partes: string[][] = [];
  for (const m of t.matchAll(/\(([^()]*)\)|[^\s()]+/g)) {
    const grupo = m[1] ?? (m[0].includes("|") ? m[0] : null);
    if (grupo == null) {
      partes.push([m[0]]);
      continue;
    }
    const alts = grupo
      .split("|")
      .map((a) => a.trim().replace(/\s+/g, " "))
      .filter(Boolean);
    if (!alts.length) continue;
    partes.push(alts.some((a) => a.includes(" ")) ? alts : [alts.length === 1 ? alts[0] : `(${alts.join("|")})`]);
  }
  let formas: string[][] = [[]];
  for (const alts of partes) {
    const nuevas: string[][] = [];
    for (const f of formas) for (const a of alts) if (nuevas.length < 64) nuevas.push([...f, ...a.split(" ")]);
    formas = nuevas;
  }
  r = formas.filter((f) => f.length);
  expansiones.set(forma, r);
  return r;
}

/** Lo escrito listo para buscar: sus palabras, sus cortes, qué está negado y, por palabra de forma, dónde aparece. */
type Lector = { ws: string[]; corte: boolean[]; punto: boolean[]; negada: boolean[]; negadaError: boolean[]; aciertos: (token: string) => boolean[] };

function lector(e: Escrito, tope = Infinity): Lector {
  const ws = e.ws.slice(0, tope);
  const corte = e.corte.slice(0, ws.length);
  const punto = e.punto.slice(0, ws.length);
  const negada = alcanceNegacion(ws, corte);
  const negadaError = negacionDeErrores(ws, corte);
  const memo = new Map<string, boolean[]>();
  const aciertos = (token: string) => {
    let h = memo.get(token);
    if (!h) {
      const c = comparadorDe(token);
      const porPalabra = new Map<string, boolean>();
      h = ws.map((w) => {
        let v = porPalabra.get(w);
        if (v === undefined) porPalabra.set(w, (v = c(w)));
        return v;
      });
      memo.set(token, h);
    }
    return h;
  };
  return { ws, corte, punto, negada, negadaError, aciertos };
}

const esNumero = (token: string) => /^\d+$/.test(token);

/**
 * Dónde aparece una forma sencilla: con hasta 2 palabras de más entre sus palabras (entre dos números, ninguna) y sin
 * pasar de una oración a otra («No es fácil. Es obra de Dios» no es «no es obra de Dios»).
 */
function buscar(lo: Lector, tokens: string[]): { desde: number; hasta: number }[] {
  const out: { desde: number; hasta: number }[] = [];
  if (!tokens.length) return out;
  const hits = tokens.map((t) => lo.aciertos(t));
  const n = lo.ws.length;
  for (let i = 0; i < n; i++) {
    if (!hits[0][i]) continue;
    let pos = i;
    let ok = true;
    for (let k = 1; k < tokens.length; k++) {
      const salto = esNumero(tokens[k - 1]) && esNumero(tokens[k]) ? 1 : 3;
      let hallado = -1;
      for (let j = pos + 1; j <= Math.min(n - 1, pos + salto); j++) {
        if (lo.punto[j]) break;
        if (hits[k][j]) {
          hallado = j;
          break;
        }
      }
      if (hallado < 0) {
        ok = false;
        break;
      }
      pos = hallado;
    }
    if (ok) out.push({ desde: i, hasta: pos });
  }
  return out;
}

/** Dónde empieza cada aparición de la forma (con hasta 2 palabras de más entre sus palabras). */
export function buscarForma(ws: string[], forma: string): { desde: number; hasta: number }[] {
  const lo = lector({ ws, corte: ws.map(() => false), punto: ws.map(() => false) });
  return expandir(forma).flatMap((tokens) => buscar(lo, tokens));
}

/**
 * Las negaciones del verbo: si una se cuela entre las palabras de una forma, la frase ya no afirma lo mismo («en el
 * debate nadie tiene la razón» no dice que alguien la tenga).
 */
const NIEGAN_VERBO = new Set(["no", "nunca", "jamas", "tampoco", "ni", "nadie", "ningun", "ninguna", "ninguno"]);

const niegaVerbo = (token: string) =>
  token.startsWith("(") ? token.slice(1, -1).split("|").some((a) => NIEGAN_VERBO.has(a)) : NIEGAN_VERBO.has(token);

/**
 * ¿Se coló una negación del verbo entre las palabras de lo encontrado, que la forma no trae?
 * «el bautismo no salva» no afirma «el bautismo salva», aunque la forma admita 2 palabras de más en medio.
 */
function negacionDentro(ws: string[], m: { desde: number; hasta: number }, tokens: string[]): boolean {
  let enTexto = 0;
  for (let j = m.desde; j <= m.hasta; j++) if (NIEGAN_VERBO.has(ws[j])) enTexto++;
  return enTexto > tokens.filter(niegaVerbo).length;
}

/**
 * La idea aparece afirmada (o, si es una idea negativa, aparece tal cual). Con `estricta`, la de los conceptos
 * errados, tampoco vale lo que tiene una negación metida entre sus palabras: un error mal marcado anula una idea.
 */
function aparece(lo: Lector, formas: string[], negativa: boolean, estricta = false): boolean {
  for (const f of formas) {
    for (const tokens of expandir(f)) {
      for (const m of buscar(lo, tokens)) {
        if (negativa) return true;
        if ((estricta ? lo.negadaError : lo.negada)[m.desde]) continue;
        if (estricta && negacionDentro(lo.ws, m, tokens)) continue;
        return true;
      }
    }
  }
  return false;
}

/**
 * Las palabras vacías para buscar una idea en otro orden: artículos, preposiciones, conjunciones y «es/son/ser» (los
 * pronombres y los verbos sí cuentan: «murió por nosotros» busca «murió» y «nosotros»).
 */
const VACIAS = new Set(
  "a al ante con contra de del desde e el en entre es la las le les lo los o para por que se ser si sino son su sus u un una uno unos y ya".split(" "),
);
const esVacia = (token: string) =>
  token.includes("*") && !token.replace(/[*()|]/g, "")
    ? true
    : token.startsWith("(")
      ? token.slice(1, -1).split("|").every((a) => VACIAS.has(a.replace(/\*$/, "")))
      : VACIAS.has(token.replace(/\*$/, ""));

/** Además de las vacías, las palabras tan comunes que no prueban nada en otro orden: «mi», «nos», «lo», «esto»… */
const DEBILES = new Set([
  ...VACIAS,
  ..."mi mis me tu tus te nos nuestro nuestra nuestros nuestras este esta estos estas ese esa esos esas eso esto aquel muy mas tan mucho".split(" "),
]);

/**
 * Cómo cuenta una palabra de la forma al buscarla en otro orden: un grupo pierde las alternativas vacías o muy comunes
 * («(nuevo*|que)» pide «nuevo*»; «(otros|los|mi)», «otros»), porque una de esas aparece en cualquier respuesta. Si no le
 * queda nada, o es una palabra vacía, no cuenta (null).
 */
function enOtroOrden(token: string): string | null {
  if (esVacia(token)) return null;
  if (!token.startsWith("(")) return token;
  const alts = token.slice(1, -1).split("|").filter((a) => a && !DEBILES.has(a.replace(/\*$/, "")));
  return alts.length === 0 ? null : alts.length === 1 ? alts[0] : `(${alts.join("|")})`;
}

/**
 * Palabras tan comunes que, solas, no prueban media idea: «salvación a todos los hombres» tiene «todos» y «hombres»,
 * pero no dice que el pecado de Adán alcanzó a todos.
 */
const COMUNES = new Set([
  ...DEBILES,
  ..."como cuando donde todo toda todos todas cada otro otra otros otras hay ha han he hace hacen tiene tienen puede pueden estan fue era asi tambien bien solo".split(" "),
]);
const esComun = (t: string) => (t.startsWith("(") ? t.slice(1, -1).split("|") : [t]).every((a) => COMUNES.has(a.replace(/\*$/, "")));

const esNegador = (t: string) => (t.startsWith("(") ? t.slice(1, -1).split("|").some((x) => NEGADORES.has(x)) : NEGADORES.has(t));

/**
 * Qué palabras de la forma se encuentran en la ventana, cada una en una palabra DISTINTA de lo escrito («poco a poco»
 * pide dos veces «poco»), y en cuáles: pares [posición en lo escrito, palabra de la forma] (emparejamiento de Kuhn: son
 * pocas palabras; las primeras de la forma se toman antes).
 */
function emparejar(hits: boolean[][], desde: number, hasta: number, vale: boolean[]): [posicion: number, palabra: number][] {
  const dueno = new Map<number, number>();
  const tomar = (k: number, vistos: Set<number>): boolean => {
    for (let p = desde; p < hasta; p++) {
      if (!hits[k][p] || !vale[p] || vistos.has(p)) continue;
      vistos.add(p);
      const otro = dueno.get(p);
      if (otro === undefined || tomar(otro, vistos)) {
        dueno.set(p, k);
        return true;
      }
    }
    return false;
  };
  for (let k = 0; k < hits.length; k++) tomar(k, new Set());
  return [...dueno.entries()];
}

/**
 * La idea con sus palabras en otro orden o a medias, cuando no aparece tal cual. Mira las palabras con contenido de cada
 * forma (sin «de», «la», «es»…; hacen falta 2 o más), cada una en una palabra distinta de lo escrito:
 * - todas en 8 palabras seguidas: vale entera (1);
 * - dos tercios o más en 12 palabras seguidas, y entre ellas 2 que no sean comunes («todos», «como», «otra»…): vale la
 *   mitad (0,5);
 * siempre que no estén negadas ni tengan una negación metida entre ellas (en una idea negativa, al revés: tiene que
 * haber una negación con ellas). Una negación que está en otra frase, o después, no estorba: «Dios nos salva por gracia,
 * no por obras». Los conceptos errados no usan esto: un error solo se marca si está escrito tal cual.
 */
function creditoFlexible(lo: Lector, formas: string[], negativa: boolean): number {
  let mejor = 0;
  const { ws, negada } = lo;
  for (const f of formas) {
    for (const tokens of expandir(f)) {
      // (una forma que trae su negación, «no depende de las circunstancias», pide la negación en lo escrito; sin esto,
      // «depende de las circunstancias», que dice lo contrario, se llevaba media idea)
      const conNegadorEnForma = negativa || tokens.some(esNegador);
      // (las palabras con más contenido primero: así el emparejamiento las toma antes que las comunes)
      const contenido = tokens
        .filter((t) => !esNegador(t))
        .map(enOtroOrden)
        .filter((t): t is string => t !== null)
        .sort((x, y) => Number(esComun(x)) - Number(esComun(y)));
      if (contenido.length < 2) continue;
      const comun = contenido.map(esComun);
      const hits = contenido.map((t) => lo.aciertos(t));
      // en una idea afirmada, una palabra negada no cuenta
      const vale = ws.map((_, p) => conNegadorEnForma || !negada[p]);
      for (let i = 0; i < ws.length; i++) {
        if (!vale[i] || !hits.some((h) => h[i])) continue;
        for (const largo of [8, 12]) {
          const pares = emparejar(hits, i, Math.min(ws.length, i + largo), vale);
          const posiciones = pares.map(([p]) => p);
          const presentes = pares.length;
          const conContenido = pares.filter(([, k]) => !comun[k]).length;
          const credito =
            presentes === contenido.length && largo === 8 ? 1 : presentes >= 2 && presentes / contenido.length >= 2 / 3 && conContenido >= 2 ? 0.5 : 0;
          if (credito <= mejor) continue;
          const a = Math.min(...posiciones);
          const b = Math.max(...posiciones);
          if (conNegadorEnForma) {
            const conNegacion = posiciones.some((p) => negada[p]) || ws.slice(Math.max(0, a - 3), b + 1).some((w) => NEGADORES.has(w));
            if (!conNegacion) continue;
          } else if (ws.slice(a + 1, b).some((w) => NEGADORES.has(w) && w !== "sin")) {
            // una negación metida entre las palabras de la idea cambia lo que dicen: «la iglesia no publica los teléfonos»
            continue;
          }
          mejor = credito;
          if (mejor === 1) return 1;
        }
      }
    }
  }
  return mejor;
}

// ---------------------------------------------------------------- citas bíblicas

const LIBRO_NORMAL = new Map(Object.keys(BIBLE_BOOK_CHAPTERS).map((k) => [normalizar(k).replace(/\s+/g, ""), k]));
const ABREVIATURAS: Record<string, string> = {
  gn: "Genesis", gen: "Genesis", ex: "Exodo", exo: "Exodo", lv: "Levitico", lev: "Levitico", nm: "Numeros", num: "Numeros", dt: "Deuteronomio", deut: "Deuteronomio",
  jos: "Josue", jue: "Jueces", rt: "Rut", "1s": "1 Samuel", "1sa": "1 Samuel", "1sam": "1 Samuel", "2s": "2 Samuel", "2sa": "2 Samuel", "2sam": "2 Samuel",
  "1r": "1 Reyes", "1re": "1 Reyes", "2r": "2 Reyes", "2re": "2 Reyes", "1cr": "1 Cronicas", "2cr": "2 Cronicas", esd: "Esdras", neh: "Nehemias", est: "Ester",
  sal: "Salmos", sl: "Salmos", salmo: "Salmos", pr: "Proverbios", prov: "Proverbios", ec: "Eclesiastes", ecl: "Eclesiastes", cnt: "Cantares", cant: "Cantares",
  is: "Isaias", isa: "Isaias", jer: "Jeremias", lm: "Lamentaciones", lam: "Lamentaciones", ez: "Ezequiel", eze: "Ezequiel", dn: "Daniel", dan: "Daniel",
  os: "Oseas", jl: "Joel", am: "Amos", abd: "Abdias", jon: "Jonas", mi: "Miqueas", miq: "Miqueas", nah: "Nahum", hab: "Habacuc", sof: "Sofonias",
  hag: "Hageo", zac: "Zacarias", mal: "Malaquias",
  mt: "Mateo", mat: "Mateo", mc: "Marcos", mr: "Marcos", mar: "Marcos", lc: "Lucas", luc: "Lucas", jn: "Juan", jua: "Juan", hch: "Hechos", hech: "Hechos",
  ro: "Romanos", rom: "Romanos", "1co": "1 Corintios", "1cor": "1 Corintios", "2co": "2 Corintios", "2cor": "2 Corintios", ga: "Galatas", gal: "Galatas",
  ef: "Efesios", efe: "Efesios", fil: "Filipenses", flp: "Filipenses", col: "Colosenses", "1ts": "1 Tesalonicenses", "1tes": "1 Tesalonicenses",
  "2ts": "2 Tesalonicenses", "2tes": "2 Tesalonicenses", "1ti": "1 Timoteo", "1tim": "1 Timoteo", "2ti": "2 Timoteo", "2tim": "2 Timoteo", tit: "Tito",
  flm: "Filemon", heb: "Hebreos", stg: "Santiago", sant: "Santiago", "1p": "1 Pedro", "1pe": "1 Pedro", "1ped": "1 Pedro", "2p": "2 Pedro", "2pe": "2 Pedro",
  "2ped": "2 Pedro", "1jn": "1 Juan", "1ju": "1 Juan", "2jn": "2 Juan", "3jn": "3 Juan", jud: "Judas", ap: "Apocalipsis", apoc: "Apocalipsis",
};

type CitaEscrita = { libro: string; capitulo: number; desde: number; hasta: number; texto: string };

/** Las citas bíblicas que escribió el alumno («Efesios 2:8», «ef 2.8-9», «1 Juan 5:13»), solo las que existen. */
export function citasEscritas(texto: string): CitaEscrita[] {
  const t = normalizar(texto);
  const re = /(?:^|[^a-z0-9])((?:[123]\s*)?[a-z]{1,15})\.?\s+(\d{1,3})\s*[:.,]\s*(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?/g;
  const out: CitaEscrita[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const clave = m[1].replace(/\s+/g, "");
    const libro = LIBRO_NORMAL.get(clave) ?? ABREVIATURAS[clave];
    if (!libro) continue;
    const capitulo = Number(m[2]);
    const desde = Number(m[3]);
    const hasta = m[4] ? Math.max(desde, Number(m[4])) : desde;
    if (capitulo < 1 || capitulo > BIBLE_BOOK_CHAPTERS[libro] || desde < 1) continue;
    out.push({ libro, capitulo, desde, hasta, texto: `${bibleBookLabel(libro)} ${capitulo}:${desde}${hasta > desde ? `-${hasta}` : ""}` });
  }
  return out;
}

function citaDeClave(ref: string): { libro: string; capitulo: number; desde: number; hasta: number } | null {
  const c = citasEscritas(ref)[0];
  return c ? { libro: c.libro, capitulo: c.capitulo, desde: c.desde, hasta: c.hasta } : null;
}

// ---------------------------------------------------------------- la corrección

/**
 * (27-dic) Sacó menos de 40 aunque escribió lo suficiente: puede que el corrector no haya reconocido una buena respuesta.
 * La mira la Administración, pero al alumno no se le dice que está en revisión (`paraElAlumno`).
 */
export const NOTA_BAJA = "nota baja";

export type OpcionesCorreccion = { pegado?: boolean; tarde?: boolean };

/** Corrige una respuesta escrita con su clave. Devuelve la nota (0–100), la explicación y si hay que revisarla. */
export function corregirEscrita(clave: ClaveEscrita, texto: string, op: OpcionesCorreccion = {}): ResultadoCorreccion {
  const { min, max } = ESCRITA[clave.tipo];
  const todas = palabrasDe(texto);
  const lo = lector(analizar(texto), Math.ceil(max * 1.5));
  const ws = lo.ws;
  const avisos: string[] = [];
  const marcas: string[] = [];

  // conceptos errados afirmados (anulan la idea que contradicen)
  const errores = (clave.errores ?? []).filter((e) => aparece(lo, e.formas, false, true));
  const anuladas = new Set(errores.map((e) => e.anula).filter(Boolean) as string[]);
  for (const e of errores) {
    avisos.push(e.texto);
    marcas.push(`concepto errado: ${e.id}`);
  }

  // las ideas: tal cual, en otro orden (entera) o a medias (la mitad)
  const encontradas = new Set<string>();
  const medias = new Set<string>();
  for (const idea of clave.ideas) {
    if (anuladas.has(idea.id)) continue;
    if (aparece(lo, idea.formas, !!idea.negativa)) {
      encontradas.add(idea.id);
      continue;
    }
    const credito = creditoFlexible(lo, idea.formas, !!idea.negativa);
    if (credito >= 1) encontradas.add(idea.id);
    else if (credito > 0) medias.add(idea.id);
  }
  let puntos = clave.ideas.reduce((a, i) => a + (encontradas.has(i.id) ? i.peso : medias.has(i.id) ? i.peso / 2 : 0), 0);
  let total = clave.ideas.reduce((a, i) => a + i.peso, 0);

  // la cita
  const pesoCita = clave.citas?.length ? clave.pesoCita ?? 10 : 0;
  const escritas = citasEscritas(texto);
  let citaEncontrada: string | null = null;
  let citaValida = false;
  if (pesoCita) {
    total += pesoCita;
    const pedidas = (clave.citas ?? []).map(citaDeClave).filter(Boolean) as NonNullable<ReturnType<typeof citaDeClave>>[];
    const buena = escritas.find((c) => pedidas.some((p) => p.libro === c.libro && p.capitulo === c.capitulo && c.desde <= p.hasta && c.hasta >= p.desde));
    if (buena) {
      puntos += pesoCita;
      citaEncontrada = buena.texto;
      citaValida = true;
    } else if (escritas.length) {
      puntos += pesoCita / 2;
      citaEncontrada = escritas[0].texto;
      citaValida = true;
      avisos.push("La cita existe, pero no es de las que mejor enseñan esta verdad.");
    }
  }

  const meta = clave.basta && clave.basta > 0 ? Math.min(clave.basta, total) : total;
  let nota = meta ? Math.min(100, (100 * puntos) / meta) : 0;

  // la forma de la respuesta
  if (todas.length < 3) {
    nota = 0;
    avisos.push("Escribe tu respuesta con tus palabras.");
  } else {
    if (todas.length < min) {
      nota *= todas.length / min;
      avisos.push(`Tu respuesta es corta: escribe al menos ${min} palabras.`);
    }
    if (todas.length > max * 1.5) avisos.push(`Tu respuesta es muy larga: se corrigieron las primeras ${Math.ceil(max * 1.5)} palabras.`);
    const funcionales = ws.filter((w) => FUNCIONALES.has(w)).length;
    if (ws.length >= 8 && funcionales / ws.length < 0.18) {
      nota = Math.min(nota, 50);
      avisos.push("Escribe frases completas, no solo palabras sueltas.");
      marcas.push("lista de palabras");
    }
    // solo las palabras con contenido (sin «de», «que», «la»…): una respuesta honesta repite algunas de la pregunta
    const pregunta = new Set(palabrasDe(clave.pregunta).filter((w) => !FUNCIONALES.has(w)));
    const propias = new Set(ws.filter((w) => !FUNCIONALES.has(w)));
    const iguales = [...propias].filter((w) => pregunta.has(w)).length;
    if (propias.size >= 4 && iguales / propias.size > 0.8) {
      nota = 0;
      avisos.push("Respondiste con las mismas palabras de la pregunta.");
      marcas.push("copia de la pregunta");
    }
  }
  if (op.pegado) {
    marcas.push("texto pegado");
    avisos.push("Pegaste texto en la respuesta: quedará para revisión.");
  }
  if (op.tarde) {
    nota = 0;
    marcas.push("fuera de tiempo");
    avisos.push("La respuesta llegó fuera de tiempo.");
  }

  nota = Math.round(Math.max(0, Math.min(100, nota)));
  const dudosa = nota >= 40 && nota < 75;
  if (dudosa) marcas.push("nota dudosa");
  else if (nota < 40 && todas.length >= min && !marcas.length) marcas.push(NOTA_BAJA);
  return {
    nota,
    ideas: clave.ideas.map((i) => ({ texto: i.texto, ok: encontradas.has(i.id), ...(medias.has(i.id) ? { medio: true } : {}) })),
    cita: { pedida: !!pesoCita, encontrada: citaEncontrada, valida: citaValida },
    avisos,
    revisar: marcas.length > 0,
    palabras: todas.length,
    detalle: { ideas: [...encontradas], medias: [...medias], errores: errores.map((e) => e.id), marcas, puntos, total },
  };
}

/** Lo que el alumno ve de su corrección: sin el detalle, y sin decir que está en revisión si solo es por la nota baja. */
export function paraElAlumno({ detalle, ...vista }: ResultadoCorreccion): CorreccionVista {
  return { ...vista, revisar: vista.revisar && !detalle.marcas.every((m) => m === NOTA_BAJA) };
}

/** Revisión de la clave al cargarla: pesos positivos, formas no vacías e ids únicos (lo usa el verificador). */
export function problemasDeClave(clave: ClaveEscrita): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  for (const i of clave.ideas) {
    if (ids.has(i.id)) out.push(`${clave.id}: idea repetida ${i.id}`);
    ids.add(i.id);
    if (!(i.peso > 0)) out.push(`${clave.id}: la idea ${i.id} no tiene peso`);
    if (!i.formas.length) out.push(`${clave.id}: la idea ${i.id} no tiene formas`);
  }
  for (const e of clave.errores ?? []) if (e.anula && !ids.has(e.anula)) out.push(`${clave.id}: el error ${e.id} anula una idea que no existe (${e.anula})`);
  for (const c of clave.citas ?? []) if (!citaDeClave(c)) out.push(`${clave.id}: cita no válida ${c}`);
  const modelo = corregirEscrita(clave, clave.modelo);
  if (modelo.nota < 90) out.push(`${clave.id}: la respuesta modelo saca ${modelo.nota} (debe sacar 90 o más)`);
  return out;
}
