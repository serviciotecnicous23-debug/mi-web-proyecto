// El servidor de los correos listos: lo que acepta del panel, la firma del enlace de baja y quién puede usarlo.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CORREOS_SQL, firmaBaja, firmaValida, leerPedido } from "./correos";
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
  assert.equal(rutas.length, 7);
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
      assert.ok(/puede\??\.correos (\?|&&)/.test(antes), `${pantalla}: un botón de correo sin mirar «puede.correos»`);
    }
  }
});

test("las tablas se crean al arrancar, solo suman y se borran con la cuenta", () => {
  assert.doesNotMatch(CORREOS_SQL, /\b(DROP|ALTER|TRUNCATE|DELETE FROM|UPDATE \w+ SET)\b/i);
  const tablas = [...CORREOS_SQL.matchAll(/CREATE TABLE IF NOT EXISTS "(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(tablas, ["correos_enviados", "correos_baja"]);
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

test("nada se envía de fondo", () => {
  assert.doesNotMatch(fuente, /setInterval|cron|schedule/i);
});
