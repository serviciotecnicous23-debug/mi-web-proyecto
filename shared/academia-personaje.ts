/**
 * El personaje de estudio 2.0 (9-dic-2026): en 3D, hombre o mujer, con ropa que se gana (docs/academia-personaje.md).
 * Reemplaza al personaje 2D de #304: Luis lo vio «muy básico» y pidió que cada alumno, también los que ya estudian,
 * elija su sexo; un traje de estudio sencillo al empezar y lo demás ganado poco a poco, en varias facetas y niveles.
 *
 * - Lo libre (hombre o mujer, piel, pelo, barba y el traje de estudio en 3 colores) no se gana: cada quien se hace a
 *   su manera. Lo demás se abre con los logros que ya existen (rangos, especiales y nivel de fuego), así que lo ganado
 *   antes del cambio se abre solo.
 * - Todo es cosmético: nada cambia una nota.
 * - El servidor guarda solo un aspecto válido con piezas abiertas (`normalizarAspecto`).
 * - Lo que se ve (modelos, texturas y tintes) vive en client/src/components/academia/personaje3d/.
 *
 * Liviano y sin dependencias más que los logros: lo importan el servidor y las pantallas.
 */
import { familiaLogro, nombreLogro, type Abiertos, type Requisito } from "./academia-logros";
import { COLECCION, premioAbierto, type ProgresoColeccion } from "./academia-coleccion";
import { RETRATOS_ALUMNO } from "./academia-retratos";

export type Base = "h" | "m";
export const BASES: readonly { id: Base; nombre: string }[] = [
  { id: "h", nombre: "Hombre" },
  { id: "m", nombre: "Mujer" },
];

/** Los 10 tonos de piel, del más claro al más oscuro. */
export const PIELES_3D: readonly string[] = ["#f7dcc8", "#efc6a8", "#e3b08c", "#d49d74", "#c2895d", "#a97048", "#8f5b38", "#74472b", "#5c3722", "#432819"];

export const COLORES_PELO_3D: readonly { color: string; nombre: string }[] = [
  { color: "#17120f", nombre: "Negro" },
  { color: "#2c1f18", nombre: "Castaño muy oscuro" },
  { color: "#4a3324", nombre: "Castaño oscuro" },
  { color: "#6a4a32", nombre: "Castaño" },
  { color: "#8b6343", nombre: "Castaño claro" },
  { color: "#b08758", nombre: "Rubio oscuro" },
  { color: "#d2b07a", nombre: "Rubio" },
  { color: "#8e3b22", nombre: "Cobrizo" },
  { color: "#a9a39a", nombre: "Canoso" },
  { color: "#e6e0d4", nombre: "Blanco" },
];

/** El color de los ojos (v2); el primero es el de la textura, sin teñir. */
export const COLORES_OJOS_3D: readonly { color: string | null; nombre: string }[] = [
  { color: null, nombre: "Café" },
  { color: "#3a2316", nombre: "Café oscuro" },
  { color: "#7a5a2e", nombre: "Avellana" },
  { color: "#a8742a", nombre: "Miel" },
  { color: "#4f7d3c", nombre: "Verde" },
  { color: "#6f8494", nombre: "Gris" },
  { color: "#3f74b9", nombre: "Azul" },
  { color: "#1b1411", nombre: "Negro" },
];

/** Los peinados de cada base (cabello corto para ellos y largo para ellas, como se acostumbra en la iglesia). */
export const PEINADOS_3D: readonly { id: string; nombre: string; base: Base }[] = [
  { id: "raya", nombre: "Corto con raya", base: "h" },
  { id: "rapado", nombre: "Muy corto", base: "h" },
  { id: "largo", nombre: "Largo suelto", base: "m" },
  { id: "monos", nombre: "Recogido", base: "m" },
];

export type RanuraAspecto = "torso" | "piernas" | "pies" | "cabeza" | "hombros" | "mano" | "aura";
/**
 * Lo que va junto a la foto en las clasificaciones y el perfil (v7): el marco alrededor de la foto y el título debajo
 * del nombre. No se dibuja en el cuerpo: viaja en el aspecto y lo muestran las listas.
 */
export type RanuraFoto = "marco" | "titulo";
/** Lo que va prendido sobre la ropa (botones y medallas de conocimiento): hasta 3 a la vez. */
export type RanuraPrenda = RanuraAspecto | "pecho" | RanuraFoto;
export const MAX_PECHO = 3;

export const RANURAS_3D: readonly { id: RanuraAspecto; nombre: string }[] = [
  { id: "torso", nombre: "Camisa" },
  { id: "piernas", nombre: "Pantalón" },
  { id: "pies", nombre: "Calzado" },
  { id: "cabeza", nombre: "Cabeza" },
  { id: "hombros", nombre: "Hombros" },
  { id: "mano", nombre: "En la mano" },
  { id: "aura", nombre: "Resplandor" },
];

export const RANURA_PECHO = { id: "pecho" as const, nombre: "Botones y medallas" };

export const RANURAS_FOTO: readonly { id: RanuraFoto; nombre: string }[] = [
  { id: "marco", nombre: "Marco" },
  { id: "titulo", nombre: "Título" },
];

export type Rareza = 1 | 2 | 3 | 4;
export const RAREZAS: readonly { n: Rareza; nombre: string; color: string }[] = [
  { n: 1, nombre: "Común", color: "#8a8f98" },
  { n: 2, nombre: "Rara", color: "#3b82c4" },
  { n: 3, nombre: "Épica", color: "#8b5cc7" },
  { n: 4, nombre: "Legendaria", color: "#c9971c" },
];

/** Lo que pide una prenda del personaje 3D: lo de los logros, o tener completo un conjunto (su premio, desde la v6). */
export type Requisito3D = Requisito | { conjunto: string };

/** `nombreM`: el título en femenino, si cambia («Guardiana de la racha»); se usa cuando el personaje es mujer. */
export type Prenda3D = { id: string; ranura: RanuraPrenda; nombre: string; nombreM?: string; rareza: Rareza; req: Requisito3D };

const L = (logro: string, rango: number): Requisito => ({ logro, rango });

/** El vestuario, de lo sencillo a lo más difícil dentro de cada ranura (así se viste solo con lo mejor). */
export const PRENDAS_3D: readonly Prenda3D[] = [
  // camisa
  { id: "torso:estudio", ranura: "torso", nombre: "Camisa de estudio crema", rareza: 1, req: null },
  { id: "torso:estudio-oliva", ranura: "torso", nombre: "Camisa de estudio oliva", rareza: 1, req: null },
  { id: "torso:estudio-azul", ranura: "torso", nombre: "Camisa de estudio azul", rareza: 1, req: null },
  { id: "torso:camino", ranura: "torso", nombre: "Chaleco de camino verde", rareza: 2, req: L("practicas", 1) },
  { id: "torso:camino-arena", ranura: "torso", nombre: "Chaleco de camino arena", rareza: 2, req: L("dias", 1) },
  { id: "torso:camino-jacinto", ranura: "torso", nombre: "Chaleco azul jacinto", rareza: 3, req: L("constancia", 2) },
  { id: "torso:camino-grana", ranura: "torso", nombre: "Chaleco grana", rareza: 3, req: L("perfectas", 2) },
  { id: "torso:camino-purpura", ranura: "torso", nombre: "Chaleco púrpura", rareza: 3, req: L("excelencia", 2) },
  { id: "torso:uniforme", ranura: "torso", nombre: "Uniforme del ministerio", rareza: 3, req: L("materias", 1) },
  { id: "torso:uniforme-radio", ranura: "torso", nombre: "Uniforme de la radio", rareza: 3, req: L("dias", 2) },
  { id: "torso:lino-fino", ranura: "torso", nombre: "Camisa de lino fino", rareza: 4, req: L("niveles", 3) },
  { id: "torso:camino-honor", ranura: "torso", nombre: "Chaleco de honor dorado", rareza: 4, req: L("niveles", 4) },
  // pantalón
  { id: "piernas:estudio", ranura: "piernas", nombre: "Pantalón de estudio café", rareza: 1, req: null },
  { id: "piernas:estudio-oscuro", ranura: "piernas", nombre: "Pantalón de estudio oscuro", rareza: 1, req: null },
  { id: "piernas:camino", ranura: "piernas", nombre: "Pantalón de camino verde", rareza: 2, req: L("tiempo", 1) },
  { id: "piernas:camino-arena", ranura: "piernas", nombre: "Pantalón de camino arena", rareza: 2, req: L("estrellas", 1) },
  { id: "piernas:camino-jacinto", ranura: "piernas", nombre: "Pantalón azul jacinto", rareza: 3, req: L("constancia", 3) },
  { id: "piernas:camino-grana", ranura: "piernas", nombre: "Pantalón grana", rareza: 3, req: L("reto", 2) },
  // calzado
  { id: "pies:botas", ranura: "pies", nombre: "Botas de estudio", rareza: 1, req: null },
  { id: "pies:botas-oscuras", ranura: "pies", nombre: "Botas de estudio oscuras", rareza: 1, req: null },
  { id: "pies:camino", ranura: "pies", nombre: "Botas de camino", rareza: 2, req: L("dias", 2) },
  { id: "pies:camino-arena", ranura: "pies", nombre: "Botas de camino arena", rareza: 3, req: L("tiempo", 4) },
  // cabeza
  { id: "cabeza:nada", ranura: "cabeza", nombre: "Nada", rareza: 1, req: null },
  { id: "cabeza:cinta", ranura: "cabeza", nombre: "Cinta de lino", rareza: 2, req: L("explica", 2) },
  { id: "cabeza:capucha", ranura: "cabeza", nombre: "Capucha de camino", rareza: 2, req: L("lector", 2) },
  { id: "cabeza:capucha-arena", ranura: "cabeza", nombre: "Capucha arena", rareza: 2, req: L("practicas", 3) },
  { id: "cabeza:olivo", ranura: "cabeza", nombre: "Corona de olivo", rareza: 3, req: L("reto", 3) },
  { id: "cabeza:diadema", ranura: "cabeza", nombre: "Diadema de oro", rareza: 4, req: { especial: "maestria" } },
  { id: "cabeza:birrete", ranura: "cabeza", nombre: "Birrete de graduado", rareza: 4, req: L("niveles", 5) },
  // hombros
  { id: "hombros:nada", ranura: "hombros", nombre: "Nada", rareza: 1, req: null },
  { id: "hombros:hombrera", ranura: "hombros", nombre: "Hombrera de cuero", rareza: 2, req: L("reto", 1) },
  { id: "hombros:estola", ranura: "hombros", nombre: "Estola de servicio", rareza: 3, req: L("misiones", 2) },
  { id: "hombros:estola-honor", ranura: "hombros", nombre: "Estola de honor", rareza: 4, req: L("excelencia", 3) },
  // en la mano
  { id: "mano:nada", ranura: "mano", nombre: "Las manos libres", rareza: 1, req: null },
  { id: "mano:rollo", ranura: "mano", nombre: "Rollo", rareza: 1, req: null },
  { id: "mano:libro", ranura: "mano", nombre: "Libro de estudio", rareza: 1, req: L("lector", 1) },
  { id: "mano:pluma", ranura: "mano", nombre: "Tablilla y cálamo", rareza: 2, req: L("perfectas", 1) },
  { id: "mano:lampara", ranura: "mano", nombre: "Lámpara encendida", rareza: 2, req: L("constancia", 1) },
  { id: "mano:cayado", ranura: "mano", nombre: "Cayado", rareza: 2, req: L("misiones", 1) },
  { id: "mano:cantaro", ranura: "mano", nombre: "Cántaro", rareza: 2, req: L("practicas", 4) },
  { id: "mano:shofar", ranura: "mano", nombre: "Shofar", rareza: 3, req: L("niveles", 1) },
  { id: "mano:arpa", ranura: "mano", nombre: "Arpa", rareza: 3, req: L("explorador", 3) },
  { id: "mano:antorcha", ranura: "mano", nombre: "Antorcha", rareza: 3, req: { fuego: 5 } },
  { id: "mano:gran-rollo", ranura: "mano", nombre: "Gran rollo", rareza: 4, req: L("lector", 5) },
  { id: "mano:escudo", ranura: "mano", nombre: "Escudo de la fe", rareza: 4, req: L("constancia", 5) },
  // resplandor
  { id: "aura:nada", ranura: "aura", nombre: "Nada", rareza: 1, req: null },
  { id: "aura:brasas", ranura: "aura", nombre: "Brasas", rareza: 2, req: { fuego: 2 } },
  { id: "aura:azul", ranura: "aura", nombre: "Llama azul", rareza: 3, req: { conjunto: "constancia" } },
  { id: "aura:resplandor", ranura: "aura", nombre: "Resplandor", rareza: 3, req: { especial: "maestria" } },
  { id: "aura:viento", ranura: "aura", nombre: "Viento del desierto", rareza: 4, req: { conjunto: "desierto" } },
  { id: "aura:gloria", ranura: "aura", nombre: "Luz del graduado", rareza: 4, req: { conjunto: "peldanos" } },
  { id: "aura:fuego", ranura: "aura", nombre: "Fuego avivado", rareza: 4, req: { fuego: 10 } },
  // botones (se prenden sobre la ropa)
  { id: "pecho:boton-llama", ranura: "pecho", nombre: "Botón de la llama", rareza: 1, req: L("constancia", 1) },
  { id: "pecho:boton-libro", ranura: "pecho", nombre: "Botón del lector", rareza: 1, req: L("lector", 1) },
  { id: "pecho:boton-diana", ranura: "pecho", nombre: "Botón del practicante", rareza: 1, req: L("practicas", 1) },
  { id: "pecho:boton-radio", ranura: "pecho", nombre: "Botón de la radio", rareza: 1, req: L("dias", 1) },
  { id: "pecho:boton-estrella", ranura: "pecho", nombre: "Botón de las estrellas", rareza: 2, req: L("estrellas", 1) },
  { id: "pecho:boton-voz", ranura: "pecho", nombre: "Botón de la voz", rareza: 2, req: L("explica", 1) },
  { id: "pecho:boton-brujula", ranura: "pecho", nombre: "Botón del explorador", rareza: 2, req: L("explorador", 1) },
  { id: "pecho:boton-arbol", ranura: "pecho", nombre: "Botón de la memoria firme", rareza: 2, req: L("firmes", 1) },
  { id: "pecho:boton-reloj", ranura: "pecho", nombre: "Botón de horas de estudio", rareza: 3, req: L("tiempo", 2) },
  // medallas de conocimiento
  { id: "pecho:medalla-n1", ranura: "pecho", nombre: "Medalla del Nivel 1", rareza: 3, req: L("niveles", 1) },
  { id: "pecho:medalla-mision", ranura: "pecho", nombre: "Medalla de misión cumplida", rareza: 3, req: L("misiones", 1) },
  { id: "pecho:medalla-dominio", ranura: "pecho", nombre: "Medalla de materia dominada", rareza: 3, req: L("dominadas", 1) },
  { id: "pecho:medalla-n2", ranura: "pecho", nombre: "Medalla del Nivel 2", rareza: 3, req: L("niveles", 2) },
  { id: "pecho:medalla-oro", ranura: "pecho", nombre: "Medalla de excelencia", rareza: 3, req: L("excelencia", 1) },
  // (premios de los conjuntos, v6)
  { id: "pecho:medalla-camino", ranura: "pecho", nombre: "Medalla del caminante", rareza: 3, req: { conjunto: "camino" } },
  { id: "pecho:medalla-botones", ranura: "pecho", nombre: "Medalla del coleccionista", rareza: 3, req: { conjunto: "botones" } },
  { id: "pecho:medalla-vencedor", ranura: "pecho", nombre: "Medalla del vencedor", rareza: 4, req: { conjunto: "vencedor" } },
  { id: "pecho:medalla-n3", ranura: "pecho", nombre: "Medalla del Nivel 3", rareza: 4, req: L("niveles", 3) },
  { id: "pecho:medalla-materias", ranura: "pecho", nombre: "Medalla de diez materias", rareza: 4, req: L("materias", 3) },
  { id: "pecho:medalla-n4", ranura: "pecho", nombre: "Medalla del Nivel 4", rareza: 4, req: L("niveles", 4) },
  { id: "pecho:medalla-maestria", ranura: "pecho", nombre: "Medalla de maestría", rareza: 4, req: { especial: "maestria" } },
  { id: "pecho:medalla-n5", ranura: "pecho", nombre: "Medalla del Nivel 5", rareza: 4, req: L("niveles", 5) },
  // el marco de la foto (v7): se ve alrededor de la foto en las clasificaciones y en el perfil
  { id: "marco:nada", ranura: "marco", nombre: "Sin marco", rareza: 1, req: null },
  { id: "marco:cedro", ranura: "marco", nombre: "Marco de cedro", rareza: 1, req: { especial: "primera" } },
  { id: "marco:cobre", ranura: "marco", nombre: "Marco de cobre", rareza: 1, req: { especial: "aldia" } },
  { id: "marco:plata", ranura: "marco", nombre: "Marco de plata", rareza: 2, req: L("firmes", 2) },
  { id: "marco:estrellas", ranura: "marco", nombre: "Marco de estrellas", rareza: 3, req: L("estrellas", 4) },
  { id: "marco:olivo", ranura: "marco", nombre: "Corona de olivo", rareza: 3, req: L("reto", 4) },
  { id: "marco:zafiro", ranura: "marco", nombre: "Marco de zafiro", rareza: 3, req: L("dominadas", 3) },
  { id: "marco:oro", ranura: "marco", nombre: "Marco de oro", rareza: 3, req: L("excelencia", 4) },
  { id: "marco:llamas", ranura: "marco", nombre: "Marco de llamas", rareza: 4, req: L("constancia", 4) },
  { id: "marco:gloria", ranura: "marco", nombre: "Marco de gloria", rareza: 4, req: L("materias", 5) },
  // el título debajo del nombre (v7); dentro de cada rareza, de lo más común a lo de más honor (así se viste solo)
  { id: "titulo:nada", ranura: "titulo", nombre: "Sin título", rareza: 1, req: null },
  { id: "titulo:aprendiz", ranura: "titulo", nombre: "Aprendiz", rareza: 1, req: { especial: "primera" } },
  { id: "titulo:al-dia", ranura: "titulo", nombre: "Siempre al día", rareza: 1, req: { especial: "aldia" } },
  { id: "titulo:explorador", ranura: "titulo", nombre: "Explorador curioso", nombreM: "Exploradora curiosa", rareza: 1, req: L("explorador", 2) },
  { id: "titulo:regreso", ranura: "titulo", nombre: "Corazón que vuelve", rareza: 2, req: { especial: "volviste" } },
  { id: "titulo:gracia", ranura: "titulo", nombre: "Sostenido por la gracia", nombreM: "Sostenida por la gracia", rareza: 2, req: { especial: "gracia" } },
  { id: "titulo:pies-ligeros", ranura: "titulo", nombre: "Pies ligeros", rareza: 2, req: { especial: "carrera" } },
  { id: "titulo:llama-viva", ranura: "titulo", nombre: "Llama viva", rareza: 2, req: { especial: "llamas" } },
  { id: "titulo:estudioso", ranura: "titulo", nombre: "Estudioso de la Palabra", nombreM: "Estudiosa de la Palabra", rareza: 2, req: L("tiempo", 3) },
  { id: "titulo:raices", ranura: "titulo", nombre: "Raíces profundas", rareza: 2, req: L("firmes", 3) },
  { id: "titulo:punteria", ranura: "titulo", nombre: "Puntería certera", rareza: 2, req: L("perfectas", 3) },
  { id: "titulo:estrellas", ranura: "titulo", nombre: "Contador de estrellas", nombreM: "Contadora de estrellas", rareza: 2, req: L("estrellas", 3) },
  { id: "titulo:mision", ranura: "titulo", nombre: "Misión tras misión", rareza: 2, req: L("misiones", 3) },
  { id: "titulo:cumbres", ranura: "titulo", nombre: "Escalador de cumbres", nombreM: "Escaladora de cumbres", rareza: 2, req: L("dominadas", 2) },
  { id: "titulo:obrero", ranura: "titulo", nombre: "Obrero aprobado", nombreM: "Obrera aprobada", rareza: 2, req: L("materias", 2) },
  { id: "titulo:nivel-1", ranura: "titulo", nombre: "Graduado del Nivel 1", nombreM: "Graduada del Nivel 1", rareza: 2, req: L("niveles", 1) },
  { id: "titulo:nivel-2", ranura: "titulo", nombre: "Graduado del Nivel 2", nombreM: "Graduada del Nivel 2", rareza: 2, req: L("niveles", 2) },
  { id: "titulo:mano-firme", ranura: "titulo", nombre: "Mano firme", rareza: 3, req: L("perfectas", 4) },
  { id: "titulo:caminos", ranura: "titulo", nombre: "Explorador de caminos", nombreM: "Exploradora de caminos", rareza: 3, req: L("explorador", 4) },
  { id: "titulo:memoria", ranura: "titulo", nombre: "Memoria de sabio", rareza: 3, req: L("firmes", 4) },
  { id: "titulo:voz", ranura: "titulo", nombre: "Voz que enseña", rareza: 3, req: L("explica", 4) },
  { id: "titulo:lector", ranura: "titulo", nombre: "Lector incansable", nombreM: "Lectora incansable", rareza: 3, req: L("lector", 4) },
  { id: "titulo:fiel", ranura: "titulo", nombre: "Siervo fiel", nombreM: "Sierva fiel", rareza: 3, req: L("dias", 4) },
  { id: "titulo:excelente", ranura: "titulo", nombre: "Espíritu excelente", rareza: 3, req: L("excelencia", 4) },
  { id: "titulo:vencedor", ranura: "titulo", nombre: "Más que vencedor", nombreM: "Más que vencedora", rareza: 3, req: L("reto", 4) },
  { id: "titulo:guardian", ranura: "titulo", nombre: "Guardián de la racha", nombreM: "Guardiana de la racha", rareza: 3, req: L("constancia", 4) },
  { id: "titulo:nivel-3", ranura: "titulo", nombre: "Graduado del Nivel 3", nombreM: "Graduada del Nivel 3", rareza: 3, req: L("niveles", 3) },
  { id: "titulo:nivel-4", ranura: "titulo", nombre: "Graduado del Nivel 4", nombreM: "Graduada del Nivel 4", rareza: 3, req: L("niveles", 4) },
  { id: "titulo:lampara", ranura: "titulo", nombre: "Lámpara encendida", rareza: 4, req: L("tiempo", 5) },
  { id: "titulo:hasta-el-fin", ranura: "titulo", nombre: "Fiel hasta el fin", rareza: 4, req: L("dias", 5) },
  { id: "titulo:infatigable", ranura: "titulo", nombre: "Infatigable", rareza: 4, req: L("practicas", 5) },
  { id: "titulo:ojo-aguila", ranura: "titulo", nombre: "Ojo de águila", rareza: 4, req: L("perfectas", 5) },
  { id: "titulo:como-estrellas", ranura: "titulo", nombre: "Como las estrellas", rareza: 4, req: L("estrellas", 5) },
  { id: "titulo:lengua-sabio", ranura: "titulo", nombre: "Lengua de sabio", rareza: 4, req: L("explica", 5) },
  { id: "titulo:invicto", ranura: "titulo", nombre: "Invicto", nombreM: "Invicta", rareza: 4, req: L("reto", 5) },
  { id: "titulo:oro-refinado", ranura: "titulo", nombre: "Oro refinado", rareza: 4, req: L("excelencia", 5) },
  { id: "titulo:toda-mision", ranura: "titulo", nombre: "Toda misión cumplida", rareza: 4, req: L("misiones", 5) },
  { id: "titulo:en-la-cumbre", ranura: "titulo", nombre: "En la cumbre", rareza: 4, req: L("dominadas", 5) },
  { id: "titulo:escriba", ranura: "titulo", nombre: "Escriba diligente", rareza: 4, req: L("lector", 5) },
  { id: "titulo:fuego-continuo", ranura: "titulo", nombre: "Fuego continuo", rareza: 4, req: L("constancia", 5) },
  { id: "titulo:sabio", ranura: "titulo", nombre: "Sabio y entendido", nombreM: "Sabia y entendida", rareza: 4, req: L("materias", 5) },
  { id: "titulo:nivel-5", ranura: "titulo", nombre: "Graduado de los cinco niveles", nombreM: "Graduada de los cinco niveles", rareza: 4, req: L("niveles", 5) },
];

/** Los gestos (habilidades que solo se ven): cómo se mueve el personaje cuando está quieto. */
export const GESTOS_3D: readonly { id: string; nombre: string; req: Requisito }[] = [
  { id: "tranquilo", nombre: "Tranquilo", req: null },
  { id: "conversa", nombre: "Conversando", req: null },
  { id: "brazos", nombre: "Brazos cruzados", req: L("practicas", 2) },
  { id: "pulgar", nombre: "¡Bien hecho!", req: L("perfectas", 1) },
  { id: "salto", nombre: "Salto de alegría", req: L("constancia", 2) },
  { id: "estudia", nombre: "Estudiando sentado", req: L("lector", 3) },
  // (hechos a mano en el motor, v3)
  { id: "saluda", nombre: "Saludando", req: null },
  { id: "ora", nombre: "En oración", req: null },
  { id: "aplaude", nombre: "Aplaudiendo", req: L("estrellas", 2) },
  { id: "reverencia", nombre: "Reverencia", req: L("explica", 3) },
  { id: "alaba", nombre: "Alabando", req: L("dias", 3) },
];

/**
 * Los conjuntos (fase C, v6, docs/academia-personaje-comparativa.md): piezas que van juntas y el premio que se abre al
 * tenerlas todas. Un traje se viste entero (una pieza por ranura); una colección se junta (no cabe puesta a la vez).
 * El premio no se guarda en ninguna parte: está abierto cuando lo están todas sus piezas (`requisitoCumplido`), así que
 * lo decide lo mismo que decide los logros, en el servidor.
 */
export type Conjunto3D = { id: string; nombre: string; tipo: "traje" | "coleccion"; lema: string; piezas: readonly string[]; premio: string };

export const CONJUNTOS_3D: readonly Conjunto3D[] = [
  {
    id: "camino", nombre: "Traje de camino", tipo: "traje", lema: "El de quien sale a estudiar cada día.",
    piezas: ["torso:camino", "piernas:camino", "pies:camino", "cabeza:capucha", "mano:cayado"], premio: "pecho:medalla-camino",
  },
  {
    id: "constancia", nombre: "Traje azul jacinto", tipo: "traje", lema: "El de la racha que no se corta.",
    piezas: ["torso:camino-jacinto", "piernas:camino-jacinto", "mano:lampara", "pecho:boton-llama"], premio: "aura:azul",
  },
  {
    id: "vencedor", nombre: "Traje grana", tipo: "traje", lema: "El de quien no se rinde ante un reto.",
    piezas: ["torso:camino-grana", "piernas:camino-grana", "hombros:hombrera", "cabeza:olivo", "mano:pluma"], premio: "pecho:medalla-vencedor",
  },
  {
    id: "desierto", nombre: "Traje de arena", tipo: "traje", lema: "El del peregrino que practica sin parar.",
    piezas: ["torso:camino-arena", "piernas:camino-arena", "pies:camino-arena", "cabeza:capucha-arena", "mano:cantaro"], premio: "aura:viento",
  },
  {
    id: "botones", nombre: "Colección de botones", tipo: "coleccion", lema: "Un botón por cada forma de aprender.",
    piezas: [
      "pecho:boton-llama", "pecho:boton-libro", "pecho:boton-diana", "pecho:boton-radio", "pecho:boton-estrella", "pecho:boton-voz",
      "pecho:boton-brujula", "pecho:boton-arbol", "pecho:boton-reloj",
    ],
    premio: "pecho:medalla-botones",
  },
  {
    id: "peldanos", nombre: "Los cinco peldaños", tipo: "coleccion", lema: "Una medalla por cada nivel aprobado.",
    piezas: ["pecho:medalla-n1", "pecho:medalla-n2", "pecho:medalla-n3", "pecho:medalla-n4", "pecho:medalla-n5"], premio: "aura:gloria",
  },
];

export const prenda3D = (id: string) => PRENDAS_3D.find((p) => p.id === id) ?? null;
export const conjunto3D = (id: string) => CONJUNTOS_3D.find((c) => c.id === id) ?? null;
/** El conjunto que da esta prenda de premio (o null si no es premio de ninguno). */
export const conjuntoDelPremio = (id: string) => CONJUNTOS_3D.find((c) => c.premio === id) ?? null;
export const gesto3D = (id: string) => GESTOS_3D.find((g) => g.id === id) ?? null;

export type Aspecto = {
  base: Base;
  /** La ilustración se fija al elegirla. Los perfiles anteriores siguen usando el retrato más parecido. */
  ilustracion?: string;
  rostro?: string;
  edadVisual?: 0 | 1 | 2;
  lentes?: boolean;
  bigote?: boolean;
  estilo3d?: 0 | 1 | 2;
  cejas?: number;
  formaOjos?: number;
  peinado?: number;
  traje?: string;
  accesorio?: string;
  piel: number;
  pelo: string;
  colorPelo: number;
  /** El color de los ojos (COLORES_OJOS_3D); los guardados antes de v2 no lo traen y quedan en café. */
  ojos: number;
  barba: boolean;
  gesto: string;
  /** Botones y medallas prendidos sobre la ropa (hasta MAX_PECHO). */
  pecho: string[];
} & Record<RanuraAspecto | RanuraFoto, string>;

export function aspectoInicial(base: Base): Aspecto {
  return {
    base,
    cejas: 0,
    formaOjos: 0,
    peinado: 0,
    traje: "original",
    accesorio: "nada",
    piel: 3,
    pelo: base === "h" ? "raya" : "largo",
    colorPelo: 2,
    ojos: 0,
    barba: false,
    gesto: "tranquilo",
    torso: "torso:estudio",
    piernas: "piernas:estudio",
    pies: "pies:botas",
    cabeza: "cabeza:nada",
    hombros: "hombros:nada",
    mano: "mano:rollo",
    aura: "aura:nada",
    pecho: [],
    marco: "marco:nada",
    titulo: "titulo:nada",
  };
}

export function requisitoCumplido(r: Requisito3D, a: Abiertos): boolean {
  if (!r) return true;
  if ("logro" in r) return (a.rangos[r.logro] ?? 0) >= r.rango;
  if ("especial" in r) return a.especiales.includes(r.especial);
  if ("conjunto" in r) {
    const c = conjunto3D(r.conjunto);
    return !!c && piezasAbiertasDe(c, a).length === c.piezas.length;
  }
  return a.fuego >= r.fuego;
}

/** Las piezas de un conjunto que ya tiene (una pieza no puede ser, a la vez, premio de otro conjunto). */
export function piezasAbiertasDe(c: Conjunto3D, a: Abiertos): string[] {
  return c.piezas.filter((id) => {
    const p = prenda3D(id);
    return !!p && !(p.req && "conjunto" in p.req) && requisitoCumplido(p.req, a);
  });
}

/** Los premios de los conjuntos que estas piezas dejan completos (para celebrarlos junto con el logro que los cierra). */
export function premiosQueCierra(ids: readonly string[], a: Abiertos): string[] {
  return CONJUNTOS_3D.filter((c) => c.piezas.some((id) => ids.includes(id)) && requisitoCumplido({ conjunto: c.id }, a)).map((c) => c.premio);
}

/**
 * Lo que se celebra, con el premio de cada conjunto que quedó completo: va con el último logro (en el orden en que se
 * celebran) que abrió una de sus piezas, y una sola vez. `a`: lo que tiene abierto ahora (el servidor, al revisar).
 */
export function conPremiosDeConjuntos<T extends { prendas: string[] }>(lista: readonly T[], a: Abiertos): T[] {
  const out = [...lista];
  const dados = new Set<string>();
  for (let i = out.length - 1; i >= 0; i--) {
    const premios = premiosQueCierra(out[i].prendas, a).filter((id) => !dados.has(id));
    premios.forEach((id) => dados.add(id));
    if (premios.length) out[i] = { ...out[i], prendas: [...out[i].prendas, ...premios] };
  }
  return out;
}

export const prendaAbierta = (p: Prenda3D, a: Abiertos) => requisitoCumplido(p.req, a);

/**
 * Un tramo del camino del vestidor: un rango de logro (o un nivel de fuego) que todavía no tiene, lo que abre y cuánto
 * le falta. Si con él completa un conjunto, su premio va también en `ids`.
 */
export type TramoCamino = { req: { logro: string; rango: number } | { fuego: number }; ids: string[]; llevas: number; meta: number; pct: number };

/**
 * El camino del vestidor: lo próximo que se abre. Una parada por cada familia de logros (y una por el fuego): el rango
 * más bajo que todavía no tiene y que abre algo, con todo lo que abre (y el premio del conjunto que completa, si le
 * falta solo esa pieza). Van del más cerca al más lejos (a igual avance, primero la meta más corta). Los especiales no
 * entran: no tienen cuánto falta. Los conjuntos tampoco tienen parada propia: su avance es de piezas y no dice cuánto
 * falta de verdad. `valores`: lo que lleva en cada familia; `fuego`: sus puntos de fuego y desde cuántos puntos empieza
 * cada nivel (NIVELES_FUEGO).
 */
export function caminoDe3D(
  valores: Readonly<Record<string, number>>,
  fuego: { puntos: number; desde: readonly number[] },
  a: Abiertos,
  cuantos = 5,
): TramoCamino[] {
  const paradas = new Map<string, { req: TramoCamino["req"]; ids: string[] }>();
  const todo = [...PRENDAS_3D.map((p) => ({ id: p.id, req: p.req })), ...GESTOS_3D.map((g) => ({ id: `gesto:${g.id}`, req: g.req }))];
  for (const x of todo) {
    const r = x.req;
    if (!r || "especial" in r || "conjunto" in r || requisitoCumplido(r, a)) continue;
    const camino = "logro" in r ? r.logro : "fuego";
    const grado = "logro" in r ? r.rango : r.fuego;
    const ya = paradas.get(camino);
    const gradoYa = ya ? ("logro" in ya.req ? ya.req.rango : ya.req.fuego) : Infinity;
    if (grado < gradoYa) paradas.set(camino, { req: r, ids: [x.id] });
    else if (grado === gradoYa) ya!.ids.push(x.id);
  }
  const tramos: TramoCamino[] = [];
  for (const { req, ids } of paradas.values()) {
    const meta = "logro" in req ? familiaLogro(req.logro)?.metas[req.rango - 1] : fuego.desde[req.fuego - 1];
    if (meta === undefined) continue;
    const lleva = Math.max(0, "logro" in req ? (valores[req.logro] ?? 0) : fuego.puntos);
    // (los conjuntos que quedan completos con esta parada: su premio llega con ella)
    const conEsta: Abiertos =
      "logro" in req ? { ...a, rangos: { ...a.rangos, [req.logro]: Math.max(a.rangos[req.logro] ?? 0, req.rango) } } : { ...a, fuego: Math.max(a.fuego, req.fuego) };
    const premios = CONJUNTOS_3D.filter((c) => !requisitoCumplido({ conjunto: c.id }, a) && requisitoCumplido({ conjunto: c.id }, conEsta)).map((c) => c.premio);
    tramos.push({ req, ids: [...ids, ...premios], llevas: Math.min(lleva, meta), meta, pct: meta > 0 ? Math.min(1, lleva / meta) : 1 });
  }
  return tramos.sort((p, q) => q.pct - p.pct || p.meta - q.meta).slice(0, Math.max(0, cuantos));
}

/** Lo que muestra un tramo del camino: lo más raro que abre (entre iguales, el premio de un conjunto; los gestos, al final). */
export function principalDe(t: TramoCamino): string {
  // (v7) lo que se ve en el cuerpo va antes que el marco o el título, salvo que estos sean mucho más raros
  const peso = (id: string) => {
    const p = prenda3D(id);
    return (p?.rareza ?? 0) * 2 + (conjuntoDelPremio(id) ? 1 : 0) - (p && esDeFoto(p) ? 3 : 0);
  };
  return [...t.ids].sort((x, y) => peso(y) - peso(x))[0];
}

/** Cómo se abre, en palabras («Racha de fuego · Plata», «Nivel de fuego 5»). */
export function comoSeAbre(r: Requisito3D): string {
  if (!r) return "Libre desde el principio";
  if ("logro" in r) return nombreLogro(r.logro, r.rango);
  if ("especial" in r) return nombreLogro(`esp:${r.especial}`, 1);
  if ("conjunto" in r) return `Conjunto completo: ${conjunto3D(r.conjunto)?.nombre ?? r.conjunto}`;
  return `Nivel de fuego ${r.fuego}`;
}

/** Las prendas y gestos que abre un logro nuevo (un rango de una familia, un especial o un nivel de fuego). */
export function loQueAbre3D(logro: string, rango: number): string[] {
  const igual = (r: Requisito3D) =>
    !!r &&
    (logro === "fuego"
      ? "fuego" in r && r.fuego === rango
      : logro.startsWith("esp:")
        ? "especial" in r && r.especial === logro.slice(4)
        : "logro" in r && r.logro === logro && r.rango === rango);
  return [...PRENDAS_3D.filter((p) => igual(p.req)).map((p) => p.id), ...GESTOS_3D.filter((g) => igual(g.req)).map((g) => `gesto:${g.id}`)];
}

/** De la colección clásica, lo que también se ve hoy: en la ilustración del alumno o junto a su foto. */
const SE_VE_HOY: ReadonlySet<string> = new Set(["piernas", "pies", "pecho", "marco", "titulo"]);
const UNIDAD_DE: Record<string, string> = { lector: "lecciones", materias: "materias", niveles: "niveles" };

/**
 * Lo que abre un rango (o un especial), con su nombre para mostrarlo (25-dic): primero los trajes y accesorios de la
 * ilustración y lo que se ve en ella; al final, con `coleccion`, lo que solo se prueba en «Mi colección».
 */
export function premiosDeLogro(logro: string, rango: number, base?: Base): { id: string; nombre: string; coleccion: boolean }[] {
  const meta = familiaLogro(logro)?.metas[rango - 1];
  const nuevos = COLECCION.filter(
    (p) => p.meta > 0 && (p.alternativas?.some((a) => a.logro === logro && a.rango === rango) || (p.unidad === UNIDAD_DE[logro] && p.meta === meta)),
  ).map((p) => ({ id: p.id, nombre: p.tipo === "traje" ? `Traje: ${p.nombre}` : p.nombre, coleccion: false }));
  const clasicos = loQueAbre3D(logro, rango)
    .map((id) => ({ id, nombre: nombrePrenda(id, base), coleccion: !SE_VE_HOY.has(prenda3D(id)?.ranura ?? "") }))
    .filter((x) => x.nombre);
  return [...nuevos, ...clasicos.filter((x) => !x.coleccion), ...clasicos.filter((x) => x.coleccion)];
}

/**
 * Un aspecto válido con lo que llega (de la base o del teléfono), o null si todavía no eligió hombre o mujer.
 * Lo desconocido vuelve a lo de siempre y, si se sabe lo que tiene abierto, una prenda cerrada también.
 */
export function normalizarAspecto(x: unknown, abiertos?: Abiertos, avance?: ProgresoColeccion): Aspecto | null {
  const o = x && typeof x === "object" ? (x as Record<string, unknown>) : null;
  if (!o || (o.base !== "h" && o.base !== "m")) return null;
  const base = o.base as Base;
  const def = aspectoInicial(base);
  const entero = (v: unknown, max: number, d: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < max ? (v as number) : d);
  const out: Aspecto = {
    ...def,
    cejas: entero(o.cejas, 4, 0),
    formaOjos: entero(o.formaOjos, 4, 0),
    peinado: entero(o.peinado, 12, 0),
    piel: entero(o.piel, PIELES_3D.length, def.piel),
    pelo: PEINADOS_3D.some((p) => p.id === o.pelo && p.base === base) ? (o.pelo as string) : def.pelo,
    colorPelo: entero(o.colorPelo, COLORES_PELO_3D.length, def.colorPelo),
    ojos: entero(o.ojos, COLORES_OJOS_3D.length, def.ojos),
    barba: base === "h" && o.barba === true,
  };
  const figura = RETRATOS_ALUMNO.find((r) => r.id === o.ilustracion && r.base === base);
  if (figura) out.ilustracion = figura.id;
  const cara = RETRATOS_ALUMNO.find(r => r.id === o.rostro && r.base === base);
  if (cara) out.rostro = cara.id;
  if (o.edadVisual === 0 || o.edadVisual === 1 || o.edadVisual === 2) out.edadVisual = o.edadVisual;
  if(typeof o.bigote==="boolean")out.bigote=base==="h" && o.bigote;
  if(o.estilo3d===0||o.estilo3d===1||o.estilo3d===2)out.estilo3d=o.estilo3d;
  if (typeof o.lentes === "boolean") out.lentes = o.lentes;
  const progreso = { lecciones: 0, materias: 0, niveles: 0, ...avance, rangos: abiertos?.rangos ?? avance?.rangos };
  for (const tipo of ["traje", "accesorio"] as const) {
    const premio = COLECCION.find((p) => p.tipo === tipo && p.id === o[tipo]);
    if (premio && ((!abiertos && !avance) || premioAbierto(premio, progreso))) out[tipo] = premio.id;
  }
  const g = typeof o.gesto === "string" ? gesto3D(o.gesto) : null;
  if (g && (!abiertos || requisitoCumplido(g.req, abiertos))) out.gesto = g.id;
  for (const r of RANURAS_3D) {
    const v = o[r.id];
    const p = typeof v === "string" ? prenda3D(v) : null;
    if (p && p.ranura === r.id && (!abiertos || prendaAbierta(p, abiertos))) out[r.id] = p.id;
  }
  // (v7) el marco y el título; los guardados antes no los traen y quedan sin marco ni título
  for (const r of RANURAS_FOTO) {
    const v = o[r.id];
    const p = typeof v === "string" ? prenda3D(v) : null;
    if (p && p.ranura === r.id && (!abiertos || prendaAbierta(p, abiertos))) out[r.id] = p.id;
  }
  out.pecho = normalizarPecho(o.pecho, abiertos);
  return out;
}

/** Los botones y medallas válidos: sin repetir, solo del pecho y abiertos, hasta MAX_PECHO. */
export function normalizarPecho(x: unknown, abiertos?: Abiertos): string[] {
  const out: string[] = [];
  for (const v of Array.isArray(x) ? x : []) {
    const p = typeof v === "string" ? prenda3D(v) : null;
    if (!p || p.ranura !== "pecho" || out.includes(p.id) || (abiertos && !prendaAbierta(p, abiertos))) continue;
    out.push(p.id);
    if (out.length >= MAX_PECHO) break;
  }
  return out;
}

/**
 * «Se viste solo»: mientras el alumno no lo vista a mano, cada ranura lleva la prenda más rara que ya ganó (entre iguales,
 * la última de PRENDAS_3D), el gesto más alto y en el pecho sus 3 botones o medallas más raros; también el marco y el
 * título (v7). Lo libre (sexo, piel, pelo, barba) queda como lo eligió.
 */
export function vestirSolo3D(p: Aspecto, a: Abiertos): Aspecto {
  const out: Aspecto = { ...p };
  for (const r of [...RANURAS_3D, ...RANURAS_FOTO]) {
    // (la más rara que ganó; entre iguales, la que viene después en la lista)
    let mejor: Prenda3D | null = null;
    for (const x of PRENDAS_3D) if (x.ranura === r.id && x.req && prendaAbierta(x, a) && (!mejor || x.rareza >= mejor.rareza)) mejor = x;
    if (mejor) out[r.id] = mejor.id;
  }
  const gestos = GESTOS_3D.filter((g) => g.req && requisitoCumplido(g.req, a));
  if (gestos.length) out.gesto = gestos[gestos.length - 1].id;
  out.pecho = PRENDAS_3D.filter((x) => x.ranura === "pecho" && prendaAbierta(x, a))
    .map((x, i) => ({ x, i }))
    .sort((p, q) => q.x.rareza - p.x.rareza || q.i - p.i)
    .slice(0, MAX_PECHO)
    .map((p) => p.x.id);
  return out;
}

/** El texto de un título como se lee debajo del nombre (en femenino si el personaje es mujer y el título cambia). */
export const textoTitulo = (p: Prenda3D, base?: Base) => (base === "m" && p.nombreM ? p.nombreM : p.nombre);

/**
 * El nombre de una prenda o de un gesto (los gestos van como «gesto:salto»); los títulos, como «Título: Siervo fiel»
 * (con `base`, en femenino si es mujer).
 */
export function nombrePrenda(id: string, base?: Base): string {
  if (id.startsWith("gesto:")) {
    const g = gesto3D(id.slice(6));
    return g ? `Gesto: ${g.nombre}` : "";
  }
  const p = prenda3D(id);
  if (!p) return "";
  return p.ranura === "titulo" ? `Título: ${textoTitulo(p, base)}` : p.nombre;
}

/** El título que lleva (para ponerlo debajo del nombre), o null si no lleva ninguno. */
export function tituloDe(a: Aspecto | null | undefined): { id: string; texto: string; rareza: Rareza } | null {
  const p = a?.titulo ? prenda3D(a.titulo) : null;
  if (!p || p.ranura !== "titulo" || !p.req) return null;
  return { id: p.id, texto: textoTitulo(p, a!.base), rareza: p.rareza };
}

/** El marco que lleva alrededor de la foto, o null si no lleva ninguno. */
export function marcoDe(a: Aspecto | null | undefined): string | null {
  const p = a?.marco ? prenda3D(a.marco) : null;
  return p && p.ranura === "marco" && p.req ? p.id : null;
}

/** Si una prenda va junto a la foto (marco o título) y no en el cuerpo. */
export const esDeFoto = (p: Prenda3D) => p.ranura === "marco" || p.ranura === "titulo";

/**
 * Las páginas anteriores omiten los campos nuevos. Se conservan del perfil, respetando una
 * elección explícita como «original», «sin accesorio» o el cero de cejas y peinado.
 */
export function conMarcoYTituloDe(pedido: unknown, antes: unknown): unknown {
  if (!pedido || typeof pedido !== "object" || Array.isArray(pedido) || !antes || typeof antes !== "object") return pedido;
  const p = pedido as Record<string, unknown>;
  const a = antes as Record<string, unknown>;
  const unido = { ...p };
  for (const campo of ["marco", "titulo", "ilustracion", "rostro", "edadVisual", "bigote", "estilo3d", "lentes", "cejas", "formaOjos", "peinado", "traje", "accesorio"]) {
    if ((campo === "ilustracion" || campo === "rostro" || campo === "bigote") && p.base !== a.base) continue;
    if (!(campo in p) && campo in a) unido[campo] = a[campo];
  }
  return unido;
}

/** Si ya lleva puesta una prenda (o tiene ese gesto). */
export function prendaPuesta(a: Aspecto, id: string): boolean {
  if (id.startsWith("gesto:")) return a.gesto === id.slice(6);
  const p = prenda3D(id);
  if (!p) return false;
  return p.ranura === "pecho" ? a.pecho.includes(id) : a[p.ranura] === id;
}

/** El aspecto con unas prendas puestas: en el pecho se suman y, si pasan de MAX_PECHO, sale la que se puso primero. */
export function conPrendas(a: Aspecto, ids: string[]): Aspecto {
  const out: Aspecto = { ...a, pecho: [...a.pecho] };
  for (const id of ids) {
    if (id.startsWith("gesto:")) {
      if (gesto3D(id.slice(6))) out.gesto = id.slice(6);
      continue;
    }
    const p = prenda3D(id);
    if (!p) continue;
    if (p.ranura === "pecho") {
      if (!out.pecho.includes(id)) out.pecho = [...out.pecho, id].slice(-MAX_PECHO);
    } else out[p.ranura] = id;
  }
  return out;
}

/** El aspecto como se ve: lo guardado, arreglado, y vestido solo si así lo tiene (null si no lo ha creado). */
export function aspectoQueSeVe(guardado: unknown, a: Abiertos, avance?: ProgresoColeccion): Aspecto | null {
  const p = normalizarAspecto(guardado, a, avance);
  if (!p) return null;
  const auto = !(guardado && typeof guardado === "object" && (guardado as Record<string, unknown>).auto === false);
  return auto ? vestirSolo3D(p, a) : p;
}

/** Si el aspecto guardado se viste solo (lo es mientras no lo vista a mano). */
export const aspectoAuto = (guardado: unknown) => !(guardado && typeof guardado === "object" && (guardado as Record<string, unknown>).auto === false);

/** Una huella corta del aspecto (para guardar su retrato en el aparato). */
export function huellaAspecto(p: Aspecto): string {
  const s = JSON.stringify([p.base, p.piel, p.pelo, p.colorPelo, p.ojos ?? 0, p.barba, ...RANURAS_3D.map((r) => p[r.id]), p.pecho,
    p.ilustracion, p.rostro, p.edadVisual, p.bigote, p.estilo3d, p.lentes, p.cejas ?? 0, p.formaOjos ?? 0, p.peinado ?? 0, p.traje ?? "original", p.accesorio ?? "nada"]);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}
