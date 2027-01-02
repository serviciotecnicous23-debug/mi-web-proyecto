// La reserva del cupo del día: con lo que dice el servicio en cada respuesta, los correos de un grupo y los avisos entre
// personas paran antes de los 100, y los de la cuenta salen siempre. Contra un servicio de mentira en este mismo equipo.
import test, { after, beforeEach, mock } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

const llegaron: string[] = [];
/** Cuántos dice el servicio que van hoy; null: no manda la cabecera, como en el plan sin tope. */
let van: number | null = null;
const servicio = createServer((req, res) => {
  let cuerpo = "";
  req.on("data", (x) => (cuerpo += x));
  req.on("end", () => {
    const quien = String(JSON.parse(cuerpo).to).split("@")[0];
    llegaron.push(quien);
    if (van != null) van++;
    const error = quien === "mala" ? { statusCode: 422, name: "validation_error", message: "Invalid `to` field." } : null;
    res.writeHead(error?.statusCode ?? 200, { "Content-Type": "application/json", ...(van == null ? {} : { "x-resend-daily-quota": String(van) }) });
    res.end(JSON.stringify(error ?? { id: "correo-1" }));
  });
});
await new Promise<void>((listo) => servicio.listen(0, "127.0.0.1", listo));
process.env.RESEND_API_KEY = "re_prueba";
process.env.RESEND_BASE_URL = `http://127.0.0.1:${(servicio.address() as AddressInfo).port}`;
const { alMandarSolo, correosDeHoy, enviarCorreo, quedaCupo, sendContactReplyEmail, sendDirectMessageEmail, sendEventReminderEmail, sendNewCourseEmail, sendPasswordResetEmail, sendVerificationEmail } = await import("./email");
after(() => servicio.close());

type Cede = Parameters<typeof enviarCorreo>[2];
const manda = (quien: string, cede?: Cede) =>
  new Promise<string | null>((listo) => enviarCorreo({ to: `${quien}@ejemplo.test`, subject: "Prueba", html: "<p>Hola</p>" }, listo, cede));

// cada caso en su propio día (el de UTC): el uso del anterior ya no vale
let dia = 0;
beforeEach(() => {
  mock.timers.reset();
  mock.timers.enable({ apis: ["Date"], now: Date.UTC(2027, 0, ++dia, 15) });
  llegaron.length = 0;
  van = null;
});

test("si el servicio no dice cuántos van, no se reserva nada", async () => {
  assert.deepEqual(await Promise.all([manda("cuenta"), manda("aviso", "aviso"), manda("grupo", "grupo")]), [null, null, null]);
  assert.equal(correosDeHoy(), null);
  assert.ok(quedaCupo());
});

test("los de un grupo paran al llegar a 70, y los demás siguen", async () => {
  van = 68;
  const fines = await Promise.all([manda("g-1", "grupo"), manda("g-2", "grupo"), manda("g-3", "grupo"), manda("g-4", "grupo")]);
  assert.deepEqual(fines, [null, null, "reserva del día", "reserva del día"]);
  assert.deepEqual(await Promise.all([manda("aviso", "aviso"), manda("cuenta")]), [null, null]);
  assert.deepEqual(llegaron, ["g-1", "g-2", "aviso", "cuenta"], "a los que no caben no se les llama al servicio");
  assert.equal(correosDeHoy(), 72);
});

test("un error también dice cuántos van", async () => {
  van = 80;
  assert.match((await manda("mala")) ?? "", /^validation_error/);
  assert.equal(correosDeHoy(), 81);
  assert.equal(await manda("grupo", "grupo"), "reserva del día");
});

test("al llegar a 90 paran el mensaje directo y el evento; contraseña, cuenta y contacto salen siempre", async () => {
  van = 89;
  await manda("cuenta");
  const anotados: unknown[] = [];
  alMandarSolo((c, error) => anotados.push([c, error]));
  const beto = { id: 8, email: "directo@ejemplo.test" };
  sendDirectMessageEmail(beto, { id: 7, nombre: "Ana" }, "Hola, es un secreto");
  sendDirectMessageEmail(beto, { id: 1, nombre: "Marta", administracion: true }, "Hola, es otro secreto");
  sendEventReminderEmail("evento@ejemplo.test", "Culto", "viernes");
  sendNewCourseEmail("curso@ejemplo.test", "Curso", 1);
  sendPasswordResetEmail("clave@ejemplo.test", "codigo", null, "ana");
  sendVerificationEmail("confirmar@ejemplo.test", "codigo");
  await new Promise((listo) => sendContactReplyEmail("contacto@ejemplo.test", { nombre: "Ana", asunto: "Oración", texto: "Hola", original: "Hola" }, listo));
  assert.deepEqual(llegaron, ["cuenta", "clave", "confirmar", "contacto"]);
  // cada uno se anota en la ficha de quien lo recibe, también el que no salió; sin el mensaje, sin quién lo escribió y sin el código
  const TOPE = "reserva del día";
  assert.deepEqual(anotados, [
    [{ tipo: "mensaje", para: beto }, TOPE],
    [{ tipo: "mensaje", detalle: "De la Administración", para: beto }, TOPE],
    [{ tipo: "evento", detalle: "Culto", para: "evento@ejemplo.test" }, TOPE],
    [{ tipo: "curso", detalle: "Curso", para: "curso@ejemplo.test" }, TOPE],
    [{ tipo: "clave", para: "clave@ejemplo.test" }, null],
    [{ tipo: "confirmar", para: "confirmar@ejemplo.test" }, null],
    [{ tipo: "respuesta", detalle: "Oración", para: "contacto@ejemplo.test" }, null],
  ]);
  assert.ok(quedaCupo());
  van = 99;
  await manda("cuenta");
  assert.ok(!quedaCupo(), "con los 100 gastados, el registro no promete un correo");
});

test("la cuenta vuelve a empezar a las 00:00 de UTC, no a la medianoche de Texas", async () => {
  van = 75;
  await manda("cuenta");
  mock.timers.setTime(Date.UTC(2027, 0, dia, 23, 59, 59));
  assert.equal(await manda("tarde", "grupo"), "reserva del día");
  mock.timers.setTime(Date.UTC(2027, 0, dia + 1));
  van = 0;
  assert.equal(correosDeHoy(), null);
  assert.equal(await manda("otro-dia", "grupo"), null);
  assert.equal(correosDeHoy(), 1);
  dia++;
});

test("con la fila llena se pierde el último de un grupo, no el de una persona", async () => {
  van = 69;
  const grupo = Array.from({ length: 501 }, (_, i) => manda(`g-${i}`, "grupo")); // el primero sale y 500 esperan
  assert.equal(await manda("uno-mas", "grupo"), "fila llena");
  const cuenta = manda("cuenta");
  assert.equal(await grupo[500], "fila llena");
  assert.equal(await cuenta, null);
  assert.deepEqual([await grupo[0], await grupo[499]], [null, "reserva del día"]);
  assert.deepEqual(llegaron, ["g-0", "cuenta"]);
});
