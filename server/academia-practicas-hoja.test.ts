// La hoja con que la Administración revisa una práctica final (server/academia-practicas-hoja.ts): con todas las
// actividades del catálogo, en todas sus versiones y formas y con respuestas al azar, las partes tienen que sumar justo lo que sacó, decir
// qué respondió y qué se esperaba, y la nota ajustada nunca bajar de la que sacó (shared/academia-practica-final.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { esCalificable, notaIntento, type Formato, type RespuestaPractica } from "@shared/practicas";
import { claveParte, lePerdio, notaConAjustes, valorDeActividad, type ActividadFinal } from "@shared/academia-practica-final";
import { contestar, formatosPosibles, listaDe, nuevoEstado, vistaDe, type EstadoItem } from "./academia-practicas-calificar";
import { hojaDe, resumenRespuesta, type RespuestaGuardada } from "./academia-practicas-hoja";
import { PRACTICAS_POR_MATERIA, actividadPorId } from "./academia/practicas/index";
import type { Actividad } from "./academia/practicas/tipos";

function dado(semilla: number) {
  let s = semilla >>> 0 || 1;
  const azar = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const de = (n: number) => Math.floor(azar() * n);
  const uno = <T>(l: readonly T[]) => l[de(l.length)];
  const revuelto = (n: number) => {
    const l = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = de(i + 1);
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
  return { azar, de, uno, revuelto };
}
type Dado = ReturnType<typeof dado>;

/** Lo que podría mandar un alumno en el paso en que va: a veces bien, a veces mal y a veces vacío. */
function respuestaAlAzar(a: Actividad, e: EstadoItem, d: Dado): RespuestaPractica {
  const v: any = a.versiones[e.version];
  const vista: any = vistaDe(a, e);
  const huecos = [...String(v.texto ?? "").matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1]);
  const palabra = (k: number) => d.uno([huecos[k], huecos[k], d.uno([...huecos, ...(v.distractores ?? [])]), "zzzz", ""]);
  switch (vista.formato as Formato) {
    case "relampago":
      return { pieza: "tarjetas", opcion: d.de(vista.opciones.length) };
    case "elige":
    case "escribe":
    case "banco":
      return { pieza: "completa", huecos: huecos.map((_, k) => palabra(k)) };
    case "anagrama":
      return { pieza: "completa", huecos: [d.uno([huecos[e.paso], huecos[e.paso], "zzzz", ""])] };
    case "crucigrama":
      return { pieza: "completa", huecos: vista.palabras.map((x: any) => palabra(x.hueco)) };
    case "arma":
      return { pieza: "completa", orden: d.revuelto(vista.trozos.length) };
    case "adivina":
      return { pieza: "completa", letra: d.uno([..."AEIOULNRSTDCMPBGVFHJ"]) };
    case "sopa": {
      const todas = (e.rondas![0].colocadas as { trazo: number[] }[]).map((x) => x.trazo).filter(() => d.azar() < 0.7);
      const base = { pieza: "completa" as const, trazos: d.azar() < 0.3 ? [...todas, [0, 0, 0, 3]] : todas };
      return d.azar() < 0.1 ? base : { ...base, huecos: huecos.map((_, k) => palabra(k)), ayudas: d.azar() < 0.3 ? [0] : [] };
    }
    case "parejas":
      return { pieza: "relaciona", pares: d.azar() < 0.3 ? v.pares.map((_: unknown, i: number) => e.orden.derecha.indexOf(i)) : d.revuelto(vista.derecha.length) };
    case "elige-pareja":
    case "carrera":
      return { pieza: "relaciona", opcion: d.de(vista.opciones.length) };
    case "recuadros":
      return { pieza: "clasifica", grupos: vista.frases.map(() => d.de(vista.grupos.length)) };
    case "desliza":
      return { pieza: "clasifica", grupo: d.de(vista.grupos.length) };
    case "intruso":
      return { pieza: "clasifica", frase: d.de(vista.frases.length) };
    case "atrapa":
      return { pieza: "clasifica", atrapadas: vista.frases.map((_: unknown, i: number) => i).filter(() => d.azar() < 0.5) };
    case "escalones":
      return { pieza: a.pieza, opcion: d.de(vista.opciones.length) } as RespuestaPractica;
    case "donde-va":
      return { pieza: a.pieza, opcion: d.de(vista.lista.length + 1) } as RespuestaPractica;
    case "verdad-o-error":
      return { pieza: "verdad", verdad: d.azar() < 0.5 };
    case "cual-falsa":
      return { pieza: "verdad", frase: d.de(vista.afirmaciones.length) };
    case "laberinto":
      return { pieza: "verdad", puerta: d.de(vista.puertas.length) };
    case "frases":
    case "detective":
      return { pieza: "error", frase: d.de(vista.frases.length) };
    case "opciones":
    case "chat":
      return { pieza: "situacion", opcion: d.de(vista.opciones.length) };
    case "texto":
      return { pieza: "explica", texto: d.uno([v.clave.modelo, v.clave.modelo.slice(0, 80), "No sé qué decir de esto.", ""]) };
    case "lugar":
      return { pieza: "mapa", lugar: d.uno([v.preguntas[e.orden.preguntas[e.paso]].lugar, d.uno(v.lugares as string[])]) };
    default:
      break;
  }
  if (a.pieza === "ordena" || a.pieza === "linea") return { pieza: a.pieza, orden: d.revuelto(listaDe(a, v).textos.length) } as RespuestaPractica;
  if (a.pieza === "mapa-ideas") return { pieza: "mapa-ideas", relaciones: v.enlaces.map(() => d.de(vista.relaciones.length)) };
  if (a.pieza === "pasaje") return { pieza: "pasaje", palabras: d.revuelto(vista.palabras.length).slice(0, d.de(vista.cuantas + 2)) };
  if (a.pieza === "escenario") return { pieza: "escenario", opcion: d.de(vista.escena.opciones.length) };
  if (a.pieza === "caso") {
    const paso = v.pasos[e.paso];
    return paso.tipo === "situacion" ? { pieza: "caso", opcion: d.de(paso.opciones.length) } : { pieza: "caso", texto: d.uno([paso.clave.modelo, paso.clave.modelo.slice(0, 90), "No sé qué decir de esto.", ""]) };
  }
  throw new Error(`sin respuesta para ${a.pieza}/${vista.formato}`);
}

/** Hace una actividad entera, guardando cada respuesta como lo hace el servidor. */
function hacer(leccion: string, a: Actividad, version: number, formato: Formato, semilla: number, d: Dado): { e: EstadoItem; filas: RespuestaGuardada[] } {
  let e = nuevoEstado(leccion, a, version, semilla, formato);
  const filas: RespuestaGuardada[] = [];
  for (let k = 0; !e.terminada && k < 60; k++) {
    const r = respuestaAlAzar(a, e, d);
    const { devolucion, estado } = contestar(a, e, r);
    // (como en la base: pasa por JSON)
    filas.push(JSON.parse(JSON.stringify({ leccion, actividad: a.id, paso: e.paso, respuesta: resumenRespuesta(a, e, r) })));
    e = JSON.parse(JSON.stringify({ ...estado, ultima: { clave: String(k), devolucion } }));
  }
  assert.ok(e.terminada, `${leccion}/${a.id} no terminó`);
  return { e, filas };
}

const leccionDe = (id: string) => ({ n: 1, titulo: id });
const TODAS = [...PRACTICAS_POR_MATERIA.values()].flatMap((m) => Object.entries(m.lecciones).flatMap(([l, as]) => as.filter((a) => esCalificable(a.pieza)).map((a) => ({ l, a }))));

/** Lo que tiene que cumplir la hoja de una actividad terminada. */
function revisar(h: ActividadFinal, e: EstadoItem, donde: string) {
  assert.equal(h.aviso, null, `${donde}: no se pudo armar`);
  const suma = (f: (p: ActividadFinal["partes"][number]) => number) => h.partes.reduce((s, p) => s + f(p), 0);
  assert.ok(Math.abs(suma((p) => p.peso) - 1) < 1e-9, `${donde}: los pesos suman ${suma((p) => p.peso)}`);
  assert.ok(Math.abs(suma((p) => p.peso * p.valor) - (e.puntaje ?? 0)) < 0.006, `${donde}: las partes suman ${suma((p) => p.peso * p.valor)} y sacó ${e.puntaje}`);
  assert.deepEqual(h.partes.map((p) => p.k), h.partes.map((_, i) => i));
  for (const p of h.partes) {
    const x = `${donde}, parte ${p.k + 1}`;
    assert.ok(p.pregunta.trim() && p.esperado.trim(), `${x}: sin pregunta o sin lo que se esperaba`);
    assert.ok(!/undefined|null|\[\[|NaN|\[object/.test([p.pregunta, p.respondio ?? "", p.esperado, p.porque ?? "", ...(p.opciones ?? []), ...h.contexto].join("\n")), `${x}: dice algo que no se lee: ${JSON.stringify(p).slice(0, 300)}`);
    // lo que salió mal no puede decir lo mismo que lo que se esperaba (la Administración no entendería por qué está mal)
    if (p.valor === 0 && !p.ideas) assert.notEqual(p.respondio, p.esperado, `${x}: respondió lo que se esperaba y vale 0`);
    if (p.opciones) assert.ok(p.opciones.includes(p.esperado), `${x}: lo que se esperaba no estaba entre las opciones`);
    if (p.opciones && p.respondio) assert.ok(p.opciones.includes(p.respondio), `${x}: respondió algo que no estaba entre las opciones`);
  }
}

test("la hoja de cada actividad del catálogo suma lo que sacó y se entiende", () => {
  const vistas = new Map<string, number>();
  TODAS.forEach(({ l, a }, i) => {
    const d = dado(1000 + i);
    for (let version = 0; version < a.versiones.length; version++) {
      for (const formato of formatosPosibles(a, version, "mision")) {
        const { e, filas } = hacer(l, a, version, formato, 7 * i + 1, d);
        const clave = `${a.pieza}/${e.formato}`;
        vistas.set(clave, (vistas.get(clave) ?? 0) + 1);
        revisar(hojaDe([e], filas, leccionDe)[0], e, `${l}/${a.id} v${version} ${e.formato}`);
      }
    }
  });
  assert.ok(TODAS.length > 3000, `solo ${TODAS.length} actividades`);
  assert.ok(vistas.size >= 30, `solo salieron ${vistas.size} formas: ${[...vistas.keys()].join(", ")}`);
});

test("la nota ajustada: sin nada dado por bueno es la misma, con todo es 100, y cada parte solo la puede subir", () => {
  for (let i = 0; i < 300; i++) {
    const d = dado(50_000 + i);
    const elegidas = Array.from({ length: 6 + d.de(4) }, () => d.uno(TODAS));
    const items: EstadoItem[] = [];
    const filas: RespuestaGuardada[] = [];
    for (const { l, a } of new Map(elegidas.map((x) => [`${x.l}/${x.a.id}`, x])).values()) {
      const version = d.de(a.versiones.length);
      const h = hacer(l, a, version, d.uno(formatosPosibles(a, version, "mision")), i * 31 + items.length, d);
      // (a veces deja una a medias: vale 0, como al cerrar la práctica)
      items.push(d.azar() < 0.05 ? { ...h.e, terminada: false, puntaje: null } : h.e);
      filas.push(...h.filas);
    }
    const nota = notaIntento(items.map((e) => (e.terminada ? e.puntaje ?? 0 : 0)));
    const hoja = hojaDe(items, filas, leccionDe);
    assert.equal(notaConAjustes(nota, hoja, new Set()), nota);
    const todas = hoja.flatMap((x) => x.partes.filter(lePerdio).map((p) => claveParte(x.n, p.k)));
    assert.equal(notaConAjustes(nota, hoja, new Set(todas)), 100, `con todo dado por bueno no llega a 100 (intento ${i})`);
    const buenas = new Set<string>();
    let antes = nota;
    for (const k of d.revuelto(todas.length).map((j) => todas[j])) {
      buenas.add(k);
      const ahora = notaConAjustes(nota, hoja, buenas);
      assert.ok(ahora >= antes && ahora <= 100, `bajó de ${antes} a ${ahora}`);
      antes = ahora;
    }
  }
});

test("dar por bueno algo que ya estaba bien, o una parte que no existe, no cambia nada", () => {
  const a = actividadPorId("n1-salvacion-1", "a2")!;
  const e0 = nuevoEstado("n1-salvacion-1", a, 0, 123, "banco");
  const r: RespuestaPractica = { pieza: "completa", huecos: ["profeta", "viviente", "Mesías"] };
  const { estado, devolucion } = contestar(a, e0, r);
  const [h] = hojaDe([{ ...estado, ultima: { clave: "x", devolucion } }], [{ leccion: "n1-salvacion-1", actividad: "a2", paso: 0, respuesta: resumenRespuesta(a, e0, r) }], leccionDe);
  assert.deepEqual(h.partes.map((p) => [p.respondio, p.esperado, p.valor]), [["profeta", "Cristo", 0], ["viviente", "viviente", 1], ["Mesías", "Mesías", 1]]);
  assert.match(h.partes[0].porque ?? "", /profetas/);
  assert.ok(h.contexto[0].includes("(1) ____"));
  assert.ok(Math.abs(valorDeActividad(h, new Set([claveParte(0, 1), claveParte(0, 9), claveParte(5, 0)])) - 2 / 3) < 1e-9);
  assert.equal(valorDeActividad(h, new Set([claveParte(0, 0)])), 1);
});

test("si la actividad ya no está o cambió, se dice y sus puntos quedan; si la dejó a medias, vale 0", () => {
  const a = actividadPorId("n1-salvacion-1", "a2")!;
  const e0 = nuevoEstado("n1-salvacion-1", a, 0, 123, "banco");
  const r: RespuestaPractica = { pieza: "completa", huecos: ["profeta", "viviente", "Mesías"] };
  const { estado } = contestar(a, e0, r);
  const fila = { leccion: "n1-salvacion-1", actividad: "a2", paso: 0, respuesta: resumenRespuesta(a, e0, r) };
  const [sinActividad] = hojaDe([{ ...estado, actividad: "ya-no-esta" }], [{ ...fila, actividad: "ya-no-esta" }], leccionDe);
  assert.equal(sinActividad.aviso, "cambio");
  assert.equal(sinActividad.partes[0].respondio, "profeta · viviente · Mesías");
  assert.ok(Math.abs(sinActividad.partes[0].valor - 2 / 3) < 1e-9);
  // se publicó con otra palabra en un hueco: lo que sacó ya no cuadra con lo que hoy se espera
  const [cambio] = hojaDe([estado], [{ ...fila, respuesta: { huecos: ["profeta", "viviente", "otra palabra"] } }], leccionDe);
  assert.equal(cambio.aviso, "cambio");
  const [medias] = hojaDe([e0], [], leccionDe);
  assert.equal(medias.aviso, "sin-terminar");
  assert.equal(medias.valor, 0);
  assert.equal(medias.partes[0].respondio, null);
});
