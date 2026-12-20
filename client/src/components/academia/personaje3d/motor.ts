// El motor 3D del personaje de estudio (docs/academia-personaje.md, 9-dic-2026). Se carga aparte (import dinámico):
// three.js no entra en el paquete de las páginas.
// - Arma la figura por piezas de Quaternius (CC0) sobre el esqueleto de la cabeza: cada malla de ropa o de pelo se
//   vuelve a atar a esos huesos por su nombre.
// - Viste y tiñe por el nombre del material: la piel y el pelo son texturas neutras con el color de cada quien; la
//   ropa lleva su textura y, si la prenda lo pide, un tinte en la GPU (./ropa.ts) o el uniforme (./uniforme.ts).
// - Le pone lo que lleva en la mano, en la cabeza, en los hombros y en el pecho (./accesorios.ts) midiendo su cuerpo.
// - La anima (reposo, gestos y la fiesta de un logro) y la retrata con luz de estudio: AgX, luz principal con sombra
//   suave, contorno frío y relleno cálido (docs/guia-visual.md).
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { RETRATOS_ALUMNO } from "@shared/academia-retratos";
import { COLORES_OJOS_3D, COLORES_PELO_3D, MAX_PECHO, PIELES_3D, type Aspecto } from "@shared/academia-personaje";
import { PLAN_GESTO, POSE_DE_MANO, ROPA, ropaDe, type Ropa, type Tinte, type Traje } from "./ropa";
import { CUELGA, accesorioDeCabeza, accesorioDeMano, banquito, cintaEstola, crearAura, materialEstola, prendedor, type Pieza } from "./accesorios";
import { hacerUniforme, medirEn, type Calca, type MedidasUniforme } from "./uniforme";
import { RelojCara, hacerCejas, hacerOjos, nuevoEstadoCara, type EstadoCara } from "./cara";
import { montarEstudio, type Estudio } from "./estudio";
import { Gestos, HECHOS, pesoGesto, type Lado } from "./gestos";
import { empezarVuelta, seguirVuelta, type Vuelta } from "./vuelta";

const RUTA = "/modelos/personaje/v1";
/** La cabeza un poco más grande que la de los modelos (v2). */
const ESCALA_CABEZA = 1.07;
/** Cuánto se mueven los ojos (en la textura) por cada radián que les falta para mirar. */
const MIRADA_X = 0.09;
const MIRADA_Y = 0.08;
/** Cuánto suben las cejas al sorprenderse (en el espacio de su malla). */
const CEJAS_ALTO = 0.06;
// (si cambia cómo se ve, sube VERSION_RETRATO en ./index.tsx: los retratos guardados en los aparatos se hacen de nuevo)

export type Encuadre = "cuerpo" | "medio" | "busto" | "cara" | "torso" | "pecho" | "piernas" | "pies" | "cabeza";

// ---------------------------------------------------------------- lo que se baja (una vez por visita)

let cargador: GLTFLoader | null = null;
const modelos = new Map<string, Promise<GLTF>>();
function modelo(nombre: string): Promise<GLTF> {
  let p = modelos.get(nombre);
  if (!p) {
    cargador ??= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    p = cargador.loadAsync(`${RUTA}/${nombre}.glb`);
    p.catch(() => modelos.delete(nombre));
    modelos.set(nombre, p);
  }
  return p;
}

const lector = new THREE.TextureLoader();
const texturas = new Map<string, Promise<THREE.Texture>>();
function textura(nombre: string): Promise<THREE.Texture> {
  let p = texturas.get(nombre);
  if (!p) {
    p = lector.loadAsync(`${RUTA}/tex/${nombre}.webp`).then((t) => {
      t.flipY = false;
      t.colorSpace = /-(neutra|neutro|color)$/.test(nombre) ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = 4;
      return t;
    });
    p.catch(() => texturas.delete(nombre));
    texturas.set(nombre, p);
  }
  return p;
}

/** Baja de antemano lo de una base (para que «Crea tu personaje» responda al momento). */
export function precargar(base: "h" | "m"): void {
  for (const n of [`${base}-cabeza`, "animaciones", `${base}-campesino-cuerpo`, `${base}-campesino-brazos`, `${base}-campesino-piernas`, `${base}-campesino-pies`]) void modelo(n).catch(() => null);
}

// ---------------------------------------------------------------- el tinte de la ropa (en la GPU)

const GLSL_HSV = `
vec3 tinteAHsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);float e=1.0e-10;return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)),d/(q.x+e),q.x);}
vec3 tinteDeHsv(vec3 c){vec4 K=vec4(1.,2./3.,1./3.,3.);vec3 p=abs(fract(c.xxx+K.xyz)*6.-K.www);return c.z*mix(K.xxx,clamp(p-K.xxx,0.,1.),c.y);}
`;
const GLSL_TINTE = `
#ifdef USE_MAP
{
  vec3 sr = pow(max(diffuseColor.rgb, vec3(0.0)), vec3(1.0 / 2.2));
  vec3 hsv = tinteAHsv(sr);
  float peso = 1.0;
  if (uTinteModo < 1.5) {
    float d = abs(fract(hsv.x - uTinteA.x + 0.5) - 0.5);
    peso = (1.0 - smoothstep(uTinteA.y * 0.6, uTinteA.y, d)) * smoothstep(uTinteA.z, uTinteA.z + 0.1, hsv.y);
  } else if (uTinteModo < 2.5) {
    peso = smoothstep(uTinteA.x, uTinteA.x + 0.12, hsv.z) * (1.0 - smoothstep(uTinteA.y, uTinteA.y + 0.12, hsv.y));
  }
  vec3 n = vec3(uTinteB.x < 0.0 ? hsv.x : uTinteB.x, clamp(hsv.y * uTinteB.y + uTinteB.w, 0.0, 1.0), clamp(hsv.z * uTinteB.z, 0.0, 1.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, pow(tinteDeHsv(n), vec3(2.2)), peso);
}
#endif
`;

function aplicarTinte(m: THREE.MeshStandardMaterial, t: Tinte) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uTinteModo = { value: t.modo };
    s.uniforms.uTinteA = { value: new THREE.Vector3(...t.a) };
    s.uniforms.uTinteB = { value: new THREE.Vector4(...t.b) };
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform float uTinteModo;\nuniform vec3 uTinteA;\nuniform vec4 uTinteB;\n${GLSL_HSV}`)
      .replace("#include <map_fragment>", `#include <map_fragment>\n${GLSL_TINTE}`);
  };
  m.customProgramCacheKey = () => "tinte-ropa";
}

// ---------------------------------------------------------------- de qué piezas se arma

type Parte = { archivo: string; ranura: "torso" | "piernas" | "pies" | "pelo" | "barba" | "capucha" | "hombros"; ropa?: Ropa };

function partesDe(a: Aspecto): Parte[] {
  const b = a.base;
  const torso = ropaDe(a.torso, "torso:estudio");
  const piernas = ropaDe(a.piernas, "piernas:estudio");
  const pies = ropaDe(a.pies, "pies:botas");
  const out: Parte[] = [
    { archivo: `${b}-${torso.traje}-cuerpo`, ranura: "torso", ropa: torso },
    { archivo: `${b}-${torso.traje}-brazos`, ranura: "torso", ropa: torso },
    { archivo: `${b}-${piernas.traje}-piernas`, ranura: "piernas", ropa: piernas },
    { archivo: pies.traje === "explorador" ? `${b}-explorador-botas` : `${b}-campesino-pies`, ranura: "pies", ropa: pies },
  ];
  // (la capucha tapa el pelo)
  const capucha = a.cabeza.startsWith("cabeza:capucha") ? ROPA[a.cabeza] : undefined;
  if (capucha) out.push({ archivo: `${b}-explorador-capucha`, ranura: "capucha", ropa: capucha });
  else out.push({ archivo: `pelo-${a.pelo}`, ranura: "pelo" });
  if (b === "h" && a.barba) out.push({ archivo: "barba", ranura: "barba" });
  if (a.hombros === "hombros:hombrera") out.push({ archivo: b === "h" ? "h-explorador-hombrera" : "m-explorador-hombreras", ranura: "hombros", ropa: ROPA["hombros:hombrera"] });
  return out;
}

type PideTextura = (nombre: string) => THREE.Texture;

function materialPara(nombre: string, parte: Parte | null, a: Aspecto, tex: PideTextura, cara: EstadoCara): THREE.MeshStandardMaterial {
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, ...o });
  const b = a.base;
  let m: THREE.MeshStandardMaterial;
  if (nombre === "piel-cabeza" || nombre === "piel-brazos") {
    const k = `${nombre === "piel-cabeza" ? "cabeza" : "brazos"}-${b}`;
    // (la piel con un brillo cálido en los bordes, como la luz que pasa por la piel)
    m = new THREE.MeshPhysicalMaterial({
      map: tex(`${k}-neutra`), normalMap: tex(`${k}-relieve`), roughnessMap: tex(`${k}-aspereza`), color: PIELES_3D[a.piel] ?? PIELES_3D[3],
      roughness: 0.92, metalness: 0, sheen: 0.5, sheenColor: new THREE.Color("#ff9d7e"), sheenRoughness: 0.5, specularIntensity: 0.55,
    });
  } else if (nombre === "ojos") {
    m = std({ map: tex("ojos-color"), normalMap: tex("ojos-relieve"), roughness: 0.1, envMapIntensity: 1.8 });
    const iris = COLORES_OJOS_3D[a.ojos ?? 0]?.color;
    hacerOjos(m, cara, new THREE.Color(PIELES_3D[a.piel] ?? PIELES_3D[3]), iris ? new THREE.Color(iris) : null);
  } else if (nombre === "cejas" || nombre === "pelo1" || nombre === "pelo2") {
    const colorPelo = (COLORES_PELO_3D[a.colorPelo] ?? COLORES_PELO_3D[2]).color;
    if (nombre === "cejas") {
      m = std({ map: tex(`pelo${b === "h" ? 1 : 2}-neutro`), color: colorPelo, roughness: 0.8 });
      hacerCejas(m, cara);
    } else {
      const n = nombre.slice(4);
      m = std({ map: tex(`pelo${n}-neutro`), normalMap: tex(`pelo${n}-relieve`), color: colorPelo, roughness: 0.55, side: THREE.DoubleSide });
    }
  } else if (nombre.startsWith("ropa-")) {
    const traje = nombre.slice(5) as Traje;
    const r = parte?.ropa;
    const propia = !!r && r.traje === traje;
    const orm = tex(`${traje}-orm`);
    m = std({ map: tex(`${propia ? r.tex : traje}-color`), normalMap: tex(`${traje}-relieve`), aoMap: orm, roughnessMap: orm, metalnessMap: orm, metalness: 1, aoMapIntensity: 0.9 });
    if (propia && r.uniforme) hacerUniforme(m, r.uniforme);
    else if (propia && r.tinte) aplicarTinte(m, r.tinte);
    if (propia && r.brillo) {
      m.emissive = new THREE.Color("#fff1d0");
      m.emissiveMap = m.map;
      m.emissiveIntensity = r.brillo;
    }
  } else {
    m = std({ color: "#b9b2a8" });
  }
  if(a.edadVisual===2 && ["pelo1","pelo2","cejas"].includes(nombre)) {
    m.color.lerp(new THREE.Color("#aea7a2"),nombre==="cejas"?.18:.44);
  }
  m.name = nombre;
  return m;
}

// ---------------------------------------------------------------- la figura

const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
/** Lo que dura un gesto (sus pasos, todos con sus segundos en los hechos a mano). */
const duracionPlan = (plan: { pasos: { seg?: number }[] }) => plan.pasos.reduce((s, p) => s + (p.seg ?? 0), 0);
const finito = (v: THREE.Vector3) => Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z);

type Medida = { cx: number; cz: number; frente: number; arriba: number; rx: number; rz: number };

export class Figura {
  readonly raiz = new THREE.Group();
  readonly aspecto: Aspecto;
  /** Hasta dónde llega (lo más alto de la cabeza, del pelo o de lo que lleva puesto). */
  alto = 1.75;
  private cuerpo: THREE.Object3D;
  private huesos = new Map<string, THREE.Bone>();
  private mezclador: THREE.AnimationMixer;
  private clips: THREE.AnimationClip[];
  private reposo!: THREE.AnimationAction;
  private actual: THREE.AnimationAction | null = null;
  private cola: { clip: string; seg?: number }[] = [];
  private finDePaso = 0;
  private reloj = 0;
  private enGesto: string | null = null;
  private mano: THREE.Object3D | null = null;
  private cuelga = false;
  private banco: THREE.Object3D | null = null;
  private vivos: ((t: number) => void)[] = [];
  private propios: THREE.Material[] = [];
  private geometrias: THREE.BufferGeometry[] = [];
  private torsoReposo: THREE.Vector3[] | null = null;
  /** Los botones y medallas puestos (el primero se mira de cerca en la miniatura del pecho). */
  private pines: THREE.Object3D[] = [];
  // ---- la vida (v2): la cara, la mirada y las manos
  private cara: EstadoCara = nuevoEstadoCara();
  private relojCara = new RelojCara(this.cara);
  /** Hacia dónde mira (en el mundo): la cámara. */
  private objetivo: THREE.Vector3 | null = null;
  /** El frente, lo de arriba y la izquierda de la cabeza, en el espacio de su hueso (medidos en reposo). */
  private ejesCabeza: { frente: THREE.Vector3; arriba: THREE.Vector3; izquierda: THREE.Vector3 } | null = null;
  private deltaMirada = new THREE.Quaternion();
  /** Los dedos en reposo (abiertos): las manos libres se abren un poco desde el puño de las animaciones. */
  private dedos: { hueso: THREE.Bone; reposo: THREE.Quaternion; k: number; lado: "l" | "r" }[] = [];
  /** La mano que sostiene algo (esa queda como la pide lo que sostiene). */
  private manoOcupada: "l" | "r" | null = null;
  // ---- los gestos hechos a mano (v3): orar, alabar, saludar, aplaudir y la reverencia
  private gestosHechos = new Gestos();
  private hecho: { id: string; t: number; dur: number; libre: Lado } | null = null;
  /** Hasta dónde suben las manos en su gesto (0: no pasan de la cabeza); con `conTecho`, la vista de cuerpo entero les deja lugar. */
  techoGesto = 0;
  conTecho = false;

  private constructor(a: Aspecto, cuerpo: THREE.Object3D, clips: THREE.AnimationClip[]) {
    this.aspecto = a;
    this.cuerpo = cuerpo;
    this.clips = clips;
    this.raiz.add(cuerpo);
    this.mezclador = new THREE.AnimationMixer(cuerpo);
  }

  static async armar(a: Aspecto): Promise<Figura> {
    const partes = partesDe(a);
    const [cabeza, anim, ...gltfs] = await Promise.all([modelo(`${a.base}-cabeza`), modelo("animaciones"), ...partes.map((p) => modelo(p.archivo))]);
    const cuerpo = SkeletonUtils.clone(cabeza.scene);
    const f = new Figura(a, cuerpo, anim.animations);
    let base: THREE.SkinnedMesh | null = null;
    cuerpo.traverse((o) => {
      if ((o as THREE.SkinnedMesh).isSkinnedMesh && !base) base = o as THREE.SkinnedMesh;
      o.userData.parte = "cabeza";
    });
    if (!base) throw new Error("la cabeza no trae esqueleto");
    const esqueleto = (base as THREE.SkinnedMesh).skeleton;
    for (const h of esqueleto.bones) f.huesos.set(h.name, h);
    const armadura = esqueleto.bones[0].parent!;
    // cada pieza se ata a los huesos de esta figura por su nombre
    gltfs.forEach((g, i) => {
      const lista: THREE.SkinnedMesh[] = [];
      g.scene.traverse((o) => {
        if ((o as THREE.SkinnedMesh).isSkinnedMesh) lista.push(o as THREE.SkinnedMesh);
      });
      for (const original of lista) {
        const m = original.clone() as THREE.SkinnedMesh;
        const huesos = original.skeleton.bones.map((h) => f.huesos.get(h.name) ?? h);
        armadura.add(m);
        m.bind(new THREE.Skeleton(huesos, original.skeleton.boneInverses), original.bindMatrix);
        m.userData.parte = partes[i].archivo;
        m.userData.ranura = partes[i].ranura;
      }
    });
    // los materiales: primero se ve qué texturas pide, se bajan y luego se arman de verdad
    const mallas: THREE.Mesh[] = [];
    cuerpo.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) mallas.push(o as THREE.Mesh);
    });
    const parteDe = (m: THREE.Mesh) => partes.find((p) => p.archivo === m.userData.parte) ?? null;
    // (en los modelos de Quaternius los ojos traen el material de las cejas: se reconocen por el nombre de su malla)
    const nombreDe = (m: THREE.Mesh) => (m.name === "Eyes" || m.parent?.name === "Eyes" ? "ojos" : (m.material as THREE.Material).name);
    const pedidas = new Set<string>();
    const vacia = new THREE.Texture();
    for (const m of mallas) materialPara(nombreDe(m), parteDe(m), a, (n) => (pedidas.add(n), vacia), f.cara).dispose();
    const listas = new Map(await Promise.all([...pedidas].map(async (n) => [n, await textura(n)] as const)));
    const hechos = new Map<string, THREE.MeshStandardMaterial>();
    for (const m of mallas) {
      const nombre = nombreDe(m);
      const parte = parteDe(m);
      // (el uniforme lleva las medidas de cada malla: uno por malla)
      const clave = parte?.ropa?.uniforme && nombre === `ropa-${parte.ropa.traje}` ? `${nombre}|${m.uuid}` : `${nombre}|${m.userData.ranura ?? "cabeza"}`;
      let mat = hechos.get(clave);
      if (!mat) {
        mat = materialPara(nombre, parte, a, (n) => listas.get(n) ?? vacia, f.cara);
        hechos.set(clave, mat);
        f.propios.push(mat);
      }
      m.material = mat;
      m.castShadow = true;
      m.frustumCulled = false;
    }
    cuerpo.updateMatrixWorld(true);
    f.expresion();
    f.medirVida();
    f.prepararUniforme();
    f.vestir();
    f.personalizarCabeza();
    f.reposo = f.accion(POSE_DE_MANO[a.mano] ?? "Idle_Loop") ?? f.mezclador.clipAction(f.clips[0]);
    f.reposo.play();
    f.actual = f.reposo;
    f.mezclador.update(0);
    f.techoGesto = f.medirTecho(a.gesto);
    return f;
  }

  // ---- huesos y medidas

  private y(nombre: string): number {
    return this.huesos.get(nombre)?.getWorldPosition(V()).y ?? 0;
  }

  private pos(nombre: string): THREE.Vector3 {
    return this.huesos.get(nombre)?.getWorldPosition(V()) ?? V();
  }

  private accion(nombre: string): THREE.AnimationAction | null {
    const c = THREE.AnimationClip.findByName(this.clips, nombre);
    return c ? this.mezclador.clipAction(c) : null;
  }

  // ---- la vida (v2)

  /** Lo que se mide en reposo, antes de cualquier animación: los ejes de la cabeza y los dedos abiertos. */
  private medirVida() {
    this.gestosHechos.medir(this.raiz, this.huesos);
    const cab = this.huesos.get("Head");
    if (cab) {
      const q = cab.getWorldQuaternion(new THREE.Quaternion()).invert();
      const frente = new THREE.Vector3(0, 0, 1).applyQuaternion(q);
      const arriba = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
      this.ejesCabeza = { frente, arriba, izquierda: new THREE.Vector3().crossVectors(arriba, frente).normalize() };
      // (la cabeza un poco más grande: proporción más amable, como la de los personajes de los juegos)
      cab.scale.setScalar(ESCALA_CABEZA);
    }
    const apertura: Record<string, number> = { thumb: 0.45, index: 0.66, middle: 0.6, ring: 0.55, pinky: 0.5 };
    for (const [nombre, h] of this.huesos) {
      const m = /^(thumb|index|middle|ring|pinky)_0[123]_(l|r)$/.exec(nombre);
      if (m) this.dedos.push({ hueso: h, reposo: h.quaternion.clone(), k: apertura[m[1]], lado: m[2] as "l" | "r" });
    }
    // (los dedos que abre un gesto hecho a mano también vuelven a la animación en cada cuadro)
    this.gestosHechos.tocaTambien(this.dedos.map((d) => d.hueso));
  }

  /** Hacia dónde mira (la cámara, en el mundo); null: hacia el frente. */
  mirarA(p: THREE.Vector3 | null) {
    if (!p) this.objetivo = null;
    else (this.objetivo ??= new THREE.Vector3()).copy(p);
  }

  /** Lo que se le suma a la animación en cada cuadro: manos abiertas, la cabeza hacia quien lo mira y la cara. */
  private vida(dt: number, instante: boolean) {
    // las manos libres se abren (las animaciones de la biblioteca traen puños)
    const plan = this.enGesto ? PLAN_GESTO[this.enGesto] : null;
    const hecho = this.hecho ? this.gestosHechos : null;
    if (!plan?.punos) {
      for (const d of this.dedos) {
        // (las manos de un gesto hecho a mano se abren del todo)
        const usa = hecho?.usadas[d.lado] ?? 0;
        if (d.lado === this.manoOcupada && !plan?.manos && !usa) continue;
        d.hueso.quaternion.slerp(d.reposo, Math.max(d.k, usa));
      }
    }
    // la cabeza (y un poco el cuello) hacia quien lo mira, con tope y suave
    const cab = this.huesos.get("Head"), cue = this.huesos.get("neck_01");
    const mirada = new THREE.Vector2();
    if (cab && cue && this.ejesCabeza) {
      this.raiz.updateMatrixWorld(true);
      const qc = cab.getWorldQuaternion(new THREE.Quaternion());
      const frenteAhora = this.ejesCabeza.frente.clone().applyQuaternion(qc);
      let meta = new THREE.Quaternion();
      if (this.objetivo) {
        const deseado = this.objetivo.clone().sub(cab.getWorldPosition(V())).normalize();
        const frenteFigura = new THREE.Vector3(0, 0, 1).applyQuaternion(this.raiz.getWorldQuaternion(new THREE.Quaternion()));
        const deFrente = THREE.MathUtils.smoothstep(frenteFigura.dot(deseado), -0.1, 0.55);
        const peso = (hecho ? 0.9 * hecho.mira : this.enGesto ? 0.45 : 0.9) * deFrente;
        meta.setFromUnitVectors(frenteAhora, deseado);
        const ang = frenteAhora.angleTo(deseado);
        if (ang > 0.6) meta = new THREE.Quaternion().slerp(meta, 0.6 / ang);
        meta = new THREE.Quaternion().slerp(meta, peso);
      }
      this.deltaMirada.slerp(meta, instante ? 1 : Math.min(1, dt * 5));
      const girar = (h: THREE.Bone, parte: number) => {
        const dq = new THREE.Quaternion().slerp(this.deltaMirada, parte);
        const qw = h.getWorldQuaternion(new THREE.Quaternion());
        const qp = h.parent!.getWorldQuaternion(new THREE.Quaternion()).invert();
        h.quaternion.copy(qp.multiply(dq.multiply(qw)));
        h.updateMatrixWorld(true);
      };
      girar(cue, 0.35);
      girar(cab, 0.65);
      // lo que le falta a la cabeza lo hacen los ojos
      if (this.objetivo) {
        const qn = cab.getWorldQuaternion(new THREE.Quaternion()).invert();
        const local = this.objetivo.clone().sub(cab.getWorldPosition(V())).normalize().applyQuaternion(qn);
        const e = this.ejesCabeza;
        const f = local.dot(e.frente);
        if (f > 0.2) {
          const giro = Math.atan2(local.dot(e.izquierda), f);
          const alza = Math.atan2(local.dot(e.arriba), f);
          mirada.set(THREE.MathUtils.clamp(giro * MIRADA_X, -0.045, 0.045), THREE.MathUtils.clamp(-alza * MIRADA_Y, -0.03, 0.03));
        }
      }
    }
    this.relojCara.cierre = hecho ? hecho.ojos : 0;
    if (instante) this.relojCara.posar(mirada);
    else this.relojCara.actualizar(dt, mirada, CEJAS_ALTO);
  }

  /** Lo que lleva la malla de sus vértices a donde están en reposo (en el mundo). */
  private static reposoDe(m: THREE.SkinnedMesh): THREE.Matrix4 {
    return new THREE.Matrix4().multiplyMatrices(m.skeleton.bones[0].matrixWorld, m.skeleton.boneInverses[0]).multiply(m.bindMatrix);
  }

  /** Los vértices de unas mallas como están en reposo (en el mundo). */
  private vertices(filtro: (m: THREE.SkinnedMesh) => boolean): THREE.Vector3[] {
    const out: THREE.Vector3[] = [];
    this.cuerpo.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh || !filtro(m)) return;
      const k = Figura.reposoDe(m);
      const p = m.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) out.push(V().fromBufferAttribute(p, i).applyMatrix4(k));
    });
    return out;
  }

  /** El torso (camisa y chaleco) en reposo: se mide una vez, antes de cualquier postura. */
  private torso(): THREE.Vector3[] {
    return (this.torsoReposo ??= this.vertices((m) => String(m.userData.parte).endsWith("-cuerpo")));
  }

  /** Lo más adelante (o atrás) del torso en (x, y). */
  private superficie(x: number, y: number, adelante: boolean, r = 0.02): number {
    let z = adelante ? -Infinity : Infinity;
    for (const v of this.torso()) {
      if (Math.abs(v.x - x) > r || Math.abs(v.y - y) > r) continue;
      z = adelante ? Math.max(z, v.z) : Math.min(z, v.z);
    }
    return z;
  }

  private medirCabeza(): Medida {
    const craneo = this.vertices((m) => m.userData.parte === "cabeza" && (m.material as THREE.Material).name === "piel-cabeza");
    const pelo = this.vertices((m) => String(m.userData.parte).startsWith("pelo-"));
    const top = craneo.reduce((t, v) => Math.max(t, v.y), -Infinity);
    const alto = craneo.filter((v) => v.y > top - 0.12);
    const cx = alto.reduce((s, v) => s + v.x, 0) / Math.max(1, alto.length);
    const zs = alto.map((v) => v.z);
    const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const frente = top - 0.06;
    const banda = craneo.filter((v) => Math.abs(v.y - frente) < 0.015);
    const rx = banda.reduce((r, v) => Math.max(r, Math.abs(v.x - cx)), 0.07) + 0.014;
    const rz = banda.reduce((r, v) => Math.max(r, Math.abs(v.z - cz)), 0.08) + 0.014;
    const centro = [...craneo, ...pelo].filter((v) => Math.abs(v.x - cx) < 0.05 && Math.abs(v.z - cz) < 0.05);
    const arriba = centro.reduce((t, v) => Math.max(t, v.y), top);
    return { cx, cz, frente, arriba, rx, rz };
  }

  // ---- el uniforme (medido en este cuerpo, en reposo)

  private prepararUniforme() {
    const mallas: THREE.SkinnedMesh[] = [];
    this.cuerpo.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isSkinnedMesh && (m.material as THREE.Material).userData?.uniforme) mallas.push(m);
    });
    if (!mallas.length) return;
    const torso = this.torso();
    if (!torso.length) return;
    const ys = torso.map((v) => v.y).sort((p, q) => p - q);
    const bajo = ys[Math.floor(ys.length * 0.02)];
    const s2 = this.y("spine_02");
    const s3 = this.y("spine_03");
    const cuello = this.y("neck_01");
    const banda = torso.filter((v) => Math.abs(v.y - s2) < 0.03);
    if (!banda.length) return;
    const xs = banda.map((v) => v.x);
    const zs = banda.map((v) => v.z);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const radio = ((Math.max(...xs) - Math.min(...xs)) / 2 + (Math.max(...zs) - Math.min(...zs)) / 2) / 2;
    const segura = (c: Calca): Calca | null => (finito(c.centro) && finito(c.u) && finito(c.v) && finito(c.n) ? c : null);
    // el escudo en el pecho izquierdo de quien lo lleva (+x) y el lema en el medio de la espalda
    const yPecho = s3 + (cuello - s3) * 0.35;
    const xPecho = cx + 0.085;
    const pecho = segura({
      centro: new THREE.Vector3(xPecho, yPecho, this.superficie(xPecho, yPecho, true)),
      u: new THREE.Vector3(1, 0, 0), v: new THREE.Vector3(0, 1, 0), n: new THREE.Vector3(0, 0, 1),
      ancho: 0.08, alto: 0.08, prof: 0.05,
    });
    const yEspalda = (s2 + s3) / 2 + 0.02;
    const espalda = segura({
      centro: new THREE.Vector3(cx, yEspalda, this.superficie(cx, yEspalda, false)),
      u: new THREE.Vector3(-1, 0, 0), v: new THREE.Vector3(0, 1, 0), n: new THREE.Vector3(0, 0, -1),
      ancho: 0.3, alto: 0.3, prof: 0.07,
    });
    // en las mangas, por fuera del brazo, con lo de arriba de la imagen hacia el hombro
    const manga = (lado: "l" | "r"): Calca | null => {
      const hombro = this.pos(`upperarm_${lado}`);
      const eje = this.pos(`lowerarm_${lado}`).sub(hombro);
      if (eje.lengthSq() < 1e-6) return null;
      eje.normalize();
      const afuera = new THREE.Vector3(lado === "l" ? 1 : -1, 0, 0).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), eje)).normalize();
      const v = eje.clone().negate();
      const u = new THREE.Vector3().crossVectors(afuera.clone().negate(), v).normalize();
      return segura({ centro: hombro.clone().addScaledVector(eje, 0.08), u, v, n: afuera, ancho: 0.062, alto: 0.062, prof: 0.07 });
    };
    if (!pecho || !espalda || !Number.isFinite(bajo + cx + cz + radio)) return;
    const medidas: MedidasUniforme = { bajo, eje: new THREE.Vector2(cx, cz), radio, pecho, espalda, mangaI: manga("l"), mangaD: manga("r") };
    for (const m of mallas) medirEn((m.material as THREE.Material).userData.uniforme, Figura.reposoDe(m), medidas, String(m.userData.parte).endsWith("-brazos"));
  }

  // ---- lo que lleva puesto además de la ropa

  // Curvar las comisuras en coordenadas de reposo sin alterar la geometría compartida.
  private expresion() {
    const ojos=this.vertices(m=>(m.material as THREE.Material).name==="ojos");
    if(!ojos.length)return;
    const caja=new THREE.Box3().setFromPoints(ojos), centro=caja.getCenter(V());
    const radio=(caja.max.x-caja.min.x)*.29;
    this.cuerpo.traverse(o=>{
      const m=o as THREE.SkinnedMesh;
      if(!m.isSkinnedMesh)return;
      const nombre=(m.material as THREE.Material).name;
      if(nombre!=="piel-cabeza" && nombre!=="cejas" && m.userData.ranura!=="barba")return;
      const g=m.geometry=m.geometry.clone();
      this.geometrias.push(g);
      const k=Figura.reposoDe(m), inv=k.clone().invert(),v=V();
      const pos=g.attributes.position;
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i).applyMatrix4(k);
        const x=Math.abs(v.x-centro.x)/radio, y=(v.y-centro.y)/radio;
        if(v.z<centro.z-radio)continue;
        if(nombre==="cejas")v.y+=radio*(.09+.18*Math.exp(-x*x));
        else {
          const peso=Math.exp(-((x-.99)**2/.28+(y+2.13)**2/.38));
          v.y+=radio*.21*peso;
          v.x+=Math.sign(v.x)*radio*.05*peso;
        }
        v.applyMatrix4(inv);pos.setXYZ(i,v.x,v.y,v.z);
      }
      pos.needsUpdate=true;
    });
  }

  private personalizarCabeza() {
    const a=this.aspecto;
    const cabeza=this.huesos.get("Head");
    if(!cabeza)return;
    const i=RETRATOS_ALUMNO.filter(r=>r.base===a.base).findIndex(r=>r.id===a.rostro);
    const [ancho,alto,fondo]=[[1,1,1],[1.11,.94,1.04],[1.06,1.04,.95],[.94,1.1,1],[1.15,1.01,1.03],[.9,1.02,.96]][i]??[1,1,1];
    const edad=a.edadVisual===0?1.11:a.edadVisual===2?.97:1;
    const rot=cabeza.getWorldQuaternion(new THREE.Quaternion());
    // El eje vertical del esqueleto puede diferir del eje Y de la escena.
    const escala=(v:THREE.Vector3)=>{
      v.applyQuaternion(rot);
      return ESCALA_CABEZA*edad*Math.hypot(v.x*ancho,v.y*alto,v.z*fondo);
    };
    cabeza.scale.set(escala(V(1,0,0)),escala(V(0,1,0)),escala(V(0,0,1)));
    this.alto+=.24*(edad*alto-1);
  }

  private complementos(cab:Medida) {
    const a=this.aspecto;
    if(!a.lentes && a.accesorio!=="gafas" && a.accesorio!=="auriculares")return;
    const puntos=this.vertices(m=>(m.material as THREE.Material).name==="ojos");
    if(!puntos.length)return;
    const caja=new THREE.Box3().setFromPoints(puntos), centro=caja.getCenter(V());
    const z=caja.max.z+.029;
    centro.y+=.003;
    const g=new THREE.Group();
    const metal=new THREE.MeshStandardMaterial({color:a.accesorio==="gafas"?0xb67225:0x342135,roughness:.36,metalness:.38});
    const cuero=new THREE.MeshStandardMaterial({color:0x312841,roughness:.68});
    const aro=(x:number,y:number,z:number,r:number,grosor:number)=>{
      const m=new THREE.Mesh(new THREE.TorusGeometry(r,grosor,8,40),metal);m.position.set(x,y,z);g.add(m);return m;
    };
    const tubo=(p:THREE.Vector3[],radio:number)=>{
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),24,radio,8,false),metal));
    };
    if(a.lentes||a.accesorio==="gafas"){
      const dx=(caja.max.x-caja.min.x)*.315;
      for(const s of [-1,1]){
        aro(s*dx,centro.y,z,dx*.82,.0023).scale.y=.84;
        tubo([V(s*dx*1.82,centro.y,z),V(s*cab.rx*.94,centro.y+.003,z-.024),V(s*cab.rx*.93,centro.y+.009,cab.cz)],.002);
      }
      tubo([V(-dx*.18,centro.y,z),V(0,centro.y+.004,z+.003),V(dx*.18,centro.y,z)],.002);
    }
    if(a.accesorio==="auriculares"){
      const r=cab.rx+.014;
      tubo([V(-r,centro.y,cab.cz),V(-r*.9,cab.arriba-.009,cab.cz),V(0,cab.arriba+.023,cab.cz),V(r*.9,cab.arriba-.009,cab.cz),V(r,centro.y,cab.cz)],.008);
      for(const s of [-1,1]){
        const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),cuero);
        m.scale.set(.024,.043,.038);m.position.set(s*r,centro.y-.014,cab.cz);g.add(m);
        aro(s*(r+.021),m.position.y,cab.cz,.016,.003).rotation.y=Math.PI/2;
      }
    }
    this.atar({objeto:g,propios:[metal,cuero]},"Head");
  }

  private vestir() {
    const a = this.aspecto;
    const cab = this.medirCabeza();
    this.alto = cab.arriba + 0.01;
    this.complementos(cab);
    // en la cabeza
    const tocado = accesorioDeCabeza(a.cabeza);
    if (tocado) {
      const o = tocado.objeto;
      const r = (cab.rx + cab.rz) / 2;
      if (o.userData.encima) {
        o.scale.setScalar(Math.max(cab.rx, cab.rz) * 1.02);
        o.position.set(cab.cx, cab.arriba - 0.035, cab.cz);
        this.alto = cab.arriba + 0.06;
      } else {
        o.scale.set(cab.rx, r, cab.rz);
        o.position.set(cab.cx, cab.frente, cab.cz);
      }
      this.atar(tocado, "Head");
    }
    // sobre los hombros y en el pecho (se mide en reposo)
    const conEstola = a.hombros === "hombros:estola" || a.hombros === "hombros:estola-honor";
    if (conEstola) this.ponerEstola(a.hombros === "hombros:estola-honor");
    this.ponerPrendedores(a.pecho ?? [], conEstola);
    // en la mano (se mide en la postura de reposo que pide)
    const enMano = accesorioDeMano(a.mano);
    if (enMano) this.ponerEnMano(a.mano, enMano);
    // el resplandor
    const aura = crearAura(a.aura, this.alto);
    if (aura) {
      this.raiz.add(aura.objeto);
      this.guardar(aura);
    }
    // el banquito para «Estudiando sentado»
    if (a.gesto === "estudia") this.prepararBanco();
    this.mezclador.stopAllAction();
  }

  private guardar(p: Pieza) {
    if (p.actualizar) this.vivos.push(p.actualizar);
    if (p.geometrias) this.geometrias.push(...p.geometrias);
    if (p.propios) this.propios.push(...p.propios);
    p.objeto.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.geometry) this.geometrias.push(m.geometry);
    });
  }

  /** Pone una pieza (ya ubicada en el mundo, en reposo) atada a un hueso. */
  private atar(p: Pieza, hueso: string) {
    this.raiz.add(p.objeto);
    p.objeto.updateMatrixWorld(true);
    this.huesos.get(hueso)?.attach(p.objeto);
    this.guardar(p);
  }

  /** Los botones y medallas: en fila sobre el pecho derecho de quien los lleva (el izquierdo es del escudo). */
  private ponerPrendedores(ids: string[], conEstola: boolean) {
    this.pines = [];
    if (!ids.length || !this.torso().length) return;
    const s3 = this.y("spine_03");
    const y0 = s3 + (this.y("neck_01") - s3) * 0.18;
    ids.slice(0, MAX_PECHO).forEach((id, k) => {
      const p = prendedor(id);
      if (!p) return;
      const medalla = id.startsWith("pecho:medalla");
      const x = -(0.058 + k * 0.038);
      const y = y0 + (medalla ? 0.018 : 0);
      const z = this.superficie(x, y, true, 0.018);
      if (!Number.isFinite(z)) return;
      // la inclinación de la tela, medida un poco más lejos y con tope: los pliegues y la botonadura de algunas camisas
      // la torcían de canto
      const dz = (dx: number, dy: number) => this.superficie(x + dx, y + dy, true, 0.012);
      const zl = dz(-0.02, 0), zr = dz(0.02, 0), zu = dz(0, 0.02), zd = dz(0, -0.02);
      const tope = (v: number, t: number) => Math.max(-t, Math.min(t, v));
      const n = new THREE.Vector3(
        Number.isFinite(zl + zr) ? tope(-(zr - zl) / 0.04, 0.42) : 0,
        !medalla && Number.isFinite(zu + zd) ? tope(-(zu - zd) / 0.04, 0.3) : 0,
        1,
      ).normalize();
      p.objeto.position.set(x, y, z + (conEstola ? 0.017 : 0.004));
      p.objeto.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
      this.atar(p, "spine_03");
      this.pines.push(p.objeto);
    });
  }

  /** Pone la figura en una postura (para medir la mano en ella). */
  private posarEn(clip: string, t: number): boolean {
    const ac = this.accion(clip);
    if (!ac) return false;
    this.mezclador.stopAllAction();
    ac.reset().play();
    ac.time = t;
    this.mezclador.update(0);
    this.cuerpo.updateMatrixWorld(true);
    return true;
  }

  /** El marco del puño en la postura de ahora: el origen en el hueco y +Y atravesándolo. */
  private agarre(lado: "l" | "r"): THREE.Matrix4 {
    const p = (n: string) => this.pos(`${n}_${lado}`);
    const dedos = ["index", "middle", "ring", "pinky"];
    const hueco = V();
    for (const d of dedos) for (const k of [1, 2, 3]) hueco.add(p(`${d}_0${k}`));
    hueco.divideScalar(12);
    const nudillos = V();
    for (const d of dedos) nudillos.add(p(`${d}_01`));
    nudillos.divideScalar(4);
    const x = nudillos.clone().sub(p("hand")).normalize();
    const y = p("index_01").sub(p("pinky_01"));
    y.sub(x.clone().multiplyScalar(y.dot(x))).normalize();
    const z = V().crossVectors(x, y).normalize();
    return new THREE.Matrix4().makeBasis(x, y, z).setPosition(hueco);
  }

  private ponerEnMano(id: string, pieza: Pieza) {
    const pose = POSE_DE_MANO[id] ?? "Idle_Loop";
    this.posarEn(pose, 0.5);
    const o = pieza.objeto;
    if (id === "mano:escudo") {
      // en el antebrazo izquierdo, mirando hacia afuera
      const codo = this.pos("lowerarm_l"), muneca = this.pos("hand_l");
      const centro = codo.clone().lerp(muneca, 0.5);
      const afuera = centro.clone().sub(this.pos("spine_03")).setY(0).normalize();
      centro.addScaledVector(afuera, 0.07);
      const arriba = new THREE.Vector3(0, 1, 0);
      const x = V().crossVectors(arriba, afuera).normalize();
      const y = V().crossVectors(afuera, x).normalize();
      o.matrix.makeBasis(x, y, afuera).setPosition(centro);
      o.matrix.decompose(o.position, o.quaternion, o.scale);
      this.atar(pieza, "lowerarm_l");
      this.manoOcupada = "l";
    } else {
      const lado: "l" | "r" = pose === "Idle_Loop" ? "r" : this.y("hand_l") > this.y("hand_r") ? "l" : "r";
      const marco = this.agarre(lado);
      if (CUELGA.has(id)) {
        o.position.setFromMatrixPosition(marco);
        o.position.y -= 0.02;
        this.cuelga = true;
      } else {
        marco.decompose(o.position, o.quaternion, o.scale);
        if (id === "mano:cayado") {
          // la vara llega al suelo
          const ejeY = V().setFromMatrixColumn(marco, 1);
          const largo = Math.max(0.3, (o.position.y - 0.01) / Math.max(0.35, ejeY.y));
          const vara = o.getObjectByName("vara");
          if (vara) {
            vara.scale.y = largo;
            vara.position.y = -largo / 2;
          }
        }
      }
      this.atar(pieza, `hand_${lado}`);
      this.manoOcupada = lado;
    }
    this.mano = o;
    this.mezclador.stopAllAction();
    this.cuerpo.updateMatrixWorld(true);
  }

  /** El banquito para «Estudiando sentado» (a la altura de su postura sentada). */
  private prepararBanco() {
    if (!this.posarEn("Sitting_Idle_Loop", 1)) return;
    const pelvis = this.pos("pelvis");
    const b = banquito(Math.max(0.3, pelvis.y - 0.1));
    b.objeto.position.set(pelvis.x, 0, pelvis.z - 0.04);
    b.objeto.scale.setScalar(0.001);
    b.objeto.visible = false;
    this.raiz.add(b.objeto);
    this.guardar(b);
    this.banco = b.objeto;
    this.mezclador.stopAllAction();
  }

  private ponerEstola(honor: boolean) {
    const torso = this.torso();
    if (!torso.length) return;
    const cerca = (x: number, y: number) => torso.filter((v) => Math.abs(v.x - x) < 0.035 && Math.abs(v.y - y) < 0.03);
    const frente = (x: number, y: number) => cerca(x, y).reduce((z, v) => Math.max(z, v.z), -Infinity);
    const espalda = (x: number, y: number) => cerca(x, y).reduce((z, v) => Math.min(z, v.z), Infinity);
    const hombro = (x: number) => torso.filter((v) => Math.abs(v.x - x) < 0.03).reduce((y, v) => Math.max(y, v.y), -Infinity);
    const cuello = this.y("neck_01"), s3 = this.y("spine_03"), s1 = this.y("spine_01"), pelvis = this.y("pelvis");
    const lado = (s: number): THREE.Vector3[] => {
      const pt = (x: number, y: number, dz = 0.013) => new THREE.Vector3(x * s, y, frente(x * s, y) + dz);
      const yh = hombro(0.075 * s);
      const zh = (frente(0.075 * s, yh - 0.03) + espalda(0.075 * s, yh - 0.03)) / 2;
      return [pt(0.09, pelvis - 0.05), pt(0.088, s1), pt(0.082, s3), pt(0.077, cuello - 0.04, 0.012), new THREE.Vector3(0.072 * s, yh + 0.012, zh)];
    };
    const izq = lado(1), der = lado(-1);
    if (!izq.concat(der).every(finito)) return;
    const nuca = new THREE.Vector3(0, cuello - 0.015, espalda(0, cuello - 0.015) - 0.014);
    if (!finito(nuca)) return;
    const camino = [...izq, nuca, ...der.reverse()];
    const zc = (y: number) => (frente(0, y) + espalda(0, y)) / 2;
    const geo = cintaEstola(
      camino,
      0.078,
      (p) => {
        const c = new THREE.Vector3(0, Math.min(p.y, cuello - 0.1), Number.isFinite(zc(p.y)) ? zc(p.y) : p.z - 0.1);
        return p.clone().sub(c).normalize();
      },
      honor ? "#d6ab45" : "#4b2a63",
      honor ? "#f4efe2" : "#d4a63a",
    );
    // atada a la espalda: cada vértice entre los dos huesos más cercanos por altura
    let base: THREE.SkinnedMesh | null = null;
    this.cuerpo.traverse((o) => {
      if (!base && (o as THREE.SkinnedMesh).isSkinnedMesh && o.userData.parte === "cabeza") base = o as THREE.SkinnedMesh;
    });
    if (!base) return;
    const b0 = base as THREE.SkinnedMesh;
    const nombres = ["pelvis", "spine_01", "spine_02", "spine_03", "neck_01"];
    const indices = nombres.map((n) => b0.skeleton.bones.findIndex((h) => h.name === n));
    if (indices.some((i) => i < 0)) return;
    const alturas = nombres.map((n) => this.y(n));
    const p = geo.attributes.position as THREE.BufferAttribute;
    const si = new Uint16Array(p.count * 4), sw = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      let k = 0;
      while (k < alturas.length - 2 && y > alturas[k + 1]) k++;
      const u = THREE.MathUtils.clamp((y - alturas[k]) / Math.max(1e-4, alturas[k + 1] - alturas[k]), 0, 1);
      si.set([indices[k], indices[k + 1], 0, 0], i * 4);
      sw.set([1 - u, u, 0, 0], i * 4);
    }
    geo.setAttribute("skinIndex", new THREE.BufferAttribute(si, 4));
    geo.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4));
    // del mundo en reposo al espacio de la cabeza (lo que el esqueleto espera)
    geo.applyMatrix4(Figura.reposoDe(b0).invert());
    geo.computeVertexNormals();
    const mat = materialEstola();
    this.propios.push(mat);
    const estola = new THREE.SkinnedMesh(geo, mat);
    estola.castShadow = true;
    estola.frustumCulled = false;
    b0.parent!.add(estola);
    estola.bind(b0.skeleton, b0.bindMatrix);
    this.geometrias.push(geo);
  }

  // ---- el movimiento

  /** Un gesto (o «celebrar»); devuelve cuánto dura. */
  hacer(gesto: string): number {
    const plan = PLAN_GESTO[gesto];
    if (!plan) return 0;
    this.enGesto = gesto;
    if (gesto === "celebrar" || plan.sorpresa) this.relojCara.sorprender(1.4);
    const dura = plan.pasos.reduce((s, p) => s + (p.seg ?? THREE.AnimationClip.findByName(this.clips, p.clip)?.duration ?? 0), 0);
    this.hecho = plan.hecho && HECHOS[gesto] ? { id: gesto, t: 0, dur: dura, libre: this.manoLibre() } : null;
    this.cola = [...plan.pasos];
    this.siguientePaso();
    return dura;
  }

  /** La mano que no sostiene nada (la derecha si las dos están libres). */
  private manoLibre(): Lado {
    return this.manoOcupada === "r" ? "l" : "r";
  }

  /** La postura del gesto hecho a mano, encima de la animación de este cuadro. */
  private ponerHecho(peso: number) {
    const h = this.hecho;
    const hacerlo = h ? HECHOS[h.id] : null;
    if (!h || !hacerlo) return;
    this.gestosHechos.aplicar(hacerlo(h.t, h.dur, h.libre), peso, this.raiz);
  }

  /** Lo más alto que llegan las manos en un gesto hecho a mano (0 si no pasan de la cabeza): para dejarles lugar en la foto. */
  medirTecho(id: string): number {
    const plan = PLAN_GESTO[id];
    const hacerlo = plan?.hecho ? HECHOS[id] : null;
    if (!plan || !hacerlo) return 0;
    const dur = duracionPlan(plan);
    this.gestosHechos.quitar();
    const huesos = [...this.huesos.values()];
    const antes = huesos.map((h) => h.quaternion.clone());
    const puntas = ["middle_04_leaf_l", "middle_04_leaf_r"].map((n) => this.huesos.get(n)).filter((h): h is THREE.Bone => !!h);
    let techo = 0;
    for (let t = 0.4; t < dur - 0.3; t += 0.2) {
      huesos.forEach((h, i) => h.quaternion.copy(antes[i]));
      this.gestosHechos.aplicar(hacerlo(t, dur, this.manoLibre()), 1, this.raiz);
      this.raiz.updateMatrixWorld(true);
      for (const p of puntas) techo = Math.max(techo, this.raiz.worldToLocal(p.getWorldPosition(V())).y);
    }
    huesos.forEach((h, i) => h.quaternion.copy(antes[i]));
    this.gestosHechos.quitar();
    this.raiz.updateMatrixWorld(true);
    // (la punta del dedo medio es un hueso: la mano llega un poco más allá)
    return techo + 0.06 > this.alto ? techo + 0.08 : 0;
  }

  get ocupada(): boolean {
    return this.enGesto !== null;
  }

  private siguientePaso(): void {
    const paso = this.cola.shift();
    if (!paso) {
      this.cambiarA(this.reposo, 0.4);
      this.enGesto = null;
      this.hecho = null;
      return;
    }
    const ac = paso.clip === "reposo" ? this.reposo : this.accion(paso.clip);
    if (!ac) {
      this.siguientePaso();
      return;
    }
    const bucle = paso.seg !== undefined;
    ac.setLoop(bucle ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    ac.clampWhenFinished = !bucle;
    this.cambiarA(ac, 0.22);
    const dura = bucle ? paso.seg! : ac.getClip().duration;
    this.finDePaso = this.reloj + Math.max(0.12, dura - (bucle ? 0 : 0.18));
  }

  private cambiarA(ac: THREE.AnimationAction, fundido: number) {
    if (ac === this.actual) return;
    ac.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(fundido).play();
    this.actual?.fadeOut(fundido);
    this.actual = ac;
  }

  /**
   * Quieta en su reposo, en un momento dado (para los retratos); con `gesto`, en ese momento de un gesto hecho a mano
   * (del todo, o con `vivo` como se ve en movimiento: entrando y saliendo).
   */
  posar(t = 0.6, gesto?: { id: string; t: number; vivo?: boolean }) {
    this.gestosHechos.quitar();
    this.mezclador.stopAllAction();
    this.reposo.reset().play();
    this.reposo.time = t;
    this.mezclador.update(0);
    this.actual = this.reposo;
    this.enGesto = null;
    this.hecho = null;
    const plan = gesto ? PLAN_GESTO[gesto.id] : null;
    if (gesto && plan?.hecho && HECHOS[gesto.id]) {
      this.enGesto = gesto.id;
      this.hecho = { id: gesto.id, t: gesto.t, dur: duracionPlan(plan), libre: this.manoLibre() };
      this.ponerHecho(gesto.vivo ? pesoGesto(gesto.t, this.hecho.dur) : 1);
    }
    if (this.mano) {
      const s = plan?.manos ? 0.001 : 1;
      this.mano.scale.setScalar(s);
      this.mano.visible = s > 0.02;
    }
    this.vida(0, true);
    for (const f of this.vivos) f(t);
    this.ajustarColgante();
  }

  private ajustarColgante() {
    if (!this.cuelga || !this.mano?.parent) return;
    // lo que cuelga queda derecho (mirando hacia donde mira la figura)
    this.raiz.updateMatrixWorld(true);
    const q = new THREE.Quaternion();
    this.mano.parent.getWorldQuaternion(q);
    const r = new THREE.Quaternion();
    this.raiz.getWorldQuaternion(r);
    this.mano.quaternion.copy(q.invert().multiply(r));
  }

  actualizar(dt: number) {
    this.reloj += dt;
    // (lo que puso el gesto en el cuadro anterior se quita antes de animar: ver Gestos.quitar)
    this.gestosHechos.quitar();
    if (this.enGesto && this.reloj >= this.finDePaso) this.siguientePaso();
    this.mezclador.update(dt);
    if (this.hecho) {
      this.hecho.t += dt;
      this.ponerHecho(pesoGesto(this.hecho.t, this.hecho.dur));
    }
    this.vida(dt, false);
    const plan = this.enGesto ? PLAN_GESTO[this.enGesto] : null;
    const paso = Math.min(1, dt * 9);
    if (this.mano) {
      const meta = plan?.manos ? 0.001 : 1;
      const s = this.mano.scale.x + (meta - this.mano.scale.x) * paso;
      this.mano.scale.setScalar(s);
      this.mano.visible = s > 0.02;
    }
    if (this.banco) {
      const meta = plan?.banco ? 1 : 0.001;
      const s = this.banco.scale.x + (meta - this.banco.scale.x) * paso;
      this.banco.scale.setScalar(s);
      this.banco.visible = s > 0.02;
    }
    for (const f of this.vivos) f(this.reloj);
    this.ajustarColgante();
  }

  /** Lo que se mira al encuadrar (en el mundo, con la postura de ahora). */
  marco(encuadre: Encuadre): { abajo: number; arriba: number; cx: number; cz: number; ancho: number } {
    this.raiz.updateMatrixWorld(true);
    const cabeza = this.pos("Head");
    const pelvis = this.pos("pelvis");
    const pecho = this.pos("spine_03");
    const cuello = this.y("neck_01");
    const alto = this.alto;
    switch (encuadre) {
      case "cara":
        return { abajo: cuello - 0.03, arriba: Math.min(alto, cabeza.y + 0.24) + 0.02, cx: cabeza.x, cz: cabeza.z, ancho: 0.3 };
      case "cabeza":
        return { abajo: cuello - 0.06, arriba: alto + 0.04, cx: cabeza.x, cz: cabeza.z, ancho: 0.36 };
      case "busto":
        return { abajo: this.y("spine_02") - 0.06, arriba: alto + 0.04, cx: cabeza.x, cz: cabeza.z, ancho: 0.62 };
      case "torso":
        return { abajo: pelvis.y - 0.14, arriba: cuello + 0.06, cx: pelvis.x, cz: pelvis.z, ancho: 0.62 };
      case "pecho": {
        // el primer botón o medalla de cerca (donde quedó con la postura de ahora): se ve el detalle y dónde va
        const pin = this.pines[0];
        if (pin) {
          const w = pin.getWorldPosition(new THREE.Vector3());
          return { abajo: w.y - 0.095, arriba: w.y + 0.095, cx: w.x, cz: w.z, ancho: 0.19 };
        }
        const s3 = this.y("spine_03");
        const y = s3 + (cuello - s3) * 0.18;
        return { abajo: y - 0.1, arriba: y + 0.1, cx: pecho.x - 0.066, cz: pecho.z + 0.1, ancho: 0.2 };
      }
      case "medio":
        // de las rodillas para arriba (lo que lleva en la mano)
        return { abajo: pelvis.y - 0.5, arriba: alto + 0.04, cx: pelvis.x, cz: pelvis.z, ancho: 0.78 };
      case "piernas":
        return { abajo: 0.0, arriba: pelvis.y + 0.12, cx: pelvis.x, cz: pelvis.z, ancho: 0.5 };
      case "pies":
        return { abajo: -0.03, arriba: 0.42, cx: pelvis.x, cz: pelvis.z, ancho: 0.5 };
      default:
        // (con lugar para las manos si su gesto las sube)
        return { abajo: -0.02, arriba: Math.max(alto, this.conTecho ? this.techoGesto : 0) + 0.05, cx: 0, cz: 0, ancho: 0.95 };
    }
  }

  dispose() {
    this.mezclador.stopAllAction();
    this.mezclador.uncacheRoot(this.cuerpo);
    for (const m of this.propios) m.dispose();
    for (const g of new Set(this.geometrias)) g.dispose();
    this.raiz.traverse((o) => {
      const s = o as THREE.Sprite | THREE.Points;
      if ((s as THREE.Sprite).isSprite || (s as THREE.Points).isPoints) (s.material as THREE.Material).dispose();
    });
    this.raiz.removeFromParent();
  }
}

export const armarFigura = (a: Aspecto) => Figura.armar(a);

// ---------------------------------------------------------------- el estudio (luz, piso y cámara)

function nuevoRenderer(canvas: HTMLCanvasElement, conservar: boolean): THREE.WebGLRenderer {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: conservar, powerPreference: "default" });
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.AgXToneMapping;
  r.toneMappingExposure = 1.18;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.setClearColor(0x000000, 0);
  return r;
}

/** Cuánto se gira la figura al presentarla (tres cuartos, como en las fotos de estudio); el pecho, de frente. */
const GIRO: Record<Encuadre, number> = { cuerpo: 0.32, medio: 0.3, busto: 0.3, cara: 0.28, cabeza: 0.28, torso: 0.2, pecho: 0, piernas: 0.25, pies: 0.3 };
/** Dónde se ve el piso (y su aro de luz). */
const conPiso = (e: Encuadre) => e === "cuerpo" || e === "medio" || e === "piernas" || e === "pies";

/** Pone la cámara para ver ese encuadre; devuelve el punto al que mira. */
function encuadrar(camara: THREE.PerspectiveCamera, f: Figura, encuadre: Encuadre, aspecto: number, giro = 0): THREE.Vector3 {
  const m = f.marco(encuadre);
  const fov = encuadre === "cuerpo" ? 24 : 20;
  const alto = m.arriba - m.abajo;
  const visible = Math.max(alto, m.ancho / Math.max(0.2, aspecto)) * 1.06;
  const dist = visible / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const medio = (m.arriba + m.abajo) / 2;
  camara.fov = fov;
  camara.aspect = aspecto;
  camara.near = Math.max(0.02, dist * 0.2);
  camara.far = dist * 6;
  camara.position.set(m.cx + Math.sin(giro) * dist, medio + dist * 0.05, m.cz + Math.cos(giro) * dist);
  camara.lookAt(m.cx, medio, m.cz);
  camara.updateProjectionMatrix();
  return new THREE.Vector3(m.cx, medio, m.cz);
}

type Toma = { pos: THREE.Vector3; mira: THREE.Vector3; fov: number };

/** Compila los sombreadores sin trabar la página (donde el navegador lo permite); `en`: con la luz de esa escena. */
async function compilar(r: THREE.WebGLRenderer, que: THREE.Object3D, camara: THREE.Camera, en: THREE.Scene | null = null) {
  try {
    await r.compileAsync(que, camara, en);
  } catch {
    /* (se compilan al dibujar) */
  }
}

// ---------------------------------------------------------------- una vista viva (con su propio lienzo)

export type OpcionesEscenario = {
  encuadre?: Encuadre;
  oscuro?: boolean;
  fps?: number;
  gestos?: boolean;
  /** Si hace solo su gesto de vez en cuando (el compañero de práctica no: solo reacciona a lo que pasa). */
  solos?: boolean;
  calidad?: "alta" | "media";
  /** Las brasas que suben detrás. */
  brasas?: boolean;
};

let ultimoEscenario: Escenario | null = null;

/** Lo que cuesta dibujar la última vista viva que se abrió (para el banco del personaje, en el panel). */
export function medidasUltimoEscenario(): { llamadas: number; triangulos: number; geometrias: number; texturas: number } | null {
  return ultimoEscenario?.medidas() ?? null;
}

export class Escenario {
  private renderer: THREE.WebGLRenderer;
  private escena = new THREE.Scene();
  private camara = new THREE.PerspectiveCamera(24, 1, 0.1, 30);
  private estudio: Estudio;
  private figura: Figura | null = null;
  private pedido = 0;
  private muerto = false;
  private activo = false;
  private raf = 0;
  private ultimo = 0;
  private giro = 0;
  private impulso = 0;
  /** La vuelta entera que da para lucir algo nuevo (desde dónde y cuánto lleva). */
  private vueltaEn: Vuelta | null = null;
  private proximoGesto = 5;
  private encuadre: Encuadre;
  private fps: number;
  private gestos: boolean;
  private solos: boolean;
  private ancho = 1;
  private alto = 1;
  /** Adónde mira la cámara y, si se está acercando a otro encuadre, de dónde viene y adónde va. */
  private mira = new THREE.Vector3();
  private viaje: { desde: Toma; hasta: Toma; t: number } | null = null;

  constructor(canvas: HTMLCanvasElement, op: OpcionesEscenario = {}) {
    this.renderer = nuevoRenderer(canvas, false);
    this.estudio = montarEstudio(this.renderer, this.escena, { oscuro: !!op.oscuro, sombra: op.calidad === "alta" ? 1024 : 512, brasas: !!op.brasas });
    this.encuadre = op.encuadre ?? "cuerpo";
    this.estudio.conPiso(conPiso(this.encuadre));
    this.fps = op.fps ?? 30;
    this.gestos = op.gestos ?? true;
    this.solos = op.solos ?? true;
    ultimoEscenario = this;
  }

  medidas() {
    const i = this.renderer.info;
    return { llamadas: i.render.calls, triangulos: i.render.triangles, geometrias: i.memory.geometries, texturas: i.memory.textures };
  }

  /** Pone (o cambia) la figura; termina cuando ya se dibujó (false si otra la reemplazó antes). */
  async poner(a: Aspecto): Promise<boolean> {
    const n = ++this.pedido;
    const f = await armarFigura(a);
    if (n !== this.pedido || this.muerto) {
      f.dispose();
      return false;
    }
    f.raiz.rotation.y = this.giro + GIRO[this.encuadre];
    f.conTecho = this.gestos;
    f.posar(0.6);
    // (ya encuadrada, mira a la cámara desde el primer cuadro)
    encuadrar(this.camara, f, this.encuadre, this.ancho / this.alto);
    f.mirarA(this.camara.position);
    f.posar(0.6);
    // (se compila aparte, con la luz de esta escena, y entra ya lista: nunca se ven dos figuras a la vez)
    await compilar(this.renderer, f.raiz, this.camara, this.escena);
    if (n !== this.pedido || this.muerto) {
      f.dispose();
      return false;
    }
    const antes = this.figura;
    this.escena.add(f.raiz);
    this.figura = f;
    antes?.dispose();
    this.encuadrar();
    this.dibujar(0);
    return true;
  }

  tamano(ancho: number, alto: number, dpr: number) {
    if (this.muerto) return;
    this.ancho = Math.max(1, ancho);
    this.alto = Math.max(1, alto);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.ancho, this.alto, false);
    this.encuadrar();
    this.dibujar(0);
  }

  /** Cambia lo que se ve; en la vista viva la cámara se acerca (o se aleja) sola, como en los vestidores de los juegos. */
  ponerEncuadre(e: Encuadre) {
    if (e === this.encuadre) return;
    const suave = this.activo && !!this.figura && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desde: Toma = { pos: this.camara.position.clone(), mira: this.mira.clone(), fov: this.camara.fov };
    this.encuadre = e;
    this.estudio.conPiso(conPiso(e));
    if (this.figura) this.figura.raiz.rotation.y = this.giro + GIRO[e];
    this.encuadrar();
    if (suave) {
      this.viaje = { desde, hasta: { pos: this.camara.position.clone(), mira: this.mira.clone(), fov: this.camara.fov }, t: 0 };
      this.seguirViaje(0);
    }
    this.dibujar(0);
  }

  private seguirViaje(dt: number) {
    const v = this.viaje;
    if (!v) return;
    v.t = Math.min(1, v.t + dt / 0.55);
    const k = v.t < 0.5 ? 4 * v.t ** 3 : 1 - (-2 * v.t + 2) ** 3 / 2;
    this.camara.position.lerpVectors(v.desde.pos, v.hasta.pos, k);
    const mira = new THREE.Vector3().lerpVectors(v.desde.mira, v.hasta.mira, k);
    this.camara.fov = v.desde.fov + (v.hasta.fov - v.desde.fov) * k;
    this.camara.near = Math.min(v.desde.pos.distanceTo(v.desde.mira), v.hasta.pos.distanceTo(v.hasta.mira)) * 0.2;
    this.camara.lookAt(mira);
    this.camara.updateProjectionMatrix();
    if (v.t >= 1) {
      this.viaje = null;
      this.encuadrar();
    }
  }

  oscuro(si: boolean) {
    this.estudio.oscuro(si);
    this.dibujar(0);
  }

  private encuadrar() {
    if (this.figura) this.mira = encuadrar(this.camara, this.figura, this.encuadre, this.ancho / this.alto);
  }

  /** Gira la figura (arrastrando el dedo). */
  girar(radianes: number) {
    this.impulso = 0;
    this.vueltaEn = null;
    this.giro += radianes;
    if (this.figura) this.figura.raiz.rotation.y = this.giro + GIRO[this.encuadre];
    if (!this.activo) this.dibujar(0);
  }

  soltar(velocidad: number) {
    this.impulso = THREE.MathUtils.clamp(velocidad, -8, 8);
  }

  /** Una vuelta entera para lucir lo nuevo (al revelarlo): sale despacio, gira y llega despacio de frente. */
  vuelta(seg = 1.4) {
    this.impulso = 0;
    this.vueltaEn = empezarVuelta(this.vueltaEn, this.giro, seg);
  }

  hacer(gesto: string) {
    this.figura?.hacer(gesto);
    this.proximoGesto = 9;
  }

  iniciar() {
    if (this.activo || this.muerto) return;
    this.activo = true;
    this.ultimo = performance.now();
    const paso = (t: number) => {
      if (!this.activo) return;
      this.raf = requestAnimationFrame(paso);
      const minimo = 1000 / this.fps - 2;
      if (t - this.ultimo < minimo) return;
      const dt = Math.min(0.1, (t - this.ultimo) / 1000);
      this.ultimo = t;
      this.dibujar(dt);
    };
    this.raf = requestAnimationFrame(paso);
  }

  detener() {
    this.activo = false;
    cancelAnimationFrame(this.raf);
  }

  private dibujar(dt: number) {
    const f = this.figura;
    if (!f || this.muerto) return;
    if (dt > 0) {
      if (this.vueltaEn) {
        const r = seguirVuelta(this.vueltaEn, dt);
        this.giro = r.giro;
        this.vueltaEn = r.vuelta;
        f.raiz.rotation.y = this.giro + GIRO[this.encuadre];
      } else if (Math.abs(this.impulso) > 0.01) {
        this.giro += this.impulso * dt;
        this.impulso *= Math.pow(0.04, dt);
        f.raiz.rotation.y = this.giro + GIRO[this.encuadre];
      }
      // de vez en cuando hace su gesto
      if (this.gestos && this.solos && f.aspecto.gesto !== "tranquilo" && !f.ocupada) {
        this.proximoGesto -= dt;
        if (this.proximoGesto <= 0) {
          f.hacer(f.aspecto.gesto);
          this.proximoGesto = 8 + Math.random() * 5;
        }
      }
      if (this.viaje) this.seguirViaje(dt);
      f.mirarA(this.camara.position);
      f.actualizar(dt);
    }
    this.estudio.actualizar(dt, this.camara, this.renderer.domElement.height);
    this.renderer.render(this.escena, this.camara);
  }

  dispose() {
    if (this.muerto) return;
    this.muerto = true;
    if (ultimoEscenario === this) ultimoEscenario = null;
    this.detener();
    this.pedido++;
    this.figura?.dispose();
    this.figura = null;
    this.estudio.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

// ---------------------------------------------------------------- retratos (un solo lienzo para todos)

let retratista: { renderer: THREE.WebGLRenderer; escena: THREE.Scene; camara: THREE.PerspectiveCamera; estudio: Estudio } | null = null;
let cola: Promise<unknown> = Promise.resolve();
let soltarReloj: ReturnType<typeof setTimeout> | undefined;

/** Un retrato quieto con fondo transparente (para las listas, las miniaturas del vestidor y mientras carga la vista viva). */
export function retratar(a: Aspecto, op: { ancho: number; alto: number; encuadre: Encuadre; t?: number; gesto?: { id: string; t: number; vivo?: boolean } }): Promise<Blob | null> {
  const tarea = cola.then(async () => {
    // (uno a la vez y dejando respirar a la página entre uno y otro)
    await new Promise((r) => setTimeout(r, 0));
    clearTimeout(soltarReloj);
    const f = await armarFigura(a);
    try {
      if (!retratista) {
        const canvas = document.createElement("canvas");
        const renderer = nuevoRenderer(canvas, true);
        const escena = new THREE.Scene();
        const estudio = montarEstudio(renderer, escena, { oscuro: false, sombra: 1024, brasas: false });
        retratista = { renderer, escena, camara: new THREE.PerspectiveCamera(24, 1, 0.1, 30), estudio };
      }
      const { renderer, escena, camara, estudio } = retratista;
      renderer.setPixelRatio(1);
      renderer.setSize(Math.max(8, Math.round(op.ancho)), Math.max(8, Math.round(op.alto)), false);
      escena.add(f.raiz);
      f.raiz.rotation.y = GIRO[op.encuadre];
      if (op.gesto) {
        f.techoGesto = f.medirTecho(op.gesto.id);
        f.conTecho = true;
      }
      f.posar(op.t ?? 0.6, op.gesto);
      encuadrar(camara, f, op.encuadre, op.ancho / op.alto);
      f.mirarA(camara.position);
      f.posar(op.t ?? 0.6, op.gesto);
      estudio.conPiso(conPiso(op.encuadre));
      await compilar(renderer, escena, camara);
      renderer.render(escena, camara);
      return await new Promise<Blob | null>((res) => renderer.domElement.toBlob(res, "image/webp", 0.9));
    } finally {
      f.dispose();
      // (si nadie pide más en un rato, se suelta el lienzo y su memoria)
      soltarReloj = setTimeout(() => {
        if (!retratista) return;
        retratista.estudio.dispose();
        retratista.renderer.dispose();
        retratista.renderer.forceContextLoss();
        retratista = null;
      }, 12_000);
    }
  });
  cola = tarea.catch(() => null);
  return tarea;
}
