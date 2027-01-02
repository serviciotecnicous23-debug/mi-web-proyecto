import assert from "node:assert/strict";
import test from "node:test";
import { TOPES, cifrasDeMensajes, congelarMensajes, duracionCorta, duracionLarga, enFrases, fraseDeHecho, hechasRecibidas, lineaDe, programaRecibido, quePasaba, resumenDe, ultimoDato, type MensajeVivo, type Programa } from "./cabina-reportes";
import { pedazosDeHistorial, programaDeTransmision, resumenDeRadio, transmisionesSinDiario, type Fila, type Transmision } from "./cabina-reportes-radio";

const CLAVE = "k3f9a0c2d4e6b8a1";
const EMPEZO = Date.UTC(2027, 0, 1, 22, 30); // 4:30 p. m. en Texas
const MIN = 60_000;

const largo = (): Programa => ({
  clave: CLAVE, tipo: "vivo", titulo: "Palabra de vida", habla: "Luis", empezo: EMPEZO, termino: EMPEZO + 30 * MIN, aparato: "telefono", grabacion: { id: 602, s: 1800 },
  hechos: [
    [0, "sale"],
    [0, "mic", { si: true }],
    [5 * MIN, "cancion", { t: "Amor Divino", a: "Coro", id: "c1", s: 240 }],
    [9 * MIN, "cancion-fin"],
    [10 * MIN, "separador", { t: "Estás oyendo" }],
    [11 * MIN, "invitado", { id: "i1", n: "Marta", si: true }],
    [11 * MIN, "invitado-mic", { id: "i1", n: "Marta", si: true }],
    [14 * MIN, "invitado-habla", { id: "i1", n: "Marta", s: 150 }],
    [15 * MIN, "invitado", { id: "i1", n: "Marta", si: false }],
    [16 * MIN, "corte"],
    [16 * MIN + 20_000, "vuelve", { s: 20 }],
    [18 * MIN, "cancion", { t: "Fiel", a: "Ana", id: "c2", s: 600 }],
    [19 * MIN, "fuera"],
    [19 * MIN + 30_000, "dentro", { s: 30 }],
    [20 * MIN, "cancion-fin"],
    [22 * MIN, "algo-nuevo", { x: 1 }],
    [30 * MIN, "termina"],
  ],
  oyentes: [[0, 2], [5 * MIN, 4], [6 * MIN, 7], [12 * MIN, 5], [29 * MIN, 3]],
  minutos: Array.from({ length: 30 }, (_, i) => [i < 5 ? 60 : 0, i >= 5 && i < 9 ? 60 : 0, i >= 11 && i < 15 ? 30 : 0] as [number, number, number]),
});

test("lo que manda la Cabina se limpia y respeta los topes", () => {
  const p = programaRecibido(
    { clave: CLAVE, tipo: "vivo", titulo: "x".repeat(300), habla: "  Luis \n ", empezo: EMPEZO, termino: null, hechos: [[9, "mic", { si: true, malo: { a: 1 } }], [1, "sale"], ["no", "mic"], [2, "MAL NOMBRE"]], oyentes: [[30_000, 3], [0, -2]], minutos: [[99, -1, "x"]], aparato: "reloj", grabacion: { id: 0 } },
    CLAVE, EMPEZO,
  );
  assert.ok(typeof p !== "string");
  assert.equal(p.titulo.length, TOPES.texto);
  assert.equal(p.habla, "Luis");
  assert.deepEqual(p.hechos, [[1, "sale"], [9, "mic", { si: true }]]);
  assert.deepEqual(p.oyentes, [[0, 0], [30_000, 3]]);
  assert.deepEqual(p.minutos, [[60, 0, 0]]);
  assert.equal(p.aparato, null);
  assert.equal(p.grabacion, null);
  assert.equal(p.termino, null);
  assert.equal(ultimoDato(p), 60_000);
  const muchos = programaRecibido({ tipo: "grabado", empezo: EMPEZO, hechos: Array.from({ length: 5000 }, () => [1, "sonido"]) }, CLAVE, EMPEZO);
  assert.ok(typeof muchos !== "string");
  assert.equal(muchos.hechos.length, TOPES.hechos);
  assert.equal(typeof programaRecibido({ tipo: "vivo", empezo: EMPEZO }, "corta", EMPEZO), "string");
  assert.equal(typeof programaRecibido({ tipo: "otro", empezo: EMPEZO }, CLAVE, EMPEZO), "string");
  assert.equal(typeof programaRecibido({ tipo: "vivo", empezo: 12 }, CLAVE, EMPEZO), "string");
});

test("las cuentas de un programa", () => {
  const r = resumenDe(largo());
  assert.equal(r.dura, 1800);
  assert.equal(r.voz, 300);
  assert.equal(r.musica, 240);
  assert.equal(r.invitadosHablan, 120);
  assert.deepEqual(r.canciones.map((c) => [c.t, c.veces, c.s]), [["Amor Divino", 1, 240], ["Fiel", 1, 120]]);
  assert.deepEqual(r.separadores, [{ t: "Estás oyendo", veces: 1 }]);
  assert.deepEqual(r.cortes, [{ de: 16 * MIN, s: 20 }]);
  assert.deepEqual(r.salidas, [{ de: 19 * MIN, s: 30, sono: ["Fiel"], siguioLaRadio: false }]);
  assert.equal(r.oyentes.max, 7);
  assert.equal(r.oyentes.promedio, 4.8); // dos durante 5 minutos, siete durante 6, cinco durante 17…
  assert.equal(r.oyentes.cuando, EMPEZO + 6 * MIN);
  assert.equal(r.oyentes.con, "Amor Divino");
  assert.deepEqual(r.invitados, [{ id: "i1", n: "Marta", hablo: 150, estuvo: 240, de: 11 * MIN }]);
});

test("al grabar, las pausas no cuentan; sin cierre, acaba en su último dato", () => {
  const p: Programa = { ...largo(), tipo: "grabado", termino: null, hechos: [[0, "sale"], [MIN, "pausa"], [3 * MIN, "sigue"], [5 * MIN, "mic", { si: false }]], oyentes: [], minutos: [] };
  assert.equal(resumenDe(p).dura, 180);
  assert.equal(resumenDe(p).oyentes.promedio, null);
});

test("un programa vacío no inventa nada", () => {
  const p: Programa = { ...largo(), termino: EMPEZO, hechos: [], oyentes: [], minutos: [] };
  const r = resumenDe(p);
  assert.equal(r.dura, 0);
  assert.deepEqual(enFrases(r), []);
  assert.equal(lineaDe(p).dura, MIN);
});

test("la línea del programa dice qué pasaba en cada momento", () => {
  const l = lineaDe(largo());
  assert.equal(l.dura, 30 * MIN);
  assert.equal(l.canciones.length, 2);
  const a = quePasaba(l, 6 * MIN);
  assert.deepEqual([a.oyentes, a.cancion, a.musica, a.voz, a.corte], [7, "Amor Divino", true, false, null]);
  assert.equal(quePasaba(l, 16 * MIN + 10_000).corte, "corte");
  assert.deepEqual(quePasaba(l, 12 * MIN).invitados, ["Marta"]);
  assert.deepEqual(quePasaba(l, 10 * MIN).sonidos, ["Estás oyendo"]);
});

test("en frases", () => {
  const r = { ...resumenDe(largo()), mensajes: { total: 3, personas: 2, contestados: 1 } };
  const antes = { ...r, dura: 1200, oyentes: { ...r.oyentes, max: 4 }, mensajes: { total: 1, personas: 1, contestados: 0 } };
  assert.deepEqual(enFrases(r, antes).map((x) => x.replace("p. m.", "p.m.")), [
    "Estuviste al aire 30 minutos.",
    "Hablaste 5 minutos y sonó música 4.",
    "Marta habló 3 minutos.",
    "Pusiste 2 canciones.",
    "Te oyeron hasta 7 a la vez; lo mejor fue a las 4:36 p.m., con «Amor Divino».",
    "Llegaron 3 mensajes de 2 personas.",
    "La conexión se fue 1 vez (20 s en total).",
    "Comparado con el anterior, duró 10 minutos más, hubo 3 oyentes más a la vez y llegaron 2 mensajes más.",
  ]);
  assert.match(enFrases(r, null, { quien: "Ana" })[0], /^Ana estuvo al aire/);
  assert.equal(enFrases(r, null, { tipo: "grabado" })[0], "Grabaste 30 minutos.");
});

test("las duraciones en palabras", () => {
  assert.equal(duracionLarga(3900), "1 hora y 5 minutos");
  assert.equal(duracionLarga(1), "1 segundo");
  assert.equal(duracionCorta(192), "3 min 12 s");
  assert.equal(duracionCorta(7200), "2 h");
});

test("cada cosa del diario en palabras; lo desconocido no se pinta", () => {
  assert.equal(fraseDeHecho([0, "cancion", { t: "Fiel", a: "Ana" }])?.texto, "Empezó «Fiel» de Ana");
  assert.equal(fraseDeHecho([0, "voz"])?.texto, "Quitó el efecto de voz");
  assert.equal(fraseDeHecho([0, "otra"])?.texto, "Puso el sonido de otra página");
  assert.equal(fraseDeHecho([0, "otra-fin"])?.texto, "Quitó el sonido de otra página");
  assert.equal(fraseDeHecho([0, "algo-nuevo"]), null);
});

test("los mensajes se guardan sin texto, y lo que se borra a propósito pierde el nombre", () => {
  const vivo = (id: number, cuando: number, c = 1): MensajeVivo => ({ id, c, nombre: "Rosa", lugar: "Cali", tipo: "saludo", cuando, texto: "Hola", lectura: "nombre", contestado: false });
  const fin = EMPEZO + 30 * MIN;
  const uno = congelarMensajes([], [vivo(1, EMPEZO - 4 * MIN), vivo(2, EMPEZO + MIN, 2), vivo(3, fin + 14 * MIN), vivo(4, fin + 20 * MIN), vivo(5, EMPEZO - 6 * MIN)], EMPEZO, fin, fin);
  assert.deepEqual(uno.map((m) => m.id), [1, 2, 3]);
  assert.ok(!JSON.stringify(uno).includes("Hola"));
  assert.deepEqual(cifrasDeMensajes(uno), { total: 3, personas: 2, contestados: 0 });
  // 31 días después la bandeja ya se vació sola: queda como estaba
  assert.deepEqual(congelarMensajes(uno, [], EMPEZO, fin, fin + 31 * 86_400_000), uno);
  // borrado al día siguiente: se queda la cuenta, sin nombre
  assert.deepEqual(congelarMensajes(uno, [], EMPEZO, fin, fin + 86_400_000).map((m) => m.nombre), ["", "", ""]);
});

test("lo que se hace fuera de un programa", () => {
  const l = hechasRecibidas({ hechos: [{ clave: CLAVE, cuando: EMPEZO, que: "salto", texto: "Saltó «Fiel»" }, { clave: "x", cuando: EMPEZO, que: "salto", texto: "no" }, { clave: CLAVE, cuando: EMPEZO, que: "salto", texto: "" }] }, EMPEZO);
  assert.deepEqual(l, [{ clave: CLAVE, cuando: EMPEZO, que: "salto", texto: "Saltó «Fiel»" }]);
});

const s = (ms: number) => ms / 1000;
const fila = (min: number, t: string, antes: number, despues: number, lista = "Alabanza", dura = 240): Fila => ({ cuando: s(EMPEZO) + min * 60, dura, t, a: "Coro", lista, locutor: "", antes, despues });

test("las transmisiones de antes de los reportes", () => {
  const tx: Transmision[] = [
    { id: 7, desde: s(EMPEZO), hasta: s(EMPEZO) + 1800, t: "Programa", a: "", s: "Luis", archivo: 9, programa: null },
    { id: 8, desde: s(EMPEZO) + 7200, hasta: s(EMPEZO) + 7220, t: "prueba", a: "", s: "", archivo: null, programa: null },
    { id: 9, desde: s(EMPEZO) + 9000, hasta: null, t: "sigue", a: "", s: "", archivo: null, programa: null },
  ];
  assert.deepEqual(transmisionesSinDiario(tx, []).map((t) => t.id), [7]);
  assert.deepEqual(transmisionesSinDiario(tx, [{ clave: CLAVE, tipo: "vivo", empezo: EMPEZO, fin: EMPEZO + 30 * MIN }]), []);
  const p = programaDeTransmision(tx[0], [fila(1, "Fiel", 2, 4), fila(6, "Cuña", 4, 5, "Separadores", 10)]);
  const r = resumenDe(p);
  assert.equal(r.dura, 1800);
  assert.equal(r.canciones[0].t, "Fiel");
  assert.equal(r.separadores[0].t, "Cuña");
  assert.equal(r.oyentes.max, 5);
});

test("la radio de todo el día", () => {
  const filas = [0, 1, 2].flatMap((d) => [fila(d * 1440, "Fiel", 2, 6, "01_Alabanza"), fila(d * 1440 + 4, "Lenta", 6, 3)]);
  const r = resumenDeRadio(filas);
  assert.equal(r.sonadas, 6);
  assert.equal(r.porDia.length, 3);
  assert.deepEqual(r.listas.map((l) => l.nombre), ["Alabanza"]);
  assert.deepEqual(r.quedaron.map((c) => c.t), ["Fiel"]);
  assert.deepEqual(r.seFueron.map((c) => c.t), ["Lenta"]);
  assert.equal(r.porHora[16], 4.3);
  assert.deepEqual(pedazosDeHistorial(0, 10 * 86_400), [{ desde: 3 * 86_400, hasta: 10 * 86_400 }, { desde: 0, hasta: 3 * 86_400 }]);
});
