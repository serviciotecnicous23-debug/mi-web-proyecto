// El resumen del panel de administración: los tramos de cada periodo y cómo se compara cada cifra con la de antes.
import test from "node:test";
import assert from "node:assert/strict";
import { MEDIDAS, PERIODOS, cambioDe, fraseDelResumen, horaEnPalabras, masDias, mejorMomento, periodoDe, sumarEnTramos, tramoDelDia, tramosDe, type SerieMedida } from "./admin-resumen";

const HOY = "2026-12-25";

test("los tramos de cada periodo van seguidos, terminan hoy y se comparan con otros tantos", () => {
  const cuantos: Record<number, number> = { 7: 7, 30: 30, 90: 13, 365: 12 };
  for (const { id } of PERIODOS) {
    for (const hoy of [HOY, "2027-03-01", "2028-02-29", "2027-01-31"]) {
      const { ahora, antes } = tramosDe(id, hoy);
      assert.equal(ahora.length, cuantos[id], `${id}`);
      assert.equal(antes.length, ahora.length);
      assert.equal(ahora.at(-1)!.fin, hoy, `${id} ${hoy}: termina hoy`);
      for (const t of [ahora, antes]) {
        t.forEach((x, i) => {
          assert.ok(x.inicio <= x.fin, `${id} ${hoy} ${JSON.stringify(x)}`);
          if (i) assert.equal(x.inicio, masDias(t[i - 1].fin, 1), `${id} ${hoy}: sin huecos en ${x.inicio}`);
        });
      }
      assert.ok(antes.at(-1)!.fin < ahora[0].inicio || id === 365, "el de antes termina antes de empezar este");
      if (id !== 365) assert.equal(masDias(antes.at(-1)!.fin, 1), ahora[0].inicio);
    }
  }
  const ano = tramosDe(365, HOY);
  assert.deepEqual(ano.ahora[0], { inicio: "2026-01-01", fin: "2026-01-31" });
  assert.deepEqual(ano.ahora.at(-1), { inicio: "2026-12-01", fin: HOY });
  assert.deepEqual(ano.antes.at(-1), { inicio: "2025-12-01", fin: "2025-12-25" }, "el mes de hoy se compara con el mismo pedazo");
  assert.deepEqual(tramosDe(365, "2028-02-29").antes.at(-1), { inicio: "2027-02-01", fin: "2027-02-28" });
  assert.deepEqual(tramosDe(365, "2028-03-10").antes[11 - 1], { inicio: "2027-02-01", fin: "2027-02-28" });
});

test("cada día cae en su tramo y lo de afuera no suma", () => {
  const { ahora } = tramosDe(90, HOY);
  assert.equal(tramoDelDia(ahora, HOY), 12);
  assert.equal(tramoDelDia(ahora, ahora[0].inicio), 0);
  assert.equal(tramoDelDia(ahora, masDias(ahora[0].inicio, -1)), -1);
  assert.equal(tramoDelDia(ahora, masDias(HOY, 1)), -1);
  assert.equal(tramoDelDia([], HOY), -1);
  const v = sumarEnTramos([{ dia: HOY, n: 2 }, { dia: masDias(HOY, -6), n: 3 }, { dia: masDias(HOY, -7), n: 5 }, { dia: "2020-01-01", n: 99 }], ahora);
  assert.deepEqual([v[12], v[11], v.reduce((a, b) => a + b, 0)], [5, 5, 10]);
});

test("el cambio se dice con cuántas, y con porcentaje solo cuando hay bastante", () => {
  const f = "los 7 días de antes";
  assert.equal(cambioDe(5, null, f), null, "sin con qué comparar, no se compara");
  assert.deepEqual(cambioDe(4, 4, f), { texto: "igual", tono: "igual", largo: "Igual que en los 7 días de antes." });
  assert.deepEqual(cambioDe(4, 0, f), { texto: "+4", tono: "nuevo", largo: "En los 7 días de antes no hubo." });
  assert.deepEqual(cambioDe(4, 1, f), { texto: "+3", tono: "sube", largo: "3 más que en los 7 días de antes (fueron 1)." });
  assert.deepEqual(cambioDe(0, 6, f), { texto: "−6", tono: "baja", largo: "6 menos que en los 7 días de antes (fueron 6)." });
  assert.equal(cambioDe(30, 20, f)!.texto, "+50 %");
  assert.equal(cambioDe(15, 20, f)!.texto, "−25 %");
  assert.equal(cambioDe(1001, 1000, f)!.texto, "+1", "menos del 1 % se dice con la cifra");
});

test("el saludo cuenta lo que pasó, en singular y en plural", () => {
  const con = (v: Partial<Record<string, number>>) => ({ periodo: 7 as const, medidas: MEDIDAS.map((m): SerieMedida => ({ id: m.id, total: v[m.id] ?? 0, antes: 0, valores: [], valoresAntes: [] })) });
  assert.equal(fraseDelResumen(con({})), "En los últimos 7 días no hubo movimiento en la web.");
  assert.equal(fraseDelResumen(con({ cuentas: 1 })), "En los últimos 7 días llegó 1 persona nueva.");
  assert.equal(fraseDelResumen(con({ cuentas: 5, participaron: 1, lecciones: 34, aprobadas: 1 })), "En los últimos 7 días llegaron 5 personas nuevas, 1 participó, se completaron 34 lecciones y se aprobó 1 materia.");
});

test("el mejor momento sale de las dos horas seguidas con más gente", () => {
  const h = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
  assert.equal(mejorMomento(h), null);
  h[6][19] = 6;
  h[6][20] = 7;
  h[2][9] = 9;
  assert.deepEqual(mejorMomento(h), { dia: "domingo", de: "7 p. m.", a: "9 p. m.", n: 13 });
  h[0][23] = 40;
  assert.deepEqual(mejorMomento(h), { dia: "lunes", de: "10 p. m.", a: "12 a. m.", n: 40 });
  assert.deepEqual([0, 1, 11, 12, 13, 23].map(horaEnPalabras), ["12 a. m.", "1 a. m.", "11 a. m.", "12 p. m.", "1 p. m.", "11 p. m."]);
});

test("un periodo que no existe es el de 30 días", () => {
  assert.deepEqual(["7", 90, "365", "x", undefined, "8"].map(periodoDe), [7, 90, 365, 30, 30, 30]);
});
