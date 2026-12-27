/**
 * Que nada tape a quien juega (docs/guia-visual.md, sección 3): cuando una casa, un muro o un árbol queda entre la cámara y el
 * que juega, se abre un hueco redondo y de borde suave a su alrededor. Lo demás de la casa sigue entero, con su piedra y su
 * sombra (antes la casa entera se volvía un fantasma).
 */
import * as THREE from "three";
import { compartido } from "./dibujantes";

export const huecoMateriales = {
  /** El centro y el radio del hueco en puntos de la imagen, y a qué distancia está quien juega (radio 0: no hay hueco). */
  uHueco: { value: new THREE.Vector4(0, 0, 0, 0) },
  /** Cuánto se abren las casas (0 a 1; las hojas se abren siempre) y a qué altura están los pies de quien juega. */
  uAbierto: { value: new THREE.Vector2(0, 0) },
};

/**
 * Cuánto se ve este punto: 0 en el medio del hueco, 1 afuera, detrás de quien juega o más abajo que sus pies (el piso donde
 * camina no se abre). `vHuecoY` es la altura del punto en el mundo.
 */
export const HUECO_GLSL = `
uniform vec4 uHueco;
uniform vec2 uAbierto;
varying float vHuecoY;
float alphaHueco() {
  if (uHueco.z <= 0.0) return 1.0;
  float hBorde = smoothstep(0.55, 1.0, distance(gl_FragCoord.xy, uHueco.xy) / uHueco.z);
  float hDetras = smoothstep(uHueco.w - 0.45, uHueco.w, 1.0 / gl_FragCoord.w);
  return max(max(hBorde, hDetras), 1.0 - smoothstep(uAbierto.y + 0.05, uAbierto.y + 0.16, vHuecoY));
}
`;
/** Le agrega al programa de un material lo que necesita el hueco (después se usa `alphaHueco()` en el fragmento). */
export function ponerGlslHueco(shader: { uniforms: Record<string, THREE.IUniform>; vertexShader: string; fragmentShader: string }) {
  shader.uniforms.uHueco = huecoMateriales.uHueco;
  shader.uniforms.uAbierto = huecoMateriales.uAbierto;
  shader.vertexShader = shader.vertexShader
    .replace("void main() {", "varying float vHuecoY;\nvoid main() {")
    .replace("#include <project_vertex>", "#include <project_vertex>\nvHuecoY = (modelMatrix * vec4(transformed, 1.0)).y;");
  shader.fragmentShader = shader.fragmentShader.replace("void main() {", `${HUECO_GLSL}\nvoid main() {`);
}

const pies = new THREE.Vector3(), lado = new THREE.Vector3(), tam = new THREE.Vector2();
/** Pone el hueco alrededor de quien juega (de pie en x, y, z), justo antes de dibujar. `abierto` (0 a 1) abre las casas de a poco. */
export function ponerHueco(camara: THREE.PerspectiveCamera, dibujante: THREE.WebGLRenderer, x: number, y: number, z: number, abierto: number) {
  dibujante.getDrawingBufferSize(tam);
  camara.updateMatrixWorld();
  pies.set(x, y + 0.72, z);
  lado.setFromMatrixColumn(camara.matrixWorld, 0).multiplyScalar(1.6).add(pies).project(camara);
  const hondo = -pies.clone().applyMatrix4(camara.matrixWorldInverse).z;
  pies.project(camara);
  const r = Math.hypot((lado.x - pies.x) * tam.x, (lado.y - pies.y) * tam.y) / 2;
  huecoMateriales.uHueco.value.set((pies.x * 0.5 + 0.5) * tam.x, (pies.y * 0.5 + 0.5) * tam.y, r, hondo - 0.25);
  huecoMateriales.uAbierto.value.set(abierto, y);
}
/** Lo cierra (al terminar de dibujar: otro mundo puede dibujarse en el mismo cuadro). */
export function quitarHueco() {
  huecoMateriales.uHueco.value.set(0, 0, 0, 0);
  huecoMateriales.uAbierto.value.set(0, 0);
}

/**
 * Lo que tiene partes transparentes (las hojas, una casa con hueco) no puede entrar entero en la oclusión de los rincones
 * (motor/vista.ts): cada uno de esos materiales tiene su pareja, que dibuja las normales con los mismos recortes.
 */
export const parejaDeNormales = new WeakMap<THREE.Material, THREE.Material>();

let normalesHueco: THREE.MeshNormalMaterial | null = null;
function normalesConHueco(): THREE.Material {
  if (normalesHueco) return normalesHueco;
  const n = compartido(new THREE.MeshNormalMaterial({ blending: THREE.NoBlending }));
  n.allowOverride = false;
  n.onBeforeCompile = (shader) => {
    ponerGlslHueco(shader);
    shader.fragmentShader = shader.fragmentShader.replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (mix(1.0, alphaHueco(), uAbierto.x) < 0.5) discard;");
  };
  n.customProgramCacheKey = () => "normales-hueco";
  return (normalesHueco = n);
}

const hechos = new WeakMap<THREE.Material, THREE.Material>();
/** El mismo material, pero que se abre alrededor de quien juega (uno solo por material: se arma la primera vez). */
export function conHueco(m: THREE.Material): THREE.Material {
  const ya = hechos.get(m);
  if (ya) return ya;
  // el que ya se abre solo (las hojas) no cambia
  if (parejaDeNormales.has(m)) return m;
  const t = compartido(m.clone());
  const antes = m.onBeforeCompile, clave = m.customProgramCacheKey;
  t.transparent = true;
  t.depthWrite = true;
  // las telas, de dos caras: escriben su profundidad, así que alcanza con una pasada (three haría dos y las rearmaría cada cuadro)
  t.forceSinglePass = true;
  t.onBeforeCompile = (shader, dibujante) => {
    antes.call(m, shader, dibujante);
    ponerGlslHueco(shader);
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "void main() {\n  float hAlfa = mix(1.0, alphaHueco(), uAbierto.x);\n  if (hAlfa < 0.02) discard;")
      .replace("#include <opaque_fragment>", "diffuseColor.a *= hAlfa;\n#include <opaque_fragment>");
  };
  t.customProgramCacheKey = () => `${clave.call(m)}-hueco`;
  hechos.set(m, t);
  parejaDeNormales.set(t, normalesConHueco());
  return t;
}
