/**
 * Las formas del campamento: el tabernáculo con su atrio (Éxodo 26, 27 y 36), las tiendas de pelo de cabra, la gente y la fogata.
 * Cada punto lleva dos marcas en su `uv`: cuánto toma el color de su tribu (x) y cuánto alumbra de noche (y; con signo menos, es un
 * brazo que se alza). Así todo usa un solo material y se dibuja de una vez.
 */
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, IcosahedronGeometry, LatheGeometry, Quaternion, SphereGeometry, Vector2, Vector3 } from "three";
import { junta, mueve, pinta } from "@/games/mesa3d/geometria";

type Punto = [number, number, number];
/** Color, cuánto toma del color de la tribu y cuánto alumbra de noche. */
type Tela = [string, number?, number?];
/** La marca se pone después de pintar. */
function marca(g0: BufferGeometry, color: string, tinte = 0, brilla = 0): BufferGeometry {
  const g = pinta(g0, color), n = g.getAttribute("position").count, uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) uv.set([tinte, brilla], i * 2);
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  return g;
}
/** Una tela: `f` dice dónde va cada punto (u y v de 0 a 1) y `de`, el color de cada cuadro; las franjas salen con el borde limpio. */
function lona(nu: number, nv: number, f: (u: number, v: number) => Punto, de: (i: number, j: number) => Tela): BufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], uv: number[] = [], a = new Vector3(), b = new Vector3(), c = new Color(), E = 1e-3;
  const normal = (u: number, v: number) => {
    const p = f(u + E, v), q = f(u - E, v), r = f(u, v + E), s = f(u, v - E);
    return a.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]).cross(b.set(r[0] - s[0], r[1] - s[1], r[2] - s[2])).normalize().toArray();
  };
  const red = Array.from({ length: nv + 1 }, (_, j) => Array.from({ length: nu + 1 }, (_, i) => ({ p: f(i / nu, j / nv), n: normal(i / nu, j / nv) })));
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const [hex, tinte = 0, brilla = 0] = de(i, j);
      c.set(hex);
      for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
        const q = red[j + y][i + x];
        pos.push(...q.p);
        nor.push(...q.n);
        col.push(c.r, c.g, c.b);
        uv.push(tinte, brilla);
      }
    }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  return g;
}
/** Un palo o una cuerda de un punto a otro. */
const palo = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r: number, color: string, lados = 5) => {
  const d = new Vector3(x1 - x0, y1 - y0, z1 - z0), l = d.length(), g = new CylinderGeometry(r * 0.8, r, l, lados, 1).translate(0, l / 2, 0);
  g.applyQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()));
  return marca(mueve(g, x0, y0, z0), color);
};
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------------------------------------------------------- las tiendas
/**
 * Una tienda de pelo de cabra: el techo cae entre sus palos, los lados bajan hasta el suelo y la puerta queda abierta al frente, con la
 * lámpara encendida por dentro. Mide cerca de 1 de ancho. `tono`: el color de la tela; las franjas son del color de la tribu.
 */
export function tienda(tono: string, franja: string, grande = false): BufferGeometry {
  const w = grande ? 0.56 : 0.5, d = grande ? 0.42 : 0.33, lomo = grande ? 0.72 : 0.5, alero = grande ? 0.34 : 0.21;
  // entre palo y palo la tela cuelga, y del lomo al alero cae en curva
  const alto = (u: number, v: number) => {
    const s = (u * 2) % 1, k = Math.abs(v * 2 - 1), cuelga = Math.sin(s * Math.PI) ** 2;
    const l = grande ? lomo * (1 - 0.3 * Math.abs(u * 2 - 1) ** 1.3) : lomo - 0.06 * cuelga;
    return mezcla(l, v < 0.5 ? alero * 0.8 : alero, 1 - (1 - k) ** 1.32) - 0.02 * cuelga * k;
  };
  const techo = lona(10, 12, (u, v) => [(u * 2 - 1) * w * (1 + 0.05 * Math.abs(v * 2 - 1)), alto(u, v), (v * 2 - 1) * d], (_, j) => {
    const k = j < 6 ? 5 - j : j - 6;
    return k === 1 || k === 2 ? ["#ffffff", 1] : k === 4 ? [franja, 0] : k === 5 ? ["#f4f4f4", grande ? 1 : 0.9] : [tono, grande ? 0.25 : 0];
  });
  const falda = (u0: number, u1: number, v: number, sale: number, n = 4) => lona(n, 2, (u, t) => { const uu = mezcla(u0, u1, u), z = (v * 2 - 1) * (d + sale * (1 - t)) + Math.sin(uu * 40) * 0.008 * (1 - t); return [(uu * 2 - 1) * w * (1.05 + 0.03 * (1 - t)), alto(uu, v) * t, z]; }, (_, j) => (j ? [tono, 0, 0.12] : ["#f0f0f0", 0.8, 0.05]));
  const lado = (u: number) => lona(6, 2, (v, t) => [(u * 2 - 1) * (w * (1 + 0.05 * Math.abs(v * 2 - 1)) + 0.05 * (1 - t)), alto(u, v) * t, (v * 2 - 1) * (d + 0.02 * (1 - t))], (_, j) => [j ? tono : franja, 0, 0.1]);
  const partes = [techo, falda(0, 1, 0, 0.05), falda(0, 0.3, 1, 0.03, 2), falda(0.7, 1, 1, 0.03, 2), lado(0), lado(1)];
  // adentro: de día, sombra; de noche, la luz de la lámpara. El piso no brilla: una raya encendida detrás de la llama parecía una cruz
  partes.push(lona(1, 1, (u, t) => [(u - 0.5) * w * 0.92, t * alero * 1.02, d * 0.62], () => ["#2b1a10", 0, 1]), lona(1, 1, (u, t) => [(u - 0.5) * w * 0.92, 0.012, mezcla(d * 1.08, d * 0.62, t)], () => ["#4a2f1c", 0, 0.1]));
  for (const u of grande ? [0.5] : [0, 0.5, 0.999]) partes.push(palo((u * 2 - 1) * w, 0, 0, (u * 2 - 1) * w, lomo + (grande ? 0.1 : 0.045), 0, 0.014, "#5d432b"));
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1], ...(grande ? [] : [[0, -1]])]) partes.push(palo(x * w * 1.04, alero * 0.94, z * d, x * (w + 0.17), 0, z * (d + 0.2), 0.0045, "#b89c6c", 3));
  if (grande) partes.push(marca(mueve(new SphereGeometry(0.03, 8, 6), 0, lomo + 0.12, 0), "#e2b04a"));
  return junta(...partes);
}

// ---------------------------------------------------------------- la gente
const torneada = (p: [number, number][], lados: number) => new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), lados);
/** Una persona chiquita, de pie y mirando hacia z: túnica, manto en la cabeza y brazos que se pueden alzar. */
export function persona(): BufferGeometry {
  const tunica = torneada([[0.078, 0], [0.074, 0.02], [0.058, 0.12], [0.052, 0.19], [0.056, 0.222], [0.04, 0.25], [0.016, 0.262]], 8);
  const a = tunica.getAttribute("position");
  // un poco aplastada de frente a espalda, con sus pliegues abajo
  for (let i = 0; i < a.count; i++) { const y = a.getY(i), an = Math.atan2(a.getX(i), a.getZ(i)), k = 1 + 0.07 * Math.cos(an * 4) * (1 - y / 0.26); a.setXYZ(i, a.getX(i) * k, y, a.getZ(i) * k * 0.82); }
  tunica.computeVertexNormals();
  const brazo = (s: number) => {
    const g = palo(s * 0.05, 0.225, 0, s * 0.084, 0.125, 0.026, 0.0165, "#ffffff", 5), p = g.getAttribute("position"), uv = g.getAttribute("uv");
    for (let i = 0; i < p.count; i++) uv.setXY(i, 1, -Math.max(0, Math.min(1, (0.225 - p.getY(i)) / 0.1)));
    return g;
  };
  const mano = (s: number) => { const g = marca(mueve(new IcosahedronGeometry(0.0155, 0), s * 0.086, 0.118, 0.028), "#a8704a"); const uv = g.getAttribute("uv"); for (let i = 0; i < uv.count; i++) uv.setXY(i, 0, -1); return g; };
  return junta(
    marca(tunica, "#ffffff", 1), marca(torneada([[0.0565, 0.128], [0.0575, 0.142], [0.0555, 0.152]], 8).scale(1.02, 1, 0.86), "#5b3a22"),
    marca(mueve(new SphereGeometry(0.037, 8, 5), 0, 0.294, 0.006), "#a8704a"), marca(mueve(new SphereGeometry(0.0435, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.62).scale(1, 1.02, 1.04), 0, 0.3, -0.008), "#f0e4cb"),
    marca(mueve(new SphereGeometry(0.05, 5, 3, 0, Math.PI, Math.PI * 0.3, Math.PI * 0.45).rotateY(Math.PI), 0, 0.272, -0.004), "#e6d5b4"),
    brazo(1), brazo(-1), mano(1), mano(-1),
  );
}

/** La fogata: su ruedo de piedras y los leños cruzados. */
export function fogata(): BufferGeometry {
  const p: BufferGeometry[] = [];
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283; p.push(marca(mueve(new IcosahedronGeometry(0.036 + (i % 3) * 0.006, 0), Math.cos(a) * 0.115, 0.014, Math.sin(a) * 0.115), i % 2 ? "#8c7d6c" : "#6f6357", 0, 0.1)); }
  for (let i = 0; i < 3; i++) { const a = i * 1.05 + 0.3; p.push(palo(Math.cos(a) * 0.08, 0.012, Math.sin(a) * 0.08, -Math.cos(a) * 0.03, 0.08, -Math.sin(a) * 0.03, 0.014, "#3b2416")); }
  p.push(marca(new CylinderGeometry(0.075, 0.085, 0.014, 9).translate(0, 0.007, 0), "#5a1c0a", 0, 0.9));
  return junta(...p);
}

/** Una piedra del desierto. */
export function piedra(): BufferGeometry {
  const g = new IcosahedronGeometry(1, 1), p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.82 + 0.3 * Math.sin(x * 3.1 + y * 2.3) * Math.cos(z * 2.7 + y); p.setXYZ(i, x * k, Math.max(-0.3, y * k), z * k); }
  g.computeVertexNormals();
  return marca(g, "#b08a68");
}

/** El asta: la tela cuelga de un solo lado, así que no lleva ningún palo atravesado. */
export const ASTA = 3.02;
export function asta(): BufferGeometry {
  const p = [marca(new CylinderGeometry(0.024, 0.034, ASTA, 9).translate(0, ASTA / 2, 0), "#8a6238"), marca(mueve(new SphereGeometry(0.06, 12, 9), 0, ASTA + 0.045, 0), "#e8b550", 0, 0.1), marca(mueve(torneada([[0.03, 0], [0.05, 0.03], [0.03, 0.06]], 9), 0, ASTA - 0.05, 0), "#c98f35")];
  for (let i = 0; i < 6; i++) { const a = i * 1.047; p.push(marca(mueve(new IcosahedronGeometry(0.07 + (i % 2) * 0.02, 0), Math.cos(a) * 0.09, 0.025, Math.sin(a) * 0.09), i % 2 ? "#a08f78" : "#87776a")); }
  return junta(...p);
}

// ---------------------------------------------------------------- el tabernáculo
/** El atrio mide el doble de largo que de ancho (Éxodo 27:9-18); la puerta mira a z. */
export const ATRIO = { ancho: 2.7, largo: 5, alto: 0.44 };
const AZUL = "#2f4fa8", PURPURA = "#7a2f86", CARMESI = "#c0303a", LINO = "#f7f1e4", ORO = "#e9b64c", BRONCE = "#b2713a", PLATA = "#d9dce2";
export function atrio(): BufferGeometry {
  const { ancho: w, largo: l, alto: h } = ATRIO, p: BufferGeometry[] = [];
  const cortina = (x0: number, z0: number, x1: number, z1: number, postes: number, de: (i: number) => Tela) => {
    const nx = -(z1 - z0) / Math.hypot(x1 - x0, z1 - z0), nz = (x1 - x0) / Math.hypot(x1 - x0, z1 - z0);
    return lona(postes * 4, 3, (u, v) => {
      const s = u * postes, on = Math.sin(s * Math.PI * 2 + 0.6) * 0.02 * (1.25 - v) + Math.sin(s * 9.1) * 0.006, cae = Math.sin((s % 1) * Math.PI) * 0.03 * v;
      return [mezcla(x0, x1, u) + nx * on, 0.025 + v * (h - 0.05) - cae, mezcla(z0, z1, u) + nz * on];
    }, (i) => de(i));
  };
  const lino = (): Tela => [LINO, 0, 0.16], x = w / 2, z = l / 2, puerta = w * 0.2;
  // las columnas, a distancias iguales: veinte por cada lado largo y diez por los cortos
  p.push(cortina(-x, z, -x, -z, 20, lino), cortina(-x, -z, x, -z, 10, lino), cortina(x, -z, x, z, 20, lino), cortina(x, z, puerta, z, 3, lino), cortina(-puerta, z, -x, z, 3, lino));
  // la puerta: azul, púrpura, carmesí y lino torcido
  const P: Tela[] = [[AZUL, 0, 0.3], [PURPURA, 0, 0.3], [CARMESI, 0, 0.3], [LINO, 0, 0.3]];
  p.push(cortina(puerta, z + 0.012, -puerta, z + 0.012, 4, (i) => P[i % 4]));
  const poste = (a: number, b: number) => p.push(marca(new CylinderGeometry(0.015, 0.018, h, 5).translate(a, h / 2, b), "#9a6b3c"), marca(new BoxGeometry(0.062, 0.035, 0.062).translate(a, 0.0175, b), BRONCE), marca(new IcosahedronGeometry(0.026, 0).translate(a, h + 0.012, b), PLATA));
  for (let i = 0; i < 20; i++) poste(-x, z - (i * l) / 20), poste(x, -z + (i * l) / 20);
  for (let i = 0; i < 10; i++) poste(-x + (i * w) / 10, -z), (i < 4 || i > 6) && poste(x - (i * w) / 10, z);
  poste(-puerta, z), poste(puerta, z);
  return junta(...p);
}
/** La morada con sus cuatro cubiertas, una sobre otra (Éxodo 26:1-14), el altar y la fuente. */
export const MORADA = { ancho: 1.02, largo: 2.3, alto: 0.94, z: -0.98 };
export function morada(): BufferGeometry {
  const { ancho: w, largo: l, alto: h, z } = MORADA, p: BufferGeometry[] = [];
  const cubierta = (mas: number, cae: number, asoma: number, abre: number, de: (i: number, j: number) => Tela, n = 10) => {
    const W = w / 2 + mas, H = h + mas, r = 0.1, lado = H - r - cae, curva = (Math.PI / 2) * r, techo = 2 * (W - r), total = 2 * (lado + curva) + techo;
    return lona(24, n, (u, v) => {
      let s = u * total, x: number, y: number;
      const izq = s < total / 2;
      if (!izq) s = total - s;
      if (s < lado) (x = -W - abre * (1 - s / lado) ** 1.6), (y = cae + s);
      else if (s < lado + curva) { const a = (s - lado) / r; (x = -W + r - Math.cos(a) * r), (y = H - r + Math.sin(a) * r); } else (x = -W + r + (s - lado - curva)), (y = H);
      // la tela cede un poco entre viga y viga, y hace pliegues al colgar
      const baja = Math.max(0, 1 - s / lado), zz = z + l / 2 + asoma - v * (l + asoma + 0.02);
      y -= 0.022 * Math.sin(v * Math.PI * 5) ** 2 * (1 - baja) - (s >= lado + curva ? 0.03 * (1 - Math.abs(x) / W) : 0);
      x -= Math.sin(v * 46 + mas * 90) * 0.014 * baja;
      return [izq ? x : -x, y, zz];
    }, de);
  };
  const orla = (color: string, otra: string) => (i: number): Tela => (i === 0 || i === 23 ? [otra] : [color]);
  p.push(cubierta(0.004, 0.02, 0.1, 0, (i, j) => (j === 0 ? [[AZUL], [PURPURA], [CARMESI]][i % 3] as Tela : [LINO]), 8));
  p.push(cubierta(0.03, 0.1, 0.07, 0.03, orla("#dccaa6", "#c9b287")), cubierta(0.055, 0.22, 0.035, 0.07, orla("#a5342a", "#82241d")), cubierta(0.082, 0.36, 0, 0.13, (i, j) => (i === 0 || i === 23 ? ["#3b302c"] : (j === 0 || j === 9 ? ["#473a34"] : ["#5c4c43"]))));
  // atrás, cerrada
  p.push(lona(6, 1, (u, v) => [(0.5 - u) * w * 1.04, v * h * 0.99, z - l / 2 + 0.01], () => ["#4b3d36"]));
  // al frente, cinco columnas de oro y la cortina de la entrada (Éxodo 26:36-37)
  const f = z + l / 2 + 0.03;
  const V: Tela[] = [[AZUL, 0, 0.85], [PURPURA, 0, 0.85], [CARMESI, 0, 0.85], [LINO, 0, 0.95]];
  p.push(lona(24, 1, (u, v) => [(u - 0.5) * w * 0.94, 0.02 + v * (h - 0.06), f - 0.05 + Math.sin(u * 60) * 0.012], (i) => V[i % 4]));
  for (let i = 0; i < 5; i++) { const x = ((i - 2) / 4) * w * 0.9; p.push(marca(new CylinderGeometry(0.02, 0.023, h - 0.04, 8).translate(x, h / 2, f), ORO, 0, 0.28), marca(new CylinderGeometry(0.036, 0.042, 0.05, 8).translate(x, 0.025, f), BRONCE), marca(new SphereGeometry(0.03, 8, 6).translate(x, h - 0.045, f), ORO, 0, 0.3)); }
  // las cuerdas que la sujetan
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const zz = z - l / 2 + 0.12 + (i * (l - 0.24)) / 4; p.push(palo(s * (w / 2 + 0.2), 0.38, zz, s * (w / 2 + 0.46), 0, zz, 0.005, "#c3a873", 3), marca(new BoxGeometry(0.03, 0.05, 0.03).translate(s * (w / 2 + 0.46), 0.02, zz), BRONCE)); }
  // el altar del holocausto, con sus cuernos y su rampa de tierra, y la fuente de bronce (Éxodo 27:1-8; 30:18)
  const az = 1.52, hz = 0.84;
  p.push(marca(new BoxGeometry(0.46, 0.26, 0.46).translate(0, 0.14, az), BRONCE), marca(new BoxGeometry(0.5, 0.03, 0.5).translate(0, 0.15, az), "#8c5529"), marca(new BoxGeometry(0.5, 0.035, 0.5).translate(0, 0.275, az), "#c98746"), marca(new BoxGeometry(0.38, 0.02, 0.38).translate(0, 0.292, az), "#4a1a0c", 0, 1));
  for (const a of [-1, 1]) for (const b of [-1, 1]) p.push(marca(new CylinderGeometry(0.006, 0.026, 0.085, 5).translate(a * 0.22, 0.33, az + b * 0.22), "#d09048"));
  p.push(lona(1, 1, (u, v) => [-0.25 - v * 0.42, mezcla(0.25, 0.005, v), az + (u - 0.5) * 0.26], () => ["#c8a274"]));
  p.push(marca(mueve(torneada([[0.1, 0], [0.085, 0.02], [0.03, 0.06], [0.03, 0.12], [0.07, 0.15], [0.15, 0.175], [0.158, 0.215], [0.145, 0.215], [0.13, 0.19]], 16), 0, 0, hz), BRONCE), marca(new CylinderGeometry(0.14, 0.14, 0.004, 16).translate(0, 0.198, hz), "#8fc3cf", 0, 0.15));
  return junta(...p);
}

/** El camello lleva una manta del color de su tribu; la oveja es toda de su lana. Van con la sombra de sus huecos ya puesta. */
export function bestia(g0: BufferGeometry, camello: boolean): BufferGeometry {
  const g = g0.clone(), p = g.getAttribute("position"), c = g.getAttribute("color"), uv = new Float32Array(p.count * 2), a = new Color(camello ? "#c2935c" : "#ffffff"), b = new Color("#f2efe6");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), manta = camello && x > -0.62 && x < 0.34 && y > 1.12 && Math.abs(p.getZ(i)) < 0.6, k = c.getX(i) ** 1.2, q = manta ? b : a;
    c.setXYZ(i, q.r * k, q.g * k, q.b * k);
    uv[i * 2] = !camello || manta ? 1 : 0;
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  return g;
}
