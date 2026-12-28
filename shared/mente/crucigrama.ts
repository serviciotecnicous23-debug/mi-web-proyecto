/**
 * Crucigrama: las palabras del banco cruzadas en un tablero apretado, cada una con su pista. La jugada que se anota es la palabra
 * terminada (las letras sueltas se quedan en el teléfono): el servidor arma el mismo tablero y va contando.
 */
import type { Azar, NivelBot } from "../mesa";
import { NADA_HECHO, POR_NIVEL, baraja, porRapido, porSuParte, registraMente, type EstadoMente } from "./base";
import { palabrasDe, type Palabra } from "./banco";

export const TAMANOS: Record<NivelBot, { w: number; h: number; n: number; segundos: number }> = {
  facil: { w: 9, h: 9, n: 8, segundos: 300 },
  normal: { w: 11, h: 11, n: 13, segundos: 720 },
  dificil: { w: 11, h: 13, n: 18, segundos: 1500 },
};
export type Cruzada = Palabra & { x: number; y: number; /** 1 si va hacia abajo. */ v: 0 | 1; /** El número de su primera casilla. */ n: number; c: number[]; hecha: boolean; /** Se abrió su cita. */ cita: boolean; /** Letras dadas. */ ayuda: number; pista: string };
export type EstadoCrucigrama = EstadoMente & { w: number; h: number; /** La letra de cada casilla; "" si es fondo. */ letras: string[]; /** Letras que ya no cambian. */ fijas: boolean[]; palabras: Cruzada[]; nivel: NivelBot; revisadas: number; hilo: number; mejorHilo: number };
/** La palabra `i` quedó bien; la letra de la casilla `l`; la cita de la palabra `c`; o revisar lo escrito. */
export type JugadaCrucigrama = { i: number } | { l: number } | { c: number } | { r: 1 };

type Puesta = { p: Palabra; x: number; y: number; v: 0 | 1 };
function intento(azar: Azar, todas: Palabra[], w: number, h: number, n: number): { ps: Puesta[]; letras: string[]; valor: number } {
  const letras = Array<string>(w * h).fill(""), dir = Array<number>(w * h).fill(0), ps: Puesta[] = [], banco = baraja(azar, todas).slice(0, 90);
  // cada intento valora distinto los cruces, lo largo y lo cerca del centro: así salen formas variadas y gana la más apretada
  const gC = 6 + azar() * 22, gL = azar() * 2.4 - 0.6, gD = azar() * 1.6 - 0.3, gA = 1 + azar() * 6;
  let cruces = 0;
  const pon = (p: Palabra, x: number, y: number, v: 0 | 1) => {
    [...p.l].forEach((c, i) => {
      const k = (y + (v ? i : 0)) * w + x + (v ? 0 : i);
      letras[k] = c;
      dir[k] |= v ? 2 : 1;
    });
    ps.push({ p, x, y, v });
    banco.splice(banco.indexOf(p), 1);
  };
  /** Cuántas letras cruza si va ahí; 0 si no cabe (se pega con otra o choca). */
  const cabe = (l: string, x: number, y: number, v: 0 | 1): number => {
    const dx = v ? 0 : 1, dy = v ? 1 : 0, m = l.length;
    if (x < 0 || y < 0 || x + dx * (m - 1) >= w || y + dy * (m - 1) >= h) return 0;
    const de = (a: number, b: number) => (a < 0 || b < 0 || a >= w || b >= h ? "" : letras[b * w + a]);
    if (de(x - dx, y - dy) || de(x + dx * m, y + dy * m)) return 0;
    let c = 0;
    for (let i = 0; i < m; i++) {
      const a = x + dx * i, b = y + dy * i, q = letras[b * w + a];
      if (q) {
        if (q !== l[i] || dir[b * w + a] & (v ? 2 : 1)) return 0;
        c++;
      } else if (de(a + dy, b + dx) || de(a - dy, b - dx)) return 0;
    }
    return c;
  };
  const primera = [...banco].slice(0, 14).filter((p) => p.l.length <= w).sort((a, b) => b.l.length - a.l.length)[0] ?? banco[0];
  pon(primera, Math.floor((w - primera.l.length) / 2), Math.floor(h / 2) - (azar() < 0.5 ? 1 : 0), 0);
  while (ps.length < n) {
    let mejor: Puesta | null = null, valor = -1e9;
    for (const p of banco) {
      const m = p.l.length;
      for (let k = 0; k < letras.length; k++) {
        const q = letras[k];
        if (!q || dir[k] === 3) continue;
        const v: 0 | 1 = dir[k] === 1 ? 1 : 0;
        for (let i = 0; i < m; i++) {
          if (p.l[i] !== q) continue;
          const x = (k % w) - (v ? 0 : i), y = Math.floor(k / w) - (v ? i : 0), c = cabe(p.l, x, y, v);
          if (!c || c === m) continue;
          const cx = x + (v ? 0 : m / 2) - w / 2, cy = y + (v ? m / 2 : 0) - h / 2, val = c * c * gC + m * gL - (Math.abs(cx) + Math.abs(cy)) * gD + azar() * gA;
          if (val > valor) {
            valor = val;
            mejor = { p, x, y, v };
          }
        }
      }
    }
    if (!mejor) break;
    cruces += cabe(mejor.p.l, mejor.x, mejor.y, mejor.v);
    pon(mejor.p, mejor.x, mejor.y, mejor.v);
  }
  return { ps, letras, valor: ps.length * 100 + cruces * 12 };
}
/** Cuántos tableros se prueban para quedarse con el que más palabras cruza (unas milésimas cada uno). */
const INTENTOS = 18;
export function armaCrucigrama(azar: Azar, l: string | undefined, tema: string | undefined, nivel: NivelBot) {
  const m = TAMANOS[nivel], todas = palabrasDe(azar, l, tema, (p) => p.l.length >= 3 && p.l.length <= (nivel === "facil" ? 8 : 11));
  let a = intento(azar, todas, m.w, m.h, m.n);
  for (let k = 0; k < INTENTOS; k++) {
    const b = intento(azar, todas, m.w, m.h, m.n);
    if (b.valor > a.valor) a = b;
  }
  // se recorta lo que sobra alrededor
  const xs = a.ps.flatMap((p) => [p.x, p.x + (p.v ? 0 : p.p.l.length - 1)]), ys = a.ps.flatMap((p) => [p.y, p.y + (p.v ? p.p.l.length - 1 : 0)]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1;
  const letras = Array.from({ length: w * h }, (_, k) => a.letras[(Math.floor(k / w) + y0) * m.w + (k % w) + x0]);
  // los números van por el orden en que se lee
  const orden = a.ps.map((p) => ({ ...p, x: p.x - x0, y: p.y - y0 })).sort((p, q) => p.y * w + p.x - (q.y * w + q.x) || p.v - q.v), num = new Map<number, number>();
  const palabras = orden.map(({ p, x, y, v }, i): Cruzada => {
    const k = y * w + x;
    if (!num.has(k)) num.set(k, num.size + 1);
    const pista = nivel === "facil" || (nivel === "normal" && i % 2 === 0) ? p.facil : p.dificil;
    return { ...p, x, y, v, n: num.get(k)!, c: [...p.l].map((_, j) => k + j * (v ? w : 1)), hecha: false, cita: false, ayuda: 0, pista };
  });
  return { w, h, letras, palabras };
}

function repasa(e: EstadoCrucigrama, t: number) {
  // una palabra con todas sus letras puestas (por los cruces o las ayudas) también queda hecha
  for (const p of e.palabras)
    if (!p.hecha && p.c.every((k) => e.fijas[k])) {
      p.hecha = true;
      e.puntos += Math.round((p.l.length * 15 * POR_NIVEL[e.nivel]) / (1 + p.ayuda + (p.cita ? 0.5 : 0)));
    }
  if (e.palabras.every((p) => p.hecha)) {
    e.fin = 1;
    e.puntos += porSuParte(porRapido(t, TAMANOS[e.nivel].segundos), e.pistas, e.letras.filter(Boolean).length);
  }
}
export const CRUCIGRAMA = registraMente<EstadoCrucigrama, JugadaCrucigrama>({
  id: "crucigrama",
  empezar(o, azar) {
    const x = armaCrucigrama(azar, o.opciones.l, o.opciones.tema, o.nivel);
    return { ...NADA_HECHO, ...x, fijas: x.letras.map(() => false), nivel: o.nivel, revisadas: 0, hilo: 0, mejorHilo: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j || !Object.values(j).every(Number.isInteger)) return false;
    if ("i" in j) {
      const p = e.palabras[j.i];
      if (!p || p.hecha) return false;
      p.c.forEach((k) => (e.fijas[k] = true));
      e.mejorHilo = Math.max(e.mejorHilo, ++e.hilo);
    } else if ("l" in j) {
      if (!e.letras[j.l] || e.fijas[j.l]) return false;
      e.fijas[j.l] = true;
      for (const p of e.palabras) if (!p.hecha && p.c.includes(j.l)) p.ayuda++;
      e.pistas++;
      e.hilo = 0;
    } else if ("c" in j) {
      const p = e.palabras[j.c];
      if (!p || p.hecha || p.cita) return false;
      p.cita = true;
    } else if (j.r === 1) {
      e.revisadas++;
      e.puntos = Math.max(0, e.puntos - 10);
    } else return false;
    repasa(e, t);
    return true;
  },
  hechos(e) {
    const ya = e.palabras.filter((p) => p.hecha);
    return { palabras: ya.length, largas: ya.filter((p) => p.l.length >= 8).length, citas: ya.filter((p) => p.cita).length, hilo: e.mejorHilo, deMemoria: e.fin === 1 && !e.pistas && !e.revisadas && ya.every((p) => !p.cita) ? 1 : 0 };
  },
});
