// Los lugares del servidor que escriben el nombre de una persona para que lo lean otros (27-dic-2026). El filtro de datos
// privados (server/private-fields.ts) solo cambia el campo `username` de lo que se responde; un nombre ya armado con el
// usuario («nombre o usuario») salía con el correo de las cuentas viejas en el aviso y el correo de un mensaje, en la vista
// previa de una publicación compartida, en los planes de lectura compartidos, en la lista de bloqueados, en los juegos y en
// los avisos de la academia. Ahora todos usan nombrePublico (shared/alias.ts). Con una base de mentira: no se arranca nada.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Express } from "express";
import { pool } from "./db";
import { publicacionCompartida } from "./comunidad";
import { metaDePublicacion } from "./seo";
import { conAutor } from "./lectura";
import { nombreDeVecino, publicName } from "./games";
import { registerBloqueosRoutes } from "./bloqueos";

const CORREO = "ana@correo.com";
const fuente = (archivo: string) => readFileSync(new URL(`./${archivo}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");

// la base de mentira: cada prueba pone las filas que devuelve
let filas: Record<string, unknown>[] = [];
const consultas: string[] = [];
(pool as { query: unknown }).query = async (sql: string) => {
  consultas.push(sql);
  return { rows: filas, rowCount: filas.length };
};

test("la vista previa de una publicación compartida no lleva el correo del autor", async () => {
  filas = [{ id: 5, content: "Dios es fiel.", tipo: "testimonio", autor_id: 7, display_name: "", username: CORREO }];
  const p = await publicacionCompartida(5);
  assert.ok(p);
  assert.equal(p.nombre, "miembro-7");
  assert.equal(metaDePublicacion(p).title, "Testimonio de miembro-7 · Comunidad Avivando el Fuego");
  assert.ok(!/COALESCE\((?:[^()]|\([^()]*\))*username/.test(consultas.at(-1) ?? ""), "el nombre ya no se arma en la consulta");

  filas = [{ id: 6, content: "¿Orarían por mi familia?", tipo: "pregunta", autor_id: 8, display_name: "Ana", username: CORREO }];
  assert.equal(metaDePublicacion((await publicacionCompartida(6))!).title, "Pregunta de Ana · Comunidad Avivando el Fuego");

  filas = [];
  assert.equal(await publicacionCompartida(9), null);
});

test("los planes de lectura compartidos dicen de quién son sin el correo", () => {
  const base = { id: 1, user_id: 7, title: "Evangelios", description: null, is_public: true, dias: 30, empieza: null };
  const ajeno = conAutor({ ...base, autor_nombre: null, autor_usuario: CORREO });
  assert.equal(ajeno.autor, "miembro-7");
  assert.ok(!("autor_usuario" in ajeno) && !("autor_nombre" in ajeno), "las columnas de la cuenta no salen en la respuesta");
  assert.equal(conAutor({ ...base, autor_nombre: "Pedro", autor_usuario: CORREO }).autor, "Pedro");
  assert.equal(conAutor({ ...base, autor_nombre: "", autor_usuario: "pedro_23" }).autor, "pedro_23", "un nombre vacío ya no deja el autor en blanco");
  const lectura = fuente("lectura.ts");
  assert.ok(!/COALESCE\(u\.display_name, u\.username\)/.test(lectura));
  assert.equal(lectura.match(/\$\{DEL_AUTOR\}/g)?.length, 2, "el plan abierto y la lista de compartidos traen las columnas del dueño");
});

test("la lista de bloqueados enseña a cada persona con el nombre que ven los demás", async () => {
  const rutas = new Map<string, (req: unknown, res: unknown) => Promise<void>>();
  const app = { get: (ruta: string, h: never) => rutas.set(`GET ${ruta}`, h), post: () => undefined, delete: () => undefined };
  registerBloqueosRoutes(app as unknown as Express);
  const lista = rutas.get("GET /api/bloqueos");
  assert.ok(lista);
  filas = [
    { id: 7, display_name: null, username: CORREO, foto: null },
    { id: 8, display_name: "Pedro", username: "pedro@correo.com", foto: "/f.jpg" },
    { id: 9, display_name: "", username: "juan", foto: null },
  ];
  let respuesta: unknown;
  await lista({ isAuthenticated: () => true, user: { id: 3, role: "miembro" } }, { json: (x: unknown) => (respuesta = x), status: () => ({ json: () => undefined }) });
  assert.deepEqual(respuesta, [
    { id: 7, nombre: "miembro-7", foto: null },
    { id: 8, nombre: "Pedro", foto: "/f.jpg" },
    { id: 9, nombre: "juan", foto: null },
  ]);
});

test("en los juegos: el personaje si tiene nombre; si no, el de la cuenta, sin correo", () => {
  const sinNombre = { name: null, display_name: "", username: CORREO, user_id: 7 };
  assert.equal(nombreDeVecino(sinNombre), "miembro-7");
  assert.equal(nombreDeVecino({ ...sinNombre, name: "__propio__" }), "miembro-7", "el valor especial de «mi nombre» no se muestra");
  assert.equal(nombreDeVecino({ ...sinNombre, name: "Bernabé" }), "Bernabé");
  assert.equal(nombreDeVecino({ ...sinNombre, display_name: "Ana" }), "Ana");
  assert.equal(nombreDeVecino({}), "Un vecino");
  assert.equal(nombreDeVecino({ username: CORREO }), "miembro", "una fila sin c.user_id no dice «miembro-NaN»");
  assert.equal(publicName({ display_name: null, username: CORREO, user_id: "12" }), "miembro-12");
  assert.equal(publicName({ display_name: null, username: null }), "Miembro");
});

// ---- lo que no se puede llamar sin la web entera: se lee el código

/** «nombre o usuario» armado a mano, en SQL o en el código. */
// el COALESCE mira también dentro de un paréntesis (un NULLIF): las consultas viejas lo llevaban
const ARMADO_CON_USUARIO = [/COALESCE\((?:[^()]|\([^()]*\))*username/i, /display_?[nN]ame\s*\|\|\s*[\w.!?]*username/];

test("la guardia ve las formas que tenían las consultas viejas, también con NULLIF", () => {
  for (const vieja of [
    "COALESCE(u.display_name, u.username)",
    "COALESCE(NULLIF(u.display_name, ''), u.username)",
    "COALESCE(c.name, NULLIF(u.display_name, ''), u.username) AS nombre",
    "user.displayName || user.username",
  ]) {
    assert.ok(ARMADO_CON_USUARIO.some((p) => p.test(vieja)), vieja);
  }
  assert.ok(!ARMADO_CON_USUARIO.some((p) => p.test("COALESCE(c.name, 'Vecino') AS nombre, u.username")), "un COALESCE cerrado antes no cuenta");
});

test("los lugares arreglados no vuelven a armar el nombre con el usuario", () => {
  const ARREGLADOS = ["chat.ts", "comunidad.ts", "lectura.ts", "bloqueos.ts", "games.ts", "muro.ts", "reuniones.ts", "logros-en-linea.ts", "concurso.ts", "ayuda.ts", "economia.ts", "intercambio.ts", "academia-nivel.ts"];
  for (const archivo of ARREGLADOS) {
    const codigo = fuente(archivo);
    for (const patron of ARMADO_CON_USUARIO) assert.ok(!patron.test(codigo), `${archivo} arma un nombre con el usuario (${patron}): usa nombrePublico`);
  }
});

test("el aviso al teléfono y el correo de un mensaje directo llevan el nombre que ven los demás", () => {
  assert.match(fuente("chat.ts"), /const senderName = nombrePublico\(req\.user!\);/);
});

test("los vecinos de Jerusalén usan un solo ayudante, con el número de la cuenta en la consulta", () => {
  for (const archivo of ["muro.ts", "reuniones.ts", "logros-en-linea.ts", "concurso.ts", "ayuda.ts", "economia.ts", "intercambio.ts"]) {
    const codigo = fuente(archivo);
    assert.ok(!/const nombreDe\s*=/.test(codigo), `${archivo}: el nombre de un vecino sale de nombreDeVecino (server/games.ts)`);
    assert.ok(codigo.includes("nombreDeVecino("), `${archivo} usa nombreDeVecino`);
    assert.ok(/c\.user_id/.test(codigo), `${archivo} trae c.user_id: es el número del alias`);
  }
  // las casas más bendecidas agrupan también por el número de la cuenta (Postgres lo pide para poder traerlo)
  assert.match(fuente("economia.ts"), /GROUP BY b\.house_character_id, c\.name, c\.user_id, u\.display_name, u\.username/);
});

test("en la academia, lo que leen el alumno y su mentor lleva el nombre que ven los demás", () => {
  const asignaciones = fuente("academia-asignaciones.ts");
  assert.match(asignaciones, /a\.user_id AS por_id/);
  assert.match(asignaciones, /por: nombrePublico\(\{ id: r\.por_id, displayName: r\.display_name, username: r\.username \}, "Quien dirige el curso"\)/);
  const mentores = fuente("academia-mentores.ts");
  assert.match(mentores, /const nombre = nombrePublico\(\{ id: m\.id, displayName: m\.display_name, username: m\.username \}, "Alguien"\);/);
  assert.match(mentores, /const por = nombrePublico\(req\.user!, "Alguien"\);/);
  assert.match(fuente("academia-direccion.ts"), /mentor: mt\[0\] \? \{ userId: Number\(mt\[0\]\.id\), nombre: nombrePublico\(/);
  assert.match(fuente("academia-nivel.ts"), /nombrePublico\(\{ id: userId, displayName: r\.display_name, username: r\.username \}, "Una persona que acompañas"\)/);
});
