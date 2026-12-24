// La tabla de los alumnos del panel (shared/academia-tabla.ts): el avance del nivel, los puestos y los grupos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ATAJOS, avanceTotal, enHoras, enOrden, motivoDe, pctDeNivel, puestosDe, situacionDe, type AlumnoTabla, type AtajoAlumnos, type DatosTabla } from "./academia-tabla";

const AHORA = Date.parse("2026-12-24T18:00:00Z");
const hace = (dias: number) => new Date(AHORA - dias * 86_400_000).toISOString();

function alumno(userId: number, tabla: Partial<DatosTabla> = {}, fila: Partial<AlumnoTabla> = {}): AlumnoTabla {
  return {
    userId, nombre: `Alumno ${String(userId).padStart(2, "0")}`, matricula: `AF-${userId}`, promocion: 2026, pais: "México", ciudad: "", iglesia: "",
    estatus: { clave: "activo", texto: "Estudiante", nivel: 1, honores: false },
    materias: 1, aprobadas: 0, enCurso: ["Salvación"], lecciones: 3, desde: hace(20), ultima: hace(1),
    ...fila,
    tabla: {
      puntaje: 40, deAprobadas: 0, promedio: null, nivel: 1, nivelNombre: "Fundamentos", nivelPct: 10, completos: 0, especialidades: 0, ahora: null, listas: 0, dificultades: 0,
      semanas: [0, 0, 0, 0, 0, 0, 0, 0], minutosTotal: 0, metaSemanal: 120, porLeccion: null, foto: null, ...tabla,
    },
  };
}
const cumple = (id: AtajoAlumnos, a: AlumnoTabla) => ATAJOS.find((x) => x.id === id)!.cumple(a, AHORA);

test("el avance del nivel cuenta cada lección, cada examen final y el cierre del nivel", () => {
  const dos = (h1: number, a1: boolean, h2 = 0, a2 = false) => [{ de: 4, hechas: h1, aprobada: a1 }, { de: 4, hechas: h2, aprobada: a2 }];
  assert.equal(pctDeNivel(dos(0, false), false), 0);
  // 2 de 11 pasos: (4 lecciones + 1 examen) × 2 materias + 1 cierre
  assert.equal(pctDeNivel(dos(2, false), false), 18);
  assert.ok(pctDeNivel(dos(4, false), false) < pctDeNivel(dos(4, true), false), "aprobar suma el paso del examen");
  assert.equal(pctDeNivel(dos(0, true), false), pctDeNivel(dos(4, true), false), "aprobada cuenta entera, aunque no abriera las lecciones (suficiencia)");
  assert.equal(pctDeNivel(dos(4, true, 4, true), false), 91, "todo aprobado y sin cerrar: todavía no es 100");
  assert.equal(pctDeNivel(dos(4, true, 4, true), true), 100);
  assert.equal(pctDeNivel(dos(9, false), false), pctDeNivel(dos(4, false), false), "nunca más lecciones de las que tiene");
  assert.equal(pctDeNivel([{ de: 200, hechas: 1, aprobada: false }], false), 1, "con algo hecho nunca se ve en 0");
  assert.equal(pctDeNivel(Array.from({ length: 8 }, () => ({ de: 40, hechas: 40, aprobada: true })), false), 99, "sin cerrar nunca se ve en 100");
  assert.equal(pctDeNivel([], false), 0);
});

test("el avance total pone siempre primero a quien va en un nivel más alto", () => {
  assert.ok(avanceTotal({ nivel: 2, nivelPct: 0 }) > avanceTotal({ nivel: 1, nivelPct: 99 }));
  assert.equal(avanceTotal({ nivel: 5, nivelPct: 100 }), 500);
});

test("los puestos salen del puntaje o del avance, y a iguales comparten el puesto", () => {
  const xs = [
    alumno(1, { puntaje: 180, nivel: 1, nivelPct: 40 }),
    alumno(2, { puntaje: 300, nivel: 1, nivelPct: 60 }),
    alumno(3, { puntaje: 180, nivel: 1, nivelPct: 40 }),
    alumno(4, { puntaje: 90, nivel: 2, nivelPct: 5 }),
    alumno(5, { puntaje: 0, nivelPct: 0 }, { lecciones: 0 }),
    alumno(6, { puntaje: 500, nivelPct: 90 }, { estatus: { clave: "retirado", texto: "Retirado", nivel: 1, honores: false } }),
  ];
  assert.deepEqual([...puestosDe(xs, "puntaje")].sort((a, b) => a[0] - b[0]), [[1, 2], [2, 1], [3, 2], [4, 4]]);
  assert.deepEqual([...puestosDe(xs, "avance")].sort((a, b) => a[0] - b[0]), [[1, 3], [2, 2], [3, 3], [4, 1]]);
  // en la lista salen todos: los que van en carrera, quien no empezó y, al final, quien se retiró
  assert.deepEqual(enOrden(xs, "puntaje").map((a) => a.userId), [2, 1, 3, 4, 5, 6]);
  assert.deepEqual(xs.map((a) => a.userId), [1, 2, 3, 4, 5, 6], "no cambia la lista que recibe");
});

test("con el mismo puntaje va antes el mejor promedio", () => {
  const xs = [alumno(1, { puntaje: 180, promedio: 80 }), alumno(2, { puntaje: 180, promedio: 95 })];
  assert.deepEqual([...puestosDe(xs, "puntaje")], [[2, 1], [1, 2]]);
});

test("cómo va cada uno, en una palabra", () => {
  const con = (clave: string) => ({ estatus: { clave: clave as any, texto: "", nivel: 1, honores: false } });
  assert.equal(situacionDe(alumno(1)), "al-dia");
  assert.equal(situacionDe(alumno(1, {}, { lecciones: 0 })), "sin-empezar");
  assert.equal(situacionDe(alumno(1, {}, { lecciones: 0, aprobadas: 1 })), "al-dia", "aprobó por suficiencia: ya empezó");
  assert.equal(situacionDe(alumno(1, {}, { alertas: { alta: 1, media: 2, titulos: [] } })), "atender");
  assert.equal(situacionDe(alumno(1, {}, { alertas: { alta: 0, media: 2, titulos: [] } })), "mirar");
  assert.equal(situacionDe(alumno(1, {}, con("pausa"))), "pausa");
  assert.equal(situacionDe(alumno(1, {}, con("graduado"))), "graduado");
  assert.equal(situacionDe(alumno(1, {}, { ...con("retirado"), alertas: { alta: 1, media: 0, titulos: [] } })), "retirado");
});

test("lo que le cuesta también se ve en la tabla, con su porqué", () => {
  assert.equal(situacionDe(alumno(1, { dificultades: 1 })), "al-dia", "una sola lección difícil es normal");
  const dos = alumno(1, { dificultades: 3 });
  assert.equal(situacionDe(dos), "mirar");
  assert.equal(motivoDe(dos), "Le cuestan 3 lecciones");
  assert.equal(motivoDe(alumno(1)), null);
  // la alerta manda sobre las dificultades: es lo primero que hay que atender
  assert.equal(motivoDe(alumno(1, { dificultades: 3 }, { alertas: { alta: 1, media: 0, titulos: ["Lleva 20 días sin estudiar"] } })), "Lleva 20 días sin estudiar");
  assert.equal(motivoDe(alumno(1, {}, { lecciones: 0, desde: new Date(Date.now() - 3 * 86_400_000 - 1000).toISOString() })), "Se inscribió hace 3 días");
  assert.ok(cumple("dificultad", alumno(1, { dificultades: 1 })));
  assert.ok(!cumple("dificultad", alumno(1)));
});

test("los grupos de un toque", () => {
  const alerta = { alertas: { alta: 1, media: 0, titulos: ["x"] } };
  assert.ok(cumple("ayuda", alumno(1, {}, alerta)));
  assert.ok(!cumple("ayuda", alumno(1)));
  assert.ok(cumple("sin-empezar", alumno(1, {}, { lecciones: 0 })));
  assert.ok(cumple("sin-estudiar", alumno(1, {}, { ultima: hace(7) })));
  assert.ok(!cumple("sin-estudiar", alumno(1, {}, { ultima: hace(6) })));
  assert.ok(!cumple("sin-estudiar", alumno(1, {}, { ultima: hace(30), enCurso: [] })), "sin nada en curso no está detenido");
  assert.ok(cumple("falta-poco", alumno(1, { listas: 1 })), "tiene una materia lista para el examen");
  assert.ok(cumple("falta-poco", alumno(1, { nivelPct: 85 })));
  assert.ok(!cumple("falta-poco", alumno(1, { nivelPct: 100 })));
  assert.ok(cumple("al-dia", alumno(1)));
  assert.ok(!cumple("al-dia", alumno(1, {}, alerta)));
});

test("los minutos en palabras cortas", () => {
  assert.deepEqual([0, 45, 60, 80, 125.4].map(enHoras), ["0 min", "45 min", "1 h", "1 h 20 min", "2 h 5 min"]);
});
