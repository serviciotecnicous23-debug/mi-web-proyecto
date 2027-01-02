/**
 * «Los carros de Salomón» en 3D: la cámara que va detrás, las riendas en un dedo, el polvo, la raya que avisa en el suelo y lo que se
 * recoge. Las reglas están en shared/arcade/carros.ts; los caballos y los carros, en carros-tiro.ts; el mundo, en carros-lugar.ts.
 */
import {
  AdditiveBlending, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion,
  RingGeometry, ShaderMaterial, Shape, ShapeGeometry, TorusGeometry, Vector2, Vector3, type BufferGeometry, type Material, type Texture,
} from "three";
import { CARROS, DURA, HUELLA, RAYA, dif, lugar, metaDe, type Carro, type Circuito, type Cosa, type EstadoCarros } from "@shared/arcade/carros";
import { lee, type Suceso } from "@shared/arcade/base";
import type { PartidaJugada } from "@shared/mesa/repetir";
import type { Aire, Escena } from "@/games/mesa3d/escena";
import { cargaFiguras } from "@/games/mesa3d/figuras";
import { junta, pinta } from "@/games/mesa3d/geometria";
import type { Mesa3D } from "@/games/mesa3d/Lienzo";
import { redondel } from "@/games/mesa3d/materiales";
import { pedirGente, type NombreGente } from "../templo/three/gente";
import type { Bucle } from "./bucle";
import { Lugar3D } from "./carros-lugar";
import { LIBREAS, Tiros, type Marcha } from "./carros-tiro";
import { Persona } from "./persona";

/** Lo que se refleja en la madera y en el pelo de los caballos. */
export const AIRE_CARROS: Record<string, Aire> = {
  sol: { pared: "#b79c72", piso: "#8c6c45", ventana: "#fff0cf", cielo: "#a9cdf0", sol: "#ffe6bd", fuerza: 0.9, hojas: false },
  lluvia: { pared: "#6f7a80", piso: "#55503f", ventana: "#d4dde4", cielo: "#8796a3", sol: "#d9e2ea", fuerza: 0.7, hojas: false },
};
const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), C = new Color(), X = new Vector3(), U = new Vector3(), F = new Vector3(), AGUA = new Color("#dbeaf2"), LUZ = new Color("#fff6e0"), FLORES = ["#e0402f", "#ffd25e", "#ffffff", "#f59ab5", "#8f6fd6"].map((x) => new Color(x));
const PI = Math.PI, azar = (a: number, b: number) => a + Math.random() * (b - a), entre = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const suave = (a: number, b: number, v: number) => { const k = entre((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
/** Cuánto se acerca en `dt` segundos algo que va a la rapidez `k`. */
const hacia = (dt: number, k: number) => 1 - Math.exp(-dt * k);
const angulo = (a: number) => a - Math.round(a / (PI * 2)) * PI * 2;

// ---------------------------------------------------------------- polvo, gotas y aire
/** Bocanadas que tapan (0) y rayas finas (1: el aire que pasa, la lluvia, las piedritas). Todo en una malla. */
type Soplo = { x: number; y: number; z: number; vx: number; vy: number; vz: number; tam: number; crece: number; t: number; dura: number; tipo: 0 | 1; largo: number; giro: number; pesa: number; color: Color; a: number };
class Soplos {
  private l: Soplo[] = [];
  private g = new InstancedBufferGeometry();
  private d: InstancedBufferAttribute[];
  readonly malla: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  constructor(private tope: number, ruido: Texture) {
    // aquí y no arriba: los campos se llenan antes que `tope`
    this.d = [0, 1, 2].map(() => new InstancedBufferAttribute(new Float32Array(tope * 4), 4).setUsage(DynamicDrawUsage));
    const p = new PlaneGeometry(1, 1);
    this.g.index = p.index;
    this.g.setAttribute("position", p.getAttribute("position")).setAttribute("uv", p.getAttribute("uv"));
    ["aSitio", "aEje", "aColor"].forEach((k, i) => this.g.setAttribute(k, this.d[i]));
    this.malla = new Mesh(this.g, new ShaderMaterial({
      transparent: true, depthWrite: false, side: DoubleSide, uniforms: { uRuido: { value: ruido } },
      vertexShader: `attribute vec4 aSitio, aEje, aColor; varying vec2 vQ; varying vec4 vC; varying float vTipo, vSuya;
void main() {
  vQ = uv; vC = aColor; vTipo = aEje.w; vSuya = aEje.x;
  vec4 c = viewMatrix * vec4(aSitio.xyz, 1.);
  if (aEje.w < .5) { float s = sin(aEje.x), k = cos(aEje.x); c.xy += mat2(k, s, -s, k) * position.xy * aSitio.w; }
  else { vec3 e = (viewMatrix * vec4(aEje.xyz, 0.)).xyz; c.xyz += e * uv.y + normalize(cross(e, c.xyz)) * position.x * aSitio.w; }
  // pegado a la cámara, un grano de polvo taparía la pantalla
  vC.a *= smoothstep(.8, 3.4, -c.z);
  gl_Position = projectionMatrix * c;
}`,
      fragmentShader: `uniform sampler2D uRuido; varying vec2 vQ; varying vec4 vC; varying float vTipo, vSuya;
void main() {
  vec2 q = vQ - .5;
  float a, l = 1.;
  if (vTipo < .5) {
    float n = texture2D(uRuido, vQ * .34 + vSuya).r;
    a = smoothstep(.5, .06, length(q) + (n - .5) * .46);
    l = .78 + .5 * vQ.y * n;
  } else a = (1. - smoothstep(.1, .5, abs(q.x))) * smoothstep(0., .25, vQ.y) * smoothstep(1., .6, vQ.y);
  if (a * vC.a < .01) discard;
  gl_FragColor = vec4(vC.rgb * l, a * vC.a);
  #include <colorspace_fragment>
}` }));
    this.malla.frustumCulled = false;
    this.malla.renderOrder = 12;
  }
  echa(s: Partial<Soplo> & { x: number; y: number; z: number; color: Color }) {
    if (this.l.length >= this.tope) return;
    this.l.push({ vx: 0, vy: 0, vz: 0, tam: 0.4, crece: 1, t: 0, dura: 0.7, tipo: 0, largo: 0.5, giro: azar(0, 6), pesa: 0, a: 0.6, ...s });
  }
  avanza(dt: number) {
    let n = 0;
    for (let i = this.l.length - 1; i >= 0; i--) {
      const p = this.l[i];
      if ((p.t += dt) >= p.dura) {
        this.l[i] = this.l[this.l.length - 1];
        this.l.pop();
      }
    }
    for (const p of this.l) {
      p.vy -= p.pesa * dt;
      const f = p.tipo ? 1 : Math.exp(-dt * 2.2), k = p.t / p.dura;
      p.x += p.vx * dt;
      p.y = Math.max(0.02, p.y + p.vy * dt);
      p.z += p.vz * dt;
      p.vx *= f;
      p.vz *= f;
      this.d[0].setXYZW(n, p.x, p.y, p.z, p.tam + p.crece * p.t);
      if (p.tipo) { const v = Math.hypot(p.vx, p.vy, p.vz) || 1; this.d[1].setXYZW(n, (p.vx / v) * p.largo, (p.vy / v) * p.largo, (p.vz / v) * p.largo, 1); }
      else this.d[1].setXYZW(n, p.giro + p.t * 0.5, 0, 0, 0);
      this.d[2].setXYZW(n++, p.color.r, p.color.g, p.color.b, p.a * (p.tipo ? 1 : Math.min(1, k * 7)) * (1 - k) ** (p.tipo ? 0.5 : 1.3));
    }
    this.g.instanceCount = n;
    if (n) for (const a of this.d) a.needsUpdate = true;
  }
  suelta() {
    this.malla.material.dispose();
  }
}

// ---------------------------------------------------------------- lo que se recoge y lo que estorba
const COSAS: Record<Cosa["t"], { geo: () => BufferGeometry; sube: number; halo?: string; gira?: number }> = {
  cebada: {
    sube: 0.16, halo: "#ffcf4a", gira: 1.2,
    geo: () => junta(...Array.from({ length: 15 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i / 15) * 0.13; return pinta(junta(new CylinderGeometry(0.012, 0.016, 0.52, 4).translate(0, 0.26, 0), new ConeGeometry(0.036, 0.25, 5).translate(0, 0.58, 0)).rotateX(r * 2.3).rotateY(a).translate(Math.sin(a) * r * 0.4, 0, Math.cos(a) * r * 0.4), i % 3 ? "#eeb437" : "#d8962a"); }), pinta(new TorusGeometry(0.1, 0.03, 6, 14).rotateX(PI / 2).translate(0, 0.27, 0), "#b6331f")),
  },
  agua: {
    sube: 0.12, halo: "#6fd3ff", gira: 0.8,
    geo: () => junta(pinta(new LatheGeometry([[0, 0], [0.1, 0], [0.2, 0.14], [0.22, 0.28], [0.15, 0.42], [0.09, 0.48], [0.14, 0.56], [0.1, 0.55]].map(([x, y]) => new Vector2(x, y)), 18), "#c96f3d"), pinta(new CircleGeometry(0.1, 14).rotateX(-PI / 2).translate(0, 0.53, 0), "#67c9f2"), ...[-1, 1].map((s) => pinta(new TorusGeometry(0.09, 0.022, 5, 10, PI).rotateZ((-s * PI) / 2).translate(s * 0.14, 0.42, 0), "#a9552b"))),
  },
  carta: {
    sube: 0.5, halo: "#ffe28a", gira: 1.6,
    geo: () => junta(pinta(new CylinderGeometry(0.1, 0.1, 0.52, 14).rotateZ(PI / 2), "#f7e7bd"), pinta(new CylinderGeometry(0.104, 0.104, 0.07, 14).rotateZ(PI / 2), "#b6231a"), ...[-1, 1].flatMap((s) => [pinta(new CylinderGeometry(0.03, 0.03, 0.16, 8).rotateZ(PI / 2).translate(s * 0.33, 0, 0), "#6b4020"), pinta(new CylinderGeometry(0.05, 0.05, 0.05, 10).rotateZ(PI / 2).translate(s * 0.42, 0, 0), "#d7a242")])),
  },
  charco: { sube: 0.05, geo: () => manchon(0.56, 0.42, 3) },
  bache: {
    sube: 0.045,
    geo: () => junta(pinta(manchon(0.42, 0.34, 5), "#4b3018"), pinta(manchon(0.3, 0.24, 8).translate(0, 0.004, 0), "#2c1a0c"), ...Array.from({ length: 9 }, (_, i) => { const a = i * 0.7 + (i % 2) * 0.16, r = 0.05 + (i % 3) * 0.022; return pinta(new CylinderGeometry(r * 0.7, r, r * 1.1, 5).rotateY(i).translate(Math.sin(a) * 0.43, r * 0.4, Math.cos(a) * 0.35), i % 2 ? "#a98a63" : "#8d7350"); })),
  },
};
/** Una mancha de orilla dispareja, acostada. */
function manchon(rx: number, rz: number, n: number): BufferGeometry {
  const s = new Shape(Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * PI * 2, k = 1 + Math.sin(a * 3 + n) * 0.1 + Math.sin(a * 5 + n * 2) * 0.07; return new Vector2(Math.cos(a) * rx * k, Math.sin(a) * rz * k); }));
  return new ShapeGeometry(s).rotateX(-PI / 2);
}
/** Un saco de trigo, amarrado arriba. */
const saco = () => junta(pinta(new LatheGeometry([[0, 0], [0.13, 0], [0.18, 0.08], [0.17, 0.22], [0.1, 0.3], [0.045, 0.33], [0.09, 0.4], [0, 0.39]].map(([x, y]) => new Vector2(x, y)), 11), "#cfa970"), pinta(new TorusGeometry(0.055, 0.018, 5, 9).rotateX(PI / 2).translate(0, 0.325, 0), "#7c4a22"));
/** Dónde va cada uno en la caja (en metros): cinco a cada lado de quien lleva las riendas. */
const EN_CAJA = [[-0.27, 0.57], [0.06, 0.57], [-0.24, 0.85], [0.08, 0.86], [-0.08, 1.12]].flatMap(([z, y]) => [[-0.35, y, z], [0.35, y, z]]);
/** Quién corre a pie: su modelo y su ropa. */
const A_PIE: Record<string, { de: NombreGente; tine?: Record<string, string> }> = {
  ahimaas: { de: "levita" }, etiope: { de: "hombre2", tine: { piel: "#4a2c1c", tunica: "#e0a52f", pelo: "#140d0a" } }, elias: { de: "profeta" }, felipe: { de: "hombre1", tine: { tunica: "#c8402c", manto: "#efe0c0" } },
};

type Avisos = { suceso: (s: Suceso, x: number, y: number) => void; cuadro: () => void };
/** Lo que se suaviza de cada carro entre cuadro y cuadro. */
type Va = Marcha & { quien: string; pie: boolean; polvo: number };

export class Carros3D implements Mesa3D {
  private lugar: Lugar3D;
  private tiros: Tiros | null = null;
  private gente = new Map<number, Persona>();
  private soplos: Soplos;
  private c: Circuito;
  private van: Va[];
  private raya: InstancedMesh;
  private zona: Mesh<PlaneGeometry, MeshBasicMaterial>[] = [];
  private sombras: InstancedMesh;
  private halos: InstancedMesh;
  private cosas = new Map<string, InstancedMesh>();
  private sacos: InstancedMesh | null = null;
  /** Los que se cayeron: ruedan un momento y se quedan atrás. */
  private caidos: { p: Vector3; v: Vector3; g: number }[] = [];
  private foto: Texture;
  private t = 0;
  private tiembla = 0;
  private destello = 0;
  // ---- la mano
  /** Los dedos puestos en la pista: con uno basta, y se puede cambiar de mano sin que frenen. `x` e `y`, desde dónde se mide el deslizón; `va`, dónde está y cuándo se movió. */
  private dedos: { id: number; x: number; y: number; va: [number, number, number]; /** Hasta cuándo se traga lo que sobra del último deslizón. */ hasta: number }[] = [];
  private tecla = false;
  private huella = 1;
  private grita = false;
  /** De qué lado está el dedo que corre, para poner el botón del otro (0: todavía no se sabe). */
  lado = 0;
  // ---- la cámara
  private ojo = { giro: 0, y: 0, d: 0, abre: 0, listo: false, /** De qué lado del carro se ven la salida y la llegada. */ lado: 0, fase: "" };
  private alto = true;
  // ---- que no se canse el teléfono
  private media = 16;
  private peor = 0;
  private ultimo = 0;
  nivel = 0;
  /** Cámara lenta mientras se aprende a soltar. */
  lento = 1;
  /** La cámara lenta de la meta. */
  private cruce = 1;
  /** Tu mejor carrera en esta pista: corre al lado, transparente. */
  private antes: { e: EstadoCarros; pasos: [number, number][]; i: number; k: number } | null = null;
  /** Por dónde iba cada uno en cada cuadro de la carrera: así se sabe cuántos segundos le llevas. */
  private paso = { mio: [] as number[], suyo: [] as number[], i: 0, j: 0 };
  verAntes = true;

  constructor(private e: Escena, private b: Bucle<EstadoCarros>, private avisa: Avisos, mejor: PartidaJugada | null) {
    const { c, carros, aire } = b.e;
    this.c = c;
    this.huella = carros[0].huella;
    e.camara.near = 0.4;
    e.camara.far = 480;
    this.lugar = new Lugar3D(e, c, aire, carros[0].quien);
    this.soplos = new Soplos(190, this.lugar.nube);
    if (mejor?.cinta) {
      const pasos: [number, number][] = [];
      lee(mejor.cinta, (m, n) => (pasos.push([m, n]), true));
      this.antes = { e: CARROS.empezar({ semilla: mejor.semilla, nivel: mejor.nivel, opciones: mejor.opciones as Record<string, string> }), pasos, i: 0, k: 0 };
    }
    this.van = [...carros, ...(this.antes ? [this.antes.e.carros[0]] : [])].map((x, i) => ({ quien: x.quien, pie: x.pie, polvo: 0, s: x.s, d: x.d, v: 0, vd: 0, fase: i * 0.37, galopa: 0, arre: 0, giro: 0, ladea: 0 }));
    // la raya: puntas de flecha que se encienden por la huella
    const v = new Shape([new Vector2(-0.44, -0.13), new Vector2(0, 0.07), new Vector2(0.44, -0.13), new Vector2(0.44, 0.02), new Vector2(0, 0.22), new Vector2(-0.44, 0.02)]);
    this.raya = new InstancedMesh(new ShapeGeometry(v).rotateX(-PI / 2).rotateY(PI), new MeshBasicMaterial({ transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false, side: DoubleSide, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), RAYA.son + 1);
    for (let i = 0; i <= RAYA.son; i++) this.raya.setColorAt(i, C.set("#fff"));
    this.raya.renderOrder = 7;
    const plano = new PlaneGeometry(1, 1).rotateX(-PI / 2);
    this.foto = redondel("rgba(20,12,4,.62)", "rgba(20,12,4,0)");
    this.sombras = new InstancedMesh(plano, new MeshBasicMaterial({ map: this.foto, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), 8);
    this.sombras.renderOrder = 7;
    this.halos = new InstancedMesh(new RingGeometry(0.42, 0.56, 30).rotateX(-PI / 2), new MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false, blending: AdditiveBlending, toneMapped: false }), 10);
    for (let i = 0; i < 10; i++) this.halos.setColorAt(i, C.set("#fff"));
    this.halos.renderOrder = 8;
    const hay = new Set(b.e.cosas.map((q) => q.t));
    if (b.e.lluvia !== null) hay.add("charco");
    for (const t of hay) {
      const m = t === "charco" ? new MeshStandardMaterial({ color: "#4d6c7c", roughness: 0.06, metalness: 0.15, envMapIntensity: 1.6, transparent: true, opacity: 0.86, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }) : new MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), im = new InstancedMesh(COSAS[t].geo(), m, 12);
      im.renderOrder = t === "charco" || t === "bache" ? 6 : 0;
      im.frustumCulled = false;
      im.castShadow = !!COSAS[t].halo;
      this.cosas.set(t, im);
      e.mundo.add(im);
    }
    if (b.e.reto?.sacos) {
      this.sacos = new InstancedMesh(saco(), new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), b.e.reto.sacos + 4);
      this.sacos.castShadow = this.sacos.receiveShadow = true;
      this.sacos.frustumCulled = false;
      e.mundo.add(this.sacos);
    }
    if (b.e.reto?.junto) for (let i = 0; i < 2; i++) {
      const z = new Mesh(new PlaneGeometry(0.96, 3.6).rotateX(-PI / 2), new MeshBasicMaterial({ color: "#8ff0a8", transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
      z.renderOrder = 6;
      this.zona.push(z);
    }
    for (const m of [this.raya, this.sombras, this.halos]) m.frustumCulled = false;
    e.mundo.add(this.raya, this.sombras, this.halos, this.soplos.malla, ...this.zona);
    const n = navigator as Navigator & { deviceMemory?: number };
    if (matchMedia("(pointer: coarse)").matches && ((n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory ?? 8) <= 3)) this.nivel = 1;
    e.alPaso = (ms) => this.pasa(ms);
    if (import.meta.env.DEV) Object.assign(window, { __ac: { m: this, b } });
  }
  async listas() {
    const { carros } = this.b.e, [f] = await Promise.all([
      cargaFiguras("/arte-juegos/v1/accion/carros"), this.lugar.listas(),
      ...carros.map(async (x, i) => {
        if (!x.pie) return;
        const q = A_PIE[x.quien] ?? { de: "hombre1" }, m = await pedirGente(q.de), p = new Persona(this.e.mundo, 0);
        if (m) p.viste(m), p.tine(q.tine ?? {});
        // junto al carro del tesorero va de su tamaño; a solas, más grande, para verlo bien
        p.rig.scale = this.b.e.reto?.junto ? 0.78 : 0.94;
        this.gente.set(i, p);
      }),
    ]);
    this.tiros = new Tiros(this.e.mundo, f, this.van.length, this.lugar.luz);
    this.van.forEach((x, i) => this.tiros!.viste(i, LIBREAS[x.quien] ?? LIBREAS.jerusalen));
    this.calidad();
    this.dibuja(0, 1);
    this.e.pide();
  }

  // ---------------------------------------------------------------- la mano
  mando(): number {
    // la mejor carrera de antes avanza a la par, un cuadro por cada cuadro
    const a = this.antes;
    if (a && a.e.fin === null) {
      const p = a.pasos[a.i];
      if (p) {
        CARROS.cuadro(a.e, p[0]);
        a.e.sucesos.length = 0;
        if (++a.k >= p[1]) (a.k = 0), a.i++;
      }
    }
    if (a && this.b.e.fase === "corre") this.paso.mio.push(this.b.e.carros[0].s), this.paso.suyo.push(a.e.carros[0].s);
    const arre = this.grita && this.b.e.fase === "corre";
    this.grita = false;
    return (this.corre ? 1 : 0) + 2 * this.huella + (arre ? 6 : 0);
  }
  /** Cuántos segundos le llevas a tu mejor carrera (en contra, con menos). */
  ventaja(): number | null {
    const { paso: p } = this, { mio, suyo } = p, n = mio.length - 1;
    if (n < 60 || this.b.e.fase !== "corre" || this.antes!.e.fase === "cuenta") return null;
    while (p.i < n && mio[p.i] < suyo[n]) p.i++;
    while (p.j < n && suyo[p.j] < mio[n]) p.j++;
    return (mio[n] >= suyo[n] ? n - p.i : p.j - n) / 60;
  }
  /** En qué parte del paso van los caballos de quien juega (para que suenen los cascos). */
  get fase() {
    return this.van[0].fase;
  }
  /** ¿Van los caballos sueltos (dedo puesto, o la flecha)? */
  get corre() {
    return this.dedos.length > 0 || this.tecla;
  }
  arre() {
    if (this.b.e.carros[0].aliento >= 1) this.grita = true;
  }
  mueve(l: number) {
    this.huella = entre(this.huella + l, 0, 2);
  }
  corra(si: boolean) {
    this.tecla = si;
  }
  baja(ev: PointerEvent) {
    // un toque de otro dedo también es «¡Arre!»
    if (this.dedos.length) this.arre();
    else this.lado = ev.clientX > innerWidth / 2 ? 1 : -1;
    this.dedos.push({ id: ev.pointerId, x: ev.clientX, y: ev.clientY, va: [ev.clientX, ev.clientY, performance.now()], hasta: 0 });
  }
  arrastra(ev: PointerEvent) {
    const d = this.dedos.find((x) => x.id === ev.pointerId), { clientX: x, clientY: y } = ev, ya = performance.now();
    if (!d) return;
    // el punto de partida sigue al dedo: un pulgar que se corre de a poco no cambia de huella, un deslizón sí
    const k = ya < d.hasta ? 1 : Math.min(1, (ya - d.va[2]) / 600), paso = entre(this.e.ancho * 0.065, 22, 38);
    d.x += (d.va[0] - d.x) * k;
    d.y += (d.va[1] - d.y) * k;
    d.va = [x, y, ya];
    const dx = x - d.x, dy = y - d.y;
    if (ya < d.hasta) return;
    // un deslizón es una huella, aunque salga largo
    if (Math.abs(dx) > paso && Math.abs(dx) > Math.abs(dy) * 0.7) this.mueve(Math.sign(dx));
    else if (dy < -52 && Math.abs(dx) < 30) this.arre();
    else return;
    Object.assign(d, { x, y, hasta: ya + 170 });
  }
  sube(ev: PointerEvent) {
    this.dedos = this.dedos.filter((d) => d.id !== ev.pointerId);
  }
  olvida() {
    this.dedos = [];
    this.tecla = false;
  }

  // ---------------------------------------------------------------- cada cuadro
  suceso(s: Suceso) {
    const i = Number(s.k ?? 0), w = this.van[i] ?? this.van[0];
    if (s.t === "patina" && !i) this.tiembla = 1;
    else if (s.t === "bache") this.tiembla = 0.8;
    else if (s.t === "roza" && !i) this.tiembla = 0.35;
    else if (s.t === "salida") (this.ojo.abre = 1), (w.polvo += 12);
    else if (s.t === "arre") w.polvo += 12;
    else if (s.t === "charco") for (let k = 0; k < 14; k++) this.gota(w, 1);
    else if (/cebada|agua|carta/.test(s.t) && !i) this.chispas(s.t === "agua" ? "#9fe2ff" : "#ffd25e", 14);
    else if (s.t === "saco") {
      const p = lugar(this.c, w.s - 0.8, w.d);
      this.caidos.push({ p: new Vector3(p.x, p.y + 0.6, p.z), v: new Vector3(p.rx * w.v * 0.4 - p.rz * azar(-1, 1), 2.6, p.rz * w.v * 0.4 + p.rx * azar(-1, 1)), g: azar(0, 6) });
      if (this.caidos.length > 4) this.caidos.shift();
    }
    if (/^(sale|salida|pasa|vuelta|ultima|llego|carta)$/.test(s.t)) this.lugar.fiesta.value = 1;
    const p = this.e.proyecta(P.copy(this.punto(w.s, w.d, 1)));
    this.avisa.suceso(s, p.x, p.y);
  }
  /** Un puñado de chispas alrededor de quien juega. */
  private chispas(color: string, n: number) {
    const w = this.van[0], p = lugar(this.c, w.s + 0.7, w.d), c = new Color(color);
    if (!this.e.quieto) for (let k = 0; k < n; k++) this.soplos.echa({ x: p.x + azar(-0.4, 0.4), y: p.y + 0.5, z: p.z + azar(-0.4, 0.4), vx: p.rx * w.v * 0.8 + azar(-1.8, 1.8), vy: azar(1.4, 3.6), vz: p.rz * w.v * 0.8 + azar(-1.8, 1.8), pesa: 6, tipo: 1, largo: 0.16, tam: 0.05, crece: 0, dura: azar(0.4, 0.8), a: 1, color: c });
  }
  private punto(s: number, d: number, alto: number) {
    const p = lugar(this.c, s, d);
    return new Vector3(p.x, p.y + alto, p.z);
  }
  private pasa(ms: number): boolean {
    const dt = ms / 1000;
    if (!this.b.pausa) {
      // los últimos pasos antes de la meta se ven despacio: ahí se sabe quién llegó primero
      const e = this.b.e, yo = e.carros[0], falta = metaDe(e) - yo.s, cruza = !this.e.quieto && (e.fase === "corre" ? falta < 5 && falta > -1 && yo.v > 2 : e.fase === "llega" && yo.llego !== null && e.f < 16);
      this.cruce += ((cruza ? 0.3 : 1) - this.cruce) * Math.min(1, dt * (cruza ? 11 : 3.2));
      const va = Math.min(this.lento, this.cruce), q = this.b.corre(ms * va);
      this.t += dt;
      this.cuida(ms);
      this.lugar.pasa(dt);
      this.dibuja(dt * va, q);
    }
    this.avisa.cuadro();
    return !this.b.pausa;
  }
  private dibuja(dt: number, q: number) {
    const e = this.b.e, l = e.carros, vmax = e.nivel.v;
    this.van.forEach((w, i) => {
      const c = l[i] ?? this.antes!.e.carros[0];
      this.lleva(w, c, q, dt, vmax);
      if (c.pie) return this.camina(i, w, c);
      // encima del tuyo, el transparente se borra: así no se confunden
      if (i >= l.length) w.sombra = Math.max(0.001, this.verAntes && this.antes!.e.fin === null && e.fase !== "cuenta" ? suave(0.7, 2.6, Math.hypot(dif(this.c, w.s, this.van[0].s), w.d - this.van[0].d)) : 0);
      this.tiros?.pon(i, this.c, w);
    });
    this.tiros?.sube();
    const yo = this.van[0];
    this.marca(yo, l[0]);
    this.ponCosas();
    if (this.sacos && this.tiros) this.ponSacos(dt);
    // la gente se alegra cuando pasa algo, y en la última vuelta no para
    const f = this.lugar.fiesta, calma = e.fase === "llega" || (e.vueltas > 1 && yo.s > (e.vueltas - 1) * this.c.largo) ? 0.8 : 0.22;
    f.value = mezcla(f.value, calma, hacia(dt, 0.5));
    this.mira(dt);
    this.levanta(dt);
    this.soplos.avanza(dt);
    const p = lugar(this.c, yo.s + 2, yo.d * 0.6);
    this.lugar.alumbra(p.x, p.y, p.z);
    if (this.nivel < 3) this.e.renderer.shadowMap.needsUpdate = true;
    this.tiempo(dt);
  }
  /** Suaviza lo que hace un carro: dónde va, su galope, lo que se ladea y lo que se atraviesa al patinar. */
  private lleva(w: Va, c: Carro, q: number, dt: number, vmax: number) {
    const s = mezcla(c.sa, c.s, q), anda = Math.max(0, s - w.s), k = this.c.k[Math.floor((((s % this.c.largo) + this.c.largo) % this.c.largo) / this.c.ds) % this.c.q.length];
    w.s = s;
    w.d = mezcla(c.da, c.d, q);
    w.v = c.v;
    w.vd = mezcla(w.vd, c.vd, hacia(dt, 12));
    w.galopa = mezcla(w.galopa, suave(0.1, vmax * 0.45, c.v), hacia(dt, 7));
    w.arre = mezcla(w.arre, c.arre ? 1 : 0, hacia(dt, c.arre ? 9 : 3));
    w.fase = (w.fase + anda / (c.pie ? mezcla(0.9, 2.6, suave(0, vmax, c.v)) : mezcla(1.1, 2.9, suave(0, vmax, c.v)))) % 1000;
    w.ladea = mezcla(w.ladea, entre((k * c.v * c.v) / 34 + w.vd * 0.05, -0.26, 0.26), hacia(dt, 8));
    // el patinazo: la caja se abre hacia afuera, colea y se endereza; un poco antes ya avisa
    const va = DURA.patinazo - c.patina, atraviesa = c.patina ? c.lado * 0.85 * Math.min(1, va / 9) * (c.patina / DURA.patinazo) ** 0.7 * (1 + 0.3 * Math.sin(va * 0.3)) : (k > 0 ? -1 : 1) * suave(0.2, 1, c.pasa) * 0.3;
    w.giro = mezcla(w.giro, atraviesa, hacia(dt, 16));
  }
  private camina(i: number, w: Va, c: Carro) {
    const p = this.gente.get(i);
    if (!p) return;
    const a = lugar(this.c, w.s, w.d), r = p.rig, corre = suave(0.6, 4, c.v);
    r.x = a.x;
    r.y = a.y;
    r.z = a.z;
    r.yaw = Math.atan2(a.rx - a.rz * (w.vd / Math.max(c.v, 3)), a.rz + a.rx * (w.vd / Math.max(c.v, 3))) + w.giro * 0.5;
    r.phase = w.fase * PI * 2;
    r.moving = suave(0.05, 1.2, c.v);
    r.t = this.t + i;
    p.posa(false, (o) => {
      // correr de verdad: el cuerpo echado adelante, la zancada larga y los codos doblados
      const s = Math.sin(r.phase), k = Math.cos(r.phase);
      o.tilt += corre * (0.24 + 0.1 * w.arre);
      o.sway += w.ladea * 0.9;
      o.musloL = mezcla(o.musloL, s * 0.95 + 0.25, corre);
      o.musloR = mezcla(o.musloR, -s * 0.95 + 0.25, corre);
      o.rodL = mezcla(o.rodL, 0.35 + 1.25 * Math.max(0, k), corre);
      o.rodR = mezcla(o.rodR, 0.35 + 1.25 * Math.max(0, -k), corre);
      o.armL = mezcla(o.armL, -s * 0.95 - 0.2, corre);
      o.armR = mezcla(o.armR, s * 0.95 - 0.2, corre);
      o.codoL = mezcla(o.codoL, 1.5, corre);
      o.codoR = mezcla(o.codoR, 1.5, corre);
      o.bob += corre * 0.05 * Math.abs(s);
      if (corre > 0.5) o.pisa = false;
    });
  }
  /** La raya del suelo: las marcas están quietas en la pista y se encienden según lo que toque hacer. */
  private marca(yo: Va, c: Carro) {
    const { raya: r, fase } = this.b.e, m = this.raya;
    let n = 0;
    if (r && fase === "corre") {
      const i0 = Math.ceil((yo.s + (c.pie ? 0.5 : 1.3)) / RAYA.paso), d = (c.huella - 1) * HUELLA, late = 0.86 + 0.14 * Math.sin(this.t * 13);
      for (let k = 0; k < RAYA.son - 3; k++) {
        const s = (i0 + k) * RAYA.paso, x = r[Math.round((s - c.s) / RAYA.paso)];
        if (!x) continue;
        const p = lugar(this.c, s, d), cerca = suave(15.5, 9, s - yo.s);
        F.set(p.rx, p.ry, p.rz);
        X.set(p.rz, 0, -p.rx).normalize();
        U.crossVectors(F, X);
        m.setMatrixAt(n, M.makeBasis(X, U, F).scale(S.set(x === 2 ? 1.08 : 0.92, 1, x === 2 ? 1.15 : 0.9).multiplyScalar(0.5 + 0.5 * cerca)).setPosition(p.x, p.y + 0.05, p.z));
        m.setColorAt(n++, x === 2 ? C.setRGB(1 * late, 0.07, 0.03) : C.setRGB(1, 0.52, 0.04));
      }
    }
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor!.needsUpdate = true;
  }
  private ponCosas() {
    // mientras se cuenta, la cámara pasa por delante: lo que se recoge brota al final
    const e = this.b.e, va: Record<string, number> = {}, brota = e.fase === "cuenta" ? suave(DURA.cuenta * 0.6, DURA.cuenta * 0.85, e.f) : 1;
    let h = 0;
    for (const q of e.cosas) {
      const im = this.cosas.get(q.t), f = COSAS[q.t], i = va[q.t] ?? 0;
      if (!im || q.ya || i >= 12) continue;
      va[q.t] = i + 1;
      const giro = f.gira ? this.t * f.gira + q.s : Math.atan2(q.rx, q.rz) + q.s, sube = f.sube + (f.halo ? Math.sin(this.t * 2.6 + q.s) * 0.05 : 0);
      im.setMatrixAt(i, M.compose(P.set(q.x, q.y + sube, q.z), Q.setFromAxisAngle(U.set(0, 1, 0), giro), S.setScalar((f.halo ? 1.25 : 1) * Math.max(0.001, brota))));
      if (f.halo && h < 10) {
        this.halos.setMatrixAt(h, M.compose(P.set(q.x, q.y + 0.06, q.z), Q.identity(), S.setScalar((0.92 + 0.1 * Math.sin(this.t * 4 + q.s)) * Math.max(0.001, brota))));
        this.halos.setColorAt(h++, C.set(f.halo));
      }
    }
    for (const [t, im] of this.cosas) (im.count = va[t] ?? 0), (im.instanceMatrix.needsUpdate = true);
    this.halos.count = h;
    this.halos.instanceMatrix.needsUpdate = this.halos.instanceColor!.needsUpdate = true;
    // la mancha debajo de los que van a pie, y de los carros cuando se apagaron las sombras de verdad
    let n = 0;
    e.carros.forEach((c, i) => {
      if (!c.pie && this.nivel < 3) return;
      const w = this.van[i], p = lugar(this.c, w.s, w.d);
      F.set(p.rx, p.ry, p.rz);
      X.set(p.rz, 0, -p.rx).normalize();
      U.crossVectors(F, X);
      this.sombras.setMatrixAt(n++, M.makeBasis(X, U, F).scale(c.pie ? S.set(0.72, 1, 0.72) : S.set(1.25, 1, 3)).setPosition(p.x, p.y + 0.045, p.z));
    });
    this.sombras.count = n;
    this.sombras.instanceMatrix.needsUpdate = true;
    // la zona donde hay que ir, a los dos lados del carro del tesorero
    this.zona.forEach((z, i) => {
      const o = this.van[1], d = o.d + (i ? 1 : -1) * HUELLA, yo = this.van[0], p = lugar(this.c, o.s, d), dentro = Math.abs(dif(this.c, yo.s, o.s)) < 2.1 && Math.abs(yo.d - d) < 0.5;
      z.visible = e.fase !== "llega" && Math.abs(d) < HUELLA * 1.4;
      z.position.set(p.x, p.y + 0.05, p.z);
      z.rotation.y = Math.atan2(p.rx, p.rz);
      z.material.opacity = dentro ? 0.6 + 0.12 * Math.sin(this.t * 8) : 0.3;
      z.material.color.set(dentro ? "#7dffa0" : "#fff2b8");
    });
  }
  private ponSacos(dt: number) {
    const m = this.sacos!, van = this.b.e.sacos;
    this.tiros!.caja(0, M);
    const caja = M.clone();
    for (let i = 0; i < van; i++) m.setMatrixAt(i, M.makeRotationY(i * 1.7).setPosition(...(EN_CAJA[i] as [number, number, number])).premultiply(caja));
    this.caidos.forEach((c, i) => {
      c.v.y -= 9 * dt;
      c.p.addScaledVector(c.v, dt);
      const suelo = 0.1;
      if (c.p.y < suelo) (c.p.y = suelo), c.v.multiplyScalar(0.55), (c.v.y = Math.abs(c.v.y) * 0.5);
      m.setMatrixAt(van + i, M.compose(c.p, Q.setFromAxisAngle(U.set(0.8, 0.2, 0.56).normalize(), (c.g += dt * c.v.length() * 2)), S.setScalar(0.5)));
    });
    m.count = van + this.caidos.length;
    m.instanceMatrix.needsUpdate = true;
  }
  private gota(w: Va, f: number) {
    const p = lugar(this.c, w.s + azar(-0.6, 0.8), w.d + azar(-0.4, 0.4));
    this.soplos.echa({ x: p.x, y: p.y + 0.1, z: p.z, vx: p.rx * w.v * 0.5 + azar(-1.4, 1.4), vy: azar(1.4, 3.2) * f, vz: p.rz * w.v * 0.5 + azar(-1.4, 1.4), pesa: 9, tam: 0.035, crece: 0, tipo: 1, largo: 0.2, dura: 0.5, a: 0.8, color: AGUA });
  }
  /** El polvo de cada carro, el aire que pasa con «¡Arre!» y la lluvia. */
  private levanta(dt: number) {
    const e = this.b.e, mojado = this.lugar.moja.value, yo = this.van[0];
    this.van.forEach((w, i) => {
      const c = e.carros[i];
      if (!c || w.v < 1 || Math.abs(dif(this.c, yo.s, w.s)) > 26) return;
      const patina = c.patina > 0;
      w.polvo += dt * (w.pie ? 5 : 15) * (patina ? 2.4 : w.v / e.nivel.v + c.pasa * 1.4) * (this.nivel > 1 ? 0.5 : 1);
      for (; w.polvo > 1; w.polvo--) {
        if (mojado > 0.5 && Math.random() < 0.7) {
          this.gota(w, 0.6);
          continue;
        }
        const p = lugar(this.c, w.s - (w.pie ? 0 : azar(0.6, 1.1)), w.d + (w.pie ? 0 : (Math.random() < 0.5 ? -1 : 1) * 0.37 + azar(-0.1, 0.1)));
        this.soplos.echa({ x: p.x, y: p.y + 0.08, z: p.z, vx: p.rx * w.v * 0.22 + azar(-0.5, 0.5) - (patina ? p.rz * c.lado * 2.6 : 0), vy: azar(0.3, 0.9), vz: p.rz * w.v * 0.22 + azar(-0.5, 0.5) + (patina ? p.rx * c.lado * 2.6 : 0), tam: azar(0.2, 0.4) * (w.pie ? 0.6 : 1), crece: azar(1.1, 2.1) * (patina ? 1.5 : w.pie ? 0.6 : 1), dura: azar(0.55, 1.1) * (patina ? 1.3 : 1), a: patina ? 0.85 : 0.5, color: this.polvo });
      }
    });
    const k = this.e.camara;
    if (yo.arre > 0.3 && !this.e.quieto) for (let n = Math.floor(dt * 60 + Math.random()); n > 0; n--) {
      // rayas de aire que vienen de frente, siempre a los lados
      k.getWorldDirection(F);
      const a = azar(0, PI * 2), r = azar(1.3, 2.8), q = lugar(this.c, yo.s + 7, 0);
      this.soplos.echa({ x: q.x + Math.cos(a) * -q.rz * r, y: q.y + 1.5 + Math.abs(Math.sin(a)) * 2, z: q.z + Math.cos(a) * q.rx * r, vx: -F.x * 9, vy: 0, vz: -F.z * 9, tipo: 1, largo: 2.4, tam: 0.032, crece: 0, dura: 0.55, a: 0.8, color: LUZ });
    }
    // la gente echa flores mientras llegas
    if (e.fase === "llega" && e.cuenta.gano && !this.e.quieto) for (let n = Math.floor(dt * 75 + Math.random()); n > 0; n--) {
      const q = lugar(this.c, yo.s + azar(-2, 4), yo.d + azar(-2.4, 2.4));
      this.soplos.echa({ x: q.x, y: q.y + azar(1.8, 3.6), z: q.z, vx: azar(-0.6, 0.6), vy: azar(0, 1.2), vz: azar(-0.6, 0.6), pesa: 2.2, tipo: 1, largo: 0.11, tam: 0.11, crece: 0, dura: azar(1, 1.9), a: 1, color: FLORES[Math.floor(Math.random() * 5)] });
    }
    if (e.lluvia === null) return;
    // la lluvia viene detrás: mientras más cerca, más aprieta
    const falta = yo.s - e.lluvia, f = 0.16 + 0.84 * suave(36, 6, falta);
    for (let n = Math.floor(dt * 330 * f * (this.nivel > 1 ? 0.5 : 1) + Math.random()); n > 0; n--) {
      const q = lugar(this.c, yo.s + azar(-3, 9), azar(-5, 5));
      this.soplos.echa({ x: q.x, y: q.y + azar(3, 6), z: q.z, vx: 2.5, vy: -17, vz: 1, tipo: 1, largo: 0.95, tam: 0.024, crece: 0, dura: 0.32, a: 0.8, color: AGUA });
    }
  }
  private polvo = new Color("#f3dfb8");
  /** La tormenta: el suelo se moja vuelta tras vuelta y a ratos relampaguea. */
  private tiempo(dt: number) {
    const e = this.b.e;
    if (e.lluvia === null) return;
    this.lugar.moja.value = mezcla(this.lugar.moja.value, entre(0.35 + 0.3 * Math.max(0, this.van[0].s / this.c.largo), 0, 1), hacia(dt, 0.6));
    this.destello = Math.max(0, this.destello - dt * 2.6);
    if (!this.e.quieto && this.destello <= 0 && Math.random() < dt * 0.07) this.destello = 1;
    const d = this.destello;
    this.e.renderer.toneMappingExposure = 1.06 + (d > 0.72 || (d > 0.3 && d < 0.5) ? 0.55 : 0);
  }

  // ---------------------------------------------------------------- la cámara
  private mira(dt: number) {
    const e = this.b.e, yo = this.van[0], o = this.ojo, c = this.c, cam = this.e.camara, pie = e.carros[0].pie;
    const fov = this.alto ? 66 : 46, atras = (this.alto ? 5.3 : 4.7) * (pie ? 0.74 : 1), sube = (this.alto ? 4.15 : 2.55) * (pie ? 0.8 : 1);
    // mira hacia donde va a estar la pista, no hacia donde está: así la curva se ve venir
    const a = lugar(c, yo.s - 2.4), b = lugar(c, yo.s + 5.6), quiere = Math.atan2(b.x - a.x, b.z - a.z), d = yo.d * 0.66, p = lugar(c, yo.s + 0.3, d), luego = lugar(c, yo.s + 4);
    if (!o.listo) Object.assign(o, { giro: quiere, y: p.y, d, listo: true });
    o.giro += angulo(quiere - o.giro) * hacia(dt, 7.5);
    o.y = mezcla(o.y, Math.max(p.y, mezcla(p.y, luego.y, 0.4)), hacia(dt, 6));
    o.abre = mezcla(o.abre, this.e.quieto ? 0 : yo.arre, hacia(dt, 5));
    const { giro } = o, lejos = atras - o.abre * 0.35, alto = sube - o.abre * 0.35, adelante = this.alto ? 3.6 : 4.4, fx = Math.sin(giro), fz = Math.cos(giro), falta = c.puente ? dif(c, yo.s, c.puente.abajo) : 99;
    cam.position.set(p.x - fx * lejos, o.y + alto, p.z - fz * lejos);
    P.set(p.x + fx * adelante, o.y + (this.alto ? 0.35 : 0.5), p.z + fz * adelante);
    // al salir se ve el carro de frente y la cámara se pone detrás; al llegar, al revés. Siempre por encima de la pista: así ningún muro ni pilar lo tapa
    const k = this.e.quieto || e.fase === "corre" ? 0 : e.fase === "cuenta" ? 1 - suave(0, DURA.cuenta * 0.72, e.f) : suave(0, DURA.llegada, e.f);
    if (k) {
      if (o.fase !== e.fase) {
        // del lado donde no haya otro carro en medio; y si va solo, del que tenga más sitio
        const cerca = this.van.slice(1, e.carros.length).sort((a, b) => Math.abs(a.s - yo.s) - Math.abs(b.s - yo.s))[0], otro = cerca ? cerca.d - yo.d : 0;
        Object.assign(o, { fase: e.fase, lado: (Math.abs(otro) > 0.5 ? otro : yo.d + 0.1) > 0 ? -1 : 1 });
      }
      // sin meterse debajo del puente
      const frente = e.fase === "cuenta" && e.carros.length === 4 ? 2.7 : 4.3;
      const q = lugar(c, yo.s + mezcla(-lejos, falta > 0 ? Math.min(frente, falta - 4.4) : frente, k), mezcla(d, o.lado * 2.6, suave(0, 0.5, k))), carro = lugar(c, yo.s - (pie ? 0 : 0.1), yo.d);
      // al pasar por el costado se alza, para que quepan los caballos y quien los lleva
      cam.position.lerp(S.set(q.x, q.y + mezcla(alto, 1.55, k) + Math.sin(k * PI) * (this.alto ? 1.7 : 0.7), q.z), suave(0, 0.3, k));
      P.lerp(S.set(carro.x, carro.y + (pie ? 0.95 : 0.8), carro.z), suave(0, 0.18, k));
    }
    this.tiembla = Math.max(0, this.tiembla - dt * 2.4);
    const t = this.e.quieto ? 0 : this.tiembla * this.tiembla * 0.09, tx = Math.sin(this.t * 61) * t;
    cam.position.x += tx;
    cam.position.y += Math.sin(this.t * 47) * t;
    P.x += tx;
    cam.fov = fov + o.abre * 7;
    cam.aspect = this.e.ancho / this.e.alto;
    cam.up.set(0, 1, 0);
    cam.lookAt(P);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld(true);
    // debajo del puente se abre un hueco para no perder de vista el carro
    const h = this.lugar.hueco.value;
    h.z = 0;
    if (c.puente && p.y < 0.5) {
      const abre = suave(7, 4.4, Math.abs(falta + 1.2));
      if (abre > 0) {
        const r = this.e.renderer.getPixelRatio(), v = this.e.proyecta(P.set(p.x + fx * 0.3, p.y + 0.5, p.z + fz * 0.3)), z = Math.hypot(cam.position.x - p.x, cam.position.y - p.y, cam.position.z - p.z);
        h.set(v.x * r, (this.e.alto - v.y) * r, this.e.ancho * r * (this.alto ? 0.62 : 0.22) * abre, z + 0.4);
      }
    }
  }
  encuadra() {
    this.alto = this.e.alto > this.e.ancho * 0.95;
    this.calidad();
    this.mira(0);
    this.e.pide();
  }

  // ---------------------------------------------------------------- la calidad
  /** Si el aparato no da abasto, baja de a poco (o de dos en dos): primero la nitidez, luego la gente y al final las sombras. */
  private cuida(ms: number) {
    this.media += (ms - this.media) * 0.04;
    if (this.media < 25 || this.t - this.ultimo < 2.5) return;
    this.ultimo = this.t;
    if (!this.nivel) this.peor = this.media;
    if (this.nivel < 3) this.nivel = Math.min(3, this.nivel + (this.media > 40 ? 2 : 1));
    else {
      // si ni así corrió más, es un teléfono que no pasa de 30 cuadros (por ahorrar batería): se vuelve a lo bonito
      if (this.peor < 37 && this.media > this.peor * 0.85) this.nivel = 0;
      this.ultimo = Infinity;
    }
    this.calidad();
  }
  private calidad() {
    const r = this.e.renderer, pr = Math.min(devicePixelRatio || 1, [2, 1.5, 1.2, 1][this.nivel]);
    if (r.getPixelRatio() !== pr) {
      r.setPixelRatio(pr);
      r.setSize(this.e.ancho, this.e.alto, false);
    }
    this.lugar.sol.castShadow = this.nivel < 3;
    this.lugar.aliviana(this.nivel);
  }
  suelta() {
    this.e.alPaso = null;
    this.e.renderer.toneMappingExposure = 1.06;
    this.lugar.suelta();
    this.tiros?.suelta();
    this.soplos.suelta();
    this.gente.forEach((p) => p.suelta());
    this.foto.dispose();
    for (const m of [this.raya, this.sombras, this.halos, ...this.cosas.values(), ...(this.sacos ? [this.sacos] : [])]) (m.material as Material).dispose(), m.dispose();
    this.zona.forEach((z) => z.material.dispose());
  }
}
