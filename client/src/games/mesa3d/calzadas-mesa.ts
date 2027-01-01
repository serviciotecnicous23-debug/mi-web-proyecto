/**
 * La mesa de «Restaurador de calzadas» en 3D: un pedazo de Judá en miniatura, puesto en una bandeja de madera (docs/calzadas.md y
 * docs/mesas-3d.md). Aquí se pone cada cosa en su losa, se cuenta con movimiento lo que cambia de una foto a la otra y se marca lo que
 * se puede tocar. Con qué se pinta está en `calzadas-tintas.ts`; las piezas, en `calzadas-piezas.ts` y `calzadas-ciudad.ts`; lo que se
 * mueve solo, en `calzadas-vida.ts`. De las reglas no sabe nada.
 *
 * Todo se mide en lugares (una losa, 1 de ancho) dentro de `mapa`, que es `A` veces más grande. Lo que se repite va en tandas
 * (`InstancedMesh`), para que un teléfono sencillo dé abasto.
 */
import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, GreaterDepth, Group, HemisphereLight, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Quaternion, SRGBColorSpace, Vector3, type Material,
} from "three";
import { azarConSemilla } from "@shared/mesa";
import { FILA, FUENTE, PUEBLO, mapaPara, type Mapa } from "@shared/mesa/calzadas-mapa";
import type { Mesa } from "@shared/mesa/calzadas";
import { agua } from "../accion/campo3d";
import { mezcla, sale, suave, type Escena, type Orillas } from "./escena";
import { reparte, torno } from "./geometria";
import { MesaTablero } from "./tablero3d";
import { FAMILIAS } from "./calzadas-dibujos";
import { bandeja, casaDeDios, ciudad, utiles } from "./calzadas-ciudad";
import {
  ESTANQUE, GRUESO3, HUNDE, LADOS3, NUDO, PUNTA, SOLAR, aldea, aldeaToldo, aro, calzada, canto, casa, casaToldo, cerro, cerroEn, charco, cinta, encina, enSolar, espigas, flor, gavilla, hexagono, lejosDeRama, lejosDelNudo, losaCubierta, losaDe, mata, mogote, pendon, piedrita, pino, puebloAlzado, puebloCaido, sello, sillar, suelo, tablilla, tambor, velo, type P2,
} from "./calzadas-piezas";
import { A, Tintas, labrada } from "./calzadas-tintas";
import { Vida } from "./calzadas-vida";
import type { Ev, Marcas } from "./calzadas-juego";

const RAD = Math.PI / 180;
/** Los grados de la cámara: lo más acostada que se pone, y lo más de arriba. */
const BAJA = 46, ALTA = 57;
/** En la ventana de la ciudad el mapa no cabe entero: los puntos que mide ahí una losa, hasta que se acaba la partida. */
const CHICA = 50;
/** Dónde va el sello de la familia en su losa: en la punta de adelante. */
const SELLO: P2 = [0, 0.43];
/** Cuál de las losas es la de Jerusalén: la que sigue a los seis terrenos. */
const LA_CIUDAD = 6;
/** Lo que mide cada piedra de las que dicen cuánto falta para unir un pueblo, y dónde va su tablilla. */
const PASO = 0.1, TABLILLA = 0.365;
/** Cuánto se agrandan la casa y la aldea para que se vean bien en el teléfono. */
const TAMANO = [1.32, 1.08];
type Que = "cerro" | "mogote" | "pino" | "encina" | "canto" | "sillar" | "tambor" | "trigo" | "gavilla" | "mata" | "flor";
/** Algo sembrado en una losa. `cede`, quién lo quita: 1, la casa; 2, la plazuela; de 4 en adelante, cada calzada; 256, solo sale cuando alguien vive ahí. */
type Cosa = { h: number; x: number; y: number; z: number; giro: number; ladea: number; s: [number, number, number]; color: Color; cede: number; v: number; de: number; va: number };
type Tanda = { im: InstancedMesh; cosas: Cosa[] };
type Aro = { h: number; c: Color };
const M4 = new Matrix4(), N4 = new Matrix4(), V = new Vector3(), E = new Vector3(), Q = new Quaternion(), Q2 = new Quaternion(), C = new Color(), YE = new Vector3(0, 1, 0), ZETA = new Vector3(0, 0, 1), EQUIS = new Vector3(1, 0, 0);
const NADA = new Matrix4().makeScale(0, 0, 0), BLANCO = new Color(1, 1, 1), ORO = new Color("#ffbd2c"), GRIS = new Color("#a89880"), NOCHE = new Color("#2a1c10"), HUECO = new Color("#8a775f");
/** Sale del suelo pasándose un poco y se acomoda. */
const brota = (k: number) => (k >= 1 ? 1 : 1 + 2.1 * (k - 1) ** 3 + 1.1 * (k - 1) ** 2);
/** Cuántos puntos se dibujan por cada punto de la página, de un aparato que va sobrado a uno que va justo. */
const NITIDEZ = [2, 1.5, 1.2, 1];
const con = <T,>(l: readonly T[], i: number, x: T) => l.map((y, k) => (k === i ? x : y));

export class MesaCalzadas extends MesaTablero {
  readonly M: Mapa;
  readonly t = new Tintas();
  alTocarLugar: (h: number | null) => void = () => {};
  /** En las pruebas, con el reloj a mano, no tiene sentido bajar la calidad. */
  cuida = true;
  private mapa = new Group();
  private x: number[];
  private z: number[];
  private mini = this.t.material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
  private tela = this.t.material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: DoubleSide }));
  private tandas = {} as Record<Que, Tanda>;
  private losas: InstancedMesh[];
  private tapas: InstancedMesh[];
  private aros: InstancedMesh;
  private casas: [cuerpo: InstancedMesh, toldo: InstancedMesh][];
  private sellos: InstancedMesh;
  private cualSello: InstancedBufferAttribute;
  private hojaSellos: CanvasTexture;
  private charcos: InstancedMesh;
  /** El pueblo de cada región: caído, otra vez en pie y con su pendón; y cuánto falta para unirlo. */
  private pueblos: [caido: InstancedMesh, alzado: InstancedMesh, pendon: InstancedMesh];
  private tablas: InstancedMesh;
  private piedras: InstancedMesh;
  /** El camino hasta el pueblo que se eligió, en rayitas, y la luz que lo recorre cuando queda unido. */
  private senda: Mesh;
  private luz: Mesh[];
  private vias: Mesh;
  private porLosa = new Map<number, { clave: string; g: BufferGeometry; nueva: boolean }>();
  private templo: Mesh;
  private vida: Vida;
  private f: Mesa | null = null;
  private etapa = 0;
  // las marcas
  private m3: Marcas | null = null;
  private clave = "";
  private late: InstancedMesh[];
  private firme: InstancedMesh[];
  private brillos: { late: Aro[]; firme: Aro[] } = { late: [], firme: [] };
  private vidrio = this.t.material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.7, transparent: true, opacity: 0.74, side: DoubleSide }));
  private vidrioTela = this.t.material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.7, transparent: true, opacity: 0.8, side: DoubleSide }));
  private fantasma = { via: new Mesh(new BufferGeometry(), this.vidrio), casas: [[casa(), casaToldo()], [aldea(), aldeaToldo()]].map(([c, t]) => { const g = new Group(); g.add(new Mesh(c, this.vidrio), new Mesh(t, this.vidrioTela)); return g; }), h: -1 };
  /** La medalla de quien acaba de trabajar, que cae sobre la losa. */
  private cae: { h: number; a: number; y: number; s: number } | null = null;
  // la pose de cada losa: cuánto sube, cuánto se ha volteado (de 0, cubierta, a 1) y cuánto de su casa, o de su pueblo, se ha levantado
  private altura: Float32Array;
  private vuelta: Float32Array;
  private hogar: Float32Array;
  private alza: Float32Array;
  private sucia = true;

  constructor(e: Escena, personas: number) {
    super(e);
    const M = (this.M = mapaPara(personas)), { t } = this, zc = (Math.max(...M.y) * FILA) / 2, xc = Math.max(...M.x) / 2;
    this.x = M.x.map((v) => v - xc);
    this.z = M.y.map((v) => v * FILA - zc);
    [this.altura, this.vuelta, this.hogar, this.alza] = [0, 0, 0, 0].map(() => new Float32Array(M.n));
    this.mapa.scale.setScalar(A);
    this.fijo.add(this.mapa);
    // de lejos y con poco ángulo: las losas de arriba quedan casi tan grandes como las de abajo
    e.camara.fov = 15;
    e.camara.near = 10;
    e.camara.far = 160;
    e.nitidez = NITIDEZ[this.nivel];
    e.sol.angle = 0.56;
    e.sol.penumbra = 0.35;
    e.sol.shadow.radius = 2.4;
    e.mundo.add(this.cielo);

    const tanda = (g: BufferGeometry, cuantas: number, { m = this.mini as Material, sombra = true, color = false } = {}) => {
      const im = new InstancedMesh(g, m, cuantas);
      im.castShadow = sombra;
      im.receiveShadow = true;
      im.frustumCulled = false;
      im.count = 0;
      if (color) im.setColorAt(0, BLANCO);
      this.mapa.add(im);
      return im;
    };
    this.losas = [0, 1, 2, 3, 4, PUEBLO, LA_CIUDAD].map((k) => tanda(losaDe(k), k === LA_CIUDAD ? 1 : M.n));
    const { cuerpo, cara } = losaCubierta(), [pinta, relieve] = labrada();
    t.guarda(pinta), t.guarda(relieve);
    this.tapas = [tanda(cuerpo, M.n, { color: true }), tanda(cara, M.n, { m: t.material(new MeshStandardMaterial({ map: pinta, bumpMap: relieve, bumpScale: 2.2, roughness: 0.92 })), sombra: false, color: true })];
    // no hay dos piedras del mismo tono
    const az = azarConSemilla(3);
    M.x.forEach((_, h) => { C.setRGB(1, 0.985, 0.95).multiplyScalar(0.9 + az() * 0.2); for (const im of this.tapas) im.setColorAt(h, C); });
    this.aros = tanda(aro(), M.n, { m: t.material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.42 })), sombra: false, color: true });
    for (const [q, g, n, sombra] of [["cerro", cerro(), 16, true], ["mogote", mogote(), 12, true], ["pino", pino(), 400, true], ["encina", encina(), 60, true], ["canto", canto(), 200, true], ["sillar", sillar(), 760, true], ["tambor", tambor(), 90, true], ["trigo", espigas(), 1500, false], ["gavilla", gavilla(), 40, true], ["mata", mata(), 320, false], ["flor", flor(), 120, false]] as const) this.tandas[q] = { im: tanda(g, n, { sombra, color: true }), cosas: [] };
    this.casas = [[tanda(casa(), M.n), tanda(casaToldo(), M.n, { m: this.tela, color: true })], [tanda(aldea(), M.n), tanda(aldeaToldo(), M.n, { m: this.tela, color: true })]];
    this.pueblos = [tanda(puebloCaido(), 5), tanda(puebloAlzado(), 5), tanda(pendon(), 5, { m: this.tela, color: true })];
    this.tablas = tanda(tablilla(), 5), this.piedras = tanda(piedrita(), 50, { sombra: false, color: true });
    this.charcos = tanda(charco(), 8, { m: t.guarda(agua({ claro: "#7fd6e6", hondo: "#1f7fa8", crece: 1.6, fuerza: 0.3, red: 0.5, va: [0.05, 0.03] })), sombra: false });

    // el sello de cada familia: un disco de barro con su símbolo, al frente de la casa
    const hoja = document.createElement("canvas");
    hoja.width = 512;
    hoja.height = 128;
    this.hojaSellos = t.guarda(new CanvasTexture(hoja));
    this.hojaSellos.colorSpace = SRGBColorSpace;
    this.hojaSellos.anisotropy = 8;
    this.sellos = tanda(sello(), M.n * 2 + 1, { m: t.material(new MeshStandardMaterial({ map: this.hojaSellos, roughness: 0.82, transparent: true }), "sello") });
    this.sellos.renderOrder = 4; // después del brillo, para que no lo cubra
    this.cualSello = new InstancedBufferAttribute(new Float32Array(M.n * 2 + 1), 1);
    this.sellos.geometry.setAttribute("familia", this.cualSello);

    // Jerusalén, la casa de Dios y las calzadas
    const c = M.centro, pon = (g: BufferGeometry, m: Material = this.mini, sombra = true) => this.mete(g, m, { sombra, en: this.mapa });
    pon(ciudad()).position.set(this.x[c], 0, this.z[c]);
    this.templo = pon(casaDeDios(0));
    this.templo.position.set(this.x[c], 0.004, this.z[c]);
    this.vias = pon(new BufferGeometry(), t.material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }), "cae"), false);
    this.vias.frustumCulled = false;
    this.linderos(tanda);

    // la bandeja y la mesa
    const { marco, fondo } = bandeja(M);
    pon(marco.translate(-xc, 0, -zc), this.m.de("nogal", { tinte: "#dcb389", pulido: 0.5, relieve: 0.4 }));
    pon(fondo.translate(-xc, 0, -zc), t.guarda(new MeshStandardMaterial({ color: "#4a3421", roughness: 1 })), false);
    pon(utiles()).position.y = -GRUESO3 - 0.03;
    // (la redonda de las demás mesas, `mesaDePiedra`, tiene las caras hacia adentro: se ve su fondo, y las sombras caen lejos)
    const r = Math.hypot(zc + 1.2, 3.4) * A, tabla = torno([[0, -0.9], [r - 0.3, -0.9], [r - 0.04, -0.7], [r, -0.2], [r - 0.08, -0.05], [r - 0.3, 0], [0, 0]], 96);
    this.mete(reparte(tabla, r * 0.7), this.m.de("roble", { tinte: "#a8835c", pulido: 0.5, relieve: 0.4 })).position.y = (-GRUESO3 - 0.03) * A;

    // el brillo de lo que se puede tocar: late; lo elegido y lo que pasa, no. Lo que tape un árbol se ve a través, más apagado
    const brillo = velo(), luz = (depth: boolean) => t.guarda(new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false, ...(depth ? {} : { depthFunc: GreaterDepth, opacity: 0.2 }) }));
    [this.late, this.firme] = [0, 1].map((k) => {
      const a = tanda(brillo, M.n, { m: luz(true), sombra: false, color: true }), b = tanda(brillo, M.n, { m: luz(false), sombra: false, color: true });
      for (const x of [a, b]) (x.receiveShadow = false), (x.renderOrder = 2 + k);
      b.instanceMatrix = a.instanceMatrix;
      b.instanceColor = a.instanceColor;
      return [a, b];
    });
    // la senda y la luz se ven por encima de todo: es un camino entero, aunque lo tape una casa
    const raya = (color: string, opacity: number) => { const m = pon(new BufferGeometry(), t.guarda(new MeshBasicMaterial({ color, opacity, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: DoubleSide })), false); (m.visible = m.receiveShadow = m.frustumCulled = false), (m.renderOrder = 5), (m.position.y = 0.04); return m; };
    this.senda = raya("#fff0a8", 0.92);
    this.luz = [raya("#ffa51f", 0.5), raya("#fff8d2", 1)];
    for (const g of [this.fantasma.via, ...this.fantasma.casas]) (g.visible = g.matrixAutoUpdate = false), (g.renderOrder = 3), this.mapa.add(g);

    this.vida = new Vida(e, this.mapa, t, M, this.x, this.z, { hacia: (h) => (this.f ? this.hacia(this.f, h) : []), vecino: (h, i) => this.ladosDe(h)[i] });
    e.scene.onBeforeRender = () => this.sucia && this.escribe();
    if (!e.quieto) e.alPaso = this.paso;
    if (import.meta.env.DEV) Object.assign(e, { mesa: this });
  }
  /** Las piedras de lindero entre una región y otra («no traspases los linderos antiguos», Proverbios 22:28). */
  private linderos(tanda: (g: BufferGeometry, n: number, o: { color?: boolean }) => InstancedMesh) {
    const { M } = this, l: Matrix4[] = [], az = azarConSemilla(6);
    M.x.forEach((_, h) => LADOS3.forEach(([dx, dz], i) => {
      const v = this.ladosDe(h)[i];
      if (v < h || h === M.centro || v === M.centro || M.region[v] === M.region[h]) return;
      for (const k of [-0.245, -0.175, -0.105, 0.105, 0.175, 0.245]) l.push(new Matrix4().compose(new Vector3(this.x[h] + dx - dz * 2 * k, -0.022, this.z[h] + dz + dx * 2 * k), new Quaternion().setFromAxisAngle(YE, az() * 6), new Vector3(0.5, 0.62, 0.5).multiplyScalar(0.9 + az() * 0.25)));
    }));
    const im = tanda(canto(0), l.length, { color: true });
    l.forEach((m, i) => (im.setMatrixAt(i, m), im.setColorAt(i, C.setRGB(1.55, 1.6, 1.7))));
    im.count = l.length;
  }

  // ---------------------------------------------------------------- lo que hay en cada losa
  private siembra(h: number, k: number): [Que, Cosa][] {
    const l: [Que, Cosa][] = [], az = azarConSemilla(h * 71 + k * 13 + 9), px: P2[] = [];
    const pon = (q: Que, x: number, z: number, s: number | [number, number, number] = 1, { giro = az() * 6.28, ladea = 0, color = "#ffffff", y = 0, cede = 0, libre = 0.085, tono = 0.16 } = {}) => {
      // y deja libre la orilla, donde va el aro de la familia
      if (enSolar(x, z, -0.02) || Math.max(Math.abs(x), Math.abs(x) * 0.5 + Math.abs(z) * 0.866) > 0.375) cede |= 1;
      if (lejosDelNudo(x, z) < libre + 0.03) cede |= 2;
      // al frente va el sello de la familia; y un árbol no se para delante de la puerta ni de la plazuela
      if (Math.hypot(x - SELLO[0], z - SELLO[1]) < 0.13) cede |= 1;
      if ((q === "pino" || q === "encina") && Math.abs(x) < 0.15) cede |= z > NUDO[1] ? 2 : z > SOLAR[1] ? 1 : 0;
      for (let i = 0; i < 6; i++) if (lejosDeRama(i, x, z) < libre) cede |= 4 << i;
      l.push([q, { h, x, y: y + suelo(k, x, z) - 0.002, z, giro, ladea, s: typeof s === "number" ? [s, s, s] : s, color: new Color(color).multiplyScalar(1 + (az() - 0.5) * 2 * tono), cede, v: 1, de: 1, va: 1 }]);
    };
    /** Varias, repartidas al azar: lejos de lo que ya hay y dentro de la losa. */
    const varias = (n: number, lejos: number, f: (x: number, z: number) => void, alta = false) => {
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 40; j++) {
          const x = (az() - 0.5) * 0.96, z = (az() - 0.5) * 1.1;
          // lo alto no va al fondo, para no tapar el frente de la losa de atrás
          if (Math.max(Math.abs(x), Math.abs(x) * 0.5 + Math.abs(z) * 0.866) > 0.44 || (alta && z < -0.3) || px.some((p) => Math.hypot(p[0] - x, p[1] - z) < lejos)) continue;
          px.push([x, z]);
          f(x, z);
          break;
        }
    };
    if (k === 0) {
      // en medio, el cerro, que se allana cuando alguien levanta ahí su casa; los árboles de la ladera se van con él
      const s = h % 2 ? -1 : 1, alto = 0.9 + az() * 0.35, arbol = (x: number, z: number, t: number, o = {}) => { const q = az(); q > 0.9 ? pon("encina", x, z, t * 0.95, o) : pon("pino", x, z, q > 0.62 ? [t * 0.6, t * 1.35, t * 0.6] : t, { tono: 0.24, color: q > 0.62 ? "#b4d3a4" : q > 0.45 ? "#f2ffc8" : "#ffffff", ...o }); };
      pon("cerro", ...SOLAR, [1, alto, 1], { giro: s < 0 ? Math.PI : 0, tono: 0.05 });
      for (const [x, z, t] of [[-0.17, 0.07, 0.8], [-0.12, 0.12, 0.95], [0.03, 0.14, 1], [0.13, 0.1, 0.9], [0.19, 0.03, 0.75], [-0.02, 0.1, 0.8], [-0.2, -0.02, 0.7], [0.07, 0.11, 0.7]]) arbol(x, z + SOLAR[1], t + az() * 0.2, { y: cerroEn(s * x, s * z) * alto - 0.006, cede: 1 });
      varias(26, 0.078, (x, z) => void (Math.hypot(x / 0.24, (z - SOLAR[1]) / 0.2) > 1 && arbol(x, z, (z < -0.2 ? 0.72 : 0.88) + az() * 0.28)), true);
      varias(9, 0.05, (x, z) => pon("mata", x, z, 0.8 + az() * 0.5, { color: "#8cb852", libre: 0.07 }));
    } else if (k === 1) {
      const v = (h * 7) % 3, bloques: number[][] = [];
      // un muro caído: hiladas que se van acortando
      const muro = (x0: number, z0: number, largo: number, alturas: number[], giro: number) => alturas.forEach((n, i) => {
        for (let j = 0; j < n; j++) { const d = (i - (alturas.length - 1) / 2) * (largo / alturas.length) + (j % 2) * 0.008; bloques.push([x0 + Math.cos(giro) * d, j * 0.036, z0 - Math.sin(giro) * d, largo / alturas.length - 0.003, 0.035, 0.052, giro]); }
      });
      if (v === 0) muro(-0.01, -0.2, 0.28, [4, 5, 3, 2, 1], 0), muro(-0.125, -0.1, 0.16, [1, 2, 3], Math.PI / 2);
      if (v === 1) muro(-0.09, -0.16, 0.11, [4, 5], 0.05), muro(0.09, -0.17, 0.1, [5, 3], -0.05), bloques.push([0, 0.176, -0.165, 0.19, 0.034, 0.05, 0]);
      if (v === 2) muro(0.03, -0.21, 0.26, [1, 3, 4, 5], 0.06), muro(0.13, -0.1, 0.15, [4, 3, 1], Math.PI / 2);
      for (const [x, y, z, w, a, f, g] of bloques) pon("sillar", x, z, [w, a, f], { y, giro: g, color: az() > 0.75 ? "#d5c09a" : "#eadbb9", cede: 1, tono: 0.1, libre: 0 });
      const columna = (x: number, z: number, n: number) => {
        px.push([x, z]);
        pon("sillar", x, z, [0.084, 0.016, 0.084], { giro: 0, color: "#f2e6c9", tono: 0.04, libre: 0.06 });
        for (let i = 0; i < n; i++) pon("tambor", x, z, [0.056, 0.048, 0.056], { y: 0.014 + i * 0.047, giro: i, tono: 0.07, libre: 0.06 });
      };
      const s = h % 2 ? 1 : -1;
      columna(s * 0.385, -0.06, 2 + (h % 3)), columna(-s * 0.375, -0.12, 1);
      px.push([-s * 0.36, 0.15]), pon("tambor", -s * 0.33, 0.14, [0.054, 0.15, 0.054], { y: 0.027, ladea: Math.PI / 2, giro: s * 0.5, libre: 0.06 });
      varias(9, 0.1, (x, z) => pon("sillar", x, z, [0.07 + az() * 0.05, 0.013, 0.06 + az() * 0.03], { color: "#dfcca3", libre: 0.075, tono: 0.1 }));
      varias(6, 0.07, (x, z) => pon("sillar", x, z, [0.05 + az() * 0.02, 0.03 + az() * 0.012, 0.038], { color: "#e6d4ac", tono: 0.12 }));
      varias(6, 0.05, (x, z) => pon("mata", x, z, 0.7 + az() * 0.4, { color: "#a7a355", libre: 0.07 }));
    } else if (k === 2) {
      const s = h % 2 ? 1 : -1;
      for (const [x, z, t] of [[s * 0.35, 0.13, 1], [-s * 0.37, 0.1, 0.92], [s * 0.4, -0.06, 0.86]]) px.push([x, z]), pon("gavilla", x, z, t, { libre: 0.07 });
      for (let j = -7; j <= 7; j++)
        for (let i = -8; i <= 8; i++) {
          const x = i * 0.056 + (j % 2) * 0.022 + (az() - 0.5) * 0.014, z = j * 0.06 + Math.sin(x * 5) * 0.012 + (az() - 0.5) * 0.01;
          if (Math.max(Math.abs(x), Math.abs(x) * 0.5 + Math.abs(z) * 0.866) > 0.445 || px.some((p) => Math.hypot(p[0] - x, p[1] - z) < 0.066)) continue;
          pon("trigo", x, z, (z < -0.28 ? 0.84 : 0.98) + az() * 0.22, { tono: 0.14, libre: 0.084 });
        }
    } else if (k === FUENTE) {
      const [ex, ez] = ESTANQUE, fuera = (x: number, z: number) => Math.hypot(x / 0.3, (z + 0.13) / 0.22) > 1;
      for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2 + 0.1; pon("canto", ex + Math.sin(a) * 0.252, ez + Math.cos(a) * 0.172, (Math.cos(a) < -0.3 ? 1.15 : 0.74) + az() * 0.3, { color: "#e3d8c0", y: -0.006, libre: 0 }); }
      for (const [x, z, t] of [[-0.06, -0.3, 1.9], [0.055, -0.315, 2.2], [0.13, -0.29, 1.5]]) pon("canto", x, z, [t, t * 1.35, t], { color: "#cfc3a8", libre: 0 });
      pon("encina", -0.37, -0.08, 1.15, { libre: 0 }), pon("encina", 0.385, -0.1, 1, { libre: 0 });
      px.push([0, -0.13], [-0.37, -0.08], [0.385, -0.1]);
      for (const [x, z] of [[-0.24, -0.02], [-0.2, 0.01], [0.235, -0.03], [0.2, 0.005], [-0.26, -0.18], [0.255, -0.2]]) pon("mata", x, z, 1.25 + az() * 0.5, { color: "#6fae4c", libre: 0 });
      varias(20, 0.055, (x, z) => void (fuera(x, z) && pon("mata", x, z, 0.7 + az() * 0.4, { color: "#9ccb62", libre: 0.07 })));
      varias(15, 0.055, (x, z) => void (fuera(x, z) && pon("flor", x, z, 0.9 + az() * 0.4, { color: az() > 0.5 ? "#ffffff" : "#ffc2d6", libre: 0.07, tono: 0.04 })));
    } else if (k === PUEBLO) {
      // el pueblo va aparte (`pueblos`); aquí, las losas de su calle y lo que creció
      for (const [x, z, w] of [[-0.05, 0.03, 0.1], [0.07, 0.05, 0.09], [-0.2, 0.17, 0.08], [0.2, 0.18, 0.09], [-0.31, 0.05, 0.07], [0.33, 0.06, 0.08]]) px.push([x, z]), pon("sillar", x, z, [w, 0.014, w * 0.75], { color: "#f0d3ad", giro: az() * 0.7, libre: 0.07, tono: 0.08 });
      varias(7, 0.08, (x, z) => pon("canto", x, z, 0.35 + az() * 0.35, { color: "#e0b184", libre: 0.08 }));
      varias(8, 0.06, (x, z) => pon("mata", x, z, 0.7 + az() * 0.5, { color: "#a9a45a", libre: 0.07 }));
    } else {
      px.push(SOLAR), pon("mogote", ...SOLAR, [0.95 + az() * 0.2, 0.85 + az() * 0.4, 1], { tono: 0.06 });
      for (const [x, z, t] of [[-0.37, 0.02, 1.2], [0.37, 0.14, 1], [-0.15, 0.01, 0.8]]) px.push([x, z]), pon("canto", x, z, [t, t * 1.15, t], { color: "#e2b27a", libre: 0.07 });
      varias(5, 0.1, (x, z) => pon("canto", x, z, 0.4 + az() * 0.4, { color: "#d9a468" }));
      varias(6, 0.07, (x, z) => pon("mata", x, z, 0.9 + az() * 0.6, { color: "#a8894c", libre: 0.07 }));
      varias(18, 0.055, (x, z) => pon("flor", x, z, 1.05 + az() * 0.5, { color: ["#ff6f86", "#ffa9bd", "#fff3f6"][Math.floor(az() * 3)], cede: 256, libre: 0.075, tono: 0.04 }));
    }
    return l;
  }
  /** ¿Sigue ahí esa cosa, con las calzadas y las casas que se ven? */
  private queda(c: Cosa, f: Mesa): boolean {
    const vive = f.casa[c.h] >= 0, via = f.via[c.h] >= 0;
    if ((c.cede & 1 && vive) || (c.cede & 2 && via) || (c.cede & 256 && !vive)) return false;
    return !via || !this.hacia(f, c.h).some((i) => c.cede & (4 << i));
  }
  private lados = new Map<number, number[]>();
  /** Qué vecino hay de cada lado (−1, la orilla). */
  private ladosDe(h: number): number[] {
    let l = this.lados.get(h);
    if (!l) this.lados.set(h, (l = LADOS3.map(([dx, dz]) => this.M.vecinos[h].find((v) => Math.hypot(this.x[v] - this.x[h] - dx * 2, this.z[v] - this.z[h] - dz * 2) < 0.1) ?? -1)));
    return l;
  }
  /** Los lados por donde la calzada de ese lugar se une con otra. */
  private hacia(f: Mesa, h: number): number[] {
    const c = this.M.centro;
    return f.via[h] < 0 && h !== c ? [] : this.ladosDe(h).flatMap((v, i) => (v >= 0 && (f.via[v] >= 0 || (v === c && h !== c)) ? [i] : []));
  }

  // ---------------------------------------------------------------- poner la foto
  /** Pone la mesa como en la foto. Lo que cambió desde la anterior se ve llegar, si `seVe`. */
  pon(f: Mesa, etapa: number, seVe: boolean) {
    const a = this.f, { M } = this, anda = seVe && !!a;
    this.f = f;
    this.despierta();
    // explorar: la losa se voltea y sale el terreno
    M.x.forEach((_, h) => {
      if (f.terreno[h] < 0 || h === M.centro || (a && a.terreno[h] >= 0)) return;
      const suyas = this.siembra(h, f.terreno[h]).map(([q, c]) => (this.tandas[q].cosas.push(c), c));
      for (const c of suyas) c.v = c.va = +this.queda(c, f);
      this.vuelta[h] = anda ? 0 : 1;
      if (!anda) return;
      suyas.forEach((c) => (c.v = 0));
      this.e.anima(820, (k) => {
        this.vuelta[h] = suave(Math.min(1, k / 0.7));
        suyas.forEach((c, i) => (c.v = c.va * brota(Math.min(1, Math.max(0, (k - 0.5) * 3 - (i % 7) * 0.07)))));
        this.sucia = true;
      }, () => suyas.forEach((c) => (c.v = c.va)));
    });
    // las casas y las aldeas caen en su sitio
    M.x.forEach((_, h) => {
      if (f.casa[h] < 0 || (a && a.alto[h] === f.alto[h])) return;
      this.hogar[h] = anda ? 0 : 1;
      if (anda) this.e.anima(560, (k) => ((this.hogar[h] = k), (this.sucia = true)), undefined, 90);
    });
    // el pueblo que se une se levanta cuando le llega la luz del camino (`une`)
    for (const h of M.pueblos) {
      if (f.via[h] >= 0 && a && a.via[h] >= 0) continue;
      this.alza[h] = f.via[h] >= 0 && !anda ? 1 : 0;
      if (f.via[h] >= 0 && anda) this.e.anima(900, (k) => ((this.alza[h] = k), (this.sucia = true)), undefined, 1000);
    }
    this.ponVias(f, a, anda);
    if (etapa !== this.etapa || !a) this.ponTemplo(etapa, anda && etapa > this.etapa);
    this.vida.pon(f, etapa);
    if (f.fin && this.parte !== null) this.encuadra(this.orillas, 700);
    this.hora((f.cosecha - 1) / Math.max(1, f.cosechas - 1), anda);
    this.clave = "";
    if (this.m3) this.marca(this.m3);
    else this.acomoda(0);
    this.sucia = true;
    this.e.pide();
  }
  /** Lo sembrado deja sitio a lo que se levantó (o a lo que se levantaría ahí), y vuelve si ya no hace falta. */
  private acomoda(ms: number) {
    const f = this.seria(), cambian: Cosa[] = [];
    if (!f) return;
    for (const { cosas } of Object.values(this.tandas)) for (const c of cosas) {
      const va = +this.queda(c, f);
      if (va !== c.va) (c.de = c.v), (c.va = va), cambian.push(c);
    }
    if (cambian.length) this.e.anima(ms, (k) => (cambian.forEach((c) => (c.v = mezcla(c.de, c.va, sale(k)))), (this.sucia = true)));
  }
  /** La foto, con lo que la persona está por levantar. */
  private seria(): Mesa | null {
    const f = this.f, m = this.m3;
    if (!f || !m || m.lugar === null || !m.sombra) return f;
    return m.sombra === "c" ? { ...f, via: con(f.via, m.lugar, m.yo) } : { ...f, casa: con(f.casa, m.lugar, m.yo) };
  }
  private ponVias(f: Mesa, a: Mesa | null, anda: boolean) {
    const { M } = this;
    let cambio = !a;
    M.x.forEach((_, h) => {
      const ya = this.porLosa.get(h);
      if (f.via[h] < 0 && h !== M.centro) return void (ya && (ya.g.dispose(), this.porLosa.delete(h), (cambio = true)));
      const hacia = this.hacia(f, h), clave = `${f.via[h]}:${hacia}`, antes = a ? this.hacia(a, h) : [], nuevas = anda ? hacia.filter((i) => !antes.includes(i)) : [], estrena = anda && a!.via[h] < 0 && h !== M.centro;
      if (ya?.clave === clave && !ya.nueva) return;
      // lo que se acababa de abrir ya está puesto: no vuelve a caer
      if (ya?.clave !== clave) cambio = true;
      ya?.g.dispose();
      this.porLosa.set(h, { clave, nueva: estrena || nuevas.length > 0, g: calzada({ x: this.x[h], z: this.z[h], a: f.via[h], hacia, nuevas, estrena }) });
    });
    if (!cambio) return;
    const gs = [...this.porLosa.values()].map((q) => q.g), g = new BufferGeometry(), n = gs.reduce((s, q) => s + q.getAttribute("position").count, 0);
    for (const [q, t] of [["position", 3], ["normal", 3], ["color", 3], ["uv", 2], ["nace", 1]] as const) {
      const v = new Float32Array(n * t);
      let i = 0;
      for (const x of gs) { const o = x.getAttribute(q).array as Float32Array; v.set(o, i), (i += o.length); }
      g.setAttribute(q, new BufferAttribute(v, t));
    }
    this.vias.geometry.dispose();
    this.vias.geometry = g;
    const r = this.t.u.uReloj;
    r.value = anda ? 0 : 9;
    if (anda) this.e.anima(1100, (k) => void (r.value = k * 1.1), () => (r.value = 9));
  }
  private ponTemplo(n: number, seVe: boolean) {
    this.etapa = n;
    const pon = () => (this.templo.geometry.dispose(), (this.templo.geometry = casaDeDios(n)));
    if (!seVe) return void pon();
    let ya = false;
    this.vida.etapaNueva();
    this.e.anima(1300, (k) => {
      if (k > 0.3 && !ya) (ya = true), pon();
      this.templo.scale.y = k < 0.3 ? 1 - k * 0.5 : mezcla(0.3, 1, brota((k - 0.3) / 0.7));
    }, () => (ya || pon(), this.templo.scale.setScalar(1)));
  }

  // ---------------------------------------------------------------- la luz
  private cielo = new HemisphereLight("#fff2dc", "#7a5c3e", 0.9);
  private dia = { k: 0, noche: false };
  /** La hora: de la mañana (0) a la tarde (1), una cosecha detrás de otra. */
  private hora(k: number, seVe: boolean) {
    const a = this.dia.k;
    if (k === a && this.f) return;
    this.e.anima(seVe ? 1800 : 0, (q) => ((this.dia.k = mezcla(a, k, suave(q))), this.alumbra()));
  }
  /** El modo oscuro de la página: una noche clara, con las ventanas y el fuego encendidos. */
  noche(si: boolean) {
    this.dia.noche = si;
    this.alumbra();
    this.e.pide();
  }
  private alumbra() {
    // el sol da de lado y un poco de frente, para que se vea el relieve y no queden a oscuras las puertas: por la izquierda en la
    // mañana, y cruza a la derecha pasado el mediodía
    const { k, noche } = this.dia, { sol, scene, renderer } = this.e, g = -1.45 + 0.35 * k + 2.5 * suave(Math.min(1, Math.max(0, k * 2 - 0.7)));
    sol.position.set(Math.sin(g) * 11, 13.5 - Math.abs(k - 0.4) * 5, 4.4 + Math.cos(g) * 3.4);
    sol.color.set(noche ? "#a9c0f5" : "#fff1d8");
    if (!noche) sol.color.lerp(C.set("#ffbe7d"), Math.max(0, k - 0.35) * 1.15);
    sol.intensity = noche ? 2.9 : 4.2;
    scene.environmentIntensity = noche ? 0.2 : 0.22;
    this.cielo.color.set(noche ? "#8fa6dd" : "#fff2dc");
    this.cielo.groundColor.set(noche ? "#2c2a3c" : "#7a5c3e");
    this.cielo.intensity = noche ? 0.62 : 0.5;
    renderer.toneMappingExposure = noche ? 1 : 1.06;
    this.t.u.uNoche.value = noche ? 1 : Math.max(0, k - 0.7) * 1.6;
  }

  // ---------------------------------------------------------------- las marcas
  marca(m: Marcas) {
    const clave = [m.activos, m.fuerte, m.enObra, m.lugar, m.nada, m.sombra, m.yo, m.hondo, m.pasa?.n, m.camino, m.pueblos.map((p) => [p.a, p.pasos])].join("|"), antes = this.m3;
    this.m3 = m;
    if (clave === this.clave) return;
    this.clave = clave;
    this.despierta();
    const f = this.f!, late: Aro[] = [], firme: Aro[] = [], { M } = this, familia = (a: number) => new Color(FAMILIAS[a].color).multiplyScalar(1.25);
    for (const h of m.activos) late.push({ h, c: ORO });
    if (m.enObra) late.push({ h: M.centro, c: ORO });
    if (m.pasa?.t === "fiesta") f.casa.forEach((d, h) => d >= 0 && f.via[h] >= 0 && firme.push({ h, c: familia(d) }));
    if (m.hondo !== null && m.pasa && "a" in m.pasa && typeof m.pasa.a === "number") firme.push({ h: m.hondo, c: familia(m.pasa.a) });
    if (m.lugar !== null) firme.push({ h: m.lugar, c: m.nada ? GRIS : BLANCO });
    this.brillos = { late, firme };
    // lo que no sirve se apaga; la región que se cuenta toma el color de quien la ganó
    const gano = m.region && m.region.p.indexOf(Math.max(...m.region.p)), suya = gano === null ? null : new Color(FAMILIAS[gano].color);
    this.t.tine(this.x, this.z, (h) => (suya ? (M.region[h] === m.region!.r ? [suya, 0.5] : [NOCHE, 0.42]) : m.activos.length && !m.activos.includes(h) && h !== m.lugar ? (m.fuerte ? [NOCHE, 0.5] : f.terreno[h] < 0 ? [NOCHE, 0.34] : null) : null));
    // la losa elegida sube un poco
    for (const [h, y] of [[antes?.lugar, 0], [m.lugar, 0.05]] as const) {
      if (typeof h !== "number" || (y === 0 && h === m.lugar) || this.altura[h] === y) continue;
      const de = this.altura[h];
      this.e.anima(170, (k) => {
        this.altura[h] = mezcla(de, y, sale(k));
        if (y || m.lugar === null) this.t.u.uSube.value.set(this.x[h], this.z[h], this.altura[h]);
        this.sucia = true;
      });
    }
    const va = m.camino ?? (m.pasa?.t === "pueblo" && this.e.quieto ? m.pasa.l : null);
    this.senda.visible = !!va;
    if (va) this.senda.geometry.dispose(), (this.senda.geometry = this.porDonde(va, 0.02, !!m.camino));
    this.ponFantasma(m);
    this.acomoda(220);
    this.sucia = true;
    this.e.pide();
  }
  /** La cinta que va de Jerusalén al último lugar de `l`. */
  private porDonde(l: number[], ancho: number, trozos = false): BufferGeometry {
    return cinta([this.M.centro, ...l], (h) => [this.x[h], this.z[h]], (a, b) => this.ladosDe(a).indexOf(b), ancho, trozos);
  }
  /** Un pueblo quedó unido: la luz recorre el camino, se queda un momento y se va; detrás sale la gente. */
  private une(l: number[]) {
    if (this.e.quieto) return;
    const gs = this.luz.map((m, i) => (m.geometry.dispose(), (m.geometry = this.porDonde(l, i ? 0.026 : 0.075)))), n = gs[0].getAttribute("position").count / 6, de = [0.5, 1];
    this.vida.peregrina(l);
    // si con la prisa se une otro antes de que esta se vaya, la luz ya es del otro
    this.e.anima(1900, (k) => this.luz.forEach((m, i) => {
      if (m.geometry !== gs[i]) return;
      m.visible = true;
      gs[i].setDrawRange(0, Math.ceil(n * Math.min(1, k / 0.37)) * 6);
      (m.material as MeshBasicMaterial).opacity = de[i] * Math.min(1, (1 - k) / 0.4);
    }), () => this.luz.forEach((m, i) => m.geometry === gs[i] && (m.visible = false)));
  }
  private ponFantasma({ sombra, lugar, yo }: Marcas) {
    const { via, casas } = this.fantasma;
    via.visible = sombra === "c";
    casas[0].visible = sombra === "k";
    casas[1].visible = sombra === "a";
    this.fantasma.h = sombra && lugar !== null ? lugar : -1;
    if (!sombra || lugar === null) return;
    this.vidrioTela.color.set(FAMILIAS[yo].color);
    if (sombra !== "c") return;
    via.geometry.dispose();
    via.geometry = calzada({ x: 0, z: 0, a: yo, hacia: this.hacia(this.seria()!, lugar), nuevas: [], estrena: false });
  }
  /** Lo que pasa en la partida y no se ve en la foto: la medalla de quien trabajó, la lluvia y la cosecha. */
  cuenta(ev: Ev, mia: boolean) {
    if (ev.t === "cosecha") this.vida.cosecha(ev.llueve, true);
    if (ev.t === "fiesta") this.vida.cosecha(ev.entera, false);
    if (ev.t === "etapa" && !this.e.quieto) this.vaAlTemplo();
    if (ev.t === "pueblo") return this.une(ev.l);
    if (!("h" in ev) || mia || this.e.quieto) return;
    const c = (this.cae = { h: ev.h, a: ev.a, y: 1, s: 0 });
    this.e.anima(1000, (k) => {
      c.y = k < 0.34 ? 0.9 * (1 - (k / 0.34) ** 2) : Math.abs(Math.sin(((k - 0.34) / 0.3) * Math.PI)) * Math.max(0, 0.64 - k) * 0.4;
      c.s = k < 0.12 ? k / 0.12 : k > 0.84 ? (1 - k) / 0.16 : 1;
      this.sucia = true;
    }, () => this.cae === c && (this.cae = null));
  }
  /** El dibujo del sello de una familia. */
  ponSello(a: number, img: CanvasImageSource) {
    (this.hojaSellos.image as HTMLCanvasElement).getContext("2d")!.drawImage(img, a * 128, 0, 128, 128);
    this.hojaSellos.needsUpdate = true;
    this.e.pide();
  }

  // ---------------------------------------------------------------- escribir las tandas
  /** Cada cosa, en su losa: la losa se voltea, sube o baja, y lo suyo va con ella. */
  private escribe() {
    this.sucia = false;
    const f = this.f;
    if (!f) return;
    const { M, fantasma } = this, cuenta = this.losas.map(() => 0), poses: Matrix4[] = [], abierta: boolean[] = [], ve = this.alturas.parado * RAD, casas = [0, 0], alto = GRUESO3 - HUNDE;
    let aros = 0, charcos = 0, sellos = 0;
    const ponSello = (a: number, m: Matrix4) => (this.sellos.setMatrixAt(sellos, m), (this.cualSello.array[sellos++] = a));
    M.x.forEach((_, h) => {
      // primero se ve la tapa que se inclina y, cuando queda de canto, la losa de tierra que termina de voltearse
      const k = h === M.centro ? LA_CIUDAD : f.terreno[h], v = k === LA_CIUDAD ? 1 : this.vuelta[h], gira = v * Math.PI, sube = this.altura[h] - (1 - v) * HUNDE + Math.sin(gira) * 0.5, si = (abierta[h] = k >= 0 && gira > ve);
      const pose = (poses[h] = new Matrix4().makeTranslation(this.x[h], sube, this.z[h]));
      if (v > 0 && v < 1) pose.multiply(M4.makeTranslation(0, -(si ? GRUESO3 : alto) / 2, 0)).multiply(M4.makeRotationX(si ? Math.PI - gira : -gira)).multiply(M4.makeTranslation(0, (si ? GRUESO3 : alto) / 2, 0));
      for (const im of this.tapas) im.setMatrixAt(h, si ? NADA : pose);
      if (!si) return;
      this.losas[k].setMatrixAt(cuenta[k]++, pose);
      if (k === FUENTE) this.charcos.setMatrixAt(charcos++, M4.makeTranslation(ESTANQUE[0], -0.014, ESTANQUE[1]).premultiply(pose));
      // en la plazuela, el sello de quien abrió la calzada
      if (f.via[h] >= 0) ponSello(f.via[h], M4.compose(V.set(NUDO[0], 0.006, NUDO[1]), Q.identity(), E.setScalar(0.62)).premultiply(pose));
      const d = f.casa[h], solar = V.set(SOLAR[0], suelo(k, SOLAR[0], SOLAR[1]), SOLAR[1]);
      if (fantasma.h === h) {
        fantasma.via.matrix.copy(pose);
        for (const g of fantasma.casas) g.matrix.compose(solar, Q.identity(), E.setScalar(TAMANO[fantasma.casas.indexOf(g)])).premultiply(pose);
      }
      if (d < 0) return;
      C.set(FAMILIAS[d].color);
      this.aros.setMatrixAt(aros, pose), this.aros.setColorAt(aros++, C);
      ponSello(d, M4.compose(E.set(SELLO[0], 0.03, SELLO[1]), Q.setFromAxisAngle(EQUIS, 0.3), V.clone().setScalar(1)).premultiply(pose));
      if (fantasma.h === h && fantasma.casas[1].visible) return;
      // la casa cae, se aplasta un poco y se acomoda
      const n = f.alto[h] - 1, q = this.hogar[h], ancha = q >= 1 || q < 0.45 ? 1 : 1 + Math.sin(((q - 0.45) / 0.55) * Math.PI * 2) * 0.12 * (1 - q);
      solar.y += q < 0.45 ? (1 - (q / 0.45) ** 2) * 0.5 : 0;
      M4.compose(solar, Q.identity(), E.set(ancha, 2 - ancha, ancha).multiplyScalar(q <= 0 ? 0 : Math.min(1, 0.6 + q) * TAMANO[n])).premultiply(pose);
      this.casas[n].forEach((im, i) => (im.setMatrixAt(casas[n], M4), i && im.setColorAt(casas[n], C)));
      casas[n]++;
    });
    // los pueblos: mientras su losa se voltea, se encogen y vuelven a salir
    const van = [0, 0, 0];
    let piedras = 0;
    M.pueblos.forEach((h) => {
      const v = this.vuelta[h], q = this.alza[h], s = Math.abs(Math.cos(v * Math.PI)), en = M4.makeTranslation(this.x[h], this.altura[h] - (1 - v) * HUNDE, this.z[h]).clone(), sitio = V.set(0, v * 0.012, mezcla(-0.02, SOLAR[1] + 0.02, v)).clone();
      const pon = (i: number, x: number, y: number) => y > 0.01 && this.pueblos[i].setMatrixAt(van[i]++, M4.compose(sitio, Q.identity(), E.set(x, y, x)).premultiply(en));
      pon(0, mezcla(1.24, 1.16, v) * s, q < 0.4 ? s * 1.25 * (1 - q / 0.4) : 0);
      if (q <= 0.3) return;
      const sale = brota((q - 0.3) / 0.7) * 1.18;
      this.pueblos[2].setColorAt(van[2], C.set(FAMILIAS[f.via[h]].color).multiplyScalar(1.1));
      pon(1, 1.16, sale), pon(2, 1.16, sale);
    });
    // y cuánto falta para unir cada uno
    let tablas = 0;
    for (const p of this.m3?.pueblos ?? []) {
      if (p.a >= 0 || f.via[p.h] >= 0) continue;
      const v = this.vuelta[p.h], n = p.pasos.length, en = M4.makeTranslation(this.x[p.h], this.altura[p.h] - (1 - v) * HUNDE + 0.004, this.z[p.h] + TABLILLA).clone(), s = Math.abs(Math.cos(v * Math.PI));
      this.tablas.setMatrixAt(tablas++, M4.compose(V.set(0, 0, 0), Q.identity(), E.set((n * PASO + 0.03) * s, s, s)).premultiply(en));
      p.pasos.forEach((a, i) => (this.piedras.setMatrixAt(piedras, M4.compose(V.set((i - (n - 1) / 2) * PASO * s, a < 0 ? 0.004 : 0.018, 0), Q.identity(), E.setScalar(s)).premultiply(en)), this.piedras.setColorAt(piedras++, a < 0 ? HUECO : C.set(FAMILIAS[a].color).multiplyScalar(1.15))));
    }
    if (this.cae) ponSello(this.cae.a, M4.compose(E.set(0, 0.06 + this.cae.y, -0.02), Q.setFromAxisAngle(EQUIS, 0.45), new Vector3().setScalar(this.cae.s * 1.9)).premultiply(poses[this.cae.h]));
    const listo = (im: InstancedMesh, n: number) => {
      im.count = n;
      im.visible = n > 0;
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    };
    for (const [l, [a, b]] of [[this.brillos.late, this.late], [this.brillos.firme, this.firme]] as const) {
      l.forEach(({ h, c }, i) => (a.setMatrixAt(i, M4.copy(poses[h])), a.setColorAt(i, c)));
      listo(a, l.length), listo(b, l.length);
    }
    this.losas.forEach((im, k) => listo(im, cuenta[k]));
    this.tapas.forEach((im) => listo(im, M.n));
    this.pueblos.forEach((im, i) => listo(im, van[i]));
    listo(this.tablas, tablas), listo(this.piedras, piedras);
    listo(this.aros, aros), listo(this.charcos, charcos), listo(this.sellos, sellos);
    this.cualSello.needsUpdate = true;
    this.casas.forEach((l, n) => l.forEach((im) => listo(im, casas[n])));
    for (const { im, cosas } of Object.values(this.tandas)) {
      let n = 0;
      for (const c of cosas) {
        if (c.v <= 0.01 || !abierta[c.h] || n >= im.instanceMatrix.count) continue;
        im.setMatrixAt(n, N4.compose(V.set(c.x, c.y, c.z), Q.setFromAxisAngle(YE, c.giro).multiply(Q2.setFromAxisAngle(ZETA, c.ladea)), E.set(c.s[0] * c.v, c.s[1] * c.v, c.s[2] * c.v)).premultiply(poses[c.h]));
        im.setColorAt(n++, c.color);
      }
      listo(im, n);
    }
  }

  // ---------------------------------------------------------------- el paso de lo que vive, y cuidar el teléfono
  private junta = 0;
  private quieta = 0;
  private media = 16;
  private desde = 0;
  private nivel = matchMedia("(pointer: coarse)").matches && ((navigator.hardwareConcurrency || 8) <= 4 || ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 3) ? 1 : 0;
  /** Alguien tocó o pasó algo: el paisaje vuelve a su paso. */
  private despierta() {
    this.quieta = 0;
  }
  private paso = (dt: number): boolean => {
    this.junta += dt;
    this.quieta += dt;
    // si los cuadros tardan, baja un escalón: primero la nitidez y al final las sombras
    this.desde += dt;
    this.media += (dt - this.media) * 0.04;
    if (this.cuida && this.media > 26 && this.nivel < 3 && this.desde > 2500) this.baja1();
    // el paisaje va a 30 cuadros por segundo, y a la mitad si nadie ha tocado nada en un rato: no gasta batería de más
    if (this.junta < (this.quieta > 30000 ? 62 : 30)) return false;
    const s = Math.min(0.1, this.junta / 1000), { u } = this.t;
    this.junta = 0;
    u.uT.value += s;
    (this.charcos.material as ReturnType<typeof agua>).userData.t.value = u.uT.value;
    (this.late[0].material as MeshBasicMaterial).opacity = 0.82 + 0.18 * Math.sin(u.uT.value * 4.4);
    this.vida.paso(s);
    return true;
  };
  private baja1() {
    this.nivel++;
    this.desde = 0;
    this.media = 16;
    this.ajusta();
  }
  private ajusta() {
    const { e } = this;
    e.nitidez = NITIDEZ[this.nivel];
    if (this.nivel > 2 && e.sol.shadow.mapSize.x > 1024) {
      e.sol.shadow.mapSize.set(1024, 1024);
      e.sol.shadow.map?.dispose();
      e.sol.shadow.map = null;
    }
    e.mide(e.ancho, e.alto);
    e.pide();
  }

  // ---------------------------------------------------------------- la cámara
  private parte: number | null = null;
  private centroZ = 0;
  private losaPx = 60;
  protected puntos(): Vector3[] {
    const l: Vector3[] = [];
    if (this.parte !== null) for (const x of [-2.5, 2.5]) for (const z of [-1, 1]) l.push(new Vector3(x, 0, this.centroZ + (z * this.parte) / 2).multiplyScalar(A));
    else this.x.forEach((x, h) => this.M.vecinos[h].length < 6 && hexagono(PUNTA).forEach(([a, b]) => l.push(new Vector3(x + a, this.M.y[h] ? -0.02 : 0.12, this.z[h] + b).multiplyScalar(A))));
    return l;
  }
  encuadra(o: Orillas, ms = 0) {
    this.orillas = o;
    const w = this.e.ancho - 2 * o.lados, h = this.e.alto - o.arriba - o.abajo, fondo = Math.max(...this.z) * 2 + PUNTA * 2;
    // tan acostada como se pueda sin que sobre sitio a los lados: así las losas quedan lo más grandes posible
    const grados = Math.asin(Math.min(1, ((h / w) * 5) / (fondo * 1.02))) / RAD, px = Math.min(w / 5, h / (fondo * Math.sin(BAJA * RAD))), cabe = px >= 43 || !!this.f?.fin;
    this.parte = cabe ? null : h / (CHICA * Math.sin(50 * RAD));
    this.losaPx = cabe ? px : CHICA;
    this.centroZ = this.tope(this.centroZ);
    this.alturas.parado = this.alturas.ancho = cabe ? Math.min(ALTA, Math.max(BAJA, grados)) : 50;
    this.e.pide();
    this.e.encuadra(this.puntos(), { alto: this.alturas.parado, giro: 0 }, cabe ? { ...o, arriba: o.arriba + 3, abajo: o.abajo + 3, lados: o.lados + 3 } : { ...o, lados: Math.max(o.lados, (this.e.ancho - 5 * CHICA) / 2) }, ms);
  }
  private tope(z: number) {
    const t = Math.max(0, Math.max(...this.z) + PUNTA + 0.1 - (this.parte ?? 99) / 2);
    return Math.min(t, Math.max(-t, z));
  }
  /** La cámara se acerca a ver crecer la casa de Dios, y vuelve. */
  private vaAlTemplo() {
    const c = this.sitio(this.M.centro), l = [-1.45, 1.45].flatMap((x) => [-1.05, 0.95].map((z) => new Vector3(c.x + x * A, 0, c.z + z * A)));
    this.centroZ = 0;
    this.e.encuadra(l, { alto: 44, giro: 0 }, { ...this.orillas, abajo: this.orillas.abajo + (this.parte === null ? 84 : 48) }, 560);
    this.e.anima(1400, () => {}, () => this.encuadra(this.orillas, 560));
  }
  /** Trae un lugar a la vista, si el mapa no cabe entero. */
  muestra(h: number, conCalma: boolean) {
    if (this.parte === null || Math.abs(this.tope(this.z[h]) - this.centroZ) < 0.05) return;
    this.centroZ = this.tope(this.z[h]);
    this.encuadra(this.orillas, conCalma ? 420 : 0);
  }

  // ---------------------------------------------------------------- tocar
  sitios() {
    return this.M.x.keys();
  }
  sitio(h: number): Vector3 {
    return new Vector3(this.x[h], this.f && this.f.terreno[h] < 0 ? -HUNDE : 0, this.z[h]).multiplyScalar(A);
  }
  /** Dónde se ve un lugar, en la ventana. */
  punto(h: number): [number, number] {
    const r = this.e.lienzo.getBoundingClientRect(), p = this.e.proyecta(new Vector3(this.x[h], 0.06, this.z[h] - 0.06).multiplyScalar(A));
    return [r.left + p.x, r.top + p.y];
  }
  private toque: { id: number; x: number; y: number; px: number; py: number; mueve: boolean } | null = null;
  baja(ev: PointerEvent) {
    this.despierta();
    this.toque ??= { id: ev.pointerId, x: ev.clientX, y: ev.clientY, px: ev.clientX, py: ev.clientY, mueve: false };
  }
  arrastra(ev: PointerEvent) {
    const t = this.toque;
    if (!t || t.id !== ev.pointerId || (!t.mueve && Math.hypot(ev.clientX - t.x, ev.clientY - t.y) < 10)) return;
    t.mueve = true;
    this.despierta();
    if (this.parte !== null) {
      this.centroZ = this.tope(this.centroZ - (ev.clientY - t.py) / (CHICA * Math.sin(50 * RAD)));
      this.encuadra(this.orillas);
    } else this.e.gira((t.px - ev.clientX) * 0.2, (ev.clientY - t.py) * 0.15, { alto: [34, 84], giro: [-38, 38] });
    t.px = ev.clientX;
    t.py = ev.clientY;
  }
  sube(ev: PointerEvent) {
    const t = this.toque;
    if (!t || t.id !== ev.pointerId) return;
    this.toque = null;
    // al soltarlo, el mapa vuelve a quedar de frente y entero
    if (t.mueve && this.parte === null) this.encuadra(this.orillas, 480);
    if (t.mueve || ev.type === "pointercancel") return;
    const r = this.e.lienzo.getBoundingClientRect();
    let h: number | null = null, d0 = this.losaPx * 0.66;
    this.M.x.forEach((_, i) => {
      const p = this.e.proyecta(this.sitio(i)), d = Math.hypot(p.x - (ev.clientX - r.left), (p.y - (ev.clientY - r.top)) * 1.15);
      if (d < d0) [h, d0] = [i, d];
    });
    this.alTocarLugar(h);
  }

  suelta() {
    this.e.alPaso = null;
    this.e.scene.onBeforeRender = () => {};
    this.porLosa.forEach(({ g }) => g.dispose());
    for (const m of [this.senda, ...this.luz]) m.geometry.dispose();
    this.t.suelta();
    super.suelta();
  }
}
