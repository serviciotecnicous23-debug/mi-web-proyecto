// El guion que la app de Android pone en cada marco de la web (CoordinadorWeb.java): cuenta al teléfono qué suena y obedece
// sus botones. node --test pruebas/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const java = readFileSync(new URL("../plugins/carro/android/src/main/java/com/ministerioavivandoelfuego/carro/CoordinadorWeb.java", import.meta.url), "utf8");
const GUION = java.match(/GUION = """\r?\n([\s\S]*?)"""/)[1];

const espera = () => new Promise((r) => setTimeout(r, 5));

function pagina({ conSesion = false } = {}) {
  const mensajes = [];
  const oyentes = {};
  class HTMLMediaElement extends EventTarget {
    paused = true;
    ended = false;
    muted = false;
    duration = NaN;
    currentTime = 0;
    playbackRate = 1;
    play() {
      this.paused = false;
      this.dispatchEvent(new Event("playing"));
      return Promise.resolve();
    }
    pause() {
      if (this.paused) return;
      this.paused = true;
      this.dispatchEvent(new Event("pause"));
    }
  }
  const documento = Object.assign(new EventTarget(), { querySelectorAll: () => [] });
  const carroWeb = { postMessage: (m) => mensajes.push(m), addEventListener: (_e, f) => (oyentes.mensaje = f) };
  const navigator = conSesion ? { mediaSession: { metadata: null, playbackState: "none", puestas: [], setActionHandler(a) { this.puestas.push(a); } } } : {};
  const ventana = Object.assign(new EventTarget(), { HTMLMediaElement, document: documento, carroWeb, navigator, URL, WeakSet, setTimeout, location: { href: "https://ministerioavivandoelfuego.com/radio" } });
  ventana.window = ventana;
  vm.runInNewContext(GUION, ventana);
  return { ventana, mensajes, orden: (data) => oyentes.mensaje({ data }), sonidos: () => mensajes.filter((m) => m[0] === "{").map((m) => JSON.parse(m)), Medio: HTMLMediaElement };
}

test("la radio (un directo) se cuenta con su canción, y la pausa del teléfono llega a la página", async () => {
  const { ventana, sonidos, orden, Medio, mensajes } = pagina();
  const ms = ventana.navigator.mediaSession;
  const radio = new Medio();
  radio.duration = Infinity;
  ms.metadata = new ventana.MediaMetadata({ title: "Tu fidelidad", artist: "Coro", artwork: [{ src: "/a.png" }, { src: "/b.png" }] });
  ms.setActionHandler("pause", () => radio.pause());
  ms.setActionHandler("play", () => radio.play());
  await radio.play();
  ms.playbackState = "playing";
  await espera();
  assert.ok(mensajes.includes("play"));
  assert.deepEqual(sonidos().at(-1), { hay: true, sonando: true, titulo: "Tu fidelidad", artista: "Coro", imagen: "https://ministerioavivandoelfuego.com/b.png", posicion: 0, duracion: 0, velocidad: 1 });
  orden("pausa");
  ms.playbackState = "paused";
  await espera();
  assert.equal(radio.paused, true);
  assert.equal(sonidos().at(-1).sonando, false);
  orden("tocar");
  assert.equal(radio.paused, false);
});

test("mientras reconecta (la página quiere sonar), el teléfono no cree que paró", async () => {
  const { ventana, sonidos, Medio } = pagina();
  const ms = ventana.navigator.mediaSession;
  const radio = new Medio();
  radio.duration = Infinity;
  ms.metadata = new ventana.MediaMetadata({ title: "Radio" });
  await radio.play();
  ms.playbackState = "playing";
  radio.duration = NaN;
  radio.pause();
  await espera();
  assert.equal(sonidos().at(-1).hay, true);
  assert.equal(sonidos().at(-1).sonando, true);
});

test("la lección cuenta su avance, se puede adelantar y al terminar se quita", async () => {
  const { ventana, sonidos, orden, Medio } = pagina();
  const ms = ventana.navigator.mediaSession;
  const voz = new Medio();
  voz.duration = 600;
  ms.metadata = new ventana.MediaMetadata({ title: "La oración" });
  await voz.play();
  voz.currentTime = 42;
  voz.dispatchEvent(new Event("seeked"));
  await espera();
  assert.equal(sonidos().at(-1).posicion, 42);
  assert.equal(sonidos().at(-1).duracion, 600);
  orden("ir:57.5");
  assert.equal(voz.currentTime, 57.5);
  voz.paused = true;
  voz.ended = true;
  voz.dispatchEvent(new Event("ended"));
  await espera();
  assert.deepEqual(sonidos().at(-1), { hay: false });
});

test("un sonido corto o la música del juego no salen en el teléfono", async () => {
  const { sonidos, mensajes, Medio } = pagina();
  const toque = new Medio();
  toque.duration = 1.2;
  await toque.play();
  const musica = new Medio();
  musica.duration = 180;
  await musica.play();
  await espera();
  assert.deepEqual(sonidos().filter((s) => s.hay), []);
  assert.equal(mensajes.filter((m) => m === "play").length, 1, "solo la música pausa al reproductor del carro");
});

test("si la vista web ya trae mediaSession, se usa el suyo", async () => {
  const { ventana, sonidos, orden, Medio } = pagina({ conSesion: true });
  const ms = ventana.navigator.mediaSession;
  let pausas = 0;
  ms.setActionHandler("pause", () => pausas++);
  assert.deepEqual(ms.puestas, ["pause"]);
  const voz = new Medio();
  voz.duration = 300;
  ms.metadata = { title: "Lección", artwork: [] };
  await voz.play();
  await espera();
  assert.equal(sonidos().at(-1).titulo, "Lección");
  orden("pausa");
  assert.equal(pausas, 1);
});

test("«pausar» calla todo y al irse la página se quita", async () => {
  const { ventana, mensajes, orden, Medio } = pagina();
  const a = new Medio();
  a.duration = 90;
  await a.play();
  orden("pausar");
  assert.equal(a.paused, true);
  ventana.dispatchEvent(new Event("pagehide"));
  assert.equal(mensajes.at(-1), '{"hay":false}');
});
