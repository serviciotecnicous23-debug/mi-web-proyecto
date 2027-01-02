/**
 * Las reglas del pool: bola 8 y bola 9 (pedido de Luis, 2-ene-2027; docs/pool.md). Las bolas se mueven en `pool-fisica.ts`, la computadora
 * piensa en `pool-bot.ts` y el juego para las salas se arma en `pool.ts`.
 */
import type { AsientoMesa, Azar } from "../mesa";
import { ANCHO, Billar, D, LARGO, R, TRONERAS, VUELTA, bola, type Golpe, type Hecho, type Tronera } from "./pool-fisica";

export type Modalidad = "ocho" | "nueve";
export type Grupo = "lisas" | "rayadas";
export type Pano = "verde" | "azul" | "vino";
export type Lado = 0 | 1;
/** Una bola en la mesa: su número y su lugar, en centésimas de milímetro (enteros, para guardarla y mandarla igual). */
export type Puesta = [n: number, x: number, y: number];
export const UNO = 100_000;

/** `x`, `y`: dónde pongo la blanca si la tengo en la mano. `t`: la tronera que canto para la 8. */
export type TiroPool = Golpe & { x?: number; y?: number; t?: number };
/** «tiempo»: se le acabó el tiempo; el otro juega con la blanca en la mano. */
export type JugadaPool = TiroPool | "tiempo";

/** Cayó la blanca, no tocó nada, tocó primero otra, nada llegó a una banda, el saque no abrió, se acabó el tiempo. */
export type Falta = "blanca" | "nada" | "otra" | "banda" | "saque" | "tiempo";
/** Metió la 8 o la 9; la 8 antes de tiempo, con falta o en otra tronera. */
export type Porque = "ocho" | "nueve" | "antes" | "falta" | "tronera";

export type UltimoTiro = {
  de: Lado;
  /** La mesa antes de pegar, con la blanca donde la puso. */
  antes: Puesta[];
  tiro: Golpe | null;
  canto?: number;
  /** Lo que cayó, en orden: bola y tronera. */
  caen: [number, number][];
  falta: Falta | null;
  sigue: boolean;
  /** Lo que se movieron las bolas, en milésimas de segundo (lo que se ve lo dice `seVe`). */
  dura: number;
  saque: boolean;
  /** La 8 o la 9 que cayó y volvió a la mesa. */
  vuelve?: number;
  /** Con este tiro se repartieron las lisas y las rayadas. */
  reparte?: Grupo;
  /** De las que metió bien: cuántas tocaron banda antes y cuántas entraron empujadas por otra. */
  bandas: number;
  combinadas: number;
};
export type EstadoPool = {
  mod: Modalidad;
  /** Hay que cantar la tronera de la 8. */
  canta: boolean;
  /** La raya para apuntar: larga (se ve a dónde va la bola) o corta. */
  guia: "larga" | "corta";
  /** El color del paño: no cambia nada del juego. */
  pano: Pano;
  mesa: Puesta[];
  turno: Lado;
  saque: boolean;
  /** La blanca se puede poner detrás de la línea (al sacar) o en cualquier parte (falta del otro). */
  mano: null | "linea" | "libre";
  grupos: [Grupo | null, Grupo | null];
  /** Las que lleva metidas bien en este turno. */
  racha: number;
  faltas: [number, number];
  metidas: [number, number];
  tiros: number;
  ultimo: UltimoTiro | null;
  gano: Lado | null;
  porque: Porque | null;
  asientos: AsientoMesa[];
};
export type VistaPool = Omit<EstadoPool, "asientos">;

export const esDe = (n: number, g: Grupo | null) => (g === "lisas" ? n > 0 && n < 8 : g === "rayadas" ? n > 8 : n > 0 && n !== 8);
const otroGrupo = (g: Grupo): Grupo => (g === "lisas" ? "rayadas" : "lisas");
/** La línea del saque y el punto donde va la primera bola. */
export const LINEA = -Math.round((LARGO / 2) * UNO);
export const PUNTO = -LINEA;
const DU = Math.round(D * UNO);

/** Las bolas que puedo tocar primero. */
export function buenas(e: Pick<EstadoPool, "mod" | "mesa" | "grupos" | "saque">, a: number): number[] {
  const hay = e.mesa.map(([n]) => n).filter((n) => n > 0);
  if (e.mod === "nueve") return hay.length ? [Math.min(...hay)] : [];
  if (e.saque) return hay;
  const g = e.grupos[a], mias = hay.filter((n) => esDe(n, g));
  return mias.length ? mias : [8];
}
/** ¿Ya voy por la 8? */
export const porLaOcho = (e: Pick<EstadoPool, "mod" | "mesa" | "grupos">, a: number) => e.mod === "ocho" && !!e.grupos[a] && !e.mesa.some(([n]) => esDe(n, e.grupos[a]));
/** ¿Hay que decir en qué tronera? */
export const hayQueCantar = (e: Pick<EstadoPool, "mod" | "mesa" | "grupos" | "canta">, a: number) => e.canta && porLaOcho(e, a);

/** ¿No hay ninguna bola en ese punto? `menos`: la que no cuenta, porque es la que se está poniendo. */
const suelto = (mesa: Puesta[], x: number, y: number, menos = -1) => mesa.every(([n, bx, by]) => n === menos || (bx - x) * (bx - x) + (by - y) * (by - y) >= (DU + 2) * (DU + 2));
/** ¿Cabe la blanca ahí? */
export function cabe(e: Pick<EstadoPool, "mesa" | "mano">, x: number, y: number): boolean {
  if (!Number.isInteger(x) || !Number.isInteger(y)) return false;
  if (Math.abs(x) > (LARGO - R) * UNO || Math.abs(y) > (ANCHO - R) * UNO || (e.mano === "linea" && x > LINEA)) return false;
  return suelto(e.mesa, x, y, 0);
}
/** El sitio libre más cercano a ese punto, a lo largo de la mesa, para la bola que vuelve. */
function libre(mesa: Puesta[], x: number, hacia: 1 | -1): number {
  for (let k = 0; k < 400; k++)
    for (const s of k ? [hacia, -hacia] : [hacia]) {
      const px = x + s * k * 500;
      if (Math.abs(px) <= (LARGO - R) * UNO && suelto(mesa, px, 0)) return px;
    }
  return x;
}

/** El triángulo de la 8 (ella en el medio y una de cada grupo en las esquinas) o el rombo de la 9 (la 1 adelante y la 9 en el medio). */
export function arma(mod: Modalidad, azar: Azar): Puesta[] {
  const baraja = (l: number[]) => {
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(azar() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
  const filas = mod === "ocho" ? [1, 2, 3, 4, 5] : [1, 2, 3, 2, 1];
  let orden: number[];
  if (mod === "ocho") {
    const lisas = baraja([1, 2, 3, 4, 5, 6, 7]), rayadas = baraja([9, 10, 11, 12, 13, 14, 15]);
    const esquinas = azar() < 0.5 ? [lisas.pop()!, rayadas.pop()!] : [rayadas.pop()!, lisas.pop()!];
    const resto = baraja([...lisas, ...rayadas]);
    orden = Array.from({ length: 15 }, (_, i) => (i === 4 ? 8 : i === 10 ? esquinas[0] : i === 14 ? esquinas[1] : resto.pop()!));
  } else {
    const resto = baraja([2, 3, 4, 5, 6, 7, 8]);
    orden = Array.from({ length: 9 }, (_, i) => (i === 0 ? 1 : i === 4 ? 9 : resto.pop()!));
  }
  const mesa: Puesta[] = [[0, LINEA, 0]];
  let k = 0;
  // pegadas, pero nunca del todo iguales (ni encimadas): cada saque abre distinto
  const poco = () => Math.floor(azar() * 5);
  filas.forEach((son, f) => {
    for (let c = 0; c < son; c++) mesa.push([orden[k++], PUNTO + Math.round(f * (DU + 8) * 0.8660254) + poco(), Math.round((c - (son - 1) / 2) * (DU + 8)) + poco() - 2]);
  });
  return mesa.sort((p, q) => p[0] - q[0]);
}

export function empieza(asientos: AsientoMesa[], azar: Azar, opciones?: Record<string, unknown>): EstadoPool {
  const mod: Modalidad = opciones?.modalidad === "nueve" ? "nueve" : "ocho";
  return {
    mod, canta: mod === "ocho" && opciones?.canto === "cantada", guia: opciones?.guia === "corta" ? "corta" : "larga",
    pano: opciones?.pano === "azul" || opciones?.pano === "vino" ? opciones.pano : "verde", mesa: arma(mod, azar), turno: 0, saque: true, mano: "linea", grupos: [null, null],
    racha: 0, faltas: [0, 0], metidas: [0, 0], tiros: 0, ultimo: null, gano: null, porque: null, asientos,
  };
}

const entero = (v: unknown, a: number, b: number) => typeof v === "number" && Number.isInteger(v) && v >= a && v <= b;
/** Por qué no vale, o null si vale. */
export function porQueNoVale(e: EstadoPool, a: number, j: unknown): string | null {
  if (e.gano !== null) return "La partida terminó.";
  if (a !== e.turno) return "Todavía no es tu turno.";
  if (j === "tiempo") return null;
  if (!j || typeof j !== "object") return "Ese tiro no vale.";
  const t = j as TiroPool;
  if (!entero(t.a, 0, VUELTA - 1) || !entero(t.f, 1, 1000) || !entero(t.l, -100, 100) || !entero(t.h, -100, 100)) return "Ese tiro no vale.";
  if (t.x !== undefined || t.y !== undefined) {
    if (!e.mano) return "La blanca no se puede mover.";
    // (donde quedó la puede dejar siempre, aunque sea en la boca de una tronera)
    const [, bx, by] = e.mesa[0];
    if (!(t.x === bx && t.y === by) && !cabe(e, t.x!, t.y!)) return "Ahí no cabe la blanca.";
  }
  if (t.t !== undefined && !entero(t.t, 0, 5)) return "Ese tiro no vale.";
  return hayQueCantar(e, a) && t.t === undefined ? "Toca la tronera donde va a entrar la 8." : null;
}

/** ¿Esa banda no es de las que llegan a la tronera? Rozar la orilla al entrar no es meterla por banda. */
const deLejos = (x: number, y: number, t: Tronera) => (Math.abs(y) > ANCHO - 1e-3 && y * t.y < 0) || (Math.abs(x) > LARGO - 1e-3 && x * t.x <= 0);

/** Lo que dice un tiro: qué tocó primero, qué cayó y si algo llegó a una banda. */
export function lee(hechos: Hecho[]) {
  let primera: number | null = null, cuando = 0, banda = false, porBanda = false;
  const caen: [number, number][] = [], toques: [n: number, x: number, y: number][] = [], orillas = new Set<number>(), conBanda = new Set<number>(), empujadas = new Set<number>();
  for (const h of hechos) {
    if (h.k === "choque") {
      if (primera === null && (h.a === 0 || h.b === 0)) (primera = h.a || h.b), (cuando = h.t);
      else if (h.a !== 0 && h.b !== 0) for (const n of [h.a, h.b]) if (n !== primera) empujadas.add(n);
    } else if (h.k === "banda") {
      if (h.a !== 0) orillas.add(h.a);
      if (!h.boca) {
        if (h.a !== 0) toques.push([h.a, h.x, h.y]);
        else if (primera === null) porBanda = true;
      }
      if (primera !== null && h.t >= cuando) banda = true;
    } else {
      caen.push([h.a, h.en]);
      if (toques.some(([n, x, y]) => n === h.a && deLejos(x, y, TRONERAS[h.en]))) conBanda.add(h.a);
    }
  }
  // (`conBanda`: las que entraron después de rebotar; `porBanda`: la blanca llegó por una banda a la primera que tocó)
  return { primera, caen, banda, orillas: orillas.size, conBanda, porBanda, empujadas };
}

export function juega(e: EstadoPool, a: Lado, j: JugadaPool): EstadoPool {
  const otro = (1 - a) as Lado, faltas = (): [number, number] => (a === 0 ? [e.faltas[0] + 1, e.faltas[1]] : [e.faltas[0], e.faltas[1] + 1]);
  if (j === "tiempo") {
    const ultimo: UltimoTiro = { de: a, antes: e.mesa, tiro: null, caen: [], falta: "tiempo", sigue: false, dura: 0, saque: e.saque, bandas: 0, combinadas: 0 };
    return { ...e, turno: otro, mano: e.saque ? "linea" : "libre", racha: 0, faltas: faltas(), ultimo };
  }
  const antes: Puesta[] = j.x === undefined ? e.mesa : e.mesa.map((p) => (p[0] === 0 ? [0, j.x!, j.y!] : p));
  const b = new Billar(antes.map(([n, x, y]) => bola(n, x / UNO, y / UNO)));
  b.golpea(j);
  b.corre();
  const l = lee(b.hechos), cae = new Set(l.caen.map(([n]) => n)), sinBlanca = cae.has(0);
  const bien = buenas(e, a), ochoYa = porLaOcho(e, a);
  const falta: Falta | null = sinBlanca ? "blanca"
    : l.primera === null ? "nada"
    : e.saque ? (e.mod === "nueve" && l.primera !== bien[0] ? "otra" : l.orillas < 4 && !l.caen.length ? "saque" : null)
    : !(e.mod === "ocho" && !e.grupos[a] ? l.primera !== 8 : bien.includes(l.primera)) ? "otra"
    : !l.caen.length && !l.banda ? "banda" : null;

  let mesa: Puesta[] = b.bolas.filter((q) => q.en < 0).map((q) => [q.n, Math.round(q.x * UNO), Math.round(q.y * UNO)]);
  let gano: Lado | null = null, porque: Porque | null = null, vuelve: number | undefined, reparte: Grupo | undefined;
  let grupos = e.grupos;
  if (e.mod === "nueve") {
    if (cae.has(9)) falta ? (vuelve = 9) : ((gano = a), (porque = "nueve"));
  } else if (cae.has(8)) {
    if (e.saque) vuelve = 8;
    else if (ochoYa && !falta && (!e.canta || l.caen.find(([n]) => n === 8)![1] === j.t)) (gano = a), (porque = "ocho");
    else (gano = otro), (porque = !ochoYa ? "antes" : falta ? "falta" : "tronera");
  }
  if (e.mod === "ocho" && !e.saque && !falta && !grupos[a]) {
    const una = l.caen.find(([n]) => n !== 0 && n !== 8);
    if (una) {
      reparte = esDe(una[0], "lisas") ? "lisas" : "rayadas";
      grupos = a === 0 ? [reparte, otroGrupo(reparte)] : [otroGrupo(reparte), reparte];
    }
  }
  if (vuelve) mesa.push([vuelve, libre(mesa, PUNTO, 1), 0]);
  if (sinBlanca) mesa.push([0, libre(mesa, LINEA, -1), 0]);
  mesa = mesa.sort((p, q) => p[0] - q[0]);
  const mias = falta ? [] : l.caen.filter(([n]) => n > 0 && n !== vuelve && (e.mod === "nueve" || e.saque || n === 8 || esDe(n, grupos[a]))).map(([n]) => n);
  // la 8 que cae en el saque vuelve a la mesa, y quien sacó sigue tirando
  const sigue = gano === null && !falta && (mias.length > 0 || vuelve === 8);
  const metidas: [number, number] = [e.metidas[0] + (a === 0 ? mias.length : 0), e.metidas[1] + (a === 1 ? mias.length : 0)];
  const ultimo: UltimoTiro = {
    de: a, antes, tiro: { a: j.a, f: j.f, l: j.l, h: j.h }, ...(j.t === undefined ? {} : { canto: j.t }), caen: l.caen, falta, sigue, dura: Math.round(b.t * 1000), saque: e.saque,
    ...(vuelve ? { vuelve } : {}), ...(reparte ? { reparte } : {}),
    bandas: e.saque ? 0 : mias.filter((n) => l.conBanda.has(n) || (n === l.primera && l.porBanda)).length, combinadas: e.saque ? 0 : mias.filter((n) => n !== l.primera && l.empujadas.has(n)).length,
  };
  return {
    ...e, mesa, grupos, saque: false, turno: sigue || gano !== null ? a : otro, mano: gano === null && falta ? "libre" : null, racha: sigue ? e.racha + mias.length : 0,
    faltas: falta ? faltas() : e.faltas, metidas, tiros: e.tiros + 1, ultimo, gano, porque,
  };
}

// ---------------------------------------------------------------- lo que se tarda en ver un tiro
/** El que apunta y echa atrás el taco, antes de pegar (ms): quien tira ya lo hizo y lo ve salir de una vez. */
export const AVISO_MS = 1300;
/** Las bolas corren a su paso seis segundos; lo que falte, al doble. Recibe y devuelve segundos. */
export const seVe = (s: number) => (s <= 6 ? s : 6 + (s - 6) / 2);
/** Al revés: por dónde va la mesa cuando se lleva `s` segundos viéndola. */
export const vaPor = (s: number) => (s <= 6 ? s : 6 + (s - 6) * 2);
export const tardaEnVerse = (u: UltimoTiro | null) => (!u ? 0 : !u.tiro ? 900 : AVISO_MS + Math.round(seVe(u.dura / 1000) * 1000) + 700);
