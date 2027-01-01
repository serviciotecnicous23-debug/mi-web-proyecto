import { test } from "node:test";
import assert from "node:assert/strict";
import {
  PLANTILLAS_GUION, cambioEntre, citaEnLetras, citasEn, colorDe, conClase, conTexto, enReloj, enTiempo, frasesDe, guionRecibido, juntar, leerCitaSuelta, limpiarTexto, nombreDe,
  palabrasDe, partesDe, pintar, renglonEn, renglonesDe, type ContenidoDeGuion, type Marca,
} from "./cabina-guion";

const clases = (texto: string, marcas: Marca[] = []) => renglonesDe({ texto, marcas }).map((r) => r.clase);
const visto = (texto: string, marcas: Marca[] = []) => renglonesDe({ texto, marcas }).map((r) => texto.slice(r.desde, r.hasta));

test("un guion pegado se entiende solo: partes, notas, puntos y texto", () => {
  const t = "BIENVENIDA (5 min)\n(Entra con música)\nDios les bendiga, hermanos.\n\n- Uno\n2. Dos\n[PAUSA]\nNota: llamar a Cleiver\n# La Palabra\nEl tema (2 min)";
  assert.deepEqual(clases(t), ["parte", "nota", "texto", "vacio", "punto", "punto", "nota", "nota", "parte", "parte"]);
  assert.deepEqual(visto(t), ["BIENVENIDA", "Entra con música", "Dios les bendiga, hermanos.", "", "Uno", "Dos", "PAUSA", "Nota: llamar a Cleiver", "La Palabra", "El tema"]);
  assert.equal(renglonesDe({ texto: t, marcas: [] })[0].minutos, 5);
});

test("no todo lo corto es un título, ni todo paréntesis una nota", () => {
  assert.deepEqual(clases("¡GLORIA A DIOS!\nDice así:\n(Juan) vino a decirlo (otra vez)\nYo tengo 5 minutos.\nAy\nOK\nLlegó a las 8 a. m."), ["texto", "texto", "texto", "texto", "texto", "texto", "texto"]);
});

test("lo que Luis dice de un renglón manda, y si ya se reconocía no deja marca", () => {
  const g: ContenidoDeGuion = { texto: "Saludo\nHola a todos", marcas: [] };
  const [r] = renglonesDe(g);
  const marcas = conClase(g, r, "parte");
  assert.deepEqual(marcas, [{ d: 0, h: 6, c: "parte" }]);
  assert.deepEqual(clases(g.texto, marcas), ["parte", "texto"]);
  assert.deepEqual(conClase({ ...g, marcas }, r, "texto"), []);
  const mayus: ContenidoDeGuion = { texto: "AMÉN", marcas: [] };
  const forzado = conClase(mayus, renglonesDe(mayus)[0], "texto");
  assert.deepEqual(clases("AMÉN", forzado), ["texto"]);
});

test("las partes llevan su tiempo: el que dice el título o lo que se tarda en leer", () => {
  const texto = `Antes de empezar\nSALUDO (3 min)\n${"palabra ".repeat(20)}\nTEMA\n${"palabra ".repeat(260)}\n(nota que no se lee)`;
  const partes = partesDe(texto, renglonesDe({ texto, marcas: [] }), 130);
  assert.deepEqual(partes.map((p) => [p.titulo, p.palabras, p.segundos]), [["", 3, 1], ["SALUDO", 20, 180], ["TEMA", 260, 120]]);
  assert.equal(enTiempo(45), "45 s");
  assert.equal(enTiempo(3600), "1 h");
  assert.equal(enTiempo(3900), "1 h 5 min");
  assert.equal(enReloj(65), "1:05");
  assert.equal(enReloj(3729), "1:02:09");
  assert.equal(palabrasDe("Juan 3:16 — el amor de Dios, ¿verdad?"), 7);
});

test("cada plantilla trae sus partes y ninguna sale como texto corrido", () => {
  for (const p of PLANTILLAS_GUION) {
    const r = renglonesDe({ texto: p.texto, marcas: [] });
    assert.ok(r.filter((x) => x.clase === "parte").length >= 4, p.id);
    assert.ok(r.some((x) => x.clase === "nota"), p.id);
  }
  const una = PLANTILLAS_GUION.find((p) => p.id === "programa")!.texto;
  assert.equal(partesDe(una, renglonesDe({ texto: una, marcas: [] })).reduce((s, p) => s + p.segundos, 0), 3600);
});

test("las frases se cortan donde se respira, no en las abreviaturas ni en las citas", () => {
  const corta = (s: string) => frasesDe(s, 0, s.length).map((f) => s.slice(f.d, f.h));
  assert.deepEqual(corta("Dios es amor. Él nos amó primero. ¿Lo crees? ¡Amén!"), ["Dios es amor.", "Él nos amó primero.", "¿Lo crees?", "¡Amén!"]);
  assert.deepEqual(corta("Lo dice Ap. 3:20 y el Sr. Pérez llegó a las 8 p. m. Gracias."), ["Lo dice Ap. 3:20 y el Sr. Pérez llegó a las 8 p. m. Gracias."]);
  assert.deepEqual(corta("Lee 1 Co. 13:4. Luego ora."), ["Lee 1 Co. 13:4.", "Luego ora."]);
  assert.deepEqual(corta("Dijo: «Ven.» Y fue… y volvió."), ["Dijo: «Ven.»", "Y fue… y volvió."]);
  assert.deepEqual(frasesDe("xx Hola. Chao.", 3, 14), [{ d: 3, h: 8 }, { d: 9, h: 14 }]);
});

test("encuentra las citas como se escriben de verdad", () => {
  const ve = (s: string) => citasEn(s).map((c) => [s.slice(c.d, c.h), citaEnLetras(c.cita)]);
  assert.deepEqual(ve("Lean Juan 3:16 y 1 Co. 13:4-7, también Salmo 23."), [["Juan 3:16", "Juan 3:16"], ["1 Co. 13:4-7", "1 Corintios 13:4-7"], ["Salmo 23", "Salmo 23"]]);
  assert.deepEqual(ve("primera de Pedro 5:7; 2da de Timoteo 1:7; II Corintios 5:17; 1ª Juan 1:9"), [
    ["primera de Pedro 5:7", "1 Pedro 5:7"], ["2da de Timoteo 1:7", "2 Timoteo 1:7"], ["II Corintios 5:17", "2 Corintios 5:17"], ["1ª Juan 1:9", "1 Juan 1:9"],
  ]);
  assert.deepEqual(ve("génesis 1:1 al 5, Sal. 91:1–4, Jn 14.6 y Romanos 8:28 y 29"), [["génesis 1:1 al 5", "Génesis 1:1-5"], ["Sal. 91:1–4", "Salmo 91:1-4"], ["Jn 14.6", "Juan 14:6"], ["Romanos 8:28 y 29", "Romanos 8:28-29"]]);
  assert.deepEqual(ve("3. Juan 3:16"), [["Juan 3:16", "Juan 3:16"]]);
  assert.deepEqual(ve("capítulo 2 Juan 3:16"), [["Juan 3:16", "Juan 3:16"]]);
  assert.deepEqual(ve("Romanos 8:28 y 31"), [["Romanos 8:28", "Romanos 8:28"]]);
});

test("lo que no es una cita no lo parece", () => {
  for (const s of ["Juan 3 años tiene", "Marcos 2 hijos", "Juan 45:3", "llegó a las 8:30", "ser 3:16", "Son 3:16", "Lucas 25", "Mateo 5 de mayo", "el número 5:10"]) assert.deepEqual(citasEn(s), [], s);
});

test("una cita escrita de prisa en la casilla también vale", () => {
  const lee = (s: string) => { const c = leerCitaSuelta(s); return c && citaEnLetras(c); };
  assert.equal(lee("juan 3 16"), "Juan 3:16");
  assert.equal(lee("1co 13.4-7"), "1 Corintios 13:4-7");
  assert.equal(lee(" salmo 23 "), "Salmo 23");
  assert.equal(lee("romanos 8:28-30"), "Romanos 8:28-30");
  assert.equal(lee("hola 3:16"), null);
  assert.equal(lee("juan 3:16 y algo"), null);
});

const con = (texto: string, palabra: string, c: Marca["c"] = "amarillo"): Marca => ({ d: texto.indexOf(palabra), h: texto.indexOf(palabra) + palabra.length, c });
const marcado = (g: ContenidoDeGuion) => g.marcas.map((m) => g.texto.slice(m.d, m.h));

test("al escribir, el subrayado y el lugar de lectura siguen en sus palabras", () => {
  const texto = "Saludo\nDios les bendiga mucho.\nOremos por Ana.";
  const g = { texto, marcas: [con(texto, "Saludo", "parte"), con(texto, "bendiga"), con(texto, "Ana", "rosa")], lugar: texto.indexOf("Oremos") };
  const antes = conTexto(g, `(música)\n${texto}`);
  assert.deepEqual(marcado(antes), ["Saludo", "bendiga", "Ana"]);
  assert.equal(antes.texto.slice(antes.lugar), "Oremos por Ana.");
  const dentro = conTexto(g, texto.replace("bendiga", "bendijera"));
  assert.deepEqual(marcado(dentro), ["Saludo", "bendijera", "Ana"]);
  const titulo = conTexto(g, texto.replace("Saludo", "Saludo inicial"));
  assert.deepEqual(marcado(titulo)[0], "Saludo inicial", "el título crece con lo que se le escribe al final");
  const borrado = conTexto(g, texto.replace("bendiga ", ""));
  assert.deepEqual(marcado(borrado), ["Saludo", "Ana"]);
  const sinTitulo = conTexto(g, texto.replace("Saludo", ""));
  assert.deepEqual(marcado(sinTitulo), ["bendiga", "Ana"]);
});

test("lo escrito pegado a un subrayado queda fuera", () => {
  const g = { texto: "Dios es amor", marcas: [con("Dios es amor", "Dios")] };
  assert.deepEqual(marcado(conTexto(g, "Dios, es amor")), ["Dios"]);
  assert.deepEqual(marcado(conTexto(g, "¡Dios es amor")), ["Dios"]);
});

test("el marcador pinta, cambia de color y borra solo el pedazo que se toca", () => {
  let m = pintar([], 0, 20, "amarillo");
  m = pintar(m, 5, 10, "verde");
  assert.deepEqual(m, [{ d: 0, h: 5, c: "amarillo" }, { d: 5, h: 10, c: "verde" }, { d: 10, h: 20, c: "amarillo" }]);
  assert.equal(colorDe(m, 6, 9), "verde");
  assert.equal(colorDe(m, 4, 9), null);
  assert.deepEqual(pintar(m, 0, 20, null), []);
});

test("dos personas a la vez: si tocaron sitios distintos quedan los dos cambios", () => {
  const base = "Uno\nDos\nTres";
  const mio = { texto: "Uno\nDos\nTres cosas", marcas: [] }, suyo = { texto: "Uno más\nDos\nTres", marcas: [con("Uno más\nDos\nTres", "Dos")] };
  const juntos = juntar(base, mio, suyo)!;
  assert.equal(juntos.texto, "Uno más\nDos\nTres cosas");
  assert.deepEqual(marcado(juntos), ["Dos"]);
  assert.equal(juntar(base, suyo, mio)!.texto, "Uno más\nDos\nTres cosas");
  assert.equal(juntar(base, { texto: "Uno\nDOS\nTres", marcas: [] }, { texto: "Uno\nDoce\nTres", marcas: [] }), null);
  assert.equal(juntar(base, { texto: base, marcas: [] }, suyo)!.texto, suyo.texto);
});

test("lo subrayado en un aparato no se pierde porque en el otro cambie el texto", () => {
  const base = "Uno\nDos\nTres", subrayo: ContenidoDeGuion = { texto: base, marcas: [{ d: 4, h: 7, c: "verde" }, { d: 8, h: 12, c: "nota" }] };
  const escribio: ContenidoDeGuion = { texto: "Cero\nUno\nDos\nTres", marcas: [{ d: 5, h: 8, c: "rosa" }] };
  for (const [a, b] of [[subrayo, escribio], [escribio, subrayo]]) {
    const g = juntar(base, a, b)!;
    assert.equal(g.texto, escribio.texto);
    assert.deepEqual(g.marcas.map((m) => [m.c, g.texto.slice(m.d, m.h)]), [["rosa", "Uno"], ["verde", "Dos"], ["nota", "Tres"]]);
  }
  // los dos cambiaron el texto en sitios distintos y los dos subrayaron
  const juntos = juntar(base, { texto: "Uno!\nDos\nTres", marcas: [{ d: 0, h: 4, c: "amarillo" }] }, { texto: "Uno\nDos\nTres!", marcas: [{ d: 8, h: 13, c: "verde" }] })!;
  assert.deepEqual(marcado(juntos), ["Uno!", "Tres!"]);
  // quitar un subrayado vale: el texto es el mismo y lo de aquí es lo último
  assert.deepEqual(juntar(base, { texto: base, marcas: [] }, subrayo)!.marcas, []);
});

test("lo que llega al servidor se revisa", () => {
  const g = guionRecibido({ titulo: "  Mi   programa ", fecha: "2027-01-04", texto: "Hola\nChao", lugar: 999, marcas: [{ d: 0, h: 4, c: "amarillo" }, { d: 1, h: 2, c: "script" }, { d: -1, h: 3, c: "rosa" }, { d: 5, h: 6, c: "nota", x: 1 }, null] });
  assert.deepEqual(g, { titulo: "Mi programa", fecha: "2027-01-04", texto: "Hola\nChao", lugar: 9, marcas: [{ d: 0, h: 4, c: "amarillo" }, { d: 5, h: 9, c: "nota" }] });
  assert.equal(typeof guionRecibido({}), "string");
  assert.equal(typeof guionRecibido({ texto: "a".repeat(150_001) }), "string");
  assert.equal((guionRecibido({ texto: "x", fecha: "mañana" }) as { fecha: null }).fecha, null);
  assert.equal(limpiarTexto("a\r\nb\u00a0c\u200b\td"), "a\nb c  d");
  assert.equal(nombreDe({ titulo: "", texto: "\n# Noticias\n…" }), "Noticias");
  assert.equal(nombreDe({ titulo: "", texto: "" }), "Guion sin título");
});

test("buscar el renglón de un lugar y el cambio entre dos textos", () => {
  const r = renglonesDe({ texto: "ab\ncd\nef", marcas: [] });
  assert.deepEqual([0, 2, 3, 6, 99].map((l) => renglonEn(r, l)!.n), [0, 0, 1, 2, 2]);
  assert.deepEqual(cambioEntre("aaa", "aaaa"), { en: 3, quita: 0, pone: 1 });
  assert.deepEqual(cambioEntre("hola", "hola"), { en: 4, quita: 0, pone: 0 });
});
