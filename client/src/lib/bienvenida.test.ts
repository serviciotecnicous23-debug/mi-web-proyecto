// Pruebas de la bienvenida (usuario propuesto, país probable y a dónde va quien crea su cuenta): npx tsx --test client/src/lib/bienvenida.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { usuarioDesde } from "./usuario-sugerido";
import { paisDeZona } from "./pais-probable";
import { postLoginPath, trasRegistrarse } from "./login-redirect";
import { MINISTRY_COUNTRIES } from "@shared/schema";

test("el usuario sale del primer nombre y el primer apellido, sin tildes ni espacios", () => {
  assert.equal(usuarioDesde("Carmen Rodríguez"), "carmenrodriguez");
  assert.equal(usuarioDesde("María José Pérez Soto"), "mariaperez");
  assert.equal(usuarioDesde("José de la Cruz"), "josecruz");
  assert.equal(usuarioDesde("  Ñáñez  Íñigo "), "nanezinigo");
  assert.equal(usuarioDesde("Ana"), "ana");
  assert.equal(usuarioDesde("Li"), ""); // el registro pide al menos 3 letras: no se propone
  assert.equal(usuarioDesde(""), "");
  assert.ok(usuarioDesde("Maximiliano Alejandro Fernández-Villavicencio").length <= 20);
});

test("si el usuario propuesto ya existe, se pregunta si la cuenta es suya: nunca se crea otra sin decirlo", () => {
  const pagina = readFileSync("client/src/pages/auth.tsx", "utf8");
  assert.equal(pagina.match(/await register\(/g)?.length, 1, "un solo intento por cada toque de la persona");
  assert.match(pagina, /<YaHayCuenta alEntrar=/);
  // la contraseña no viaja de una página a otra
  assert.match(pagina, /const \{ password: _clave, \.\.\.borrador \} = form\.getValues\(\);/);
  assert.match(readFileSync("server/routes.ts", "utf8"), /ya está en uso", campo: "username", ocupado: true/, "sin `ocupado`, la página no sabe que ya hay una cuenta");
});

test("el país sale de la zona horaria y siempre es uno de la lista", () => {
  const casos: Record<string, string> = {
    "America/Chicago": "Estados Unidos", "America/Indiana/Knox": "Estados Unidos", "America/Caracas": "Venezuela", "America/Lima": "Peru",
    "America/Mexico_City": "Mexico", "America/Argentina/Cordoba": "Argentina", "America/Sao_Paulo": "Brasil", "Europe/Madrid": "Espana", "America/Santo_Domingo": "Republica Dominicana",
  };
  for (const [zona, pais] of Object.entries(casos)) {
    assert.equal(paisDeZona(zona), pais, zona);
    assert.ok((MINISTRY_COUNTRIES as readonly string[]).includes(pais), pais);
  }
  assert.equal(paisDeZona("Asia/Tokyo"), "");
  assert.equal(paisDeZona(""), "");
});

/** Las dos funciones leen la dirección de la página. */
function en<T>(search: string, f: () => T): T {
  const antes = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = { location: { search, pathname: "/registro" } };
  try {
    return f();
  } finally {
    (globalThis as { window?: unknown }).window = antes;
  }
}
const con = (ruta: string) => `?redirect=${encodeURIComponent(ruta)}`;

test("al crear la cuenta, lo próximo es la inscripción en la academia", () => {
  assert.equal(en("", () => trasRegistrarse(true)), "/academia/inscripcion?empezar=1&nuevo=1");
  assert.equal(en(con("/"), () => trasRegistrarse(true)), "/academia/inscripcion?empezar=1&nuevo=1");
  assert.equal(en(con("/academia/inscripcion"), () => trasRegistrarse(true)), "/academia/inscripcion?nuevo=1");
  assert.equal(en(con("/academia/inscripcion?materia=biblia"), () => trasRegistrarse(true)), "/academia/inscripcion?materia=biblia&nuevo=1");
});

test("quien venía de otra parte sigue ahí, y con la academia cerrada va al inicio", () => {
  assert.equal(en(con("/juegos/3"), () => trasRegistrarse(true)), "/juegos/3");
  assert.equal(en("", () => trasRegistrarse(false)), "/");
});

test("el enlace no puede mandar a nadie fuera de la web", () => {
  for (const mala of ["https://otro.test", "//otro.test", "/\\otro.test", "/login?redirect=/"]) {
    assert.equal(en(con(mala), () => postLoginPath()), "/", mala);
    assert.equal(en(con(mala), () => trasRegistrarse(false)), "/", mala);
  }
});
