// Lo que la Administración ve antes de escribirle a alguien: por dónde se entera y las ideas para empezar.
import assert from "node:assert/strict";
import test from "node:test";
import { comoSeEntera, ideasParaEscribirle } from "./mensajes-directos";

const BASE = "https://ejemplo.test";
const APP = { estado: "prueba", abierta: "2026-12-31T00:00:00Z", prueba: "no", usa: false, gmail: "ana@ejemplo.test" } as const;
const ideas = (app?: Parameters<typeof ideasParaEscribirle>[0]["app"], conAvisos = false) => ideasParaEscribirle({ nombre: "Ana María Pérez", yo: "Marta Ruiz", base: BASE, app, conAvisos });
const laApp = (app?: Parameters<typeof ideas>[0]) => ideas(app).find((i) => i.id === "app")?.texto;

test("dice por dónde se va a enterar, y no promete lo que no tiene", () => {
  assert.equal(comoSeEntera({ avisos: { aparatos: 0, app: false }, correo: false }), "Le sale en «Mensajes» y en la campana de la página.");
  assert.equal(comoSeEntera({ avisos: { aparatos: 0, app: false }, correo: true }), "Le sale en «Mensajes» y en la campana de la página, y le llega un correo.");
  assert.equal(comoSeEntera({ avisos: { aparatos: 1, app: false }, correo: false }), "Le sale en «Mensajes» y en la campana de la página, y le llega un aviso al aparato donde los puso.");
  assert.equal(comoSeEntera({ avisos: { aparatos: 2, app: true }, correo: true }), "Le sale en «Mensajes» y en la campana de la página, y le llega un aviso a su teléfono y un correo.");
});

test("la invitación a la aplicación va con lo que esa persona puede hacer hoy", () => {
  assert.match(laApp({ ...APP })!, /¿Te gustaría llevarnos en tu teléfono\?[^]*https:\/\/ejemplo\.test\/aplicacion/, "no se ha anotado");
  assert.match(laApp({ ...APP, prueba: "agregada" })!, /Ya puedes instalar[^]*ana@ejemplo\.test[^]*\/aplicacion\?instalar=1/, "ya la agregaron en Google Play");
  assert.match(laApp({ ...APP, prueba: "anotada" })!, /Ya tengo tu correo para la aplicación/, "anotada, sin agregar todavía");
  assert.match(laApp({ ...APP, estado: "publicada" })!, /\/descargar/, "ya está publicada");
  for (const nada of [undefined, { ...APP, usa: true }, { ...APP, estado: "apagada" as const }]) assert.equal(laApp(nada), undefined, "a quien ya la usa no se le ofrece");
});

test("cada idea se presenta con los dos nombres, y la de los avisos solo sale a quien no los tiene", () => {
  for (const i of ideas({ ...APP })) assert.ok(i.texto.startsWith("Hola, Ana. Te escribe Marta, de la Administración de Avivando el Fuego."), i.id);
  assert.ok(ideas({ ...APP }, false).some((i) => i.id === "avisos"));
  assert.ok(!ideas({ ...APP }, true).some((i) => i.id === "avisos"));
  // nadie lee que se mira desde qué aparato entra
  for (const i of ideas({ ...APP })) assert.doesNotMatch(i.texto, /computadora casi|vemos que|siempre entras/i, i.id);
});
