import { test } from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { renglonesDe } from "@shared/cabina-guion";
import { NoSePuede, armar, deLineas, deRtf, deTexto, leerArchivo } from "./archivos";

const clases = (g: { texto: string; marcas: any[] }) => renglonesDe(g).filter((r) => r.clase !== "vacio").map((r) => `${r.clase}: ${g.texto.slice(r.desde, r.hasta)}`);
const archivo = async (nombre: string, dentro: Record<string, string>) => {
  const z = new JSZip();
  for (const [n, t] of Object.entries(dentro)) z.file(n, t);
  return new File([await z.generateAsync({ type: "uint8array", compression: "DEFLATE" }) as BlobPart], nombre);
};
const p = (t: string, pPr = "", rPr = "") => `<w:p><w:pPr>${pPr}<w:rPr><w:b/></w:rPr></w:pPr><w:r>${rPr ? `<w:rPr>${rPr}</w:rPr>` : ""}<w:t xml:space="preserve">${t}</w:t></w:r></w:p>`;

test("un Word se abre con sus títulos, sus listas, lo resaltado y lo que iba en negrita", async () => {
  const doc = `<?xml version="1.0"?><w:document><w:body>
    ${p("Programa del viernes", '<w:pStyle w:val="Ttulo1"/>')}
    <w:p/>
    ${p("Dios les bendiga, hermanos &amp; amigos. Hoy vamos a hablar del perdón y de cómo se vive cada día.")}
    <w:p><w:r><w:t xml:space="preserve">Esto es </w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>importante</w:t></w:r><w:r><w:t xml:space="preserve"> y esto </w:t></w:r><w:r><w:rPr><w:highlight w:val="green"/></w:rPr><w:t>resaltado</w:t></w:r><w:r><w:t>.</w:t></w:r></w:p>
    ${p("Primero", '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>')}${p("Segundo", '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>')}
    ${p("Con viñeta", '<w:pStyle w:val="Lista"/>')}
    ${p("La oración", "", "<w:b/>")}
    <w:p><w:r><w:t>Una</w:t></w:r><w:r><w:br/></w:r><w:r><w:t>Otra</w:t></w:r><mc:AlternateContent><mc:Choice><w:p><w:r><w:t>Cuadro</w:t></w:r></w:p></mc:Choice><mc:Fallback><w:p><w:r><w:t>Cuadro</w:t></w:r></w:p></mc:Fallback></mc:AlternateContent></w:p>
    <w:p><w:del><w:r><w:delText>borrado</w:delText></w:r></w:del><w:r><w:rPr><w:vanish/></w:rPr><w:t>oculto</w:t></w:r></w:p>
  </w:body></w:document>`;
  const estilos = `<w:styles><w:style w:styleId="Ttulo1"><w:name w:val="heading 1"/></w:style><w:style w:styleId="Lista"><w:name w:val="List Bullet"/><w:pPr><w:numPr><w:numId w:val="2"/></w:numPr></w:pPr></w:style></w:styles>`;
  const numeros = `<w:numbering><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:numFmt w:val="decimal"/></w:lvl></w:abstractNum><w:abstractNum w:abstractNumId="1"><w:lvl w:ilvl="0"><w:numFmt w:val="bullet"/></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num></w:numbering>`;
  const g = await leerArchivo(await archivo("Programa_del viernes.docx", { "word/document.xml": doc, "word/styles.xml": estilos, "word/numbering.xml": numeros }));
  assert.equal(g.titulo, "Programa del viernes");
  assert.deepEqual(clases(g), [
    "parte: Programa del viernes", "texto: Dios les bendiga, hermanos & amigos. Hoy vamos a hablar del perdón y de cómo se vive cada día.", "texto: Esto es importante y esto resaltado.",
    "punto: Primero", "punto: Segundo", "punto: Con viñeta", "parte: La oración", "texto: Cuadro", "texto: Una", "texto: Otra",
  ]);
  assert.deepEqual(g.marcas.filter((m) => m.c !== "parte").map((m) => [g.texto.slice(m.d, m.h), m.c]), [["importante", "amarillo"], ["resaltado", "verde"]]);
});

test("LibreOffice, RTF y texto de Windows también", async () => {
  const odt = await leerArchivo(await archivo("Estudio.odt", { "content.xml": `<office:text><text:h text:outline-level="1">El perdón</text:h><text:p>Uno<text:s/>y<text:tab/>dos</text:p><text:list><text:list-item><text:p>Punto</text:p></text:list-item></text:list><text:p/></office:text>` }));
  assert.deepEqual(clases(odt), ["parte: El perdón", "texto: Uno y dos", "punto: Punto"]);
  const rtf = armar(deRtf("{\\rtf1\\ansi{\\fonttbl{\\f0 Arial;}}{\\*\\generator x;}\\f0 Oraci\\'f3n por la ma\\u241?ana\\par\\b Muy\\b0  bueno y largo para que no sea todo\\par \\bullet  Punto\\par}"));
  assert.equal(rtf.texto, "Oración por la mañana\nMuy bueno y largo para que no sea todo\n• Punto");
  assert.deepEqual(rtf.marcas.map((m) => rtf.texto.slice(m.d, m.h)), ["Muy"]);
  assert.equal(deTexto(new Uint8Array([0x6f, 0x72, 0x61, 0x63, 0x69, 0xf3, 0x6e]).buffer), "oración");
  assert.equal(deTexto(new TextEncoder().encode("oración").buffer as ArrayBuffer), "oración");
  const txt = await leerArchivo(new File(["SALUDO\r\nHola\r\n\r\n\r\n\r\nChao"], "guion.txt"));
  assert.equal(txt.texto, "SALUDO\nHola\n\nChao");
});

test("los renglones de un PDF se juntan en párrafos", () => {
  const l = (t: string, y: number, ancho = 400, alto = 11) => ({ t, x: 50, y, alto, ancho });
  const g = armar(deLineas([[l("El perdón", 700, 120, 18), l("Cuando perdonamos, el Señor nos libera de una car-", 660), l("ga muy pesada y podemos", 646, 395), l("seguir adelante.", 632, 90), l("Otro párrafo que empieza aquí.", 618, 200), l("\uf0b7 Un punto", 590, 80), l("12", 40, 10)], [l("Página 2 de 3", 780, 50), l("Sigue aquí.", 700, 80)]]));
  assert.equal(g.texto, "El perdón\n\nCuando perdonamos, el Señor nos libera de una carga muy pesada y podemos seguir adelante.\nOtro párrafo que empieza aquí.\n\n• Un punto\nSigue aquí.");
  assert.deepEqual(clases(g)[0], "parte: El perdón");
});

test("lo que no se puede abrir dice qué hacer", async () => {
  for (const [f, dice] of [
    [new File(["x"], "viejo.doc"), /docx/], [new File(["x"], "foto.jpg"), /foto/], [new File([new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0])], "sin-nombre"), /docx/],
    [new File(["   "], "vacio.txt"), /vacío/], [await archivo("otra.zip", { "x.txt": "hola" }), /Word, PDF/], [new File([new Uint8Array([1, 0, 0, 2, 3])], "algo.bin"), /Word, PDF/],
  ] as [File, RegExp][]) await assert.rejects(leerArchivo(f), (e: Error) => e instanceof NoSePuede && dice.test(e.message), f.name);
});
