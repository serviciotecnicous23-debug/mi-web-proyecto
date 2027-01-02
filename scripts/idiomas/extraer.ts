// Reúne los textos en español que se ven en pantalla, para traducirlos (ver docs/idiomas.md).
//   npx tsx scripts/idiomas/extraer.ts
// Escribe idiomas/fuente-<catálogo>.json: cada texto (o patrón con huecos {0}) con dónde aparece.
// Necesita el analizador de TypeScript 5 (el 7 del repo no lo trae en JS): TS5_PATH apunta a su carpeta.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import type * as TS from "typescript";
import { normalizar, patronDe, tieneLetras, type ParteDePatron } from "../../shared/idioma-texto";

const require = createRequire(import.meta.url);
const ts: typeof TS = require(process.env.TS5_PATH || "C:/Users/luis2/repos/agente-core/node_modules/typescript");

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");

// Lo que solo usa la Administración se queda en español.
const SOLO_ADMIN = [
  /^client\/src\/pages\/(admin|finanzas|reportes|planillas)\.tsx$/,
  /^client\/src\/pages\/academia-direccion[\w-]*\.tsx$/,
  // (pasar lista también se abre desde el aula y el panel del maestro, que se traducen)
  /^client\/src\/components\/planillas\/(?!AttendanceDialog\.tsx)/,
  // los campos y las ventanas del panel también los usa el maestro, que sí puede tener la web en otro idioma
  /^client\/src\/components\/admin\/(?!campos\.tsx)/,
  // la tabla de alumnos y el seguimiento de cada uno (panel de la academia)
  /^client\/src\/components\/academia\/direccion\//,
  /^(shared|server)\/academia-(tabla|vistazo)\.ts$/,
  // las prácticas finales que revisa la Administración
  /^(shared|server)\/academia-(practica-final|practicas-hoja|practicas-revision)\.ts$/,
  // los correos listos y las ideas para escribirle a alguien: los elige y los envía la Administración, y salen en español
  /^(shared|server)\/correos?(-html)?\.ts$/,
  /^shared\/mensajes-directos\.ts$/,
  // el inicio del panel general, las visitas que cuenta la web y cómo llegó cada persona
  /^(shared|server)\/(account-deletion|admin-(resumen|miembros)|visitas|ratos|actividad|miembros|miembros-origen|de-donde-viene|historial|fallos|textos-panel|app-panel|avisos-panel|eventos-panel|cursos-panel|alianzas-panel|radio|radio-ahora|contacto|excel|informe|finanzas|suscripciones)\.ts$/,
  /^client\/src\/lib\/buscar-panel\.ts$/,
  // la Cabina de la radio: el guion y los mensajes que lee quien transmite
  /^client\/src\/(pages\/cabina-[\w-]+\.tsx$|components\/cabina\/)/,
  /^(shared|server)\/cabina-[\w-]+\.ts$/,
];
// El contenido de la academia (lecciones, prácticas, bancos) se traduce aparte, con revisión.
const CONTENIDO = [/^server\/academia\//, /^server\/academia-actividades-datos\.ts$/];
// Listas que validan palabras en español (Basta): no se traducen nunca.
// El motor 3D del personaje tampoco: es código de dibujo (sombreadores, nombres de animaciones) y el lema impreso en el
// uniforme, que va en español como el de verdad. Los datos de los personajes ilustrados (actor/datos.ts) los escribe el
// taller y solo traen medidas y versiones de las imágenes. Las costas y los ríos del atlas (tierra.ts) son dibujo, y
// las erratas de la RV1960 (biblia-erratas.ts), trozos de versículos. Lo que mira la computadora en «Restaurador de
// calzadas» (calzadas-bot.ts) lleva nombres que solo ve el simulador.
const NUNCA = [/^client\/src\/games\/templo\/three\/luces\.ts$/, /^client\/src\/components\/academia\/personaje3d\/(motor|ropa|uniforme|accesorios|cara|estudio|gestos)\.ts$/, /^client\/src\/components\/academia\/personaje2d\/(svg|rig|partes|alumno|llama|dibujo)\.ts$/, /^client\/src\/components\/academia\/actor\/(datos|gl)\.ts$/, /^client\/src\/components\/academia\/atlas\/(tierra|dibujo)\.ts$/, /^shared\/idioma(-texto)?\.ts$/, /^client\/src\/idioma\/fijos-practicas\.ts$/, /^client\/src\/lib\/pais-probable\.ts$/, /^server\/mesa-basta-lista\.ts$/, /^shared\/mesa\/(basta(-reglas)?|calzadas-bot)\.ts$/, /^server\/(ensure-schema|seo|seo-juegos|sitemap|backup|vite|static|db|email|parecido|biblia-erratas)\.ts$/, /^shared\/schema\.ts$/];

const JUEGO_COMUN = "album anio arca aula banquete barrio barrio-juntos barrio-obras calendario camino caminos capitulos casa-interior catedras citas ciudad concurso dichos economia estudios examenes-rango examenes-rango-partes games huerto invitar jerusalen juegos-grupo logros-en-linea mentores mercado mesa narracion obras parcelas partida personajes preguntas-hechos preguntas-local pueblo racha regalos registro regreso restauracion sabio sabio-columnas sabio-noche taller tribus".split(" ");
const JUEGO_SERVIDOR = "album arca avisos-juego banquete barrio barrio-juntos barrio-obras camino camino-dia capitulos casa-usar catedras ciudad ciudad-red concurso dichos economia estudios examenes-rango games gozo huerto intercambio invitar jerusalen juegos-grupo juegos-preguntas logros-en-linea mentores mercado obras orden-examen persona personajes presencia-templo pueblo racha regalos registro regreso restauracion ropa sabio sabio-columnas sabio-duelo sabio-noche sabio-publico taller termometro".split(" ");
const BANCOS = /^server\/(sabio-banco|examenes-rango-banco|jerusalen-banco|catedras-banco|estudios-examen|juegos-grupo-banco)\.ts$/;
const ACADEMIA_COMUN = /^shared\/(academia[\w-]*|practicas|cuaderno|acompanar|lectura-voz)\.ts$/;

function catalogoDe(rel: string): string | null {
  if (/\.test\.|__qa|\.d\.ts$/.test(rel)) return null;
  if ([...SOLO_ADMIN, ...CONTENIDO, ...NUNCA].some((r) => r.test(rel))) return null;
  if (rel.startsWith("client/src/games/")) return "juego";
  if (rel === "client/src/pages/juegos-de-preguntas.tsx") return "juego"; // se abre con el catálogo de los juegos
  if (rel.startsWith("client/src/")) return "sitio";
  if (BANCOS.test(rel)) return "juego-banco";
  const base = path.basename(rel).replace(/\.tsx?$/, "");
  if (/^shared\/(mesa|arcade|mente)\//.test(rel)) return "juego";
  if (rel.startsWith("shared/")) {
    if (ACADEMIA_COMUN.test(rel)) return "academia";
    return JUEGO_COMUN.includes(base) ? "juego" : "sitio";
  }
  if (rel.startsWith("server/")) {
    if (rel.split("/").length > 2) return null;
    return JUEGO_SERVIDOR.includes(base) ? "juego" : "sitio";
  }
  return null;
}

function archivos(dir: string): string[] {
  const out: string[] = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "node_modules" || e.name.startsWith(".")) continue;
      out.push(...archivos(p));
    } else if (/\.tsx?$/.test(e.name)) out.push(p);
  }
  return out;
}

const UTILIDADES = new Set(
  "flex grid block inline hidden relative absolute fixed sticky static contents table truncate italic underline uppercase lowercase capitalize border rounded shadow outline ring transition transform container group peer antialiased grow shrink visible invisible isolate".split(" "),
);
function esClase(s: string): boolean {
  const t = s.split(" ");
  // (los dos puntos solo cuentan en medio, como en «hover:bg-x»; «Aciertos:» al final es una etiqueta para personas)
  const raras = t.filter((x) => /[-\/\[\]]|:(?!$)/.test(x) || UTILIDADES.has(x));
  return raras.length / t.length >= 0.5 && !/[áéíóúñ¿¡]/i.test(s);
}

/**
 * El trazo de un dibujo SVG («M44.6 7C43.6 1.2…», «M{0} {1}A{2} …»): números y las letras de los comandos sueltas
 * (nunca tres letras seguidas, como en una palabra), nada más.
 */
const esTrazoSvg = (n: string) =>
  /^[MmLlHhVvCcSsQqTtAa][\s\d.,{}-][\s\d.,{}MmLlHhVvCcSsQqTtAaZz-]*$/.test(n) && !/[A-Za-z]{3}/.test(n) && (n.match(/\d/g) ?? []).length >= 3 || /^M[\d.]+ [\d.]+$/.test(n);
/** Un estilo (CSS): un color, un fondo o una medida («clamp({0}, 97% - {1}, 3%)», «(100% - {0}) / 2»). */
const esEstilo = (n: string) => /^(?:repeating-)?(?:radial|linear|conic)-gradient\(|^(?:rgba?|hsla?|calc|var|url|min|max|clamp)\(|^\(?\d+(?:\.\d+)?% [-+] /i.test(n);
/** Cómo se coloca o se mide un dibujo («translate({0} {1}) rotate(6)», «xMidYMid meet», «180px», «bold 26px Arial»). */
const esDibujo = (n: string) => /^(translate|rotate|scale|matrix|skew[XY])\(|^xM(in|id|ax)Y(Min|Mid|Max)\b|^\d+(\.\d+)?px$|\d+px [^.!?]*\b(sans-serif|serif|monospace)$/.test(n);
/** Cómo se mueve o se pinta una pieza desde el código («y 90deg», «brightness(1.16) saturate(1.14)», «40px {0}px», «left:{0}px;top:…»,
 *  «translate3d(…)», «mn6-brota .5s {0}ms cubic-bezier(…)») y el nombre de una falla del navegador («NotSupportedError»). */
const esMovimiento = (n: string) =>
  /^(?:[xyz] )?-?[\d.{}]+deg$|^(?:brightness|saturate|contrast|grayscale|sepia|invert|hue-rotate|blur|drop-shadow|translate3d|translate[XYZ]|rotate[XYZ]|rotate3d|perspective)\(|^-?[\d.{}]+(?:px)? -?[\d.{}]+px$|^[a-z-]+:[^ ]*\{\d+\}[a-z%]*;|\bcubic-bezier\(|^[A-Z][A-Za-z]+Error$/.test(n);
/** Una sombra, un borde, un margen o unos estilos enteros puestos desde el código («0 0 12px #fff», «4px solid #cf3a1c», «2px 0»,
 *  «position:fixed;left:0;…»). */
const esAdorno = (n: string) =>
  /^(?:inset )?-?[\d.]+(?:px)?(?: -?[\d.]+(?:px)?){1,3} (?:#[\da-f]{3,8}|transparent|rgba?\()|^[\d.]+px (?:solid|dashed|dotted) |^-?[\d.]+(?:px)? -?[\d.]+(?:px)?$|^[a-z-]+:[^;{}]+;[a-z-]+:[^;]/i.test(n);
/** Un pedazo de una consulta a la base. */
const esConsulta = (n: string) => /\bAT TIME ZONE\b|^\(SELECT\b|^lower\(|^\w+\.\w+ AS \w+,|= \$\d+\)?$/.test(n);
/** Un pedazo de un programa de la tarjeta de video (GLSL) o el nombre de una figura de three. */
const esSombreador = (n: string) => /\b(uniform|varying|attribute)\s+(highp\s+|mediump\s+|lowp\s+)?\w+\s+\w+|\b(vec[234]|float)\s+\w+\s*=|^vec[234][ (]|^[A-Z][a-z]+Geometry$/.test(n);
/** Notas para quien programa, y lo que el código ya trae en cada lengua (la paz y la fe de los nueve frutos). */
const NOTAS: Record<string, readonly string[]> = { "server/cuenta-en-revision.ts": ["porque"], "client/src/games/mente/Frutos.tsx": ["paz", "fe"] };

/** ¿Parece un texto para personas (y no una clave, una clase, una ruta o código)? */
/** Una letra con que se dibuja un texto («700 13px {0}», «"Inter", system-ui, sans-serif») o una medida («1.15em»). */
const esLetra = (s: string) => /^(?:italic )?(?:\d{3}|bold|\{\d+\}) [\d.{}]+px\b|\bserif$|^-?[\d.]+em$/.test(s);

export function pareceTexto(n: string, tipo = "cadena"): boolean {
  if (tipo === "respuesta") return /\p{L}/u.test(n); // una respuesta de los bancos («sal», «Bet-el»): siempre se ve
  if (n.length < 2 || !tieneLetras(n) || /^@(?:keyframes|media)\b/.test(n)) return false;
  // El texto del JSX siempre se ve en la pantalla («Apoya el <span>ministerio</span>»): solo se descartan los signos.
  if (tipo === "jsx") return !/^[\d\s.,:;%+\-–—/()x×]+$/i.test(n);
  // (la palabra de un plural: solo letras, con 3 o más; así no entran «le» y «les», que solos no se pueden
  // traducir, ni los colores como «#bf9e70»)
  if (tipo === "palabra") return /^\p{L}+( \p{L}+)*$/u.test(n) && n.replace(/\s/g, "").length >= 3;
  if (/^(https?:|\/|\.\/|\.\.\/|@\/|#|mailto:|tel:|data:|blob:)/.test(n)) return false;
  if (/^(SELECT|INSERT|UPDATE|DELETE|WITH|CREATE|ALTER|DROP|BEGIN|COMMIT)\b/i.test(n)) return false;
  if (esEstilo(n)) return false;
  if (esTrazoSvg(n) || esDibujo(n) || esMovimiento(n) || esAdorno(n)) return false; // un dibujo
  if (esConsulta(n) || esLetra(n) || esSombreador(n)) return false;
  if (esClase(n)) return false;
  if (/\S\|\S/.test(n)) return false; // una lista para comparar («Mateo|Marcos|Lucas»)
  if (/^[a-z][a-zA-Z0-9]*$/.test(n)) return false; // identificador
  if (/^[A-ZÑ0-9_]+$/.test(n)) return false; // CONSTANTE, o un abecedario
  if (/^[\w.-]+\.(png|jpe?g|webp|gif|svg|mp3|mp4|ogg|wav|json|js|ts|tsx|css|glb|gltf|woff2?|pdf|txt|csv)$/i.test(n)) return false;
  if (/^[\w-]+(\/[\w.-]+)+$/.test(n)) return false; // ruta
  if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(n)) return false; // correo
  if (/^[a-z0-9]+([_-][a-z0-9]+)+$/.test(n)) return false; // clave-con-guiones
  if (/^[\d\s.,:;%+\-–—/()x×]+$/i.test(n)) return false;
  // Una sola palabra en minúscula y sin tilde suele ser una clave (estado, tipo, rol).
  if (!/\s/.test(n) && /^[a-z]/.test(n) && !/[áéíóúñü]/.test(n)) return false;
  return true;
}

const ATRIB_NO = new Set(
  "className class href src srcSet id key type name role variant size to path style htmlFor target rel method action autoComplete inputMode lang dir accept pattern form viewBox d fill stroke transform points xmlns side align orientation mode as loading decoding fetchPriority crossOrigin preload sizes media value defaultValue icon tono color clase ruta slug motivo".split(" "),
);
const LLAMADAS_NO = new Set(
  "cn clsx cva twMerge classNames matchMedia defineProperty write require log warn error info debug trace query prepare exec querySelector querySelectorAll getElementById closest matches addEventListener removeEventListener dispatchEvent getItem setItem removeItem fetch apiRequest startsWith endsWith includes indexOf split replace replaceAll match matchAll test search join padStart padEnd sql raw get set has delete getAttribute setAttribute removeAttribute toggle add remove createElement emit on off send redirect cookie clearCookie header setHeader localeCompare normalize Intl DateTimeFormat NumberFormat toLocaleDateString toLocaleTimeString toLocaleString addListener nativo sabe".split(" "),
);
const CLAVES_NO = new Set("className href src icon id key path url color testid slug ruta clase tono codigo valor tipo estado rol modo variant size to name value audio imagen video archivo sonido fondo emoji rootMargin".split(" "));

type Entrada = { f: string[]; t: string };
const catalogos: Record<string, Record<string, Entrada>> = {};

// Los textos fijos de las actividades de las prácticas: dentro de ellas (data-solo-fijos) el traductor solo cambia
// estos, nunca el contenido de la lección (ver SOLO_FIJOS en client/src/idioma/traductor.ts). Son los de las piezas
// de cada forma de jugar y los del motor (las consignas de shared/practicas.ts y las devoluciones que arma el
// servidor): así la consigna y la devolución salen en la lengua elegida y lo de la lección queda como está.
const DE_ACTIVIDADES =
  /^(client\/src\/components\/practicas\/(piezas|formas|piezas-avanzadas|dinamicas|partes|en-el-mapa|mapa-para-tocar)\.tsx|shared\/practicas\.ts|server\/academia-practicas-calificar\.ts):/;
const fijos = new Set<string>();

/**
 * Anota dónde sale un texto: tres lugares bastan para el catálogo, pero si es de las actividades, siempre se sabe. Una
 * palabra sola en minúscula («palabras») no entra: también puede ser una ficha o una palabra de la lección.
 */
function anotar(e: Entrada, texto: string, donde: string) {
  if (e.f.length < 3 && !e.f.includes(donde)) e.f.push(donde);
  if (DE_ACTIVIDADES.test(donde) && !/^\p{Ll}+$/u.test(texto)) fijos.add(texto);
}

/** La correcta de una pregunta, o una de una lista de falsas: `correcta: "sal"`, `falsas: ["luz", …]` y la fila [id, pregunta, correcta, [falsas], …]. */
function esRespuesta(n: TS.StringLiteral): boolean {
  const p = n.parent;
  if (ts.isPropertyAssignment(p)) return p.name.getText().replace(/["']/g, "") === "correcta";
  if (!ts.isArrayLiteralExpression(p)) return false;
  if (p.elements.some((e) => ts.isArrayLiteralExpression(e))) return p.elements.indexOf(n) === 2;
  return p.elements.length <= 3;
}

const HTML = /<\/?[a-z][\w-]*(\s[^>]*)?>/i;

function agregar(cat: string, texto: string, donde: string, tipo: string) {
  const t = normalizar(texto);
  if (!pareceTexto(t, tipo) || HTML.test(t)) return;
  const c = (catalogos[cat] ??= {});
  anotar((c[t] ??= { f: [], t: tipo }), t, donde);
}

function agregarPatron(cat: string, crudo: string, donde: string, tipo: string) {
  const patron = normalizar(crudo);
  if (!tieneLetras(patron.replace(/\{\d+\}/g, "")) || HTML.test(patron)) return;
  const sinHuecos = normalizar(patron.replace(/\{\d+\}/g, " "));
  if (!sinHuecos || esClase(sinHuecos) || /^(SELECT|INSERT|UPDATE|DELETE|WITH|CREATE|ALTER|DROP)\b/i.test(sinHuecos)) return;
  if (/^(https?:|\/|\.\/|@\/|#)/.test(patron) || /^[\w{}\-/.:?=&%]+$/.test(patron)) return;
  if (!/\s/.test(sinHuecos) && /^[a-z]/.test(sinHuecos) && !/[áéíóúñü]/.test(sinHuecos)) {
    // un número con su palabra («{0} preguntas»): se recoge la palabra sola (el traductor deja el número: conNumero)
    const sola = patron.match(/^\{\d+\} ([a-z]{3,})$/);
    if (sola && !UTILIDADES.has(sola[1])) agregar(cat, sola[1], donde, "palabra");
    return;
  }
  if (esMovimiento(patron) || /^@(?:keyframes|media)\b/.test(patron)) return;
  if (/^(event|data|id|retry): /.test(patron)) return; // (los eventos del servidor: «event: {0} data: {1}»)
  if (esEstilo(patron)) return;
  if (esTrazoSvg(patron) || esDibujo(patron) || esConsulta(patron) || esLetra(patron) || esSombreador(patron)) return; // un dibujo, una letra, una consulta o la tarjeta de video
  const c = (catalogos[cat] ??= {});
  anotar((c[patron] ??= { f: [], t: tipo }), patron, donde);
}

/** El texto que React pone en la página para un JsxText (reglas de espacios de JSX). */
function textoJsx(crudo: string): string {
  const lineas = crudo.split(/\r\n|\n|\r/);
  const out: string[] = [];
  lineas.forEach((l, i) => {
    let s = l.replace(/\t/g, " ");
    if (i > 0) s = s.replace(/^[ ]+/, "");
    if (i < lineas.length - 1) s = s.replace(/[ ]+$/, "");
    if (s) out.push(s);
  });
  return out.join(" ");
}

function nombreLlamada(n: TS.CallExpression | TS.NewExpression): string {
  const e = n.expression;
  if (ts.isIdentifier(e)) return e.text;
  if (ts.isPropertyAccessExpression(e)) return e.name.text;
  return "";
}

/** Une una cadena de «a» + x + «b» en partes (texto o hueco). */
function partesDeSuma(n: TS.Expression, out: (string | null)[]): boolean {
  if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    return partesDeSuma(n.left, out) && partesDeSuma(n.right, out);
  }
  if (ts.isParenthesizedExpression(n)) return partesDeSuma(n.expression, out);
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) out.push(n.text);
  else if (ts.isTemplateExpression(n)) {
    out.push(n.head.text);
    for (const s of n.templateSpans) out.push(null, s.literal.text);
  } else out.push(null);
  return true;
}

const PLURALES = new Set(["plural", "veces"]);
const COMPARA = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
  ts.SyntaxKind.GreaterThanToken,
  ts.SyntaxKind.LessThanToken,
  ts.SyntaxKind.GreaterThanEqualsToken,
]);
/** ¿Es la condición de un plural? («n === 1», «n > 1», «n < 2»…) */
function esPlural(c: TS.Expression): boolean {
  const e = ts.isParenthesizedExpression(c) ? c.expression : c;
  if (!ts.isBinaryExpression(e) || !COMPARA.has(e.operatorToken.kind)) return false;
  const uno = (x: TS.Expression) => ts.isNumericLiteral(x) && (x.text === "1" || x.text === "2");
  return uno(e.left) || uno(e.right);
}

/** «Hola, » + nombre + «!» → «Hola, {0}!» (los huecos de los bordes se quedan: es un texto entero). */
function patronDeTexto(partes: (string | null)[]): string {
  let k = 0;
  return partes.map((p) => (p === null ? `{${k++}}` : p)).join("");
}

for (const abs of archivos(path.join(REPO, "client/src")).concat(archivos(path.join(REPO, "server")), archivos(path.join(REPO, "shared")))) {
  const rel = path.relative(REPO, abs).split(path.sep).join("/");
  const cat = catalogoDe(rel);
  if (!cat) continue;
  const src = fs.readFileSync(abs, "utf8");
  const sf = ts.createSourceFile(abs, src, ts.ScriptTarget.Latest, true, abs.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const linea = (n: TS.Node) => `${rel}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`;

  const segmento = (hijos: readonly TS.JsxChild[], donde: TS.Node) => {
    const partes: ParteDePatron[] = [];
    for (const h of hijos) {
      if (ts.isJsxText(h)) {
        const t = textoJsx(h.text);
        if (t.trim()) partes.push(t);
      } else if (ts.isJsxExpression(h)) {
        const e = h.expression;
        if (!e) continue;
        if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e)) {
          if (e.text.trim()) partes.push(e.text);
          continue;
        }
        partes.push(null);
      } else partes.push(false);
    }
    const p = patronDe(partes);
    if (p) agregarPatron(cat, p, linea(donde), "segmento");
  };

  const visitar = (n: TS.Node): void => {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n) || ts.isTypeNode(n) || ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) return;
    if (ts.isJsxElement(n) || ts.isJsxFragment(n)) segmento(n.children, n);
    if (ts.isJsxText(n)) {
      agregar(cat, textoJsx(n.text), linea(n), "jsx");
      return;
    }
    if (ts.isJsxAttribute(n)) {
      const nom = n.name.getText(sf);
      if (ATRIB_NO.has(nom) || nom.startsWith("data-")) return;
      const v = n.initializer;
      if (v && ts.isStringLiteral(v)) agregar(cat, v.text, linea(v), "atributo");
      else if (v) ts.forEachChild(v, visitar);
      return;
    }
    // Las palabras de un plural («ofrenda» y «ofrendas» en plural(n, …), o en n === 1 ? … : …) se ven en la pantalla
    // en medio de otra frase («Presenta 5 ofrendas»): entran aunque sean una sola palabra en minúscula.
    if (ts.isCallExpression(n) && PLURALES.has(nombreLlamada(n))) {
      for (const a of n.arguments) if (ts.isStringLiteral(a)) agregar(cat, a.text, linea(a), "palabra");
    }
    if (ts.isConditionalExpression(n) && esPlural(n.condition) && ts.isStringLiteral(n.whenTrue) && ts.isStringLiteral(n.whenFalse)) {
      agregar(cat, n.whenTrue.text, linea(n.whenTrue), "palabra");
      agregar(cat, n.whenFalse.text, linea(n.whenFalse), "palabra");
    }
    if ((ts.isCallExpression(n) || ts.isNewExpression(n)) && LLAMADAS_NO.has(nombreLlamada(n))) {
      // (`app.delete("/api/…", (req, res) => …)` es una ruta: lo que responde sí se ve)
      if (nombreLlamada(n) === "delete") n.arguments?.filter((a) => ts.isArrowFunction(a)).forEach(visitar);
      return;
    }
    if (ts.isPropertyAssignment(n)) {
      const k = n.name.getText(sf).replace(/["']/g, "");
      if (CLAVES_NO.has(k) || NOTAS[rel]?.includes(k)) return;
      visitar(n.initializer);
      return;
    }
    if (ts.isElementAccessExpression(n)) {
      visitar(n.expression);
      return;
    }
    if (ts.isCaseClause(n)) {
      n.statements.forEach(visitar);
      return;
    }
    if (
      ts.isBinaryExpression(n) &&
      [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken, ts.SyntaxKind.InKeyword].includes(n.operatorToken.kind)
    )
      return;
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      const partes: (string | null)[] = [];
      partesDeSuma(n, partes);
      if (partes.some((p) => p !== null && tieneLetras(p))) {
        const p = patronDeTexto(partes);
        if (p.includes("{")) agregarPatron(cat, p, linea(n), "plantilla");
        else agregar(cat, p, linea(n), "cadena");
      }
      ts.forEachChild(n, (c) => (ts.isStringLiteral(c) ? undefined : visitar(c)));
      return;
    }
    // Las respuestas de los bancos de preguntas: también las de una sola palabra en minúscula. (El primero de una fila es su id.)
    if (cat === "juego-banco" && ts.isStringLiteral(n) && esRespuesta(n)) {
      agregar(cat, n.text, linea(n), "respuesta");
      return;
    }
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      agregar(cat, n.text, linea(n), "cadena");
      return;
    }
    if (ts.isTemplateExpression(n)) {
      const partes: (string | null)[] = [n.head.text];
      for (const s of n.templateSpans) partes.push(null, s.literal.text);
      agregarPatron(cat, patronDeTexto(partes), linea(n), "plantilla");
      n.templateSpans.forEach((s) => visitar(s.expression));
      return;
    }
    ts.forEachChild(n, visitar);
  };
  visitar(sf);
}

fs.mkdirSync(path.join(REPO, "idiomas"), { recursive: true });
const resumen: Record<string, { textos: number; palabras: number }> = {};
for (const [cat, c] of Object.entries(catalogos)) {
  const ordenado = Object.fromEntries(Object.entries(c).sort(([a], [b]) => a.localeCompare(b, "es")));
  fs.writeFileSync(path.join(REPO, `idiomas/fuente-${cat}.json`), JSON.stringify(ordenado, null, 1) + "\n");
  resumen[cat] = { textos: Object.keys(c).length, palabras: Object.keys(c).reduce((s, t) => s + t.split(/\s+/).length, 0) };
}
console.log(JSON.stringify(resumen, null, 1));

const listaFijos = [...fijos].sort((a, b) => a.localeCompare(b, "es"));
fs.writeFileSync(
  path.join(REPO, "client/src/idioma/fijos-practicas.ts"),
  "// Generado por scripts/idiomas/extraer.ts: no se edita a mano.\n" +
    "// Los textos fijos de las actividades de las prácticas: dentro de ellas (data-solo-fijos) el traductor solo cambia\n" +
    "// estos (ver SOLO_FIJOS en traductor.ts).\n" +
    `export const FIJOS_PRACTICAS: readonly string[] = ${JSON.stringify(listaFijos, null, 1)};\n`,
);
console.log(`fijos de las actividades: ${listaFijos.length}`);
