// El traductor de la página. Cambia los textos que se ven (y placeholder, title, aria-label, alt) por los del
// catálogo de la lengua elegida, sin tocar cómo funciona nada:
//   - cambia el valor de cada nodo de texto en su lugar (nunca lo saca ni pone otro), así React sigue con el
//     mismo nodo y puede actualizarlo o quitarlo cuando quiera (lo que rompía la página con Google Translate);
//   - guarda el original de cada texto que cambia; si React lo actualiza, ese valor nuevo pasa a ser el original;
//   - no entra en lo marcado con data-no-traducir o translate="no" (lecciones, Biblia, letras de los juegos de
//     palabras, lo que escribe la gente), ni en campos de texto;
//   - en las actividades de las prácticas (data-solo-fijos) solo cambia los textos fijos de la interfaz, nunca el
//     contenido de la lección (ver SOLO_FIJOS).
// Las frases con huecos («Tienes {0} materias») se arman con los hijos de cada elemento (ver shared/idioma-texto).
import { BIBLE_BOOK_CHAPTERS, bibleBookLabel } from "@shared/bible";
import { esDebil, expresionDe, normalizar, palabraClave, palabrasDe, patronDe, piezasDe, rellenar, tieneLetras, type ParteDePatron } from "@shared/idioma-texto";

export type Catalogo = Record<string, string>;

/** Zonas que no se tocan: ni sus textos ni sus atributos. */
export const NO_TRADUCIR =
  '[data-no-traducir],[translate="no"],.notranslate,script,style,noscript,code,pre,[contenteditable=""],[contenteditable="true"],[contenteditable="plaintext-only"]';
/**
 * Zonas de contenido (las actividades de las prácticas): adentro va el contenido de la lección, en español. Ahí solo
 * se traducen los textos fijos de la interfaz que se le dieron al traductor con `fijar`, y solo los que no son una
 * palabra suelta: 8 letras o más sin contar los huecos (una ficha «verdad» o «de» es contenido, no un botón). Lo que
 * cae en los huecos queda como está. Un elemento con data-fijo dentro de la zona se traduce entero (los botones
 * cortos: «Verdad», «Error», «Subir»…).
 */
export const SOLO_FIJOS = "[data-solo-fijos]";
const FIJO = "[data-fijo]";
/** Las letras de un texto fijo sin contar los huecos («Frase {0} de {1}» tiene 7). */
export const letrasFijas = (es: string) => es.replace(/\{\d+\}/g, "").replace(/[^\p{L}]/gu, "").length;
/** Los emojis del principio de una frase, con sus espacios. */
const DIBUJO = /^(?:[\u231a-\u27bf\u2b00-\u2bff\u{1f000}-\u{1faff}](?:\ufe0f|\u200d[\u231a-\u27bf\u{1f000}-\u{1faff}])*\s*)+/u;
const ATRIBUTOS = ["placeholder", "title", "aria-label", "alt", "aria-placeholder", "aria-roledescription", "aria-valuetext"];

// Nombres de pila que también son palabras: escritos solos suelen ser el nombre de alguien y no se traducen.
const NOMBRES = new Set(
  "esperanza paz luz rosa dolores consuelo pilar mercedes victoria gloria angeles cruz rocio amparo milagros socorro fe caridad soledad asuncion estrella alegria belen nieves remedios trinidad natividad rosario carmen sol flor perla paloma azucena violeta jazmin margarita iris celeste aurora marina libertad angel salvador cielo dulce gracia lirio clemente concepcion encarnacion inmaculada purificacion reyes rey justo modesto fausto prudencio leal blanca clara".split(
    " ",
  ),
);
const sinTildes = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const esNombre = (s: string) => !/\s/.test(s) && NOMBRES.has(sinTildes(s));
// En los juegos esas palabras son respuestas («Dios es ___: amor, luz, justo, fuerte», «Belén»), y los nombres de las
// personas van marcados con translate="no".
const enJuegos = () => typeof location !== "undefined" && /^\/juegos(\/|$)/.test(location.pathname);
// Las partículas que van en medio de un nombre: «María de la Cruz», «Juan van der Berg».
const PARTICULAS = new Set(["de", "del", "la", "las", "los", "y", "e", "da", "das", "do", "dos", "van", "von", "der", "di"]);
/**
 * ¿Parece un nombre o un dato, y no una frase del contenido? Hasta 4 palabras, cada una con mayúscula o número
 * (salvo las partículas de en medio): «Luis Rodríguez», «María de la Cruz», «Grupo 3». «a tiempo» no.
 */
export function pareceNombre(v: string): boolean {
  const ps = v.replace(/\s+/g, " ").trim().split(" ");
  if (ps.length > 4) return false;
  return ps.every((p, k) => {
    const w = p.replace(/^[^\p{L}\p{N}]+/u, "");
    return !w || /^[\p{Lu}\p{N}]/u.test(w) || (k > 0 && k < ps.length - 1 && PARTICULAS.has(w));
  });
}

// Una fecha que la página ya escribió en su lengua («1 de dezembro de 2026», «Friday, December 25, 2026»; ver fechas.ts):
// no lleva español que traducir. De cada lengua con catálogo, sus meses y sus días (también abreviados) y, después de la
// barra, lo que los une. Una lengua nueva suma aquí la suya: sin ella, la frase que lleva la fecha se queda en español.
const FECHAS: Record<string, Set<string>[]> = Object.fromEntries(Object.entries({
  en: "january february march april may june july august september october november december jan feb mar apr jun jul aug sep sept oct nov dec " +
    "monday tuesday wednesday thursday friday saturday sunday mon tue wed thu fri sat sun|of at am pm",
  pt: "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro jan fev mar abr mai jun jul ago set out nov dez " +
    "segunda terça quarta quinta sexta sábado domingo feira seg ter qua qui sex sáb dom|de às",
  fr: "janvier février mars avril mai juin juillet août septembre octobre novembre décembre janv févr avr juil sept oct nov déc " +
    "lundi mardi mercredi jeudi vendredi samedi dimanche lun mar mer jeu ven sam dim|er à h",
  it: "gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre gen feb mar apr mag giu lug ago set ott nov dic " +
    "lunedì martedì mercoledì giovedì venerdì sabato domenica lun mar mer gio ven sab dom|alle ore",
  de: "januar februar märz april mai juni juli august september oktober november dezember jan feb mär apr jun jul aug sep sept okt nov dez " +
    "montag dienstag mittwoch donnerstag freitag samstag sonntag mo di mi do fr sa so|um uhr",
  ht: "janvye fevriye mas avril me jen jiyè out septanm oktòb novanm desanm janv fevr avr jiy sept okt nov des " +
    "lendi madi mèkredi jedi vandredi samdi dimanch len mad mèk jed van sam dim|ye a",
}).map(([lengua, s]) => [lengua, s.split("|").map((p) => new Set(p.split(" ")))]));
/** ¿Es una fecha ya escrita en esa lengua (la de la página)? Solo números, meses, días y sus uniones. Sin lengua, en cualquiera. */
export function pareceFecha(v: string, lengua?: string): boolean {
  const ps = v.toLowerCase().match(/\p{L}+|\p{N}+/gu) ?? [];
  return /\d/.test(v) && (lengua ? [FECHAS[lengua] ?? []] : Object.values(FECHAS)).some(([dias, unen]) => !!dias && ps.some((p) => dias.has(p)) && ps.every((p) => /^\d/.test(p) || dias.has(p) || unen.has(p)));
}
const MESES_ES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split(" ");
const DIAS_ES = "domingo lunes martes miércoles jueves viernes sábado".split(" ");
/**
 * Una fecha escrita en español («9 de enero de 2027», «Lunes, 28 de diciembre»: la escribió el código, o ya estaba en la
 * página cuando se cambió de lengua), en la lengua elegida (la pone fechas.ts); null si no lo es.
 */
function fechaDelCodigo(v: string): string | null {
  const m = v.match(/^(?:(\p{L}+),? )?(\d{1,2}) de (\p{L}+)(?: de (\d{4}))?$/u);
  const mes = m ? MESES_ES.indexOf(m[3]) : -1;
  if (!m || mes < 0) return null;
  const dia = m[1] ? DIAS_ES.indexOf(m[1].toLowerCase()) : -1;
  if (m[1] && dia < 0) return null;
  // sin año, uno en el que ese día cayó en ese día de la semana (del que viene hacia atrás)
  const de = (a: number) => new Date(a, mes, Number(m[2]), 12);
  const anos = m[4] ? [Number(m[4])] : dia < 0 ? [2024] : Array.from({ length: 12 }, (_, k) => new Date().getFullYear() + 1 - k);
  const ano = anos.find((a) => dia < 0 || de(a).getDay() === dia);
  if (ano === undefined) return null;
  const f = de(ano).toLocaleDateString("es", { day: "numeric", month: "long", ...(m[4] ? { year: "numeric" } : {}), ...(dia < 0 ? {} : { weekday: "long" }) });
  if (f === v || f === v.charAt(0).toLowerCase() + v.slice(1)) return null;
  return m[1] && m[1] !== m[1].toLowerCase() ? f.charAt(0).toUpperCase() + f.slice(1) : f;
}
/** Una cita de la Biblia sola: su libro y lo demás («1 Juan», «1:9»; «Gálatas», «5:22-23»). */
const CITA = /^((?:[1-3] )?\p{Lu}[\p{L} ]*) (\d{1,3}:\d{1,3}(?:[-–]\d{1,3}(?::\d{1,3})?)?(?:, ?\d{1,3}(?:[-–]\d{1,3})?)*)$/u;
/** Un capítulo entero o varios seguidos («Juan 3», «Salmos 1-5»), solo de los 66 libros: «Nivel 3» no pasa por aquí. */
const CAPITULO = /^((?:[1-3] )?\p{Lu}[\p{L} ]*) (\d{1,3}(?:[-–]\d{1,3})?)$/u;
const LIBROS = new Set(Object.keys(BIBLE_BOOK_CHAPTERS).map(bibleBookLabel));
/** Un nombre, o varios separados por « · » («Hno. Marcos · Hna. Elena»). */
const pareceNombres = (v: string) => v.split(" · ").every(pareceNombre);

/** (débil: lo fijo son solo palabras cortas, como «{0} de {1}»; ver esDebil. letras: cuántas trae lo fijo; ver porPatron) */
type Patron = { re: RegExp; traduccion: string; es: string; debil: boolean; letras: number };

/** El «y» de cada lengua con catálogo, para las listas que el código arma con « y » (ver porPiezas). Una lengua nueva suma el suyo. */
export const CONJUNCION: Record<string, string> = { en: "and", pt: "e", fr: "et", it: "e", de: "und", ht: "ak" };

export class Traductor {
  private exactas = new Map<string, string>();
  /** Palabras de los juegos que también son nombres de pila: solo se traducen en /juegos. */
  private readonly palabrasDeJuego = new Set<string>();
  /** Los textos fijos que sí se traducen dentro de las zonas de contenido (SOLO_FIJOS); no cambian con la lengua. */
  private fijos = new Set<string>();
  private patrones: Patron[] = [];
  private indice = new Map<string, number[]>();
  private sinIndice: number[] = [];
  private fragmentos = new Set<string>();
  private original = new WeakMap<Text, string>();
  private puesto = new WeakMap<Text, string>();
  private atribOriginal = new WeakMap<Element, Map<string, string>>();
  private atribPuesto = new WeakMap<Element, Map<string, string>>();
  private observador: MutationObserver | null = null;
  private observaTitulo: MutationObserver | null = null;
  private tituloOriginal: string | null = null;
  private tituloPuesto: string | null = null;
  private raiz: HTMLElement | null = null;
  /** La lengua de la página: con ella se reconocen sus fechas y se unen las listas con su «y» (CONJUNCION). */
  lengua: string | undefined;

  get activo(): boolean {
    return this.observador !== null;
  }

  /**
   * Suma un catálogo (el de la web, el de la academia, el del juego…). Las frases que empiezan con un emoji entran también
   * sin él: el juego lo dibuja aparte, como un ícono (games/templo/iconos.tsx), y en la página queda solo lo demás.
   */
  cargar(catalogo: Catalogo, deJuegos = false): void {
    const frases = Object.entries(catalogo).filter(([es, otra]) => es && otra);
    for (const [es, otra] of frases) {
      this.sumar(es, otra);
      if (deJuegos && esNombre(es)) this.palabrasDeJuego.add(es);
    }
    for (const [es, otra] of frases) {
      const a = es.replace(DIBUJO, "");
      const b = otra.replace(DIBUJO, "");
      if (a !== es && b !== otra && b && letrasFijas(a) && !this.exactas.has(a)) this.sumar(a, b);
    }
  }

  private sumar(es: string, otra: string): void {
    this.exactas.set(es, otra);
    if (!/\{\d+\}/.test(es)) return;
    for (const p of piezasDe(es)) if ("texto" in p && tieneLetras(p.texto)) this.fragmentos.add(normalizar(p.texto));
    const id = this.patrones.push({ re: expresionDe(es), traduccion: otra, es, debil: esDebil(es), letras: letrasFijas(es) }) - 1;
    const clave = palabraClave(es);
    if (clave) (this.indice.get(clave) ?? this.indice.set(clave, []).get(clave)!).push(id);
    else this.sinIndice.push(id);
  }

  /** Los textos fijos de la interfaz que se traducen dentro de las zonas de contenido (solo los de 8 letras o más). */
  fijar(claves: Iterable<string>): void {
    for (const c of claves) if (letrasFijas(c) >= 8) this.fijos.add(c);
  }

  /**
   * Traduce un texto suelto (para lo que no está en la página: lienzos, títulos, avisos del navegador).
   * Con `soloLimpio`, una frase con huecos solo vale si lo que cae en cada hueco quedó traducido o no tiene letras.
   * Con `enZona`, como dentro de una zona de contenido (SOLO_FIJOS).
   */
  traducir(texto: string, soloLimpio = false, enZona = false): string {
    const t = this.buscar(texto, soloLimpio, enZona);
    if (t === null) return texto;
    const ini = texto.match(/^\s*/)![0];
    const fin = texto.match(/\s*$/)![0];
    return ini + t + fin;
  }

  /** Una frase con huecos tal como está en el catálogo («Jornada {0}: {1}» → «Day {0}: {1}»), o null si no está. */
  plantilla(es: string): string | null {
    return this.exactas.get(normalizar(es)) ?? null;
  }

  /** (con `hueco`: es lo que cae en un hueco de una frase hecha de varios nodos; ver suelto) */
  private buscar(texto: string, soloLimpio = false, enZona = false, hueco = false): string | null {
    const n = normalizar(texto);
    if (!n || !tieneLetras(n) || (esNombre(n) && !(this.palabrasDeJuego.has(n) && enJuegos()))) return null;
    const e = this.exactas.get(n);
    if (e !== undefined && !/\{\d+\}/.test(n)) return enZona && !this.fijos.has(n) ? null : e;
    const p = (enZona ? null : (fechaDelCodigo(n) ?? this.cita(n))) ?? this.porPatron(n, soloLimpio, true, enZona);
    if (p !== null || enZona) return p;
    // Una lista con « · » armada en el código («Día 140 · Sumo sacerdote · 14 lugares»): pieza por pieza.
    if (hueco) return this.suelto(n);
    return (n.includes(" · ") ? this.porPiezas(n, false) : null) ?? this.conNumero(n);
  }

  /**
   * Un número con su palabra, armados en un solo texto («15 preguntas», «2 escritas»): queda el número y se traduce la
   * palabra, si está sola en el catálogo (el extractor la recoge así; con más de una palabra ya es una frase con hueco).
   * También el total que va junto a un número grande: el «de 87» de «22 de 87».
   */
  private conNumero(n: string): string | null {
    const total = n.match(/^de (\d[\d.,]*)$/);
    if (total) return this.exactas.has("de") ? `${this.exactas.get("de")} ${total[1]}` : null;
    const m = n.match(/^(\d[\d.,]*\s)(\p{Ll}{3,})$/u);
    const e = m ? this.exactas.get(m[2]) : undefined;
    return m && e !== undefined ? m[1] + e : null;
  }

  /**
   * Una cita de la Biblia, o varias («Colosenses 2:7», «Juan 3:16; Romanos 5:8», «Mateo 28 – Marcos 2»): el libro sale
   * del catálogo (están los 66) y los números quedan igual. Así no hace falta apuntar cada cita.
   */
  private cita(n: string): string | null {
    if (!/\p{L} \d.*\d$|\p{L} \d$/u.test(n)) return null;
    const partes = n.split(/(; | – )/).map((c, i) => {
      if (i % 2) return c;
      const m = c.match(CITA) ?? c.match(CAPITULO);
      const libro = m && (m[2].includes(":") || LIBROS.has(m[1])) ? this.exactas.get(m[1]) : undefined;
      return m && libro !== undefined ? `${libro} ${m[2]}` : null;
    });
    return partes.every((c) => c !== null) ? partes.join("") : null;
  }

  /** ¿Se escribe igual en la otra lengua? («8 semanas» y «Romanos 8:28» en portugués): está traducido, aunque no cambie. */
  private esIgual(v: string): boolean {
    const n = normalizar(v);
    return this.exactas.get(n) === n || this.cita(n) === n;
  }

  /** Lo que cae en un hueco: se traduce si está en el catálogo (o si calza limpio con otra frase, o pieza por pieza). */
  private valor(v: string, hondo: boolean): string {
    const n = normalizar(v);
    if (!n || !tieneLetras(n) || esNombre(n)) return v;
    const e = this.exactas.get(n);
    if (e !== undefined && !/\{\d+\}/.test(n)) return e;
    const f = fechaDelCodigo(n) ?? this.cita(n);
    if (f !== null) return f;
    if (!hondo) return this.minuscula(n) ?? v;
    return this.porPatron(n, true, false) ?? this.suelto(n) ?? v;
  }

  /**
   * Un hueco que no está tal cual en el catálogo: un nombre que el código pasó a minúscula para ponerlo en medio de
   * otra frase («¡Terminaron tu obra: casa de piedra!»), con un número o un ícono delante («14 lugares»), o una lista
   * («pan, aceite», «Presenta 5 ofrendas · Enciende el fuego»).
   */
  private suelto(n: string): string | null {
    return this.pieza(n) ?? this.porPiezas(n, true) ?? (CONJUNCION[this.lengua ?? ""] && / y /.test(n) && /^[\p{Ll}\d]/u.test(n) ? this.porPiezas(n, true, true) : null);
  }

  /** Una frase del catálogo escrita con minúscula al principio: su traducción, también con minúscula al principio. */
  private minuscula(n: string): string | null {
    const c = n.charAt(0);
    if (c === c.toUpperCase()) return null; // (ya empieza con mayúscula, o con algo que no es letra)
    const e = this.exactas.get(c.toUpperCase() + n.slice(1));
    if (e === undefined || /\{\d+\}/.test(e)) return null;
    // En alemán, un sustantivo se queda con su mayúscula («Haus aus Stein»); lo que va delante de él, no («goldener Leuchter»).
    if (this.lengua === "de" && !/^\S+ \p{Lu}/u.test(e)) return e;
    return e.charAt(0).toLowerCase() + e.slice(1);
  }

  /** Una pieza de una lista: tal cual, con minúscula al principio, por una frase limpia o con un número o un ícono delante. */
  private pieza(p: string): string | null {
    const e = this.exactas.get(p);
    if (e !== undefined && !/\{\d+\}/.test(p)) return e;
    const r = this.minuscula(p) ?? this.porPatron(p, true, false);
    if (r !== null) return r;
    const m = p.match(/^([^\p{L}«¿¡"“(]*[\s×]+)(\p{L}.*)$/u);
    if (!m) return null;
    const resto = this.exactas.get(m[2]);
    if (resto !== undefined && !/\{\d+\}/.test(m[2])) return m[1] + resto;
    const r2 = this.minuscula(m[2]) ?? this.porPatron(m[2], true, false);
    return r2 === null ? null : m[1] + r2;
  }

  /**
   * Una lista: cada pieza con letras traducida (un nombre queda igual). Si alguna no se puede, nada: mejor la lista
   * entera en español que una mezcla. Con `comas`, también separada por comas (solo en los huecos, donde no es una
   * oración: «Sí, señor» suelto no se parte). Con `conY`, también por « y », si por comas no salió: «una respuesta corta
   * (6 minutos) y un escrito breve». Un título («La fe y las obras») no se parte (ver suelto).
   */
  private porPiezas(n: string, comas: boolean, conY = false): string | null {
    const partes = n.split(conY ? /( · |, | y )/ : comas ? /( · |, )/ : /( · )/);
    if (partes.length < 3 || partes.length > 41) return null;
    let cambio = false;
    for (let k = 0; k < partes.length; k += 2) {
      const p = partes[k].trim();
      if (!tieneLetras(p) || esNombre(p)) continue;
      const r = this.pieza(p);
      if (r === null) {
        if (pareceNombre(p)) continue;
        return null;
      }
      if (r !== p) cambio = true;
      partes[k] = r;
    }
    if (conY) for (let k = 1; k < partes.length; k += 2) if (partes[k] === " y ") partes[k] = ` ${CONJUNCION[this.lengua ?? ""]} `;
    return cambio ? partes.join("") : null;
  }

  /**
   * La frase con huecos que calza con el texto. Se prueban de la más precisa a la más general («Llevas {0} de 100 puntos»
   * antes que «Llevas {0} de {1}») y se prefiere una «limpia», donde cada hueco quedó traducido o es un número o un nombre
   * («Página {0}» con «3»); si solo hay sucias («Página {0}» con «no encontrada — …»), se usa la
   * primera, salvo con `soloLimpio` y salvo que la frase sea débil («{0} de {1}», «En {0}»: ver esDebil).
   */
  private porPatron(n: string, soloLimpio = false, hondo = true, enZona = false): string | null {
    if (!this.patrones.length) return null;
    let sucia: string | null = null;
    const probar = (id: number): string | null => {
      const p = this.patrones[id];
      if (enZona && !this.fijos.has(p.es)) return null;
      const m = n.match(p.re);
      if (!m) return null;
      const crudos = m.slice(1);
      // (en una zona de contenido, lo que cae en los huecos es contenido de la lección: queda como está)
      if (enZona) return rellenar(p.traduccion, crudos);
      const puestos = crudos.map((v) => this.valor(v, hondo));
      const frase = rellenar(p.traduccion, puestos);
      const limpia = crudos.every((v, k) => puestos[k] !== v || !tieneLetras(v) || esNombre(normalizar(v)) || pareceFecha(v, this.lengua) || this.esIgual(v));
      if (limpia) return frase;
      // Sucia solo vale si lo que queda en español parece un nombre o un dato («Hola, {0}» con «Luis Rodríguez»).
      // Con una frase del contenido en un hueco («Responder {0}» con «a tiempo»), o con una débil, saldría una
      // mezcla («Reply to a tiempo», «…en tres days», «of» en medio de la oración): mejor dejarla entera en español.
      // (lo que va entre comillas es el título de algo: «¿Borrar «Clase de repaso»?»)
      const nombres = crudos.every((v, k) => puestos[k] !== v || !tieneLetras(v) || pareceNombres(v) || pareceFecha(v, this.lengua) || p.es.includes(`«{${k}}»`));
      if (!p.debil && nombres) sucia ??= frase;
      return null;
    };
    // (el texto trae al menos las letras fijas de la frase: con menos no puede calzar y no se prueba)
    const largo = n.length;
    const candidatas = new Set<number>();
    for (const w of palabrasDe(n)) for (const id of this.indice.get(w) ?? []) if (this.patrones[id].letras <= largo) candidatas.add(id);
    for (const id of [...candidatas].sort((a, b) => this.patrones[b].letras - this.patrones[a].letras || a - b)) {
      const r = probar(id);
      if (r !== null) return r;
    }
    for (const id of this.sinIndice) {
      const r = probar(id);
      if (r !== null) return r;
    }
    return soloLimpio ? null : sucia;
  }

  // ───────────────────────────── la página ─────────────────────────────

  /** Empieza a traducir la página y todo lo que aparezca después. */
  activar(raiz: HTMLElement = document.body): void {
    this.raiz = raiz;
    this.recorrer(raiz);
    this.observador = new MutationObserver((registros) => this.alCambiar(registros));
    this.observador.observe(raiz, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
    this.traducirTitulo();
    const titulo = document.querySelector("title");
    if (titulo) {
      this.observaTitulo = new MutationObserver(() => this.traducirTitulo());
      this.observaTitulo.observe(titulo, { childList: true, characterData: true, subtree: true });
    }
  }

  /** Vuelve a pasar por toda la página (por ejemplo, después de sumar un catálogo). */
  repasar(): void {
    if (!this.raiz) return;
    this.recorrer(this.raiz);
    this.observador?.takeRecords();
    this.traducirTitulo(true);
  }

  /** Deja la página como estaba (en español) y olvida los catálogos. */
  desactivar(): void {
    this.observador?.disconnect();
    this.observaTitulo?.disconnect();
    this.observador = null;
    this.observaTitulo = null;
    const raiz = this.raiz ?? document.body;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n: Node | null = w.currentNode; n; n = w.nextNode()) {
      if (n.nodeType === Node.TEXT_NODE) {
        const t = n as Text;
        const p = this.puesto.get(t);
        if (p !== undefined && t.nodeValue === p) t.nodeValue = this.original.get(t) ?? t.nodeValue;
      } else {
        const el = n as Element;
        const orig = this.atribOriginal.get(el);
        const puesto = this.atribPuesto.get(el);
        if (orig && puesto) for (const [a, v] of orig) if (el.getAttribute(a) === puesto.get(a)) el.setAttribute(a, v);
      }
    }
    if (this.tituloOriginal !== null && document.title === this.tituloPuesto) document.title = this.tituloOriginal;
    this.original = new WeakMap();
    this.puesto = new WeakMap();
    this.atribOriginal = new WeakMap();
    this.atribPuesto = new WeakMap();
    this.exactas.clear();
    this.patrones = [];
    this.indice.clear();
    this.sinIndice = [];
    this.fragmentos.clear();
    this.tituloOriginal = this.tituloPuesto = null;
  }

  /** (con `otraVez`, aunque ya se haya puesto: al sumar un catálogo, el título puede haber quedado a medias) */
  private traducirTitulo(otraVez = false): void {
    const actual = document.title;
    if (actual === this.tituloPuesto && !otraVez) return;
    if (actual !== this.tituloPuesto || this.tituloOriginal === null) this.tituloOriginal = actual;
    const t = this.traducirPorPartes(this.tituloOriginal);
    this.tituloPuesto = t;
    if (t !== actual) document.title = t;
  }

  /**
   * Un título entero o, si no está así en el catálogo, cada parte entre « — », « · », « | » o « - »
   * («Crear cuenta — Avivando el Fuego» → «Create account — Avivando el Fuego»).
   */
  traducirPorPartes(titulo: string): string {
    const partes = titulo.split(/(\s+[—–·|-]\s+)/);
    const entero = this.exactas.get(normalizar(titulo));
    // (si lo que nombra la página está tal cual en el catálogo, por partes: «Recursos de estudio · Academia Avivando el
    // Fuego» calzaba entero con «{0} de {1}» y salía «Resources of study»)
    const primera = partes.length >= 3 ? this.exactas.get(normalizar(partes[0])) : undefined;
    if (entero === undefined && primera === undefined) {
      const conPlantilla = this.traducir(titulo, true);
      if (conPlantilla !== titulo) return conPlantilla;
    }
    if (entero === undefined && partes.length >= 3) {
      const porPartes = partes.map((p, k) => (k % 2 ? p : this.traducir(p))).join("");
      if (porPartes !== titulo) return porPartes;
    }
    return this.traducir(titulo);
  }

  private alCambiar(registros: MutationRecord[]): void {
    const padres = new Set<Element>();
    const conAtributos = new Set<Element>();
    for (const r of registros) {
      if (r.type === "characterData") {
        const t = r.target as Text;
        if (this.puesto.get(t) === t.nodeValue) continue;
        if (t.parentElement) padres.add(t.parentElement);
      } else if (r.type === "childList") {
        if (r.target.nodeType === Node.ELEMENT_NODE) padres.add(r.target as Element);
        r.addedNodes.forEach((n) => this.recoger(n, padres, conAtributos));
      } else if (r.type === "attributes") {
        const el = r.target as Element;
        const a = r.attributeName!;
        if (this.atribPuesto.get(el)?.get(a) !== el.getAttribute(a)) conAtributos.add(el);
      }
    }
    padres.forEach((p) => this.procesarPadre(p));
    conAtributos.forEach((e) => this.procesarAtributos(e));
    // Lo que acabamos de cambiar nosotros no hay que volver a mirarlo.
    this.observador?.takeRecords();
  }

  private recoger(n: Node, padres: Set<Element>, conAtributos: Set<Element>): void {
    if (n.nodeType === Node.TEXT_NODE) {
      if (n.parentElement) padres.add(n.parentElement);
      return;
    }
    if (n.nodeType !== Node.ELEMENT_NODE) return;
    const el = n as Element;
    if (el.closest(NO_TRADUCIR)) return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
      acceptNode: (x) => {
        if (x.nodeType !== Node.ELEMENT_NODE) return NodeFilter.FILTER_ACCEPT;
        const e = x as Element;
        if (e.matches(NO_TRADUCIR)) return NodeFilter.FILTER_REJECT;
        // Lo de adentro de un textarea es lo que escribe la persona: solo su placeholder.
        if (e.tagName === "TEXTAREA") {
          conAtributos.add(e);
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    for (let x: Node | null = w.currentNode; x; x = w.nextNode()) {
      if (x.nodeType === Node.TEXT_NODE) {
        if (x.parentElement) padres.add(x.parentElement);
      } else if (ATRIBUTOS.some((a) => (x as Element).hasAttribute(a))) conAtributos.add(x as Element);
    }
  }

  private recorrer(raiz: Element): void {
    const padres = new Set<Element>();
    const conAtributos = new Set<Element>();
    this.recoger(raiz, padres, conAtributos);
    padres.forEach((p) => this.procesarPadre(p));
    conAtributos.forEach((e) => this.procesarAtributos(e));
  }

  /** El texto en español de un nodo: el guardado si el que se ve es el nuestro; si no, el que se ve. */
  private originalDe(t: Text): string {
    const v = t.nodeValue ?? "";
    const p = this.puesto.get(t);
    if (p !== undefined && v === p) return this.original.get(t) ?? v;
    this.puesto.delete(t);
    this.original.delete(t);
    return v;
  }

  private poner(t: Text, orig: string, valor: string): void {
    if (t.nodeValue !== valor) t.nodeValue = valor;
    if (valor === orig) {
      this.puesto.delete(t);
      this.original.delete(t);
    } else {
      this.original.set(t, orig);
      this.puesto.set(t, valor);
    }
  }

  /** ¿Está en una zona de contenido (SOLO_FIJOS) y no en un elemento marcado data-fijo dentro de ella? */
  private enZona(el: Element): boolean {
    const zona = el.closest(SOLO_FIJOS);
    if (!zona) return false;
    const fijo = el.closest(FIJO);
    return !(fijo && zona.contains(fijo));
  }

  private procesarPadre(el: Element): void {
    if (!el.isConnected || el.tagName === "TEXTAREA" || el.closest(NO_TRADUCIR)) return;
    const zona = this.enZona(el);
    if (this.segmento(el, zona)) return;
    el.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) this.procesarNodo(n as Text, zona);
    });
  }

  private procesarNodo(t: Text, zona = false, hueco = false): void {
    const orig = this.originalDe(t);
    const tr = this.buscar(orig, false, zona, hueco);
    if (tr === null) {
      if (t.nodeValue !== orig) this.poner(t, orig, orig);
      return;
    }
    this.poner(t, orig, orig.match(/^\s*/)![0] + tr + orig.match(/\s*$/)![0]);
  }

  /**
   * Una frase hecha de varios nodos: «Tienes » «3» « materias». Si su patrón está en el catálogo, reparte la
   * traducción entre los mismos nodos (los huecos no se mueven). Da false si no aplica.
   */
  private segmento(el: Element, zona = false): boolean {
    if (el.childNodes.length < 2 || !this.fragmentos.size) return false;
    type Hijo = { n: ChildNode; parte: ParteDePatron; orig: string };
    const hijos: Hijo[] = [];
    for (const n of Array.from(el.childNodes)) {
      if (n.nodeType === Node.TEXT_NODE) {
        const orig = this.originalDe(n as Text);
        if (!orig.trim()) continue;
        // (un pedazo que es solo un signo, como el «)» final de «(de {2} a {3})», es parte de la frase, no un hueco)
        const fijo = this.fragmentos.has(normalizar(orig)) || !/[\p{L}\p{N}]/u.test(orig);
        hijos.push({ n, parte: fijo ? orig : null, orig });
      } else if (n.nodeType === Node.ELEMENT_NODE) hijos.push({ n, parte: false, orig: "" });
    }
    const clave = patronDe(hijos.map((h) => h.parte));
    if (!clave || (zona && !this.fijos.has(clave))) return false;
    const trad = this.exactas.get(clave);
    if (trad === undefined) return false;

    let a = 0;
    let b = hijos.length - 1;
    while (hijos[a].parte === false) a++;
    while (hijos[b].parte === false) b--;
    const medio = hijos.slice(a, b + 1);
    const huecos = medio.filter((h) => typeof h.parte !== "string");
    const tramos: Hijo[][] = [[]];
    for (const h of medio) {
      if (typeof h.parte === "string") tramos[tramos.length - 1].push(h);
      else tramos.push([]);
    }
    const piezas = piezasDe(trad);
    const textos = piezas.flatMap((p) => ("texto" in p ? [p.texto] : []));
    const orden = piezas.flatMap((p) => ("hueco" in p ? [p.hueco] : []));
    const primero = medio[0].n;
    const ultimo = medio[medio.length - 1].n;
    const bordes = (h: Hijo, valor: string) => {
      let v = valor;
      if (h.n === primero) v = h.orig.match(/^\s*/)![0] + v.replace(/^\s+/, "");
      if (h.n === ultimo) v = v.replace(/\s+$/, "") + h.orig.match(/\s*$/)![0];
      return v;
    };

    const enOrden = orden.length === huecos.length && orden.every((x, k) => x === k);
    if (enOrden && textos.every((t, k) => !t.trim() || tramos[k].length > 0)) {
      tramos.forEach((tramo, k) => tramo.forEach((h, j) => this.poner(h.n as Text, h.orig, bordes(h, j === 0 ? textos[k] : ""))));
      for (const h of huecos) if (h.parte === null) this.procesarNodo(h.n as Text, zona, true);
      return true;
    }
    // Otro orden (o un texto sin nodo donde ponerlo): si los huecos son textos, la frase entera va en el primero.
    if (huecos.every((h) => h.parte === null)) {
      const frase = rellenar(trad, huecos.map((h) => (zona ? h.orig : this.valor(h.orig, true))));
      medio.forEach((h, j) => this.poner(h.n as Text, h.orig, bordes(h, j === 0 ? frase : "")));
      return true;
    }
    return false;
  }

  private procesarAtributos(el: Element): void {
    if (!el.isConnected || el.closest(NO_TRADUCIR)) return;
    const zona = this.enZona(el);
    for (const a of ATRIBUTOS) {
      const v = el.getAttribute(a);
      if (v === null) continue;
      const puestos = this.atribPuesto.get(el);
      const orig = puestos?.get(a) === v ? this.atribOriginal.get(el)!.get(a)! : v;
      const t = this.buscar(orig, false, zona);
      const nuevo = t === null ? orig : t;
      if (nuevo !== v) el.setAttribute(a, nuevo);
      if (nuevo === orig) {
        puestos?.delete(a);
        this.atribOriginal.get(el)?.delete(a);
      } else {
        (this.atribOriginal.get(el) ?? this.atribOriginal.set(el, new Map()).get(el)!).set(a, orig);
        (this.atribPuesto.get(el) ?? this.atribPuesto.set(el, new Map()).get(el)!).set(a, nuevo);
      }
    }
  }
}

export const traductor = new Traductor();
