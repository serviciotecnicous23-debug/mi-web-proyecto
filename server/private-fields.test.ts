// El filtro que limpia todas las respuestas de la web (server/private-fields.ts), con express de verdad: varias rutas
// confían en él y devuelven filas completas de la base.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import express from "express";
import { privateFieldsFilter } from "./private-fields";

const cuenta = (id: number, mas = {}) => ({
  id, username: `persona${id}`, displayName: `Persona ${id}`, role: "miembro", country: "Peru",
  email: `persona${id}@ejemplo.test`, phone: "555-0100", password: "hash", emailVerifyToken: "ficha", emailVerifyExpires: "2027-01-01", ...mas,
});
type Quien = { id: number; role: string } | undefined;
const VISITA: Quien = undefined, MIEMBRO: Quien = { id: 1, role: "miembro" };

/** Lo que recibe `quien` cuando una ruta responde `cuerpo`. */
async function recibe(quien: Quien, cuerpo: unknown): Promise<any> {
  const app = express();
  app.use(privateFieldsFilter);
  // (la sesión se conoce después de poner el filtro, como en server/index.ts)
  app.use((req, _res, next) => { (req as { user?: unknown }).user = quien; next(); });
  app.get("/", (_req, res) => { res.json(cuerpo); });
  const servidor = app.listen(0, "127.0.0.1");
  try {
    await new Promise((listo) => servidor.once("listening", listo));
    return await (await fetch(`http://127.0.0.1:${(servidor.address() as AddressInfo).port}/`)).json();
  } finally {
    servidor.close();
  }
}

test("la contraseña y la ficha de confirmar no salen para nadie, tampoco dentro de listas y objetos", async () => {
  const cuerpo = { ...cuenta(1), total: 2, personas: [cuenta(1), { curso: { maestro: cuenta(2), alumnos: [[cuenta(3)]] } }] };
  for (const quien of [VISITA, MIEMBRO, { id: 2, role: "obrero" }, { id: 9, role: "admin" }]) {
    const r = await recibe(quien, cuerpo);
    assert.doesNotMatch(JSON.stringify(r), /password|emailVerify|hash|ficha/, quien?.role ?? "visita");
    assert.equal(r.total, 2);
    assert.equal(r.personas[1].curso.alumnos[0][0].displayName, "Persona 3", "lo demás llega igual");
  }
});

test("el correo y el teléfono de otra persona: solo la Administración y los maestros; los propios, siempre", async () => {
  const cuerpo = { yo: cuenta(1), lista: [cuenta(2)], dentro: { amigo: cuenta(3) } };
  const conContacto = async (quien: Quien) => {
    const r = await recibe(quien, cuerpo);
    return [r.yo, r.lista[0], r.dentro.amigo].map((p) => {
      assert.equal("email" in p, "phone" in p, "van juntos");
      return "email" in p;
    });
  };
  for (const role of ["admin", "director", "staff_global", "obrero", "maestro_ministerio", "maestro_iglesia", "admin_iglesia"]) {
    assert.deepEqual(await conContacto({ id: 9, role }), [true, true, true], role);
  }
  assert.deepEqual(await conContacto(MIEMBRO), [true, false, false]);
  assert.deepEqual(await conContacto({ id: 9, role: "un-rol-nuevo" }), [false, false, false]);
  assert.deepEqual(await conContacto(VISITA), [false, false, false]);
});

test("en una fila con los datos del autor, la persona es la de userId y no la del número de la fila", async () => {
  const fila = { ...cuenta(1), userId: 2 };
  assert.equal("email" in (await recibe(MIEMBRO, fila)), false);
  assert.equal((await recibe({ id: 2, role: "miembro" }, fila)).email, fila.email);
  const { id: _, ...autor } = cuenta(2);
  const publicacion = { id: 1, userId: 2, user: autor };
  assert.equal("email" in (await recibe(MIEMBRO, publicacion)).user, false);
  assert.equal((await recibe({ id: 2, role: "miembro" }, publicacion)).user.email, autor.email);
});

test("un nombre de usuario que es un correo sale como alias, salvo para la propia persona y la Administración", async () => {
  const correo = "ana@ejemplo.test", ana = cuenta(2, { username: correo, displayName: "Ana Peña" });
  assert.equal((await recibe(MIEMBRO, [ana]))[0].username, "ana-pena");
  assert.equal((await recibe({ id: 5, role: "obrero" }, [ana]))[0].username, "ana-pena");
  assert.equal((await recibe({ id: 2, role: "miembro" }, [ana]))[0].username, correo);
  assert.equal((await recibe({ id: 9, role: "admin" }, [ana]))[0].username, correo);
});

test("lo que no es un objeto llega igual: fechas, nulos y textos", async () => {
  assert.deepEqual(await recibe(MIEMBRO, { cuando: new Date(0), nada: null, texto: "hola", ids: [1, 2] }), { cuando: "1970-01-01T00:00:00.000Z", nada: null, texto: "hola", ids: [1, 2] });
});

test("el servidor pone el filtro antes de las rutas", () => {
  const f = readFileSync(new URL("./index.ts", import.meta.url), "utf8");
  const filtro = f.indexOf("\napp.use(privateFieldsFilter);");
  assert.ok(filtro > 0, "va para toda la web, sin condiciones");
  assert.ok(filtro < f.search(/await registerRoutes\(/), "una ruta registrada antes no pasaría por él");
  assert.doesNotMatch(f.slice(0, filtro), /\bapp\.(get|post|put|patch|delete)\(\s*["'`]\/api/, "ninguna ruta de la API queda delante");
});
