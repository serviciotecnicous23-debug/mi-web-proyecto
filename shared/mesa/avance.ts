/**
 * El camino de cada juego (pedido de Luis, 26-dic-2026): puntos, rango, misiones del día, logros e historia por capítulos. Es
 * un solo motor para todos, y cada juego trae lo suyo (sus hechos, sus rangos y su historia bíblica) en `caminos.ts`.
 *
 * Es puro: recibe los HECHOS de una partida (cuántas fichas comió, si coronó, en cuántas jugadas ganó…) y devuelve el avance
 * nuevo y lo que se ganó. Con cuenta lo usa el servidor, que antes repite la partida (server/juego-avance.ts); sin cuenta, el
 * aparato. Los puntos son de los juegos: no dan gozo, copas ni nota.
 */
import type { NivelBot } from "../mesa";

export type Hechos = Record<string, number>;
/** `suma`: se va juntando. `mayor`: vale la mejor vez. `menor`: vale la más baja, y solo cuando se gana. */
export type DefHecho = { t: string; uno?: string; tipo?: "suma" | "mayor" | "menor" };
export type Meta = [hecho: string, n: number];
export type Logro = { id: string; nombre: string; metas: [number, number, number] };
export type Capitulo = { titulo: string; quien: string; /** Cómo se le dice a quien cuenta, si su nombre solo se confunde con otro (la María de Éxodo es Miriam en inglés). */ como?: string; texto: string; ref: string; nivel: NivelBot; rivales?: number; opciones?: Record<string, string>; metas: [Meta, Meta]; /** La primera estrella de este capítulo, cuando no es la de todos (`gana` del camino). */ gana?: string; /** Los capítulos que hay que ganar antes (si no se dice: el anterior). */ pide?: number[] };
export type Historia = { titulo: string; texto: string; capitulos: Capitulo[] };
export type Camino = { historia?: Historia; /** Cómo se dice la primera estrella (si no, «Gana la partida»). */ gana?: string; rangos: [string, string, string, string, string]; hechos: Record<string, DefHecho>; misiones: Meta[]; logros: Logro[] };

/** Los que tienen todos los juegos. */
export const HECHOS_COMUNES: Record<string, DefHecho> = {
  partidas: { t: "Juega {0} partidas", uno: "Juega una partida" },
  ganadas: { t: "Gana {0} partidas", uno: "Gana una partida" },
  normales: { t: "Gana {0} partidas en nivel Normal o más", uno: "Gana una partida en nivel Normal o más" },
  dificiles: { t: "Gana {0} partidas en nivel Difícil", uno: "Gana una partida en nivel Difícil" },
  enLinea: { t: "Juega {0} partidas en línea", uno: "Juega una partida en línea" },
  seguidas: { t: "Gana {0} partidas seguidas", tipo: "mayor" },
};

export const RANGO_DESDE = [0, 150, 600, 1800, 4500] as const;
export const PUNTOS_MISION = 40;
export const PUNTOS_TODAS = 40;
export const PUNTOS_LOGRO = [50, 100, 200] as const;
export const PUNTOS_ESTRELLA = 30;
/** Lo más que dan las partidas en un día (las misiones, los logros y las estrellas van aparte). */
export const TOPE_PARTIDAS = 400;
/** Lo que da una partida, según contra quién fue: al jugarla, al empatarla y al ganarla. */
const PUNTOS: Record<NivelBot | "linea", [number, number, number]> = { facil: [5, 10, 15], normal: [5, 18, 30], dificil: [10, 30, 50], linea: [20, 40, 70] };

export type Avance = {
  puntos: number;
  semana: string;
  deSemana: number;
  dia: string;
  /** Lo de hoy: los hechos, las misiones que ya cobró y los puntos de partidas. */
  hoy: Hechos;
  hechas: number[];
  dePartidas: number;
  total: Hechos;
  racha: number;
  /** Hasta qué medalla llegó en cada logro (1 bronce, 2 plata, 3 oro). */
  logros: Record<string, number>;
  /** Las estrellas de cada capítulo, en bits: 1 ganar, 2 la primera meta y 4 la segunda. */
  historia: number[];
};
export const NUEVO: Avance = { puntos: 0, semana: "", deSemana: 0, dia: "", hoy: {}, hechas: [], dePartidas: 0, total: {}, racha: 0, logros: {}, historia: [] };

/** Lo que dejó una partida, para contarlo al final. */
export type Ganancia = { puntos: number; partida: number; tope: boolean; misiones: number[]; todas: boolean; logros: { id: string; medalla: number }[]; capitulo: number | null; estrellas: number; nuevas: number; antes: number; ahora: number };

export const rangoDe = (puntos: number) => RANGO_DESDE.reduce<number>((r, x, i) => (puntos >= x ? i : r), 0);
export const cuantasEstrellas = (bits = 0) => (bits & 1) + ((bits >> 1) & 1) + ((bits >> 2) & 1);
export const estrellasDe = (a: Pick<Avance, "historia">) => a.historia.reduce((s, b) => s + cuantasEstrellas(b), 0);
export const defHecho = (c: Camino, id: string): DefHecho => c.hechos[id] ?? HECHOS_COMUNES[id];
export const textoMeta = (c: Camino, [id, n]: Meta): [string, number] => {
  const d = defHecho(c, id);
  return [n === 1 && d.uno ? d.uno : d.t, n];
};
/** ¿Se llegó a la meta con ese valor? */
export const cumple = (c: Camino, [id, n]: Meta, v: number | undefined) => v !== undefined && (defHecho(c, id).tipo === "menor" ? v <= n : v >= n);

/** La semana (de lunes a domingo) de un día «2026-12-26»: el lunes en que empieza. */
export function semanaDe(dia: string): string {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** Las tres misiones de un día: las mismas para todos (una por tercio de la lista, y nunca dos del mismo hecho). */
export function misionesDe(juego: string, c: Camino, dia: string): number[] {
  let h = 2166136261;
  for (const x of `${juego}:${dia}`) h = Math.imul(h ^ x.charCodeAt(0), 16777619) >>> 0;
  const n = c.misiones.length, ya = new Set<string>();
  return [0, 1, 2].map((k) => {
    const desde = Math.floor((n * k) / 3), de = Math.floor((n * (k + 1)) / 3) - desde;
    h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0;
    let x = h % de;
    for (let i = 1; i < de && ya.has(c.misiones[desde + x][0]); i++) x = (x + 1) % de;
    ya.add(c.misiones[desde + x][0]);
    return desde + x;
  });
}

function junta(c: Camino, en: Hechos, x: Hechos) {
  for (const [id, v] of Object.entries(x)) {
    const d = defHecho(c, id);
    if (!d) continue;
    en[id] = d.tipo === "mayor" ? Math.max(en[id] ?? 0, v) : d.tipo === "menor" ? Math.min(en[id] ?? Infinity, v) : (en[id] ?? 0) + v;
  }
}

/** ¿Se jugó como pide el capítulo: con su nivel, sus rivales y sus opciones? */
export function esDelCapitulo(c: Camino, k: unknown, p: { nivel: NivelBot; sillas: number; opciones: Record<string, unknown> }): boolean {
  const cap = Number.isInteger(k) ? c.historia?.capitulos[k as number] : undefined;
  return !!cap && cap.nivel === p.nivel && p.sillas === (cap.rivales ?? 1) + 1 && Object.entries(cap.opciones ?? {}).every(([x, v]) => p.opciones[x] === v);
}

/** ¿Está abierto ese capítulo? (el primero siempre; los demás, al ganar el de antes o los que pida) */
export const abierto = (a: Pick<Avance, "historia">, k: number, c?: Camino) => (c?.historia?.capitulos[k]?.pide ?? (k ? [k - 1] : [])).every((x) => !!((a.historia[x] ?? 0) & 1));

/**
 * Suma una partida. `h` trae `gano` (1 ganó, 0.5 empató, 0 perdió) y los hechos del juego; `nivel` null: fue en línea, entre
 * personas. `capitulo`: si se jugó uno de la historia.
 */
export function sumar(juego: string, c: Camino, antes: Avance | null, h: Hechos, o: { dia: string; nivel: NivelBot | null; capitulo?: number | null }): { a: Avance; g: Ganancia } {
  const a: Avance = structuredClone({ ...NUEVO, ...antes });
  if (a.dia !== o.dia) Object.assign(a, { dia: o.dia, hoy: {}, hechas: [], dePartidas: 0 });
  const semana = semanaDe(o.dia);
  if (a.semana !== semana) Object.assign(a, { semana, deSemana: 0 });
  const { gano = 0, ...x } = h;
  const nivel = o.nivel ?? "linea";
  a.racha = gano === 1 ? a.racha + 1 : gano ? a.racha : 0;
  Object.assign(x, { partidas: 1, ganadas: gano === 1 ? 1 : 0, normales: gano === 1 && nivel !== "facil" ? 1 : 0, dificiles: gano === 1 && (nivel === "dificil" || nivel === "linea") ? 1 : 0, enLinea: o.nivel ? 0 : 1, seguidas: a.racha });
  junta(c, a.total, x);
  junta(c, a.hoy, x);

  const g: Ganancia = { puntos: 0, partida: 0, tope: false, misiones: [], todas: false, logros: [], capitulo: null, estrellas: 0, nuevas: 0, antes: a.puntos, ahora: 0 };
  const da = PUNTOS[nivel][gano === 1 ? 2 : gano ? 1 : 0];
  g.partida = Math.max(0, Math.min(da, TOPE_PARTIDAS - a.dePartidas));
  g.tope = g.partida < da;
  a.dePartidas += g.partida;
  g.puntos += g.partida;

  const hoy = misionesDe(juego, c, o.dia);
  for (const m of hoy)
    if (!a.hechas.includes(m) && cumple(c, c.misiones[m], a.hoy[c.misiones[m][0]])) {
      a.hechas.push(m);
      g.misiones.push(m);
      g.puntos += PUNTOS_MISION;
    }
  if (g.misiones.length && hoy.every((m) => a.hechas.includes(m))) {
    g.todas = true;
    g.puntos += PUNTOS_TODAS;
  }
  const cap = o.capitulo ?? null, k = cap !== null ? c.historia?.capitulos[cap] : undefined;
  if (cap !== null && k && abierto(a, cap, c)) {
    // (en las tribus se suma de cien en cien: quien lo acertaba todo empataba una de cada dos en difícil, y repetía el capítulo)
    const bits = gano === 1 || (gano && (juego === "tribus" || (k.nivel === "dificil" && juego === "tres-en-raya"))) ? 1 | (cumple(c, k.metas[0], x[k.metas[0][0]]) ? 2 : 0) | (cumple(c, k.metas[1], x[k.metas[1][0]]) ? 4 : 0) : 0;
    const tenia = a.historia[cap] ?? 0;
    while (a.historia.length <= cap) a.historia.push(0);
    a.historia[cap] = tenia | bits;
    Object.assign(g, { capitulo: cap, estrellas: bits, nuevas: bits & ~tenia });
    g.puntos += cuantasEstrellas(g.nuevas) * PUNTOS_ESTRELLA;
  }
  for (const l of c.logros) {
    const tenia = a.logros[l.id] ?? 0;
    let m = tenia;
    while (m < 3 && cumple(c, [l.id, l.metas[m]], a.total[l.id])) g.puntos += PUNTOS_LOGRO[m++];
    if (m > tenia) {
      a.logros[l.id] = m;
      g.logros.push({ id: l.id, medalla: m });
    }
  }
  a.puntos += g.puntos;
  a.deSemana += g.puntos;
  g.ahora = a.puntos;
  return { a, g };
}
