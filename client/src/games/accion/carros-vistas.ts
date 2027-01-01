/**
 * Lo que hay alrededor de la pista en cada carrera: Meguido con su ciudad y sus caballerizas, el valle de Jezreel con sus trigales y su
 * arroyo, el estadio de Corinto, y los lugares de la historia (Egipto, la llanura del Jordán, Susa y el camino a Gaza).
 */
import { BufferAttribute, BufferGeometry, Mesh, MeshLambertMaterial, PlaneGeometry } from "three";
import { ANCHO, lugar, type Circuito } from "@shared/arcade/carros";
import type { P } from "@shared/arcade/trazos";
import { azarConSemilla } from "@shared/mesa";
import { agua, canto } from "./campo3d";
import { Obra, lejosDe, type Mapa, type Recorte, type Vista } from "./carros-lugar";

/** De cada planta: dónde está en la hoja de 2048 × 1024 (x, y, ancho, alto) y cuánto se echa hacia la cámara: las matas están tomadas desde arriba. */
const HOJA: Record<string, [number, number, number, number, number]> = {
  acacia: [6, 6, 560, 436, 0.1], olivo: [578, 6, 424, 436, 0.1], palma: [1014, 6, 373, 436, 0.05], higuera: [1399, 6, 433, 436, 0.15], cipres: [1844, 6, 82, 436, 0],
  anemonas: [6, 454, 274, 294, 0.8], granado: [292, 454, 279, 294, 0.5], juncos: [583, 454, 252, 294, 0.35], lavanda: [847, 454, 308, 294, 0.8], retama: [1167, 454, 268, 294, 0.7], seca: [1447, 454, 271, 294, 0.7],
  trigo: [6, 760, 248, 252, 0.25], vid: [266, 760, 208, 252, 0.45], tienda: [486, 760, 269, 252, 0.35],
};
/** La hoja del público: ocho personas, de frente y de medio lado, cada una quieta y celebrando; abajo, ocho caballos en su pesebre. */
const GENTE = { columnas: 8, filas: 7 };
const COLORES = ["#c02619", "#1f63b8", "#eaa313", "#258a4d"];

/** Ayuda a sembrar: sabe por dónde pasa la pista y qué sitios ya están tomados. */
class Siembra implements Vista {
  obra = new Obra();
  plantas: Recorte[] = [];
  gente: Recorte[] = [];
  banderas: Vista["banderas"] = [];
  mallas: Mesh[] = [];
  aguas: NonNullable<Vista["aguas"]> = [];
  cerros: [number, number, number][] = [];
  private suelo: ((m: Mapa) => void)[] = [];
  private toma: [number, number, number][] = [];
  readonly az = azarConSemilla(2027);
  /** Hacia qué lado queda el público (afuera del circuito): −1 izquierda, 1 derecha. */
  readonly fuera: number;
  constructor(readonly c: Circuito) {
    this.fuera = c.curvas.reduce((s, v) => s + v.lado * v.largo, 0) > 0 ? -1 : 1;
  }
  entre = (a: number, b: number) => a + this.az() * (b - a);
  pinta = (m: Mapa) => this.suelo.forEach((f) => f(m));
  enSuelo(f: (m: Mapa) => void) {
    this.suelo.push(f);
  }
  tomado(x: number, z: number, r: number) {
    this.toma.push([x, z, r]);
  }
  libre = (x: number, z: number, d: number, r = 0.4) => lejosDe(this.c, x, z) > d && this.toma.every(([a, b, q]) => Math.hypot(a - x, b - z) > q + r);
  mata(n: string, x: number, z: number, alto: number, tono = this.entre(0.86, 1.1), y = 0) {
    const [a, b, w, h, inclina] = HOJA[n];
    this.plantas.push({ x, z, y, alto, ancho: ((alto * w) / h) * (this.az() > 0.5 ? -1 : 1), tono, inclina, uv: [a / 2048, 1 - (b + h) / 1024, w / 2048, h / 1024] });
  }
  /** Siembra al azar: entre `cerca` y `lejos` de la pista. */
  riega(n: string, cuantas: number, [a, b]: [number, number], [cerca, lejos]: [number, number], zona: (x: number, z: number) => boolean = () => true) {
    for (let k = 0, puestas = 0; k < cuantas * 14 && puestas < cuantas; k++) {
      const x = this.entre(-58, 58), z = this.entre(-46, 46), d = lejosDe(this.c, x, z);
      if (d > lejos || !zona(x, z) || !this.libre(x, z, cerca)) continue;
      this.mata(n, x, z, this.entre(a, b));
      puestas++;
    }
  }
  /** Una hilera de matas entre dos puntos. */
  hilera(n: string, a: P, b: P, cada: number, [h0, h1]: [number, number], cerca = 3.4) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(l / cada));
    for (let i = 0; i <= m; i++) {
      const x = a[0] + ((b[0] - a[0]) * i) / m + this.entre(-0.12, 0.12), z = a[1] + ((b[1] - a[1]) * i) / m + this.entre(-0.12, 0.12);
      if (this.libre(x, z, cerca, 0.1)) this.mata(n, x, z, this.entre(h0, h1));
    }
  }
  /** Una parcela sembrada: el color en el suelo y sus hileras. */
  parcela(n: string, x0: number, z0: number, x1: number, z1: number, surco: number, cada: number, alto: [number, number], cerca = 3.2) {
    const p: P[] = [];
    for (let z = z0; z <= z1; z += surco) for (let x = x0; x <= x1; x += cada) {
      const a = x + this.entre(-0.14, 0.14), b = z + this.entre(-0.08, 0.08);
      if (!this.libre(a, b, cerca, 0.1)) continue;
      this.mata(n, a, b, this.entre(...alto), this.entre(0.84, 1.08));
      p.push([a, b]);
    }
    this.enSuelo((m) => p.forEach(([x, z], i) => i % 2 || m.mancha(x, z, cada * 1.5, surco * 1.2, 0, "0,255,0", 0.3)));
  }
  alguien(x: number, z: number, y = 0, chico = false) {
    const k = this.entre(0.92, 1.06) * (chico ? 0.72 : 1), v = Math.floor(this.az() * 3), i = Math.floor(this.az() * GENTE.columnas);
    this.gente.push({ x, z, y, alto: 1.12 * k, ancho: 0.747 * k, tono: this.entre(0.88, 1.08), uv: [i / GENTE.columnas, 1 - (2 * v + 1) / GENTE.filas, 1 / GENTE.columnas, 1 / GENTE.filas] });
  }
  /** Gente a la orilla de la pista, entre dos puntos del recorrido. */
  publico(s0: number, s1: number, lado: number, filas = 2, cada = 0.62) {
    for (let f = 0; f < filas; f++) for (let s = s0; s < s1; s += cada) {
      const p = lugar(this.c, s + this.entre(-0.2, 0.2), lado * (ANCHO / 2 + 1.1 + f * 0.66 + this.entre(-0.1, 0.1)));
      if (this.az() > 0.14 && lejosDe(this.c, p.x, p.z) > ANCHO / 2 + 0.7 && p.y < 0.05) this.alguien(p.x, p.z, 0, this.az() < 0.2);
    }
  }
  /** Banderas a la orilla. */
  asta(s: number, d: number, color: string, alto = 3) {
    const p = lugar(this.c, s, d);
    if (lejosDe(this.c, p.x, p.z) > ANCHO / 2 + 0.5) this.banderas.push({ x: p.x, y: alto - 0.34, z: p.z, color, alto });
  }
  /** Gradas de piedra por fuera de la pista, con su gente. */
  gradas(s0: number, s1: number, filas: number, lleno: number) {
    const { c, fuera } = this, paso = 0.5, d0 = ANCHO / 2 + 1.15, FONDO = 0.78, SUBE = 0.46, n = Math.round((s1 - s0) / paso), en = (i: number, d: number) => lugar(c, s0 + i * paso, fuera * d);
    const tira = (d1: number, y1: number, d2: number, y2: number) => {
      const pos: number[] = [];
      for (let i = 0; i < n; i++) {
        const a = en(i, d1), b = en(i + 1, d1), e = en(i + 1, d2), f = en(i, d2), q = [[a.x, y1, a.z], [b.x, y1, b.z], [e.x, y2, e.z], [f.x, y2, f.z]];
        for (const k of fuera < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) pos.push(...q[k]);
      }
      const g = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
      g.setAttribute("uv", new BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
      g.computeVertexNormals();
      return g;
    };
    for (let r = 0; r < filas; r++) {
      const y = 0.62 + r * SUBE;
      this.obra.pon(tira(d0 + r * FONDO, r ? y - SUBE : 0, d0 + r * FONDO, y), r ? "#b9a07a" : "#cdb48a");
      this.obra.pon(tira(d0 + r * FONDO, y, d0 + (r + 1) * FONDO, y), "#e9d8b4");
    }
    const alto = 0.62 + (filas - 1) * SUBE, atras = d0 + filas * FONDO;
    this.obra.pon(tira(atras, alto, atras, alto + 0.7), "#d8c298").pon(tira(atras, alto + 0.7, atras + 0.3, alto + 0.7), "#efe0bd").pon(tira(atras + 0.3, alto + 0.7, atras + 0.3, 0), "#c4ab80");
    for (const i of [0, n]) for (let r = 0; r < filas; r++) { const p = en(i, d0 + (r + 0.5) * FONDO), q = en(i, d0); this.obra.caja(FONDO, 0.62 + r * SUBE, 0.3, p.x, 0, p.z, "#cdb48a", -Math.atan2(p.z - q.z, p.x - q.x), false); }
    for (let i = 0; i < n; i += 4) { const a = en(i, atras - 1.4), b = en(i + 4, atras - 1.4), e = en(i + 4, atras + 0.3), f = en(i, atras + 0.3); this.obra.bultos.push({ p: [[a.x, a.z], [b.x, b.z], [e.x, e.z], [f.x, f.z]], y: 0, h: alto + 0.4 }); this.tomado((a.x + e.x) / 2, (a.z + e.z) / 2, 3); }
    for (let r = 0; r < filas; r++) for (let s = s0 + 0.3; s < s1 - 0.2; s += 0.4) if (this.az() < lleno) { const p = lugar(c, s + this.entre(-0.14, 0.14), fuera * (d0 + (r + 0.55) * FONDO)); this.alguien(p.x, p.z, 0.62 + r * SUBE, this.az() < 0.12); }
  }
  /** Un cerro con su ciudad amurallada encima. */
  ciudad(x: number, z: number, r: number, alto: number, colores: [string, string, string], semilla = 3) {
    const az = azarConSemilla(semilla), top = r * 0.5, n = 30, m = 9, pos: number[] = [], h = (a: number, k: number) => { const t = Math.min(1, Math.max(0, (1 - k) / (1 - top / r))), e = t * t * (3 - 2 * t); return alto * (e * 0.92 + 0.08 * Math.floor(e * 4) / 4) * (1 + 0.06 * Math.sin(a * 5 + 1) * (1 - e)); };
    const q = (i: number, j: number) => { const a = (i / n) * Math.PI * 2, k = 1 - j / m; return [x + Math.cos(a) * r * k, j === 0 ? -0.05 : h(a, k), z + Math.sin(a) * r * k]; };
    for (let j = 0; j < m; j++) {
      pos.length = 0;
      for (let i = 0; i < n; i++) pos.push(...q(i, j), ...q(i, j + 1), ...q(i + 1, j), ...q(i + 1, j), ...q(i, j + 1), ...q(i + 1, j + 1));
      const g = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)).setAttribute("uv", new BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
      g.computeVertexNormals();
      this.obra.pon(g, j > 4 ? colores[1] : j % 2 ? colores[0] : colores[2]);
    }
    this.obra.bultos.push({ p: Array.from({ length: 12 }, (_, i) => [x + Math.cos(i * 0.5236) * r * 0.62, z + Math.sin(i * 0.5236) * r * 0.62] as P), y: 0, h: alto });
    this.tomado(x, z, r + 1);
    // el muro con sus torres, las casas y el palacio en lo más alto
    const lados = 11, v = Array.from({ length: lados }, (_, i) => { const a = (i / lados) * Math.PI * 2 + 0.2; return [x + Math.cos(a) * top * 0.98, z + Math.sin(a) * top * 0.98] as P; });
    v.forEach((p, i) => { this.obra.muro(p, v[(i + 1) % lados], 1.15, 0.4, colores[1], alto - 0.15); this.obra.torre(0.9, 1.75, 0.9, p[0], alto - 0.15, p[1], colores[1], (i / lados) * 6.28); });
    for (let i = 0; i < 26; i++) {
      const a = az() * 6.28, k = Math.sqrt(az()) * top * 0.74, w = 0.9 + az() * 1.1;
      this.obra.caja(w, 0.8 + az() * 1.1 + (1 - k / top) * 0.9, 0.8 + az() * 0.9, x + Math.cos(a) * k, alto - 0.1, z + Math.sin(a) * k, ["#ecd6ab", "#dcc08f", "#f2e2c0", "#d2b07e"][i % 4], az() * 1.5, false);
    }
    this.obra.torre(2.6, 2.9, 2.2, x + 0.3, alto - 0.1, z - 0.4, "#f1dfb9", 0.3).torre(1.1, 4, 1.1, x + 1.6, alto - 0.1, z + 0.7, "#e7d0a2", 0.3);
  }
  /** Rocas sueltas: van aparte, porque lo construido lleva pintadas las hiladas de piedra labrada. */
  rocas(cuantas: number, [a, b]: [number, number], cerca: number, color: string) {
    const o = new Obra();
    for (let k = 0, n = 0; k < cuantas * 12 && n < cuantas; k++) {
      const x = this.entre(-44, 44), z = this.entre(-27, 27), r = this.entre(a, b);
      if (!this.libre(x, z, cerca + r, r) || lejosDe(this.c, x, z) > 15) continue;
      // medio enterradas: así se ven pesadas
      o.pon(canto(k + 3, r, r * 1.6).rotateY(k).translate(x, -r * 0.42, z), color);
      this.obra.bultos.push({ p: Array.from({ length: 7 }, (_, j) => [x + Math.cos(j * 0.9) * r * 0.9, z + Math.sin(j * 0.9) * r * 0.8] as P), y: 0, h: r * 1.1 });
      n++;
    }
    this.mallas.push(new Mesh(o.hecha(), new MeshLambertMaterial({ vertexColors: true })));
  }
  /** Un arroyo por sus puntos, con juncos en la orilla. Donde cruza la pista hay un puentecito. */
  arroyo(p0: P[], ancho: number, claro: string, hondo: string, orilla: [string, number][], uT: { value: number }) {
    const p = curva(p0, 10), pos: number[] = [], ix: number[] = [];
    p.forEach(([x, z], i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, w = (ancho / 2) * (1 + Math.sin(i * 0.7) * 0.14);
      pos.push(x + nx * w, 0.012, z + nz * w, x - nx * w, 0.012, z - nz * w);
      if (i) { const k = i * 2; ix.push(k, k - 2, k - 1, k, k - 1, k + 1); }
      if (i % 2 === 0) this.tomado(x, z, ancho * 0.62);
      for (const q of [-1, 1]) for (const [n, cuanto] of orilla) if (this.az() < cuanto) { const e = w + this.entre(0.1, 0.7), mx = x + nx * e * q + this.entre(-0.4, 0.4), mz = z + nz * e * q; if (lejosDe(this.c, mx, mz) > 3.3) this.mata(n, mx, mz, n === "palma" ? this.entre(3.4, 5) : this.entre(0.7, 1.35)); }
    });
    const g = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)).setAttribute("uv", new BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    const m = agua({ claro, hondo, va: [0.03, 0.05], crece: 0.3, fuerza: 0.5, red: 0.25, doble: true });
    m.userData.t = uT;
    this.aguas.push({ g, m });
    this.enSuelo((mp) => mp.linea(p, ancho * 1.9, "rgba(255,0,0,.5)", false));
    // los pretiles donde la pista le pasa por encima
    for (let i = 1; i < p.length; i++) if (lejosDe(this.c, ...p[i]) < 0.9 && lejosDe(this.c, ...p[i - 1]) >= 0.9) {
      const k = this.c.q.reduce((m, [x, z], j) => ((x - p[i][0]) ** 2 + (z - p[i][1]) ** 2 < (this.c.q[m][0] - p[i][0]) ** 2 + (this.c.q[m][1] - p[i][1]) ** 2 ? j : m), 0) * this.c.ds;
      for (const q of [-1, 1]) for (let j = -3; j <= 3; j++) { const l = lugar(this.c, k + j * 0.78, q * (ANCHO / 2 + 0.34)); this.obra.caja(0.34, 0.44, 0.76, l.x, 0, l.z, j % 2 ? "#dcc59a" : "#cbb185", Math.atan2(l.rx, l.rz)); }
    }
  }
}
/** Una curva suave por los puntos dados. */
function curva(p: P[], entre: number): P[] {
  const o: P[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < entre; k++) {
      const t = k / entre, f = (q: 0 | 1) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
      o.push([f(0), f(1)]);
    }
  }
  return [...o, p[p.length - 1]];
}

/** El mar, hasta el horizonte. */
function mar(v: Siembra, z: number, uT: { value: number }, claro = "#3f9fc4", hondo = "#12557e") {
  const m = agua({ claro, hondo, va: [0.004, 0.006], crece: 0.045, fuerza: 0.35, opaca: 1, espuma: 0.12, red: 0.1 }), lejos = 185, g = new PlaneGeometry(360, lejos + z, 1, 1).rotateX(-Math.PI / 2).translate(0, 0.05, -(lejos - z) / 2);
  m.userData.t = uT;
  v.aguas.push({ g, m });
}

// ---------------------------------------------------------------- cada lugar
const LUGARES: Record<string, (v: Siembra, quien: string, uT: { value: number }) => void> = {
  /** Meguido, de tarde: la ciudad en su cerro y las caballerizas de Salomón (1 Reyes 9:15-19). */
  "meguido-tarde"(v) {
    v.ciudad(41, -17, 14.5, 6.4, ["#b89b66", "#ecd3a2", "#9c9552"]);
    caballerizas(v, -15, -18.6, 24, 1);
    caballerizas(v, -12, 19.4, 20, -1);
    v.cerros = [[20, 16, 20], [250, 10, 26]];
    v.publico(-9, 12, v.fuera, 3);
    v.publico(-9, 9, -v.fuera, 2);
    v.publico(v.c.largo * 0.42, v.c.largo * 0.5, v.fuera, 2);
    for (let i = 0; i < 9; i++) v.asta(-8 + i * 2.6, v.fuera * 5.1, COLORES[i % 4], 3.2);
    // adentro de cada lazo, un olivar y un pozo
    pozo(v, -15, 0.6);
    v.riega("olivo", 9, [2.6, 3.4], [5.4, 12], (x) => Math.abs(x) < 26);
    v.riega("olivo", 12, [3, 4.2], [7.5, 20]);
    v.hilera("cipres", [-27, 15], [-27, -14], 2.9, [4.6, 6], 4);
    v.hilera("cipres", [3, 13.9], [27, 13.9], 2.7, [4.4, 6], 3.9);
    v.parcela("trigo", -4, 13.6, 2, 20, 0.85, 0.75, [0.8, 1.05]);
    v.parcela("trigo", 4, 16, 30, 24, 0.9, 0.85, [0.8, 1.1]);
    v.parcela("trigo", 10, -4, 20, 4, 0.9, 0.9, [0.75, 1], 3.3);
    v.riega("anemonas", 62, [0.45, 0.66], [3, 7]);
    v.riega("retama", 22, [0.7, 1.1], [3.6, 12]);
    v.rocas(16, [0.3, 0.8], 3.1, "#cdb593");
  },
  /** El valle de Jezreel: trigales, viñas, la torre de la viña y el arroyo. */
  "jezreel-llanura"(v, _, uT) {
    campos(v, uT);
    v.publico(-8, 10, v.fuera, 2);
    v.publico(-6, 6, -v.fuera, 1);
    for (let i = 0; i < 6; i++) v.asta(-7 + i * 3.2, v.fuera * 4.6, COLORES[i % 4], 3);
  },
  "jezreel-tormenta"(v, _, uT) {
    campos(v, uT);
  },
  /** El estadio de Corinto: gradas llenas, la espina con su estanque y el mar al fondo. */
  "corinto-estadio"(v, _, uT) {
    mar(v, -33, uT);
    v.cerros = [[196, 34, 9], [30, 9, 18], [-40, 12, 14]];
    const l = v.c.largo;
    v.gradas(-l * 0.16, l * 0.155, 6, 0.86);
    v.gradas(l * 0.185, l * 0.31, 5, 0.8);
    v.gradas(l * 0.34, l * 0.62, 6, 0.86);
    v.gradas(l * 0.65, l * 0.81, 5, 0.8);
    for (let i = 0; i < 26; i++) v.asta((i / 26) * l, v.fuera * (ANCHO / 2 + 6.5), COLORES[i % 4], 5.2);
    // la espina: un muro bajo con agua, columnas con guirnaldas y cipreses
    v.obra.caja(33, 0.5, 2.6, 0, 0, 0.2, "#d9c49b").caja(32.4, 0.06, 1.7, 0, 0.5, 0.2, "#8a7a5a", 0, false);
    const g = new PlaneGeometry(32.2, 1.6).rotateX(-Math.PI / 2).translate(0, 0.575, 0.2), m = agua({ claro: "#6fc0d0", hondo: "#1e6f8a", va: [0.02, 0], crece: 0.4, fuerza: 0.35, red: 0.3 });
    m.userData.t = uT;
    v.aguas.push({ g, m });
    for (let i = 0; i < 9; i++) {
      const x = -16 + i * 4;
      for (const z of [-1, 1.4]) v.obra.columna(x, z, 2.5, 0.19, "#f2ead8", 0.5, i % 2 ? "#6f9a4a" : "#e7d3a4");
      if (i < 8) v.mata("cipres", x + 2, -0.95, v.entre(2.6, 3.1), 1, 0.5), v.mata("granado", x + 1, 1.3, 0.75, 1, 0.45), v.mata("anemonas", x + 3, 1.3, 0.6, 1, 0.45);
    }
    v.tomado(0, 0, 3);
    v.hilera("cipres", [-34, -14.5], [34, -17.5], 2.6, [5.4, 7.4], 9.6);
    v.hilera("cipres", [-36, 15], [36, 17], 3.1, [5.4, 7.4], 9.6);
    v.riega("olivo", 26, [3, 4.4], [10.5, 30], (_, z) => z > -29);
    v.riega("anemonas", 24, [0.5, 0.7], [3.1, 5.5], (x, z) => Math.abs(z) < 5 && Math.abs(x) < 24);
    v.riega("retama", 24, [0.8, 1.3], [10.5, 24], (_, z) => z > -31);
    for (const [x, z, k] of [[-39, -6, 0.2], [-41, 1, -0.1], [-38, 9, 0.4], [40, -5, 0.1], [39, 6, -0.3], [43, 1, 0.2]]) v.obra.casa(4.4, 2.3, 3.2, x, 0, z, "#efe2c6", k).caja(4.8, 0.2, 3.6, x, 2.45, z, "#b5532f", k, false);
  },
  /** La llanura del Jordán, por donde corrió Ahimaas (2 Samuel 18:23); la raya queda en la puerta de la ciudad. */
  "corinto-llanura"(v, _, uT) {
    v.arroyo([[-70, -17], [-40, -15.5], [-20, -18.5], [0, -16], [20, -19], [40, -17], [70, -22]], 6.5, "#5fa79f", "#245a5c", [["juncos", 0.85], ["juncos", 0.6], ["palma", 0.16]], uT);
    v.cerros = [[150, 14, 26], [330, 12, 30]];
    puerta(v);
    v.publico(-7, 6, v.fuera, 2);
    v.riega("acacia", 16, [3.2, 4.6], [6.6, 24]);
    v.riega("olivo", 10, [2.8, 3.8], [6.2, 20]);
    v.riega("palma", 10, [4, 5.4], [6, 16]);
    v.parcela("trigo", -18, -1.6, -3, 1.8, 0.85, 0.85, [0.8, 1.05]);
    v.parcela("trigo", 2, -2, 18, 2.4, 0.85, 0.85, [0.8, 1.05]);
    v.riega("anemonas", 44, [0.45, 0.68], [3, 8]);
    v.riega("retama", 42, [0.7, 1.15], [3.3, 12]);
    v.rocas(14, [0.3, 0.75], 3.1, "#c9b08a");
  },
  /** El desierto: los graneros de Egipto con José (Génesis 41) o el camino de Jerusalén a Gaza con Felipe (Hechos 8:26). */
  "jezreel-desierto"(v, quien, uT) {
    const egipto = quien === "jose";
    v.arroyo([[6, -50], [3, -30], [1.5, -16], [2.6, -5.5], [1, 1], [2.6, 7.4], [1, 15], [4, 30], [2, 50]], egipto ? 3.4 : 2.4, "#4f9a94", "#1e5257", [["juncos", egipto ? 0.8 : 0.5], ["palma", egipto ? 0.3 : 0.2]], uT);
    if (egipto) {
      for (let i = 0; i < 7; i++) granero(v, -13.6 + (i % 4) * 2.5, -1.4 + Math.floor(i / 4) * 2.7);
      for (let i = 0; i < 5; i++) granero(v, 27.5 + (i % 2) * 2.6, -11 + Math.floor(i / 2) * 2.7);
      v.cerros = [[40, 8, 30]];
      for (const [x, z, k] of [[-31, -2, 1.5], [-31.5, 3, 1.6], [-16, 16.4, 3.14], [-10, 17, 3.1], [29, 9, -1.4], [12, 9.4, 3]]) v.obra.casa(3, 1.7, 2.4, x, 0, z, "#e3c08c", k), v.tomado(x, z, 2.2);
      v.riega("palma", 26, [3.8, 5.6], [5.6, 18]);
      v.parcela("trigo", 8, -3.4, 18, 0.4, 0.8, 0.8, [0.75, 1]);
      v.publico(-8, 6, v.fuera, 2);
    } else {
      for (const [x, z] of [[-13, 1], [-9.6, -2.6], [-16.4, -2], [12, -1.6], [30, 8], [-30, 12]]) v.mata("tienda", x, z, 2.5, 1), v.tomado(x, z, 1.8), v.enSuelo((m) => m.mancha(x, z, 1.7, 1.7, 0, "0,0,255", 0.8));
      v.cerros = [[60, 15, 22], [200, 12, 26], [300, 16, 20]];
      v.riega("palma", 9, [3.6, 5], [5.6, 16]);
      v.riega("acacia", 14, [2.8, 4], [6, 20]);
    }
    v.riega("seca", 40, [0.6, 1.05], [3.1, 14]);
    v.riega("retama", 24, [0.6, 1], [3.2, 12]);
    v.rocas(egipto ? 14 : 34, [0.3, 1.1], 3, "#c98f5c");
  },
  /** Susa, la ciudad del rey Asuero (Ester 8): columnas, jardines y murallas. */
  "meguido-palacio"(v) {
    const crema = "#f0dcb6", azul = "#3b78ab";
    // el muro de la ciudad, con sus torres y una franja de ladrillo azul
    const m: P[] = [[-34, -18], [34, -18], [34, 18], [-34, 18]];
    m.forEach((a, i) => {
      const b = m[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 8.5), g = -Math.atan2(b[1] - a[1], b[0] - a[0]);
      v.obra.muro(a, b, 3.4, 0.7, crema).caja(l, 0.34, 0.76, (a[0] + b[0]) / 2, 2.7, (a[1] + b[1]) / 2, azul, g, false);
      for (let k = 0; k < n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n; v.obra.torre(2, 4.8, 2, x, 0, z, "#f4e4c2", g).caja(2.06, 0.3, 2.06, x, 4, z, azul, g, false); }
    });
    palacio(v, 0, -23.5);
    for (const x of [-15, 15]) {
      // los jardines de adentro: estanque, granados y columnas
      v.obra.caja(7, 0.34, 3.6, x, 0, 0, "#e5cfa4").caja(6.5, 0.05, 3.1, x, 0.33, 0, "#2f7f9a", 0, false);
      v.tomado(x, 0, 3.2);
      for (const a of [-1, 1]) for (let k = -1; k <= 1; k++) v.obra.columna(x + k * 3, a * 2.7, 2.3, 0.17, "#f4ead2", 0, "#e0b24a");
      for (const a of [-1, 1]) for (let k = 0; k < 2; k++) v.mata("granado", x - 1.5 + k * 3, a * 2.9, 1.3);
    }
    v.riega("granado", 16, [1.1, 1.6], [3.6, 7.5], (x, z) => Math.abs(x) < 31 && Math.abs(z) < 15.5);
    v.riega("palma", 16, [4, 5.4], [5.2, 9], (x, z) => Math.abs(x) < 31.5 && Math.abs(z) < 16);
    for (const x of [-31, 31]) v.hilera("cipres", [x, -15], [x, 15], 2.5, [4, 5], 4);
    v.riega("anemonas", 40, [0.5, 0.75], [3, 7], (x, z) => Math.abs(x) < 31 && Math.abs(z) < 15.5);
    for (const [x, z, k] of [[-27, 14.6, 3.14], [-5, 15, 3.14], [4.6, 15, 3.14], [27.5, 14.6, 3.14], [0, 7.6, 0], [0.4, -7.8, 3.14]]) if (v.libre(x, z, 3.5)) v.obra.casa(3, 2, 2, x, 0, z, "#eacb9a", k), v.tomado(x, z, 1.8);
    v.publico(-8, 9, v.fuera, 2);
    v.publico(v.c.largo * 0.4, v.c.largo * 0.52, v.fuera, 2);
    for (let i = 0; i < 7; i++) v.asta(-8 + i * 3, v.fuera * 4.6, i % 2 ? "#3b78ab" : "#e0b24a", 3);
  },
};

// ---------------------------------------------------------------- lo que se repite
function campos(v: Siembra, uT: { value: number }) {
  v.arroyo([[6, -50], [3, -30], [1.5, -16], [2.6, -5.5], [1, 1], [2.6, 7.4], [1, 15], [4, 30], [2, 50]], 2.3, "#62b0ae", "#20606a", [["juncos", 0.7], ["juncos", 0.35]], uT);
  v.ciudad(-3, -41, 13, 4.6, ["#8fa25a", "#ecd8ae", "#7c9450"], 8);
  v.cerros = [[92, 18, 16], [210, 12, 30]];
  torre(v, -13, 1.6);
  // las viñas de Nabot (1 Reyes 21:1) adentro del circuito, y los trigales alrededor
  v.parcela("vid", -19, -3.6, -6, -0.6, 1.15, 0.82, [0.85, 1.1], 3.3);
  v.parcela("vid", -19, 3.8, -5, 5.6, 1.15, 0.82, [0.85, 1.1], 3.3);
  v.parcela("trigo", 7, -4.4, 18, 0.4, 0.8, 0.82, [0.8, 1.08], 3.2);
  v.parcela("trigo", -32, 15.6, -4, 23, 0.95, 0.85, [0.8, 1.1], 3.3);
  v.parcela("trigo", 8, 9, 30, 18, 0.95, 0.9, [0.8, 1.1], 3.3);
  v.parcela("vid", -34, -21, -14, -16, 1.3, 0.95, [0.85, 1.1], 3.5);
  v.hilera("cipres", [-29.5, -12], [-29.5, 10], 2.7, [4.4, 5.8], 4);
  v.riega("olivo", 24, [2.8, 4], [6, 22]);
  v.riega("anemonas", 60, [0.45, 0.68], [3, 8]);
  v.riega("retama", 20, [0.7, 1.1], [3.6, 12]);
  for (const [x, z, k] of [[30, -9, -1.3], [31, -3.5, -1.5], [30.4, 2.4, -1.6], [-33, 2, 1.4]]) v.obra.casa(3.2, 1.8, 2.5, x, 0, z, "#ead0a0", k), v.tomado(x, z, 2.2);
  v.rocas(12, [0.3, 0.7], 3, "#c6b292");
}
/** Las caballerizas: un techo largo sobre pilares, con sus pesebres y los caballos adentro. */
function caballerizas(v: Siembra, x: number, z: number, largo: number, mira: number) {
  const o = v.obra, n = Math.round(largo / 2), f = z + mira * 1.9;
  o.caja(largo, 2.5, 0.4, x, 0, z - mira * 1.9, "#d8bb86").caja(largo + 0.8, 0.26, 4.8, x, 2.5, z, "#a97f4c").caja(largo + 0.8, 0.2, 0.3, x, 2.76, f + mira * 0.4, "#c89b60", 0, false);
  for (const q of [-1, 1]) o.caja(0.4, 2.5, 3.8, x + (q * largo) / 2, 0, z, "#d8bb86");
  for (let i = 0; i <= n; i++) o.caja(0.34, 2.5, 0.34, x - largo / 2 + (i * largo) / n, 0, f, "#ead2a2");
  for (let i = 0; i < n; i++) o.caja(largo / n - 0.5, 0.5, 0.5, x - largo / 2 + ((i + 0.5) * largo) / n, 0, f - mira * 0.1, "#cbb083", 0, false);
  for (let i = 0; i < n; i += 1) if (v.az() < 0.7) caballoDe(v, x - largo / 2 + ((i + 0.5) * largo) / n, f - mira * 0.9);
  v.tomado(x, z, 3.4);
  for (let k = -largo / 2; k < largo / 2; k += 3) v.tomado(x + k, z, 3.4);
}
/** Un caballo en su pesebre, visto de frente (va en la hoja del público). */
function caballoDe(v: Siembra, x: number, z: number) {
  const k = v.entre(1.9, 2.1), i = Math.floor(v.az() * GENTE.columnas);
  // `brinca` de 2 en adelante: un caballo, que ni salta ni levanta los brazos
  v.gente.push({ x, z, alto: k, ancho: k * 0.667, tono: v.entre(0.8, 0.95), uv: [i / GENTE.columnas, 0, 1 / GENTE.columnas, 1 / GENTE.filas], brinca: 2 + v.az() });
}
function pozo(v: Siembra, x: number, z: number) {
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; v.obra.caja(0.52, 0.55, 0.3, x + Math.sin(a) * 0.78, 0, z + Math.cos(a) * 0.78, i % 2 ? "#d9c398" : "#c6ac7e", a); }
  v.obra.caja(0.9, 0.3, 2, x + 1.9, 0, z, "#c6ac7e", 0.2);
  v.tomado(x, z, 2);
}
/** La torre de la viña (Isaías 5:2). */
function torre(v: Siembra, x: number, z: number) {
  v.obra.torre(1.9, 3.4, 1.9, x, 0, z, "#d9c194", 0.5).caja(0.5, 0.9, 0.04, x + 0.47, 0, z + 0.85, "#3a2a1c", 0.5, false).caja(0.26, 0.4, 0.04, x + 0.47, 2, z + 0.85, "#3a2a1c", 0.5, false);
  v.tomado(x, z, 1.8);
}
/** Un granero de Egipto: redondo, de barro, con su escalera. */
function granero(v: Siembra, x: number, z: number) {
  if (!v.libre(x, z, 3.6, 0.9)) return;
  for (let j = 0; j < 7; j++) {
    const r = 1.02 * Math.sqrt(1 - (j / 7.4) ** 2), n = 12;
    v.obra.pon(torneado(x, z, r, 1.02 * Math.sqrt(1 - ((j + 1) / 7.4) ** 2), j * 0.34, 0.34, n), j === 6 ? "#a06f3c" : "#e2b679");
  }
  v.obra.bultos.push({ p: Array.from({ length: 9 }, (_, i) => [x + Math.cos(i * 0.7) * 0.9, z + Math.sin(i * 0.7) * 0.9] as P), y: 0, h: 2.1 });
  v.obra.caja(0.4, 0.5, 0.06, x, 0, z + 1.02, "#4a3018", 0, false);
  v.tomado(x, z, 1.1);
}
function torneado(x: number, z: number, r0: number, r1: number, y: number, h: number, n: number) {
  const pos: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2, p = (an: number, r: number, yy: number) => [x + Math.cos(an) * r, yy, z + Math.sin(an) * r];
    pos.push(...p(a, r0, y), ...p(a, r1, y + h), ...p(b, r0, y), ...p(b, r0, y), ...p(a, r1, y + h), ...p(b, r1, y + h));
  }
  const g = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)).setAttribute("uv", new BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.computeVertexNormals();
  return g;
}
/** La puerta de la ciudad, con su atalaya arriba (2 Samuel 18:24). La pista termina al pasarla. */
function puerta(v: Siembra) {
  const p = lugar(v.c, 3.4), g = Math.atan2(p.rx, p.rz), f = [p.rx, p.rz], r = [-f[1], f[0]], en = (d: number, s = 0) => [p.x + r[0] * d + f[0] * s, p.z + r[1] * d + f[1] * s] as const;
  for (const q of [-1, 1]) {
    const [x, z] = en(q * 4.3);
    v.obra.torre(2.2, 7.4, 3.4, x, 0, z, "#e8d1a2", g);
    for (let k = 0; k < 3; k++) { const [a, b] = en(q * (6.4 + k * 2.6)); if (lejosDe(v.c, a, b) > 4) v.obra.caja(2.7, 3.2, 0.9, a, 0, b, "#dcc396", g); }
    v.tomado(x, z, 2);
  }
  v.obra.caja(6.6, 1.1, 2.6, p.x, 6, p.z, "#e1c998", g).torre(3, 1.6, 2, p.x, 7.1, p.z, "#eedab0", g);
}
/** El palacio de Susa, detrás del muro. */
function palacio(v: Siembra, x: number, z: number) {
  const o = v.obra;
  o.caja(26, 2.6, 8, x, 0, z, "#dfc291").caja(20, 4.6, 6, x, 2.6, z - 0.6, "#f3e0b8").caja(20.6, 0.4, 6.6, x, 7.2, z - 0.6, "#3b78ab", 0, false).caja(21, 0.4, 7, x, 7.6, z - 0.6, "#f1d9a6", 0, false);
  for (let i = 0; i < 10; i++) o.columna(x - 9 + i * 2, z + 2.9, 4.6, 0.26, "#f7ecd4", 2.6, "#e0b24a");
  v.tomado(x, z, 8);
  for (const q of [-8, 8]) v.tomado(x + q, z, 6);
}

export function vistaDe(c: Circuito, aire: string, quien: string, uT: { value: number }): Vista {
  const v = new Siembra(c), base = c.id.replace("-r", ""), haz = LUGARES[`${base}-${aire}`] ?? LUGARES[`${base}-${{ meguido: "tarde", jezreel: "llanura", corinto: "estadio" }[base]}`];
  haz(v, quien, uT);
  return v;
}
