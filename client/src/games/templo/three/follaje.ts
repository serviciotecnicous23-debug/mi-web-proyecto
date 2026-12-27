/**
 * Las hojas (docs/guia-visual.md, sección 3): las copas de los olivos, las higueras, las parras, las palmas y las matas de las
 * macetas se arman con racimos pintados (docs/arte-de-los-juegos.md) puestos en tarjetas alrededor de la copa. Cada tarjeta
 * recibe la luz como si fuera parte de una bola: la copa se ve redonda y suave, no de papel. Todas las hojas de un lugar van
 * en una sola malla, y se mecen con el mismo viento que la hierba.
 */
import * as THREE from "three";
import { detalleModesto, ladoDePinturas, tiempoMateriales } from "./builder";
import { compartido } from "./dibujantes";
import { conFuegos } from "./luces";
import { parejaDeNormales, ponerGlslHueco } from "./hueco";
import { pedirPinturas } from "./pinturas";

/** Los racimos, en el orden de la imagen (cuatro por fila, tres filas). «trigo» es un haz atado; «trigal», «mies» y «brotes», lo que crece en el surco. */
const RACIMOS = ["olivo", "higuera", "parra", "palma", "arbusto", "flores", "hierbas", "trigo", "trigal", "mies", "brotes", "lirios"] as const;
export type Racimo = (typeof RACIMOS)[number];
const COLUMNAS = 4, FILAS = 3;
/** Nunca se pisa un archivo publicado: si cambia la pintura, va en una carpeta nueva (docs/arte-de-los-juegos.md). */
const ARCHIVO = "/arte-juegos/v1/jerusalen/hojas.webp";
const ARCHIVO_CHICO = "/arte-juegos/v1/jerusalen/hojas-512.webp";

type V3 = [number, number, number];

const Z = new THREE.Vector3(0, 0, 1);
const qA = new THREE.Quaternion(), qB = new THREE.Quaternion();
const vA = new THREE.Vector3(), vD = new THREE.Vector3(), vN = new THREE.Vector3();

/** El azar propio de una copa: depende de su lugar, así no gasta el de la ciudad. */
function azarDe(x: number, y: number, z: number) {
  let s = (Math.round(x * 731 + y * 1973 + z * 3391) | 0) + 77;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ESQUINAS: readonly (readonly [number, number])[] = [[0, 0], [1, 0], [1, 1], [0, 1]];
/** El color de siempre de cada racimo (con ese color sale tal como en su pintura) y el de adentro de la copa. */
const SIEMPRE: Record<Racimo, [string, string]> = {
  olivo: ["#7b8a5c", "#3a4327"], higuera: ["#5f7f3a", "#2b3d1b"], parra: ["#5f7f3a", "#2f401c"], palma: ["#4f7a37", "#3b4a22"],
  arbusto: ["#5f7f3a", "#2f4220"], flores: ["#4f7a37", "#2f4220"], hierbas: ["#5f8f3f", "#33481f"], trigo: ["#e0bd4e", "#7a6428"],
  trigal: ["#d9b45a", "#7a6428"], mies: ["#8fae55", "#4c5f2a"], brotes: ["#7fae48", "#3f5a24"], lirios: ["#5f8f3f", "#33481f"],
};

/** El tono del trigo y de la cebada sobre su pintura, en cada etapa (la hierba, la caña, la espiga y el grano lleno): la cebada es más pálida. */
export const TINTE_MIES = {
  trigo: ["#cdd6bd", "#c6d1b4", "#d3d6bf", "#ffffff"].map((c) => new THREE.Color(c)),
  cebada: ["#d6ddb6", "#d2d9ab", "#e2e2b8", "#fff4dc"].map((c) => new THREE.Color(c)),
};

export class Follaje {
  /** Cuánto se aparta un color del de siempre de ese racimo (para multiplicar la pintura). */
  static tinte(r: Racimo, color: THREE.ColorRepresentation): THREE.Color {
    const c = new THREE.Color(color), s = new THREE.Color(SIEMPRE[r][0]);
    const f = (a: number, b: number) => THREE.MathUtils.clamp(a / Math.max(b, 0.01), 0.7, 1.45);
    return c.setRGB(f(c.r, s.r), f(c.g, s.g), f(c.b, s.b));
  }
  static corazon(r: Racimo, tinte: THREE.Color): THREE.Color {
    return new THREE.Color(SIEMPRE[r][1]).multiply(tinte);
  }

  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];
  private col: number[] = [];
  /** De qué puntos sale cada triángulo (una tarjeta son cuatro puntos y dos triángulos). */
  private idx: number[] = [];

  get vacio() {
    return this.pos.length === 0;
  }

  /** Un punto de una tarjeta: dónde, hacia dónde recibe la luz, por dónde va en su racimo (0 a 1) y su tono. */
  private punto(p: THREE.Vector3, n: THREE.Vector3, celda: number, u: number, v: number, c: THREE.Color, k: number) {
    this.pos.push(p.x, p.y, p.z);
    this.nor.push(n.x, n.y, n.z);
    const cx = celda % COLUMNAS, cy = Math.floor(celda / COLUMNAS);
    this.uv.push((cx + 0.012 + u * 0.976) / COLUMNAS, 1 - (cy + 1 - (0.012 + v * 0.976)) / FILAS);
    this.col.push(c.r * k, c.g * k, c.b * k);
  }

  /** Los dos triángulos de los cuatro puntos que vienen (0 abajo a la izquierda, y en ronda). */
  private cuadro() {
    const a = this.pos.length / 3;
    this.idx.push(a, a + 1, a + 2, a, a + 2, a + 3);
  }

  /** Una tarjeta de `ancho` × `alto` con su centro en `c`, girada con `q`. `centro` es el medio de la copa (para la luz); `k`, su tono (y el de abajo); `trozo`, qué parte del racimo se ve, de lado a lado. */
  tarjeta(racimo: Racimo, c: V3, ancho: number, alto: number, q: THREE.Quaternion, centro: V3, tinte: THREE.Color, k = 1, kPie = k, trozo: readonly [number, number] = [0, 1]) {
    const celda = RACIMOS.indexOf(racimo);
    this.cuadro();
    for (const [u, v] of ESQUINAS) {
      vA.set((u - 0.5) * ancho, (v - 0.5) * alto, 0).applyQuaternion(q);
      vA.x += c[0];
      vA.y += c[1];
      vA.z += c[2];
      vN.set(vA.x - centro[0], (vA.y - centro[1]) * 0.9 + 0.12, vA.z - centro[2]).normalize();
      this.punto(vA, vN, celda, trozo[0] + (trozo[1] - trozo[0]) * u, v, tinte, v > 0.5 ? k : kPie);
    }
  }

  /**
   * Una copa redonda de racimos: `n` tarjetas repartidas en una bola achatada de radios `r`. Las de abajo y las de adentro van
   * más oscuras.
   */
  copa(racimo: Racimo, centro: V3, r: V3, n: number, o: { tinte?: THREE.ColorRepresentation; tam?: number; solo?: "arriba" } = {}) {
    const az = azarDe(centro[0], centro[1], centro[2]);
    const tinte = new THREE.Color(o.tinte ?? "#ffffff");
    const rm = (r[0] + r[1] + r[2]) / 3;
    const giro0 = az() * Math.PI * 2;
    for (let i = 0; i < n; i++) {
      // direcciones parejas alrededor de la bola (la espiral de oro), con un poco de azar
      const y = o.solo === "arriba" ? 1 - (i + 0.5) / n : 1 - (2 * (i + 0.5)) / n;
      const a = giro0 + i * 2.39996 + (az() - 0.5) * 0.7;
      const rr = Math.sqrt(Math.max(0, 1 - y * y));
      vD.set(Math.cos(a) * rr, y, Math.sin(a) * rr);
      const lejos = 0.5 + az() * 0.22;
      const p: V3 = [centro[0] + vD.x * r[0] * lejos, centro[1] + vD.y * r[1] * lejos, centro[2] + vD.z * r[2] * lejos];
      // mira hacia afuera, un poco levantada (la cámara va arriba) y girada al azar
      vD.y += 0.55;
      vD.normalize();
      qA.setFromUnitVectors(Z, vD);
      qB.setFromAxisAngle(Z, az() * Math.PI * 2);
      qA.multiply(qB);
      const lado = rm * (o.tam ?? 1.45) * (0.82 + az() * 0.36);
      const claro = (0.72 + 0.3 * THREE.MathUtils.smoothstep(y, -0.8, 0.7)) * (0.92 + az() * 0.16);
      this.tarjeta(racimo, p, lado, lado, qA, centro, tinte, claro);
    }
  }

  /** Una mata que sale de un punto (una maceta, un surco): tarjetas paradas que se cruzan y una arriba, acostada. */
  mata(racimo: Racimo, pie: V3, ancho: number, alto: number, o: { tinte?: THREE.ColorRepresentation; n?: number } = {}) {
    const az = azarDe(pie[0], pie[1], pie[2]);
    const tinte = new THREE.Color(o.tinte ?? "#ffffff");
    const n = o.n ?? 3, giro = az() * Math.PI;
    const centro: V3 = [pie[0], pie[1] + alto * 0.25, pie[2]];
    for (let i = 0; i < n; i++) {
      qA.setFromAxisAngle(vA.set(0, 1, 0), giro + (i * Math.PI) / n);
      qB.setFromAxisAngle(vA.set(1, 0, 0), -0.2 + az() * 0.1);
      qA.multiply(qB);
      this.tarjeta(racimo, [pie[0], pie[1] + alto * 0.46, pie[2]], ancho * (0.9 + az() * 0.2), alto, qA, centro, tinte, 0.9 + az() * 0.14);
    }
    qA.setFromAxisAngle(vA.set(1, 0, 0), -Math.PI / 2 + 0.12);
    qB.setFromAxisAngle(Z, az() * Math.PI * 2);
    qA.multiply(qB);
    this.tarjeta(racimo, [pie[0], pie[1] + alto * 0.66, pie[2]], ancho * 0.92, ancho * 0.92, qA, centro, tinte, 1.02);
  }

  /**
   * Lo que crece parado en su hilera (el trigal, los brotes): una tarjeta que sale del suelo en `pie`, a lo largo de x (o girada
   * `giro`), un poco recostada hacia atrás para que de arriba se vean las espigas, y más oscura al pie, donde las matas se tapan.
   * Cada una muestra otra parte del racimo y se ladea un poco: así no parecen un cerco.
   */
  parada(racimo: Racimo, pie: V3, ancho: number, alto: number, o: { tinte?: THREE.ColorRepresentation; giro?: number; recuesta?: number; claro?: number } = {}) {
    const inclina = o.recuesta ?? 0.16, k = o.claro ?? 1, az = azarDe(pie[0], pie[1], pie[2]), desde = az() * 0.24, trozo: [number, number] = [desde, desde + 0.76];
    if (az() < 0.5) trozo.reverse();
    qA.setFromAxisAngle(vA.set(0, 1, 0), o.giro ?? 0);
    qB.setFromAxisAngle(vA.set(1, 0, 0), -inclina);
    qA.multiply(qB);
    qB.setFromAxisAngle(Z, (az() - 0.5) * 0.2);
    qA.multiply(qB);
    const c = vD.set(0, alto / 2, 0).applyQuaternion(qA);
    this.tarjeta(racimo, [pie[0] + c.x, pie[1] + c.y, pie[2] + c.z], ancho, alto, qA, [pie[0], pie[1] - alto, pie[2]], new THREE.Color(o.tinte ?? "#ffffff"), k, k * 0.55, trozo);
  }

  /** Una manta de hojas sobre un emparrado: tarjetas casi acostadas en un rectángulo, y algunas que cuelgan de la orilla. */
  manta(racimo: Racimo, x0: number, z0: number, x1: number, z1: number, y: number, lado: number, o: { tinte?: THREE.ColorRepresentation; cuelga?: boolean } = {}) {
    const az = azarDe(x0, y, z0);
    const tinte = new THREE.Color(o.tinte ?? "#ffffff");
    const nx = Math.max(1, Math.round((x1 - x0) / (lado * 0.62))), nz = Math.max(1, Math.round((z1 - z0) / (lado * 0.62)));
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const x = x0 + ((i + 0.5 + (az() - 0.5) * 0.5) * (x1 - x0)) / nx, z = z0 + ((j + 0.5 + (az() - 0.5) * 0.5) * (z1 - z0)) / nz;
        qA.setFromAxisAngle(vA.set(1, 0, 0), -Math.PI / 2 + (az() - 0.5) * 0.7);
        qB.setFromAxisAngle(vA.set(0, 1, 0), (az() - 0.5) * 0.6);
        qB.multiply(qA);
        qA.setFromAxisAngle(Z, az() * Math.PI * 2);
        qB.multiply(qA);
        const h = y + az() * 0.1;
        this.tarjeta(racimo, [x, h, z], lado * (0.95 + az() * 0.25), lado * (0.95 + az() * 0.25), qB, [x, h - 0.5, z], tinte, 0.84 + az() * 0.24);
      }
    if (o.cuelga === false) return;
    const largo = 2 * (x1 - x0 + z1 - z0), n = Math.round(largo / (lado * 1.1));
    for (let k = 0; k < n; k++) {
      let q = ((k + az() * 0.6) / n) * largo;
      let x: number, z: number, a: number;
      if (q < x1 - x0) [x, z, a] = [x0 + q, z1, 0];
      else if ((q -= x1 - x0) < z1 - z0) [x, z, a] = [x1, z1 - q, Math.PI / 2];
      else if ((q -= z1 - z0) < x1 - x0) [x, z, a] = [x1 - q, z0, Math.PI];
      else [x, z, a] = [x0, z0 + Math.min(z1 - z0, q - (x1 - x0)), -Math.PI / 2];
      qA.setFromAxisAngle(vA.set(0, 1, 0), a);
      qB.setFromAxisAngle(vA.set(1, 0, 0), -0.5);
      qA.multiply(qB);
      const s = lado * (0.6 + az() * 0.35);
      this.tarjeta(racimo, [x, y - s * 0.22, z], s, s, qA, [(x0 + x1) / 2, y - 0.3, (z0 + z1) / 2], tinte, 0.74 + az() * 0.16);
    }
  }

  /** La corona de una palmera: hojas largas que salen del centro, suben y se doblan con su peso. */
  corona(centro: V3, largo: number, n: number, o: { tinte?: THREE.ColorRepresentation } = {}) {
    const az = azarDe(centro[0], centro[1], centro[2]);
    const tinte = new THREE.Color(o.tinte ?? "#ffffff"), celda = RACIMOS.indexOf("palma");
    const tramos = 4;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (az() - 0.5) * 0.4, arriba = 0.15 + az() * 0.75, L = largo * (0.85 + az() * 0.3);
      const dx = Math.cos(a), dz = Math.sin(a), ancho = L * 0.42;
      const eje = (t: number) => {
        // sube y se dobla
        const d = t * L * (0.94 - 0.16 * t), h = arriba * L * 0.62 * t - L * (0.55 + 0.25 * (1 - arriba)) * t * t;
        return [centro[0] + dx * d, centro[1] + h, centro[2] + dz * d] as V3;
      };
      const k = 0.86 + az() * 0.2, tuerce = (az() - 0.5) * 0.9;
      for (let s = 0; s < tramos; s++) {
        const p0 = eje(s / tramos), p1 = eje((s + 1) / tramos);
        const lado = (p: V3, q: number) => {
          // el ancho de la hoja, a los lados del tallo (un poco girada)
          vA.set(p[0] - dz * ancho * q * Math.cos(tuerce), p[1] + ancho * q * Math.sin(tuerce), p[2] + dx * ancho * q * Math.cos(tuerce));
          vN.set(dx * 0.5, 0.9, dz * 0.5).normalize();
        };
        const e = (t: number, p: V3, v: number) => {
          lado(p, v - 0.5);
          this.punto(vA, vN, celda, t, v, tinte, k * (0.8 + 0.25 * t));
        };
        const u0 = s / tramos, u1 = (s + 1) / tramos;
        this.cuadro();
        e(u0, p0, 0); e(u1, p1, 0); e(u1, p1, 1); e(u0, p0, 1);
      }
    }
  }

  /** Suma las hojas de otra parte (una casa armada en sus medidas), llevadas con `mat` a su lugar. */
  juntar(otra: Follaje, mat?: THREE.Matrix4) {
    const giro = mat ? new THREE.Matrix3().setFromMatrix4(mat) : null, base = this.pos.length / 3;
    for (const q of otra.idx) this.idx.push(q + base);
    for (let i = 0; i < otra.pos.length; i += 3) {
      vA.fromArray(otra.pos, i);
      vN.fromArray(otra.nor, i);
      if (mat && giro) {
        vA.applyMatrix4(mat);
        vN.applyMatrix3(giro).normalize();
      }
      this.pos.push(vA.x, vA.y, vA.z);
      this.nor.push(vN.x, vN.y, vN.z);
      this.col.push(otra.col[i], otra.col[i + 1], otra.col[i + 2]);
    }
    for (const q of otra.uv) this.uv.push(q);
  }

  /** Lleva cada tarjeta a las hojas de su zona (GeoBuilder.zonas). Estas quedan vacías. */
  repartir(en: (x: number, z: number) => Follaje) {
    const { pos, nor, col, uv } = this;
    for (let a = 0, q = 0; a < pos.length; a += 12, q += 8) {
      const f = en((pos[a] + pos[a + 3] + pos[a + 6] + pos[a + 9]) / 4, (pos[a + 2] + pos[a + 5] + pos[a + 8] + pos[a + 11]) / 4);
      f.cuadro();
      for (let k = a; k < a + 12; k++) {
        f.pos.push(pos[k]);
        f.nor.push(nor[k]);
        f.col.push(col[k]);
      }
      for (let k = q; k < q + 8; k++) f.uv.push(uv[k]);
    }
    this.vaciar();
  }

  private vaciar() {
    this.idx = [];
    this.pos = [];
    this.nor = [];
    this.uv = [];
    this.col = [];
  }

  geometria(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.idx);
    g.computeBoundingSphere();
    this.vaciar();
    return g;
  }

  /** La malla con todas las hojas. */
  malla(sombra = true): THREE.Mesh {
    const m = new THREE.Mesh(this.geometria(), matHojas());
    m.castShadow = sombra;
    m.receiveShadow = true;
    m.name = "hojas";
    return m;
  }
}

// ---------------------------------------------------------------- la pintura y el material
/** Mientras baja la pintura (o sin conexión): unos racimos dibujados aquí, sencillos. */
function dibujoProvisorio(): THREE.CanvasTexture {
  const c = document.createElement("canvas"), n = 128;
  c.width = n * COLUMNAS;
  c.height = n * FILAS;
  const k = c.getContext("2d")!;
  RACIMOS.forEach((r, i) => {
    const x0 = (i % COLUMNAS) * n, y0 = Math.floor(i / COLUMNAS) * n;
    const az = azarDe(i, 3, 5);
    for (let q = 0; q < 70; q++) {
      const a = az() * Math.PI * 2, d = Math.sqrt(az()) * n * 0.36;
      k.save();
      k.translate(x0 + n / 2 + Math.cos(a) * d, y0 + n / 2 + Math.sin(a) * d);
      k.rotate(a);
      const l = 40 + az() * 25;
      k.fillStyle = r === "olivo" ? `hsl(80 20% ${l}%)` : r === "trigo" || r === "trigal" ? `hsl(44 60% ${l + 10}%)` : `hsl(95 38% ${l - 10}%)`;
      k.beginPath();
      k.ellipse(0, 0, r === "olivo" ? 11 : 14, r === "olivo" ? 3.4 : 8, 0, 0, Math.PI * 2);
      k.fill();
      k.restore();
    }
  });
  const t = compartido(new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

let mat: THREE.MeshLambertMaterial | null = null;
const dibujoDeHojas = { value: null as THREE.Texture | null };
let pedido: Promise<boolean> | null = null;
/** Baja la pintura de las hojas (una sola vez). */
export function pedirHojas(): Promise<boolean> {
  pedido ??= new THREE.TextureLoader().loadAsync(detalleModesto() ? ARCHIVO_CHICO : ARCHIVO).then(
    (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      const m = matHojas();
      m.map?.dispose();
      m.map = compartido(t);
      m.needsUpdate = true;
      dibujoDeHojas.value = t;
      return true;
    },
    () => {
      pedido = null;
      return false;
    },
  );
  return pedido;
}

/** Las pinturas de los materiales y las de las hojas, a la medida de este equipo. Falso si alguna no bajó. */
export const pedirMateriales = (): Promise<boolean> => Promise.all([pedirPinturas(ladoDePinturas()), pedirHojas()]).then((l) => l.every(Boolean));

const VIENTO_HOJAS = `#include <begin_vertex>
{
  vec3 hP = (modelMatrix * vec4(transformed, 1.0)).xyz;
  float hRafaga = 0.55 + 0.45 * sin(uTiempo * 0.5 - hP.x * 0.05 - hP.z * 0.018);
  transformed.x += (sin(uTiempo * 1.6 + hP.x * 0.9 + hP.y * 1.7) * 0.03 + sin(uTiempo * 3.7 + hP.z * 3.1 + hP.x * 2.3) * 0.012) * hRafaga;
  transformed.z += cos(uTiempo * 1.3 + hP.z * 0.8 + hP.y * 1.1) * 0.024 * hRafaga;
  transformed.y += sin(uTiempo * 2.9 + hP.x * 2.7 + hP.z * 1.9) * 0.01 * hRafaga;
}`;

/** De lejos la pintura se achica y las hojas se afinan: cuánto se compensa, para que la copa no se deshaga. */
const DE_LEJOS = `float hojaDeLejos(vec2 uv, vec2 lado) {
  vec2 hT = uv * lado;
  return 1.0 + 0.28 * max(0.0, 0.5 * log2(max(dot(dFdx(hT), dFdx(hT)), dot(dFdy(hT), dFdy(hT)))));
}
`;

/** Las normales de las hojas, con sus mismos recortes y su viento (para la oclusión de los rincones, motor/vista.ts). */
function normalesDeHojas(): THREE.Material {
  const n = compartido(new THREE.MeshNormalMaterial({ side: THREE.DoubleSide, blending: THREE.NoBlending }));
  n.allowOverride = false;
  n.onBeforeCompile = (shader) => {
    shader.uniforms.uTiempo = tiempoMateriales;
    shader.uniforms.uHojas = dibujoDeHojas;
    ponerGlslHueco(shader);
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "uniform float uTiempo;\nvarying vec2 vHoja;\nvoid main() {\n  vHoja = uv;")
      .replace("#include <begin_vertex>", VIENTO_HOJAS);
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", `uniform sampler2D uHojas;\nvarying vec2 vHoja;\n${DE_LEJOS}void main() {`)
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (texture2D(uHojas, vHoja).a * hojaDeLejos(vHoja, vec2(textureSize(uHojas, 0))) < 0.45 || alphaHueco() < 0.5) discard;");
  };
  n.customProgramCacheKey = () => "normales-hojas";
  return n;
}

/**
 * El material de las hojas: la luz las rodea (una hoja no tiene lado oscuro: el sol la atraviesa), el viento las mece y, si
 * tapan al que juega, se abren a su alrededor (three/hueco.ts).
 */
export function matHojas(): THREE.MeshLambertMaterial {
  if (mat) return mat;
  const m = new THREE.MeshLambertMaterial({ map: dibujoProvisorio(), vertexColors: true, alphaTest: 0.45, side: THREE.DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTiempo = tiempoMateriales;
    ponerGlslHueco(shader);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nuniform float uTiempo;").replace("#include <begin_vertex>", VIENTO_HOJAS);
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", `${DE_LEJOS}void main() {`)
      .replace("#include <alphatest_fragment>", "diffuseColor.a *= hojaDeLejos(vMapUv, vec2(textureSize(map, 0)));\nif (alphaHueco() < 0.5) discard;\n#include <alphatest_fragment>")
      // las dos caras de la hoja reciben la misma luz
      .replace("#include <normal_fragment_begin>", THREE.ShaderChunk.normal_fragment_begin.replace("normal *= faceDirection;", ""))
      .replace(
        "#include <lights_lambert_pars_fragment>",
        `#include <lights_lambert_pars_fragment>
void RE_Direct_Hoja(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
  float hD = dot(geometryNormal, directLight.direction);
  float hAtras = pow(saturate(dot(-geometryViewDir, directLight.direction)), 3.0);
  reflectedLight.directDiffuse += directLight.color * BRDF_Lambert(material.diffuseColor) * (saturate(hD * 0.62 + 0.38) + vec3(0.5, 0.6, 0.15) * hAtras);
}
#undef RE_Direct
#define RE_Direct RE_Direct_Hoja`,
      );
  };
  m.customProgramCacheKey = () => "templo-hojas";
  m.defines = { ...m.defines, DOS_CARAS_IGUAL: "" };
  mat = compartido(conFuegos(m, "hojas", 0.1));
  dibujoDeHojas.value = m.map;
  parejaDeNormales.set(mat, normalesDeHojas());
  void pedirHojas();
  return mat;
}
