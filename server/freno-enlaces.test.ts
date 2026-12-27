// El freno de «Enviar enlace» para confirmar el correo (server/freno-enlaces.ts, 27-dic-2026). Antes no tenía freno propio:
// el general deja 120 pedidos por minuto a cada cuenta, y cada pedido era un correo de verdad en la única fila de envío
// (dos por segundo). Ahora cada cuenta pide uno por minuto y cinco por día de Texas. Con un reloj de mentira; la ruta se
// revisa leyendo su código.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  ENLACES_POR_DIA, ESPERA_ENTRE_ENLACES_MS, MENSAJE_ENLACE_RECIENTE, MENSAJE_TOPE_DE_ENLACES, crearFrenoDeEnlaces, diaDeTexas, segundosHastaManana,
} from "./freno-enlaces";

// 27 de diciembre de 2026 a las 10:00 de Texas (16:00 en UTC: en invierno Texas va seis horas detrás)
const DIEZ_DE_LA_MANANA = Date.UTC(2026, 11, 27, 16, 0, 0);

test("los mensajes son los acordados", () => {
  assert.equal(MENSAJE_ENLACE_RECIENTE, "Ya te lo mandamos hace un momento: revisa tu correo.");
  assert.equal(MENSAJE_TOPE_DE_ENLACES, "Hoy ya te mandamos varios enlaces. Revisa tu correo (también en «Spam») o inténtalo mañana.");
  assert.equal(ESPERA_ENTRE_ENLACES_MS, 60_000);
  assert.equal(ENLACES_POR_DIA, 5);
});

test("uno por minuto por cuenta; las demás cuentas no esperan", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  assert.equal(freno.tomar(7).puede, true);
  const otra = freno.tomar(7);
  assert.ok(!otra.puede && otra.motivo === "reciente" && otra.segundos === 60);
  assert.equal(freno.tomar(8).puede, true, "otra cuenta");
  ahora += ESPERA_ENTRE_ENLACES_MS - 1000;
  const casi = freno.tomar(7);
  assert.ok(!casi.puede && casi.motivo === "reciente" && casi.segundos === 1);
  ahora += 1000;
  assert.equal(freno.tomar(7).puede, true, "pasado el minuto");
});

test("cinco por día; al otro día de Texas, otra vez", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  for (let i = 1; i <= ENLACES_POR_DIA; i++) {
    assert.equal(freno.tomar(7).puede, true, `el ${i}.º del día`);
    ahora += ESPERA_ENTRE_ENLACES_MS;
  }
  const tope = freno.tomar(7);
  assert.ok(!tope.puede && tope.motivo === "tope", "el sexto no sale");
  assert.ok(!tope.puede && tope.segundos > 0 && tope.segundos <= 86_400);
  ahora = Date.UTC(2026, 11, 28, 5, 59, 0); // las 11:59 de la noche en Texas: todavía es el mismo día
  const tarde = freno.tomar(7);
  assert.ok(!tarde.puede && tarde.motivo === "tope");
  ahora = Date.UTC(2026, 11, 28, 6, 0, 30); // las 12:00 y medio minuto: ya es mañana
  assert.equal(freno.tomar(7).puede, true);
});

test("la espera del minuto también cuenta de un día al otro", () => {
  let ahora = Date.UTC(2026, 11, 28, 5, 59, 40); // 11:59:40 de la noche del 27 en Texas
  const freno = crearFrenoDeEnlaces(() => ahora);
  assert.equal(freno.tomar(7).puede, true);
  ahora += 30_000; // 12:00:10 del 28
  const r = freno.tomar(7);
  assert.ok(!r.puede && r.motivo === "reciente");
});

test("dos pedidos al mismo tiempo: sale uno solo", () => {
  const freno = crearFrenoDeEnlaces(() => DIEZ_DE_LA_MANANA);
  const pedidos = [freno.tomar(7), freno.tomar(7), freno.tomar(7)];
  assert.equal(pedidos.filter((t) => t.puede).length, 1);
});

test("si el correo no salió, devolver() deja todo como estaba", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  const primero = freno.tomar(7);
  assert.ok(primero.puede);
  primero.devolver();
  assert.equal(freno.recordadas, 0);
  // no gastó nada: puede pedir enseguida y todavía tiene sus cinco
  for (let i = 1; i <= ENLACES_POR_DIA; i++) {
    assert.equal(freno.tomar(7).puede, true, `el ${i}.º`);
    ahora += ESPERA_ENTRE_ENLACES_MS;
  }
  assert.equal(freno.tomar(7).puede, false);
});

test("el día y la medianoche son los de Texas, también con el horario de verano", () => {
  assert.equal(diaDeTexas(Date.UTC(2026, 11, 28, 5, 59, 59)), "2026-12-27");
  assert.equal(diaDeTexas(Date.UTC(2026, 11, 28, 6, 0, 0)), "2026-12-28");
  assert.equal(segundosHastaManana(DIEZ_DE_LA_MANANA), 14 * 3600);
  assert.equal(segundosHastaManana(Date.UTC(2026, 6, 1, 15, 0, 0)), 14 * 3600, "en julio Texas va cinco horas detrás");
  assert.equal(segundosHastaManana(Date.UTC(2026, 11, 28, 5, 59, 50)), 60, "nunca menos de un minuto");
});

test("no se queda para siempre con las cuentas de otros días", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  for (let id = 1; id <= 2100; id++) freno.tomar(id);
  assert.equal(freno.recordadas, 2100);
  ahora = Date.UTC(2026, 11, 28, 16, 0, 0);
  freno.tomar(99_999);
  assert.equal(freno.recordadas, 1, "al anotar algo nuevo se borran las de ayer");
});

test("la ruta pide turno a su freno antes de tocar el código y de mandar el correo", () => {
  const rutas = readFileSync(new URL("./routes.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const inicio = rutas.indexOf('app.post("/api/resend-my-verification"');
  assert.ok(inicio > 0, "existe la ruta");
  const ruta = rutas.slice(inicio, rutas.indexOf("\n  });\n", inicio));
  const turno = ruta.indexOf("frenoDeVerificacion.tomar(user.id)");
  assert.ok(turno > 0, "la ruta usa su freno");
  for (const antes of ["if (user.emailVerified)", "if (!user.email)", "if (!isEmailConfigured)"]) {
    assert.ok(ruta.indexOf(antes) > 0 && ruta.indexOf(antes) < turno, `${antes} va antes: lo que no manda correo no gasta turno`);
  }
  for (const despues of ["storage.updateUser(", "sendVerificationEmail("]) {
    assert.ok(ruta.indexOf(despues) > turno, `${despues} va después del freno`);
  }
  assert.match(ruta, /if \(turno\.motivo === "reciente"\) return res\.json\(\{ message: MENSAJE_ENLACE_RECIENTE \}\);/);
  assert.match(ruta, /res\.setHeader\("Retry-After", String\(turno\.segundos\)\);\n\s*return res\.status\(429\)\.json\(\{ message: MENSAJE_TOPE_DE_ENLACES \}\);/);
  assert.match(ruta, /catch \(err\) \{[\s\S]*turno\.devolver\(\);/, "si falla, no gasta el turno");
  assert.match(ruta, /const token = user\.emailVerifyToken \|\| randomBytes\(32\)\.toString\("hex"\);/, "el enlace de los correos de antes sigue sirviendo");
  // un solo freno para todas las peticiones, junto a los otros frenos (no uno nuevo en cada pedido)
  const definido = rutas.indexOf("const frenoDeVerificacion = crearFrenoDeEnlaces();");
  assert.ok(definido > 0 && definido < rutas.indexOf("const apiLimiter = rateLimit("), "se define junto a los otros frenos");
  assert.ok(!ruta.includes("crearFrenoDeEnlaces("));
});
