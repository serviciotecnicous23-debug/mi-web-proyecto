// Compara las citas de las historias de la temporada (shared/capitulos.ts) con la RV1960 de la Biblia del sitio.
//   npx tsx scripts/citas-historias.mjs
// Pide cada capítulo una sola vez y uno cada 550 ms, para no cargar el servidor. Dice cuáles no son iguales.
import { ARCOS } from "../shared/capitulos.ts";

const sinTildes = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
/** Solo las palabras: sin comillas ni espacios de más. */
const plano = (s) => s.replace(/\s+/g, " ").replace(/[«»"“”]/g, "").trim();

const leidos = new Map();
async function capituloDe(libro, n) {
  const l = sinTildes(libro === "Salmo" ? "Salmos" : libro);
  if (!leidos.has(`${l} ${n}`)) {
    const r = await fetch(`https://ministerioavivandoelfuego.com/api/bible/chapter/rv1960/${encodeURIComponent(l)}/${n}`);
    if (!r.ok) throw new Error(`No se pudo leer ${l} ${n}: ${r.status}`);
    leidos.set(`${l} ${n}`, new Map((await r.json()).verses.map((v) => [v.verse, v.text])));
    await new Promise((listo) => setTimeout(listo, 550));
  }
  return leidos.get(`${l} ${n}`);
}

let citas = 0;
let distintas = 0;
for (const a of ARCOS) {
  const versos = [a.lema, a.fiesta.verso, a.fiesta.gracias];
  for (const c of a.capitulos) {
    versos.push(c.verso, ...c.recados.map((r) => r.verso), ...Object.values(c.chismes).flat().flatMap((x) => x.verso ?? []));
    // en los diálogos, la cita es lo que va entre « », o todo lo que lee el narrador
    for (const d of c.dialogo) {
      const text = /«([^»]+)»/.exec(d.texto)?.[1] ?? (d.quien === "narrador" ? d.texto : null);
      if (d.ref && text) versos.push({ text, ref: d.ref });
    }
  }
  for (const v of versos) {
    const [, libro, cap, num] = /^(.+) (\d+):(\d+)$/.exec(v.ref);
    const enLaBiblia = plano((await capituloDe(libro, Number(cap))).get(Number(num)) ?? "");
    citas++;
    // (al que se cita en parte se le puede poner su propio punto final)
    if (enLaBiblia.includes(plano(v.text).replace(/[.,;:!?]+$/, ""))) continue;
    distintas++;
    console.log(`DISTINTA ${a.id} ${v.ref}: ${v.text}`);
  }
}
console.log(`${citas} citas, ${distintas} distintas`);
if (distintas) process.exitCode = 1;
