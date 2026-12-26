import { test } from "node:test";
import assert from "node:assert/strict";
import { CODIGO_INVITACION, TIPOS_PUBLICACION, enlaceInvitacion, enlacePublicacion, esTipo, leerCodigo, tipoDe } from "./comunidad";

test("comunidad: el tipo que se guarda es uno de la lista, y el anuncio solo de la Administración", () => {
  for (const t of TIPOS_PUBLICACION) assert.ok(esTipo(t.id), t.id);
  assert.equal(esTipo("peticion"), false, "las peticiones de oración tienen su muro propio (/oracion)");
  assert.equal(tipoDe("testimonio", false), "testimonio");
  assert.equal(tipoDe("pregunta", false), "pregunta");
  assert.equal(tipoDe("anuncio", false), "mensaje", "un miembro no publica anuncios");
  assert.equal(tipoDe("anuncio", true), "anuncio");
  assert.equal(tipoDe(undefined, true), "mensaje");
  assert.equal(tipoDe("<b>", false), "mensaje");
  assert.equal(tipoDe(["estudio"], false), "mensaje");
});

test("comunidad: el código del enlace para invitar solo acepta letras, números, - y _", () => {
  assert.equal(leerCodigo("Ab3_x-9KzQ"), "Ab3_x-9KzQ");
  assert.equal(leerCodigo("  Ab3_x-9KzQ "), "Ab3_x-9KzQ");
  assert.equal(leerCodigo("corto"), null);
  assert.equal(leerCodigo("con espacio1"), null);
  assert.equal(leerCodigo("x'; DROP TABLE"), null);
  assert.equal(leerCodigo("a".repeat(17)), null);
  assert.equal(leerCodigo(12345678), null);
  assert.equal(leerCodigo(null), null);
  // el servidor los crea con randomBytes(8).toString("base64url").slice(0, 10)
  assert.match("AbC-_12345", CODIGO_INVITACION);
});

test("comunidad: los enlaces para invitar y para compartir una publicación", () => {
  assert.equal(enlaceInvitacion("https://ministerioavivandoelfuego.com", "Ab3_x-9KzQ"), "https://ministerioavivandoelfuego.com/bienvenida?invita=Ab3_x-9KzQ");
  assert.equal(enlacePublicacion("https://ministerioavivandoelfuego.com", 12), "https://ministerioavivandoelfuego.com/comunidad?p=12");
});
