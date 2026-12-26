// La lectura de la Biblia: cómo se reparte un plan por días, por dónde va cada quien, los planes listos para empezar y las
// referencias que se escriben al buscar. Lo usan el servidor (server/lectura.ts) y la Biblioteca (components/biblioteca).
import { BIBLE_BOOK_CHAPTERS, bibleBookLabel } from "./bible";
import { normalizar } from "./buscar-texto";
import { addDays, daysBetween } from "./club";
import { BIBLE_BOOKS } from "./libros-biblia";

export const LIBROS = BIBLE_BOOKS as readonly string[];
const NUEVO = LIBROS.indexOf("Mateo");
const entre = (a: string, b: string) => LIBROS.slice(LIBROS.indexOf(a), LIBROS.indexOf(b) + 1);

/** Los libros como se enseñan en la Escuela Dominical, para encontrarlos sin leer sesenta y seis nombres. */
export const GRUPOS_LIBROS: { nombre: string; testamento: "antiguo" | "nuevo"; libros: readonly string[] }[] = [
  { nombre: "La Ley", testamento: "antiguo", libros: entre("Genesis", "Deuteronomio") },
  { nombre: "Historia de Israel", testamento: "antiguo", libros: entre("Josue", "Ester") },
  { nombre: "Poesía y sabiduría", testamento: "antiguo", libros: entre("Job", "Cantares") },
  { nombre: "Profetas mayores", testamento: "antiguo", libros: entre("Isaias", "Daniel") },
  { nombre: "Profetas menores", testamento: "antiguo", libros: entre("Oseas", "Malaquias") },
  { nombre: "Evangelios y Hechos", testamento: "nuevo", libros: entre("Mateo", "Hechos") },
  { nombre: "Cartas de Pablo", testamento: "nuevo", libros: entre("Romanos", "Filemon") },
  { nombre: "Otras cartas y Apocalipsis", testamento: "nuevo", libros: entre("Hebreos", "Apocalipsis") },
];

export type Capitulo = { libro: string; capitulo: number };
export const capitulosDe = (libros: readonly string[]): Capitulo[] =>
  libros.flatMap((libro) => Array.from({ length: BIBLE_BOOK_CHAPTERS[libro] ?? 0 }, (_, i) => ({ libro, capitulo: i + 1 })));
export const cuantosCapitulos = (libros: readonly string[]) => libros.reduce((n, l) => n + (BIBLE_BOOK_CHAPTERS[l] ?? 0), 0);

/** El capítulo que sigue (Juan 21 → Hechos 1) o el de antes; null al llegar al final. */
export function vecino({ libro, capitulo }: Capitulo, paso: 1 | -1): Capitulo | null {
  const c = capitulo + paso;
  if (c >= 1 && c <= (BIBLE_BOOK_CHAPTERS[libro] ?? 0)) return { libro, capitulo: c };
  const otro = LIBROS[LIBROS.indexOf(libro) + paso];
  return otro ? { libro: otro, capitulo: paso === 1 ? 1 : BIBLE_BOOK_CHAPTERS[otro] } : null;
}

// ─── Versículos ─────────────────────────────────────────────────────────────────────────────────────────────────────
/** Los versículos seguidos, juntos: [16, 17, 18, 21] → [[16, 18], [21, 21]]. */
export function tramos(versos: readonly number[]): [number, number][] {
  const r: [number, number][] = [];
  for (const v of [...new Set(versos)].sort((a, b) => a - b)) {
    const ultimo = r[r.length - 1];
    if (ultimo && ultimo[1] === v - 1) ultimo[1] = v;
    else r.push([v, v]);
  }
  return r;
}
/** «Juan 3:16-18, 21». */
export const citaDeVersos = (libro: string, capitulo: number, versos: readonly number[]) =>
  `${bibleBookLabel(libro)} ${capitulo}:${tramos(versos).map(([a, b]) => (b > a ? `${a}-${b}` : a)).join(", ")}`;

/** Lo que queda de un resaltado al quitarle unos versículos. */
export const loQueQueda = (desde: number, hasta: number, quitar: ReadonlySet<number>): [number, number][] =>
  tramos(Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i).filter((v) => !quitar.has(v)));

const CORTOS: Record<string, string> = {
  salmo: "Salmos", gn: "Genesis", ex: "Exodo", lv: "Levitico", nm: "Numeros", dt: "Deuteronomio", jos: "Josue", jue: "Jueces", rt: "Rut",
  neh: "Nehemias", est: "Ester", pr: "Proverbios", prov: "Proverbios", ec: "Eclesiastes", cnt: "Cantares", cantar: "Cantares", is: "Isaias", jer: "Jeremias", lm: "Lamentaciones",
  ez: "Ezequiel", dn: "Daniel", os: "Oseas", jl: "Joel", am: "Amos", jon: "Jonas", mi: "Miqueas", nah: "Nahum", hab: "Habacuc", sof: "Sofonias",
  hag: "Hageo", zac: "Zacarias", mal: "Malaquias", mt: "Mateo", mr: "Marcos", mc: "Marcos", lc: "Lucas", jn: "Juan", hch: "Hechos", ro: "Romanos", rm: "Romanos",
  ga: "Galatas", ef: "Efesios", fil: "Filipenses", flp: "Filipenses", flm: "Filemon", col: "Colosenses", tit: "Tito", he: "Hebreos", heb: "Hebreos", stg: "Santiago", jud: "Judas", ap: "Apocalipsis",
};
export type Referencia = Capitulo & { desde?: number; hasta?: number };
/** «juan 3:16», «1 cor 13», «sal 23» → a dónde ir. Sin número, solo si es el nombre completo de un libro. */
export function leerReferencia(texto: string): Referencia | null {
  const m = /^\s*([123])?\s*([a-z]+)\.?\s*(\d{1,3})?(?:\s*[:.,]\s*(\d{1,3})(?:\s*-\s*(\d{1,3}))?)?\s*$/.exec(normalizar(texto).replace(/[–—]/g, "-"));
  if (!m) return null;
  const nombre = m[1] ? `${m[1]} ${m[2]}` : m[2];
  const igual = LIBROS.find((l) => normalizar(l) === nombre) ?? (m[1] ? undefined : CORTOS[nombre]);
  const libro = igual ?? (m[3] && m[2].length > 1 ? LIBROS.find((l) => normalizar(l).startsWith(nombre)) : undefined);
  if (!libro || (!m[3] && !igual)) return null;
  const capitulo = Number(m[3] ?? 1);
  if (capitulo < 1 || capitulo > BIBLE_BOOK_CHAPTERS[libro]) return null;
  const desde = m[4] ? Number(m[4]) : undefined;
  return { libro, capitulo, desde, hasta: desde ? Math.max(desde, Number(m[5] ?? desde)) : undefined };
}

export type Hallazgo = Capitulo & { verso: number; texto: string };
export type Busqueda = { total: number; libros: { libro: string; n: number }[]; hallazgos: Hallazgo[] };

/** Lo que alguien resaltó o anotó en su Biblia. */
export type Marca = Capitulo & { id: number; tipo: "resaltado" | "nota"; desde: number; hasta: number; color: string | null; nota: string | null; texto: string; cuando: string | null };

// ─── Los planes ─────────────────────────────────────────────────────────────────────────────────────────────────────
export const TOPE_DIAS = 1095;
/** Nunca más días que capítulos: ningún día queda vacío. */
export const diasReales = (total: number, dias: number) => Math.max(1, Math.min(Math.round(dias) || 1, total || 1));
/** Los capítulos de un día, [desde, hasta): repartidos parejo, con un capítulo de diferencia como mucho entre dos días. */
export const tramoDelDia = (total: number, dias: number, dia: number): [number, number] => [Math.floor(((dia - 1) * total) / dias), Math.floor((dia * total) / dias)];
/** En qué día cae el capítulo que va en ese lugar (0, 1, 2…). */
export const diaDelCapitulo = (total: number, dias: number, lugar: number) => Math.min(dias, Math.ceil(((lugar + 1) * dias) / (total || 1)));

/** Los planes de antes no guardaban sus días: iban escritos en la descripción («~13 cap/día»). */
export function diasDeAntes(descripcion: string | null | undefined, total: number): number {
  const porDia = Number(/(\d+)\s*cap\/d[ií]a/.exec(descripcion ?? "")?.[1]);
  return porDia > 0 ? Math.ceil(total / porDia) : 30;
}

export type CapituloDelPlan = Capitulo & { id: number; hecho: boolean };
export type EstadoPlan = "completo" | "por-empezar" | "atrasado" | "listo-hoy" | "al-dia" | "a-su-ritmo";
export type VistaPlan = {
  total: number; hechos: number; dias: number; dia: number; estado: EstadoPlan;
  /** Capítulos de días anteriores sin leer. */ atraso: number;
  hoy: CapituloDelPlan[]; sigue: CapituloDelPlan | null; termina: string | null;
};
export type PlanEnLista = VistaPlan & { id: number; titulo: string; empieza: string | null; publico: boolean; libros: string[]; autor: string | null; siguen: number };
export type PlanAbierto = { id: number; titulo: string; empieza: string | null; dias: number; publico: boolean; autor: string | null; mio: boolean; capitulos: CapituloDelPlan[] };
export type PlanNuevo = { titulo: string; libros?: string[]; copiarDe?: number; dias: number; empieza: string | null; publico: boolean };

/** Por dónde va un plan hoy. Sin fecha de comienzo va «a su ritmo»: el día es el del primer capítulo sin leer. */
export function verPlan(p: { dias: number; empieza: string | null }, capitulos: readonly CapituloDelPlan[], hoy: string): VistaPlan {
  const total = capitulos.length;
  const dias = diasReales(total, p.dias);
  const hechos = capitulos.filter((c) => c.hecho).length;
  const primero = capitulos.findIndex((c) => !c.hecho);
  const calendario = p.empieza ? daysBetween(p.empieza, hoy) + 1 : 0;
  const porEmpezar = !!p.empieza && calendario < 1;
  const dia = p.empieza ? Math.min(dias, Math.max(1, calendario)) : primero < 0 ? dias : diaDelCapitulo(total, dias, primero);
  const [a, b] = tramoDelDia(total, dias, dia);
  const deHoy = capitulos.slice(a, b);
  const atraso = p.empieza && !porEmpezar ? capitulos.slice(0, a).filter((c) => !c.hecho).length : 0;
  const listo = deHoy.every((c) => c.hecho);
  return {
    total, hechos, dias, dia, atraso, hoy: deHoy,
    estado: primero < 0 ? "completo" : porEmpezar ? "por-empezar" : atraso > 0 ? "atrasado" : !p.empieza ? "a-su-ritmo" : listo ? "listo-hoy" : "al-dia",
    sigue: primero < 0 ? null : capitulos[primero],
    termina: p.empieza ? addDays(p.empieza, dias - 1) : null,
  };
}
/** La fecha de comienzo que hace que hoy toque el primer capítulo sin leer: así se pone al día quien se atrasó. */
export function comienzoAlDia(dias: number, capitulos: readonly CapituloDelPlan[], hoy: string): string {
  const primero = capitulos.findIndex((c) => !c.hecho);
  return addDays(hoy, 1 - (primero < 0 ? 1 : diaDelCapitulo(capitulos.length, diasReales(capitulos.length, dias), primero)));
}

/** «Mateo 1-3» o «Mateo 28 – Marcos 2». */
export function tramoEscrito(caps: readonly Capitulo[]): string {
  if (!caps.length) return "";
  const [a, b] = [caps[0], caps[caps.length - 1]];
  if (a.libro === b.libro) return `${bibleBookLabel(a.libro)} ${a.capitulo}${b.capitulo > a.capitulo ? `-${b.capitulo}` : ""}`;
  return `${bibleBookLabel(a.libro)} ${a.capitulo} – ${bibleBookLabel(b.libro)} ${b.capitulo}`;
}

export type PlanListo = { id: string; titulo: string; detalle: string; libros: readonly string[]; dias: number; grupo: "empezar" | "mes" | "calma" };
export const GRUPOS_PLANES: Record<PlanListo["grupo"], string> = { empezar: "Para empezar", mes: "En un mes o menos", calma: "Con más tiempo" };
const PABLO = entre("Romanos", "Filemon");
const NUEVO_TESTAMENTO = LIBROS.slice(NUEVO);
export const PLANES_LISTOS: readonly PlanListo[] = [
  { id: "juan-21", titulo: "El Evangelio de Juan", detalle: "Conoce a Jesús, un capítulo cada día.", libros: ["Juan"], dias: 21, grupo: "empezar" },
  { id: "proverbios-31", titulo: "Proverbios, uno cada día", detalle: "Sabiduría para la casa, el trabajo y las palabras.", libros: ["Proverbios"], dias: 31, grupo: "empezar" },
  { id: "hechos-14", titulo: "Hechos en dos semanas", detalle: "Cómo nació la iglesia y corrió el evangelio.", libros: ["Hechos"], dias: 14, grupo: "empezar" },
  { id: "evangelios-7", titulo: "Los 4 Evangelios en 1 semana", detalle: "La vida de Jesús completa, en una semana intensa.", libros: ["Mateo", "Marcos", "Lucas", "Juan"], dias: 7, grupo: "mes" },
  { id: "cartas-pablo-14", titulo: "Cartas de Pablo", detalle: "Sus trece cartas en dos semanas.", libros: PABLO, dias: 14, grupo: "mes" },
  { id: "salmos-30", titulo: "Salmos en un mes", detalle: "Cinco salmos al día para orar con la Palabra.", libros: ["Salmos"], dias: 30, grupo: "mes" },
  { id: "sabiduria-30", titulo: "Libros de sabiduría", detalle: "Job, Salmos, Proverbios, Eclesiastés y Cantares.", libros: entre("Job", "Cantares"), dias: 30, grupo: "mes" },
  { id: "nuevo-testamento-30", titulo: "Nuevo Testamento en 30 días", detalle: "De Mateo a Apocalipsis en un mes.", libros: NUEVO_TESTAMENTO, dias: 30, grupo: "mes" },
  { id: "genesis-exodo-45", titulo: "Los comienzos", detalle: "Génesis y Éxodo: la creación, los patriarcas y la salida de Egipto.", libros: ["Genesis", "Exodo"], dias: 45, grupo: "calma" },
  { id: "nuevo-testamento-90", titulo: "Nuevo Testamento en 90 días", detalle: "Unos tres capítulos al día.", libros: NUEVO_TESTAMENTO, dias: 90, grupo: "calma" },
  { id: "profetas-90", titulo: "Profetas mayores", detalle: "De Isaías a Daniel en tres meses.", libros: entre("Isaias", "Daniel"), dias: 90, grupo: "calma" },
  { id: "biblia-completa-365", titulo: "La Biblia en 1 año", detalle: "De Génesis a Apocalipsis, tres o cuatro capítulos al día.", libros: LIBROS, dias: 365, grupo: "calma" },
];
/** Unos cuatro minutos por capítulo. */
export const minutosAlDia = (capitulos: number, dias: number) => Math.max(1, Math.round((capitulos / diasReales(capitulos, dias)) * 4));
