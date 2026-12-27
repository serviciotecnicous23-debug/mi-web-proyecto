/**
 * La casa por dentro (Jerusalén en línea): se entra por la puerta de la casa en la ciudad, se camina
 * por sus cuartos como en el templo y se remodela (poner, mover, girar y guardar los muebles). Los
 * vecinos pueden entrar a verla. El plano y las reglas están en shared/casa-interior.ts; el servidor
 * solo guarda dónde quedó cada mueble.
 *
 * Se ve como una casa de muñecas: los muros del lado de la cámara son bajos para ver adentro, y el
 * piso de arriba (terrado y aposento alto) se muestra cuando se sube por la escalera del patio.
 *
 * El mismo motor dibuja la escuela de los profetas y el palacio del rey por dentro (opts.edificio,
 * casa/edificios.ts): su plano, sus piezas fijas, sus personas y sus estaciones de servicio.
 */
import * as THREE from "three";
import { BlobShadows, Crowd, Figure, newRig, randomVisitor, type CrowdHandle, type FigureLook, type Rig } from "../three/characters";
import { NavGrid, collide } from "../three/nav";
import { Overlay, Ring } from "../three/overlay";
import { C, GeoBuilder, disposeGroup, meshPair, avanzarMateriales } from "../three/builder";
import type { TempleAudio } from "../audio";
import { mezclaDeCasa, oscuridadDe } from "../ambiente";
import { lugarDeEdificio } from "../banda-sonora";
import { gameStore, type CasaHud } from "../store";
import type { Circle, Rect, V2 } from "../layout";
import { relojEnLinea } from "@shared/calendario";
import {
  ALTURA_PISO, CELDA, celdasDe, celdasFijas, cuartoEn, lugarLibre, medidas, mueble, muebleBase, pieza, planoDe, porQueNoCabe, usoDe,
  type Colocado, type Cuarto, type InteriorEstado, type Plano, type UsoMueble, type UsosDeHoy,
} from "@shared/casa-interior";
import type { Camino } from "@shared/caminos";
import { estacionesPara, type EdificioDef, type EstacionDef } from "./edificios";
import type { SalaDef, SalaEstado } from "@shared/restauracion";
import { Entrada, vibrar } from "../motor/entrada";
import { CamaraCerca, entre, haciaElPiso, SOBRE_LA_CABEZA } from "../motor/camara";
import { ASIENTO, ASIENTO_ALTO, LECHO_ALTO, LLAMA, candilFino, construirMueble, vivoMat } from "./muebles3d";
import { albardilla, arbol, bloque, brocal, horno, lomoDeTierra, maceta, piedraSuelta, puertaDeCedro, tapeteColgado, vasija } from "../ciudad/piezas";
import { GROSOR, PLAYER_R, choquesFijos, choquesMuebles, navDe, tramosDeMuro, type TramoMuro } from "./choques";
import { Vista } from "../motor/vista";
import { Polvo } from "../ciudad/clima";
import { pisoConTono, tiles } from "../three/structures";
import { cerrarDibujante, compartido, nuevoDibujante, soltarCopias } from "../three/dibujantes";
import { apagarFuegos, ponerFuegos, sombraDeContacto, titila, type Fuego } from "../three/luces";
import { pinturasMateriales, type Capa } from "../three/pinturas";

/** Muros que no tapan la vista (los del fondo y los costados) y los del lado de la cámara (bajos). */
const MURO = 2.3;
/** Los muros de los costados (norte-sur): a media altura, para ver los cuartos sin perder la forma. */
const COSTADO = 1.45;
const BAJO = 0.34;
const PRETIL = 0.55;
type Obra = { muro: string; capa: Capa; pie: [string, Capa] | null; remate: [string, Capa]; cuarto: string; patio: string; techo: [string, Capa] };
/** De qué es cada casa: el muro y su pintura, el pie, el remate, los pisos y el techo. */
const OBRA: Record<"tienda" | "adobe" | "piedra", Obra> = {
  tienda: { muro: "#5a4a3e", capa: "cabra", pie: null, remate: ["#6d4d30", "viga"], cuarto: "#9d8f79", patio: "#9d8f79", techo: ["#463a31", "cabra"] },
  adobe: { muro: "#c6b195", capa: "revoque", pie: ["#a39681", "campo"], remate: ["#7c5636", "viga"], cuarto: "#a89a83", patio: "#a0927b", techo: ["#b8a486", "terrado"] },
  piedra: { muro: "#ddd4c4", capa: "revoque", pie: ["#b7aa93", "sillar"], remate: ["#c2b69f", "sillar"], cuarto: "#c4b9a5", patio: "#b4a78f", techo: ["#c9bda5", "terrado"] },
};
/** Las losas de los cuartos y las juntas entre ellas. */
const LOSAS = ["#c2b7a4", "#ccc2b0", "#b7ac98", "#c7bca8"];

function turn(a: number, b: number, k: number) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * Math.min(1, k);
}

export type CasaOpts = {
  audio: TempleAudio;
  /** La figura y la ropa de quien entra (el dueño o el vecino que visita). */
  look: FigureLook;
  ropa?: { manto?: string; faja?: string };
  /** Los siervos de la casa (solo en la propia): qué prepara cada uno. */
  siervos?: string[];
  alSalir: () => void;
  /** El horno de la casa (solo el dueño): abre «Tu casa» en el huerto y el horno. */
  alHorno?: () => void;
  /** La puerta del huerto (solo el dueño): sale al huerto de la casa (casa/huerto3d.ts). */
  alHuerto?: () => void;
  /** Vuelve del huerto: aparece en la puerta del huerto, mirando hacia adentro. */
  desdeHuerto?: boolean;
  /** Entrar ya en el modo remodelar (después de comprar un mueble). */
  remodelar?: boolean;
  /** Un edificio de la ciudad (la escuela o el palacio) en vez de una casa. */
  edificio?: EdificioDef;
  /** Quien entra al edificio: su nombre y su camino (para el saludo y las estaciones). */
  quien?: { nombre: string; camino: Camino };
  /** Se pisó una estación del edificio. */
  alEstacion?: (id: string) => void;
  /**
   * La gran restauración (shared/restauracion.ts): las salas nuevas del edificio, cómo va cada una para esta persona,
   * y qué hacer al terminar un trabajo (el servidor lo cuenta) o al pisar lo de cada día de una sala restaurada.
   * `guia`: la sala que toca en el tutorial del primer día (la primera del edificio de tu camino, si falta).
   */
  restauracion?: {
    salas: SalaDef[];
    estado: SalaEstado[];
    guia: string | null;
    trabajar: (sala: string, trabajo: string) => Promise<SalaEstado[] | null>;
    diario: (sala: string) => void;
  };
  /** La estación que toca ahora en los primeros pasos (para resaltarla), o «salir». */
  siguiente?: () => string | null;
};

type ZonaId = "salir" | "horno" | "huerto" | "subir" | "bajar" | `est:${string}` | `trab:${string}` | `diar:${string}`;
type Zona = { id: ZonaId; x: number; z: number; piso: 0 | 1; r: number; ring: Ring; inside: boolean; etiqueta: HTMLDivElement };
type Siervo = { handle: CrowdHandle; rig: Rig; base: V2; tarea: string };
/** Una llama de la casa: su brillo y su luz (three/luces.ts), que alumbra el cuarto donde está y solo su piso. */
type Llama = { x: number; y: number; z: number; piso: 0 | 1; glow: THREE.Sprite; fuerza: number; fuego: Fuego };


let glowTex: THREE.Texture | null = null;
function texturaBrillo(): THREE.Texture {
  if (glowTex) return glowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,226,150,1)");
  grad.addColorStop(0.35, "rgba(255,170,70,0.55)");
  grad.addColorStop(1, "rgba(255,140,40,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  glowTex = compartido(new THREE.CanvasTexture(c));
  return glowTex;
}

export class CasaWorld {
  estado: InteriorEstado;
  readonly audio: TempleAudio;
  private opts: CasaOpts;
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  private hemi = new THREE.HemisphereLight("#fff1d8", "#7a5a3a", 1.1);
  private sol = new THREE.DirectionalLight("#fff0d0", 1.4);
  private plano: Plano;
  private fijas: Set<string>;
  private pisos: [THREE.Group, THREE.Group] = [new THREE.Group(), new THREE.Group()];
  private suelo: THREE.Object3D;
  private mueblesGrupo = new THREE.Group();
  private mallas: THREE.Group[] = [];
  private items: Colocado[];
  private guardado: Colocado[];
  private crowd = new Crowd(16);
  private sombras = new BlobShadows(12);
  private overlay: Overlay;
  private entrada: Entrada;
  private player: { fig: Figure; rig: Rig; vx: number; vz: number; step: number };
  private piso: 0 | 1 = 0;
  private vistaPiso: 0 | 1 = 0;
  private rects: [Rect[], Rect[]] = [[], []];
  private circles: [Circle[], Circle[]] = [[], []];
  private nav: [NavGrid | null, NavGrid | null] = [null, null];
  /** La tubería de imagen (motor/vista.ts): tono, resplandor, gradación y calidad. */
  private vista: Vista | null = null;
  private zonas: Zona[] = [];
  private siervos: Siervo[] = [];
  private llamas: Llama[] = [];
  /** Cuántas llamas son fijas (el horno y las lámparas de las paredes): las de los muebles van después. */
  private llamasFijas = 1;
  /** La luz del día que entra por las ventanas (se ve de día y se apaga de noche). */
  private rayos: THREE.Mesh[] = [];
  /** El polvo que flota en los rayos de sol del cuarto y cuánto día hay (lo calcula updateLuz). */
  private polvo: Polvo | null = null;
  private diaLuz = 1;
  private rayosMat = new THREE.MeshBasicMaterial({ color: "#fff1c4", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  /** Sentado, acostado o trabajando en un mueble (la casa viva): `idx` es el mueble. */
  private postura: { tipo: "sentado" | "acostado" | "cocina" | "lee"; idx: number; pies?: V2; giro?: number; alto?: number } | null = null;
  private rolloEnMano: THREE.Group | null = null;
  private remodelando = false;
  private sel = -1;
  private marcaSel: THREE.Group;
  private rejillas: [THREE.Group | null, THREE.Group | null] = [null, null];
  private ruta: V2[] = [];
  private marca: Ring;
  private marcaT = 0;
  private stepAlt = false;
  private camTarget = new THREE.Vector3();
  private camDist = 9;
  private camPh = 0.95;
  private camCerca = new CamaraCerca();
  private cuartoActual = "";
  private avisoTemporal: { texto: string; hasta: number } | null = null;
  /** Edificio: sus estaciones para quien entra, la que toca ahora y los nombres de sus personas. */
  private estaciones: EstacionDef[] = [];
  private siguienteId: string | null = null;
  private etiquetasPersonas: { el: HTMLDivElement; rig: Rig }[] = [];
  /** La restauración: las salas del edificio y cómo van, lo fijo del edificio y el trabajo que se está haciendo. */
  private resto: { salas: SalaDef[]; estado: Map<string, SalaEstado> } | null = null;
  private base: Colocado[] = [];
  private trabajando: { zona: string; sala: string; trabajo: string; desde: number; segundos: number } | null = null;
  private esperandoTrabajo = false;
  /** Al caminar solo hasta un círculo (con su botón), los otros círculos del camino no se disparan. */
  private destinoZona: string | null = null;
  private personasResto: { handle: import("../three/characters").CrowdHandle; rig: Rig }[] = [];

  private raf = 0;
  private last = 0;
  private running = true;
  private paused = false;
  private time = 0;
  private hudT = 0;
  private w = 1;
  private h = 1;
  private ratio = 1;
  private resizeObs: ResizeObserver;

  constructor(container: HTMLElement, estado: InteriorEstado, opts: CasaOpts) {
    this.container = container;
    this.estado = estado;
    this.opts = opts;
    this.audio = opts.audio;
    // la música de la casa, o la del edificio (la escuela de los profetas, el palacio, la cámara de los sacerdotes)
    this.audio.lugar(lugarDeEdificio(opts.edificio?.id));
    this.plano = opts.edificio?.plano ?? planoDe(estado.nivel);
    if (opts.edificio && opts.quien) this.estaciones = estacionesPara(opts.edificio, opts.quien.camino);
    this.fijas = celdasFijas(this.plano);
    this.items = estado.interior.map((c) => ({ ...c }));
    this.guardado = estado.interior.map((c) => ({ ...c }));
    // la restauración: lo fijo del edificio más lo que hay en cada sala nueva (ruinas o restaurado, según vaya)
    if (opts.edificio && opts.restauracion) {
      this.resto = { salas: opts.restauracion.salas, estado: new Map(opts.restauracion.estado.map((e) => [e.id, e])) };
      this.base = this.items.map((c) => ({ ...c }));
      this.items = [...this.base, ...this.piezasResto()];
    }

    const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    this.renderer = nuevoDibujante({ antialias: !coarse || (window.devicePixelRatio || 1) < 2, powerPreference: "high-performance" });
    this.ratio = Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    const canvas = this.renderer.domElement;
    canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:none;outline:none;position:absolute;inset:0";
    canvas.setAttribute("aria-label", opts.edificio ? `${opts.edificio.nombre} por dentro` : estado.esMia ? "Tu casa por dentro" : `La casa de ${estado.dueno} por dentro`);
    container.appendChild(canvas);

    // luz: la del cielo que entra por el patio y las ventanas, y las lámparas de la casa
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
    const sc = this.sol.shadow.camera;
    sc.left = -9;
    sc.right = 9;
    sc.top = 9;
    sc.bottom = -9;
    sc.near = 1;
    sc.far = 40;
    this.sol.shadow.bias = -0.0006;
    this.sol.shadow.normalBias = 0.03;
    this.sol.position.set(6, 14, 8);
    this.scene.add(this.hemi, this.sol, this.sol.target);
    // (las lámparas alumbran con la luz de los fuegos, en updateLuz: todas las que se ven, no solo las cuatro más cercanas)

    // el piso de afuera (la calle) para que no quede vacío alrededor
    this.suelo = this.construirAfuera();
    this.scene.add(this.suelo);

    this.construirCasa();
    // lo que no deja pasar (muros, puerta, horno, higuera, escalera, huerto): casa/choques.ts, lo mismo que mide la
    // prueba de los pasos (shared/pasos-libres.test.ts)
    const fijos = choquesFijos(this.plano, { edificio: !!this.opts.edificio });
    this.rects = fijos.rects;
    this.circles = fijos.circles;
    this.scene.add(this.pisos[0], this.pisos[1], this.mueblesGrupo, this.crowd.group, this.sombras.mesh);
    this.polvo = new Polvo(coarse, 0, { radio: 4.2, alto: 2.3, cuantas: 0.45 });
    this.scene.add(this.polvo.group);
    this.marcaSel = new THREE.Group();
    this.scene.add(this.marcaSel);
    this.overlay = new Overlay(container, this.camera);

    // quien entra: aparece en la puerta mirando hacia adentro
    const pf = new Figure(opts.look);
    pf.setRopa(opts.ropa);
    const [px, pz] = this.plano.puerta;
    const pr = newRig(this.wx(px + 1), this.wz(pz + 0.2));
    pr.yaw = Math.PI;
    const ph = opts.desdeHuerto && estado.esMia ? this.puntoPuertaHuerto() : null;
    if (ph) {
      pr.x = ph[0];
      pr.z = ph[1] + 0.15;
      pr.yaw = 0;
    }
    this.player = { fig: pf, rig: pr, vx: 0, vz: 0, step: 0 };
    this.scene.add(pf.root);
    this.camTarget.set(pr.x, 0, pr.z - 1);

    this.marca = new Ring(0.4, "#ffffff", false);
    this.marca.mesh.visible = false;
    this.scene.add(this.marca.mesh);
    this.crearZonas();
    this.crearZonasResto();
    this.dibujarMuebles();
    this.crearSiervos();
    this.ponerPersonasResto();
    this.mostrarPiso(0);

    this.entrada = new Entrada(container, canvas, this.overlay, { ocupado: () => gameStore.busy, alPrimerToque: () => this.audio.ensure() });
    document.addEventListener("visibilitychange", this.onVisibility);
    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);
    this.vista = new Vista(this.renderer, this.scene, this.camera);
    this.resize();
    if (opts.remodelar && estado.esMia) this.remodelar(true);
    // el maestro del edificio recibe a quien entra
    if (opts.edificio && opts.quien) this.aviso(opts.edificio.saludo(opts.quien.nombre, opts.quien.camino), 10000);
    this.pushHud();
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  /** Delante de la puerta del huerto (adentro), donde está su círculo. */
  private puntoPuertaHuerto(): V2 | null {
    const celdas = this.opts.edificio ? [] : this.plano.huerto ?? [];
    if (!celdas.length) return null;
    const xs = celdas.map(([x]) => x);
    return [this.wx((Math.min(...xs) + Math.max(...xs) + 1) / 2), this.wz(celdas[0][1] + 0.6)];
  }

  /** Caminar solo hasta la puerta del huerto (desde el botón de la pantalla). */
  irAlHuerto() {
    this.irAZona("huerto");
  }

  // ================================================================ el plano en el mundo
  private wx(x: number) {
    return (x - this.plano.W / 2) * CELDA;
  }
  private wz(z: number) {
    return (z - this.plano.D / 2) * CELDA;
  }
  private yPiso(p: 0 | 1) {
    return p === 1 ? ALTURA_PISO : 0;
  }
  /** La celda que queda bajo un punto del mundo. */
  private celda(x: number, z: number): [number, number] {
    return [Math.floor(x / CELDA + this.plano.W / 2), Math.floor(z / CELDA + this.plano.D / 2)];
  }

  private estilo(): "tienda" | "adobe" | "piedra" {
    if (this.opts.edificio) return this.opts.edificio.estilo;
    return this.estado.nivel === 0 ? "tienda" : this.estado.nivel === 1 ? "adobe" : "piedra";
  }

  /** La tierra de afuera, que se oscurece al alejarse, con matas y piedras al pie de los muros. */
  private construirAfuera(): THREE.Object3D {
    const g = new GeoBuilder(), mx = (this.plano.W * CELDA) / 2, mz = (this.plano.D * CELDA) / 2;
    const lejos = (x: number, z: number) => Math.hypot(Math.max(0, Math.abs(x) - mx), Math.max(0, Math.abs(z) - mz));
    g.raw(pisoConTono(-24, -24, 24, 24, "#a2957f", -0.07, 1.5, (x, z) => 1 - 0.5 * THREE.MathUtils.smoothstep(lejos(x, z), 0.4, 9)), "tierra");
    let semilla = 977 + this.plano.W * 31 + this.plano.D;
    const az = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 46; k++) {
      // a lo largo de los cuatro lados; al frente, lejos de la puerta
      const lado = k % 4, u = az() * 2 - 1, d = 0.16 + az() * az() * 1.9;
      const x = lado < 2 ? u * (mx + 0.6) : (lado === 2 ? -1 : 1) * (mx + d), z = lado < 2 ? (lado ? 1 : -1) * (mz + d) : u * (mz + 0.6);
      if (lado === 1 && Math.abs(x - this.wx(this.plano.puerta[0] + 1)) < 1.3) continue;
      if (k % 3) g.follaje.mata(k % 2 ? "hierbas" : "brotes", [x, -0.07, z], 0.2 + az() * 0.16, 0.1 + az() * 0.12, { n: 2, tinte: "#a8a184" });
      else bloque(g, 0.1 + az() * 0.14, 0.07 + az() * 0.06, 0.09 + az() * 0.1, piedraSuelta("#a89b86", az(), az()), { x, y: -0.05, z, ry: az() * 3 }, 0.03, "campo");
    }
    return meshPair(g, undefined, false);
  }

  /** Pisos, muros, pretil, horno, escalera e higuera (lo que no se mueve). */
  private construirCasa() {
    const pl = this.plano, est = this.estilo(), obra = OBRA[est];
    const alto = est === "tienda" ? 1.75 : MURO;
    for (const p of [0, 1] as const) {
      const g = new GeoBuilder({ cantos: 0.01 }), vivo = new GeoBuilder({ capa: "liso" });
      const cuartos = pl.cuartos.filter((c) => c.piso === p);
      if (!cuartos.length) continue;
      const y0 = this.yPiso(p);
      // los muros: cada borde de un cuarto que no da al mismo cuarto ni es una abertura (sus choques, en casa/choques.ts)
      const tramos = tramosDeMuro(pl, p, (x, z) => this.esPuertaHuerto(x, z));
      const altoDe = (t: TramoMuro) => {
        const { cu, otro, lado } = t;
        if (p === 1 && cu.cielo && (!otro || otro.cielo)) return PRETIL;
        if (lado === "N" || lado === "S") return lado === "N" && !otro ? alto : BAJO;
        return cu.cielo && otro?.cielo ? PRETIL : est === "tienda" ? alto : COSTADO;
      };
      const tono = this.tonoPiso(tramos, altoDe, p);
      for (const cu of cuartos) {
        const gr = p === 1 ? 0.18 : 0.07;
        const x0 = this.wx(cu.x), x1 = this.wx(cu.x + cu.w), z0 = this.wz(cu.z), z1 = this.wz(cu.z + cu.d);
        // la casa de piedra: losas labradas en los cuartos con techo (la base hace de junta) y el patio empedrado;
        // el adobe, la tienda y el terrado: tierra apisonada o yeso, con manchas suaves
        const piedra = est === "piedra" && (!cu.cielo || p === 0);
        const capaDelPiso: Capa = p > 0 ? "terrado" : "tierra";
        g.con(capaDelPiso).box(cu.w * CELDA, gr, cu.d * CELDA, piedra ? "#8d8069" : obra.cuarto, { x: this.wx(cu.x + cu.w / 2), y: y0 - gr / 2 - 0.004, z: this.wz(cu.z + cu.d / 2) });
        if (piedra && !cu.cielo) g.raw(tiles(x0, z0, x1, z1, 0.6, LOSAS, y0 - 0.002, 0.007, 0.06, tono));
        else if (piedra) g.raw(pisoConTono(x0, z0, x1, z1, obra.patio, y0, CELDA / 2, tono), "losas");
        else g.raw(pisoConTono(x0, z0, x1, z1, cu.cielo ? (p === 1 ? "#cbbfa7" : obra.patio) : obra.cuarto, y0, CELDA / 2, tono), capaDelPiso);
      }
      this.construirMuros(g, tramos, altoDe, y0);
      // la puerta de la calle: el umbral gastado y sus dos postes
      const calle = tramos.filter((t) => t.abierto && p === 0 && t.lado === "S" && !t.otro);
      if (calle.length) {
        const xa = Math.min(...calle.map((t) => t.x)), xb = Math.max(...calle.map((t) => t.x)) + 1, z = this.wz(calle[0].z + 1);
        bloque(g, (xb - xa) * CELDA + 0.1, 0.05, GROSOR * 2.2, "#b0a48e", { x: this.wx((xa + xb) / 2), y: 0.012, z: z + 0.03 }, 0.018);
        if (est !== "tienda") for (const x of [xa, xb]) bloque(g, 0.19, 0.56, 0.2, est === "piedra" ? "#cabfa9" : "#b0a28b", { x: this.wx(x), y: 0.28, z }, 0.022);
      }
      // la tienda: los postes, sus vientos y la franja tejida
      if (est === "tienda" && p === 0) {
        for (const [x, z] of [[0, 0], [pl.W, 0], [0, pl.D], [pl.W, pl.D], [pl.W / 2, pl.D / 2]] as V2[]) {
          const h = x === pl.W / 2 ? 2.3 : 1.9;
          g.con("viga").cyl(0.042, 0.055, h, "#7a5736", { x: this.wx(x), y: h / 2, z: this.wz(z) }, 10);
          g.con("paja").cyl(0.06, 0.06, 0.09, "#b59a66", { x: this.wx(x), y: h - 0.16, z: this.wz(z) }, 10);
        }
        for (const [y, a, c] of [[1.35, 0.07, "#8a3c34"], [1.28, 0.025, "#d9c08a"], [1.42, 0.025, "#d9c08a"]] as [number, number, string][]) g.con("lana").box(pl.W * CELDA, a, GROSOR + 0.012, c, { y, z: this.wz(0) });
      }
      // (la puerta de la calle y la llegada de la escalera arriba no dejan pasar caminando: casa/choques.ts)
      if (p === 0) {
        this.construirHorno(g, vivo);
        this.construirPuertaHuerto(g);
        if (pl.arbol) this.construirHiguera(g);
        if (pl.escalera) this.construirEscalera(g);
      }
      // la casa viva: ventanas con luz, tapices, repisas, lámparas y el techo (solo en las casas)
      const brillo = new GeoBuilder({ capa: "metal" });
      if (!this.opts.edificio) this.decorar(g, brillo, vivo, p);
      this.pisos[p].add(meshPair(g, brillo));
      if (!vivo.empty) this.pisos[p].add(new THREE.Mesh(vivo.build(false), vivoMat));
    }
  }

  /**
   * Los muros de un piso. Los tramos seguidos se arman como uno solo (sin una junta en cada celda), con su pie de piedra y su
   * remate: en la casa de piedra, lajas; en la de adobe y en la tienda, un madero.
   */
  private construirMuros(g: GeoBuilder, tramos: TramoMuro[], altoDe: (t: TramoMuro) => number, y0: number) {
    const est = this.estilo(), obra = OBRA[est];
    type Muro = { h: boolean; linea: number; a: number; n: number; alto: number; fondo: boolean };
    const de = tramos
      .filter((t) => !t.huerto && !t.abierto)
      .map((t): Muro => {
        const h = t.lado === "N" || t.lado === "S";
        return { h, linea: h ? (t.lado === "N" ? t.z : t.z + 1) : t.lado === "O" ? t.x : t.x + 1, a: h ? t.x : t.z, n: 1, alto: altoDe(t), fondo: t.lado === "N" && !t.otro };
      })
      .sort((q, r) => Number(q.h) - Number(r.h) || q.linea - r.linea || q.a - r.a);
    const muros: Muro[] = [];
    for (const t of de) {
      const u = muros[muros.length - 1];
      if (u && u.h === t.h && u.linea === t.linea && u.alto === t.alto && u.a + u.n === t.a) u.n++;
      else muros.push(t);
    }
    for (const m of muros) {
      const L = m.n * CELDA + GROSOR, x = this.wx(m.h ? m.a + m.n / 2 : m.linea), z = this.wz(m.h ? m.linea : m.a + m.n / 2), ry = m.h ? 0 : Math.PI / 2;
      const caja = (capa: Capa, color: string, largo: number, alto: number, ancho: number, y: number) => g.con(capa).box(largo, alto, ancho, color, { x, y: y0 + y, z, ry });
      const re = est === "tienda" ? 0.03 : 0.05, cuerpo = m.alto - re;
      caja(obra.capa, obra.muro, L, cuerpo, GROSOR, cuerpo / 2);
      if (obra.pie) caja(obra.pie[1], obra.pie[0], L - 0.006, Math.min(0.2, m.alto * 0.42), GROSOR + 0.05, Math.min(0.2, m.alto * 0.42) / 2);
      // el remate (los que se encuentran en una esquina, a distinta altura por un pelo)
      const sube = m.h ? 0 : 0.004;
      if (est === "piedra") {
        const dx = m.h ? L / 2 : 0, dz = m.h ? 0 : L / 2;
        albardilla(g, x - dx, z - dz, x + dx, z + dz, y0 + cuerpo + sube, GROSOR + 0.045, re, obra.remate[0], { largo: 0.62, desparejo: 0.35 });
      } else caja(obra.remate[1], obra.remate[0], L + 0.02, re, GROSOR + 0.03, cuerpo + re / 2 + sube);
      // en los edificios, la franja labrada de palmeras y flores (1 Reyes 6:29)
      if (this.opts.edificio && m.fondo && est === "piedra") {
        caja("friso", "#cdbb95", L - GROSOR, 0.34, GROSOR + 0.03, m.alto - 0.36);
        for (const y of [0.17, 0.55]) caja("sillar", "#c2b190", L - GROSOR, 0.04, GROSOR + 0.05, m.alto - y);
      }
    }
  }

  /** ¿Esa celda (del muro del fondo) es la puerta del huerto? Solo en las casas (no en los edificios). */
  private esPuertaHuerto(x: number, z: number): boolean {
    if (this.opts.edificio || !this.plano.huerto) return false;
    return this.plano.huerto.some(([hx, hz]) => hx === x && hz === z);
  }

  /**
   * La puerta del huerto en el muro del fondo: el marco de cedro y, para el dueño, abierta, con el huerto que se ve detrás
   * (el cielo, los surcos y un olivo). A las visitas se les ve cerrada.
   */
  private construirPuertaHuerto(g: GeoBuilder) {
    const celdas = this.opts.edificio ? [] : this.plano.huerto ?? [];
    if (!celdas.length) return;
    const est = this.estilo(), obra = OBRA[est];
    const xs = celdas.map(([x]) => x);
    const x0 = this.wx(Math.min(...xs)), x1 = this.wx(Math.max(...xs) + 1);
    const z = this.wz(celdas[0][1]);
    const cx = (x0 + x1) / 2, ancho = x1 - x0;
    const alto = est === "tienda" ? 1.55 : 1.95, tope = est === "tienda" ? 1.75 : MURO;
    // el muro de arriba de la puerta, los postes de cedro, el dintel y el umbral
    g.con(obra.capa).box(ancho + GROSOR, tope - alto, GROSOR, obra.muro, { x: cx, y: alto + (tope - alto) / 2, z });
    for (const sx of [x0, x1]) g.con("cedro").box(0.1, alto, GROSOR + 0.07, "#7d5232", { x: sx, y: alto / 2, z });
    g.con("viga").box(ancho + 0.34, 0.13, GROSOR + 0.1, "#7d5232", { x: cx, y: alto + 0.045, z });
    bloque(g, ancho, 0.045, GROSOR * 1.9, "#b0a48e", { x: cx, y: 0.012, z }, 0.015);
    // (el choque del muro, en casa/choques.ts: no se sale caminando, se sale por el círculo)
    if (!this.estado.esMia) {
      // cerrada para las visitas
      const hojas = ancho > 0.9 ? 2 : 1, w = (ancho - 0.1) / hojas;
      for (let k = 0; k < hojas; k++) puertaDeCedro(g, { x: cx + (k - (hojas - 1) / 2) * w, y: 0.03, z: z - 0.01 }, w - 0.015, alto - 0.06, { fina: true });
      return;
    }
    // abierta: el huerto se ve detrás de la puerta (el cielo, un cerro, los surcos verdes y un olivo)
    const zf = z - 0.9;
    g.con("liso").box(ancho + 0.9, alto + 0.12, 0.04, "#aecbdc", { x: cx, y: (alto + 0.12) / 2, z: zf - 0.06 });
    g.con("pasto").sphere(0.7, "#8f9a62", { x: cx - ancho * 0.4, y: 0.16, z: zf - 0.02, sy: 0.9, sz: 0.05 }, 18, 9);
    g.sphere(0.6, "#7f8d56", { x: cx + ancho * 0.5, y: 0.06, z: zf, sy: 0.8, sz: 0.05 }, 18, 9);
    g.con("tierra").box(ancho + 0.9, 0.04, 0.9, "#8a7150", { x: cx, y: 0.0, z: (z + zf) / 2 });
    for (let k = 0; k < 3; k++) {
      const zz = zf + 0.2 + k * 0.24;
      lomoDeTierra(g, cx - ancho / 2 - 0.4, cx + ancho / 2 + 0.4, 0.02, zz, 0.15, 0.06, "#6b5033", k * 0.31);
      for (let i = 0; i < 5; i++) g.follaje.mata(k % 2 ? "arbusto" : "hierbas", [x0 - 0.3 + i * ((ancho + 0.6) / 4), 0.05, zz], 0.24, 0.26, { n: 2 });
    }
    arbol(g, { x: cx + ancho * 0.32, z: zf + 0.14, sz: 0.5 }, { hojas: "olivo", alto: 0.85, copa: 0.46, tinte: "#84946a" });
  }

  /**
   * La casa viva: lo que hace que la casa se sienta habitada, en los muros que dan afuera de cada cuarto con techo.
   * En el muro del fondo, por tramos: ventanas con celosía (sin cruces) por donde entra la luz del día, tapices con
   * granadas y repisas con vasijas; en los costados, lámparas que de noche alumbran; arriba, el techo con sus vigas asoma
   * sobre el muro del fondo (sin tapar la vista de la casa de muñecas).
   */
  private decorar(g: GeoBuilder, brillo: GeoBuilder, vivo: GeoBuilder, p: 0 | 1) {
    const pl = this.plano;
    const est = this.estilo();
    const y0 = this.yPiso(p);
    const alto = est === "tienda" ? 1.75 : MURO;
    const techo = OBRA[est].techo;
    for (const cu of pl.cuartos.filter((c) => c.piso === p && !c.cielo)) {
      const zN = this.wz(cu.z) + GROSOR / 2 + 0.012;
      // el muro del fondo, por tramos de 4 celdas
      let tramo = cu.x;
      for (let x = cu.x; x + 2 <= cu.x + cu.w; x += 4, tramo++) {
        const celdas = [x, x + 1];
        const afuera = celdas.every((cx) => !cuartoEn(pl, cx, cu.z - 1, p) && !this.esPuertaHuerto(cx, cu.z));
        if (!afuera) continue;
        const cx = this.wx(x + 1);
        const tipo = est === "tienda" ? (tramo % 2 ? 1 : 2) : tramo % 3;
        if (tipo === 0) this.ventana(g, cx, y0, zN);
        else if (tipo === 1) this.tapizDePared(g, cx, y0, zN, alto);
        else this.repisa(g, brillo, cx, y0, zN);
      }
      // las lámparas de los costados (en el medio de cada muro que da afuera)
      const zm = cu.z + Math.floor(cu.d / 2);
      for (const [lx, sx] of [[cu.x, -1], [cu.x + cu.w - 1, 1]] as [number, number][]) {
        if (cuartoEn(pl, lx + sx, zm, p) || cu.d < 3) continue;
        const x = this.wx(sx < 0 ? lx : lx + 1) - sx * (GROSOR / 2 + 0.06);
        const z = this.wz(zm + 0.5);
        const y = y0 + (est === "tienda" ? 1.0 : 1.15);
        g.con("cedro").box(0.17, 0.035, 0.13, "#7d5232", { x: x + sx * 0.02, y: y - 0.02, z });
        g.box(0.035, 0.12, 0.04, "#6d472b", { x: x + sx * 0.06, y: y - 0.09, z });
        candilFino(g, vivo, { x: x - sx * 0.05, y, z, ry: sx < 0 ? 0 : Math.PI, sx: 0.85, sy: 0.85, sz: 0.85 });
        this.agregarLlama(x - sx * 0.05, y + 0.06 - this.yPiso(p), z, p, 0.6);
      }
      // el techo con sus vigas asoma sobre el muro del fondo
      if (!cuartoEn(pl, cu.x, cu.z - 1, p)) {
        const ancho = cu.w * CELDA;
        const x0 = this.wx(cu.x), z = this.wz(cu.z);
        if (est !== "tienda") g.con("paja").box(ancho + GROSOR - 0.02, 0.035, 0.6, "#b79c69", { x: x0 + ancho / 2, y: y0 + alto + 0.017, z: z + 0.3 });
        g.con(techo[1]).box(ancho + GROSOR, 0.075, 0.6, techo[0], { x: x0 + ancho / 2, y: y0 + alto + 0.072, z: z + 0.295 });
        const n = Math.max(2, Math.round(ancho / 0.62));
        for (let k = 0; k <= n; k++) g.con("viga").cyl(0.048, 0.055, 0.8, k % 2 ? "#7a5535" : "#6c4a2e", { x: x0 + 0.12 + (k * (ancho - 0.24)) / n, y: y0 + alto - 0.052, z: z + 0.37 - (k % 3) * 0.02, rx: Math.PI / 2 }, 10);
      }
    }
    this.llamasFijas = this.llamas.length;
  }

  /** Una ventana en el muro del fondo: el marco, la celosía de tablillas verticales y la luz del día que entra. */
  private ventana(g: GeoBuilder, x: number, y0: number, z: number) {
    const w = 0.58, h = 0.72, y = y0 + 1.42;
    // el marco de piedra: el dintel, las jambas y el alféizar; detrás, el cielo
    bloque(g, w + 0.34, 0.13, 0.1, "#c6baa4", { x, y: y + h / 2 + 0.065, z: z + 0.02 }, 0.016);
    for (const s of [-1, 1]) bloque(g, 0.1, h, 0.08, s < 0 ? "#bbae97" : "#c2b69f", { x: x + s * (w / 2 + 0.05), y, z: z + 0.012 }, 0.012);
    bloque(g, w + 0.36, 0.07, 0.2, "#cdc2ad", { x, y: y - h / 2 - 0.035, z: z + 0.07 }, 0.018);
    g.con("liso").box(w, h, 0.012, "#a9c6d4", { x, y, z });
    // la celosía: el marco de cedro y sus balaustres torneados
    for (const s of [-1, 1]) g.con("cedro").box(w, 0.035, 0.04, "#7d5232", { x, y: y + s * (h / 2 - 0.018), z: z + 0.03 });
    for (let k = 0; k < 5; k++) g.con("cedro").lathe([[0.012, 0], [0.02, h * 0.16], [0.011, h * 0.28], [0.022, h * 0.47], [0.011, h * 0.66], [0.02, h * 0.78], [0.012, h * 0.94]], "#94643c", { x: x + ((k - 2) * (w - 0.1)) / 4, y: y - h / 2 + 0.02, z: z + 0.03 }, 8);
    maceta(g, { x: x + 0.2, y: y - h / 2, z: z + 0.1, sx: 0.36, sy: 0.36, sz: 0.36 }, { planta: "hierbas", fina: true });
    // el rayo de luz: de la ventana al piso, hacia adentro
    const geo = new THREE.BufferGeometry();
    const a = [x - w / 2, y + h / 2, z + 0.02], b = [x + w / 2, y + h / 2, z + 0.02], c = [x + w / 2, y - h / 2, z + 0.02], d = [x - w / 2, y - h / 2, z + 0.02];
    const piso = y0 + 0.01, lejos = z + 1.5;
    const e = [x - w / 2 - 0.15, piso, lejos + 0.6], f = [x + w / 2 + 0.15, piso, lejos + 0.6], gg = [x + w / 2 + 0.1, piso, lejos], hh = [x - w / 2 - 0.1, piso, lejos];
    const caras = [a, b, f, a, f, e, d, c, gg, d, gg, hh, a, d, hh, a, hh, e, b, c, gg, b, gg, f];
    geo.setAttribute("position", new THREE.Float32BufferAttribute(caras.flat(), 3));
    const rayo = new THREE.Mesh(geo, this.rayosMat);
    rayo.renderOrder = 2;
    rayo.userData.piso = y0 > 0.1 ? 1 : 0;
    this.rayos.push(rayo);
    this.scene.add(rayo);
  }

  /** Un tapiz colgado de su vara en el muro (la palmera con sus granados, o franjas tejidas; nada en forma de cruz). */
  private tapizDePared(g: GeoBuilder, x: number, y0: number, z: number, alto: number) {
    const w = 0.92, h = Math.min(1.0, alto - 0.75), top = y0 + Math.min(alto - 0.25, 1.95);
    g.con("cedro").cyl(0.018, 0.018, w + 0.18, "#94643c", { x, y: top + 0.012, z: z + 0.03, rz: Math.PI / 2 }, 10);
    for (const s of [-1, 1]) g.sphere(0.034, "#7d5232", { x: x + s * (w / 2 + 0.1), y: top + 0.012, z: z + 0.03 }, 10, 8);
    tapeteColgado(g, { x, y: top + 0.012, z: z + 0.02 }, w, h, (["tapiz", "cobertor", "alfombraB"] as const)[Math.abs(Math.round(x * 3.3 + y0)) % 3]);
  }

  /** Una repisa en el muro con sus vasijas de barro y su cuenco de bronce. */
  private repisa(g: GeoBuilder, brillo: GeoBuilder, x: number, y0: number, z: number) {
    const y = y0 + 1.32, w = 0.96;
    g.con("cedro").box(w, 0.036, 0.22, "#a06f42", { x, y, z: z + 0.11 });
    for (const s of [-1, 1]) {
      g.con("cedro").box(0.036, 0.17, 0.032, "#7d5232", { x: x + s * (w / 2 - 0.13), y: y - 0.1, z: z + 0.014 });
      g.box(0.032, 0.2, 0.03, "#7d5232", { x: x + s * (w / 2 - 0.13), y: y - 0.085, z: z + 0.085, rx: 0.86 });
    }
    for (const [cual, dx, e, color] of [["anfora", -0.36, 0.46, "#c48a62"], ["cantaro", -0.16, 0.5, "#b27350"], ["olla", 0.33, 0.62, "#a8744e"]] as const)
      vasija(g, cual, { x: x + dx, y: y + 0.018, z: z + 0.11, sx: e, sy: e, sz: e }, { fina: true, color });
    brillo.lathe([[0, 0], [0.035, 0.002], [0.06, 0.025], [0.075, 0.06], [0.07, 0.062], [0.05, 0.028], [0, 0.012]], C.bronce, { x: x + 0.09, y: y + 0.018, z: z + 0.11 }, 20);
  }

  /** El horno de barro del patio, con sus brasas. */
  private construirHorno(g: GeoBuilder, vivo: GeoBuilder) {
    const [hx, hz] = this.plano.horno;
    const x = this.wx(hx + 0.5), z = this.wz(hz + 0.5);
    horno(g, vivo, { x, z: z - 0.03, sy: 1.22 }, 0.235);
    this.agregarLlama(x, 0.25, z + 0.22, 0, 0.8);
  }

  /** La higuera del patio en su ruedo de piedras, con sus higos. */
  private construirHiguera(g: GeoBuilder) {
    const [ax, az] = this.plano.arbol!;
    const x = this.wx(ax + 0.5), z = this.wz(az + 0.5);
    g.con("surco").cyl(0.24, 0.24, 0.05, "#6b5236", { x, y: 0.02, z }, 16);
    brocal(g, { x, z }, 0.25, 0.1, 9, 1, "#b7aa93", { grueso: 0.09, capa: "campo", desparejo: 0.4 });
    arbol(g, { x, z }, { hojas: "higuera", alto: 1.4, copa: 0.66, tinte: "#6d8a46" });
    for (let i = 0; i < 9; i++) g.con("liso").sphere(0.034, i % 3 ? "#5d3350" : "#7a8a4a", { x: x + Math.cos(i * 1.7) * 0.44, y: 1.42 + (i % 4) * 0.13, z: z + Math.sin(i * 1.7) * 0.4, sy: 1.25 }, 8, 6);
  }

  /** La escalera de mampostería: el macizo de piedras y, en cada escalón, su laja gastada, que sobresale un poco. */
  private construirEscalera(g: GeoBuilder) {
    const e = this.plano.escalera!;
    const xs = e.celdas.map((c) => c[0]), zs = e.celdas.map((c) => c[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, z0 = Math.min(...zs), z1 = Math.max(...zs) + 1;
    const n = 9, largo = (z1 - z0) * CELDA, ancho = (x1 - x0) * CELDA - 0.05, x = this.wx((x0 + x1) / 2);
    for (let i = 0; i < n; i++) {
      const h = (ALTURA_PISO * (i + 1)) / n, z = this.wz(z1) - (largo * (i + 0.5)) / n;
      g.con("muro").box(ancho - 0.02, h - 0.06, largo / n, "#c6bba6", { x, y: (h - 0.06) / 2, z });
      bloque(g, ancho + 0.02, 0.065, largo / n + 0.045, piedraSuelta("#c8bda8", ((i * 0.37) % 1), ((i * 0.61) % 1), 0.7), { x, y: h - 0.0325, z: z + 0.02 }, 0.02);
    }
  }

  private agregarLlama(x: number, y: number, z: number, piso: 0 | 1, fuerza = 1) {
    const mat = new THREE.SpriteMaterial({ map: texturaBrillo(), color: "#ffffff", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const glow = new THREE.Sprite(mat);
    glow.scale.set(0.55, 0.55, 0.55);
    const y0 = this.yPiso(piso);
    glow.position.set(x, y + y0, z);
    this.scene.add(glow);
    // su luz alumbra el cuarto donde está (sin pasar sus muros) y solo su piso; un brasero llega más lejos que una lamparita
    const [cx, cz] = this.celda(x, z);
    const cu = cuartoEn(this.plano, cx, cz, piso);
    const m = GROSOR / 2 + 0.02;
    const recorte: [number, number, number, number] | undefined = cu ? [this.wx(cu.x) - m, this.wz(cu.z) - m, this.wx(cu.x + cu.w) + m, this.wz(cu.z + cu.d) + m] : undefined;
    const fuego: Fuego = { x, y: y + y0, z, fuerza: 0, recorte, alto: [y0 - 0.3, y0 + ALTURA_PISO - 0.12], alcance: 3.4 + fuerza * 2 };
    this.llamas.push({ x, y: y + y0, z, piso, glow, fuerza, fuego });
  }

  /**
   * El tono del piso p: la sombra junto a los muros (no en las aberturas), más fuerte junto a los altos, y alrededor de
   * la escalera y del horno (docs/guia-visual.md, sección 3: la sombra de rincón).
   */
  private tonoPiso(tramos: TramoMuro[], altoDe: (t: TramoMuro) => number, p: 0 | 1): (x: number, z: number) => number {
    const obst: { r: Rect; alcance: number; fuerza: number }[] = [];
    for (const t of tramos) {
      if (!t.rect) continue;
      const altoMuro = altoDe(t) >= COSTADO - 0.01;
      obst.push({ r: t.rect, alcance: altoMuro ? 0.75 : 0.45, fuerza: altoMuro ? 0.3 : 0.16 });
    }
    const pl = this.plano;
    if (p === 0 && pl.escalera) {
      const xs = pl.escalera.celdas.map((c) => c[0]), zs = pl.escalera.celdas.map((c) => c[1]);
      obst.push({ r: [this.wx(Math.min(...xs)), this.wz(Math.min(...zs)), this.wx(Math.max(...xs) + 1), this.wz(Math.max(...zs) + 1)], alcance: 0.6, fuerza: 0.22 });
    }
    if (p === 0) {
      const [hx, hz] = pl.horno;
      const x = this.wx(hx + 0.5), z = this.wz(hz + 0.5);
      obst.push({ r: [x - 0.27, z - 0.27, x + 0.27, z + 0.27], alcance: 0.45, fuerza: 0.22 });
    }
    return (x, z) => {
      let k = 1;
      for (const o of obst) {
        const d = Math.hypot(Math.max(0, o.r[0] - x, x - o.r[2]), Math.max(0, o.r[1] - z, z - o.r[3]));
        if (d >= o.alcance) continue;
        const s = 1 - d / o.alcance;
        k *= 1 - o.fuerza * s * s;
      }
      return k;
    };
  }

  // ================================================================ los muebles
  /** Vuelve a dibujar todos los muebles (después de remodelar) y sus luces. */
  private dibujarMuebles() {
    for (const m of this.mallas) {
      this.mueblesGrupo.remove(m);
      disposeGroup(m);
    }
    this.mallas = [];
    // las llamas de los muebles se rehacen; las fijas (el horno) quedan
    for (const l of this.llamas.splice(this.llamasFijas)) {
      this.scene.remove(l.glow);
      l.glow.material.dispose();
    }
    for (const c of this.items) {
      const mu = pieza(c.m);
      const g = construirMueble(c.m);
      if (!mu || !g) {
        this.mallas.push(new THREE.Group());
        continue;
      }
      const [w, d] = medidas(mu, c.r);
      const cx = this.wx(c.x + w / 2), cz = this.wz(c.z + d / 2);
      g.position.set(cx, this.yPiso(c.p), cz);
      g.rotation.y = -c.r * (Math.PI / 2);
      // la sombra de contacto (las esteras y las alfombras, capa 0, no la llevan)
      if (mu.capa === 1) g.add(sombraDeContacto(mu.w * CELDA, mu.d * CELDA));
      g.visible = c.p === 0 || this.vistaPiso === 1;
      this.mueblesGrupo.add(g);
      this.mallas.push(g);
      if (mu.luz) {
        // la pieza fina alumbra como el mueble de donde sale (shared/taller.ts)
        const base = mu.fina ?? c.m;
        const h = LLAMA[base] ?? 0.4;
        this.agregarLlama(cx, h, cz, c.p, base === "brasero" ? 1.1 : 0.75);
      }
    }
    this.reconstruirChoques();
    this.marcarSeleccion();
    this.renderer.shadowMap.needsUpdate = true;
  }

  /** Los muebles también estorban al caminar (las esteras y alfombras no). */
  private reconstruirChoques() {
    const fijosR = this.rectsFijos ?? (this.rectsFijos = [this.rects[0].slice(), this.rects[1].slice()]);
    const fijosC = this.circlesFijos ?? (this.circlesFijos = [this.circles[0].slice(), this.circles[1].slice()]);
    const muebles = choquesMuebles(this.plano, this.items);
    this.rects = [[...fijosR[0], ...muebles[0]], [...fijosR[1], ...muebles[1]]];
    this.circles = [fijosC[0].slice(), fijosC[1].slice()];
    for (const s of this.siervos) this.circles[0].push([s.rig.x, s.rig.z, 0.18]);
    const pl = this.plano;
    for (const p of [0, 1] as const) {
      if (!pl.cuartos.some((c) => c.piso === p)) continue;
      this.nav[p] = navDe(pl, p, this.rects[p], this.circles[p]);
    }
  }
  private rectsFijos: [Rect[], Rect[]] | null = null;
  private circlesFijos: [Circle[], Circle[]] | null = null;

  // ================================================================ los siervos (en tu casa)
  private crearSiervos() {
    if (this.opts.edificio) {
      this.crearPersonas(this.opts.edificio);
      return;
    }
    const tareas = this.estado.esMia ? (this.opts.siervos ?? []).slice(0, 4) : [];
    if (!tareas.length) return;
    const lugarDe = (t: string, i: number): [V2, number, Rig["pose"]] => {
      const buscar = (ids: string[]) => this.items.find((c) => c.p === 0 && ids.includes(c.m));
      const junto = (c: Colocado | undefined): V2 | null => {
        if (!c) return null;
        const mu = mueble(c.m)!;
        const [w, d] = medidas(mu, c.r);
        return [this.wx(c.x + w / 2), this.wz(c.z + d) + 0.32];
      };
      const [hx, hz] = this.plano.horno;
      const horno: V2 = [this.wx(hx + 0.5) - 0.1 + i * 0.12, this.wz(hz + 1.6)];
      if (t === "harina") return [junto(buscar(["molino"])) ?? horno, Math.PI, "kneel"];
      if (t === "aceite") return [junto(buscar(["vasijas", "tinaja"])) ?? [horno[0] + 0.5, horno[1]], Math.PI, "bow"];
      return [[this.wx(this.plano.puerta[0] + 1) + (i % 2 ? 0.8 : -0.8), this.wz(this.plano.puerta[1] - 0.6)], 0, "idle"];
    };
    tareas.forEach((t, i) => {
      const look = randomVisitor();
      const h = this.crowd.add(look.variant, { ...look.colors, robe: ["#8a7a5a", "#7a6a4a", "#9a8a6a", "#6a5a3a"][i % 4] });
      if (!h) return;
      const [[x, z], yaw, pose] = lugarDe(t, i);
      const rig = newRig(x, z, look.scale);
      rig.yaw = yaw;
      rig.pose = pose;
      this.siervos.push({ handle: h, rig, base: [x, z], tarea: t });
    });
    this.reconstruirChoques();
  }

  /** Lo alto del mueble para sentarse que hay ahí (en celdas del plano), si hay uno. */
  private asientoEn(x: number, z: number): number | null {
    for (const c of this.items) {
      const alto = ASIENTO[muebleBase(c.m)], mu = pieza(c.m);
      if (c.p === 0 && alto !== undefined && mu && celdasDe(c, mu).some(([cx, cz]) => x >= cx && x < cx + 1 && z >= cz && z < cz + 1)) return alto >= ASIENTO_ALTO ? alto : 0;
    }
    return null;
  }

  /** Un banquito para quien se sienta donde no hay mueble (el escriba en su pupitre). Devuelve lo alto del asiento. */
  private banquito(x: number, z: number): number {
    const g = new GeoBuilder(), alto = 0.26;
    g.cyl(0.17, 0.17, 0.045, "#8a5a34", { x, y: alto - 0.0225, z }, 14);
    for (let k = 0; k < 3; k++) g.cyl(0.02, 0.026, alto - 0.04, "#5e3a22", { x: x + Math.cos(k * 2.1) * 0.1, y: (alto - 0.04) / 2, z: z + Math.sin(k * 2.1) * 0.1 }, 7);
    this.pisos[0].add(meshPair(g));
    return alto;
  }

  /** Las personas del edificio (el maestro, los alumnos, el pueblo), cada una en su lugar. */
  private crearPersonas(e: EdificioDef) {
    for (const pd of e.personas) {
      const base = randomVisitor();
      const colors = { ...base.colors, robe: pd.manto, head: pd.cabeza ?? base.colors.head, hair: pd.variante === "anciano" ? "#d9d4cc" : base.colors.hair };
      const h = this.crowd.add(pd.variante, colors, pd.modelo);
      if (!h) continue;
      const x = this.wx(pd.x), z = this.wz(pd.z);
      const rig = newRig(x, z, pd.variante === "nino" ? 0.74 : pd.variante === "anciano" ? 0.97 : 1);
      rig.yaw = pd.yaw;
      rig.pose = pd.pose;
      rig.y = pd.alto ?? 0;
      if (pd.pose === "sit") rig.asiento = this.asientoEn(pd.x, pd.z) ?? this.banquito(x, z);
      this.siervos.push({ handle: h, rig, base: [x, z], tarea: pd.trabaja ? "trabaja" : "" });
      if (pd.nombre) {
        const el = this.overlay.make("tpl-tag");
        el.textContent = pd.nombre;
        el.style.display = "none";
        this.etiquetasPersonas.push({ el, rig });
      }
    }
    this.reconstruirChoques();
  }

  // ================================================================ los lugares (círculos)
  private crearZonas() {
    const pl = this.plano;
    const [px, pz] = pl.puerta;
    const def: [ZonaId, number, number, 0 | 1, number, string, string][] = [["salir", this.wx(px + 1), this.wz(pz + 0.55), 0, 0.45, "#ffe08a", this.opts.edificio ? "Salir a la ciudad" : "Salir a la calle"]];
    for (const s of this.estaciones) def.push([`est:${s.id}`, this.wx(s.x), this.wz(s.z), 0, 0.42, s.color, `${s.icono} ${s.nombre}`]);
    if (this.estado.esMia) {
      const [hx, hz] = pl.horno;
      def.push(["horno", this.wx(hx + 0.5), this.wz(hz + 1.5), 0, 0.36, "#ffb36b", "El horno"]);
      const ph = this.puntoPuertaHuerto();
      if (ph && this.opts.alHuerto) def.push(["huerto", ph[0], ph[1], 0, 0.4, "#9be07a", "🌾 Salir al huerto"]);
    }
    if (pl.escalera) {
      const [ax, az] = pl.escalera.abajo;
      const [bx, bz] = pl.escalera.arriba;
      def.push(["subir", this.wx(ax + 0.5), this.wz(az + 0.5), 0, 0.36, "#bfe3ff", "Subir al terrado"]);
      def.push(["bajar", this.wx(bx + 0.5), this.wz(bz + 0.5), 1, 0.36, "#bfe3ff", "Bajar al patio"]);
    }
    for (const [id, x, z, piso, r, color, texto] of def) {
      const ring = new Ring(r, color, true);
      ring.set(x, this.yPiso(piso) + 0.02, z);
      this.scene.add(ring.mesh);
      const etiqueta = this.overlay.make("tpl-pad", texto);
      this.zonas.push({ id, x, z, piso, r, ring, inside: false, etiqueta });
    }
    // aparece en la puerta (la de la calle o la del huerto): ese círculo no se dispara solo
    const r = this.player.rig;
    for (const z of this.zonas) if (z.id === "salir" || z.id === "huerto") z.inside = Math.hypot(r.x - z.x, r.z - z.z) < z.r + 0.3;
  }

  /** ¿Va hacia la escalera? (se fue a su círculo a propósito, o camina en el sentido de la escalera) */
  private haciaLaEscalera(id: "subir" | "bajar"): boolean {
    const e = this.plano.escalera;
    if (!e || this.destinoZona === id) return true;
    const [ax, az] = id === "subir" ? e.abajo : e.arriba;
    const cx = e.celdas.reduce((s, c) => s + c[0], 0) / e.celdas.length;
    const cz = e.celdas.reduce((s, c) => s + c[1], 0) / e.celdas.length;
    const n = Math.hypot(cx - ax, cz - az) || 1;
    const { vx, vz } = this.player;
    const v = Math.hypot(vx, vz);
    return v > 0.05 && (vx * (cx - ax) + vz * (cz - az)) / (n * v) > 0.5;
  }

  private updateZonas() {
    if (this.remodelando) return;
    const r = this.player.rig;
    for (const z of this.zonas) {
      const dentro = z.piso === this.piso && Math.hypot(r.x - z.x, r.z - z.z) < z.r;
      if (dentro && !z.inside) {
        // la escalera solo se sube (o se baja) caminando hacia ella o yendo a su círculo: al pasar de largo, no
        if ((z.id === "subir" || z.id === "bajar") && !this.haciaLaEscalera(z.id)) continue;
        // yendo solo (tocando el piso) hacia otro punto, los círculos que se cruzan en el camino no se disparan
        if (this.ruta.length && !this.destinoZona) {
          const [fx, fz] = this.ruta[this.ruta.length - 1];
          if (Math.hypot(fx - z.x, fz - z.z) > z.r) continue;
        }
        z.inside = true;
        // caminando solo hacia otro círculo, este no se dispara (se pasa por encima)
        if (!this.destinoZona || this.destinoZona === z.id) {
          this.destinoZona = null;
          this.alPisar(z.id);
        }
      } else if (!dentro) z.inside = false;
    }
  }

  private alPisar(id: ZonaId) {
    this.audio.page();
    vibrar(15);
    if (id === "salir") this.opts.alSalir();
    else if (id === "horno") this.opts.alHorno?.();
    else if (id === "huerto") this.opts.alHuerto?.();
    else if (id === "subir" || id === "bajar") this.cambiarDePiso(id === "subir" ? 1 : 0);
    else if (id.startsWith("est:")) this.opts.alEstacion?.(id.slice(4));
    else if (id.startsWith("trab:")) this.empezarTrabajo(id);
    else if (id.startsWith("diar:")) this.opts.restauracion?.diario(id.slice(5));
  }

  // ================================================================ la restauración (shared/restauracion.ts)
  /** Lo que se ve en cada sala: si está restaurada, todo lo puesto; si no, lo que falta quitar y lo ya puesto. */
  private piezasResto(): Colocado[] {
    if (!this.resto) return [];
    const out: Colocado[] = [];
    for (const s of this.resto.salas) {
      const e = this.resto.estado.get(s.id);
      if (e?.hecha) {
        for (const t of s.trabajos) out.push(...t.pone);
        out.push(...s.extra);
        continue;
      }
      for (const t of s.trabajos) {
        const n = Math.min(t.veces, e?.progreso[t.id] ?? 0);
        out.push(...t.quita.slice(Math.round((t.quita.length * n) / t.veces)));
        out.push(...t.pone.slice(0, Math.round((t.pone.length * n) / t.veces)));
      }
    }
    return out.map((c) => ({ ...c }));
  }

  /** La sala que toca en el tutorial y su primer trabajo sin hacer (para que brille). */
  private zonaGuia(): string | null {
    const id = this.opts.restauracion?.guia;
    if (!this.resto || !id) return null;
    const s = this.resto.salas.find((x) => x.id === id);
    const e = this.resto.estado.get(id);
    if (!s || !e || e.hecha || !e.abierta) return null;
    const t = s.trabajos.find((x) => (e.progreso[x.id] ?? 0) < x.veces);
    return t ? `trab:${s.id}:${t.id}` : null;
  }

  /** Los círculos de los trabajos (en las salas abiertas) y lo de cada día (en las restauradas). */
  private crearZonasResto() {
    if (!this.resto) return;
    for (const z of this.zonas.filter((zz) => zz.id.startsWith("trab:") || zz.id.startsWith("diar:"))) {
      this.scene.remove(z.ring.mesh);
      z.ring.dispose();
      this.overlay.remove(z.etiqueta);
    }
    this.zonas = this.zonas.filter((zz) => !zz.id.startsWith("trab:") && !zz.id.startsWith("diar:"));
    const r = this.player.rig;
    for (const s of this.resto.salas) {
      const e = this.resto.estado.get(s.id);
      if (!e?.abierta) continue;
      const lista: [ZonaId, number, number, string, string][] = [];
      if (e.hecha) lista.push([`diar:${s.id}`, s.diario.x, s.diario.z, e.diarioHoy ? "#b9b0a0" : "#ffd25a", `${s.diario.icono} ${s.diario.nombre}${e.diarioHoy ? " ✓" : ""}`]);
      else
        for (const t of s.trabajos) {
          const n = e.progreso[t.id] ?? 0;
          if (n >= t.veces) continue;
          lista.push([`trab:${s.id}:${t.id}`, t.x, t.z, "#7fd0ff", `${t.icono} ${t.nombre} (${n}/${t.veces})`]);
        }
      for (const [id, cx, cz, color, texto] of lista) {
        const x = this.wx(cx), z = this.wz(cz);
        const ring = new Ring(0.42, color, true);
        ring.set(x, 0.02, z);
        this.scene.add(ring.mesh);
        const etiqueta = this.overlay.make("tpl-pad", texto);
        this.zonas.push({ id, x, z, piso: 0, r: 0.42, ring, inside: Math.hypot(r.x - x, r.z - z) < 0.72, etiqueta });
      }
    }
  }

  /** La gente que vuelve a trabajar en las salas restauradas. */
  private ponerPersonasResto() {
    if (!this.resto) return;
    for (const p of this.personasResto) {
      this.crowd.remove(p.handle);
      const i = this.siervos.findIndex((x) => x.handle === p.handle);
      if (i >= 0) this.siervos.splice(i, 1);
    }
    this.personasResto = [];
    for (const s of this.resto.salas) {
      if (!this.resto.estado.get(s.id)?.hecha) continue;
      for (const pd of s.personas) {
        const look = randomVisitor();
        const h = this.crowd.add(pd.variante, { ...look.colors, robe: pd.manto, hair: pd.variante === "anciano" ? "#d9d4cc" : look.colors.hair });
        if (!h) continue;
        const x = this.wx(pd.x), z = this.wz(pd.z);
        const rig = newRig(x, z, pd.variante === "nino" ? 0.74 : pd.variante === "anciano" ? 0.97 : 1);
        rig.yaw = pd.yaw;
        rig.pose = pd.pose;
        if (pd.pose === "sit") rig.asiento = this.asientoEn(pd.x, pd.z) ?? 0;
        this.siervos.push({ handle: h, rig, base: [x, z], tarea: pd.trabaja ? "trabaja" : "" });
        this.personasResto.push({ handle: h, rig });
      }
    }
    this.reconstruirChoques();
  }

  /** Llega lo que dice el servidor de las salas: se redibuja lo que cambió. */
  ponerRestauracion(estado: SalaEstado[]) {
    if (!this.resto) return;
    const antes = new Map(this.resto.estado);
    this.resto.estado = new Map(estado.map((e) => [e.id, e]));
    this.items = [...this.base, ...this.piezasResto()];
    this.dibujarMuebles();
    this.crearZonasResto();
    const nuevaHecha = estado.some((e) => e.hecha && !antes.get(e.id)?.hecha);
    if (nuevaHecha) {
      this.ponerPersonasResto();
      this.audio.trumpet?.(true);
    }
    this.pushHud();
  }

  private empezarTrabajo(zona: string) {
    if (!this.resto || this.esperandoTrabajo) return;
    const [, sala, trabajo] = zona.split(":");
    const s = this.resto.salas.find((x) => x.id === sala);
    const t = s?.trabajos.find((x) => x.id === trabajo);
    if (!t) return;
    this.ruta = [];
    this.player.vx = this.player.vz = 0;
    this.trabajando = { zona, sala, trabajo, desde: performance.now(), segundos: t.segundos };
  }

  /** Mientras se trabaja: hay que quedarse en el círculo; al cumplir el tiempo, el servidor cuenta la vez. */
  private updateTrabajo(now: number) {
    const tr = this.trabajando;
    if (!tr) return;
    const z = this.zonas.find((zz) => zz.id === tr.zona);
    const r = this.player.rig;
    if (!z || Math.hypot(r.x - z.x, r.z - z.z) > z.r + 0.2) {
      this.trabajando = null;
      r.pose = "idle";
      this.aviso("Te moviste: el trabajo se detuvo. Vuelve al círculo para seguir.", 2600);
      return;
    }
    // trabaja con las manos
    r.pose = Math.sin(now * 0.008) > 0 ? "kneel" : "offer";
    if (now - tr.desde < tr.segundos * 1000) return;
    this.trabajando = null;
    this.esperandoTrabajo = true;
    r.pose = "idle";
    void this.opts.restauracion!.trabajar(tr.sala, tr.trabajo).then((estado) => {
      this.esperandoTrabajo = false;
      if (!this.running || !estado) return;
      this.ponerRestauracion(estado);
      vibrar(25);
      // si sigue en el mismo círculo y falta, sigue trabajando solo
      const zz = this.zonas.find((x) => x.id === tr.zona);
      if (zz && Math.hypot(this.player.rig.x - zz.x, this.player.rig.z - zz.z) < zz.r) this.empezarTrabajo(tr.zona);
    });
  }

  /** Caminar solo hasta un círculo cualquiera (los de la restauración incluidos). */
  irAZona(id: string) {
    const z = this.zonas.find((zz) => zz.id === id);
    if (!z || this.remodelando) return;
    const r = this.player.rig;
    this.ruta = this.nav[this.piso]?.path(r.x, r.z, z.x, z.z) ?? [[z.x, z.z]];
    this.destinoZona = z.id;
    this.marca.set(z.x, this.yPiso(this.piso) + 0.02, z.z);
    this.marca.mesh.visible = true;
    this.marcaT = 1.4;
  }

  /** Caminar solo hasta una estación del edificio (o hasta la puerta, con «salir»). */
  irAEstacion(id: string) {
    const z = this.zonas.find((zz) => zz.id === (id === "salir" ? "salir" : `est:${id}`));
    if (!z || this.remodelando) return;
    const r = this.player.rig;
    this.ruta = this.nav[this.piso]?.path(r.x, r.z, z.x, z.z) ?? [[z.x, z.z]];
    this.destinoZona = z.id;
    this.marca.set(z.x, this.yPiso(this.piso) + 0.02, z.z);
    this.marca.mesh.visible = true;
    this.marcaT = 1.4;
  }

  private cambiarDePiso(p: 0 | 1) {
    const e = this.plano.escalera;
    if (!e) return;
    const [x, z] = p === 1 ? e.arriba : e.abajo;
    const r = this.player.rig;
    r.x = this.wx(x + 0.5);
    r.z = this.wz(z + 0.5) + (p === 1 ? -0.05 : 0.05);
    r.yaw = p === 1 ? Math.PI : 0;
    this.player.vx = this.player.vz = 0;
    this.ruta = [];
    this.piso = p;
    for (const zn of this.zonas) zn.inside = zn.piso === p && Math.hypot(r.x - zn.x, r.z - zn.z) < zn.r + 0.3;
    this.mostrarPiso(p);
    this.aviso(p === 1 ? (this.estado.nivel >= 3 ? "Estás en el terrado: el aposento alto está al oeste." : "Estás en el terrado, con su pretil (Deuteronomio 22:8).") : "Bajaste al patio.");
  }

  /** El piso de arriba se ve solo cuando se está (o se remodela) arriba: si no, taparía la planta baja. */
  private mostrarPiso(p: 0 | 1) {
    this.vistaPiso = p;
    this.pisos[1].visible = p === 1;
    for (let i = 0; i < this.items.length; i++) if (this.mallas[i]) this.mallas[i].visible = this.items[i].p === 0 || p === 1;
    for (const l of this.llamas) l.glow.visible = l.piso === 0 || p === 1;
    for (const z of this.zonas) z.ring.mesh.visible = z.piso === p && !this.remodelando;
    for (const [i, rj] of this.rejillas.entries()) if (rj) rj.visible = this.remodelando && i === p;
    this.renderer.shadowMap.needsUpdate = true;
  }

  // ================================================================ remodelar (solo el dueño)
  get remodelandoAhora() {
    return this.remodelando;
  }

  get interior(): Colocado[] {
    return this.items.map((c) => ({ ...c }));
  }

  get cambios(): boolean {
    return JSON.stringify(this.items) !== JSON.stringify(this.guardado);
  }

  remodelar(on: boolean) {
    if (!this.estado.esMia) return;
    // sentado o acostado: primero se levanta (si no, quedaría en el aire al mover ese mueble)
    if (on && this.postura) this.levantarse();
    this.remodelando = on;
    this.sel = -1;
    this.ruta = [];
    this.marca.mesh.visible = false;
    if (on && !this.rejillas[0]) this.crearRejillas();
    this.mostrarPiso(on ? this.vistaPiso : this.piso);
    this.marcarSeleccion();
    this.pushHud();
  }

  /** La cuadrícula del modo remodelar: celdas libres en blanco y las fijas (entrada, horno, escalera) en rojo. */
  private crearRejillas() {
    const pl = this.plano;
    for (const p of [0, 1] as const) {
      const cuartos = pl.cuartos.filter((c) => c.piso === p);
      if (!cuartos.length) continue;
      const g = new THREE.Group();
      const pts: number[] = [];
      const y = this.yPiso(p) + 0.012;
      const rojas = new GeoBuilder();
      for (const cu of cuartos) {
        for (let i = 0; i <= cu.w; i++) pts.push(this.wx(cu.x + i), y, this.wz(cu.z), this.wx(cu.x + i), y, this.wz(cu.z + cu.d));
        for (let j = 0; j <= cu.d; j++) pts.push(this.wx(cu.x), y, this.wz(cu.z + j), this.wx(cu.x + cu.w), y, this.wz(cu.z + j));
        for (let x = cu.x; x < cu.x + cu.w; x++)
          for (let z = cu.z; z < cu.z + cu.d; z++) if (this.fijas.has(`${p}:${x},${z}`)) rojas.box(CELDA * 0.9, 0.006, CELDA * 0.9, "#d9534f", { x: this.wx(x + 0.5), y: y + 0.004, z: this.wz(z + 0.5) });
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.32, depthWrite: false })));
      if (!rojas.empty) g.add(new THREE.Mesh(rojas.build(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.45, depthWrite: false })));
      g.visible = false;
      this.scene.add(g);
      this.rejillas[p] = g;
    }
  }

  /** El recuadro verde sobre el mueble elegido. */
  private marcarSeleccion() {
    for (const ch of [...this.marcaSel.children]) {
      this.marcaSel.remove(ch);
      const m = ch as THREE.Mesh;
      m.geometry?.dispose();
      (m.material as THREE.Material | undefined)?.dispose();
    }
    if (!this.remodelando || this.sel < 0) return;
    const c = this.items[this.sel];
    const mu = c && mueble(c.m);
    if (!c || !mu) return;
    const [w, d] = medidas(mu, c.r);
    const geo = new THREE.BoxGeometry(w * CELDA - 0.04, 0.05, d * CELDA - 0.04);
    const caja = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#7ef0a0", transparent: true, opacity: 0.4, depthWrite: false }));
    caja.position.set(this.wx(c.x + w / 2), this.yPiso(c.p) + 0.03, this.wz(c.z + d / 2));
    const borde = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w * CELDA, 0.9, d * CELDA)), new THREE.LineBasicMaterial({ color: "#3ccf6e" }));
    borde.position.set(caja.position.x, this.yPiso(c.p) + 0.45, caja.position.z);
    this.marcaSel.add(caja, borde);
  }

  /** Un mueble del arcón a la casa: al lugar libre más cerca del centro del piso que se ve. */
  elegirNuevo(m: string): boolean {
    if (!this.remodelando) return false;
    const mu = mueble(m);
    if (!mu) return false;
    if ((this.disponibles()[m] || 0) <= 0) return false;
    if (this.items.length >= this.plano.maxMuebles) {
      this.aviso(`En tu casa caben ${this.plano.maxMuebles} muebles: crece tu casa sirviendo para poner más.`);
      return false;
    }
    if ((mu.nivelMin ?? 0) > this.estado.nivel) {
      this.aviso(`${mu.nombre} pide una casa más grande.`);
      return false;
    }
    const c = lugarLibre(this.plano, this.estado.nivel, m, this.items, this.vistaPiso);
    if (!c) {
      this.aviso(this.vistaPiso === 1 ? "No queda lugar libre arriba: prueba en la planta baja." : "No queda lugar libre: guarda algún mueble o prueba arriba.");
      return false;
    }
    this.items.push(c);
    this.sel = this.items.length - 1;
    this.audio.page();
    this.dibujarMuebles();
    this.aviso(`${mu.icono} ${mu.nombre}: toca el piso donde lo quieras, o gíralo.`);
    this.pushHud();
    return true;
  }

  girar() {
    if (this.sel < 0) return;
    const c = this.items[this.sel];
    const mu = mueble(c.m);
    if (!mu) return;
    const otros = this.items.filter((_, i) => i !== this.sel);
    const r = ((c.r + 1) % 4) as Colocado["r"];
    const [w0, d0] = medidas(mu, c.r);
    const [w1, d1] = medidas(mu, r);
    // girar sobre su centro; si no cabe, probar corrido una celda
    const cx = c.x + w0 / 2, cz = c.z + d0 / 2;
    const base = { x: Math.round(cx - w1 / 2), z: Math.round(cz - d1 / 2) };
    const intentos: [number, number][] = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]];
    let razon: string | null = null;
    for (const [dx, dz] of intentos) {
      const n: Colocado = { ...c, r, x: base.x + dx, z: base.z + dz };
      const no = porQueNoCabe(this.plano, this.estado.nivel, n, otros);
      if (!no) {
        this.items[this.sel] = n;
        this.audio.page();
        this.dibujarMuebles();
        this.pushHud();
        return;
      }
      razon ??= no;
    }
    this.aviso(razon ?? "No se puede girar ahí.");
  }

  /** Guardar el mueble elegido en el arcón (sale de la casa, sigue siendo tuyo). */
  guardarSeleccion() {
    if (this.sel < 0) return;
    this.items.splice(this.sel, 1);
    this.sel = -1;
    this.audio.page();
    this.dibujarMuebles();
    this.pushHud();
  }

  deseleccionar() {
    this.sel = -1;
    this.marcarSeleccion();
    this.pushHud();
  }

  verPiso(p: 0 | 1) {
    if (!this.plano.cuartos.some((c) => c.piso === p)) return;
    this.sel = -1;
    this.mostrarPiso(p);
    this.marcarSeleccion();
    this.pushHud();
  }

  revertir() {
    this.items = this.guardado.map((c) => ({ ...c }));
    this.sel = -1;
    this.dibujarMuebles();
    this.pushHud();
  }

  /** Lo que guardó el servidor (después de «Listo»). */
  confirmar(estado: InteriorEstado) {
    this.estado = estado;
    this.guardado = estado.interior.map((c) => ({ ...c }));
    this.items = estado.interior.map((c) => ({ ...c }));
    this.sel = -1;
    this.dibujarMuebles();
    this.pushHud();
  }

  // ================================================================ los muebles que se usan (la casa viva)
  /** ¿La casa tiene puesto el estante de rollos? (entonces en la mesa se lee el rollo) */
  private hayEstante(): boolean {
    return this.items.some((c) => muebleBase(c.m) === "estante");
  }

  /** El mueble que se puede usar ahí cerca (en el piso donde se está), con lo que se hace con él. */
  private usoCerca(): { idx: number; m: string; uso: UsoMueble } | null {
    if (this.opts.edificio || this.remodelando) return null;
    const r = this.player.rig;
    const estante = this.hayEstante();
    let mejor: { idx: number; m: string; uso: UsoMueble } | null = null;
    let d0 = 0.8;
    this.items.forEach((c, idx) => {
      if (c.p !== this.piso) return;
      const uso = usoDe(c.m, estante);
      const mu = mueble(c.m);
      if (!uso || !mu) return;
      // la visita solo se sienta (descansar, cocinar y leer son del dueño)
      if (!this.estado.esMia && uso !== "sentarse") return;
      const [w, d] = medidas(mu, c.r);
      const dx = Math.max(this.wx(c.x) - r.x, 0, r.x - this.wx(c.x + w));
      const dz = Math.max(this.wz(c.z) - r.z, 0, r.z - this.wz(c.z + d));
      const dist = Math.hypot(dx, dz);
      if (dist < d0) {
        d0 = dist;
        mejor = { idx, m: c.m, uso };
      }
    });
    return mejor;
  }

  /** El centro, el frente (hacia donde mira) y el fondo de un mueble puesto. */
  private geometriaDe(idx: number): { cx: number; cz: number; fx: number; fz: number; hx: number; hz: number; largo: number } | null {
    const c = this.items[idx];
    const mu = c && mueble(c.m);
    if (!c || !mu) return null;
    const [w, d] = medidas(mu, c.r);
    const th = -c.r * (Math.PI / 2);
    return {
      cx: this.wx(c.x + w / 2),
      cz: this.wz(c.z + d / 2),
      fx: Math.sin(th),
      fz: Math.cos(th),
      // la cabecera de los lechos está hacia -x del mueble sin girar
      hx: -Math.cos(th),
      hz: Math.sin(th),
      largo: mu.w * CELDA,
    };
  }

  /**
   * Usar el mueble de ahí cerca: sentarse, acostarse a descansar, arrodillarse a cocinar en el fogón o leer el rollo. La
   * pantalla pide al servidor lo que da (descansar, cocinar y leer); aquí solo se ve.
   */
  usar(uso: UsoMueble): boolean {
    const u = this.usoCerca();
    if (!u || u.uso !== uso) return false;
    const geo = this.geometriaDe(u.idx);
    if (!geo) return false;
    const r = this.player.rig;
    const base = muebleBase(u.m);
    this.ruta = [];
    this.player.vx = this.player.vz = 0;
    this.marca.mesh.visible = false;
    const y0 = this.yPiso(this.piso);
    if (uso === "sentarse") {
      r.x = geo.cx + geo.fx * 0.04;
      r.z = geo.cz + geo.fz * 0.04;
      // en la silla o el banco, con los pies en el piso; en los cojines o la estera, en el suelo
      const alto = ASIENTO[base] ?? 0.27;
      r.asiento = alto >= ASIENTO_ALTO ? alto : 0;
      r.y = y0 + (r.asiento ? 0 : alto);
      r.yaw = Math.atan2(geo.fx, geo.fz);
      r.seated = true;
      r.pose = "sit";
      this.postura = { tipo: "sentado", idx: u.idx };
    } else if (uso === "descansar") {
      // acostado de espaldas, con la cabeza en la almohada
      const pies: V2 = [geo.cx - geo.hx * geo.largo * 0.48, geo.cz - geo.hz * geo.largo * 0.48];
      r.pose = "idle";
      r.seated = false;
      this.postura = { tipo: "acostado", idx: u.idx, pies, giro: Math.atan2(-geo.hx, -geo.hz), alto: y0 + (LECHO_ALTO[base] ?? 0.38) };
    } else {
      // de pie (o de rodillas en el fogón) delante del mueble, mirándolo
      r.x = geo.cx + geo.fx * 0.62;
      r.z = geo.cz + geo.fz * 0.62;
      r.yaw = Math.atan2(-geo.fx, -geo.fz);
      r.pose = uso === "cocinar" ? "kneel" : "offer";
      this.postura = { tipo: uso === "cocinar" ? "cocina" : "lee", idx: u.idx };
      if (uso === "leer") {
        const b = new GeoBuilder();
        b.cyl(0.035, 0.035, 0.24, "#efe1bd", { y: -0.02, z: 0.08, rz: Math.PI / 2 }, 10);
        for (const sx of [-1, 1]) b.cyl(0.011, 0.011, 0.07, "#5e3a1f", { x: sx * 0.15, y: -0.02, z: 0.08, rz: Math.PI / 2 }, 5);
        this.rolloEnMano = meshPair(b);
        this.player.fig.enMano(this.rolloEnMano, "L");
      }
    }
    this.audio.page();
    vibrar(12);
    this.pushHud();
    return true;
  }

  /** Levantarse del mueble (con un botón, o al moverse). */
  levantarse() {
    const pz = this.postura;
    if (!pz) return;
    const r = this.player.rig;
    const geo = this.geometriaDe(pz.idx);
    this.postura = null;
    r.seated = false;
    r.pose = "idle";
    r.y = this.yPiso(this.piso);
    if (pz.tipo === "sentado" || pz.tipo === "acostado") {
      // se para al frente del mueble (o al lado del lecho)
      if (geo) {
        r.x = geo.cx + geo.fx * 0.75;
        r.z = geo.cz + geo.fz * 0.75;
        [r.x, r.z] = collide(r.x, r.z, PLAYER_R, this.rects[this.piso], this.circles[this.piso]);
      }
    }
    const root = this.player.fig.root;
    root.rotation.set(0, r.yaw, 0, "XYZ");
    if (this.rolloEnMano) {
      this.player.fig.enMano(null, "L");
      disposeGroup(this.rolloEnMano);
      this.rolloEnMano = null;
    }
    this.pushHud();
  }

  /** Lo que el servidor dice que ya se usó hoy (después de usar un mueble). */
  ponerUsos(usos: UsosDeHoy) {
    this.estado = { ...this.estado, usos };
    this.pushHud();
  }

  /** Bendición dejada (visita): se cuenta en la pantalla. */
  bendecida(bendiciones: number) {
    this.estado = { ...this.estado, bendiciones, yaBendije: true };
    this.pushHud();
  }

  private disponibles(): Record<string, number> {
    const out: Record<string, number> = {};
    for (const [k, n] of Object.entries(this.estado.muebles)) out[k] = n;
    for (const c of this.items) out[c.m] = (out[c.m] || 0) - 1;
    return out;
  }

  /** Un toque en el modo remodelar: elegir un mueble (tocándolo) o llevar el elegido a esa celda. */
  private toqueRemodelar() {
    const t = this.entrada.tomarToque();
    if (!t) return;
    const u = t.x / this.w, v = t.y / this.h;
    // primero, el mueble que se tocó de verdad (los altos, como el telar, se tocan arriba)
    const tocado = this.muebleTocado(u, v);
    const p = haciaElPiso(this.camera, u, v, this.yPiso(this.vistaPiso));
    const celda = p ? this.celda(p[0], p[1]) : null;
    const enCasa = !!celda && !!cuartoEn(this.plano, celda[0], celda[1], this.vistaPiso);
    const aqui = (capa: 0 | 1) =>
      celda
        ? this.items.findIndex((c) => {
            const mu = mueble(c.m);
            return !!mu && mu.capa === capa && c.p === this.vistaPiso && celdasDe(c, mu).some(([x, z]) => x === celda[0] && z === celda[1]);
          })
        : -1;
    const elegir = (i: number) => {
      this.sel = i;
      this.audio.page();
      this.marcarSeleccion();
      this.pushHud();
    };
    if (this.sel < 0) {
      const i = tocado >= 0 ? tocado : aqui(1) >= 0 ? aqui(1) : aqui(0);
      if (i >= 0) elegir(i);
      return;
    }
    const c = this.items[this.sel];
    const mu = mueble(c.m)!;
    if (tocado === this.sel) return;
    // tocar otro mueble lo elige (una alfombra no: el mueble se pone encima)
    const esAlfombra = (i: number) => mueble(this.items[i].m)?.capa === 0;
    if (tocado >= 0 && !(mu.capa === 1 && esAlfombra(tocado))) return elegir(tocado);
    if (!enCasa || !celda) {
      this.deseleccionar();
      return;
    }
    if (celdasDe(c, mu).some(([x, z]) => x === celda[0] && z === celda[1])) return;
    const otro = aqui(mu.capa);
    if (otro >= 0 && otro !== this.sel) return elegir(otro);
    const [w, d] = medidas(mu, c.r);
    const n: Colocado = { ...c, x: celda[0] - Math.floor((w - 1) / 2), z: celda[1] - Math.floor((d - 1) / 2), p: this.vistaPiso };
    const no = porQueNoCabe(this.plano, this.estado.nivel, n, this.items.filter((_, i) => i !== this.sel));
    if (no) {
      this.aviso(no);
      vibrar([10, 40, 10]);
      return;
    }
    this.items[this.sel] = n;
    this.audio.page();
    this.dibujarMuebles();
    this.pushHud();
  }

  private rayo = new THREE.Raycaster();
  /** El mueble que queda bajo un toque (por sus mallas), o -1. */
  private muebleTocado(u: number, v: number): number {
    this.rayo.setFromCamera(new THREE.Vector2(u * 2 - 1, -(v * 2 - 1)), this.camera);
    const visibles = this.mallas.filter((m, i) => m.visible && this.items[i]?.p === this.vistaPiso);
    const hits = this.rayo.intersectObjects(visibles, true);
    for (const h of hits) {
      let o: THREE.Object3D | null = h.object;
      while (o && !this.mallas.includes(o as THREE.Group)) o = o.parent;
      const i = o ? this.mallas.indexOf(o as THREE.Group) : -1;
      if (i >= 0) return i;
    }
    return -1;
  }

  // ================================================================ caminar
  private irAlToque() {
    const t = this.entrada.tomarToque();
    if (!t) return;
    const p = haciaElPiso(this.camera, t.x / this.w, t.y / this.h, this.yPiso(this.piso));
    if (!p) return;
    let [x, z] = p;
    const [cx, cz] = this.celda(x, z);
    if (!cuartoEn(this.plano, cx, cz, this.piso)) return;
    [x, z] = collide(x, z, PLAYER_R, this.rects[this.piso], this.circles[this.piso]);
    const r = this.player.rig;
    this.ruta = this.nav[this.piso]?.path(r.x, r.z, x, z) ?? [[x, z]];
    this.destinoZona = null;
    this.marca.set(x, this.yPiso(this.piso) + 0.02, z);
    this.marca.mesh.visible = true;
    this.marcaT = 0.9;
  }

  private movePlayer(dt: number) {
    const p = this.player;
    const r = p.rig;
    this.irAlToque();
    const [ix, iy] = this.entrada.vector();
    let dx = 0, dz = 0;
    if (Math.hypot(ix, iy) > 0.01) {
      // la cámara mira desde el sur: adelante es el norte
      this.ruta = [];
      this.destinoZona = null;
      dx = ix;
      dz = -iy;
    } else if (this.ruta.length) {
      const [tx, tz] = this.ruta[0];
      const ex = tx - r.x, ez = tz - r.z;
      const d = Math.hypot(ex, ez);
      if (d < 0.18) this.ruta.shift();
      else {
        dx = ex / d;
        dz = ez / d;
      }
    }
    if (this.marcaT > 0) {
      this.marcaT -= dt;
      if (this.marcaT <= 0 || !this.ruta.length) this.marca.mesh.visible = false;
    }
    const sp = 2.6 * (this.entrada.corre ? 1.35 : 1);
    const k = Math.min(1, dt * 14);
    p.vx += (dx * sp - p.vx) * k;
    p.vz += (dz * sp - p.vz) * k;
    const ox = r.x, oz = r.z;
    let nx = r.x + p.vx * dt, nz = r.z + p.vz * dt;
    [nx, nz] = collide(nx, nz, PLAYER_R, this.rects[this.piso], this.circles[this.piso]);
    const dentro = (x: number, z: number) => {
      const [cx, cz] = this.celda(x, z);
      return !!cuartoEn(this.plano, cx, cz, this.piso);
    };
    if (!dentro(nx, nz)) {
      if (dentro(nx, oz)) nz = oz;
      else if (dentro(ox, nz)) nx = ox;
      else {
        nx = ox;
        nz = oz;
      }
    }
    const moved = Math.hypot(nx - ox, nz - oz);
    r.x = nx;
    r.z = nz;
    r.y = this.yPiso(this.piso);
    r.moving += (Math.min(1, moved / Math.max(dt, 1e-4) / 2) - r.moving) * Math.min(1, dt * 10);
    r.phase += moved * 7.6;
    if (Math.hypot(p.vx, p.vz) > 0.25) r.yaw = turn(r.yaw, Math.atan2(p.vx, p.vz), dt * 12);
    p.step += moved;
    if (p.step > 0.5) {
      p.step = 0;
      this.stepAlt = !this.stepAlt;
      this.audio.footstep(this.stepAlt);
    }
  }

  // ================================================================ ciclo
  private frame = (now: number) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.time += dt;
    avanzarMateriales(dt);
    const live = !this.paused && !gameStore.busy;
    if (live) {
      if (this.remodelando) this.toqueRemodelar();
      else if (this.postura) {
        // sentado o acostado: moverse (o tocar el piso) es levantarse
        if (this.entrada.empuja || this.entrada.tomarToque()) this.levantarse();
      } else if (!this.trabajando) this.movePlayer(dt);
      else this.entrada.tomarToque();
      this.updateZonas();
      this.updateTrabajo(now);
    } else this.entrada.tomarToque();
    this.animate(dt, now);
    if (this.vista) this.vista.render(dt);
    else this.renderer.render(this.scene, this.camera);
    // las lámparas de la casa (puestas en updateLuz) valen solo para este dibujo: el aula se dibuja encima de un edificio
    // y no debe recibir su luz
    apagarFuegos();
    this.hudT += dt;
    if (this.hudT > 0.15) {
      this.hudT = 0;
      this.pushHud();
    }
  };

  private fondoCada = 0;
  /** Lo que se oye por dentro: el horno de la casa, la calle por la ventana, los grillos de noche (ambiente.ts). */
  private updateFondo(dt: number) {
    if ((this.fondoCada -= dt) > 0) return;
    this.fondoCada = 0.5;
    const hora = relojEnLinea().hora;
    this.audio.fondo(mezclaDeCasa({ edificio: this.opts.edificio?.id, hora }), oscuridadDe(hora));
  }

  private animate(dt: number, now: number) {
    const r = this.player.rig;
    r.t += dt;
    this.player.fig.root.visible = !this.remodelando || this.vistaPiso === this.piso;
    this.player.fig.update(r);
    const pz = this.postura;
    if (pz?.tipo === "acostado" && pz.pies) {
      const root = this.player.fig.root;
      root.position.set(pz.pies[0], pz.alto ?? 0.38, pz.pies[1]);
      root.rotation.set(-Math.PI / 2, pz.giro ?? 0, 0, "YXZ");
    }
    for (const s of this.siervos) {
      s.rig.t += dt;
      // trabajan: se inclinan y vuelven, cada uno a su ritmo
      if (s.rig.pose === "bow" && Math.sin(s.rig.t * 1.4) > 0.95) s.rig.pose = "offer";
      else if (s.rig.pose === "offer" && Math.sin(s.rig.t * 1.4) < 0.1) s.rig.pose = "bow";
      this.crowd.update(s.handle, s.rig);
    }
    this.crowd.flush();
    this.sombras.begin();
    if (this.player.fig.root.visible) this.sombras.add(r.x, r.y, r.z, 0.85);
    for (const s of this.siervos) this.sombras.add(s.rig.x, 0, s.rig.z, 0.8);
    this.sombras.end();
    this.updateLuz(now);
    this.polvo?.update(dt, this.diaLuz, this.camTarget.x, this.camTarget.z);
    this.updateFondo(dt);
    this.updateCamera(dt);
    this.updateEtiquetas(dt);
    this.overlay.update(now);
  }

  private tmpColor = new THREE.Color();
  private fondo = new THREE.Color();

  private updateLuz(now: number) {
    const t = relojEnLinea().hora;
    const e = t >= 0.22 && t <= 0.78 ? Math.sin((Math.PI * (t - 0.22)) / 0.56) : -0.4;
    const dia = THREE.MathUtils.smoothstep(e, -0.08, 0.3);
    this.diaLuz = dia;
    const c = this.tmpColor;
    // de noche alumbran las lámparas: queda en penumbra, con un tono azulado, pero se ve todo para jugar
    this.hemi.intensity = 1.75 - 0.55 * dia;
    this.hemi.color.set("#a49fcb").lerp(c.set("#f3efe8"), dia);
    this.hemi.groundColor.set("#6e5a48").lerp(c.set("#857159"), dia);
    this.sol.intensity = 0.15 + 1.75 * dia;
    this.sol.color.set("#9db4ff").lerp(c.set("#fff1da"), dia);
    this.fondo.set("#141221").lerp(c.set("#cbc1ae"), dia);
    this.scene.background = this.fondo;
    this.renderer.toneMappingExposure = 0.95 + 0.12 * dia;
    this.rayosMat.opacity = 0.11 * dia;
    for (const ry of this.rayos) ry.visible = dia > 0.05 && (this.vistaPiso === 1 || ry.userData.piso === 0);
    // cada llama que se ve alumbra su cuarto con luz tibia que titila (three/luces.ts); de día, apenas
    const visibles: Fuego[] = [];
    const nivel = 0.3 + 0.7 * (1 - dia);
    for (const [i, ll] of this.llamas.entries()) {
      if (ll.piso === 1 && this.vistaPiso !== 1) continue;
      ll.fuego.fuerza = nivel * ll.fuerza * titila(now / 1000, i) * 1.2;
      visibles.push(ll.fuego);
    }
    ponerFuegos(visibles, this.camTarget);
    for (const [i, ll] of this.llamas.entries()) {
      const tit = 0.85 + 0.15 * Math.sin(now * 0.013 + i * 1.7);
      const m = ll.glow.material as THREE.SpriteMaterial;
      m.opacity = (0.35 + 0.6 * (1 - dia)) * tit;
    }
  }

  private updateCamera(dt: number) {
    const pl = this.plano;
    const portrait = this.camera.aspect < 0.85;
    const ancho = pl.W * CELDA, fondo = pl.D * CELDA;
    let focus: THREE.Vector3;
    let d0: number;
    let ph: number;
    if (this.remodelando) {
      // desde arriba, toda la casa (o el piso de arriba) a la vista
      const cs = pl.cuartos.filter((c) => c.piso === this.vistaPiso);
      const x0 = Math.min(...cs.map((c) => c.x)), x1 = Math.max(...cs.map((c) => c.x + c.w));
      const z0 = Math.min(...cs.map((c) => c.z)), z1 = Math.max(...cs.map((c) => c.z + c.d));
      // el panel de remodelar tapa la parte de abajo: la casa se corre hacia arriba de la pantalla
      const alto = this.h > 0 ? Math.min(1, 420 / this.h) : 0.5;
      const corrimiento = (portrait ? (z1 - z0) * CELDA * 0.62 + 0.8 : (z1 - z0) * CELDA * 0.18 + 0.3) * (0.6 + alto * 0.6);
      focus = new THREE.Vector3(this.wx((x0 + x1) / 2), this.yPiso(this.vistaPiso), this.wz((z0 + z1) / 2) + corrimiento);
      const tam = Math.max((x1 - x0) * CELDA * (portrait ? 1.55 : 1), (z1 - z0) * CELDA * (portrait ? 1.05 : 1.25));
      d0 = tam * (portrait ? 1.55 : 1.3) + 2.2;
      ph = 1.22;
    } else {
      const r = this.player.rig;
      const mx = Math.max(0, ancho / 2 - (portrait ? 1.6 : 2.6)), mz = Math.max(0, fondo / 2 - 2.2);
      // en el teléfono (vertical) el centro va un poco al sur: el muro del fondo queda arriba y no sobra cielo
      const sur = portrait ? 1.0 : 0.3;
      focus = new THREE.Vector3(Math.max(-mx, Math.min(mx, r.x)), r.y, Math.min(fondo / 2, Math.max(-mz, Math.min(mz, r.z)) + sur));
      // al andar se ve la sala; al quedarse quieto, la cámara se acerca a la gente (motor/camara.ts)
      const c = this.camCerca.paso(dt, Math.hypot(this.player.vx, this.player.vz) > 0.25);
      d0 = (portrait ? entre(10, 7.2, c) : entre(8.4, 6.6, c)) * this.entrada.zoom * (this.opts.edificio ? 1.1 : this.estado.nivel === 0 ? 0.85 : 1);
      // un poco más desde arriba en los edificios: sus salas son más hondas
      ph = this.opts.edificio ? entre(1, 0.86, c) : entre(0.96, 0.82, c);
    }
    const k = 1 - Math.exp(-dt * 5);
    this.camTarget.lerp(focus, k);
    this.camDist += (d0 - this.camDist) * (1 - Math.exp(-dt * 4));
    this.camPh += (ph - this.camPh) * (1 - Math.exp(-dt * 4));
    const d = this.camDist;
    this.camera.position.set(this.camTarget.x, this.camTarget.y + Math.sin(this.camPh) * d, this.camTarget.z + Math.cos(this.camPh) * d);
    this.camera.lookAt(this.camTarget.x, this.camTarget.y + 0.4, this.camTarget.z);
  }

  private updateEtiquetas(dt: number) {
    const r = this.player.rig;
    const sig = this.siguienteId;
    const lejos = this.opts.edificio ? 6.5 : 3.2;
    for (const z of this.zonas) {
      const u = z.ring.mat.uniforms;
      const cerca = z.piso === this.piso ? Math.max(0, 1 - Math.hypot(r.x - z.x, r.z - z.z) / 4) : 0;
      const guia = this.zonaGuia();
      const esSig = guia ? z.id === guia : !!sig && (z.id === `est:${sig}` || (sig === "salir" && z.id === "salir"));
      u.uTime.value = this.time;
      u.uPulse.value += (Math.max(cerca, esSig ? 0.75 + 0.25 * Math.sin(this.time * 4) : 0.35) - u.uPulse.value) * Math.min(1, dt * 4);
      u.uOpacity.value = 0.5 + 0.45 * u.uPulse.value;
      const ver = !this.remodelando && z.piso === this.vistaPiso && (esSig || Math.hypot(r.x - z.x, r.z - z.z) < lejos);
      if (ver) this.overlay.place(z.etiqueta, new THREE.Vector3(z.x, this.yPiso(z.piso) + 0.9, z.z));
      else z.etiqueta.style.display = "none";
    }
    for (const pe of this.etiquetasPersonas) {
      if (Math.hypot(r.x - pe.rig.x, r.z - pe.rig.z) < 7) this.overlay.place(pe.el, new THREE.Vector3(pe.rig.x, pe.rig.y + SOBRE_LA_CABEZA, pe.rig.z));
      else pe.el.style.display = "none";
    }
  }

  // ================================================================ pantalla
  private aviso(texto: string, ms = 4200) {
    this.avisoTemporal = { texto, hasta: performance.now() + ms };
    this.pushHud();
  }

  /** Lo que se dice dentro de un edificio: la estación cercana, la puerta o el siguiente paso. */
  private avisoEdificio(): string {
    const r = this.player.rig;
    const salir = this.zonas[0];
    if (Math.hypot(r.x - salir.x, r.z - salir.z) < 1.4) return "Párate en el círculo de la puerta para salir a la ciudad";
    const tr = this.trabajando;
    if (tr) {
      const s = this.resto?.salas.find((x) => x.id === tr.sala);
      const t = s?.trabajos.find((x) => x.id === tr.trabajo);
      const pct = Math.min(100, Math.round(((performance.now() - tr.desde) / (tr.segundos * 1000)) * 100));
      return `${t?.icono ?? "🧱"} ${t?.nombre ?? "Trabajando"}… ${pct} % (quédate en el círculo)`;
    }
    if (this.esperandoTrabajo) return "Listo: guardando tu trabajo…";
    const guia = this.zonaGuia();
    if (guia) {
      const [, sala, trabajo] = guia.split(":");
      const s = this.resto!.salas.find((x) => x.id === sala)!;
      const t = s.trabajos.find((x) => x.id === trabajo)!;
      return `${s.icono} Restaura ${s.nombre.toLowerCase()}: ${t.icono} ${t.nombre} (el círculo azul que brilla). Párate en él unos segundos.`;
    }
    const sig = this.siguienteId;
    if (sig === "salir") return "Lo que sigue es afuera: sal a la ciudad y sigue la flecha del borde de la pantalla.";
    for (const s of this.estaciones) if (Math.hypot(r.x - this.wx(s.x), r.z - this.wz(s.z)) < 1.3) return `${s.icono} ${s.nombre}: ${s.ayuda}`;
    const s = sig ? this.estaciones.find((x) => x.id === sig) : null;
    if (s) return `Tu siguiente paso: ${s.icono} ${s.nombre} (el círculo que brilla). Tócalo abajo para ir.`;
    return "Toca el piso para caminar. Párate en un círculo para servir, o tócalo abajo para ir.";
  }

  private textoAviso(): string {
    if (this.avisoTemporal && performance.now() < this.avisoTemporal.hasta) return this.avisoTemporal.texto;
    if (this.remodelando) {
      if (this.sel >= 0) return "Toca el piso para moverlo, o usa «Girar» y «Guardar en el arcón».";
      return "Toca un mueble para moverlo, o saca uno del arcón (abajo).";
    }
    if (this.opts.edificio) return this.avisoEdificio();
    const r = this.player.rig;
    const salir = this.zonas[0];
    if (this.piso === 0 && Math.hypot(r.x - salir.x, r.z - salir.z) < 1.4) return "Párate en el círculo de la puerta para salir a la calle";
    if (!this.estado.esMia) return this.estado.yaBendije ? `Ya dejaste tu bendición en la casa de ${this.estado.dueno}.` : `Estás de visita en la casa de ${this.estado.dueno}: déjale una bendición.`;
    const ph = this.puntoPuertaHuerto();
    if (ph && Math.hypot(r.x - ph[0], r.z - ph[1]) < 1.3) return "🌾 Párate en el círculo verde para salir a tu huerto.";
    if (!this.items.length) return "Tu casa está vacía: compra muebles en el mercado y toca «Remodelar» para ponerlos.";
    return "Toca el piso para caminar. «Remodelar» para mover tus muebles. Al fondo está la puerta de tu huerto.";
  }

  private pushHud() {
    const r = this.player?.rig;
    let lugar = "";
    if (r) {
      const [cx, cz] = this.celda(r.x, r.z);
      const cu: Cuarto | null = cuartoEn(this.plano, cx, cz, this.piso);
      lugar = cu?.nombre ?? this.cuartoActual;
      this.cuartoActual = lugar;
    }
    const sel = this.sel >= 0 ? this.items[this.sel] : null;
    const mu = sel ? mueble(sel.m) : null;
    const e = this.opts.edificio;
    if (e) this.siguienteId = this.opts.siguiente?.() ?? null;
    const sig = this.siguienteId;
    const pisos = [...new Set(this.plano.cuartos.map((c) => c.piso))].sort() as (0 | 1)[];
    const hud: CasaHud = {
      dueno: this.estado.dueno,
      esMia: this.estado.esMia,
      nivel: this.estado.nivel,
      nombreNivel: this.estado.nombreNivel,
      letrero: this.estado.letrero,
      lugar,
      aviso: this.textoAviso(),
      remodelando: this.remodelando,
      seleccion: mu ? { m: mu.id, nombre: mu.nombre, icono: mu.icono } : null,
      colocados: this.items.length,
      max: this.plano.maxMuebles,
      disponibles: this.disponibles(),
      piso: this.remodelando ? this.vistaPiso : this.piso,
      pisos,
      cambios: this.cambios,
      bendiciones: this.estado.bendiciones,
      yaBendije: this.estado.yaBendije,
      uso: (() => {
        if (this.postura) return null;
        const u = this.usoCerca();
        const mu = u ? mueble(u.m) : null;
        if (!u || !mu) return null;
        return { m: u.m, nombre: mu.nombre, icono: mu.icono, uso: u.uso, hecho: u.uso !== "sentarse" && !!this.estado.usos?.[u.uso] };
      })(),
      postura: this.postura?.tipo ?? null,
      edificio: e
        ? {
            id: e.id,
            nombre: e.nombre,
            icono: e.icono,
            maestro: e.maestro,
            estaciones: this.estaciones.map((s) => ({ id: s.id, nombre: s.nombre, icono: s.icono, siguiente: s.id === sig })),
            siguiente: sig,
            resto: this.hudResto(),
          }
        : undefined,
    };
    gameStore.setCasa(hud);
  }

  /** Las salas de la restauración para la pantalla: cómo va cada una y sus círculos para ir. */
  private hudResto(): NonNullable<CasaHud["edificio"]>["resto"] {
    if (!this.resto) return undefined;
    const guia = this.zonaGuia();
    return this.resto.salas.map((s) => {
      const e = this.resto!.estado.get(s.id);
      const hechos = s.trabajos.reduce((a, t) => a + Math.min(t.veces, e?.progreso[t.id] ?? 0), 0);
      return {
        id: s.id,
        nombre: s.nombre,
        icono: s.icono,
        hecha: !!e?.hecha,
        abierta: !!e?.abierta,
        hechos,
        total: s.trabajos.reduce((a, t) => a + t.veces, 0),
        zonas: e?.hecha
          ? [{ id: `diar:${s.id}`, nombre: s.diario.nombre, icono: s.diario.icono, hecho: !!e.diarioHoy, guia: false }]
          : e?.abierta
            ? s.trabajos
                .filter((t) => (e.progreso[t.id] ?? 0) < t.veces)
                .map((t) => ({ id: `trab:${s.id}:${t.id}`, nombre: `${t.nombre} (${e.progreso[t.id] ?? 0}/${t.veces})`, icono: t.icono, hecho: false, guia: `trab:${s.id}:${t.id}` === guia }))
            : [],
      };
    });
  }

  // ================================================================ tamaño, pausa y cierre
  private resize() {
    // debajo del aula no se dibuja: toma el tamaño al volver
    if (!this.running) return;
    const r = this.container.getBoundingClientRect();
    this.w = Math.max(1, Math.round(r.width));
    this.h = Math.max(1, Math.round(r.height));
    this.renderer.setSize(this.w, this.h, false);
    this.vista?.setSize(this.w, this.h);
    this.camera.aspect = this.w / this.h;
    this.camera.fov = this.camera.aspect < 0.85 ? 52 : this.camera.aspect < 1.2 ? 46 : 42;
    this.camera.updateProjectionMatrix();
    this.overlay.resize(this.w, this.h);
  }

  setPaused(p: boolean) {
    this.paused = p;
  }

  /** Mientras otra escena ocupa toda la pantalla (el aula del edificio), este no se dibuja ni se mueve. */
  dormir(on: boolean) {
    const canvas = this.renderer.domElement;
    if (on) {
      if (!this.running) return;
      this.running = false;
      cancelAnimationFrame(this.raf);
      canvas.style.visibility = "hidden";
      this.overlay.layer.style.display = "none";
      this.renderer.setSize(1, 1, false);
      this.vista?.setSize(1, 1);
      soltarCopias(this.renderer, [pinturasMateriales.uPinturas.value]);
    } else {
      // (si ya se salió del edificio, el lienzo no está: no se vuelve a encender)
      if (this.running || !canvas.isConnected) return;
      canvas.style.visibility = "";
      this.overlay.layer.style.display = "";
      this.running = true;
      this.resize();
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  private onVisibility = () => {
    if (!document.hidden) this.last = performance.now();
  };

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    const canvas = this.renderer.domElement;
    this.polvo?.dispose();
    apagarFuegos();
    this.entrada.destruir();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.resizeObs.disconnect();
    for (const z of this.zonas) {
      z.ring.dispose();
      this.overlay.remove(z.etiqueta);
    }
    for (const pe of this.etiquetasPersonas) this.overlay.remove(pe.el);
    this.marca.dispose();
    for (const s of this.siervos) this.crowd.remove(s.handle);
    this.personasResto = [];
    this.trabajando = null;
    this.player.fig.dispose();
    this.crowd.dispose();
    this.sombras.dispose();
    for (const l of this.llamas) l.glow.material.dispose();
    this.rayosMat.dispose();
    if (this.rolloEnMano) disposeGroup(this.rolloEnMano);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
    });
    this.overlay.dispose();
    gameStore.setCasa(null);
    this.vista?.dispose();
    cerrarDibujante(this.renderer);
    canvas.remove();
  }
}
