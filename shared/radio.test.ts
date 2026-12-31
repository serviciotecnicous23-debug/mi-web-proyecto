// La programación de la radio que ve la Administración: el horario público de AzuraCast y la copia que queda de respaldo.
import { test } from "node:test";
import assert from "node:assert/strict";
import { RADIO_TIMEZONE, RADIO_WEEKLY_SCHEDULE, diaDeRadio, getRadioNow, leerHorario } from "./radio";

/** Un bloque como los da AzuraCast: con la hora de la emisora y acabando un minuto antes de la hora. */
const bloque = (id: number, name: string, start: string, end: string) => ({
  id, type: "playlist", name, title: name, description: `Playlist: ${name}`,
  start_timestamp: Date.parse(start) / 1000, start, end_timestamp: Date.parse(end) / 1000, end, is_now: false,
});
const ADORACION = "Adoracion y ministracion continua", ALABANZA = "Alabanza y coros renovados", PREDICAS = "Predicas programadas separadas";
/** Lo que respondió la radio el 31-dic-2026 (hora de invierno: seis horas menos que UTC). */
const DE_VERDAD = [
  [ADORACION, 0, 4], [PREDICAS, 5, 5], [ALABANZA, 6, 9], [ADORACION, 10, 12], [PREDICAS, 13, 13],
  [ALABANZA, 14, 15], [ADORACION, 16, 17], [ALABANZA, 18, 20], [PREDICAS, 21, 21], [ADORACION, 22, 23],
].map(([lista, de, a], i) => bloque(i, String(lista), `2026-12-31T${String(de).padStart(2, "0")}:00:00-06:00`, `2026-12-31T${String(a).padStart(2, "0")}:59:00-06:00`));
const MANANA = bloque(10, ADORACION, "2027-01-01T00:00:00-06:00", "2027-01-01T04:59:00-06:00");

const loQueSeVe = (p: { title: string; summary: string; start: string; end: string }) => [p.title, p.summary, p.start, p.end];

test("el horario de AzuraCast se lee en hora de Texas, solo el de ese día, y la copia de respaldo dice lo mismo", () => {
  const hoy = leerHorario([...DE_VERDAD, MANANA], "2026-12-31");
  assert.equal(hoy.length, DE_VERDAD.length);
  assert.deepEqual(hoy.map(loQueSeVe), RADIO_WEEKLY_SCHEDULE.map(loQueSeVe));
  assert.deepEqual(hoy[0].days, [4], "el 31 de diciembre de 2026 es jueves");
});

test("una lista nueva sale con su nombre, y un bloque que cruza la medianoche vale para los dos días", () => {
  const [vigilia] = leerHorario([bloque(1, "Vigilia", "2026-12-31T22:30:00-06:00", "2027-01-01T01:59:00-06:00")], "2027-01-01");
  assert.deepEqual(loQueSeVe(vigilia), ["Vigilia", "", "22:30", "02:00"]);
  const aLas = (iso: string) => getRadioNow(new Date(iso), RADIO_TIMEZONE, [vigilia]).current?.title;
  assert.equal(aLas("2026-12-31T23:00:00-06:00"), "Vigilia");
  assert.equal(aLas("2027-01-01T01:59:30-06:00"), "Vigilia");
  assert.equal(aLas("2027-01-01T02:00:00-06:00"), undefined);
});

test("una respuesta que no es un horario es una falla: el panel enseña la copia", () => {
  assert.throws(() => leerHorario({ code: 500 }, "2026-12-31"));
  assert.deepEqual(leerHorario([], "2026-12-31"), []);
});

test("la copia cubre la semana entera, sin huecos ni dos programas a la vez", () => {
  const minutos = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
  for (let dia = 0; dia < 7; dia++) {
    const suyos = RADIO_WEEKLY_SCHEDULE.filter((p) => p.days.includes(dia));
    let hasta = 0;
    for (const p of suyos) {
      assert.equal(minutos(p.start), hasta, `día ${dia}, ${p.start}`);
      hasta = minutos(p.end) || 1440;
    }
    assert.equal(hasta, 1440, `el día ${dia} llega a la medianoche`);
  }
  assert.equal(getRadioNow(new Date("2026-07-05T18:30:00Z")).current?.start, "13:00", "en verano Texas va cinco horas detrás de UTC");
});

test("el día de la radio cambia a la medianoche de Texas", () => {
  assert.equal(diaDeRadio(new Date("2027-01-01T05:59:00Z")), "2026-12-31");
  assert.equal(diaDeRadio(new Date("2027-01-01T06:00:00Z")), "2027-01-01");
});
