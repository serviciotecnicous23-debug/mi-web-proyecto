// Pruebas de las reglas del banco: npx tsx --test server/academia-banco.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { examenDe, materiaPorId } from "@shared/academia";
import { createHash } from "node:crypto";
import { BANCOS, CONTENIDO } from "./academia/index";
import { PRACTICAS_POR_MATERIA } from "./academia/practicas/index";
import { calcularHuella, huellaDe, porQueNoSeRetira } from "./academia-banco";
import { MAPAS } from "./academia/atlas/index";

const banco = BANCOS.get("n1-salvacion")!;
const materia = materiaPorId("n1-salvacion")!;
const medida = examenDe(materia);

test("se puede retirar una pregunta mientras el banco no quede corto", () => {
  assert.equal(porQueNoSeRetira(banco.final[0].id, new Set()), null);
  // retirar repartiendo por lecciones hasta que no se pueda más
  const porLeccion = new Map<number, string[]>();
  for (const p of banco.final) porLeccion.set(p.leccion, [...(porLeccion.get(p.leccion) ?? []), p.id]);
  const turnos = [...porLeccion.values()];
  const retiradas = new Set<string>();
  for (let vuelta = 0; vuelta < 20; vuelta++) {
    for (const ids of turnos) {
      const id = ids[vuelta];
      if (id && porQueNoSeRetira(id, retiradas) === null) retiradas.add(id);
    }
  }
  const activas = banco.final.filter((p) => !retiradas.has(p.id));
  assert.ok(retiradas.size > 0);
  assert.ok(activas.length >= medida.objetivas * 2, `quedan ${activas.length}`);
  const cupo = Math.ceil(medida.objetivas / porLeccion.size);
  for (const n of porLeccion.keys()) assert.ok(activas.filter((p) => p.leccion === n).length > cupo, `la lección ${n} queda con más de ${cupo}`);
  // y la que sigue ya no se puede
  const otra = activas[0];
  assert.ok(porQueNoSeRetira(otra.id, retiradas));
});

test("una lección nunca queda con menos preguntas de las que el examen saca de ella", () => {
  const deLaUno = banco.final.filter((p) => p.leccion === 1).map((p) => p.id);
  const retiradas = new Set<string>();
  let mensaje: string | null = null;
  for (const id of deLaUno) {
    mensaje = porQueNoSeRetira(id, retiradas);
    if (mensaje) break;
    retiradas.add(id);
  }
  assert.ok(mensaje && mensaje.startsWith("La lección 1 quedaría con"), String(mensaje));
});

test("las escritas: siempre quedan al menos 2 (el doble de las que pide el examen)", () => {
  const [a, b] = banco.escritas;
  assert.equal(porQueNoSeRetira(a.id, new Set()), null);
  const no = porQueNoSeRetira(b.id, new Set([a.id]));
  assert.ok(no && no.includes("al menos 2"), String(no));
});

test("las del repaso y las que no existen no se retiran", () => {
  const repaso = Object.values(banco.repaso)[0][0];
  assert.ok(porQueNoSeRetira(repaso.id, new Set())?.includes("no está en el banco"));
  assert.ok(porQueNoSeRetira("no-existe", new Set()));
});

test("la huella del contenido: estable, distinta por materia y sin contar «disponible»", () => {
  const h = huellaDe(materia);
  assert.match(h, /^[0-9a-f]{32}$/);
  assert.equal(huellaDe(materia), h);
  assert.equal(calcularHuella(materia), h);
  assert.notEqual(huellaDe(materiaPorId("n1-oracion")!), h);
  // abrir la materia no cambia la huella; cambiar su texto, sí
  assert.equal(calcularHuella({ ...materia, disponible: !materia.disponible }), h);
  assert.notEqual(calcularHuella({ ...materia, resumen: `${materia.resumen} ` }), h);
  assert.notEqual(calcularHuella({ ...materia, lecciones: materia.lecciones.slice(1) }), h);
});

test("la huella incluye las prácticas de las lecciones: si cambia una frase, la aprobación deja de estar vigente", () => {
  const pm = PRACTICAS_POR_MATERIA.get(materia.id)!;
  assert.ok(Object.keys(pm.lecciones).length > 0);
  // con prácticas, la huella ya no es la de antes
  assert.notEqual(calcularHuella(materia), huellaBase(materia));
  const a = pm.lecciones["n1-salvacion-1"][1] as any;
  const antes = calcularHuella(materia);
  const texto = a.versiones[0].explica;
  a.versiones[0].explica = `${texto} `;
  try {
    assert.notEqual(calcularHuella(materia), antes);
  } finally {
    a.versiones[0].explica = texto;
  }
  assert.equal(calcularHuella(materia), antes);
});

test("la huella incluye el material de apoyo: si cambia lo que dice un mapa, la aprobación deja de estar vigente", () => {
  const m = materiaPorId("n2-panorama-at")!;
  const antes = calcularHuella(m);
  const parada = MAPAS.get("patriarcas")!.capas[0].paradas[0];
  const { texto } = parada;
  parada.texto = `${texto} `;
  try {
    assert.notEqual(calcularHuella(m), antes);
    // (y no toca las materias que no usan ese mapa)
    assert.equal(calcularHuella(materia), huellaDe(materia));
  } finally {
    parada.texto = texto;
  }
  assert.equal(calcularHuella(m), antes);
});

/** La huella de siempre: la ficha, las lecciones y el banco. */
function huellaBase(m: NonNullable<ReturnType<typeof materiaPorId>>): string {
  const { disponible: _disponible, ...ficha } = m;
  const lecciones = m.lecciones.map((l) => CONTENIDO.get(l.id) ?? null);
  return createHash("sha256").update(JSON.stringify({ ficha, lecciones, banco: BANCOS.get(m.id) ?? null })).digest("hex").slice(0, 32);
}

test("la huella suma las prácticas de las lecciones solo en las materias que las tienen", () => {
  const conPracticas = (id: string) => Object.values(PRACTICAS_POR_MATERIA.get(id)?.lecciones ?? {}).some((a) => a.length);
  // sin prácticas, la huella de siempre: sus aprobaciones siguen vigentes
  // (una materia que todavía no tiene ninguna: cuando todas las tengan, esta parte ya no hace falta)
  const idSinNada = Array.from(BANCOS.keys()).find((id) => !conPracticas(id) && !!materiaPorId(id));
  if (idSinNada) {
    const sinNada = materiaPorId(idSinNada)!;
    assert.equal(calcularHuella(sinNada), huellaBase(sinNada), idSinNada);
  }
  // con prácticas, la huella cambia (y si cambian sus prácticas, la aprobación deja de estar vigente)
  const idCon = Array.from(BANCOS.keys()).find((id) => conPracticas(id) && !!materiaPorId(id));
  assert.ok(idCon);
  const m = materiaPorId(idCon)!;
  assert.notEqual(calcularHuella(m), huellaBase(m), idCon);
});

test("el laboratorio ministerial (retirado) ya no entra en la huella de sus tres materias", () => {
  for (const id of ["n3-consejeria-basica", "n3-homiletica-1", "ninez-4"]) {
    const m = materiaPorId(id)!;
    const conPracticas = Object.values(PRACTICAS_POR_MATERIA.get(id)?.lecciones ?? {}).some((a) => a.length);
    if (!conPracticas) assert.equal(calcularHuella(m), huellaBase(m), id);
    assert.ok(!JSON.stringify(m).includes("laboratorio"), id);
  }
});

test("ninguna lección, pregunta ni práctica habla de lo que la academia ya no tiene (24-dic-2026)", () => {
  // los versículos que volvían solos, el repaso y la práctica del día, las metas y los juegos que no daban nota
  const yaNoEsta = /1, 3, 7|repaso del d[ií]a|pr[aá]ctica del d[ií]a|metas de hoy|mis vers[ií]culos|carrera de la luz|reloj de enfoque/i;
  let mirados = 0;
  for (const mapa of [CONTENIDO, BANCOS, PRACTICAS_POR_MATERIA] as Map<string, unknown>[]) {
    for (const [id, contenido] of mapa) {
      const hallado = JSON.stringify(contenido).match(yaNoEsta)?.[0];
      assert.equal(hallado, undefined, `${id} todavía dice «${hallado}»`);
      mirados++;
    }
  }
  assert.ok(mirados > 800, `solo se miraron ${mirados}`);
});
