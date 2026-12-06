// Prepara los lotes de lo que falta traducir y junta lo traducido en los catálogos (ver docs/idiomas.md).
//   npx tsx scripts/idiomas/lotes.ts preparar <parte> <tamaño> <lengua…>   → idiomas/lotes/<lengua>.<parte>.<n>.tsv
//   npx tsx scripts/idiomas/lotes.ts juntar <parte> <lengua…>              → client/src/idioma/catalogos/<lengua>.<parte>.json
//   npx tsx scripts/idiomas/lotes.ts estado                                → cuánto falta por lengua y parte
// Cada lote es un TSV «id, tipo, texto, dónde»; lo traducido vuelve en <mismo nombre>.listo.tsv como «id, traducción».
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { IDIOMAS } from "../../shared/idioma";
import { problemaDe } from "../../shared/idioma-texto";

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "../..");
const FUENTES = path.join(REPO, "idiomas");
const LOTES = path.join(REPO, "idiomas/lotes");
const CATALOGOS = path.join(REPO, "client/src/idioma/catalogos");

export const idDe = (texto: string) => crypto.createHash("sha1").update(texto).digest("hex").slice(0, 10);

type Fuente = Record<string, { f: string[]; t: string }>;
const fuente = (parte: string): Fuente => JSON.parse(fs.readFileSync(path.join(FUENTES, `fuente-${parte}.json`), "utf8"));
const catalogo = (lengua: string, parte: string): Record<string, string> => {
  const f = path.join(CATALOGOS, `${lengua}.${parte}.json`);
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
};

const [, , orden, ...args] = process.argv;

if (orden === "preparar") {
  const [parte, tam, ...lenguas] = args;
  const f = fuente(parte);
  fs.mkdirSync(LOTES, { recursive: true });
  for (const l of lenguas) {
    const ya = catalogo(l, parte);
    const faltan = Object.keys(f).filter((es) => !(es in ya));
    for (const viejo of fs.readdirSync(LOTES).filter((n) => n.startsWith(`${l}.${parte}.`) && !n.endsWith(".listo.tsv"))) fs.unlinkSync(path.join(LOTES, viejo));
    const n = Number(tam) || 800;
    let k = 0;
    for (let i = 0; i < faltan.length; i += n) {
      const filas = faltan.slice(i, i + n).map((es) => [idDe(es), f[es].t, es, f[es].f.join(" ")].join("\t"));
      fs.writeFileSync(path.join(LOTES, `${l}.${parte}.${++k}.tsv`), "id\ttipo\ttexto\tdonde\n" + filas.join("\n") + "\n");
    }
    console.log(`${l} ${parte}: ${faltan.length} por traducir en ${k} lotes`);
  }
} else if (orden === "juntar") {
  const [parte, ...lenguas] = args;
  const f = fuente(parte);
  const porId = new Map(Object.keys(f).map((es) => [idDe(es), es]));
  fs.mkdirSync(CATALOGOS, { recursive: true });
  for (const l of lenguas) {
    const cat = catalogo(l, parte);
    let nuevas = 0;
    const malas: string[] = [];
    for (const nombre of fs.readdirSync(LOTES).filter((n) => n.startsWith(`${l}.${parte}.`) && n.endsWith(".listo.tsv"))) {
      for (const linea of fs.readFileSync(path.join(LOTES, nombre), "utf8").split(/\r?\n/)) {
        const tab = linea.indexOf("\t");
        if (tab < 0) continue;
        const id = linea.slice(0, tab).trim();
        const otra = linea.slice(tab + 1).trim();
        const es = porId.get(id);
        if (!es) continue;
        const p = problemaDe(es, otra);
        if (p) {
          malas.push(`${id} ${p}: ${es} → ${otra}`);
          continue;
        }
        if (cat[es] !== otra) nuevas++;
        cat[es] = otra;
      }
    }
    // Las correcciones a mano (idiomas/correcciones.<lengua>.tsv: «texto en español<TAB>traducción») van al final y
    // ganan siempre, aunque un lote vuelva a traer ese texto.
    const fCorr = path.join(FUENTES, `correcciones.${l}.tsv`);
    if (fs.existsSync(fCorr)) {
      for (const linea of fs.readFileSync(fCorr, "utf8").split(/\r?\n/)) {
        const tab = linea.indexOf("\t");
        if (tab < 0 || linea.startsWith("#")) continue;
        const es = linea.slice(0, tab).trim();
        const otra = linea.slice(tab + 1).trim();
        if (!(es in f)) continue;
        const p = problemaDe(es, otra);
        if (p) {
          malas.push(`corrección ${p}: ${es} → ${otra}`);
          continue;
        }
        if (cat[es] !== otra) nuevas++;
        cat[es] = otra;
      }
    }
    // Solo lo que sigue en la fuente, en orden.
    const limpio = Object.fromEntries(Object.keys(f).filter((es) => es in cat).map((es) => [es, cat[es]]));
    fs.writeFileSync(path.join(CATALOGOS, `${l}.${parte}.json`), JSON.stringify(limpio, null, 0).replace(/","/g, '",\n"') + "\n");
    console.log(`${l} ${parte}: ${Object.keys(limpio).length}/${Object.keys(f).length} (${nuevas} nuevas, ${malas.length} con problema)`);
    for (const m of malas.slice(0, 15)) console.log("   ", m);
  }
} else if (orden === "estado") {
  const partes = fs.readdirSync(FUENTES).filter((n) => /^fuente-.+\.json$/.test(n)).map((n) => n.slice(7, -5));
  for (const i of IDIOMAS.slice(1)) {
    const fila = partes.map((p) => {
      const total = Object.keys(fuente(p)).length;
      const hechas = Object.keys(catalogo(i.codigo, p)).length;
      return `${p} ${Math.round((100 * hechas) / total)}%`;
    });
    console.log(i.codigo.padEnd(3), fila.join("  "));
  }
} else {
  console.log("uso: preparar <parte> <tamaño> <lengua…> | juntar <parte> <lengua…> | estado");
}
