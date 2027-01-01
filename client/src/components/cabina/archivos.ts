/**
 * Abrir un guion que ya está escrito: Word (.docx), PDF, texto, LibreOffice (.odt) y RTF, o lo que se pega con su formato. Se lee
 * en el mismo aparato, no se sube a ninguna parte. De cada archivo queda el texto, sus títulos como partes, sus listas y lo
 * resaltado; lo que iba en negrita dentro de un párrafo queda con marcador amarillo.
 */
import { limpiarTexto, ponerEnOrden, type Marca, type Tinte } from "@shared/cabina-guion";

export type Leido = { titulo: string; texto: string; marcas: Marca[] };
/** Un archivo que no se puede abrir, con lo que hay que hacer. */
export class NoSePuede extends Error {}

type Trozo = { t: string; negrita?: boolean; tinte?: Tinte };
type Parrafo = { trozos: Trozo[]; parte?: boolean; seña?: string };

const TAMANO_MAXIMO = 25 * 1024 * 1024;

// ---------------------------------------------------------------- de párrafos a guion

const largoDe = (p: Parrafo) => p.trozos.reduce((n, z) => n + z.t.trim().length, 0);
export function armar(parrafos: Parrafo[]): Omit<Leido, "titulo"> {
  const total = parrafos.reduce((n, p) => n + largoDe(p), 0);
  const negrita = parrafos.reduce((n, p) => n + p.trozos.reduce((k, z) => k + (z.negrita ? z.t.trim().length : 0), 0), 0);
  const destaca = negrita > 0 && negrita < total * 0.4; // (si casi todo va en negrita, no destaca nada)
  let texto = "", vacios = 1;
  const marcas: Marca[] = [];
  for (const p of parrafos) {
    const trozos = p.trozos.map((z) => ({ ...z, t: limpiarTexto(z.t) }));
    const todo = trozos.map((z) => z.t).join("");
    if (!todo.trim()) {
      if (vacios++ < 1) texto += "\n";
      continue;
    }
    vacios = 0;
    const d = texto.length, sueltas = trozos.filter((z) => z.t.trim());
    const parte = !p.seña && (p.parte || (destaca && sueltas.every((z) => z.negrita) && todo.trim().length <= 80 && !/[.,;:!?…]\s*$/.test(todo)));
    if (p.seña) texto += `${p.seña} `;
    for (const z of trozos) {
      const ini = texto.length;
      texto += z.t;
      const c = z.tinte ?? (destaca && z.negrita && !parte ? "amarillo" : null);
      const previa = marcas.at(-1);
      if (!c || !z.t.trim()) continue;
      if (previa?.c === c && previa.h === ini) previa.h = texto.length;
      else marcas.push({ d: ini, h: texto.length, c });
    }
    if (parte) marcas.push({ d, h: texto.length, c: "parte" });
    texto = `${texto.trimEnd()}\n`;
  }
  texto = texto.trimEnd();
  return { texto, marcas: ponerEnOrden(texto, marcas) };
}

// ---------------------------------------------------------------- los archivos que por dentro son un .zip

/** Saca de un .zip los archivos que se pidan. */
async function deZip(datos: ArrayBuffer, nombres: string[]): Promise<Record<string, string>> {
  const v = new DataView(datos), u8 = new Uint8Array(datos), out: Record<string, string> = {};
  let fin = datos.byteLength - 22;
  while (fin >= 0 && v.getUint32(fin, true) !== 0x06054b50) fin--;
  if (fin < 0) throw new NoSePuede("El archivo está dañado o incompleto. Prueba con otra copia.");
  let p = v.getUint32(fin + 16, true);
  for (let i = v.getUint16(fin + 10, true); i > 0 && v.getUint32(p, true) === 0x02014b50; i--) {
    const metodo = v.getUint16(p + 10, true), largo = v.getUint32(p + 20, true), n = v.getUint16(p + 28, true), donde = v.getUint32(p + 42, true);
    const nombre = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + n));
    p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    if (!nombres.includes(nombre)) continue;
    const desde = donde + 30 + v.getUint16(donde + 26, true) + v.getUint16(donde + 28, true);
    const crudo = u8.slice(desde, desde + largo);
    if (metodo === 0) out[nombre] = new TextDecoder().decode(crudo);
    else {
      if (typeof DecompressionStream === "undefined") throw new NoSePuede("Este teléfono es muy viejo para abrir el archivo. Copia el texto y pégalo.");
      out[nombre] = await new Response(new Blob([crudo]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
    }
  }
  return out;
}

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const enLetras = (s: string) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (todo, e: string) => (e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : (ENTIDADES[e] ?? todo)));
type Pieza = { n: string; abre: boolean; cierra: boolean; a: (nombre: string) => string | undefined; t?: string };
function* piezasDe(xml: string): Generator<Pieza> {
  for (const m of xml.matchAll(/<(\/?)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g)) {
    if (m[5] !== undefined) yield { n: "", abre: false, cierra: false, a: () => undefined, t: enLetras(m[5]) };
    else yield { n: m[2], abre: !m[1], cierra: !!m[1] || !!m[4], a: (x) => new RegExp(`(?:^|\\s)${x}\\s*=\\s*["']([^"']*)["']`).exec(m[3])?.[1] };
  }
}

const esTitulo = (nombre = "") => /^(?:heading|t[ií]tulo|title|subt[ií]tulo|subtitle|encabezado)\b/i.test(nombre);
const TINTE_DE_WORD: Record<string, Tinte> = { yellow: "amarillo", darkYellow: "amarillo", green: "verde", brightGreen: "verde", darkGreen: "verde", cyan: "verde", turquoise: "verde", magenta: "rosa", red: "rosa", pink: "rosa", darkMagenta: "rosa" };
const encendido = (v?: string) => v === undefined || !/^(?:0|false|none|off)$/.test(v);

export function deWord(documento: string, estilos = "", numeros = ""): Parrafo[] {
  const nombre = new Map<string, string>(), listaDeEstilo = new Map<string, string>();
  let id = "";
  for (const z of piezasDe(estilos)) {
    if (z.n === "w:style" && z.abre) id = z.a("w:styleId") ?? "";
    else if (z.n === "w:name" && z.abre) nombre.set(id, z.a("w:val") ?? "");
    else if (z.n === "w:numId" && z.abre) listaDeEstilo.set(id, z.a("w:val") ?? "");
  }
  const formato = new Map<string, string>(), abstracto = new Map<string, string>();
  let abs = "", nivel = "", num = "";
  for (const z of piezasDe(numeros)) {
    if (!z.abre) continue;
    if (z.n === "w:abstractNum") abs = z.a("w:abstractNumId") ?? "";
    else if (z.n === "w:lvl") nivel = z.a("w:ilvl") ?? "0";
    else if (z.n === "w:numFmt") formato.set(`${abs}|${nivel}`, z.a("w:val") ?? "");
    else if (z.n === "w:num") num = z.a("w:numId") ?? "";
    else if (z.n === "w:abstractNumId") abstracto.set(num, z.a("w:val") ?? "");
  }
  const out: Parrafo[] = [], pila: (Parrafo & { estilo: string; lista: string; nivel: string })[] = [], cuenta = new Map<string, number>();
  let run: Omit<Trozo, "t"> = {}, enTexto = false, enParrafo = false, oculto = false, salta = 0;
  for (const z of piezasDe(documento)) {
    // (Word guarda dos veces lo que va en un cuadro de texto: la segunda es para versiones viejas)
    if (z.n === "mc:Fallback") salta += z.abre && !z.cierra ? 1 : z.abre ? 0 : -1;
    if (salta) continue;
    const p = pila.at(-1);
    if (z.t !== undefined) {
      if (enTexto && p && !oculto) p.trozos.push({ ...run, t: z.t });
    } else if (z.n === "w:p") {
      if (z.abre && !z.cierra) pila.push({ trozos: [], estilo: "", lista: "", nivel: "0" });
      else if (z.abre) out.push({ trozos: [] });
      else if (p) {
        pila.pop();
        const estilo = nombre.get(p.estilo) ?? p.estilo, lista = p.lista || listaDeEstilo.get(p.estilo) || "";
        const clase = lista && lista !== "0" ? formato.get(`${abstracto.get(lista)}|${p.nivel}`) : undefined;
        let seña: string | undefined;
        if (clase && clase !== "none") {
          const clave = `${lista}|${p.nivel}`, van = largoDe(p) ? (cuenta.get(clave) ?? 0) + 1 : 0;
          if (van) cuenta.set(clave, van);
          seña = clase === "bullet" ? "-" : `${van}.`;
        }
        const parte = esTitulo(estilo);
        out.push({ trozos: p.trozos, ...(parte ? { parte } : seña ? { seña } : {}) });
      }
    } else if (z.n === "w:pPr") enParrafo = z.abre && !z.cierra;
    else if (z.n === "w:r" && z.abre) {
      run = {};
      oculto = false;
    } else if (z.n === "w:t") enTexto = z.abre && !z.cierra;
    else if (!z.abre || !p) continue;
    else if (z.n === "w:pStyle") p.estilo = z.a("w:val") ?? "";
    else if (z.n === "w:numId" && enParrafo) p.lista = z.a("w:val") ?? "";
    else if (z.n === "w:ilvl" && enParrafo) p.nivel = z.a("w:val") ?? "0";
    else if (enParrafo) continue;
    else if (z.n === "w:b") run.negrita = encendido(z.a("w:val"));
    else if (z.n === "w:highlight") run.tinte = TINTE_DE_WORD[z.a("w:val") ?? ""];
    else if (z.n === "w:vanish") oculto = encendido(z.a("w:val"));
    else if (z.n === "w:tab") p.trozos.push({ t: " " });
    else if (z.n === "w:br" || z.n === "w:cr") p.trozos.push({ t: z.a("w:type") === "page" ? "" : "\n" });
    else if (z.n === "w:noBreakHyphen") p.trozos.push({ t: "-" });
  }
  return out;
}

export function deLibreOffice(contenido: string): Parrafo[] {
  const out: Parrafo[] = [];
  let p: Parrafo | null = null, listas = 0, enNota = 0;
  for (const z of piezasDe(contenido)) {
    if (z.n === "text:note" || z.n === "office:annotation") enNota += z.cierra && z.abre ? 0 : z.abre ? 1 : -1;
    if (enNota) continue;
    if (z.t !== undefined) p?.trozos.push({ t: z.t });
    else if (z.n === "text:list") listas += z.cierra && z.abre ? 0 : z.abre ? 1 : -1;
    else if (z.n === "text:p" || z.n === "text:h") {
      if (z.abre) p = { trozos: [], ...(z.n === "text:h" ? { parte: true } : listas ? { seña: "-" } : {}) };
      if (z.cierra && p) {
        out.push(p);
        p = null;
      }
    } else if (z.abre && p && (z.n === "text:tab" || z.n === "text:s")) p.trozos.push({ t: " " });
    else if (z.abre && p && z.n === "text:line-break") p.trozos.push({ t: "\n" });
  }
  return out;
}

// ---------------------------------------------------------------- RTF, texto y HTML

/** Las letras de Windows que no son las de siempre (0x80–0x9f). */
const enWindows = (n: number) => new TextDecoder("windows-1252").decode(new Uint8Array([n]));
export function deRtf(rtf: string): Parrafo[] {
  const out: Parrafo[] = [{ trozos: [] }];
  const pila: { negrita: boolean; fuera: boolean; uc: number }[] = [{ negrita: false, fuera: false, uc: 1 }];
  let salta = 0;
  const poner = (t: string) => {
    const e = pila.at(-1)!;
    if (e.fuera) return;
    const { trozos } = out.at(-1)!, u = trozos.at(-1);
    if (u && !!u.negrita === e.negrita) u.t += t;
    else trozos.push({ t, ...(e.negrita ? { negrita: true } : {}) });
  };
  for (const m of rtf.matchAll(/\\'([\da-f]{2})|\\([a-z]+)(-?\d+)? ?|\\([^a-z])|([{}])|([^\\{}\r\n]+)/gi)) {
    const e = pila.at(-1)!;
    if (m[5] === "{") pila.push({ ...e });
    else if (m[5] === "}") pila.length > 1 && pila.pop();
    else if (m[4] === "*" || /^(?:fonttbl|colortbl|stylesheet|info|pict|header|footer|footnote|generator|listtable|listoverridetable|themedata|datastore|object)$/.test(m[2] ?? "")) e.fuera = true;
    else if (m[1]) salta ? salta-- : poner(enWindows(parseInt(m[1], 16)));
    else if (m[2] === "u") {
      poner(String.fromCharCode((Number(m[3]) + 65536) % 65536));
      salta = e.uc;
    } else if (m[2] === "uc") e.uc = Number(m[3]);
    else if (m[2] === "b") e.negrita = m[3] !== "0";
    else if (m[2] === "plain") e.negrita = false;
    else if (m[2] === "par" || m[2] === "sect" || m[2] === "row") !e.fuera && out.push({ trozos: [] });
    else if (m[2] === "line") poner("\n");
    else if (m[2] === "tab" || m[2] === "cell") poner(" ");
    else if (m[2]) poner({ bullet: "•", endash: "–", emdash: "—", lquote: "‘", rquote: "’", ldblquote: "“", rdblquote: "”" }[m[2]] ?? "");
    else if (m[4]) poner(m[4] === "~" ? " " : /[\\{}_-]/.test(m[4]) ? (m[4] === "-" ? "" : m[4] === "_" ? "-" : m[4]) : "");
    else if (m[6]) {
      const t = m[6].slice(salta);
      salta = Math.max(0, salta - m[6].length);
      if (t) poner(t);
    }
  }
  return out;
}

export function deTexto(datos: ArrayBuffer): string {
  const u8 = new Uint8Array(datos);
  if (u8[0] === 0xff && u8[1] === 0xfe) return new TextDecoder("utf-16le").decode(datos);
  if (u8[0] === 0xfe && u8[1] === 0xff) return new TextDecoder("utf-16be").decode(datos);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(datos);
  } catch {
    return new TextDecoder("windows-1252").decode(datos);
  }
}

const BLOQUES = /^(?:P|DIV|LI|H[1-6]|BLOCKQUOTE|TR|PRE|SECTION|ARTICLE|UL|OL|TABLE|HEADER|FOOTER|MAIN|DT|DD)$/;
/** Lo que se pega desde Word, Google Docs o una página, con sus títulos, sus listas y lo resaltado. */
export function deHtml(html: string): Parrafo[] {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,head,meta,title,template,noscript").forEach((x) => x.remove());
  const out: Parrafo[] = [{ trozos: [] }];
  const nuevo = (con: Partial<Parrafo> = {}) => (out.at(-1)!.trozos.some((z) => z.t.trim()) ? out.push({ trozos: [], ...con }) : Object.assign(out.at(-1)!, { parte: undefined, seña: undefined }, con));
  const andar = (nodo: Node, estilo: Omit<Trozo, "t">) => {
    if (nodo.nodeType === Node.TEXT_NODE) {
      const t = (nodo.textContent ?? "").replace(/\s+/g, " ");
      if (t && (t !== " " || out.at(-1)!.trozos.length)) out.at(-1)!.trozos.push({ ...estilo, t });
      return;
    }
    if (!(nodo instanceof Element)) return;
    if (nodo.tagName === "BR") return void nuevo();
    const s = (nodo as HTMLElement).style, bloque = BLOQUES.test(nodo.tagName);
    const suyo = { ...estilo };
    if (/^(?:B|STRONG)$/.test(nodo.tagName)) suyo.negrita = s?.fontWeight !== "normal";
    if (s?.fontWeight) suyo.negrita = s.fontWeight === "bold" || Number(s.fontWeight) >= 600;
    if (nodo.tagName === "MARK") suyo.tinte = "amarillo";
    if (bloque) {
      const lista = nodo.tagName === "LI" ? nodo.closest("ol,ul") : null;
      const parte = /^H[1-4]$/.test(nodo.tagName);
      nuevo({ ...(parte ? { parte } : {}), ...(nodo.tagName === "LI" ? { seña: lista?.tagName === "OL" ? `${[...lista.children].indexOf(nodo) + 1}.` : "-" } : {}) });
    }
    nodo.childNodes.forEach((x) => andar(x, bloque && /^H[1-6]$/.test(nodo.tagName) ? { ...suyo, negrita: false } : suyo));
    if (bloque) nuevo();
  };
  andar(doc.body, {});
  return out;
}

// ---------------------------------------------------------------- PDF

type Linea = { t: string; x: number; y: number; alto: number; ancho: number };
/** Junta los renglones del papel en párrafos: el que no termina y sigue pegado es el mismo. */
export function deLineas(paginas: Linea[][]): Parrafo[] {
  const altos = paginas.flat().map((l) => l.alto).sort((a, b) => a - b), normal = altos[altos.length >> 1] || 10;
  const anchas = paginas.flat().map((l) => l.x + l.ancho).sort((a, b) => a - b), borde = anchas[Math.floor(anchas.length * 0.9)] ?? 0;
  const out: Parrafo[] = [];
  for (const lineas of paginas) {
    let previa: Linea | null = null;
    for (const l of lineas) {
      const t = l.t.trim().replace(/^[\uf000-\uf0ff·]\s*/, "• "); // (las viñetas de Word salen con la letra de símbolos)
      if (!t || /^(?:p[áa]g(?:ina|\.)?\s*)?\d{1,4}(?:\s*(?:\/|de)\s*\d{1,4})?$/i.test(t)) continue;
      const grande = l.alto > normal * 1.25;
      const pegada = previa && previa.y - l.y < Math.max(previa.alto, l.alto) * 1.75 && Math.abs(previa.alto - l.alto) < normal * 0.2;
      const sigue = pegada && !grande && !/^(?:[-•*▪●○]|\d{1,2}[.)])\s/.test(t) && (previa!.x + previa!.ancho > borde * 0.86 || /^\p{Ll}/u.test(t)) && !(/[.!?…:]["»”)]?$/.test(previa!.t.trim()) && previa!.x + previa!.ancho < borde * 0.8);
      const u = out.at(-1);
      if (sigue && u) {
        const anterior = u.trozos.map((z) => z.t).join("");
        u.trozos = [{ t: /\p{L}-$/u.test(anterior) && /^\p{Ll}/u.test(t) ? anterior.slice(0, -1) + t : `${anterior} ${t}` }];
      } else {
        if (previa && !pegada && !grande) out.push({ trozos: [] });
        out.push({ trozos: [{ t }], ...(grande && t.length <= 90 ? { parte: true } : {}) });
      }
      previa = l;
    }
  }
  return out;
}
async function dePdf(datos: ArrayBuffer): Promise<Parrafo[]> {
  const [pdfjs, { default: workerUrl }] = await Promise.all([import("pdfjs-dist/legacy/build/pdf.mjs"), import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url")]);
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const tarea = pdfjs.getDocument({ data: new Uint8Array(datos) });
  try {
    const doc = await tarea.promise, paginas: Linea[][] = [];
    for (let n = 1; n <= Math.min(doc.numPages, 200); n++) {
      const { items } = await (await doc.getPage(n)).getTextContent(), lineas: Linea[] = [];
      for (const i of items as { str: string; transform: number[]; width: number; height: number }[]) {
        if (!i.str) continue;
        const [x, y] = [i.transform[4], i.transform[5]], alto = i.height || Math.abs(i.transform[3]), u = lineas.at(-1);
        if (u && Math.abs(u.y - y) < Math.max(u.alto, alto) * 0.5) {
          const hueco = x - (u.x + u.ancho);
          u.t += (hueco > alto * 0.15 && !/\s$/.test(u.t) && !/^\s/.test(i.str) ? " " : "") + i.str;
          u.ancho = x + i.width - u.x;
          u.alto = Math.max(u.alto, alto);
        } else if (i.str.trim()) lineas.push({ t: i.str, x, y, alto, ancho: i.width });
      }
      paginas.push(lineas);
    }
    return deLineas(paginas);
  } catch (err) {
    if ((err as Error)?.name === "PasswordException") throw new NoSePuede("Ese PDF tiene contraseña. Ábrelo, guarda una copia sin contraseña y prueba otra vez.");
    throw err;
  } finally {
    void tarea.destroy();
  }
}

// ---------------------------------------------------------------- abrir

const DE_OTRA_FORMA: [RegExp, string][] = [
  [/\.doc$/i, "Ese es un Word de los viejos (.doc). Ábrelo en Word y guárdalo como .docx, o copia el texto y pégalo."],
  [/\.pages$/i, "Ese archivo es de Pages. En Pages toca Compartir, Exportar y elige Word; después ábrelo aquí."],
  [/\.(?:gdoc|gslides)$/i, "Ese es un enlace de Google. En Documentos de Google toca los tres puntos, Compartir y exportar, Guardar como, y elige Word."],
  [/\.(?:jpe?g|png|heic|webp|gif)$/i, "Eso es una foto y de ahí no puedo sacar el texto. Cópialo y pégalo."],
  [/\.(?:pptx?|xlsx?|mp3|m4a|mp4)$/i, "De ese archivo no puedo sacar un guion. Sirven Word, PDF y texto."],
];

export async function leerArchivo(f: File): Promise<Leido> {
  const nombre = f.name || "", otro = DE_OTRA_FORMA.find(([re]) => re.test(nombre));
  if (otro) throw new NoSePuede(otro[1]);
  if (f.size > TAMANO_MAXIMO) throw new NoSePuede("El archivo es muy grande. Guarda solo el texto y prueba otra vez.");
  const datos = await f.arrayBuffer(), ini = new Uint8Array(datos.slice(0, 5)), firma = String.fromCharCode(...ini);
  let parrafos: Parrafo[];
  if (firma.startsWith("PK")) {
    const z = await deZip(datos, ["word/document.xml", "word/styles.xml", "word/numbering.xml", "content.xml"]);
    if (z["word/document.xml"]) parrafos = deWord(z["word/document.xml"], z["word/styles.xml"], z["word/numbering.xml"]);
    else if (z["content.xml"]) parrafos = deLibreOffice(z["content.xml"]);
    else throw new NoSePuede("De ese archivo no puedo sacar un guion. Sirven Word, PDF y texto.");
  } else if (firma === "%PDF-") {
    parrafos = await dePdf(datos);
    if (!parrafos.some((p) => largoDe(p))) throw new NoSePuede("Ese PDF es una foto de las páginas: no trae texto. Copia el texto de otro lado y pégalo.");
  } else if (firma === "{\\rtf") parrafos = deRtf(new TextDecoder("latin1").decode(datos));
  else if (ini[0] === 0xd0 && ini[1] === 0xcf) throw new NoSePuede(DE_OTRA_FORMA[0][1]);
  else if (ini.includes(0) && !(ini[0] === 0xff || ini[0] === 0xfe)) throw new NoSePuede("De ese archivo no puedo sacar un guion. Sirven Word, PDF y texto.");
  else {
    const t = deTexto(datos);
    parrafos = /\.html?$/i.test(nombre) || /^\s*<(?:!doctype|html)/i.test(t) ? deHtml(t) : limpiarTexto(t).split("\n").map((l) => ({ trozos: [{ t: l }] }));
  }
  const g = armar(parrafos);
  if (!g.texto.trim()) throw new NoSePuede("Ese archivo está vacío.");
  return { ...g, titulo: nombre.replace(/\.[^.]+$/, "").replace(/_+/g, " ").trim().slice(0, 120) };
}
