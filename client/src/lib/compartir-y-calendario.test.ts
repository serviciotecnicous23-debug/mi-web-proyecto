import assert from "node:assert/strict";
import test from "node:test";
import { archivoIcs, plataformaDelEnlace } from "./compartir-y-calendario";

const cita = {
  uid: "grupo-3",
  titulo: "Jóvenes en la Palabra; estudio, oración",
  detalle: "Llevar la Biblia\nhttps://ministerioavivandoelfuego.com/grupos?grupo=3",
  lugar: "Casa de los Pérez, 1200 Main St, Houston, TX",
  empieza: new Date(2026, 11, 31, 19, 30),
  termina: new Date(2026, 11, 31, 21, 30),
  enlace: "https://ministerioavivandoelfuego.com/grupos?grupo=3",
};

test("el archivo del calendario: líneas cortas, letras escapadas y la cita de una vez en hora universal", () => {
  const ics = archivoIcs(cita, new Date(Date.UTC(2026, 11, 26, 12)));
  assert.ok(ics.endsWith("\r\n") && !/[^\r]\n/.test(ics), "renglones de Windows (CRLF)");
  for (const l of ics.split("\r\n")) assert.ok(new TextEncoder().encode(l).length <= 75, `línea larga: ${l}`);
  const junto = ics.replace(/\r\n /g, "");
  assert.match(junto, /SUMMARY:Jóvenes en la Palabra\\; estudio\\, oración\r\n/);
  assert.match(junto, /DESCRIPTION:Llevar la Biblia\\nhttps:/);
  assert.match(junto, new RegExp(`DTSTART:${cita.empieza.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}\r\n`));
  assert.match(junto, /UID:grupo-3@ministerioavivandoelfuego\.com/);
  assert.doesNotMatch(junto, /RRULE/);
});

test("la reunión de cada semana se repite y va con la hora del reloj (sin zona), para no correrse al cambiar la hora", () => {
  const junto = archivoIcs({ ...cita, semanal: true }).replace(/\r\n /g, "");
  assert.match(junto, /DTSTART:20261231T193000\r\n/);
  assert.match(junto, /DTEND:20261231T213000\r\n/);
  assert.match(junto, /RRULE:FREQ=WEEKLY\r\n/);
});

test("de qué es un enlace de reunión", () => {
  assert.equal(plataformaDelEnlace("https://us02web.zoom.us/j/123"), "Zoom");
  assert.equal(plataformaDelEnlace("https://meet.google.com/abc-defg-hij"), "Google Meet");
  assert.equal(plataformaDelEnlace("https://youtu.be/xyz"), "YouTube");
  for (const enlace of ["https://call.whatsapp.com/video/abc", "https://chat.whatsapp.com/abc", "https://wa.me/abc"]) assert.equal(plataformaDelEnlace(enlace), "WhatsApp", enlace);
  assert.equal(plataformaDelEnlace("https://ejemplo.com/sala"), null);
  assert.equal(plataformaDelEnlace(null), null);
});
