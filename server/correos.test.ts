// El servidor de los correos listos: lo que acepta del panel, la firma del enlace de baja y quién puede usarlo.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CORREOS_SQL, anotarSolo, fichaDeCorreos, firmaBaja, firmaValida, leerPedido } from "./correos";
import { pool } from "./db";
import { permitidoEnRevision } from "./cuenta-en-revision";
import { MAXIMO_POR_ENVIO } from "@shared/correos";
import { ROLES, administraWeb } from "@shared/roles";

const fuente = readFileSync(new URL("./correos.ts", import.meta.url), "utf8");

test("el pedido del panel se comprueba entero", () => {
  const bien = leerPedido({ para: [3, "4", 3, -1, "x", 2.5], plantilla: "inscribete", destino: "salon", asunto: "  Hola\n{nombre} ", texto: " Un texto \r\n\r\n otro " });
  assert.ok(typeof bien !== "string");
  assert.deepEqual(bien.ids, [3, 4], "sin repetir y solo ids de verdad");
  assert.deepEqual(bien.cambios, { asunto: "Hola {nombre}", texto: "Un texto \n\n otro", destino: "salon" });
  const simple = leerPedido({ para: [1], plantilla: "sigue" });
  assert.ok(typeof simple !== "string" && simple.cambios.asunto === null && simple.cambios.texto === null && simple.cambios.destino === null);

  const mal: [unknown, RegExp][] = [
    [undefined, /Elige un correo/],
    [{ para: [1], plantilla: "no-existe" }, /Elige un correo/],
    [{ para: [], plantilla: "sigue" }, /a quién/],
    [{ para: "1", plantilla: "sigue" }, /a quién/],
    [{ para: Array.from({ length: MAXIMO_POR_ENVIO + 1 }, (_, i) => i + 1), plantilla: "sigue" }, /como mucho/],
    [{ para: [1], plantilla: "sigue", destino: "https://otro.sitio" }, /destino/],
    [{ para: [1], plantilla: "sigue", destino: "materia:nada" }, /destino/],
    [{ para: [1], plantilla: "propio", asunto: "Hola" }, /asunto y el mensaje/],
    [{ para: [1], plantilla: "propio", asunto: "Hola", texto: "{apellido}" }, /\{apellido\}/],
  ];
  for (const [cuerpo, motivo] of mal) {
    const r = leerPedido(cuerpo);
    assert.ok(typeof r === "string" && motivo.test(r), `${JSON.stringify(cuerpo)?.slice(0, 80)} → ${JSON.stringify(r)}`);
  }
});

test("el enlace para dejar de recibir recordatorios solo sirve para su persona", () => {
  const f = firmaBaja(7, "secreto");
  assert.match(f, /^[0-9a-f]{32}$/);
  assert.ok(firmaValida(7, f, "secreto"));
  assert.ok(!firmaValida(8, f, "secreto"), "con la firma de otra persona");
  assert.ok(!firmaValida(7, f, "otro"), "con otro secreto");
  for (const mala of ["", "x", `${f}0`, f.slice(1), "é".repeat(16)]) assert.ok(!firmaValida(7, mala, "secreto"), mala);
  assert.ok(!firmaValida(NaN, firmaBaja(NaN, "secreto"), "secreto"));
});

test("solo la Administración usa el panel; el enlace de baja se abre sin cuenta y también con la cuenta en revisión", () => {
  const rutas = [...fuente.matchAll(/app\.(get|post)\("(\/api\/[^"]+)", (?:async )?\(req, res\) => \{\r?\n([^\n]*)/g)].map((m) => ({ metodo: m[1], ruta: m[2], primera: m[3] }));
  assert.equal(rutas.length, 9);
  for (const r of rutas) {
    if (r.ruta.startsWith("/api/admin/")) assert.match(r.primera, /if \(!administra\(req\)\) return res\.sendStatus\(403\)/, `${r.ruta} no pide ser de la Administración`);
    else assert.match(r.ruta, /^\/api\/correos\/baja\//, `${r.ruta} quedó abierta`);
  }
  for (const metodo of ["GET", "POST"]) assert.ok(permitidoEnRevision(metodo, "/api/correos/baja/7/abc"));
  assert.ok(!permitidoEnRevision("POST", "/api/admin/correos/enviar"));
});

test("el botón de enviar un correo solo le sale a quien puede enviarlo (a un maestro le decía «No se pudo»)", () => {
  assert.deepEqual(Object.keys(ROLES).filter(administraWeb), ["director", "staff_global", "admin"].sort((a, b) => Object.keys(ROLES).indexOf(a) - Object.keys(ROLES).indexOf(b)));
  for (const nadie of ["maestro_ministerio", "obrero", "admin_iglesia", "maestro_iglesia", "miembro", "", null, undefined]) assert.equal(administraWeb(nadie), false, String(nadie));
  // el servidor lo dice con la misma regla que usa al enviar, y las dos pantallas de los maestros lo miran
  const lee = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), "utf8");
  assert.match(fuente, /const administra = .*&& administraWeb\(req\.user!\.role\);/);
  assert.equal(lee("./academia-direccion.ts").match(/correos: administraWeb\(p\.role\)/g)?.length, 2);
  for (const pantalla of ["../client/src/components/academia/direccion/tabla-alumnos.tsx", "../client/src/pages/academia-direccion-alumno.tsx"]) {
    const t = lee(pantalla);
    const botones = [...t.matchAll(/=> correo\(\[/g)];
    assert.ok(botones.length > 0, pantalla);
    for (const b of botones) {
      const antes = t.slice(Math.max(0, b.index! - 260), b.index!);
      assert.ok(/puede\??\.correos (\?|&&)|conCorreos &&/.test(antes), `${pantalla}: un botón de correo sin mirar «puede.correos»`);
    }
    // el mensaje directo y los correos de la ficha, con el mismo permiso: el servidor se los niega a los demás
    for (const b of t.matchAll(/=> (?:mensaje\(|escribirle\()|<CorreosDeFicha/g)) {
      assert.match(t.slice(Math.max(0, b.index! - 620), b.index!), /puede\??\.correos (\?|&&)|conCorreos &&/, `${pantalla}: ${b[0]} sin mirar «puede.correos»`);
    }
  }
  assert.match(lee("../client/src/pages/academia-direccion-alumno.tsx"), /const conCorreos = !!q\.data\?\.puede\.correos;/);
  assert.match(lee("../client/src/components/academia/direccion/vistazo-alumno.tsx"), /\{alCorreo && <CorreosDeFicha/);
  assert.match(lee("./chat.ts"), /app\.get\("\/api\/admin\/mensajes\/:id"[^]{0,160}if \(!esDeLaAdministracion\(req\.user!\)\) return res\.sendStatus\(403\);/);
});

test("las tablas se crean al arrancar, solo suman y se borran con la cuenta", () => {
  const sinColumnasNuevas = CORREOS_SQL.replace(/ALTER TABLE "\w+" ADD COLUMN IF NOT EXISTS "\w+" \w+;/g, "");
  assert.doesNotMatch(sinColumnasNuevas, /\b(DROP|ALTER|TRUNCATE|DELETE FROM|UPDATE \w+ SET)\b/i);
  const tablas = [...CORREOS_SQL.matchAll(/CREATE TABLE IF NOT EXISTS "(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(tablas, ["correos_enviados", "correos_solos", "correos_baja"]);
  const borrado = readFileSync(new URL("./account-deletion.ts", import.meta.url), "utf8");
  for (const t of tablas) assert.ok(borrado.includes(`"${t}"`), `${t} no se borra con la cuenta`);
  assert.match(readFileSync(new URL("./ensure-schema.ts", import.meta.url), "utf8"), /pool\.query\(CORREOS_SQL\)/);
});

test("lo que va a un grupo deja sitio en el cupo del día, y las invitaciones generales se miran por correo", () => {
  assert.match(fuente, /personas\.length > 1 && "grupo",/, "a una sola persona se le escribe siempre");
  assert.match(fuente, /JOIN users u ON \$\{BUZON\("u"\)\} = \$\{BUZON\("d"\)\}/, "ya lo recibió, aunque fuera con otra cuenta del mismo correo");
  assert.match(fuente, /u\.id = d\.id OR \(c\.plantilla IN \(\$\{UNA_POR_BUZON\}\)/, "solo las invitaciones: lo de cada alumno va por cuenta");
  assert.match(fuente, /invitaciones: !r\.baja_del_buzon,/);
});

test("los que la web manda sola quedan en la ficha de quien los recibe, y de un mensaje privado no se dice de quién era", async () => {
  const pedidos: { texto: string; valores: unknown[] }[] = [];
  const deVerdad = pool.query;
  Object.assign(pool, { query: async (texto: string, valores: unknown[] = []) => (pedidos.push({ texto, valores }), { rows: /FROM correos_solos/.test(texto) ? SOLOS : [] }) });
  const SOLOS = [
    { id: 9, tipo: "mensaje", detalle: null, error: null, cuando: 1_798_900_000 },
    { id: 8, tipo: "clave", detalle: null, error: "reserva del día", cuando: 1_798_800_000 },
    { id: 7, tipo: "uno-de-antes", detalle: "Culto", error: null, cuando: 1_798_700_000 },
  ];
  try {
    await anotarSolo({ tipo: "curso", para: { id: 7, email: "ana@ejemplo.test" }, detalle: " Romanos " }, null);
    await anotarSolo({ tipo: "respuesta", para: " Ana@Ejemplo.test " }, "x".repeat(500));
    assert.match(pedidos[0].texto, /INSERT INTO correos_solos .* FROM users WHERE id = \$1/, "con su cuenta, solo en la suya aunque otra tenga el mismo correo");
    assert.deepEqual(pedidos[0].valores, [7, "curso", "Romanos", null]);
    assert.match(pedidos[1].texto, /WHERE lower\(trim\(email\)\) = \$1/);
    assert.deepEqual(pedidos[1].valores, ["ana@ejemplo.test", "respuesta", null, "x".repeat(300)]);

    const { correos } = await fichaDeCorreos(7);
    assert.deepEqual(correos.map((c) => [c.clave, c.nombre, c.estado, c.por]), [["s9", "Aviso de un mensaje", "enviado", null], ["s8", "Crear su contraseña nueva", "fallo", null], ["s7", "Un aviso de la web", "enviado", null]]);
    assert.match(correos[0].decia ?? "", /aquí no se dice de quién/);
    assert.ok(correos[1].error, "el que no salió dice por qué");
  } finally {
    Object.assign(pool, { query: deVerdad });
  }
  // quien llama al aviso de un mensaje solo puede pasar que es de la Administración, nunca un nombre
  assert.match(readFileSync(new URL("./email.ts", import.meta.url), "utf8"), /mandar\(\{ tipo: "mensaje", \.\.\.\(de\.administracion \? \{ detalle: "De la Administración" \} : \{\}\) \}/);
});

test("de un correo listo se guarda lo que decía, sin sus enlaces: algunos llevan un código", () => {
  assert.match(fuente, /const loQueDecia = \(c: CorreoArmado\)[^\n]*=> \(\{ asunto: c\.asunto, titulo: c\.titulo, parrafos: c\.parrafos, boton: c\.boton\?\.texto \?\? null \}\);/);
  assert.equal([...fuente.matchAll(/JSON\.stringify\(loQueDecia\(correo\)\)/g)].length, 2, "el que sale por correo y el que va por WhatsApp");
});

test("nada se envía de fondo", () => {
  assert.doesNotMatch(fuente, /setInterval|cron|schedule/i);
});
