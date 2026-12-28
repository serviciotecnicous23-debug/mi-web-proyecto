// Quién entra y cuánto tiempo está (shared/actividad.ts): npx tsx --test shared/actividad.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import {
  PLAZOS_ACTIVIDAD, ayerAEstaHora, deHoraAHora, desdeLas, detalleDe, fechasDelPlazo, horaDe, losDeAntes, ordenarActivas, partesEnOrden, porHoras, promedioDe, sueleVenir, suNombre, type PersonaActiva,
} from "./actividad";
import { cuantosDias } from "./informe";

const HOY = "2026-12-27";
/** Un momento de la sede (en diciembre, seis horas detrás de la hora universal). */
const tx = (dia: string, hora: string) => Date.parse(`${dia}T${hora}:00-06:00`);
const iso = (hora: string, dia = HOY) => new Date(tx(dia, hora)).toISOString();

test("cada plazo trae los días que dice, y se compara con los mismos días justo antes", () => {
  const dias = { hoy: 1, ayer: 1, semana: 7, mes: 30, trimestre: 90 } as const;
  for (const { id } of PLAZOS_ACTIVIDAD) {
    if (id === "fechas") continue;
    const f = fechasDelPlazo(id, HOY);
    assert.equal(cuantosDias(f), dias[id], id);
    assert.equal(f.hasta, id === "ayer" ? "2026-12-26" : HOY, id);
    const antes = losDeAntes(f);
    assert.equal(cuantosDias(antes), dias[id], id);
    assert.equal(cuantosDias({ desde: antes.desde, hasta: f.hasta }), 2 * dias[id], id); // sin huecos ni días repetidos
  }
  assert.deepEqual(losDeAntes({ desde: HOY, hasta: HOY }), { desde: "2026-12-26", hasta: "2026-12-26" });
  assert.deepEqual(losDeAntes(fechasDelPlazo("semana", "2027-01-03")), { desde: "2026-12-21", hasta: "2026-12-27" });
});

test("el tiempo de cada visita se reparte entre las horas que ocupó, sin perder ni sumar", () => {
  const p = porHoras([
    { persona: 1, empezo: tx(HOY, "08:40"), ultima: tx(HOY, "10:20"), segundos: 6000 }, // 20 min, 60 y 20
    { persona: 1, empezo: tx(HOY, "10:50"), ultima: tx(HOY, "10:55"), segundos: 300 },
    { persona: 2, empezo: tx(HOY, "10:00"), ultima: tx(HOY, "10:00"), segundos: 0 }, // pasó un momento: cuenta como persona
  ]);
  assert.deepEqual([p.personas[8], p.personas[9], p.personas[10], p.personas[11]], [1, 1, 2, 0]);
  assert.deepEqual([p.tiempo[8], p.tiempo[9], p.tiempo[10], p.tiempo[11]], [1200, 3600, 1500, 0]);
  assert.equal(p.tiempo.reduce((a, b) => a + b, 0), 6300);
  assert.equal(p.quienes.size, 2);
});

test("hoy se compara con ayer hasta la misma hora", () => {
  const pasos = [
    { persona: 1, empezo: tx("2026-12-26", "09:00"), ultima: tx("2026-12-26", "09:40"), segundos: 2400 },
    { persona: 2, empezo: tx("2026-12-26", "18:00"), ultima: tx("2026-12-26", "18:30"), segundos: 1800 },
  ];
  const alas920 = porHoras(pasos, tx("2026-12-26", "09:20"));
  assert.deepEqual([alas920.quienes.size, alas920.tiempo[9], alas920.tiempo[18]], [1, 1200, 0]);
  assert.equal(porHoras(pasos).quienes.size, 2);
});

test("ayer a esta misma hora, también los domingos en que cambia la hora", () => {
  const dia = 86_400_000;
  assert.equal(ayerAEstaHora(tx(HOY, "15:20")), tx("2026-12-26", "15:20"));
  const [marzo, noviembre] = [Date.parse("2027-03-14T15:00:00-05:00"), Date.parse("2027-11-07T20:00:00-06:00")];
  assert.equal(ayerAEstaHora(marzo), Date.parse("2027-03-13T15:00:00-06:00")); // el domingo tuvo 23 horas
  assert.equal(ayerAEstaHora(noviembre), Date.parse("2027-11-06T20:00:00-05:00")); // y este, 25
  // cerca de la medianoche tampoco se va de día, y los demás días son 24 horas justas
  assert.equal(ayerAEstaHora(Date.parse("2027-03-15T00:30:00-05:00")), Date.parse("2027-03-14T00:30:00-06:00"));
  for (let t = tx(HOY, "00:10"); t < tx(HOY, "00:10") + dia; t += 1_700_000) assert.equal(ayerAEstaHora(t), t - dia);
});

test("quien estaba en la página a medianoche no sale en la madrugada del mismo día", () => {
  const p = porHoras([{ persona: 1, empezo: tx(HOY, "23:50"), ultima: tx(HOY, "23:50") + 640_000, segundos: 640 }]);
  assert.deepEqual([p.personas[0], p.personas[23], p.tiempo[0], p.tiempo[23]], [0, 1, 0, 640]);
});

test("los cambios de hora del año no desordenan las horas", () => {
  // el 8 de marzo de 2026 las 2 a. m. no existen; el 1 de noviembre, la 1 a. m. pasa dos veces
  const marzo = porHoras([{ persona: 1, empezo: Date.parse("2026-03-08T01:30:00-06:00"), ultima: Date.parse("2026-03-08T03:30:00-05:00"), segundos: 3600 }]);
  assert.deepEqual([marzo.tiempo[1], marzo.tiempo[2], marzo.tiempo[3]], [1800, 0, 1800]);
  const noviembre = porHoras([{ persona: 1, empezo: Date.parse("2026-11-01T01:00:00-05:00"), ultima: Date.parse("2026-11-01T02:00:00-06:00"), segundos: 7200 }]);
  assert.deepEqual([noviembre.tiempo[1], noviembre.tiempo[2]], [7200, 0]);
});

test("a qué hora suele estar: solo si de verdad tiene una hora", () => {
  const horas = (h: Record<number, number>) => Array.from({ length: 24 }, (_, i) => h[i] ?? 0);
  assert.deepEqual(sueleVenir(horas({ 19: 3000, 20: 4000, 21: 1000, 7: 500 })), { de: 19, a: 22 });
  assert.deepEqual(sueleVenir(horas({ 23: 3000, 0: 3000 })), { de: 22, a: 1 }); // la noche sigue después de las doce
  assert.equal(sueleVenir(horas({ 19: 1700 })), null); // casi nada todavía
  assert.equal(sueleVenir(Array(24).fill(1000)), null); // a cualquier hora
});

test("el promedio no se inventa cuando no hubo nadie", () => {
  assert.deepEqual([promedioDe(600, 4), promedioDe(0, 0), promedioDe(600, 0), promedioDe(600, null)], [150, 0, 0, 0]);
});

test("las horas, escritas como se dicen en Texas", () => {
  assert.equal(horaDe(iso("08:14")), "8:14 a. m.");
  assert.equal(horaDe(iso("00:05")), "12:05 a. m.");
  assert.equal(horaDe("2026-07-01T17:00:00Z"), "12:00 p. m."); // en verano, cinco horas
  assert.equal(deHoraAHora(iso("08:14"), iso("09:52")), "8:14 a 9:52 a. m.");
  assert.equal(deHoraAHora(iso("11:40"), iso("13:05")), "11:40 a. m. a 1:05 p. m.");
  assert.equal(deHoraAHora(iso("11:40"), iso("13:05"), "y"), "11:40 a. m. y 1:05 p. m.");
  assert.equal(deHoraAHora(iso("08:14"), iso("08:14")), "8:14 a. m.");
  assert.deepEqual([desdeLas(iso("13:05")), desdeLas(iso("11:05")), desdeLas(iso("12:00"))], ["desde la 1:05 p. m.", "desde las 11:05 a. m.", "desde las 12:00 p. m."]);
});

const persona = (id: number, x: Partial<PersonaActiva> = {}): PersonaActiva => ({
  id, username: `p${id}`, displayName: `Persona ${id}`, avatarUrl: null, role: "miembro", isActive: true, pendienteRevision: false,
  segundos: 600, visitas: 1, paginas: 2, dias: 1, entro: iso("08:14"), salio: iso("09:52"), partes: { academia: 400, radio: 200 }, parte: "radio", aparatos: ["telefono"], ...x,
});

test("lo que dice debajo del nombre", () => {
  const p = persona(1);
  assert.equal(detalleDe(p, true), "8:14 a 9:52 a. m. · Academia"); // la parte donde más estuvo, no la última
  assert.equal(detalleDe({ ...p, visitas: 3 }, true), "3 visitas entre 8:14 y 9:52 a. m. · Academia");
  // de quien sigue en la página, a qué hora entró: el tiempo de su renglón es el de todo el día
  assert.equal(detalleDe(p, true, { sigue: true }), "desde las 8:14 a. m. · Academia");
  assert.equal(detalleDe({ ...p, visitas: 3 }, true, { sigue: true }), "3 visitas desde las 8:14 a. m. · Academia");
  assert.equal(detalleDe({ ...p, dias: 5, visitas: 9 }, false), "5 días · 9 visitas · Academia");
  // con días de antes de medir el tiempo, las visitas no serían todas
  assert.equal(detalleDe({ ...p, dias: 5, visitas: 3 }, false, { todoMedido: false }), "5 días · Academia");
  // de antes de que se midiera el tiempo solo se sabe el día y la última hora
  const vieja = { ...p, segundos: 0, visitas: 0, entro: null, partes: {}, parte: null };
  assert.equal(detalleDe(vieja, true), "9:52 a. m.");
  assert.equal(detalleDe(vieja, false), "1 día");
  assert.match(detalleDe({ ...p, dias: 5, visitas: 9 }, false, { conUltima: true }), /, 9:52 a\. m\. · 5 días · 9 visitas$/);
});

test("los cuatro órdenes de la lista, siempre iguales si hay empate", () => {
  const gente = [
    persona(1, { displayName: "Óscar", segundos: 100, dias: 9, salio: iso("10:00") }),
    persona(2, { displayName: " ", username: "beto", segundos: 900, dias: 2, salio: iso("08:00") }),
    persona(3, { displayName: "Ana", segundos: 100, dias: 9, salio: iso("12:00") }),
    persona(4, { displayName: "Zoe", segundos: 0, dias: 1, salio: iso("13:00") }),
  ];
  const ids = (o: Parameters<typeof ordenarActivas>[1]) => ordenarActivas(gente, o).map((p) => p.id);
  assert.deepEqual(ids("tiempo"), [2, 3, 1, 4]);
  assert.deepEqual(ids("dias"), [3, 1, 2, 4]);
  assert.deepEqual(ids("reciente"), [4, 3, 1, 2]);
  assert.deepEqual(ids("nombre"), [3, 2, 1, 4]); // la tilde no manda a Óscar al final
  assert.equal(suNombre(gente[1]), "beto");
  assert.deepEqual(gente.map((p) => p.id), [1, 2, 3, 4]); // no cambia la lista que recibe
});

test("las partes, de más a menos, y sin las que no tienen tiempo", () => {
  assert.deepEqual(partesEnOrden({ radio: 5, academia: 90, juegos: 0 }), [["academia", 90], ["radio", 5]]);
});
