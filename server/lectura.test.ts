import assert from "node:assert/strict";
import { test } from "node:test";
import { buscarEnLaBiblia } from "./bible";
import { FORMA_PLAN, FORMA_RESALTADO } from "./lectura";
import { BIBLE_BOOK_CHAPTERS } from "@shared/bible";
import {
  GRUPOS_LIBROS, LIBROS, PLANES_LISTOS, capitulosDe, citaDeVersos, comienzoAlDia, diaDelCapitulo, diasDeAntes, diasReales, leerReferencia, loQueQueda,
  tramoDelDia, tramoEscrito, tramos, vecino, verPlan, type CapituloDelPlan,
} from "@shared/lectura";

const plan = (libros: string[], hechos: number): CapituloDelPlan[] => capitulosDe(libros).map((c, i) => ({ ...c, id: i + 1, hecho: i < hechos }));

test("un plan se reparte parejo, sin días vacíos ni capítulos de menos o repetidos", () => {
  for (const [total, pedidos] of [[1189, 365], [260, 30], [89, 7], [21, 21], [5, 30], [1, 1], [150, 90]]) {
    const dias = diasReales(total, pedidos);
    const partes = Array.from({ length: dias }, (_, i) => tramoDelDia(total, dias, i + 1));
    assert.equal(partes[0][0], 0);
    assert.equal(partes[dias - 1][1], total);
    const largos = partes.map(([a, b], i) => { if (i) assert.equal(a, partes[i - 1][1]); return b - a; });
    assert.ok(Math.min(...largos) >= 1 && Math.max(...largos) - Math.min(...largos) <= 1, `${total} en ${pedidos}`);
    for (let lugar = 0; lugar < total; lugar++) {
      const [a, b] = partes[diaDelCapitulo(total, dias, lugar) - 1];
      assert.ok(lugar >= a && lugar < b, `${total}/${dias}: el ${lugar}`);
    }
  }
  assert.equal(diasDeAntes("Mensual (30 días) | Juan | 260 capítulos | ~9 cap/día", 260), 29);
  assert.equal(diasDeAntes(null, 260), 30);
});

test("por dónde va un plan: al día, atrasado, listo por hoy, sin fechas y completo", () => {
  const p = { dias: 7, empieza: "2026-12-20" };
  const evangelios = ["Mateo", "Marcos", "Lucas", "Juan"];
  const dia2 = verPlan(p, plan(evangelios, 12), "2026-12-21");
  assert.deepEqual([dia2.dia, dia2.estado, dia2.atraso, tramoEscrito(dia2.hoy), dia2.termina], [2, "al-dia", 0, "Mateo 13-25", "2026-12-26"]);
  assert.equal(verPlan(p, plan(evangelios, 25), "2026-12-21").estado, "listo-hoy");
  const tarde = verPlan(p, plan(evangelios, 5), "2026-12-24");
  assert.deepEqual([tarde.estado, tarde.dia, tarde.atraso, tarde.sigue!.capitulo], ["atrasado", 5, 45, 6]);
  assert.equal(verPlan(p, plan(evangelios, 0), "2026-12-18").estado, "por-empezar");
  assert.equal(verPlan(p, plan(evangelios, 89), "2026-12-24").estado, "completo");
  assert.deepEqual([verPlan(p, plan(evangelios, 5), "2027-02-01").dia, verPlan(p, plan(evangelios, 5), "2027-02-01").estado], [7, "atrasado"]);
  const libre = verPlan({ dias: 7, empieza: null }, plan(evangelios, 30), "2026-12-24");
  assert.deepEqual([libre.estado, libre.dia, libre.atraso, libre.termina], ["a-su-ritmo", 3, 0, null]);
  // ponerse al día corre el calendario: hoy toca lo primero sin leer
  const nuevo = comienzoAlDia(7, plan(evangelios, 5), "2026-12-24");
  assert.equal(nuevo, "2026-12-24");
  assert.deepEqual([verPlan({ dias: 7, empieza: nuevo }, plan(evangelios, 5), "2026-12-24").estado, comienzoAlDia(7, plan(evangelios, 12), "2026-12-24")], ["al-dia", "2026-12-23"]);
});

test("los planes listos y los grupos usan libros que existen, sin repetir", () => {
  assert.deepEqual(GRUPOS_LIBROS.flatMap((g) => g.libros), [...LIBROS]);
  assert.equal(new Set(PLANES_LISTOS.map((p) => p.id)).size, PLANES_LISTOS.length);
  for (const p of PLANES_LISTOS) {
    assert.ok(p.libros.length && p.libros.every((l) => l in BIBLE_BOOK_CHAPTERS), p.id);
    assert.ok(FORMA_PLAN.safeParse({ titulo: p.titulo, libros: p.libros, dias: p.dias, empieza: "2026-12-25", publico: false }).success, p.id);
  }
});

test("lo que se acepta al empezar un plan o pintar un versículo", () => {
  const vale = { titulo: "Mi plan", libros: ["Juan"], dias: 21, empieza: null, publico: false };
  assert.ok(FORMA_PLAN.safeParse(vale).success);
  for (const malo of [{ libros: [] }, { libros: ["Enoc"] }, { titulo: "  " }, { dias: 0 }, { dias: 2000 }, { empieza: "ayer" }]) assert.ok(!FORMA_PLAN.safeParse({ ...vale, ...malo }).success, JSON.stringify(malo));
  const pinta = { libro: "Juan", capitulo: 3, versos: [16], color: "#FFD700" };
  assert.ok(FORMA_RESALTADO.safeParse(pinta).success && FORMA_RESALTADO.safeParse({ ...pinta, color: null }).success);
  for (const malo of [{ color: "red" }, { versos: [] }, { versos: [0] }, { libro: "Juan 3" }]) assert.ok(!FORMA_RESALTADO.safeParse({ ...pinta, ...malo }).success, JSON.stringify(malo));
});

test("los versículos elegidos y las referencias escritas de cualquier manera", () => {
  assert.deepEqual(tramos([18, 16, 17, 21, 16]), [[16, 18], [21, 21]]);
  assert.equal(citaDeVersos("Galatas", 5, [22, 23]), "Gálatas 5:22-23");
  assert.deepEqual(loQueQueda(1, 5, new Set([3])), [[1, 2], [4, 5]]);
  assert.deepEqual(vecino({ libro: "Juan", capitulo: 21 }, 1), { libro: "Hechos", capitulo: 1 });
  assert.deepEqual(vecino({ libro: "Mateo", capitulo: 1 }, -1), { libro: "Malaquias", capitulo: 4 });
  assert.equal(vecino({ libro: "Apocalipsis", capitulo: 22 }, 1), null);
  const lee = (t: string) => { const r = leerReferencia(t); return r && `${r.libro} ${r.capitulo}${r.desde ? `:${r.desde}-${r.hasta}` : ""}`; };
  assert.deepEqual(["Juan 3:16", "1 cor 13", "salmo 23", "sal 23:1-3", "Génesis", "1corintios 13:4", "jn 3.16", "Ap 22"].map(lee),
    ["Juan 3:16-16", "1 Corintios 13", "Salmos 23", "Salmos 23:1-3", "Genesis 1", "1 Corintios 13:4-4", "Juan 3:16-16", "Apocalipsis 22"]);
  assert.deepEqual(["amor", "gen", "Juan 99", "la fe", "1", ""].map(lee), [null, null, null, null, null, null]);
});

test("buscar en la Biblia: palabras enteras, sin tildes, y la frase tal cual primero", () => {
  const amor = buscarEnLaBiblia("amor");
  assert.ok(amor.total > 100 && amor.hallazgos.length === 40);
  assert.ok(amor.hallazgos.every((h) => /amor(?![a-zñ])/i.test(h.texto)), "«amor» no trae a los amorreos");
  assert.equal(amor.libros.reduce((n, l) => n + l.n, 0), amor.total);
  assert.deepEqual(buscarEnLaBiblia("JEHOVA es mi pastor").hallazgos[0], { ...buscarEnLaBiblia("Jehová es mi pastor").hallazgos[0], libro: "Salmos", capitulo: 23, verso: 1 });
  const enJuan = buscarEnLaBiblia("amor", { libro: "Juan" });
  assert.ok(enJuan.total > 0 && enJuan.hallazgos.every((h) => h.libro === "Juan"));
  assert.notDeepEqual(buscarEnLaBiblia("amor", { desde: 40 }).hallazgos[0], amor.hallazgos[0]);
  assert.deepEqual(buscarEnLaBiblia("xyzxyz"), { total: 0, libros: [], hallazgos: [] });
  assert.equal(buscarEnLaBiblia(" ").total, 0);
});
