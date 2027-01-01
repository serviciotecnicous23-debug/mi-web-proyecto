// La historia de la temporada 3, los quince años de Ezequías: sus fechas, su fiesta, sus recados, su colección en el álbum
// y lo que dice la gente de la calle. (La forma de las historias y sus prendas las revisa temporada2.test.ts.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { ARCOS, QUINCE_ANIOS, capituloDelDia, diaDeTemporada, enLaTemporada, fechaEnPalabras, momentoDeFiesta, prendasDeArco, type CapituloId } from "./capitulos";
import { RECADOS, recadoDelDia } from "./personajes";
import { COLECCIONES, nombreDeTitulo } from "./album";
import { fraseDeGente, type ContextoFrases, type GenteQueHabla } from "../client/src/games/templo/ciudad/frases";

test("la temporada 3: del lunes 4 al domingo 31 de enero, un capítulo por semana, y el 1 de febrero vuelve Senaquerib", () => {
  assert.deepEqual(enLaTemporada("2027-01-04"), { temporada: 3, indice: 0 });
  assert.equal(diaDeTemporada(3, 27), "2027-01-31");
  const caps: [string, string, number][] = [
    ["2027-01-04", "montones", 1], ["2027-01-10", "montones", 7], ["2027-01-11", "enfermo", 1], ["2027-01-18", "sombra", 1],
    ["2027-01-25", "enviados", 1], ["2027-01-31", "enviados", 7],
  ];
  for (const [dia, id, d] of caps) {
    const c = capituloDelDia(dia);
    assert.ok(c, dia);
    assert.equal(c.arco.id, QUINCE_ANIOS.id, dia);
    assert.equal(c.capitulo.id, id, dia);
    assert.equal(c.diaDelCapitulo, d, dia);
  }
  assert.equal(capituloDelDia("2027-02-01")?.capitulo.id, "muro");
});

test("la fiesta del consuelo: del viernes 29 al domingo 31 de enero, con la gran alabanza el domingo de 6 a 7 de la tarde", () => {
  const m = (iso: string) => momentoDeFiesta(new Date(iso))?.momento;
  assert.equal(fechaEnPalabras(diaDeTemporada(3, QUINCE_ANIOS.fiesta.dias[0])), "viernes 29 de enero");
  assert.equal(m("2027-01-28T20:00:00-06:00"), "antes");
  assert.equal(m("2027-01-29T00:01:00-06:00"), "fiesta");
  assert.equal(m("2027-01-31T17:59:00-06:00"), "fiesta");
  assert.equal(m("2027-01-31T18:00:00-06:00"), "vivo");
  assert.equal(m("2027-01-31T18:59:00-06:00"), "vivo");
  assert.equal(m("2027-01-31T19:00:00-06:00"), "fiesta");
  assert.equal(m("2027-02-01T09:00:00-06:00"), "antes");
});

test("en la temporada 3, cerca de la mitad tiene el recado del capítulo de la semana", () => {
  for (const [dia, n] of [["2027-01-06", 1], ["2027-01-13", 2], ["2027-01-20", 3], ["2027-01-27", 4]] as [string, number][]) {
    const ids = new Set(QUINCE_ANIOS.capitulos[n - 1].recados.map((r) => r.id));
    let deLaSemana = 0;
    for (let t = 1; t <= 2000; t++) if (ids.has(recadoDelDia(dia, t).id)) deLaSemana++;
    assert.ok(deLaSemana > 800 && deLaSemana < 1200, `${dia}: ${deLaSemana}`);
  }
});

test("el encargo de un recado no trae otra «a» por dentro: «Lleva … a Etán» se partiría mal en las otras lenguas", () => {
  for (const r of [...RECADOS, ...ARCOS.flatMap((a) => a.capitulos.flatMap((c) => c.recados))])
    for (const x of r.lleva) assert.ok(!/ a /.test(x), `${r.id}: ${x}`);
});

test("el álbum: las cinco prendas de la historia dan «Alas como las águilas»", () => {
  const c = COLECCIONES.find((x) => x.id === `historia-${QUINCE_ANIOS.id}`)!;
  assert.deepEqual(c.items, prendasDeArco(QUINCE_ANIOS));
  assert.equal(nombreDeTitulo(c.id), "Alas como las águilas");
});

const enLaCalle = (c: Partial<ContextoFrases>): ContextoFrases => ({ noche: false, fiesta: null, recadoQuien: null, noticias: [], ...c });

test("en la fiesta final la gente habla de la fiesta de esa historia, no de otra", () => {
  for (const a of ARCOS) {
    const capitulo = a.capitulos[3].id;
    assert.match(fraseDeGente("paseo", enLaCalle({ capitulo, fiestaFinal: "fiesta" }), () => 0).toLowerCase(), new RegExp(a.fiesta.titulo.toLowerCase()), a.id);
    assert.match(fraseDeGente("paseo", enLaCalle({ capitulo, fiestaFinal: "vivo" }), () => 0), /gran alabanza/, a.id);
    let s = 7;
    const azar = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 3000; i++) assert.doesNotMatch(fraseDeGente("paseo", enLaCalle({ capitulo, fiestaFinal: "fiesta" }), azar), /El viernes empieza/, a.id);
  }
});

test("con un capítulo que esta versión no conoce, la gente sigue hablando de lo demás", () => {
  const gente: GenteQueHabla[] = ["paseo", "anciano", "nino", "guardia", "alumno", "levita", "peregrino", "siervo", "mercader", "pueblo"];
  const capitulo = "capitulo-de-otra-version" as CapituloId;
  for (const kind of gente)
    for (const fiestaFinal of [null, "fiesta", "vivo"] as const)
      for (let r = 0; r < 1; r += 0.05) assert.ok(fraseDeGente(kind, enLaCalle({ capitulo, fiestaFinal }), () => r), `${kind} ${r}`);
});
