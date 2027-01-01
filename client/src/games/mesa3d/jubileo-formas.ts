/** Las formas de la mesa de «Jubileo»: la ciudad con el templo, los árboles, las casas, las banderas, la jaula y las monedas. */
import { BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from "three";
import { junta, mueve, oscurece, pinta, torno } from "./geometria";

/** Una llama; con `grande`, la del altar: varias lenguas, de la roja de afuera a la clara de adentro. */
export function LLAMA(grande = false): BufferGeometry {
  const una = (r: number, h: number) => torno([[0.001, 0], [r * 0.72, h * 0.06], [r, h * 0.24], [r * 0.8, h * 0.46], [r * 0.34, h * 0.76], [0.001, h]], 14);
  if (!grande) return una(0.085, 0.34);
  const g = [pinta(una(0.07, 0.46), "#ffe98a")];
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.push(pinta(mueve(una(0.062, 0.3 + (i % 2) * 0.07), Math.cos(a) * 0.075, -0.01, Math.sin(a) * 0.075), i % 2 ? "#ff9a2e" : "#ff6a1f")); }
  return junta(...g);
}
export const COLORES_J = ["#e2a32b", "#2f7fd0", "#c8413b", "#3f9a5a", "#8a56b8", "#e07fa5"] as const;
const una = (haz: () => BufferGeometry) => { let g: BufferGeometry | null = null; return () => (g ??= haz()).clone(); };
const caja = (w: number, h: number, d: number, x: number, y: number, z: number, color: string) => pinta(mueve(new BoxGeometry(w, h, d), x, y + h / 2, z), color);
const BANDERAS = COLORES_J.map((color) => una(() => junta(pinta(mueve(new CylinderGeometry(0.016, 0.02, 0.62, 8), 0, 0.31, 0), "#6b4a2b"), pinta(mueve(new BoxGeometry(0.27, 0.19, 0.016), 0.145, 0.5, 0), color), pinta(mueve(new SphereGeometry(0.03, 10, 8), 0, 0.63, 0), "#e9b949"))));
export const BANDERA = (a: number) => BANDERAS[a % BANDERAS.length]();
const PIEDRAS = ["#f6e7c8", "#fff8e8", "#e8c795", "#f3d6a8"];
/** Una casa de piedra: la puerta, la ventana, el pretil de la azotea o su cúpula. */
function casa(w: number, h: number, color: string, cupula: boolean, puerta = true): BufferGeometry[] {
  const g = [caja(w, h, w, 0, 0, 0, color), caja(w * 1.08, h * 0.09, w * 1.08, 0, h * 0.96, 0, "#cdb387")];
  if (puerta) g.push(caja(w * 0.26, h * 0.5, 0.012, -w * 0.16, 0, w / 2, "#5a3a20"), caja(w * 0.2, h * 0.2, 0.012, w * 0.24, h * 0.52, w / 2, "#3a2a1c"));
  if (cupula) g.push(pinta(mueve(new SphereGeometry(w * 0.36, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0, h * 1.03, 0), "#f6ecd6"));
  return g;
}
/** Más altas y hondas que anchas: caben cuatro en un lugar y se ven de lejos. */
const UNA_CASA = [0, 1, 2, 3].map((i) => una(() => junta(...casa(0.19, 0.2 + (i % 2) * 0.04, PIEDRAS[i], i % 2 === 0)).scale(1.06, 1.45, 1.4)));
/** `n` casas en hilera, en un lugar que tiene `de` (desde la número `i0`). */
export const CASITAS = (n: number, de: number, i0 = 0) => junta(...Array.from({ length: n }, (_, k) => mueve(UNA_CASA[(k + i0) % 4](), (k + i0 - (de - 1) / 2) * 0.23 + 0.04, 0, 0.05)));
export const PALACIO = una(() => {
  const g = [caja(0.86, 0.07, 0.42, 0.02, 0, 0, "#d6bf92"), caja(0.66, 0.36, 0.3, 0.02, 0.07, -0.03, "#f2e6cb"), caja(0.78, 0.06, 0.4, 0.02, 0.43, 0, "#e9b949")];
  for (let i = 0; i < 5; i++) g.push(pinta(mueve(new CylinderGeometry(0.024, 0.028, 0.36, 10), -0.3 + i * 0.16, 0.25, 0.16), "#fffaf0"));
  g.push(pinta(mueve(new SphereGeometry(0.15, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0.02, 0.49, -0.02), "#f0c04a"), caja(0.12, 0.22, 0.014, 0.02, 0.07, 0.125, "#6b3a1c"));
  return junta(...g);
});
/** Jerusalén: el muro con sus torres y sus puertas, las casas apretadas y, arriba, la explanada con el templo. */
export function ciudad(): BufferGeometry {
  let s = 41;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647), g: BufferGeometry[] = [], W = 3.05, Z0 = -3.35, Z1 = 1.28;
  const muro = (x0: number, z0: number, x1: number, z1: number) => {
    const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 0.19), gira = Math.atan2(-(z1 - z0), x1 - x0), m = [caja(l, 0.42, 0.17, 0, 0, 0, "#dcc698")];
    for (let i = 0; i < n; i += 2) m.push(caja(l / n, 0.09, 0.17, (i + 0.5) * (l / n) - l / 2, 0.42, 0, "#e6d3a9"));
    m.push(caja(0.3, 0.3, 0.19, 0, 0, 0, "#5b3c22"), caja(0.42, 0.06, 0.2, 0, 0.3, 0, "#f0e2c4"));
    g.push(...m.map((x) => mueve(x.rotateY(gira), (x0 + x1) / 2, 0.05, (z0 + z1) / 2)));
  };
  const torre = (x: number, z: number, h: number) => g.push(caja(0.42, h, 0.42, x, 0.05, z, "#e3cfa3"), caja(0.5, 0.08, 0.5, x, 0.05 + h, z, "#f0e2c4"), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => caja(0.13, 0.1, 0.13, x + a * 0.18, 0.13 + h, z + b * 0.18, "#e6d3a9")));
  muro(-W, Z1, 0, Z1); muro(0, Z1, W, Z1); muro(W, Z1, W, -1.05); muro(W, -1.05, W, Z0); muro(W, Z0, 0, Z0); muro(0, Z0, -W, Z0); muro(-W, Z0, -W, -1.05); muro(-W, -1.05, -W, Z1);
  [[-W, Z1], [W, Z1], [-W, Z0], [W, Z0]].forEach(([x, z]) => torre(x, z, 0.72));
  [[0, Z1], [0, Z0], [-W, -1.05], [W, -1.05]].forEach(([x, z]) => torre(x, z, 0.58));
  // las casas, en hileras torcidas, dejando libre la explanada
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
    const x = -2.6 + i * 0.64 + (azar() - 0.5) * 0.2, z = -2.95 + j * 0.62 + (azar() - 0.5) * 0.18;
    if ((Math.abs(x) < 1.65 && z < -0.35) || (Math.abs(x - 1.75) < 0.62 && z > 0.25)) continue;
    const w = 0.34 + azar() * 0.17, h = 0.2 + azar() * 0.3;
    g.push(...casa(w, h, PIEDRAS[Math.floor(azar() * 4)], azar() < 0.38).map((o) => mueve(o.rotateY((Math.floor(azar() * 4) * Math.PI) / 2 + (azar() - 0.5) * 0.3), x, 0.05, z)));
  }
  // los toldos del mercado, de azotea en azotea, y el brocal del estanque
  const TELAS = ["#b8412f", "#2c6a9c", "#d99a2b", "#7a55a3", "#3f8a5f", "#c9683a"];
  for (const [x, z, a, k] of [[-2.25, -0.7, 0.3, 0], [-1.95, 0.45, -0.2, 2], [-1.1, 0.35, 0.15, 1], [-0.45, 0.72, -0.1, 5], [0.45, 0.3, 0.2, 3], [0.75, 0.85, -0.25, 0], [2.3, -0.55, 0.1, 4], [2.35, -1.75, -0.3, 2], [-2.3, -2.2, 0.2, 3], [-1.6, 0.95, 0.1, 4], [2.05, -2.85, 0.15, 1], [-0.05, 0.05, 0, 2]] as const)
    for (const s of [0, 1, 2]) g.push(mueve(caja(0.17, 0.018, 0.44, (s - 1) * 0.165, 0, 0, s === 1 ? "#f4e7cb" : TELAS[k]).rotateZ((s - 1) * -0.16).rotateY(a), x, 0.56 - (s === 1 ? 0 : 0.014), z));
  for (const s of [-1, 1]) g.push(caja(1, 0.1, 0.09, 1.75, 0.05, 0.72 + s * 0.3, "#f0e2c4"), caja(0.09, 0.1, 0.6, 1.75 + s * 0.46, 0.05, 0.72, "#f0e2c4"));
  g.push(caja(0.84, 0.05, 0.52, 1.75, 0.05, 0.72, "#2f95a8"));
  // la explanada, los pórticos y la casa
  g.push(caja(3, 0.34, 2.5, 0, 0.05, -1.9, "#e8d7b2"), caja(1, 0.1, 0.34, 0, 0.05, -0.5, "#dcc698"), caja(1, 0.2, 0.18, 0, 0.05, -0.6, "#dcc698"));
  for (let i = 0; i < 11; i++) for (const x of [-1.38, 1.38]) g.push(pinta(mueve(new CylinderGeometry(0.034, 0.04, 0.3, 8), x, 0.54, -3 + i * 0.22), "#fffaf0"));
  for (const x of [-1.38, 1.38]) g.push(caja(0.2, 0.06, 2.42, x, 0.69, -1.9, "#b5653a"));
  g.push(caja(1.06, 0.12, 1.5, 0, 0.39, -2.12, "#f2e6cb"), caja(0.72, 0.92, 1.05, 0, 0.51, -2.25, "#fff8ea"), caja(0.98, 1.08, 0.3, 0, 0.51, -1.68, "#fffaf0"), caja(0.26, 0.6, 0.02, 0, 0.51, -1.52, "#6a2f1c"));
  g.push(caja(0.36, 0.17, 0.36, 0.0, 0.39, -1.05, "#b9a27a"));
  return junta(...g);
}
/** Lo que brilla: las cornisas (por arriba el techo es de piedra clara), las columnas del pórtico y la puerta. */
export function oros(): BufferGeometry {
  const g: BufferGeometry[] = [mueve(new BoxGeometry(0.34, 0.05, 0.03), 0, 1.15, -1.51)], cornisa = (w: number, h: number, d: number, y: number, z: number, e = 0.06) => {
    for (const s of [-1, 1]) g.push(mueve(new BoxGeometry(w, h, e), 0, y, z + s * (d / 2 - e / 2)), mueve(new BoxGeometry(e, h, d - e * 2), s * (w / 2 - e / 2), y, z));
  };
  cornisa(1.04, 0.09, 0.36, 1.61, -1.68);
  cornisa(0.78, 0.08, 1.1, 1.455, -2.25);
  for (const x of [-0.24, 0.24]) g.push(mueve(new CylinderGeometry(0.045, 0.05, 0.78, 14), x, 0.92, -1.45), mueve(new SphereGeometry(0.07, 12, 8), x, 1.34, -1.45));
  for (let i = 0; i < 7; i++) g.push(mueve(new ConeGeometry(0.025, 0.09, 6), -0.42 + i * 0.14, 1.68, -1.68));
  return oscurece(junta(...g), 1);
}
export function verdes(): BufferGeometry {
  let s = 97;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647), g: BufferGeometry[] = [];
  const pon = (x: number, z: number, k: number, cipres: boolean) => {
    const c = ["#5d7a45", "#6f8a52", "#4d6b3e", "#7d9560"][Math.floor(azar() * 4)];
    g.push(pinta(mueve(new CylinderGeometry(0.02 * k, 0.03 * k, 0.16 * k, 6), x, 0.05 + 0.08 * k, z), "#6b4a2b"));
    if (cipres) g.push(pinta(mueve(new ConeGeometry(0.09 * k, 0.55 * k, 9), x, 0.05 + 0.4 * k, z), "#3f5c38"));
    else for (let i = 0; i < 3; i++) g.push(pinta(mueve(new SphereGeometry((0.11 + azar() * 0.05) * k, 9, 7), x + (azar() - 0.5) * 0.17 * k, 0.05 + (0.22 + azar() * 0.09) * k, z + (azar() - 0.5) * 0.17 * k), c));
  };
  // un olivar en cada punta y algunos entre las casas: las orillas quedan libres para los dados
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) for (let i = 0; i < 7; i++) pon(sx * (3.2 + azar() * 0.62), sz > 0 ? 1.55 + azar() * 0.5 : -3.3 - azar() * 0.5, 0.75 + azar() * 0.6, azar() < 0.3);
  for (const [x, z] of [[-2.72, -2.6], [-2.05, -1.2], [-1.75, 0.1], [-0.2, 0.15], [0.95, 0.1], [2.62, 0.05], [2.05, -1.3], [2.72, -2.75], [-2.72, 0.85], [1.1, 0.95]] as const) pon(x, z, 0.85 + azar() * 0.4, azar() < 0.5);
  return junta(...g);
}
/** El piso y el techo de la jaula, que baja solo cuando llega un preso (`centro`: dónde se para). */
export const JAULA = { x: -0.34, z: -0.36, lado: 0.92 };
export function techo(): BufferGeometry {
  const t = JAULA.lado / 2, g: BufferGeometry[] = [caja(JAULA.lado + 0.08, 0.06, JAULA.lado + 0.08, 0, 0, 0, "#8f8272")];
  for (const s of [-1, 1]) g.push(caja(JAULA.lado + 0.1, 0.09, 0.1, 0, 1.24, s * t, "#a89a86"), caja(0.1, 0.09, JAULA.lado - 0.1, s * t, 1.24, 0, "#a89a86"));
  return junta(...g);
}
/** Las rejas: también arriba, y así desde lejos se ve quién está adentro. */
export function reja(): BufferGeometry {
  const t = JAULA.lado / 2, g: BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    const u = -t + (i * JAULA.lado) / 5;
    g.push(mueve(new CylinderGeometry(0.02, 0.02, 1.2, 8), u, 0.64, s * t), mueve(new CylinderGeometry(0.02, 0.02, 1.2, 8), s * t, 0.64, u));
  }
  for (const u of [-0.2, 0, 0.2]) g.push(mueve(new CylinderGeometry(0.018, 0.018, JAULA.lado, 8).rotateX(Math.PI / 2), u, 1.28, 0));
  return junta(...g);
}
export function monton(): BufferGeometry {
  let s = 13;
  const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647), g: BufferGeometry[] = [];
  for (let i = 0; i < 34; i++) {
    const r = azar() ** 0.7 * 0.3, a = azar() * Math.PI * 2, o = new CylinderGeometry(0.075, 0.075, 0.022, 14);
    g.push(mueve(o.rotateZ((azar() - 0.5) * 0.7).rotateX((azar() - 0.5) * 0.7), Math.cos(a) * r, 0.02 + (0.3 - r) * 0.55 * azar() + 0.02, Math.sin(a) * r));
  }
  return junta(...g, ...[0, 1, 2].map((i) => mueve(new TorusGeometry(0.05, 0.012, 6, 14).rotateX(Math.PI / 2), 0.1 - i * 0.1, 0.05, 0.3)));
}
