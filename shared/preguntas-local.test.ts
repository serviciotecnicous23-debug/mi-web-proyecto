/** Los juegos de preguntas en un solo aparato: node --import tsx --test shared/preguntas-local.test.ts */
import { test } from "node:test";
import assert from "node:assert/strict";
import { azarDeJugada } from "./mesa/repetir";
import "./mente/todos";
import { personasDe } from "./mente/soy";
import {
  BIBLIA_MS, CUANTAS, PARTES_BIBLIA, TOCO_MS, VER_MS, VER_TRIBUS_MS, andar, avanzarLocal, contestanTodas, contraLaComputadora, cuantasPreguntas, empezarLocal, enTurnoLocal, esperaBots, hechosLocal, horaDe, jugarLocal, opcionesPreguntas, paraMandar, parar,
  partesDe, pistasLocal, puedeAyudar, puedeLocal, quedaLocal, rejuegaDePreguntas, repartoQuien, responderLocal, resultadoLocal, retratoLocal, rutaReparto, tribuEn, vistaLocal,
  type JugadaLocal, type OpcionesPreguntas, type PartidaLocal, type Reparto, type Silla,
} from "./preguntas-local";
import { ESGRIMA, PREPARAR_MS, QUIEN, TRIBUS, type EsgrimaVista, type QuienVista, type TribusVista } from "./juegos-grupo";
import { AYUDAS, DOCE_TRIBUS, estaGastada, loDeCada, vaUltima } from "./tribus";
import { acertoTribu, notaDeTodas } from "./preguntas-hechos";

const PERSONAS = personasDe("es");
const DE = ["bien", "mal 1", "mal 2", "mal 3"];
const tribu = (k: string) => ({ id: k, texto: `¿Pregunta ${k}?`, correcta: `bien ${k}`, opciones: DE.map((x) => `${x} ${k}`), explica: `Porque ${k}`, ref: "Génesis 1:1" });
const deTribus = (n: number, semilla = 7): Reparto => ({ juego: "tribus", semilla, rondas: Array.from({ length: n }, (_, k) => tribu(`p${k}`)), repuesto: [0, 1, 2, 3].map((k) => tribu(`r${k}`)) });
const deEsgrima = (n: number, semilla = 7): Reparto => ({
  juego: "esgrima", semilla,
  rondas: Array.from({ length: n }, (_, k) => ({ id: `Salmos ${k + 1}:1`, modo: k % 2 ? "verso" : "cita", muestra: `muestra ${k}`, opciones: DE.map((x) => `${x} ${k}`), correcta: `bien ${k}`, enteras: DE.map((x) => `${x} ${k}`), verso: { ref: `Salmos ${k + 1}:1`, text: `el versículo ${k}` } })),
});
const gente = (...l: (string | null)[]): Silla[] => l.map((x, n) => ({ nombre: x ?? `Compu ${n}`, bot: x ? null : "normal" }));
const con = (x: Partial<OpcionesPreguntas> = {}): OpcionesPreguntas => ({ preguntas: 8, reloj: "normal", parte: "todo", biblia: false, ...x });
const ya = (p: PartidaLocal | null, que = "esa jugada vale"): PartidaLocal => (assert.ok(p, que), p);
/** La partida con la primera pregunta a la vista. */
const abierta = (r: Reparto, s: Silla[], o = con()) => avanzarLocal(empezarLocal(r, s, "normal", o), PREPARAR_MS);
const BIEN = 0, MAL = 1, T0 = PREPARAR_MS;

/** Juega hasta el final como alguien que a veces acierta. Cada `paso` ms mira la pantalla; las jugadas caen siempre a la misma hora. */
function hastaElFin(p: PartidaLocal, semilla: number, paso: number, mira?: (p: PartidaLocal, t: number) => void): PartidaLocal {
  const az = azarDeJugada(semilla, 999);
  let turno = "", cuando = 0;
  for (let t = 0; p.fase !== "fin" && t < 40 * 60_000; t += 500) {
    if (t % paso === 0) p = avanzarLocal(p, t);
    const x = avanzarLocal(p, t), aqui = `${x.ronda}${x.fase}${x.cambiada}${x.toco?.silla}${Object.keys(x.resp).length}`;
    mira?.(x, t);
    if (aqui !== turno) (turno = aqui), (cuando = t + 500 + Math.floor(az() * 12) * 500);
    if (t < cuando) continue;
    const v = vistaLocal(x, 0, t).local, ops = x.reparto.rondas[0].opciones.length, yo = v.contesta ?? v.pueden[Math.floor(az() * v.pueden.length)];
    const j: JugadaLocal | null = x.fase === "revelar" ? "seguir" : x.fase === "lectura" ? (az() < 0.7 ? "bien" : "mal") : x.opciones.biblia && x.toco ? "ver" : yo === undefined ? null : v.contesta === null ? "toca" : puedeAyudar(x, yo) ? "ayuda" : Math.floor(az() * ops);
    if (j !== null) p = jugarLocal(p, yo ?? 0, j, t) ?? p;
    turno = "";
  }
  assert.equal(p.fase, "fin", "la partida termina");
  return p;
}

// ------------------------------------------------------------ las tribus
test("las doce tribus: doce, con cuatro clases de ayuda, tres de cada una, y cada una con su lugar en el campamento", () => {
  assert.equal(new Set(DOCE_TRIBUS.map((x) => x.id)).size, 12);
  for (const c of Object.keys(AYUDAS)) assert.equal(DOCE_TRIBUS.filter((x) => x.ayuda === c).length, 3, c);
  assert.equal(new Set(DOCE_TRIBUS.map((x) => x.color)).size, 12);
  for (const x of DOCE_TRIBUS) assert.match(`${x.ref}|${x.ayudaRef}`, /^Génesis 49:[\d-]+\|(Génesis 49|Deuteronomio 33|1 Crónicas 12):[\d-]+$/, x.id);
  assert.equal(new Set(["juda", "benjamin", "neftali", "zabulon"].map((x) => DOCE_TRIBUS.find((y) => y.id === x)!.ayuda)).size, 4);
});

test("tribus: 100 puntos en el turno; si falla, la roba otra por 50, sin la respuesta que ya se falló", () => {
  const s = gente("Ana", "Beto").map((x, n) => ({ ...x, tribu: ["juda", "neftali"][n] }));
  let p = abierta(deTribus(8), s);
  assert.equal(jugarLocal(p, 1, BIEN, T0 + 100), null, "no es su turno");
  p = ya(jugarLocal(p, 0, BIEN, T0 + 1000));
  assert.deepEqual([p.fase, p.puntos], ["revelar", [100, 0]]);
  p = ya(jugarLocal(p, 0, "seguir", T0 + 2000));
  assert.equal(enTurnoLocal(p), 1);
  p = ya(jugarLocal(p, 1, MAL, T0 + 3000));
  assert.equal(p.fase, "robo");
  assert.ok(!(vistaLocal(p, null, T0 + 3000) as TribusVista).pregunta!.opciones.includes("mal 1 p1"));
  assert.equal(jugarLocal(p, 0, BIEN, T0 + 3500), null, "con varios en el aparato, antes se toca el botón");
  p = ya(jugarLocal(ya(jugarLocal(p, 0, "toca", T0 + 3500)), 0, BIEN, T0 + 4000));
  assert.deepEqual([p.puntos, p.gano], [[150, 0], { silla: 0, como: "robo" }]);
});

test("tribus: a quien se le acaba el tiempo también se la pueden robar, a la hora exacta", () => {
  const s = gente("Ana", "Beto").map((x, n) => ({ ...x, tribu: ["juda", "neftali"][n] }));
  const p = avanzarLocal(abierta(deTribus(8), s), T0 + TRIBUS.segundos * 1000);
  assert.deepEqual([p.fase, p.desde], ["robo", T0 + TRIBUS.segundos * 1000]);
});

/** Contra la computadora, con lo que ella contesta ya decidido. */
const contra = (ids: string[], contestan: (number | null)[], ronda = 0): PartidaLocal => {
  const p = abierta(deTribus(8), contraLaComputadora("tribus", ids.length, "normal", ids));
  const listas: PartidaLocal = { ...p, ronda, bots: {}, resp: {}, notas: Array.from({ length: ronda }, () => ({ turno: 0, gano: null, robo: false, ms: 0, ayuda: null })) };
  contestan.forEach((j, n) => n && (listas.resp[n] = { o: j === null ? "" : listas.reparto.rondas[ronda].opciones[j], ms: 900, pistas: 0 } as PartidaLocal["resp"][number]));
  return listas;
};
test("tribus contra la computadora: contestan todas, y cada respuesta suma solo para quien la dio", () => {
  const ids = ["juda", "neftali", "zabulon"];
  // mi turno: 100 para mí y 50 para la otra que la sabía; la que falló, nada
  let p = ya(jugarLocal(contra(ids, [null, BIEN, MAL]), 0, BIEN, T0 + 1000));
  assert.ok(contestanTodas(p));
  assert.deepEqual([p.fase, p.puntos], ["revelar", [100, 50, 0]], "no hay robo: se revela al contestar todas");
  // el turno de otra (la segunda): ella acierta y yo también. Lo mío es mío
  p = ya(jugarLocal(contra(ids, [null, BIEN, MAL], 1), 0, BIEN, T0 + 1000));
  assert.deepEqual(p.puntos, [50, 100, 0]);
  // ella acierta y yo fallo: no me quita ni me da
  p = ya(jugarLocal(contra(ids, [null, BIEN, MAL], 1), 0, MAL, T0 + 1000));
  assert.deepEqual(p.puntos, [0, 100, 0]);
  // ella falla y yo acierto: se la robé, y quien también acertó, igual
  p = ya(jugarLocal(contra(ids, [null, MAL, BIEN], 1), 0, BIEN, T0 + 1000));
  assert.deepEqual([p.puntos, p.cada!.map((c) => c.robo)], [[50, 0, 50], [true, false, true]]);
  const v = vistaLocal(p, 0, T0 + 1000) as TribusVista;
  assert.deepEqual(v.revelado!.cada!.map((c) => [c.tribu, c.bien, c.puntos]), [[0, true, 50], [1, false, 0], [2, true, 50]]);
  assert.deepEqual(v.tribus.map((x) => x.aciertos), [1, 0, 1]);
  assert.equal(hechosLocal(p, 0).robos, 1);
  assert.equal(avanzarLocal(p, T0 + 1000 + VER_TRIBUS_MS).ronda, 2, "si nadie toca «Seguir», sale la otra");
});
test("tribus contra la computadora: se dice quién ya contestó, pero no qué; y cuánto vale para mí", () => {
  const ids = ["juda", "levi"], mio = vistaLocal(contra(ids, [null, MAL]), 0, T0 + 500) as TribusVista, suyo = vistaLocal(contra(ids, [null, MAL], 1), 0, T0 + 500) as TribusVista;
  assert.deepEqual([mio.contestaron, mio.pregunta!.vale, mio.puedoResponder], [[1], 100, true]);
  assert.deepEqual([suyo.contestaron, suyo.pregunta!.vale, suyo.puedoResponder], [[1], 50, true]);
  assert.ok(!JSON.stringify({ ...mio, pregunta: null }).includes("mal 1"), "lo que contestó la otra no se ve hasta el final");
});
test("tribus contra la computadora: a quien no contesta se le acaba el tiempo y no suma", () => {
  const p = avanzarLocal(contra(["juda", "levi"], [null, BIEN]), T0 + TRIBUS.segundos * 1000);
  assert.deepEqual([p.fase, p.puntos, p.cada![0].o], ["revelar", [0, 50], null]);
});
test("lo que le deja cada pregunta a cada tribu", () => {
  const ayudas = ["doble", "entero", "quitar"] as const, op = { correcta: "a", turno: 0, usada: null, ayudas, gastadas: [false, false, false] };
  const suma = (x: Parameters<typeof loDeCada>[0], y: Partial<Parameters<typeof loDeCada>[1]> = {}) => loDeCada(x, { ...op, ...y }).map((c) => c.puntos);
  assert.deepEqual(suma(new Map([[0, "a"], [1, "a"], [2, "b"]])), [100, 50, 0]);
  assert.deepEqual(suma(new Map([[0, "b"], [1, "a"], [2, "a"]])), [0, 100, 50], "«Robo entero»: falló la del turno y ella acertó");
  assert.deepEqual(suma(new Map([[0, "b"], [1, "a"]]), { gastadas: [false, true, false] }), [0, 50, 0]);
  assert.deepEqual(suma(new Map([[0, "a"], [2, "a"]]), { usada: "doble" }), [200, 0, 50], "el doble es solo para la que lo usó");
  assert.deepEqual(suma(new Map([[0, "a"], [2, "a"]]), { usada: "cambiar" }), [75, 0, 50]);
  assert.deepEqual(suma(new Map()), [0, 0, 0]);
  const nota = notaDeTodas(loDeCada(new Map([[0, "b"], [1, "a"], [2, "a"]]), op), 0, null, () => 1200);
  assert.deepEqual([0, 1, 2].map((n) => acertoTribu(nota, n)), [false, true, true]);
});

test("ayudas: «Vale el doble» solo con la tribu de última, y paga 200", () => {
  assert.ok(vaUltima([0, 50, 100], 0) && !vaUltima([0, 50, 50], 0) && !vaUltima([0, 0, 50], 0) && !vaUltima([50, 50, 50], 0) && !vaUltima([0, 50], 0) && vaUltima([0, 100], 0));
  const s = gente("Ana", "Beto").map((x, n) => ({ ...x, tribu: ["juda", "jose"][n] }));
  let p = abierta(deTribus(8), s);
  assert.ok(!puedeAyudar(p, 0), "al empezar nadie va de última");
  let t = T0;
  for (const j of [MAL, BIEN]) p = ya(jugarLocal(ya(jugarLocal(j === MAL ? ya(jugarLocal(ya(jugarLocal(p, 0, MAL, (t += 500))), 1, "toca", (t += 500))) : p, 1, BIEN, (t += 500))), 0, "seguir", (t += 500)));
  assert.deepEqual(p.puntos, [0, 150]);
  assert.ok(puedeAyudar(p, 0));
  p = ya(jugarLocal(p, 0, "ayuda", (t += 500)));
  assert.equal((vistaLocal(p, null, t) as TribusVista).pregunta!.vale, 200);
  p = ya(jugarLocal(p, 0, BIEN, (t += 500)));
  assert.equal(p.puntos[0], 200);
  assert.equal((vistaLocal(p, null, t) as TribusVista).revelado!.gano!.puntos, 200);
  assert.ok(estaGastada("doble", p.usos[0]) && !estaGastada("quitar", 1) && estaGastada("quitar", 2));
});

test("ayudas: «Quita dos» deja la buena y otra; si falla, para robarla vuelven las quitadas", () => {
  const s = gente("Ana", "Beto").map((x, n) => ({ ...x, tribu: ["levi", "juda"][n] }));
  let p = ya(jugarLocal(abierta(deTribus(8), s), 0, "ayuda", T0 + 1000));
  const quedan = (vistaLocal(p, null, T0 + 1000) as TribusVista).pregunta!.opciones;
  assert.equal(quedan.length, 2);
  assert.ok(quedan.includes("bien p0"));
  assert.equal(jugarLocal(p, 0, "ayuda", T0 + 1100), null, "una sola vez por pregunta");
  const q = p.reparto.rondas[0].opciones;
  assert.equal(jugarLocal(p, 0, q.findIndex((o) => !quedan.includes(o)), T0 + 1200), null, "la quitada no se puede elegir");
  p = ya(jugarLocal(p, 0, q.indexOf(quedan.find((o) => o !== "bien p0")!), T0 + 1500));
  assert.equal((vistaLocal(p, null, T0 + 1500) as TribusVista).pregunta!.opciones.length, 3);
});
test("ayudas: «Quita dos» sirve dos veces; las otras, una", () => {
  const s = gente("Ana", "Beto").map((x, n) => ({ ...x, tribu: ["levi", "juda"][n] }));
  let p = abierta(deTribus(8), s), t = T0;
  for (const puede of [true, true, false]) {
    assert.equal(puedeAyudar(p, 0), puede);
    if (puede) p = ya(jugarLocal(p, 0, "ayuda", (t += 500)));
    p = ya(jugarLocal(ya(jugarLocal(p, 0, BIEN, (t += 500))), 0, "seguir", (t += 500)));
    p = ya(jugarLocal(ya(jugarLocal(p, 1, BIEN, (t += 500))), 0, "seguir", (t += 500)));
  }
});

test("ayudas: «Otra pregunta» la cambia por una del repuesto, con el reloj desde el comienzo, y vale 75", () => {
  const s = gente("Ana", "Beto").map((x, n) => ({ ...x, tribu: ["zabulon", "dan"][n] }));
  let p = ya(jugarLocal(abierta(deTribus(8), s), 0, "ayuda", T0 + 9000));
  const v = vistaLocal(p, null, T0 + 9000) as TribusVista;
  assert.deepEqual([v.pregunta!.texto, v.pregunta!.vale, v.restanteMs], ["¿Pregunta r0?", 75, TRIBUS.segundos * 1000]);
  p = ya(jugarLocal(p, 0, BIEN, T0 + 10_000));
  assert.equal(p.puntos[0], 75);
  p = ya(jugarLocal(ya(jugarLocal(p, 0, "seguir", T0 + 11_000)), 1, "ayuda", T0 + 12_000));
  assert.equal((vistaLocal(p, null, T0 + 12_000) as TribusVista).pregunta!.texto, "¿Pregunta r1?", "a la otra tribu le sale otra");
});

test("ayudas: «Robo entero» entra sola con el primer robo que acierta, y el segundo vuelve a valer 50", () => {
  const s = gente("Ana", "Beto").map((x, n) => ({ ...x, tribu: ["juda", "benjamin"][n] }));
  let p = abierta(deTribus(8), s), t = T0;
  assert.ok(!puedeAyudar(p, 1));
  for (const suma of [100, 150]) {
    p = ya(jugarLocal(p, 0, MAL, (t += 500)));
    p = ya(jugarLocal(ya(jugarLocal(p, 1, "toca", (t += 500))), 1, BIEN, (t += 500)));
    assert.equal(p.puntos[1], suma);
    p = ya(jugarLocal(p, 0, "seguir", (t += 500)));
    p = ya(jugarLocal(ya(jugarLocal(p, 1, "pasar", (t += 500))), 0, "pasar", (t += 500)));
    assert.equal(p.fase, "revelar");
    p = ya(jugarLocal(p, 0, "seguir", (t += 500)));
  }
});

// ------------------------------------------------------------ la esgrima
test("esgrima contra la computadora: tres puntos al primero, uno a los demás, y cuando alguien la halla queda poco tiempo", () => {
  const p = abierta(deEsgrima(8), contraLaComputadora("esgrima", 2, "facil")), antes = ya(jugarLocal(p, 0, BIEN, T0 + 500));
  assert.equal(antes.hasta, T0 + 500 + ESGRIMA.ventanaMs);
  const fin = avanzarLocal(antes, T0 + 500 + ESGRIMA.ventanaMs);
  assert.equal(fin.fase, "revelar");
  assert.equal(fin.puntos[0], ESGRIMA.primero);
  assert.ok([0, ESGRIMA.acierto].includes(fin.puntos[1]));
  assert.equal(avanzarLocal(fin, fin.t + VER_MS).ronda, 1, "contra la computadora sigue sola");
});

test("esgrima entre varios: cada quien con su botón, uno a la vez; quien falla queda fuera y el reloj espera", () => {
  let p = abierta(deEsgrima(8), gente("Ana", "Beto", "Caro"));
  assert.ok(!puedeLocal(p, 0), "antes de contestar se toca el botón");
  assert.deepEqual(vistaLocal(p, null, T0).local.pueden, [0, 1, 2]);
  p = ya(jugarLocal(p, 1, "toca", T0 + 4000));
  assert.equal(jugarLocal(p, 0, "toca", T0 + 4100), null, "ya contesta otra persona");
  assert.equal(vistaLocal(p, null, T0 + 4100).local.contesta, 1);
  p = ya(jugarLocal(p, 1, MAL, T0 + 7000));
  const v = vistaLocal(p, null, T0 + 7000);
  assert.deepEqual([v.local.pueden, v.local.fuera, v.local.falladas], [[0, 2], [1], ["mal 1 0"]]);
  assert.equal(p.hasta, T0 + ESGRIMA.segundos * 1000 + 3000, "lo que tardó en contestar no se lo quita a los demás");
  p = ya(jugarLocal(p, 2, "toca", T0 + 8000));
  p = avanzarLocal(p, T0 + 8000 + TOCO_MS);
  assert.deepEqual([p.fase, vistaLocal(p, null, p.t).local.pueden], ["pregunta", [0]], "si no contesta a tiempo, queda fuera");
  p = ya(jugarLocal(ya(jugarLocal(p, 0, "toca", p.t + 500)), 0, BIEN, p.t + 900));
  assert.deepEqual([p.fase, p.puntos], ["revelar", [3, 0, 0]]);
  assert.equal(avanzarLocal(p, p.t + 10 * 60_000).fase, "revelar", "entre varios, la respuesta se queda hasta que digan «Seguir»");
});

test("con la Biblia en la mano: toca, lee en voz alta, y los demás dicen si lo leyó bien", () => {
  const o = con({ biblia: true });
  let p = abierta(deEsgrima(8), gente("Ana", "Beto"), o);
  const v0 = vistaLocal(p, null, T0) as EsgrimaVista & { local: { verso?: unknown } };
  assert.deepEqual([v0.pregunta!.opciones, v0.local.verso, v0.restanteMs], [[], null, BIBLIA_MS]);
  assert.ok(!JSON.stringify(v0).includes("el versículo 0"), "el versículo no se ve antes de tiempo");
  assert.equal(jugarLocal(p, 0, BIEN, T0 + 100), null, "no hay opciones que escoger");
  assert.equal(jugarLocal(p, 0, "ver", T0 + 100), null, "primero alguien toca su botón");
  p = ya(jugarLocal(p, 1, "toca", T0 + 30_000));
  p = avanzarLocal(p, T0 + 5 * 60_000);
  assert.equal(p.toco!.silla, 1, "leer en voz alta no tiene prisa");
  p = ya(jugarLocal(p, 0, "ver", T0 + 5 * 60_000));
  assert.deepEqual(vistaLocal(p, null, p.t).local.verso, { ref: "Salmos 1:1", text: "el versículo 0" });
  p = ya(jugarLocal(p, 0, "mal", p.t + 1000));
  assert.deepEqual([p.fase, vistaLocal(p, null, p.t).local.pueden, vistaLocal(p, null, p.t).local.verso], ["pregunta", [0], null]);
  p = ya(jugarLocal(ya(jugarLocal(ya(jugarLocal(p, 0, "toca", p.t + 1000)), 1, "ver", p.t + 2000)), 1, "bien", p.t + 3000));
  assert.deepEqual([p.fase, p.puntos], ["revelar", [1, 0]]);
  // quien tocó sin querer suelta el turno y sigue jugando: solo queda fuera quien leyó otro versículo
  p = abierta(deEsgrima(8), gente("Ana", "Beto"), con({ biblia: true }));
  p = ya(jugarLocal(ya(jugarLocal(p, 0, "toca", T0 + 1000)), 0, "mal", T0 + 2000));
  assert.deepEqual([p.toco, vistaLocal(p, null, p.t).local.pueden, p.hasta], [null, [0, 1], T0 + BIBLIA_MS + 1000]);
  p = abierta(deEsgrima(8), gente("Ana", "Beto"), con({ biblia: true, reloj: "sin" }));
  assert.equal(avanzarLocal(p, 60 * 60_000).fase, "pregunta", "sin reloj, nada se acaba solo");
  assert.equal(ya(jugarLocal(p, 0, "pasar", T0 + 1000)).fase, "revelar", "si nadie la halla, se pasa");
});

// ------------------------------------------------------------ «¿Quién soy?»
test("¿Quién soy? entre varios: las pistas salen solas, se paran mientras alguien contesta, y vale menos con cada una", () => {
  const r = repartoQuien(PERSONAS, 5, 6), s = gente("Ana", "Beto");
  assert.equal(new Set(r.rondas.map((x) => x.id)).size, 6);
  let p = abierta(r, s), v = vistaLocal(p, null, T0) as QuienVista & { local: { refs?: string[] } };
  assert.deepEqual([v.pistas.length, v.local.refs!.length, v.opciones.length], [1, 1, QUIEN.opciones]);
  assert.equal(retratoLocal(p), r.rondas[0].id);
  const t = T0 + QUIEN.pistaMs * 2;
  assert.equal(pistasLocal(p, t), 3);
  p = ya(jugarLocal(p, 1, "toca", t));
  assert.equal(pistasLocal(p, t + 9000), 3);
  p = ya(responderLocal(p, 1, r.rondas[0].correcta, t + 9000));
  v = vistaLocal(p, null, p.t) as typeof v;
  assert.deepEqual([p.puntos, v.revelado!.nombre, v.pistas.length], [[0, QUIEN.puntos[2]], r.rondas[0].correcta, QUIEN.pistas]);
  // las que ya se vieron van al final
  const vistas = r.rondas.map((x) => x.id);
  assert.ok(repartoQuien(PERSONAS, 5, 6, vistas).rondas.every((x) => !vistas.includes(x.id)));
});

// ------------------------------------------------------------ partidas enteras
const ENTERAS: [string, () => PartidaLocal][] = [
  ["tribus contra la computadora", () => empezarLocal(deTribus(12), contraLaComputadora("tribus", 4, "normal", ["benjamin", "juda", "levi", "zabulon"]), "normal", con({ preguntas: 12 }))],
  ["tribus entre varios y la computadora", () => empezarLocal(deTribus(9), gente("Ana", "Beto", null).map((x, n) => ({ ...x, tribu: ["isacar", "gad", "jose"][n] })), "normal", con({ reloj: "calma" }))],
  ["esgrima contra la computadora", () => empezarLocal(deEsgrima(8), contraLaComputadora("esgrima", 4, "dificil"), "dificil", con())],
  ["esgrima entre varios, sin reloj", () => empezarLocal(deEsgrima(8), gente("Ana", "Beto", "Caro"), "normal", con({ reloj: "sin" }))],
  ["esgrima con la Biblia en la mano", () => empezarLocal(deEsgrima(8), gente("Ana", "Beto", "Caro"), "normal", con({ biblia: true }))],
  ["¿Quién soy? entre varios", () => empezarLocal(repartoQuien(PERSONAS, 9, 6), gente("Ana", "Beto", "Caro"), "normal", con())],
];
/** La respuesta no está en lo que se ve, salvo como una opción más. */
function noDice(p: PartidaLocal, t: number) {
  const v = vistaLocal(p, 0, t), r = p.reparto;
  if (v.revelado) return;
  const q = r.juego === "tribus" && p.cambiada !== null ? r.repuesto[p.cambiada] : r.rondas[p.ronda], todo = JSON.stringify({ ...v, pregunta: null, opciones: null, miRespuesta: null, respondioMiTribu: null, local: { ...v.local, falladas: null } });
  assert.ok(!todo.includes(JSON.stringify(q.correcta)) && !/"correcta"|"explica"/.test(JSON.stringify(v)), "la respuesta no viaja antes de tiempo");
  if (p.fase === "preparar") assert.ok(!("pregunta" in v) || v.pregunta === null);
}

for (const [nombre, nueva] of ENTERAS)
  test(`una partida entera: ${nombre}`, () => {
    for (const s of [1, 2, 3]) {
      const a = hastaElFin(nueva(), s, 500, noDice);
      // mirándola cada medio segundo o una vez por minuto, es la misma partida
      assert.deepEqual(hastaElFin(nueva(), s, 60_000), a);
      // y repitiendo solo las jugadas con su hora, también
      let b = nueva();
      for (const [n, j, t] of a.jugadas) b = ya(jugarLocal(b, n, j, t));
      assert.deepEqual(avanzarLocal(b, a.t), a);
      const r = resultadoLocal(a);
      assert.equal(r.filas.length, a.sillas.length);
      assert.ok(r.filas.every((f, k) => !k || r.filas[k - 1].puntos >= f.puntos));
    }
  });

test("guardar a la mitad y seguir después: la partida es JSON y el reloj parado no corre", () => {
  const nueva = ENTERAS[0][1], a = hastaElFin(nueva(), 4, 500);
  let b = nueva();
  const mitad = a.jugadas.length >> 1;
  a.jugadas.forEach(([n, j, t], k) => {
    if (k === mitad) b = JSON.parse(JSON.stringify(b));
    b = ya(jugarLocal(b, n, j, t));
  });
  assert.deepEqual(avanzarLocal(b, a.t), a);
  let r = andar({ va: 0, desde: null }, 1000);
  r = parar(r, 5000);
  assert.equal(horaDe(r, 900_000), 4000);
  r = andar(r, 900_000);
  assert.equal(horaDe(r, 901_000), 5000);
});

test("solo suma contra la computadora, y al repetirla da los mismos hechos", () => {
  for (const k of [0, 2]) {
    const a = hastaElFin(ENTERAS[k][1](), 6, 500), m = paraMandar(a)!;
    assert.equal(m.jugadas, a.jugadas);
    assert.deepEqual(rejuegaDePreguntas(a.reparto.juego, JSON.parse(JSON.stringify(m)))!.h, hechosLocal(a, 0));
    assert.equal(rejuegaDePreguntas(a.reparto.juego, { ...m, jugadas: [[1, 0, 9000], ...m.jugadas] }), null, "no se juega por la computadora");
    assert.equal(rejuegaDePreguntas(a.reparto.juego, { ...m, jugadas: [] }), null, "sin jugar no hay nada que sumar");
  }
  for (const k of [1, 3, 4, 5]) assert.equal(paraMandar(hastaElFin(ENTERAS[k][1](), 6, 500)), null, ENTERAS[k][0]);
});

test("lo que se elige: lo que no vale queda como viene, y con tres tribus todas contestan las mismas", () => {
  assert.deepEqual(opcionesPreguntas("tribus", { preguntas: "20", reloj: "calma", parte: "poesia", biblia: "1" }), { preguntas: 20, reloj: "calma", parte: "todo", biblia: false });
  assert.deepEqual(opcionesPreguntas("esgrima", { preguntas: 13, parte: "poesia", biblia: "1" }), { preguntas: 12, reloj: "normal", parte: "poesia", biblia: true });
  assert.deepEqual(CUANTAS.tribus.map((n) => cuantasPreguntas("tribus", n, 3)), [9, 12, 21]);
  assert.deepEqual([20, 7].map((n) => opcionesPreguntas("esgrima", { preguntas: n, parte: "profetas" }).preguntas), [20, 12]);
  for (const j of ["tribus", "esgrima"] as const) assert.ok(partesDe(j).length >= 7 && partesDe(j).every((x) => x.nombre === PARTES_BIBLIA[x.id].nombre));
  assert.equal(rutaReparto("esgrima", { ...con(), semilla: 5, nivel: "facil", sillas: 2, vistas: ["Juan 3:16", "a"] }), "/api/juegos-preguntas/esgrima?semilla=5&nivel=facil&sillas=2&preguntas=8&parte=todo&vistas=Juan+3%3A16%7Ca");
});

test("cuando solo falta la computadora se sabe, para que el reloj corra y nadie se quede mirando", () => {
  const p = abierta(deTribus(8), contraLaComputadora("tribus", 2, "facil", ["juda", "levi"]));
  assert.equal(esperaBots(p), false, "es el turno de la persona");
  const puesta = ya(jugarLocal(p, 0, MAL, T0 + 1));
  assert.deepEqual([puesta.fase, esperaBots(puesta)], ["pregunta", true]);
  const e = abierta(deEsgrima(8), contraLaComputadora("esgrima", 3, "facil"));
  assert.deepEqual([esperaBots(e), esperaBots(ya(jugarLocal(e, 0, MAL, T0 + 1)))], [false, true]);
});

test("sin reloj no se ve ninguno, y con calma todo dura el doble", () => {
  const s = contraLaComputadora("tribus", 2, "facil", ["juda", "levi"]);
  const sin = abierta(deTribus(8), s, con({ reloj: "sin" })), calma = abierta(deTribus(8), s, con({ reloj: "calma" }));
  assert.deepEqual([vistaLocal(sin, 0, T0).local.conReloj, quedaLocal(sin, T0)], [false, 0]);
  assert.equal(quedaLocal(calma, T0), calma.hasta! - T0);
  assert.equal(calma.hasta! - calma.desde, TRIBUS.segundos * 2000);
  assert.equal(tribuEn(sin, 1).id, "levi");
  const quien = abierta(repartoQuien(PERSONAS, 5, 6), gente("Ana", "Beto"), con({ reloj: "calma" }));
  assert.equal(vistaLocal(quien, null, T0).local.segundos, (QUIEN.pistaMs * 2) / 1000, "la mecha de cada pista dura lo que dura la pista");
});
