/**
 * «Rumbo a la tierra prometida» en 3D: nueve campos de minigolf, uno por cada parada del pueblo, cada cual con su luz. El césped, los
 * bordillos y el agua salen de los mismos contornos con que se juega (shared/arcade/canaan.ts): si algo se mueve en las reglas, se
 * mueve aquí. Las piezas del campo están en campo3d.ts; lo que cambia de una parada a otra, en `LUGARES`.
 */
import {
  AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  MeshStandardMaterial, PlaneGeometry, PointLight, Quaternion, RingGeometry, SRGBColorSpace, Shape, SphereGeometry, Sprite, SpriteMaterial, TextureLoader, TorusGeometry, Vector2, Vector3, Vector4, type Material, type Texture,
} from "three";
import { azarConSemilla } from "@shared/mesa";
import { CUADROS, type Suceso } from "@shared/arcade/base";
import { BOLA, COPA, altura, camino, corre, dentro, golpeDe, ladosDe, mueveA, rueda, saleA, terreno, type EstadoCanaan, type P, type Terreno } from "@shared/arcade/canaan";
import { mezcla, type Aire, type Escena, type Mirada, type Orillas } from "@/games/mesa3d/escena";
import { cargaFiguras } from "@/games/mesa3d/figuras";
import { junta, losa, marco, mueve, pinta, reparte, torno } from "@/games/mesa3d/geometria";
import type { Mesa3D } from "@/games/mesa3d/Lienzo";
import { Materiales, redondel } from "@/games/mesa3d/materiales";
import type { Bucle } from "./bucle";
import { Bandera, Flecha, Fotos, Plantas, agua, aleja, bordillo, canto, farol, franja, fuego, hoyuelos, mancha, redondo, seBorra, type Agua, type Sembrada } from "./campo3d";
import { Cascajo, Estelas, Luces, aroDeLuz } from "./efectos";

export const AIRE_CANAAN: Aire = { pared: "#8d8373", piso: "#5b4d3a", ventana: "#fff3dc", cielo: "#cfdbe4", sol: "#ffffff", hojas: false };
/** Qué tan abajo queda el suelo de afuera, y cuánto hay que arrastrar para dar el golpe más fuerte. */
const SUELO = -0.6, TIRO = 4.6;
export const COLORES = ["#ffffff", "#ff6a4d", "#58a8ff", "#ffc23d"];
const M = new Matrix4(), Q = new Quaternion(), V = new Vector3(), W = new Vector3(), Y = new Vector3(0, 1, 0), C = new Color();
const ACCION = "/arte-juegos/v1/accion/";
/** La llegada: en segundos desde la última copa, cuándo baja la cámara a mirar la tierra, cuándo sale el letrero y cuándo el resultado. */
const LLEGA = { mira: 0.15, letrero: 1.1, ya: 4.3 };

type Lugar = {
  suelo: "adobe" | "arena" | "hierba" | "pedrego"; tinte: string; piedra: ["travertino" | "caliza" | "pizarra", string]; cesped: string;
  /** La luz: el sol (color, fuerza y de dónde viene), cuánto alumbra lo demás, el color del cielo y con qué se tiñe el paisaje pintado. */
  sol: [string, number, [number, number, number]]; claro: number; cielo: [string, number]; fondo: string;
  /** Lo que se siembra solo alrededor: planta, cuántas y de qué alto a qué alto. */
  siembra: [string, number, number, number][];
  piedras: number;
  frutas: string[];
};
const LUGARES: Lugar[] = [
  // Ramesés, la noche que salieron
  { suelo: "adobe", tinte: "#cdb79c", piedra: ["caliza", "#e6d2b0"], cesped: "#a9c4b4", sol: ["#8fa8ff", 1.7, [-12, 26, 9]], claro: 0.22, cielo: ["#5b74c9", 0.8], fondo: "#3a4c8f", siembra: [["palma", 5, 2.4, 3.3], ["seca", 7, 0.6, 1]], piedras: 20, frutas: ["re-pan"] },
  // el mar abierto, a la vigilia de la mañana (Éxodo 14:24)
  { suelo: "arena", tinte: "#b3a186", piedra: ["travertino", "#ecdcbc"], cesped: "#c9dfc2", sol: ["#ffd09c", 2.7, [15, 18, -5]], claro: 0.44, cielo: ["#8fb4f0", 1], fondo: "#8fabd6", siembra: [], piedras: 30, frutas: ["re-pan"] },
  // Mara
  { suelo: "pedrego", tinte: "#f2cda8", piedra: ["caliza", "#f0dcb8"], cesped: "#e8efb8", sol: ["#fff0d4", 4, [-10, 28, 7]], claro: 0.66, cielo: ["#d4e2ee", 0.6], fondo: "#ffffff", siembra: [["seca", 12, 0.6, 1.1], ["retama", 8, 0.7, 1.2], ["acacia", 2, 2.2, 2.9]], piedras: 34, frutas: ["fr-datil"] },
  // Elim
  { suelo: "hierba", tinte: "#cfd9a4", piedra: ["travertino", "#fff0d2"], cesped: "#f2f7c8", sol: ["#ffe6b8", 3.9, [-12, 24, 9]], claro: 0.72, cielo: ["#cfeaf2", 0.7], fondo: "#fff6e4", siembra: [["palma", 8, 2.5, 3.6], ["juncos", 9, 0.8, 1.2], ["granado", 3, 1.1, 1.5], ["lavanda", 6, 0.6, 0.9]], piedras: 14, frutas: ["fr-datil"] },
  // el desierto de Sin, con el rocío de la mañana
  { suelo: "arena", tinte: "#ffe6bd", piedra: ["caliza", "#f7e6c6"], cesped: "#eef2bc", sol: ["#ffdfb0", 3.8, [-14, 20, 3]], claro: 0.7, cielo: ["#dbe6f4", 0.7], fondo: "#fff1dc", siembra: [["seca", 10, 0.5, 0.9], ["retama", 7, 0.6, 1]], piedras: 26, frutas: ["mana"] },
  // Horeb
  { suelo: "pedrego", tinte: "#eebf96", piedra: ["travertino", "#f3dfbd"], cesped: "#e4efb6", sol: ["#ffefd2", 4, [-9, 28, 9]], claro: 0.66, cielo: ["#cfe0f0", 0.6], fondo: "#ffffff", siembra: [["acacia", 3, 2, 2.8], ["retama", 9, 0.6, 1.1], ["seca", 8, 0.5, 0.9]], piedras: 40, frutas: ["mana"] },
  // Sinaí, con la nube encima
  { suelo: "pedrego", tinte: "#a68b7d", piedra: ["pizarra", "#c3c0c4"], cesped: "#c4d8ae", sol: ["#dbe3ff", 2.7, [-8, 28, 8]], claro: 0.5, cielo: ["#9fb0d8", 0.8], fondo: "#8088a8", siembra: [["seca", 10, 0.5, 1], ["retama", 5, 0.6, 1]], piedras: 46, frutas: ["mana"] },
  // Escol
  { suelo: "hierba", tinte: "#e6e2a4", piedra: ["travertino", "#fff2d6"], cesped: "#fbfbcc", sol: ["#ffedc4", 4.1, [-12, 25, 8]], claro: 0.76, cielo: ["#d6ecf6", 0.7], fondo: "#fff8ea", siembra: [["vid", 9, 1.2, 1.7], ["granado", 4, 1.2, 1.6], ["higuera", 3, 1.7, 2.3], ["trigo", 9, 0.7, 1], ["olivo", 2, 2, 2.6]], piedras: 10, frutas: ["fr-uva", "fr-granada", "fr-higo"] },
  // el Jordán, con el sol que cae sobre la tierra prometida
  { suelo: "hierba", tinte: "#d8cf96", piedra: ["travertino", "#ffe9c4"], cesped: "#f4f0ba", sol: ["#ffc583", 4.1, [-17, 19, -3]], claro: 0.66, cielo: ["#c4d2f0", 0.7], fondo: "#ffdcb4", siembra: [["anemonas", 10, 0.5, 0.8], ["olivo", 4, 2, 2.7], ["juncos", 8, 0.8, 1.2], ["palma", 3, 2.6, 3.4], ["trigo", 5, 0.7, 1]], piedras: 14, frutas: ["fr-miel", "fr-higo", "fr-granada"] },
];

/** Hacia dónde queda un punto desde otro, para acostar algo a lo largo. */
const giraA = (x0: number, z0: number, x1: number, z1: number) => Math.atan2(x1 - x0, z1 - z0);
/** Una cinta entre dos líneas (cada punto: x, y, z), con su foto a lo largo; `k` oscurece y `a` deja ver lo de atrás. */
function cinta(filas: [number, number, number][][], { largo = 1, k = null as null | ((i: number, j: number) => [number, number]) } = {}): BufferGeometry {
  const pos: number[] = [], uv: number[] = [], col: number[] = [], ix: number[] = [], n = filas[0].length;
  let va = 0;
  filas.forEach((f, i) => {
    if (i) va += Math.hypot(f[0][0] - filas[i - 1][0][0], f[0][2] - filas[i - 1][0][2]);
    f.forEach((p, j) => {
      pos.push(...p);
      uv.push(va / largo, j / (n - 1));
      const [c, a] = k ? k(i, j) : [1, 1];
      col.push(c, c, c, a);
    });
    if (i) for (let j = 0; j < n - 1; j++) { const a = (i - 1) * n + j, b = i * n + j; ix.push(a, b, b + 1, a, b + 1, a + 1); }
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  if (k) g.setAttribute("color", new BufferAttribute(new Float32Array(col), 4));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
/** El maná: «una cosa menuda, redonda» (Éxodo 16:14), un puñado sobre una hoja. */
function mana(): Texture {
  const c = document.createElement("canvas"), az = azarConSemilla(16);
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  x.fillStyle = "#5f8a3c";
  x.beginPath();
  x.ellipse(64, 88, 54, 26, 0, 0, 7);
  x.fill();
  for (let i = 0; i < 46; i++) {
    const k = i / 46, a = az() * 6.28, r = Math.sqrt(az()) * (1 - k * 0.72), px = 64 + Math.cos(a) * r * 44, py = 88 - k * 44 + Math.sin(a) * r * 14, g = x.createRadialGradient(px - 3, py - 4, 1, px, py, 11);
    g.addColorStop(0, "#fffdf4");
    g.addColorStop(0.7, "#efe2c0");
    g.addColorStop(1, "#b99f6c");
    x.fillStyle = g;
    x.beginPath();
    x.arc(px, py, 9.5, 0, 7);
    x.fill();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export type Avisos = { suceso: (s: Suceso, x: number, y: number) => void; cuadro: () => void };

export class Canaan3D implements Mesa3D {
  private mat = new Materiales();
  private fotos = new Fotos();
  private lector = new TextureLoader();
  private figuras = new Map<string, BufferGeometry>();
  /** Lo que dura toda la partida, y lo que se suelta al cambiar de parada. */
  private propios: { dispose(): void }[] = [];
  private delSitio: { dispose(): void }[] = [];
  private sitio = new Group();
  private cual = -1;
  private t!: Terreno;
  private plantas: Plantas | null = null;
  private aguas: Agua[] = [];
  private rio: { malla: Mesh; m: Agua; corre: P; y: number; hay: number }[] = [];
  private brillan: { m: { opacity: number }; de: number; v: number }[] = [];
  private moviles: { g: Group; k: number }[] = [];
  private brincan = new Map<string, { o: Group | Mesh; y: number; t: number }[]>();
  private provisiones: { s: Sprite; y: number; ida: number }[] = [];
  private imagenes = new Map<string, Texture>();
  private bandera = new Bandera(1.75, "#c3301c");
  private bola!: Mesh<SphereGeometry, MeshPhysicalMaterial>;
  private aro!: Mesh<RingGeometry, MeshBasicMaterial>;
  private flecha: Flecha;
  private estelas: Estelas;
  private polvo: Luces;
  private cascajo: Cascajo;
  private otra: DirectionalLight;
  private lejos = { value: new Vector4(0, -1, 10.5, 15) };
  private blanco = redondel("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  private luces: PointLight[] = [];
  private nube: MeshBasicMaterial | null = null;
  /** Las llamas: siempre dan la cara a quien juega. */
  private llamas: { malla: Mesh; m: ReturnType<typeof fuego> }[] = [];
  private relampago = 0;
  private ondas: Luces;
  /** Qué tan rápido va la partida: la bola que va a entrar se ve despacio. */
  private ritmo = 1;
  /** La cámara está junto a la copa. */
  private cerca = false;
  /** La llegada a la tierra prometida: los segundos que lleva (-1: no ha empezado). */
  private llega = -1;
  private salto = false;
  private sombras = 0;
  private reloj = 0;
  private o: Orillas = { arriba: 90, abajo: 90, lados: 5 };
  private encuadrada = 0;
  private viva = true;
  /** El dedo que apunta: dónde empezó. */
  private yo: { id: number; x: number; z: number } | null = null;
  /** Hacia dónde y con qué fuerza saldría ahora (null: nadie apunta). */
  apunta: { rumbo: number; fuerza: number } | null = null;
  private golpe = 0;

  constructor(private e: Escena, private b: Bucle<EstadoCanaan>, private avisa: Avisos) {
    e.mundo.add(this.sitio, this.bandera.g);
    e.camara.far = 160;
    e.sol.angle = 0.52;
    e.sol.shadow.camera.near = 12;
    e.sol.shadow.camera.far = 60;
    this.otra = e.scene.children.find((x) => (x as DirectionalLight).isDirectionalLight) as DirectionalLight;
    this.flecha = new Flecha(e.mundo);
    this.estelas = new Estelas(e.mundo, 1, 22, 0.16);
    this.polvo = new Luces(e.mundo, 120, this.blanco);
    this.ondas = new Luces(e.mundo, 10, aroDeLuz());
    this.cascajo = new Cascajo(e.mundo, 60, -0.1);
    const piel = hoyuelos();
    this.bola = new Mesh(new SphereGeometry(BOLA, 40, 28), new MeshPhysicalMaterial({ color: "#fff", roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2, bumpMap: piel, bumpScale: 1.6 }));
    this.bola.castShadow = true;
    this.aro = new Mesh(new RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: "#ffe6a8", transparent: true, depthWrite: false, toneMapped: false }));
    this.aro.renderOrder = 5;
    e.mundo.add(this.bola, this.aro);
    this.propios.push(piel, this.bola.material, this.aro.material);
    for (let i = 0; i < 4; i++) {
      const l = new PointLight("#ffb45e", 0, 6.5, 1.6);
      this.luces.push(l);
      e.mundo.add(l);
    }
    e.alPaso = (dt) => this.pasa(dt);
    if (import.meta.env.DEV) Object.assign(window, { __ac: { m: this, b } });
  }
  /** Las figuras llegan primero; con ellas se arma la primera parada, y ya se piden las fotos de la que sigue. */
  listas = async () => {
    this.figuras = await cargaFiguras(`${ACCION}canaan`);
    if (!this.viva) return;
    this.monta(this.b.e.hoyos[this.b.e.k]);
    await Promise.all([this.mat.listas(), this.fotos.listas(), ...[...this.imagenes.values()].map((x) => x.userData.lista as Promise<void>)]);
    this.plantas?.otraVez();
    this.sombras = 4;
  };

  // ---------------------------------------------------------------- ayudantes
  private pon(g: BufferGeometry, m: Material, { en = this.sitio as Group, sombra = true, recibe = true, orden = 0 } = {}) {
    const x = new Mesh(g, m);
    x.castShadow = sombra;
    x.receiveShadow = recibe;
    x.renderOrder = orden;
    en.add(x);
    return x;
  }
  private suyo<T extends { dispose(): void }>(x: T): T {
    this.delSitio.push(x);
    return x;
  }
  private basico(p: ConstructorParameters<typeof MeshBasicMaterial>[0]) {
    return this.suyo(new MeshBasicMaterial(p));
  }
  private piedra = (tinte = LUGARES[this.cual].piedra[1]) => this.mat.de(LUGARES[this.cual].piedra[0], { tinte, pulido: 0.24, relieve: 1, sombras: true });
  private alto = (x: number, z: number) => altura(this.t.h, x, z);
  private imagen(n: string): Texture {
    let x = this.imagenes.get(n);
    if (!x) {
      if (n === "mana") (x = mana()), (x.userData = { lista: Promise.resolve() });
      else {
        let ya = () => {};
        const lista = new Promise<void>((si) => (ya = si));
        x = this.lector.load(`${ACCION}${n}.webp`, () => ya(), undefined, () => ya());
        x.colorSpace = SRGBColorSpace;
        x.userData = { lista };
      }
      this.imagenes.set(n, x);
      this.propios.push(x);
    }
    return x;
  }
  /** Una figura tallada, del `alto` que se pida, mirando hacia `giro`. */
  private figura(n: string, x: number, y: number, z: number, alto: number, giro: number, m: Material, en: Group = this.sitio) {
    const g = this.figuras.get(n)!, g0 = new Group(), o = this.pon(g, m, { en: g0 });
    if (!g.boundingBox) g.computeBoundingBox();
    const c = g.boundingBox!;
    o.position.set(-(c.min.x + c.max.x) / 2, -c.min.y, -(c.min.z + c.max.z) / 2);
    g0.scale.setScalar(alto / (c.max.y - c.min.y));
    g0.position.set(x, y, z);
    g0.rotation.y = giro;
    en.add(g0);
    return g0;
  }
  private tallada = (tinte: string, pulido = 0.3) => this.mat.liso(tinte, { pulido, sombras: true });

  // ---------------------------------------------------------------- una parada
  private monta(i: number) {
    if (this.cual === i) return this.siguiente();
    this.desmonta();
    this.cual = i;
    const L = LUGARES[i], t = (this.t = terreno(i)), h = t.h, e = this.e;
    // la luz
    const [sol, fuerza, de] = L.sol, k = 36 / Math.hypot(...de);
    e.sol.color.set(sol);
    e.sol.intensity = fuerza;
    e.sol.position.set(de[0] * k, de[1] * k, de[2] * k);
    e.scene.environmentIntensity = L.claro;
    this.otra.color.set(L.cielo[0]);
    this.otra.intensity = L.cielo[1];
    e.lienzo.parentElement?.style.setProperty("--tinte", L.fondo);
    this.luces.forEach((l) => ((l.intensity = 0), (l.distance = 6.5)));
    // primero lo propio del lugar, para que nada se siembre encima
    this.ocupa = i === 5 ? [[-9, -1.2, 13, 2.6]] : i === 8 ? [[-30, -1.6, 30, 2.8]] : [];
    this.elCampo(L);
    this.losPostes();
    const s: Sembrada[] = [this.rameses, this.mar, this.mara, this.elim, this.sin, this.horeb, this.sinai, this.escol, this.jordan][i].call(this);
    for (const q of s) this.ocupa.push([q.x - q.alto * 0.4, q.z - 0.4, q.x + q.alto * 0.4, q.z + 0.4]);
    this.elSuelo(L);
    s.push(...this.siembraSuelta(L));
    for (const p of h.postes ?? []) if (p.de === "palma") s.push({ n: "palma", x: p.x, z: p.z, y: 0, alto: 1.8, espejo: p.x > 0 });
    this.plantas = s.length ? new Plantas(this.sitio, this.fotos, s, e.quieto) : null;
    // la bandera y lo que se recoge
    this.bandera.g.position.set(h.copa[0], this.alto(...h.copa) - 0.2, h.copa[1]);
    this.provisiones = h.provisiones.map(([x, z], n) => {
      const sp = new Sprite(this.suyo(new SpriteMaterial({ map: this.imagen(L.frutas[n % L.frutas.length]), alphaTest: 0.02 }))), y = this.alto(x, z);
      if (!i) sp.material.color.setScalar(0.86);
      sp.scale.setScalar(0.6);
      sp.position.set(x, y + 0.34, z);
      const som = this.pon(new PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2), this.basico({ map: this.blanco, color: "#000", transparent: true, opacity: 0.36, depthWrite: false }), { sombra: false, recibe: false, orden: 2 });
      som.position.set(x + 0.05, y + 0.012, z + 0.03);
      sp.userData = { som };
      this.sitio.add(sp);
      return { s: sp, y: y + 0.34, ida: 0 };
    });
    this.siguiente();
    this.encuadra(this.o, this.encuadrada ? 950 : 0, true);
    void this.fotos.listas().then(() => (this.plantas?.otraVez(), (this.sombras = 3)));
    // lo de la parada que sigue se va bajando mientras tanto
    const s2 = this.b.e.hoyos[this.b.e.k + 1];
    if (s2 !== undefined) setTimeout(() => {
      if (!this.viva) return;
      const l = LUGARES[s2];
      this.fotos.pide(`t-${l.suelo}`);
      l.siembra.forEach(([n]) => this.fotos.pide(`p-${n}`));
      l.frutas.forEach((n) => this.imagen(n));
    }, 2500);
  }
  /** Le toca a otro, o empieza el hoyo: todo vuelve a su lugar. */
  private siguiente() {
    this.apunta = null;
    this.yo = null;
    this.bola.material.color.set(COLORES[this.b.e.gente > 1 ? this.b.e.turno : 0]);
    this.provisiones.forEach((p) => ((p.ida = 0), (p.s.visible = p.s.userData.som.visible = true), p.s.scale.setScalar(0.6), (p.s.material.opacity = 1)));
    this.sombras = 3;
  }
  private desmonta() {
    this.plantas?.suelta();
    this.plantas = null;
    const tallas = new Set(this.figuras.values());
    this.sitio.traverse((o) => { const g = (o as Mesh).geometry; if (g && !tallas.has(g) && !(o as Sprite).isSprite) g.dispose(); if ((o as InstancedMesh).isInstancedMesh) (o as InstancedMesh).dispose(); });
    this.sitio.clear();
    this.delSitio.splice(0).forEach((x) => x.dispose());
    this.aguas = [];
    this.rio = [];
    this.brillan = [];
    this.moviles = [];
    this.brincan.clear();
    this.llamas = [];
    this.nube = null;
  }

  /** El suelo de afuera, que se borra a lo lejos para que siga el paisaje pintado, y sus piedras sueltas. */
  private elSuelo(L: Lugar) {
    const map = this.fotos.pide(`t-${L.suelo}`), crudo = this.suyo(new MeshStandardMaterial({ map, color: L.tinte, roughness: 1, bumpMap: map, bumpScale: 1.4 })), color = L.suelo === "hierba" ? "0.55" : "0.9";
    crudo.onBeforeCompile = (s) => void (s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `
        vec3 suelo = texture2D(map, vMapUv).rgb * 0.6 + texture2D(map, vMapUv.yx * 0.37 + 0.21).rgb * 0.4;
        diffuseColor.rgb *= mix(vec3(dot(suelo, vec3(0.3, 0.6, 0.1))), suelo, ${color}) * 1.08;`));
    crudo.customProgramCacheKey = () => `suelo${color}`;
    const m = seBorra(crudo, this.lejos);
    const g = new PlaneGeometry(64, 52, 1, 1).rotateX(-Math.PI / 2), uv = g.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 14.2, uv.getY(i) * 11.5);
    this.pon(g, m, { sombra: false, orden: -2 }).position.y = SUELO;
    if (!L.piedras) return;
    const az = azarConSemilla(90 + this.cual), roca = new InstancedMesh(this.figuras.get("penasco")!, this.tallada(this.cual === 6 ? "#8d8084" : "#cbb294", 0.12), L.piedras), fuera = aleja(this.t.borde, 0.75);
    let n = 0;
    for (let k = 0; k < L.piedras * 6 && n < L.piedras; k++) {
      const x = (az() - 0.5) * 19, z = (az() - 0.5) * 24 - 1, r = 0.1 + az() * az() * 0.42;
      if (dentro(fuera, x, z) || this.pisa(x, z)) continue;
      roca.setMatrixAt(n, M.compose(V.set(x, SUELO - r * 0.12, z), Q.setFromAxisAngle(Y, az() * 6.3), W.setScalar(r)));
      roca.setColorAt(n++, C.setScalar(0.72 + az() * 0.45));
    }
    roca.count = n;
    roca.castShadow = roca.receiveShadow = true;
    this.sitio.add(roca);
  }
  /** ¿Cae sobre algo que ya está puesto (agua, casas, la peña)? */
  private ocupa: [number, number, number, number][] = [];
  private pisa = (x: number, z: number) => this.ocupa.some(([a, b, c, d]) => x > a && x < c && z > b && z < d);

  private elCampo(L: Lugar) {
    const t = this.t, h = t.h, alto = this.alto, cruza = t.agua.find((a) => a.p.some(([x]) => Math.abs(x) > 4.7)), charcas = t.agua.filter((a) => a !== cruza);
    const loma = h.lomas?.[0], huecos = [loma ? redondo(loma.x, loma.z, loma.r, 48) : redondo(h.copa[0], h.copa[1], COPA, 30), ...t.islas.map((x) => x.p), ...charcas.map((x) => x.p), ...(h.charcos ?? []).map((c) => redondo(c.x, c.z, c.r)), ...t.arena];
    // el césped, en los pedazos que hagan falta
    const zs = cruza ? [cruza.p.reduce((s, q) => Math.min(s, q[1]), 99), cruza.p.reduce((s, q) => Math.max(s, q[1]), -99)] : [], cortes = h.perfil ? [...h.perfil.map((q) => q[0])].sort((a, b) => a - b) : [];
    const partes = cruza ? [franja(t.borde, -99, zs[0]), franja(t.borde, zs[1], 99)] : cortes.length ? [-99, ...cortes].map((z, i) => franja(t.borde, z, cortes[i] ?? 99)) : [t.borde];
    const pasto = this.elPasto(L.cesped);
    for (const p of partes) this.pon(mancha(p, huecos.filter((q) => dentro(p, q.reduce((s, a) => s + a[0], 0) / q.length, q.reduce((s, a) => s + a[1], 0) / q.length)), alto), pasto, { sombra: !!h.perfil });
    if (loma) {
      const n = 48, filas = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: 15 }, (_, j) => { const a = ((i % n) / n) * Math.PI * 2, r = COPA + ((loma.r - COPA) * j) / 14, x = loma.x + Math.cos(a) * r, z = loma.z + Math.sin(a) * r; return [x, j === 14 ? 0 : alto(x, z), z] as [number, number, number]; }));
      this.pon(cinta(filas), pasto, { sombra: false });
    }
    // una sombra suave al pie del bordillo
    const orla = this.basico({ color: "#0d1405", transparent: true, vertexColors: true, depthWrite: false });
    for (const [p, d] of [[t.borde, -0.42], ...t.islas.map((x) => [x.p, 0.36])] as [P[], number][]) {
      const otro = aleja(p, d), uno = aleja(p, 0), n = uno.length, sobre = (q: P) => cruza && q[1] > zs[0] - 0.02 && q[1] < zs[1] + 0.02;
      const filas = Array.from({ length: n + 1 }, (_, i) => [uno[i % n], otro[i % n]].map((q) => [q[0], alto(q[0], q[1]) + 0.008, q[1]] as [number, number, number]));
      this.pon(cinta(filas, { k: (i, j) => [1, j || sobre(uno[i % n]) ? 0 : 0.42] }), orla, { sombra: false, recibe: false, orden: 1 });
    }
    // el bordillo, piedra por piedra; sobre el río, no hay
    const piedra = this.piedra(), salta = cruza ? (_: number, z: number) => z > zs[0] + 0.12 && z < zs[1] - 0.12 : null;
    this.pon(bordillo(t.borde, alto, { fondo: SUELO - 0.08, semilla: 11 + this.cual, salta }), piedra);
    for (const x of t.islas) {
      this.pon(bordillo(x.p, () => 0, { hacia: -1, ancho: 0.15, sube: 0.34, hondo: 0.05, largo: 0.8, semilla: 5 }), piedra);
      this.pon(mancha(aleja(x.p, -0.1), [], () => 0.24, 2), this.suyo(new MeshStandardMaterial({ map: this.fotos.pide("t-pedrego"), color: "#8a6448", roughness: 1 })), { sombra: false });
    }
    // el agua: lagunas y fuentes
    for (const a of charcas) {
      const m = this.laguna(a.p, -0.3, { claro: "#6fb1ab", hondo: "#123f42" });
      m.userData.t.value = 3;
      this.pon(bordillo(a.p, () => 0, { hacia: 1, ancho: 0.24, sube: 0.055, hondo: 0.5, largo: 0.72, semilla: 21, salta: (x, z) => h.puente !== undefined && cercaDe(x, z, h.puente) < h.puente.ancho / 2 + 0.34 }), piedra);
    }
    for (const c of h.charcos ?? []) {
      const p = redondo(c.x, c.z, c.r);
      this.laguna(p, -0.13, this.cual === 1 ? { claro: "#8fd6d8", hondo: "#1d6d7d" } : { claro: "#8fdcd9", hondo: "#1a6c7c" });
      this.pon(bordillo(p, () => 0, { hacia: 1, ancho: 0.15, sube: 0.05, hondo: 0.26, largo: 0.34, semilla: Math.round(c.x * 9 + c.z * 31), junta: 0.01 }), piedra);
    }
    // la arena, un poco hundida
    if (t.arena.length) {
      const map = this.fotos.pide("t-arena"), m = this.suyo(new MeshStandardMaterial({ map, color: "#fff2d2", roughness: 1, bumpMap: map, bumpScale: 1.6 }));
      for (const p of t.arena) {
        this.pon(mancha(p, [], () => -0.05, 2.2), m, { sombra: false });
        const adentro = aleja(p, -0.24), afuera = aleja(p, 0), n = afuera.length;
        this.pon(cinta(Array.from({ length: n + 1 }, (_, i) => [[afuera[i % n][0], 0, afuera[i % n][1]], [adentro[i % n][0], -0.046, adentro[i % n][1]]] as [number, number, number][])), m, { sombra: false });
      }
    }
    // la copa: el hueco (siempre por encima del suelo de afuera, que en la hondonada del Jordán se asomaba), su aro y el resplandor
    const [cx, cz] = h.copa, cy = alto(cx, cz), base = loma ? alto(cx + COPA, cz) : cy;
    this.pon(mueve(new CylinderGeometry(COPA, COPA, 0.5, 30, 1, true), cx, base - 0.25, cz), this.basico({ color: "#15100b", side: BackSide }), { sombra: false, recibe: false });
    this.pon(mueve(new CylinderGeometry(COPA, COPA, 0.02, 30), cx, Math.max(base - 0.46, SUELO + 0.03), cz), this.basico({ color: "#080604" }), { sombra: false, recibe: false });
    this.pon(mueve(new RingGeometry(COPA - 0.012, COPA + 0.05, 40).rotateX(-Math.PI / 2), cx, base + 0.012, cz), this.basico({ color: this.cual ? "#fff6e2" : "#cfd6f2", toneMapped: false }), { sombra: false, recibe: false, orden: 2 });
    const luz = this.basico({ map: this.blanco, color: "#ffe39a", transparent: true, opacity: 0.4, blending: AdditiveBlending, depthWrite: false });
    this.pon(mueve(new PlaneGeometry(1.9, 1.9).rotateX(-Math.PI / 2), cx, cy + 0.03, cz), luz, { sombra: false, recibe: false, orden: 3 });
    this.brillan.push({ m: luz, de: 0.34, v: 2.2 });
    // de dónde se sale
    const [sx, sz] = h.sale;
    this.pon(mueve(new RingGeometry(0.4, 0.455, 44).rotateX(-Math.PI / 2), sx, 0.012, sz), this.basico({ color: "#fff3d2", transparent: true, opacity: 0.75 }), { sombra: false, recibe: false, orden: 2 });
  }
  private elPasto(tinte: string): MeshStandardMaterial {
    const map = this.fotos.pide("t-cesped"), m = this.suyo(new MeshStandardMaterial({ map, color: tinte, roughness: 1, envMapIntensity: 0.7 }));
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vDonde;").replace("#include <project_vertex>", "#include <project_vertex>\nvDonde = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      // dos tamaños de la misma foto, para que no se note que se repite, y las franjas del corte
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vDonde;").replace("#include <map_fragment>", `
        vec3 chico = texture2D(map, vDonde.xz * 0.46).rgb, grande = texture2D(map, vDonde.zx * 0.171 + 0.37).rgb;
        float corte = smoothstep(-0.12, 0.12, sin((vDonde.z + vDonde.x * 0.18) * 2.6));
        vec3 hoja = pow(chico * 0.62 + grande * 0.38, vec3(0.86));
        hoja = mix(vec3(dot(hoja, vec3(0.3, 0.6, 0.1))), hoja, 0.72) * vec3(1.16, 1.02, 0.86);
        diffuseColor.rgb *= hoja * mix(1.1, 1.36, corte);`);
    };
    m.customProgramCacheKey = () => "pasto";
    return m;
  }
  private laguna(p: readonly P[], y: number, c: { claro: string; hondo: string; va?: number[]; espuma?: number }): Agua {
    const m = this.suyo(agua({ ...c, crece: 0.42, opaca: 0.93 }));
    this.pon(mancha(p, [], () => y), m, { sombra: false, orden: 1 });
    this.aguas.push(m);
    return m;
  }
  private losPostes() {
    const h = this.t.h;
    for (const [i, p] of (h.postes ?? []).entries()) {
      const y = this.alto(p.x, p.z);
      let o: Group | Mesh | null = null;
      if (p.de === "cantaro") {
        o = this.pon(torno([[0, 0], [0.2, 0], [0.24, 0.05], [0.37, 0.3], [0.38, 0.44], [0.3, 0.64], [0.16, 0.78], [0.14, 0.88], [0.2, 0.96], [0.2, 1], [0.15, 1], [0.1, 0.86], [0, 0.8]], 40), this.mat.liso(["#b8683f", "#a95a38", "#c07a4c"][i % 3], { pulido: 0.3 }));
        o.scale.setScalar(p.r / 0.38);
      } else if (p.de === "rueda") o = this.rueda(p.r);
      else if (p.de === "oveja") o = this.figura("oveja", p.x, y, p.z, 0.92, i ? 1.1 : -2, this.tallada("#f6ead6", 0.2));
      else if (p.de === "roca") o = this.figura("penasco", p.x, y - 0.06, p.z, p.r * 1.5, i * 1.9, this.tallada(this.cual === 6 ? "#94888c" : "#c9a184", 0.14));
      else if (p.de === "piedra") {
        o = this.pon(pinta(canto(60 + i, p.r * 1.12, 0.62), ["#d8cbb4", "#bfae94", "#e4dac6"][i % 3]), this.tallada("#ffffff", 0.2));
        o.position.set(p.x, y - 0.03, p.z);
        o.rotation.y = i * 2.4;
      }
      else if (p.de === "cesta") o = this.cesta(p.r, i);
      else this.pon(mueve(bordillo(redondo(0, 0, p.r - 0.16, 18), () => 0, { ancho: 0.16, sube: 0.16, hondo: 0, fondo: -0.02, largo: 0.3, semilla: i + 3 }), p.x, y, p.z), this.piedra());
      if (!o) continue;
      if (p.de === "cantaro" || p.de === "rueda" || p.de === "cesta") o.position.set(p.x, y, p.z);
      this.brincan.set(p.de, [...(this.brincan.get(p.de) ?? []), { o, y: o.position.y, t: 0 }]);
    }
    (h.mueve ?? []).forEach((m, k) => {
      const g = new Group();
      if (m.que === "codorniz") for (const [x, z, a] of [[0, 0, 0.5], [0.26, 0.2, 0.36], [-0.24, 0.22, 0.34]]) this.figura("codorniz", x, 0, z, a, Math.PI / 2, this.tallada("#a9814f", 0.24), g);
      else this.figura(m.que, 0, 0, 0, m.que === "racimo" ? 1.25 : 1.4, 0, this.tallada("#c39a62", 0.3), g);
      this.sitio.add(g);
      this.moviles.push({ g, k });
    });
  }
  /** Una rueda de carro acostada, con sus ocho rayos. */
  private rueda(r: number): Group {
    const g = new Group(), madera = this.mat.de("nogal", { tinte: "#d9b48a", pulido: 0.24 }), rayos = Array.from({ length: 8 }, (_, i) => new CylinderGeometry(0.035, 0.045, r - 0.08, 8).rotateZ(Math.PI / 2).translate(r / 2, 0.1, 0).rotateY((i / 8) * Math.PI * 2 + 0.2));
    this.pon(junta(mueve(new TorusGeometry(r - 0.075, 0.075, 12, 40).rotateX(Math.PI / 2), 0, 0.1, 0), ...rayos), madera, { en: g });
    this.pon(torno([[0, 0], [0.15, 0], [0.16, 0.16], [0.11, 0.24], [0, 0.25]], 24), this.mat.metal("#b98a4a", { puro: 0.6, pulido: 0.5 }), { en: g });
    this.sitio.add(g);
    return g;
  }
  private cesta(r: number, i: number): Group {
    const g = new Group(), vueltas = Array.from({ length: 5 }, (_, k) => mueve(new TorusGeometry(r * (0.74 + k * 0.05), 0.045, 8, 30).rotateX(Math.PI / 2), 0, 0.05 + k * 0.085, 0));
    this.pon(junta(...vueltas, new CylinderGeometry(r * 0.9, r * 0.7, 0.42, 26, 1, true).translate(0, 0.21, 0)), this.mat.de("roble", { tinte: "#d6a766", pulido: 0.2 }), { en: g }).castShadow = true;
    const az = azarConSemilla(i + 7), frutas = Array.from({ length: 15 }, (_, k) => { const a = k * 2.4, d = Math.sqrt(k / 15) * r * 0.74; return pinta(mueve(new SphereGeometry(0.085 + az() * 0.03, 12, 9), Math.cos(a) * d, 0.42 + (1 - d / r) * 0.14, Math.sin(a) * d), [["#5b2b63", "#7a3a7e"], ["#b8322c", "#d45a3a"], ["#6d3f58", "#8a9a3e"]][i % 3][k % 2]); });
    this.pon(junta(...frutas), this.mat.liso("#ffffff", { pulido: 0.6, barniz: 0.4, sombras: true }), { en: g });
    this.sitio.add(g);
    return g;
  }
  /** Las plantas que crecen solas alrededor, sin tapar el campo ni desde abajo (de pie) ni desde la derecha (acostado). */
  private siembraSuelta(L: Lugar): Sembrada[] {
    const az = azarConSemilla(300 + this.cual * 7), fuera = aleja(this.t.borde, 0.62), campo = aleja(this.t.borde, -0.2), o: Sembrada[] = [];
    // la planta se levanta frente a la cámara: `d` es el suelo que queda detrás de ella a cada altura
    const tapa = (n: string, x: number, z: number, alto: number) => {
      const w = alto * (n === "acacia" ? 0.52 : 0.36), l = [0.3, 0.6, 0.9].flatMap((v) => [-w, 0, w].map((u) => [u, v * alto * 1.19 - 0.39]));
      return l.filter(([u, d]) => dentro(campo, x + u, z - d)).length > 1 || l.filter(([u, d]) => dentro(campo, x - d, z + u)).length > 1;
    };
    for (const [n, cuantas, a, b] of L.siembra)
      for (let k = 0, van = 0; k < cuantas * 40 && van < cuantas; k++) {
        const x = (az() - 0.5) * 19, z = (az() - 0.5) * 25 - 1, alto = a + az() * (b - a);
        if (dentro(fuera, x, z) || this.pisa(x, z) || tapa(n, x, z, alto) || o.some((q) => (q.x - x) ** 2 + (q.z - z) ** 2 < (alto + q.alto) ** 2 * 0.075)) continue;
        van++;
        o.push({ n, x, z, y: SUELO - 0.04, alto, espejo: az() < 0.5, gris: 0.86 + az() * 0.2 });
      }
    return o;
  }
  /** Un farol encendido. Los primeros cuatro alumbran de verdad. */
  private faroles(l: P[], y = SUELO, fuerza = 9) {
    const madera = this.mat.de("nogal", { tinte: "#8a6a4c", pulido: 0.3 }), luz = this.basico({ color: "#ffc877", toneMapped: false });
    l.forEach(([x, z], i) => {
      const g = farol(madera, luz, 0.66);
      g.position.set(x, y, z);
      this.sitio.add(g);
      if (this.luces[i]) (this.luces[i].intensity = fuerza), this.luces[i].position.set(x, y + 1, z);
      const m = this.basico({ map: this.blanco, color: "#ff9d3c", transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false });
      this.pon(mueve(new PlaneGeometry(3.2, 3.2).rotateX(-Math.PI / 2), x, y + 0.02, z), m, { sombra: false, recibe: false, orden: 1 });
      this.brillan.push({ m, de: 0.42, v: 5 + i });
    });
  }

  /** Una llama de `alto`, con su luz si queda alguna libre y su resplandor en el suelo. */
  private llama(x: number, y: number, z: number, alto: number, luz = -1, fuerza = 9, columna = 0) {
    const m = this.suyo(fuego(columna > 0)), malla = this.pon(new PlaneGeometry(columna || alto * 0.46, alto).translate(0, alto * (columna ? 0.5 : 0.46), 0), m, { sombra: false, recibe: false, orden: 6 });
    malla.position.set(x, y, z);
    this.llamas.push({ malla, m });
    if (this.luces[luz]) (this.luces[luz].intensity = fuerza), this.luces[luz].position.set(x, y + Math.min(1.6, alto * 0.5), z + 0.3);
    const r = this.basico({ map: this.blanco, color: "#ff8a2e", transparent: true, opacity: 0.5, blending: AdditiveBlending, depthWrite: false });
    const w = (columna * 2 || alto) * 1.1;
    this.pon(mueve(new PlaneGeometry(w * 1.3, w * 1.3).rotateX(-Math.PI / 2), x, y + 0.03, z), r, { sombra: false, recibe: false, orden: 5 });
    // el resplandor que la rodea, detrás de la llama
    const h = this.pon(new PlaneGeometry(w * 0.9, alto * (columna ? 1.12 : 1.5)).translate(0, alto * 0.5, -0.05), r, { sombra: false, recibe: false, orden: 5 });
    malla.add(h);
    this.brillan.push({ m: r, de: 0.3, v: 6 });
  }

  // ---------------------------------------------------------------- cada lugar
  /** Las casas de adobe, con sus ventanas encendidas la noche que salieron. */
  private rameses(): Sembrada[] {
    const map = this.fotos.pide("t-adobe"), adobe = this.suyo(new MeshStandardMaterial({ map, color: "#e2c5a0", roughness: 1, bumpMap: map, bumpScale: 1 })), luz = this.basico({ color: "#ffb65a", toneMapped: false }), oscuro = this.basico({ color: "#1c120b" });
    const casa = (x: number, z: number, w: number, d: number, alto: number) => {
      const g = new Group(), y = alto;
      this.pon(reparte(junta(losa(w, d, alto, { esquina: 0.1, canto: 0.05, y }), marco(w + 0.06, d + 0.06, [w - 0.26, d - 0.26], 0.24, { esquina: 0.1, canto: 0.04, y: y + 0.2 })), 2.6), adobe, { en: g });
      // vigas, puerta y ventanas
      this.pon(junta(...Array.from({ length: Math.round(w / 0.5) }, (_, i) => new CylinderGeometry(0.045, 0.045, d + 0.44, 8).rotateX(Math.PI / 2).translate(-w / 2 + 0.3 + (i * (w - 0.6)) / (Math.round(w / 0.5) - 1), y - 0.18, 0))), this.mat.de("nogal", { tinte: "#a07850", pulido: 0.2 }), { en: g });
      this.pon(mueve(new BoxGeometry(0.46, 0.86, 0.05), -w * 0.2, 0.43, d / 2), oscuro, { en: g, sombra: false });
      for (const q of [[w * 0.22, y - 0.62, d / 2, 0], [w / 2, y - 0.62, d * 0.1, 1]]) this.pon(new BoxGeometry(q[3] ? 0.05 : 0.34, 0.3, q[3] ? 0.34 : 0.05).translate(q[0], q[1], q[2]), luz, { en: g, sombra: false });
      const m = this.basico({ map: this.blanco, color: "#ff9a3a", transparent: true, opacity: 0.4, blending: AdditiveBlending, depthWrite: false });
      this.pon(mueve(new PlaneGeometry(2.6, 2).rotateX(-Math.PI / 2), w * 0.22, 0.03, d / 2 + 0.7), m, { en: g, sombra: false, recibe: false, orden: 1 });
      this.brillan.push({ m, de: 0.36, v: 1.4 });
      g.position.set(x, SUELO, z);
      this.sitio.add(g);
      this.ocupa.push([x - w / 2 - 0.3, z - d / 2 - 0.3, x + w / 2 + 0.3, z + d / 2 + 1.2]);
    };
    casa(2.7, -0.9, 2.9, 2.5, 1.75);
    casa(3.4, 3.1, 2.6, 2.6, 1.45);
    casa(2.5, 6.9, 2.4, 1.9, 1.2);
    casa(-6.6, -3.4, 2.6, 3, 1.9);
    casa(-6.8, 3.6, 2.4, 3.2, 1.6);
    casa(-2.8, -10.4, 3.2, 2.2, 1.8);
    casa(2.6, -10.8, 3.6, 2.2, 1.5);
    this.faroles([[0.55, 5.1], [-4.75, 0.4], [0.6, -2.3], [4.7, -5.2]]);
    this.figura("moises", -4.9, SUELO, 5.6, 1.5, 2.2, this.tallada("#c9a074", 0.3));
    return [];
  }
  /** Las aguas como muro a la derecha y a la izquierda (Éxodo 14:22), y la columna de fuego adelante. */
  private mar(): Sembrada[] {
    const alto = 1.9, p = aleja(this.t.borde, 1.12), n = p.length, arriba = aleja(this.t.borde, 1.3), nor = aleja(this.t.borde, 0.86);
    const m = this.suyo(agua({ claro: "#58b6c4", hondo: "#0a4158", crece: 0.42, fuerza: 0.6, opaca: 0.92, red: 0.34, propia: true, cresta: 0.3, va: [0.04, 0.08], doble: true }));
    m.envMapIntensity = 1.1;
    const filas = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: 7 }, (_, j) => { const k = j / 6, c = Math.sin(k * Math.PI * 0.5), q = i % n, x = nor[q][0] + (p[q][0] - nor[q][0]) * (1 - (1 - k) * (1 - k)) + (arriba[q][0] - p[q][0]) * k * k, z = nor[q][1] + (p[q][1] - nor[q][1]) * (1 - (1 - k) * (1 - k)) + (arriba[q][1] - p[q][1]) * k * k; return [x, SUELO + c * (alto - SUELO), z] as [number, number, number]; }));
    this.pon(cinta(filas, { largo: 1.6 }), m, { sombra: false, orden: 2 });
    const cuadro: P[] = [[-30, -24], [30, -24], [30, 22], [-30, 22]], mar = this.suyo(seBorra(agua({ claro: "#3f95a8", hondo: "#08344c", crece: 0.17, fuerza: 0.62, opaca: 0.98, espuma: 0.1, red: 0.16, va: [0.016, 0.026] }), this.lejos));
    this.pon(mancha(cuadro, [[...arriba].reverse()], () => alto), mar, { sombra: false, orden: 1 });
    // la espuma del filo
    const blanca = this.basico({ color: "#f4fdff", transparent: true, opacity: 0.8, vertexColors: true, depthWrite: false }), lejos = aleja(this.t.borde, 1.75);
    this.pon(cinta(Array.from({ length: n + 1 }, (_, i) => [arriba, lejos].map((q) => [q[i % n][0], alto + 0.015, q[i % n][1]] as [number, number, number])), { k: (i, j) => [1, j ? 0 : 0.55 + 0.45 * Math.sin(i * 1.7)] }), blanca, { sombra: false, recibe: false, orden: 3 });
    this.aguas.push(m, mar);
    // la columna de fuego, que los alumbraba (Éxodo 13:21)
    this.llama(-2.6, alto - 0.05, -4, 9, 0, 20, 1.5);
    this.luces[0].distance = 11;
    return [];
  }
  /** El árbol que Moisés echó en las aguas amargas (Éxodo 15:25): el tronco es el puente. */
  private mara(): Sembrada[] {
    const { a, b, ancho } = this.t.h.puente!, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), g = suelto(new CylinderGeometry(0.78, 0.9, l + 1.2, 44, 34).rotateX(Math.PI / 2)), p = g.getAttribute("position"), col = new Float32Array(p.count * 3);
    // el cilindro acostado, con la cara de arriba labrada para pisar
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = p.getY(i) - 0.38, k = 1 + 0.045 * Math.sin(z * 4.1 + x * 9) * (y < 0.02 ? 1 : 0);
      // en las orillas la corteza sube un poco; en medio, la madera labrada
      const orilla = Math.abs(x) > ancho / 2 - 0.03, veta = 0.9 + 0.16 * Math.sin(x * 23 + Math.sin(z * 1.7) * 2.2) + 0.08 * Math.sin(z * 6 + x * 11);
      p.setXYZ(i, x * k, y > 0 ? (orilla ? 0.07 : 0.012) : y * k, z);
      const c = y > 0 && !orilla ? 1.05 * veta : 0.2 + 0.07 * Math.sin(z * 9 + x * 5) + 0.05 * Math.sin(z * 23 - x * 14);
      col.set(c > 0.6 ? [c, c * 0.98, c * 0.9] : [c, c * 0.72, c * 0.5], i * 3);
    }
    g.computeVertexNormals();
    g.setAttribute("color", new BufferAttribute(col, 3));
    const o = this.pon(reparte(g, 1.7, { veta: "z" }), this.mat.de("roble", { tinte: "#d9ad7a", pulido: 0.2, relieve: 1.2, sombras: true }));
    o.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2);
    o.rotation.y = giraA(a[0], a[1], b[0], b[1]);
    // las ramas que le quedaron, por encima del agua
    const rama = this.mat.de("nogal", { tinte: "#8b6a4a", pulido: 0.14 }), nx = -dz / l, nz = dx / l, hojas: Sembrada[] = [];
    for (const [t, lado, largo] of [[0.24, 1, 0.62], [0.42, -1, 0.7], [0.63, 1, 0.55], [0.78, -1, 0.5]]) {
      const q = this.pon(new CylinderGeometry(0.05, 0.1, largo, 10).translate(0, largo / 2, 0).rotateZ(-lado * 1.15), rama), x = a[0] + dx * t + nx * lado * 0.7, z = a[1] + dz * t + nz * lado * 0.7;
      q.position.set(x, -0.16, z);
      q.rotation.y = Math.atan2(-nz * lado, nx * lado) + (lado < 0 ? Math.PI : 0);
      hojas.push({ n: "higuera", x: x + nx * lado * largo * 0.8, z: z + nz * lado * largo * 0.8, y: -0.08, alto: 0.5 + largo * 0.3, espejo: lado < 0 });
    }
    this.figura("moises", 4.95, SUELO, -4.6, 1.5, -2.2, this.tallada("#c9a074", 0.3));
    this.figura("camello", -5.3, SUELO, -8.6, 1.9, 0.9, this.tallada("#c69a64", 0.24));
    return [...hojas, { n: "acacia", x: 5.4, z: -8.8, y: SUELO, alto: 3 }, { n: "seca", x: -4.9, z: 6.9, y: SUELO, alto: 1 }];
  }
  /** Doce fuentes y setenta palmeras. */
  private elim(): Sembrada[] {
    this.figura("camello", 5.4, SUELO, -8.9, 1.9, -0.9, this.tallada("#c69a64", 0.24));
    return [{ n: "tienda", x: -5.4, z: -9.6, y: SUELO, alto: 2 }];
  }
  /** Las codornices de la tarde y el maná de la mañana, regado por la tierra. */
  private sin(): Sembrada[] {
    const az = azarConSemilla(16), n = 260, m = new InstancedMesh(new SphereGeometry(1, 8, 6), this.mat.liso("#fff8e6", { pulido: 0.3 }), n), fuera = aleja(this.t.borde, 0.55);
    let k = 0;
    for (let i = 0; i < 2400 && k < n; i++) {
      const x = (az() - 0.5) * 15, z = (az() - 0.5) * 22;
      if (!dentro(fuera, x, z)) m.setMatrixAt(k++, M.makeScale(1, 0.7, 1).scale(V.setScalar(0.03 + az() * 0.035)).setPosition(x, SUELO + 0.02, z));
    }
    m.count = k;
    m.castShadow = true;
    this.sitio.add(m);
    this.figura("codorniz", -5, SUELO, 3.4, 0.55, 0.6, this.tallada("#a9814f", 0.24));
    this.figura("codorniz", 5.1, SUELO, -1.4, 0.5, 3.4, this.tallada("#a9814f", 0.24));
    return [{ n: "tienda", x: -4.6, z: -9.9, y: SUELO, alto: 2.2 }, { n: "tienda", x: 0.4, z: -10.6, y: SUELO, alto: 2, espejo: true }, { n: "tienda", x: 5.3, z: -9.7, y: SUELO, alto: 2.3 }, { n: "retama", x: 0, z: 0.6, y: SUELO, alto: 0.8 }, { n: "seca", x: 0.05, z: 4.2, y: SUELO, alto: 0.7 }];
  }
  /** La peña de donde salió el agua (Éxodo 17:6): cae por un lado, corre por el canal y pasa bajo el puente. */
  private horeb(): Sembrada[] {
    const q = this.t.h.puente!, [z0, z1] = [0, 1.5], y = -0.4, piedra = this.piedra();
    const corte = this.suyo(new MeshStandardMaterial({ color: "#a48a66", roughness: 0.9, side: DoubleSide }));
    this.laguna([[-7.4, z0], [12, z0], [12, z1], [-7.4, z1]], y, { claro: "#8fd8da", hondo: "#175f70", va: [-0.13, 0], espuma: 0.16 });
    for (const [z, hacia] of [[z0, 1], [z1, -1]] as const) {
      // los bancos del canal: adentro del campo hacen de pared; afuera, de orilla
      const linea = (x0: number, x1: number, n = Math.ceil((x1 - x0) / 0.5)): P[] => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, z] as P);
      this.pon(bordillo(linea(-7.4, 12), () => 0, { abierto: true, hacia, ancho: 0.34, sube: -0.24, hondo: 0.5, fondo: SUELO - 0.05, largo: 0.9, semilla: 8, salta: (x) => dentro(this.t.borde, x, z + hacia * -0.2) }), piedra);
      this.pon(cinta(linea(-3.9, 4.1).map(([x]) => [[x, 0.002, z], [x, SUELO, z]] as [number, number, number][])), corte);
    }
    this.puenteDeArco(q, piedra);
    const roca = this.tallada("#c98f6a", 0.16);
    this.figura("pena", -4.35, SUELO - 0.1, -2.5, 3.1, 0.2, roca);
    this.figura("penasco", -3.1, SUELO - 0.05, -3.6, 0.8, 2, roca);
    this.figura("penasco", -5.6, SUELO - 0.05, 2.4, 0.8, 0.4, roca);
    // la cascada
    const cae = this.suyo(agua({ claro: "#d8f4f6", hondo: "#5fb3c0", crece: 0.9, fuerza: 0.5, opaca: 0.86, espuma: 0.62, propia: true, va: [0, 0.9], doble: true }));
    this.pon(cinta(Array.from({ length: 9 }, (_, i) => { const k = i / 8, z = -1.35 + Math.sin(k * 1.35) * 1.75; return [-0.42, 0.42].map((x) => [-4.35 + x * (0.8 + k * 0.4), 1.75 - k * k * 2.2, z] as [number, number, number]); }), { largo: 1.2 }), cae, { sombra: false, orden: 2 });
    this.aguas.push(cae);
    this.figura("moises", 1.75, SUELO, 3.75, 1.5, 3.6, this.tallada("#c9a074", 0.3));
    for (const [x, z, a, g] of [[2.75, 2.5, 0.84, 2.6], [3.75, 2.75, 0.78, 3.5], [4.5, 2.35, 0.6, 2.9]]) this.figura("oveja", x, SUELO, z, a, g, this.tallada("#f6ead6", 0.2));
    return [{ n: "juncos", x: 5.6, z: -0.7, y: SUELO, alto: 1 }, { n: "acacia", x: 3.4, z: 8.3, y: SUELO, alto: 2.7 }, { n: "retama", x: 1.2, z: 7.2, y: SUELO, alto: 0.8 }];
  }
  private puenteDeArco(q: { a: P; b: P; ancho: number; h: number }, piedra: Material) {
    const { a, b, ancho, h } = q, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l, sube = (t: number) => h * 16 * t * t * (1 - t) * (1 - t), N = 22;
    // la calzada, con su pasto
    this.pon(cinta(Array.from({ length: N + 1 }, (_, i) => { const t = i / N, y = sube(t) + 0.006; return [ancho / 2, 0, -ancho / 2].map((s) => [a[0] + dx * t + nx * s, y, a[1] + dz * t + nz * s] as [number, number, number]); })), this.elPasto(LUGARES[this.cual].cesped), { sombra: false });
    // el cuerpo, con su arco
    const s = new Shape([new Vector2(0.3, -1), ...Array.from({ length: N + 1 }, (_, i) => new Vector2((i / N) * l, sube(i / N) - 0.02)), new Vector2(l - 0.3, -1), new Vector2(l * 0.8, -1)]);
    for (let i = 1; i < 14; i++) s.lineTo(l / 2 + Math.cos((i / 14) * Math.PI) * l * 0.3, -1 + Math.sin((i / 14) * Math.PI) * 1.02);
    s.lineTo(l * 0.2, -1);
    const g = new ExtrudeGeometry(s, { depth: ancho + 0.5, bevelEnabled: false }).translate(0, 0, -(ancho + 0.5) / 2);
    const o = this.pon(reparte(g, 2.4), this.mat.de("travertino", { tinte: "#ead2a8", pulido: 0.24, relieve: 1 }));
    o.position.set(a[0], 0, a[1]);
    o.rotation.y = -Math.atan2(dz, dx);
    // los dos muros de los lados
    ladosDe(q).forEach(([p, r], i) => this.pon(bordillo(Array.from({ length: 17 }, (_, k) => [p[0] + ((r[0] - p[0]) * k) / 16, p[1] + ((r[1] - p[1]) * k) / 16] as P), (x, z) => sube(Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (l * l)))), { abierto: true, hacia: i ? 1 : -1, ancho: 0.27, sube: 0.26, fondo: -0.3, hondo: 0.03, largo: 0.62, semilla: 30 + i }), piedra));
  }
  /** El monte que humeaba, con la nube espesa y los relámpagos (Éxodo 19:16). */
  private sinai(): Sembrada[] {
    this.figura("monte", 0.6, SUELO - 0.3, -13.4, 5.6, 0.5, this.tallada("#93746a", 0.1));
    this.nube = this.basico({ map: this.blanco, color: "#aab0c4", transparent: true, opacity: 0.6, depthWrite: false });
    const az = azarConSemilla(19);
    for (let i = 0; i < 24; i++) {
      const w = 2.4 + az() * 3, m = this.pon(new PlaneGeometry(w, w * 0.62), this.nube, { sombra: false, recibe: false, orden: 7 });
      m.position.set((az() - 0.5) * 11, 3.6 + az() * 1.5, -11.6 - az() * 2.4);
      m.quaternion.copy(this.e.camara.quaternion);
      m.userData.nube = 0.2 + az() * 0.5;
    }
    const n = 20, bajo = this.basico({ map: this.blanco, color: "#c7ccdb", transparent: true, opacity: 0.16, depthWrite: false });
    for (let i = 0; i < n; i++) {
      const w = 2.6 + az() * 3, m = this.pon(new PlaneGeometry(w, w * 0.5).rotateX(-Math.PI / 2), bajo, { sombra: false, recibe: false, orden: 4 });
      m.position.set((i % 2 ? 1 : -1) * (5.2 + az() * 2.4), 0.1 + az() * 0.6, (az() - 0.5) * 20);
      m.userData.nube = 0.1 + az() * 0.2;
    }
    this.faroles([[-4.9, 5.4], [-3.6, -4.6]], SUELO, 7);
    // el altar al pie del monte y las doce columnas (Éxodo 24:4)
    const [ax, az2] = [2.55, 5.1], piedras: BufferGeometry[] = [], bloque = this.tallada("#ffffff", 0.16);
    for (let f = 0; f < 3; f++) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const t = 0.74 + az() * 0.3;
      piedras.push(pinta(mueve(canto(400 + f * 20 + i * 4 + j, 0.27, 0.36).rotateY(az() * 6), (i - 1.5) * 0.37 * (1 - f * 0.06), f * 0.29, (j - 1) * 0.38 * (1 - f * 0.06)), `rgb(${[178, 160, 152].map((c) => Math.round(c * t)).join()})`));
    }
    this.pon(junta(...piedras), bloque).position.set(ax, SUELO, az2);
    this.llama(ax, SUELO + 0.86, az2, 1.5, 2, 10);
    this.pon(junta(...Array.from({ length: 12 }, (_, i) => { const a = Math.PI * (0.08 + (i / 11) * 0.84), t = 0.7 + az() * 0.35; return pinta(mueve(canto(500 + i, 0.17, 0.92).rotateY(i), ax + Math.cos(a) * 1.95, SUELO, az2 + 0.5 + Math.sin(a) * 1.75), `rgb(${[186, 170, 164].map((c) => Math.round(c * t)).join()})`); })), bloque);
    this.ocupa.push([0.3, 3, 5, 8]);
    return [];
  }
  /** Las dos hileras de viñas, y los que llevan el racimo entre dos (Números 13:23). */
  private escol(): Sembrada[] {
    const o: Sembrada[] = [];
    for (const x of [-1.47, 1.47]) for (let i = 0; i < 7; i++) o.push({ n: "vid", x, z: 3.8 - i * 0.95, y: 0.2, alto: 1.1 + ((i * 7) % 3) * 0.1, espejo: i % 2 > 0 });
    return o;
  }
  /** El río que se corta (Josué 3:16): primero se ve el fondo mojado, y después vuelve el agua. */
  private jordan(): Sembrada[] {
    const [z0, z1] = [-0.7, 1.9], piedra = this.piedra("#d9c49a"), foto = this.fotos.pide("t-pedrego");
    this.pon(mancha([[-32, z0], [32, z0], [32, z1], [-32, z1]], [], () => -0.055, 3.2), this.suyo(new MeshStandardMaterial({ map: foto, color: "#8a7460", roughness: 0.55, bumpMap: foto, bumpScale: 2 })), { sombra: false });
    const az = azarConSemilla(4), n = 90, cantos = new InstancedMesh(this.suyo(pinta(new IcosahedronGeometry(1, 1), "#ffffff")), this.tallada("#bca78a", 0.4), n);
    for (let i = 0; i < n; i++) {
      const r = 0.05 + az() * 0.07;
      cantos.setMatrixAt(i, M.compose(V.set((az() - 0.5) * 15, -0.07, z0 + 0.15 + az() * (z1 - z0 - 0.3)), Q.setFromAxisAngle(Y, az() * 6.3), W.set(r, r * 0.4, r)));
      cantos.setColorAt(i, C.setScalar(0.7 + az() * 0.5));
    }
    cantos.receiveShadow = true;
    this.sitio.add(cantos);
    for (const [z, hacia] of [[z0, 1], [z1, -1]] as const)
      this.pon(bordillo(Array.from({ length: 41 }, (_, i) => [-14 + i * 0.7, z] as P), () => 0, { abierto: true, hacia, ancho: 0.3, sube: 0.02, hondo: 0.12, fondo: SUELO, largo: 0.8, semilla: 12, junta: 0.02 }), piedra);
    const m = this.suyo(agua({ claro: "#7cc5bd", hondo: "#1c6066", crece: 0.34, fuerza: 0.66, opaca: 0.92, espuma: 0.13, red: 0.34, va: [-0.3, 0.02] })), malla = this.pon(mancha([[-32, z0], [32, z0], [32, z1], [-32, z1]], [], () => 0), m, { sombra: false, orden: 2 });
    this.aguas.push(m);
    this.rio.push({ malla, m, corre: this.t.agua[0].corre!, y: 0.06, hay: 0 });
    return [{ n: "tienda", x: -3.85, z: 7.7, y: SUELO, alto: 1.9 }, { n: "palma", x: 3.7, z: 8.5, y: SUELO, alto: 2.7 }, ...[-1, 1].flatMap((s) => [{ n: "juncos", x: s * 4.9, z: -1.2, y: SUELO, alto: 1.1, espejo: s > 0 }, { n: "juncos", x: s * 5.2, z: 2.6, y: SUELO, alto: 0.9, espejo: s < 0 }])];
  }

  // ---------------------------------------------------------------- cada paso
  suceso(s: Suceso) {
    const { x = 0, z = 0, n = 0 } = s, y = this.cual < 0 ? 0 : this.alto(x, z), menos = this.e.quieto ? 0.3 : 1;
    if (s.t === "golpe") this.polvo.pon(x, y + 0.05, z, "#f4ffd8", { a: 0.4, b: 1.6, dura: 0.35, fuerza: 0.6 });
    else if (s.t === "pared") this.polvo.chispas(x, y + 0.12, z, "#ffe6b4", Math.round(Math.min(8, 2 + n) * menos), 2);
    else if (s.t === "choca") {
      this.polvo.pon(x, y + 0.2, z, "#ffd999", { a: 0.4, b: 1.7, dura: 0.32, fuerza: 0.6 });
      // el más cercano brinca
      const l = this.brincan.get(s.k!) ?? [], c = l.reduce((a, b) => (Math.hypot(b.o.position.x - x, b.o.position.z - z) < Math.hypot((a?.o.position.x ?? 99) - x, (a?.o.position.z ?? 99) - z) ? b : a), l[0]);
      if (c && !this.e.quieto) c.t = 0.34;
    } else if (s.t === "provision") {
      const k = this.t.h.provisiones.findIndex(([a, b]) => a === x && b === z);
      if (this.provisiones[k]) this.provisiones[k].ida = 0.001;
      this.polvo.chispas(x, y + 0.3, z, "#ffd772", Math.round(10 * menos), 2.6);
    } else if (s.t === "copa") {
      this.polvo.chispas(x, y + 0.2, z, "#ffdf8a", Math.round(34 * menos), 5);
      this.polvo.pon(x, y + 0.1, z, "#ffe9b0", { a: 0.5, b: 5, dura: 0.7, fuerza: 0.9 });
      for (let i = 0; i < 2; i++) this.ondas.pon(x, y + 0.07, z, "#ffe3a0", { a: 0.4, b: 3.4 + i * 2, dura: 0.9 + i * 0.4, fuerza: 0.75 * menos });
      this.cascajo.salta(x, y + 0.2, z, "#ffcf5a", Math.round(14 * menos), { tam: 0.55, ancho: 0.2 });
    } else if (s.t === "agua") {
      this.cascajo.salta(x, 0, z, "#bfeef2", Math.round(12 * menos), { tam: 0.5, ancho: 0.15, fuerza: 0.8 });
      for (let i = 0; i < 3; i++) this.polvo.pon(x, 0.02, z, "#d6fbff", { a: 0.2, b: 1.6 + i * 0.9, dura: 0.4 + i * 0.22, fuerza: 0.6 });
    } else if (s.t === "parada") this.monta(this.b.e.hoyos[this.b.e.k]);
    const p = this.e.proyecta(V.set(x, y + 0.5, z));
    this.avisa.suceso(s, p.x, p.y);
  }
  private pasa(ms: number): boolean {
    if (this.cual < 0) return false;
    const e = this.b.e, dt = ms / 1000, quieto = this.e.quieto;
    let mueve = false;
    if (!this.b.pausa) {
      if (!quieto) {
        if (e.fase === "rueda" && !this.cerca && this.entrara()) this.asoma();
        // después de la copa hay tiempo de leer cómo quedó, antes de la tarjeta
        const quiere = e.fase === "rueda" && this.cerca ? 0.36 : e.fase === "copa" ? 0.5 : 1;
        this.ritmo = quiere < this.ritmo ? quiere : Math.min(quiere, this.ritmo + dt * 2);
        if (this.cerca && e.fase !== "rueda" && e.fase !== "copa" && e.fin === null && !this.ultima) (this.cerca = false), this.encuadra(this.o, 900);
        if (e.fin === 1 && e.hoyos.length > 1) this.llegada(dt);
      }
      const k = this.b.corre(ms * this.ritmo);
      this.reloj += dt;
      this.dibuja(k, dt);
      mueve = true;
    }
    if (!quieto || mueve) for (const a of this.aguas) a.userData.t.value += quieto ? 0 : dt;
    // el río llega y se va
    for (const r of this.rio) {
      const s = e.t / CUADROS, [seco, si] = r.corre, va = s % (seco + si), hay = corre(r.corre, s) ? 1 : va > seco - 0.45 ? (va - seco + 0.45) / 0.45 : 0;
      r.hay = mezcla(r.hay, hay, Math.min(1, dt * 9));
      r.m.userData.deja.value = Math.min(1, r.hay * 1.15);
      r.malla.visible = r.hay > 0.02;
      r.malla.position.y = -0.05 + r.hay * (r.y + 0.04);
    }
    if (!quieto) for (const l of this.llamas) l.m.userData.t.value += dt;
    for (const b of this.brillan) b.m.opacity = b.de * (quieto ? 1 : 0.86 + 0.14 * Math.sin(this.reloj * b.v) + 0.05 * Math.sin(this.reloj * b.v * 2.7));
    if (this.cual === 6) this.tormenta(dt);
    const e2 = this.plantas?.mira(this.e.camara.quaternion, dt);
    if (e2 && this.sombras < 1 && !(e.n % 4)) this.sombras = 1;
    this.cascajo.avanza(dt);
    this.polvo.avanza(dt);
    this.ondas.avanza(dt);
    if (this.sombras > 0) {
      this.sombras--;
      this.e.renderer.shadowMap.needsUpdate = true;
    }
    this.avisa.cuadro();
    return mueve || this.cascajo.activos || this.polvo.activas || this.ondas.activas;
  }
  private tormenta(dt: number) {
    if (this.e.quieto) return;
    this.sitio.children.forEach((o) => {
      const v = o.userData.nube as number | undefined;
      if (!v) return;
      o.position.x += v * dt;
      if (o.position.x > 8.5) o.position.x = -8.5;
    });
    // un relámpago suave de vez en cuando, nunca seguidos
    if (this.relampago <= 0 && Math.random() < dt / 7) this.relampago = 1;
    this.relampago = Math.max(-3, this.relampago - dt * 1.6);
    const f = Math.max(0, this.relampago);
    this.nube?.color.set("#aab0c4").multiplyScalar(1 + f * f * 0.9);
    this.otra.intensity = LUGARES[6].cielo[1] * (1 + f * f * 1.1);
  }
  /** Si la bola, como va, entra en la copa en el próximo medio segundo. */
  private entrara(): boolean {
    const e = this.b.e, [cx, cz] = this.t.h.copa, d = Math.hypot(e.b.x - cx, e.b.z - cz);
    if (d > 1.9) return false;
    const b = { ...e.b };
    for (let i = 0; i < 34; i++) {
      const r = rueda(b, this.t, (e.t + i) / CUADROS, e.nivel);
      if (r !== "rueda") return r === "copa";
    }
    return false;
  }
  private get ultima() {
    return this.b.e.k === this.b.e.hoyos.length - 1 && this.b.e.turno === this.b.e.gente - 1;
  }
  private asoma() {
    this.cerca = true;
    const [x, z] = this.t.h.copa, y = this.alto(x, z), v = this.e.casa;
    this.e.lleva(this.e.resuelve([-1, 1].flatMap((i) => [new Vector3(x + i * 2, y, z - 1.5), new Vector3(x + i * 2, y, z + 1.5), new Vector3(x, y + 1.3, z)]), { alto: v.alto - 10, giro: v.giro + 7 }, this.o), 650);
  }
  /** Todavía se está viendo la llegada: el cuadro del resultado espera. */
  get contando() {
    const e = this.b.e;
    return !this.e.quieto && !this.salto && e.fin === 1 && e.hoyos.length > 1 && this.llega < LLEGA.ya;
  }
  /** Después del último hoyo, la cámara baja a mirar la tierra, y la luz corre por el campo. */
  private llegada(dt: number) {
    const antes = this.llega, s = (this.llega = Math.max(0, antes) + dt), pasa = (t: number) => antes < t && s >= t, [x, z] = this.t.h.copa, y = this.alto(x, z);
    if (pasa(LLEGA.mira)) {
      const v = this.e.casa;
      this.e.lleva(this.e.resuelve([-1, 1].flatMap((i) => [new Vector3(x + i * 4.4, y, z - 2.4), new Vector3(x + i * 3.6, y, z + 3.4), new Vector3(x, y + 1.8, z)]), { alto: 24, giro: v.giro - 30 }, this.o), 3600);
      for (let i = 0; i < 4; i++) this.ondas.pon(x, y + 0.08 + i * 0.01, z, ["#fff2c4", "#ffdc85", "#ffc95f", "#fff0bf"][i], { a: 0.4, b: 9 + i * 7, dura: 1.5 + i * 0.5, fuerza: 0.7 });
    }
    // chispas de luz que se levantan del campo, aquí y allá
    if (s < LLEGA.ya - 0.6 && Math.floor(s * 7) !== Math.floor(antes * 7)) {
      const a = s * 2.4 + Math.random() * 3, r = 0.8 + Math.random() * 4.2;
      this.polvo.chispas(x + Math.cos(a) * r, y + 0.25, z + Math.sin(a) * r, Math.random() < 0.5 ? "#ffe9a8" : "#ffc9a0", 7, 1.6);
    }
    if (pasa(LLEGA.letrero)) this.avisa.suceso({ t: "llega" }, 0, 0);
  }
  private dibuja(k: number, dt: number) {
    const e = this.b.e, b = e.b, x = mezcla(e.ax, b.x, k), z = mezcla(e.az, b.z, k), [cx, cz] = this.t.h.copa, o = this.bola, y = this.alto(x, z), antes = V.copy(o.position), dx = x - antes.x, dz = z - antes.z, d = Math.hypot(dx, dz);
    // la bola: rueda de verdad, se hunde en el agua y cae en la copa
    if (d > 1e-4 && d < 1) o.quaternion.premultiply(Q.setFromAxisAngle(W.set(dz / d, 0, -dx / d), d / BOLA));
    const cae = e.fase === "copa" && (e.tarjeta[e.turno][e.k] ?? 9) <= 7 ? Math.min(1, (66 - e.espera) / 12) : 0, moja = e.fase === "agua" ? Math.min(1, (54 - e.espera) / 16) : 0;
    o.position.set(mezcla(x, cx, cae), y + BOLA - cae * 0.44 - moja * 0.6, mezcla(z, cz, cae));
    o.visible = !(e.fase === "tarjeta" || moja >= 1 || (e.fase === "copa" && cae >= 1 && e.espera < 40));
    this.estelas.pinta(e.fase === "rueda" ? [{ de: e, x, z }] : [], y + 0.03, "#fff2c8", 0.34, 0.34);
    this.bandera.ondea(dt, Math.max(0, 1 - Math.hypot(x - cx, z - cz) / 1.7) * (e.fase === "rueda" ? 1 : 0) || (e.fase === "copa" && cae ? 1 : 0));
    // apuntar
    const listo = e.fase === "apunta";
    this.aro.visible = listo;
    if (listo) {
      const l = this.apunta ? 1.5 : 1.75 + (this.e.quieto ? 0 : Math.sin(this.reloj * 4) * 0.22);
      this.aro.position.set(x, y + 0.02, z);
      this.aro.scale.setScalar(BOLA * l);
      this.aro.material.opacity = this.apunta ? 0.95 : 0.7;
    }
    if (listo && this.apunta) {
      const { rumbo, fuerza } = this.apunta, largo = 1 + (saleA(fuerza) / 15) * 5.4;
      this.flecha.pinta(camino(this.cual, b.x, b.z, rumbo, fuerza, largo + 3, e.nivel), this.alto, largo, largo + 2.6);
    } else this.flecha.quita();
    // lo que se mueve, lo que brinca y lo que se recoge
    const ritmo = { facil: 1.25, normal: 1, dificil: 0.8 }[e.nivel], s = (e.t + k) / CUADROS;
    for (const m of this.moviles) {
      const q = this.t.h.mueve![m.k], [mx, mz] = mueveA(q, s, ritmo), [ax] = mueveA(q, s - 0.05, ritmo), va = mx - ax;
      m.g.position.set(mx, this.alto(mx, mz) + (this.e.quieto ? 0 : Math.abs(Math.sin(s * 9)) * 0.05 * Math.min(1, Math.abs(va) * 30)), mz);
      if (q.que !== "racimo" && Math.abs(va) > 0.003) m.g.rotation.y = mezcla(m.g.rotation.y, va > 0 ? 0 : Math.PI, Math.min(1, dt * 7));
    }
    if (this.moviles.length || d > 1e-4) this.sombras = Math.max(this.sombras, 1);
    for (const l of this.brincan.values()) for (const c of l) if (c.t > 0) {
      c.t -= dt;
      const f = Math.max(0, c.t / 0.34);
      c.o.position.y = c.y + Math.sin(f * Math.PI) * 0.14;
      c.o.rotation.z = Math.sin(f * Math.PI * 3) * 0.09 * f;
      this.sombras = 2;
    }
    this.provisiones.forEach((p, i) => {
      if (p.ida) {
        p.ida += dt;
        const f = Math.min(1, p.ida / 0.4);
        p.s.position.y = p.y + f * 0.9;
        p.s.scale.setScalar(0.6 * (1 + f * 0.5));
        p.s.material.opacity = 1 - f;
        p.s.userData.som.visible = false;
        p.s.visible = f < 1;
      } else p.s.position.y = p.y + (this.e.quieto ? 0 : Math.sin(this.reloj * 2.4 + i * 1.3) * 0.05);
    });
    // las plantas se abren donde está la bola
    if (this.plantas) {
      const c = this.e.proyecta(W.copy(o.position)), r = this.e.renderer.getPixelRatio();
      this.plantas.hueco.value.set(c.x * r, (this.e.alto - c.y) * r, (this.e.ancho < 700 ? 34 : 44) * r);
    }
  }

  // ---------------------------------------------------------------- la mano
  /** Lo que lee la partida en cada cuadro: el golpe, una sola vez, o «sigamos» en la tarjeta. */
  mando = (): number => {
    const g = this.golpe;
    this.golpe = 0;
    return g;
  };
  sigamos() {
    if (this.b.e.fase === "tarjeta") this.golpe = 1;
  }
  private dispara() {
    const a = this.apunta;
    this.apunta = null;
    this.yo = null;
    if (a && a.fuerza > 0 && this.b.e.fase === "apunta") this.golpe = golpeDe(a.rumbo, a.fuerza);
  }
  baja(ev: PointerEvent) {
    if (this.b.pausa || this.b.e.fase !== "apunta" || this.yo) return;
    const p = this.e.enMesa(ev.clientX, ev.clientY);
    this.yo = { id: ev.pointerId, x: p.x, z: p.z };
    this.apunta = null;
  }
  arrastra(ev: PointerEvent) {
    if (this.yo?.id !== ev.pointerId || this.b.pausa) return;
    const p = this.e.enMesa(ev.clientX, ev.clientY), dx = this.yo.x - p.x, dz = this.yo.z - p.z, d = Math.hypot(dx, dz);
    // arrastrar hacia atrás, como una honda; cerca de donde empezó no pasa nada
    if (d < 0.32) return void (this.apunta = null);
    const rumbo = ((Math.round((Math.atan2(dx, -dz) * 360) / Math.PI) % 720) + 720) % 720;
    this.apunta = { rumbo, fuerza: Math.max(1, Math.min(63, Math.round(((d - 0.3) / TIRO) * 63))) };
  }
  sube(ev: PointerEvent) {
    if (this.yo?.id !== ev.pointerId) return;
    if (ev.type === "pointercancel") return void ((this.yo = null), (this.apunta = null));
    this.dispara();
  }
  /** Con el teclado: `lado` gira, `mas` cambia la fuerza y `tira` da el golpe. */
  tecla(lado: number, mas: number, tira = false) {
    const e = this.b.e;
    if (this.llega > LLEGA.letrero + 0.6) this.salto = true;
    if (this.b.pausa || e.fase !== "apunta") return;
    const [cx, cz] = this.t.h.copa, a = this.apunta ?? { rumbo: ((Math.round((Math.atan2(cx - e.b.x, -(cz - e.b.z)) * 360) / Math.PI) % 720) + 720) % 720, fuerza: 28 };
    this.apunta = { rumbo: (a.rumbo + lado + 720) % 720, fuerza: Math.max(1, Math.min(63, a.fuerza + mas)) };
    if (tira) this.dispara();
  }
  descansa() {
    this.yo = null;
    this.apunta = null;
  }
  /** De pie se mira desde la salida; acostado, desde un lado, para que el campo use todo el ancho. */
  encuadra(o: Orillas, ms = 0, llega = false) {
    this.o = o;
    if (this.cual < 0) return;
    const echado = this.e.ancho > this.e.alto * 1.12;
    // en el teléfono acostado, la barra de la fuerza va al lado: lo demás es para el campo
    if (echado && this.e.alto < 560) o = { ...o, lados: Math.max(58, this.e.ancho * 0.085) };
    const m: Mirada = echado ? { alto: 58, giro: 90 } : { alto: 57, giro: 0 }, p = aleja(this.t.borde, 0.52);
    for (const l of this.llamas) l.malla.rotation.y = (m.giro * Math.PI) / 180;
    this.lejos.value.set(echado ? -1 : 0, echado ? 0 : -1, echado ? 8 : 11, echado ? 14 : 17);
    const puntos = p.filter((_, i) => i % 3 === 0).map(([x, z]) => new Vector3(x, this.alto(x, z) + 0.24, z));
    puntos.push(new Vector3(this.t.h.copa[0], this.alto(...this.t.h.copa) + (echado ? 1 : 1.5), this.t.h.copa[1]));
    if (llega && ms) this.e.encuadra(puntos, { alto: m.alto - 17, giro: m.giro + (this.cual % 2 ? 16 : -16) }, o, 0);
    this.e.encuadra(puntos, m, o, this.encuadrada++ ? ms : 0);
  }
  suelta() {
    this.viva = false;
    this.e.alPaso = null;
    this.desmonta();
    this.flecha.suelta();
    this.estelas.suelta();
    this.polvo.suelta();
    this.ondas.suelta();
    this.cascajo.suelta();
    this.bandera.suelta();
    this.propios.forEach((x) => x.dispose());
    this.fotos.suelta();
    this.mat.suelta();
  }
}

const suelto = (g: BufferGeometry) => (g.index ? g.toNonIndexed() : g);
/** A cuánto está un punto de la línea del puente. */
function cercaDe(x: number, z: number, { a, b }: { a: P; b: P }): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz, k = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / l2));
  return Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k);
}
