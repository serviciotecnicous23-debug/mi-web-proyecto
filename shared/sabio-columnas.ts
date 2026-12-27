/**
 * La historia de «¿Quién es sabio?» (pedido de Luis, 26-dic-2026: «un juego propio», con su historia, sus implementos y su
 * clasificación). La casa de la sabiduría tiene siete columnas (Proverbios 9:1) y sus lámparas están apagadas. Siete sabios de la
 * Biblia las cuidan: cada uno guarda una parte de la Escritura y enciende con quien le responde tres lámparas, de fácil a
 * difícil. Al final llega la reina de Sabá con sus preguntas difíciles.
 *
 * Las preguntas y sus respuestas viven solo en el servidor (server/sabio-columnas.ts). Los puntos, las misiones, las medallas y la
 * tabla son los de todos los juegos (shared/mesa/avance.ts), con el id «sabio».
 */
import type { NivelBot } from "./mesa";
import type { Avance, Camino, Capitulo, Ganancia, Hechos, Meta } from "./mesa/avance";

// ---------------------------------------------------------------- los implementos
export type Implemento = "rollo" | "granero" | "cincel" | "palmera" | "cimbalos" | "ventana" | "pluma" | "aguja";
/** `solo`: trabaja por su cuenta, no hay que tocarlo. */
export const IMPLEMENTOS: Record<Implemento, { nombre: string; texto: string; ref: string; solo?: true }> = {
  rollo: { nombre: "El rollo de Etán", texto: "Muestra la cita de la Biblia de donde sale la pregunta.", ref: "Nehemías 8:5" },
  granero: { nombre: "El granero de José", texto: "La primera falta no gasta aceite.", ref: "Génesis 41:49", solo: true },
  cincel: { nombre: "El cincel de Bezaleel", texto: "Quita dos respuestas equivocadas.", ref: "Éxodo 31:5" },
  palmera: { nombre: "La palmera de Débora", texto: "Detiene el reloj en esta pregunta.", ref: "Jueces 4:5" },
  cimbalos: { nombre: "Los címbalos de Hemán", texto: "Cambian la pregunta por otra.", ref: "1 Crónicas 15:19" },
  ventana: { nombre: "La ventana de Daniel", texto: "Te deja probar dos respuestas en esta pregunta.", ref: "Daniel 6:10" },
  pluma: { nombre: "La pluma de Lucas", texto: "En las tres últimas preguntas sale una respuesta menos.", ref: "Lucas 1:3", solo: true },
  aguja: { nombre: "La aguja de Priscila", texto: "Remienda una falta que ya tenías.", ref: "Hechos 18:3" },
};
export const esImplemento = (x: unknown): x is Implemento => typeof x === "string" && Object.hasOwn(IMPLEMENTOS, x);
/** Cuántos se llevan a cada lámpara. */
export const LLEVAR = 2;

// ---------------------------------------------------------------- las partes de la Biblia
export type Parte = "genesis" | "ley" | "historia" | "poesia" | "profetas" | "evangelios" | "iglesia";
const LIBROS: Record<Parte, string> = {
  genesis: "Génesis",
  ley: "Éxodo|Levítico|Números|Deuteronomio",
  historia: "Josué|Jueces|Rut|1 Samuel|2 Samuel|1 Reyes|2 Reyes|1 Crónicas|2 Crónicas|Esdras|Nehemías|Ester",
  poesia: "Job|Salmo|Salmos|Proverbios|Eclesiastés|Cantares",
  profetas: "Isaías|Jeremías|Lamentaciones|Ezequiel|Daniel|Oseas|Joel|Amós|Abdías|Jonás|Miqueas|Nahum|Nahúm|Habacuc|Sofonías|Hageo|Zacarías|Malaquías",
  evangelios: "Mateo|Marcos|Lucas|Juan",
  iglesia:
    "Hechos|Romanos|1 Corintios|2 Corintios|Gálatas|Efesios|Filipenses|Colosenses|1 Tesalonicenses|2 Tesalonicenses|1 Timoteo|2 Timoteo|Tito|Filemón|Hebreos|Santiago|1 Pedro|2 Pedro|1 Juan|2 Juan|3 Juan|Judas|Apocalipsis",
};
const PARTE_DE = new Map(Object.entries(LIBROS).flatMap(([p, l]) => l.split("|").map((x) => [x, p as Parte] as const)));
/** De qué parte de la Biblia es una cita («1 Reyes 4:30»). */
export const parteDe = (ref: string): Parte | null => PARTE_DE.get(ref.replace(/ \d+(:.*)?$/, "")) ?? null;

// ---------------------------------------------------------------- la casa
export type Lampara = { titulo: string; ref: string; texto: string };
export type Columna = { quien: string; nombre: string; parte: Parte; libros: string; implemento: Implemento; lamparas: [Lampara, Lampara, Lampara]; /** Lo que dice al encenderse su última lámpara. */ luz: string };
export const COLUMNAS: Columna[] = [
  {
    quien: "jose", nombre: "José", parte: "genesis", libros: "Génesis", implemento: "granero",
    luz: "Guardaste bien lo aprendido, como trigo para los días de hambre. ¡Mira cómo brilla mi columna!",
    lamparas: [
      { titulo: "El soñador", ref: "Génesis 39:2", texto: "Mi padre me hizo una túnica de diversos colores y mis hermanos me vendieron por veinte piezas de plata. Aun lejos de casa, Dios estaba conmigo. Empecemos por el principio de todo: el libro de Génesis." },
      { titulo: "El copero olvidadizo", ref: "Génesis 40:23", texto: "En la cárcel le expliqué su sueño al copero del rey y le pedí que se acordara de mí. Él salió, y me olvidó dos años enteros. No tengas prisa al contestar: la sabiduría también sabe esperar." },
      { titulo: "Delante de Faraón", ref: "Génesis 41:39", texto: "Siete vacas gordas, siete vacas flacas, y ningún sabio de Egipto lo entendía. Yo le dije al rey: no está en mí, Dios dará la respuesta. Ahora te toca a ti: estas son mis preguntas más hondas." },
    ],
  },
  {
    quien: "bezaleel", nombre: "Bezaleel", parte: "ley", libros: "De Éxodo a Deuteronomio", implemento: "cincel",
    luz: "Pieza por pieza, igual que el tabernáculo. ¡Qué buen trabajo hiciste!",
    lamparas: [
      { titulo: "Llamado por nombre", ref: "Éxodo 31:3", texto: "Dios me llamó por mi nombre y me dio sabiduría para trabajar el oro, la plata y la madera. Yo guardo los libros del camino: la salida de Egipto, el Sinaí y los años del desierto." },
      { titulo: "El modelo del monte", ref: "Éxodo 25:40", texto: "Moisés vio en el monte cómo debía ser el tabernáculo, y nosotros lo hicimos como se le mostró. Un buen artesano mira bien el modelo antes de cortar. Mira bien cada pregunta." },
      { titulo: "La nube sobre la tienda", ref: "Éxodo 40:34", texto: "Cuando terminamos, la nube cubrió la tienda y la gloria de Jehová la llenó. Nada de lo que hicimos con cuidado se perdió. Esta lámpara pide manos firmes y buena memoria." },
    ],
  },
  {
    quien: "debora", nombre: "Débora", parte: "historia", libros: "De Josué a Ester", implemento: "palmera",
    luz: "La tierra tuvo descanso cuarenta años. Descansa tú también: esta columna ya alumbra.",
    lamparas: [
      { titulo: "Bajo la palmera", ref: "Jueces 4:5", texto: "Yo me sentaba debajo de una palmera, entre Ramá y Bet-el, y el pueblo venía a mí para que juzgara sus pleitos. Siéntate a la sombra: te voy a preguntar por la historia de nuestra tierra." },
      { titulo: "El día de la batalla", ref: "Jueces 4:14", texto: "Barac no quería ir a la batalla si yo no iba con él. Fuimos juntos, y los novecientos carros herrados de Sísara no sirvieron de nada. Levántate: esta lámpara también se gana con valor." },
      { titulo: "El cántico de la victoria", ref: "Jueces 5:31", texto: "Después de la batalla, Barac y yo cantamos lo que Dios había hecho, para que nadie lo olvidara. Jueces, reyes, reinas y profetas: lo que sigue es para quien recuerda los detalles." },
    ],
  },
  {
    quien: "heman", nombre: "Hemán", parte: "poesia", libros: "De Job a Cantares", implemento: "cimbalos",
    luz: "¡Suenen los címbalos! La columna de los cantos ya tiene luz.",
    lamparas: [
      { titulo: "Cantos y consejos", ref: "1 Reyes 4:31", texto: "Mi nombre está entre los sabios del tiempo de Salomón. Él los pasó a todos, y a mí también. Yo guardo los libros que se cantan y los que dan consejo: Job, Salmos, Proverbios, Eclesiastés y Cantares." },
      { titulo: "De día y de noche", ref: "Salmos 88:1", texto: "El Salmo 88 lleva mi nombre, y es un clamor en medio de la noche. Hay cantos de fiesta y cantos de dolor, y con los dos se puede hablar con Dios. A ver cuántos reconoces." },
      { titulo: "Dónde está la sabiduría", ref: "Job 28:28", texto: "Job preguntó dónde se halla la sabiduría: no está en la mina, ni en el mar, ni se compra con oro. Al final supo la respuesta. Esta es la lámpara más honda de mi columna." },
    ],
  },
  {
    quien: "daniel", nombre: "Daniel", parte: "profetas", libros: "De Isaías a Malaquías", implemento: "ventana",
    luz: "Los entendidos resplandecerán. Mira la columna: ya resplandece.",
    lamparas: [
      { titulo: "La escuela del rey", ref: "Daniel 1:17", texto: "Me llevaron a Babilonia cuando era muchacho, y propuse en mi corazón no contaminarme con la comida del rey. Dios nos dio conocimiento a mis amigos y a mí. Aquí te pregunto por los profetas." },
      { titulo: "El secreto de la noche", ref: "Daniel 2:21", texto: "Nadie podía decirle al rey lo que había soñado. Mis compañeros y yo pedimos misericordia a Dios, y de noche me mostró el secreto. Si no sabes algo, no te asustes: piensa y pide." },
      { titulo: "Como las estrellas", ref: "Daniel 12:3", texto: "Pasé por el foso de los leones y serví a varios reyes, y ya anciano me mostraron cosas que no alcancé a entender. Los profetas hablan hondo. Contesta con calma y enciende mi última lámpara." },
    ],
  },
  {
    quien: "lucas", nombre: "Lucas", parte: "evangelios", libros: "Los cuatro evangelios", implemento: "pluma",
    luz: "Todo quedó escrito por orden, y tú lo recordaste. Esta columna ya no se apaga.",
    lamparas: [
      { titulo: "Escrito por orden", ref: "Lucas 1:3", texto: "Yo investigué con diligencia todas las cosas desde su origen, para escribirlas por orden, tal como las enseñaron los que las vieron con sus ojos. Empecemos por lo que vieron los pastores y los pescadores." },
      { titulo: "Lo perdido y hallado", ref: "Lucas 15:10", texto: "Una moneda, una oveja, un hijo que vuelve a casa: guardé en mi libro lo que Jesús contó a la gente. Quien escucha bien una historia no la olvida. ¿Las recuerdas tú?" },
      { titulo: "Camino a Emaús", ref: "Lucas 24:32", texto: "Dos discípulos caminaban tristes, y Jesús, ya resucitado, les abrió las Escrituras por el camino. Les ardía el corazón. Lo que viene son detalles que solo nota quien lee despacio." },
    ],
  },
  {
    quien: "priscila", nombre: "Priscila", parte: "iglesia", libros: "De Hechos a Apocalipsis", implemento: "aguja",
    luz: "Bien cosida y bien firme. ¡La séptima columna está encendida!",
    lamparas: [
      { titulo: "El taller de tiendas", ref: "Hechos 18:3", texto: "Mi marido Aquila y yo hacíamos tiendas. Pablo era del mismo oficio, y se quedó a trabajar con nosotros en Corinto. Yo te pregunto por los primeros días de la iglesia." },
      { titulo: "Más exactamente", ref: "Hechos 18:26", texto: "Apolos hablaba con mucho fervor, pero le faltaba conocer una parte. Lo tomamos aparte y le explicamos mejor el camino de Dios. Aprender más nunca es una vergüenza." },
      { titulo: "La iglesia en casa", ref: "Romanos 16:3", texto: "La iglesia se reunía en nuestra casa. Pablo nos llamó sus colaboradores, y escribió que expusimos la vida por él. Esta es la última lámpara de la última columna." },
    ],
  },
];
/** La última noche: la reina de Sabá pregunta de toda la Biblia. */
export const REINA = {
  quien: "saba", nombre: "La reina de Sabá", libros: "Toda la Biblia",
  luz: "Nada de lo que pregunté te quedó sin responder. ¡La casa entera está encendida!",
  lampara: { titulo: "Preguntas difíciles", ref: "1 Reyes 10:1", texto: "Oí de la fama de Salomón y vine desde muy lejos, con camellos cargados de especias, para probarlo con preguntas difíciles. Él me las contestó todas. ¿Y tú?" } satisfies Lampara,
};
export const CASA = {
  titulo: "Las siete columnas",
  texto: "La sabiduría edificó su casa y labró sus siete columnas, pero esta noche sus lámparas están apagadas. Siete sabios de la Biblia las cuidan. Contesta bien, y se irán encendiendo una por una.",
};

/** Cada lámpara es un capítulo de la historia: columna × 3 + lámpara; el último es el de la reina. */
export const FINAL = COLUMNAS.length * 3;
export const capituloDe = (columna: number, lampara: number) => columna * 3 + lampara;
export const deCapitulo = (k: number) => (k >= FINAL ? null : { columna: Math.floor(k / 3), lampara: k % 3 });
export const NIVEL_LAMPARA: NivelBot[] = ["facil", "normal", "dificil"];

export type Reglas = { preguntas: number; /** Cuántas faltas aguanta el aceite: con una más se apaga. */ faltas: number; segundos: number };
export const reglasDe = (k: number): Reglas => (k >= FINAL ? { preguntas: 10, faltas: 3, segundos: 25 } : { preguntas: 7, faltas: 2, segundos: [30, 28, 25][k % 3] });
/** Se contestó pronto: en menos de esto. */
export const PRONTO_MS = 8000;

/** La primera lámpara de cada columna abre la columna que sigue; la segunda y la tercera, al encender la de antes. La reina llega cuando las siete columnas tienen dos. */
const pide = (k: number): number[] => {
  const d = deCapitulo(k);
  if (!d) return COLUMNAS.map((_, c) => capituloDe(c, 1));
  return d.lampara ? [k - 1] : d.columna ? [capituloDe(d.columna - 1, 0)] : [];
};
const METAS: [Meta, Meta][] = [
  [["sinFallo", 1], ["rapidas", 4]],
  [["sinFallo", 1], ["sinAyuda", 1]],
  [["racha", 5], ["sinAyuda", 1]],
];
/** Las tres estrellas de una lámpara, dichas para ella (en las misiones, el mismo hecho se cuenta por veces). */
export const TEXTO_META: Record<string, string> = { sinFallo: "No falles ninguna", sinAyuda: "No lleves implementos", rapidas: "Contesta bien {0} antes de 8 segundos", racha: "Acierta {0} seguidas" };

const reina: Capitulo = { ...REINA.lampara, quien: REINA.quien, nivel: "dificil", metas: [["racha", 7], ["sinAyuda", 1]] };
const capitulos: Capitulo[] = [...COLUMNAS.flatMap((c) => c.lamparas.map((l, i): Capitulo => ({ ...l, quien: c.quien, nivel: NIVEL_LAMPARA[i], metas: METAS[i] }))), reina].map((c, k) => ({ ...c, pide: pide(k) }));

/** Los implementos que ya prestó cada sabio (al encender su primera lámpara). El rollo, desde el principio. */
export const implementosDe = (historia: readonly number[]): Implemento[] => ["rollo", ...COLUMNAS.filter((_, c) => (historia[capituloDe(c, 0)] ?? 0) & 1).map((c) => c.implemento)];
export const lamparasDe = (historia: readonly number[], c: number) => [0, 1, 2].filter((l) => (historia[capituloDe(c, l)] ?? 0) & 1).length;
export const columnaLista = (historia: readonly number[], c: number) => lamparasDe(historia, c) === 3;
/** La lámpara que sigue: la primera abierta sin encender (primero la vuelta fácil, luego la normal y la difícil). */
export function sigueEn(historia: readonly number[]): number {
  const falta = (k: number) => !((historia[k] ?? 0) & 1) && (capitulos[k].pide ?? []).every((x) => (historia[x] ?? 0) & 1);
  for (let l = 0; l < 3; l++) {
    if (l === 2 && falta(FINAL)) return FINAL;
    for (let c = 0; c < COLUMNAS.length; c++) if (falta(capituloDe(c, l))) return capituloDe(c, l);
  }
  return falta(FINAL) ? FINAL : -1;
}

// ---------------------------------------------------------------- sus puntos, misiones y medallas (el motor común)
export const CAMINO_SABIO: Camino = {
  historia: { ...CASA, capitulos },
  rangos: ["Aprendiz de la casa", "Guarda de la lámpara", "Voz del atril", "Consejero de la casa", "Columna de la sabiduría"],
  hechos: {
    partidas: { t: "Juega {0} veces", uno: "Juega una vez" },
    aciertos: { t: "Contesta bien {0} preguntas", uno: "Contesta bien una pregunta" },
    lamparas: { t: "Enciende {0} lámparas", uno: "Enciende una lámpara" },
    sinFallo: { t: "Enciende {0} lámparas sin fallar", uno: "Enciende una lámpara sin fallar" },
    sinAyuda: { t: "Enciende {0} lámparas sin llevar implementos", uno: "Enciende una lámpara sin llevar implementos" },
    rapidas: { t: "Contesta bien {0} preguntas antes de 8 segundos" },
    racha: { t: "Acierta {0} preguntas seguidas", tipo: "mayor" },
    grada: { t: "Llega a la grada {0} del atril", tipo: "mayor" },
    duelos: { t: "Gana {0} duelos de sabios", uno: "Gana un duelo de sabios" },
    noches: { t: "Juega {0} noches de los sabios", uno: "Juega una noche de los sabios" },
  },
  // las de cada día se pueden cumplir en la historia, con cuenta o sin ella
  misiones: [["aciertos", 6], ["lamparas", 1], ["partidas", 2], ["aciertos", 10], ["rapidas", 5], ["racha", 5], ["lamparas", 2], ["rapidas", 8], ["sinFallo", 1], ["racha", 7], ["aciertos", 20], ["sinAyuda", 1]],
  logros: [
    { id: "aciertos", nombre: "Oído atento", metas: [25, 150, 800] },
    { id: "lamparas", nombre: "La casa encendida", metas: [3, 12, 40] },
    { id: "sinFallo", nombre: "Aceite puro", metas: [2, 8, 22] },
    { id: "rapidas", nombre: "La palabra a su tiempo", metas: [10, 80, 400] },
    { id: "racha", nombre: "Sin tropezar", metas: [7, 10, 15] },
    { id: "grada", nombre: "Las quince gradas", metas: [5, 10, 15] },
    { id: "duelos", nombre: "Hierro con hierro", metas: [1, 10, 40] },
    { id: "noches", nombre: "Noche en vela", metas: [1, 5, 20] },
  ],
};

// ---------------------------------------------------------------- lo que ve el teléfono mientras juega
export type PreguntaDeLampara = {
  id: string;
  n: number;
  texto: string;
  opciones: string[];
  quitadas: number[];
  /** Los segundos que quedan (null: la palmera detuvo el reloj). */
  restan: number | null;
  /** La cita, si se abrió el rollo. */
  cita: string | null;
  /** La ventana está abierta: si la primera no es, se prueba otra. */
  dos: boolean;
};
export type LamparaVista = {
  id: string;
  k: number;
  /** Lo que pasó en cada pregunta contestada. */
  hechas: ("bien" | "mal")[];
  faltas: number;
  llevo: { id: Implemento; usado: boolean }[];
  pregunta: PreguntaDeLampara;
};
export type RespuestaDeLampara = {
  /** null: no era, pero la ventana deja probar otra vez. */
  bien: boolean | null;
  correcta: number | null;
  tarde: boolean;
  /** El granero guardó la falta. */
  guardada: boolean;
  explica: string | null;
  ref: string | null;
  vista: LamparaVista;
  fin: FinDeLampara | null;
};
/** Terminó. Con cuenta, el servidor ya sumó (`cuenta`); sin cuenta, va el sello para sumarlo al entrar. */
export type FinDeLampara = { encendida: boolean; aciertos: number; h: Hechos; sello?: string | null; cuenta?: { avance: Avance; gana: Ganancia | null } | null };
