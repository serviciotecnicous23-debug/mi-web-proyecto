/**
 * El tiro de «Los carros de Salomón»: dos caballos que galopan, el carro con sus ruedas y quien lleva las riendas. Todos los carros van
 * en cuatro mallas (una por pieza), y las patas las mueve la tarjeta de video con las medidas del dibujo: por eso el paso sale seguido,
 * sin posturas que repetir, y cuatro carros cuestan lo mismo de mandar que uno.
 */
import {
  BufferAttribute, BufferGeometry, BoxGeometry, CatmullRomCurve3, Color, CylinderGeometry, DoubleSide, FrontSide, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshDepthMaterial, MeshStandardMaterial, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
  type Group, type WebGLProgramParametersWithUniforms,
} from "three";
import { lugar, type Circuito } from "@shared/arcade/carros";
import { junta, mueve, pinta } from "@/games/mesa3d/geometria";

/** Las figuras vienen en metros; en la pista, todo mide la mitad. */
const ES = 0.5;
/** Del punto que mueven las reglas al eje de las ruedas (atrás) y al yugo (adelante), y lo que hay del eje al yugo en la figura. */
const EJE = 0.795, YUGO = 0.63, LANZA = 2.85;

/** De quién es cada carro: su color, sus caballos (pelo, crin y cascos) y quien lo lleva. */
export type Librea = { color: string; pelo: string; crin: string; /** El otro caballo, si no son iguales. */ pelo2?: string; crin2?: string; tunica?: string; piel?: string; cinta?: string };
const BLANCO = { pelo: "#ddcfb6", crin: "#f6efe2" }, NEGRO = { pelo: "#2e2622", crin: "#120f0d" }, BAYO = { pelo: "#7d431f", crin: "#1c130e" }, TORDO = { pelo: "#8f8d8a", crin: "#dcd9d2" };
const ROJO = "#c02619", AZUL = "#1f63b8", ORO = "#eaa313", VERDE = "#258a4d", MORADO = "#7a3aa8";
export const LIBREAS: Record<string, Librea> = {
  // el tuyo, como en la portada: uno castaño y uno blanco
  jerusalen: { color: ROJO, pelo: "#8a4420", crin: "#1c110b", pelo2: BLANCO.pelo, crin2: BLANCO.crin },
  meguido: { color: AZUL, ...NEGRO },
  hazor: { color: ORO, ...BAYO },
  gezer: { color: VERDE, ...TORDO },
  efeso: { color: AZUL, ...NEGRO },
  atenas: { color: ORO, ...BAYO },
  filipos: { color: VERDE, ...TORDO },
  // los de la historia: José en un carro de Egipto, Acab de púrpura y Mardoqueo como en Ester 8:15
  jose: { color: "#1c7f8f", tunica: "#f0e6d2", cinta: "#e0a93a", ...BAYO },
  acab: { color: MORADO, tunica: "#54246f", cinta: "#e8b53e", ...NEGRO },
  mardoqueo: { color: "#2857b4", tunica: "#eef0f4", cinta: "#f0bd45", ...BLANCO },
  tesorero: { color: MORADO, tunica: "#f0c24a", piel: "#5a3420", cinta: "#f5e6c4", ...TORDO },
  // los que van a pie: solo su color en el mapa
  ahimaas: { color: ROJO, ...BLANCO }, etiope: { color: ORO, ...BAYO }, elias: { color: ROJO, ...BLANCO }, felipe: { color: ROJO, ...BLANCO },
};

/** Cómo va un carro en este cuadro (carros3d.ts lo suaviza antes de dibujar). */
export type Marcha = {
  s: number; d: number; v: number; vd: number;
  /** El paso, en zancadas; cuánto galopan (0 quietos, 1 a todo galope) y cuánto se estiran con «¡Arre!». */
  fase: number; galopa: number; arre: number;
  /** Cuánto se atraviesa al patinar y cuánto se ladea en la curva. */
  giro: number; ladea: number;
  /** Va transparente, porque es tu mejor carrera: cuánto se ve (más de 0, hasta 1). */
  sombra?: number;
};

// ---------------------------------------------------------------- lo que mueve la tarjeta de video
/** hombro y rodilla (y, z); centro, abre y dobla, en grados; y a qué parte de la zancada le toca: lo mide galope.json del arte. */
const PATAS = [
  { a: [1.05, 0.62, 0.52, 0.85], b: [-18, 36, 22, -50], f: 0.55 },
  { a: [1.05, 0.62, 0.55, 0.9], b: [-22, 36, 6, -68], f: 0.4 },
  { a: [1.1, -0.55, 0.56, -0.81], b: [14, 34, -4, 42], f: 0.12 },
  { a: [1.1, -0.55, 0.58, -0.64], b: [2, 34, -34, 14], f: 0 },
];
const v4 = (l: number[]) => `vec4(${l.map((x) => x.toFixed(3)).join()})`;
const GIRA = "vec2 gira(vec2 q, float a) { float c = cos(a), s = sin(a); return vec2(q.x * c - q.y * s, q.x * s + q.y * c); }";
const GALOPE = `
attribute float marca, pesa; attribute vec4 aPaso; attribute vec3 aPelo, aCrin;
const vec4 PA[4] = vec4[4](${PATAS.map((p) => v4(p.a)).join()});
const vec4 PB[4] = vec4[4](${PATAS.map((p) => v4(p.b)).join()});
const float PF[4] = float[4](${PATAS.map((p) => p.f.toFixed(3)).join()});
${GIRA}
// las patas: primero dobla la rodilla y después va y viene desde el hombro
void mueveSe(inout vec3 p, inout vec3 n) {
  int k = int(marca / 16.0 + 0.01) - 1;
  float t0 = 6.2831853 * aPaso.x, va = aPaso.y;
  if (k >= 0 && k < 4) {
    vec4 a = PA[k], b = PB[k];
    float t = t0 + 6.2831853 * PF[k], ang = -radians(b.x + sin(t) * b.y * va) * pesa, dob = -radians(b.z + (b.w - b.z) * (0.5 + 0.5 * cos(t)) * va) * smoothstep(0.0, 1.0, (a.z + 0.07 - p.y) / 0.14);
    p.yz = gira(gira(p.yz - a.zw, dob) + a.zw - a.xy, ang) + a.xy;
    n.yz = gira(n.yz, ang + dob);
  } else if (k == 4) {
    // la cola: se levanta al correr y ondea
    float w = pesa * (0.35 + 0.65 * smoothstep(-0.9, -1.35, p.z));
    p.yz = gira(p.yz - vec2(1.42, -0.95), w * (-0.5 * (1.0 - va) + 0.16 * sin(t0 + 1.0) * va)) + vec2(1.42, -0.95);
    p.x += w * sin(t0 * 0.5 + p.z * 3.0) * 0.07;
  }
  // el cuello baja y se alarga con «¡Arre!», y acompaña el paso
  float cue = smoothstep(0.34, 0.86, p.z + (p.y - 1.2) * 0.22) * smoothstep(0.95, 1.4, p.y);
  float baja = cue * (0.34 * aPaso.z + 0.07 * sin(t0 + 2.4) * va - 0.1 * (1.0 - va));
  p.yz = gira(p.yz - vec2(1.28, 0.52), baja) + vec2(1.28, 0.52);
  n.yz = gira(n.yz, baja);
  p.z *= 1.0 + 0.07 * aPaso.z;
  // el cuerpo se mece
  float mece = 0.055 * va * sin(t0 + 0.6);
  p.yz = gira(p.yz - vec2(1.0, 0.0), mece) + vec2(1.0, 0.0);
  n.yz = gira(n.yz, mece);
  p.y += 0.06 * va * (0.6 + sin(t0 + 2.2));
}
vec3 tinteDe() {
  float z = mod(marca, 16.0);
  // las patas se oscurecen hacia el casco, como en los caballos bayos
  return z < 0.5 ? mix(aPelo, aCrin, smoothstep(0.78, 0.3, position.y) * 0.55 * step(0.5, marca / 16.0)) : z < 1.5 ? aCrin : z < 2.5 ? vec3(0.12, 0.05, 0.022) : vec3(0.03, 0.022, 0.016);
}`;
const AURIGA = `
attribute float marca, pesa; attribute vec4 aPaso; attribute vec3 aTunica, aPiel, aCinta;
${GIRA}
// se inclina desde las rodillas: a los lados en la curva, adelante con «¡Arre!» y atrás al frenar
void mueveSe(inout vec3 p, inout vec3 n) {
  float k = smoothstep(0.1, 1.1, p.y);
  p.xy = gira(p.xy - vec2(0.0, 0.15), aPaso.x * k) + vec2(0.0, 0.15);
  n.xy = gira(n.xy, aPaso.x * k);
  p.yz = gira(p.yz - vec2(0.45, 0.0), aPaso.y * k) + vec2(0.45, 0.0);
  n.yz = gira(n.yz, aPaso.y * k);
  p.y += aPaso.z;
}
vec3 tinteDe() {
  float z = mod(marca, 16.0);
  return z < 0.5 ? aPiel : z < 1.5 ? vec3(0.03, 0.016, 0.01) : z < 2.5 ? aTunica : z < 3.5 ? aCinta * 0.55 : z < 4.5 ? vec3(0.1, 0.045, 0.02) : aCinta;
}`;
const CAJA = `
attribute float equipo, rienda; attribute vec4 aPaso; attribute vec3 aColor; varying vec2 vPared; varying float vEquipo;
${GIRA}
void mueveSe(inout vec3 p, inout vec3 n) {
  // el yugo y las riendas siguen a los caballos, que en la curva van girados; las riendas salen de las manos
  float w = smoothstep(2.2, 2.8, p.z);
  p.xz = gira(p.xz - vec2(0.0, ${LANZA.toFixed(2)}), -aPaso.y * w) + vec2(0.0, ${LANZA.toFixed(2)});
  p.x -= sin(aPaso.x) * 1.35 * rienda;
  p.y += (aPaso.z + sin(p.z * 2.2 + aPaso.z * 60.0) * 0.02 * (1.0 - rienda)) * step(0.001, rienda);
}
vec3 tinteDe() { vPared = uv; vEquipo = equipo; return equipo > 0.5 ? aColor : vec3(1.0); }`;
const RUEDA = `
attribute vec4 aPaso;
${GIRA}
void mueveSe(inout vec3 p, inout vec3 n) { p.yz = gira(p.yz, aPaso.x); n.yz = gira(n.yz, aPaso.x); }
vec3 tinteDe() { return vec3(1.0); }`;

/** La luz del lugar que comparten todas las piezas: el filo del sol y la sombra pintada del suelo (carros-lugar.ts la llena). */
export type Luz = { uFilo: { value: Color }; uMapa: { value: unknown }; uCabe: { value: unknown } };
type Shader = WebGLProgramParametersWithUniforms;
const pone = (s: Shader, clave: string, glsl: string) => (s.vertexShader = s.vertexShader.replace(clave, glsl));
const cambia = (s: Shader, clave: string, glsl: string) => (s.fragmentShader = s.fragmentShader.replace(clave, glsl));

class Copias {
  readonly m: InstancedMesh<BufferGeometry, MeshStandardMaterial>;
  readonly a: Record<string, InstancedBufferAttribute> = {};
  constructor(g0: BufferGeometry, n: number, mueve: string, datos: Record<string, number>, luz: Luz, { pulido = 0.35, doble = false, pinta = "" } = {}) {
    // una copia liviana: comparte los puntos con la figura y lleva lo suyo de cada carro
    const g = new BufferGeometry();
    g.index = g0.index;
    for (const [k, v] of Object.entries(g0.attributes)) g.setAttribute(k, v);
    for (const [k, t] of Object.entries(datos)) g.setAttribute(k, (this.a[k] = new InstancedBufferAttribute(new Float32Array(n * t), t)));
    const mat = new MeshStandardMaterial({ roughness: 1 - pulido, vertexColors: true, side: doble ? DoubleSide : FrontSide, envMapIntensity: 0.9 });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, luz);
      pone(s, "#include <common>", `#include <common>\n${mueve}\nvarying vec3 vTinte; varying float vAire, vSol; uniform sampler2D uMapa; uniform vec4 uCabe;`);
      pone(s, "#include <beginnormal_vertex>", "vec3 enSitio = position, objectNormal = normal;\nmueveSe(enSitio, objectNormal);");
      pone(s, "#include <begin_vertex>", `vec3 transformed = enSitio;
        vTinte = tinteDe(); vAire = aPaso.w;
        vec4 centro = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vSol = centro.y > 1.2 ? 1.0 : 1.0 - texture2D(uMapa, centro.xz * uCabe.xy + uCabe.zw).b;`);
      cambia(s, "#include <common>", `#include <common>\nvarying vec3 vTinte; varying float vAire, vSol; uniform vec3 uFilo;${pinta ? "\nvarying vec2 vPared; varying float vEquipo;" : ""}`);
      // lo que pasa pegado a la cámara se borra: el que viene detrás nunca tapa el carro propio
      cambia(s, "#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        float grano = fract(dot(floor(gl_FragCoord.xy), vec2(0.754877, 0.56984)));
        if (grano > smoothstep(0.7, 2.1, vViewPosition.z) || vAire > 0.0 && (mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.0) > 0.5 || grano > vAire)) discard;`);
      cambia(s, "#include <color_fragment>", `#include <color_fragment>\n  diffuseColor.rgb *= vTinte;\n${pinta}`);
      cambia(s, "#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse *= 0.25 + 0.75 * vSol; reflectedLight.directSpecular *= vSol;");
      cambia(s, "#include <opaque_fragment>", `float filo = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6);
        outgoingLight += uFilo * filo * (0.25 + 0.75 * vSol) * (0.2 + diffuseColor.rgb);
        if (vAire > 0.0) outgoingLight = mix(outgoingLight, vec3(0.72, 0.9, 1.25), 0.6);
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => `tiro${mueve.length}${pinta.length}`;
    const hondo = new MeshDepthMaterial();
    hondo.onBeforeCompile = (s) => {
      pone(s, "#include <common>", `#include <common>\n${mueve}`);
      pone(s, "#include <begin_vertex>", "vec3 transformed = position, nada = normal;\nmueveSe(transformed, nada);");
      // el transparente no hace sombra
      pone(s, "#include <project_vertex>", "#include <project_vertex>\nif (aPaso.w > 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);");
    };
    hondo.customProgramCacheKey = () => `tirohondo${mueve.length}`;
    this.m = new InstancedMesh(g, mat, n);
    this.m.customDepthMaterial = hondo;
    this.m.castShadow = true;
    this.m.receiveShadow = true;
    this.m.frustumCulled = false;
  }
  sube(n: number) {
    this.m.count = n;
    this.m.instanceMatrix.needsUpdate = true;
    for (const x of Object.values(this.a)) x.needsUpdate = true;
  }
  suelta() {
    this.m.material.dispose();
    this.m.customDepthMaterial!.dispose();
    this.m.dispose();
  }
}

// ---------------------------------------------------------------- el carro
const tubo = (p: [number, number, number][], r: number, color: string, pasos = 16, lados = 6) => pinta(new TubeGeometry(new CatmullRomCurve3(p.map((q) => new Vector3(...q))), pasos, r, lados), color);
/** La caja del carro con su lanza, su yugo y sus riendas. El eje de las ruedas queda en z = 0. */
function cajaDelCarro(): BufferGeometry {
  const MADERA = "#7a5230", METAL = "#d7a242", CUERO = "#3a2416", OSCURA = "#33210f";
  const alto = (z: number) => 0.56 + 0.74 * Math.min(1, Math.max(0.35, (z + 0.55) / 0.6));
  // la pared: curva por delante y abierta por detrás, por fuera y por dentro
  const planta: [number, number][] = [[0.55, -0.4], ...Array.from({ length: 19 }, (_, i) => [Math.cos((i / 18) * Math.PI) * 0.55, -0.1 + Math.sin((i / 18) * Math.PI) * 0.56] as [number, number]), [-0.55, -0.4]];
  const pared = (mete: number) => {
    const g = new BufferGeometry(), pos: number[] = [], uv: number[] = [], ix: number[] = [];
    planta.forEach(([x, z], i) => {
      for (const v of [0, 1]) pos.push(x * (1 - mete), 0.53 + (alto(z) - 0.53) * v, z - mete * 0.4), uv.push(i / (planta.length - 1), v);
      if (i) ix.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2, i * 2 + 1, i * 2 - 1);
    });
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)).setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  };
  const fuera = pinta(pared(0), "#ffffff"), dentro = pinta(pared(0.05), "#7d6a5c");
  const borde = planta.map(([x, z]) => [x * 0.98, alto(z), z] as [number, number, number]), pie = planta.map(([x, z]) => [x * 1.01, 0.56, z] as [number, number, number]);
  // el yugo: dos arcos, uno sobre cada cuello, con las puntas hacia atrás; la lanza termina debajo, sin asomar
  const yugo = Array.from({ length: 25 }, (_, i) => { const x = -0.86 + (1.72 * i) / 24; return [x, 1.7 + 0.17 * Math.cos((x / 0.5) * Math.PI + Math.PI), LANZA - 0.16 * Math.abs(x) ** 1.5] as [number, number, number]; });
  const liso = [
    pinta(new BoxGeometry(1.1, 0.07, 0.86), MADERA).translate(0, 0.53, 0),
    tubo(borde, 0.038, METAL, 40), tubo(pie, 0.026, METAL, 36, 5),
    pinta(new CylinderGeometry(0.04, 0.04, 1.62, 8).rotateZ(Math.PI / 2), OSCURA).translate(0, 0.5, 0),
    tubo([[0, 0.5, 0.3], [0, 0.55, 0.9], [0, 0.95, 1.75], [0, 1.4, 2.55], [0, 1.49, LANZA - 0.05]], 0.026, OSCURA, 14, 5),
    tubo(yugo, 0.042, "#5b3a20", 34),
    // un aro donde la lanza se amarra al yugo
    pinta(new TorusGeometry(0.06, 0.022, 6, 12), METAL).translate(0, 1.53, LANZA),
  ];
  const riendas = [-1, 1].flatMap((s) => [-1, 1].map((h) => tubo([[s * 0.13, 1.74, 0.58], [s * 0.34 + h * 0.1, 1.68, 1.75], [s * 0.5 + h * 0.16, 1.75, 2.8], [s * 0.5 + h * 0.11, 1.5, 3.44]], 0.016, CUERO, 14, 4)));
  // `junta` solo deja lo de todas: el equipo y las riendas se marcan después, por orden
  const partes = [fuera, dentro, ...liso, ...riendas], cuenta = partes.map((g) => (g.index ? g.index.count : g.getAttribute("position").count)), g = junta(...partes);
  const n = g.getAttribute("position").count, equipo = new Float32Array(n), rienda = new Float32Array(n), z = g.getAttribute("position");
  let i = 0;
  partes.forEach((p, k) => {
    for (const fin = i + cuenta[k]; i < fin; i++) {
      if (p === fuera || p === dentro) equipo[i] = 1;
      if (riendas.includes(p)) rienda[i] = Math.max(0.002, 1 - (z.getZ(i) - 0.58) / 2.2);
    }
  });
  return g.setAttribute("equipo", new BufferAttribute(equipo, 1)).setAttribute("rienda", new BufferAttribute(rienda, 1));
}
/** La cenefa dorada de la pared del carro: dos filetes y una fila de flores. */
const CENEFA = `
  if (vEquipo > 0.5) {
    float u = vPared.x * 11.0, c = length(vec2((fract(u) - 0.5) * 0.9, (vPared.y - 0.5) * 1.5)), a = atan((vPared.y - 0.5) * 1.5, (fract(u) - 0.5) * 0.9);
    float oro = max(smoothstep(0.035, 0.02, abs(vPared.y - 0.84)), smoothstep(0.035, 0.02, abs(vPared.y - 0.16)));
    oro = max(oro, smoothstep(0.02, -0.02, c - 0.2 - 0.09 * cos(a * 6.0)) * smoothstep(0.05, 0.07, c));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.82, 0.52, 0.14), oro * 0.92);
  }`;
function rueda(): BufferGeometry {
  const radio = (i: number) => mueve(new CylinderGeometry(0.02, 0.026, 0.42, 5), 0, 0.24, 0).rotateX((i * Math.PI) / 4);
  return junta(
    pinta(new TorusGeometry(0.455, 0.045, 7, 26).rotateY(Math.PI / 2), "#553417"), pinta(new TorusGeometry(0.494, 0.014, 4, 26).rotateY(Math.PI / 2), "#8d8377"),
    ...Array.from({ length: 8 }, (_, i) => pinta(radio(i), "#b98a52")), pinta(new CylinderGeometry(0.07, 0.085, 0.16, 10).rotateZ(Math.PI / 2), "#7a4e28"), pinta(new SphereGeometry(0.045, 8, 6), "#d7a242").translate(0.085, 0, 0), pinta(new SphereGeometry(0.045, 8, 6), "#d7a242").translate(-0.085, 0, 0),
  );
}

// ---------------------------------------------------------------- todos los carros
const F = new Vector3(), U = new Vector3(), L = new Vector3(), TAM = new Vector3(), M = new Matrix4(), M2 = new Matrix4(), N = new Matrix4(), C = new Color();
/** Un marco de pie en la pista: mira hacia `F`, ladeado `rueda` sobre su marcha. */
function marco(x: number, y: number, z: number, ladea: number, sal: Matrix4) {
  F.normalize();
  L.set(F.z, 0, -F.x).normalize();
  U.crossVectors(F, L);
  const c = Math.cos(ladea), s = Math.sin(ladea);
  // ladearse es girar los lados y lo alto alrededor de la marcha
  const ux = U.x * c - L.x * s, uy = U.y * c - L.y * s, uz = U.z * c - L.z * s;
  L.set(L.x * c + U.x * s, L.y * c + U.y * s, L.z * c + U.z * s);
  sal.makeBasis(L, U.set(ux, uy, uz), F).scale(TAM.setScalar(ES)).setPosition(x, y, z);
}
export class Tiros {
  private caballos: Copias;
  private gente: Copias;
  private cajas: Copias;
  private ruedas: Copias;
  private van = 0;
  private propias: BufferGeometry[];
  constructor(mundo: Group, figuras: Map<string, BufferGeometry>, tope: number, luz: Luz) {
    this.propias = [cajaDelCarro(), rueda()];
    this.caballos = new Copias(figuras.get("caballo")!, tope * 2, GALOPE, { aPaso: 4, aPelo: 3, aCrin: 3 }, luz, { pulido: 0.42 });
    this.gente = new Copias(figuras.get("auriga")!, tope, AURIGA, { aPaso: 4, aTunica: 3, aPiel: 3, aCinta: 3 }, luz, { pulido: 0.2 });
    this.cajas = new Copias(this.propias[0], tope, CAJA, { aPaso: 4, aColor: 3 }, luz, { pulido: 0.5, doble: true, pinta: CENEFA });
    this.ruedas = new Copias(this.propias[1], tope * 2, RUEDA, { aPaso: 4 }, luz, { pulido: 0.4 });
    mundo.add(...[this.caballos, this.gente, this.cajas, this.ruedas].map((x) => x.m));
  }
  /** Lo que no cambia en la carrera: de quién es cada uno. */
  viste(i: number, l: Librea) {
    const pinta = (c: Copias, k: string, n: number, hex: string) => (C.set(hex), c.a[k].setXYZ(n, C.r, C.g, C.b));
    for (const j of [0, 1]) pinta(this.caballos, "aPelo", i * 2 + j, (j && l.pelo2) || l.pelo), pinta(this.caballos, "aCrin", i * 2 + j, (j && l.crin2) || l.crin);
    pinta(this.gente, "aTunica", i, l.tunica ?? l.color);
    pinta(this.gente, "aPiel", i, l.piel ?? "#b9794f");
    pinta(this.gente, "aCinta", i, l.cinta ?? "#f0e2c0");
    pinta(this.cajas, "aColor", i, l.color);
  }
  /** Pone un carro. El tiro va articulado: los caballos ya doblaron cuando la caja todavía va derecha. */
  pon(i: number, c: Circuito, m: Marcha) {
    const lado = m.vd / Math.max(m.v, 3), p = lugar(c, m.s + YUGO, m.d + m.vd * 0.07), q = lugar(c, m.s - EJE, m.d - m.vd * 0.1), aire = m.sombra ?? 0;
    this.van = Math.max(this.van, i + 1);
    // los caballos, hacia donde va la pista (y un poco hacia la huella nueva)
    F.set(p.rx - p.rz * lado, p.ry, p.rz + p.rx * lado);
    const giroDe = (a: number) => { const s = Math.sin(a), co = Math.cos(a), x = F.x; F.set(x * co + F.z * s, F.y, F.z * co - x * s); };
    giroDe(m.giro * 0.3);
    const yaw = Math.atan2(F.x, F.z);
    marco(p.x, p.y, p.z, m.ladea * 0.5, M);
    for (const j of [0, 1]) {
      N.copy(M).multiply(M2.makeTranslation(j ? 0.5 : -0.5, 0, -0.5 - j * 0.05));
      this.caballos.m.setMatrixAt(i * 2 + j, N);
      this.caballos.a.aPaso.setXYZW(i * 2 + j, m.fase + j * 0.13, m.galopa, m.arre, aire);
    }
    // la caja, del eje al yugo; al patinar se va de lado
    F.set(p.x - q.x, p.y - q.y, p.z - q.z);
    giroDe(m.giro * 1.05);
    let dobla = yaw - Math.atan2(F.x, F.z);
    dobla -= Math.round(dobla / (Math.PI * 2)) * Math.PI * 2;
    F.normalize();
    const salta = Math.abs(Math.sin(m.s * 5.1) + Math.sin(m.s * 7.7)) * 0.012 * Math.min(1, m.v / 6), x = p.x - F.x * LANZA * ES, y = p.y - F.y * LANZA * ES + salta, z = p.z - F.z * LANZA * ES;
    marco(x, y, z, -m.ladea * 0.35, M);
    const inclina = m.ladea * 1.5, adelante = -0.3 * m.arre + 0.12 * (1 - m.galopa);
    this.cajas.m.setMatrixAt(i, M);
    this.cajas.a.aPaso.setXYZW(i, inclina, dobla, salta * 3, aire);
    this.gente.m.setMatrixAt(i, N.copy(M).multiply(M2.makeTranslation(0, 0.56, 0.02)));
    this.gente.a.aPaso.setXYZW(i, inclina, -adelante, salta * 1.5, aire);
    for (const j of [0, 1]) {
      this.ruedas.m.setMatrixAt(i * 2 + j, N.copy(M).multiply(M2.makeTranslation(j ? 0.74 : -0.74, 0.5, 0)));
      this.ruedas.a.aPaso.setXYZW(i * 2 + j, (m.s / 0.25) % (Math.PI * 2), 0, 0, aire);
    }
  }
  /** El marco de la caja de un carro (en metros, con el eje en z = 0): para poner algo adentro. */
  caja(i: number, sal: Matrix4) {
    this.cajas.m.getMatrixAt(i, sal);
  }
  sube() {
    this.caballos.sube(this.van * 2);
    this.gente.sube(this.van);
    this.cajas.sube(this.van);
    this.ruedas.sube(this.van * 2);
  }
  suelta() {
    for (const x of [this.caballos, this.gente, this.cajas, this.ruedas]) x.suelta();
    this.propias.forEach((g) => g.dispose());
  }
}
