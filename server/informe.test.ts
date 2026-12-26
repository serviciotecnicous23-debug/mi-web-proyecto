/** Los reportes: las fechas, con qué se comparan, las frases y el libro de Excel (shared/informe.ts y server/informe.ts). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { FUENTES, hojasDelInforme } from "./informe";
import { crearExcel } from "./excel";
import {
  SECCIONES, cuantosDias, enPalabras, fechasDe, fechasDeAntes, granoDe, leerFechas, nombreDeFechas, textoParaCompartir, todasLasMedidas, tramosDeFechas, type Informe, type Serie, type SeccionId,
} from "@shared/informe";

const HOY = "2026-12-25";

test("cada plazo empieza y termina donde dice", () => {
  assert.deepEqual(fechasDe("mes", HOY), { desde: "2026-12-01", hasta: HOY });
  assert.deepEqual(fechasDe("mes-pasado", HOY), { desde: "2026-11-01", hasta: "2026-11-30" });
  assert.deepEqual(fechasDe("mes-pasado", "2026-01-09"), { desde: "2025-12-01", hasta: "2025-12-31" });
  assert.deepEqual(fechasDe("trimestre", HOY), { desde: "2026-10-01", hasta: HOY });
  assert.deepEqual(fechasDe("ano", HOY), { desde: "2026-01-01", hasta: HOY });
  assert.deepEqual(fechasDe("ano-pasado", HOY), { desde: "2025-01-01", hasta: "2025-12-31" });
});

test("se compara con el mismo pedazo del periodo de antes", () => {
  const casos: [string, string, string, string][] = [
    ["2026-12-01", "2026-12-25", "2026-11-01", "2026-11-25"],
    ["2026-11-01", "2026-11-30", "2026-10-01", "2026-10-31"], // un mes entero, con el mes entero
    ["2026-03-01", "2026-03-30", "2026-02-01", "2026-02-28"], // febrero no tiene 30
    ["2026-10-01", "2026-12-25", "2026-07-01", "2026-09-25"],
    ["2026-01-01", "2026-12-25", "2025-01-01", "2025-12-25"],
    ["2026-01-01", "2026-01-20", "2025-12-01", "2025-12-20"], // en enero, lo que va de año es lo que va de mes
    ["2025-01-01", "2025-12-31", "2024-01-01", "2024-12-31"],
    ["2026-12-10", "2026-12-16", "2026-12-03", "2026-12-09"], // fechas sueltas: los mismos días, justo antes
  ];
  for (const [desde, hasta, a, z] of casos) assert.deepEqual(fechasDeAntes({ desde, hasta }), { desde: a, hasta: z }, `${desde} a ${hasta}`);
});

test("las fechas escritas a mano se ordenan, no pasan de hoy y no llegan a más de tres años", () => {
  assert.deepEqual(leerFechas("2026-05-10", "2026-05-01", HOY), { desde: "2026-05-01", hasta: "2026-05-10" });
  assert.deepEqual(leerFechas("2026-12-01", "2027-02-01", HOY), { desde: "2026-12-01", hasta: HOY });
  assert.equal(leerFechas("2027-01-01", "2027-02-01", HOY), null);
  assert.equal(cuantosDias(leerFechas("2020-01-01", HOY, HOY)!), 1096);
  for (const malo of ["", undefined, "2026-13-01", "2026-02-30", "ayer", "2026-1-1", ["2026-01-01"], "2026-01-01' OR 1=1"]) assert.equal(leerFechas(malo, HOY, HOY), null, String(malo));
});

test("los tramos cubren el periodo entero, seguidos y sin pasarse", () => {
  for (const f of [fechasDe("mes", HOY), fechasDe("trimestre", HOY), fechasDe("ano", HOY), { desde: "2026-02-10", hasta: "2026-05-20" }]) {
    const t = tramosDeFechas(f, granoDe(f));
    assert.equal(t[0].inicio, f.desde);
    assert.equal(t.at(-1)!.fin, f.hasta);
    for (let k = 1; k < t.length; k++) assert.equal(cuantosDias({ desde: t[k - 1].fin, hasta: t[k].inicio }), 2);
  }
  assert.equal(granoDe({ desde: "2026-12-01", hasta: "2026-12-31" }), "dia");
  assert.equal(granoDe(fechasDe("trimestre", HOY)), "semana");
  assert.equal(granoDe(fechasDe("ano", HOY)), "mes");
});

test("las fechas se dicen como se hablan", () => {
  assert.equal(nombreDeFechas({ desde: "2026-11-01", hasta: "2026-11-30" }), "noviembre de 2026");
  assert.equal(nombreDeFechas({ desde: "2025-01-01", hasta: "2025-12-31" }), "2025");
  assert.equal(nombreDeFechas(fechasDe("mes", HOY)), "del 1 al 25 de diciembre de 2026");
  assert.equal(nombreDeFechas(fechasDe("trimestre", HOY)), "del 1 de octubre al 25 de diciembre de 2026");
  assert.equal(nombreDeFechas({ desde: "2025-12-20", hasta: "2026-01-05" }), "del 20 de diciembre de 2025 al 5 de enero de 2026");
});

const serie = (total: number, antes: number | null = 0): Serie => ({ total, antes, valores: [total, 0], valoresAntes: [antes ?? 0, 0] });
const informe = (cambios: Record<string, Serie> = {}, mas: Partial<Informe> = {}): Informe => ({
  desde: "2026-12-01", hasta: "2026-12-02", hoy: HOY, antes: { desde: "2026-11-01", hasta: "2026-11-02" }, grano: "dia",
  tramos: [{ inicio: "2026-12-01", fin: "2026-12-01" }, { inicio: "2026-12-02", fin: "2026-12-02" }],
  series: { ...Object.fromEntries(todasLasMedidas().map((d) => [d.id, serie(0)])), ...cambios },
  listas: Object.fromEntries(SECCIONES.map((s) => [s.id, []])) as unknown as Informe["listas"],
  volvieron: { de: 0, n: 0 }, salas: [], totales: [], otrasMonedas: [], sinConfirmar: 0, visitasDesde: null, ...mas,
});

test("cada medida tiene de dónde salir, y ninguna se repite", () => {
  const ids = todasLasMedidas().map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
  const contadas = new Set([...FUENTES.map(([m]) => m), "visitas", "participaron"]);
  assert.deepEqual(ids.filter((x) => !contadas.has(x)), []);
});

test("las frases van en singular y en plural, y sin movimiento lo dicen", () => {
  assert.deepEqual(enPalabras(informe()), ["No hubo movimiento en estas fechas."]);
  const una = enPalabras(informe({ cuentas: serie(1), lecciones: serie(1), aprobadas: serie(1), salas: serie(1), conectados: serie(1), pidieron: serie(1) }));
  assert.deepEqual(una, ["Llegó 1 persona nueva.", "En la academia se completó 1 lección y se aprobó 1 materia.", "En los cursos en vivo hubo 1 solicitud.", "Se hizo 1 reunión en vivo, con 1 conexión."]);
  const varias = enPalabras(informe({ cuentas: serie(12, 9), participaron: serie(30, 40), inscritos: serie(3), lecciones: serie(80), aprobadas: serie(5) }, { volvieron: { de: 40, n: 22 } }));
  assert.deepEqual(varias, [
    "Llegaron 12 personas nuevas, 3 más que antes.", "Participaron 30 personas, 10 menos que antes.", "De las 40 que participaron antes, volvieron 22.",
    "En la academia se inscribieron 3 personas, se completaron 80 lecciones y se aprobaron 5 materias.",
  ]);
});

test("lo que se comparte nunca lleva el dinero", () => {
  const texto = textoParaCompartir(informe({ dinero: serie(1234.5, 900), cuantas: serie(7, 3), cuentas: serie(2) }));
  assert.match(texto, /Llegaron 2 personas nuevas/);
  assert.doesNotMatch(texto, /1[.,]?234|\$|ofrenda/i);
});

test("el libro de Excel lleva todas las hojas, con todas las medidas", () => {
  const i = informe({ dinero: serie(1234.5, 900) }, { listas: { ...informe().listas, cursos: [{ id: "cursos", titulo: "Cursos más pedidos", que: "", filas: [{ nombre: "Homilética 1", n: 4, nota: "2 esperan" }] }] } as Record<SeccionId, Informe["listas"][SeccionId]> });
  const hojas = hojasDelInforme(i, [["Homilética 1", "Ana", "Aprobado", null, new Date(), null]], []);
  assert.deepEqual(hojas.map((h) => h.nombre), ["Resumen", "Día por día", "De dónde sale", "Inscripciones", "En vivo", "Ofrendas"]);
  assert.equal(hojas[0].filas.length, todasLasMedidas().length);
  for (const h of hojas) for (const fila of h.filas) assert.equal(fila.length, h.columnas.length, h.nombre);
  assert.ok(hojas[2].filas.some((x) => x.includes("Homilética 1")));
  assert.equal(crearExcel(hojas).subarray(0, 2).toString(), "PK");
});
