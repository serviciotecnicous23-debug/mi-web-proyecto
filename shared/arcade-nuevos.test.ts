/** «El racimo de Escol», «El salterio», «En seco», «Rumbo a la tierra prometida» y «Atrapa el fuego»: cada capítulo se gana, cada estrella se alcanza y la partida repetida da lo mismo. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { azarConSemilla, type NivelBot } from "./mesa";
import type { Hechos } from "./mesa/avance";
import { CUADROS, Grabadora, partidaDe, rejuegaDeAccion, type Estado, type Inicio } from "./arcade/base";
import { BOLA, CANAAN, GOLPES, HOYOS, RETOS, camino, dentro, golpeDe, mojado, terreno, type EstadoCanaan } from "./arcade/canaan";
import { CAMINOS_DE_ACCION } from "./arcade/caminos-accion";
import { ESCOL, LADOS, PARRAS, VID, juntas, quedan, type EstadoEscol } from "./arcade/escol";
import { FUEGO, LUGARES, NOCHE, type EstadoFuego } from "./arcade/fuego";
import { HIMNOS, leeNotas } from "./arcade/himnos";
import { MAR, MARROJO, TRAMOS, type EstadoMar } from "./arcade/marrojo";
import { SALTERIO, partitura } from "./arcade/salterio";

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
