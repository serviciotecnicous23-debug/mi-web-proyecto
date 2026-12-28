// (26-dic) Lo que cada persona puede cambiar de su cuenta: ni la iglesia, ni el tipo de miembro, ni la foto por el
// perfil; usuarios sin @ ni espacios; el correo no se vacía; y las rutas de la cuenta usan estas reglas.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { baseDeUsuario, CAMPOS_DEL_PERFIL, cambiosDelPerfil, enOrdenParaEntrar, mismoCorreo, problemaDeUsuario, revisarCambios, TOPES, usuarioLibre } from "./cuenta-datos";

const antes = { username: "maria", displayName: "María Pérez", email: "maria@ejemplo.test", country: "Mexico", churchId: 3, memberType: null, avatarUrl: "/fotos/1.webp", bio: null };

test("a un miembro solo se le toman los datos del perfil: la iglesia, el tipo y la foto se ignoran", () => {
  const cambios = cambiosDelPerfil(antes, { displayName: "María P.", churchId: 9, memberType: "pastor", avatarUrl: "https://otro.sitio/x.png" }, false);
  assert.deepEqual(cambios, { displayName: "María P." });
});

test("la Administración sí puede cambiar la iglesia de una cuenta", () => {
  assert.deepEqual(cambiosDelPerfil(antes, { churchId: 9 }, true), { churchId: 9 });
});

test("solo cuenta lo que cambia: lo igual (o vacío contra nulo) no se revisa ni se guarda", () => {
  // una versión vieja de la página manda todo el formulario; el país sin tilde de siempre no debe dar error
  const cambios = cambiosDelPerfil(antes, { username: " maria ", displayName: "María Pérez", email: "maria@ejemplo.test", country: "Mexico", bio: "" }, false);
  assert.deepEqual(cambios, {});
});

test("el usuario y el correo se guardan sin espacios a los lados", () => {
  assert.deepEqual(cambiosDelPerfil(antes, { username: "  mariap  ", email: " nueva@ejemplo.test " }, false), { username: "mariap", email: "nueva@ejemplo.test" });
});

test("el nombre de usuario nuevo: de 3 a 40 letras, sin espacios y sin @", () => {
  assert.equal(problemaDeUsuario("mariap"), null);
  assert.equal(problemaDeUsuario("maria.perez_2"), null);
  assert.match(problemaDeUsuario("ma")!, /al menos 3/);
  assert.match(problemaDeUsuario("m".repeat(41))!, /hasta 40/);
  assert.match(problemaDeUsuario("maria perez")!, /sin espacios/);
  // con @ la entrada lo tomaría por el correo de otra persona, que ya no podría entrar con su correo
  assert.match(problemaDeUsuario("otra@ejemplo.test")!, /no lleva @/);
});

test("el correo: con forma de correo, y no se puede dejar vacío si ya había uno", () => {
  assert.equal(revisarCambios({ email: "nueva@ejemplo.test" }, antes), null);
  assert.deepEqual(revisarCambios({ email: "" }, antes)?.campo, "email");
  assert.match(revisarCambios({ email: "" }, antes)!.message, /recuperar tu contraseña/);
  assert.match(revisarCambios({ email: "no-es-correo" }, antes)!.message, /no parece válido/);
  // quien nunca tuvo correo puede seguir sin él
  assert.equal(revisarCambios({ email: "" }, { email: null }), null);
});

test("cada dato tiene su tope de letras", () => {
  // los de hoy, uno por uno: cambiar uno es a propósito (la ventana corta en el mismo lugar, porque usa la misma lista)
  assert.deepEqual(TOPES, {
    displayName: 80, username: 40, bio: 1000, country: 60, phone: 30, email: 254,
    facebook: 200, instagram: 200, youtube: 200, tiktok: 200, twitter: 200, website: 200,
  });
  // y el servidor los cumple todos: una letra de más y el error es de ese campo
  for (const campo of CAMPOS_DEL_PERFIL) {
    const p = revisarCambios({ [campo]: "a".repeat(TOPES[campo] + 1) }, antes);
    assert.equal(p?.estado, 400, `${campo} pasa de su tope`);
    assert.equal(p?.campo, campo);
    assert.match(p!.message, new RegExp(`hasta ${TOPES[campo]} letras`));
  }
  assert.equal(revisarCambios({ bio: "a".repeat(1000) }, antes), null);
  assert.equal(revisarCambios({ displayName: "a".repeat(80) }, antes), null);
});

test("el nombre no se puede vaciar: es lo que ven los demás", () => {
  for (const vacio of ["", "   ", null]) {
    const p = revisarCambios({ displayName: vacio }, antes);
    assert.deepEqual(p, { estado: 400, campo: "displayName", message: "Escribe tu nombre: es lo que ven los demás." }, `nombre ${JSON.stringify(vacio)}`);
  }
  // también cuando lo pide la Administración para otra persona (el perfil pasa por las mismas reglas)
  assert.equal(revisarCambios(cambiosDelPerfil(antes, { displayName: " " }, true), antes)?.campo, "displayName");
  assert.equal(revisarCambios({ displayName: "María P." }, antes), null);
  // solo se revisa si cambia: a una cuenta vieja sin nombre se le guarda otro dato (la ventana «Mis datos» le pide el
  // nombre antes de guardar; la Administración puede cambiarle otra cosa sin que se le corte)
  const sinNombre = { ...antes, displayName: null };
  assert.equal(revisarCambios(cambiosDelPerfil(sinNombre, { displayName: "", phone: "+1 555" }, false), sinNombre), null);
  assert.equal(revisarCambios(cambiosDelPerfil(sinNombre, { churchId: 9 }, true), sinNombre), null);
});

test("el usuario propuesto siempre sirve: sin correo, sin espacios y libre", async () => {
  assert.equal(baseDeUsuario("Maria Perez"), "MariaPerez");
  assert.equal(baseDeUsuario("maria@ejemplo.test"), "maria");
  assert.equal(baseDeUsuario("luis27"), "luis");
  assert.equal(baseDeUsuario("rosa-20"), "rosa", "sin el guion suelto al final");
  assert.equal(baseDeUsuario("a"), "usuario");
  // la base sola, si está libre y es otra que lo pedido
  assert.equal(await usuarioLibre("rosa maria", async () => false, () => 77), "rosamaria");
  assert.equal(await usuarioLibre("rosa@ejemplo.test", async () => false, () => 77), "rosa");
  // si no, con número; lo pedido tal cual nunca se propone (ya está ocupado)
  assert.equal(await usuarioLibre("panel-prueba", async (u) => u === "panel-prueba", () => 77), "panel-prueba2");
  const ocupados = new Set(["maria", "maria2", "maria3"]);
  const propuesta = await usuarioLibre("maria@ejemplo.test", async (u) => ocupados.has(u), () => 77);
  assert.equal(propuesta, "maria4");
  assert.equal(problemaDeUsuario(propuesta!), null);
});

const rutas = readFileSync(new URL("./routes.ts", import.meta.url), "utf8");

test("dos correos son el mismo sin mirar mayúsculas ni espacios", () => {
  assert.ok(mismoCorreo("Maria@Ejemplo.test ", "maria@ejemplo.test"));
  assert.ok(!mismoCorreo("maria@ejemplo.test", "mario@ejemplo.test"));
  assert.ok(!mismoCorreo(null, "maria@ejemplo.test"));
});

test("para entrar se prueba primero la cuenta del usuario escrito y después las otras de su correo; las desactivadas, al final", () => {
  const c = (id: number, isActive = true) => ({ id, isActive });
  const orden = (usuario: ReturnType<typeof c> | undefined, correo: ReturnType<typeof c>[]) => enOrdenParaEntrar(usuario, correo).map((x) => x.id);
  assert.deepEqual(orden(c(7), [c(3), c(7), c(9)]), [7, 3, 9]);
  assert.deepEqual(orden(c(3, false), [c(3, false), c(7)]), [7, 3]);
  assert.deepEqual(orden(undefined, [c(3), c(9)]), [3, 9]);
  assert.deepEqual(orden(c(5), []), [5]);
  assert.deepEqual(orden(undefined, []), []);
});

test("el perfil y el registro usan estas reglas", () => {
  assert.match(rutas, /cambiosDelPerfil\(antes as Record<string, unknown>, pedidos, isAdmin\(req\)\)/);
  assert.match(rutas, /revisarCambios\(updates/);
  // el registro saca la iglesia, el tipo de miembro y la foto antes de crear la cuenta
  assert.match(rutas, /const \{ churchId: _iglesia, memberType: _tipo, avatarUrl: _foto, \.\.\.input \} = api\.auth\.register\.input\.parse/);
  assert.match(rutas, /problemaDeUsuario\(input\.username\)/);
});

test("cambiar la contraseña tiene su propio freno y pide 8 letras", () => {
  assert.match(rutas, /app\.post\("\/api\/users\/change-password", claveLimiter as RequestHandler/);
  assert.match(rutas, /newPassword\.length < 8/);
});

test("a otros miembros, GET /api/users/:id solo da lo que ya se ve en la Comunidad", () => {
  const ruta = rutas.slice(rutas.indexOf("app.get(api.users.get.path"), rutas.indexOf("app.patch(api.users.update.path"));
  assert.match(ruta, /res\.json\(\{ id: safeUser\.id, username, displayName, avatarUrl, role, cargo, country \}\)/);
  assert.doesNotMatch(ruta, /publicProfile/);
});
