/**
 * El guion de un programa de radio (pedido de Luis del 31-dic): un texto corrido y, aparte, lo que se le marca encima.
 * Partes, notas, puntos, citas y minutos se sacan de cómo está escrito, así que pegar un guion ya hecho basta. Como las marcas
 * y el lugar por donde va la lectura son posiciones en el texto, valen igual en el teléfono y en la computadora.
 */
import { BIBLE_BOOK_CHAPTERS, bibleBookLabel } from "./bible";

export const TINTES = ["amarillo", "verde", "rosa"] as const;
export type Tinte = (typeof TINTES)[number];
/** Lo que se le dice a mano a un renglón cuando no se reconoce solo. */
export const CLASES = ["parte", "nota", "texto"] as const;
export type ClaseAMano = (typeof CLASES)[number];
export type Marca = { d: number; h: number; c: Tinte | ClaseAMano };

export type ContenidoDeGuion = { texto: string; marcas: Marca[] };
export type Guion = ContenidoDeGuion & { id: number; titulo: string; fecha: string | null; lugar: number; version: number; actualizado: number };
export type GuionResumen = Pick<Guion, "id" | "titulo" | "fecha" | "actualizado"> & { palabras: number; empieza: string };

export const LIMITES_GUION = { titulo: 120, texto: 150_000, marcas: 3000, guiones: 400 } as const;
/** A qué paso se lee en la radio, en palabras por minuto. */
export const PASO = { lento: 90, normal: 130, rapido: 200 } as const;

// ---------------------------------------------------------------- los renglones

export type Renglon = {
  n: number;
  d: number;
  h: number;
  clase: "parte" | "nota" | "punto" | "texto" | "vacio";
  /** Dónde empieza y termina lo que se muestra (sin el «#», la viñeta ni los paréntesis de una nota). */
  desde: number;
  hasta: number;
  /** «•» o «1.» */
  seña?: string;
  /** Los minutos que dice el título de una parte: «NOTICIAS (5 min)». */
  minutos?: number;
};

const MINUTOS = /\s*[([–—-]?\s*(\d{1,3})\s*(?:min(?:utos?|s)?\.?|['’′])\s*[)\]]?\s*$/iu;
const VINETA = /^\s*(?:([-•*·–—▪●○])|(\d{1,2}[.)]|[a-zA-Z]\)))\s+(?=\S)/u;
const esMayuscula = (s: string) => {
  const letras = s.replace(/[^\p{L}]/gu, "");
  return letras.length >= 3 && letras === letras.toUpperCase() && letras !== letras.toLowerCase();
};
const esAMano = (c: Marca["c"]): c is ClaseAMano => (CLASES as readonly string[]).includes(c);
export const esTinte = (c: unknown): c is Tinte => (TINTES as readonly unknown[]).includes(c);

function clasificar(crudo: string, aMano?: ClaseAMano): Omit<Renglon, "n" | "d" | "h"> {
  const limpio = crudo.trim();
  const ini = crudo.length - crudo.trimStart().length, fin = ini + limpio.length;
  if (!limpio) return { clase: "vacio", desde: 0, hasta: 0 };
  const almohadilla = /^#{1,3}\s+/.exec(limpio)?.[0].length ?? 0;
  const entre = /^\((?:[^()]|\([^()]*\))+\)\.?$|^\[[^\]]+\]\.?$/.test(limpio);
  const minutos = MINUTOS.exec(limpio);
  const parteSola = !!almohadilla || (limpio.length <= 80 && !/[.!?…]$/.test(limpio) && (esMayuscula(limpio) || (!!minutos && limpio.length <= 60 && !VINETA.test(limpio))));
  const notaSola = entre || /^(?:nota|ojo)\s*:/iu.test(limpio);
  const clase = aMano ?? (notaSola ? "nota" : parteSola ? "parte" : "texto");
  if (clase === "parte") {
    const hasta = minutos && minutos.index > almohadilla ? ini + minutos.index : fin;
    return { clase, desde: ini + almohadilla, hasta, ...(minutos && hasta !== fin ? { minutos: Math.min(600, Number(minutos[1])) } : {}) };
  }
  if (clase === "nota") {
    const punto = entre && limpio.endsWith(".") ? 1 : 0;
    return entre ? { clase, desde: ini + 1, hasta: fin - 1 - punto } : { clase, desde: ini, hasta: fin };
  }
  const v = aMano ? null : VINETA.exec(crudo);
  if (v) return { clase: "punto", desde: v[0].length, hasta: fin, seña: v[1] ? "•" : v[2] };
  return { clase: "texto", desde: ini, hasta: fin };
}

/** El guion, renglón por renglón. */
export function renglonesDe({ texto, marcas }: ContenidoDeGuion): Renglon[] {
  const aMano = new Map(marcas.filter((m) => esAMano(m.c)).map((m) => [m.d, m.c as ClaseAMano]));
  const out: Renglon[] = [];
  let d = 0;
  for (const crudo of texto.split("\n")) {
    const c = clasificar(crudo, aMano.get(d));
    out.push({ n: out.length, d, h: d + crudo.length, ...c, desde: d + c.desde, hasta: d + c.hasta });
    d += crudo.length + 1;
  }
  return out;
}

/** El renglón donde cae una posición (el último si se pasa). */
export function renglonEn(renglones: Renglon[], lugar: number): Renglon | undefined {
  let a = 0, b = renglones.length - 1;
  while (a < b) {
    const m = (a + b + 1) >> 1;
    if (renglones[m].d <= lugar) a = m;
    else b = m - 1;
  }
  return renglones[a];
}

export const palabrasDe = (s: string): number => s.match(/[\p{L}\p{N}]+(?:[.:,'’-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
/** Lo que se dice en voz alta: ni las notas ni los títulos. */
export const seLee = (r: Renglon) => r.clase === "texto" || r.clase === "punto";

export type Parte = { n: number; titulo: string; d: number; h: number; palabras: number; segundos: number; minutos?: number };

/** Las partes del programa con su tiempo: los minutos que dice el título o, si no dice, lo que se tarda en leerla. */
export function partesDe(texto: string, renglones: Renglon[], paso: number = PASO.normal): Parte[] {
  const out: Parte[] = [];
  const cerrar = (h: number) => {
    const u = out.at(-1);
    if (!u) return;
    u.h = h;
    u.segundos = u.minutos ? u.minutos * 60 : Math.round((u.palabras / paso) * 60);
  };
  for (const r of renglones) {
    if (r.clase === "parte") {
      cerrar(r.d);
      out.push({ n: r.n, titulo: texto.slice(r.desde, r.hasta), d: r.d, h: texto.length, palabras: 0, segundos: 0, ...(r.minutos ? { minutos: r.minutos } : {}) });
    } else if (seLee(r)) {
      if (!out.length) out.push({ n: 0, titulo: "", d: 0, h: texto.length, palabras: 0, segundos: 0 });
      out[out.length - 1].palabras += palabrasDe(texto.slice(r.desde, r.hasta));
    }
  }
  cerrar(texto.length);
  return out;
}

/** «45 s», «3 min», «1 h 5 min». */
export function enTiempo(segundos: number): string {
  const s = Math.max(0, Math.round(segundos));
  if (s < 60) return `${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  return m % 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m / 60} h`;
}
/** Un reloj: «4:05», «1:02:09». */
export function enReloj(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  const dos = (x: number) => String(x).padStart(2, "0");
  return h ? `${h}:${dos(m)}:${dos(s % 60)}` : `${m}:${dos(s % 60)}`;
}

// ---------------------------------------------------------------- las frases (se subrayan de un toque)

const ABREVIATURA = /(?:^|[^\p{L}])(?:sra?s?|dra?s?|prof|pr|ps|rvdo|hna?s?|uds?|vds?|pags?|págs?|caps?|vv?|vs|ee|uu|a|p|m|no|núm|art|av|gral|etc|ss|sto|sta|jr)$/iu;

/** Dónde empieza y termina cada frase entre dos posiciones. «Ap. 3:20», «el Sr. Pérez» y «8 p. m.» no la cortan. */
export function frasesDe(texto: string, d: number, h: number): { d: number; h: number }[] {
  const s = texto.slice(d, h), out: { d: number; h: number }[] = [];
  let ini = 0;
  for (const m of s.matchAll(/([.!?…]+)["»”’)\]]*(\s+)/gu)) {
    const sigue = m.index! + m[0].length, despues = s[sigue] ?? "";
    if (!/[\p{Lu}\p{N}¿¡«“"([—–-]/u.test(despues)) continue;
    if (m[1] === ".") {
      const antes = s.slice(ini, m.index!);
      if (ABREVIATURA.test(antes) || (/\p{N}/u.test(despues) && /(?:^|[^\p{L}])\p{L}{1,5}$/u.test(antes)) || /^\s*\d{1,2}$/.test(antes)) continue;
    }
    out.push({ d: d + ini, h: d + sigue - m[2].length });
    ini = sigue;
  }
  if (ini < s.length) out.push({ d: d + ini, h: d + s.trimEnd().length });
  return out.filter((f) => f.h > f.d);
}

// ---------------------------------------------------------------- las citas bíblicas

export type CitaDelGuion = { libro: string; capitulo: number; desde: number | null; hasta: number | null };

const sinTildes = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** Las abreviaturas de las Biblias en español, además del nombre completo. */
const ABREVIADOS: Record<string, string> = {
  Genesis: "gn gen", Exodo: "ex exo", Levitico: "lv lev", Numeros: "nm num", Deuteronomio: "dt deut", Josue: "jos", Jueces: "jue", Rut: "rt", Samuel: "s sam",
  Reyes: "r re rey", Cronicas: "cr cro cron", Esdras: "esd", Nehemias: "neh", Ester: "est", Salmos: "sal slm salmo", Proverbios: "pr prov proverbio", Eclesiastes: "ec ecl",
  Cantares: "cnt cant", Isaias: "is isa", Jeremias: "jer", Lamentaciones: "lm lam", Ezequiel: "ez eze", Daniel: "dn dan", Oseas: "os", Joel: "jl", Amos: "am", Abdias: "abd",
  Jonas: "jon", Miqueas: "miq mi", Nahum: "nah", Habacuc: "hab", Sofonias: "sof", Hageo: "hag", Zacarias: "zac", Malaquias: "mal", Mateo: "mt mat", Marcos: "mr mc mar",
  Lucas: "lc luc", Juan: "jn", Hechos: "hch hech", Romanos: "ro rom", Corintios: "co cor", Galatas: "ga gal", Efesios: "ef efe", Filipenses: "fil flp", Colosenses: "col",
  Tesalonicenses: "ts tes", Timoteo: "ti tim", Tito: "tit", Filemon: "flm", Hebreos: "he heb", Santiago: "stg sant", Pedro: "p pe ped", Judas: "jud", Apocalipsis: "ap apoc",
};
const LIBRO = new Map<string, string>(), CON_NUMERO = new Set<string>();
for (const libro of Object.keys(BIBLE_BOOK_CHAPTERS)) {
  const [, , solo] = /^([123] )?(.+)$/.exec(libro)!;
  for (const n of [solo, ...(ABREVIADOS[solo]?.split(" ") ?? [])]) {
    const clave = n.toLowerCase();
    if (/^[123] /.test(libro)) CON_NUMERO.add(clave);
    LIBRO.set(/^([123]) /.test(libro) ? `${libro[0]} ${clave}` : clave, libro);
  }
}
const ORDEN: Record<string, string> = { "1": "1", "2": "2", "3": "3", i: "1", ii: "2", iii: "3", primera: "1", segunda: "2", tercera: "3", primer: "1", segundo: "2", primero: "1" };
const CITA = /(?<![\p{L}\p{N}:])(?:(?:(\d)\s*(?:ra|era|da|ro|ero|do|ª|º|°)?|(I{1,3})|(primer[ao]?|segund[ao]|tercera))\.?\s*(?:(?:carta|epístola|libro)\s+)?(?:(?:de|a)\s+)?(?:los?\s+|san\s+)?)?(\p{L}{1,16})\.?\s+(?:cap(?:ítulo|itulo|\.)?\s+)?(\d{1,3})(?:\s?[:.,]\s?(\d{1,3})(?:\s?(-|–|—|al|a|y)\s?(\d{1,3}))?(?![\p{L}\p{N}:])|(?![\p{L}\p{N}]|[:.,]\d))/giu;
/** «Juan 3 años» no es una cita. */
const COSAS = /^\s+(?:años?|hijos?|días?|meses|veces|personas?|hermanos?|hermanas?|horas?|minutos?|semanas?|dólares|de\s+(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre))\b/iu;

/** Las citas que hay escritas: «Juan 3:16», «1 Co. 13:4-7», «Salmo 23», «primera de Pedro 5:7». */
export function citasEn(texto: string): { d: number; h: number; cita: CitaDelGuion }[] {
  const out: { d: number; h: number; cita: CitaDelGuion }[] = [];
  const re = new RegExp(CITA.source, CITA.flags);
  for (let m = re.exec(texto); m; m = re.exec(texto)) {
    const nombre = sinTildes(m[4]).toLowerCase();
    const numero = ORDEN[(m[1] ?? m[2] ?? m[3] ?? "").toLowerCase()];
    const libro = (numero && CON_NUMERO.has(nombre) ? LIBRO.get(`${numero} ${nombre}`) : undefined) ?? LIBRO.get(nombre);
    const corto = m[4].length <= 3;
    const capitulo = Number(m[5]), desde = m[6] ? Number(m[6]) : null;
    const vale = libro && capitulo >= 1 && capitulo <= BIBLE_BOOK_CHAPTERS[libro] && (desde == null || (desde >= 1 && desde <= 176));
    // (una abreviatura, o un capítulo sin versículo, solo valen con mayúscula: «ser 3», «el is 5»)
    const claro = desde != null ? !corto || /^\p{Lu}/u.test(m[4]) : /^\p{Lu}/u.test(m[4]) && !corto && !COSAS.test(texto.slice(m.index + m[0].length));
    if (!vale || !claro) {
      // el número pudo ser de otra cosa: «capítulo 2 Juan 3:16»
      re.lastIndex = m.index + Math.max(1, m[0].search(/\s/) + 1);
      continue;
    }
    // un número que no es del libro se queda fuera: «3. Juan 3:16» en una lista
    const propio = libro.startsWith(`${numero} `) || !numero;
    const d = propio ? m.index : m.index + m[0].toLowerCase().indexOf(m[4].toLowerCase(), 1);
    let h = m.index + m[0].length, hasta = m[8] ? Number(m[8]) : desde;
    if (m[8] && (hasta! <= desde! || hasta! > 176 || (m[7].toLowerCase() === "y" && hasta !== desde! + 1))) {
      hasta = desde;
      h = m.index + m[0].length - /\s?(?:-|–|—|al|a|y)\s?\d{1,3}$/iu.exec(m[0])![0].length;
      re.lastIndex = h; // («Juan 3:16 y 1 Co. 13:4»: ese 1 es del libro que sigue)
    }
    out.push({ d, h, cita: { libro, capitulo, desde, hasta } });
  }
  return out;
}

export function citaEnLetras({ libro, capitulo, desde, hasta }: CitaDelGuion): string {
  const nombre = libro === "Salmos" ? "Salmo" : bibleBookLabel(libro);
  return `${nombre} ${capitulo}${desde ? `:${desde}${hasta && hasta !== desde ? `-${hasta}` : ""}` : ""}`;
}

/** Una cita escrita en una casilla: «juan 3 16», «1co 13.4-7», «salmo 23». */
export function leerCitaSuelta(s: string): CitaDelGuion | null {
  const limpia = s.trim().replace(/\s+/g, " ").replace(/^([123])\s?(\p{L})/u, "$1 $2").replace(/^(.*\p{L}\.?\s\d{1,3})\s(\d{1,3}.*)$/u, "$1:$2");
  const conMayuscula = limpia.replace(/\p{L}/u, (l) => l.toUpperCase());
  const [una] = citasEn(conMayuscula);
  return una && una.d === 0 && una.h === conMayuscula.length ? una.cita : null;
}

// ---------------------------------------------------------------- escribir sin perder lo marcado

/** Qué cambió entre dos textos: en qué posición, cuántas letras se fueron y cuántas llegaron. */
export function cambioEntre(antes: string, despues: string): { en: number; quita: number; pone: number } {
  const corto = Math.min(antes.length, despues.length);
  let en = 0;
  while (en < corto && antes.charCodeAt(en) === despues.charCodeAt(en)) en++;
  let cola = 0;
  while (cola < corto - en && antes.charCodeAt(antes.length - 1 - cola) === despues.charCodeAt(despues.length - 1 - cola)) cola++;
  return { en, quita: antes.length - en - cola, pone: despues.length - en - cola };
}

type Cambio = ReturnType<typeof cambioEntre>;
/** Dónde queda una posición después de un cambio. `tras`: si lo nuevo entra justo ahí, la posición va después. */
export function moverLugar(lugar: number, { en, quita, pone }: Cambio, tras = false): number {
  if (lugar < en || (lugar === en && !tras)) return lugar;
  if (lugar >= en + quita) return lugar + pone - quita;
  return tras ? en + pone : en;
}

const ordenadas = (marcas: Marca[]) => [...marcas].sort((a, b) => a.d - b.d || a.h - b.h);

/** Las marcas de renglón van del principio al final de su renglón, una por renglón; las de color no quedan vacías. */
export function ponerEnOrden(texto: string, marcas: Marca[]): Marca[] {
  const vistos = new Set<number>(), out: Marca[] = [];
  for (const m of marcas) {
    if (!esAMano(m.c)) {
      const d = Math.max(0, m.d), h = Math.min(texto.length, m.h);
      if (texto.slice(d, h).trim()) out.push({ ...m, d, h });
      continue;
    }
    const d = m.d > 0 ? texto.lastIndexOf("\n", Math.min(m.d, texto.length) - 1) + 1 : 0, fin = texto.indexOf("\n", d), h = fin < 0 ? texto.length : fin;
    if (vistos.has(d) || !texto.slice(d, h).trim()) continue;
    vistos.add(d);
    out.push({ c: m.c, d, h });
  }
  return ordenadas(out);
}

/** El guion con el texto nuevo: las marcas y el lugar de lectura siguen donde estaban sus palabras. */
export function conTexto<T extends ContenidoDeGuion & { lugar?: number }>(g: T, texto: string): T {
  if (texto === g.texto) return g;
  const c = cambioEntre(g.texto, texto);
  const marcas = g.marcas.map((m) => ({ ...m, d: moverLugar(m.d, c, true), h: moverLugar(m.h, c) })).filter((m) => m.h > m.d || esAMano(m.c));
  return { ...g, texto, marcas: ponerEnOrden(texto, marcas), ...(g.lugar == null ? {} : { lugar: moverLugar(g.lugar, c) }) };
}

/** Pasa el marcador por un pedazo (o lo borra, sin color). */
export function pintar(marcas: Marca[], d: number, h: number, c: Tinte | null): Marca[] {
  const out: Marca[] = [];
  for (const m of marcas) {
    if (!esTinte(m.c) || m.h <= d || m.d >= h) {
      out.push(m);
      continue;
    }
    if (m.d < d) out.push({ ...m, h: d });
    if (m.h > h) out.push({ ...m, d: h });
  }
  if (c && h > d) out.push({ d, h, c });
  return ordenadas(out);
}
/** El color que cubre todo un pedazo, si lo hay (un segundo toque lo quita). */
export const colorDe = (marcas: Marca[], d: number, h: number): Tinte | null => {
  const m = marcas.find((x) => esTinte(x.c) && x.d <= d && x.h >= h);
  return m ? (m.c as Tinte) : null;
};
/** Dice qué es un renglón; si ya se reconoce solo así, no hace falta marca. */
export function conClase(g: ContenidoDeGuion, r: Renglon, clase: ClaseAMano): Marca[] {
  const otras = g.marcas.filter((m) => !(esAMano(m.c) && m.d === r.d));
  const sola = clasificar(g.texto.slice(r.d, r.h)).clase;
  return ordenadas(sola === clase || (clase === "texto" && sola === "punto") ? otras : [...otras, { d: r.d, h: r.h, c: clase }]);
}

/** Las marcas de otro aparato sobre las de este guion, sin quitar ninguna. */
function sumarMarcas(g: ContenidoDeGuion, otras: Marca[]): ContenidoDeGuion {
  let { marcas } = g;
  for (const m of otras) {
    if (esTinte(m.c)) marcas = colorDe(marcas, m.d, m.h) === m.c ? marcas : pintar(marcas, m.d, m.h, m.c);
    else if (!marcas.some((x) => esAMano(x.c) && x.d === m.d)) marcas = [...marcas, m];
  }
  return { texto: g.texto, marcas: ponerEnOrden(g.texto, marcas) };
}

/**
 * Dos personas (o dos aparatos) cambiaron el mismo guion a la vez. Si tocaron sitios distintos, quedan los dos cambios y lo
 * que cada uno subrayó; si tocaron el mismo, null, y quien llama guarda una copia.
 */
export function juntar(base: string, mio: ContenidoDeGuion, suyo: ContenidoDeGuion): ContenidoDeGuion | null {
  // (el mismo texto en los dos: lo que cambió fue el subrayado, y vale el de aquí, que es el último)
  if (mio.texto === suyo.texto) return { texto: mio.texto, marcas: mio.marcas };
  const conLosDos = (texto: string) => sumarMarcas(conTexto({ texto: suyo.texto, marcas: suyo.marcas }, texto), conTexto({ texto: mio.texto, marcas: mio.marcas }, texto).marcas);
  if (mio.texto === base) return conLosDos(suyo.texto);
  if (suyo.texto === base) return conLosDos(mio.texto);
  const a = cambioEntre(base, mio.texto), b = cambioEntre(base, suyo.texto);
  if (!(a.en + a.quita < b.en || b.en + b.quita < a.en)) return null;
  const puesto = mio.texto.slice(a.en, a.en + a.pone), en = moverLugar(a.en, b, true);
  return conLosDos(suyo.texto.slice(0, en) + puesto + suyo.texto.slice(en + a.quita));
}

// ---------------------------------------------------------------- lo que llega del navegador

const entero = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;
export const fechaValida = (x: unknown): string | null => (typeof x === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x)) ? x : null);
/** Sin lo que no se ve y estorba: los saltos de Windows, los espacios raros, los caracteres de control. */
export const limpiarTexto = (s: string) =>
  // eslint-disable-next-line no-control-regex
  s.replace(/\r\n?|\u2028|\u2029/g, "\n").replace(/[\u00a0\u2007\u202f]/g, " ").replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b\ufeff]/g, "").replace(/\t/g, "  ");

export function marcasValidas(x: unknown, texto: string): Marca[] {
  if (!Array.isArray(x)) return [];
  const buenas = x.filter((m): m is Marca => !!m && entero(m.d) && entero(m.h) && m.d <= texto.length && (esTinte(m.c) || (CLASES as readonly unknown[]).includes(m.c)));
  return ponerEnOrden(texto, buenas.slice(0, LIMITES_GUION.marcas).map(({ d, h, c }) => ({ d, h, c })));
}

export type Recibido = { titulo: string; fecha: string | null; texto: string; marcas: Marca[]; lugar: number };
/** Lo que se puede guardar, o por qué no. */
export function guionRecibido(x: unknown): Recibido | string {
  const g = (x ?? {}) as Record<string, unknown>;
  if (typeof g.texto !== "string") return "Falta el texto del guion.";
  if (g.texto.length > LIMITES_GUION.texto) return "El guion es demasiado largo. Pártelo en dos.";
  const texto = g.texto.includes("\u0000") ? g.texto.replaceAll("\u0000", "") : g.texto;
  const titulo = (typeof g.titulo === "string" ? g.titulo : "").replace(/\s+/g, " ").trim().slice(0, LIMITES_GUION.titulo);
  return { titulo, fecha: fechaValida(g.fecha), texto, marcas: marcasValidas(g.marcas, texto), lugar: entero(g.lugar) ? Math.min(g.lugar, texto.length) : 0 };
}

/** El nombre de un guion sin título: su primera parte o sus primeras palabras. */
export function nombreDe({ titulo, texto }: { titulo: string; texto: string }): string {
  if (titulo.trim()) return titulo.trim();
  const primero = texto.split("\n").find((l) => l.trim())?.trim().replace(/^#+\s*/, "") ?? "";
  return primero.length > 48 ? `${primero.slice(0, 46).trimEnd()}…` : primero || "Guion sin título";
}

// ---------------------------------------------------------------- para no empezar en blanco

export type Plantilla = { id: string; nombre: string; ayuda: string; texto: string };
export const PLANTILLAS_GUION: Plantilla[] = [
  {
    id: "programa",
    nombre: "Programa de una hora",
    ayuda: "Saludo, Palabra, música y oración",
    texto: `BIENVENIDA (5 min)
(Entra con la música bajita)
Dios les bendiga, hermanos. Están escuchando Avivando el Fuego Radio.
Hoy vamos a hablar de …
Escríbanos desde la página de la radio: ahí mismo está el botón «Escríbenos».

VERSÍCULO DEL DÍA (5 min)
Salmo 118:24

MÚSICA (10 min)
(Dos canciones)

LA PALABRA (20 min)
- Lo primero:
- Lo segundo:
- Para la vida:

MENSAJES DE LOS OYENTES (10 min)
(Abre «Mensajes»)

ORACIÓN (7 min)
Vamos a orar por quienes nos escribieron …

DESPEDIDA (3 min)
Gracias por acompañarnos. Nos oímos …
(Termina con música)`,
  },
  {
    id: "noticias",
    nombre: "Noticias",
    ayuda: "Para leerlas de corrido con el teleprónter",
    texto: `TITULARES
Buenas tardes. Estas son las noticias de hoy en Avivando el Fuego Radio.

PRIMERA NOTICIA
¿Qué pasó, dónde y cuándo?
¿Por qué nos importa?
(De dónde la tomaste)

SEGUNDA NOTICIA
…

NOTICIAS DEL MINISTERIO
…

CIERRE
Esto fue todo por hoy. Oremos por …`,
  },
  {
    id: "estudio",
    nombre: "Estudio bíblico",
    ayuda: "Texto, explicación y para la vida",
    texto: `EL TEXTO
(Léelo despacio, dos veces)
Juan 15:1-8

QUÉ ESTABA PASANDO
…

QUÉ DICE
1. …
2. …
3. …

PARA LA VIDA
…

PREGUNTA PARA LOS OYENTES
…
(Ponla en «Mensajes» para que la contesten)

ORACIÓN FINAL
…`,
  },
  {
    id: "oracion",
    nombre: "Noche de oración",
    ayuda: "Motivos en orden, con pausas",
    texto: `APERTURA (5 min)
Filipenses 4:6-7

GRATITUD (10 min)
…

POR LAS FAMILIAS (10 min)
…

POR LOS ENFERMOS (10 min)
(Busca las peticiones en «Mensajes»)

POR LA IGLESIA Y LAS NACIONES (10 min)
…

CIERRE Y BENDICIÓN (5 min)
Números 6:24-26`,
  },
];
