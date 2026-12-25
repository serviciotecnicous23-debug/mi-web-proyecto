// El camino para aprobar una materia (shared/academia-ruta.ts): lo que toca en cada momento.
import { test } from "node:test";
import assert from "node:assert/strict";
import { rutaDeMateria } from "./academia-ruta";
import type { MateriaDetalle } from "./academia-base";
import type { CaminoMateria } from "./practicas";

function materia(o: { leidas?: number; inscrita?: boolean; versiculo?: boolean | null; examen?: Partial<MateriaDetalle["examen"]> | null; estado?: string; minis?: MateriaDetalle["minis"]; breve?: MateriaDetalle["breve"] } = {}): MateriaDetalle {
  const leidas = o.leidas ?? 0;
  return {
    materia: {
      id: "n1-prueba",
      titulo: "Materia de prueba",
      disponible: true,
      lecciones: [1, 2, 3, 4].map((n) => ({ id: `n1-prueba-${n}`, titulo: `Lección ${n}`, minutos: 10, base: "", vista: n <= leidas, completada: n <= leidas })),
    },
    estado: o.estado ?? "en-curso",
    inscrita: o.inscrita === false ? null : "2026-12-01T00:00:00.000Z",
    versiculo: o.versiculo === null ? null : { ref: "Juan 3:16", aprendido: !!o.versiculo, puntaje: null, intentos: 0 },
    examen:
      o.examen === null
        ? null
        : { medida: {}, aprueba: 70, falta: [], intentos: 0, fallos: 0, mejor: null, aprobado: false, enCurso: false, espera: 0, repasar: [], ...o.examen },
    minis: o.minis ?? [],
    breve: o.breve ?? null,
  } as unknown as MateriaDetalle;
}

function camino(o: { leidas?: number; practicas?: (number | null)[]; guiadas?: number[]; final?: number | null; abierta?: boolean; obligatoria?: boolean } = {}): CaminoMateria {
  const leidas = o.leidas ?? 0;
  const practicas = o.practicas ?? [null, null, null, null];
  return {
    paradas: [1, 2, 3, 4].map((n) => ({
      leccion: { id: `n1-prueba-${n}`, titulo: `Lección ${n}`, n, completada: n <= leidas },
      existe: true,
      guiada: (o.guiadas ?? []).includes(n),
      estrellas: 0,
      mejor: practicas[n - 1] ?? null,
      abierta: n <= leidas,
      reto: null,
    })),
    mision: {
      abierta: o.abierta ?? leidas === 4,
      mejor: o.final ?? null,
      falta: (o.abierta ?? leidas === 4) ? null : "Se abre al terminar las 4 lecciones.",
      titulo: "Práctica final",
      estrellas: 0,
      obligatoria: o.obligatoria ?? true,
      cuenta: true,
    },
    obligatoria: o.obligatoria ?? true,
  } as unknown as CaminoMateria;
}

test("(25-dic) lo que quedó a medias va primero, y su botón es seguirlo", () => {
  const c = camino({ leidas: 4, practicas: [null, null, null, null] });
  c.paradas[2].aMedias = { hechas: 3, de: 6 };
  const p = rutaDeMateria(materia({ leidas: 4 }), c)!.siguiente!;
  assert.equal(p.boton, "Seguir la práctica de la lección 3");
  assert.equal(p.href, "/academia/practica/n1-prueba-3");
  assert.match(p.detalle, /vas en 3 de 6/);
  const f = camino({ leidas: 4, practicas: [90, 90, 90, 90] });
  f.mision.aMedias = { hechas: 2, de: 7 };
  const final = rutaDeMateria(materia({ leidas: 4 }), f)!.siguiente!;
  assert.equal(final.boton, "Seguir la práctica final");
  assert.match(final.detalle, /vas en 2 de 7/);
});

test("sin inscripción en la materia no hay camino", () => {
  assert.equal(rutaDeMateria(materia({ inscrita: false }), camino()), null);
});

test("recién inscrito: lo primero es la lección 1, y la práctica final ya se ve obligatoria", () => {
  const r = rutaDeMateria(materia(), camino())!;
  assert.equal(r.siguiente?.clave, "lecciones");
  assert.equal(r.siguiente?.boton, "Empezar la lección 1");
  assert.equal(r.siguiente?.href, "/academia/leccion/n1-prueba-1");
  const final = r.pasos.find((p) => p.clave === "final")!;
  assert.equal(final.estado, "cerrado");
  assert.equal(final.obligatorio, true);
  assert.match(final.detalle, /obligatoria para el examen final/);
  assert.deepEqual(
    r.pasos.map((p) => p.clave),
    ["lecciones", "practicas", "final", "versiculo", "examen"],
  );
});

test("con una lección terminada y su práctica sin hacer, toca la práctica antes de la lección que sigue", () => {
  const r = rutaDeMateria(materia({ leidas: 1 }), camino({ leidas: 1 }))!;
  assert.equal(r.siguiente?.clave, "practicas");
  assert.equal(r.siguiente?.href, "/academia/practica/n1-prueba-1");
  assert.equal(r.siguiente?.boton, "Hacer la práctica de la lección 1");
  // hecha la práctica, sigue la lección 2
  const r2 = rutaDeMateria(materia({ leidas: 1 }), camino({ leidas: 1, practicas: [85, null, null, null] }))!;
  assert.equal(r2.siguiente?.clave, "lecciones");
  assert.equal(r2.siguiente?.boton, "Seguir con la lección 2");
});

test("la práctica guiada de antes no cuenta: el examen pide la práctica con nota", () => {
  const r = rutaDeMateria(materia({ leidas: 4 }), camino({ leidas: 4, practicas: [90, null, 80, 75], guiadas: [2] }))!;
  assert.equal(r.siguiente?.clave, "practicas");
  assert.equal(r.siguiente?.href, "/academia/practica/n1-prueba-2");
});

test("terminadas las lecciones y sus prácticas, toca la práctica final (obligatoria)", () => {
  const r = rutaDeMateria(
    materia({ leidas: 4, examen: { falta: ["aprender el versículo de memoria", "hacer la práctica final de la materia"] } }),
    camino({ leidas: 4, practicas: [90, 85, 80, 75] }),
  )!;
  assert.equal(r.siguiente?.clave, "final");
  assert.equal(r.siguiente?.obligatorio, true);
  assert.equal(r.siguiente?.href, "/academia/practicar/mision/n1-prueba");
  assert.equal(r.siguiente?.boton, "Hacer la práctica final");
  const examen = r.pasos.find((p) => p.clave === "examen")!;
  assert.equal(examen.estado, "cerrado");
  assert.equal(examen.detalle, "Se abre cuando termines lo de arriba. Te falta:");
  // (cada cosa aparte, para que se traduzca sola)
  assert.deepEqual(examen.faltan, ["aprender el versículo de memoria", "hacer la práctica final de la materia"]);
});

test("con la práctica final hecha, falta el versículo y después el examen", () => {
  const r = rutaDeMateria(
    materia({ leidas: 4, examen: { falta: ["aprender el versículo de memoria"] } }),
    camino({ leidas: 4, practicas: [90, 85, 80, 75], final: 82 }),
  )!;
  assert.equal(r.siguiente?.clave, "versiculo");
  assert.equal(r.siguiente?.href, "/academia/materia/n1-prueba#versiculo");
  const listo = rutaDeMateria(materia({ leidas: 4, versiculo: true }), camino({ leidas: 4, practicas: [90, 85, 80, 75], final: 82 }))!;
  assert.equal(listo.siguiente?.clave, "examen");
  assert.equal(listo.siguiente?.boton, "Ir al examen final");
  assert.deepEqual(listo.obligatorios, { hechos: 4, total: 5 });
});

test("aprobada: todo hecho y nada pendiente", () => {
  const r = rutaDeMateria(
    materia({ leidas: 4, versiculo: true, estado: "aprobada", examen: { aprobado: true } }),
    camino({ leidas: 4, practicas: [90, 85, 80, 75], final: 82, obligatoria: false }),
  )!;
  assert.equal(r.aprobada, true);
  assert.equal(r.siguiente, null);
  assert.ok(r.pasos.every((p) => p.estado === "hecho"));
});

test("sin el camino de prácticas (cargando o sin prácticas), la ruta sale sin esos pasos", () => {
  const r = rutaDeMateria(materia({ leidas: 2 }), null)!;
  assert.deepEqual(
    r.pasos.map((p) => p.clave),
    ["lecciones", "versiculo", "examen"],
  );
  assert.equal(r.siguiente?.boton, "Seguir con la lección 3");
});

test("mini pruebas y escrito breve: entran en la nota y se abren cuando se puede", () => {
  const r = rutaDeMateria(
    materia({
      leidas: 4,
      versiculo: true,
      minis: [
        { n: 1, lecciones: [1, 2], intentos: 1, mejor: 80, enCurso: false, falta: [], cerrado: null },
        { n: 2, lecciones: [3, 4], intentos: 0, mejor: null, enCurso: false, falta: [], cerrado: null },
      ],
      breve: { entregas: 0, maxEntregas: 2, mejor: null, falta: ["completar las 4 lecciones"] },
    }),
    camino({ leidas: 4, practicas: [90, 85, 80, 75], final: 82 }),
  )!;
  assert.equal(r.siguiente?.clave, "minis");
  assert.equal(r.siguiente?.href, "/academia/mini/n1-prueba/2");
  assert.equal(r.siguiente?.obligatorio, false);
  const breve = r.pasos.find((p) => p.clave === "breve")!;
  assert.equal(breve.estado, "cerrado");
  assert.equal(breve.detalle, "Para escribirlo te falta:");
  assert.deepEqual(breve.faltan, ["completar las 4 lecciones"]);
});
