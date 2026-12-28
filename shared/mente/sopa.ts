/**
 * Sopa de letras: las palabras del tema escondidas en todas las direcciones. Las letras que sobran, leídas de corrido, dicen un
 * trozo de un versículo: el tablero se arma hasta que las casillas libres son justo las de ese trozo.
 */
import type { Azar, NivelBot } from "../mesa";
import { ABECEDARIO, NADA_HECHO, POR_NIVEL, baraja, porRapido, porSuParte, registraMente, type EstadoMente } from "./base";
import { lenguaDe, palabrasDe, type Palabra } from "./banco";
import { trozosDe, type Trozo } from "./versos";

export const MEDIDAS: Record<NivelBot, { w: number; h: number; n: number; dirs: number; segundos: number }> = {
  facil: { w: 8, h: 10, n: 6, dirs: 2, segundos: 150 },
  normal: { w: 10, h: 12, n: 9, dirs: 4, segundos: 330 },
  dificil: { w: 11, h: 14, n: 14, dirs: 8, segundos: 660 },
};
/** Hacia dónde se escriben: primero las dos derechas, luego las inclinadas y al final las que van al revés. */
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]] as const;
/** Dos palabras seguidas en menos de esto van «al hilo». */
export const HILO = 15_000;

export type Escondida = Palabra & { /** Sus casillas, de la primera letra a la última. */ c: number[]; /** Cuándo salió (1, 2, 3…); 0 si falta. */ hallada: number; /** 1: se ve dónde empieza; 2: también dónde acaba. */ ayuda: number };
export type EstadoSopa = EstadoMente & { w: number; h: number; letras: string[]; palabras: Escondida[]; trozo: Trozo | null; conPistas: boolean; nivel: NivelBot; ultima: number; hilo: number; mejorHilo: number };
/** Las dos puntas de lo que marcó, o la ayuda para la palabra `p`. */
export type JugadaSopa = { a: number; b: number } | { p: number };

const reves = (s: string) => [...s].reverse().join("");
/** Cuántas veces está una palabra en el tablero (al derecho y al revés de la misma tira cuentan una sola vez). */
export function veces(letras: string[], w: number, h: number, p: string): number {
  const l = [...p], ya = new Set<string>();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (letras[y * w + x] !== l[0]) continue;
      for (const [dx, dy] of DIRS) {
        const fx = x + dx * (l.length - 1), fy = y + dy * (l.length - 1);
        if (fx < 0 || fy < 0 || fx >= w || fy >= h) continue;
        if (l.every((c, i) => letras[(y + dy * i) * w + x + dx * i] === c)) ya.add([y * w + x, fy * w + fx].sort((a, b) => a - b).join());
      }
    }
  return ya.size;
}
function acomoda(azar: Azar, ps: Palabra[], w: number, h: number, dirs: number): { letras: string[]; c: number[][] } | null {
  const letras = Array<string>(w * h).fill(""), usadas = Array<number>(dirs).fill(0), salida: number[][] = [];
  for (const p of ps) {
    const l = [...p.l];
    let puesta: { c: number[]; d: number } | null = null, mejor = -1;
    for (let d = 0; d < dirs; d++) {
      const [dx, dy] = DIRS[d], n = l.length - 1;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const fx = x + dx * n, fy = y + dy * n;
          if (fx < 0 || fy < 0 || fx >= w || fy >= h) continue;
          let cruces = 0, vale = true;
          for (let i = 0; i <= n && vale; i++) {
            const q = letras[(y + dy * i) * w + x + dx * i];
            if (q === l[i]) cruces++;
            else if (q) vale = false;
          }
          if (!vale || cruces > n) continue;
          // reparte las direcciones, deja que se crucen un poco y el resto lo dice la suerte
          const v = azar() * 6 + Math.min(cruces, 2) * 1.6 - usadas[d] * 1.5;
          if (v > mejor || !puesta) {
            mejor = v;
            puesta = { c: l.map((_, i) => (y + dy * i) * w + x + dx * i), d };
          }
        }
    }
    if (!puesta) return null;
    usadas[puesta.d]++;
    puesta.c.forEach((k, i) => (letras[k] = l[i]));
    salida.push(puesta.c);
  }
  return { letras, c: salida };
}
export function armaSopa(azar: Azar, l: string | undefined, tema: string | undefined, nivel: NivelBot) {
  const m = MEDIDAS[nivel], lengua = lenguaDe(l), tope = nivel === "facil" ? 8 : nivel === "normal" ? 10 : 11, trozos = trozosDe(lengua);
  const todas = palabrasDe(azar, l, tema, (p) => p.l.length >= 4 && p.l.length <= tope);
  for (let vez = 0; vez < 90; vez++) {
    // ninguna puede estar dentro de otra (REY en REYES), ni al revés
    const ps: Palabra[] = [];
    for (const p of baraja(azar, todas)) {
      if (ps.length === m.n) break;
      if (!ps.some((q) => q.l.includes(p.l) || p.l.includes(q.l) || q.l.includes(reves(p.l)) || p.l.includes(reves(q.l)))) ps.push(p);
    }
    ps.sort((a, b) => b.l.length - a.l.length);
    const x = acomoda(azar, ps, m.w, m.h, m.dirs);
    if (!x) continue;
    const libres = x.letras.flatMap((c, i) => (c ? [] : [i])), hay = trozos.get(libres.length);
    if (!hay && vez < 70) continue;
    const trozo = hay ? hay[Math.floor(azar() * hay.length)] : null, abc = ABECEDARIO[lengua];
    libres.forEach((c, i) => (x.letras[c] = trozo ? [...trozo.letras][i] : abc[Math.floor(azar() * abc.length)]));
    if (ps.some((p) => veces(x.letras, m.w, m.h, p.l) !== 1)) continue;
    return { ...m, letras: x.letras, trozo, palabras: ps.map((p, i): Escondida => ({ ...p, c: x.c[i], hallada: 0, ayuda: 0 })) };
  }
  throw new Error("sopa-sin-armar");
}

export const SOPA = registraMente<EstadoSopa, JugadaSopa>({
  id: "sopa",
  empezar(o, azar) {
    const { w, h, letras, trozo, palabras } = armaSopa(azar, o.opciones.l, o.opciones.tema, o.nivel);
    return { ...NADA_HECHO, w, h, letras, trozo, palabras, conPistas: o.opciones.modo === "pistas", nivel: o.nivel, ultima: -HILO, hilo: 0, mejorHilo: 0 };
  },
  jugar(e, j, t) {
    if (typeof j !== "object" || !j) return false;
    if ("p" in j) {
      const p = Number.isInteger(j.p) ? e.palabras[j.p] : undefined;
      if (!p || p.hallada || p.ayuda >= 2) return false;
      p.ayuda++;
      e.pistas++;
      return true;
    }
    const p = e.palabras.find((x) => !x.hallada && ((x.c[0] === j.a && x.c.at(-1) === j.b) || (x.c[0] === j.b && x.c.at(-1) === j.a)));
    if (!p) return false;
    p.hallada = 1 + e.palabras.filter((x) => x.hallada).length;
    e.hilo = t - e.ultima < HILO ? e.hilo + 1 : 1;
    e.mejorHilo = Math.max(e.mejorHilo, e.hilo);
    e.ultima = t;
    e.puntos += Math.round((p.l.length * 10 * POR_NIVEL[e.nivel] * (e.conPistas ? 1.5 : 1)) / (p.ayuda + 1)) + Math.min(e.hilo - 1, 5) * 10;
    if (e.palabras.every((x) => x.hallada)) {
      e.fin = 1;
      e.puntos += porSuParte(porRapido(t, MEDIDAS[e.nivel].segundos * (e.conPistas ? 1.4 : 1)), e.pistas, e.palabras.length * 2);
    }
    return true;
  },
  hechos(e) {
    const ya = e.palabras.filter((p) => p.hallada), paso = (p: Escondida) => p.c[1] - p.c[0];
    return {
      palabras: ya.length,
      inclinadas: ya.filter((p) => Math.abs(paso(p)) !== 1 && Math.abs(paso(p)) !== e.w).length,
      alReves: ya.filter((p) => { const x = (p.c[1] % e.w) - (p.c[0] % e.w); return x < 0 || (!x && paso(p) < 0); }).length,
      largas: ya.filter((p) => p.l.length >= 8).length,
      hilo: e.mejorHilo,
      conSusPistas: e.fin === 1 && e.conPistas ? 1 : 0,
    };
  },
});

