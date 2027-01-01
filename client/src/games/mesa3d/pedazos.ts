/**
 * Parte una pieza en pedazos sólidos, para que se rompa de verdad al comerla: se corta con planos torcidos, siempre el pedazo más grande,
 * y cada corte se tapa con su piedra rota (áspera, con la misma foto), siguiendo su contorno. Los puntos no se copian al cortar: cada
 * pedazo es una lista de caras, y así una figura de 9.000 caras se parte en unos milisegundos. Se hace una vez por tipo de pieza.
 */
import { BufferAttribute, BufferGeometry, ShapeUtils, Vector2, Vector3 } from "three";

export type Pedazo = {
  /** La forma, con el centro del pedazo en el origen. Del punto `tapas` en adelante es lo de adentro. */
  geo: BufferGeometry;
  tapas: number;
  /** Dónde va ese centro dentro de la pieza entera. */
  c: Vector3;
  /** Las puntas que tocan el piso al caer, desde el centro. */
  puntas: Vector3[];
  r: number;
  /** Quedó encima del primer corte (el tajo del alfil se lleva esta parte entera). */
  arriba: boolean;
};
export type Grano = { /** Cuántos pedazos. */ n: number; /** La madera se abre a lo largo; la piedra y el vidrio, para cualquier lado. */ veta?: boolean; /** Qué tan áspero queda el corte (0: liso, como el vidrio). */ aspero?: number; /** Cuántas unidades cubre una foto, para lo de adentro. */ mide?: number; azar?: () => number };

/** El primer corte: por dónde se va la parte de arriba. Baja hacia `BAJADA` (en la pieza, antes de girarla). */
export const TAJO = { alto: 0.56, grados: 27 };
export const BAJADA = new Vector3(1, 0, 0);

const PASO = 11; // posición (3), hacia dónde mira (3), foto (2) y color (3)
/** Los azares de siempre para una semilla: la misma pieza se rompe igual en todos los teléfonos. */
export const azarFijo = (n: number) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;

type Monton = { caras: number[]; arriba: boolean; min: number[]; max: number[] };

class Cortador {
  v: Float32Array;
  n = 0;
  constructor(g: BufferGeometry, readonly grano: Required<Grano>) {
    const k = g.getAttribute("position").count;
    this.v = new Float32Array(k * PASO * 1.6);
    const a = ["position", "normal", "uv", "color"].map((x) => g.getAttribute(x));
    for (let i = 0; i < k; i++) {
      const o = i * PASO;
      for (let j = 0; j < 3; j++) {
        this.v[o + j] = a[0].getComponent(i, j);
        this.v[o + 3 + j] = a[1].getComponent(i, j);
        this.v[o + 8 + j] = a[3] ? a[3].getComponent(i, j) : 1;
      }
      if (a[2]) (this.v[o + 6] = a[2].getX(i)), (this.v[o + 7] = a[2].getY(i));
    }
    this.n = k;
  }
  private sitio(): number {
    if ((this.n + 1) * PASO > this.v.length) {
      const m = new Float32Array(this.v.length * 1.7);
      m.set(this.v);
      this.v = m;
    }
    return this.n++;
  }
  /** El punto donde la arista cruza el plano. */
  private cruce(a: number, b: number, k: number): number {
    const i = this.sitio(), v = this.v;
    for (let j = 0; j < PASO; j++) v[i * PASO + j] = v[a * PASO + j] + (v[b * PASO + j] - v[a * PASO + j]) * k;
    return i;
  }
  private punto(p: Vector3, n: Vector3, tono: number): number {
    const i = this.sitio(), v = this.v, o = i * PASO, { mide } = this.grano;
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z), [x, y] = ay >= ax && ay >= az ? [p.x, p.z] : ax >= az ? [p.z, p.y] : [p.x, p.y];
    v.set([p.x, p.y, p.z, n.x, n.y, n.z, x / mide + 0.37, y / mide + 0.61, tono, tono, tono], o);
    return i;
  }
  monton(caras: number[], arriba: boolean): Monton {
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity], v = this.v;
    for (const i of caras)
      for (let j = 0; j < 3; j++) {
        const x = v[i * PASO + j];
        if (x < min[j]) min[j] = x;
        if (x > max[j]) max[j] = x;
      }
    return { caras, arriba, min, max };
  }
  /** Corta un montón con el plano y devuelve los dos lados, ya tapados (o null si no lo toca). `tapas` recuerda qué caras son de adentro. */
  corta(m: Monton, n: Vector3, d: number, tapas: Set<number>): [number[], number[]] | null {
    const mas: number[] = [], menos: number[] = [], orilla: number[] = [];
    const lejos = (i: number) => this.v[i * PASO] * n.x + this.v[i * PASO + 1] * n.y + this.v[i * PASO + 2] * n.z - d;
    for (let t = 0; t < m.caras.length; t += 3) {
      const a = m.caras[t], b = m.caras[t + 1], c = m.caras[t + 2], da = lejos(a), db = lejos(b), dc = lejos(c);
      const k = (da > 0 ? 1 : 0) + (db > 0 ? 1 : 0) + (dc > 0 ? 1 : 0);
      if (k === 3) mas.push(a, b, c);
      else if (k === 0) menos.push(a, b, c);
      else {
        // la punta que quedó sola de su lado va primero
        const sola = k === 1 ? (da > 0 ? 0 : db > 0 ? 1 : 2) : da <= 0 ? 0 : db <= 0 ? 1 : 2;
        const [p, q, r, dp, dq, dr] = sola === 0 ? [a, b, c, da, db, dc] : sola === 1 ? [b, c, a, db, dc, da] : [c, a, b, dc, da, db];
        const x = this.cruce(p, q, dp / (dp - dq)), y = this.cruce(p, r, dp / (dp - dr)), dentro = tapas.has(a);
        if (dentro) tapas.add(x), tapas.add(y);
        const [uno, dos] = k === 1 ? [mas, menos] : [menos, mas];
        uno.push(p, x, y);
        dos.push(x, q, r, x, r, y);
        // el contorno va siempre para el mismo lado: con la piedra a la izquierda, visto desde donde apunta el plano
        if (k === 1) orilla.push(x, y);
        else orilla.push(y, x);
      }
    }
    if (mas.length < 9 || menos.length < 9) return null;
    this.tapa(orilla, n, mas, menos, tapas);
    return [mas, menos];
  }
  /** Los contornos cerrados del corte (en el plano: `u` y `v`), con sus huecos; los puntos muy seguidos se juntan. */
  private contornos(orilla: number[], eu: Vector3, ev: Vector3): { borde: Vector2[]; huecos: Vector2[][] }[] {
    const v = this.v, ps: Vector2[] = [], cuadros = new Map<string, number>(), G = 5e-4;
    const punto = (i: number) => {
      const o = i * PASO, x = v[o] * eu.x + v[o + 1] * eu.y + v[o + 2] * eu.z, y = v[o] * ev.x + v[o + 1] * ev.y + v[o + 2] * ev.z, a = Math.round(x / G), b = Math.round(y / G);
      for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) {
        const k = cuadros.get(`${a + da},${b + db}`);
        if (k !== undefined) return k;
      }
      cuadros.set(`${a},${b}`, ps.length);
      return ps.push(new Vector2(x, y)) - 1;
    };
    const sale = new Map<number, number[]>();
    for (let i = 0; i < orilla.length; i += 2) {
      const a = punto(orilla[i]), b = punto(orilla[i + 1]);
      if (a !== b) sale.set(a, [...(sale.get(a) ?? []), b]);
    }
    const llegan = new Map<number, number>();
    for (const bs of sale.values()) for (const b of bs) llegan.set(b, (llegan.get(b) ?? 0) + 1);
    // primero los que empiezan en una punta suelta (las formas abiertas), y después las vueltas enteras
    const cadenas: number[][] = [], sigue = (a: number) => {
      const c = [a];
      for (let k = a; ; ) {
        const b = sale.get(k)?.pop();
        if (b === undefined || b === a) return { c, cerrada: b === a };
        c.push((k = b));
      }
    };
    let abiertas: number[][] = [];
    for (const a of [...sale.keys()]) while ((sale.get(a)!.length || 0) > (llegan.get(a) ?? 0)) abiertas.push(sigue(a).c);
    for (const a of [...sale.keys()]) while (sale.get(a)!.length) {
      const { c, cerrada } = sigue(a);
      (cerrada ? cadenas : abiertas).push(c);
    }
    // las puntas sueltas se unen con la más cercana: una pieza hecha de varias partes huecas también queda maciza
    while (abiertas.length) {
      const c = abiertas.pop()!, fin = ps[c[c.length - 1]];
      let cual = -1, lejos = fin.distanceTo(ps[c[0]]);
      abiertas.forEach((o, i) => {
        const d = fin.distanceTo(ps[o[0]]);
        if (d < lejos) (lejos = d), (cual = i);
      });
      if (cual < 0) cadenas.push(c);
      else abiertas = [...abiertas.filter((_, i) => i !== cual), [...c, ...abiertas[cual]]];
    }
    const vueltas = cadenas.map((c) => sencillo(c.map((i) => ps[i]))).filter((c) => c.length > 2).map((c) => ({ c, area: ShapeUtils.area(c) }));
    const piezas = vueltas.filter((x) => x.area > 2e-5).map((x) => ({ borde: x.c, huecos: [] as Vector2[][], area: x.area }));
    for (const h of vueltas) if (h.area < -2e-5) piezas.filter((p) => p.area > -h.area && dentroDe(h.c[0], p.borde)).sort((a, b) => a.area - b.area)[0]?.huecos.push(h.c);
    return piezas;
  }
  /** Tapa el corte. Si desde el centro se ve toda la orilla, con pocas caras grandes que suben y bajan: la piedra no se parte lisa. */
  private tapa(orilla: number[], n: Vector3, mas: number[], menos: number[], tapas: Set<number>) {
    const { aspero, azar } = this.grano, v = this.v, o = orilla[0] * PASO, alto = v[o] * n.x + v[o + 1] * n.y + v[o + 2] * n.z;
    const eu = new Vector3(Math.abs(n.y) < 0.9 ? 0 : 1, Math.abs(n.y) < 0.9 ? 1 : 0, 0).cross(n).normalize(), ev = new Vector3().crossVectors(n, eu);
    const en = (p: Vector2, h = 0) => new Vector3().addScaledVector(eu, p.x).addScaledVector(ev, p.y).addScaledVector(n, alto + h), u = new Vector3(), w = new Vector3(), m = new Vector3();
    // `menos` ve la tapa de frente (hacia n); `mas`, por detrás. Las caras de un grupo miran todas igual: se ven como una sola
    const caras = (ts: [Vector3, Vector3, Vector3][]) => {
      m.set(0, 0, 0);
      for (const [a, b, c] of ts) m.add(u.subVectors(b, a).cross(w.subVectors(c, a)));
      if (m.length() < 1e-10) return;
      m.normalize();
      const tono = 1 - aspero * 0.24 * azar(), al = m.clone().negate();
      for (const [a, b, c] of ts) {
        const de = [this.punto(a, m, tono), this.punto(b, m, tono), this.punto(c, m, tono)], a_ = [this.punto(a, al, tono), this.punto(c, al, tono), this.punto(b, al, tono)];
        menos.push(...de);
        mas.push(...a_);
        for (const q of [...de, ...a_]) tapas.add(q);
      }
    };
    for (const { borde, huecos } of this.contornos(orilla, eu, ev)) {
      const c = new Vector2(), k = borde.length;
      let largo = 0;
      borde.forEach((a, i) => {
        const b = borde[(i + 1) % k], l = a.distanceTo(b);
        c.addScaledVector(a, l / 2).addScaledVector(b, l / 2);
        largo += l;
      });
      c.divideScalar(largo);
      // ¿desde el centro se ve toda la orilla? entonces se puede rellenar en abanico
      const redondo = aspero > 0 && !huecos.length && borde.every((a, i) => (a.x - c.x) * (borde[(i + 1) % k].y - c.y) - (a.y - c.y) * (borde[(i + 1) % k].x - c.x) > -1e-5);
      if (!redondo) {
        const todos = [...borde, ...huecos.flat()].map((p) => en(p));
        caras(ShapeUtils.triangulateShape(borde, huecos).map(([a, b, d]) => [todos[a], todos[b], todos[d]]));
        continue;
      }
      // unas puntas en medio (de cuatro a siete) y un centro corrido; cada tramo de la orilla va con la punta que le queda enfrente
      const R = largo / (Math.PI * 2), sube = aspero * Math.min(0.13, R * 0.55), q = Math.min(k, Math.round(4 + Math.min(3, R * 9))), fuera = borde.map((p) => en(p)), de = (i: number) => Math.floor(((i + 0.5) * q) / k);
      const medio = Array.from({ length: q }, (_, j) => en(borde[Math.floor(((j + 0.5) * k) / q)].clone().lerp(c, 0.4 + azar() * 0.26), (azar() - 0.5) * sube)), centro = en(c.clone().lerp(borde[Math.floor(azar() * k)], 0.22), (azar() - 0.5) * 1.3 * sube);
      const tramos = medio.map(() => [] as [Vector3, Vector3, Vector3][]);
      for (let i = 0; i < k; i++) {
        const j = de(i), antes = de((i + k - 1) % k);
        tramos[j].push([fuera[i], fuera[(i + 1) % k], medio[j]]);
        if (antes !== j) caras([[fuera[i], medio[j], medio[antes]]]);
      }
      tramos.forEach((ts, j) => (caras(ts), caras([[medio[j], medio[(j + 1) % q], centro]])));
    }
  }
  /** El pedazo ya suelto: su forma con el centro en el origen, lo de afuera primero y lo de adentro después. */
  suelta(m: Monton, tapas: Set<number>): Pedazo {
    const fuera: number[] = [], dentro: number[] = [];
    for (let t = 0; t < m.caras.length; t += 3) (tapas.has(m.caras[t]) ? dentro : fuera).push(m.caras[t], m.caras[t + 1], m.caras[t + 2]);
    const orden = [...fuera, ...dentro], k = orden.length, v = this.v, c = new Vector3();
    // el centro de verdad (el de su volumen), para que gire como debe; si sale raro, el de su caja
    let vol = 0;
    const a = new Vector3(), b = new Vector3(), d = new Vector3(), medio = new Vector3((m.min[0] + m.max[0]) / 2, (m.min[1] + m.max[1]) / 2, (m.min[2] + m.max[2]) / 2), lee = (p: Vector3, i: number) => p.set(v[i * PASO], v[i * PASO + 1], v[i * PASO + 2]).sub(medio);
    for (let t = 0; t < k; t += 3) {
      lee(a, orden[t]), lee(b, orden[t + 1]), lee(d, orden[t + 2]);
      const x = a.dot(b.clone().cross(d)) / 6;
      vol += x;
      c.addScaledVector(a.add(b).add(d), x / 4);
    }
    const caja = new Vector3(m.max[0] - m.min[0], m.max[1] - m.min[1], m.max[2] - m.min[2]);
    c.divideScalar(vol || 1);
    if (!(Math.abs(c.x) < caja.x * 0.4 && Math.abs(c.y) < caja.y * 0.4 && Math.abs(c.z) < caja.z * 0.4)) c.set(0, 0, 0);
    c.add(medio);
    const pos = new Float32Array(k * 3), nor = new Float32Array(k * 3), uv = new Float32Array(k * 2), col = new Float32Array(k * 3);
    for (let i = 0; i < k; i++) {
      const o = orden[i] * PASO;
      pos.set([v[o] - c.x, v[o + 1] - c.y, v[o + 2] - c.z], i * 3);
      nor.set([v[o + 3], v[o + 4], v[o + 5]], i * 3);
      uv.set([v[o + 6], v[o + 7]], i * 2);
      col.set([v[o + 8], v[o + 9], v[o + 10]], i * 3);
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    geo.setAttribute("normal", new BufferAttribute(nor, 3));
    geo.setAttribute("uv", new BufferAttribute(uv, 2));
    geo.setAttribute("color", new BufferAttribute(col, 3));
    geo.computeBoundingSphere();
    return { geo, tapas: fuera.length, c, puntas: puntasDe(pos), r: geo.boundingSphere!.radius, arriba: m.arriba };
  }
}

/** El contorno con menos puntos: se queda con los que están lejos del anterior o donde dobla. */
function sencillo(c: Vector2[]): Vector2[] {
  const r: Vector2[] = [];
  c.forEach((p, i) => {
    const a = r[r.length - 1], d = c[(i + 1) % c.length];
    if (!a || a.distanceTo(p) > 0.045 || (a.distanceTo(p) > 0.004 && Math.abs((p.x - a.x) * (d.y - p.y) - (p.y - a.y) * (d.x - p.x)) > 0.3 * a.distanceTo(p) * p.distanceTo(d))) r.push(p);
  });
  return r;
}
function dentroDe(p: Vector2, c: Vector2[]): boolean {
  let si = false;
  for (let i = 0, j = c.length - 1; i < c.length; j = i++) if (c[i].y > p.y !== c[j].y > p.y && p.x < ((c[j].x - c[i].x) * (p.y - c[i].y)) / (c[j].y - c[i].y) + c[i].x) si = !si;
  return si;
}

/** Hacia catorce lados, lo que más sale: con esas puntas alcanza para que el pedazo ruede y se apoye. */
const RUMBOS = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]].flatMap(([x, y, z]) => [new Vector3(x, y, z).normalize(), new Vector3(-x, -y, -z).normalize()]);
export function puntasDe(pos: ArrayLike<number>): Vector3[] {
  const lejos = RUMBOS.map(() => -Infinity), cual = RUMBOS.map(() => 0);
  for (let i = 0; i < pos.length; i += 3)
    for (let k = 0; k < RUMBOS.length; k++) {
      const r = RUMBOS[k], d = pos[i] * r.x + pos[i + 1] * r.y + pos[i + 2] * r.z;
      if (d > lejos[k]) (lejos[k] = d), (cual[k] = i);
    }
  return [...new Set(cual)].map((i) => new Vector3(pos[i], pos[i + 1], pos[i + 2]));
}

/** Parte una forma (sin índice, con su base en y = 0) en unos `n` pedazos. */
export function parte(g: BufferGeometry, { n, veta = false, aspero = 1, mide = 1.4, azar = azarFijo(41) }: Grano): Pedazo[] {
  const k = new Cortador(g.index ? g.toNonIndexed() : g, { n, veta, aspero, mide, azar }), tapas = new Set<number>();
  const todo = k.monton(Array.from({ length: k.n }, (_, i) => i), false), alto = todo.max[1] - todo.min[1];
  let montones = [todo];
  const tam = (m: Monton) => {
    const [x, y, z] = [0, 1, 2].map((i) => m.max[i] - m.min[i]);
    // a lo largo de la veta, un pedazo alto y flaco cuenta como chico
    return (veta ? Math.hypot(x * 1.7, y * 0.5, z * 1.7) : Math.hypot(x, y, z)) * (x * y * z) ** 0.12;
  };
  // el primer corte es el del tajo: inclinado, a algo más de media altura
  const t = (TAJO.grados * Math.PI) / 180, primero = BAJADA.clone().multiplyScalar(Math.sin(t)).add(new Vector3(0, Math.cos(t), 0)), dos = k.corta(todo, primero, primero.y * (todo.min[1] + alto * TAJO.alto), tapas);
  if (dos) montones = [k.monton(dos[0], true), k.monton(dos[1], false)];
  for (let vueltas = 0; montones.length < n && vueltas < n * 6; vueltas++) {
    const m = montones.reduce((a, b) => (tam(b) > tam(a) ? b : a)), lados = [0, 1, 2].map((i) => m.max[i] - m.min[i]);
    if (veta) lados[1] *= 0.34;
    // a través de lo más largo, torcido, y no justo por la mitad
    const eje = lados.indexOf(Math.max(...lados)), v = new Vector3((azar() - 0.5) * 1.1, (azar() - 0.5) * (veta ? 0.35 : 1.1), (azar() - 0.5) * 1.1);
    v.setComponent(eje, 1);
    v.normalize();
    const c = new Vector3(...[0, 1, 2].map((i) => m.min[i] + (m.max[i] - m.min[i]) * (0.5 + (azar() - 0.5) * 0.3)));
    const p = k.corta(m, v, v.dot(c), tapas);
    if (!p) continue;
    montones.splice(montones.indexOf(m), 1, k.monton(p[0], m.arriba), k.monton(p[1], m.arriba));
  }
  return montones.map((m) => k.suelta(m, tapas));
}

/**
 * La misma forma con lo de adentro más claro, más oscuro o de otro tono: comparte los puntos y solo cambia el color. Trae dos grupos,
 * lo de afuera (0) y lo de adentro (1), por si cada uno lleva su material.
 */
export function tine({ geo, tapas }: Pedazo, adentro: readonly [number, number, number]): BufferGeometry {
  const g = new BufferGeometry(), de = geo.getAttribute("color").array as Float32Array, col = new Float32Array(de);
  for (let i = tapas * 3; i < col.length; i++) col[i] *= adentro[i % 3];
  for (const x of ["position", "normal", "uv"]) g.setAttribute(x, geo.getAttribute(x));
  g.setAttribute("color", new BufferAttribute(col, 3));
  g.boundingSphere = geo.boundingSphere;
  const k = col.length / 3;
  if (tapas) g.addGroup(0, tapas, 0);
  if (tapas < k) g.addGroup(tapas, k - tapas, 1);
  return g;
}
