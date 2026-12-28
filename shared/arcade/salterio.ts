/**
 * «El salterio» (1 Samuel 16:23): David toca y Saúl halla alivio. Por cuatro cuerdas bajan cuentas de luz; se puntea cada cuerda
 * cuando su cuenta cruza el puente, y así suena un himno de verdad (himnos.ts). Lo suyo:
 * - La melodía la toca quien juega: la nota que no se puntea no suena. El acompañamiento va solo.
 * - El alivio de Saúl sube al acertar y baja al fallar. Se gana si al terminar el himno el rey halló alivio.
 * - Las cuentas con cola se sostienen: mientras el dedo siga puesto, la cuerda canta y da puntos. Soltarla antes no quita nada.
 * - Una frase entera sin fallar vale un premio: por eso conviene seguir aunque se haya ido una nota.
 *
 * La mano es un número de cuatro bits: qué cuerdas están apretadas en este cuadro. Cuenta el momento en que se aprietan.
 */
import type { NivelBot } from "../mesa";
import type { Hechos } from "../mesa/avance";
import { CUADROS, entre, registra, type Estado, type Inicio } from "./base";
import { HIMNOS, leeNotas, triada, type Himno } from "./himnos";

type Nivel = {
  /** A cuántos cuadros del momento justo cuenta todavía como perfecta, como buena y por poco. */
  ventana: [number, number, number];
  /** Cuadros que tarda una cuenta en bajar. */
  viaje: number;
  /** La nota más corta que se toca con la mano, en tiempos (0: solo las que caen en el tiempo). Las demás suenan solas. */
  minimo: number;
  dobles: boolean;
  /** Cuánto pesa una nota perdida y un punteo al aire en el alivio. */
  falla: number;
  aire: number;
};
export const NIVELES: Record<NivelBot, Nivel> = {
  facil: { ventana: [5, 10, 16], viaje: 145, minimo: 0, dobles: false, falla: 0.9, aire: 0 },
  normal: { ventana: [4, 8, 13], viaje: 118, minimo: 0.5, dobles: false, falla: 1.5, aire: 0.3 },
  dificil: { ventana: [3, 6, 10], viaje: 94, minimo: 0.25, dobles: true, falla: 1.8, aire: 0.6 },
};
/** Lo que tarda en llegar el toque de un dedo a la pantalla: se descuenta. */
const DEDO = 2;
/** El alivio con que se empieza y el que hace falta al final. */
export const ALIVIO = { al: 35, meta: 60 };
/** Notas seguidas para que todo valga por dos, por tres y por cuatro. */
export const SEGUIDAS = [8, 20, 40];
export const veces = (racha: number) => 1 + SEGUIDAS.filter((x) => racha >= x).length;

/** Una cuenta: cuándo cruza el puente, por qué cuerda, cuánto se sostiene, qué nota suena y de qué frase es. */
export type Cuenta = { n: number; c: number; dura: number; m: number; f: number };
/** Una nota que suena sola. */
export type Sola = { n: number; m: number; dura: number };
export type Acorde = { n: number; grado: number; dura: number };
export type Partitura = { cuentas: Cuenta[]; solas: Sola[]; acordes: Acorde[]; /** Cuadros de un tiempo, de la entrada y de todo. */ tiempo: number; entrada: number; largo: number; frases: number };

export function partitura(h: Himno, nivel: NivelBot): Partitura {
  const q = NIVELES[nivel], tiempo = (CUADROS * 60) / h.ppm, entrada = Math.max(4, Math.ceil((q.viaje + 8) / tiempo)) * tiempo, en = (x: number) => Math.floor(entrada + x * tiempo + 0.5);
  const notas = leeNotas(h.notas, h.tono), acordes = leeNotas(h.acordes, h.tono).filter((a) => a.grado).map((a) => ({ n: en(a.en), grado: a.grado, dura: Math.floor(a.dura * tiempo) }));
  // de grave a aguda, repartidas para que las cuatro cuerdas trabajen parecido
  const alturas = notas.flatMap((x) => (x.m === null ? [] : [x.m])).sort((a, b) => a - b), cuerda = (m: number) => Math.min(3, Math.floor(((alturas.indexOf(m) + alturas.lastIndexOf(m) + 1) * 2) / alturas.length));
  const cuentas: Cuenta[] = [], solas: Sola[] = [];
  let antes: { m: number; c: number } | null = null, f = -1;
  for (const x of notas) {
    if (x.frase) f++;
    if (x.m === null) continue;
    const n = en(x.en);
    if (q.minimo ? x.dura < q.minimo : x.en % 1) {
      solas.push({ n, m: x.m, dura: x.dura });
      continue;
    }
    // más aguda, más a la derecha; y si la nota cambia, cambia también la cuerda
    let c = cuerda(x.m);
    if (antes && antes.m !== x.m && antes.c === c) c = entre(c + (x.m > antes.m ? 1 : -1), 0, 3);
    antes = { m: x.m, c };
    cuentas.push({ n, c, dura: x.dura >= 2 ? Math.floor(x.dura * tiempo - Math.max(14, tiempo / 2)) : 0, m: x.m, f });
    const a = q.dobles && x.dura >= 1 ? acordes.find((y) => y.n === n) : null;
    if (a) {
      // la segunda voz: la nota del acorde más cercana por debajo
      const otra = triada(a.grado, h.tono).flatMap((y) => [y, y + 12, y + 24]).filter((y) => y < x.m! - 2).sort((p, r) => r - p)[0];
      if (otra) cuentas.push({ n, c: (c + 2) % 4, dura: 0, m: otra, f });
    }
  }
  const fin = notas[notas.length - 1];
  return { cuentas, solas, acordes, tiempo, entrada, largo: en(fin.en + fin.dura) + CUADROS, frases: f + 1 };
}

export interface EstadoSalterio extends Estado {
  nivel: Nivel;
  himno: Himno;
  p: Partitura;
  /** Cómo quedó cada cuenta: 0 falta, 1 por poco, 2 buena, 3 perfecta, −1 se fue. */
  va: number[];
  /** La primera cuenta sin resolver. */
  i: number;
  antes: number;
  /** Qué cuenta sostiene cada cuerda, o −1. */
  tiene: number[];
  /** De cada frase, cuántas cuentas faltan; −1 si ya se falló alguna. */
  frases: number[];
  alivio: number;
  racha: number;
  cuenta: Record<string, number>;
}
const VALE = [0, 25, 60, 100], SUBE = [0, 0.1, 0.6, 1];
const suma = (e: EstadoSalterio, k: string, n = 1) => (e.cuenta[k] = (e.cuenta[k] ?? 0) + n);
const paso = (e: EstadoSalterio) => 110 / e.p.cuentas.length;

function pierde(e: EstadoSalterio, cuanto: number) {
  e.racha = 0;
  e.alivio = entre(e.alivio - cuanto * paso(e), e.nivel.falla < 1 ? 1 : 0, 100);
}
function puntea(e: EstadoSalterio, c: number) {
  const q = e.nivel.ventana, l = e.p.cuentas, ya = e.n - DEDO;
  let k = -1;
  for (let i = e.i; i < l.length && l[i].n <= ya + q[2]; i++) if (l[i].c === c && !e.va[i] && Math.abs(l[i].n - ya) <= q[2] && (k < 0 || Math.abs(l[i].n - ya) < Math.abs(l[k].n - ya))) k = i;
  if (k < 0) {
    if (e.nivel.aire && e.n > e.p.entrada - q[2]) pierde(e, e.nivel.aire);
    e.sucesos.push({ t: "aire", x: c });
    return;
  }
  const d = Math.abs(l[k].n - ya), v = d <= q[0] ? 3 : d <= q[1] ? 2 : 1, por = veces(e.racha);
  e.va[k] = v;
  e.racha++;
  e.puntos += VALE[v] * por;
  e.alivio = entre(e.alivio + SUBE[v] * paso(e), 0, 100);
  suma(e, "cuerdas");
  suma(e, "acierto", v);
  if (v === 3) suma(e, "perfectas");
  e.cuenta.racha = Math.max(e.cuenta.racha ?? 0, e.racha);
  if (l[k].dura) e.tiene[c] = k;
  e.sucesos.push({ t: "toca", x: c, n: k, z: ya - l[k].n, k: String(v) });
  if (veces(e.racha) > por) e.sucesos.push({ t: "veces", n: veces(e.racha) });
  const f = l[k].f;
  if (e.frases[f] > 0 && !--e.frases[f]) {
    e.puntos += 150 * veces(e.racha);
    suma(e, "frases");
    e.sucesos.push({ t: "frase", n: 150 * veces(e.racha), x: c });
  }
}

export const SALTERIO = registra<EstadoSalterio>({
  id: "salterio",
  empezar({ nivel, semilla, opciones }: Inicio) {
    const himno = HIMNOS.find((h) => h.id === opciones?.himno) ?? HIMNOS[semilla % HIMNOS.length], p = partitura(himno, nivel);
    const frases = Array.from({ length: p.frases }, () => 0);
    for (const c of p.cuentas) frases[c.f]++;
    return { fin: null, puntos: 0, n: 0, sucesos: [], nivel: NIVELES[nivel], himno, p, va: p.cuentas.map(() => 0), i: 0, antes: 0, tiene: [-1, -1, -1, -1], frases, alivio: ALIVIO.al, racha: 0, cuenta: {} };
  },
  cuadro(e, m) {
    if (e.fin !== null) return;
    e.n++;
    const l = e.p.cuentas, por = veces(e.racha);
    if (e.n <= e.p.entrada) {
      const t = e.p.tiempo, van = Math.floor(e.n / t);
      if (van !== Math.floor((e.n - 1) / t)) e.sucesos.push({ t: "pulso", n: Math.round(e.p.entrada / t) - van });
    }
    for (let c = 0; c < 4; c++) {
      const si = (m >> c) & 1, k = e.tiene[c];
      if (k >= 0) {
        const hasta = l[k].n + l[k].dura;
        if (!si) {
          e.tiene[c] = -1;
          e.sucesos.push({ t: "suelta", x: c, n: k });
        } else if (e.n >= hasta) {
          e.tiene[c] = -1;
          e.puntos += 50 * por;
          suma(e, "largas");
          e.sucesos.push({ t: "larga", x: c, n: k });
        } else if (!(e.n % 6)) e.puntos += 5 * por;
      }
      if (si && !((e.antes >> c) & 1)) puntea(e, c);
    }
    e.antes = m & 15;
    // las que se fueron sin tocar
    for (; e.i < l.length; e.i++) {
      if (e.va[e.i]) continue;
      if (l[e.i].n + e.nivel.ventana[2] >= e.n - DEDO) break;
      e.va[e.i] = -1;
      e.frases[l[e.i].f] = -1;
      suma(e, "fallas");
      pierde(e, e.nivel.falla);
      e.sucesos.push({ t: "falla", x: l[e.i].c, n: e.i });
    }
    if (e.alivio <= 0) {
      e.fin = 0;
      e.sucesos.push({ t: "calla" });
    } else if (e.n >= e.p.largo) {
      e.fin = e.alivio >= ALIVIO.meta ? 1 : 0.5;
      e.sucesos.push({ t: "fin", n: e.fin });
    }
  },
  hechos(e) {
    const { fallas = 0, acierto = 0, ...c } = e.cuenta, h: Hechos = { gano: e.fin ?? 0, marca: e.puntos, ...c };
    if (e.fin) h.precision = Math.floor((acierto * 100) / (e.p.cuentas.length * 3));
    if (e.fin === 1) {
      h.himnos = 1;
      if (!fallas) h.limpio = 1;
    }
    return h;
  },
});
