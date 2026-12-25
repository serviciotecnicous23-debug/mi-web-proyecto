/**
 * Un libro de Excel (.xlsx) de verdad, sin librerías: las columnas con su ancho, el título fijo arriba con su filtro, y
 * cada dato con su tipo (un teléfono es texto y no un número; una fecha es una fecha). Un .xlsx es un .zip con hojas en
 * XML: aquí se escribe solo lo que hace falta.
 */
import { deflateRawSync } from "zlib";

export type CeldaExcel = string | number | Date | null | undefined;
export type HojaExcel = { nombre: string; columnas: { titulo: string; /** En letras. */ ancho?: number; tipo?: "texto" | "numero" | "fecha" }[]; filas: CeldaExcel[][] };
export const TIPO_EXCEL = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

const TABLA = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(b: Buffer): number {
  let c = 0xffffffff;
  for (const x of b) c = TABLA[(c ^ x) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function comprimir(archivos: [nombre: string, texto: string][]): Buffer {
  const partes: Buffer[] = [];
  const indice: Buffer[] = [];
  let lugar = 0;
  for (const [nombre, texto] of archivos) {
    const datos = Buffer.from(texto, "utf8");
    const cuerpo = deflateRawSync(datos);
    const ruta = Buffer.from(nombre, "utf8");
    // la fecha del archivo no importa (1 de enero de 1980): así el mismo contenido da siempre el mismo libro
    const comun = Buffer.alloc(26);
    comun.writeUInt16LE(20, 0);
    comun.writeUInt16LE(0x0800, 2); // los nombres van en UTF-8
    comun.writeUInt16LE(8, 4); // comprimido
    comun.writeUInt16LE(0x21, 8);
    comun.writeUInt32LE(crc32(datos), 10);
    comun.writeUInt32LE(cuerpo.length, 14);
    comun.writeUInt32LE(datos.length, 18);
    comun.writeUInt16LE(ruta.length, 22);
    partes.push(Buffer.from("PK\x03\x04", "latin1"), comun, ruta, cuerpo);
    const fin = Buffer.alloc(14);
    fin.writeUInt32LE(lugar, 10);
    indice.push(Buffer.from("PK\x01\x02\x14\x00", "latin1"), comun, fin, ruta);
    lugar += 30 + ruta.length + cuerpo.length;
  }
  const lista = Buffer.concat(indice);
  const cierre = Buffer.alloc(22);
  cierre.write("PK\x05\x06", 0, "latin1");
  cierre.writeUInt16LE(archivos.length, 8);
  cierre.writeUInt16LE(archivos.length, 10);
  cierre.writeUInt32LE(lista.length, 12);
  cierre.writeUInt32LE(lugar, 16);
  return Buffer.concat([...partes, lista, cierre]);
}

const xml = (t: string) =>
  // eslint-disable-next-line no-control-regex
  t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const letra = (n: number): string => (n < 26 ? "" : letra(Math.floor(n / 26) - 1)) + String.fromCharCode(65 + (n % 26));
/** Una fecha como la cuenta Excel (días desde el 30-dic-1899), en la hora de la sede (Texas). */
function diaDeExcel(d: Date): number {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(d).map((x) => [x.type, Number(x.value)]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day) - Date.UTC(1899, 11, 30)) / 86_400_000);
}
// los estilos de la hoja: 0 normal · 1 el título · 2 una fecha · 3 un texto largo, que baja de renglón
const ESTILOS = `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd/mm/yyyy"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFB8400F"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="left"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>`;

function celda(lugar: string, v: CeldaExcel, estilo = 0): string {
  if (v == null || v === "" || (typeof v === "number" && !Number.isFinite(v)) || (v instanceof Date && Number.isNaN(v.getTime()))) return "";
  if (v instanceof Date) return `<c r="${lugar}" s="2"><v>${diaDeExcel(v)}</v></c>`;
  if (typeof v === "number") return `<c r="${lugar}"><v>${v}</v></c>`;
  // Excel admite hasta 32 767 letras en una celda
  const s = estilo || (v.length > 60 || v.includes("\n") ? 3 : 0);
  return `<c r="${lugar}" t="inlineStr"${s ? ` s="${s}"` : ""}><is><t xml:space="preserve">${xml(v.slice(0, 32_000))}</t></is></c>`;
}

function hoja({ columnas, filas }: HojaExcel): string {
  const fila = (n: number, celdas: string, alto = "") => `<row r="${n}"${alto}>${celdas}</row>`;
  const hasta = `${letra(columnas.length - 1)}${filas.length + 1}`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${columnas
    .map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.ancho ?? 18}" customWidth="1"/>`)
    .join("")}</cols><sheetData>${fila(1, columnas.map((c, i) => celda(`${letra(i)}1`, c.titulo, 1)).join(""), ' ht="22" customHeight="1"')}${filas
    .map((f, j) => fila(j + 2, f.map((v, i) => celda(`${letra(i)}${j + 2}`, v)).join("")))
    .join("")}</sheetData><autoFilter ref="A1:${hasta}"/></worksheet>`;
}

/** El libro, listo para descargar. Los nombres de las hojas no pueden repetirse. */
export function crearExcel(hojas: HojaExcel[]): Buffer {
  const nombre = (h: HojaExcel) => xml(h.nombre.replace(/[[\]:*?/\\]/g, " ").trim().slice(0, 31) || "Hoja");
  const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const PAQ = "http://schemas.openxmlformats.org/package/2006";
  const cabecera = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  return comprimir([
    ["[Content_Types].xml", `${cabecera}<Types xmlns="${PAQ}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
    ["_rels/.rels", `${cabecera}<Relationships xmlns="${PAQ}/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `${cabecera}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${REL}"><sheets>${hojas.map((h, i) => `<sheet name="${nombre(h)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `${cabecera}<Relationships xmlns="${PAQ}/relationships">${hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${hojas.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", cabecera + ESTILOS],
    ...hojas.map((h, i): [string, string] => [`xl/worksheets/sheet${i + 1}.xml`, hoja(h)]),
  ]);
}
