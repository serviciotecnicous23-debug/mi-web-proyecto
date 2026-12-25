// El inicio del panel de administración: cómo se cuenta cada hecho, qué visitas no son de personas y que lo de cada uno se
// borre con su cuenta.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { hechoDe } from "./admin-resumen";
import { VISITAS_SQL, esRobot } from "./visitas";

const leer = (archivo: string) => readFileSync(new URL(archivo, import.meta.url), "utf8");
const hecho = (clase: string, a: string | null = null, b: string | null = null, u: number | null = 7) =>
  hechoDe({ clase, ref: 3, u, a, b, seg: 1_798_000_000, nombre: u == null ? null : "Ana Pérez", foto: null });

test("cada hecho se cuenta en palabras, con su clase y su fecha", () => {
  const textos: [string, string | null, string | null, string, string][] = [
    ["cuenta", null, null, "cuenta", "se registró en la web"],
    ["inscripcion", null, null, "academia", "se inscribió en la academia"],
    ["materia", "n1-salvacion", null, "academia", "empezó «La salvación: nueva vida en Cristo»"],
    ["aprobada", "n1-salvacion", "94", "logro", "aprobó «La salvación: nueva vida en Cristo» con 94"],
    ["nivel", "1", null, "logro", "completó el Nivel 1 · Fundamentos de la fe"],
    ["especialidad", "alabanza", null, "logro", "completó la especialidad en Alabanza y adoración"],
    ["publicacion", "Hola  a\ntodos", null, "comunidad", "publicó: «Hola a todos»"],
    ["publicacion", " ", null, "comunidad", "publicó una foto o un archivo"],
    ["comentario", "Amén", null, "comunidad", "comentó: «Amén»"],
    ["club", "Genesis", "3", "comunidad", "escribió en el Club de lectura sobre Génesis 3"],
    ["curso", "Discipulado", "solicitado", "curso", "pidió entrar al curso «Discipulado»"],
    ["curso", "Discipulado", "aprobado", "curso", "entró al curso «Discipulado»"],
    ["evento", "Vigilia", null, "evento", "va a «Vigilia»"],
  ];
  for (const [clase, a, b, tipo, texto] of textos) {
    const h = hecho(clase, a, b);
    assert.equal(h.tipo, tipo, clase);
    assert.equal(h.texto, texto, clase);
    assert.equal(h.nombre, "Ana Pérez");
    assert.equal(h.fecha, new Date(1_798_000_000_000).toISOString());
  }
  const largo = hecho("publicacion", "palabra ".repeat(60)).texto;
  assert.ok(largo.length < 110 && largo.endsWith("…»"), largo);
});

test("de una petición de oración nunca se copia lo que dice, ni quién es si la dejó anónima", () => {
  const h = hecho("peticion", "Por mi matrimonio", null, null);
  assert.deepEqual([h.nombre, h.userId, h.texto], ["Alguien", null, "pidió oración"]);
  assert.ok(!JSON.stringify(h).includes("matrimonio"));
  const consulta = leer("./admin-resumen.ts").match(/\["(?:peticion|respondida)", `[^`]+`\]/g) ?? [];
  assert.equal(consulta.length, 2);
  for (const c of consulta) assert.ok(c.includes("CASE WHEN is_anonymous THEN NULL") && c.includes("NOT is_hidden") && !/\bcontent\b/.test(c), c);
});

test("quien escribe por Contacto o pide una alianza sale con el nombre que dejó", () => {
  assert.deepEqual([hecho("mensaje", "Rosa", "unirse", null).nombre, hecho("mensaje", "Rosa", "unirse", null).texto], ["Rosa", "escribió por Contacto: quiere unirse"]);
  assert.equal(hecho("mensaje", "", "Otra cosa", null).texto, "escribió por Contacto: Otra cosa");
  assert.deepEqual([hecho("iglesia", "Roca Eterna", "Samuel", null).nombre, hecho("iglesia", "Roca Eterna", "Samuel", null).texto], ["Roca Eterna", "pidió ser iglesia aliada (Samuel)"]);
});

test("los buscadores y las vistas previas no cuentan como visitas", () => {
  for (const a of [undefined, "", "Googlebot/2.1", "Mozilla/5.0 (compatible; bingbot/2.0)", "facebookexternalhit/1.1", "WhatsApp/2.23", "curl/8.4", "Mozilla/5.0 HeadlessChrome/120", "UptimeRobot/2.0"]) assert.ok(esRobot(a), String(a));
  for (const a of [
    "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0",
  ]) assert.ok(!esRobot(a), a);
});

test("los días en que entró una persona se borran con su cuenta, y de las visitas de la web no se guarda quién fue", () => {
  assert.match(leer("./account-deletion.ts"), /\["visitas_miembros", \(id\) => sql`user_id = \$\{id\}`\]/);
  const web = VISITAS_SQL.slice(VISITAS_SQL.indexOf('"visitas_web"'), VISITAS_SQL.indexOf('"visitas_miembros"'));
  assert.ok(!/user|ip|agent|sesion/i.test(web), web);
  assert.match(VISITAS_SQL, /ON DELETE CASCADE/);
});

test("el resumen y el inicio solo los ve la Administración", () => {
  const t = leer("./admin-resumen.ts");
  const rutas = [...t.matchAll(/app\.get\("([^"]+)", (\w+)\(/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(rutas, [["/api/admin/resumen", "responder"], ["/api/admin/inicio", "responder"]]);
  assert.match(t, /if \(!administra\(req\)\) return res\.sendStatus\(403\)/);
});
