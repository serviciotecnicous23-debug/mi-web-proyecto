/**
 * «Los viajes de Pablo» (Hechos 13 al 28): un barco, una ruta que se ve en el agua y una luz para cada ciudad. Lo suyo:
 * - El barco sigue solo la ruta: nadie se pierde. El dedo lo lleva a un lado o al otro, para juntar luces y no dar con las rocas.
 * - En el puerto, cada luz enciende una casa. Las demás siguen tierra adentro, de ciudad en ciudad, hasta donde alcancen.
 * - Un golpe se lleva una tabla y unas luces; en cada puerto el barco queda como nuevo.
 * «Te he puesto para luz de los gentiles» (Hechos 13:47).
 *
 * La mano: 0, nada nuevo; de 1 a 201, de la orilla izquierda a la derecha de la ruta; 300, zarpar del puerto.
 */
import { azarConSemilla, type Azar, type NivelBot } from "../mesa";
import type { Hechos } from "../mesa/avance";
import { coseno, entre, registra, seno, type Estado, type Inicio } from "./base";
import { TRAMOS, VIAJES, type Amigo, type Tramo } from "./viajes-puertos";

/** La ruta: de −`medio` a `medio`. El barco mide 2·`largo` de proa a popa y 2·`manga` de lado a lado. `sale` y `llega`: lo que queda libre al salir y al llegar. */
export const RUTA = { medio: 6.5, largo: 2.1, manga: 0.85, sale: 26, llega: 40 };
export const TABLAS = 5;
export const ZARPA = 300;
/** l luz · g lámpara grande (vale cinco) · r roca · a banco de arena · t tronco a la deriva · n nave que cruza · m remolino · v viento bueno · c compañero · o ola grande · y rayo · d delfines */
export type Tipo = "l" | "g" | "r" | "a" | "t" | "n" | "m" | "v" | "c" | "o" | "y" | "d";
/** Quiénes suben al barco: Bernabé trae luces, Timoteo las acerca, Lidia las hace valer el doble, Priscila pone un toldo que aguanta un golpe y Lucas cura las tablas. */
export const AMIGOS: readonly Amigo[] = ["bernabe", "timoteo", "lidia", "priscila", "lucas"];
/** Cuadros que dura cada cosa. */
export const DURA = { golpe: 80, viento: 60 * 4, iman: 60 * 8, purpura: 60 * 9 };
/** Lo que se guarda en el barco para el próximo tramo. */
export const SOBRA = 12;

/** `a`: cuánto se mece de lado a lado (un tronco), o hacia dónde va (una nave). */
export type Cosa = { i: number; t: Tipo; k: number; u: number; s: number; r: number; u0: number; a: number; f: number; /** 0 está · 1 se tomó o se tocó · 2 quedó atrás */ ya: number };
/** `q`: qué tan seguido salen los peligros · `rompe`: si el barco se puede romper · `cine`: si la tripulación lo refuerza al quedarse sin tablas. */
type Nivel = { v: number; q: number; rompe: boolean; cine: boolean };
export const NIVELES: Record<NivelBot, Nivel> = { facil: { v: 9.6, q: 0.45, rompe: false, cine: false }, normal: { v: 11.6, q: 0.75, rompe: true, cine: true }, dificil: { v: 14, q: 1, rompe: true, cine: false } };

type Pone = (t: Tipo, u: number, s: number, k?: number, r?: number, a?: number) => void;
type Trozo = (s: number, az: Azar, pon: Pone, q: number) => number;
const uno = (az: Azar, n: number) => Math.floor(az() * n), signo = (az: Azar) => (az() < 0.5 ? -1 : 1);
/** Los trozos de mar. Cada uno pone lo suyo desde `s` y dice cuánto ocupa. */
const TROZOS: Record<string, Trozo> = {
  /** Un camino de luces que serpentea. */
  estela(s, az, pon) {
    const f = az() * 6, a = 2.2 + az() * 2.4;
    for (let i = 0; i < 8; i++) pon("l", seno(f + i * 0.5) * a, s + i * 3.2);
    return 26;
  },
  /** Una rueda de luces. O una roca con luces a los dos lados: nunca delante, que llevarían a chocar. */
  corona(s, az, pon, q) {
    const u = signo(az) * (0.5 + az() * 2.2);
    if (az() < q) {
      pon("r", u, s + 9, uno(az, 4), 1.2);
      for (let i = 0; i < 4; i++) for (const l of [-1, 1]) pon("l", u + l * (3.1 + (i % 3 ? 0.6 : 0)), s + 4 + i * 3.2);
    } else for (let i = 0; i < 7; i++) pon("l", u + seno(i * 0.898) * 3.4, s + 7 + coseno(i * 0.898) * 5.4);
    return 18;
  },
  /** Rocas a un lado y al otro, con las luces por donde se pasa. */
  zigzag(s, az, pon, q) {
    let l = signo(az);
    for (let i = 0; i < 4; i++, l = -l) {
      if (az() < q + 0.15) pon("r", l * (2.3 + az() * 2.2), s + i * 13, uno(az, 4), 1.15 + az() * 0.5);
      for (let j = 0; j < 2; j++) pon("l", -l * 2.9, s + i * 13 - 1.4 + j * 2.8);
    }
    return 46;
  },
  /** Una puerta de rocas. */
  paso(s, az, pon, q) {
    const g = (uno(az, 3) - 1) * 3.1;
    for (const u of [-6.1, -3.1, 0, 3.1, 6.1]) if (Math.abs(u - g) > 2.9 && az() < q + 0.3) pon("r", u + (az() - 0.5) * 0.5, s + 9 + az() * 1.5, uno(az, 4), 1.2);
    for (let j = 0; j < 5; j++) pon("l", g, s + 1 + j * 3.6);
    return 22;
  },
  /** Bancos de arena: frenan, y uno tiene premio encima. */
  arena(s, az, pon) {
    const l = signo(az);
    pon("a", l * 3.4, s + 5, 0, 2.7);
    pon("a", -l * 3.3, s + 21, 1, 2.9);
    pon("g", -l * 3.3, s + 21);
    for (let j = 0; j < 3; j++) pon("l", -l * 2.9, s + 1 + j * 3.4), pon("l", l * 3, s + 17 + j * 3.4);
    return 31;
  },
  /** Maderos que se mecen: saltan en pedazos, y el barco lo siente. */
  troncos(s, az, pon, q) {
    const l = signo(az);
    for (let i = 0; i < 3; i++) if (az() < q + 0.25) pon("t", (az() - 0.5) * 5, s + 5 + i * 10, uno(az, 2), 0.7, 1.2 + az() * 1.6);
    for (let j = 0; j < 6; j++) pon("l", l * (4.8 - j * 1.9), s + 1 + j * 5);
    return 32;
  },
  /** Otra nave que cruza. */
  nave(s, az, pon) {
    const l = signo(az);
    pon("n", l * (1.4 + az() * 2.4), s + 15, uno(az, 2), 1.7, l);
    for (let j = 0; j < 5; j++) pon("l", -l * 3.7, s + 7 + j * 3.6);
    return 30;
  },
  /** Un remolino, con una lámpara al otro lado. */
  remolino(s, az, pon) {
    const l = signo(az);
    pon("m", l * 2.3, s + 10, 0, 3);
    pon("g", l * 6.1, s + 10);
    for (let j = 0; j < 4; j++) pon("l", -l * 3.6, s + 4 + j * 4);
    return 25;
  },
  /** El viento bueno: quien lo toma corre, y las luces vienen seguidas. */
  viento(s, az, pon) {
    const u = (az() - 0.5) * 7, f = az() * 6;
    pon("v", u, s + 6, 0, 1.9);
    for (let j = 0; j < 9; j++) pon("l", entre(u + (seno(f + j * 0.55) - seno(f)) * 2.1, -6, 6), s + 13 + j * 4.2);
    return 54;
  },
  /** Los delfines van delante, y detrás de ellos hay luces. */
  delfines(s, az, pon) {
    const l = signo(az), f = az() * 6;
    pon("d", l * 2.2, s + 5, uno(az, 2), 3);
    for (let j = 0; j < 7; j++) pon("l", l * 2.2 + seno(f + j * 0.7) * 1.8, s + 9 + j * 3.4);
    return 34;
  },
  /** Dos pasos: uno libre, con pocas luces; el otro, con la lámpara grande entre las rocas. */
  dos(s, az, pon, q) {
    const l = signo(az);
    for (let j = 0; j < 4; j++) pon("l", -l * 4, s + 3 + j * 4.4);
    pon("g", l * 3.5, s + 11);
    if (az() < q + 0.35) pon("r", l * 5.9, s + 5, uno(az, 4), 1.15);
    if (az() < q + 0.35) pon("r", l * 0.4, s + 17, uno(az, 4), 1.15);
    return 27;
  },
  /** Olas que vienen de frente: cada una deja un paso. */
  olas(s, az, pon) {
    let l = signo(az);
    for (let i = 0; i < 3; i++, l = -l) {
      const g = l * (1 + az() * 2.6);
      pon("o", g, s + 9 + i * 20, 0, 2.5);
      for (let j = 0; j < 3; j++) pon("l", g, s + 5 + i * 20 + j * 4);
    }
    return 66;
  },
  /** El agua brilla donde va a caer el rayo. */
  rayos(s, az, pon) {
    let l = signo(az);
    for (let i = 0; i < 4; i++, l = -l) {
      pon("y", l * (1.3 + az() * 2.4), s + 6 + i * 11, i, 2.1);
      for (let j = 0; j < 2; j++) pon("l", -l * 3.4, s + 4.6 + i * 11 + j * 3);
    }
    return 48;
  },
};

export interface EstadoViaje extends Estado {
  nivel: Nivel;
  semilla: number;
  /** Los tramos de este viaje, y en cuál va. */
  tramos: Tramo[];
  i: number;
  cosas: Cosa[];
  /** La primera cosa que todavía no quedó atrás. */
  k: number;
  /** Por dónde va: a lo largo de la ruta y a qué lado. Con `a`, en el cuadro de antes (la pantalla dibuja entre los dos). */
  s: number;
  u: number;
  as: number;
  au: number;
  v: number;
  vu: number;
  va: number;
  tablas: number;
  luces: number;
  /** Luces seguidas sin un golpe. */
  racha: number;
  /** Los golpes de este tramo. */
  golpes: number;
  golpe: number;
  viento: number;
  iman: number;
  purpura: number;
  toldo: boolean;
  /** Si en este tramo ya ciñeron la nave. */
  cenida: boolean;
  arena: boolean;
  remolino: number;
  /** En el puerto, hasta que zarpe: en cuál está y cuántas casas encendió en cada ciudad. */
  muelle: number | null;
  prendidas: number[];
  cuenta: Record<string, number>;
}
const suma = (e: EstadoViaje, k: string, n = 1) => (e.cuenta[k] = (e.cuenta[k] ?? 0) + n);
/** Lo que vale cada luz: sube con las que lleva seguidas. */
export const vale = (racha: number) => (racha >= 40 ? 3 : racha >= 15 ? 2 : 1);

function arma(t: Tramo, semilla: number, q: number): Cosa[] {
  const az = azarConSemilla(semilla), cosas: Cosa[] = [], fin = t.largo - RUTA.llega;
  const pon: Pone = (x, u, s, k = 0, r = x === "g" ? 1 : 0.85, a = 0) => {
    if (s > fin) return;
    u = entre(u, -6.2, 6.2);
    cosas.push({ i: 0, t: x, k, u, s, r, u0: u, a, f: az() * 6, ya: 0 });
  };
  const sube = t.amigos.map((_, j) => t.largo * ((j + 1) / (t.amigos.length + 1)) - 12);
  let s = RUTA.sale, antes = "", sopla = t.largo * (0.26 + az() * 0.1), j = 0;
  while (s < fin - 14) {
    if (j < sube.length && s > sube[j]) {
      pon("c", (az() - 0.5) * 6, s + 5, AMIGOS.indexOf(t.amigos[j++]), 1.5);
      s += 15;
      continue;
    }
    // no dos veces seguidas lo mismo
    let x = s > sopla && t.mar !== "tempestad" ? "viento" : t.con[uno(az, t.con.length)];
    if (x === antes) x = t.con[(t.con.indexOf(x) + 1) % t.con.length];
    if (x === "viento") sopla = s + 190 + az() * 60;
    s += TROZOS[x](s, az, pon, q * (s < 110 ? 0.6 : 1)) + 7;
    antes = x;
  }
  return cosas.sort((a, b) => a.s - b.s).map((c, i) => ({ ...c, i }));
}
/** Empieza el tramo `i`. */
function zarpa(e: EstadoViaje, i: number) {
  const t = e.tramos[i];
  Object.assign(e, { i, cosas: arma(t, (e.semilla + i * 7919) >>> 0, e.nivel.q), k: 0, s: 0, u: 0, as: 0, au: 0, v: 0, vu: 0, va: 0, tablas: TABLAS, golpes: 0, golpe: 0, viento: 0, iman: 0, purpura: 0, toldo: false, cenida: false, arena: false, remolino: 0, muelle: null, prendidas: [] });
}
/** En el puerto: cada luz enciende una casa, y lo que sobra sigue tierra adentro. */
function atraca(e: EstadoViaje) {
  const t = e.tramos[e.i];
  let quedan = e.luces;
  e.prendidas = t.pueblos.map(([, casas]) => {
    const n = Math.min(casas, quedan);
    quedan -= n;
    if (n) suma(e, "casas", n);
    e.puntos += n * 50;
    if (n === casas) suma(e, "ciudades"), (e.puntos += 250);
    return n;
  });
  e.luces = Math.min(SOBRA, quedan);
  suma(e, "puertos");
  e.puntos += 200;
  if (!e.golpes) suma(e, "sinGolpe"), (e.puntos += 400);
  if (t.mar === "tempestad") suma(e, "tempestades");
  e.muelle = e.i;
  e.sucesos.push({ t: "puerto", n: e.i });
  if (e.i === e.tramos.length - 1) e.fin = 1;
}
function golpea(e: EstadoViaje, c: Cosa) {
  if (e.golpe > 0) return;
  e.golpe = DURA.golpe;
  if (e.toldo) {
    e.toldo = false;
    return void e.sucesos.push({ t: "toldo", x: c.u, z: c.s, k: c.t });
  }
  const n = Math.min(e.luces, 2 + Math.floor(e.luces * 0.15));
  e.luces -= n;
  e.racha = 0;
  e.golpes++;
  suma(e, "golpes");
  e.tablas = Math.max(e.nivel.rompe ? 0 : 1, e.tablas - 1);
  e.v *= c.t === "o" || c.t === "y" ? 0.7 : 0.35;
  e.sucesos.push({ t: "golpe", x: c.u, z: c.s, n, k: c.t });
  if (e.tablas) return;
  // «usaron de refuerzos para ceñir la nave» (Hechos 27:17): una vez en cada tramo, la tripulación la salva
  if (e.nivel.cine && !e.cenida) {
    e.cenida = true;
    e.tablas = 2;
    return void e.sucesos.push({ t: "refuerzo", x: e.u, z: e.s });
  }
  e.fin = e.i ? 0.5 : 0;
  e.sucesos.push({ t: "roto", x: e.u, z: e.s });
}
function toma(e: EstadoViaje, n: number) {
  const por = vale(e.racha) * (e.purpura ? 2 : 1);
  e.luces += n * (e.purpura ? 2 : 1);
  e.racha += n;
  e.puntos += n * 10 * por;
  suma(e, "luces", n * (e.purpura ? 2 : 1));
  if (e.racha > (e.cuenta.racha ?? 0)) e.cuenta.racha = e.racha;
}
function subeUno(e: EstadoViaje, c: Cosa) {
  const k = AMIGOS[c.k];
  suma(e, "amigos");
  e.puntos += 100;
  if (k === "bernabe") e.luces += 8;
  else if (k === "timoteo") e.iman = DURA.iman;
  else if (k === "lidia") e.purpura = DURA.purpura;
  else if (k === "priscila") e.toldo = true;
  else e.tablas = Math.min(TABLAS, e.tablas + 3);
  e.sucesos.push({ t: "amigo", x: c.u, z: c.s, k });
}

export const VIAJE = registra<EstadoViaje>({
  id: "viajes",
  empezar(o: Inicio) {
    const n = Math.floor(entre(Number(o.opciones?.viaje) || VIAJES.length, 1, VIAJES.length)), { tramos, corta = 1 } = VIAJES[n - 1];
    const e = { fin: null, puntos: 0, n: 0, sucesos: [], nivel: NIVELES[o.nivel], semilla: o.semilla, tramos: tramos.map((x) => ({ ...TRAMOS[x], largo: Math.round(TRAMOS[x].largo * corta), pueblos: TRAMOS[x].pueblos.map(([p, c]) => [p, Math.round(c * (corta < 1 ? 0.7 : 1))] as const) })), luces: 0, racha: 0, cuenta: {} } as unknown as EstadoViaje;
    zarpa(e, 0);
    return e;
  },
  cuadro(e, m) {
    if (e.fin !== null) return;
    e.n++;
    if (e.muelle !== null) {
      if (m === ZARPA) zarpa(e, e.i + 1);
      return;
    }
    const { largo } = e.tramos[e.i], falta = largo - e.s;
    e.as = e.s;
    e.au = e.u;
    if (m >= 1 && m <= 201) e.va = ((m - 101) / 100) * RUTA.medio;
    // al llegar, el barco se acomoda solo frente al muelle
    if (falta < RUTA.llega - 8) e.va = 0;
    for (const k of ["golpe", "viento", "iman", "purpura", "remolino"] as const) if (e[k] > 0) e[k]--;
    const quiere = e.nivel.v * (e.viento ? 1.42 : 1) * (e.arena ? 0.45 : 1) * (e.remolino ? 0.7 : 1) * (falta < 34 ? Math.max(0.26, falta / 34) : 1);
    e.v += (quiere - e.v) * (quiere < e.v && e.arena ? 0.08 : 0.026);
    e.s += e.v / 60;
    // un barco pesa: se inclina, arranca despacio y se pasa un poquito
    e.vu += entre((e.va - e.u) * 1.15 - e.vu * 0.12, -0.62, 0.62);
    e.vu = entre(e.vu * 0.94, -9.5, 9.5);
    e.u = entre(e.u + e.vu / 60, -RUTA.medio, RUTA.medio);
    let arena = false;
    const l = e.cosas;
    while (e.k < l.length && (l[e.k].ya || l[e.k].s < e.s - 9)) e.k++;
    for (let i = e.k; i < l.length && l[i].s < e.s + 46; i++) {
      const c = l[i];
      if (c.ya) continue;
      if (c.t === "t") c.u = c.u0 + seno(e.n * 0.016 + c.f) * c.a;
      // la nave cruza de un lado a otro, y cuando el barco llega va por `u0`
      else if (c.t === "n") c.u = c.u0 + c.a * (c.s - e.s) * 0.17;
      const luz = c.t === "l" || c.t === "g";
      if (luz && e.iman && c.s - e.s < 17) c.u += entre((e.u - c.u) * 0.075, -0.16, 0.16);
      const ds = c.s - e.s, lejos = Math.max(0, Math.abs(ds) - RUTA.largo), du = Math.abs(c.u - e.u);
      if (ds < -RUTA.largo - c.r - 1.6) {
        c.ya = 2;
        continue;
      }
      if (c.t === "o") {
        if (ds > 0.4) continue;
        c.ya = 1;
        if (du > c.r) golpea(e, c);
        else (e.puntos += 60), e.sucesos.push({ t: "paso", x: c.u, z: c.s, n: 60 });
        continue;
      }
      if (c.t === "y") {
        if (ds > 1.2) continue;
        c.ya = 1;
        e.sucesos.push({ t: "rayo", x: c.u, z: c.s });
        if (du < c.r + 0.5) golpea(e, c);
        continue;
      }
      const toca = RUTA.manga + c.r * (luz || c.t === "c" ? 1.15 : 0.86);
      if (lejos * lejos + du * du > toca * toca) continue;
      if (c.t === "a") {
        if (!e.arena) e.sucesos.push({ t: "arena", x: c.u, z: c.s });
        arena = true;
        continue;
      }
      if (c.t === "m") {
        // jala hacia el centro y se lleva unas luces
        e.vu += entre((c.u - e.u) * 0.07, -0.16, 0.16);
        if (!e.remolino) e.sucesos.push({ t: "remolino", x: c.u, z: c.s });
        e.remolino = 12;
        if (e.n % 18 === 0 && e.luces > 0) e.luces--, e.sucesos.push({ t: "suelta", x: e.u, z: e.s, n: 1 });
        continue;
      }
      if (c.t === "d") {
        c.ya = 1;
        e.puntos += 80;
        suma(e, "delfines");
        e.sucesos.push({ t: "delfines", x: c.u, z: c.s, n: 80 });
        continue;
      }
      c.ya = 1;
      if (luz) {
        const n = c.t === "g" ? 5 : 1;
        toma(e, n);
        e.sucesos.push({ t: "luz", x: c.u, z: c.s, n: e.racha, k: c.t });
      } else if (c.t === "c") subeUno(e, c);
      else if (c.t === "v") {
        e.viento = DURA.viento;
        suma(e, "vientos");
        e.sucesos.push({ t: "viento", x: c.u, z: c.s });
      } else golpea(e, c);
      if (e.fin !== null) return;
    }
    e.arena = arena;
    if (e.s >= largo) atraca(e);
  },
  hechos(e) {
    const { golpes = 0, racha = 0, delfines: _d, ...c } = e.cuenta, h: Hechos = { gano: e.fin ?? 0, marca: e.puntos, racha, ...c };
    if (e.fin === 1) h.golpes = golpes;
    return h;
  },
});
