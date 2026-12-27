/**
 * «Las murallas de Jericó» (Josué 6), el rompebloques: siete vueltas a la ciudad, y en cada una un muro de piedra que se abre a
 * golpes. Lo suyo, además de lo de siempre:
 * - Las siete bocinas: cada piedra que cae enciende un poco. Con las siete encendidas se puede gritar, y el muro entero lo siente.
 * - La casa de Rahab, con su cordón rojo en la ventana (Josué 2:18): no hay que romperla. Si llega en pie al final, da puntos.
 * - En la séptima vuelta la muralla no se rompe a golpes: solo cae con el grito.
 */
import { azarConSemilla, type Azar, type NivelBot } from "../mesa";
import type { Hechos } from "../mesa/avance";
import { coseno, entre, registra, seno, type Estado, type Inicio } from "./base";

/** El tablero: x de −5 a 5, z de −9 (arriba) a 9 (abajo). */
export const TAB = { ancho: 5, arriba: -9, pala: 7.7, grueso: 0.3, pierde: 9.7, escudo: 8.8, bola: 0.2, pasoX: 1.2, pasoZ: 0.64, medioX: 0.56, medioZ: 0.28, primera: -7.35 };
const { ancho: A, bola: R, medioX: LX, medioZ: LZ } = TAB;

/** c travertino · a barro · o ocre · v mármol verde · b basalto · x cimiento (no se rompe) · m muralla (solo cae con el grito) · R la casa de Rahab */
export type Tipo = "c" | "a" | "o" | "v" | "b" | "x" | "m" | "R";
export const PIEDRAS: Record<Tipo, { golpes: number; puntos: number; regalo: number }> = {
  c: { golpes: 1, puntos: 10, regalo: 0.11 },
  a: { golpes: 1, puntos: 10, regalo: 0.13 },
  o: { golpes: 1, puntos: 15, regalo: 0.36 },
  v: { golpes: 2, puntos: 25, regalo: 0.16 },
  b: { golpes: 3, puntos: 40, regalo: 0.22 },
  x: { golpes: 1, puntos: 0, regalo: 0 },
  m: { golpes: 1, puntos: 60, regalo: 0 },
  R: { golpes: 5, puntos: 0, regalo: 0 },
};
/** Los siete muros. «~»: la hilera va corrida media piedra, con siete. */
export const MUROS: string[] = [
  "~cccRccc|aaaaaaaa|~vv...vv|oo....oo",
  "o.o..o.o|cccccccc|~aaaRaaa|cvcvvcvc|~ooooooo",
  "...vv...|~.aaaaa.|.cccccc.|~ooRoooo|.cccccc.|~.aaaaa.|...vv...",
  "bccccccb|~aaaaaaa|v.v..v.v|~oooRooo|cccccccc|~v.v.v.v",
  "~ccccccc|a.xaax.a|~vvvRvvv|oo.xx.oo|~ccccccc|a..aa..a",
  "b.b.b.b.|.v.v.v.v|~ccRcccc|aaaaaaaa|~ooooooo|.b.vv.b.|~ccccccc",
  "mmmmmmmm|~mmmRmmm|mmmmmmmm|~vvvvvvv|aaaaaaaa|~ooooooo|cccccccc",
];

export type Regalo = "bocina" | "vara" | "piedras" | "llama" | "escudo" | "pluma" | "pan";
export const REGALOS: { id: Regalo; de: number }[] = [
  { id: "bocina", de: 20 }, { id: "vara", de: 21 }, { id: "piedras", de: 21 }, { id: "llama", de: 13 }, { id: "escudo", de: 14 }, { id: "pluma", de: 12 }, { id: "pan", de: 5 },
];
/** Cuánto dura cada ayuda, en cuadros. */
export const DURA = { vara: 60 * 15, llama: 60 * 7, pluma: 60 * 10 };

type Nivel = { v: number; pala: number; vidas: number };
export const NIVELES: Record<NivelBot, Nivel> = {
  facil: { v: 7.4, pala: 2.7, vidas: 4 },
  normal: { v: 9, pala: 2.25, vidas: 3 },
  dificil: { v: 10.8, pala: 1.95, vidas: 3 },
};
export const LLENO = 100;

export type Ladrillo = { i: number; x: number; z: number; t: Tipo; v: number; fila: number };
/** `ax`, `az`: dónde estaba en el cuadro de antes (la pantalla dibuja entre los dos). */
export type Bola = { x: number; z: number; ax: number; az: number; vx: number; vz: number };
export type EstadoJerico = Estado & {
  o: Inicio;
  nivel: Nivel;
  azar: Azar;
  /** Los muros de esta partida y por cuál va. */
  muros: number[];
  vuelta: number;
  fase: "saque" | "juego" | "cae" | "vuelta";
  espera: number;
  pala: { x: number; ax: number; ancho: number };
  bolas: Bola[];
  ladrillos: Ladrillo[];
  regalos: { i: number; t: Regalo; x: number; z: number; az: number }[];
  vidas: number;
  combo: number;
  grito: number;
  /** Por dónde va la onda del grito. */
  onda: number | null;
  vara: number;
  llama: number;
  pluma: number;
  escudo: boolean;
  antes: number;
  golpes: number;
  seco: number;
  id: number;
  /** De esta vuelta. */
  cayo: boolean;
  gritos: number;
  jugados: number;
  cuenta: Hechos;
};

function levanta(e: EstadoJerico) {
  e.ladrillos = [];
  MUROS[e.muros[e.vuelta]].split("|").forEach((f, fila) => {
    const corrida = f[0] === "~", l = corrida ? f.slice(1) : f;
    [...l].forEach((t, k) => {
      if (t !== ".") e.ladrillos.push({ i: e.ladrillos.length, x: (k - (l.length - 1) / 2) * TAB.pasoX, z: TAB.primera + fila * TAB.pasoZ, t: t as Tipo, v: PIEDRAS[t as Tipo].golpes, fila });
    });
  });
}
const pide = (t: Tipo) => t !== "x" && t !== "R";
export const quedan = (e: EstadoJerico) => e.ladrillos.reduce((s, l) => s + (l.v > 0 && pide(l.t) ? 1 : 0), 0);
export const multiplica = (combo: number) => Math.min(8, 1 + Math.floor(combo / 2));
/** A qué velocidad va la piedra: sube con las vueltas y con cada rebote en la barra. */
const rapidez = (e: EstadoJerico) => e.nivel.v * (1 + 0.03 * e.muros[e.vuelta]) * (1 + Math.min(0.3, e.golpes * 0.012));

function saque(e: EstadoJerico) {
  Object.assign(e, { fase: "saque", regalos: [], vara: 0, llama: 0, pluma: 0, combo: 0, golpes: 0, seco: 0, onda: null });
  const z = TAB.pala - TAB.grueso - R;
  e.bolas = [{ x: e.pala.x, z, ax: e.pala.x, az: z, vx: 0, vz: 0 }];
}
/** Después de rebotar no puede quedar casi acostada, o tardaría mucho en volver. */
function endereza(b: Bola) {
  const v = Math.sqrt(b.vx * b.vx + b.vz * b.vz), min = v * 0.3;
  if (Math.abs(b.vz) >= min) return;
  b.vz = b.vz < 0 ? -min : min;
  b.vx = (b.vx < 0 ? -1 : 1) * Math.sqrt(v * v - min * min);
}
function gira(b: Bola, a: number) {
  const s = seno(a), c = coseno(a), x = b.vx * c - b.vz * s;
  b.vz = b.vx * s + b.vz * c;
  b.vx = x;
}
const suma = (e: EstadoJerico, k: string, n = 1) => void (e.cuenta[k] = (e.cuenta[k] ?? 0) + n);

function golpea(e: EstadoJerico, l: Ladrillo, como: "bola" | "llama" | "onda") {
  const s = (t: string, n = 0) => e.sucesos.push({ t, x: l.x, z: l.z, n, k: l.t });
  e.seco = 0;
  if (l.t === "x") return como === "onda" ? undefined : void s("cimiento");
  if (l.t === "R") {
    if (como === "onda") return;
    l.v--;
    return void s(l.v ? "casa" : "casaCae", l.v);
  }
  const por = como === "onda" ? 1 : multiplica(e.combo);
  if (l.t === "m" && como !== "onda") {
    e.combo++;
    e.cuenta.combo = Math.max(e.cuenta.combo ?? 0, e.combo);
    e.puntos += 5 * por;
    e.grito = Math.min(LLENO, e.grito + 2.6);
    return void s("muralla", 5 * por);
  }
  l.v -= como === "llama" ? 9 : 1;
  if (l.v > 0) {
    e.puntos += 5 * por;
    return void s("grieta", 5 * por);
  }
  l.v = 0;
  const p = PIEDRAS[l.t], gana = p.puntos * por;
  e.puntos += gana;
  suma(e, "ladrillos");
  s("rompe", gana);
  if (como === "onda") return;
  e.combo++;
  e.cuenta.combo = Math.max(e.cuenta.combo ?? 0, e.combo);
  e.grito = Math.min(LLENO, e.grito + 2.8 + Math.min(8, e.combo) * 0.35);
  if (e.azar() < p.regalo && e.regalos.length < 2) {
    let r = e.azar() * REGALOS.reduce((a, x) => a + x.de, 0);
    const t = REGALOS.find((x) => (r -= x.de) < 0) ?? REGALOS[0];
    e.regalos.push({ i: ++e.id, t: t.id, x: l.x, z: l.z, az: l.z });
  }
}

function muevete(e: EstadoJerico, b: Bola, dt: number) {
  b.x += b.vx * dt;
  b.z += b.vz * dt;
  let toco = false;
  if (b.x < R - A && b.vx < 0) (b.x = 2 * (R - A) - b.x), (b.vx = -b.vx), (toco = true);
  else if (b.x > A - R && b.vx > 0) (b.x = 2 * (A - R) - b.x), (b.vx = -b.vx), (toco = true);
  if (b.z < TAB.arriba + R && b.vz < 0) (b.z = 2 * (TAB.arriba + R) - b.z), (b.vz = -b.vz), (toco = true);
  if (toco) {
    // si lleva mucho sin tocar una piedra, cada rebote la desvía un poco
    if (e.seco > 60 * 10) gira(b, b.vx > 0 ? 0.13 : -0.13);
    endereza(b);
    e.sucesos.push({ t: "pared", x: b.x, z: b.z });
  }
  // la piedra del muro que tocó (la más cercana)
  let mejor: Ladrillo | null = null, cerca = R * R, nx = 0, nz = 0;
  for (const l of e.ladrillos) {
    if (l.v <= 0) continue;
    const dz = b.z - l.z, az = Math.abs(dz) - LZ;
    if (az >= R) continue;
    const dx = b.x - l.x, ax = Math.abs(dx) - LX;
    if (ax >= R) continue;
    const d = (ax > 0 ? ax * ax : 0) + (az > 0 ? az * az : 0);
    if (d < cerca) (mejor = l), (cerca = d), (nx = ax), (nz = az);
  }
  if (mejor) {
    const l = mejor, quema = e.llama > 0 && l.t !== "x" && l.t !== "R" && l.t !== "m";
    if (!quema) {
      const dx = b.x - l.x, dz = b.z - l.z, lado = dx > 0 ? 1 : -1;
      // de costado solo si no hay otra piedra pegada de ese lado
      const deLado = nx > nz && !e.ladrillos.some((o) => o.v > 0 && o.fila === l.fila && Math.abs(o.x - l.x - lado * TAB.pasoX) < 0.1);
      if (deLado) {
        b.x = l.x + lado * (LX + R + 0.001);
        if (dx * b.vx < 0) b.vx = -b.vx;
      } else {
        b.z = l.z + (dz > 0 ? 1 : -1) * (LZ + R + 0.001);
        if (dz * b.vz < 0) b.vz = -b.vz;
      }
      endereza(b);
    }
    golpea(e, l, quema ? "llama" : "bola");
  }
  // la barra
  const p = e.pala, arriba = TAB.pala - TAB.grueso;
  if (b.vz > 0 && b.z + R >= arriba && b.z < TAB.pala + 0.25 && Math.abs(b.x - p.x) <= p.ancho / 2 + R) {
    const a = entre((b.x - p.x) / (p.ancho / 2 + 0.1), -1, 1) * 1.08 + entre((p.x - p.ax) * 0.35, -0.14, 0.14), v = rapidez(e);
    b.z = arriba - R;
    b.vx = v * seno(a);
    b.vz = -v * coseno(a);
    endereza(b);
    e.golpes++;
    e.sucesos.push({ t: "pala", x: b.x, z: b.z, n: e.combo });
    e.combo = 0;
  } else if (e.escudo && b.vz > 0 && b.z + R >= TAB.escudo) {
    b.z = TAB.escudo - R;
    b.vz = -b.vz;
    e.escudo = false;
    e.sucesos.push({ t: "escudo", x: b.x, z: b.z });
  }
}

function recoge(e: EstadoJerico, t: Regalo) {
  suma(e, "regalos");
  e.puntos += 50;
  if (t === "bocina") e.grito = Math.min(LLENO, e.grito + 34);
  else if (t === "vara") e.vara = DURA.vara;
  else if (t === "llama") e.llama = DURA.llama;
  else if (t === "pluma") e.pluma = DURA.pluma;
  else if (t === "escudo") e.escudo = true;
  else if (t === "pan") e.vidas = Math.min(6, e.vidas + 1);
  else {
    const b = e.bolas[0];
    for (const a of [0.42, -0.42]) {
      const o = { ...b };
      gira(o, a);
      endereza(o);
      e.bolas.push(o);
    }
  }
}

export const JERICO = registra<EstadoJerico>({
  id: "jerico",
  empezar(o) {
    const nivel = NIVELES[o.nivel], uno = Number(o.opciones.muro);
    const e: EstadoJerico = {
      o, nivel, azar: azarConSemilla(o.semilla), fin: null, puntos: 0, n: 0, sucesos: [],
      muros: uno >= 1 && uno <= 7 ? [Math.floor(uno) - 1] : [0, 1, 2, 3, 4, 5, 6], vuelta: 0, fase: "saque", espera: 0,
      pala: { x: 0, ax: 0, ancho: nivel.pala }, bolas: [], ladrillos: [], regalos: [], vidas: nivel.vidas, combo: 0, grito: 0, onda: null,
      vara: 0, llama: 0, pluma: 0, escudo: false, antes: 0, golpes: 0, seco: 0, id: 0, cayo: false, gritos: 0, jugados: 0, cuenta: {},
    };
    levanta(e);
    saque(e);
    return e;
  },
  /** La mano: a dónde va la barra (en sesentaicuatroavos, desde la orilla izquierda) por dos, más uno si tocó para sacar o gritar. */
  cuadro(e, m) {
    e.n++;
    const toca = m % 2 === 1 && e.antes % 2 === 0, p = e.pala;
    e.antes = m;
    p.ax = p.x;
    p.ancho += entre(e.nivel.pala * (e.vara > 0 ? 1.45 : 1) - p.ancho, -0.06, 0.06);
    p.x = entre(p.x + entre(Math.floor(m / 2) / 64 - A - p.x, -0.95, 0.95), p.ancho / 2 - A, A - p.ancho / 2);
    for (const b of e.bolas) (b.ax = b.x), (b.az = b.z);
    for (const r of e.regalos) r.az = r.z;

    if (e.fase === "saque") {
      const b = e.bolas[0];
      b.x = p.x;
      if (!toca) return;
      const a = (e.azar() < 0.5 ? -1 : 1) * (0.14 + e.azar() * 0.4), v = rapidez(e);
      b.vx = v * seno(a);
      b.vz = -v * coseno(a);
      e.fase = "juego";
      e.sucesos.push({ t: "saque", x: b.x, z: b.z });
      return;
    }
    if (e.fase !== "juego") {
      if (--e.espera > 0) return;
      if (e.fase === "cae") {
        if (e.vidas > 0) return saque(e);
        e.fin = e.muros.length > 1 && e.vuelta >= 3 ? 0.5 : 0;
      } else if (e.vuelta + 1 >= e.muros.length) e.fin = 1;
      else {
        e.vuelta++;
        Object.assign(e, { cayo: false, gritos: 0, escudo: false });
        if (e.muros[e.vuelta] === 6) e.grito = 0;
        levanta(e);
        saque(e);
        e.sucesos.push({ t: "muro", n: e.vuelta });
      }
      return;
    }

    e.jugados++;
    e.seco++;
    if (e.vara) e.vara--;
    if (e.llama) e.llama--;
    if (e.pluma) e.pluma--;
    if (toca && e.grito >= LLENO && e.onda === null) {
      e.grito = 0;
      e.gritos++;
      e.onda = TAB.pala;
      suma(e, "gritos");
      e.sucesos.push({ t: "grito" });
    }
    if (e.onda !== null) {
      const de = e.onda, a = de - 0.4;
      for (const l of e.ladrillos) if (l.v > 0 && l.z <= de && l.z > a) golpea(e, l, "onda");
      e.onda = a < TAB.arriba ? null : a;
    }
    const dt = (e.pluma ? 0.7 : 1) / 120;
    for (let k = 0; k < 2; k++) for (const b of e.bolas) if (b.z <= TAB.pierde) muevete(e, b, dt);
    e.regalos = e.regalos.filter((r) => {
      r.z += 0.062;
      if (Math.abs(r.z - TAB.pala) < 0.55 && Math.abs(r.x - p.x) < p.ancho / 2 + 0.42) {
        recoge(e, r.t);
        e.sucesos.push({ t: "regalo", x: r.x, z: r.z, k: r.t });
        return false;
      }
      return r.z < TAB.pierde;
    });
    if (!quedan(e)) {
      const v = e.muros[e.vuelta] + 1, casa = e.ladrillos.some((l) => l.t === "R" && l.v > 0);
      suma(e, "vueltas");
      if (casa) suma(e, "casas");
      if (!e.cayo) suma(e, "sinCaer");
      if (!e.gritos) suma(e, "callado");
      const gana = 250 * v + (casa ? 500 * v : 0) + (e.cayo ? 0 : 300);
      e.puntos += gana;
      Object.assign(e, { fase: "vuelta", espera: 150, regalos: [], bolas: [], onda: null });
      e.sucesos.push({ t: "vuelta", n: gana, k: casa ? "casa" : "" });
      return;
    }
    e.bolas = e.bolas.filter((b) => b.z <= TAB.pierde);
    if (e.bolas.length) return;
    e.vidas--;
    e.cayo = true;
    suma(e, "caidas");
    Object.assign(e, { fase: "cae", espera: 50, combo: 0, regalos: [], onda: null });
    e.sucesos.push({ t: "cae", n: e.vidas });
  },
  hechos(e) {
    const solo = e.muros.length === 1;
    return { ...e.cuenta, marca: e.puntos, gano: e.fin ?? 0, ...(e.fin === 1 && solo ? { segundos: Math.ceil(e.jugados / 60) } : {}) };
  },
});
