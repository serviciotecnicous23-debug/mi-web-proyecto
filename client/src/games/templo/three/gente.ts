/**
 * La gente del juego (docs/guia-visual.md, sección 6): cada persona sale de su pintura (docs/arte-de-los-juegos.md). Aquí se
 * cargan las mallas ya listas, con su pintura y su máscara, y se arma el material que las dibuja: la tarjeta de video
 * mueve la malla con el esqueleto (esqueleto.ts), corre la tela con el andar y tiñe cada prenda del color que toque.
 *
 * La máscara guarda, para cada prenda, qué tan lejos queda su borde (0,5 es el borde): por eso el color, las franjas y las
 * orlas de oro salen nítidas aunque la imagen sea chica.
 */
import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { LARGO_HUESOS, N_HUESOS } from "./esqueleto";
import { compartido } from "./dibujantes";
import { parejaDeNormales } from "./hueco";
import { conFuegos } from "./luces";

export type NombreGente =
  | "aprendiz" | "sacerdote" | "principal" | "sumo" | "lino" | "azarias" | "rey" | "profeta" | "oficial" | "tunica"
  | "hombre1" | "hombre2" | "hombre3" | "mujer1" | "mujer2" | "anciana" | "moza" | "nino" | "nina" | "anciano" | "levita" | "noble";

/** Nunca se pisa un archivo publicado: si cambia un personaje, va en una carpeta nueva (docs/arte-de-los-juegos.md). */
const CARPETA = "/arte-juegos/v1/gente/";

/** Las prendas que se pueden teñir. */
export type Prenda = "tunica" | "manto" | "cabeza" | "piel" | "pelo" | "cinto" | "pies";
const PRENDAS: Prenda[] = ["tunica", "manto", "cabeza", "piel", "pelo", "cinto", "pies"];

export type Modelo = {
  nombre: NombreGente;
  /** La malla entera, sin la cabeza y solo la cabeza (comparten los datos: cambia lo que se dibuja). */
  todo: THREE.BufferGeometry; cuerpo: THREE.BufferGeometry; cabeza: THREE.BufferGeometry;
  /** La malla entera con muchos menos triángulos, para verla de lejos. */
  lejos: THREE.BufferGeometry;
  mapa: THREE.Texture; mascara: THREE.Texture;
  /** El color medio de cada prenda en la pintura (lineal). */
  medias: Partial<Record<Prenda, [number, number, number]>>;
  ruedo: number; ruedoManto: number; dobla: number; alto: number;
  /** Los ojos: centro (x, y) y radios, para pestañear. */
  ojos: number[][];
};

// ---------------------------------------------------------------- la carga
const listos = new Map<NombreGente, Modelo>();
const pedidos = new Map<NombreGente, Promise<Modelo | null>>();

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

function textura(url: string, color: boolean): Promise<THREE.Texture> {
  return new Promise((ok, mal) => {
    new THREE.TextureLoader().load(
      url,
      (t) => {
        t.flipY = false;
        t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        t.anisotropy = color ? 4 : 1;
        ok(compartido(t));
      },
      undefined,
      mal,
    );
  });
}

async function cargar(nombre: NombreGente): Promise<Modelo> {
  const base = `${CARPETA}${nombre}`;
  const [datos, mapa, mascara] = await Promise.all([
    fetch(`${base}.bin`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${r.status}`)))),
    textura(`${base}.webp`, true),
    textura(`${base}-m.webp`, false),
    MeshoptDecoder.ready,
  ]);
  const cab = new Uint32Array(datos, 0, 2);
  if (cab[0] !== 0x544e4547) throw new Error("no es un personaje");
  const m = JSON.parse(new TextDecoder().decode(new Uint8Array(datos, 8, cab[1])));
  const inicio = 8 + cab[1];
  const capa = (k: string) => {
    const [o, l, paso, n] = m.capas[k] as number[];
    const sal = new Uint8Array(paso * n);
    const src = new Uint8Array(datos, inicio + o, l);
    if (k.startsWith("ind")) MeshoptDecoder.decodeIndexBuffer(sal, n, paso, src);
    else MeshoptDecoder.decodeVertexBuffer(sal, n, paso, src);
    return sal.buffer;
  };
  const at = {
    position: new THREE.BufferAttribute(new Int16Array(capa("pos")), 4, true),
    normal: new THREE.BufferAttribute(new Int8Array(capa("nor")), 4, true),
    uv: new THREE.BufferAttribute(new Uint16Array(capa("uv")), 2, true),
    hueso: new THREE.BufferAttribute(new Uint8Array(capa("hueso")), 4),
    peso: new THREE.BufferAttribute(new Uint8Array(capa("peso")), 4, true),
  };
  const ind = new THREE.BufferAttribute(new Uint16Array(capa("ind")), 1);
  const lejano = m.capas.ind1 ? new THREE.BufferAttribute(new Uint16Array(capa("ind1")), 1) : ind;
  const [nc, nk, nh] = (m.partes as number[]).map((t) => t * 3);
  const malla = (indice: THREE.BufferAttribute, desde: number, cuantos: number) => {
    const g = compartido(new THREE.BufferGeometry());
    for (const [k, a] of Object.entries(at)) g.setAttribute(k, a);
    g.setIndex(indice);
    g.setDrawRange(desde, cuantos);
    // la posición está guardada en chico (de −1 a 1): la esfera que la envuelve se dice a mano
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.6, 0), 1.15);
    g.boundingBox = new THREE.Box3(new THREE.Vector3(-0.42, 0, -0.25), new THREE.Vector3(0.42, m.alto, 0.25));
    return g;
  };
  return {
    nombre, mapa, mascara, medias: m.medias, ruedo: m.ruedo, ruedoManto: m.ruedoManto, dobla: m.dobla, alto: m.alto, ojos: m.ojos ?? [],
    todo: malla(ind, 0, nc + nk + nh), cuerpo: malla(ind, 0, nc + nk), cabeza: malla(ind, nc, nk + nh), lejos: malla(lejano, 0, lejano.count),
  };
}

/** Pide un personaje (una sola vez) y avisa cuando está. Si falla la conexión, prueba de nuevo; null si no se pudo. */
export function pedirGente(nombre: NombreGente): Promise<Modelo | null> {
  const ya = pedidos.get(nombre);
  if (ya) return ya;
  const p = (async () => {
    for (let i = 0; i < 4; i++) {
      try {
        const m = await cargar(nombre);
        listos.set(nombre, m);
        return m;
      } catch (e) {
        if (i === 3) console.warn("[gente] no se pudo cargar", nombre, e);
        else await espera(700 * (i + 1) * (i + 1));
      }
    }
    // que se pueda volver a pedir más tarde
    pedidos.delete(nombre);
    return null;
  })();
  pedidos.set(nombre, p);
  return p;
}

/** El personaje, si ya está cargado. */
export const genteLista = (nombre: NombreGente): Modelo | null => listos.get(nombre) ?? null;

/** Pide varios de una vez; termina cuando están todos (o a los `tope` milisegundos, para no trabar la entrada). */
export function precargarGente(nombres: NombreGente[], tope = 6000): Promise<void> {
  return Promise.race([Promise.all([...new Set(nombres)].map(pedirGente)).then(() => undefined), espera(tope).then(() => undefined)]);
}

// ---------------------------------------------------------------- la tarjeta de video
/** Lo que mide la posición guardada (de −1 a 1) en el juego. */
const MEDIDA = "1.6";

/**
 * La tela (docs/guia-visual.md, sección 6): de la cintura para abajo la ropa sigue al ruedo, que se mueve con un resorte
 * (pose.ts), tanto más cuanto más abajo. Las piernas y los pies no se corren: solo lo que mueven los huesos de la falda.
 */
const VERTICE_PARS = `
attribute vec4 hueso;
attribute vec4 peso;
varying vec3 vReposo;
varying vec3 vReposoN;
#ifdef GRUPO
attribute float fila;
uniform highp sampler2D uFilas;
varying vec4 vT0; varying vec4 vT1; varying vec4 vT2; varying vec4 vT3; varying vec4 vT4;
varying float vParpado;
vec4 dato(int c) { return texelFetch(uFilas, ivec2(c, int(fila + 0.5)), 0); }
#else
uniform vec4 uHuesos[${N_HUESOS * 3}];
uniform vec4 uTela;
vec4 dato(int c) { return uHuesos[c]; }
#endif
vec4 gFila0; vec4 gFila1; vec4 gFila2;
void juntarHuesos() {
  ivec4 b = ivec4(hueso + 0.5) * 3;
  gFila0 = dato(b.x) * peso.x + dato(b.y) * peso.y;
  gFila1 = dato(b.x + 1) * peso.x + dato(b.y + 1) * peso.y;
  gFila2 = dato(b.x + 2) * peso.x + dato(b.y + 2) * peso.y;
  if (peso.z > 0.0) {
    gFila0 += dato(b.z) * peso.z + dato(b.w) * peso.w;
    gFila1 += dato(b.z + 1) * peso.z + dato(b.w + 1) * peso.w;
    gFila2 += dato(b.z + 2) * peso.z + dato(b.w + 2) * peso.w;
  }
}
vec3 telaMueve(vec3 p, vec4 t, float cuelga) {
  float u = clamp((0.57 - p.y) / 0.52, 0.0, 1.0);
  float w = u * u * cuelga;
  float ga = t.z * w;
  float cg = cos(ga), sg = sin(ga);
  p.xz = vec2(p.x * cg + p.z * sg, p.z * cg - p.x * sg);
  p.x += t.x * w;
  p.z += t.y * w;
  return p;
}
`;

/** Dónde va cada cosa en la fila de una persona del grupo: los huesos, sus cinco colores y la tela (con el pestañeo). */
export const COL = { colores: N_HUESOS * 3, tela: N_HUESOS * 3 + 5, ancho: N_HUESOS * 3 + 6 };

const FRAGMENTO_PARS = `
uniform sampler2D uMascara;
uniform vec4 uOjos[2];
varying vec3 vReposo;
varying vec3 vReposoN;
#ifdef GRUPO
varying vec4 vT0; varying vec4 vT1; varying vec4 vT2; varying vec4 vT3; varying vec4 vT4;
varying float vParpado;
#else
uniform vec4 uTinte[7];
uniform float uParpado;
uniform vec4 uFranja;
uniform vec4 uCorrea;
uniform vec4 uMedidas;
uniform vec3 uOro;
#endif
float gOro;
/** Una prenda teñida: la luz de la pintura con el color nuevo. Lo mucho más claro que su prenda no pasa de una vez y media. */
vec3 tenido(vec3 c, float lum, vec4 t, float donde) {
  return t.a > 0.0 ? mix(c, min(lum, t.a * 1.5) * t.rgb, donde) : c;
}
`;

/** El color de cada punto: la pintura, teñida prenda por prenda. */
const COLOR = `
{
  gOro = 0.0;
  vec3 pint = texture2D(map, vMapUv).rgb;
  float xm = clamp(vMapUv.x, 0.003, 0.997) * 0.5;
  vec3 za = texture2D(uMascara, vec2(xm, vMapUv.y)).rgb;
  vec3 zb = texture2D(uMascara, vec2(xm + 0.5, vMapUv.y)).rgb;
  vec3 na = clamp(fwidth(za), 0.012, 0.3), nb = clamp(fwidth(zb), 0.012, 0.3);
  // la túnica, el manto y el tocado; la piel, el pelo y el cinto (o las sandalias, abajo)
  vec3 ma = smoothstep(0.5 - na, 0.5 + na, za), mb = smoothstep(0.5 - nb, 0.5 + nb, zb);
  // los ojos y los labios no se tiñen con la piel
  mb.x *= smoothstep(0.3, 0.52, (pint.r - pint.b) / max(pint.r, 0.002));
  float lum = dot(pint, vec3(0.2126, 0.7152, 0.0722));
  vec3 c = pint;
#ifdef GRUPO
  c = tenido(c, lum, vT0, ma.x);
  // el acento es el manto; quien no lleva manto lo muestra en el cinto
  #ifdef CON_MANTO
  c = tenido(c, lum, vT1, ma.y);
  #else
  c = tenido(c, lum, vT1, mb.z * step(0.2, vReposo.y));
  #endif
  c = tenido(c, lum, vT2, ma.z);
  c = mix(c, pint * vT3.rgb, mb.x * vT3.a);
  c = tenido(c, lum, vT4, mb.y);
  float cierra = vParpado;
#else
  c = tenido(c, lum, uTinte[0], ma.x);
  c = tenido(c, lum, uTinte[1], ma.y);
  c = tenido(c, lum, uTinte[2], ma.z);
  c = mix(c, pint * uTinte[3].rgb, mb.x * uTinte[3].a);
  c = tenido(c, lum, uTinte[4], mb.y);
  float bajo = 1.0 - step(0.2, vReposo.y);
  c = tenido(c, lum, uTinte[5], mb.z * (1.0 - bajo));
  c = tenido(c, lum, uTinte[6], mb.z * bajo);
  float cierra = uParpado;
  #ifdef ROPA
  {
    float an = clamp(fwidth(vReposo.y), 0.0006, 0.01), ax = clamp(fwidth(vReposo.x), 0.0006, 0.01);
    float sombra = clamp(lum * 1.6 + 0.25, 0.35, 1.1);
    float tronco = 1.0 - smoothstep(0.125, 0.14, abs(vReposo.x) - max(0.0, 0.62 - vReposo.y) * 0.5);
    // dos franjas de los hombros al ruedo, y el ruedo y los puños del color de las franjas
    float d = abs(abs(vReposo.x) - 0.066 - max(0.0, 0.6 - vReposo.y) * 0.05);
    float fr = (1.0 - smoothstep(0.0105 - ax, 0.0105 + ax, d)) * tronco * step(0.25, abs(vReposoN.z));
    float pu = 1.0 - smoothstep(uMedidas.x + 0.022 - an, uMedidas.x + 0.022 + an, vReposo.y);
    float cu = smoothstep(0.10, 0.14, zb.x) * step(0.2, abs(vReposo.x)) * step(0.45, vReposo.y);
    c = mix(c, uFranja.rgb * sombra, max(fr, max(pu, cu)) * ma.x * uFranja.a);
    // los bordados: dos hilos de oro en el ruedo y uno en el cuello, con flores de colores entre los hilos
    float r1 = vReposo.y - uMedidas.x - 0.03, r2 = vReposo.y - uMedidas.x - 0.062;
    float hilo = max(1.0 - smoothstep(0.0032, 0.0032 + an, abs(r1)), 1.0 - smoothstep(0.0032, 0.0032 + an, abs(r2)));
    hilo = max(hilo, smoothstep(0.08, 0.12, zb.x) * (1.0 - smoothstep(0.2, 0.24, zb.x)) * step(0.8, vReposo.y));
    hilo *= ma.x * uOro.x;
    float vuelta = atan(vReposo.x, vReposo.z) * 7.0 / 3.14159265;
    vec2 fl = vec2((fract(vuelta) - 0.5) * 0.06, vReposo.y - uMedidas.x - 0.046);
    float flor = (1.0 - smoothstep(0.0072, 0.0088, length(fl))) * ma.x * uOro.x;
    c = mix(c, (mod(floor(vuelta), 2.0) < 0.5 ? vec3(0.42, 0.012, 0.03) : vec3(0.02, 0.06, 0.32)) * sombra * 1.4, flor);
    // la orla de oro del manto fino y los dos hilos de la faja fina
    float orla = (smoothstep(0.5, 0.56, za.y) - smoothstep(0.7, 0.76, za.y)) * uOro.y;
    float hf = (smoothstep(0.5, 0.55, zb.z) - smoothstep(0.62, 0.68, zb.z)) * (1.0 - bajo) * uOro.z;
    gOro = max(hilo, max(orla, hf));
    c = mix(c, vec3(0.72, 0.43, 0.09) * (0.55 + sombra * 0.55), gOro);
    // la correa del zurrón, cruzada del hombro a la cadera
    float dc = dot(vReposo.xy - vec2(0.09, 0.84), vec2(0.8575, -0.5145));
    float co = (1.0 - smoothstep(0.0115 - an, 0.0115 + an, abs(dc))) * step(0.43, vReposo.y) * step(vReposo.y, 0.885) * tronco * (1.0 - mb.x) * uCorrea.a;
    c = mix(c, uCorrea.rgb * sombra, co);
  }
  #endif
#endif
  // el pestañeo: el párpado baja sobre el ojo y se ve la línea de las pestañas
  if (cierra > 0.01 && vReposoN.z > 0.15 && vReposo.y > 0.9) {
    for (int i = 0; i < 2; i++) {
      vec4 oj = uOjos[i];
      if (oj.w <= 0.0) continue;
      vec2 d = (vReposo.xy - oj.xy) / oj.zw;
      float r = dot(d, d);
      if (r < 1.3) {
        float tapa = (1.0 - smoothstep(0.92, 1.2, r)) * smoothstep(1.0 - cierra * 2.2, 1.15 - cierra * 2.2, d.y);
        float linea = smoothstep(0.55, 0.8, r) * step(d.y, 0.05);
        #ifdef GRUPO
        vec3 piel = uOjosPiel * mix(vec3(1.0), vT3.rgb, vT3.a);
        #else
        vec3 piel = uOjosPiel * mix(vec3(1.0), uTinte[3].rgb, uTinte[3].a);
        #endif
        c = mix(c, mix(piel * (0.86 + 0.14 * d.y), piel * 0.16, linea), tapa);
      }
    }
  }
  diffuseColor.rgb *= c;
}`;

/** La luz que nunca le falta a la gente (como la del día, de 0 a 1), aunque sea de noche o esté bajo techo. */
const LUZ_MINIMA = "0.36";

/**
 * De noche o bajo techo, una luz suave de frente para que a la gente siempre se le vea la cara; de día no suma nada.
 * Y el oro brilla: un destello donde da la luz (las orlas y lo dorado de las vestiduras).
 */
const DESTELLO = `
{
  vec3 pesoLuz = vec3(0.2126, 0.7152, 0.0722);
  float hay = dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, pesoLuz) / max(dot(diffuseColor.rgb, pesoLuz), 0.004);
  outgoingLight += diffuseColor.rgb * vec3(1.0, 0.96, 0.92) * max(0.0, ${LUZ_MINIMA} * (0.6 + 0.4 * normal.z) - hay);
}
{
  float dorado = max(gOro, smoothstep(0.16, 0.34, diffuseColor.r - diffuseColor.b * 1.6) * smoothstep(0.25, 0.5, diffuseColor.g) * uDorado);
  float br = pow(max(dot(normalize(normal), normalize(vec3(0.25, 0.75, 0.6))), 0.0), 18.0);
  outgoingLight += vec3(1.0, 0.78, 0.36) * dorado * br * 0.7 * clamp(dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(0.5)), 0.0, 1.0);
}`;

export type UniformesFigura = {
  uHuesos: { value: Float32Array }; uTela: { value: THREE.Vector4 }; uTinte: { value: THREE.Vector4[] }; uParpado: { value: number };
  uFranja: { value: THREE.Vector4 }; uCorrea: { value: THREE.Vector4 }; uMedidas: { value: THREE.Vector4 }; uOro: { value: THREE.Vector3 };
};

const LUM = (c: ArrayLike<number>) => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
const color = new THREE.Color(), gris = new THREE.Color();
/** Cuánto del tono pedido toma la piel (0: el del cuadro; 1: el pedido). */
const TONO_PIEL = 0.4;

/**
 * El tinte de una prenda para que quede de este color: lo que multiplica a la luz de la pintura (en `w`, la luz media de esa
 * prenda). La piel se tiñe con más cuidado: cambia lo clara u oscura que es y conserva casi todo el tono cálido del cuadro.
 * `apagado` (de 0 a 1) le quita viveza a la tela, como los tintes naturales de las pinturas.
 */
export function tinteDe(m: Modelo, prenda: Prenda, hex: string, sal: THREE.Vector4 | THREE.Vector3, apagado = 0): void {
  color.set(hex);
  if (apagado && prenda !== "piel") color.lerp(gris.setScalar(LUM([color.r, color.g, color.b])), apagado);
  const md = m.medias[prenda] ?? [0.5, 0.5, 0.5];
  if (prenda === "piel") {
    const k = LUM([color.r, color.g, color.b]) / Math.max(0.02, LUM(md));
    const canal = (c: number, m: number) => Math.min(2.2, k * Math.pow(c / Math.max(0.02, m) / k, TONO_PIEL));
    sal.x = canal(color.r, md[0]);
    sal.y = canal(color.g, md[1]);
    sal.z = canal(color.b, md[2]);
    if ("w" in sal) sal.w = 1;
  } else {
    const l = Math.max(0.02, LUM(md));
    sal.x = color.r / l;
    sal.y = color.g / l;
    sal.z = color.b / l;
    if ("w" in sal) sal.w = l;
  }
}

/** Los que llevan oro en la vestidura: les brilla. */
const CON_ORO = new Set<NombreGente>(["sumo", "azarias", "rey", "noble", "oficial"]);

function ojosDe(m: Modelo) {
  return { value: [0, 1].map((i) => new THREE.Vector4(...((m.ojos[i] ?? [0, 0, 1, 0]) as [number, number, number, number]))) };
}

/** La persona en su postura: los huesos mueven la malla y la tela corre con el andar (igual en su dibujo y en sus normales). */
function enSuPostura(vertice: string): string {
  return vertice
    .replace("#include <common>", `#include <common>\n${VERTICE_PARS}`)
    .replace(
      "#include <beginnormal_vertex>",
      `juntarHuesos();
vReposoN = normal;
vec3 objectNormal = vec3(dot(gFila0.xyz, normal), dot(gFila1.xyz, normal), dot(gFila2.xyz, normal));`,
      )
    .replace(
      "#include <begin_vertex>",
      `vec3 reposo = position * ${MEDIDA};
vReposo = reposo;
#ifdef GRUPO
vec4 tela = dato(${COL.tela});
vT0 = dato(${COL.colores}); vT1 = dato(${COL.colores + 1}); vT2 = dato(${COL.colores + 2}); vT3 = dato(${COL.colores + 3}); vT4 = dato(${COL.colores + 4});
vParpado = tela.w;
#else
vec4 tela = uTela;
#endif
vec4 r4 = vec4(telaMueve(reposo, tela, dot(peso, step(vec4(10.5), hueso) * step(hueso, vec4(14.5)))), 1.0);
vec3 transformed = vec3(dot(gFila0, r4), dot(gFila1, r4), dot(gFila2, r4));`,
    );
}

/** El material de una persona. `clase` es «figura» (la mueve por sus uniformes) o «grupo» (muchas a la vez, desde una textura). */
export function materialGente(m: Modelo, clase: "figura" | "grupo", unif: Record<string, { value: unknown }>, conRopa = false): THREE.MeshLambertMaterial {
  const mat = new THREE.MeshLambertMaterial({ map: m.mapa });
  mat.defines = { ...(mat.defines ?? {}), ...(clase === "grupo" ? { GRUPO: "" } : {}), ...(m.medias.manto ? { CON_MANTO: "" } : {}), ...(conRopa ? { ROPA: "" } : {}) };
  const piel = m.medias.piel ?? [0.5, 0.25, 0.16];
  const propios = {
    uMascara: { value: m.mascara }, uOjos: ojosDe(m), uOjosPiel: { value: new THREE.Vector3(piel[0], piel[1], piel[2]) }, uDorado: { value: CON_ORO.has(m.nombre) ? 1 : 0 },
  };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, propios, unif);
    shader.vertexShader = enSuPostura(shader.vertexShader);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec3 uOjosPiel;\nuniform float uDorado;\n${FRAGMENTO_PARS}`)
      .replace("#include <map_fragment>", COLOR)
      .replace("#include <opaque_fragment>", `${DESTELLO}\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => `gente-${clase}`;
  const listo = conFuegos(mat, "gente", 0.8);
  // en la oclusión de los rincones (motor/vista.ts) entra en su misma postura: si no, se le pintaría encima lo de atrás
  const normales = new THREE.MeshNormalMaterial({ blending: THREE.NoBlending });
  normales.allowOverride = false;
  normales.defines = { ...mat.defines };
  normales.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, unif);
    shader.vertexShader = enSuPostura(shader.vertexShader);
  };
  normales.customProgramCacheKey = () => `gente-normales-${clase}`;
  parejaDeNormales.set(listo, normales);
  listo.addEventListener("dispose", () => normales.dispose());
  return listo;
}

/** Los uniformes de una figura suelta (el aprendiz, un maestro, otro jugador). */
export function uniformesFigura(): UniformesFigura {
  return {
    uHuesos: { value: new Float32Array(LARGO_HUESOS) }, uTela: { value: new THREE.Vector4() }, uTinte: { value: PRENDAS.map(() => new THREE.Vector4()) }, uParpado: { value: 0 },
    uFranja: { value: new THREE.Vector4() }, uCorrea: { value: new THREE.Vector4() }, uMedidas: { value: new THREE.Vector4() }, uOro: { value: new THREE.Vector3() },
  };
}

/** Pone (o quita, con null) el color de una prenda en una figura. */
export function tenir(m: Modelo, u: UniformesFigura, prenda: Prenda, hex: string | null | undefined): void {
  const v = u.uTinte.value[PRENDAS.indexOf(prenda)];
  if (hex) tinteDe(m, prenda, hex, v);
  else v.set(1, 1, 1, 0);
}
