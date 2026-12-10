// El uniforme de Avivando el Fuego sobre el personaje 3D, en dos versiones: la del ministerio y la de la radio.
// Sigue el modelo que el ministerio publicó en la sección de Estados Unidos (16-feb-2026, «Modelos de Uniforme»): polo
// negro con llamas que suben por los costados, el escudo de la llama en el pecho, el lema en la espalda y un ícono en
// cada manga. Se pinta en la GPU sobre la camisa de estudio con las medidas de cada cuerpo (no hace falta otro modelo):
// cada punto de la tela sabe dónde estaba en reposo (`uReposo`), y con eso se ubican las llamas y las calcas.
// Nada que parezca una cruz (CLAUDE.md): llamas, un micrófono y letras.
import * as THREE from "three";
import { rectRedondo } from "./accesorios";

export type Uniforme = "ministerio" | "radio";

/** Una calca (lo estampado): su centro en reposo, sus ejes (hacia la derecha y hacia arriba de la imagen) y su normal. */
export type Calca = { centro: THREE.Vector3; u: THREE.Vector3; v: THREE.Vector3; n: THREE.Vector3; ancho: number; alto: number; prof: number };

export type MedidasUniforme = {
  /** Lo más bajo de la camisa (de ahí suben las llamas). */
  bajo: number;
  /** El centro del torso (x, z) y su radio (para medir alrededor). */
  eje: THREE.Vector2;
  radio: number;
  pecho: Calca;
  espalda: Calca;
  mangaI: Calca | null;
  mangaD: Calca | null;
};

// ---------------------------------------------------------------- lo estampado (pintado una vez)

const pintados = new Map<string, THREE.Texture>();
function pintado(clave: string, ancho: number, alto: number, pintar: (g: CanvasRenderingContext2D) => void): THREE.Texture {
  let t = pintados.get(clave);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = ancho;
    c.height = alto;
    const g = c.getContext("2d")!;
    pintar(g);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    pintados.set(clave, t);
  }
  return t;
}

const LETRA = "system-ui, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/** Una llama de tres lenguas (base en x, y; s de alto). */
function llama(g: CanvasRenderingContext2D, x: number, y: number, s: number, tonos = ["#c8190f", "#ff5a14", "#ffb02e"], centro = ["#ff8a1f", "#ffd25a"]) {
  const a = g.createLinearGradient(x, y, x, y - s);
  a.addColorStop(0, tonos[0]);
  a.addColorStop(0.55, tonos[1]);
  a.addColorStop(1, tonos[2]);
  g.fillStyle = a;
  g.beginPath();
  g.moveTo(x, y);
  g.bezierCurveTo(x - s * 0.44, y, x - s * 0.52, y - s * 0.36, x - s * 0.3, y - s * 0.64);
  g.bezierCurveTo(x - s * 0.27, y - s * 0.48, x - s * 0.17, y - s * 0.44, x - s * 0.12, y - s * 0.52);
  g.bezierCurveTo(x - s * 0.2, y - s * 0.76, x - s * 0.05, y - s * 0.9, x + s * 0.03, y - s);
  g.bezierCurveTo(x + s * 0.05, y - s * 0.82, x + s * 0.19, y - s * 0.7, x + s * 0.16, y - s * 0.53);
  g.bezierCurveTo(x + s * 0.26, y - s * 0.6, x + s * 0.31, y - s * 0.71, x + s * 0.29, y - s * 0.82);
  g.bezierCurveTo(x + s * 0.54, y - s * 0.5, x + s * 0.48, y - s * 0.08, x, y);
  g.closePath();
  g.fill();
  const b = g.createLinearGradient(x, y, x, y - s * 0.6);
  b.addColorStop(0, centro[0]);
  b.addColorStop(1, centro[1]);
  g.fillStyle = b;
  g.beginPath();
  g.moveTo(x, y - s * 0.04);
  g.bezierCurveTo(x - s * 0.23, y - s * 0.06, x - s * 0.25, y - s * 0.31, x - s * 0.06, y - s * 0.52);
  g.bezierCurveTo(x - s * 0.06, y - s * 0.37, x + s * 0.04, y - s * 0.35, x + s * 0.07, y - s * 0.43);
  g.bezierCurveTo(x + s * 0.23, y - s * 0.29, x + s * 0.21, y - s * 0.06, x, y - s * 0.04);
  g.closePath();
  g.fill();
}

/** Un micrófono de estudio (centro en x, y; s de alto). */
function microfono(g: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  g.save();
  g.fillStyle = color;
  g.strokeStyle = color;
  g.lineWidth = s * 0.08;
  g.lineCap = "round";
  g.beginPath();
  rectRedondo(g, x - s * 0.17, y - s * 0.5, s * 0.34, s * 0.58, s * 0.17);
  g.fill();
  g.beginPath();
  g.arc(x, y - s * 0.02, s * 0.28, 0.12 * Math.PI, 0.88 * Math.PI);
  g.stroke();
  g.beginPath();
  g.moveTo(x, y + s * 0.26);
  g.lineTo(x, y + s * 0.42);
  g.moveTo(x - s * 0.18, y + s * 0.45);
  g.lineTo(x + s * 0.18, y + s * 0.45);
  g.stroke();
  // las rejillas
  g.strokeStyle = "rgba(0,0,0,0.35)";
  g.lineWidth = s * 0.03;
  for (const k of [0.36, 0.24, 0.12]) {
    g.beginPath();
    g.moveTo(x - s * 0.1, y - k * s);
    g.lineTo(x + s * 0.1, y - k * s);
    g.stroke();
  }
  g.restore();
}

/** Las ondas de la radio a los dos lados. */
function ondas(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  g.save();
  g.strokeStyle = color;
  g.lineCap = "round";
  for (const [k, w] of [[1, 0.09], [1.45, 0.075]] as const) {
    g.lineWidth = r * w;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(x, y, r * k, s < 0 ? Math.PI - 0.55 : -0.55, s < 0 ? Math.PI + 0.55 : 0.55);
      g.stroke();
    }
  }
  g.restore();
}

/** Letras sobre un arco: arriba se leen de izquierda a derecha por fuera; abajo, por dentro. */
function textoEnArco(g: CanvasRenderingContext2D, texto: string, cx: number, cy: number, r: number, arriba: boolean) {
  const letras = [...texto];
  const anchos = letras.map((c) => g.measureText(c).width * 1.08);
  const total = anchos.reduce((s, w) => s + w, 0);
  const dir = arriba ? 1 : -1;
  let ang = (arriba ? -Math.PI / 2 : Math.PI / 2) - (dir * total) / (2 * r);
  g.textAlign = "center";
  g.textBaseline = "middle";
  letras.forEach((c, i) => {
    const a = ang + (dir * anchos[i]) / (2 * r);
    g.save();
    g.translate(cx + r * Math.cos(a), cy + r * Math.sin(a));
    g.rotate(a + (arriba ? Math.PI / 2 : -Math.PI / 2));
    g.fillText(c, 0, 0);
    g.restore();
    ang += (dir * anchos[i]) / r;
  });
}

/** Una línea de texto que cabe en `ancho` (achica la letra si hace falta). */
function linea(g: CanvasRenderingContext2D, texto: string, x: number, y: number, ancho: number, tam: number, peso = 900) {
  let t = tam;
  g.font = `${peso} ${t}px ${LETRA}`;
  while (g.measureText(texto).width > ancho && t > 8) {
    t -= 1;
    g.font = `${peso} ${t}px ${LETRA}`;
  }
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(texto, x, y);
}

const ESTILO: Record<Uniforme, { tonos: string[]; centro: string[]; oro: string; aro: string }> = {
  ministerio: { tonos: ["#c8190f", "#ff5a14", "#ffb02e"], centro: ["#ff8a1f", "#ffd25a"], oro: "#f5b13d", aro: "#ff6a1a" },
  radio: { tonos: ["#d9480f", "#ff8a1f", "#ffc23a"], centro: ["#ffae3a", "#ffe08a"], oro: "#ffc94d", aro: "#ff9a1f" },
};

/** El escudo del pecho (256 × 256, fondo transparente). */
export function texturaEscudo(cual: Uniforme): THREE.Texture {
  const e = ESTILO[cual];
  return pintado(`uniforme-escudo-${cual}`, 256, 256, (g) => {
    g.fillStyle = "#121114";
    g.beginPath();
    g.arc(128, 128, 122, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = e.aro;
    g.lineWidth = 7;
    g.beginPath();
    g.arc(128, 128, 116, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(128, 128, 76, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = e.oro;
    g.font = `800 23px ${LETRA}`;
    textoEnArco(g, cual === "radio" ? "AVIVANDO EL FUEGO" : "MINISTERIO", 128, 128, 96, true);
    textoEnArco(g, cual === "radio" ? "RADIO" : "AVIVANDO EL FUEGO", 128, 128, 96, false);
    for (const a of [Math.PI, 0]) {
      g.beginPath();
      g.arc(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96, 4, 0, Math.PI * 2);
      g.fill();
    }
    if (cual === "radio") {
      llama(g, 128, 186, 118, e.tonos, e.centro);
      microfono(g, 128, 136, 70, "#f4efe6");
    } else {
      llama(g, 128, 190, 124, e.tonos, e.centro);
    }
  });
}

/** Lo de la espalda (512 × 512): el lema, la llama y la misión. */
export function texturaEspalda(cual: Uniforme): THREE.Texture {
  const e = ESTILO[cual];
  return pintado(`uniforme-espalda-${cual}`, 512, 512, (g) => {
    const naranja = g.createLinearGradient(0, 20, 0, 230);
    naranja.addColorStop(0, "#ffa024");
    naranja.addColorStop(1, "#e8401c");
    g.fillStyle = naranja;
    if (cual === "radio") {
      linea(g, "AVIVANDO", 256, 62, 470, 92);
      linea(g, "EL FUEGO", 256, 150, 470, 92);
      g.fillStyle = e.oro;
      linea(g, "RADIO", 256, 222, 300, 52, 800);
      llama(g, 256, 420, 170, e.tonos, e.centro);
      microfono(g, 256, 352, 92, "#f4efe6");
      ondas(g, 256, 340, 92, e.oro);
    } else {
      linea(g, "¡CRISTO VIVE", 256, 56, 480, 78);
      linea(g, "Y ENCIENDE", 256, 134, 480, 78);
      linea(g, "TU FUEGO!", 256, 212, 480, 78);
      llama(g, 256, 410, 168, e.tonos, e.centro);
    }
    g.fillStyle = e.oro;
    linea(g, "LLEVANDO EL EVANGELIO", 256, 448, 440, 32, 800);
    linea(g, "A LAS CALLES, RADIOS Y ALMAS", 256, 488, 470, 32, 800);
  });
}

/** Los íconos de las mangas (256 × 128): la mitad izquierda va en la manga izquierda; la derecha, en la derecha. */
export function texturaMangas(cual: Uniforme): THREE.Texture {
  const e = ESTILO[cual];
  return pintado(`uniforme-mangas-${cual}`, 256, 128, (g) => {
    // izquierda: la llama (ministerio) o el micrófono (radio); derecha: el micrófono (ministerio) o la llama (radio)
    const pintarEn = (x: number, que: "llama" | "mic") => {
      if (que === "llama") llama(g, x, 112, 98, e.tonos, e.centro);
      else microfono(g, x, 62, 86, e.aro);
    };
    pintarEn(64, cual === "radio" ? "mic" : "llama");
    pintarEn(192, cual === "radio" ? "llama" : "mic");
  });
}

// ---------------------------------------------------------------- el sombreador

const VERTEX_ARRIBA = `
uniform mat4 uReposo;
varying vec3 vReposo;
varying vec3 vNormalReposo;
`;
const VERTEX_CUERPO = `
vReposo = (uReposo * vec4(position, 1.0)).xyz;
vNormalReposo = normalize(mat3(uReposo) * normal);
`;

const FRAGMENT_ARRIBA = `
uniform vec3 uTela;
uniform vec3 uLlama0;
uniform vec3 uLlama1;
uniform vec3 uLlama2;
uniform vec3 uLlamaBorde;
uniform float uBajo;
uniform vec2 uEje;
uniform float uRadio;
uniform float uConLlamas;
uniform sampler2D uEscudo;
uniform vec3 uEscudoC;
uniform vec3 uEscudoU;
uniform vec3 uEscudoV;
uniform vec4 uEscudoN;
uniform sampler2D uEspalda;
uniform vec3 uEspaldaC;
uniform vec3 uEspaldaU;
uniform vec3 uEspaldaV;
uniform vec4 uEspaldaN;
uniform sampler2D uMangas;
uniform vec3 uMangaIC;
uniform vec3 uMangaIU;
uniform vec3 uMangaIV;
uniform vec4 uMangaIN;
uniform vec3 uMangaDC;
uniform vec3 uMangaDU;
uniform vec3 uMangaDV;
uniform vec4 uMangaDN;
varying vec3 vReposo;
varying vec3 vNormalReposo;

vec3 uniformeCalca(sampler2D t, vec3 C, vec3 U, vec3 V, vec4 N, vec4 rect, vec3 col) {
  if (N.w <= 0.0) return col;
  vec3 d = vReposo - C;
  vec2 uv = vec2(dot(d, U), dot(d, V)) + 0.5;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return col;
  if (abs(dot(d, N.xyz)) > N.w || dot(normalize(vNormalReposo), N.xyz) < 0.2) return col;
  vec4 c = texture2D(t, rect.xy + uv * rect.zw);
  return mix(col, c.rgb, c.a);
}

// una lengua de fuego: 0 en el borde, 1 en su eje (a: metros alrededor desde el frente; h: metros sobre el ruedo)
float uniformeLengua(float a, float h, float a0, float H, float W, float inclina, float fase) {
  float t = h / H;
  if (t < 0.0 || t > 1.0) return 0.0;
  float c = a0 - inclina * t * t + 0.008 * sin(t * 6.0 + fase);
  float w = W * pow(1.0 - t, 0.85) * (0.75 + 0.5 * sin(t * 2.6));
  return clamp((w - abs(a - c)) / max(w, 1e-4), 0.0, 1.0);
}

float uniformeLlamas(float a, float h) {
  float f = 0.0;
  f = max(f, uniformeLengua(a, h, 0.095, 0.16, 0.022, 0.02, 0.0));
  f = max(f, uniformeLengua(a, h, 0.140, 0.29, 0.030, 0.05, 1.7));
  f = max(f, uniformeLengua(a, h, 0.190, 0.35, 0.034, 0.06, 3.1));
  f = max(f, uniformeLengua(a, h, 0.245, 0.25, 0.028, 0.04, 4.4));
  f = max(f, uniformeLengua(a, h, 0.300, 0.15, 0.022, 0.02, 5.2));
  // el ruedo encendido de donde salen
  if (h > -0.03 && h < 0.03 && a > 0.07 && a < 0.33) f = max(f, 0.1 + 0.9 * clamp((0.03 - h) / 0.04, 0.0, 1.0));
  return f;
}
`;

const FRAGMENT_CUERPO = `
{
  float lumTela = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
  vec3 col = uTela * (0.7 + 0.65 * sqrt(clamp(lumTela, 0.0, 1.0)));
  if (uConLlamas > 0.5) {
    vec2 dd = vReposo.xz - uEje;
    float a = abs(atan(dd.x, dd.y)) * uRadio;
    float h = vReposo.y - uBajo;
    float f = uniformeLlamas(a, h);
    if (f > 0.0) {
      float t = clamp(h / 0.34, 0.0, 1.0);
      vec3 fuego = mix(uLlama0, uLlama1, smoothstep(0.0, 0.55, t));
      fuego = mix(fuego, uLlama2, smoothstep(0.55, 1.0, t));
      fuego = mix(uLlamaBorde, fuego, smoothstep(0.0, 0.3, f));
      col = mix(col, fuego, smoothstep(0.0, 0.07, f));
    }
  }
  col = uniformeCalca(uEscudo, uEscudoC, uEscudoU, uEscudoV, uEscudoN, vec4(0.0, 0.0, 1.0, 1.0), col);
  col = uniformeCalca(uEspalda, uEspaldaC, uEspaldaU, uEspaldaV, uEspaldaN, vec4(0.0, 0.0, 1.0, 1.0), col);
  col = uniformeCalca(uMangas, uMangaIC, uMangaIU, uMangaIV, uMangaIN, vec4(0.0, 0.0, 0.5, 1.0), col);
  col = uniformeCalca(uMangas, uMangaDC, uMangaDU, uMangaDV, uMangaDN, vec4(0.5, 0.0, 0.5, 1.0), col);
  diffuseColor.rgb = col;
}
`;

const lineal = (hex: string) => new THREE.Color(hex);

/** La tela: negra la del ministerio (como el modelo publicado) y azul de medianoche la de la radio (se distinguen de lejos). */
const TELA: Record<Uniforme, string> = { ministerio: "#1b1a1e", radio: "#17223a" };

const LLAMAS: Record<Uniforme, [string, string, string, string]> = {
  ministerio: ["#c3170e", "#ff5212", "#ffa526", "#5e0905"],
  radio: ["#d6460f", "#ff8a1f", "#ffc23a", "#6e2206"],
};

type Uniformes = Record<string, THREE.IUniform>;

/** Convierte la camisa en el uniforme (las medidas se ponen después, con `medirEn`). */
export function hacerUniforme(m: THREE.MeshStandardMaterial, cual: Uniforme): Uniformes {
  const [l0, l1, l2, borde] = LLAMAS[cual];
  const v3 = () => ({ value: new THREE.Vector3() });
  const v4 = () => ({ value: new THREE.Vector4() });
  const u: Uniformes = {
    uReposo: { value: new THREE.Matrix4() },
    uTela: { value: lineal(TELA[cual]) },
    uLlama0: { value: lineal(l0) },
    uLlama1: { value: lineal(l1) },
    uLlama2: { value: lineal(l2) },
    uLlamaBorde: { value: lineal(borde) },
    uBajo: { value: 0.95 },
    uEje: { value: new THREE.Vector2() },
    uRadio: { value: 0.16 },
    uConLlamas: { value: 0 },
    uEscudo: { value: texturaEscudo(cual) },
    uEscudoC: v3(), uEscudoU: v3(), uEscudoV: v3(), uEscudoN: v4(),
    uEspalda: { value: texturaEspalda(cual) },
    uEspaldaC: v3(), uEspaldaU: v3(), uEspaldaV: v3(), uEspaldaN: v4(),
    uMangas: { value: texturaMangas(cual) },
    uMangaIC: v3(), uMangaIU: v3(), uMangaIV: v3(), uMangaIN: v4(),
    uMangaDC: v3(), uMangaDU: v3(), uMangaDV: v3(), uMangaDN: v4(),
  };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\n${VERTEX_ARRIBA}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${VERTEX_CUERPO}`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAGMENT_ARRIBA}`)
      .replace("#include <map_fragment>", `#include <map_fragment>\n${FRAGMENT_CUERPO}`);
  };
  m.customProgramCacheKey = () => "uniforme-ropa";
  m.userData.uniforme = u;
  return u;
}

function ponerCalca(u: Uniformes, nombre: string, c: Calca | null) {
  if (!c) {
    (u[`${nombre}N`].value as THREE.Vector4).set(0, 0, 1, 0);
    return;
  }
  (u[`${nombre}C`].value as THREE.Vector3).copy(c.centro);
  (u[`${nombre}U`].value as THREE.Vector3).copy(c.u).normalize().divideScalar(c.ancho);
  (u[`${nombre}V`].value as THREE.Vector3).copy(c.v).normalize().divideScalar(c.alto);
  const n = c.n.clone().normalize();
  (u[`${nombre}N`].value as THREE.Vector4).set(n.x, n.y, n.z, c.prof);
}

/**
 * Las medidas de un cuerpo en una malla del uniforme: `reposo` lleva sus vértices a donde estaban en reposo.
 * En el cuerpo van las llamas, el escudo y la espalda; en los brazos, los íconos de las mangas.
 */
export function medirEn(u: Uniformes, reposo: THREE.Matrix4, m: MedidasUniforme, brazos: boolean) {
  (u.uReposo.value as THREE.Matrix4).copy(reposo);
  u.uBajo.value = m.bajo;
  (u.uEje.value as THREE.Vector2).copy(m.eje);
  u.uRadio.value = m.radio;
  u.uConLlamas.value = brazos ? 0 : 1;
  ponerCalca(u, "uEscudo", brazos ? null : m.pecho);
  ponerCalca(u, "uEspalda", brazos ? null : m.espalda);
  ponerCalca(u, "uMangaI", brazos ? m.mangaI : null);
  ponerCalca(u, "uMangaD", brazos ? m.mangaD : null);
}
