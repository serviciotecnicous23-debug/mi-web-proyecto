/**
 * El templo abandonado (2 Crónicas 28:24; 29:3-7, 16): lo primero que ve quien empieza a jugar. Cada ruina se hace con las
 * mismas piezas del lugar restaurado (three/structures.ts), envejecidas (`envejecer`): el bronce con cardenillo, la piedra
 * manchada, la madera gris y el polvo de años encima de todo. Y con lo que deja el abandono: sillares quebrados, maderos
 * astillados, vasijas rotas, la tierra que mete el viento y la maleza.
 *
 * Todo usa su propio azar (la semilla de cada lugar): cambiar una ruina no mueve nada de lo demás. Nada de esto se arma para el
 * templo que se ve desde la ciudad, que ya está restaurado.
 */
import * as THREE from "three";
import { C, GeoBuilder, detalleModesto, type Tf } from "./builder";
import { briznas, brocal, guijarro, piedraSuelta, poner } from "../ciudad/piezas";
import { dadoDe, ruido2, suave } from "../ciudad/muros-casa";
import { STATIONS } from "../data";

export type Dado = ReturnType<typeof dadoDe>;
type Color = THREE.ColorRepresentation;
type V = THREE.Vector3;
type Punto = readonly [number, number];
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- los años
/** Cómo envejece cada cosa: hacia dónde se apaga su color, el color de sus manchas y cuánto se le ve cada una. */
const VEJEZ = {
  // el bronce sin pulir se pone pardo y cría cardenillo
  bronce: { apagado: "#6a5741", k: 0.52, mancha: "#7a8f7f", m: 0.5, polvo: 0.4 },
  piedra: { apagado: "#a8997c", k: 0.34, mancha: "#857a5c", m: 0.42, polvo: 0.3 },
  madera: { apagado: "#8d8272", k: 0.55, mancha: "#5d5347", m: 0.4, polvo: 0.24 },
  barro: { apagado: "#a08468", k: 0.3, mancha: "#75614c", m: 0.36, polvo: 0.36 },
} as const;
export type Vejez = keyof typeof VEJEZ;
const POLVO = new THREE.Color("#b9a680");

/** Le echa los años encima a algo ya armado: lo apaga, lo mancha y le deja el polvo en lo que mira hacia arriba. */
export function envejecer(g: THREE.BufferGeometry, que: Vejez, fuerza = 1): THREE.BufferGeometry {
  const pos = g.attributes.position, nor = g.attributes.normal, col = g.attributes.color, q = VEJEZ[que];
  const apagado = new THREE.Color(q.apagado), mancha = new THREE.Color(q.mancha), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    c.setRGB(col.getX(i), col.getY(i), col.getZ(i));
    c.lerp(apagado, q.k * fuerza);
    const n = ruido2(x * 1.6 + z * 0.9 + 11, y * 1.9 - z * 1.4 + 5) * 0.6 + ruido2(x * 4.7 - z * 2.9 + 3, y * 4.1 + z * 4.6) * 0.4;
    c.lerp(mancha, suave(0.42, 0.74, n) * q.m * fuerza);
    c.lerp(POLVO, suave(0.3, 0.95, nor.getY(i)) * q.polvo * fuerza);
    col.setXYZ(i, c.r, c.g, c.b);
  }
  return g;
}

/** Arma algo como nuevo y lo pone en su lugar con los años encima. */
export function vieja(m: GeoBuilder, que: Vejez, armar: (b: GeoBuilder) => void, o: { cantos?: number; fuerza?: number; en?: Tf } = {}) {
  const cantos = o.cantos ?? 0.016, b = new GeoBuilder({ cantos });
  // primero se tumba y después se envejece: el polvo cae sobre lo que quedó hacia arriba
  if (o.en) poner(b, o.en, armar, { cantos });
  else armar(b);
  if (!b.empty) m.raw(envejecer(b.build(false), que, o.fuerza));
}

// ---------------------------------------------------------------- lo quebrado
/** Triángulos sueltos: cada uno mira para su lado. */
function deTriangulos(t: V[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(t.flatMap((p) => [p.x, p.y, p.z]), 3));
  g.computeVertexNormals();
  return g;
}

type Lado = { p: V[]; rota: boolean };
/** Corta un cuerpo (sus caras, planas) con un plano y le tapa la herida. */
function cortar(caras: Lado[], n: V, k: number): Lado[] {
  const sale: Lado[] = [], borde: V[] = [];
  for (const c of caras) {
    const r: V[] = [];
    c.p.forEach((a, i) => {
      const b = c.p[(i + 1) % c.p.length], da = a.dot(n) - k, db = b.dot(n) - k;
      if (da <= 0) r.push(a);
      if (da * db < 0) {
        const q = a.clone().lerp(b, da / (da - db));
        r.push(q);
        borde.push(q);
      }
    });
    if (r.length > 2) sale.push({ p: r, rota: c.rota });
  }
  if (borde.length < 3) return sale;
  // los puntos del corte, en ronda
  const medio = borde.reduce((a, b) => a.add(b), v3(0, 0, 0)).divideScalar(borde.length);
  const u = (Math.abs(n.y) < 0.9 ? v3(0, 1, 0) : v3(1, 0, 0)).cross(n).normalize(), w = n.clone().cross(u);
  const giro = (p: V) => Math.atan2(p.clone().sub(medio).dot(w), p.clone().sub(medio).dot(u));
  const ronda = borde.map((p) => ({ p, a: giro(p) })).sort((a, b) => a.a - b.a).filter((q, i, l) => !i || q.p.distanceTo(l[i - 1].p) > 1e-4).map((q) => q.p);
  sale.push({ p: ronda, rota: true });
  return sale;
}

/**
 * Un sillar quebrado (`w` × `h` × `d`, con el medio en el 0): una caja con una o más puntas arrancadas. Va en dos partes: lo
 * labrado y la quebradura (la piedra viva, más clara y despareja).
 */
function sillarQuebrado(w: number, h: number, d: number, dado: Dado, cortes: number): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const P = (a: number, b: number, c: number) => v3((a * w) / 2, (b * h) / 2, (c * d) / 2);
  let caras: Lado[] = [
    [P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1)],
    [P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1)],
    [P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1)],
    [P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1)],
    [P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1)],
    [P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1)],
  ].map((p) => ({ p, rota: false }));
  for (let k = 0; k < cortes; k++) {
    const n = v3(dado.entre(-1, 1) / w, dado.entre(0.15, 0.9) / h, dado.entre(-1, 1) / d).normalize();
    const alcance = (Math.abs(n.x) * w + Math.abs(n.y) * h + Math.abs(n.z) * d) / 2;
    caras = cortar(caras, n, alcance * dado.entre(0.38, 0.72));
  }
  const sanas: V[] = [], rotas: V[] = [];
  for (const { p, rota } of caras) {
    if (!rota) {
      for (let i = 1; i < p.length - 1; i++) sanas.push(p[0], p[i], p[i + 1]);
      continue;
    }
    // la herida no es plana: su medio se hunde y queda en facetas
    const medio = p.reduce((a, b) => a.add(b), v3(0, 0, 0)).divideScalar(p.length), hunde = Math.min(w, h, d) * dado.entre(0.04, 0.2);
    const n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
    medio.addScaledVector(n, -hunde);
    p.forEach((a, i) => rotas.push(medio, a, p[(i + 1) % p.length]));
  }
  return [deTriangulos(sanas), deTriangulos(rotas)];
}

/** Pone un sillar quebrado. */
export function sillarRoto(m: GeoBuilder, w: number, h: number, d: number, color: Color, t: Tf, dado: Dado, cortes = dado.si(0.45) ? 2 : 1, capa: "sillar" | "revoque" | "terrado" | "paja" = "sillar") {
  const [sana, rota] = sillarQuebrado(w, h, d, dado, cortes);
  m.con(capa).add(sana, color, t);
  m.con(capa).add(rota, new THREE.Color(color).multiplyScalar(capa === "sillar" ? 1.1 : 0.86), t);
  m.con(null);
}

/** Un madero quebrado, a lo largo de x: la punta de +x (y con `dos`, también la otra) termina en astillas. */
export function maderoRoto(m: GeoBuilder, t: Tf, largo: number, alto: number, ancho: number, color: Color, dado: Dado, o: { dos?: boolean; redondo?: boolean } = {}) {
  const a = alto / 2, b = ancho / 2;
  const ronda: Punto[] = o.redondo
    ? Array.from({ length: 8 }, (_, k) => [Math.cos((k * Math.PI) / 4) * a, Math.sin((k * Math.PI) / 4) * b] as const)
    : [[a, -b], [a, 0], [a, b], [0, b], [-a, b], [-a, 0], [-a, -b], [0, -b]];
  const n = ronda.length, astilla = Math.min(0.2, largo * 0.16);
  const punta = (s: number, rota: boolean) => ronda.map(([y, z]) => v3(s * (largo / 2 + (rota ? dado.entre(-astilla, astilla * 0.5) : 0)), y, z));
  const A = punta(-1, !!o.dos), B = punta(1, true), corteza: V[] = [], dentro: V[] = [];
  for (let k = 0; k < n; k++) {
    const q = (k + 1) % n;
    corteza.push(A[k], B[k], B[q], A[k], B[q], A[q]);
  }
  // que miren hacia afuera, sin importar en qué sentido va la ronda
  const e = corteza[1].clone().sub(corteza[0]).cross(corteza[2].clone().sub(corteza[0])), fuera = v3(0, ronda[0][0] + ronda[1][0], ronda[0][1] + ronda[1][1]);
  const alReves = e.dot(fuera) < 0;
  const ma = v3(-largo / 2 + (o.dos ? astilla * 0.7 : 0), 0, 0), mb = v3(largo / 2 - astilla * 0.7, 0, 0);
  for (let k = 0; k < n; k++) dentro.push(mb, B[(k + 1) % n], B[k], ma, A[k], A[(k + 1) % n]);
  const vuelta = (l: V[]) => {
    for (let i = 0; i < l.length; i += 3) [l[i + 1], l[i + 2]] = [l[i + 2], l[i + 1]];
    return l;
  };
  m.con("viga").add(deTriangulos(alReves ? vuelta(corteza) : corteza), color, t);
  m.con("cedro").add(deTriangulos(alReves ? vuelta(dentro) : dentro), new THREE.Color(color).lerp(new THREE.Color("#c9a878"), 0.45), t);
  m.con(null);
}

/**
 * Lo que queda de una vasija, de un horno o de una pila: la pared de revolución `perfil` (de abajo hacia arriba, por fuera), con
 * su `grueso`, hasta donde diga `hasta(a)` en cada ángulo (de 0 a 1 de su largo). La orilla queda quebrada.
 */
export function cascaron(perfil: readonly Punto[], grueso: number, hasta: (a: number) => number, A = 28, J = 6): Record<"afuera" | "adentro" | "orilla", THREE.BufferGeometry> {
  const largos = [0];
  for (let k = 1; k < perfil.length; k++) largos.push(largos[k - 1] + Math.hypot(perfil[k][0] - perfil[k - 1][0], perfil[k][1] - perfil[k - 1][1]));
  const total = largos[largos.length - 1];
  const en = (t: number): Punto => {
    const l = t * total;
    let k = 1;
    while (k < largos.length - 1 && largos[k] < l) k++;
    const q = Math.min(1, (l - largos[k - 1]) / Math.max(1e-6, largos[k] - largos[k - 1]));
    return [perfil[k - 1][0] + (perfil[k][0] - perfil[k - 1][0]) * q, perfil[k - 1][1] + (perfil[k][1] - perfil[k - 1][1]) * q];
  };
  const punto = (a: number, j: number, dr: number) => {
    const an = ((a % A) / A) * Math.PI * 2, [r, y] = en((j / J) * Math.max(0.02, Math.min(1, hasta(an))));
    return v3(Math.cos(an) * Math.max(0.005, r - dr), y, Math.sin(an) * Math.max(0.005, r - dr));
  };
  const pared = (dr: number, dentro: boolean) => {
    const pos: number[] = [], idx: number[] = [];
    for (let a = 0; a < A; a++) for (let j = 0; j <= J; j++) pos.push(...punto(a, j, dr).toArray());
    for (let a = 0; a < A; a++)
      for (let j = 0; j < J; j++) {
        const p = a * (J + 1) + j, q = ((a + 1) % A) * (J + 1) + j;
        if (dentro) idx.push(p, q, p + 1, q, q + 1, p + 1);
        else idx.push(p, p + 1, q, q, p + 1, q + 1);
      }
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)).setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const orilla: V[] = [];
  for (let a = 0; a < A; a++) {
    const [f, d, d2, f2] = [punto(a, J, 0), punto(a, J, grueso), punto(a + 1, J, grueso), punto(a + 1, J, 0)];
    orilla.push(f, d, d2, f, d2, f2);
  }
  return { afuera: pared(0, false), adentro: pared(grueso, true), orilla: deTriangulos(orilla) };
}

const CANTARO: readonly Punto[] = [[0.03, 0], [0.105, 0.012], [0.165, 0.12], [0.182, 0.22], [0.155, 0.315], [0.095, 0.385], [0.066, 0.43], [0.09, 0.505]];
const TINAJA: readonly Punto[] = [[0.04, 0], [0.15, 0.015], [0.23, 0.17], [0.245, 0.33], [0.205, 0.48], [0.14, 0.565], [0.155, 0.625]];

/** Una vasija quebrada (de pie o tirada: `t`), con sus tiestos alrededor. */
export function vasijaRota(m: GeoBuilder, t: Tf, dado: Dado, o: { tinaja?: boolean; color?: Color; tiestos?: number } = {}) {
  const f = dado.entre(0, 6.28), alto = dado.entre(0.5, 0.72), color = o.color ?? "#b27350";
  const c = cascaron(o.tinaja ? TINAJA : CANTARO, 0.014, (a) => alto + 0.2 * Math.sin(a + f) + 0.07 * Math.sin(a * 3 + f * 2) + 0.05 * Math.sin(a * 7 + f), detalleModesto() ? 12 : 18, 5);
  m.con("barro").add(c.afuera, color, t);
  m.add(c.adentro, new THREE.Color(color).multiplyScalar(0.62), t);
  m.add(c.orilla, new THREE.Color(color).multiplyScalar(1.12), t);
  m.con(null);
  if (o.tiestos !== 0) tiestos(m, t.x ?? 0, (t.y ?? 0) - (Math.abs(t.rz ?? 0) > 0.5 || Math.abs(t.rx ?? 0) > 0.5 ? 0.15 : 0), t.z ?? 0, 0.42 * (t.sx ?? 1), o.tiestos ?? 5, dado, color);
}

/** Los tiestos (los pedazos de barro) tirados alrededor de un punto. */
export function tiestos(m: GeoBuilder, x: number, y: number, z: number, r: number, n: number, dado: Dado, color: Color = "#b27350") {
  for (let k = 0; k < n; k++) {
    const a = dado.entre(0, 6.28), l = r * Math.sqrt(dado.entre(0.12, 1)), s = dado.entre(0.13, 0.22);
    const g = new THREE.SphereGeometry(s, 3, 2, 0, dado.entre(0.5, 0.95), Math.PI / 2 - dado.entre(0.3, 0.5), dado.entre(0.5, 0.8));
    g.translate(s * 0.9, 0, 0);
    m.con("barro").add(g, dado.tono(color, 0.1), { x: x + Math.cos(a) * l, y: y + 0.022, z: z + Math.sin(a) * l, ry: dado.entre(0, 6.28), rz: -Math.PI / 2 + dado.entre(-0.25, 0.25) });
  }
  m.con(null);
}

// ---------------------------------------------------------------- lo que deja el abandono
/** Donde va el círculo de «párate aquí» de cada obra, la tierra está pisada (0): más alta que el círculo, lo taparía. */
const sinPisar = (x: number, z: number) => STATIONS.reduce((k, { pad }) => Math.min(k, suave(1.1, 1.7, Math.hypot(x - pad[0], z - pad[1]))), 1);

/**
 * La tierra que mete el viento: un manto de orilla desigual, con el medio apenas más alto. La orilla baja un poco más que las
 * losas: así la tierra se mete por las juntas antes de taparlas, como de verdad.
 */
export function mantoDeTierra(m: GeoBuilder, x: number, y: number, z: number, rx: number, rz: number, alto: number, dado: Dado, color: Color = "#b8a47c") {
  const chico = Math.max(rx, rz) < 1, A = chico ? 20 : detalleModesto() ? 22 : 34, R = chico ? 3 : 5, f = dado.entre(0, 40), pos: number[] = [0, 0.011 + alto * 0.9 * sinPisar(x, z), 0], idx: number[] = [];
  for (let r = 1; r <= R; r++)
    for (let a = 0; a < A; a++) {
      const t = (a / A) * Math.PI * 2, q = r / R;
      const k = q * (1 + (0.15 * Math.sin(t * 2 + f) + 0.11 * Math.sin(t * 3 + f * 1.7) + 0.08 * Math.sin(t * 7 + f * 2.3) + 0.05 * Math.sin(t * 13 + f)) * q);
      const px = Math.cos(t) * rx * k, pz = Math.sin(t) * rz * k;
      pos.push(px, r === R ? -0.012 : 0.011 * (1 - q) + alto * sinPisar(x + px, z + pz) * (1 - q * q) * (0.45 + 1.1 * ruido2(px * 1.9 + f, pz * 1.9 - f)), pz);
    }
  for (let a = 0; a < A; a++) idx.push(0, 1 + ((a + 1) % A), 1 + a);
  for (let r = 0; r < R - 1; r++)
    for (let a = 0; a < A; a++) {
      const p = 1 + r * A + a, q = 1 + r * A + ((a + 1) % A);
      idx.push(p, q, p + A, q, q + A, p + A);
    }
  const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)).setIndex(idx);
  g.computeVertexNormals();
  m.con("tierra").add(g, color, { x, y, z });
  m.con(null);
}

/** El monte que sale entre las piedras, de abajo hacia la punta: el pasto que ya se secó y el que todavía está verde. */
const SECO = [["#8f7a4c", "#dcc994"], ["#84683f", "#cdb47c"], ["#9a8557", "#e6d6a8"]] as const;
const VERDE = [["#5b6236", "#a7a768"], ["#4f5a30", "#94985a"], ["#6a6a3c", "#b9b07a"]] as const;
/** Una mata de monte: pasto, o un cardo (Isaías 34:13). `seca`: ya sin nada verde. */
export function maleza(m: GeoBuilder, x: number, y: number, z: number, alto: number, dado: Dado, seca = dado.si(0.55)) {
  const [abajo, arriba] = dado.de<readonly [string, string]>(seca ? SECO : VERDE), cardo = alto > 0.27 && dado.si(0.24), poco = detalleModesto();
  // las hojas de afuera, echadas, y las del medio, más altas
  briznas(m, x, y, z, { n: poco ? 7 : 12, alto: alto * (cardo ? 0.5 : 0.78), ancho: cardo ? 0.055 : 0.026, abre: cardo ? 0.86 : 0.95, abajo, arriba }, dado);
  if (!cardo) return void briznas(m, x, y, z, { n: poco ? 5 : 9, alto: alto * 1.12, ancho: 0.02, abre: 0.42, abajo, arriba }, dado);
  for (let k = 0; k < 3; k++) {
    const a = dado() * 6.28, inc = dado.entre(0.08, 0.3), l = alto * dado.entre(1, 1.5), dx = Math.cos(a) * Math.sin(inc) * l, dz = Math.sin(a) * Math.sin(inc) * l, dy = Math.cos(inc) * l;
    m.con("liso").add(new THREE.CylinderGeometry(0.007, 0.011, l, 4), arriba, { x: x + dx / 2, y: y + dy / 2, z: z + dz / 2, rx: Math.sin(a) * inc, rz: -Math.cos(a) * inc });
    m.add(new THREE.IcosahedronGeometry(0.036, 0), seca ? "#b99f70" : "#94707f", { x: x + dx, y: y + dy + 0.015, z: z + dz, sy: 1.15 });
  }
  m.con(null);
}

/**
 * Un montón de escombros en un rectángulo de `w` × `d`: la tierra, los sillares quebrados, las piedras de campo, el cascajo, unas
 * tablas y la maleza. `n`: cuántas piedras.
 */
export function escombros(
  m: GeoBuilder, x: number, z: number, w: number, d: number, n: number, dado: Dado,
  o: { y?: number; colores?: readonly string[]; tablas?: number; matas?: number; manto?: number; tiestos?: number; grande?: number; adobe?: boolean } = {},
) {
  const y = o.y ?? 0, colores = o.colores ?? [C.piedra, C.piedraOsc, C.piedraClara], G = o.grande ?? 1;
  const en = (): [number, number] => [x + (dado() + dado() - 1) * w * 0.5, z + (dado() + dado() - 1) * d * 0.5];
  if (o.manto !== 0) mantoDeTierra(m, x, y, z, w * 0.62, d * 0.62, o.manto ?? 0.05, dado);
  vieja(m, "piedra", (b) => {
    for (let k = 0; k < n; k++) {
      const [px, pz] = en(), color = piedraSuelta(dado.de(colores), dado(), dado());
      if (o.adobe || dado.si(0.6)) {
        const s = dado.entre(0.16, 0.42) * G, h = s * dado.entre(0.42, 0.7);
        sillarRoto(b, s * dado.entre(1, 1.6), h, s * dado.entre(0.8, 1.15), color, { x: px, y: y + h * 0.36, z: pz, rx: dado.entre(-0.28, 0.28), ry: dado.entre(0, 3.14), rz: dado.entre(-0.28, 0.28) }, dado, undefined, o.adobe ? "revoque" : "sillar");
      } else {
        const s = dado.entre(0.09, 0.2) * G;
        b.con("sillar").add(guijarro(dado(), s > 0.13 ? 1 : 0), color, { x: px, y: y + s * 0.42, z: pz, rx: dado() * 3, ry: dado() * 3, sx: s * dado.entre(0.9, 1.3), sy: s * dado.entre(0.65, 0.9), sz: s });
      }
    }
    // el cascajo, regado un poco más lejos
    for (let k = 0; k < n * 2; k++) {
      const s = dado.entre(0.022, 0.055), px = x + dado.entre(-0.66, 0.66) * w, pz = z + dado.entre(-0.66, 0.66) * d;
      b.con("sillar").add(new THREE.OctahedronGeometry(1, 0), piedraSuelta(dado.de(colores), dado(), dado()), { x: px, y: y + s * 0.6, z: pz, rx: dado() * 3, ry: dado() * 3, sx: s * 1.3, sy: s * 0.8, sz: s });
    }
    b.con(null);
  }, { fuerza: 0.8 });
  // las tablas cayeron todas hacia el mismo lado (abiertas en abanico, nunca atravesadas una sobre otra)
  const rumbo = dado.entre(0, 3.14);
  vieja(m, "madera", (b) => {
    for (let k = 0; k < (o.tablas ?? Math.ceil(n / 5)); k++) {
      const [px, pz] = en();
      maderoRoto(b, { x: px, y: y + 0.045 + k * 0.012, z: pz, ry: rumbo + dado.entre(-0.3, 0.3), rz: dado.entre(-0.07, 0.07) }, dado.entre(0.6, 1.4), 0.045, dado.entre(0.13, 0.2), dado.de([C.cedro, "#7a5535"]), dado, { dos: dado.si(0.5) });
    }
  });
  if (o.tiestos) vieja(m, "barro", (b) => tiestos(b, x + dado.entre(-0.3, 0.3) * w, y, z + dado.entre(-0.3, 0.3) * d, 0.5, o.tiestos!, dado));
  for (let k = 0; k < (o.matas ?? Math.ceil(n / 3)); k++) {
    const [px, pz] = [x + dado.entre(-0.6, 0.6) * w, z + dado.entre(-0.6, 0.6) * d];
    maleza(m, px, y, pz, dado.entre(0.2, 0.42), dado);
  }
}

/** Un macizo de sillares (un pedestal, una tarima vieja): las piedras de los cuatro lados y las losas de encima, alguna fuera de su lugar. */
export function macizo(m: GeoBuilder, x: number, y: number, z: number, w: number, d: number, alto: number, hiladas: number, dado: Dado, o: { largo?: number; corridas?: number } = {}) {
  const h = alto / hiladas, L = o.largo ?? 0.95, hondo = Math.min(0.42, w * 0.3, d * 0.3);
  const piedra = (b: GeoBuilder, pw: number, ph: number, pd: number, t: Tf) => void b.con("sillar").box(pw, ph, pd, piedraSuelta(dado.de([C.piedra, C.piedraOsc, C.piedra]), dado(), dado()), t);
  vieja(m, "piedra", (b) => {
    const fila = (largo: number, k: number) => {
      const n = Math.max(1, Math.round(largo / L)), p = Array.from({ length: n }, () => dado.entre(0.8, 1.2) + (k % 2) * 0.001), s = p.reduce((a, c) => a + c, 0);
      let u = -largo / 2;
      return p.map((q) => {
        const l = (q / s) * largo, medio = u + l / 2;
        u += l;
        return [medio, l] as const;
      });
    };
    for (let k = 0; k < hiladas - 1; k++) {
      const py = y + h * (k + 0.5);
      for (const q of [-1, 1]) {
        for (const [u, l] of fila(w, k)) piedra(b, l - 0.012, h - 0.012, hondo, { x: x + u, y: py, z: z + q * (d / 2 - hondo / 2 + dado.entre(-0.012, 0.012)) });
        for (const [u, l] of fila(d - hondo * 2, k)) piedra(b, hondo, h - 0.012, l - 0.012, { x: x + q * (w / 2 - hondo / 2 + dado.entre(-0.012, 0.012)), y: py, z: z + u });
      }
    }
    // las losas de encima
    const nz = Math.max(1, Math.round(d / (L * 0.85)));
    for (let f = 0; f < nz; f++)
      for (const [u, l] of fila(w, f)) {
        const corrida = dado.si(o.corridas ?? 0.2);
        piedra(b, l - 0.014, h - 0.01, d / nz - 0.014, { x: x + u, y: y + alto - h / 2 + (corrida ? dado.entre(-0.05, 0.012) : 0), z: z - d / 2 + ((f + 0.5) * d) / nz, rx: corrida ? dado.entre(-0.05, 0.05) : 0, rz: corrida ? dado.entre(-0.05, 0.05) : 0 });
      }
    b.con(null);
  }, { cantos: 0.024 });
}

/**
 * Un cuarto sin techo: los cuatro muros de sillares de `w` × `d` hasta donde aguantaron (`alto(lado, u)`: el lado va en ronda
 * desde el frente, que mira a +z, y `u` de 0 a 1), con sus puertas en el frente (`puertas`: la x de cada una) y el piso de tierra.
 */
export function cuartoEnRuinas(
  m: GeoBuilder, x: number, z: number, w: number, d: number, dado: Dado,
  o: { alto: (lado: 0 | 1 | 2 | 3, u: number) => number; hilada?: number; largo?: number; grueso?: number; puertas?: readonly number[]; vano?: number; divisiones?: readonly number[] },
) {
  const h = o.hilada ?? 0.5, L = o.largo ?? 1.05, g = o.grueso ?? 0.34, vano = o.vano ?? 0.9, puertas = o.puertas ?? [];
  const piedra = (b: GeoBuilder, largo: number, k: number, t: Tf, falta: number) => {
    const color = piedraSuelta(k ? dado.de([C.piedra, C.piedraClara, C.piedra]) : C.piedraOsc, dado(), dado());
    if (falta > 0.12 && largo > 0.3) sillarRoto(b, largo - 0.012, h - 0.01, g, color, t, dado, 1);
    else b.con("sillar").box(largo - 0.012, h - 0.01, g, color, falta > -0.25 ? { ...t, ry: (t.ry ?? 0) + dado.entre(-0.035, 0.035) } : t);
  };
  const muro = (b: GeoBuilder, largo: number, hasta: (u: number) => number, en: (u: number, y: number) => Tf, vanos: readonly number[]) => {
    for (let k = 0; k * h < 4; k++) {
      let u = -largo / 2, algo = false;
      const corrida = k % 2 ? 0.5 : 1;
      for (let i = 0; u < largo / 2 - 0.02; i++) {
        let l = Math.min(L * (i ? dado.entre(0.8, 1.2) : corrida * dado.entre(0.85, 1.1)), largo / 2 - u);
        if (largo / 2 - u - l < 0.24) l = largo / 2 - u;
        let a = u, c = u + l;
        u += l;
        // las puertas: la piedra termina en la jamba
        for (const p of vanos) if (k * h < 1.68) {
          if (a > p - vano / 2 - 0.01 && c < p + vano / 2 + 0.01) a = c;
          else if (a < p - vano / 2 && c > p - vano / 2) c = p - vano / 2;
          else if (a < p + vano / 2 && c > p + vano / 2) a = p + vano / 2;
        }
        if (c - a < 0.12) continue;
        const falta = (k + 1) * h - hasta((a + c) / 2 / largo + 0.5);
        if (falta > h * 0.62) continue;
        algo = true;
        piedra(b, c - a, k, en((a + c) / 2, h * (k + 0.5)), falta);
      }
      if (!algo) break;
    }
  };
  vieja(m, "piedra", (b) => {
    const dz = d / 2 - g / 2, dx = w / 2 - g / 2, corto = d - g * 2;
    muro(b, w, (u) => o.alto(0, u), (u, y) => ({ x: x + u, y, z: z + dz }), puertas);
    muro(b, corto, (u) => o.alto(1, u), (u, y) => ({ x: x + dx, y, z: z - u, ry: Math.PI / 2 }), []);
    muro(b, w, (u) => o.alto(2, u), (u, y) => ({ x: x - u, y, z: z - dz, ry: Math.PI }), []);
    muro(b, corto, (u) => o.alto(3, u), (u, y) => ({ x: x - dx, y, z: z + u, ry: Math.PI / 2 }), []);
    // los muros de adentro, más bajos
    for (const q of o.divisiones ?? []) muro(b, corto, (u) => o.alto(2, 0.5 - q / w) * (0.85 - 0.45 * u), (u, y) => ({ x: x + q, y, z: z + u, ry: Math.PI / 2 }), []);
    b.con(null);
  }, { cantos: 0.022 });
  // la tierra de adentro, hasta el pie de los muros
  m.con("tierra").box(w - g, 0.1, d - g, "#ad9870", { x, y: 0.05, z });
  m.con(null);
}

/** Un techo caído: las vigas (parejas, como iban puestas) y las placas de barro quebradas que llevaban encima. */
export function techoCaido(m: GeoBuilder, x: number, y: number, z: number, w: number, d: number, dado: Dado, o: { vigas?: number; placas?: number } = {}) {
  const rumbo = dado.entre(1.05, 2.1), n = o.vigas ?? 4;
  vieja(m, "madera", (b) => {
    for (let k = 0; k < n; k++)
      maderoRoto(b, { x: x + ((k + 0.5) / n - 0.5 + dado.entre(-0.08, 0.08)) * w * 0.9, y: y + dado.entre(0.14, 0.4), z: z + dado.entre(-0.24, 0.24) * d, ry: rumbo + dado.entre(-0.24, 0.24), rz: dado.entre(-0.3, 0.3) }, dado.entre(1.1, 2), 0.12, 0.12, dado.de(["#7a5535", "#6c4a2e"]), dado, { dos: dado.si(0.5), redondo: true });
  });
  vieja(m, "barro", (b) => {
    for (let k = 0; k < (o.placas ?? 5); k++)
      sillarRoto(b, dado.entre(0.5, 0.95), 0.07, dado.entre(0.4, 0.75), dado.tono("#bfae8c", 0.06), { x: x + dado.entre(-0.4, 0.4) * w, y: y + dado.entre(0.1, 0.26), z: z + dado.entre(-0.34, 0.34) * d, rx: dado.entre(-0.45, 0.45), ry: dado.entre(0, 3.1), rz: dado.entre(-0.45, 0.45) }, dado, 2, "terrado");
  }, { fuerza: 0.7 });
}

/** Una columna caída en tambores (`tambores` pedazos), a lo largo de x desde el punto `t`. */
export function columnaCaida(m: GeoBuilder, t: Tf, r: number, tambores: number, dado: Dado) {
  poner(m, t, (b) => {
    let u = 0;
    for (let k = 0; k < tambores; k++) {
      const l = dado.entre(0.42, 0.62), corre = dado.entre(-0.1, 0.1), g = r * (1 - k * 0.03);
      vieja(b, "piedra", (q) => {
        q.con("sillar").lathe([[0, -l / 2], [g * 0.95, -l / 2], [g, -l / 2 + 0.02], [g, l / 2 - 0.02], [g * 0.95, l / 2], [0, l / 2]], dado.tono(C.piedraClara, 0.04), {}, 16);
        // las estrías, como la columna en pie
        for (let e = 0; e < 12; e++) q.con("sillar").box(0.022, l - 0.03, 0.022, dado.tono(C.piedraOsc, 0.04), { x: Math.cos((e * Math.PI) / 6) * g * 0.985, z: Math.sin((e * Math.PI) / 6) * g * 0.985, ry: (-e * Math.PI) / 6 });
      }, { cantos: 0, en: { x: u + l / 2, y: r * 0.93, z: corre, rx: dado.entre(0, 1), ry: dado.entre(-0.14, 0.14), rz: Math.PI / 2 } });
      u += l + dado.entre(0.02, 0.14);
    }
  });
}

/** Una tela caída y arrugada, medio enterrada. */
export function telaCaida(m: GeoBuilder, x: number, y: number, z: number, w: number, d: number, color: Color, dado: Dado) {
  const g = new THREE.PlaneGeometry(w, d, 14, 9).rotateX(-Math.PI / 2), p = g.attributes.position, f = dado.entre(0, 30);
  for (let i = 0; i < p.count; i++) {
    const px = p.getX(i), pz = p.getZ(i), orilla = 1 - Math.max(Math.abs(px) / w, Math.abs(pz) / d) * 2;
    p.setXYZ(i, px * (0.86 + 0.14 * ruido2(pz * 2 + f, 3)), 0.012 + Math.max(0, 0.15 * ruido2(px * 3.1 + f, pz * 3.6) + 0.035 * Math.sin(px * 13 + pz * 7 + f)) * suave(-0.02, 0.35, orilla), pz * (0.84 + 0.16 * ruido2(px * 2 - f, 9)));
  }
  g.computeVertexNormals();
  vieja(m, "barro", (b) => void b.con("lana").add(g, color, { x, y, z, ry: dado.entre(-0.4, 0.4) }), { fuerza: 0.8 });
}

// ---------------------------------------------------------------- cada lugar
/** El altar sucio y frío (2 Crónicas 29:7, 18). `cuerpo` arma el de siempre, con los cuernos que se le pidan. */
export function ruinaDelAltar(m: GeoBuilder, x: number, z: number, top: number, cuerpo: (piedra: GeoBuilder, bronce: GeoBuilder, cuernos: readonly Punto[]) => void, cuernoSuelto: (b: GeoBuilder) => void, rampa: (piedra: GeoBuilder, pretiles: readonly number[]) => void) {
  const dado = dadoDe(2916);
  mantoDeTierra(m, x + 0.7, 0, z + 0.3, 3.1, 2.6, 0.05, dado);
  const piedra = new GeoBuilder({ cantos: 0.02 }), bronce = new GeoBuilder({ capa: "metal", cantos: 0.018 });
  cuerpo(piedra, bronce, [[-1, -1], [-1, 1], [1, 1]]);
  rampa(piedra, [-1]);
  m.raw(envejecer(piedra.build(false), "piedra"));
  m.raw(envejecer(bronce.build(false), "bronce"));
  // el cuerno que falta quedó en el suelo, y de donde estaba asoma el muñón
  vieja(m, "bronce", (b) => {
    const c = cascaron([[0.168, 0], [0.15, 0.1], [0.12, 0.2]], 0.15, (a) => 0.45 + 0.25 * Math.sin(a * 2 + 1) + 0.12 * Math.sin(a * 5), 14, 3);
    for (const g of [c.afuera, c.orilla]) b.con("metal").add(g, C.bronce, { x: x + 1.56, y: top - 0.03, z: z - 1.56 });
  });
  vieja(m, "bronce", cuernoSuelto, { en: { x: x + 2.35, y: 0.14, z: z - 2.05, ry: 0.7, rz: 1.72 } });
  // encima: la ceniza fría, ramas secas y lo que le echaron
  vieja(m, "piedra", (b) => {
    for (let k = 0; k < 9; k++) {
      const s = dado.entre(0.07, 0.17);
      b.con("sillar").add(guijarro(dado(), 1), piedraSuelta(C.piedraOsc, dado(), dado()), { x: x + dado.entre(-1.1, 1.2), y: top + 0.02 + s * 0.5, z: z + dado.entre(-1.1, 1.1), ry: dado() * 3, sx: s * 1.2, sy: s * 0.75, sz: s });
    }
    for (let k = 0; k < 4; k++) sillarRoto(b, dado.entre(0.24, 0.42), 0.17, dado.entre(0.2, 0.3), piedraSuelta(C.piedra, dado(), dado()), { x: x + dado.entre(-0.9, 1.1), y: top + 0.1, z: z + dado.entre(-0.9, 1), rx: dado.entre(-0.3, 0.3), ry: dado() * 3, rz: dado.entre(-0.3, 0.3) }, dado);
  });
  mantoDeTierra(m, x + 0.1, top + 0.035, z, 1.15, 1.05, 0.13, dado, "#7d756b");
  vieja(m, "madera", (b) => {
    for (let k = 0; k < 6; k++) maderoRoto(b, { x: x + dado.entre(-0.7, 0.8), y: top + 0.13 + k * 0.01, z: z - 0.8 + k * 0.32, ry: 0.5 + dado.entre(-0.4, 0.4), rz: dado.entre(-0.12, 0.12) }, dado.entre(0.5, 1.1), 0.05, 0.05, dado.de(["#4b4038", "#6c4a2e", "#7a5535"]), dado, { dos: true, redondo: true });
    // una de las varas quedó tirada a su lado
    maderoRoto(b, { x: x + 2.15, y: 0.06, z: z + 0.95, ry: 1.38 }, 2.5, 0.1, 0.1, "#7a5535", dado, { redondo: true });
  });
  vieja(m, "barro", (b) => tiestos(b, x + 0.5, top + 0.06, z + 0.6, 0.6, 5, dado));
  escombros(m, x + 0.7, z - 2.45, 3.1, 1.0, 9, dado, { tablas: 1, matas: 3 });
  escombros(m, x + 2.5, z + 0.1, 1.1, 2.6, 6, dado, { tablas: 0, matas: 2, manto: 0 });
  for (const [dx, dz, s] of [[1.86, 1.86, 0.42], [1.9, -0.5, 0.3], [-1.9, 1.8, 0.36], [1.3, 2.1, 0.32], [-1.2, 2.0, 0.3], [0.95, 2.9, 0.3]]) maleza(m, x + dx, 0, z + dz, s, dado);
}

/** El mar de bronce que Acaz quitó de sobre los bueyes y puso sobre el suelo de piedra (2 Reyes 16:17). `tazon` arma el de siempre. */
export function ruinaDelMar(m: GeoBuilder, x: number, z: number, tazon: (b: GeoBuilder) => void) {
  const dado = dadoDe(1617);
  mantoDeTierra(m, x + 0.4, 0, z, 2.6, 2.5, 0.045, dado);
  macizo(m, x, 0, z, 3.3, 3.3, 0.9, 2, dado);
  vieja(m, "bronce", tazon, { cantos: 0.01, fuerza: 1.1, en: { y: -0.05 } });
  // el sarro que dejó el agua: una raya hasta donde llegaba y otra más abajo, de cuando se fue secando
  for (const [y0, r0, r1, ancho, color] of [[1.885, 2.05, 2.03, 0.06, "#bfb392"], [1.6, 1.965, 1.93, 0.05, "#988d70"]] as const) {
    const A = 72, p: number[] = [], ix: number[] = [], f = y0 * 7;
    for (let a = 0; a <= A; a++) {
      const t = (a / A) * Math.PI * 2, alto = ancho * Math.max(0.02, 2.6 * ruido2(Math.cos(t) * 7 + f, Math.sin(t) * 7) - 0.45);
      p.push(Math.cos(t) * (r1 - 0.012), y0 - alto * 0.5, Math.sin(t) * (r1 - 0.012), Math.cos(t) * (r0 - 0.012), y0 + alto * 0.5, Math.sin(t) * (r0 - 0.012));
      if (a < A) ix.push(a * 2, a * 2 + 2, a * 2 + 1, a * 2 + 1, a * 2 + 2, a * 2 + 3);
    }
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3)).setIndex(ix);
    g.computeVertexNormals();
    m.con("revoque").add(g, color, { x, z });
  }
  m.con(null);
  // adentro no hay agua: el barro seco, la marca de donde llegaba y las hojas que cayeron
  mantoDeTierra(m, x - 0.1, 1.1, z + 0.1, 1.18, 1.12, 0.09, dado, "#8f8263");
  vieja(m, "piedra", (b) => {
    for (let k = 0; k < 7; k++) {
      const s = dado.entre(0.06, 0.14), a = dado() * 6.28, l = dado.entre(0.2, 0.95);
      b.con("sillar").add(guijarro(dado(), 1), piedraSuelta(C.piedraOsc, dado(), dado()), { x: x + Math.cos(a) * l, y: 1.16 + s * 0.4, z: z + Math.sin(a) * l, ry: dado() * 3, sx: s * 1.2, sy: s * 0.8, sz: s });
    }
  });
  vieja(m, "madera", (b) => {
    for (let k = 0; k < 3; k++) maderoRoto(b, { x: x + dado.entre(-0.5, 0.5), y: 1.2, z: z - 0.45 + k * 0.42, ry: 0.4 + dado.entre(-0.3, 0.3), rz: dado.entre(-0.1, 0.1) }, dado.entre(0.5, 0.9), 0.035, 0.035, "#6c4a2e", dado, { dos: true, redondo: true });
  });
  maleza(m, x + 0.35, 1.14, z + 0.5, 0.3, dado, true);
  maleza(m, x - 0.5, 1.14, z - 0.2, 0.24, dado, true);
  escombros(m, x + 2.7, z - 1.4, 1.5, 1.5, 6, dado, { tablas: 1, matas: 3, tiestos: 4 });
  for (const [dx, dz, s] of [[1.75, 1.2, 0.36], [1.72, 0.1, 0.26], [0.9, 1.8, 0.34], [-0.7, 1.78, 0.28], [1.78, -0.7, 0.3]]) maleza(m, x + dx, 0, z + dz, s, dado);
}

/**
 * Las diez basas, sin sus fuentes: el rey Acaz les cortó los tableros y les quitó las fuentes (2 Reyes 16:17). `armazon` arma lo
 * que quedó de una (con sus cuatro ruedas o sin una) y `fuente`, la fuente que llevaba.
 */
export function ruinaDeLasBasas(m: GeoBuilder, lugares: readonly Punto[], armazon: (b: GeoBuilder, coja: boolean) => void, fuente: (b: GeoBuilder) => void) {
  const dado = dadoDe(1617);
  lugares.forEach(([x, z], k) => {
    const s = Math.sign(z), volcada = k === 3 || k === 8, coja = k % 4 === 1;
    mantoDeTierra(m, x + 0.1, 0, z - s * 0.15, 0.78, 0.68, 0.03, dado);
    vieja(m, "bronce", (b) => armazon(b, coja || volcada), {
      cantos: 0.012,
      en: volcada ? { x, y: 0.36, z: z - s * 0.06, ry: dado.entre(-0.4, 0.4), rz: s * 1.52 } : { x, y: coja ? -0.035 : 0, z, ry: dado.entre(-0.12, 0.12), rx: coja ? 0.17 : 0, rz: coja ? 0.12 : 0 },
    });
    // las fuentes que no se llevaron: boca abajo o recostadas entre basa y basa
    if (k % 3 === 0) vieja(m, "bronce", fuente, { cantos: 0, en: k % 2 ? { x: x + 0.82, y: 0.275, z: z - s * 0.1, rx: Math.PI, ry: k } : { x: x + 0.94, y: 0.16, z: z - s * 0.2, rz: 0.92, ry: 0.6 } });
    if (k % 2) escombros(m, x + 0.6, z - s * 0.25, 0.9, 0.5, 2, dado, { tablas: 0, matas: 1, manto: 0, grande: 0.7 });
    else maleza(m, x + dado.entre(-0.45, 0.45), 0, z + s * 0.34, dado.entre(0.2, 0.34), dado);
  });
}

/** La leñera caída: los postes que quedan, el techo de cañas y barro en el suelo y la leña podrida. */
export function ruinaDeLaLenera(m: GeoBuilder, x: number, z: number) {
  const dado = dadoDe(1013);
  mantoDeTierra(m, x, 0, z + 0.3, 2.9, 2.0, 0.06, dado);
  vieja(m, "piedra", (b) => {
    for (const dx of [-1.75, 1.75]) for (const dz of [-1.05, 1.05]) b.con("sillar").box(0.36, 0.16, 0.36, C.piedraOsc, { x: x + dx, y: 0.08, z: z + dz });
  }, { cantos: 0.03 });
  vieja(m, "madera", (b) => {
    // los postes: uno en pie, otro quebrado a media altura, dos tocones
    b.con("viga").cyl(0.085, 0.1, 2.1, "#7a5535", { x: x - 1.75, y: 1.19, z: z - 1.05, rz: 0.05 }, 10);
    for (const [dx, dz, l] of [[1.75, -1.05, 1.15], [-1.75, 1.05, 0.5], [1.75, 1.05, 0.34]]) maderoRoto(b, { x: x + dx, y: 0.16 + l / 2, z: z + dz, rz: Math.PI / 2 }, l, 0.18, 0.18, "#7a5535", dado, { redondo: true });
    // las tablas del fondo: unas enteras, otras quebradas, otras ya no están
    for (let k = 0; k < 12; k++) {
      if (k === 4 || k === 7 || k === 8) continue;
      const l = [1.9, 1.86, 1.2, 0.8, 0, 1.5, 0.6, 0, 0, 1.0, 1.35, 0.9][k];
      maderoRoto(b, { x: x - 1.61 + k * 0.293, y: l / 2 + 0.02, z: z - 1.08 - (k === 5 ? 0.06 : 0), rx: k === 5 ? 0.07 : 0, rz: Math.PI / 2 + (k === 9 ? 0.09 : 0) }, l, 0.27, 0.05, dado.de(["#704829", "#7a5535", "#6c4a2e"]), dado);
    }
    // el techo caído de frente: las vigas y las cañas, inclinadas
    for (const [dx, dz, ry, l] of [[-0.1, 0.62, 0.06, 3.7], [0.3, -0.35, -0.1, 2.9]]) maderoRoto(b, { x: x + dx, y: dz > 0 ? 0.26 : 0.72, z: z + dz, ry, rz: dz > 0 ? 0.05 : -0.08 }, l, 0.15, 0.15, "#6c4a2e", dado, { dos: true });
    for (let k = 0; k < 10; k++) {
      const l = dado.entre(1.2, 2.2);
      maderoRoto(b, { x: x - 1.6 + k * 0.36 + dado.entre(-0.06, 0.06), y: 0.62 + dado.entre(-0.03, 0.05), z: z + 0.12, ry: Math.PI / 2 + dado.entre(-0.12, 0.12), rz: 0.36 + dado.entre(-0.05, 0.05) }, l, 0.085, 0.085, dado.de(["#7a5535", "#6c4a2e", "#86613d"]), dado, { dos: true, redondo: true });
    }
  });
  // las placas de barro y paja que lo cubrían
  vieja(m, "barro", (b) => {
    for (const [dx, dz, w, d, corre] of [
      [-1.35, -0.1, 0.72, 0.8, 0], [-0.7, 0.42, 0.66, 0.6, 0.06], [-0.15, -0.2, 0.6, 0.72, 0.02], [0.5, 0.36, 0.78, 0.66, 0.08], [1.15, -0.14, 0.7, 0.86, 0], [1.5, 0.62, 0.5, 0.44, 0.1],
    ]) {
      const ry = dado.entre(-0.5, 0.5), rx = 0.36 + dado.entre(-0.1, 0.1), rz = dado.entre(-0.12, 0.12), y = 0.74 - dz * 0.36 + corre;
      // abajo la paja, que asoma por la orilla; encima, el barro cuarteado
      sillarRoto(b, w, 0.05, d, dado.tono("#a98f5e", 0.08), { x: x + dx, y, z: z + dz, rx, ry, rz }, dado, 2, "paja");
      sillarRoto(b, w * 0.9, 0.1, d * 0.88, dado.tono("#a8916c", 0.08), { x: x + dx, y: y + 0.07, z: z + dz + 0.02, rx, ry, rz }, dado, 3, "terrado");
    }
    // los terrones que se deshicieron
    for (let k = 0; k < 9; k++) {
      const s = dado.entre(0.12, 0.26);
      sillarRoto(b, s * 1.3, s * 0.5, s, dado.tono("#a8916c", 0.1), { x: x + dado.entre(-1.9, 1.9), y: s * 0.2, z: z + dado.entre(0.85, 1.6), rx: dado.entre(-0.3, 0.3), ry: dado() * 3, rz: dado.entre(-0.3, 0.3) }, dado, 2, "terrado");
    }
  }, { fuerza: 0.7 });
  // la leña regada y el tajo volcado
  vieja(m, "madera", (b) => {
    for (let k = 0; k < 11; k++) {
      const l = dado.entre(0.5, 0.95), r = dado.entre(0.06, 0.09), px = x + dado.entre(-2, 2.1), pz = z + dado.entre(1.15, 1.75), ry = dado.entre(-0.6, 0.6);
      const y = r * 0.9 + (k % 3 === 2 ? r * 1.5 : 0);
      b.con("corteza").add(new THREE.CylinderGeometry(r, r * 0.93, l, 8, 1, true), dado.tono("#80603f", 0.14), { x: px, y, z: pz, ry, rz: Math.PI / 2 });
      for (const q of [-1, 1]) b.con("cedro").add(new THREE.CircleGeometry(r * (q < 0 ? 0.98 : 0.92), 8), "#b8935f", { x: px + (q * Math.cos(ry) * l) / 2, y, z: pz - (q * Math.sin(ry) * l) / 2, ry: ry + (q * Math.PI) / 2 });
    }
    poner(b, { x: x + 2.35, y: 0.27, z: z + 0.75, ry: 0.5, rz: Math.PI / 2 - 0.05 }, (q) => {
      q.con("corteza").lathe([[0.31, 0], [0.27, 0.1], [0.265, 0.44]], "#7d6248", {}, 14);
      q.con("cedro").add(new THREE.CircleGeometry(0.265, 14), "#b8935f", { y: 0.44, rx: -Math.PI / 2 }).add(new THREE.CircleGeometry(0.31, 14), "#a9875a", { rx: Math.PI / 2 });
    }, { cantos: 0 });
  });
  for (let k = 0; k < 9; k++) maleza(m, x + dado.entre(-2.2, 2.2), 0, z + dado.de([1.3, 1.5, 1.8, -0.8]) + dado.entre(-0.15, 0.15), dado.entre(0.22, 0.44), dado);
}

/** La prensa rota: la pila con un pedazo menos, la muela caída, la viga partida y las vasijas quebradas. */
export function ruinaDeLaPrensa(m: GeoBuilder, x: number, z: number) {
  const dado = dadoDe(820);
  mantoDeTierra(m, x + 0.1, 0, z, 2.2, 1.7, 0.05, dado);
  vieja(m, "piedra", (b) => {
    // la pila: la pared falta hacia el oriente
    const c = cascaron([[1.0, 0], [1.03, 0.06], [0.98, 0.12], [0.97, 0.44], [1.04, 0.52], [1.03, 0.6]], 0.2, (a) => 1 - 0.72 * Math.exp(-(((a - 0.35) / 0.42) ** 2)) - 0.08 * Math.max(0, Math.sin(a * 9 + 1)), 40, 6);
    b.con("sillar").add(c.afuera, "#c2b496", { x, z });
    b.add(c.adentro, "#b3a588", { x, z });
    b.con("sillar").add(c.orilla, "#cbbd9e", { x, z });
    b.con("sillar").lathe([[0.24, 0.2], [0.2, 0.36], [0.15, 0.5], [0, 0.56]], "#c2b496", { x: x - 0.05, z }, 12);
    // el pedazo que se le cayó y la muela, recostada en la pila
    sillarRoto(b, 0.62, 0.24, 0.5, "#c2b496", { x: x + 1.32, y: 0.12, z: z + 0.52, ry: 0.5, rz: 0.12 }, dado, 2);
    b.con("sillar").lathe([[0, -0.13], [0.36, -0.13], [0.42, -0.09], [0.42, 0.09], [0.36, 0.13], [0, 0.13]], "#b8ab90", { x: x + 0.62, y: 0.52, z: z + 0.95, rx: 1.12, rz: 0.3 }, 24);
    b.con("sillar").add(guijarro(0.3, 2), "#b3a68c", { x: x + 1.2, y: 0.17, z: z - 0.85, ry: 1, sx: 0.23, sy: 0.21, sz: 0.22 });
    b.add(guijarro(0.7, 2), "#a99c83", { x: x + 0.72, y: 0.16, z: z - 1.05, ry: 2.4, sx: 0.24, sy: 0.2, sz: 0.21 });
    b.con("sillar").box(0.34, 0.95, 0.2, "#c2b496", { x: x - 1.2, y: 0.47, z: z - 1.14 });
    sillarRoto(b, 0.34, 0.6, 0.2, "#c2b496", { x: x - 1.2, y: 0.3, z: z - 0.72 }, dado, 1);
  }, { cantos: 0.02 });
  mantoDeTierra(m, x, 0.24, z, 0.82, 0.8, 0.12, dado, "#8c7d5d");
  vieja(m, "madera", (b) => {
    maderoRoto(b, { x: x - 0.55, y: 0.1, z: z - 0.98, ry: 0.06, rz: 0.04 }, 1.5, 0.19, 0.19, "#7a5535", dado, { redondo: true });
    maderoRoto(b, { x: x + 0.42, y: 0.16, z: z - 0.78, ry: Math.PI - 0.5, rz: -0.12 }, 1.05, 0.17, 0.17, "#7a5535", dado, { redondo: true });
    for (const [dx, dz, y, r] of [[-0.62, -0.55, 0.05, 0.12], [-0.5, -0.46, 0.13, -0.16]]) b.con("cesta").cyl(0.27, 0.25, 0.08, "#8f7040", { x: x + dx, y, z: z + dz, rz: r }, 18);
  });
  vieja(m, "barro", (b) => {
    vasijaRota(b, { x: x + 1.45, y: 0.17, z: z - 0.25, ry: 0.5, rz: 1.45, sx: 1.1, sy: 1.1, sz: 1.1 }, dado, { tiestos: 6 });
    vasijaRota(b, { x: x + 1.5, y: 0, z: z + 1.05, sx: 1.05, sy: 1.05, sz: 1.05 }, dado, { tinaja: true, tiestos: 4, color: "#a9694a" });
  });
  escombros(m, x + 0.3, z - 0.3, 3.0, 2.0, 5, dado, { tablas: 0, matas: 3, manto: 0 });
  for (const [dx, dz, s] of [[0.86, 0.5, 0.34], [-0.1, 0.05, 0.3], [1.1, -0.35, 0.3], [-1.0, 0.85, 0.36], [0.2, 1.12, 0.3]]) maleza(m, x + dx, dx ** 2 + dz ** 2 < 0.4 ? 0.3 : 0, z + dz, s, dado);
}

/** El horno desplomado: el ruedo de piedra y media cúpula, con el hollín de adentro a la vista. */
export function ruinaDelHorno(m: GeoBuilder, x: number, z: number) {
  const dado = dadoDe(2629), cx = x - 0.4;
  mantoDeTierra(m, x + 0.2, 0, z, 2.3, 1.7, 0.05, dado);
  vieja(m, "piedra", (b) => brocal(b, { x: cx, z }, 0.9, 0.36, 15, 2, "#b9ab8e", { grueso: 0.18, capa: "campo", desparejo: 0.6 }));
  // la cúpula sigue en pie al fondo y falta hacia donde se mira
  const c = cascaron([[0.94, 0.34], [0.965, 0.55], [0.93, 0.82], [0.83, 1.08], [0.66, 1.29], [0.42, 1.43], [0.22, 1.48]], 0.12, (a) => 0.47 - 0.42 * Math.cos(a - 0.5) + 0.06 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 11), detalleModesto() ? 26 : 40, 9);
  vieja(m, "barro", (b) => {
    b.con("revoque").add(c.afuera, "#bb8762", { x: cx, z });
    b.add(c.orilla, "#c99a74", { x: cx, z });
    // los pedazos que cayeron
    for (let k = 0; k < 9; k++) {
      const s = dado.entre(0.24, 0.5), a = dado.entre(-0.7, 1.7), l = dado.entre(0.95, 1.65);
      sillarRoto(b, s, 0.12, s * dado.entre(0.6, 0.9), dado.tono("#bb8762", 0.07), { x: cx + Math.cos(a) * l, y: 0.09, z: z + Math.sin(a) * l * 0.85, rx: dado.entre(-0.5, 0.5), ry: dado() * 3, rz: dado.entre(-0.4, 0.4) }, dado, 2, "revoque");
    }
    vasijaRota(b, { x: x + 1.5, y: 0.16, z: z - 0.55, ry: 2.2, rz: 1.5 }, dado, { tiestos: 6 });
  }, { fuerza: 0.75 });
  m.con("revoque").add(c.adentro, "#4a3a30", { x: cx, z });
  m.con(null);
  mantoDeTierra(m, cx, 0.32, z, 0.8, 0.8, 0.13, dado, "#6f665c");
  // la mesa de amasar, coja
  vieja(m, "madera", (b) => {
    for (let k = 0; k < 3; k++) maderoRoto(b, { x: x + 0.95, y: 0.36, z: z + 0.32 + k * 0.2, rz: 0.42, ry: dado.entre(-0.03, 0.03) }, [1.45, 1.1, 1.3][k], 0.05, 0.19, "#a06f42", dado);
    for (const dz of [0.3, 0.72]) b.con("cedro").lathe([[0.04, 0], [0.055, 0.04], [0.034, 0.1], [0.043, 0.3], [0.05, 0.62]], "#704829", { x: x + 1.42, z: z + dz }, 9);
  });
  escombros(m, x + 0.9, z - 0.2, 2.2, 1.9, 6, dado, { colores: ["#b07a52", C.piedraOsc, "#a9876a"], tablas: 1, matas: 4, manto: 0 });
  maleza(m, cx + 0.25, 0.4, z + 0.2, 0.34, dado);
  maleza(m, cx - 0.2, 0.42, z - 0.3, 0.26, dado, true);
}

/** La cámara del incienso, sin techo, con el toldo caído delante. */
export function ruinaDelIncienso(m: GeoBuilder, x: number, z: number) {
  const dado = dadoDe(3034);
  cuartoEnRuinas(m, x, z - 0.2, 3.0, 1.8, dado, { hilada: 0.44, largo: 0.8, grueso: 0.28, puertas: [0], vano: 0.8, alto: (lado, u) => [0.75 + 0.75 * (1 - u) ** 2, 0.7 + 0.9 * u, 1.75 - 0.75 * u, 1.75][lado] + 0.32 * Math.sin(u * 11 + lado * 2) });
  techoCaido(m, x + 0.1, 0.1, z - 0.2, 2.2, 1.1, dado, { vigas: 3, placas: 4 });
  mantoDeTierra(m, x + 0.1, 0, z + 1.15, 2.0, 0.95, 0.05, dado);
  telaCaida(m, x + 1.2, 0.01, z + 1.02, 1.7, 0.9, "#8d5147", dado);
  vieja(m, "madera", (b) => {
    maderoRoto(b, { x: x - 1.42, y: 0.42, z: z + 1.6, rz: Math.PI / 2 }, 0.84, 0.08, 0.08, "#7a5535", dado, { redondo: true });
    maderoRoto(b, { x: x + 1.3, y: 0.1, z: z + 1.5, ry: 0.12, rz: 0.03 }, 1.6, 0.075, 0.075, "#7a5535", dado, { redondo: true });
  });
  vieja(m, "barro", (b) => {
    vasijaRota(b, { x: x + 1.72, y: 0.15, z: z + 0.75, ry: 1, rz: 1.5, sx: 0.95, sy: 0.95, sz: 0.95 }, dado);
    vasijaRota(b, { x: x - 0.85, y: 0, z: z + 0.98, sx: 0.8, sy: 0.8, sz: 0.8 }, dado, { tiestos: 3, color: "#a9694a" });
  });
  escombros(m, x - 0.1, z + 1.05, 3.0, 0.7, 7, dado, { tablas: 1, matas: 4, manto: 0 });
  escombros(m, x + 0.2, z - 0.2, 2.0, 0.9, 5, dado, { y: 0.1, tablas: 0, matas: 3, manto: 0 });
}

/** Las cámaras de los diezmos, sin techo: los muros a medio caer, las divisiones y lo que salió por las puertas. */
export function ruinaDeLasCamaras(m: GeoBuilder, x: number, z: number) {
  const dado = dadoDe(3111), w = 8, d = 2.3;
  const sube = (u: number) => 0.34 * Math.sin(u * 17 + 0.6) + 0.22 * Math.sin(u * 31 + 2);
  cuartoEnRuinas(m, x, z, w, d, dado, {
    hilada: 0.5, puertas: [-3, -1, 1, 3], divisiones: [-2, 0, 2],
    alto: (lado, u) => lado === 0 ? 1.05 + 0.9 * Math.abs(u - 0.42) + sube(u) : lado === 1 ? 1.0 + 0.7 * u : lado === 2 ? 2.15 - 0.55 * Math.sin(u * 5.2) + sube(u) : 2.0 - 0.5 * u,
  });
  for (const [dx, v, p] of [[-3, 2, 3], [-1, 3, 4], [1, 2, 2], [3, 3, 4]]) techoCaido(m, x + dx, 0.1, z, 1.5, 1.5, dado, { vigas: v, placas: p });
  mantoDeTierra(m, x, 0, z + 1.75, 4.6, 1.15, 0.06, dado);
  escombros(m, x - 1.4, z + 1.75, 4.2, 1.1, 11, dado, { tablas: 2, matas: 5, tiestos: 6, manto: 0 });
  escombros(m, x + 2.5, z + 1.7, 3.0, 1.0, 8, dado, { tablas: 2, matas: 4, manto: 0 });
  escombros(m, x + 0.3, z, 6.6, 1.2, 10, dado, { y: 0.1, tablas: 0, matas: 7, manto: 0 });
  vieja(m, "barro", (b) => {
    for (const q of [-1, 1]) vasijaRota(b, { x: x + q * 4.35, y: q < 0 ? 0.2 : 0, z: z + d / 2 + 0.35, ry: 2.1, rz: q < 0 ? 1.4 : 0, sx: 1.05, sy: 1.05, sz: 1.05 }, dado, { tinaja: true, tiestos: 6 });
  });
}

/** El estrado de los cantores, con las losas corridas y una lira olvidada (`lira` la arma). */
export function ruinaDelCoro(m: GeoBuilder, x: number, z: number, lira: (b: GeoBuilder) => void) {
  const dado = dadoDe(2925), w = 5.2, d = 2.8;
  mantoDeTierra(m, x, 0, z - 0.4, 3.5, 2.3, 0.05, dado);
  macizo(m, x, 0, z, w, d, 0.46, 2, dado, { largo: 0.98, corridas: 0.42 });
  // lo que queda de la pared de atrás y de las gradas
  vieja(m, "piedra", (b) => {
    for (let f = 0; f < 3; f++) {
      const n = 7, corre = f % 2 ? 0.5 : 0;
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5 + corre) / n, hasta = [2.7, 1.9, 0.8, 0.2, 0.9, 1.7, 2.9, 2.2][Math.min(7, Math.round(u * 7))];
        if (f >= hasta || u > 1) continue;
        const t = { x: x - w / 2 + u * w, y: 0.45 + 0.16 + f * 0.32, z: z + d / 2 - 0.15 }, color = piedraSuelta(C.piedra, dado(), dado());
        if (f + 1 > hasta) sillarRoto(b, w / n - 0.014, 0.31, 0.28, color, t, dado, 1);
        else b.con("sillar").box(w / n - 0.014, 0.31, 0.28, color, t);
      }
    }
    for (const [dx, i, l] of [[-0.55, 0, 0.9], [0.5, 0, 0.85], [-0.4, 1, 1.0], [0.6, 2, 0.7]]) sillarRoto(b, l, 0.18, 0.32, piedraSuelta(C.piedraOsc, dado(), dado()), { x: x + dx, y: 0.09 + (2 - i) * 0.05, z: z - d / 2 - 0.2 - i * 0.32, ry: dado.entre(-0.14, 0.14), rx: dado.entre(-0.1, 0.1) }, dado, 1);
  }, { cantos: 0.02 });
  mantoDeTierra(m, x + 1.1, 0.462, z - 0.2, 1.15, 0.85, 0.04, dado);
  mantoDeTierra(m, x - 1.6, 0.462, z + 0.5, 0.85, 0.7, 0.05, dado);
  vieja(m, "madera", lira, { cantos: 0, en: { x: x + 0.75, y: 0.52, z: z - 0.1, rx: -Math.PI / 2 + 0.08, rz: 0.7 } });
  vieja(m, "bronce", (b) => void b.con("metal").lathe([[0, 0.03], [0.05, 0.035], [0.07, 0.012], [0.17, 0.004], [0.175, 0], [0, 0.01]], C.oro, { x: x + 1.75, y: 0.5, z: z + 0.32, rx: 0.12, rz: 0.1 }, 22), { fuerza: 0.7 });
  escombros(m, x - 0.6, z + 0.2, 4.0, 1.9, 8, dado, { y: 0.46, tablas: 1, matas: 4, manto: 0 });
  escombros(m, x + 0.2, z - 1.95, 4.6, 0.9, 7, dado, { tablas: 1, matas: 5, manto: 0 });
  for (const dx of [-2.2, -0.75, 0.4, 1.6, 2.5]) maleza(m, x + dx, dx > 2 ? 0 : 0.44, z + dado.entre(-1, 0.9), dado.entre(0.24, 0.4), dado);
}

/** El lugar de enseñanza caído: el estrado, las columnas quebradas y el muro del fondo a medias. */
export function ruinaDeLaEnsenanza(m: GeoBuilder, x: number, z: number) {
  const dado = dadoDe(3021);
  mantoDeTierra(m, x, 0, z + 0.2, 3.1, 2.0, 0.05, dado);
  macizo(m, x, 0, z + 0.3, 4.7, 2.5, 0.18, 1, dado, { corridas: 0.5 });
  vieja(m, "piedra", (b) => {
    // los tocones de las columnas, cada uno hasta donde se quebró
    for (const [dx, h] of [[-1.9, 1.7], [-0.65, 0.55], [0.65, 0.95], [1.9, 0.32]]) {
      b.con("sillar").box(0.46, 0.08, 0.46, C.piedraClara, { x: x + dx, y: 0.22, z: z - 0.55 });
      b.lathe([[0.215, 0], [0.235, 0.04], [0.21, 0.08], [0.17, 0.1]], C.piedraClara, { x: x + dx, y: 0.26, z: z - 0.55 }, 16);
      const f = dado() * 6, c = cascaron([[0.165, 0], [0.16, h * 0.5], [0.155, h]], 0.13, (a) => 0.9 + 0.1 * Math.sin(a + f) - 0.06 * Math.abs(Math.sin(a * 2.5 + f)), 16, 4);
      b.con("sillar").add(c.afuera, C.piedraClara, { x: x + dx, y: 0.34, z: z - 0.55 });
      b.con("sillar").add(c.orilla, C.piedraClara, { x: x + dx, y: 0.34, z: z - 0.55 });
      b.cyl(0.05, 0.05, 0.03, C.piedraOsc, { x: x + dx, y: 0.34 + h * 0.84, z: z - 0.55 }, 8);
    }
    // el muro del fondo
    for (let f = 0; f < 4; f++)
      for (let k = 0; k < 4; k++) {
        const hasta = [4, 2.4, 1.2, 2.9][k];
        if (f >= hasta) continue;
        const t = { x: x - 1.725 + k * 1.15, y: 0.18 + 0.28 + f * 0.56, z: z + 1.4 };
        if (f + 1 > hasta) sillarRoto(b, 1.13, 0.55, 0.25, piedraSuelta(C.piedra, dado(), dado()), t, dado, 1);
        else b.con("sillar").box(1.14, 0.55, 0.25, piedraSuelta(C.piedra, dado(), dado()), t);
      }
    // el asiento del maestro, volcado
    b.con("sillar").box(1.05, 0.42, 0.6, C.piedraClara, { x: x + 0.1, y: 0.39, z: z + 0.95 });
    sillarRoto(b, 1.0, 0.72, 0.14, C.piedraClara, { x: x + 0.1, y: 0.27, z: z + 0.42, rx: -1.38, ry: 0.12 }, dado, 1);
  }, { cantos: 0.03 });
  columnaCaida(m, { x: x + 0.05, y: 0.18, z: z - 0.05, ry: -0.16 }, 0.16, 3, dado);
  columnaCaida(m, { x: x - 1.6, y: 0.0, z: z - 1.0, ry: 0.1 }, 0.16, 2, dado);
  vieja(m, "madera", (b) => {
    maderoRoto(b, { x: x - 0.9, y: 0.3, z: z + 0.75, ry: 0.5, rz: 0.1 }, 1.9, 0.14, 0.14, "#7a5535", dado, { redondo: true });
    maderoRoto(b, { x: x + 1.35, y: 0.27, z: z + 0.7, ry: -0.9, rz: 0.06 }, 1.5, 0.12, 0.12, "#6c4a2e", dado, { redondo: true, dos: true });
  });
  escombros(m, x + 0.4, z + 0.2, 4.0, 1.8, 8, dado, { y: 0.18, tablas: 1, matas: 5, manto: 0 });
  for (const [dx, dz, s] of [[-2.3, -0.4, 0.4], [2.35, 0.6, 0.36], [-1.1, -0.95, 0.32], [1.2, -0.95, 0.3], [2.2, -0.8, 0.34]]) maleza(m, x + dx, 0, z + dz, s, dado);
}

/** Ante la puerta cerrada del atrio: la tierra que se juntó al pie de las hojas, piedras y monte. */
export function ruinaDeLaPuerta(m: GeoBuilder, x: number, medio: number, quicio: number) {
  const dado = dadoDe(293);
  mantoDeTierra(m, quicio - 0.55, 0, 0, 0.85, medio * 1.02, 0.09, dado);
  escombros(m, x, 0, 1.9, 3.4, 7, dado, { tablas: 2, matas: 3, tiestos: 5, manto: 0.03, grande: 0.8 });
  for (let k = 0; k < 7; k++) maleza(m, quicio - 0.14 - dado.entre(0, 0.2), 0, -medio + 0.2 + (k * (medio * 2 - 0.4)) / 6 + dado.entre(-0.12, 0.12), dado.entre(0.24, 0.46), dado);
}

/** La basura que sacaron de la casa de Jehová (2 Crónicas 29:16), amontonada en el pórtico, con los utensilios que quebró Acaz (28:24). */
export function ruinaDelPortico(m: GeoBuilder, x: number, y: number) {
  const dado = dadoDe(2824);
  escombros(m, x, -1.75, 1.2, 1.6, 6, dado, { y, tablas: 3, matas: 1, tiestos: 5, manto: 0.05, grande: 0.8 });
  escombros(m, x + 0.1, 1.7, 1.1, 1.5, 5, dado, { y, tablas: 2, matas: 1, tiestos: 5, manto: 0.05, grande: 0.7 });
  mantoDeTierra(m, x - 0.25, y, 0, 0.55, 1.0, 0.03, dado);
  utensiliosQuebrados(m, x + 0.12, y, -0.9, dado, 3);
  utensiliosQuebrados(m, x - 0.05, y, 1.0, dado, 2);
}

/** Los utensilios de oro y de bronce que quebró el rey Acaz (2 Crónicas 28:24): tazones partidos, una pala y una lámpara sin pie. */
export function utensiliosQuebrados(m: GeoBuilder, x: number, y: number, z: number, dado: Dado, n: number) {
  vieja(m, "bronce", (b) => {
    for (let k = 0; k < n; k++) {
      const a = dado() * 6.28, l = dado.entre(0.1, 0.5), f = dado() * 6.28, s = dado.entre(0.8, 1.25), color = dado.de([C.oro, C.bronce, C.oroOsc]);
      const c = cascaron([[0.05, 0], [0.1, 0.012], [0.15, 0.05], [0.165, 0.1]], 0.012, (q) => 0.72 + 0.34 * Math.sin(q + f) + 0.08 * Math.sin(q * 5), 14, 3);
      const t: Tf = { x: x + Math.cos(a) * l, y: y + 0.03, z: z + Math.sin(a) * l, rx: dado.entre(-0.5, 0.5), ry: dado() * 3, rz: dado.entre(-0.6, 0.6), sx: s, sy: s, sz: s };
      b.con("metal").add(c.afuera, color, t);
      b.add(c.adentro, new THREE.Color(color).multiplyScalar(0.8), t);
      b.add(c.orilla, color, t);
    }
    // la vara de una lámpara, doblada
    b.con("metal").add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(v3(-0.36, 0.025, 0), v3(0.05, 0.03, 0.02), v3(0.2, 0.05, 0.3)), 9, 0.02, 6), C.oroOsc, { x: x + 0.1, y, z: z + 0.1, ry: dado() * 6 });
    for (let k = 0; k < 3; k++) b.sphere(0.034, C.oro, { x: x + dado.entre(-0.4, 0.4), y: y + 0.025, z: z + dado.entre(-0.4, 0.4), sy: 0.7 }, 8, 6);
  }, { fuerza: 0.62 });
}

/** Adentro de la casa, donde faltan el candelero, la mesa o el altar del incienso: el polvo, la madera rota y lo que quedó de los utensilios. */
export function ruinaDeAdentro(m: GeoBuilder, x: number, y: number, z: number, semilla: number) {
  const dado = dadoDe(semilla);
  mantoDeTierra(m, x, y, z, 0.95, 0.78, 0.035, dado, "#a8946c");
  vieja(m, "madera", (b) => {
    const rumbo = dado() * 3;
    for (let k = 0; k < 4; k++) maderoRoto(b, { x: x + dado.entre(-0.45, 0.45), y: y + 0.045 + k * 0.012, z: z + dado.entre(-0.4, 0.35), ry: rumbo + dado.entre(-0.4, 0.4), rz: dado.entre(-0.08, 0.08) }, dado.entre(0.35, 0.8), 0.04, dado.entre(0.09, 0.15), dado.de([C.cedro, "#7a5535"]), dado, { dos: true });
  });
  vieja(m, "barro", (b) => tiestos(b, x + dado.entre(-0.2, 0.2), y, z + dado.entre(-0.2, 0.2), 0.5, 4, dado));
  utensiliosQuebrados(m, x, y, z, dado, 2);
}
