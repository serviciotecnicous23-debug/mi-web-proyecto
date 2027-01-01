import type { BibleVersion } from "@shared/bible";

// Erratas de la RV1960 que manda el proveedor (Bolls): letras que faltan o cambiadas, palabras pegadas y un versículo que
// llega como «undefined». Se corrigen al servir el capítulo; en la base queda guardado como llegó, así que agregar una
// corrección aquí basta para que se vea. Cómo se buscaron: docs/vigilancia-y-respaldos.md, «Las erratas de la RV1960».

type Verso = { verse: number; text: string };

/**
 * «libro.capítulo.versículo» (libro de 1 a 66), lo que llega y cómo va. Solo cambia la palabra entera, y con «^» delante
 * solo al principio del versículo: si algún día el proveedor lo corrige, la errata ya no aparece y no se toca nada.
 */
export const ERRATAS_RV1960: readonly (readonly [donde: string, llega: string, va: string])[] = [
  ["1.11.2", "estabecieron", "establecieron"],
  ["1.18.13", "dieciendo", "diciendo"],
  ["1.23.13", "deciendo", "diciendo"],
  ["1.27.42", "consula", "consuela"],
  ["1.31.28", "dajaste", "dejaste"],
  ["1.45.16", "Faráon", "Faraón"],
  ["2.6.19", "familas", "familias"],
  ["3.18.10", "descubirás", "descubrirás"],
  ["3.26.28", "catigaré", "castigaré"],
  ["4.20.29", "todas la familias", "todas las familias"],
  ["4.24.25", "amino", "camino"],
  ["5.3.2", "entregdo", "entregado"],
  ["6.9.14", "de la provisiones", "de las provisiones"],
  ["6.21.21", "con su ejidos", "con sus ejidos"],
  ["7.3.1", "todas la guerras", "todas las guerras"],
  ["7.5.7", "^aldeas quedaron", "Las aldeas quedaron"],
  ["7.5.8", "^do escogían", "Cuando escogían"],
  ["7.5.9", "^orazón es", "Mi corazón es"],
  ["7.5.10", "^tros los que", "Vosotros los que"],
  ["7.5.11", "^del ruido", "Lejos del ruido"],
  ["7.16.17", "djio", "dijo"],
  ["9.17.36", "ejéricto", "ejército"],
  ["9.17.48", "linea", "línea"],
  ["10.22.4", "de mi enemigos", "de mis enemigos"],
  ["12.6.23", "seÑor", "señor"],
  ["12.17.11", "de la naciones", "de las naciones"],
  ["13.21.17", "contra mi", "contra mí"],
  ["14.1.10", "porque, quién", "porque ¿quién"],
  ["14.3.1", "en le monte", "en el monte"],
  ["14.3.12", "del cinco codos", "de cinco codos"],
  ["14.8.5", "Bet-orón", "Bet-horón"],
  ["14.8.13", "levasdura", "levadura"],
  ["14.8.14", "casa cosa", "cada cosa"],
  ["14.10.12", "deciendo", "diciendo"],
  ["14.10.16", "No herencia", "No tenemos herencia"],
  ["14.11.12", "Las Fortificó", "Las fortificó"],
  ["14.11.19", "dioa luz", "dio a luz"],
  ["14.11.19", "Semarias", "Semarías"],
  ["14.11.19", "Jeus", "Jeús"],
  ["14.12.8", "y que es servir", "y qué es servir"],
  ["14.13.8", "de de resistir", "de resistir"],
  ["14.13.19", "Efrain", "Efraín"],
  ["14.14.3", "destruyo", "destruyó"],
  ["14.14.11", "OhJehová", "Oh Jehová"],
  ["14.14.11", "no tiene fuerzas.", "no tiene fuerzas!"],
  ["14.15.3", "sacerdoteque", "sacerdote que"],
  ["14.15.8", "fue cobró", "cobró"],
  ["14.15.13", "opequeño", "o pequeño"],
  ["14.16.3", "entre tu y yo", "entre tú y yo"],
  ["14.17.11", "machos cabrío", "machos cabríos"],
  ["14.17.19", "ciudades de fortificadas en todo Judá", "ciudades fortificadas en todo Judá."],
  ["14.18.4", "te Ruégo", "te ruego"],
  ["14.18.6", "algun", "algún"],
  ["14.18.7", "respondio", "respondió"],
  ["14.18.8", "llamo a un", "llamó a un"],
  ["14.18.21", "Tu le inducirás", "Tú le inducirás"],
  ["14.18.24", "respondio", "respondió"],
  ["14.18.26", "afliccion", "aflicción"],
  ["14.18.29", "y entro en", "y entró en"],
  ["14.19.3", "corazon", "corazón"],
  ["14.19.7", "acepcion", "acepción"],
  ["14.20.6", "y te tienes", "y tienes"],
  ["14.20.11", "poseción", "posesión"],
  ["14.20.12", "sabemos que hacer", "sabemos qué hacer"],
  ["14.20.31", "veintecinco", "veinticinco"],
  ["14.21.19", "como las habían", "como lo habían"],
  ["14.22.9", "trajéron", "trajeron"],
  ["14.23.21", "Atalia", "Atalía"],
  ["14.24.11", "vaciában", "vaciaban"],
  ["14.24.23", "todos el botín", "todo el botín"],
  ["14.25.1", "Joadan", "Joadán"],
  ["14.25.6", "valientes,.", "valientes."],
  ["14.25.13", "Bet-oron", "Bet-horón"],
  ["14.25.23", "llevóa", "llevó a"],
  ["14.26.10", "en los Sefela", "en la Sefela"],
  ["14.26.15", "máquinas por inventadas", "máquinas inventadas"],
  ["14.26.19", "enla mano un incensariopar", "en la mano un incensario para"],
  ["14.26.20", "e le hicieron", "y le hicieron"],
  ["14.28.5", "una gran número", "gran número"],
  ["14.28.5", "Damasco. fue", "Damasco. Fue"],
  ["14.29.28", "todo hasta duró", "todo esto duró"],
  ["14.30.18", "prepasrado", "preparado"],
  ["14.31.3", "^el rey", "El rey"],
  ["14.31.14", "levitaCoré", "levita Coré"],
  ["14.32.4", "por a traves", "a través"],
  ["14.34.4", "los imágenes", "las imágenes"],
  ["14.34.7", "los imágenes", "las imágenes"],
  ["14.34.26", "oiste", "oíste"],
  ["14.34.33", "toda las tierra", "toda la tierra"],
  ["14.35.10", "sus turno", "sus turnos"],
  ["14.35.13", "la ordenanza mas", "la ordenanza; mas"],
  ["14.35.21", "Déja", "Deja"],
  ["14.35.26", "Lo demás hechos", "Los demás hechos"],
  ["14.36.2", "veintrés", "veintitrés"],
  ["14.36.23", "su Dios sea con él", "su Dios con él"],
  ["17.2.7", "húerfana", "huérfana"],
  ["19.47.9", "Psa 47:10 Porque", "Porque"],
  ["19.97.8", "la hijas", "las hijas"],
  ["19.117.2", "fidelidadde", "fidelidad de"],
  ["20.18.14", "sorportará", "soportará"],
  ["24.25.3", "vientitrés", "veintitrés"],
  ["26.14.23", " itulo", ""],
  ["26.16.37", "descubiriré", "descubriré"],
  ["26.38.9", "Subrirás", "Subirás"],
  ["26.42.13", "sacrifico", "sacrificio"],
  ["26.48.10", "vienticinco", "veinticinco"],
  ["26.48.19", "todas la tribus", "todas las tribus"],
  ["27.7.6", "tembién", "también"],
  ["35.3.17", "labrados 2 no", "labrados no"],
  ["40.1.5", "Isa", "Isaí"],
  ["40.3.3", "dijo: par Voz", "dijo: Voz"],
  ["40.4.15", "alilea", "Galilea"],
  ["40.5.41", "vecon", "ve con"],
  ["40.6.23", "estaráen", "estará en"],
  ["40.9.11", "¿Porqué", "¿Por qué"],
  ["40.11.21", "Ay de ti, Corazín! Ay de ti, Betsaida!", "¡Ay de ti, Corazín! ¡Ay de ti, Betsaida!"],
  ["40.12.42", "levantaráen", "levantará en"],
  ["40.13.1", "unto al mar", "junto al mar"],
  ["40.13.39", "sembróes", "sembró es"],
  ["40.13.40", "asíseráen", "así será en"],
  ["40.13.49", "Asíserá", "Así será"],
  ["40.14.19", "mandóa", "mandó a"],
  ["40.25.32", "apartarálos", "apartará los"],
  ["41.14.13", "díscipulos", "discípulos"],
  ["42.2.15", "ángeles su fueron", "ángeles se fueron"],
  ["42.12.25", "uncodo", "un codo"],
  ["42.22.53", "de la tinieblas", "de las tinieblas"],
  ["42.24.19", "les dijo: Qué cosas?", "les dijo: ¿Qué cosas?"],
  ["44.15.8", "Santolo", "Santo lo"],
  ["44.27.12", "puediesen", "pudiesen"],
  ["45.3.6", "ningua", "ninguna"],
  ["45.3.9", "pues? Somos", "pues? ¿Somos"],
  ["45.10.21", "puebo", "pueblo"],
  ["46.1.7", "nuesto", "nuestro"],
  ["48.4.27", "de las desolada", "de la desolada"],
  ["49.1.9", "en si mismo", "en sí mismo"],
  ["49.5.2", "símismo", "sí mismo"],
  ["52.2.14", "naciónlas", "nación las"],
  ["64.1.14", "3Jo 1:15 La paz", "La paz"],
];

/** Signos y marcas que llegan mal en cualquier parte: «Jerusalén .», «¡Hosanna!¡Bendito», «dura.Yo», «Bet=el» y «|par Tome». */
const SIGNOS: readonly (readonly [RegExp, string])[] = [
  [/\|(?:par)?\s*/g, ""],
  [/\s+(?=[.,;:!?])/g, ""],
  [/([.,;:!?])(?=[\p{L}¡¿])/gu, "$1 "],
  [/(\p{L})=(?=\p{L})/gu, "$1-"],
];

/** Escrituras que ya no se usan («vió», «fué», «oir», «prohibe», «destruído») y que llegan en unos versículos sí y en otros no. */
const ANTIGUAS = new Map([
  ["vió", "vio"], ["dió", "dio"], ["fué", "fue"], ["fuí", "fui"], ["dí", "di"], ["Dí", "Di"], ["tí", "ti"], ["oir", "oír"], ["reir", "reír"], ["Oid", "Oíd"],
  ["prohibe", "prohíbe"], ["buho", "búho"], ["Jerusalem", "Jerusalén"], ["Jerusalen", "Jerusalén"],
]);
const sinTildeAntigua = (palabra: string) => ANTIGUAS.get(palabra) ?? palabra.replace(/uíd(?=[oa]s?$)/, "uid");

const LETRA = "[\\p{L}\\p{M}]";
function buscador(llega: string): RegExp {
  const inicio = llega.startsWith("^");
  const texto = (inicio ? llega.slice(1) : llega).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`${inicio ? "^" : `(?<!${LETRA})`}${texto}(?!${LETRA})`, "gu");
}

const porVerso = new Map<string, [RegExp, string][]>();
for (const [donde, llega, va] of ERRATAS_RV1960) porVerso.set(donde, [...(porVerso.get(donde) ?? []), [buscador(llega), va]]);

/** El texto de un versículo de la RV1960 con sus erratas corregidas. */
export function corregirVerso(libro: number, capitulo: number, verso: number, texto: string): string {
  let t = texto;
  for (const [mal, bien] of SIGNOS) t = t.replace(mal, bien);
  for (const [mal, bien] of porVerso.get(`${libro}.${capitulo}.${verso}`) ?? []) t = t.replace(mal, () => bien);
  return t.replace(/\p{L}+/gu, sinTildeAntigua);
}

const sinTexto = (t: string) => !t.trim() || t.trim() === "undefined";

/**
 * Un capítulo listo para leer. Un versículo que llega sin texto (hoy, Hechos 7:43) sale de la RV1909, que va dentro de la
 * web, y lo dice: así nadie lee «undefined» ni se pierde el versículo.
 */
export function corregirCapitulo(version: BibleVersion, libro: number, capitulo: number, versos: Verso[], rv1909: () => Verso[] | null): Verso[] {
  if (version !== "rv1960") return versos;
  return versos.flatMap((v) => {
    if (!sinTexto(v.text)) return [{ ...v, text: corregirVerso(libro, capitulo, v.verse, v.text) }];
    const otro = rv1909()?.find((x) => x.verse === v.verse)?.text;
    return otro ? [{ ...v, text: `${otro} (Reina-Valera 1909)` }] : [];
  });
}
