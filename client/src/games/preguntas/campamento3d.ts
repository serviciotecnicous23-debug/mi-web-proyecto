/**
 * El campamento de «Las doce tribus» en 3D (docs/juegos-de-preguntas.md): una maqueta del desierto con el tabernáculo en el centro, la
 * nube de día y el fuego de noche, y cada tribu junto a su bandera (Números 2:2). Con cada 50 puntos el campamento crece; al
 * terminar, la nube se alza y la que ganó sale adelante (Números 10:11-14). No sabe de reglas: solo muestra lo que le dicen.
 */
import {
  AdditiveBlending, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, Quaternion, RepeatWrapping, SRGBColorSpace, TextureLoader,
  Vector3, Vector4, type BufferGeometry, type IUniform, type Material, type Object3D, type Texture,
} from "three";
import { tribuDe } from "@shared/tribus";
import { fuego } from "@/games/accion/campo3d";
import { chispas } from "@/games/mesa3d/destellos";
import { mezcla, sale, suave, type Aire, type Escena, type Mirada, type Orillas } from "@/games/mesa3d/escena";
import { cargaFiguras } from "@/games/mesa3d/figuras";
import { redondel } from "@/games/mesa3d/materiales";
import type { DatoCampo } from "./Campamento";
import { Calidad } from "./calidad";
import { ASTA, ATRIO, MORADA, asta, atrio, bestia, fogata, morada, persona, piedra, tienda } from "./campamento-formas";
import { TELA, arena, bandera, bordado, comun, comunes, llamas, nube, paisaje, pisadas, ruedo, ruido } from "./campamento-luz";
import { NIVELES, RADIO, campamento, fondoCasa, formaDe, type Forma, lugaresDeMarcha, nivelDe, sitios, suerte, type Cosa, type Puesta, type Sitio } from "./campamento-plan";
import type { Vista } from "./Escenario";

export const AIRE: Aire = { pared: "#9a8a74", piso: "#7c6446", ventana: "#fff3dc", cielo: "#d7e4ee", sol: "#ffffff", hojas: false };
const V1 = "/arte-juegos/v1/", GIRO = 0.3, TALLA = 1.1, /** A qué altura de la pintura está su horizonte, de abajo arriba. */ HORIZONTE = 0.385;
const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), C = new Color(), Y = new Vector3(0, 1, 0), NADA = new Matrix4().makeScale(0, 0, 0);
/** La gente también se viste de otros colores; los animales, de los suyos. */
const ROPA = ["#d8c6a4", "#b98a5e", "#8d9a7a", "#e7dcc6", "#a66a4a", "#7f8fa5"], LANA = ["#f6efdf", "#efe3ca", "#e2cfae", "#8a6b50", "#fbf6ea"];

/** Una planta recortada de su foto, con la luz de arriba (siempre mira a la cámara). */
const recorte = (map: Texture) => {
  const m = new MeshStandardMaterial({ map, alphaTest: 0.42, roughness: 1, side: DoubleSide, envMapIntensity: 0.8 });
  m.onBeforeCompile = (s) => (s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(-0.2, 1.0, 0.4, 0.0)).xyz);"));
  return m;
};

type Una = Puesta & { campo: number; /** Cuánto ha crecido, de 0 a 1. */ k: number; suerte: number; x0: number; z0: number; color: Color; /** En qué renglón se dibuja (solo lo que ya creció). */ en: number; };
type Tipo = { m: InstancedMesh; una: Una[]; de: InstancedBufferAttribute; cabe: number };

export class Campamento3D implements Vista<DatoCampo> {
  readonly lista: Promise<unknown>;
  private u = comunes();
  private mat = comun(this.u);
  private tipos = new Map<Cosa, Tipo>();
  private astas: InstancedMesh;
  private telas: { m: Mesh<PlaneGeometry, MeshStandardMaterial>; va: IUniform<Vector3> }[] = [];
  private llamas: InstancedMesh;
  private brillos: InstancedMesh;
  private ruedos: Mesh<PlaneGeometry, MeshBasicMaterial>[] = [];
  private sol = new DirectionalLight("#ffe9c8", 3.3);
  private claro: DirectionalLight | undefined;
  private lumbre = new PointLight("#ff9a4a", 0, 15, 1.5);
  private nubes: InstancedMesh;
  private uNube = { value: new Vector4(0, 0, 0, 1) };
  private columna = fuego(true);
  private pilar: Mesh;
  private cielo = paisaje(this.u);
  private uPisado: IUniform<Texture | null> = { value: null };
  private uRuido = { value: ruido() as Texture };
  private suyo = ruedo();
  /** Con tres tribus, la de adelante necesita lugar: el tabernáculo va un poco más atrás. */
  private casa = new Group();
  private tierra!: Mesh<PlaneGeometry, MeshStandardMaterial>;
  private mancha = redondel("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  private rollo: Group;
  private calidad: Calidad;
  private propios: { dispose(): void }[] = [];
  private lector = new TextureLoader();
  private sitios: Sitio[] = [];
  private niveles: number[] = [];
  private dato: DatoCampo | null = null;
  private clave = "";
  private forma: Forma = "media";
  private orillas: Orillas = { arriba: 0, abajo: 0, lados: 0 };
  private meta = [1, 1, 1, 1];
  private alegria = [0, 0, 0, 0];
  private junto = 0;
  private marcha = 0;
  private vecesMarcha = 0;
  /** Dónde quedó parada cada una que salió; vacío mientras caminan. */
  private llego = new Map<number, Vector3>();
  private soltada = false;
  private hojaBandera = new PlaneGeometry(TELA.ancho, TELA.alto, 22, 7).translate(TELA.ancho / 2, 0, 0);
  private mundo: Group;

  constructor(private e: Escena) {
    const g = (this.mundo = e.mundo);
    e.camara.fov = 35;
    e.camara.far = 140;
    // el sol propio, parejo para toda la maqueta (el de las mesas es una lámpara que se abre en cono)
    e.sol.visible = false;
    this.claro = e.scene.children.find((o): o is DirectionalLight => o instanceof DirectionalLight);
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sol.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 4, far: 40 });
    this.sol.shadow.bias = -0.0005;
    this.sol.shadow.normalBias = 0.02;
    this.sol.shadow.radius = 3;
    e.scene.add(this.sol, this.sol.target, this.lumbre);

    const fondo = new Mesh(new PlaneGeometry(1, 1), this.cielo);
    fondo.frustumCulled = false;
    fondo.renderOrder = -10;
    g.add(fondo);
    this.suelo();

    const casa = this.casa;
    casa.rotation.y = GIRO;
    casa.scale.setScalar(TALLA);
    for (const f of [atrio(), morada()]) casa.add(this.echa(new Mesh(f, this.mat)));
    g.add(casa);

    this.astas = this.echa(new InstancedMesh(asta(), this.mat, 4));
    this.astas.geometry.setAttribute("aDe", new InstancedBufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 2, 0, 0, 3, 0, 0]), 3));
    this.llamas = new InstancedMesh(new PlaneGeometry(1, 1).translate(0, 0.5, 0), llamas(this.u), 13);
    this.brillos = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: this.mancha, color: "#ff8a3a", transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false }), 13);
    this.nubes = this.haceNube();
    this.pilar = new Mesh(new PlaneGeometry(1.9, 6.4).translate(0, 3.2, 0), this.columna);
    this.pilar.renderOrder = 7;
    for (const m of [this.astas, this.llamas, this.brillos, this.nubes]) m.frustumCulled = false;
    this.brillos.renderOrder = 2;
    this.llamas.renderOrder = 6;
    g.add(this.astas, this.brillos, this.llamas, this.nubes, this.pilar);
    this.rollo = this.haceRollo();
    g.add(this.rollo);

    this.calidad = new Calidad(e, (si) => (this.sol.castShadow = si));
    if (!e.quieto) e.alPaso = this.paso;
    this.lista = Promise.all([this.figuras(), this.fondo(), new Promise((si) => setTimeout(si, 30))]);
  }
  private echa<T extends Mesh>(m: T): T {
    m.castShadow = m.receiveShadow = true;
    return m;
  }

  // ---------------------------------------------------------------- el lugar
  private foto(ruta: string): Promise<Texture | null> {
    return new Promise((si) => this.lector.load(ruta, (t) => {
      if (this.soltada) return t.dispose(), si(null);
      t.colorSpace = SRGBColorSpace;
      this.propios.push(t);
      si(t);
    }, undefined, () => si(null)));
  }
  /** Dunas suaves alrededor; donde se acampa, llano. */
  private altura(x: number, z: number) {
    // llano hasta donde llegan los campamentos de las puntas, y adelante del todo, donde se para la marcha (su ruedo va a ras del suelo)
    const k = 1 - Math.exp(-Math.max(0, Math.hypot(x / 1.78, z + 0.4) - 7.4) * 0.3), cerca = Math.max(0, Math.min(1, (z - 1) / 5));
    return k * mezcla(0.5 + 0.75 * Math.sin(x * 0.32 + z * 0.22) + 0.5 * Math.sin(x * 0.15 - z * 0.41 + 2) + 0.16 * Math.sin(x * 0.9 + z * 0.5), 0, cerca);
  }
  private suelo() {
    const g = new PlaneGeometry(74, 56, 74, 56).rotateX(-Math.PI / 2).translate(0, 0, -3), p = g.getAttribute("position"), uv = g.getAttribute("uv");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      p.setY(i, this.altura(x, z));
      uv.setXY(i, x / 3.6, z / 3.6);
    }
    g.computeVertexNormals();
    const t = this.lector.load(`${V1}campo/t-arena.webp`, () => this.e.pide());
    t.wrapS = t.wrapT = RepeatWrapping;
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    const m = (this.tierra = new Mesh(g, arena(t, this.uPisado)));
    m.receiveShadow = true;
    m.renderOrder = -5;
    this.propios.push(t, m.material);
    this.mundo.add(m);
  }
  private async fondo() {
    const cual = this.e.alto > this.e.ancho ? "alto" : "ancho", t = await this.foto(`${V1}mesa3d/f-campamento-${cual}.webp`);
    if (!t) return;
    this.cielo.uniforms.uFoto.value = t;
    this.cielo.uniforms.uHay.value = 1;
    this.horizonte();
  }
  /** Pone el horizonte de la pintura donde el desierto de la maqueta se deshace. */
  private horizonte() {
    const t = this.cielo.uniforms.uFoto.value as Texture | null, im = t?.image as { width: number; height: number } | undefined, e = this.e;
    const y = 1 - e.proyecta(P.set(0, 0.6, -17)).y / e.alto, r = im ? im.width / im.height : 1.78, a = e.ancho / e.alto;
    // la foto cubre el ancho; si la pantalla es más alta que lo que da, se agranda
    const ancho = Math.min(0.9, (a / r) * 1.6), alto = (ancho * r) / a;
    this.cielo.uniforms.uVa.value.set(y, HORIZONTE, ancho, alto);
  }
  private haceNube(): InstancedMesh {
    const copos: [number, number, number, number][] = [];
    // cubre la morada y sube derecha, como una columna (Éxodo 13:21; 40:34)
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 13), x = Math.cos(a) * r * 0.72, z = Math.sin(a) * r * 1.2; copos.push([x * Math.cos(GIRO) + z * Math.sin(GIRO), 1.28 + (1 - r) * 0.34, z * Math.cos(GIRO) - x * Math.sin(GIRO), 1.02 + suerte(i + 40) * 0.3]); }
    for (let i = 0; i < 22; i++) { const k = i / 21, a = i * 2.4, r = (0.34 - 0.1 * k) * (0.6 + suerte(i + 4) * 0.6); copos.push([Math.cos(a) * r, 1.6 + k * 4.7, Math.sin(a) * r * 0.8, 1.42 - 0.3 * Math.sin(k * Math.PI) + suerte(i + 60) * 0.34 + k * 0.3]); }
    // de atrás hacia adelante: la cámara casi no se mueve, así que el orden no cambia
    copos.sort((a, b) => a[2] - b[2]);
    const g = new PlaneGeometry(1, 1), m = new InstancedMesh(g, nube(this.u, this.uRuido, this.uNube), copos.length);
    g.setAttribute("aCopo", new InstancedBufferAttribute(new Float32Array(copos.flatMap((c, i) => [c[3], suerte(i + 3)])), 2));
    copos.forEach(([x, y, z], i) => m.setMatrixAt(i, M.makeTranslation(x, y, z)));
    m.renderOrder = 8;
    return m;
  }
  /** La pregunta que pasa de una tribu a otra: un rollo con su luz. */
  private haceRollo(): Group {
    const g = new Group(), luz = new Mesh(new PlaneGeometry(1.5, 1.5), new MeshBasicMaterial({ map: this.mancha, color: "#ffc766", transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false, toneMapped: false })), r = new Group();
    const papel = new MeshStandardMaterial({ color: "#f6e6c4", roughness: 0.6, emissive: "#c98a30", emissiveIntensity: 0.35 }), vara = new MeshStandardMaterial({ color: "#8a5a2c", roughness: 0.5 });
    const cil = (a: number, l: number, m: Material, x: number) => { const c = new Mesh(new CylinderGeometry(a, a, l, 14), m); c.position.x = x; r.add(c); };
    cil(0.085, 0.5, papel, -0.1);
    cil(0.085, 0.5, papel, 0.1);
    cil(0.03, 0.7, vara, -0.1);
    cil(0.03, 0.7, vara, 0.1);
    r.rotation.x = -0.5;
    luz.renderOrder = 9;
    g.add(luz, r);
    g.visible = false;
    this.propios.push(papel, vara, luz.material);
    return g;
  }

  // ---------------------------------------------------------------- lo que se repite
  private async figuras() {
    const f = await cargaFiguras(`${V1}preguntas/campamento`).catch(() => null), palma = await this.foto(`${V1}campo/p-palma.webp`);
    if (this.soltada) return;
    const mete = (c: Cosa, g: BufferGeometry, cuantas: number, m: Material = this.mat) => {
      const im = this.echa(new InstancedMesh(g, m, cuantas)), de = new InstancedBufferAttribute(new Float32Array(cuantas * 3), 3);
      g.setAttribute("aDe", de);
      im.frustumCulled = false;
      im.setColorAt(0, C.set("#fff"));
      im.count = 0;
      this.mundo.add(im);
      this.tipos.set(c, { m: im, una: [], de, cabe: cuantas });
    };
    mete("pabellon", tienda("#f4ead2", "#c9a25c", true), 4);
    mete("tienda", tienda("#ecdfc3", "#7d5a3c"), 4 * 14);
    mete("negra", tienda("#54413a", "#dcc79c"), 4 * 7);
    mete("gente", persona(), 4 * 42);
    mete("fogata", fogata(), 4 * 3);
    if (f) mete("oveja", bestia(f.get("oveja")!, false), 4 * 18), mete("camello", bestia(f.get("camello")!, true), 4 * 7);
    if (palma) {
      const r = 445 / 520, m = recorte(palma);
      this.propios.push(m);
      mete("palma", new PlaneGeometry(r, 1).translate(0, 0.49, 0), 4 * 4, m);
    }
    await this.alrededor();
    if (this.dato) this.siembra();
  }
  /** Lo que hay en el desierto, fuera de los campamentos: piedras, matas y alguna acacia. */
  private async alrededor() {
    const fotos = await Promise.all(["seca", "retama", "acacia"].map((n) => this.foto(`${V1}campo/p-${n}.webp`)));
    if (this.soltada) return;
    const lugares = Array.from({ length: 90 }, (_, i) => { const a = suerte(i + 300) * 6.283, r = 7.9 + suerte(i + 400) * 6.5; return [Math.cos(a) * r * 1.16, Math.sin(a) * r * 0.9 - 0.4, suerte(i + 500)] as const; }).filter(([, z]) => z < 6.4);
    const piedras = this.echa(new InstancedMesh(piedra(), this.mat, 46));
    piedras.geometry.setAttribute("aDe", new InstancedBufferAttribute(new Float32Array(46 * 3), 3));
    this.piedras = { m: piedras, en: lugares.slice(0, 46) };
    piedras.frustumCulled = false;
    this.mundo.add(piedras);
    fotos.forEach((f, n) => {
      if (!f) return;
      const m = recorte(f), im = f.image as { width: number; height: number }, r = im.width / im.height, van = lugares.slice(46).filter((_, i) => (n === 2 ? i % 9 === 0 : i % 9 !== 0 && i % 2 === n)), q = new InstancedMesh(new PlaneGeometry(r, 1).translate(0, 0.49, 0), m, van.length);
      this.propios.push(m);
      q.castShadow = true;
      q.frustumCulled = false;
      this.matas.push({ m: q, en: van.map(([x, z, s]) => new Vector4(x, this.altura(x, z) - 0.02, z, n === 2 ? 1.5 + s * 0.7 : 0.34 + s * 0.3)) });
      this.mundo.add(q);
    });
    this.ponMatas();
  }
  private matas: { m: InstancedMesh; en: Vector4[] }[] = [];
  private piedras: { m: InstancedMesh; en: (readonly [number, number, number])[] } | null = null;
  /** Lo que crece en el desierto, de cara a la cámara. Donde hay un campamento o pasa la marcha no queda ni una piedra. */
  private ponMatas() {
    const libre = (x: number, z: number, lejos: number) => this.sitios.every((s) => Math.hypot(s.x - x, s.z - z) > RADIO + lejos && Math.hypot(s.sale[0] - x, s.sale[1] - z) > 1.9);
    for (const { m, en } of this.matas) {
      en.forEach((p, i) => { const k = libre(p.x, p.z, p.w > 1 ? 3.2 : 0.3) ? p.w : 0; m.setMatrixAt(i, M.compose(P.set(p.x, p.y, p.z), this.e.camara.quaternion, S.set(i % 2 ? k : -k, k, k))); });
      m.instanceMatrix.needsUpdate = true;
    }
    if (!this.piedras) return;
    const { m, en } = this.piedras;
    en.forEach(([x, z, s], i) => m.setMatrixAt(i, M.compose(P.set(x, this.altura(x, z) - 0.03, z), Q.setFromAxisAngle(Y, s * 6), libre(x, z, 0.5) ? S.set(0.16 + s * s * 0.42, 0.12 + s * s * 0.3, 0.16 + s * 0.3) : S.setScalar(0))));
    m.instanceMatrix.needsUpdate = true;
  }
  /** Pone cada cosa en su campamento, ya crecida hasta su nivel. */
  private siembra() {
    const d = this.dato;
    if (!d || !this.tipos.size) return;
    for (const t of this.tipos.values()) t.una = [];
    d.tribus.forEach((t, n) => {
      const s = this.sitios[n], suya = C.set(t.color).clone();
      campamento(n).forEach((p, i) => {
        const tipo = this.tipos.get(p.que);
        if (!tipo || tipo.una.length >= tipo.cabe) return;
        const k = suerte(n * 97 + i * 3.1), x = s.x + p.x, z = s.z + p.z;
        if (p.que === "oveja") C.set(LANA[Math.floor(k * LANA.length)]);
        else if (p.que === "gente" && k > 0.62) C.set(ROPA[i % ROPA.length]);
        else if (p.que === "palma") C.setScalar(0.92 + k * 0.16);
        else C.copy(suya).offsetHSL((k - 0.5) * 0.02, 0, (k - 0.5) * 0.07);
        tipo.una.push({ ...p, x, z, x0: x, z0: z, campo: n, k: p.nivel <= this.niveles[n] ? 1 : 0, suerte: k, color: C.clone(), en: -1 });
      });
    });
    for (const t of this.tipos.values()) this.ordena(t);
    this.fuegos();
    this.e.pide();
  }
  /** Lo que ya creció va seguido, al principio: lo demás ni se dibuja. */
  private ordena(t: Tipo) {
    let j = 0;
    for (const a of t.una) {
      a.en = a.k > 0 ? j++ : -1;
      if (a.en < 0) continue;
      t.de.setXYZ(a.en, a.campo, a.suerte, a.que === "gente" ? 1 : a.que === "oveja" || a.que === "camello" ? 2 : 0);
      t.m.setColorAt(a.en, a.color);
      this.pone(t, a);
    }
    t.m.count = j;
    t.m.instanceMatrix.needsUpdate = t.de.needsUpdate = t.m.instanceColor!.needsUpdate = true;
  }
  private pone(t: Tipo, a: Una) {
    if (a.en < 0) return;
    // brinca: se estira hacia arriba, se pasa un poco y se asienta
    const k = a.k, alto = k >= 1 ? 1 : 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2, ancho = k >= 1 ? 1 : mezcla(0.5, 1, sale(Math.min(1, k * 1.5))), y = k >= 1 ? 0 : Math.sin(Math.min(1, k * 1.25) * Math.PI) * 0.16;
    if (a.que === "palma") Q.copy(this.e.camara.quaternion);
    else Q.setFromAxisAngle(Y, a.giro);
    t.m.setMatrixAt(a.en, M.compose(P.set(a.x, y, a.z), Q, S.set(a.tam * ancho * (a.que === "palma" && a.suerte > 0.5 ? -1 : 1), a.tam * alto, a.tam * ancho)));
  }
  private ponTodas(que: Cosa) {
    const t = this.tipos.get(que);
    if (!t) return;
    for (const a of t.una) this.pone(t, a);
    t.m.instanceMatrix.needsUpdate = true;
  }
  /** Las llamas y su luz en el suelo: una por fogata crecida, y la del altar. */
  private fuegos() {
    const t = this.tipos.get("fogata"), ll = new Float32Array(26);
    let j = 0;
    const pon = (x: number, y: number, z: number, alto: number, luz: number, s: number) => {
      this.llamas.setMatrixAt(j, M.makeTranslation(x, y, z));
      ll.set([alto, s], j * 2);
      this.brillos.setMatrixAt(j++, M.makeScale(luz, 1, luz).setPosition(x, 0.03 + y * 0.1, z));
    };
    const a = 1.52 * TALLA;
    pon(Math.sin(GIRO) * a, 0.3, Math.cos(GIRO) * a + this.casa.position.z, 0.46, 1.5, 0.3);
    t?.una.forEach((f) => f.k > 0 && pon(f.x, 0.02, f.z, (f.nivel ? 0.3 : 0.44) * f.k, (f.nivel ? 1.7 : 2.8) * f.k, f.suerte));
    for (let i = j; i < 13; i++) this.llamas.setMatrixAt(i, NADA), this.brillos.setMatrixAt(i, NADA);
    this.llamas.geometry.setAttribute("aLlama", new InstancedBufferAttribute(ll, 2));
    this.llamas.instanceMatrix.needsUpdate = this.brillos.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------- lo que pasa en la partida
  pon(d: DatoCampo, primera: boolean) {
    const antes = this.dato, clave = d.tribus.map((t) => `${t.n}:${t.id}:${t.color}`).join();
    this.dato = d;
    const niveles = d.tribus.map((t) => nivelDe(t.puntos));
    if (clave !== this.clave) {
      this.clave = clave;
      this.niveles = niveles;
      this.acomoda();
    } else if (niveles.some((n, i) => n !== this.niveles[i])) this.crece(niveles, primera);
    const fin = d.fase === "fin", robo = d.fase === "robo", lugar = (n: number) => d.tribus.findIndex((t) => t.n === n), turno = d.turno === null ? -1 : lugar(d.turno), ganan = d.fase === "revelar" ? (d.suman ?? (d.gano ? [d.gano.tribu] : [])).map(lugar) : [];
    d.tribus.forEach((t, i) => {
      const suya = ganan.length ? ganan.includes(i) : robo ? i !== turno : i === turno;
      this.meta[i] = fin ? (d.ganadoras.includes(t.n) ? 1 : 0.5) : d.fase === "preparar" || (turno < 0 && !ganan.length) ? 0.5 : suya ? 1 : 0.1;
      this.alegria[i] = fin ? (d.ganadoras.includes(t.n) ? 1 : 0.35) : ganan.includes(i) ? 1 : 0;
    });
    if (this.e.quieto || primera) this.alumbra(1);
    if (!primera && ganan.length && (antes?.fase !== "revelar" || !(antes.gano || antes.suman?.length))) ganan.forEach((i, k) => this.celebra(i, !d.suman && d.gano?.como === "robo" ? turno : -1, k * 260));
    if (fin !== !!this.vecesMarcha) fin ? this.sale(d, primera) : this.vuelve();
    this.mira(primera ? 0 : 900);
    this.e.pide();
  }
  /** Cambiaron las tribus o la forma de la pantalla: cada una a su sitio, con su bandera. */
  private acomoda() {
    const d = this.dato!, n = d.tribus.length;
    this.sitios = sitios(d.tribus.map((t) => t.id), this.forma);
    this.casa.position.z = fondoCasa(n, this.forma);
    this.encima();
    for (const t of this.telas) this.mundo.remove(t.m), t.m.material.map?.dispose(), t.m.material.dispose();
    for (const r of this.ruedos) this.mundo.remove(r), r.geometry.dispose(), r.material.dispose();
    this.ruedos = [];
    this.telas = d.tribus.map((t, i) => {
      const va = { value: new Vector3(suerte(i + 2) * 9, 0.4, 0) }, m = new Mesh(this.hojaBandera, bandera(this.u, bordado(t.color, null, tribuDe(t.id)?.icono ?? ""), va));
      m.castShadow = true;
      m.frustumCulled = false;
      this.mundo.add(m);
      const r = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: this.suyo, color: C.set(t.color).clone().lerp(new Color("#ffe2a0"), 0.5), transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, toneMapped: false }));
      r.position.set(this.sitios[i].x, 0.02, this.sitios[i].z + 0.1);
      r.scale.setScalar(this.ruedoDe(i));
      r.renderOrder = 1;
      this.ruedos.push(r);
      this.mundo.add(r);
      void this.emblema(t.id).then((im) => {
        if (!im || this.soltada || !this.telas.some((x) => x.m === m)) return;
        m.material.map?.dispose();
        m.material.map = bordado(t.color, im, "");
        this.e.pide();
      });
      return { m, va };
    });
    this.ponAstas();
    this.uPisado.value?.dispose();
    this.uPisado.value = pisadas(this.sitios, RADIO, { ancho: ATRIO.ancho * TALLA, largo: ATRIO.largo * TALLA, giro: GIRO, z: this.casa.position.z });
    for (let i = 0; i < 4; i++) { const s = this.sitios[i], f = this.u.uFogatas.value[i]; s ? f.set(s.x + 0.13, 0.3, s.z + 0.5, 0.34) : f.set(0, -9, 0, 0); }
    for (let i = n; i < 4; i++) (this.meta[i] = 0), (this.alegria[i] = 0);
    this.siembra();
    this.ponMatas();
    // si giran el teléfono durante la marcha, los de adelante siguen adelante
    if (this.vecesMarcha) this.sale(d, true);
  }
  /** La nube, su fuego y su luz, sobre la morada. */
  private encima() {
    const x = Math.sin(GIRO) * MORADA.z * TALLA, z = Math.cos(GIRO) * MORADA.z * TALLA + this.casa.position.z;
    this.uNube.value.set(x, 0, z, 1);
    this.pilar.position.set(x, 0.85, z);
    this.lumbre.position.set(x, 2.6, z + 0.9);
    this.u.uFogatas.value[4].set(x, 3, z + 0.4, 0);
  }
  private emblemas = new Map<string, Promise<HTMLImageElement | null>>();
  private emblema(id: string) {
    let p = this.emblemas.get(id);
    if (!p) {
      p = new Promise((si) => { const im = new Image(); im.onload = () => si(im); im.onerror = () => si(null); im.src = `${V1}tribus/${id}.webp`; });
      this.emblemas.set(id, p);
    }
    return p;
  }
  /** Las banderas en su asta. `va`: las que ya salieron en la marcha, y dónde van. */
  private ponAstas(va: (Vector3 | null)[] = []) {
    for (let i = 0; i < 4; i++) {
      const s = this.sitios[i], q = va[i];
      if (!s) { this.astas.setMatrixAt(i, NADA); continue; }
      const x = (q?.x ?? s.x) - TELA.ancho / 2 + 0.06, z = q?.z ?? s.z + 0.02, y = q?.y ?? 0;
      this.astas.setMatrixAt(i, M.makeTranslation(x, y, z));
      this.telas[i]?.m.position.set(x + 0.02, y + ASTA - 0.08 - TELA.alto / 2, z);
    }
    this.astas.instanceMatrix.needsUpdate = true;
  }
  private ruedoDe = (i: number) => RADIO * mezcla(1.5, 2.16, Math.sqrt((this.niveles[i] ?? 0) / NIVELES));
  private crece(niveles: number[], yaMismo: boolean) {
    const antes = this.niveles;
    this.niveles = niveles;
    this.ruedos.forEach((r, i) => { const de = r.scale.x, a = this.ruedoDe(i); this.e.anima(yaMismo ? 0 : 900, (k) => r.scale.setScalar(mezcla(de, a, suave(k))), undefined, yaMismo ? 0 : 300); });
    for (const t of this.tipos.values())
      t.una.forEach((a, i) => {
        const debe = a.nivel <= niveles[a.campo] ? 1 : 0;
        if (debe === (a.nivel <= antes[a.campo] ? 1 : 0)) return;
        if (!debe || yaMismo || this.e.quieto) { a.k = debe; return; }
        const orden = (a.nivel - antes[a.campo] - 1) * 260 + (a.que === "tienda" || a.que === "negra" ? 0 : 190 + 90 * (i % 3));
        this.e.anima(560, (k) => {
          // pudo empezar otra partida mientras esta crecía
          if (a.nivel > this.niveles[a.campo]) return;
          const nueva = a.k <= 0;
          a.k = Math.max(0.001, k);
          nueva ? this.ordena(t) : this.pone(t, a);
          t.m.instanceMatrix.needsUpdate = true;
          if (a.que === "fogata") this.fuegos();
        }, undefined, 280 + orden);
        if (a.que === "tienda" || a.que === "negra") chispas(this.e, this.mancha, P.set(a.x, 0.1, a.z), { cuantas: 12, color: "#ffdca0", tam: 0.2, fuerza: 0.72, ms: 900, espera: 420 + orden });
      });
    for (const t of this.tipos.values()) this.ordena(t);
    this.fuegos();
  }
  private celebra(i: number, de: number, luego: number) {
    const s = this.sitios[i];
    if (!s || this.e.quieto) return;
    const fiesta = (espera: number) => { for (let k = 0; k < 3; k++) chispas(this.e, this.mancha, P.set(s.x + (k - 1) * 0.9, 1.2 + (k % 2) * 0.5, s.z + 0.4), { cuantas: 18, color: k % 2 ? "#ffe9b0" : this.dato!.tribus[i].color, tam: 0.26, fuerza: 1.15, ms: 1300, espera: espera + k * 110 }); };
    const d = this.sitios[de];
    if (!d) return fiesta(160 + luego);
    // el rollo de la pregunta pasa de un campamento al otro
    const a = new Vector3(d.x, 1.4, d.z + 0.3), b = new Vector3(s.x, 1.1, s.z + 0.5), r = this.rollo;
    let ultima = 0;
    this.e.anima(1050, (k0) => {
      const k = suave(k0);
      r.visible = k0 < 1;
      r.position.lerpVectors(a, b, k).setY(mezcla(a.y, b.y, k) + Math.sin(k * Math.PI) * 2.3);
      r.children[0].quaternion.copy(this.e.camara.quaternion);
      r.children[1].rotation.z = k * 9;
      if (k0 - ultima > 0.07) (ultima = k0), chispas(this.e, this.mancha, r.position, { cuantas: 5, color: "#ffd27a", tam: 0.2, fuerza: 0.3, ms: 700 });
    }, () => (r.visible = false));
    fiesta(1000);
  }

  // ---------------------------------------------------------------- la marcha
  private sale(d: DatoCampo, yaMismo: boolean) {
    const van = d.tribus.flatMap((t, i) => (d.ganadoras.includes(t.n) ? [i] : []));
    this.vecesMarcha++;
    const quien = this.vecesMarcha, gente = ["gente", "camello", "oveja"] as const;
    // quienes la siguen: los de su campamento que ya estaban, hasta doce personas, dos camellos y unas ovejas
    const fila: { a: Una; puesto: number; lado: number }[] = [];
    van.forEach((c) => {
      const hay = new Map(gente.map((q) => [q, (this.tipos.get(q)?.una ?? []).filter((a) => a.campo === c && a.k >= 1)]));
      let va = 0.3;
      for (const q of ["gente", "gente", "camello", "gente", "gente", "camello", "gente", "oveja", "gente"] as const) {
        const par = hay.get(q)!.splice(0, q === "camello" ? 1 : 2);
        if (!par.length) continue;
        va += q === "camello" ? 0.62 : 0.42;
        par.forEach((a, i) => fila.push({ a, puesto: va, lado: par.length === 1 ? 0 : i ? 0.26 : -0.26 }));
        if (q === "camello") va += 0.24;
      }
    });
    const xs = lugaresDeMarcha(van.map((c) => this.sitios[c]));
    const caminos = new Map(van.map((c, j) => {
      const s = this.sitios[c], x = xs[j], z = s.sale[1];
      const p0 = new Vector3(s.x, 0, s.z), p2 = new Vector3(x, 0, z), m = new Vector3(mezcla(s.x, x, 0.4), 0, Math.max(s.z, z) + (s.atras ? -0.4 : 0.9));
      const en = (k: number, o: Vector3) => o.set(0, 0, 0).addScaledVector(p0, (1 - k) ** 2).addScaledVector(m, 2 * k * (1 - k)).addScaledVector(p2, k * k);
      let largo = 0;
      const a = new Vector3(), b = new Vector3();
      for (let i = 1; i <= 20; i++) largo += en((i - 1) / 20, a).distanceTo(en(i / 20, b));
      return [c, { en, largo }] as const;
    }));
    const nube0 = this.uNube.value.clone(), va: (Vector3 | null)[] = [null, null, null, null], q = new Vector3(), w = new Vector3();
    const mueve = (k0: number) => {
      if (quien !== this.vecesMarcha) return;
      this.marcha = k0;
      const k = k0 < 1 ? 1 - (1 - k0) ** 1.6 : 1;
      const sube = suave(Math.min(1, k0 * 1.6));
      this.uNube.value.set(nube0.x * (1 - sube * 0.4), sube * 1.3, nube0.z + suave(k0) * 1.9, 1);
      this.pilar.position.set(this.uNube.value.x, 0.85 + sube * 1.3, this.uNube.value.z);
      for (const [c, { en, largo }] of caminos) {
        va[c] = (va[c] ?? new Vector3()).copy(en(k, q));
        this.ruedos[c]?.position.set(q.x, 0.02, q.z);
        va[c]!.y = k0 < 1 && k0 > 0 ? Math.abs(Math.sin(k0 * 46)) * 0.035 : 0;
        for (const f of fila) {
          if (f.a.campo !== c) continue;
          // cada uno sale cuando le toca y va detrás de su bandera
          const suyo = Math.max(0, k - f.puesto / largo), x0 = f.a.x0, z0 = f.a.z0;
          en(suyo, q);
          en(Math.min(1, suyo + 0.03), w);
          const dx = w.x - q.x, dz = w.z - q.z, l = Math.hypot(dx, dz) || 1, junto = suave(Math.min(1, suyo * 5 + (k0 > 0.1 ? Math.min(1, (k0 - 0.1) * 4) * 0.5 : 0)));
          f.a.x = mezcla(x0, q.x + (-dz / l) * f.lado, junto);
          f.a.z = mezcla(z0, q.z + (dx / l) * f.lado, junto);
          if (junto > 0.3) f.a.giro = Math.atan2(dx, dz) - (f.a.que === "gente" ? 0 : Math.PI / 2);
        }
      }
      this.ponAstas(va);
      for (const c of gente) this.ponTodas(c);
    };
    const llega = () => { if (quien === this.vecesMarcha) for (const [c, { en }] of caminos) this.llego.set(c, en(1, new Vector3())); };
    this.llego.clear();
    if (yaMismo || this.e.quieto) return mueve(1), llega();
    // al llegar, su letrero se muda con ella
    this.e.anima(5600, mueve, () => (llega(), this.mira(0)), 500);
  }
  private vuelve() {
    this.vecesMarcha = 0;
    this.marcha = 0;
    this.llego.clear();
    this.encima();
    for (const t of this.tipos.values()) for (const a of t.una) (a.x = a.x0), (a.z = a.z0);
    this.ruedos.forEach((r, i) => r.position.set(this.sitios[i].x, 0.02, this.sitios[i].z + 0.1));
    this.ponAstas();
    this.siembra();
  }

  // ---------------------------------------------------------------- la luz y el paso del tiempo
  private alumbra(k: number) {
    const a = this.u.uAviva.value, f = this.u.uFiesta.value;
    for (let i = 0; i < 4; i++) {
      a.setComponent(i, mezcla(a.getComponent(i), this.meta[i], k));
      f.setComponent(i, mezcla(f.getComponent(i), this.alegria[i], k));
      const late = this.dato?.fase === "robo" && this.meta[i] === 1 ? 0.75 + 0.25 * Math.sin(this.u.uT.value * 4.4) : 1, v = Math.max(0, (a.getComponent(i) - 0.5) * 2);
      const r = this.ruedos[i], t = this.telas[i];
      if (r) r.material.opacity = v * late * mezcla(0.42, 0.5, this.u.uNoche.value);
      if (t) (t.va.value.y = v * late), (t.va.value.z = f.getComponent(i));
    }
  }
  private paso = (dt: number): boolean => {
    this.junto += dt;
    // lo que se mueve solo va a 30 cuadros por segundo: así no gasta la batería
    if (this.junto < 30) return false;
    this.calidad.cuida(this.junto, 33.4);
    const s = Math.min(100, this.junto) / 1000, u = this.u;
    this.junto = 0;
    u.uT.value += s;
    this.columna.userData.t.value = u.uT.value;
    this.alumbra(Math.min(1, s * 5));
    for (let i = 0; i < 4; i++) { const f = u.uFogatas.value[i]; if (this.sitios[i]) f.w = (0.3 + 0.05 * Math.sin(u.uT.value * 11 + i * 2) + 0.03 * Math.sin(u.uT.value * 17.3 + i)) * u.uNoche.value; }
    (this.brillos.material as MeshBasicMaterial).opacity = mezcla(0.1, 0.5 + 0.05 * Math.sin(u.uT.value * 9.1), u.uNoche.value);
    return true;
  };
  noche(si: boolean, ms: number) {
    const de = this.u.uNoche.value, a = si ? 1 : 0;
    this.e.anima(ms, (k) => this.hora(mezcla(de, a, k)));
    if (!ms) this.e.avanza(0);
  }
  private hora(n: number) {
    const e = this.e;
    this.u.uNoche.value = n;
    this.sol.color.set("#ffe6c2").lerp(C.set("#7f9dff"), n);
    this.sol.intensity = mezcla(3.5, 1.8, n);
    this.tierra.material.color.set("#fbdcbc").lerp(C.set("#5c84ff"), n);
    this.sol.position.set(mezcla(-10, -7, n), mezcla(11.5, 15, n), mezcla(7.5, 5, n));
    if (this.claro) this.claro.intensity = mezcla(0.5, 0.12, n);
    e.scene.environmentIntensity = mezcla(0.48, 0.14, n);
    this.lumbre.intensity = n * 15;
    this.u.uFogatas.value[4].w = n * 0.42;
    for (let i = 0; i < 4; i++) if (this.sitios[i]) this.u.uFogatas.value[i].w = n * 0.32;
    (this.brillos.material as MeshBasicMaterial).opacity = mezcla(0.1, 0.5, n);
    this.pilar.visible = n > 0.02;
    this.columna.opacity = n;
    e.pide();
  }

  // ---------------------------------------------------------------- la cámara
  private encuadre(): [Vector3[], Mirada] {
    const d = this.dato, n = this.sitios.length, e = this.e, a = e.ancho / e.alto, ps: Vector3[] = [];
    // mientras los campamentos son chicos, de más cerca; al final, la marcha es lo que se mira
    const lleno = Math.sqrt(Math.max(0, ...this.niveles) / NIVELES), fin = d?.fase === "fin", w = fin ? 0.9 : mezcla(1.75, RADIO + 0.12, lleno), hondo = fin ? 1 : mezcla(1.35, 2, lleno);
    for (const s of this.sitios) {
      ps.push(new Vector3(s.x - w * 0.8, 0, s.z + hondo), new Vector3(s.x + w * 0.8, 0, s.z + hondo), new Vector3(s.x - w, 0, s.z - 1.6), new Vector3(s.x + w, 0, s.z - 1.6), new Vector3(s.x - 1, ASTA + 0.1, s.z), new Vector3(s.x + 1, ASTA + 0.1, s.z));
    }
    const z = this.casa.position.z;
    ps.push(new Vector3(-1.9, 0, 3 + z), new Vector3(1.9, 0, 3 + z), new Vector3(0, this.forma === "franja" ? 2.6 : this.forma === "baja" ? 3.4 : 4, z - 0.6));
    // se inclina un poco hacia quien responde (o hacia quien acertó)
    const i = d ? d.tribus.findIndex((t) => t.n === (d.fase !== "revelar" ? d.turno : d.suman ? (d.suman.length === 1 ? d.suman[0] : null) : (d.gano?.tribu ?? d.turno))) : -1, s = d && d.fase !== "fin" && d.fase !== "preparar" ? this.sitios[i] : undefined;
    // la que gana, entera: su gente, su ruedo y su bandera
    const van = fin ? this.sitios.filter((_, k) => d.ganadoras.includes(d.tribus[k].n)) : [];
    lugaresDeMarcha(van).forEach((x, j) => { const z = van[j].sale[1]; ps.push(new Vector3(x - 1.5, 0, z), new Vector3(x + 1.5, 0, z), new Vector3(x, 0, z + 1.1), new Vector3(x + 1.5, ASTA + 0.1, z)); });
    return [ps, { alto: this.forma === "alta" ? 44 : this.forma === "baja" ? 25 : this.forma === "franja" ? 21 : mezcla(36, 25, Math.min(1, Math.max(0, (a - 1.3) / 0.5))) - (fin ? 4 : 0), giro: s ? Math.max(-5, Math.min(5, s.x * 1.3)) : 0 }];
  }
  /** Los letreros: adelante, al pie del campamento; atrás, sobre la bandera. */
  private mira(ms: number) {
    const d = this.dato, e = this.e;
    if (!d || !this.sitios.length) return;
    const [ps, m] = this.encuadre(), o = { arriba: this.orillas.arriba + (this.sitios.some((s) => s.atras) ? 30 : 6), abajo: this.orillas.abajo + (e.ancho > 760 ? 36 : 26), lados: this.orillas.lados + 4 };
    // los de adelante llevan su letrero debajo, y los de atrás, sobre su bandera
    const baja = mezcla(1.6, 2.25, Math.sqrt(Math.max(0, ...this.niveles) / NIVELES));
    const p = e.llegara(this.sitios.map((s, i) => this.llego.has(i) ? this.llego.get(i)!.clone().setY(0).add(new Vector3(0, 0, 1.15)) : (s.atras ? new Vector3(s.x, ASTA + 0.1, s.z) : new Vector3(s.x, 0, s.z + baja))), ps, m, o);
    d.avisa(p.map((q, i) => ({ n: d.tribus[i].n, x: Math.round(Math.min(e.ancho - 56, Math.max(56, q.x))), y: Math.round(Math.min(e.alto - 15, Math.max(15, q.y + (this.sitios[i].atras && !this.llego.has(i) ? -16 : 12)))) })));
    e.encuadra(ps, m, o, ms);
  }
  encuadra(o: Orillas, ms: number) {
    const e = this.e, forma = formaDe(e.ancho, e.alto, o);
    this.orillas = o;
    if (forma !== this.forma) {
      this.forma = forma;
      if (this.dato) this.acomoda();
    }
    this.calidad.pon();
    this.mira(ms);
    this.horizonte();
    this.ponTodas("palma");
    this.ponMatas();
  }

  suelta() {
    this.soltada = true;
    this.e.alPaso = null;
    for (const t of this.telas) t.m.material.map?.dispose(), t.m.material.dispose();
    this.hojaBandera.dispose();
    this.e.scene.traverse((o: Object3D) => {
      if (o instanceof InstancedMesh) o.dispose();
      const m = (o as Mesh).material as Material | undefined;
      m?.dispose?.();
    });
    for (const x of [this.mat, this.columna, this.cielo, this.mancha, this.suyo, this.uRuido.value, this.uPisado.value, this.sol.shadow, ...this.propios]) x?.dispose();
  }
}
