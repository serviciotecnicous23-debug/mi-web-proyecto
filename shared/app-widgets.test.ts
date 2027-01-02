// Lo que enseñan los widgets de la aplicación, sin teléfono ni base: npx tsx --test shared/app-widgets.test.ts
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { IDIOMAS } from "./idioma";
import { rutaDelPaso } from "./academia-base";
import { loQueViene, rachaDelWidget } from "./app-widgets";
import { VERSOS_DEL_DIA, rutaDelVerso, versoDeHoy } from "./verso-del-dia";

const AHORA = new Date("2027-01-02T18:00:00Z");
const en = (horas: number) => new Date(AHORA.getTime() + horas * 3_600_000);

test("lo que viene: en orden, hasta tres, y lo que empezó sigue mientras dura", () => {
  const evento = (title: string, h: number, fin?: number, location = "Iglesia") => ({ title, eventDate: en(h), eventEndDate: fin === undefined ? null : en(fin), location });
  const viene = loQueViene(
    [evento("Ya terminó", -4), evento("Terminó antes de las tres horas", -2, -1), evento("Empezó hace dos horas", -2), evento("Vigilia", 30), evento("El más lejano", 90)],
    [{ title: " Oración\n de la mañana ", isActive: true, scheduledDate: en(10) }, { title: "Apagada", isActive: false, scheduledDate: en(1) }, { title: "Sin fecha", isActive: true, scheduledDate: null }],
    AHORA,
  );
  assert.deepEqual(viene.map((c) => [c.titulo, c.tipo, c.ir]), [["Empezó hace dos horas", "evento", "/eventos"], ["Oración de la mañana", "oracion", "/oracion"], ["Vigilia", "evento", "/eventos"]]);
  assert.equal(viene[0].hasta, en(1).toISOString(), "sin hora de cierre, tres horas");
});

test("un enlace escrito en «Lugar» no sale a la pantalla de inicio", () => {
  const de = (location: string) => loQueViene([{ title: "Culto", eventDate: en(1), location }], [], AHORA)[0].lugar;
  assert.equal(de("https://zoom.us/j/123?pwd=abc"), "");
  assert.equal(de("Por Zoom: www.zoom.us/j/123"), "");
  assert.equal(de("Calle 5, Houston"), "Calle 5, Houston");
});

test("la racha dice hasta qué día sigue viva", () => {
  const con = (fecha: string | null, gracia: string | null, hoy = "2027-01-02") => rachaDelWidget({ racha: 5, fecha, gracia }, hoy);
  // con su día de gracia libre aguanta un día sin estudiar; si lo usó hace poco, no
  assert.deepEqual(con("2027-01-02", null), { dias: 5, ultima: "2027-01-02", hasta: "2027-01-04" });
  assert.deepEqual(con("2027-01-02", "2026-12-31"), { dias: 5, ultima: "2027-01-02", hasta: "2027-01-03" });
  assert.deepEqual(con("2026-12-31", null), { dias: 5, ultima: "2026-12-31", hasta: "2027-01-02" });
  for (const nada of [con("2026-12-30", null), con(null, null), rachaDelWidget(null, "2027-01-02"), rachaDelWidget({ racha: 0, fecha: "2027-01-02", gracia: null }, "2027-01-02")]) assert.equal(nada, null);
});

test("el siguiente paso de la academia lleva a su página", () => {
  const materia = { id: "biblia-1", titulo: "", hechas: 1, lecciones: 6 };
  assert.equal(rutaDelPaso({ paso: "inscribirse", conMatricula: false }), "/academia/inscripcion?empezar=1");
  assert.equal(rutaDelPaso({ paso: "elegir", conMatricula: true, materia }), "/academia/salon");
  assert.equal(rutaDelPaso({ paso: "estudiar", conMatricula: true, materia, leccion: { id: "biblia-1-2", titulo: "", n: 2 } }), "/academia/leccion/biblia-1-2");
  assert.equal(rutaDelPaso({ paso: "estudiar", conMatricula: true, materia, leccion: null }), "/academia/materia/biblia-1");
});

test("un versículo por día del calendario, también cuando cambia la hora", () => {
  let antes = -1;
  for (let d = new Date(2027, 0, 1, 0, 30); d.getFullYear() === 2027; d = new Date(2027, d.getMonth(), d.getDate() + 1, 0, 30)) {
    const i = VERSOS_DEL_DIA.indexOf(versoDeHoy(d));
    if (antes >= 0) assert.equal(i, (antes + 1) % VERSOS_DEL_DIA.length, d.toDateString());
    assert.equal(versoDeHoy(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 50)), VERSOS_DEL_DIA[i]);
    antes = i;
  }
  assert.equal(rutaDelVerso("1 Corintios 13:4-5"), "/biblioteca?libro=1%20Corintios&cap=13&v=4-5");
});

test("los versículos están en todas las lenguas de la web: el widget sale en la de la persona", () => {
  const vistas = IDIOMAS.filter((i) => existsSync(new URL(`../client/src/idioma/catalogos/${i.codigo}.sitio.json`, import.meta.url)));
  assert.ok(vistas.length >= 6);
  for (const { codigo } of vistas) {
    const archivo = JSON.parse(readFileSync(new URL(`../client/src/idioma/catalogos/${codigo}.sitio.json`, import.meta.url), "utf8"));
    const textos = archivo.textos ?? archivo;
    assert.deepEqual(VERSOS_DEL_DIA.filter((v) => !textos[v.text]).map((v) => v.ref), [], codigo);
  }
});
