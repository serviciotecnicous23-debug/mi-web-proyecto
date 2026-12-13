// Las metas del día (shared/academia-metas.ts): se eligen igual todo el día, una por grupo y a la medida del ritmo; se
// cuentan como las ve el alumno (la racha, como el reproductor) y nada de lo que dicen tiene género.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  METAS,
  META_POR_ID,
  PREMIO_BONO,
  cuantoLleva,
  elegirMetas,
  mejorSeguidas,
  pasoBien,
  progresoDe,
  ritmoDe,
  type HechosDelDia,
  type PasoDelDia,
  type Ritmo,
} from "./academia-metas";

const RITMOS: Ritmo[] = ["nuevo", "constante", "fuerte"];

test("cada día salen tres metas, una de cada grupo, iguales todo el día y a la medida del ritmo", () => {
  for (const ritmo of RITMOS) {
    for (const conRepasos of [true, false]) {
      for (let d = 1; d <= 28; d++) {
        const dia = `2026-12-${String(d).padStart(2, "0")}`;
        const a = elegirMetas(7, dia, ritmo, conRepasos);
        assert.deepEqual(a, elegirMetas(7, dia, ritmo, conRepasos), "otra vez el mismo día: las mismas");
        assert.deepEqual(a.map((m) => m.grupo), ["a", "b", "c"]);
        for (const m of a) {
          assert.ok(m.ritmos.includes(ritmo), `${m.id} no es para ${ritmo}`);
          if (!conRepasos) assert.notEqual(m.id, "dia", "sin repasos no se pide la práctica del día");
        }
      }
    }
  }
});

test("con los días salen todas las metas de su ritmo (no siempre las mismas)", () => {
  for (const ritmo of RITMOS) {
    const vistas = new Set<string>();
    for (let k = 0; k < 120; k++) for (const m of elegirMetas(1000 + k, "2026-12-12", ritmo, true)) vistas.add(m.id);
    const posibles = METAS.filter((m) => m.ritmos.includes(ritmo)).map((m) => m.id);
    assert.deepEqual([...vistas].sort(), [...posibles].sort(), ritmo);
  }
});

test("el ritmo sale de las prácticas de la semana", () => {
  assert.equal(ritmoDe(0), "nuevo");
  assert.equal(ritmoDe(2), "nuevo");
  assert.equal(ritmoDe(3), "constante");
  assert.equal(ritmoDe(9), "constante");
  assert.equal(ritmoDe(10), "fuerte");
});

test("el catálogo: ids únicos, premios y objetivos positivos, textos sin género", () => {
  assert.equal(META_POR_ID.size, METAS.length);
  assert.ok(PREMIO_BONO > 0);
  const conGenero = /\b(list|segur|content|preparad|atent|cansad)[oa]s?\b/i;
  for (const m of METAS) {
    assert.ok(m.objetivo > 0 && m.premio > 0, m.id);
    assert.ok(m.texto.length <= 40, `${m.id}: texto largo`);
    assert.ok(!conGenero.test(m.texto), `${m.id}: «${m.texto}» tiene género`);
  }
});

const nada: HechosDelDia = { terminadas: 0, segundos: 0, seguidas: 0, mejorNota: 0, aciertos: 0, lecciones: 0, delDia: 0 };

test("cada meta cuenta lo suyo", () => {
  const h: HechosDelDia = { terminadas: 2, segundos: 619, seguidas: 6, mejorNota: 85, aciertos: 17, lecciones: 1, delDia: 1 };
  assert.equal(progresoDe("terminar-1", h), 2);
  assert.equal(progresoDe("minutos-10", h), 10);
  assert.equal(progresoDe("seguidas-5", h), 6);
  assert.equal(progresoDe("nota-90", h), 85);
  assert.equal(progresoDe("aciertos-25", h), 17);
  assert.equal(progresoDe("lecciones-2", h), 1);
  assert.equal(progresoDe("dia", h), 1);
  for (const m of METAS) assert.equal(progresoDe(m.id, nada), 0, m.id);
});

const p = (intento: number, clave: string, puntaje: number, pieza = "opciones"): PasoDelDia => ({ intento, clave, pieza, puntaje });

test("la racha: como en el reproductor, por práctica, y los volteos que no aciertan no la cortan", () => {
  // 3 bien, 1 mal, 2 bien: la mejor es 3
  assert.equal(mejorSeguidas([p(1, "a", 1), p(1, "b", 1), p(1, "c", 1), p(1, "d", 0), p(1, "e", 1), p(1, "f", 1)], new Set()), 3);
  // cada práctica empieza de cero
  assert.equal(mejorSeguidas([p(1, "a", 1), p(1, "b", 1), p(2, "a", 1), p(2, "b", 1), p(2, "c", 1)], new Set()), 3);
  // la memoria: un volteo que no es pareja no corta la racha...
  const memoria = new Set(["1|m"]);
  assert.equal(mejorSeguidas([p(1, "a", 1), p(1, "m", 0), p(1, "m", 1), p(1, "m", 1), p(1, "b", 1)], memoria), 4);
  // ...pero si el último paso de la actividad sale mal, sí
  assert.equal(mejorSeguidas([p(1, "a", 1), p(1, "m", 1), p(1, "m", 0), p(1, "b", 1)], memoria), 2);
  // un paso a medias corta la racha; «Explícalo» con 80 cuenta como acierto
  assert.equal(mejorSeguidas([p(1, "a", 1), p(1, "b", 0.6), p(1, "c", 1)], new Set()), 1);
  assert.equal(mejorSeguidas([p(1, "a", 1), p(1, "x", 0.8, "explica"), p(1, "c", 1)], new Set()), 3);
  assert.equal(mejorSeguidas([], new Set()), 0);
});

test("un paso sale bien igual que en la devolución del servidor", () => {
  assert.equal(pasoBien(1, "opciones"), true);
  assert.equal(pasoBien(0.999, "opciones"), true);
  assert.equal(pasoBien(0.9, "opciones"), false);
  assert.equal(pasoBien(0.8, "explica"), true);
  assert.equal(pasoBien(0.79, "explica"), false);
});

test("lo que se ve de cada meta", () => {
  assert.equal(cuantoLleva({ id: "seguidas-5", objetivo: 5, progreso: 2 }), "2 de 5");
  assert.equal(cuantoLleva({ id: "seguidas-5", objetivo: 5, progreso: 9 }), "5 de 5");
  assert.equal(cuantoLleva({ id: "minutos-10", objetivo: 10, progreso: 4 }), "4 de 10 min");
  assert.equal(cuantoLleva({ id: "nota-80", objetivo: 80, progreso: 72 }), "Tu mejor nota de hoy: 72");
  assert.equal(cuantoLleva({ id: "nota-80", objetivo: 80, progreso: 0 }), "Todavía sin nota hoy");
});
