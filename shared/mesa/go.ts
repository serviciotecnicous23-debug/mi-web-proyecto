/**
 * El go (diseños de Luis, 26-dic-2026), en tablero de 9 o de 13 líneas.
 *
 * - Se juega por turnos, negras primero, en los cruces. Una cadena sin lugares libres alrededor se retira (la captura el otro).
 * - No se puede poner donde la propia cadena quedaría sin libertades, ni repetir una posición que ya hubo.
 * - Se puede pasar. Cuando los dos pasan seguido, se cuenta: piedras vivas más lugares rodeados; las blancas suman 6 y medio por
 *   jugar segundas. Las piedras muertas las calcula el servidor con muchas partidas de prueba (go-rapido.ts).
 * - «Captura»: gana quien captura primero cinco piedras (para aprender).
 *
 * La jugada es el cruce (`fila * n + columna`, con la fila 0 arriba) o -1 para pasar.
 */
import type { AsientoMesa, Azar, JuegoDeMesa, NivelBot, ResultadoMesa } from "../mesa";
import { Rapido, alAzarHasta, dadoRapido, piensaGo } from "./go-rapido";

export const KOMI = 6.5;
export const META_CAPTURA = 5;
export const PASA = -1;
/** 0: vacío; 1: negra (asiento 0); 2: blanca (asiento 1). */
export type PuntoGo = 0 | 1 | 2;
export type UltimaGo = { i: number; quien: 0 | 1; comidas: number[] };
export type CuentaGo = { muertas: number[]; de: PuntoGo[]; puntos: [number, number] };
export type EstadoGo = {
  n: number;
  captura: boolean;
  t: PuntoGo[];
  turno: 0 | 1;
  asientos: AsientoMesa[];
  capturadas: [number, number];
  pasos: number;
  jugadas: number;
  /** Las posiciones que ya hubo, resumidas (para no repetir ninguna). */
  historia: string[];
  ultima: UltimaGo | null;
  cuenta: CuentaGo | null;
  ganador: 0 | 1 | null;
};
export type VistaGo = Omit<EstadoGo, "asientos" | "historia"> & { prohibidas: number[] };

export const vecinos = (n: number, i: number) => [i >= n ? i - n : -1, i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i < n * (n - 1) ? i + n : -1].filter((x) => x >= 0);
/** Los lugares seguidos que tienen lo mismo que `i` (una cadena de piedras, o un hueco) y lo que hay en su orilla. */
export function region(t: readonly PuntoGo[], n: number, i: number): { lugares: number[]; orilla: Set<number> } {
  const lugares = [i], vistos = new Set(lugares), orilla = new Set<number>();
  for (let k = 0; k < lugares.length; k++)
    for (const v of vecinos(n, lugares[k])) {
      if (t[v] !== t[i]) orilla.add(v);
      else if (!vistos.has(v)) {
        vistos.add(v);
        lugares.push(v);
      }
    }
  return { lugares, orilla };
}
/** La cadena de `i` y sus libertades. */
export function cadena(t: readonly PuntoGo[], n: number, i: number): { piedras: number[]; libres: number[] } {
  const r = region(t, n, i);
  return { piedras: r.lugares, libres: [...r.orilla].filter((v) => t[v] === 0) };
}
/** El tablero después de poner ahí, o null si está ocupado o la cadena quedaría sin libertades. */
export function pone(t: readonly PuntoGo[], n: number, i: number, quien: 0 | 1): { t: PuntoGo[]; comidas: number[] } | null {
  if (t[i] !== 0) return null;
  const b = [...t], mio = (quien + 1) as PuntoGo, comidas: number[] = [];
  b[i] = mio;
  for (const v of vecinos(n, i)) {
    if (b[v] === 0 || b[v] === mio) continue;
    const c = cadena(b, n, v);
    if (c.libres.length) continue;
    for (const p of c.piedras) {
      b[p] = 0;
      comidas.push(p);
    }
  }
  return comidas.length || cadena(b, n, i).libres.length ? { t: b, comidas } : null;
}
/** Un resumen corto de la posición. */
export function huella(t: readonly PuntoGo[]): string {
  let a = 2166136261, b = 5381;
  for (const x of t) {
    a = Math.imul(a ^ (x + 1), 16777619);
    b = (Math.imul(b, 33) + x * 7 + 1) | 0;
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
const vale = (e: EstadoGo, i: number) => {
  const r = pone(e.t, e.n, i, e.turno);
  return r && !e.historia.includes(huella(r.t)) ? r : null;
};

/** Cuenta final: qué piedras están muertas (lo dicen muchas partidas de prueba), de quién es cada lugar y los puntos. */
export function cuentaGo(t: readonly PuntoGo[], n: number, azar: Azar): CuentaGo {
  const base = new Rapido(n, t), b = new Rapido(n), dado = dadoRapido(azar), suma = new Float32Array(n * n), veces = n > 9 ? 240 : 400;
  for (let k = 0; k < veces; k++) {
    b.copia(base);
    alAzarHasta(b, (k % 2) + 1, -1, dado);
    for (let i = 0; i < n * n; i++) {
      const q = b.dueno(b.lugar(i));
      suma[i] += q === 1 ? 1 : q === 2 ? -1 : 0;
    }
  }
  const vivas = [...t], muertas: number[] = [], vistas = new Set<number>();
  t.forEach((x, i) => {
    if (!x || vistas.has(i)) return;
    const { piedras } = cadena(t, n, i), s = piedras.reduce((a, p) => a + suma[p], 0) / (piedras.length * veces);
    piedras.forEach((p) => vistas.add(p));
    if ((x === 1 ? s : -s) < -0.25) for (const p of piedras) (vivas[p] = 0), muertas.push(p);
  });
  const de = [...vivas], hechos = new Set<number>();
  vivas.forEach((x, i) => {
    if (x || hechos.has(i)) return;
    const r = region(vivas, n, i), colores = new Set([...r.orilla].map((v) => vivas[v]));
    for (const p of r.lugares) {
      hechos.add(p);
      if (colores.size === 1) de[p] = [...colores][0];
    }
  });
  return { muertas, de, puntos: [de.filter((x) => x === 1).length, de.filter((x) => x === 2).length + KOMI] };
}

export function botGo(e: EstadoGo, a: number, nivel: NivelBot, azar: Azar): number {
  const col = e.turno + 1, r = new Rapido(e.n, e.t), prohibidas = new Set<number>();
  r.comidas = [0, e.capturadas[0], e.capturadas[1]];
  for (let i = 0; i < e.n * e.n; i++) if (e.t[i] === 0 && !vale(e, i)) prohibidas.add(r.lugar(i));
  if (e.jugadas >= e.n * e.n * 2) return PASA;
  const ult = e.ultima && e.ultima.i >= 0 ? r.lugar(e.ultima.i) : -1;
  const cuanto = nivel === "facil" ? { ms: 60, pruebas: 60 } : nivel === "normal" ? { ms: 130, pruebas: 700 } : { ms: 260, pruebas: 3000 };
  const x = piensaGo(r, col, ult, { ...cuanto, komi: KOMI, meta: e.captura ? META_CAPTURA : 0, prohibidas, puedePasar: e.jugadas > e.n * 3 }, azar);
  if (x.p < 0) return PASA;
  // si el otro pasó y así ya se gana (o ya no hay remedio), se acaba la partida
  if (e.pasos === 1 && !e.captura) {
    const p = cuentaGo(e.t, e.n, azar).puntos;
    if (p[e.turno] > p[1 - e.turno] || (x.gana < 0.05 && e.jugadas > e.n * 4)) return PASA;
  }
  const i = r.casilla(x.p);
  return e.t[i] === 0 && vale(e, i) ? i : PASA;
}

const VERSO = { text: "Como Jerusalén tiene montes alrededor de ella, Así Jehová está alrededor de su pueblo Desde ahora y para siempre.", ref: "Salmos 125:2" };

export const GO: JuegoDeMesa<EstadoGo, number, VistaGo> = {
  id: "go",
  nombre: "Go",
  icono: "⚪",
  corto: "Rodea más tablero que el otro, piedra por piedra.",
  como: [
    "Por turnos se pone una piedra en un cruce vacío. Ya puesta, no se mueve.",
    "Una piedra, o varias juntas del mismo color, se captura cuando no le queda ningún lugar libre al lado.",
    "Busca rodear lugares vacíos con tus piedras: cada lugar rodeado y cada piedra viva es un punto.",
    "Si ya no te conviene poner, pasa. Cuando los dos pasan seguido, se cuenta solo. Las blancas suman 6 y medio por jugar segundas.",
    "Para aprender, elige «Captura»: gana quien captura primero cinco piedras.",
  ],
  verso: VERSO,
  min: 2,
  max: 2,
  modo: "turnos",
  relojMs: 90_000,
  pensarMs: { facil: [700, 1400], normal: [800, 1700], dificil: [900, 1900] },
  opciones: [
    { id: "tamano", nombre: "Tablero", valores: [{ id: "9", nombre: "9 × 9 (partida corta)" }, { id: "13", nombre: "13 × 13 (más larga)" }], inicial: "9" },
    { id: "modo", nombre: "Cómo se gana", valores: [{ id: "territorio", nombre: "Rodear más tablero" }, { id: "captura", nombre: "Captura: cinco piedras" }], inicial: "territorio" },
  ],
  estadoInicial(asientos, _azar, opciones) {
    const n = opciones?.tamano === "13" ? 13 : 9, t = new Array<PuntoGo>(n * n).fill(0);
    return { n, captura: opciones?.modo === "captura", t, turno: 0, asientos, capturadas: [0, 0], pasos: 0, jugadas: 0, historia: [huella(t)], ultima: null, cuenta: null, ganador: null };
  },
  turnoDe: (e) => (e.ganador === null ? e.turno : null),
  jugadasValidas(e, a) {
    if (e.ganador !== null || a !== e.turno) return [];
    return [...e.t.flatMap((x, i) => (x === 0 && vale(e, i) ? [i] : [])), PASA];
  },
  esValida: (e, a, i) => e.ganador === null && a === e.turno && Number.isInteger(i) && (i === PASA || (i >= 0 && i < e.t.length && !!vale(e, i))),
  aplicar(e, a, i, azar) {
    if (!this.esValida!(e, a, i)) return e;
    const quien = e.turno, sigue = { ...e, turno: (1 - quien) as 0 | 1, jugadas: e.jugadas + 1 };
    if (i === PASA) {
      const fin = e.pasos === 1, cuenta = fin && !e.captura ? cuentaGo(e.t, e.n, azar) : null;
      const p = cuenta?.puntos ?? e.capturadas;
      return { ...sigue, pasos: e.pasos + 1, ultima: { i, quien, comidas: [] }, cuenta, ganador: fin ? (p[0] > p[1] ? 0 : 1) : null };
    }
    const r = vale(e, i)!, capturadas: [number, number] = [...e.capturadas];
    capturadas[quien] += r.comidas.length;
    return { ...sigue, t: r.t, pasos: 0, capturadas, historia: [...e.historia, huella(r.t)], ultima: { i, quien, comidas: r.comidas }, ganador: e.captura && capturadas[quien] >= META_CAPTURA ? quien : null };
  },
  porQueNo(e, a, i) {
    if (e.ganador !== null) return "La partida terminó.";
    if (a !== e.turno) return "Todavía no es tu turno.";
    if (this.esValida!(e, a, i)) return null;
    if (e.t[i]) return "Ese cruce ya tiene una piedra.";
    return pone(e.t, e.n, i, e.turno) ? "Ahí se repetiría una posición que ya hubo: juega primero en otro lado." : "Ahí tu piedra quedaría sin ningún lugar libre.";
  },
  terminado(e): ResultadoMesa | null {
    if (e.ganador === null) return null;
    const g = e.ganador, nombre = e.asientos[g]?.nombre ?? `Asiento ${g + 1}`;
    const puntos = e.cuenta?.puntos ?? e.capturadas;
    return { ganadores: [g], puntos: [...puntos], detalle: puntos.map((p) => (e.cuenta ? `${p} puntos` : `${p} capturadas`)), titulo: `¡Ganó ${nombre}!` };
  },
  vistaPara({ asientos: _a, historia: _h, ...v }) {
    // los cruces vacíos donde no se puede (para que la pantalla lo muestre sin saber la historia)
    const e = { asientos: _a, historia: _h, ...v };
    return { ...v, prohibidas: e.ganador === null ? e.t.flatMap((x, i) => (x === 0 && !vale(e, i) ? [i] : [])) : [] };
  },
  jugadaDeBot: botGo,
  jugadaPorTiempo: () => PASA,
  // lo que tarda en verse: el pase, las capturadas que se van una por una, o la piedra que baja (y el grupo que se queda con un solo lugar libre, que tirita)
  esperaMs({ ultima: u, t, n }) {
    if (!u) return 0;
    if (u.i === PASA) return 1500;
    const k = u.comidas.length;
    if (k) return (k > 4 ? 2550 : 1790) + Math.min(1300, (k - 1) * 125);
    return vecinos(n, u.i).some((j) => t[j] && t[j] !== t[u.i] && cadena(t, n, j).libres.length === 1) ? 1290 : 840;
  },
};
