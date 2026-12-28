/** Los temas de los juegos de palabras (en el orden de `datos/palabras-*.json`), lo que se puede elegir en cada juego y el del día. */
import type { NivelBot } from "../mesa";
import { semillaDelDia, type InicioMente } from "./base";
import { cuadrosDe } from "./cuadros";
import { PINTURAS } from "./pinturas";

/** `arte`: su dibujo, de las cartas de la lotería (`arte-juegos/v1/mesa/lo-….webp`). */
export const TEMAS: { id: string; nombre: string; arte: string }[] = [
  { id: "creacion", nombre: "La creación", arte: "sol" },
  { id: "genesis", nombre: "Familias del Génesis", arte: "noe" },
  { id: "tribus", nombre: "José y sus hermanos", arte: "tunica" },
  { id: "exodo", nombre: "La salida de Egipto", arte: "moises" },
  { id: "tabernaculo", nombre: "El tabernáculo", arte: "candelero" },
  { id: "desierto", nombre: "Camino a la tierra prometida", arte: "nube" },
  { id: "jueces", nombre: "Jueces y libertadores", arte: "sanson" },
  { id: "reyes", nombre: "Reyes de Israel y otros reinos", arte: "corona" },
  { id: "profetas", nombre: "Los profetas", arte: "rollo" },
  { id: "mujeres", nombre: "Mujeres de la Biblia", arte: "rut" },
  { id: "librosat", nombre: "Libros del Antiguo Testamento", arte: "tablas" },
  { id: "librosnt", nombre: "Libros del Nuevo Testamento", arte: "lampara" },
  { id: "animales", nombre: "Animales de la Biblia", arte: "leon" },
  { id: "plantas", nombre: "Árboles, plantas y frutos", arte: "palmera" },
  { id: "comidas", nombre: "La mesa en la Biblia", arte: "panes-peces" },
  { id: "ciudades", nombre: "Ciudades y pueblos", arte: "murallas" },
  { id: "geografia", nombre: "Montes, ríos y regiones", arte: "monte" },
  { id: "oficios", nombre: "Oficios de la Biblia", arte: "red" },
  { id: "musica", nombre: "Música y alabanza", arte: "arpa" },
  { id: "tesoros", nombre: "Piedras preciosas y metales", arte: "copa" },
  { id: "casa", nombre: "La vida diaria", arte: "cantaro" },
  { id: "oracion", nombre: "Oración y adoración", arte: "samuel" },
  { id: "armadura", nombre: "La armadura de Dios", arte: "goliat" },
  { id: "virtudes", nombre: "El fruto del Espíritu", arte: "vid" },
  { id: "apostoles", nombre: "Discípulos y compañeros", arte: "sandalia" },
  { id: "nacimiento", nombre: "El nacimiento de Jesús", arte: "estrella" },
  { id: "milagros", nombre: "Milagros de Jesús", arte: "mar" },
  { id: "parabolas", nombre: "Parábolas de Jesús", arte: "sembrador" },
  { id: "nombres", nombre: "Nombres de Jesús", arte: "cordero" },
  { id: "pasion", nombre: "De la cena a la resurrección", arte: "gallo" },
  { id: "iglesia", nombre: "La iglesia en los Hechos", arte: "paloma" },
  { id: "apocalipsis", nombre: "Apocalipsis", arte: "arcoiris" },
];
export const TODO = "todo";

/** Lo que se elige antes de jugar. El tema va aparte: tiene su propia ventana. */
export type OpcionMente = { id: string; nombre: string; valores: { id: string; nombre: string; detalle: string }[] };
export const CON_TEMA = ["sopa", "crucigrama"];
/** Los que se juegan con un dibujo que se puede elegir: los de cada nivel. */
export const CON_CUADRO: Record<string, (nivel: NivelBot) => { id: string; nombre: string; ref: string }[]> = { mosaico: cuadrosDe, rompecabezas: () => PINTURAS };
export const OPCIONES_MENTE: Record<string, OpcionMente[]> = {
  sopa: [{ id: "modo", nombre: "Qué te damos", valores: [{ id: "lista", nombre: "Las palabras", detalle: "Las ves y las buscas" }, { id: "pistas", nombre: "Solo pistas", detalle: "Primero adivina cuál es" }] }],
  donde: [{ id: "mapa", nombre: "Qué tierras", valores: [{ id: "todo", nombre: "Todas", detalle: "De Ur a Roma" }, { id: "israel", nombre: "Israel", detalle: "De Dan a Beerseba" }, { id: "antiguo", nombre: "Oriente", detalle: "Egipto, Sinaí y Babilonia" }, { id: "pablo", nombre: "Los viajes", detalle: "De Antioquía a Roma" }] }],
  libros: [{ id: "parte", nombre: "Qué parte", valores: [{ id: "biblia", nombre: "Toda la Biblia", detalle: "Los 66 libros" }, { id: "antiguo", nombre: "El Antiguo", detalle: "39, hasta Malaquías" }, { id: "nuevo", nombre: "El Nuevo", detalle: "27, desde Mateo" }] }],
};
/** Lo elegido, en palabras: «Tema: La creación». */
export function textosDeOpciones(juego: string, o: Record<string, string>): [opcion: string, valor: string][] {
  const x: [string, string][] = [];
  if (o.tema && CON_TEMA.includes(juego)) x.push(["Tema", TEMAS.find((t) => t.id === o.tema)?.nombre ?? "De todo un poco"]);
  // cuál es el mosaico no se dice nunca: hay que descubrirlo
  if (o.cuadro && juego === "rompecabezas") x.push(["Pintura", PINTURAS.find((p) => p.id === o.cuadro)?.nombre ?? ""]);
  for (const q of OPCIONES_MENTE[juego] ?? []) if (o[q.id]) x.push([q.nombre, q.valores.find((v) => v.id === o[q.id])?.nombre ?? ""]);
  return x;
}

/** El tablero de hoy: el mismo para todos los que juegan en esa lengua, en nivel Normal y con el tema que toca. */
export function elDeHoy(juego: string, dia: string, l: string): InicioMente & { nivel: NivelBot } {
  const semilla = semillaDelDia(juego, dia, l), opciones: Record<string, string> = { l, dia }, n = Math.floor(Date.parse(`${dia}T00:00:00Z`) / 86400000), cuadros = CON_CUADRO[juego]?.("normal");
  // el tema va corriendo por la lista, un día cada uno, y cada juego empieza en un punto distinto
  if (CON_TEMA.includes(juego)) opciones.tema = TEMAS[(n + CON_TEMA.indexOf(juego) * 11) % TEMAS.length].id;
  // y el dibujo, saltando de cinco en cinco: pasan todos antes de que alguno se repita
  if (cuadros) opciones.cuadro = cuadros[(n * 5) % cuadros.length].id;
  for (const q of OPCIONES_MENTE[juego] ?? []) opciones[q.id] = q.valores[0].id;
  return { semilla, nivel: "normal", opciones };
}
