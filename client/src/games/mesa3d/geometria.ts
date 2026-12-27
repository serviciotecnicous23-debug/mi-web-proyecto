/** Las formas de las mesas 3D: torneadas, labradas en ocho caras, losas con canto y las fotos repartidas por la superficie. */
import { BufferAttribute, BufferGeometry, Color, ExtrudeGeometry, LatheGeometry, Path, Shape, ShapeGeometry, SphereGeometry, Vector2 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Perfil = [number, number][];
const suelta = (g: BufferGeometry) => (g.index ? g.toNonIndexed() : g);

/** Junta varias formas en una (con su luz y su sombra propias; el color de cada punto oscurece los huecos). */
export function junta(...gs: BufferGeometry[]): BufferGeometry {
  const xs = gs.map((g0) => {
    const g = suelta(g0);
    if (!g.getAttribute("color")) g.setAttribute("color", new BufferAttribute(new Float32Array(g.getAttribute("position").count * 3).fill(1), 3));
    for (const n of Object.keys(g.attributes)) if (!["position", "normal", "uv", "color"].includes(n)) g.deleteAttribute(n);
    if (!g.getAttribute("uv")) g.setAttribute("uv", new BufferAttribute(new Float32Array(g.getAttribute("position").count * 2), 2));
    g.morphAttributes = {};
    g.clearGroups();
    return g;
  });
  return mergeGeometries(xs)!;
}
export const mueve = (g: BufferGeometry, x: number, y: number, z: number) => g.translate(x, y, z);
/** Oscurece una forma entera (los huecos y las ranuras). */
export function oscurece(g0: BufferGeometry, k: number) {
  const g = suelta(g0);
  g.setAttribute("color", new BufferAttribute(new Float32Array(g.getAttribute("position").count * 3).fill(k), 3));
  return g;
}

/** Pinta una forma entera de un color (para juntar en una sola pieza partes de colores distintos). */
export function pinta(g0: BufferGeometry, tinte: string) {
  const g = oscurece(g0, 1), c = new Color(tinte), a = g.getAttribute("color");
  for (let i = 0; i < a.count; i++) a.setXYZ(i, c.r, c.g, c.b);
  return g;
}

/** Una pieza de torno. `lados` 8 sale labrada en caras planas (con una cara al frente); 40 o más, redonda. */
export function torno(p: Perfil, lados = 44, desde = 0, cuanto = Math.PI * 2): BufferGeometry {
  const g = new LatheGeometry(p.map(([r, y]) => new Vector2(Math.max(r, 0), y)), lados, desde, cuanto);
  if (lados > 16) return suelta(g);
  if (cuanto > 6) g.rotateY(Math.PI / lados);
  const f = suelta(g);
  f.computeVertexNormals();
  return f;
}
export const bola = (r: number, y: number, fino = 28) => mueve(new SphereGeometry(r, fino, Math.round(fino * 0.7)), 0, y, 0);

/** Un pedazo de anillo (las almenas de la torre): el perfil va cerrado y se tapan sus dos cantos. */
export function anillo(p: Perfil, fino: number, desde: number, cuanto: number): BufferGeometry {
  const cara = (an: number, alReves: boolean) => {
    const s = new ShapeGeometry(new Shape(p.map(([r, y]) => new Vector2(r, y))));
    s.rotateY(an - Math.PI / 2);
    if (alReves) {
      const g = suelta(s), a = g.getAttribute("position").array as Float32Array;
      for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) [a[i + 3 + k], a[i + 6 + k]] = [a[i + 6 + k], a[i + 3 + k]];
      g.computeVertexNormals();
      return g;
    }
    return s;
  };
  const cuerpo = suelta(new LatheGeometry([...p, p[0]].map(([r, y]) => new Vector2(r, y)), fino, desde, cuanto));
  cuerpo.computeVertexNormals();
  return junta(cuerpo, cara(desde, true), cara(desde + cuanto, false));
}

/**
 * El fuste de ocho caras con un panel hundido en cada una, como las piezas de «Arquitectura». El radio es hasta el medio de
 * la cara; `panel` dice entre qué alturas va el hundido.
 */
export function fuste(p: Perfil, panel: [number, number], { lados = 8, ancho = 0.56, hondo = 0.028, cada = 1 } = {}): BufferGeometry {
  const pos: number[] = [], col: number[] = [];
  const tan = Math.tan(Math.PI / lados);
  const tri = (a: number[], b: number[], c: number[], k: number) => (pos.push(...a, ...b, ...c), col.push(...Array(9).fill(k)));
  const cuadro = (a: number[], b: number[], c: number[], d: number[], k = 1) => (tri(a, b, c, k), tri(a, c, d, k));
  // el perfil se corta donde empieza y termina el panel
  const en = (y: number) => {
    const i = Math.max(1, p.findIndex((q) => q[1] >= y));
    const [r0, y0] = p[i - 1], [r1, y1] = p[i];
    return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0 || 1);
  };
  const cortes = [...p.map((q) => q[1]), ...panel].sort((a, b) => a - b).filter((y, i, l) => !i || y - l[i - 1] > 1e-4);
  for (let l = 0; l < lados; l++) {
    const an = (l / lados) * Math.PI * 2;
    const cx = Math.sin(an), cz = Math.cos(an);
    const P = (u: number, r: number, y: number, h = 0) => [cx * (r - h) + cz * u * r * tan, y, cz * (r - h) - cx * u * r * tan];
    const con = l % cada === 0;
    for (let i = 1; i < cortes.length; i++) {
      const y0 = cortes[i - 1], y1 = cortes[i], r0 = en(y0), r1 = en(y1);
      const dentro = con && y0 >= panel[0] - 1e-4 && y1 <= panel[1] + 1e-4;
      if (!dentro) {
        cuadro(P(-1, r0, y0), P(1, r0, y0), P(1, r1, y1), P(-1, r1, y1));
        continue;
      }
      const a = ancho, h = hondo;
      cuadro(P(-1, r0, y0), P(-a, r0, y0), P(-a, r1, y1), P(-1, r1, y1));
      cuadro(P(a, r0, y0), P(1, r0, y0), P(1, r1, y1), P(a, r1, y1));
      cuadro(P(-a, r0, y0, h), P(a, r0, y0, h), P(a, r1, y1, h), P(-a, r1, y1, h), 0.66);
      cuadro(P(-a, r0, y0), P(-a, r0, y0, h), P(-a, r1, y1, h), P(-a, r1, y1), 0.8);
      cuadro(P(a, r0, y0, h), P(a, r0, y0), P(a, r1, y1), P(a, r1, y1, h), 0.8);
      if (Math.abs(y0 - panel[0]) < 1e-4) cuadro(P(-a, r0, y0, h), P(-a, r0, y0), P(a, r0, y0), P(a, r0, y0, h), 0.9);
      if (Math.abs(y1 - panel[1]) < 1e-4) cuadro(P(-a, r1, y1), P(-a, r1, y1, h), P(a, r1, y1, h), P(a, r1, y1), 0.55);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.computeVertexNormals();
  return g;
}

/** Una losa con las esquinas redondas y el canto rebajado: `w` × `d`, con su cara de arriba en `y`. */
export function losa(w: number, d: number, alto: number, { esquina = 0.12, canto = 0.05, y = 0, fino = 4 } = {}): BufferGeometry {
  const s = marcoRedondo(w - 2 * canto, d - 2 * canto, Math.max(0.001, esquina - canto));
  const g = new ExtrudeGeometry(s, { depth: Math.max(0.001, alto - 2 * canto), bevelEnabled: canto > 0, bevelThickness: canto, bevelSize: canto, bevelSegments: fino, curveSegments: 10 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y - alto + canto, 0);
  return g;
}
export function marcoRedondo(w: number, d: number, r: number, s: Shape | null = null): Shape {
  const f = s ?? new Shape();
  const x = w / 2, z = d / 2;
  f.moveTo(-x + r, -z);
  f.lineTo(x - r, -z);
  f.absarc(x - r, -z + r, r, -Math.PI / 2, 0, false);
  f.lineTo(x, z - r);
  f.absarc(x - r, z - r, r, 0, Math.PI / 2, false);
  f.lineTo(-x + r, z);
  f.absarc(-x + r, z - r, r, Math.PI / 2, Math.PI, false);
  f.lineTo(-x, -z + r);
  f.absarc(-x + r, -z + r, r, Math.PI, Math.PI * 1.5, false);
  return f;
}
/** Un marco: la losa de afuera con el hueco de adentro. */
export function marco(w: number, d: number, hueco: [number, number], alto: number, { esquina = 0.2, canto = 0.06, y = 0 } = {}): BufferGeometry {
  const s = marcoRedondo(w - 2 * canto, d - 2 * canto, esquina);
  s.holes.push(marcoRedondo(hueco[0] + 2 * canto, hueco[1] + 2 * canto, 0.02));
  const g = new ExtrudeGeometry(s, { depth: alto - 2 * canto, bevelEnabled: true, bevelThickness: canto, bevelSize: canto, bevelSegments: 4, curveSegments: 12 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y - alto + canto, 0);
  return g;
}

export type Borde = [number, number][];
/** El contorno de un hueco: con `n` 2 es un óvalo; con 4 o más, casi un rectángulo de esquinas redondas. */
export const contorno = (a: number, b: number, n = 2, lados = 56): Borde =>
  Array.from({ length: lados }, (_, i) => {
    const t = (i / lados) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    return [a * Math.sign(c) * Math.abs(c) ** (2 / n), b * Math.sign(s) * Math.abs(s) ** (2 / n)];
  });
/** Una tabla gruesa con huecos de canto redondo (dentro de cada hueco va su `cuenco`). */
export function tabla(w: number, d: number, alto: number, huecos: { x: number; z: number; borde: Borde }[], { esquina = 0.3, canto = 0.07, y = 0 } = {}): BufferGeometry {
  const s = marcoRedondo(w - 2 * canto, d - 2 * canto, Math.max(0.01, esquina - canto));
  for (const h of huecos) s.holes.push(new Path().setFromPoints(h.borde.map(([x, z]) => new Vector2(h.x + x, -(h.z + z)))));
  const g = new ExtrudeGeometry(s, { depth: alto - 2 * canto, bevelEnabled: true, bevelThickness: canto, bevelSize: canto, bevelSegments: 5, curveSegments: 22 });
  g.rotateX(-Math.PI / 2);
  g.translate(0, y - alto + canto, 0);
  return g;
}
/** Un hueco labrado: el contorno se achica hacia el fondo según el perfil ([tamaño, altura], de la orilla al centro). */
export function cuenco(borde: Borde, perfil: Perfil, fondo = 0.42): BufferGeometry {
  const n = borde.length, pos: number[] = [], col: number[] = [], idx: number[] = [], hondo = Math.min(...perfil.map(([, y]) => y));
  for (const [s, y] of perfil)
    for (const [x, z] of borde) {
      const k = 1 - (y / hondo) * (1 - fondo);
      pos.push(x * s, y, z * s);
      col.push(k, k, k);
    }
  for (let a = 0; a < perfil.length - 1; a++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, p = a * n;
      idx.push(p + i, p + n + i, p + j, p + j, p + n + i, p + n + j);
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return suelta(g);
}

/** Reparte la foto por la superficie según hacia dónde mira cada cara (`mide`: cuántas unidades cubre una foto). */
export function reparte(g0: BufferGeometry, mide: number, { dx = 0, dy = 0, veta = "x" as "x" | "z" | "y" } = {}): BufferGeometry {
  const g = suelta(g0);
  const p = g.getAttribute("position"), n = g.getAttribute("normal");
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    // las tres esquinas de una cara usan la misma dirección, para que la foto no se tuerza
    const nx = Math.abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2)), ny = Math.abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2)), nz = Math.abs(n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2));
    for (let k = i; k < i + 3; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k);
      let [u, v] = ny >= nx && ny >= nz ? [x, z] : nx >= nz ? [z, y] : [x, y];
      if ((veta === "z" && ny >= nx && ny >= nz) || (veta === "y" && !(ny >= nx && ny >= nz))) [u, v] = [v, u];
      uv[k * 2] = u / mide + dx;
      uv[k * 2 + 1] = v / mide + dy;
    }
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  return g;
}
