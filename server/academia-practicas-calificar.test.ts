// El calificador del motor de prácticas: cada pieza se muestra sin sus respuestas y se califica bien en el orden en que
// se le mostró al alumno (server/academia-practicas-calificar.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { bancoViejo, contestar, nuevoEstado, palabrasDePasaje, pasosDe, pistaDe, puntajeDeOrden, vistaDe } from "./academia-practicas-calificar";
import { actividadPorId } from "./academia/practicas/index";
import type { Actividad } from "./academia/practicas/tipos";
import {
  siguienteEscalon, porLoQueCuesta, practicasPorHacer, queToca, pasoBien, estrellasDe, estadoObjetivo, componentePracticas, problemaDePesos, PESOS_CON_PRACTICAS, MODALIDADES, NOMBRE_MODALIDAD, modalidadesPara,
  premiosConcurso, segurosConcurso, escalonConcurso, escalonDe, premioDe, GAJOS_RULETA, DESAFIOS, gajoRuleta, puntosDesafio, premioCaja, puntosCaja, escapa, codigoCandado, salioBien,
  REPRODUCTOR, conoce, reproductorDe, notaParaOtraEstrella, porGanar, type PracticasDeMateria,
} from "@shared/practicas";
import { PESOS_NIVEL } from "@shared/academia-base";

const act = (leccion: string, id: string) => {
  const a = actividadPorId(leccion, id);
  assert.ok(a, `falta ${leccion}/${id}`);
  return a!;
};

test("completa: se califica cada hueco y explica la equivocación típica", () => {
  const a = act("n1-salvacion-1", "a2");
  const e = nuevoEstado("n1-salvacion-1", a, 0, 123);
  const vista = vistaDe(a, e);
  assert.equal(vista.pieza, "completa");
  if (vista.pieza !== "completa") return;
  assert.equal(vista.partes.filter((p) => typeof p !== "string").length, 3);
  assert.equal(vista.banco.length, 6, "las 3 respuestas y las 3 que no van");
  assert.ok(!JSON.stringify(vista).includes("[["), "el texto no deja ver los huecos");
  const bien = contestar(a, e, { pieza: "completa", huecos: ["Cristo", "viviente", "Mesías"] });
  assert.equal(bien.devolucion.puntaje, 1);
  assert.equal(bien.devolucion.terminada, true);
  const mal = contestar(a, e, { pieza: "completa", huecos: ["profeta", "viviente", "Mesías"] });
  assert.ok(Math.abs(mal.devolucion.puntaje - 2 / 3) < 1e-9);
  assert.equal(mal.devolucion.bien, false);
  if (mal.devolucion.correccion.pieza !== "completa") return;
  assert.match(mal.devolucion.correccion.error ?? "", /profetas/);
  assert.deepEqual(mal.devolucion.correccion.marcas, [false, true, true]);
});

test("clasifica: las frases se mezclan y se corrigen en el orden mostrado", () => {
  const a = act("n1-salvacion-1", "a4");
  const e = nuevoEstado("n1-salvacion-1", a, 0, 77);
  const vista = vistaDe(a, e);
  if (vista.pieza !== "clasifica") return assert.fail("no es clasifica");
  const v: any = a.versiones[0];
  const grupos = vista.frases.map((f) => v.frases.find((x: any) => x.texto === f).grupo);
  assert.equal(contestar(a, e, { pieza: "clasifica", grupos }).devolucion.puntaje, 1);
  const todasCero = contestar(a, e, { pieza: "clasifica", grupos: grupos.map(() => 0) });
  assert.equal(todasCero.devolucion.puntaje, 0.5);
});

test("verdad: va de a una afirmación, con su propia explicación, y termina con el promedio", () => {
  const a = act("n1-salvacion-1", "a3");
  let e = nuevoEstado("n1-salvacion-1", a, 0, 5);
  assert.equal(pasosDe(a, 0), 3);
  const v1 = vistaDe(a, e);
  if (v1.pieza !== "verdad") return assert.fail("no es verdad");
  assert.equal(v1.afirmacion, "Jesús empezó a existir cuando nació en Belén.");
  assert.equal(pistaDe(a, e), "Jesús no empezó a existir en Belén.");
  let r = contestar(a, e, { pieza: "verdad", verdad: false });
  assert.equal(r.devolucion.bien, true);
  assert.equal(r.devolucion.terminada, false);
  assert.equal(r.devolucion.siguiente?.pieza, "verdad");
  e = r.estado;
  r = contestar(a, e, { pieza: "verdad", verdad: false });
  assert.equal(r.devolucion.bien, false, "la segunda es verdadera");
  e = r.estado;
  r = contestar(a, e, { pieza: "verdad", verdad: true });
  assert.equal(r.devolucion.terminada, true);
  assert.ok(Math.abs((r.devolucion.puntajeActividad ?? 0) - 2 / 3) < 1e-9);
  assert.throws(() => contestar(a, r.estado, { pieza: "verdad", verdad: true }), /terminó/);
});

test("situación y error: la opción buena se encuentra en el orden mezclado", () => {
  const s = act("n1-salvacion-1", "a5");
  const e = nuevoEstado("n1-salvacion-1", s, 1, 999);
  const vista = vistaDe(s, e);
  if (vista.pieza !== "situacion") return assert.fail("no es situación");
  const k = vista.opciones.findIndex((o) => o.startsWith("Sí: antes de nacer"));
  const r = contestar(s, e, { pieza: "situacion", opcion: k });
  assert.equal(r.devolucion.bien, true);
  if (r.devolucion.correccion.pieza !== "situacion") return;
  assert.equal(r.devolucion.correccion.correcta, k);
  assert.equal(r.devolucion.correccion.explicas.length, 4);
  assert.ok(!JSON.stringify(vista).includes("bien"), "la vista no dice cuál es la buena");

  const err = act("n1-salvacion-2", "a2");
  const ee = nuevoEstado("n1-salvacion-2", err, 0, 31);
  const ve = vistaDe(err, ee);
  if (ve.pieza !== "error") return assert.fail("no es error");
  const malo = ve.frases.findIndex((f) => f.startsWith("Solo las personas"));
  assert.equal(contestar(err, ee, { pieza: "error", frase: malo }).devolucion.puntaje, 1);
  assert.equal(contestar(err, ee, { pieza: "error", frase: (malo + 1) % 4 }).devolucion.puntaje, 0);
});

test("ordena: nunca empieza resuelto y da puntos por lo que quedó en orden", () => {
  const a = act("n1-salvacion-2", "a4");
  for (let semilla = 0; semilla < 40; semilla++) {
    const e = nuevoEstado("n1-salvacion-2", a, 0, semilla);
    assert.ok(e.orden.pasos.some((x, i) => x !== i), "no se muestra ya ordenado");
  }
  const e = nuevoEstado("n1-salvacion-2", a, 0, 8);
  const correcto = [0, 1, 2, 3].map((i) => e.orden.pasos.indexOf(i));
  assert.equal(contestar(a, e, { pieza: "ordena", orden: correcto }).devolucion.puntaje, 1);
  assert.equal(contestar(a, e, { pieza: "ordena", orden: [...correcto].reverse() }).devolucion.puntaje, 0);
  assert.equal(contestar(a, e, { pieza: "ordena", orden: [0, 0, 1, 2] }).devolucion.puntaje, 0, "un orden con repetidos no vale");
  assert.equal(puntajeDeOrden([1, 0, 2, 3]), 5 / 6);
});

test("relaciona: cada idea con la suya, aunque la derecha esté mezclada", () => {
  const a = act("n1-salvacion-3", "a4");
  const e = nuevoEstado("n1-salvacion-3", a, 0, 4242);
  const pares = [0, 1, 2, 3].map((i) => e.orden.derecha.indexOf(i));
  assert.equal(contestar(a, e, { pieza: "relaciona", pares }).devolucion.puntaje, 1);
  const cruzados = [pares[1], pares[0], pares[2], pares[3]];
  assert.equal(contestar(a, e, { pieza: "relaciona", pares: cruzados }).devolucion.puntaje, 0.5);
});

test("explica: se corrige con la clave y devuelve la respuesta modelo", () => {
  const a = act("n1-salvacion-1", "a6");
  const e = nuevoEstado("n1-salvacion-1", a, 0, 1);
  const r = contestar(a, e, { pieza: "explica", texto: "Porque como Dios Jesús puede salvarnos y como hombre pudo tomar nuestro lugar en la cruz por todos nosotros." });
  assert.ok(r.devolucion.puntaje >= 0.9, `sacó ${r.devolucion.puntaje}`);
  if (r.devolucion.correccion.pieza !== "explica") return;
  assert.ok(r.devolucion.correccion.modelo.length > 20);
  const flojo = contestar(a, e, { pieza: "explica", texto: "No sé, creo que es algo importante para la iglesia y para todos los hermanos de la congregación." });
  assert.ok(flojo.devolucion.puntaje < 0.5);
  assert.equal(flojo.devolucion.bien, false);
});

test("una respuesta enorme, mandada a mano, no se compara (detenía al servidor); una lección entera pegada, sí se corrige", () => {
  const completa = act("n1-salvacion-1", "a2");
  const e = nuevoEstado("n1-salvacion-1", completa, 0, 123);
  for (const huecos of [Array<string>(100_000).fill("a"), ["a".repeat(100_000)]]) assert.throws(() => contestar(completa, e, { pieza: "completa", huecos }), /demasiado largo/);
  const explica = act("n1-salvacion-1", "a6");
  const r = contestar(explica, nuevoEstado("n1-salvacion-1", explica, 0, 1), { pieza: "explica", texto: "Dios nos salva por su gracia. ".repeat(1000) });
  assert.equal(r.devolucion.terminada, true);
});

// las piezas de los niveles siguientes, con actividades de ejemplo
const linea: Actividad = {
  id: "x1", objetivo: 0, pieza: "linea",
  versiones: [{ consigna: "Ordena", apoyo: "x", explica: "x", eventos: [{ texto: "Abraham", fecha: "2000 a. C." }, { texto: "Moisés", fecha: "1440 a. C." }, { texto: "David", fecha: "1000 a. C." }, { texto: "El exilio", fecha: "586 a. C." }] }],
};
const mapaIdeas: Actividad = {
  id: "x2", objetivo: 0, pieza: "mapa-ideas",
  versiones: [{
    apoyo: "x", explica: "x",
    nodos: [{ id: "g", texto: "Gracia", x: 10, y: 10 }, { id: "f", texto: "Fe", x: 50, y: 50 }, { id: "s", texto: "Salvación", x: 90, y: 90 }],
    enlaces: [{ de: "g", a: "s", relacion: "da" }, { de: "f", a: "s", relacion: "recibe" }],
    distractores: ["compra"],
  }],
};
const mapa: Actividad = {
  id: "x3", objetivo: 0, pieza: "mapa",
  versiones: [{
    mapa: "de-jerusalen-a-antioquia", lugares: ["jerusalen", "samaria", "damasco", "antioquia", "tarso"], ruta: true,
    preguntas: [
      { texto: "¿Dónde empezó todo?", lugar: "jerusalen", explica: "Allí.", apoyo: "La primera." },
      { texto: "¿Y después?", lugar: "samaria", explica: "Más al norte.", apoyo: "La segunda." },
      { texto: "¿Y al final?", lugar: "damasco", explica: "Lejos.", apoyo: "La tercera." },
    ],
  }],
};
const pasaje: Actividad = {
  id: "x4", objetivo: 0, pieza: "pasaje",
  versiones: [{ apoyo: "x", explica: "x", ref: "Juan 1:1", consigna: "Toca cómo llama Juan a Jesús.", texto: "En el principio era el [[Verbo]], y el [[Verbo]] era con Dios." }],
};
const escenario: Actividad = {
  id: "x5", objetivo: 0, pieza: "escenario",
  versiones: [{
    apoyo: "x", situacion: "Una visita.",
    escenas: [
      { id: "e1", narra: "Llegas.", pregunta: "¿Qué haces?", opciones: [{ texto: "Escuchar", valor: 2, explica: "Bien" }, { texto: "Irte", valor: 0, explica: "Mal", siguiente: "fin" }] },
      { id: "e2", narra: "Te cuenta.", pregunta: "¿Qué dices?", opciones: [{ texto: "Orar", valor: 2, explica: "Bien" }, { texto: "Juzgar", valor: 0, explica: "Mal" }] },
    ],
  }],
};

test("línea del tiempo: devuelve las fechas al corregir", () => {
  const e = nuevoEstado("l", linea, 0, 3);
  const correcto = [0, 1, 2, 3].map((i) => e.orden.eventos.indexOf(i));
  const r = contestar(linea, e, { pieza: "linea", orden: correcto });
  assert.equal(r.devolucion.puntaje, 1);
  if (r.devolucion.correccion.pieza !== "linea") return;
  assert.equal(r.devolucion.correccion.fechas.length, 4);
  assert.ok(!JSON.stringify(vistaDe(linea, e)).includes("a. C."), "las fechas no se ven antes de contestar");
});

test("mapa de ideas: se elige la relación de cada enlace", () => {
  const e = nuevoEstado("l", mapaIdeas, 0, 9);
  const vista = vistaDe(mapaIdeas, e);
  if (vista.pieza !== "mapa-ideas") return assert.fail("no es mapa de ideas");
  assert.equal(vista.relaciones.length, 3);
  const relaciones = ["da", "recibe"].map((x) => vista.relaciones.indexOf(x));
  assert.equal(contestar(mapaIdeas, e, { pieza: "mapa-ideas", relaciones }).devolucion.puntaje, 1);
});

test("una actividad a medias se arma otra vez si se publicó con otras palabras en sus huecos", () => {
  const a = act("n1-salvacion-1", "a2") as Extract<Actividad, { pieza: "completa" }>;
  const e = nuevoEstado("n1-salvacion-1", a, 0, 123);
  assert.equal(bancoViejo(a, e), false, "la de hoy trae todas sus palabras");
  const otra = { ...a, versiones: a.versiones.map((v) => ({ ...v, texto: v.texto.replace("[[viviente]]", "[[eterno]]") })) } as typeof a;
  assert.equal(bancoViejo(otra, e), true, "«eterno» no está entre las palabras guardadas");
  assert.equal(bancoViejo(otra, { ...e, terminada: true }), false, "la que ya se respondió no se toca");
  assert.equal(bancoViejo(otra, nuevoEstado("n1-salvacion-1", otra, 0, 5)), false, "armada otra vez, ya está bien");
});

test("en el mapa: una pregunta por vez, el viaje en su orden y lo respondido queda marcado", () => {
  let e = nuevoEstado("l", mapa, 0, 2);
  assert.equal(pasosDe(mapa, 0), 3);
  let vista = vistaDe(mapa, e);
  if (vista.pieza !== "mapa") return assert.fail("no es el mapa");
  assert.equal(vista.pregunta, "¿Dónde empezó todo?", "un viaje se pregunta en su orden, con cualquier semilla");
  assert.deepEqual([vista.formato, vista.ruta, vista.hechos, vista.paso, vista.pasos], ["lugar", true, [], 0, 3]);
  assert.deepEqual(vista.mapa.lugares.map((l) => l.nombre), ["Antioquía de Siria", "Damasco", "Jerusalén", "Samaria", "Tarso"], "por su nombre: el orden no dice cuál responde");
  assert.ok(!/Allí|La primera/.test(JSON.stringify(vista)), "la vista no trae la explicación ni la frase de la lección");
  assert.equal(pistaDe(mapa, e), "La primera.");
  let r = contestar(mapa, e, { pieza: "mapa", lugar: "jerusalen" });
  assert.equal(r.devolucion.bien, true);
  assert.deepEqual(r.devolucion.correccion, { pieza: "mapa", lugar: "jerusalen", bien: true });
  e = r.estado;
  vista = vistaDe(mapa, e);
  assert.ok(vista.pieza === "mapa" && vista.hechos.join() === "jerusalen" && vista.pregunta === "¿Y después?");
  // (uno que no es, y uno que ni siquiera está en el mapa)
  r = contestar(mapa, e, { pieza: "mapa", lugar: "tarso" });
  assert.deepEqual(r.devolucion.correccion, { pieza: "mapa", lugar: "samaria", bien: false });
  r = contestar(mapa, r.estado, { pieza: "mapa", lugar: "roma" });
  assert.equal(r.devolucion.bien, false);
  assert.equal(r.devolucion.terminada, true);
  assert.ok(Math.abs((r.devolucion.puntajeActividad ?? 0) - 1 / 3) < 0.01, "una de tres");
});

test("marca en el pasaje: las palabras con su puntuación y la nota por aciertos y sobras", () => {
  const { palabras, marcadas } = palabrasDePasaje("En el principio era el [[Verbo]], y el [[Verbo]] era con Dios.");
  assert.equal(palabras[5], "Verbo,");
  assert.deepEqual(marcadas, [5, 8]);
  const e = nuevoEstado("l", pasaje, 0, 1);
  assert.equal(contestar(pasaje, e, { pieza: "pasaje", palabras: [5, 8] }).devolucion.puntaje, 1);
  assert.ok(Math.abs(contestar(pasaje, e, { pieza: "pasaje", palabras: [5, 8, 0] }).devolucion.puntaje - 0.8) < 1e-9);
});

test("escenario: cada decisión lleva a su escena y «fin» termina antes", () => {
  const e = nuevoEstado("l", escenario, 0, 6);
  const v = vistaDe(escenario, e);
  if (v.pieza !== "escenario") return assert.fail("no es escenario");
  const escuchar = v.escena.opciones.indexOf("Escuchar");
  const r1 = contestar(escenario, e, { pieza: "escenario", opcion: escuchar });
  assert.equal(r1.devolucion.terminada, false);
  assert.equal(r1.devolucion.siguiente?.pieza === "escenario" && r1.devolucion.siguiente.escena.id, "e2");
  const irse = contestar(escenario, e, { pieza: "escenario", opcion: v.escena.opciones.indexOf("Irte") });
  assert.equal(irse.devolucion.terminada, true);
  assert.equal(irse.devolucion.puntajeActividad, 0);
  assert.ok(!JSON.stringify(v).includes("valor"), "la vista no dice cuánto vale cada opción");
});

test("cuánto sabe de cada actividad: sube con lo bien, se queda a medias y baja dos con lo mal", () => {
  assert.equal(siguienteEscalon(0, 1), 1);
  assert.equal(siguienteEscalon(5, 0.8), 6);
  assert.equal(siguienteEscalon(6, 1), 6, "no pasa del más alto");
  assert.equal(siguienteEscalon(2, 0.6), 2);
  assert.equal(siguienteEscalon(4, 0), 2);
  assert.equal(siguienteEscalon(1, 0.2), 0);
});

test("la práctica final empieza por lo que más le cuesta al alumno", () => {
  const x = (id: string, escalon: number, fallos: number, fallosSeguidos: number, azar = 0) => ({ id, escalon, fallos, fallosSeguidos, azar });
  const orden = porLoQueCuesta([x("firme", 3, 0, 0), x("nueva", 0, 0, 0, 2), x("la falló antes", 0, 2, 0), x("la acaba de fallar", 1, 1, 1), x("nueva también", 0, 0, 0, 1)]);
  assert.deepEqual(orden.map((y) => y.id), ["la acaba de fallar", "la falló antes", "nueva también", "nueva", "firme"]);
});

test("un paso sale bien si se acierta entero; «Explícalo», con 80 o más", () => {
  assert.equal(pasoBien(1, "opciones"), true);
  assert.equal(pasoBien(0.9, "opciones"), false);
  assert.equal(pasoBien(0.8, "explica"), true);
  assert.equal(pasoBien(0.79, "explica"), false);
});

test("las prácticas que puede hacer ya: las de lecciones terminadas y la final abierta, solo si cuentan en su nota", () => {
  const l = (n: number) => ({ id: `l${n}`, n, titulo: `Lección ${n}` });
  assert.equal(practicasPorHacer({ estado: "en-curso", cuenta: true, pendientes: [l(1), l(2)], final: { estado: "cerrada", mejor: null } }), 2);
  assert.equal(practicasPorHacer({ estado: "en-curso", cuenta: true, pendientes: [], final: { estado: "abierta", mejor: null } }), 1);
  assert.equal(practicasPorHacer({ estado: "en-curso", cuenta: true, pendientes: [], final: { estado: "hecha", mejor: 90 } }), 0);
  assert.equal(practicasPorHacer({ estado: "en-curso", cuenta: false, pendientes: [l(1)], final: null }), 0, "no cuentan: nada pendiente");
  assert.equal(practicasPorHacer({ estado: "aprobada", cuenta: true, pendientes: [l(1)], final: { estado: "abierta", mejor: null } }), 0, "aprobada: practica libre");
});

test("lo que toca practicar: primero en la materia en que va, después en las demás, y si no, la lección que sigue", () => {
  const l = (n: number) => ({ id: `l${n}`, n, titulo: `Lección ${n}` });
  const m = (id: string, x: Partial<PracticasDeMateria> = {}): PracticasDeMateria => ({
    materia: { id, titulo: id, nivel: 1, orden: 1, especialidad: null, especialidadNombre: null }, estado: "en-curso", cuenta: true, lecciones: 6, hechas: 0, dominadas: 0,
    estrellas: 0, posibles: 21, nota: null, pendientes: [], final: { estado: "cerrada", mejor: null }, siguiente: l(3), extra: null, ...x,
  });
  assert.equal(queToca([]), null);
  assert.equal(queToca([m("a", { estado: "aprobada", pendientes: [l(1)] })]), null, "aprobadas no piden nada");
  // la materia en que va primero, aunque otra también tenga pendientes
  assert.deepEqual(queToca([m("a", { pendientes: [l(1)] }), m("b", { pendientes: [l(2), l(4)] })], "b"), { tipo: "practica", materia: m("b").materia, leccion: l(2) });
  // si en la que va no hay ninguna, la que tenga
  assert.equal(queToca([m("a"), m("b", { pendientes: [l(2)] })], "a")?.materia.id, "b");
  // (25-dic) antes, la que quedó a medias
  assert.equal(queToca([m("a", { pendientes: [l(1), { ...l(2), aMedias: { hechas: 2, de: 6 } }] })], "a")?.leccion?.n, 2);
  assert.equal(queToca([m("a", { siguiente: null, final: { estado: "abierta", mejor: null } })], "a")?.tipo, "final");
  assert.deepEqual(queToca([m("a")], "a"), { tipo: "leer", materia: m("a").materia, leccion: l(3) });
  assert.equal(queToca([m("a", { siguiente: null, final: { estado: "hecha", mejor: 90 } })], "a")?.tipo, "materia");
});

test("el camino de estrellas: dónde puede ganar puntos en cada materia y con qué nota llega la próxima estrella", () => {
  const l = (n: number) => ({ id: `l${n}`, n, titulo: `Lección ${n}` });
  const m = (x: Partial<Parameters<typeof porGanar>[0]> = {}) =>
    porGanar({ estado: "en-curso", pendientes: [], final: { estado: "cerrada", mejor: null }, siguiente: l(3), extra: null, estrellas: 4, posibles: 15, ...x });
  assert.deepEqual(m({ pendientes: [l(1), l(2)] }), { tipo: "practicas", n: 2 }, "primero, lo que puede hacer ya");
  assert.deepEqual(m({ siguiente: null, final: { estado: "abierta", mejor: null } }), { tipo: "final", n: 1 });
  assert.deepEqual(m(), { tipo: "leer", n: 3 }, "al día: sigue su lección");
  assert.deepEqual(m({ siguiente: null, final: { estado: "hecha", mejor: 85 } }), { tipo: "estrellas", n: 11 });
  const aprobada = { estado: "aprobada", siguiente: null, final: { estado: "hecha", mejor: 90 } } as const;
  assert.deepEqual(m({ ...aprobada, extra: { ganados: 1, puede: 6 } }), { tipo: "extra", n: 6 }, "aprobada: los puntos extra que le quedan");
  assert.deepEqual(m({ ...aprobada, extra: { ganados: 7, puede: 0 }, estrellas: 14 }), { tipo: "estrellas", n: 1 });
  assert.deepEqual(m({ ...aprobada, extra: { ganados: 7, puede: 0 }, estrellas: 15 }), { tipo: "nada", n: 0 });
  // la nota de la próxima estrella es la de las reglas: con ella, `estrellasDe` da una más
  for (const mejor of [0, 62, 79, 80, 99]) {
    const otra = notaParaOtraEstrella(mejor);
    assert.ok(otra != null && otra > mejor && estrellasDe(true, otra) === estrellasDe(true, mejor) + 1, `con ${mejor}`);
    assert.equal(estrellasDe(true, otra - 1), estrellasDe(true, mejor), `con ${mejor}, un punto antes todavía no`);
  }
  assert.equal(notaParaOtraEstrella(100), null);
});

test("estrellas, estados, componente y pesos", () => {
  assert.equal(estrellasDe(false, 100), 0);
  assert.equal(estrellasDe(true, null), 1);
  assert.equal(estrellasDe(true, 85), 2);
  assert.equal(estrellasDe(true, 100), 3);
  assert.equal(estadoObjetivo(true, 90), "dominado");
  assert.equal(estadoObjetivo(true, 60), "aprendiendo");
  assert.equal(estadoObjetivo(true, null), "aprendiendo");
  assert.equal(estadoObjetivo(false, null), "nuevo");
  assert.equal(componentePracticas([100, 80, null, 60]), 60);
  for (const n of [1, 2, 3, 4, 5] as const) {
    assert.equal(problemaDePesos(PESOS_CON_PRACTICAS[n], PESOS_NIVEL[n]), null, `nivel ${n}`);
    assert.equal(Object.values(PESOS_CON_PRACTICAS[n]).reduce((a, b) => a + b, 0), 100);
  }
  assert.match(problemaDePesos({ ...PESOS_CON_PRACTICAS[1], final: 50 }, PESOS_NIVEL[1]) ?? "", /sumar 100/);
  assert.match(problemaDePesos({ ...PESOS_CON_PRACTICAS[1], final: 45, mini: 5 }, PESOS_NIVEL[1]) ?? "", /no tiene/);
});

test("las modalidades del catálogo (concurso, ruleta, cajas y sala de escape): solo puntos, siempre iguales al volver", () => {
  // cuáles tocan en cada modo: el reto va sin adornos y en la que cuenta no hay reloj
  assert.deepEqual(modalidadesPara("reto"), ["camino"]);
  assert.ok(!modalidadesPara("cuenta").includes("reloj"));
  for (const m of ["concurso", "ruleta", "cajas", "escape"] as const) {
    assert.ok(MODALIDADES.includes(m) && modalidadesPara("cuenta").includes(m) && modalidadesPara("dia").includes(m) && modalidadesPara("mision").includes(m), m);
    assert.ok(NOMBRE_MODALIDAD[m].nombre && NOMBRE_MODALIDAD[m].regla.length < 120, `${m}: la regla es de una línea`);
  }
  // un teléfono con el reproductor de antes (abierto desde antes de publicar) no recibe nada que no sepa jugar
  assert.equal(reproductorDe(undefined), 1);
  assert.equal(reproductorDe("2"), 2);
  assert.equal(reproductorDe("x"), 1);
  assert.equal(REPRODUCTOR >= 2, true);
  assert.deepEqual(modalidadesPara("cuenta", 1), ["camino", "escalera", "racha"]);
  assert.deepEqual(modalidadesPara("dia", 1), ["camino", "escalera", "racha", "reloj"]);
  for (const f of ["laberinto", "carrera", "concurso", "ruleta", "cajas", "escape"] as const) assert.ok(!conoce(1, f) && conoce(REPRODUCTOR, f), f);
  for (const f of ["globos", "memoria", "camino", "reloj", "relampago"] as const) assert.ok(conoce(1, f), f);
  // (8-dic) la sopa con la lista a la vista: solo al reproductor que la conoce
  assert.ok(!conoce(2, "sopa") && conoce(REPRODUCTOR, "sopa"));
  // (26-dic) «En el mapa»: un teléfono abierto desde antes no la recibe
  assert.ok(!conoce(3, "lugar") && conoce(REPRODUCTOR, "lugar"));
  // una actividad sale bien con el 80 %
  assert.equal(salioBien(0.8), true);
  assert.equal(salioBien(0.79), false);
  assert.equal(salioBien(null), false);

  // el concurso: un escalón por actividad, dos seguros (al tercio y a los dos tercios)
  assert.deepEqual(premiosConcurso(6), [10, 20, 30, 50, 75, 100]);
  assert.equal(premiosConcurso(14).length, 14);
  assert.ok(premiosConcurso(14).every((p, k, l) => k === 0 || p > l[k - 1]), "cada escalón vale más");
  assert.deepEqual(segurosConcurso(6), [2, 4]);
  assert.deepEqual(segurosConcurso(7), [2, 5]);
  assert.deepEqual(segurosConcurso(3), [1, 2]);
  assert.deepEqual(segurosConcurso(1), []);
  assert.equal(escalonConcurso(0, 1, 6), 1, "un acierto sube");
  assert.equal(escalonConcurso(3, 0.6, 6), 3, "a medias se queda");
  assert.equal(escalonConcurso(3, 0.2, 6), 2, "un error baja al último seguro");
  assert.equal(escalonConcurso(5, 0, 6), 4);
  assert.equal(escalonConcurso(1, 0, 6), 0, "sin seguro, al comienzo");
  assert.equal(escalonConcurso(6, 1, 6), 6, "no pasa de arriba");
  assert.equal(escalonDe([1, 1, 1, 0, 1], 6), 3);
  assert.equal(premioDe(escalonDe([1, 1, 1, 1, 1, 1], 6), 6), 100, "todo bien: el premio mayor");
  assert.equal(premioDe(0, 6), 0);

  // la ruleta: el mismo gajo para el mismo intento y actividad; los desafíos solo dan puntos si sale bien
  assert.equal(GAJOS_RULETA.filter((g) => g === "oro").length, 1, "una sola pregunta de oro");
  const gajos = new Set<number>();
  for (let id = 1; id < 200; id++)
    for (let n = 0; n < 7; n++) {
      const g = gajoRuleta(id, n);
      assert.ok(Number.isInteger(g) && g >= 0 && g < GAJOS_RULETA.length);
      assert.equal(g, gajoRuleta(id, n), "siempre el mismo");
      gajos.add(g);
    }
  assert.equal(gajos.size, GAJOS_RULETA.length, "la ruleta cae en todos los gajos");
  assert.equal(puntosDesafio("mas10", 1, 40), 10);
  assert.equal(puntosDesafio("oro", 0.8, 40), DESAFIOS.oro.valor);
  assert.equal(puntosDesafio("doble", 1, 40), 40, "×2 dobla los puntos de la actividad");
  assert.equal(puntosDesafio("mas5", 0.5, 40), 0, "sin el 80 %, nada");
  assert.equal(puntosDesafio("doble", 0.3, 40), 0);

  // las cajas: al menos una ×2 (una de cada cuatro) y las demás de 5 a 20; siempre las mismas para el mismo intento
  for (const total of [3, 5, 6, 7, 12]) {
    const cajas = Array.from({ length: total }, (_, n) => premioCaja(77, n, total));
    assert.equal(cajas.filter((c) => c.doble).length, Math.max(1, Math.round(total / 4)), `${total} cajas`);
    assert.ok(cajas.every((c) => c.doble || [5, 10, 15, 20].includes(c.valor)));
    assert.deepEqual(cajas, Array.from({ length: total }, (_, n) => premioCaja(77, n, total)));
  }
  assert.equal(puntosCaja({ doble: false, valor: 15 }, 1, 30), 15);
  assert.equal(puntosCaja({ doble: true, valor: 2 }, 0.9, 30), 30);
  assert.equal(puntosCaja({ doble: false, valor: 15 }, 0.7, 30), 0, "sin el 80 %, la caja queda vacía");

  // la sala de escape: con el 70 % de las casillas se abre la puerta
  assert.equal(escapa(5, 7), true);
  assert.equal(escapa(4, 6), false, "4 de 6 es menos del 70 %");
  assert.equal(escapa(7, 10), true);
  assert.equal(escapa(0, 0), false);
  const codigo = codigoCandado(42, 6);
  assert.equal(codigo.length, 6);
  assert.ok(codigo.every((d) => Number.isInteger(d) && d >= 0 && d <= 9));
  assert.deepEqual(codigo, codigoCandado(42, 6));
});
