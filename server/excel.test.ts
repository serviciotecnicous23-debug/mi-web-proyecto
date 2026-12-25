import test from "node:test";
import assert from "node:assert/strict";
import { crearExcel } from "./excel";

test("el libro lo abre un lector de .zip y trae cada dato con su tipo", async () => {
  const { default: JSZip } = await import("jszip");
  const libro = crearExcel([
    { nombre: "Miembros: 2026/12", columnas: [{ titulo: "Nombre", ancho: 30 }, { titulo: "Teléfono" }, { titulo: "Edad" }, { titulo: "Se registró" }], filas: [["Ana & José <hijo>", "+584125551234", 31, new Date("2026-12-26T03:30:00Z")], ["=1+1", null, undefined, new Date("nada")]] },
    { nombre: "Otra", columnas: [{ titulo: "A" }], filas: [] },
  ]);
  const zip = await JSZip.loadAsync(libro, { checkCRC32: true });
  assert.deepEqual(Object.keys(zip.files), ["[Content_Types].xml", "_rels/.rels", "xl/workbook.xml", "xl/_rels/workbook.xml.rels", "xl/styles.xml", "xl/worksheets/sheet1.xml", "xl/worksheets/sheet2.xml"]);
  const texto = (n: string) => zip.file(n)!.async("string");
  assert.match(await texto("xl/workbook.xml"), /<sheet name="Miembros  2026 12" sheetId="1"/, "el nombre de la hoja, sin lo que Excel no admite");
  const hoja = await texto("xl/worksheets/sheet1.xml");
  assert.match(hoja, /<c r="A2" t="inlineStr"><is><t xml:space="preserve">Ana &amp; José &lt;hijo&gt;<\/t>/);
  assert.match(hoja, /<c r="B2" t="inlineStr"><is><t xml:space="preserve">\+584125551234<\/t>/, "el teléfono es texto, con su +");
  assert.match(hoja, /<c r="C2"><v>31<\/v>/);
  assert.match(hoja, /<c r="D2" s="2"><v>46381<\/v>/, "a las 9:30 de la noche en Texas todavía es 25 de diciembre");
  assert.match(hoja, /<t xml:space="preserve">=1\+1<\/t>/, "una fórmula escrita por alguien queda como texto");
  assert.ok(!hoja.includes('r="B3"') && !hoja.includes("NaN"), "lo vacío y una fecha que no existe no ponen nada");
  assert.match(hoja, /<autoFilter ref="A1:D3"\/>/);
});

test("las columnas después de la Z siguen con dos letras", async () => {
  const { default: JSZip } = await import("jszip");
  const libro = crearExcel([{ nombre: "Ancha", columnas: Array.from({ length: 29 }, (_, i) => ({ titulo: `c${i}` })), filas: [] }]);
  const hoja = await (await JSZip.loadAsync(libro)).file("xl/worksheets/sheet1.xml")!.async("string");
  assert.match(hoja, /r="Z1".*r="AA1".*r="AB1".*r="AC1"/);
});
