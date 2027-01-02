/**
 * Los hechos de una partida de mesa (cuántas fichas comió cada uno, si coronó, en cuántas jugadas ganó…), para sus puntos,
 * misiones, logros e historia (avance.ts, caminos.ts). La sala en línea los va anotando jugada por jugada (`observa`), y contra
 * la computadora se sacan repitiendo la partida entera con las reglas del juego (`rejuega`): nadie los manda ya contados.
 */
import { esNivelBot, jugadaValida, nombreDeBot, opcionesElegidas, type AsientoMesa, type ResultadoMesa } from "../mesa";
import { leeDeAccion, rejuegaDeAccion } from "../arcade/base";
import { MENTE, rejuegaDeMente } from "../mente/base";
import { esPreguntas, rejuegaDePreguntas } from "../preguntas-local";
import type { Hechos } from "./avance";
import { MESAS } from "./index";
import { etapaDe, puntosDe } from "./calzadas";
import { DE_GRUPO } from "./jubileo-tablero";
import { esDe } from "./pool-reglas";
import { azarDeJugada, type PartidaJugada } from "./repetir";
import { VECINOS } from "./damas-chinas";

type Cuaderno = { n: (k: string, v?: number) => void; max: (k: string, v: number) => void; de: Hechos };
const cuaderno = (h: Hechos): Cuaderno => ({
  de: h,
  n: (k, v = 1) => void (v && (h[k] = (h[k] ?? 0) + v)),
  max: (k, v) => void (v > 0 && (h[k] = Math.max(h[k] ?? 0, v))),
});
type Observador = {
  /** Una jugada de `a` (con el estado de antes y el de después); `c` es el cuaderno de cada asiento. */
  paso?: (x: { e: any; f: any; a: number; j: any; c: Cuaderno[] }) => void;
  /** Al terminar: lo que se ve en el estado final. */
  fin?: (x: { f: any; a: number; gano: boolean; c: Cuaderno; h: Hechos }) => void;
};
/** Los eventos nuevos que dejó la jugada. */
const nuevos = (e: any, f: any) => f.eventos.filter((x: any) => x.n > e.ev) as any[];
const cuenta = (l: unknown[], v: unknown) => l.reduce((s: number, x) => s + (x === v ? 1 : 0), 0);

/** ¿Pondría cuatro en raya `quien` en la casilla `i`? (7 columnas × 6 filas) */
function hace4(t: (0 | 1 | null)[], i: number, quien: number): boolean {
  const x0 = i % 7, y0 = Math.floor(i / 7);
  return [[1, 0], [0, 1], [1, 1], [1, -1]].some(([dx, dy]) => {
    let n = 1;
    for (const s of [1, -1]) for (let x = x0 + dx * s, y = y0 + dy * s; x >= 0 && x < 7 && y >= 0 && y < 6 && t[y * 7 + x] === quien; x += dx * s, y += dy * s) n++;
    return n >= 4;
  });
}
const L3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const amenazas = (t: (0 | 1 | null)[], q: number) => L3.filter((l) => cuenta(l.map((k) => t[k]), q) === 2 && l.some((k) => t[k] === null)).length;
const fichas = { paso: ({ e, f, c }) => nuevos(e, f).forEach((x) => (x.t === "dado" && x.v === 6 ? c[x.a].n("seises") : x.t === "meta" ? c[x.a].n("metas") : x.t === "mueve" && x.barrera && c[x.a].n("barreras"))), fin: ({ f, a, gano, c }) => (c.n("comidas", f.comio[a]), gano && (c.de.perdidas = f.comidas[a])) } satisfies Observador;

const DE: Record<string, Observador> = {
  ajedrez: {
    paso: ({ f, a, c }) => {
      const u = f.ultima;
      if (u.come) c[a].n("comidas");
      if (u.jaque) c[a].n("jaques");
      if (u.corona) c[a].n("coronas");
      if (u.enroque) c[a].n("enroques");
    },
    fin: ({ f, a, gano, c }) => {
      if (!gano) return;
      if (f.fin?.como === "mate") c.n("mates");
      if (f.t.includes(a ? -5 : 5)) c.n("damaViva");
    },
  },
  damas: {
    paso: ({ f, a, c }) => {
      c[a].n("comidas", f.ultima.comidas.length);
      c[a].max("salto", f.ultima.comidas.length);
      if (f.ultima.corona) c[a].n("damas");
    },
    fin: ({ f, a, gano, c }) => gano && c.max("quedan", f.t.filter((v: number) => (a ? v < 0 : v > 0)).length),
  },
  domino: {
    paso: ({ e, f, a, j, c }) => {
      if (j?.f && j.f[0] === j.f[1]) c[a].n("dobles");
      if (e.fase !== "jugando" || f.fase === "jugando" || !f.finMano || f.finMano.equipo === null) return;
      c.forEach((x, s) => {
        if ((f.parejas ? s % 2 : s) !== f.finMano.equipo) return;
        x.n("manos");
        if (f.finMano.como === "tranque") x.n("tranques");
        else if (f.finMano.ganador === s) x.n("dominos");
      });
    },
    fin: ({ f, a, gano, c }) => {
      const yo = f.parejas ? a % 2 : a;
      if (gano) c.max("ventaja", f.puntos[yo] - Math.max(0, ...f.puntos.filter((_: number, i: number) => i !== yo)));
    },
  },
  jubileo: {
    paso: ({ e, f, c }) =>
      nuevos(e, f).forEach((x) => {
        if (x.t === "compra" || (x.t === "remate" && x.a !== null)) c[x.a].n("compras");
        if (x.t === "remate" && x.a !== null) c[x.a].n("subastas");
        if (x.t === "casa") c[x.a].n(x.k === 5 ? "palacios" : "casas");
        if (x.t === "paga" && x.por === "renta" && x.x !== null) c[x.x].n("rentas");
        if (x.t === "jornal") c[x.a].n("lamparas");
        if (x.t === "acuerdo" && x.si) (c[x.x.de].n("tratos"), c[x.x.a].n("tratos"));
      }),
    fin: ({ f, a, c }) => c.n("colores", DE_GRUPO.filter((l) => l.every((k) => f.dueno[k] === a)).length),
  },
  calzadas: {
    paso: ({ e, f, c }) =>
      nuevos(e, f).forEach((x) => {
        if (x.t === "explora") c[x.a].n("exploradas");
        if (x.t === "calzada") c[x.a].n("calzadas");
        if (x.t === "pueblo") c[x.a].n("pueblos");
        if (x.t === "casa") (c[x.a].n("casas"), x.q !== null && c[x.a].n("vecinas"));
        if (x.t === "aldea") c[x.a].n("aldeas");
        if (x.t === "ayuda" && x.p) c[x.a].n("cosechas");
        if (x.t === "encargo") c[x.a].n("encargos");
        if (x.t === "etapa") c.forEach((y) => y.n("etapas"));
        if (x.t === "region") x.p.forEach((v: number, i: number) => v && v === Math.max(...x.p) && c[i].n("regiones"));
      }),
    fin: ({ f, a, c }) => (c.max("puntos", puntosDe(f, a)), etapaDe(f) === null && c.n("terminadas")),
  },
  ludo: fichas,
  parchis: fichas,
  backgammon: {
    paso: ({ e, f, c }) =>
      nuevos(e, f).forEach((x) => {
        if (x.t === "tira" && x.dados[0] === x.dados[1]) c[x.a].n("dobles");
        if (x.t === "mueve" && x.come) (c[x.a].n("golpes"), c[1 - x.a].n("perdidas"));
      }),
    fin: ({ f, a, gano, c }) => {
      c.n("fuera", f.f[a][0]);
      if (gano) c.de.perdidas ??= 0;
      else delete c.de.perdidas;
      if (gano && !f.f[1 - a][0]) c.n("completas");
    },
  },
  pool: {
    paso: ({ e, f, a, c }) => {
      if (f.tiros <= e.tiros) return; // se acabó el tiempo: no hubo tiro
      const u = f.ultimo;
      // las bien metidas: ni con falta, ni la que vuelve a la mesa, ni la 8 que hace perder
      const bien = u.falta ? 0 : u.caen.filter(([n]: [number, number]) => n > 0 && n !== u.vuelve && (f.mod === "nueve" || u.saque || (n === 8 ? f.gano === a : esDe(n, f.grupos[a])))).length;
      if (!bien) return;
      c[a].n("metidas", bien);
      c[a].max("serie", e.racha + bien); // `f.racha` no cuenta la bola que gana
      c[a].n("bandas", Math.min(bien, u.bandas));
      c[a].n("combinadas", Math.min(bien, u.combinadas));
    },
    fin: ({ f, a, gano, c }) => {
      if (!gano) return;
      if (!f.faltas[a]) c.n("limpias");
      if (f.porque === "nueve") c.n("nueves");
      if (f.porque === "ocho" && f.canta) c.n("cantadas");
      // (con la mesa abierta el otro todavía no tenía las suyas)
      if (f.grupos[1 - a]) c.max("ventaja", f.mesa.filter(([n]: [number]) => esDe(n, f.grupos[1 - a])).length);
    },
  },
  reversi: {
    paso: ({ f, a, c }) => {
      const u = f.ultima;
      if (!u || u.quien !== a) return;
      c[a].n("volteadas", u.volteadas.length);
      c[a].max("golpe", u.volteadas.length);
      if ([0, 7, 56, 63].includes(u.i)) c[a].n("esquinas");
    },
    fin: ({ f, a, gano, c }) => gano && c.max("ventaja", cuenta(f.t, a) - cuenta(f.t, 1 - a)),
  },
  mancala: {
    paso: ({ e, f, a, c }) => {
      const u = f.ultima, g = a ? 13 : 6;
      if (u?.repite) c[a].n("turnos");
      if (u?.captura) c[a].n("capturas");
      if (!f.fin) c[a].max("golpe", f.h[g] - e.h[g]);
    },
    fin: ({ f, a, gano, c }) => {
      c.n("guardadas", f.h[a ? 13 : 6]);
      if (gano) c.max("ventaja", f.h[a ? 13 : 6] - f.h[a ? 6 : 13]);
    },
  },
  go: {
    paso: ({ f, a, j, c }) => {
      if (j === -1 || !f.ultima || f.ultima.quien !== a) return;
      c[a].n("capturas", f.ultima.comidas.length);
      c[a].max("golpe", f.ultima.comidas.length);
    },
    fin: ({ f, a, gano, c }) => gano && f.cuenta && c.max("ventaja", Math.floor(f.cuenta.puntos[a] - f.cuenta.puntos[1 - a])),
  },
  "cuatro-en-raya": {
    paso: ({ e, f, a, c }) => {
      const i = f.t.findIndex((v: unknown, k: number) => v !== e.t[k]);
      if (i >= 0 && !f.linea && hace4(e.t, i, 1 - a)) c[a].n("tapadas");
    },
    fin: ({ f, gano, c }) => {
      if (!gano || !f.linea) return;
      const d = Math.abs(f.linea[1] - f.linea[0]);
      c.n(d === 1 ? "filas" : d === 7 ? "columnas" : "diagonales");
    },
  },
  "tres-en-raya": {
    paso: ({ e, f, a, j, c }) => {
      const t = e.tablero, antes = amenazas(t, 1 - a);
      if (antes && amenazas(f.tablero, 1 - a) < antes && !L3.some((l) => l.every((k) => f.tablero[k] === a))) c[a].n("tapadas");
      if (amenazas(f.tablero, a) > 1 && typeof j === "number") c[a].n("dobles");
    },
  },
  loteria: { fin: ({ f, a, gano, c }) => (c.n("marcas", cuenta(f.m.marcas[a], true)), gano && (c.de.rapido = f.m.cantadas)) },
  generala: {
    fin: ({ f, a, c }) => {
      const p: (number | null)[] = f.m.planilla[a];
      (["escaleras", "llenos", "pokers", "generalas"] as const).forEach((k, i) => {
        const v = p[6 + i] ?? 0;
        if (v > 0) c.n(k);
        if (v > [20, 30, 40, 50][i]) c.n("servidas");
      });
      c.max("maximo", p.reduce((s: number, x) => s + (x ?? 0), 0));
    },
  },
  escaleras: { fin: ({ f, a, gano, c }) => (c.n("subidas", f.m.subio[a]), c.n("caidas", f.m.cayo[a]), gano && (c.de.pocas = f.m.cayo[a])) },
  "damas-chinas": {
    paso: ({ a, j, c }) => {
      if (j?.t !== "mover" || (VECINOS[j.desde] as (number | null)[]).includes(j.camino[0])) return;
      c[a].n("saltos", j.camino.length);
      c[a].max("cadena", j.camino.length);
    },
  },
  memoria: {
    paso: ({ e, f, a, c }) => {
      const van = f.m.puntos[a] - e.m.puntos[a];
      if (van > 0) c[a].max("hilo", (c[a].de._hilo = (c[a].de._hilo ?? 0) + 1));
      else if (f.m.taparEn && !e.m.taparEn) c[a].de._hilo = 0;
    },
    fin: ({ f, a, gano, c }) => (c.n("parejas", f.m.puntos[a]), gano && (c.de.intentos = f.m.intentos[a])),
  },
  basta: { fin: ({ f, a, c }) => (c.n("palabras", f.m.puntos[a]), c.n("bastas", f.m.rondas.filter((r: any) => r.dijoBasta === a).length)) },
  dibuja: { fin: ({ f, a, c }) => c.n("aplausos", f.m.puntos[a]) },
};

export const cuadernos = (n: number): Hechos[] => Array.from({ length: n }, () => ({}));
/** Anota lo que pasó en una jugada (los juegos con reloj propio solo pasan por aquí las de las personas). */
export function observa(juego: string, e: unknown, a: number, j: unknown, f: unknown, hs: Hechos[]) {
  if (!hs[a]) return;
  hs[a]._mias = (hs[a]._mias ?? 0) + 1;
  DE[juego]?.paso?.({ e, f, a, j, c: hs.map(cuaderno) });
}
/** Los hechos de un asiento al terminar. `gano`: 1 ganó, 0.5 empate, 0 perdió. */
export function cierra(juego: string, f: unknown, a: number, h: Hechos, r: ResultadoMesa): Hechos {
  const gano = r.ganadores.includes(a) ? (r.ganadores.length === 1 || juego === "domino" ? 1 : 0.5) : r.ganadores.length ? 0 : 0.5;
  if (gano === 1) h.rapido = h._mias ?? 0;
  DE[juego]?.fin?.({ f, a, gano: gano === 1, c: cuaderno(h), h });
  const { _mias, _hilo, ...x } = h;
  return { ...x, gano };
}

/** Lo que llega de un aparato, si parece una partida (después hay que repetirla). */
export function leePartida(x: any): PartidaJugada | null {
  if (typeof x?.cinta === "string") return leeDeAccion(x);
  if (!x || !esNivelBot(x.nivel) || !Number.isInteger(x.semilla) || !Array.isArray(x.jugadas) || x.jugadas.length > 4000 || !Number.isInteger(x.sillas)) return null;
  if (!x.jugadas.every((j: unknown) => Array.isArray(j) && Number.isInteger(j[0]) && j[1] !== null && JSON.stringify(j[1]).length < 320 && (j.length === 2 || (j.length === 3 && Number.isInteger(j[2]))))) return null;
  return { nivel: x.nivel, semilla: x.semilla >>> 0, sillas: x.sillas, opciones: typeof x.opciones === "object" && x.opciones ? x.opciones : {}, jugadas: x.jugadas };
}
/**
 * Repite una partida contra la computadora, jugada por jugada, con las reglas del juego. Devuelve los hechos de la persona (el
 * asiento 0) y cuántas jugadas hizo, o null si alguna no vale o no terminó. En los juegos con reloj propio cada anotación
 * trae su hora, y el asiento −1 es el paso del tiempo (la carta que sale, el turno de la computadora).
 */
export function rejuega(juego: string, p: PartidaJugada): { h: Hechos; mias: number } | null {
  if (p.cinta !== undefined) return rejuegaDeAccion(juego, p);
  if (Object.hasOwn(MENTE, juego)) return rejuegaDeMente(juego, p);
  if (esPreguntas(juego)) return rejuegaDePreguntas(juego, p);
  const g = MESAS[juego];
  if (!g || p.jugadas.length > (g.masJugadas ?? 4000)) return null;
  const n = Math.max(g.min, Math.min(g.max, p.sillas));
  const asientos: AsientoMesa[] = Array.from({ length: n }, (_, k) => ({ n: k, nombre: k ? nombreDeBot(k) : "Tú", bot: k ? p.nivel : null }));
  let e = g.estadoInicial(asientos, azarDeJugada(p.semilla, 0), opcionesElegidas(g, p.opciones), 0), t = 0;
  const hs = cuadernos(n);
  for (const [i, [a, j, en = 0]] of p.jugadas.entries()) {
    if (g.terminado(e) || en < t) return null;
    t = en;
    const azar = azarDeJugada(p.semilla, i + 1);
    let f: unknown;
    if (g.relojPropio) {
      if (a > 0 || (a === 0 && g.porQueNo?.(e, a, j, t))) return null;
      f = a < 0 ? g.alTiempo?.(e, t, azar) : g.aplicar(e, a, j, azar, t);
    } else f = jugadaValida(g, e, a, j) ? g.aplicar(e, a, j, azar, 0) : null;
    if (!f || f === e) return null;
    if (a >= 0) observa(juego, e, a, j, f, hs);
    e = f;
  }
  const r = g.terminado(e), mias = hs[0]._mias ?? 0;
  return r && { h: cierra(juego, e, 0, hs[0], r), mias };
}
