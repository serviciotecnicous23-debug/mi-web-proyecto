/** Para apuntar en el pool (docs/pool.md): por dónde va a ir la blanca y la bola que toca, con la misma física del juego. */
import { ANCHO, Billar, D, LARGO, PASO, R, bola, haciaDonde, type Golpe } from "@shared/mesa/pool-fisica";
import { LINEA, UNO, buenas, cabe, type EstadoPool, type Puesta, type VistaPool } from "@shared/mesa/pool-reglas";

export type Punto = [x: number, y: number];
export type Previa = { /** El camino de la blanca hasta que choca, y lo que sigue. */ va: Punto[]; sigue: Punto[]; /** Dónde estará la blanca al chocar. */ toca: Punto | null; /** La bola que toca y por dónde sale. */ n: number | null; otra: Punto[] };

const lejos = (a: Punto, b: Punto) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Juega el tiro en seco hasta ver lo que hace falta. `larga`: la raya larga o la corta. */
export function preve(mesa: Puesta[], g: Golpe, larga: boolean): Previa {
  const b = new Billar(mesa.map(([n, x, y]) => bola(n, x / UNO, y / UNO))), blanca = b.bolas[0];
  b.golpea(g);
  const p: Previa = { va: [[blanca.x, blanca.y]], sigue: [], toca: null, n: null, otra: [] };
  const tope = larga ? 1.15 : 0.1, topeSuya = larga ? 0.34 : 0;
  let otra: (typeof b.bolas)[number] | null = null, corre = 0, suya = 0, visto = 0, rebotes = 0, cuesta = 0;
  for (let k = 0; k < 9 / PASO; k++) {
    const antes: Punto = [blanca.x, blanca.y], ao: Punto | null = otra && [otra.x, otra.y];
    const anda = b.paso();
    for (; visto < b.hechos.length; visto++) {
      const h = b.hechos[visto];
      if (h.k === "choque" && !p.toca && (h.a === 0 || h.b === 0)) {
        p.n = h.a || h.b;
        otra = b.bolas.find((q) => q.n === p.n)!;
        const m = mesa.find(([n]) => n === p.n)!, ox = m[1] / UNO, oy = m[2] / UNO;
        // la blanca queda pegada a la otra: el punto del choque está a medio camino
        p.toca = [2 * h.x - ox, 2 * h.y - oy];
        p.va.push(p.toca);
        p.sigue.push(p.toca);
        p.otra.push([ox, oy]);
      } else if (h.k === "banda" && h.a === 0 && !h.boca && !p.toca) {
        p.va.push([blanca.x, blanca.y]);
        if (++rebotes > (larga ? 1 : 0)) return p;
      }
    }
    if (!p.toca) {
      if (blanca.en >= 0) return p.va.push([blanca.x, blanca.y]), p;
      if (!anda) return p.va.push([blanca.x, blanca.y]), p;
      if (k % 8 === 0) p.va.push([blanca.x, blanca.y]);
      continue;
    }
    if (ao && corre < tope && otra!.en < 0) {
      corre += lejos(ao, [otra!.x, otra!.y]);
      if (k % 4 === 0 || corre >= tope) p.otra.push([otra!.x, otra!.y]);
    }
    if (suya < topeSuya && blanca.en < 0) {
      suya += lejos(antes, [blanca.x, blanca.y]);
      if (k % 4 === 0) p.sigue.push([blanca.x, blanca.y]);
    }
    if (!anda || ((corre >= tope || otra!.en >= 0) && (suya >= topeSuya || blanca.en >= 0))) break;
    // en el saque ruedan todas y la primera casi no avanza: no hace falta seguirlas hasta el final (trabaría un teléfono lento)
    for (const q of b.bolas) if (!q.quieta) cuesta++;
    if (cuesta > 4000) break;
  }
  return p;
}

/** Hacia dónde mirar al empezar el turno: la bola buena más cercana que se ve (sin decir cómo meterla). */
export function alEmpezar(v: VistaPool, a: number): number {
  const [, bx, by] = v.mesa[0], hay = v.mesa.filter(([n]) => n > 0), mias = buenas(v, a);
  if (v.saque) {
    const una = hay.reduce((m, q) => (q[1] < m[1] ? q : m), hay[0]);
    return haciaDonde(una[1] - bx, una[2] - by);
  }
  let mejor = hay[0], d = Infinity;
  for (const q of hay) {
    if (!mias.includes(q[0])) continue;
    const dx = q[1] - bx, dy = q[2] - by, l = Math.hypot(dx, dy) || 1;
    const tapada = hay.some(([n, x, y]) => {
      if (n === q[0]) return false;
      const k = ((x - bx) * dx + (y - by) * dy) / (l * l);
      return k > 0 && k < 1 && Math.abs((x - bx) * dy - (y - by) * dx) / l < D * UNO * 0.9;
    });
    const t = l * (tapada ? 4 : 1);
    if (t < d) (d = t), (mejor = q);
  }
  return mejor ? haciaDonde(mejor[1] - bx, mejor[2] - by) : 0;
}

/** El sitio donde sí cabe la blanca, lo más cerca de ese punto (centésimas de milímetro). */
export function dondeCabe(e: Pick<EstadoPool, "mesa" | "mano">, x: number, y: number): Punto {
  const mx = (LARGO - R) * UNO - 1, my = (ANCHO - R) * UNO - 1, tope = e.mano === "linea" ? LINEA : mx;
  const pon = (a: number, b: number): Punto => [Math.round(Math.min(tope, Math.max(-mx, a))), Math.round(Math.min(my, Math.max(-my, b)))];
  const p = pon(x, y);
  if (cabe(e, ...p)) return p;
  // en vueltas cada vez más abiertas
  for (let r = 300; r < 90_000; r += 300)
    for (let i = 0, n = 10 + Math.round(r / 900); i < n; i++) {
      const q = pon(x + Math.cos((i / n) * 6.2832) * r, y + Math.sin((i / n) * 6.2832) * r);
      if (cabe(e, ...q)) return q;
    }
  return p;
}
