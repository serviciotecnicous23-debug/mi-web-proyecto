/**
 * Las piezas del pool (docs/pool.md): las bolas con su número, el taco, la mesa con sus bandas y troneras (sale de las mismas medidas
 * de `shared/mesa/pool-fisica.ts`, así lo que se ve es donde rebota) y el salón alrededor.
 */
import {
  BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, Path, PlaneGeometry, RepeatWrapping, RingGeometry, SRGBColorSpace, Shape, ShapeGeometry, ShapeUtils, SphereGeometry, Vector2, Vector3, type Material, type Texture,
} from "three";
import { ANCHO, LARGO, PUNTAS, R, TRAMOS, TRONERAS } from "@shared/mesa/pool-fisica";
import { LINEA, UNO, type Pano } from "@shared/mesa/pool-reglas";
import { junta, losa, mueve, reparte } from "./geometria";
import type { Materiales } from "./materiales";

/** Un metro de la mesa son cinco unidades de la escena. */
export const E = 5;
/** Del paño a la escena: `x` a lo largo, `y` a lo ancho, `alto` sobre el paño (metros). */
export const aqui = (x: number, y: number, alto = 0) => new Vector3(x * E, alto * E, -y * E);

/** Lo que mide la banda de goma y la madera, desde la nariz hacia afuera. */
export const BANDA = 0.05;
export const ORILLA = 0.152;
const ALTO_MADERA = 0.046;

/** El tinte de cada paño. */
export const PANOS: Record<Pano, string> = { verde: "#157a48", azul: "#1a62a4", vino: "#8c2233" };

// ---------------------------------------------------------------- las bolas
/** El color de cada número (del 9 al 15, los mismos en raya). */
export const COLOR_BOLA = ["#f5efdf", "#f4b50f", "#1d4fb4", "#d5262c", "#5f2d8c", "#f2701d", "#12814a", "#86202a", "#161616"];
export const colorDeBola = (n: number) => COLOR_BOLA[n > 8 ? n - 8 : n];

function pinta(n: number): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const k = c.getContext("2d")!, marfil = "#f7f1e2";
  k.fillStyle = n === 0 || n > 8 ? marfil : colorDeBola(n);
  k.fillRect(0, 0, 512, 256);
  if (n === 0) {
    // la blanca lleva seis puntos: así se ve cómo gira
    k.fillStyle = "#c8322b";
    for (const [u, v] of [[64, 128], [192, 128], [320, 128], [448, 128]]) {
      k.beginPath();
      k.arc(u, v, 9, 0, 7);
      k.fill();
    }
    for (const v of [0, 256]) k.fillRect(0, v ? 247 : 0, 512, 9);
  } else {
    if (n > 8) {
      k.fillStyle = colorDeBola(n);
      k.fillRect(0, 128 - 50, 512, 100);
    }
    for (const u of [128, 384]) {
      k.fillStyle = marfil;
      k.beginPath();
      k.arc(u, 128, 37, 0, 7);
      k.fill();
      k.fillStyle = "#15120f";
      k.font = `800 ${n > 9 ? 42 : 50}px Archivo, Arial, sans-serif`;
      k.textAlign = "center";
      k.textBaseline = "middle";
      k.fillText(String(n), u, 131);
      if (n === 6 || n === 9) k.fillRect(u - 13, 152, 26, 4);
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const ESFERA = () => new SphereGeometry(R * E, 36, 24);
export function hazBola(n: number, forma: BufferGeometry = ESFERA()): Mesh<BufferGeometry, MeshPhysicalMaterial> {
  const m = new Mesh(forma, new MeshPhysicalMaterial({ map: pinta(n), roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.25 }));
  m.castShadow = true;
  return m;
}

// ---------------------------------------------------------------- el taco
export const LARGO_TACO = 1.45;
/** El taco acostado: la punta en el origen y el resto hacia −X. `tinte` es el color de quien lo lleva. */
export function hazTaco(tinte: string): Group {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 1024;
  const k = c.getContext("2d")!, L = LARGO_TACO;
  // de la punta (arriba) a la culata (abajo)
  const y = (m: number) => (m / L) * 1024;
  const franja = (a: number, b: number, color: string) => ((k.fillStyle = color), k.fillRect(0, y(a), 256, y(b) - y(a) + 1));
  franja(0, 0.006, "#3f7fae");
  franja(0.006, 0.012, "#7a5434");
  franja(0.012, 0.036, "#f6f1e4");
  const g = k.createLinearGradient(0, y(0.036), 0, y(0.74));
  g.addColorStop(0, "#f0d5a4");
  g.addColorStop(1, "#dcb47a");
  k.fillStyle = g;
  k.fillRect(0, y(0.036), 256, y(0.74) - y(0.036));
  k.globalAlpha = 0.13;
  k.strokeStyle = "#8a5a28";
  for (let i = 0; i < 26; i++) {
    const u = (i * 83) % 256;
    k.beginPath();
    k.moveTo(u, y(0.04));
    k.bezierCurveTo(u + 7, y(0.25), u - 8, y(0.5), u + 3, y(0.74));
    k.stroke();
  }
  k.globalAlpha = 1;
  franja(0.74, 0.752, "#c9a256");
  franja(0.752, 0.764, "#1a1411");
  franja(0.764, 1.0, "#3a2013");
  // las puntas de marquetería
  for (let i = 0; i < 4; i++) {
    const u = 32 + i * 64;
    for (const [an, sube, color] of [[31, 0.79, tinte], [20, 0.83, "#e9d2a0"], [12, 0.865, "#241309"]] as [number, number, string][]) {
      k.fillStyle = color;
      k.beginPath();
      k.moveTo(u, y(sube));
      k.lineTo(u + an, y(1));
      k.lineTo(u - an, y(1));
      k.fill();
    }
  }
  franja(1.0, 1.008, "#c9a256");
  franja(1.008, 1.25, "#15110f");
  k.globalAlpha = 0.35;
  for (let m = 1.01; m < 1.25; m += 0.0035) franja(m, m + 0.0012, "#8d8177");
  k.globalAlpha = 1;
  franja(1.25, 1.258, "#c9a256");
  franja(1.258, 1.4, tinte);
  franja(1.4, 1.408, "#c9a256");
  franja(1.408, L, "#15110f");
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  const grueso = (m: number) => (m < 0.3 ? 0.0064 : 0.0064 + ((m - 0.3) / (L - 0.3)) * 0.0084);
  const perfil = [new Vector2(0, 0), new Vector2(0.0042, 0.0006), new Vector2(0.0062, 0.003)];
  for (let i = 0; i <= 14; i++) {
    const m = 0.012 + (i / 14) * (L - 0.02);
    perfil.push(new Vector2(grueso(m), m));
  }
  perfil.push(new Vector2(0.012, L), new Vector2(0, L));
  const f = new LatheGeometry(perfil.map((p) => p.multiplyScalar(E)), 20);
  // la foto va por lo que mide de largo, no por cuántos puntos tiene el torno
  const p = f.getAttribute("position"), uv = f.getAttribute("uv") as BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, uv.getX(i), 1 - p.getY(i) / (L * E));
  f.rotateZ(Math.PI / 2);
  const m = new Mesh(f, new MeshPhysicalMaterial({ map: t, roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.12 }));
  m.castShadow = true;
  const g2 = new Group();
  g2.add(m);
  return g2;
}

// ---------------------------------------------------------------- el paño y las bandas
/** El tejido fino del paño, en gris: el color se lo da el material. */
function tejido(): CanvasTexture {
  const L = 256, c = document.createElement("canvas");
  c.width = c.height = L;
  const k = c.getContext("2d")!, im = k.createImageData(L, L);
  let n = 11;
  const azar = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < L * L; i++) {
    const x = i % L, y = (i / L) | 0, v = 214 + ((x + y) % 3 === 0 ? 9 : 0) + azar() * 30 - (azar() < 0.012 ? 24 : 0);
    im.data.set([v, v, v, 255], i * 4);
  }
  k.putImageData(im, 0, 0);
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Una banda de goma forrada: la nariz redonda, la cara metida hacia abajo y las bocas de sus troneras. */
function banda(i: number): BufferGeometry {
  const A = TRAMOS[i * 3], B = TRAMOS[i * 3 + 1], N = TRAMOS[i * 3 + 2], pa = PUNTAS[i * 2], pb = PUNTAS[i * 2 + 1];
  // cada punto del borde dice dónde queda al meterse `d` hacia la goma
  type Borde = (d: number) => [number, number];
  // las puntas de las bocas: siempre en la línea de atrás
  const fuera = (t: (typeof TRAMOS)[number]): Borde => {
    const l = Math.sqrt((t.x2 - t.x1) ** 2 + (t.y2 - t.y1) ** 2), ux = (t.x2 - t.x1) / l, uy = (t.y2 - t.y1) / l, sube = -(ux * N.nx + uy * N.ny);
    const ya = -((t.x1 - N.x1) * N.nx + (t.y1 - N.y1) * N.ny), k = (BANDA + 0.004 - ya) / sube, cae = (t.nx * N.nx + t.ny * N.ny) / sube;
    return (d) => [t.x1 + ux * (k - d * cae) - t.nx * d, t.y1 + uy * (k - d * cae) - t.ny * d];
  };
  // la punta redonda: más adentro que su radio ya es una esquina
  const curva = (c: { x: number; y: number; r: number }, n1: number[], n2: number[]): Borde[] => {
    const sx = n1[0] + n2[0], sy = n1[1] + n2[1], q = 2 / (sx * sx + sy * sy);
    return Array.from({ length: 7 }, (_, j) => {
      const k = j / 6, x = n1[0] + (n2[0] - n1[0]) * k, y = n1[1] + (n2[1] - n1[1]) * k, l = Math.sqrt(x * x + y * y);
      return (d) => (d <= c.r ? [c.x + (x / l) * (c.r - d), c.y + (y / l) * (c.r - d)] : [c.x - sx * q * (d - c.r), c.y - sy * q * (d - c.r)]);
    });
  };
  const borde: Borde[] = [fuera(A), ...curva(pa, [A.nx, A.ny], [N.nx, N.ny]), ...curva(pb, [N.nx, N.ny], [B.nx, B.ny]), fuera(B)];
  // de arriba abajo: cuánto se mete y a qué altura
  const perfil = [[0.012, 0.0415], [0.0055, 0.0407], [0.0016, 0.0385], [0, 0.0355], [0.0012, 0.0325], [0.006, 0.027], [0.016, 0.0]];
  const pos: number[] = [], idx: number[] = [], m = borde.length;
  for (const [mete, alto] of perfil) for (const p of borde) pos.push(p(mete)[0] * E, alto * E, -p(mete)[1] * E);
  for (let r = 0; r < perfil.length - 1; r++)
    for (let j = 0; j < m - 1; j++) {
      const p = r * m + j;
      idx.push(p, p + 1, p + m, p + 1, p + m + 1, p + m);
    }
  const cara = new BufferGeometry();
  cara.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  cara.setIndex(idx);
  // la tapa: de la orilla de arriba hasta la madera
  const orilla = borde.map((p) => new Vector2(...p(perfil[0][0]))).filter((p, i, l) => !i || p.distanceTo(l[i - 1]) > 1e-5), tapa = new BufferGeometry(), tp: number[] = [];
  for (const t of ShapeUtils.triangulateShape(orilla, [])) for (const j of t) tp.push(orilla[j].x * E, perfil[0][1] * E, -orilla[j].y * E);
  tapa.setAttribute("position", new BufferAttribute(new Float32Array(tp), 3));
  for (const g of [cara, tapa]) {
    derecho(g, g === tapa ? [0, 1, 0] : [N.nx, 0.2, -N.ny]);
    g.computeVertexNormals();
  }
  return reparte(junta(cara, tapa), 0.9);
}
/** Si las caras quedaron mirando al revés, las voltea. */
function derecho(g: BufferGeometry, hacia: number[]) {
  const p = g.getAttribute("position"), ix = g.index, n = ix ? ix.count : p.count, v = (i: number) => new Vector3().fromBufferAttribute(p, ix ? ix.getX(i) : i);
  const s = new Vector3();
  for (let i = 0; i < n; i += 3) {
    const a = v(i), b = v(i + 1), c = v(i + 2);
    s.add(b.sub(a).cross(c.sub(a)));
  }
  if (s.dot(new Vector3(...hacia)) >= 0) return;
  for (let i = 0; i < n; i += 3) {
    if (ix) {
      const t = ix.getX(i + 1);
      ix.setX(i + 1, ix.getX(i + 2));
      ix.setX(i + 2, t);
    } else {
      const b = v(i + 1), c = v(i + 2);
      p.setXYZ(i + 1, c.x, c.y, c.z);
      p.setXYZ(i + 2, b.x, b.y, b.z);
    }
  }
}

const arco = (cx: number, cy: number, r: number, a: number, b: number, n = 14) => Array.from({ length: n + 1 }, (_, i) => new Vector2(cx + Math.cos(((a + ((b - a) * i) / n) * Math.PI) / 180) * r, cy + Math.sin(((a + ((b - a) * i) / n) * Math.PI) / 180) * r));

/** Los cuatro largueros de madera, con el mordisco de cada tronera y las esquinas redondas. */
function largueros(): { largos: BufferGeometry; cortos: BufferGeometry } {
  const T = TRONERAS[2], Tm = TRONERAS[5], r = T.r + 0.004, yi = ANCHO + BANDA, xi = LARGO + BANDA, xo = LARGO + ORILLA, yo = ANCHO + ORILLA, ro = 0.085;
  const cruza = (Math.asin((yi - T.y) / r) * 180) / Math.PI, medio = (Math.asin((yi - Tm.y) / r) * 180) / Math.PI;
  const haz = (ps: Vector2[]) => {
    const g = new ExtrudeGeometry(new Shape(ps), { depth: 0.088 * E, bevelEnabled: true, bevelThickness: 0.006 * E, bevelSize: 0.006 * E, bevelOffset: -0.006 * E, bevelSegments: 4, curveSegments: 6 });
    g.rotateX(-Math.PI / 2);
    return g.translate(0, (ALTO_MADERA - 0.094) * E, 0);
  };
  const x5 = (v: Vector2[]) => v.map((p) => p.multiplyScalar(E));
  const largo = () => x5([
    ...arco(-T.x, T.y, r, 135, cruza), ...arco(0, Tm.y, r, 180 - medio, medio), ...arco(T.x, T.y, r, 180 - cruza, 45),
    ...arco(xo - ro, yo - ro, ro, 45, 90, 7), ...arco(-xo + ro, yo - ro, ro, 90, 135, 7),
  ]);
  const corto = () => x5([...arco(T.x, T.y, r, 45, cruza - 90), ...arco(T.x, -T.y, r, 90 - cruza, -45), ...arco(xo - ro, -yo + ro, ro, -45, 0, 7), ...arco(xo - ro, yo - ro, ro, 0, 45, 7)]);
  const voltea = (g: BufferGeometry) => g.rotateY(Math.PI);
  void xi;
  return {
    largos: reparte(junta(haz(largo()), voltea(haz(largo()))), 4.6, { veta: "x" }),
    cortos: reparte(junta(haz(corto()), voltea(haz(corto()))), 4.6, { veta: "z", dx: 0.37 }),
  };
}

/** Una llama discreta en el centro del paño (el emblema del ministerio). */
function llama(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const k = c.getContext("2d")!;
  const gota = (x: number, y: number, a: number, h: number, ladeo: number) => {
    k.beginPath();
    k.moveTo(x + ladeo, y - h);
    k.bezierCurveTo(x + ladeo * 0.2 - a * 0.1, y - h * 0.62, x - a * 1.25, y - h * 0.5, x - a, y - h * 0.16);
    k.bezierCurveTo(x - a * 0.72, y + h * 0.14, x + a * 0.72, y + h * 0.14, x + a, y - h * 0.16);
    k.bezierCurveTo(x + a * 1.2, y - h * 0.46, x + ladeo + a * 0.42, y - h * 0.62, x + ladeo, y - h);
    k.fill();
  };
  k.fillStyle = "#fff";
  gota(128, 206, 58, 176, 14);
  k.globalCompositeOperation = "destination-out";
  gota(124, 208, 31, 104, -9);
  k.globalCompositeOperation = "source-over";
  gota(126, 208, 15, 56, 5);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export type Mueble = { grupo: Group; pano: MeshStandardMaterial; bandas: MeshStandardMaterial; emblema: Mesh; /** El aro de cada tronera, para señalarla. */ aros: Mesh<BufferGeometry, MeshBasicMaterial>[]; suelta: () => void };

/** La mesa entera. */
export function hazMesa(M: Materiales): Mueble {
  const g = new Group(), propios: (Texture | Material)[] = [], tela = tejido();
  const pon = (f: BufferGeometry, m: Material, { da = true, recibe = true } = {}) => {
    const x = new Mesh(f, m);
    x.castShadow = da;
    x.receiveShadow = recibe;
    g.add(x);
    return x;
  };
  // ------------- el paño, con sus seis huecos
  const pano = new MeshStandardMaterial({ map: tela, bumpMap: tela, bumpScale: 0.35, roughness: 0.94 }), bandas = new MeshStandardMaterial({ map: tela, bumpMap: tela, bumpScale: 0.35, roughness: 0.9 });
  propios.push(tela, pano, bandas);
  // (las esquinas, redondas como la madera: así no asoman por fuera)
  const px = LARGO + 0.06, py = ANCHO + 0.06, s = new Shape([[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([a, b, g]) => arco(a * px, b * py, 0.075, g, g + 90, 8)).map((p) => p.multiplyScalar(E)));
  for (const t of TRONERAS) s.holes.push(new Path().absarc(t.x * E, t.y * E, t.r * E, 0, Math.PI * 2, true));
  const cama = new ShapeGeometry(s, 40);
  cama.rotateX(-Math.PI / 2);
  pon(reparte(cama, 0.9), pano, { da: false });
  for (let i = 0; i < 6; i++) pon(banda(i), bandas);
  // ------------- la madera
  const madera = M.de("nogal", { tinte: "#d8a583", pulido: 0.5, relieve: 0.25, barniz: 0.35 }), l = largueros();
  pon(l.largos, madera);
  pon(l.cortos, madera);
  const oscura = M.de("nogal", { tinte: "#8a6450", pulido: 0.5, relieve: 0.3, barniz: 0.35 });
  const w = (LARGO + ORILLA - 0.02) * 2 * E, d = (ANCHO + ORILLA - 0.02) * 2 * E;
  pon(reparte(losa(w, d, 0.15 * E, { esquina: 0.35, canto: 0.05, y: -0.05 * E }), 4.6), oscura);
  const pata = () => losa(0.17 * E, 0.17 * E, 0.62 * E, { esquina: 0.14, canto: 0.05, y: -0.19 * E });
  pon(reparte(junta(...[-1, 1].flatMap((a) => [-1, 1].map((b) => mueve(pata(), a * (w / 2 - 0.62), 0, b * (d / 2 - 0.62))))), 4, { veta: "y" }), oscura);
  // ------------- las troneras: el cuero, el hueco y su sombra
  const cuero = M.liso("#1d1613", { pulido: 0.45 }), hondo = new MeshStandardMaterial({ color: "#0c0908", roughness: 1, side: BackSide }), nada = new MeshBasicMaterial({ color: "#050403" });
  propios.push(hondo, nada);
  const P = ([[0.0565, -0.02], [0.0572, 0.02], [0.0585, 0.043], [0.0605, 0.0492], [0.0655, 0.0518], [0.0705, 0.0495], [0.0722, 0.045]] as const).map(([r, y]) => new Vector2(r * E, y * E));
  const collares: BufferGeometry[] = [], pozos: BufferGeometry[] = [], fondos: BufferGeometry[] = [];
  const aros: Mueble["aros"] = [];
  const oscuro = degradado();
  propios.push(oscuro);
  const borde = new MeshBasicMaterial({ map: oscuro, transparent: true, depthWrite: false, toneMapped: false });
  propios.push(borde);
  TRONERAS.forEach((t, i) => {
    const mitad = Math.atan2(-t.dx, t.dy), cuanto = ((i < 4 ? 214 : 211) * Math.PI) / 180;
    collares.push(mueve(new LatheGeometry(P, 34, mitad - cuanto / 2, cuanto), t.x * E, 0, -t.y * E));
    pozos.push(mueve(new CylinderGeometry(t.r * E, t.r * 0.9 * E, 0.17 * E, 34, 1, true), t.x * E, -0.085 * E, -t.y * E));
    fondos.push(mueve(new CircleGeometry(t.r * E, 28).rotateX(-Math.PI / 2), t.x * E, -0.0475 * E, -t.y * E));
    const sombra = new Mesh(new RingGeometry(t.r * E, (t.r + 0.022) * E, 40, 1), borde);
    const uv = sombra.geometry.getAttribute("uv") as BufferAttribute, q = sombra.geometry.getAttribute("position");
    for (let j = 0; j < q.count; j++) uv.setXY(j, (Math.hypot(q.getX(j), q.getY(j)) / E - t.r) / 0.022, 0.5);
    sombra.rotation.x = -Math.PI / 2;
    sombra.position.copy(aqui(t.x, t.y, 0.0006));
    g.add(sombra);
    const aro = new Mesh(new RingGeometry(0.046 * E, 0.0575 * E, 44), new MeshBasicMaterial({ color: "#ffe2a0", transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    aro.rotation.x = -Math.PI / 2;
    aro.position.copy(aqui(t.x, t.y, 0.053));
    aro.renderOrder = 6;
    aro.visible = false;
    g.add(aro);
    aros.push(aro);
    propios.push(aro.material);
  });
  const collar = pon(junta(...collares), cuero);
  (collar.material as Material).side = DoubleSide;
  pon(junta(...pozos), hondo, { da: false });
  pon(junta(...fondos), nada, { da: false, recibe: false });
  // ------------- las miras de nácar en la madera
  const nacar = M.liso("#f4ecd9", { pulido: 0.85, barniz: 1 }), medio = BANDA + (ORILLA - BANDA) * 0.5, miras: BufferGeometry[] = [];
  const mira = (x: number, y: number) => miras.push(mueve(new CircleGeometry(0.0062 * E, 4).scale(1, 1.75, 1).rotateX(-Math.PI / 2), x * E, (ALTO_MADERA + 0.0004) * E, -y * E));
  for (const a of [-1, 1]) {
    for (const k of [1, 2, 3]) for (const b of [-1, 1]) mira((b * LARGO * k) / 4, a * (ANCHO + medio));
    for (const b of [-0.5, 0, 0.5]) mira(a * (LARGO + medio), b * ANCHO);
  }
  pon(junta(...miras), nacar, { da: false });
  // ------------- la luz de la lámpara: más viva en el centro, y la sombra al pie de las bandas
  const luz = sombreado(), penumbra = new MeshBasicMaterial({ map: luz, transparent: true, depthWrite: false, toneMapped: false });
  propios.push(luz, penumbra);
  const sombras = new Mesh(new PlaneGeometry((LARGO + SOMBRA) * 2 * E, (ANCHO + SOMBRA) * 2 * E).rotateX(-Math.PI / 2), penumbra);
  sombras.position.copy(aqui(0, 0, 0.0003));
  sombras.renderOrder = 1;
  g.add(sombras);
  // ------------- lo pintado en el paño: la línea del saque, el punto y el emblema
  const tiza = new MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.2, depthWrite: false });
  propios.push(tiza);
  const raya = new Mesh(new PlaneGeometry(0.0035 * E, ANCHO * 2 * E).rotateX(-Math.PI / 2), tiza);
  raya.position.copy(aqui(LINEA / UNO, 0, 0.0005));
  const punto = new Mesh(new CircleGeometry(0.0075 * E, 20).rotateX(-Math.PI / 2), tiza);
  punto.position.copy(aqui(-LINEA / UNO, 0, 0.0005));
  const fuego = llama(), suyo = new MeshBasicMaterial({ map: fuego, color: "#ffffff", transparent: true, opacity: 0.085, depthWrite: false });
  propios.push(fuego, suyo);
  const emblema = new Mesh(new PlaneGeometry(0.34 * E, 0.34 * E), suyo);
  emblema.position.copy(aqui(0, 0, 0.0004));
  emblema.rotation.set(-Math.PI / 2, 0, 0);
  g.add(raya, punto, emblema);
  return { grupo: g, pano, bandas, emblema, aros, suelta: () => propios.forEach((x) => x.dispose()) };
}
const SOMBRA = 0.05;
function sombreado(): CanvasTexture {
  const c = document.createElement("canvas"), W = 1024, H = Math.round((W * (ANCHO + SOMBRA)) / (LARGO + SOMBRA)), m = W / (2 * (LARGO + SOMBRA));
  c.width = W;
  c.height = H;
  const k = c.getContext("2d")!, g = k.createRadialGradient(0, 0, 0.2, 0, 0, 1);
  k.save();
  k.translate(W / 2, H / 2);
  k.scale(W * 0.6, H * 0.72);
  g.addColorStop(0, "rgba(6,14,10,0)");
  g.addColorStop(0.55, "rgba(6,14,10,.1)");
  g.addColorStop(1, "rgba(6,14,10,.46)");
  k.fillStyle = g;
  k.fillRect(-2, -2, 4, 4);
  k.restore();
  k.shadowColor = "rgba(0,0,0,.75)";
  k.shadowBlur = 0.03 * m;
  k.fillStyle = "#000";
  for (let i = 0; i < 6; i++) {
    const A = TRAMOS[i * 3], B = TRAMOS[i * 3 + 1], N = TRAMOS[i * 3 + 2];
    k.beginPath();
    for (const [x, y] of [[N.x1, N.y1], [N.x2, N.y2], [B.x1, B.y1], [B.x2, B.y2], [A.x2, A.y2], [A.x1, A.y1]]) k.lineTo((x + LARGO + SOMBRA) * m, (ANCHO + SOMBRA - y) * m);
    k.fill();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** Negro junto al hueco y nada más afuera: el paño que se dobla hacia la tronera. */
function degradado(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 2;
  const k = c.getContext("2d")!, g = k.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, "rgba(0,0,0,.72)");
  g.addColorStop(0.3, "rgba(0,0,0,.3)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  k.fillStyle = g;
  k.fillRect(0, 0, 64, 2);
  return new CanvasTexture(c);
}

// ---------------------------------------------------------------- el salón
/** El piso de madera y las paredes con sus ventanas al atardecer (se ven al mirar desde el taco). */
export function hazSalon(M: Materiales): { grupo: Group; suelta: () => void } {
  const g = new Group(), L = 17, piso = new Mesh(reparte(new BoxGeometry(L * 2, 0.2, L * 2), 5.2), M.de("nogal", { tinte: "#6d5142", pulido: 0.34, relieve: 0.3 }));
  piso.position.y = -0.81 * E - 0.1;
  piso.receiveShadow = true;
  g.add(piso);
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const k = c.getContext("2d")!;
  // pintado chico a propósito: se ve desenfocado, como queda el fondo cuando se mira la bola
  const pared = k.createLinearGradient(0, 0, 0, 192);
  pared.addColorStop(0, "#2a1f18");
  pared.addColorStop(0.55, "#4d392b");
  pared.addColorStop(1, "#3a2a20");
  k.fillStyle = pared;
  k.fillRect(0, 0, 512, 192);
  k.fillStyle = "#241711";
  k.fillRect(0, 138, 512, 54);
  k.fillStyle = "#6b4a33";
  k.fillRect(0, 135, 512, 4);
  for (let i = 0; i < 16; i++) (k.fillStyle = "#33221a"), k.fillRect(6 + i * 32, 147, 21, 36);
  for (const u of [64, 192, 320, 448]) {
    const luz = k.createRadialGradient(u, 82, 6, u, 82, 74);
    luz.addColorStop(0, "rgba(255,190,110,.5)");
    luz.addColorStop(1, "rgba(255,170,90,0)");
    k.fillStyle = luz;
    k.fillRect(u - 74, 8, 148, 148);
    const cielo = k.createLinearGradient(0, 40, 0, 124);
    cielo.addColorStop(0, "#f7c98a");
    cielo.addColorStop(0.6, "#f3a560");
    cielo.addColorStop(1, "#c96f3e");
    k.fillStyle = cielo;
    k.beginPath();
    k.moveTo(u - 21, 124);
    k.lineTo(u - 21, 62);
    k.arc(u, 62, 21, Math.PI, 0);
    k.lineTo(u + 21, 124);
    k.fill();
    k.fillStyle = "#3b271b";
    k.fillRect(u - 1.5, 41, 3, 84);
    k.fillRect(u - 21, 82, 42, 3);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  const m = new MeshBasicMaterial({ map: t, side: BackSide, color: new Color("#d9c9ba") });
  const alto = 17, caja = new Mesh(new CylinderGeometry(L * 1.3, L * 1.3, alto, 4, 1, true), m);
  const uv = caja.geometry.getAttribute("uv") as BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 4);
  t.wrapS = RepeatWrapping;
  caja.rotation.y = Math.PI / 4;
  caja.position.y = -0.81 * E + alto / 2;
  g.add(caja);
  return { grupo: g, suelta: () => (t.dispose(), m.dispose()) };
}
