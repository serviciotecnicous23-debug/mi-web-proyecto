/**
 * Los logros de la academia y el personaje de estudio (8-dic-2026, pedido de Luis: «vamos a desarrollar los logros…
 * por tiempo, por práctica… y un personaje que con los estudios se vaya vistiendo»).
 *
 * - 16 logros con 5 rangos cada uno (Bronce, Plata, Oro, Zafiro y Fuego) y 7 especiales que se ganan una vez.
 * - El servidor (server/academia-logros.ts) cuenta con lo que el alumno ya hizo y guarda la fecha de cada rango; nunca
 *   se quita un rango ganado. Los logros no cambian la nota.
 * - Cada logro abre piezas para el personaje (túnicas, mantos, objetos, compañeros, fondos). El servidor solo guarda
 *   las piezas que el alumno tiene abiertas.
 * - La vitrina: hasta 3 logros elegidos para mostrar en el cuadro de honor.
 *
 * Liviano y sin dependencias: lo importan el servidor y las pantallas.
 */

import type { Aspecto } from "./academia-personaje";
export type GrupoLogro = "constancia" | "practica" | "dominio" | "avance";

export const GRUPOS_LOGRO: readonly { id: GrupoLogro; nombre: string; lema: string }[] = [
  { id: "constancia", nombre: "Tu constancia", lema: "Lo que se gana volviendo cada día." },
  { id: "practica", nombre: "Tu práctica", lema: "Lo que se gana practicando." },
  { id: "dominio", nombre: "Tu dominio", lema: "Lo que ya sabes de verdad." },
  { id: "avance", nombre: "Tu avance", lema: "Tus lecciones, materias y niveles." },
];

/** Los 5 rangos de cada logro, del primero al último. */
export const RANGOS_LOGRO = ["Bronce", "Plata", "Oro", "Zafiro", "Fuego"] as const;
export type Rango = 1 | 2 | 3 | 4 | 5;

export type FamiliaLogro = {
  id: string;
  grupo: GrupoLogro;
  nombre: string;
  /** El nombre del ícono de línea (lucide) que lo dibuja. */
  icono: string;
  /** Lo que pide cada rango (5 números que suben). */
  metas: readonly number[];
  /** La meta en una frase («Estudia 7 días seguidos»). */
  meta: (n: number) => string;
  /** Para mostrar el número (los minutos se muestran en horas). */
  escala?: number;
  /** Lo que falta para el rango siguiente, en una frase: si es uno solo y si son varios. */
  falta: readonly [string, (n: number) => string];
};

const horas = (min: number) => Math.round((min / 60) * 10) / 10;

export const FAMILIAS_LOGRO: readonly FamiliaLogro[] = [
  // ---- tu constancia
  { id: "constancia", grupo: "constancia", nombre: "Racha de fuego", icono: "Flame", metas: [3, 7, 14, 30, 100], meta: (n) => `Estudia ${n} días seguidos`, falta: ["Te falta 1 día seguido", (n) => `Te faltan ${n} días seguidos`] },
  { id: "dias", grupo: "constancia", nombre: "Fiel en lo poco", icono: "CalendarCheck", metas: [5, 15, 40, 100, 250], meta: (n) => `Practica en ${n} días distintos`, falta: ["Te falta 1 día de práctica", (n) => `Te faltan ${n} días de práctica`] },
  {
    id: "tiempo", grupo: "constancia", nombre: "Horas de estudio", icono: "Hourglass", metas: [60, 300, 900, 2400, 6000], escala: 60,
    meta: (n) => (n === 60 ? "Suma 1 hora de estudio" : `Suma ${horas(n)} horas de estudio`),
    falta: ["Te falta 1 hora de estudio", (n) => `Te faltan ${n} horas de estudio`],
  },
  // ---- tu práctica
  { id: "practicas", grupo: "practica", nombre: "Practicante", icono: "Target", metas: [5, 25, 75, 200, 500], meta: (n) => `Termina ${n} prácticas`, falta: ["Te falta 1 práctica", (n) => `Te faltan ${n} prácticas`] },
  { id: "perfectas", grupo: "practica", nombre: "Sin una falla", icono: "BadgeCheck", metas: [1, 5, 20, 50, 150], meta: (n) => (n === 1 ? "Saca 100 en una práctica" : `Saca 100 en ${n} prácticas`), falta: ["Te falta 1 práctica con 100", (n) => `Te faltan ${n} prácticas con 100`] },
  { id: "estrellas", grupo: "practica", nombre: "Coleccionista de estrellas", icono: "Star", metas: [10, 50, 150, 400, 1000], meta: (n) => `Junta ${n} estrellas en tus lecciones`, falta: ["Te falta 1 estrella", (n) => `Te faltan ${n} estrellas`] },
  { id: "explorador", grupo: "practica", nombre: "Explorador", icono: "Compass", metas: [3, 6, 10, 15, 20], meta: (n) => `Juega ${n} formas distintas de practicar`, falta: ["Te falta 1 forma de practicar", (n) => `Te faltan ${n} formas de practicar`] },
  { id: "explica", grupo: "practica", nombre: "Lo sabe explicar", icono: "MessageSquareText", metas: [5, 15, 50, 120, 300], meta: (n) => `Explica con tus palabras ${n} veces con 80 o más`, falta: ["Te falta 1 explicación con 80 o más", (n) => `Te faltan ${n} explicaciones con 80 o más`] },
  // ---- tu dominio
  { id: "reto", grupo: "dominio", nombre: "Reto de dominio", icono: "Crown", metas: [1, 5, 15, 40, 100], meta: (n) => (n === 1 ? "Supera un reto de dominio con 90 o más" : `Supera ${n} retos de dominio con 90 o más`), falta: ["Te falta 1 reto de dominio con 90 o más", (n) => `Te faltan ${n} retos de dominio con 90 o más`] },
  { id: "firmes", grupo: "dominio", nombre: "Memoria firme", icono: "Brain", metas: [3, 15, 50, 150, 350], meta: (n) => `Domina ${n} lecciones: 80 o más en su práctica`, falta: ["Te falta 1 lección con 80 o más en su práctica", (n) => `Te faltan ${n} lecciones con 80 o más en su práctica`] },
  { id: "misiones", grupo: "dominio", nombre: "Misión cumplida", icono: "Flag", metas: [1, 3, 6, 12, 25], meta: (n) => (n === 1 ? "Saca 80 o más en la práctica final de una materia" : `Saca 80 o más en la práctica final de ${n} materias`), falta: ["Te falta 1 práctica final con 80 o más", (n) => `Te faltan ${n} prácticas finales con 80 o más`] },
  { id: "dominadas", grupo: "dominio", nombre: "Materias dominadas", icono: "Mountain", metas: [1, 3, 6, 12, 25], meta: (n) => (n === 1 ? "Domina una materia: todas sus lecciones con 2 estrellas" : `Domina ${n} materias: todas sus lecciones con 2 estrellas`), falta: ["Te falta 1 materia con 2 estrellas en todas sus lecciones", (n) => `Te faltan ${n} materias con 2 estrellas en todas sus lecciones`] },
  // ---- tu avance
  { id: "lector", grupo: "avance", nombre: "Lector", icono: "BookOpen", metas: [5, 25, 75, 200, 400], meta: (n) => `Termina ${n} lecciones`, falta: ["Te falta 1 lección", (n) => `Te faltan ${n} lecciones`] },
  { id: "materias", grupo: "avance", nombre: "Materias aprobadas", icono: "GraduationCap", metas: [1, 5, 10, 25, 50], meta: (n) => (n === 1 ? "Aprueba tu primera materia" : `Aprueba ${n} materias`), falta: ["Te falta 1 materia", (n) => `Te faltan ${n} materias`] },
  { id: "excelencia", grupo: "avance", nombre: "Excelencia", icono: "Medal", metas: [1, 3, 6, 12, 25], meta: (n) => (n === 1 ? "Saca medalla de oro (95 o más) en una materia" : `Saca medalla de oro (95 o más) en ${n} materias`), falta: ["Te falta 1 medalla de oro", (n) => `Te faltan ${n} medallas de oro`] },
  { id: "niveles", grupo: "avance", nombre: "Peldaños", icono: "Footprints", metas: [1, 2, 3, 4, 5], meta: (n) => (n === 1 ? "Completa tu primer nivel" : `Completa ${n} niveles`), falta: ["Te falta 1 nivel", (n) => `Te faltan ${n} niveles`] },
];

export type EspecialLogro = { id: string; nombre: string; icono: string; detalle: string; /** Cómo se gana (mientras no lo tiene). */ como: string };

/** «Al día»: la práctica hecha en todas las lecciones terminadas, desde que tiene estas. */
export const AL_DIA_DESDE = 3;
/** «Luz veloz»: las lecciones terminadas con su práctica en un mismo día. */
export const LECCIONES_EN_UN_DIA = 2;
/** «Llama que no se apaga»: los errores corregidos con el tutor. */
export const ERRORES_CON_TUTOR = 10;

/** Los especiales: se ganan una vez. (24-dic: los del día y los de los juegos, ahora con lo que cuenta en la nota.) */
export const ESPECIALES_LOGRO: readonly EspecialLogro[] = [
  { id: "primera", nombre: "Primer paso", icono: "Sprout", detalle: "Terminaste tu primera práctica.", como: "Termina tu primera práctica." },
  { id: "aldia", nombre: "Al día", icono: "CircleCheck", detalle: "Hiciste la práctica de todas las lecciones que terminaste.", como: "Ten hecha la práctica de todas las lecciones que terminaste, desde 3 lecciones." },
  { id: "volviste", nombre: "¡Volviste!", icono: "Heart", detalle: "Volviste a practicar después de una semana o más sin hacerlo.", como: "Es para quien vuelve a practicar después de una semana o más." },
  { id: "gracia", nombre: "Segunda oportunidad", icono: "ShieldCheck", detalle: "Tu día de gracia salvó tu racha.", como: "Lo ganas cuando tu día de gracia salva tu racha." },
  { id: "maestria", nombre: "Maestría", icono: "Gem", detalle: "Sacaste 100 en un reto de dominio.", como: "Saca 100 en un reto de dominio." },
  { id: "carrera", nombre: "Luz veloz", icono: "Timer", detalle: "Terminaste dos lecciones con su práctica en un mismo día.", como: "Termina dos lecciones con su práctica en un mismo día." },
  { id: "llamas", nombre: "Llama que no se apaga", icono: "Zap", detalle: "Corregiste 10 errores con tu tutor.", como: "Corrige 10 errores con tu tutor." },
];

export const familiaLogro = (id: string) => FAMILIAS_LOGRO.find((f) => f.id === id) ?? null;
export const especialLogro = (id: string) => ESPECIALES_LOGRO.find((e) => e.id === id) ?? null;

/** El rango que da un valor (0 si todavía no llega al primero). */
export function rangoDe(f: FamiliaLogro, valor: number): number {
  const v = Number.isFinite(valor) ? valor : 0;
  let k = 0;
  while (k < f.metas.length && v >= f.metas[k]) k++;
  return k;
}

/** Lo que falta para el rango siguiente: la meta y cuánto lleva (0 a 1); null si ya tiene el último. */
export function siguienteDe(f: FamiliaLogro, rango: number, valor: number): { meta: number; pct: number } | null {
  if (rango >= f.metas.length) return null;
  const meta = f.metas[rango];
  // (la barra cuenta como el texto: «5 de 7» llena 5/7, para que lo que se lee y lo que se ve digan lo mismo)
  return { meta, pct: Math.max(0, Math.min(1, (Number(valor) || 0) / meta)) };
}

/** El número para mostrar (los minutos en horas enteras). */
export const mostrarValor = (f: FamiliaLogro, v: number) => (f.escala ? Math.floor(v / f.escala) : v);

/** Lo que falta para el rango siguiente, en palabras («Te faltan 2 lecciones»); null si ya tiene el último. */
export function loQueFalta(f: FamiliaLogro, rango: number, valor: number): string | null {
  const s = siguienteDe(f, rango, valor);
  if (!s) return null;
  // (los minutos que faltan, en horas hacia arriba: «1 hora» y no «0 horas» cuando quedan 20 minutos)
  const n = Math.max(1, Math.ceil((s.meta - (Number(valor) || 0)) / (f.escala ?? 1)));
  return n === 1 ? f.falta[0] : f.falta[1](n);
}

/** Todo lo que se puede ganar: cinco rangos por logro y los especiales. */
export const TOTAL_LOGROS = FAMILIAS_LOGRO.length * RANGOS_LOGRO.length + ESPECIALES_LOGRO.length;

// ---------------------------------------------------------------- lo que el servidor manda

export type EstadoFamilia = {
  id: string;
  /** Lo que lleva hoy (para la racha, la de hoy). */
  valor: number;
  /** El rango ganado (0 a 5). Nunca baja. */
  rango: number;
  /** Las fechas de los rangos ganados. */
  ganados: { rango: number; at: string }[];
};

export type LogroNuevo = {
  /** La familia («constancia») o el especial («esp:primera»). */
  id: string;
  rango: number;
  at: string;
  /** Las piezas del personaje que abre. */
  piezas: string[];
  /** (9-dic) Las prendas y gestos del personaje 3D que abre («gesto:…» para los gestos). */
  prendas?: string[];
};

/** Un logro de la vitrina: la familia (con su rango) o un especial («esp:primera»). */
export type VitrinaLogro = { id: string; rango: number };

export type RespuestaLogros = {
  familias: EstadoFamilia[];
  /** (25-dic) `lleva` de `de`: por dónde va en los que se pueden contar, mientras no lo tiene. */
  especiales: { id: string; at: string | null; lleva?: number; de?: number }[];
  fuego: { n: number; nombre: string; puntos: number };
  personaje: Personaje;
  /** (8-dic) Si el personaje se viste solo con lo que gana (mientras el alumno no lo vista a mano). */
  auto: boolean;
  /** (9-dic) El personaje 3D como se ve (null si todavía no eligió hombre o mujer). */
  aspecto: Aspecto | null;
  /** (9-dic) Si el personaje 3D se viste solo con lo que gana. */
  aspectoAuto: boolean;
  vitrina: VitrinaLogro[];
  /** Los que todavía no se celebraron. */
  nuevos: LogroNuevo[];
  /** Los que ya tenía cuando llegaron los logros (se muestran juntos una vez, sin una fiesta por cada uno). */
  iniciales: number;
  total: number;
};

/** Lo que se ve de otro estudiante: su personaje, su vitrina y cuántos logros tiene. */
export type LogrosPublicos = { personaje: Personaje; vitrina: VitrinaLogro[]; total: number; /** (9-dic) Su personaje 3D (null si no lo ha creado). */ aspecto: Aspecto | null };

// ---------------------------------------------------------------- el personaje de estudio

export type Ranura = "tunica" | "manto" | "faja" | "calzado" | "cabeza" | "mano" | "companero" | "fondo" | "aura";

export const RANURAS_PJ: readonly { id: Ranura; nombre: string }[] = [
  { id: "tunica", nombre: "Túnica" },
  { id: "manto", nombre: "Manto" },
  { id: "faja", nombre: "Faja" },
  { id: "calzado", nombre: "Calzado" },
  { id: "cabeza", nombre: "Cabeza" },
  { id: "mano", nombre: "En la mano" },
  { id: "companero", nombre: "Compañero" },
  { id: "fondo", nombre: "Fondo" },
  { id: "aura", nombre: "Resplandor" },
];

/** Cómo se abre una pieza: un rango de un logro, un especial o el nivel de fuego (null: abierta desde el principio). */
export type Requisito = { logro: string; rango: number } | { especial: string } | { fuego: number } | null;

export type PiezaPj = { id: string; ranura: Ranura; nombre: string; req: Requisito };

const L = (logro: string, rango: number): Requisito => ({ logro, rango });

export const PIEZAS_PJ: readonly PiezaPj[] = [
  // túnicas
  { id: "tunica:lino", ranura: "tunica", nombre: "Lino crudo", req: null },
  { id: "tunica:lana", ranura: "tunica", nombre: "Lana natural", req: null },
  { id: "tunica:ocre", ranura: "tunica", nombre: "Túnica ocre", req: L("practicas", 1) },
  { id: "tunica:olivo", ranura: "tunica", nombre: "Túnica verde olivo", req: L("dias", 1) },
  { id: "tunica:jacinto", ranura: "tunica", nombre: "Túnica azul jacinto", req: L("constancia", 2) },
  { id: "tunica:grana", ranura: "tunica", nombre: "Túnica grana", req: L("perfectas", 2) },
  { id: "tunica:franjas", ranura: "tunica", nombre: "Túnica con franjas", req: L("estrellas", 2) },
  { id: "tunica:purpura", ranura: "tunica", nombre: "Túnica púrpura", req: L("excelencia", 2) },
  { id: "tunica:lino-fino", ranura: "tunica", nombre: "Lino fino con borde de oro", req: L("niveles", 3) },
  // mantos
  { id: "manto:ninguno", ranura: "manto", nombre: "Sin manto", req: null },
  { id: "manto:lana", ranura: "manto", nombre: "Manto de lana", req: L("practicas", 2) },
  { id: "manto:viaje", ranura: "manto", nombre: "Manto de viaje", req: L("tiempo", 2) },
  { id: "manto:jacinto", ranura: "manto", nombre: "Manto azul con borde", req: L("constancia", 3) },
  { id: "manto:grana", ranura: "manto", nombre: "Manto grana", req: L("reto", 2) },
  { id: "manto:real", ranura: "manto", nombre: "Manto púrpura con borde de oro", req: L("niveles", 4) },
  { id: "manto:blanco", ranura: "manto", nombre: "Manto blanco resplandeciente", req: L("constancia", 5) },
  // fajas
  { id: "faja:cuerda", ranura: "faja", nombre: "Cuerda", req: null },
  { id: "faja:ocre", ranura: "faja", nombre: "Faja ocre", req: L("tiempo", 1) },
  { id: "faja:jacinto", ranura: "faja", nombre: "Faja azul", req: L("explorador", 2) },
  { id: "faja:tejida", ranura: "faja", nombre: "Faja tejida", req: L("lector", 2) },
  { id: "faja:oro", ranura: "faja", nombre: "Faja de oro", req: L("excelencia", 3) },
  // calzado
  { id: "calzado:sandalias", ranura: "calzado", nombre: "Sandalias", req: null },
  { id: "calzado:cuero", ranura: "calzado", nombre: "Sandalias de cuero", req: L("dias", 2) },
  { id: "calzado:camino", ranura: "calzado", nombre: "Sandalias de camino", req: L("tiempo", 4) },
  // cabeza
  { id: "cabeza:nada", ranura: "cabeza", nombre: "Sin tocado", req: null },
  { id: "cabeza:velo", ranura: "cabeza", nombre: "Velo", req: null },
  { id: "cabeza:cinta", ranura: "cabeza", nombre: "Cinta", req: L("practicas", 3) },
  { id: "cabeza:turbante", ranura: "cabeza", nombre: "Turbante", req: L("lector", 3) },
  { id: "cabeza:olivo", ranura: "cabeza", nombre: "Corona de olivo", req: L("reto", 3) },
  { id: "cabeza:diadema", ranura: "cabeza", nombre: "Diadema de oro", req: L("niveles", 5) },
  // en la mano
  { id: "mano:rollo", ranura: "mano", nombre: "Rollo", req: null },
  { id: "mano:nada", ranura: "mano", nombre: "Las manos libres", req: null },
  { id: "mano:tablilla", ranura: "mano", nombre: "Tablilla", req: L("lector", 1) },
  { id: "mano:pluma", ranura: "mano", nombre: "Cálamo y tintero", req: L("perfectas", 1) },
  { id: "mano:lampara", ranura: "mano", nombre: "Lámpara encendida", req: L("constancia", 1) },
  { id: "mano:cayado", ranura: "mano", nombre: "Cayado", req: L("misiones", 1) },
  { id: "mano:gavilla", ranura: "mano", nombre: "Gavilla de trigo", req: L("firmes", 2) },
  { id: "mano:cantaro", ranura: "mano", nombre: "Cántaro", req: L("practicas", 4) },
  { id: "mano:arpa", ranura: "mano", nombre: "Arpa", req: L("explorador", 3) },
  { id: "mano:shofar", ranura: "mano", nombre: "Shofar", req: L("niveles", 1) },
  { id: "mano:antorcha", ranura: "mano", nombre: "Antorcha", req: { fuego: 5 } },
  { id: "mano:gran-rollo", ranura: "mano", nombre: "Gran rollo", req: L("lector", 5) },
  // compañeros
  { id: "companero:ninguno", ranura: "companero", nombre: "Sin compañero", req: null },
  { id: "companero:oveja", ranura: "companero", nombre: "Ovejita", req: L("dias", 3) },
  { id: "companero:paloma", ranura: "companero", nombre: "Paloma", req: L("explica", 3) },
  // fondos
  { id: "fondo:aula", ranura: "fondo", nombre: "Aula de piedra", req: null },
  { id: "fondo:olivar", ranura: "fondo", nombre: "Huerto de olivos", req: L("estrellas", 1) },
  { id: "fondo:muralla", ranura: "fondo", nombre: "Muralla de Jerusalén", req: L("materias", 1) },
  { id: "fondo:monte", ranura: "fondo", nombre: "Monte al amanecer", req: L("dominadas", 1) },
  { id: "fondo:fogata", ranura: "fondo", nombre: "Fogata del campamento", req: { fuego: 2 } },
  { id: "fondo:desierto", ranura: "fondo", nombre: "Desierto al atardecer", req: L("tiempo", 3) },
  { id: "fondo:noche", ranura: "fondo", nombre: "Noche estrellada", req: L("constancia", 4) },
  { id: "fondo:templo", ranura: "fondo", nombre: "Patio del templo", req: L("practicas", 5) },
  // resplandor
  { id: "aura:ninguna", ranura: "aura", nombre: "Sin resplandor", req: null },
  { id: "aura:resplandor", ranura: "aura", nombre: "Resplandor", req: { especial: "maestria" } },
  { id: "aura:fuego", ranura: "aura", nombre: "Fuego avivado", req: { fuego: 10 } },
];

export const piezaPj = (id: string) => PIEZAS_PJ.find((p) => p.id === id) ?? null;

/** Los rasgos libres (no se ganan: cada quien se hace a su manera). */
export const PIELES_PJ = 6;
export const PELOS_PJ: readonly { id: string; nombre: string }[] = [
  { id: "corto", nombre: "Corto" },
  { id: "ondulado", nombre: "Ondulado" },
  { id: "rizado", nombre: "Rizado" },
  { id: "largo", nombre: "Largo" },
  { id: "recogido", nombre: "Recogido" },
  { id: "rapado", nombre: "Rapado" },
];
export const COLORES_PELO_PJ: readonly string[] = ["Negro", "Castaño oscuro", "Castaño", "Cobrizo", "Rubio oscuro", "Canoso"];
export const BARBAS_PJ: readonly { id: string; nombre: string }[] = [
  { id: "ninguna", nombre: "Sin barba" },
  { id: "corta", nombre: "Barba corta" },
  { id: "larga", nombre: "Barba larga" },
];

export type Personaje = {
  piel: number;
  pelo: string;
  colorPelo: number;
  barba: string;
} & Record<Ranura, string>;

export const PERSONAJE_INICIAL: Personaje = {
  piel: 2,
  pelo: "corto",
  colorPelo: 1,
  barba: "ninguna",
  tunica: "tunica:lino",
  manto: "manto:ninguno",
  faja: "faja:cuerda",
  calzado: "calzado:sandalias",
  cabeza: "cabeza:nada",
  mano: "mano:rollo",
  companero: "companero:ninguno",
  fondo: "fondo:aula",
  aura: "aura:ninguna",
};

/** Lo que el alumno tiene ganado, para saber qué piezas tiene abiertas. */
export type Abiertos = { rangos: Record<string, number>; especiales: readonly string[]; fuego: number };

export function piezaAbierta(p: PiezaPj, a: Abiertos): boolean {
  const r = p.req;
  if (!r) return true;
  if ("logro" in r) return (a.rangos[r.logro] ?? 0) >= r.rango;
  if ("especial" in r) return a.especiales.includes(r.especial);
  return a.fuego >= r.fuego;
}

/** Las piezas que abre un logro nuevo (un rango de una familia o un especial). */
export function piezasQueAbre(id: string, rango: number): string[] {
  if (id.startsWith("esp:")) {
    const e = id.slice(4);
    return PIEZAS_PJ.filter((p) => p.req && "especial" in p.req && p.req.especial === e).map((p) => p.id);
  }
  return PIEZAS_PJ.filter((p) => p.req && "logro" in p.req && p.req.logro === id && p.req.rango === rango).map((p) => p.id);
}

/** Las piezas que abre un nivel de fuego. */
export const piezasDelFuego = (n: number) => PIEZAS_PJ.filter((p) => p.req && "fuego" in p.req && p.req.fuego === n).map((p) => p.id);

/**
 * Un personaje válido con lo que llega (de la base o del teléfono): lo desconocido vuelve a lo de siempre y, si se
 * sabe lo que tiene abierto, una pieza cerrada también.
 */
export function normalizarPersonaje(x: unknown, abiertos?: Abiertos): Personaje {
  const o = x && typeof x === "object" ? (x as Record<string, unknown>) : {};
  const entero = (v: unknown, max: number, def: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < max ? (v as number) : def);
  const deLista = (v: unknown, lista: readonly { id: string }[], def: string) => (typeof v === "string" && lista.some((e) => e.id === v) ? v : def);
  const out: Personaje = {
    ...PERSONAJE_INICIAL,
    piel: entero(o.piel, PIELES_PJ, PERSONAJE_INICIAL.piel),
    pelo: deLista(o.pelo, PELOS_PJ, PERSONAJE_INICIAL.pelo),
    colorPelo: entero(o.colorPelo, COLORES_PELO_PJ.length, PERSONAJE_INICIAL.colorPelo),
    barba: deLista(o.barba, BARBAS_PJ, PERSONAJE_INICIAL.barba),
  };
  for (const r of RANURAS_PJ) {
    const v = o[r.id];
    const p = typeof v === "string" ? piezaPj(v) : null;
    if (p && p.ranura === r.id && (!abiertos || piezaAbierta(p, abiertos))) out[r.id] = p.id;
  }
  return out;
}

/**
 * «Se viste solo» (8-dic, Luis: «no he visto ningún personaje que se vaya formando»): mientras el alumno no lo vista a
 * mano, cada ranura lleva la pieza más alta que ya ganó (en el orden de PIEZAS_PJ, que va de lo sencillo a lo más
 * difícil). Las ranuras donde no ganó nada y los rasgos (piel, pelo, barba) quedan como estaban.
 */
export function vestirSolo(p: Personaje, a: Abiertos): Personaje {
  const out: Personaje = { ...p };
  for (const r of RANURAS_PJ) {
    const ganadas = PIEZAS_PJ.filter((x) => x.ranura === r.id && x.req && piezaAbierta(x, a));
    if (ganadas.length) out[r.id] = ganadas[ganadas.length - 1].id;
  }
  return out;
}

/**
 * Si el personaje guardado se viste solo. Lo guardado desde el 8-dic lo dice (`auto`); lo de antes se viste solo si su
 * ropa sigue siendo la de siempre (nunca lo vistieron a mano).
 */
export function esAuto(x: unknown): boolean {
  if (x && typeof x === "object" && typeof (x as Record<string, unknown>).auto === "boolean") return (x as Record<string, unknown>).auto as boolean;
  const p = normalizarPersonaje(x);
  return RANURAS_PJ.every((r) => p[r.id] === PERSONAJE_INICIAL[r.id]);
}

/** El personaje como se ve: lo guardado, arreglado, y vestido solo si así lo tiene. */
export function personajeQueSeVe(guardado: unknown, a: Abiertos): Personaje {
  const p = normalizarPersonaje(guardado, a);
  return esAuto(guardado) ? vestirSolo(p, a) : p;
}

/** La vitrina válida: hasta 3, sin repetir, solo lo ganado (con el rango que tiene hoy). */
export function normalizarVitrina(x: unknown, rangos: Record<string, number>, especiales: readonly string[]): VitrinaLogro[] {
  const lista = Array.isArray(x) ? x : [];
  const out: VitrinaLogro[] = [];
  for (const v of lista) {
    const id = typeof v === "string" ? v : v && typeof v === "object" && typeof (v as any).id === "string" ? (v as any).id : null;
    if (!id || out.some((e) => e.id === id)) continue;
    if (id.startsWith("esp:")) {
      if (especiales.includes(id.slice(4))) out.push({ id, rango: 1 });
    } else if ((rangos[id] ?? 0) > 0) out.push({ id, rango: rangos[id] });
    if (out.length >= 3) break;
  }
  return out;
}

/** El nombre de un logro para mostrarlo («Racha de fuego · Plata», «Primer paso»). */
export function nombreLogro(id: string, rango: number): string {
  if (id.startsWith("esp:")) return especialLogro(id.slice(4))?.nombre ?? id;
  const f = familiaLogro(id);
  if (!f) return id;
  return rango > 0 ? `${f.nombre} · ${RANGOS_LOGRO[rango - 1]}` : f.nombre;
}

/** Las 3 metas más cercanas (para «Lo que viene»): las familias con más avance hacia su rango siguiente. */
export function loQueViene(familias: readonly EstadoFamilia[], cuantas = 3): { id: string; rango: number; meta: number; pct: number }[] {
  return familias
    .map((e) => {
      const f = familiaLogro(e.id);
      const s = f ? siguienteDe(f, e.rango, e.valor) : null;
      return f && s ? { id: e.id, rango: e.rango + 1, meta: s.meta, pct: s.pct } : null;
    })
    .filter((x): x is { id: string; rango: number; meta: number; pct: number } => !!x && x.pct < 1)
    .sort((a, b) => b.pct - a.pct || a.rango - b.rango)
    .slice(0, cuantas);
}

/**
 * Lo que está más cerca de ganarse (25-dic), para decirle al alumno qué hacer: a quien empieza, su primera práctica;
 * después, los rangos y los especiales que se cuentan, el más avanzado primero.
 */
export function masCerca(r: Pick<RespuestaLogros, "familias" | "especiales">, cuantos = 3): { id: string; rango: number; pct: number }[] {
  const primera = r.especiales.find((e) => e.id === "primera");
  const especiales = r.especiales
    .filter((e) => !e.at && e.de)
    .map((e) => ({ id: `esp:${e.id}`, rango: 1, pct: Math.min(1, (e.lleva ?? 0) / (e.de ?? 1)) }))
    .filter((e) => e.pct > 0 && e.pct < 1);
  const lista = [...loQueViene(r.familias, cuantos).map(({ id, rango, pct }) => ({ id, rango, pct })), ...especiales].sort((a, b) => b.pct - a.pct);
  return [...(primera && !primera.at ? [{ id: "esp:primera", rango: 1, pct: 0 }] : []), ...lista].slice(0, cuantos);
}
