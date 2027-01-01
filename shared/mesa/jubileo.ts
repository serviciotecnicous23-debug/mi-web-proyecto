/**
 * «Jubileo» (pedido de Luis, 31-dic-2026): dar la vuelta a Jerusalén comprando tierras, levantar casas y cobrar renta, con nombre,
 * tablero, números y tarjetas propios (shared/mesa/jubileo-tablero.ts). De 2 a 6 jugadores.
 *
 * - Se tiran dos dados. Donde no hay dueño se compra, y si no la quieres, se subasta. Donde hay dueño se paga renta.
 * - Con las tres tierras de un color la renta se dobla y se pueden levantar casas (hasta cuatro, y luego un palacio), parejo.
 * - Con dobles se tira otra vez; con tres dobles seguidos, a la cárcel. De la cárcel se sale con dobles, pagando o con una tarjeta.
 * - Si falta dinero se venden casas o se empeñan tierras (Nehemías 5:3). Recuperarlas cuesta lo mismo que se recibió: sin interés.
 * - Los tributos y las multas se quedan en el rincón del campo, para quien caiga ahí a espigar (Levítico 23:22).
 * - Lo que lo hace distinto: cada vez que alguien pasa por la puerta de las Ovejas se enciende una lámpara. Con siete, suena la
 *   bocina del jubileo (Levítico 25): las tierras empeñadas vuelven a su dueño sin pagar, salen los presos y por una ronda nadie
 *   cobra renta. Por eso empeñar vale menos cuanto más cerca está (Levítico 25:16).
 * - Gana quien tiene más cuando suena el último jubileo, o el último que queda en la partida larga.
 *
 * El módulo es puro, como todos (shared/mesa.ts): los dados y las tarjetas los pone el azar de la partida. Lo que pasa se anota en
 * `eventos`, con lo que dura cada cosa (`duraJ`), y la pantalla lo cuenta en ese orden.
 */
import type { Verso } from "../ciudad";
import type { AsientoMesa, Azar, JuegoDeMesa, NivelBot, ResultadoMesa } from "../mesa";
import { CAMINOS_J, CARCEL, CASILLAS, DE_GRUPO, ESTANQUES, GRUPOS, MAZOS, RENTA_CAMINO, RENTA_ESTANQUE, SE_COMPRAN, VUELTA, donde, type Mazo, type Tarjeta } from "./jubileo-tablero";

export const JUBILEO = { dinero: 1200, jornal: 150, fianza: 50, lamparas: 7, palacio: 5, tratos: 3, topeTurnos: 700, minPuja: 10 } as const;

export type PorQue = "renta" | "tributo" | "carta" | "obras" | "fianza";
export type Lado = { c: number[]; q: number; /** Cuántas tarjetas para salir de la cárcel. */ l: number };
export type Trato = { de: number; a: number; da: Lado; pide: Lado; /** Quién contesta ahora. */ toca: number; contra: boolean };
/** Lo que va pasando (cada aviso lleva además su número, `n`: por eso los pasos, el nivel de la casa o la lámpara van en `k`). */
export type EvJubileo =
  | { t: "turno" | "otra" | "preso" | "paso" | "fin"; a: number }
  | { t: "dados"; a: number; v: [number, number] }
  | { t: "mueve"; a: number; de: number; k: number }
  | { t: "jornal" | "espiga" | "cobra"; a: number; q: number }
  | { t: "lampara" | "jubileo"; k: number }
  | { t: "paga"; a: number; x: number | null; q: number; por: PorQue; c?: number }
  | { t: "compra" | "empena" | "rescata"; a: number; c: number; q: number }
  | { t: "casa" | "vende"; a: number; c: number; k: number; gratis?: boolean }
  | { t: "carta"; a: number; m: Mazo; k: number }
  | { t: "carcel"; a: number; por: "alguacil" | "dobles" | "carta" }
  | { t: "sale"; a: number; como: "dobles" | "fianza" | "carta" | "jubileo" }
  | { t: "subasta" | "descanso"; a: number; c: number }
  | { t: "puja"; a: number; q: number }
  | { t: "remate"; a: number | null; c: number; q: number }
  | { t: "trato"; x: Trato }
  | { t: "acuerdo"; si: boolean; x: Trato }
  | { t: "debe"; a: number; q: number }
  | { t: "quiebra"; a: number; x: number | null };

export type JugadaJubileo =
  | { t: "tirar" | "fianza" | "usar" | "comprar" | "dejar" | "paso" | "pagar" | "quiebra" | "terminar" | "si" | "no" }
  | { t: "puja"; q: number }
  | { t: "casa" | "vende" | "empena" | "rescata"; c: number }
  | { t: "trato"; a: number; da: Lado; pide: Lado }
  | { t: "contra"; da: Lado; pide: Lado };

type Fase = "tirar" | "comprar" | "subasta" | "pagar" | "cierre" | "trato" | "fin";
export type VistaJubileo = {
  dinero: number[];
  pos: number[];
  /** 0: libre; si no, el turno que lleva preso. */
  preso: number[];
  libres: Mazo[][];
  fuera: boolean[];
  /** Por casilla: de quién es, cuántas casas (5: palacio) y lo que hay que devolver si está empeñada (0: no lo está). */
  dueno: (number | null)[];
  casas: number[];
  empeno: number[];
  turno: number;
  fase: Fase;
  dobles: number;
  otra: boolean;
  dados: [number, number] | null;
  subasta: { c: number; q: number; lider: number | null; siguen: boolean[]; toca: number } | null;
  deuda: { q: number; x: number | null; por: PorQue; c?: number; pasos?: number } | null;
  trato: Trato | null;
  /** Lo que hay para espigar en el rincón del campo. */
  rincon: number;
  lamparas: number;
  jubileos: number;
  /** Con cuántos jubileos termina (0: hasta que quede uno). */
  meta: number;
  /** Los turnos que faltan sin renta. */
  descanso: number;
  tratos: number;
  turnos: number;
  ganador: number | null;
  /** El que se eligió al empezar (las partidas de antes no lo tienen: van tranquilas). */
  ritmo?: Ritmo;
  ev: number;
  eventos: (EvJubileo & { n: number })[];
};
export type EstadoJubileo = VistaJubileo & { asientos: AsientoMesa[]; subastas: boolean; mazos: Record<Mazo, number[]>; vuelve: Fase; no: Record<string, number>; animaMs: number };

// ---------------------------------------------------------------- el ritmo (pedido de Luis, 1-ene-2027: que dé tiempo a leer)
export type Ritmo = "despacio" | "tranquilo" | "rapido";
const RITMOS: Record<Ritmo, number> = { despacio: 1.4, tranquilo: 1, rapido: 0.65 };
/** Cuánto se alarga o se acorta todo, según el ritmo que se eligió. */
export const ritmoDe = (v: { ritmo?: Ritmo }) => RITMOS[v.ritmo ?? "tranquilo"] ?? 1;
/** Lo que se mueve en la mesa, a ritmo tranquilo: lo que ruedan los dados, cada paso y lo que tarda en voltearse una tarjeta. */
export const MS_J = { rueda: 1250, paso: 225, voltea: 1300 } as const;
/**
 * Cuánto dura en la pantalla cada cosa que pasa: lo que se mueve y lo que se tarda en leer su aviso (unas 17 letras por segundo).
 * Lo usan la pantalla, para contarlo, y la sala, para no seguir hasta que se vea. Cada aviso se queda hasta el siguiente: el de los
 * dados se lee mientras camina la ficha, y el último de un turno, mientras el otro piensa y tira.
 */
export function duraJ(x: EvJubileo, ritmo = 1): number {
  const ms = () => {
    switch (x.t) {
      case "turno": return 700;
      case "otra": return 1000;
      case "dados": return MS_J.rueda + 500;
      // (y al llegar, lo que se tarda en ver dónde cayó)
      case "mueve": return MS_J.paso * Math.min(14, Math.abs(x.k)) + 450;
      case "jornal":
      case "espiga": return 2200;
      case "lampara": return 1800;
      case "jubileo": return 7400;
      // (cuando una tarjeta hace pagar a todos, van uno detrás de otro)
      case "paga": return x.por === "carta" && x.x !== null ? 1200 : 1700;
      case "compra":
      case "acuerdo": return 1900;
      case "cobra":
      case "trato":
      case "casa": return 1600;
      case "remate":
      case "descanso": return 2000;
      case "carta": { const t = tarjeta(x.m, x.k); return MS_J.voltea + 58 * (t.titulo.length + t.texto.length); }
      case "carcel": return 2400;
      case "quiebra": return 3000;
      case "puja": return 750;
      case "paso": return 650;
      // (los que suelta el jubileo salen todos a la vez: ya lo dice la fiesta)
      case "sale": return x.como === "jubileo" ? 0 : 1500;
      case "fin": return 0;
      default: return 1500;
    }
  };
  return Math.round(ms() * ritmo);
}
const EVENTOS = 90;
function anota(e: EstadoJubileo, x: EvJubileo) {
  e.ev += 1;
  e.eventos.push({ ...x, n: e.ev });
  if (e.eventos.length > EVENTOS) e.eventos.splice(0, e.eventos.length - EVENTOS);
  e.animaMs += duraJ(x, ritmoDe(e));
}

// ---------------------------------------------------------------- lo que se puede preguntar (también lo usa la pantalla)
type V = VistaJubileo;
export const precioDe = (c: number) => { const k = CASILLAS[c]; return "precio" in k ? k.precio : 0; };
const grupoDe = (c: number) => { const k = CASILLAS[c]; return k.t === "tierra" ? k.g : -1; };
export const costoCasa = (c: number) => GRUPOS[grupoDe(c)]?.casa ?? 0;
export const vivos = (e: V) => e.fuera.flatMap((x, a) => (x ? [] : [a]));
export const tierrasDe = (e: V, a: number) => SE_COMPRAN.filter((c) => e.dueno[c] === a);
/** ¿Tiene las tres del color? */
export const completo = (e: V, a: number, g: number) => g >= 0 && DE_GRUPO[g].every((c) => e.dueno[c] === a);
const conCasas = (e: V, c: number) => grupoDe(c) >= 0 && DE_GRUPO[grupoDe(c)].some((x) => e.casas[x] > 0);
const redondo = (x: number) => Math.round(x / 5) * 5;
/** Lo que dan por empeñarla: menos cuanto más cerca está el jubileo. */
export const valorEmpeno = (e: V, c: number) => redondo(precioDe(c) * (0.6 - 0.05 * e.lamparas));
export const puedeEmpenar = (e: V, a: number, c: number) => e.dueno[c] === a && !e.empeno[c] && !conCasas(e, c);
export const puedeRescatar = (e: V, a: number, c: number) => e.dueno[c] === a && e.empeno[c] > 0 && e.dinero[a] >= e.empeno[c];
/** ¿Cabe una casa ahí? (parejo: ninguna del color puede quedarse atrás, y ninguna empeñada). */
const cabeCasa = (e: V, a: number, c: number) => {
  const g = grupoDe(c);
  return completo(e, a, g) && e.casas[c] < JUBILEO.palacio && DE_GRUPO[g].every((x) => !e.empeno[x] && e.casas[x] >= e.casas[c]);
};
export const puedeConstruir = (e: V, a: number, c: number) => cabeCasa(e, a, c) && e.dinero[a] >= costoCasa(c);
export const puedeVender = (e: V, a: number, c: number) => e.dueno[c] === a && e.casas[c] > 0 && DE_GRUPO[grupoDe(c)].every((x) => e.casas[x] <= e.casas[c]);
/** La renta de una casilla (en los estanques depende de los dados). */
export function rentaDe(e: V, c: number, dados = 7): number {
  const a = e.dueno[c], k = CASILLAS[c];
  if (a === null || e.empeno[c]) return 0;
  if (k.t === "camino") return RENTA_CAMINO[CAMINOS_J.filter((x) => e.dueno[x] === a).length];
  if (k.t === "estanque") return RENTA_ESTANQUE[ESTANQUES.filter((x) => e.dueno[x] === a).length] * dados;
  if (k.t !== "tierra") return 0;
  return e.casas[c] || !completo(e, a, k.g) ? k.renta[e.casas[c]] : k.renta[0] * 2;
}
/** Lo que vale todo lo suyo: el dinero, las tierras y las casas. */
export const patrimonio = (e: V, a: number) => e.dinero[a] + tierrasDe(e, a).reduce((s, c) => s + precioDe(c) - e.empeno[c] + e.casas[c] * costoCasa(c), 0);
/** Todo el dinero que podría juntar vendiendo las casas y empeñando. */
export const podriaJuntar = (e: V, a: number) => e.dinero[a] + tierrasDe(e, a).reduce((s, c) => s + (e.empeno[c] ? 0 : valorEmpeno(e, c)) + (e.casas[c] * costoCasa(c)) / 2, 0);
export const seTrata = (e: V, c: number) => !conCasas(e, c);
const entero = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;
const ladoVale = (e: V, a: number, l: Lado) =>
  !!l && Array.isArray(l.c) && l.c.length <= 28 && new Set(l.c).size === l.c.length && l.c.every((c) => e.dueno[c] === a && seTrata(e, c)) && entero(l.q) && l.q <= e.dinero[a] && entero(l.l) && l.l <= e.libres[a].length;
export const tratoVale = (e: V, de: number, a: number, da: Lado, pide: Lado) =>
  de !== a && e.fuera[a] === false && e.fuera[de] === false && ladoVale(e, de, da) && ladoVale(e, a, pide) && !(da.q && pide.q) && da.c.length + pide.c.length + da.l + pide.l > 0;

// ---------------------------------------------------------------- lo que pasa
const copiar = (e: EstadoJubileo): EstadoJubileo => ({
  ...e, asientos: e.asientos.map((x) => ({ ...x })), dinero: [...e.dinero], pos: [...e.pos], preso: [...e.preso], libres: e.libres.map((l) => [...l]), fuera: [...e.fuera], dueno: [...e.dueno], casas: [...e.casas],
  empeno: [...e.empeno], subasta: e.subasta && { ...e.subasta, siguen: [...e.subasta.siguen] }, deuda: e.deuda && { ...e.deuda }, mazos: { providencia: [...e.mazos.providencia], ofrendas: [...e.mazos.ofrendas] }, no: { ...e.no }, eventos: [...e.eventos], animaMs: 0,
});
const mezclar = (n: number, azar: Azar) => {
  const l = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
};
function terminar(e: EstadoJubileo) {
  if (e.fase === "fin") return;
  const l = vivos(e);
  e.fase = "fin";
  e.subasta = e.deuda = e.trato = null;
  e.ganador = l.reduce((m, a) => (patrimonio(e, a) > patrimonio(e, m) ? a : m), l[0]);
  anota(e, { t: "fin", a: e.ganador });
}
function pasaTurno(e: EstadoJubileo) {
  if (e.fase === "fin") return;
  const n = e.asientos.length;
  do e.turno = (e.turno + 1) % n;
  while (e.fuera[e.turno]);
  e.turnos += 1;
  if (e.turnos >= JUBILEO.topeTurnos) return terminar(e);
  Object.assign(e, { fase: "tirar", dobles: 0, otra: false, tratos: 0, descanso: Math.max(0, e.descanso - 1) });
  anota(e, { t: "turno", a: e.turno });
}
/** Lo de esta jugada ya se resolvió: otra tirada, levantar casas o el turno de otro. */
function sigue(e: EstadoJubileo) {
  if (e.fase === "fin") return;
  const a = e.turno;
  if (e.fuera[a] || e.preso[a]) return pasaTurno(e);
  if (e.otra) {
    e.otra = false;
    e.fase = "tirar";
    return anota(e, { t: "otra", a });
  }
  if (SE_COMPRAN.some((c) => puedeConstruir(e, a, c))) return void (e.fase = "cierre");
  pasaTurno(e);
}
function enciende(e: EstadoJubileo) {
  e.lamparas += 1;
  anota(e, { t: "lampara", k: e.lamparas });
  if (e.lamparas < JUBILEO.lamparas) return;
  e.jubileos += 1;
  anota(e, { t: "jubileo", k: e.jubileos });
  e.lamparas = 0;
  e.empeno.fill(0);
  e.preso.forEach((x, a) => x && !e.fuera[a] && ((e.preso[a] = 0), anota(e, { t: "sale", a, como: "jubileo" })));
  e.descanso = vivos(e).length + 1;
  if (e.meta && e.jubileos >= e.meta) terminar(e);
}
function aLaCarcel(e: EstadoJubileo, por: "alguacil" | "dobles" | "carta") {
  const a = e.turno;
  e.pos[a] = CARCEL;
  e.preso[a] = 1;
  e.otra = false;
  anota(e, { t: "carcel", a, por });
  pasaTurno(e);
}
function mover(e: EstadoJubileo, n: number, azar: Azar, doble = false) {
  const a = e.turno, de = e.pos[a];
  e.pos[a] = (de + n + VUELTA) % VUELTA;
  anota(e, { t: "mueve", a, de, k: n });
  if (de + n >= VUELTA) {
    e.dinero[a] += JUBILEO.jornal;
    anota(e, { t: "jornal", a, q: JUBILEO.jornal });
    enciende(e);
  }
  if (e.fase !== "fin") caer(e, azar, doble);
}
/** Paga, o se queda debiendo hasta juntar el dinero (o quebrar). */
function debe(e: EstadoJubileo, x: number | null, q: number, por: PorQue, c?: number, pasos?: number, azar?: Azar) {
  const a = e.turno;
  if (q <= 0) return sigue(e);
  if (e.dinero[a] < q) {
    e.deuda = { q, x, por, c, pasos };
    e.fase = "pagar";
    return anota(e, { t: "debe", a, q });
  }
  e.dinero[a] -= q;
  if (x === null) e.rincon += q;
  else e.dinero[x] += q;
  e.deuda = null;
  anota(e, { t: "paga", a, x, q, por, c });
  if (por === "fianza") {
    e.preso[a] = 0;
    anota(e, { t: "sale", a, como: "fianza" });
  }
  if (pasos && azar) return mover(e, pasos, azar);
  sigue(e);
}
function caer(e: EstadoJubileo, azar: Azar, doble: boolean) {
  const a = e.turno, c = e.pos[a], k = CASILLAS[c], due = e.dueno[c];
  if (k.t === "alguacil") return aLaCarcel(e, "alguacil");
  if (k.t === "rincon" && e.rincon) {
    e.dinero[a] += e.rincon;
    anota(e, { t: "espiga", a, q: e.rincon });
    e.rincon = 0;
  }
  if (k.t === "tributo") return debe(e, null, k.q, "tributo");
  if (k.t === "carta") return sacar(e, k.m, azar);
  if (!("precio" in k) || due === a) return sigue(e);
  if (due === null) return void (e.fase = "comprar");
  if (e.empeno[c]) return sigue(e);
  if (e.descanso) {
    anota(e, { t: "descanso", a, c });
    return sigue(e);
  }
  debe(e, due, rentaDe(e, c, e.dados ? e.dados[0] + e.dados[1] : 7) * (doble ? 2 : 1), "renta", c);
}
export const tarjeta = (m: Mazo, k: number): Tarjeta => MAZOS[m].cartas[k];
/** Quién tiene menos dinero (o más, con `s` = −1) entre los que siguen. */
const elDe = (e: V, s: 1 | -1) => vivos(e).reduce((m, a) => (s * (e.dinero[a] - e.dinero[m]) < 0 ? a : m));
function regala(e: EstadoJubileo, de: number, a: number, q: number) {
  const x = Math.min(q, e.dinero[de]);
  if (x <= 0 || de === a) return;
  e.dinero[de] -= x;
  e.dinero[a] += x;
  anota(e, { t: "paga", a: de, x: a, q: x, por: "carta" });
}
const recibe = (e: EstadoJubileo, a: number, q: number) => ((e.dinero[a] += q), anota(e, { t: "cobra", a, q }));
function sacar(e: EstadoJubileo, m: Mazo, azar: Azar) {
  const a = e.turno, mazo = e.mazos[m], k = mazo.shift()!, { e: x } = tarjeta(m, k), otros = vivos(e).filter((b) => b !== a);
  anota(e, { t: "carta", a, m, k });
  if (x.t !== "libre") mazo.push(k);
  const mias = tierrasDe(e, a);
  switch (x.t) {
    case "libre": e.libres[a].push(m); break;
    case "cobra": recibe(e, a, x.q); break;
    case "paga": return debe(e, null, x.q, "carta");
    case "decima": return debe(e, null, Math.min(150, redondo(e.dinero[a] / 10)), "carta");
    case "obras": return debe(e, null, mias.reduce((s, c) => s + (e.casas[c] === JUBILEO.palacio ? x.palacio : e.casas[c] * x.casa), 0), "obras");
    case "deCada": otros.forEach((b) => regala(e, b, a, x.q)); break;
    case "aCada": otros.forEach((b) => regala(e, a, b, x.q)); break;
    case "rico": { const r = elDe(e, -1); vivos(e).forEach((b) => regala(e, r, b, x.q)); break; }
    case "pobre": recibe(e, elDe(e, 1), x.q); break;
    case "alPobre": regala(e, a, elDe(e, 1), x.q); break;
    case "porTierra": if (mias.length) recibe(e, a, Math.min(180, x.q * mias.length)); break;
    case "va": return mover(e, (donde(x.a) - e.pos[a] + VUELTA) % VUELTA || VUELTA, azar);
    case "salida": return mover(e, VUELTA - e.pos[a], azar);
    case "pasos": return mover(e, x.n, azar);
    case "camino": { const c = CAMINOS_J.find((y) => y > e.pos[a]) ?? CAMINOS_J[0]; return mover(e, (c - e.pos[a] + VUELTA) % VUELTA, azar, true); }
    case "carcel": return aLaCarcel(e, "carta");
    case "otraVez": e.otra = true; break;
    case "lampara": enciende(e); break;
    case "casa": {
      const c = SE_COMPRAN.filter((y) => cabeCasa(e, a, y)).sort((y, z) => precioDe(z) - precioDe(y))[0];
      if (c === undefined) recibe(e, a, 60);
      else {
        e.casas[c] += 1;
        anota(e, { t: "casa", a, c, k: e.casas[c], gratis: true });
      }
      break;
    }
    case "rescate": {
      const c = mias.filter((y) => e.empeno[y]).sort((y, z) => e.empeno[z] - e.empeno[y])[0];
      if (c === undefined) recibe(e, a, 50);
      else {
        e.empeno[c] = 0;
        anota(e, { t: "rescata", a, c, q: 0 });
      }
    }
  }
  sigue(e);
}
function tirar(e: EstadoJubileo, azar: Azar) {
  const a = e.turno, d = () => 1 + Math.min(5, Math.floor(azar() * 6)), v: [number, number] = [d(), d()], iguales = v[0] === v[1], n = v[0] + v[1];
  e.dados = v;
  anota(e, { t: "dados", a, v });
  if (e.preso[a]) {
    if (iguales) {
      e.preso[a] = 0;
      anota(e, { t: "sale", a, como: "dobles" });
      return mover(e, n, azar);
    }
    if (e.preso[a] >= 3) return debe(e, null, JUBILEO.fianza, "fianza", undefined, n, azar);
    e.preso[a] += 1;
    anota(e, { t: "preso", a });
    return pasaTurno(e);
  }
  e.dobles = iguales ? e.dobles + 1 : 0;
  if (e.dobles >= 3) return aLaCarcel(e, "dobles");
  e.otra = iguales;
  mover(e, n, azar);
}

// ---------------------------------------------------------------- subasta, tratos y quiebra
function abreSubasta(e: EstadoJubileo, c: number) {
  const siguen = e.fuera.map((x) => !x);
  e.subasta = { c, q: 0, lider: null, siguen, toca: e.turno };
  e.fase = "subasta";
  anota(e, { t: "subasta", a: e.turno, c });
  sigueSubasta(e);
}
function sigueSubasta(e: EstadoJubileo) {
  const s = e.subasta!, n = e.asientos.length;
  // quien ya no puede subir la oferta, se queda fuera solo
  s.siguen.forEach((x, a) => x && a !== s.lider && e.dinero[a] < s.q + JUBILEO.minPuja && (s.siguen[a] = false));
  const quedan = s.siguen.flatMap((x, a) => (x ? [a] : []));
  if (!quedan.length || (quedan.length === 1 && s.lider === quedan[0])) {
    const { lider: a, c, q } = s;
    e.subasta = null;
    if (a !== null) {
      e.dinero[a] -= q;
      e.dueno[c] = a;
    }
    anota(e, { t: "remate", a, c, q });
    return sigue(e);
  }
  do s.toca = (s.toca + 1) % n;
  while (!s.siguen[s.toca] || s.toca === s.lider);
}
function cumple(e: EstadoJubileo, x: Trato) {
  const pasa = (de: number, a: number, l: Lado) => {
    for (const c of l.c) e.dueno[c] = a;
    e.dinero[de] -= l.q;
    e.dinero[a] += l.q;
    for (let i = 0; i < l.l; i++) e.libres[a].push(e.libres[de].pop()!);
  };
  pasa(x.de, x.a, x.da);
  pasa(x.a, x.de, x.pide);
}
function quiebra(e: EstadoJubileo) {
  const a = e.turno, x = e.deuda?.x ?? null;
  for (const c of tierrasDe(e, a)) {
    e.dinero[a] += (e.casas[c] * costoCasa(c)) / 2;
    e.casas[c] = 0;
    e.dueno[c] = x;
    if (x === null) e.empeno[c] = 0;
  }
  if (x === null) e.rincon += e.dinero[a];
  else e.dinero[x] += e.dinero[a];
  for (const m of e.libres[a]) x === null ? e.mazos[m].push(MAZOS[m].cartas.findIndex((t) => t.e.t === "libre")) : e.libres[x].push(m);
  e.libres[a] = [];
  e.dinero[a] = 0;
  e.fuera[a] = true;
  e.deuda = null;
  anota(e, { t: "quiebra", a, x });
  if (vivos(e).length < 2) return terminar(e);
  pasaTurno(e);
}

// ---------------------------------------------------------------- las jugadas
const quienToca = (e: V) => (e.fase === "fin" ? null : e.fase === "subasta" ? e.subasta!.toca : e.fase === "trato" ? e.trato!.toca : e.turno);
const S = (t: "tirar" | "fianza" | "usar" | "comprar" | "dejar" | "paso" | "pagar" | "quiebra" | "terminar" | "si" | "no"): JugadaJubileo => ({ t });
/** Vender casas y empeñar; y además, si se puede, levantar casas y recuperar tierras. */
function arreglos(e: V, a: number, todo: boolean): JugadaJubileo[] {
  return tierrasDe(e, a).flatMap((c) => [
    ...(todo && puedeConstruir(e, a, c) ? [{ t: "casa", c } as const] : []),
    ...(todo && puedeRescatar(e, a, c) ? [{ t: "rescata", c } as const] : []),
    ...(puedeVender(e, a, c) ? [{ t: "vende", c } as const] : []),
    ...(puedeEmpenar(e, a, c) ? [{ t: "empena", c } as const] : []),
  ]);
}
export function jugadasJubileo(e: V, a: number): JugadaJubileo[] {
  if (quienToca(e) !== a) return [];
  const q = e.dinero[a];
  if (e.fase === "tirar") return [S("tirar"), ...(e.preso[a] ? [...(q >= JUBILEO.fianza ? [S("fianza")] : []), ...(e.libres[a].length ? [S("usar")] : [])] : []), ...arreglos(e, a, true)];
  if (e.fase === "comprar") return [...(q >= precioDe(e.pos[a]) ? [S("comprar")] : []), S("dejar"), ...arreglos(e, a, false)];
  if (e.fase === "subasta") return [S("paso"), { t: "puja", q: e.subasta!.q + JUBILEO.minPuja }];
  if (e.fase === "pagar") return [...(q >= e.deuda!.q ? [S("pagar")] : []), ...arreglos(e, a, false), ...(podriaJuntar(e, a) < e.deuda!.q ? [S("quiebra")] : [])];
  if (e.fase === "trato") return [S("si"), S("no")];
  return [S("terminar"), ...arreglos(e, a, true)];
}
export const puedeTratar = (e: V, a: number) => quienToca(e) === a && (e.fase === "tirar" || e.fase === "cierre" || e.fase === "pagar" || e.fase === "comprar") && e.tratos < JUBILEO.tratos && vivos(e).length > 1;
function vale(e: V, a: number, j: JugadaJubileo): boolean {
  if (!j || quienToca(e) !== a) return false;
  if (j.t === "puja") return e.fase === "subasta" && entero(j.q) && j.q >= e.subasta!.q + JUBILEO.minPuja && j.q <= e.dinero[a];
  if (j.t === "trato") return puedeTratar(e, a) && tratoVale(e, a, j.a, j.da, j.pide);
  if (j.t === "contra") return e.fase === "trato" && !e.trato!.contra && tratoVale(e, a, e.trato!.de, j.da, j.pide);
  return jugadasJubileo(e, a).some((x) => x.t === j.t && (!("c" in x) || x.c === (j as { c: number }).c));
}
const llave = (x: Trato) => `${x.de}>${x.a}:${[...x.pide.c].sort().join(",")}`;

function aplicar(e0: EstadoJubileo, a: number, j: JugadaJubileo, azar: Azar): EstadoJubileo {
  if (!vale(e0, a, j)) return e0;
  const e = copiar(e0);
  switch (j.t) {
    case "tirar": tirar(e, azar); break;
    case "fianza": {
      e.dinero[a] -= JUBILEO.fianza;
      e.rincon += JUBILEO.fianza;
      e.preso[a] = 0;
      anota(e, { t: "paga", a, x: null, q: JUBILEO.fianza, por: "fianza" });
      anota(e, { t: "sale", a, como: "fianza" });
      break;
    }
    case "usar": {
      const m = e.libres[a].pop()!;
      e.mazos[m].push(MAZOS[m].cartas.findIndex((t) => t.e.t === "libre"));
      e.preso[a] = 0;
      anota(e, { t: "sale", a, como: "carta" });
      break;
    }
    case "comprar": {
      const c = e.pos[a], q = precioDe(c);
      e.dinero[a] -= q;
      e.dueno[c] = a;
      anota(e, { t: "compra", a, c, q });
      sigue(e);
      break;
    }
    case "dejar": e.subastas ? abreSubasta(e, e.pos[a]) : sigue(e); break;
    case "puja": {
      Object.assign(e.subasta!, { q: j.q, lider: a });
      anota(e, { t: "puja", a, q: j.q });
      sigueSubasta(e);
      break;
    }
    case "paso": {
      e.subasta!.siguen[a] = false;
      anota(e, { t: "paso", a });
      sigueSubasta(e);
      break;
    }
    case "casa": {
      e.dinero[a] -= costoCasa(j.c);
      e.casas[j.c] += 1;
      anota(e, { t: "casa", a, c: j.c, k: e.casas[j.c] });
      break;
    }
    case "vende": {
      e.dinero[a] += costoCasa(j.c) / 2;
      e.casas[j.c] -= 1;
      anota(e, { t: "vende", a, c: j.c, k: e.casas[j.c] });
      break;
    }
    case "empena": {
      const q = valorEmpeno(e, j.c);
      e.empeno[j.c] = q;
      e.dinero[a] += q;
      anota(e, { t: "empena", a, c: j.c, q });
      break;
    }
    case "rescata": {
      const q = e.empeno[j.c];
      e.dinero[a] -= q;
      e.empeno[j.c] = 0;
      anota(e, { t: "rescata", a, c: j.c, q });
      break;
    }
    case "trato": {
      e.tratos += 1;
      e.trato = { de: a, a: j.a, da: j.da, pide: j.pide, toca: j.a, contra: false };
      e.vuelve = e.fase;
      e.fase = "trato";
      anota(e, { t: "trato", x: e.trato });
      break;
    }
    case "contra": {
      e.trato = { de: a, a: e.trato!.de, da: j.da, pide: j.pide, toca: e.trato!.de, contra: true };
      anota(e, { t: "trato", x: e.trato });
      break;
    }
    case "si":
    case "no": {
      const x = e.trato!;
      // entre la propuesta y la respuesta nadie más juega, pero por si acaso se mira otra vez
      const si = j.t === "si" && tratoVale(e, x.de, x.a, x.da, x.pide);
      if (si) cumple(e, x);
      else e.no[llave(x)] = e.turnos;
      e.trato = null;
      e.fase = e.vuelve;
      anota(e, { t: "acuerdo", si, x });
      break;
    }
    case "pagar": {
      const d = e.deuda!;
      debe(e, d.x, d.q, d.por, d.c, d.pasos, azar);
      break;
    }
    case "quiebra": quiebra(e); break;
    case "terminar": pasaTurno(e);
  }
  return e;
}

// ---------------------------------------------------------------- la computadora
/** Cuánto le sirve a `a` todo lo que tiene: las tierras juntas de un color valen mucho más que sueltas. */
export function fuerza(e: V, a: number): number {
  let v = e.dinero[a] + e.libres[a].length * 30;
  for (const l of DE_GRUPO) {
    const m = l.filter((c) => e.dueno[c] === a);
    if (m.length) v += m.reduce((s, c) => s + precioDe(c) - e.empeno[c] * 0.8 + e.casas[c] * costoCasa(c) * 0.95, 0) * [0, 1, 1.28, 2.15][m.length];
  }
  const cam = CAMINOS_J.filter((c) => e.dueno[c] === a), est = ESTANQUES.filter((c) => e.dueno[c] === a);
  v += cam.reduce((s, c) => s + precioDe(c) - e.empeno[c] * 0.8, 0) * [0, 0.95, 1.2, 1.5, 1.9][cam.length];
  return v + est.reduce((s, c) => s + precioDe(c) - e.empeno[c] * 0.8, 0) * [0, 0.8, 1.15][est.length];
}
/** Lo que vale esa casilla para `a`: lo que le suma, y lo que le quita a quien la necesita. */
function cuantoVale(e: V, a: number, c: number): number {
  const con = (b: number) => { const d = [...e.dueno]; d[c] = b; return fuerza({ ...e, dueno: d }, b); };
  const mio = con(a) - fuerza(e, a);
  const ajeno = Math.max(0, ...vivos(e).filter((b) => b !== a).map((b) => con(b) - fuerza(e, b)));
  return Math.max(mio, ajeno > precioDe(c) * 1.6 ? ajeno * 0.62 : 0);
}
/** Lo que conviene guardar: según lo que cobran las casillas que tiene por delante. */
function reserva(e: V, a: number, nivel: NivelBot): number {
  let espera = 0, peor = 0;
  for (let d = 2; d <= 12; d++) {
    const c = (e.pos[a] + d) % VUELTA, r = e.dueno[c] !== null && e.dueno[c] !== a ? rentaDe(e, c, d) : 0;
    espera += (r * (6 - Math.abs(d - 7))) / 36;
    peor = Math.max(peor, r);
  }
  if (nivel === "facil") return 30;
  // el que juega normal guarda de más; el difícil arriesga cuando todavía no hay casas que teman
  return nivel === "normal" ? Math.min(520, 110 + espera * 1.8 + peor * 0.3) : Math.min(420, 15 + espera * 1.25 + peor * 0.22);
}
/** Lo próximo que conviene vender o empeñar para juntar dinero (también lo usa el botón «Juntar lo que falta»). */
export const paraJuntar = (e: V, a: number): JugadaJubileo | null => {
  // para juntar dinero: primero lo que menos renta deja
  const l = tierrasDe(e, a), cuesta = (c: number) => rentaDe(e, c) / Math.max(1, valorEmpeno(e, c)) + (completo(e, a, grupoDe(c)) ? 5 : 0);
  const emp = l.filter((c) => puedeEmpenar(e, a, c)).sort((x, y) => cuesta(x) - cuesta(y)), ven = l.filter((c) => puedeVender(e, a, c)).sort((x, y) => precioDe(x) - precioDe(y));
  if (emp.length && (!ven.length || !completo(e, a, grupoDe(emp[0])))) return { t: "empena", c: emp[0] };
  if (ven.length) return { t: "vende", c: ven[0] };
  return emp.length ? { t: "empena", c: emp[0] } : null;
};
function dondeConstruye(e: V, a: number, guarda: number): number | null {
  const l = SE_COMPRAN.filter((c) => puedeConstruir(e, a, c) && e.dinero[a] - costoCasa(c) >= guarda);
  const gana = (c: number) => { const k = CASILLAS[c]; return k.t === "tierra" ? (k.renta[e.casas[c] + 1] - k.renta[e.casas[c]]) / costoCasa(c) : 0; };
  return l.length ? l.reduce((m, c) => (gana(c) > gana(m) ? c : m)) : null;
}
const conTrato = (e: V, x: Trato): V => {
  const y = { ...e, dueno: [...e.dueno], dinero: [...e.dinero], libres: e.libres.map((l) => [...l]) } as EstadoJubileo;
  cumple(y, x);
  return y;
};
/** Qué gana cada uno con un trato: [quien lo propone, quien lo recibe]. */
export function balance(e: V, x: Trato): [number, number] {
  const d = conTrato(e, x);
  return [fuerza(d, x.de) - fuerza(e, x.de), fuerza(d, x.a) - fuerza(e, x.a)];
}
const EXIGE: Record<NivelBot, { pide: number; parte: number }> = { facil: { pide: -5, parte: 0 }, normal: { pide: 15, parte: 0.2 }, dificil: { pide: 25, parte: 0.55 } };
/** Lo que un bot tiene que ganar para decir que sí: algo, y una parte de lo que gana el otro. */
const leConviene = (nivel: NivelBot, yo: number, el: number) => yo >= EXIGE[nivel].pide + Math.max(0, el) * EXIGE[nivel].parte;
/** Lo que le parece un trato a quien lo recibe, para que quien lo arma vaya viendo si va bien. */
export function animoDe(e: V, x: Trato): "si" | "casi" | "no" {
  const [el, yo] = balance(e, x);
  return leConviene("dificil", yo, el) ? "si" : leConviene("facil", yo, el) ? "casi" : "no";
}
const nada = (): Lado => ({ c: [], q: 0, l: 0 });
/** Busca con quién completar un color: cambiando una tierra que al otro también le complete, o con dinero. */
function proponeTrato(e: EstadoJubileo, a: number, nivel: NivelBot, azar: Azar): JugadaJubileo | null {
  if (!puedeTratar(e, a) || e.tratos > 0 || azar() > { facil: 0.25, normal: 0.6, dificil: 0.9 }[nivel]) return null;
  const mejor: { v: number; j: JugadaJubileo | null } = { v: 0, j: null };
  DE_GRUPO.forEach((l, g) => {
    const mias = l.filter((c) => e.dueno[c] === a);
    if (mias.length !== 2) return;
    const c = l.find((x) => e.dueno[x] !== a)!, b = e.dueno[c];
    if (b === null || !seTrata(e, c)) return;
    const suNivel = e.asientos[b].bot;
    if (e.turnos - (e.no[`${a}>${b}:${c}`] ?? -99) < (suNivel ? 10 : 18)) return;
    const doy = [null, ...tierrasDe(e, a).filter((y) => grupoDe(y) !== g && seTrata(e, y) && !completo(e, a, grupoDe(y)))];
    const tope = Math.max(0, e.dinero[a] - reserva(e, a, nivel) * 0.8);
    for (const y of doy)
      for (const q of [0, 40, 80, 120, 180, 240, 320, 420, 540, 700]) {
        if (q > tope) break;
        const x: Trato = { de: a, a: b, da: { c: y === null ? [] : [y], q: Math.round(q), l: 0 }, pide: { c: [c], q: 0, l: 0 }, toca: b, contra: false };
        if (!tratoVale(e, a, b, x.da, x.pide)) continue;
        const [yo, el] = balance(e, x);
        // a una persona se le ofrece algo que le sirva de verdad
        if (yo > mejor.v && leConviene(suNivel ?? "normal", el, yo) && yo > 20) Object.assign(mejor, { v: yo, j: { t: "trato", a: b, da: x.da, pide: x.pide } });
      }
  });
  return mejor.j;
}
function contesta(e: EstadoJubileo, a: number, nivel: NivelBot): JugadaJubileo {
  const x = e.trato!, [el, yo] = balance(e, x);
  if (leConviene(nivel, yo, el)) return S("si");
  // casi: le pide un poco más de dinero a quien propuso
  if (!x.contra && nivel !== "facil" && x.pide.c.length && !x.pide.q) {
    for (let mas = 20; mas <= 400; mas += 20) {
      const q = x.da.q + mas;
      if (q > e.dinero[x.de]) break;
      const y: Trato = { ...x, da: { ...x.da, q } }, [el2, yo2] = balance(e, y);
      if (leConviene(nivel, yo2, el2) && el2 > -40) return { t: "contra", da: y.pide, pide: y.da };
    }
  }
  return S("no");
}
function juegaBot(e: EstadoJubileo, a: number, nivel: NivelBot, azar: Azar): JugadaJubileo {
  const guarda = reserva(e, a, nivel), plata = e.dinero[a];
  if (e.fase === "pagar") return plata >= e.deuda!.q ? S("pagar") : (paraJuntar(e, a) ?? S("quiebra"));
  if (e.fase === "trato") return contesta(e, a, nivel);
  if (e.fase === "subasta") {
    const s = e.subasta!, tope = Math.min(plata - (nivel === "dificil" ? guarda * 0.5 : 20), cuantoVale(e, a, s.c) * { facil: 0.7, normal: 0.9, dificil: 1 }[nivel]);
    const sube = Math.max(JUBILEO.minPuja, Math.min(60, redondo((tope - s.q) * (0.2 + azar() * 0.25) / 2) * 2));
    return s.q + JUBILEO.minPuja <= tope ? { t: "puja", q: Math.min(plata, Math.max(s.q + JUBILEO.minPuja, Math.min(Math.floor(tope / 10) * 10, Math.round((s.q + sube) / 10) * 10))) } : S("paso");
  }
  if (e.fase === "comprar") {
    const c = e.pos[a], p = precioDe(c), v = cuantoVale(e, a, c);
    if (plata >= p) return (nivel === "facil" ? azar() < 0.82 : plata - p >= guarda * (nivel === "normal" ? 0.7 : 0.3) || v > p * 1.7) ? S("comprar") : S("dejar");
    // empeña algo si con esto junta el color
    if (nivel !== "facil" && v > p * 1.8 && podriaJuntar(e, a) >= p + 60) return paraJuntar(e, a) ?? S("dejar");
    return S("dejar");
  }
  if (e.fase === "tirar" && e.preso[a]) {
    // al principio conviene salir a comprar; con el tablero lleno de casas, se está más seguro adentro
    const quedan = SE_COMPRAN.filter((c) => e.dueno[c] === null).length, peligro = guarda > 260;
    if (nivel === "facil" || (!peligro && quedan > 3)) {
      if (e.libres[a].length) return S("usar");
      if (plata >= JUBILEO.fianza + 80) return S("fianza");
    }
  }
  const c = azar() < { facil: 0.45, normal: 0.2, dificil: 0 }[nivel] ? null : dondeConstruye(e, a, guarda);
  if (c !== null) return { t: "casa", c };
  const res = tierrasDe(e, a).filter((x) => puedeRescatar(e, a, x) && plata - e.empeno[x] > guarda * 1.3 + 60).sort((x, y) => rentaDe(e, y) - rentaDe(e, x))[0];
  if (res !== undefined && e.lamparas < 5) return { t: "rescata", c: res };
  if (e.fase === "tirar" && !e.preso[a]) {
    const t = proponeTrato(e, a, nivel, azar);
    if (t) return t;
  }
  return e.fase === "cierre" ? S("terminar") : S("tirar");
}

const VERSO: Verso = { text: "pregonaréis libertad en la tierra a todos sus moradores; ese año os será de jubileo", ref: "Levítico 25:10" };

export const JUBILEO_MESA: JuegoDeMesa<EstadoJubileo, JugadaJubileo, VistaJubileo> = {
  id: "jubileo",
  nombre: "Jubileo",
  icono: "🏘️",
  corto: "Compra tierras por Jerusalén, levanta casas y cobra renta antes de que suene la bocina.",
  como: [
    "Tira los dos dados y avanza. Si la tierra no tiene dueño, cómprala; si no la quieres, se subasta entre todos.",
    "Si tiene dueño, le pagas la renta. Con las tres tierras de un color la renta se dobla y puedes levantar casas; después de cuatro, un palacio.",
    "Haz tratos con los demás: cambia tierras y dinero para completar tus colores. Con dobles tiras otra vez, pero con tres seguidos vas a la cárcel.",
    "Si te falta dinero, vende casas o empeña tierras. Los tributos se guardan en el rincón del campo, para quien caiga ahí.",
    "Cada vuelta enciende una lámpara. Con siete suena el jubileo: vuelven las tierras empeñadas, salen los presos y por una ronda nadie cobra renta. Gana quien más tiene al sonar el último.",
  ],
  verso: VERSO,
  min: 2,
  max: 6,
  modo: "turnos",
  relojMs: 90_000,
  pensarMs: { facil: [450, 900], normal: [450, 900], dificil: [450, 950] },
  ancha: true,
  opciones: [
    { id: "ritmo", nombre: "Ritmo", valores: [{ id: "despacio", nombre: "Lento" }, { id: "tranquilo", nombre: "Tranquilo" }, { id: "rapido", nombre: "Rápido" }], inicial: "tranquilo" },
    { id: "dura", nombre: "La partida termina", valores: [{ id: "2", nombre: "En el segundo jubileo (corta)" }, { id: "3", nombre: "En el tercer jubileo" }, { id: "5", nombre: "En el quinto jubileo (larga)" }, { id: "0", nombre: "Cuando quede uno solo" }], inicial: "3" },
    { id: "reparto", nombre: "Para empezar", valores: [{ id: "0", nombre: "Sin tierras" }, { id: "3", nombre: "Tres tierras para cada uno (más rápida)" }], inicial: "0" },
    { id: "subasta", nombre: "Si alguien no compra", valores: [{ id: "si", nombre: "Se subasta entre todos" }, { id: "no", nombre: "Se queda sin dueño" }], inicial: "si" },
  ],
  estadoInicial(asientos, azar, opciones) {
    const n = asientos.length, ceros = () => new Array<number>(n).fill(0), por = <T>(x: T) => new Array<T>(VUELTA).fill(x);
    const dueno = por<number | null>(null);
    const ritmo = (Object.keys(RITMOS) as Ritmo[]).find((r) => r === opciones?.ritmo) ?? "tranquilo", empieza = { t: "turno", a: 0 } as const;
    if (opciones?.reparto === "3") mezclar(SE_COMPRAN.length, azar).slice(0, n * 3).forEach((i, k) => (dueno[SE_COMPRAN[i]] = k % n));
    return {
      asientos: asientos.map((x) => ({ ...x })), dinero: ceros().map(() => JUBILEO.dinero), pos: ceros(), preso: ceros(), libres: ceros().map(() => []), fuera: ceros().map(() => false), dueno, casas: por(0), empeno: por(0), turno: 0, fase: "tirar",
      dobles: 0, otra: false, dados: null, subasta: null, deuda: null, trato: null, rincon: 0, lamparas: 0, jubileos: 0, meta: ["2", "3", "5", "0"].includes(String(opciones?.dura)) ? Number(opciones!.dura) : 3, descanso: 0, tratos: 0, turnos: 0, ganador: null,
      subastas: opciones?.subasta !== "no", mazos: { providencia: mezclar(MAZOS.providencia.cartas.length, azar), ofrendas: mezclar(MAZOS.ofrendas.cartas.length, azar) }, vuelve: "tirar", no: {}, ritmo, ev: 1, eventos: [{ ...empieza, n: 1 }], animaMs: duraJ(empieza, RITMOS[ritmo]),
    };
  },
  turnoDe: quienToca,
  jugadasValidas: jugadasJubileo,
  esValida: vale,
  aplicar,
  terminado(e): ResultadoMesa | null {
    if (e.fase !== "fin" || e.ganador === null) return null;
    const puntos = e.asientos.map((_, a) => (e.fuera[a] ? 0 : patrimonio(e, a)));
    return { ganadores: [e.ganador], puntos, detalle: e.asientos.map((_, a) => (e.fuera[a] ? "Se quedó sin nada" : `${puntos[a].toLocaleString("es-419")} siclos`)), titulo: e.meta && vivos(e).length > 1 ? "¡Suena el último jubileo!" : "¡Se quedó con toda la ciudad!" };
  },
  vistaPara(e) {
    const { asientos: _a, subastas: _s, mazos: _m, vuelve: _v, no: _n, animaMs: _ms, ...v } = e;
    return v;
  },
  jugadaDeBot: juegaBot,
  jugadaPorTiempo(e, a, azar) {
    if (e.fase === "trato") return S("no");
    if (e.fase === "subasta") return S("paso");
    if (e.fase === "cierre") return S("terminar");
    if (e.fase === "tirar") return S("tirar");
    if (e.fase === "comprar") return e.dinero[a] >= precioDe(e.pos[a]) + 100 ? S("comprar") : S("dejar");
    return juegaBot(e, a, "normal", azar);
  },
  cambiarAsiento: (e, a, nuevo) => ({ ...e, asientos: e.asientos.map((x, i) => (i === a ? { ...nuevo } : x)) }),
  esperaMs: (e) => e.animaMs,
};
/** Lo que recibiría cada lado de un trato vacío (para la pantalla). */
export const ladoVacio = nada;
