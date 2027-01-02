/** «El racimo de Escol», «El salterio», «En seco», «Los viajes de Pablo», «Rumbo a la tierra prometida», «Atrapa el fuego» y «Los carros de Salomón»: cada capítulo se gana, cada estrella se alcanza y la partida repetida da lo mismo. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { azarConSemilla, type NivelBot } from "./mesa";
import type { Hechos } from "./mesa/avance";
import { CUADROS, Grabadora, partidaDe, rejuegaDeAccion, type Estado, type Inicio } from "./arcade/base";
import { BOLA, CANAAN, GOLPES, HOYOS, RETOS, camino, dentro, golpeDe, mojado, terreno, type EstadoCanaan } from "./arcade/canaan";
import { CAMINOS_DE_ACCION } from "./arcade/caminos-accion";
import { ANCHO, CARROS, DURA, HUELLA, LARGO, PISTAS, RETOS as CARRERAS, circuito, dif, lugar, orden, type EstadoCarros } from "./arcade/carros";
import { ESCOL, LADOS, PARRAS, VID, juntas, quedan, type EstadoEscol } from "./arcade/escol";
import { FUEGO, LUGARES, NOCHE, type EstadoFuego } from "./arcade/fuego";
import { HIMNOS, leeNotas } from "./arcade/himnos";
import { MAR, MARROJO, TRAMOS, type EstadoMar } from "./arcade/marrojo";
import { SALTERIO, partitura } from "./arcade/salterio";
import { VIAJE, ZARPA, type EstadoViaje } from "./arcade/viajes";
import { SITIOS, TRAMOS as TRAMOS_DE_MAR, VIAJES } from "./arcade/viajes-puertos";
import { rejuega } from "./mesa/hechos";
import { carrera, piloto, type Quien } from "../scripts/juegos/mide-carros";
import { TIMONELES, mano } from "../scripts/juegos/mide-viajes";

type Jugada = { e: Estado; cinta: string; h: Hechos };
/** Cada capítulo: la partida se repite igual, sin el final no cuenta, y entre varias semillas se logran las tres estrellas. */
function recorre(id: string, juega: (o: Inicio) => Jugada, veces = 6) {
  const { historia, hechos } = CAMINOS_DE_ACCION[id];
  for (const [i, c] of historia!.capitulos.entries()) {
    const falta = new Set(["gano", ...c.metas.map(([m]) => m)]);
    for (let k = 0; k < veces && falta.size; k++) {
      const o: Inicio = { semilla: 500 + k * 7, nivel: c.nivel, opciones: c.opciones! }, { e, cinta, h } = juega(o);
      assert.notEqual(e.fin, null, `${id} ${i + 1} termina`);
      if (!k) {
        assert.deepEqual(rejuegaDeAccion(id, partidaDe(o, cinta))?.h, h, `${id} ${i + 1} repetida da lo mismo`);
        assert.equal(rejuegaDeAccion(id, partidaDe(o, cinta.slice(0, Math.floor(cinta.length / 3)))), null, `${id} ${i + 1} sin el final no cuenta`);
      }
      if (h.gano !== 1) continue;
      falta.delete("gano");
      for (const [m, n] of c.metas) if (hechos[m].tipo === "menor" ? h[m] !== undefined && h[m] <= n : (h[m] ?? 0) >= n) falta.delete(m);
    }
    assert.deepEqual([...falta], [], `${id}, «${c.titulo}»: no se alcanza`);
  }
}
const cierra = <E extends Estado>(motor: { cuadro(e: E, m: number): void; hechos(e: E): Hechos }, e: E, mano: (e: E) => number, tope = 3600 * 12): Jugada => {
  const g = new Grabadora();
  while (e.fin === null && e.n < tope) {
    const m = mano(e);
    g.anota(m);
    motor.cuadro(e, m);
    e.sucesos.length = 0;
  }
  return { e, cinta: g.cinta(), h: motor.hechos(e) };
};

function juegaEscol(o: Inicio): Jugada {
  const az = azarConSemilla(o.semilla + 5);
  let espera = 30;
  const mejor = (e: EstadoEscol, m0 = 0) => {
    let b = { m: LADOS / 2 + 1, v: -1e9 };
    for (let a = 0; a <= LADOS; a += 14) {
      const c: EstadoEscol = { ...e, red: e.red.map((r) => [...r]), caen: [], canasta: { ...e.canasta }, sucesos: [], cuenta: {}, tiro: null, azar: () => 0.5 }, antes = quedan(c), p = c.puntos, n = c.red.flat().filter((k) => k >= 0).length;
      if (m0) ESCOL.cuadro(c, m0);
      ESCOL.cuadro(c, a + 1);
      const f = c.tiro?.k ?? 0;
      let fila = 0;
      for (let k = 0; c.tiro && k < 400; k++) {
        ESCOL.cuadro(c, 0);
        for (const s of c.sucesos.splice(0)) if (s.t === "pega") fila = s.n!;
      }
      let junta = 0;
      c.red[fila]?.forEach((x, i) => x === f && (junta = Math.max(junta, juntas(c, fila, i).filter(([q, w]) => c.red[q]?.[w] === f).length)));
      const v = (antes - quedan(c)) * 60 + (c.puntos - p) * 0.05 + (n - c.red.flat().filter((x) => x >= 0).length) * 1.4 + junta * 1.2 - fila * 0.35 - (c.fin === 0 ? 1000 : 0);
      if (v > b.v) b = { m: a + 1, v };
    }
    return b;
  };
  return cierra(ESCOL, ESCOL.empezar(o), (e) => {
    if (e.fase !== "juego" || e.tiro || --espera > 0) return 0;
    const { m, v } = mejor(e);
    // con la jarra llena, una vez miel y otra podadera
    if (e.jarra >= 30 && e.mano < 6) {
      const que = (e.cuenta.miel ?? 0) <= (e.cuenta.podas ?? 0) ? -2 : -3;
      if (mejor(e, que).v > v - 6) return (espera = 10), que;
    }
    espera = 45;
    return Math.max(1, Math.min(LADOS + 1, Math.round(m + (az() + az() - 1) * 10)));
  });
}
function juegaSalterio(o: Inicio, error = 1.5, van = 0): Jugada {
  const e = SALTERIO.empezar(o), az = azarConSemilla(o.semilla + 9), baja = new Map<number, number>();
  for (const c of e.p.cuentas) {
    if (az() < van) continue;
    const n = Math.max(1, Math.round(c.n + 2 + ((az() + az() + az()) / 1.5 - 1) * error * 1.7));
    for (let k = n; k < (c.dura ? c.n + c.dura + 3 : n + 5); k++) baja.set(k, (baja.get(k) ?? 0) | (1 << c.c));
  }
  return cierra(SALTERIO, e, (x) => baja.get(x.n + 1) ?? 0);
}
function juegaMar(o: Inicio, torpe = 0.4): Jugada {
  const az = azarConSemilla(o.semilla + 3);
  let m = 101, falta = 0;
  return cierra(MARROJO, MARROJO.empezar(o), (e: EstadoMar) => {
    if (--falta > 0) return m;
    falta = 6 + Math.floor(az() * 8);
    let b = 0, bv = -1e9;
    for (let x = -MAR.medio; x <= MAR.medio + 0.01; x += 0.35) {
      let v = -Math.abs(x - e.x) * 0.35 - Math.abs(x) * 0.05;
      for (let i = e.i; i < e.cosas.length && e.cosas[i].z < e.z + 13; i++) {
        const c = e.cosas[i], dz = c.z - e.z, dx = Math.abs(c.x - x), q = 1 / (1 + dz * 0.22);
        if (c.ya || dz < 0) continue;
        if (c.t === "r") v -= !e.columna && dx < c.r + 0.45 ? 30 * q : 0;
        else if (c.t === "h" || c.t === "c" || c.t === "o") v -= dx < c.r + 0.2 ? 6 * q : 0;
        else if (dx < 0.88) v += (c.t === "b" ? 2 : c.t === "p" ? 9 : 8) * q;
      }
      if (v > bv) (bv = v), (b = x);
    }
    return (m = Math.max(1, Math.min(201, Math.round(((b + (az() + az() - 1) * torpe) / MAR.medio) * 100 + 101))));
  });
}

/** Va hacia donde cae más fuego y huye del agua; con la llama llena, aviva. */
function juegaFuego(o: Inicio, torpe = 0.3): Jugada {
  const az = azarConSemilla(o.semilla + 3);
  let m = 101, falta = 0;
  return cierra(FUEGO, FUEGO.empezar(o), (e: EstadoFuego) => {
    const aviva = e.fervor >= 100 && !e.aviva ? 300 : 0;
    if (--falta > 0) return m + aviva;
    falta = 5;
    let b = e.x, bv = -1e9;
    for (let x = -NOCHE.medio; x <= NOCHE.medio + 0.01; x += 0.2) {
      let v = -Math.abs(x - e.x) * 0.5;
      for (const c of e.cosas) {
        const t = (c.y - NOCHE.mano) / c.v, dx = Math.abs(c.x - x);
        if (t < -4 || t > 75) continue;
        if (c.k === 3) v -= !e.aviva && !e.humea && dx < 0.85 && t < 26 ? 40 * (1 - t / 40) * (dx < 0.6 ? 1 : 0.5) : 0;
        else if (dx <= 0.8 && Math.abs(c.x - e.x) / 0.19 - t <= 3) v += ((c.k === 2 ? (e.luz < 75 ? 16 : 6) : c.k ? 6 : 4) * (1 - dx * 0.35)) / (1 + t * 0.06);
      }
      for (const r of e.rafagas) if (r.n > -40 && Math.abs(r.x - x) < NOCHE.rafaga + 0.25 && !e.aviva) v -= 60;
      if (v > bv) (bv = v), (b = x);
    }
    m = Math.max(1, Math.min(201, Math.round(((b + (az() + az() - 1) * torpe) / NOCHE.medio) * 100 + 101)));
    return m + aviva;
  });
}

/**
 * Golpes que de verdad llegan a la copa, por nivel y por hoyo: [en qué cuadro del hoyo se tira, mano]. Los encontró
 * scripts/juegos/busca-golf.ts; si un hoyo cambia, se buscan otra vez.
 */
const TIROS: Record<string, Record<number, [number, number][]>> = {
  facil: { 1: [[1, 45948]], 2: [[1, 39806], [149, 4840]], 3: [[1, 12352], [175, 28]], 4: [[1, 43070], [176, 22714]] },
  normal: {
    1: [[1, 45948]], 2: [[1, 45374], [153, 38]], 3: [[1, 12352], [175, 30]], 4: [[1, 43072], [251, 24250]], 5: [[1, 832], [180, 28094]],
    6: [[1, 824], [163, 830]], 7: [[1, 44984], [143, 2560]], 8: [[1, 45950]], 9: [[1, 33856], [398, 27520], [563, 3892]],
  },
};
/** `espera` son los cuadros que se queda pensando antes del primer golpe. */
function juegaCanaan(o: Inicio, espera = 0): Jugada {
  return cierra(CANAAN, CANAAN.empezar(o), (e: EstadoCanaan) => {
    if (e.fase === "tarjeta") return 1;
    if (e.fase !== "apunta" || e.n < espera) return 0;
    const [cuando, mano] = TIROS[o.nivel][e.hoyos[e.k] + 1][e.golpes];
    return e.t >= cuando ? mano : 0;
  }, 1e7);
}

test("El racimo de Escol: cada parra se cosecha y sus estrellas se alcanzan", () => {
  assert.equal(CAMINOS_DE_ACCION.escol.historia!.capitulos.length, PARRAS.length);
  recorre("escol", juegaEscol);
  // una mano rara no lo tumba, y dejar caer la parra se pierde
  const e = ESCOL.empezar({ semilla: 3, nivel: "dificil", opciones: { parra: "1" } });
  for (const m of [-9, 0, 1e9, -1, -2, -3, 0.5, NaN]) ESCOL.cuadro(e, m);
  const { h } = cierra(ESCOL, ESCOL.empezar({ semilla: 3, nivel: "dificil", opciones: { parra: "1" } }), (x) => (x.n % 50 ? 0 : 2));
  assert.ok((h.gano ?? 0) < 1);
  assert.ok(VID.pierde > 8);
});

test("El salterio: los himnos cuadran con sus acordes y sus estrellas se alcanzan", () => {
  for (const h of HIMNOS) {
    const notas = leeNotas(h.notas, h.tono);
    assert.ok(notas.length > 20, h.id);
    for (const nivel of ["facil", "normal", "dificil"] as NivelBot[]) {
      const p = partitura(h, nivel), l = p.cuentas;
      assert.ok(l.length > 18 && l.length + p.solas.length >= notas.filter((n) => n.m).length, `${h.id} ${nivel}`);
      assert.ok(l.every((c, i) => !i || c.n >= l[i - 1].n), `${h.id} ${nivel} va en orden`);
      // en la misma cuerda siempre queda tiempo de levantar el dedo
      for (let c = 0; c < 4; c++) l.filter((x) => x.c === c).reduce((a, b) => (assert.ok(b.n - a.n - a.dura >= 8, `${h.id} ${nivel}: dos notas pegadas en la cuerda ${c}`), b));
    }
  }
  recorre("salterio", juegaSalterio);
  // quien toca más o menos también da alivio en fácil
  assert.equal(juegaSalterio({ semilla: 8, nivel: "facil", opciones: { himno: "cristo" } }, 6, 0.15).h.gano, 1);
});

test("En seco: cada tramo se cruza, sus estrellas se alcanzan y chocar siempre tiene su precio", () => {
  assert.equal(CAMINOS_DE_ACCION.marrojo.historia!.capitulos.length, TRAMOS.length);
  recorre("marrojo", juegaMar);
  // quien guía sin mirar pierde en difícil; en fácil, llega
  const recto = (nivel: NivelBot, semilla: number) => {
    const e = MARROJO.empezar({ semilla, nivel, opciones: { tramo: "7" } });
    return cierra(MARROJO, e, (x) => (x.n % 90 < 45 ? 40 : 160)).h.gano;
  };
  assert.ok([1, 2, 3, 4].some((s) => recto("dificil", s) !== 1));
  // las cosas del camino van en orden y dentro de él
  for (let s = 0; s < 20; s++) {
    const { cosas, largo } = MARROJO.empezar({ semilla: s, nivel: "dificil", opciones: { tramo: String(1 + (s % 7)) } });
    assert.ok(cosas.every((c, i) => (!i || c.z >= cosas[i - 1].z) && Math.abs(c.x) <= MAR.medio && c.z > 15 && c.z < largo + 6), `semilla ${s}`);
  }
});

// ---------------------------------------------------------------- «Los viajes de Pablo»
const juegaViaje = (t: number) => (o: Inicio): Jugada => cierra(VIAJE, VIAJE.empezar(o) as EstadoViaje, mano(TIMONELES[t][1], o.semilla));
test("los viajes de Pablo: cada capítulo es un viaje, y cada lugar tiene su nombre y su cita", () => {
  assert.equal(CAMINOS_DE_ACCION.viajes.historia!.capitulos.length, VIAJES.length - 1);
  for (const { tramos } of VIAJES) for (const x of tramos) for (const id of [TRAMOS_DE_MAR[x].de, ...TRAMOS_DE_MAR[x].pueblos.map(([p]) => p)]) assert.ok(SITIOS[id]?.nombre && SITIOS[id].ref, `${x}: ${id}`);
  for (const { a, pueblos } of Object.values(TRAMOS_DE_MAR)) assert.equal(pueblos[0][0], a, "se llega primero al puerto");
  for (const [id, { dicho }] of Object.entries(SITIOS)) if (Object.values(TRAMOS_DE_MAR).some((x) => x.pueblos.some(([p]) => p === id))) assert.ok(dicho, `${id}: qué pasó allí`);
  recorre("viajes", juegaViaje(0), 3);
});
test("los viajes de Pablo no son difíciles: el timonel más torpe llega siempre a Roma", () => {
  for (const c of CAMINOS_DE_ACCION.viajes.historia!.capitulos) for (const semilla of [11, 4242]) assert.equal(juegaViaje(2)({ semilla, nivel: c.nivel, opciones: c.opciones! }).h.gano, 1, `${c.titulo}, ${semilla}`);
});
test("los viajes de Pablo: nadie se pierde; en Fácil llega hasta quien no toca nada, y sin tablas la tripulación ciñe la nave una vez por tramo", () => {
  const e = VIAJE.empezar({ semilla: 9, nivel: "facil", opciones: { viaje: "8" } }) as EstadoViaje;
  for (; e.fin === null && e.n < 54000; e.sucesos.length = 0) VIAJE.cuadro(e, e.muelle === null ? 0 : ZARPA);
  assert.equal(e.fin, 1);
  const golpes = (nivel: NivelBot) => {
    const x = VIAJE.empezar({ semilla: 9, nivel, opciones: { viaje: "1" } }) as EstadoViaje;
    let n = 0;
    for (const c of (x.cosas.length = 0, [...Array(12).keys()])) x.cosas.push({ i: c, t: "r", k: 0, u: 0, s: 30 + c * 30, r: 2, u0: 0, a: 0, f: 0, ya: 0 });
    for (; x.fin === null && x.n < 9000; x.sucesos.length = 0) VIAJE.cuadro(x, 101), (n += x.sucesos.filter((s) => s.t === "golpe").length);
    return [n, x.fin];
  };
  assert.deepEqual(golpes("normal"), [7, 0]);
  assert.deepEqual(golpes("dificil"), [5, 0]);
});
test("una partida del mapa de antes, sin su cinta, no se cuenta ni rompe nada", () => {
  assert.equal(rejuega("viajes", { nivel: "facil", semilla: 5, sillas: 1, opciones: { tramo: "1" }, jugadas: [] }), null);
});

test("Rumbo a la tierra prometida: los nueve hoyos están bien puestos", () => {
  assert.equal(HOYOS.reduce((s, h) => s + h.par, 0), 28);
  HOYOS.forEach((h, i) => {
    const t = terreno(i), rio = t.agua.some((a) => a.corre), firme = ([x, z]: readonly [number, number], cabe: number) => dentro(t.borde, x, z) && !t.islas.some((q) => dentro(q.p, x, z)) && (h.postes ?? []).every((p) => Math.hypot(p.x - x, p.z - z) > p.r + cabe);
    for (const [que, p] of [["la salida", h.sale], ["la copa", h.copa]] as const) assert.ok(firme(p, BOLA) && !mojado(t, p[0], p[1], 5), `${h.nombre}: ${que}`);
    // a las provisiones se llega: ni en el agua (el Jordán se cruza en seco) ni debajo de un obstáculo
    for (const p of h.provisiones) assert.ok(firme(p, 0) && !mojado(t, p[0], p[1], rio ? 0 : 5), `${h.nombre}: la provisión de ${p}`);
  });
});

test("Rumbo a la tierra prometida: cada capítulo se gana y sus estrellas se alcanzan", () => {
  assert.equal(CAMINOS_DE_ACCION.canaan.historia!.capitulos.length, RETOS.length);
  recorre("canaan", juegaCanaan, 1);
  // el camino entero, por cuenta propia
  const { e, h } = juegaCanaan({ semilla: 1, nivel: "normal", opciones: { gente: "1" } });
  assert.deepEqual([h.gano, h.hoyos, h.golpes, h.bajoPar, h.agua], [1, 9, 17, 8, 0]);
  assert.equal(h.marca, e.puntos);
  // y el paseo corto
  assert.equal(juegaCanaan({ semilla: 1, nivel: "normal", opciones: { gente: "1c" } }).h.hoyos, 5);
});

test("Rumbo a la tierra prometida: con amigos solo cuenta quien abrió la partida, y una partida larga también vale", () => {
  const solo = juegaCanaan({ semilla: 1, nivel: "normal", opciones: { gente: "1" } }).h, o: Inicio = { semilla: 1, nivel: "normal", opciones: { gente: "4" } };
  // piensan cuarenta minutos antes del primer golpe
  const { e, cinta, h } = juegaCanaan(o, CUADROS * 60 * 40), golf = e as EstadoCanaan;
  assert.deepEqual({ ...h, segundos: 0 }, { ...solo, segundos: 0 });
  assert.deepEqual(golf.tarjeta, Array.from({ length: 4 }, () => golf.tarjeta[0]));
  assert.deepEqual(rejuegaDeAccion("canaan", partidaDe(o, cinta))?.h, h);
  // pero no una que nunca acaba
  assert.equal(rejuegaDeAccion("canaan", partidaDe(o, juegaCanaan(o, CUADROS * 60 * 121).cinta)), null);
});

test("Rumbo a la tierra prometida: una mano rara no lo tumba, y al séptimo golpe se recoge la bola", () => {
  const e = CANAAN.empezar({ semilla: 1, nivel: "dificil", opciones: { gente: "9", reto: "77" } });
  assert.equal(e.gente, 4);
  for (const m of [-9, 0, 1, 0.5, NaN, 65, 1e9, golpeDe(720, 5), golpeDe(3, 0)]) CANAAN.cuadro(e, m);
  assert.deepEqual([e.golpes, e.fase], [0, "apunta"]);
  const { e: fin, h } = cierra(CANAAN, CANAAN.empezar({ semilla: 1, nivel: "normal", opciones: { reto: "1" } }), (x) => (x.fase === "tarjeta" ? 1 : x.fase === "apunta" ? golpeDe(360, 3) : 0));
  assert.deepEqual([(fin as EstadoCanaan).tarjeta, h.golpes, h.hoyos ?? 0, h.gano], [[[GOLPES + 1]], GOLPES + 1, 0, 0]);
});

test("Rumbo a la tierra prometida: el Jordán se lleva la bola que se queda en su cauce, y la flecha dice la verdad", () => {
  const e = CANAAN.empezar({ semilla: 1, nivel: "normal", opciones: { reto: "6" } });
  Object.assign(e, { k: 1, desde: HOYOS[8].sale, tomadas: [], b: { x: 0, z: 0.6, vx: 0, vz: 0 } });
  for (let k = 0; k < CUADROS * 8 && e.fase === "apunta"; k++) CANAAN.cuadro(e, 0);
  assert.equal(e.fase, "agua");
  for (let k = 0; k < CUADROS * 2; k++) CANAAN.cuadro(e, 0);
  assert.deepEqual([e.golpes, e.b.x, e.b.z], [1, ...HOYOS[8].sale]);
  // donde nada se mueve, la bola acaba donde acaba la flecha
  for (const [i, rumbo, fuerza] of [[0, 14, 40], [3, 40, 30], [6, 0, 50]]) {
    const x = CANAAN.empezar({ semilla: 1, nivel: "normal", opciones: { gente: "1" } }), h = HOYOS[i];
    Object.assign(x, { k: i, desde: h.sale, tomadas: [], b: { x: h.sale[0], z: h.sale[1], vx: 0, vz: 0 } });
    CANAAN.cuadro(x, golpeDe(rumbo, fuerza));
    while (x.fase === "rueda") CANAAN.cuadro(x, 0);
    assert.deepEqual(camino(i, h.sale[0], h.sale[1], rumbo, fuerza, 1e9, "normal").at(-1), [x.b.x, x.b.z], h.nombre);
  }
});

test("Atrapa el fuego: cada lugar se llena de luz y sus estrellas se alcanzan", () => {
  // la historia pasa por los cinco lugares, una vez por cada uno
  assert.deepEqual(CAMINOS_DE_ACCION.fuego.historia!.capitulos.map((c) => c.opciones!.calle).sort(), LUGARES.map((_, i) => String(i + 1)));
  recorre("fuego", juegaFuego);
  // y la noche entera, del primero al último, sin pasarse de cuatro minutos
  for (const nivel of ["facil", "normal"] as NivelBot[]) {
    const { e, h } = juegaFuego({ semilla: 4, nivel, opciones: { calle: "0" } });
    assert.deepEqual([h.gano, h.calles, h.lamparas], [1, 5, 60]);
    assert.ok(e.n > CUADROS * 100 && e.n < CUADROS * 240, `${nivel}: ${Math.round(e.n / CUADROS)} s`);
  }
});

test("Atrapa el fuego: lo que cae siempre se puede recoger, y el viento nunca baja sobre el camino", () => {
  for (const nivel of ["facil", "normal", "dificil"] as NivelBot[]) {
    let figuras = 0, enteras = 0, golpes = 0;
    for (let s = 0; s < 8; s++) {
      const e = FUEGO.empezar({ semilla: s, nivel, opciones: { calle: String(1 + (s % 5)) } });
      let x = 0;
      // solo sigue el camino de cada figura, sin mirar nada más
      while (e.fin === null) {
        const q = e.sendas.find((w) => e.n <= w.a + 2);
        if (q) x = q.en(Math.max(0, e.n + 4 - q.de));
        FUEGO.cuadro(e, Math.round((x / NOCHE.medio) * 100) + 101);
        for (const w of e.sucesos.splice(0)) golpes += w.t === "sopla" ? 1 : 0;
        for (const c of e.cosas) assert.ok(c.k === 3 || Math.abs(c.ax) < NOCHE.medio + 2.5, `${nivel} ${s}: una llama fuera de la calle`);
      }
      enteras += e.cuenta.figuras ?? 0;
      figuras += e.vuelta - 3;
    }
    assert.ok(enteras > figuras * 0.8, `${nivel}: ${enteras} de ${figuras}`);
    assert.ok(golpes <= 1, `${nivel}: ${golpes} ráfagas`);
  }
});

test("Atrapa el fuego: quedarse quieto apaga la lámpara, el pábilo se salva con una llama y una mano rara no lo tumba", () => {
  const quieta = cierra(FUEGO, FUEGO.empezar({ semilla: 2, nivel: "dificil", opciones: { calle: "0" } }), () => 0);
  assert.equal(quieta.h.gano, 0);
  assert.ok(quieta.e.n < CUADROS * 90);
  const e = FUEGO.empezar({ semilla: 2, nivel: "facil", opciones: { calle: "77", otra: "x" } });
  assert.deepEqual(e.lugares, [4]);
  for (const m of [-9, 0, 1e9, 0.5, NaN, 300, 301, 501, 777]) FUEGO.cuadro(e, m);
  assert.ok(Math.abs(e.x) <= NOCHE.medio);
  // se acaba el aceite: queda humeando, y la llama que cae cerca la vuelve a encender
  for (let k = 0; k < 400 && !e.cuenta.llamas; k++) FUEGO.cuadro(e, Math.round((e.sendas[0].en(0) / NOCHE.medio) * 100) + 101);
  Object.assign(e, { luz: 0.01, cosas: [], cola: [] });
  FUEGO.cuadro(e, 0);
  assert.ok(e.humea > 0 && e.fin === null);
  for (let k = 0; k < 300 && e.humea; k++) {
    const c = [...e.cosas].sort((a, b) => a.y - b.y)[0];
    FUEGO.cuadro(e, c ? Math.round((Math.max(-NOCHE.medio, Math.min(NOCHE.medio, c.x)) / NOCHE.medio) * 100) + 101 : 0);
  }
  assert.deepEqual([e.cuenta.salvadas, e.fin], [1, null]);
});

const NIVELES3 = ["facil", "normal", "dificil"] as NivelBot[], IDAS = Object.keys(PISTAS).flatMap((x) => [x, `${x}-r`]);
const juegaCarros = (o: Inicio, quien: Quien = "bueno") => cierra(CARROS, CARROS.empezar(o), piloto(quien, o.semilla));
const media = (l: number[]) => l.reduce((s, x) => s + x, 0) / l.length;
const corren = (quien: Quien, nivel: NivelBot, pista: string, veces = 8) => Array.from({ length: veces }, (_, k) => carrera({ semilla: 40 + k * 9, nivel, opciones: { pista } }, quien));

test("Los carros de Salomón: las pistas cierran, caben y solo Meguido pasa sobre sí misma", () => {
  for (const id of IDAS) {
    const c = circuito(id), n = c.q.length, paso = (i: number) => Math.hypot(c.q[(i + 1) % n][0] - c.q[i][0], c.q[(i + 1) % n][1] - c.q[i][1]);
    assert.ok(c.largo > 110 && c.largo < 135, `${id}: ${c.largo}`);
    for (let i = 0; i < n; i++) assert.ok(Math.abs(paso(i) - c.ds) < 0.02, `${id}: un salto en ${i}`);
    for (const x of c.curvas) assert.ok(x.radio > 4.5 && x.largo > 4, `${id}: curva de ${x.radio}`);
    // el alto del puente deja pasar por debajo, y fuera de él dos partes de la pista nunca se tocan
    let cerca = 99;
    for (let i = 0; i < n; i++) for (let j = i + 48; j < Math.min(n, i + n - 48); j++) if (Math.abs(c.y[i] - c.y[j]) < 2) cerca = Math.min(cerca, Math.hypot(c.q[i][0] - c.q[j][0], c.q[i][1] - c.q[j][1]));
    assert.ok(cerca > ANCHO + 0.5, `${id}: pasa a ${cerca} de sí misma`);
    assert.equal(!!c.puente, id.startsWith("meguido"));
    if (c.puente) assert.deepEqual([lugar(c, c.puente.arriba).y > 2.25, lugar(c, c.puente.abajo).y], [true, 0]);
  }
});

test("Los carros de Salomón: cada capítulo se gana y sus estrellas se alcanzan", () => {
  assert.equal(CAMINOS_DE_ACCION.carros.historia!.capitulos.length, CARRERAS.length);
  recorre("carros", juegaCarros, 12);
});

test("Los carros de Salomón: soltar a tiempo gana, no soltar nunca pierde, y quien empieza llega entre los primeros", () => {
  for (const pista of IDAS) {
    const [nuevo, regular, bueno, siempre] = (["nuevo", "regular", "bueno", "siempre"] as Quien[]).map((q) => corren(q, "normal", pista));
    const ms = (l: EstadoCarros[]) => media(l.map((e) => e.ms));
    for (const l of [nuevo, regular, bueno]) assert.ok(l.every((e) => e.ms > 75_000 && e.ms < 135_000), `${pista}: dura ${l.map((e) => e.ms)}`);
    assert.ok(ms(bueno) < ms(regular) && ms(regular) < ms(nuevo) && ms(nuevo) < ms(siempre) - 10_000, pista);
    assert.ok(siempre.every((e) => e.puesto >= 3), `${pista}: con el dedo siempre puesto llega entre los primeros`);
    assert.ok(nuevo.some((e) => e.puesto <= 2) && media(nuevo.map((e) => e.puesto)) > 1.5, `${pista}: a quien empieza, ni imposible ni regalada: ${nuevo.map((e) => e.puesto)}`);
    assert.ok(bueno.filter((e) => e.puesto === 1).length >= 7, `${pista}: quien maneja bien gana`);
  }
  // en difícil hasta el bueno pierde a veces
  const d = IDAS.flatMap((p) => corren("bueno", "dificil", p, 5)).map((e) => e.puesto);
  assert.ok(d.includes(1) && d.some((p) => p > 1));
});

test("Los carros de Salomón: poner el dedo con el «¡Corran!» lanza, y en fácil soltar antes de la curva conviene", () => {
  /** A cuánto va medio segundo después de salir quien pone el dedo en el cuadro `n` y ya no lo quita. */
  const sale = (n: number) => {
    const e = CARROS.empezar({ semilla: 3, nivel: "normal", opciones: { pista: "corinto" } });
    while (e.n < DURA.cuenta + 30) CARROS.cuadro(e, e.n + 1 >= n ? 3 : 2);
    return e.carros[0].v;
  };
  const puesto = sale(1);
  assert.ok(sale(DURA.cuenta - 8) > puesto + 2 && sale(DURA.cuenta + 8) > puesto + 2, "a tiempo");
  assert.equal(sale(DURA.cuenta - 40), puesto, "quien se adelanta sale como siempre");
  const da = (suelta: boolean) => {
    const e = CARROS.empezar({ semilla: 3, nivel: "facil", opciones: { pista: "corinto" } });
    while (e.fin === null) CARROS.cuadro(e, suelta && e.aviso ? 2 : 3);
    return e;
  };
  const [no, si] = [da(false), da(true)];
  assert.ok(si.ms < no.ms - 1000 && si.cuenta.finas >= 12 && !no.cuenta.finas && !no.cuenta.patinazos && !si.cuenta.patinazos, `${no.ms} y ${si.ms}`);
});

test("Los carros de Salomón: el mismo piloto saca casi los mismos puntos en cada pista", () => {
  const l = IDAS.map((p) => media(corren("bueno", "normal", p).map((e) => e.puntos))), m = media(l);
  assert.ok(l.every((x) => Math.abs(x / m - 1) < 0.06), String(l));
});

test("Los carros de Salomón: nadie atraviesa a nadie, nadie va hacia atrás y los rivales no van en fila", () => {
  const usan = new Set<string>();
  for (const nivel of NIVELES3) for (const pista of IDAS) {
    let cola = 0, mucho = 0;
    carrera({ semilla: 77, nivel, opciones: { pista } }, "regular", (e) => {
      const r = e.carros;
      for (const [i, a] of r.entries()) {
        usan.add(`${a.quien} ${Math.round(a.d / HUELLA)}`);
        assert.ok(a.s >= a.sa && Math.abs(a.d) + 0.45 < ANCHO / 2 + 0.1, `${pista}: ${a.quien} se sale o retrocede`);
        for (const b of r.slice(i + 1)) assert.ok(Math.abs(dif(e.c, a.s, b.s)) > LARGO.carro - 0.1 || Math.abs(a.d - b.d) > 0.8, `${pista} ${nivel}: ${a.quien} encima de ${b.quien}`);
      }
      cola = r.slice(1).every((a) => r.slice(1).some((b) => b !== a && Math.abs(dif(e.c, a.s, b.s)) < 2.6 && Math.abs(a.d - b.d) < 0.6)) ? cola + 1 : 0;
      mucho = Math.max(mucho, cola);
    });
    assert.ok(mucho < CUADROS * 5, `${pista} ${nivel}: los rivales van pegados ${mucho / 60} s`);
  }
  for (const q of ["meguido", "hazor", "gezer", "efeso", "atenas", "filipos"]) assert.ok([-1, 0, 1].every((h) => usan.has(`${q} ${h}`)), `${q} no usa las tres huellas`);
});

test("Los carros de Salomón: en el puente, el de arriba y el de abajo no se rozan", () => {
  const e = CARROS.empezar({ semilla: 1, nivel: "normal", opciones: { pista: "meguido" } }), { arriba, abajo } = e.c.puente!;
  Object.assign(e, { fase: "corre", carros: e.carros.slice(0, 2), cosas: [] });
  Object.assign(e.carros[0], { s: arriba - 1, v: 6 });
  Object.assign(e.carros[1], { s: abajo - 1, v: 6 });
  for (let k = 0; k < 30; k++) CARROS.cuadro(e, 3);
  assert.ok(!e.sucesos.some((s) => s.t === "roza") && e.carros.every((c) => c.v > 5));
  assert.ok(e.carros[0].y > 2 && e.carros[1].y === 0);
});

test("Los carros de Salomón: una mano rara no lo tumba, y quedarse parado termina solo", () => {
  const raro = { semilla: 5, nivel: "normal" as NivelBot, opciones: { pista: "constructor", reto: "9" } }, e = CARROS.empezar(raro);
  assert.deepEqual([e.c.id, e.reto, e.vueltas], ["meguido", null, 5]);
  for (let k = 0; k < 400; k++) CARROS.cuadro(e, [-9, NaN, 1e9, 0.5, 12, -0.5][k % 6]);
  assert.ok(e.carros[0].v === 0 && e.carros.every((c) => Number.isFinite(c.x + c.z + c.s)));
  for (const reto of ["", "1", "2", "4", "5", "6"]) {
    const o: Inicio = { semilla: 5, nivel: "normal", opciones: { reto } }, { e, cinta, h } = cierra(CARROS, CARROS.empezar(o), () => 2);
    assert.ok(e.n < CUADROS * 60 * 5 && h.gano === 0, `reto ${reto}: ${h.gano}`);
    assert.deepEqual(rejuegaDeAccion("carros", partidaDe(o, cinta))?.h, h);
  }
  // los hechos que saca tienen todos su nombre en el camino, y una pista al revés guarda su propio tiempo
  const { e: f, h } = juegaCarros({ semilla: 3, nivel: "normal", opciones: { pista: "corinto-r" } });
  for (const k of Object.keys(h)) assert.ok(k === "gano" || k in CAMINOS_DE_ACCION.carros.hechos, k);
  assert.deepEqual([h.tCorintoReves, orden(f as EstadoCarros)[0]], [(f as EstadoCarros).ms, 0]);
});
