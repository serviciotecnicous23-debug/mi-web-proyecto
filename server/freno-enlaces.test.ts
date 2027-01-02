// El freno de «Enviar enlace» para confirmar el correo (server/freno-enlaces.ts, 27-dic-2026). Antes no tenía freno propio:
// el general deja 120 pedidos por minuto a cada cuenta, y cada pedido era un correo de verdad en la única fila de envío
// (dos por segundo). Ahora cada cuenta pide uno por minuto y cinco por día de Texas a cada dirección, y diez entre todas; si
// el correo no sale, el turno vuelve. Con un reloj de mentira; las rutas se revisan leyendo su código.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  ENLACES_POR_DIA, ENLACES_POR_DIA_POR_CUENTA, ESPERA_ENTRE_ENLACES_MS, MENSAJE_ENLACE_RECIENTE, MENSAJE_TOPE_DE_ENLACES, MENSAJE_TOPE_DE_LA_CUENTA, crearFrenoDeEnlaces, diaDeTexas,
  segundosHastaManana,
} from "./freno-enlaces";

// 27 de diciembre de 2026 a las 10:00 de Texas (16:00 en UTC: en invierno Texas va seis horas detrás)
const DIEZ_DE_LA_MANANA = Date.UTC(2026, 11, 27, 16, 0, 0);
const ANA = "ana@gmail.com";

test("los mensajes y los topes son los acordados", () => {
  assert.equal(MENSAJE_ENLACE_RECIENTE, "Ya te lo mandamos hace un momento: revisa tu correo.");
  assert.equal(MENSAJE_TOPE_DE_ENLACES, "Hoy ya te mandamos varios enlaces. Revisa tu correo (también en «Spam») o inténtalo mañana.");
  // el de la cuenta no dice «revisa tu correo»: a la dirección de ahora puede no haber salido ninguno
  assert.equal(MENSAJE_TOPE_DE_LA_CUENTA, "Hoy ya pediste muchos enlaces. Inténtalo otra vez mañana.");
  assert.equal(ESPERA_ENTRE_ENLACES_MS, 60_000);
  assert.equal(ENLACES_POR_DIA, 5);
  assert.equal(ENLACES_POR_DIA_POR_CUENTA, 10);
});

test("uno por minuto a cada dirección; las demás cuentas no esperan", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  assert.equal(freno.tomar(7, ANA).puede, true);
  const otra = freno.tomar(7, ANA);
  assert.ok(!otra.puede && otra.motivo === "reciente" && otra.segundos === 60);
  assert.equal(freno.tomar(8, "beto@gmail.com").puede, true, "otra cuenta");
  ahora += ESPERA_ENTRE_ENLACES_MS - 1000;
  const casi = freno.tomar(7, ANA);
  assert.ok(!casi.puede && casi.motivo === "reciente" && casi.segundos === 1);
  ahora += 1000;
  assert.equal(freno.tomar(7, ANA).puede, true, "pasado el minuto");
});

test("la misma dirección con mayúsculas o espacios es el mismo buzón", () => {
  const freno = crearFrenoDeEnlaces(() => DIEZ_DE_LA_MANANA);
  assert.equal(freno.tomar(7, ANA).puede, true);
  const r = freno.tomar(7, "  Ana@Gmail.COM ");
  assert.ok(!r.puede && r.motivo === "reciente");
});

test("quien corrige un correo mal escrito recibe el enlace en el bueno enseguida, aunque haya pedido cinco al malo", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  // se registró con «ana@gmial.com» y pidió el enlace cinco veces: no le llegó ninguno
  for (let i = 1; i <= ENLACES_POR_DIA; i++) {
    assert.equal(freno.tomar(7, "ana@gmial.com").puede, true, `el ${i}.º al correo malo`);
    ahora += ESPERA_ENTRE_ENLACES_MS;
  }
  const malo = freno.tomar(7, "ana@gmial.com");
  assert.ok(!malo.puede && malo.motivo === "tope");
  // lo corrige en «Mis datos» y pide otra vez enseguida
  ahora += 20_000;
  assert.equal(freno.tomar(7, ANA).puede, true, "al correo bueno sale enseguida");
  const otraVez = freno.tomar(7, ANA);
  assert.ok(!otraVez.puede && otraVez.motivo === "reciente", "y el bueno también espera su minuto");
});

test("cambiar de correo una y otra vez no abre envíos sin fin: diez por día entre todas sus direcciones", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  for (let i = 1; i <= ENLACES_POR_DIA_POR_CUENTA; i++) {
    assert.equal(freno.tomar(7, `correo-${i}@gmail.com`).puede, true, `el ${i}.º`);
    ahora += 1000;
  }
  const once = freno.tomar(7, "correo-11@gmail.com");
  assert.ok(!once.puede && once.motivo === "tope-cuenta", "el undécimo no sale, con el tope de la cuenta");
  assert.equal(freno.tomar(8, "beto@gmail.com").puede, true, "otra cuenta sigue con lo suyo");
  ahora = Date.UTC(2026, 11, 28, 6, 0, 30); // las 12:00 y medio minuto en Texas: ya es mañana
  assert.equal(freno.tomar(7, "correo-11@gmail.com").puede, true);
});

test("con los dos topes, primero el de la dirección; a una dirección nueva, el de la cuenta", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  for (let i = 1; i <= ENLACES_POR_DIA; i++) {
    assert.equal(freno.tomar(7, ANA).puede, true);
    ahora += ESPERA_ENTRE_ENLACES_MS;
  }
  for (let i = ENLACES_POR_DIA + 1; i <= ENLACES_POR_DIA_POR_CUENTA; i++) assert.equal(freno.tomar(7, `correo-${i}@gmail.com`).puede, true);
  const aAna = freno.tomar(7, ANA);
  assert.ok(!aAna.puede && aAna.motivo === "tope", "a Ana ya le llegaron cinco: «revisa tu correo»");
  const aOtra = freno.tomar(7, "nueva@gmail.com");
  assert.ok(!aOtra.puede && aOtra.motivo === "tope-cuenta", "a la nueva no le llegó ninguno: «pediste muchos»");
  assert.ok(!aOtra.puede && aOtra.segundos > 0 && aOtra.segundos <= 86_400);
});

test("cinco por día a una dirección; al otro día de Texas, otra vez", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  for (let i = 1; i <= ENLACES_POR_DIA; i++) {
    assert.equal(freno.tomar(7, ANA).puede, true, `el ${i}.º del día`);
    ahora += ESPERA_ENTRE_ENLACES_MS;
  }
  const tope = freno.tomar(7, ANA);
  assert.ok(!tope.puede && tope.motivo === "tope", "el sexto no sale");
  assert.ok(!tope.puede && tope.segundos > 0 && tope.segundos <= 86_400);
  ahora = Date.UTC(2026, 11, 28, 5, 59, 0); // las 11:59 de la noche en Texas: todavía es el mismo día
  const tarde = freno.tomar(7, ANA);
  assert.ok(!tarde.puede && tarde.motivo === "tope");
  ahora = Date.UTC(2026, 11, 28, 6, 0, 30); // las 12:00 y medio minuto: ya es mañana
  assert.equal(freno.tomar(7, ANA).puede, true);
});

test("la espera del minuto también cuenta de un día al otro", () => {
  let ahora = Date.UTC(2026, 11, 28, 5, 59, 40); // 11:59:40 de la noche del 27 en Texas
  const freno = crearFrenoDeEnlaces(() => ahora);
  assert.equal(freno.tomar(7, ANA).puede, true);
  ahora += 30_000; // 12:00:10 del 28
  const r = freno.tomar(7, ANA);
  assert.ok(!r.puede && r.motivo === "reciente");
});

test("dos pedidos al mismo tiempo: sale uno solo", () => {
  const freno = crearFrenoDeEnlaces(() => DIEZ_DE_LA_MANANA);
  const pedidos = [freno.tomar(7, ANA), freno.tomar(7, ANA), freno.tomar(7, ANA)];
  assert.equal(pedidos.filter((t) => t.puede).length, 1);
});

test("si el correo no salió, devolver() deja todo como estaba, una sola vez", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  const primero = freno.tomar(7, ANA);
  assert.ok(primero.puede);
  primero.devolver();
  primero.devolver();
  assert.equal(freno.recordadas, 0);
  assert.equal(freno.cuentasRecordadas, 0);
  // no gastó nada: puede pedir enseguida y todavía tiene sus cinco
  for (let i = 1; i <= ENLACES_POR_DIA; i++) {
    assert.equal(freno.tomar(7, ANA).puede, true, `el ${i}.º`);
    ahora += ESPERA_ENTRE_ENLACES_MS;
  }
  assert.equal(freno.tomar(7, ANA).puede, false);
});

test("devolver() tarde (el servicio de correo contesta después) no borra lo que se anotó entretanto", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  // pide al correo mal escrito, lo corrige y pide al bueno; después el servicio dice que el primero no salió
  const primero = freno.tomar(7, "ana@gmial.com");
  assert.ok(primero.puede);
  ahora += 20_000;
  assert.ok(freno.tomar(7, ANA).puede);
  primero.devolver();
  primero.devolver(); // si lo avisan dos veces (la base y el servicio de correo), no deshace dos
  const alBueno = freno.tomar(7, ANA);
  assert.ok(!alBueno.puede && alBueno.motivo === "reciente", "lo del correo bueno sigue anotado");
  assert.equal(freno.tomar(7, "ana@gmial.com").puede, true, "al malo ya no espera: no le llegó nada");
  // la cuenta lleva la cuenta justa: con ocho más llega a su tope de diez (el devuelto no cuenta)
  for (let i = 3; i <= ENLACES_POR_DIA_POR_CUENTA; i++) {
    ahora += 1000;
    assert.equal(freno.tomar(7, `otro-${i}@gmail.com`).puede, true, `el ${i}.º de la cuenta`);
  }
  const tope = freno.tomar(7, "otro-11@gmail.com");
  assert.ok(!tope.puede && tope.motivo === "tope-cuenta");
});

test("un devolver() del día anterior no le resta al día nuevo", () => {
  let ahora = Date.UTC(2026, 11, 28, 5, 59, 0); // las 11:59 de la noche del 27 en Texas
  const freno = crearFrenoDeEnlaces(() => ahora);
  const viejo = freno.tomar(7, "a@gmail.com");
  assert.ok(viejo.puede);
  ahora = Date.UTC(2026, 11, 28, 6, 1, 0); // las 12:01 del 28
  for (let i = 1; i <= ENLACES_POR_DIA_POR_CUENTA; i++) {
    assert.equal(freno.tomar(7, `n-${i}@gmail.com`).puede, true);
    ahora += 1000;
  }
  viejo.devolver();
  const r = freno.tomar(7, "n-11@gmail.com");
  assert.ok(!r.puede && r.motivo === "tope-cuenta", "el del día anterior no le devuelve un turno al de hoy");
});

test("el día y la medianoche son los de Texas, también con el horario de verano", () => {
  assert.equal(diaDeTexas(Date.UTC(2026, 11, 28, 5, 59, 59)), "2026-12-27");
  assert.equal(diaDeTexas(Date.UTC(2026, 11, 28, 6, 0, 0)), "2026-12-28");
  assert.equal(segundosHastaManana(DIEZ_DE_LA_MANANA), 14 * 3600);
  assert.equal(segundosHastaManana(Date.UTC(2026, 6, 1, 15, 0, 0)), 14 * 3600, "en julio Texas va cinco horas detrás");
  assert.equal(segundosHastaManana(Date.UTC(2026, 11, 28, 5, 59, 50)), 60, "nunca menos de un minuto");
});

test("no se queda para siempre con las direcciones ni las cuentas de otros días", () => {
  let ahora = DIEZ_DE_LA_MANANA;
  const freno = crearFrenoDeEnlaces(() => ahora);
  for (let id = 1; id <= 2100; id++) freno.tomar(id, `cuenta-${id}@gmail.com`);
  assert.equal(freno.recordadas, 2100);
  assert.equal(freno.cuentasRecordadas, 2100);
  ahora = Date.UTC(2026, 11, 28, 16, 0, 0);
  freno.tomar(99_999, "nueva@gmail.com");
  assert.equal(freno.recordadas, 1, "al anotar algo nuevo se borran las de ayer");
  assert.equal(freno.cuentasRecordadas, 1);
});

test("si el correo no sale, sendVerificationEmail lo dice y el turno vuelve", async () => {
  const { isEmailConfigured, sendVerificationEmail } = await import("./email");
  if (isEmailConfigured) return; // con el servicio de verdad no se manda un correo desde una prueba
  const freno = crearFrenoDeEnlaces(() => DIEZ_DE_LA_MANANA);
  const turno = freno.tomar(7, ANA);
  assert.ok(turno.puede);
  let dijo: string | null | undefined;
  // lo mismo que hacen las dos rutas
  sendVerificationEmail(ANA, "codigo-de-prueba", "Ana", (error) => {
    dijo = error;
    if (error) turno.devolver();
  });
  assert.equal(dijo, "sin configurar", "sin servicio de correo avisa al momento");
  assert.equal(freno.recordadas, 0, "no gastó su turno");
  assert.equal(freno.tomar(7, ANA).puede, true);
});

test("las dos rutas piden turno al freno (por cuenta y dirección) antes de tocar el código y de mandar el correo", () => {
  const rutas = readFileSync(new URL("./routes.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  for (const [nombre, comienzo] of [["de la cuenta", 'app.post("/api/resend-my-verification"'], ["pública", 'app.post("/api/resend-verification"']] as const) {
    const inicio = rutas.indexOf(comienzo);
    assert.ok(inicio > 0, `existe la ruta ${nombre}`);
    const ruta = rutas.slice(inicio, rutas.indexOf("\n  });\n", inicio));
    const turno = ruta.indexOf("frenoDeVerificacion.tomar(user.id, user.email)");
    assert.ok(turno > 0, `la ruta ${nombre} usa su freno, con la dirección guardada en la cuenta`);
    for (const despues of ["storage.updateUser(", "sendVerificationEmail("]) {
      assert.ok(ruta.indexOf(despues) > turno, `${despues} va después del freno (ruta ${nombre})`);
    }
    // si falla la base, o si el correo no sale (lo dice el servicio de correo después), no gasta el turno
    assert.match(ruta, /catch \(err\) \{[\s\S]*turno\.devolver\(\);/, `ruta ${nombre}`);
    assert.match(ruta, /sendVerificationEmail\(\{ id: user\.id, email: user\.email \}, token, user\.displayName, \(error\) => \{\n\s*if \(error\) turno\.devolver\(\);\n\s*\}\);/, `ruta ${nombre}`);
    assert.match(ruta, /const token = user\.emailVerifyToken \|\| randomBytes\(32\)\.toString\("hex"\);/, "el enlace de los correos de antes sigue sirviendo");
    if (nombre === "de la cuenta") {
      for (const antes of ["if (user.emailVerified)", "if (!user.email)", "if (!isEmailConfigured)"]) {
        assert.ok(ruta.indexOf(antes) > 0 && ruta.indexOf(antes) < turno, `${antes} va antes: lo que no manda correo no gasta turno`);
      }
      assert.match(ruta, /if \(turno\.motivo === "reciente"\) return res\.json\(\{ message: MENSAJE_ENLACE_RECIENTE \}\);/);
      // el 429 del freno lo dice (tope: true): la página apaga el botón solo con este, no con el de los frenos generales
      // y el de la cuenta, que vale para todas sus direcciones (cambiar de correo no vuelve a encender el botón)
      assert.match(ruta, /res\.setHeader\("Retry-After", String\(turno\.segundos\)\);\n\s*return res\.status\(429\)\.json\(turno\.motivo === "tope-cuenta" \? \{ message: MENSAJE_TOPE_DE_LA_CUENTA, tope: true, todasLasDirecciones: true \} : \{ message: MENSAJE_TOPE_DE_ENLACES, tope: true \}\);/);
    }
  }
  // un solo freno para todas las peticiones, junto a los otros frenos (no uno nuevo en cada pedido)
  const definido = rutas.indexOf("const frenoDeVerificacion = crearFrenoDeEnlaces();");
  assert.ok(definido > 0 && definido < rutas.indexOf("const apiLimiter = rateLimit("), "se define junto a los otros frenos");
  assert.equal(rutas.split("crearFrenoDeEnlaces(").length - 1, 1, "uno solo");
  // el correo de confirmar acepta cómo terminó y se lo pasa a la fila
  const correo = readFileSync(new URL("./email.ts", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.match(correo, /export function sendVerificationEmail\(to: Para, token: string, displayName\?: string \| null, alTerminar\?: \(error: string \| null\) => void\): void \{[^]*?\}, false, alTerminar\);\n\}/);
});
