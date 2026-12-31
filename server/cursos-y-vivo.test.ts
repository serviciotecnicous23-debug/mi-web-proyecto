// Lo que la Administración hace en Cursos, Alianzas y Radio (26-dic-2026): los lugares de un curso, la transmisión en vivo con su
// horario, lo que suena en la radio y las iglesias que entran en el directorio.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { lugaresLibres } from "@shared/cursos-panel";
import { DIAS_FUNCION, FUNCIONES, MAX_FUNCIONES, cambiarEnVivo, enOrden, enlaceLimpio, fuenteDe, horaFuncion, leerFunciones, videoDeYoutube, type EnVivo } from "@shared/en-vivo";
import { leerDirecto, leerRadio, reloj } from "@shared/radio-ahora";
import { laMisma } from "./alianzas-panel";
import { leerEnVivo } from "./en-vivo";
import { REGLAS, reglaDe } from "./historial";

const RADIO = "https://radio.ejemplo/directo";
const YA = new Date("2026-12-26T01:00:00Z");
const APAGADA: EnVivo = { sourceType: "radio", sourceUrl: "", radioUrl: RADIO, title: "", isLive: false, desde: null, funciones: FUNCIONES };

test("los lugares de un curso los ocupan quienes están estudiando", () => {
  assert.equal(lugaresLibres(null, 300), null, "sin tope no se llena");
  assert.equal(lugaresLibres(0, 5), null, "cero es «sin tope»");
  assert.equal(lugaresLibres(6, 4), 2);
  assert.equal(lugaresLibres(6, 6), 0);
  assert.equal(lugaresLibres(6, 9), 0, "aceptar a alguien de más no deja lugares negativos");
});

test("un enlace se limpia: con https, sin el mensaje que lo acompaña, y nada que no sea una dirección", () => {
  assert.equal(enlaceLimpio(" youtube.com/live/abc "), "https://youtube.com/live/abc");
  assert.equal(enlaceLimpio("Mira esto: https://vm.tiktok.com/ZMabc/ ¡Conéctate!"), "https://vm.tiktok.com/ZMabc/");
  assert.equal(enlaceLimpio("Estamos en vivo (https://fb.watch/xyz)."), "https://fb.watch/xyz");
  for (const malo of ["", "   ", "hola a todos", "javascript:alert(1)", "https://", "localhost"]) assert.equal(enlaceLimpio(malo), null, malo);
});

test("de qué plataforma es un enlace lo dice su dirección, no lo que lleva dentro", () => {
  const casos: [string, string][] = [
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "youtube"], ["youtu.be/dQw4w9WgXcQ", "youtube"], ["https://m.facebook.com/iglesia/live", "facebook"], ["https://fb.watch/xyz", "facebook"],
    ["https://www.tiktok.com/@avivando/live", "tiktok"], ["https://player.restream.io/?token=1", "restream"], ["https://video.ejemplo.com/culto.m3u8", "hls"],
    ["https://otra.web/?de=youtube.com", "custom"], ["https://noyoutube.com/live/1", "custom"], ["hola", "custom"],
  ];
  for (const [url, fuente] of casos) assert.equal(fuenteDe(url), fuente, url);
  for (const url of ["https://www.youtube.com/watch?t=3s&v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ?si=1", "https://youtube.com/live/dQw4w9WgXcQ", "https://www.youtube.com/shorts/dQw4w9WgXcQ"]) assert.equal(videoDeYoutube(url), "dQw4w9WgXcQ", url);
  assert.equal(videoDeYoutube("https://www.youtube.com/@canal"), null);
});

test("solo se avisa cuando la transmisión empieza", () => {
  const empezar = cambiarEnVivo(APAGADA, { sourceUrl: "Únete https://youtube.com/live/dQw4w9WgXcQ", title: "  Culto   de oración ", isLive: true }, YA);
  assert.ok(typeof empezar === "object" && empezar.empieza);
  assert.deepEqual(empezar.config, { ...APAGADA, sourceType: "youtube", sourceUrl: "https://youtube.com/live/dQw4w9WgXcQ", title: "Culto de oración", isLive: true, desde: YA.toISOString() });
  const despues = new Date("2026-12-26T02:00:00Z");
  const titulo = cambiarEnVivo(empezar.config, { title: "Vigilia" }, despues);
  assert.ok(typeof titulo === "object" && !titulo.empieza, "corregir el título no vuelve a avisar");
  assert.equal(titulo.config.desde, YA.toISOString(), "ni cambia desde cuándo está encendida");
  const horario = cambiarEnVivo(empezar.config, { funciones: [] }, despues);
  assert.ok(typeof horario === "object" && !horario.empieza && horario.config.isLive, "cambiar el horario no toca la transmisión");
  const otra = cambiarEnVivo(empezar.config, { sourceUrl: "https://fb.watch/xyz", isLive: true }, despues);
  assert.ok(typeof otra === "object" && otra.empieza, "otra transmisión sí");
  const fin = cambiarEnVivo(empezar.config, { isLive: false }, despues);
  assert.ok(typeof fin === "object" && !fin.empieza && !fin.config.isLive && fin.config.desde === null);
  assert.equal(typeof cambiarEnVivo(APAGADA, { isLive: true }, YA), "string", "sin enlace no hay nada que enseñar");
  assert.equal(typeof cambiarEnVivo(APAGADA, { isLive: true, sourceUrl: "hola" }, YA), "string");
});

test("lo guardado siempre se entiende: con el horario de siempre y desde cuándo está encendida", () => {
  assert.deepEqual(leerEnVivo(undefined, RADIO), APAGADA);
  assert.deepEqual(leerEnVivo({ content: null }, RADIO), APAGADA);
  assert.deepEqual(leerEnVivo({ content: "{esto no es nada" }, RADIO), APAGADA);
  const vieja = leerEnVivo({ content: JSON.stringify({ sourceType: "youtube", sourceUrl: "https://youtube.com/live/dQw4w9WgXcQ", isLive: true }), updatedAt: "2026-12-01T10:00:00.000Z" }, RADIO);
  assert.equal(vieja.desde, "2026-12-01T10:00:00.000Z", "lo encendido antes de anotarse la hora: cuándo se guardó");
  assert.equal(leerEnVivo({ content: JSON.stringify({ isLive: true, sourceUrl: "" }) }, RADIO).isLive, false, "encendida sin enlace es la radio");
  assert.deepEqual(leerEnVivo({ content: JSON.stringify({ funciones: [] }) }, RADIO).funciones, [], "un horario vacío se queda vacío");
});

test("el horario de la semana: qué se acepta, en qué orden sale y cómo se lee la hora", () => {
  const buena = { dia: "Lunes", hora: "06:30", nombre: "  Ayuno  y oración ", que: "Oración" };
  assert.deepEqual(leerFunciones([buena]), [{ dia: "Lunes", hora: "06:30", nombre: "Ayuno y oración", que: "Oración" }]);
  assert.deepEqual(leerFunciones(FUNCIONES), FUNCIONES, "el de siempre se puede guardar tal como viene");
  for (const mala of [{ dia: "Ayer" }, { hora: "24:00" }, { hora: "7:30" }, { hora: "" }, { nombre: "Ay" }]) assert.equal(typeof leerFunciones([{ ...buena, ...mala }]), "string", JSON.stringify(mala));
  assert.equal(typeof leerFunciones("lunes"), "string");
  assert.equal(typeof leerFunciones(Array(MAX_FUNCIONES + 1).fill(buena)), "string");
  assert.deepEqual(enOrden(FUNCIONES).map((f) => f.dia), ["Lunes a viernes", "Miércoles", "Sábado", "Domingo"]);
  assert.deepEqual(["00:00", "06:30", "12:00", "19:05"].map(horaFuncion), ["12:00 AM", "6:30 AM", "12:00 PM", "7:05 PM"]);
  for (const f of FUNCIONES) assert.ok(DIAS_FUNCION.includes(f.dia), f.dia);
});

test("lo que dice AzuraCast se convierte en lo que suena, lo que sigue y lo que sonó", () => {
  const de = (title: string, artist: string, x: object = {}) => ({ song: { title, artist, art: "https://radio.ejemplo/1.jpg" }, played_at: 1798246800, playlist: "Alabanza", ...x });
  const r = leerRadio({
    is_online: true, listeners: { current: 3, total: 9 }, live: { is_live: false },
    now_playing: de("JÚBILO  PENTECOSTAL", "Alabanzas de Ayer", { duration: 999.4 }), playing_next: de("Santo", "Coro"), song_history: [de("Fe", ""), { song: {} }, { song: { title: "Sin hora" } }],
  });
  assert.equal(r.alAire, true);
  assert.equal(r.escuchan, 3);
  assert.equal(r.directo, null);
  assert.deepEqual([r.ahora?.titulo, r.ahora?.dura, r.ahora?.foto], ["Júbilo pentecostal", 999, "https://radio.ejemplo/1.jpg"]);
  assert.equal(r.sigue?.titulo, "Santo");
  assert.deepEqual(r.sonaron.map((s) => s.titulo), ["Fe"], "lo que viene incompleto no se enseña");
  assert.equal(leerRadio({ ...{ now_playing: de("Fe", "", { song: { title: "Fe", art: "http://inseguro/1.jpg" } }) } }).ahora?.foto, null);
  assert.equal(leerRadio({ is_online: false, now_playing: de("Fe", "") }).alAire, false);
  assert.equal(leerRadio({ is_online: true, now_playing: de("Fe", ""), live: { is_live: true, streamer_name: "Pastor Luis" } }).directo, "Pastor Luis");
  assert.equal(leerRadio({ is_online: true, now_playing: de("Fe", ""), live: { is_live: true, streamer_name: "locutor@ejemplo.com" } }).directo, "Alguien", "un correo no se enseña");
  for (const nada of [null, undefined, {}, "texto"]) assert.deepEqual(leerRadio(nada), { alAire: false, escuchan: 0, directo: null, ahora: null, sigue: null, sonaron: [] });
  assert.deepEqual([0, 75, 3700, -4].map(reloj), ["0:00", "1:15", "1:01:40", "0:00"]);
});

test("de quien transmite salen el programa y su nombre, y nunca su correo", () => {
  const suena = (title: string, artist: string, live: object = {}) => ({
    station: { name: "Avivando el Fuego Radio", shortcode: "avivando_el_fuego" },
    live: { is_live: true, streamer_name: "locutor@ejemplo.com", broadcast_start: 1798246800, ...live }, now_playing: { song: { title, artist } },
  });
  const uno = leerDirecto(suena("La letra mata, el  Espíritu vivifica", "Hermana Ruth"));
  assert.deepEqual(uno, { programa: "La letra mata, el Espíritu vivifica", con: "Hermana Ruth", desde: "2026-12-26T01:00:00.000Z" });
  // lo que la Cabina manda sola cuando no se escribe nada: el nombre de la radio y «En vivo»
  assert.deepEqual(leerDirecto(suena("En vivo", "Avivando el Fuego Radio", { broadcast_start: null })), { programa: "", con: "", desde: null });
  assert.equal(leerDirecto(suena("En vivo", "Avivando el Fuego Radio", { streamer_name: "Pastor Luis" }))!.con, "Pastor Luis");
  assert.equal(leerDirecto(suena("a@b.c", "a@b.c"))!.programa, "");
  assert.ok(leerDirecto(suena("x".repeat(500), "y".repeat(500)))!.programa.length <= 90);
  // la dirección general de la radio contesta con la lista de sus emisoras
  assert.equal(leerDirecto([{ station: { shortcode: "otra" }, live: { is_live: false } }, suena("Oración de la noche", "")])!.programa, "Oración de la noche");
  for (const nadie of [suena("Fe", "Coro", { is_live: false }), null, undefined, {}, [], "texto"]) assert.equal(leerDirecto(nadie), null);
});

test("una iglesia que ya está en el directorio no se repite al aprobar su alianza", () => {
  const directorio = [{ id: 1, name: "Casa de Restauración", city: "Dallas" }, { id: 2, name: "Monte de Sión", city: null }];
  assert.equal(laMisma(directorio, " casa de restauracion ", "dallas")?.id, 1);
  assert.equal(laMisma(directorio, "Casa de Restauración", null)?.id, 1);
  assert.equal(laMisma(directorio, "Casa de Restauración", "Bogotá"), undefined, "otra ciudad: es otra iglesia");
  assert.equal(laMisma(directorio, "Monte de Sión", "Lima")?.id, 2);
  assert.equal(laMisma(directorio, "Monte", null), undefined);
});

test("el historial dice qué se hizo con los cursos, las alianzas y el en vivo", () => {
  const dice = (metodo: string, ruta: string, x: object) => {
    const r = reglaDe(metodo, ruta);
    assert.ok(r, `${metodo} ${ruta}`);
    return r!.regla.texto({ antes: {}, cuerpo: {}, r: {}, trozos: r!.trozos, yo: 1, ...x } as never);
  };
  assert.equal(dice("POST", "/api/admin/cursos/2/aprobar-todos", { antes: { nombre: "Fe" }, r: { aprobados: 3 } }), "Aprobó de una vez a 3 personas en «Fe»");
  assert.equal(dice("POST", "/api/admin/cursos/2/aprobar-todos", { antes: { nombre: "Fe" }, r: { aprobados: 0 } }), null, "si no cabía nadie no se anota");
  assert.equal(dice("POST", "/api/admin/alianzas/4/aprobar", { antes: { nombre: "Monte de Sión" } }), "Aprobó la alianza con «Monte de Sión» y la puso en el directorio de iglesias");
  assert.equal(dice("PATCH", "/api/admin/live-stream", { r: { isLive: true, horario: true } }), "Cambió el horario de la semana");
  assert.ok(REGLAS.every((r) => !String(r.ruta).includes("radio-library")), "la biblioteca de la radio ya no existe");
});

test("la página «En vivo» enseña el horario guardado", () => {
  const pagina = readFileSync("client/src/pages/en-vivo.tsx", "utf8");
  assert.ok(pagina.includes("config?.funciones ?? FUNCIONES") && pagina.includes("horaFuncion("), "el del panel y, si nadie lo cambió, el de siempre");
});
