// Lo que escribe un oyente: qué se guarda, qué parece una emergencia y cómo se puede leer al aire.
import assert from "node:assert/strict";
import test from "node:test";
import { LIMITES_MENSAJE, claveDeOyente, esDelicado, mensajeRecibido, paraElGuion, quienAlAire, quienEs, type ConversacionDeCabina } from "./cabina-mensajes";

test("el mensaje se limpia, y sin permiso claro no se lee al aire", () => {
  assert.deepEqual(mensajeRecibido({ texto: "  Hola\r\n\r\n\r\n\r\nbendiciones\u202e ", tipo: "oracion", nombre: "  Ana   María ", lugar: "Houston", lectura: "nombre" }),
    { texto: "Hola\n\nbendiciones", tipo: "oracion", lectura: "nombre", nombre: "Ana María", lugar: "Houston" });
  assert.deepEqual(mensajeRecibido({ texto: "Hola", tipo: "respuesta", lectura: "si", nombre: 7 }), { texto: "Hola", tipo: "saludo", lectura: "no", nombre: "", lugar: "" });
  for (const mal of [null, {}, { texto: "  \n " }, { texto: ["a"] }, { texto: "a".repeat(LIMITES_MENSAJE.texto + 1) }]) assert.equal(typeof mensajeRecibido(mal), "string");
  assert.equal((mensajeRecibido({ texto: "Hola", nombre: "n".repeat(500), lugar: "l".repeat(500) }) as { nombre: string }).nombre.length, LIMITES_MENSAJE.nombre);
});

test("la clave es larga y al azar, o no es una clave", () => {
  assert.ok(claveDeOyente("aZ09_-".repeat(7)));
  for (const mal of [undefined, "", "corta", "a".repeat(39), "a".repeat(65), `${"a".repeat(42)}'`, 12]) assert.equal(claveDeOyente(mal), null);
});

test("lo que parece una emergencia se avisa, y lo de todos los días no", () => {
  for (const si of ["A veces pienso en QUITARME LA VIDA", "ya no quiero vivir", "he pensado en el suicidio", "mi esposo me golpea", "quiero morir", "Abusaron de mi hija", "me quiero hacer daño"]) assert.ok(esDelicado(si), si);
  for (const no of ["Cristo dio su vida por nosotros", "Oren por mi mamá, está enferma", "Me mata de risa ese hermano", "Murió mi abuelita el lunes, oren por la familia", "El pecado trae muerte, pero Dios da vida", "Quiero vivir para el Señor", "Me pegué en la rodilla"]) assert.ok(!esDelicado(no), no);
});

test("solo se dice el nombre de quien dio permiso", () => {
  const c: ConversacionDeCabina = { id: 9, nombre: "Beto", lugar: "Dallas", bloqueada: false, creada: 0 };
  assert.equal(quienAlAire(c, "nombre"), "Beto, Dallas");
  assert.equal(quienAlAire(c, "anonimo"), "Un oyente");
  assert.equal(quienAlAire({ ...c, nombre: "" }, "nombre"), "Un oyente");
  assert.equal(quienEs({ ...c, nombre: "" }), "Oyente 9");
  const m = { texto: "Oren por mi hijo.", tipo: "oracion" } as const;
  assert.equal(paraElGuion({ ...m, lectura: "nombre" }, c), "(Oración · Beto, Dallas)\nOren por mi hijo.");
  assert.ok(!paraElGuion({ ...m, lectura: "anonimo" }, c).includes("Beto"));
  assert.match(paraElGuion({ ...m, lectura: "no" }, c), /^\(Oración · NO LEER AL AIRE/);
});
