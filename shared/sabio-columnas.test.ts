import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { NUEVO, abierto, sumar } from "./mesa/avance";
import { azarConSemilla } from "./mesa";
import { CAMINO_SABIO, COLUMNAS, FINAL, IMPLEMENTOS, LLEVAR, NIVEL_LAMPARA, REINA, capituloDe, implementosDe, parteDe, reglasDe, sigueEn, type Implemento } from "./sabio-columnas";
import { BANCO_SABIO } from "../server/sabio-banco";
import { DE_PARTE, contestar, elegir, encender, nivelDe, seguir, usar, ver, type Lampara } from "../server/sabio-columnas-motor";
import { abrirSello, sellar } from "../server/sello";

const ARTE = "client/public/arte-juegos/v1/";
const caps = CAMINO_SABIO.historia!.capitulos;
const buena = (x: Lampara) => x.orden.indexOf(x.preguntas[x.n].correcta);
const mala = (x: Lampara) => x.orden.findIndex((o, i) => o !== x.preguntas[x.n].correcta && !x.quitadas.includes(i));
const nueva = (k = 0, llevo: Implemento[] = [], semilla = 7) => encender("a", k, llevo, new Set(), 0, azarConSemilla(semilla));

test("siete columnas de tres lámparas y la reina: cada una con su sabio, su parte de la Biblia y su implemento", () => {
  assert.equal(COLUMNAS.length, 7);
  assert.equal(caps.length, FINAL + 1);
  assert.equal(new Set(COLUMNAS.map((c) => c.parte)).size, 7);
  assert.equal(new Set(["rollo", ...COLUMNAS.map((c) => c.implemento)]).size, Object.keys(IMPLEMENTOS).length);
  for (const c of [...COLUMNAS, REINA]) assert.ok(existsSync(`${ARTE}sabio/sg-${c.quien}.webp`) && existsSync(`${ARTE}sabio/sg-${c.quien}.mp4`), c.quien);
  for (const id of Object.keys(IMPLEMENTOS)) assert.ok(existsSync(`${ARTE}sabio/im-${id}.webp`), id);
});

test("cada pregunta del concurso es de una parte de la Biblia, y cada lámpara tiene de dónde escoger", () => {
  for (const q of BANCO_SABIO) assert.ok(parteDe(q.ref), `${q.id}: ${q.ref}`);
  for (const c of COLUMNAS)
    for (let l = 0; l < 3; l++) {
      const n = DE_PARTE.get(c.parte)!.filter((q) => q.n > l * 5 && q.n <= l * 5 + 5).length;
      assert.ok(n >= 15, `${c.nombre}, lámpara ${l + 1}: solo ${n} preguntas`);
    }
});

test("las lámparas se abren en su orden y la reina llega al final", () => {
  const h: number[] = Array(FINAL + 1).fill(0), orden: number[] = [];
  assert.ok(abierto({ historia: h }, 0, CAMINO_SABIO) && !abierto({ historia: h }, 1, CAMINO_SABIO) && !abierto({ historia: h }, capituloDe(1, 0), CAMINO_SABIO));
  for (let k = sigueEn(h); k >= 0; k = sigueEn(h)) {
    assert.ok(abierto({ historia: h }, k, CAMINO_SABIO), `la ${k} no estaba abierta`);
    h[k] = 1;
    orden.push(k);
  }
  assert.equal(orden.length, FINAL + 1);
  assert.deepEqual(orden.slice(0, 7), COLUMNAS.map((_, c) => capituloDe(c, 0)));
  // la reina llega en cuanto las siete columnas tienen dos lámparas
  assert.equal(orden[14], FINAL);
  assert.deepEqual(implementosDe([]), ["rollo"]);
  assert.equal(implementosDe(h).length, 8);
  for (let k = 0; k <= FINAL; k++) assert.equal(nivelDe(k), k === FINAL ? "dificil" : NIVEL_LAMPARA[k % 3]);
});

test("las preguntas son de su columna y de su nivel, sin repetir, y primero las que no se han visto", () => {
  for (let k = 0; k <= FINAL; k++)
    for (let s = 1; s < 8; s++) {
      const { preguntas, otras } = elegir(k, new Set(), azarConSemilla(s * 31 + k)), todas = [...preguntas, ...otras];
      assert.equal(preguntas.length, reglasDe(k).preguntas);
      assert.equal(otras.length, 3);
      assert.equal(new Set(todas.map((q) => q.id)).size, todas.length);
      if (k < FINAL) for (const q of todas) assert.ok(parteDe(q.ref) === COLUMNAS[Math.floor(k / 3)].parte && Math.ceil(q.n / 5) === (k % 3) + 1);
      else assert.equal(new Set(preguntas.map((q) => parteDe(q.ref))).size, 7);
    }
  const vistas = new Set(elegir(0, new Set(), azarConSemilla(3)).preguntas.map((q) => q.id));
  assert.ok(elegir(0, vistas, azarConSemilla(3)).preguntas.every((q) => !vistas.has(q.id)));
});

test("una lámpara bien contestada se enciende, y la respuesta no viaja antes de tiempo", () => {
  const x = nueva();
  for (let n = 0; n < 7; n++) {
    const v = ver(x, n * 100_000);
    assert.ok(!JSON.stringify(v).includes("correcta") && v.pregunta.cita === null && !("explica" in v.pregunta));
    const r = contestar(x, n, buena(x), n * 100_000 + (n < 3 ? 3000 : 12_000))!;
    assert.ok(r.bien && r.correcta === buena(x) && r.ref && r.explica);
    assert.equal(!!r.fin, n === 6);
    // la misma petición dos veces no cuenta dos veces
    assert.equal(contestar(x, n, buena(x), n * 100_000 + 5000), r);
    if (n < 6) assert.equal(seguir(x, n + 1, (n + 1) * 100_000, azarConSemilla(n))!.pregunta.n, n + 1);
  }
  const f = x.ultima!.fin!;
  assert.deepEqual(f.h, { gano: 1, aciertos: 7, rapidas: 3, racha: 7, lamparas: 1, sinFallo: 1, sinAyuda: 1 });
  assert.equal(seguir(x, 7, 0), null);
  // y con eso, las tres estrellas menos la de contestar pronto
  const { a, g } = sumar("sabio", CAMINO_SABIO, null, f.h, { dia: "2026-12-27", nivel: "facil", capitulo: 0 });
  assert.equal(a.historia[0], 1 | 2);
  assert.ok(g.puntos > 60 && g.capitulo === 0);
  // un capítulo que no está abierto no se cuenta
  assert.equal(sumar("sabio", CAMINO_SABIO, NUEVO, f.h, { dia: "2026-12-27", nivel: "facil", capitulo: 5 }).g.capitulo, null);
});

test("con tres faltas se acaba el aceite; contestar tarde también es una falta", () => {
  const x = nueva();
  assert.equal(contestar(x, 0, mala(x), 1000)!.vista.faltas, 1);
  seguir(x, 1, 2000);
  const r = contestar(x, 1, buena(x), 2000 + 40_000)!;
  assert.ok(r.tarde && r.bien === false && r.vista.faltas === 2 && !r.fin);
  seguir(x, 2, 50_000);
  const f = contestar(x, 2, null, 90_000)!.fin!;
  assert.ok(!f.encendida);
  assert.deepEqual(f.h, { gano: 0, aciertos: 0, rapidas: 0, racha: 0 });
});

test("los implementos: cada uno hace lo suyo, una vez", () => {
  assert.equal(LLEVAR, 2);
  // el rollo muestra la cita y el cincel deja dos respuestas
  let x = nueva(0, ["rollo", "cincel"]);
  assert.equal(usar(x, "rollo", 10)!.pregunta.cita, x.preguntas[0].ref);
  assert.equal(usar(x, "rollo", 10), null);
  const v = usar(x, "cincel", 10)!;
  assert.ok(v.pregunta.quitadas.length === 2 && !v.pregunta.quitadas.includes(buena(x)));
  assert.equal(contestar(x, 0, v.pregunta.quitadas[0], 20), null);
  // la palmera detiene el reloj, y los címbalos cambian la pregunta
  x = nueva(4, ["palmera", "cimbalos"]);
  const antes = x.preguntas[0].id;
  assert.notEqual(usar(x, "cimbalos", 5000)!.pregunta.id, antes);
  assert.equal(usar(x, "palmera", 6000)!.pregunta.restan, null);
  assert.ok(contestar(x, 0, buena(x), 900_000)!.bien);
  assert.equal(usar(x, "aguja", 0), null, "no la lleva");
  // la ventana deja probar dos veces, y la aguja remienda una falta
  x = nueva(6, ["ventana", "aguja"]);
  assert.equal(usar(x, "aguja", 0), null, "todavía no hay faltas");
  usar(x, "ventana", 0);
  const m = mala(x), r = contestar(x, 0, m, 100)!;
  assert.ok(r.bien === null && r.vista.pregunta.quitadas.includes(m) && r.vista.faltas === 0);
  assert.equal(contestar(x, 0, mala(x), 200)!.vista.faltas, 1);
  seguir(x, 1, 300);
  assert.equal(usar(x, "aguja", 400)!.faltas, 0);
  // el granero guarda la primera falta, y la pluma quita una respuesta en las tres últimas
  x = nueva(2, ["granero", "pluma"]);
  assert.equal(usar(x, "granero", 0), null, "trabaja solo");
  const g = contestar(x, 0, mala(x), 100)!;
  assert.ok(g.guardada && g.vista.faltas === 0);
  for (let n = 1; n < 7; n++) {
    const y = seguir(x, n, n * 1000)!;
    assert.equal(y.pregunta.quitadas.length, n >= 4 ? 1 : 0);
    assert.ok(!y.pregunta.quitadas.includes(buena(x)));
    contestar(x, n, buena(x), n * 1000 + 10);
  }
  assert.ok(x.ultima!.fin!.h.lamparas === 1 && !x.ultima!.fin!.h.sinFallo && !x.ultima!.fin!.h.sinAyuda);
});

test("una lámpara que se guarda y se trae a cada paso (se publicó una versión nueva a mitad de camino) sigue igual", () => {
  const llevo: Implemento[] = ["ventana", "cimbalos", "granero"];
  for (const k of [0, 5, FINAL]) {
    const azar = [azarConSemilla(9), azarConSemilla(9)];
    const [a, b] = azar.map((z) => encender("a", k, llevo, new Set(), 0, z));
    let otra = b, fin = false;
    /** Lo mismo en las dos: una sigue en la memoria y la otra pasa por la base. */
    const igual = (haz: (x: Lampara, z: () => number) => unknown) => {
      otra = JSON.parse(JSON.stringify(otra)) as Lampara;
      assert.deepEqual(haz(otra, azar[1]), haz(a, azar[0]));
      assert.deepEqual(otra, a);
    };
    for (let n = 0; !fin; n++) {
      const t = n * 60_000;
      if (n) igual((x, z) => seguir(x, n, t, z));
      if (n === 1) igual((x, z) => usar(x, "cimbalos", t + 500, z));
      if (n === 2) {
        igual((x, z) => usar(x, "ventana", t + 500, z));
        igual((x) => contestar(x, n, mala(x), t + 4000));
      }
      igual((x) => contestar(x, n, n === 3 ? mala(x) : buena(x), t + 9000));
      fin = !!a.ultima!.fin;
    }
    assert.ok(a.ultima!.fin!.encendida && a.errores === 1, `la ${k}`);
  }
});

test("el sello solo lo escribe el servidor", () => {
  const s = sellar({ j: "sabio", h: { gano: 1 }, n: "facil", c: 0 }), y = abrirSello(s)!;
  assert.ok(y.j === "sabio" && y.c === 0 && y.x.length > 20);
  const [a, b] = s.split("."), otro = Buffer.from(JSON.stringify({ ...y, h: { gano: 1, aciertos: 9999 } })).toString("base64url");
  for (const falso of [`${otro}.${b}`, a, `${a}.`, "", null, undefined, {}, `${a}.${b}x`]) assert.equal(abrirSello(falso), null);
});
