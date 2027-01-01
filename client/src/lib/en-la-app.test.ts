import assert from "node:assert/strict";
import test from "node:test";
import { salaDeVideo } from "./en-la-app";

const partes = (url: string) => {
  const u = new URL(url);
  // Jitsi lee cada ajuste como JSON
  return { sala: u.origin + u.pathname, servidor: u.search, ajustes: Object.fromEntries(u.hash.slice(1).split("&").map((a) => [a.split("=")[0], JSON.parse(decodeURIComponent(a.split("=")[1]))])) };
};

test("quien va a escuchar entra con su nombre, en su lengua y sin cámara ni micrófono", () => {
  const { sala, servidor, ajustes } = partes(salaDeVideo("sala-1", { nombre: 'María & José "Pepe"', escucha: true }));
  assert.equal(sala, "https://meet.jit.si/sala-1");
  assert.equal(servidor, "", "nada va al servidor de Jitsi en la dirección");
  assert.deepEqual(ajustes, { "userInfo.displayName": 'María & José "Pepe"', "config.defaultLanguage": "es", "config.startWithAudioMuted": true, "config.startWithVideoMuted": true });
});

test("quien dirige entra con cámara y micrófono; sin nombre, Jitsi lo pregunta", () => {
  assert.deepEqual(partes(salaDeVideo("sala-1", { nombre: "" })).ajustes, { "config.defaultLanguage": "es" });
});
