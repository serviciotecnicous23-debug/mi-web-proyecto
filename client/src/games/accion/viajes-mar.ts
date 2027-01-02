/**
 * El mar y el cielo de «Los viajes de Pablo»: las olas (las mismas cuentas mueven el agua y el barco), la hora del día, la lluvia,
 * los rayos y todo lo que brilla o salpica. No sabe de reglas.
 */
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, DataTexture, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, LinearMipmapLinearFilter, LineBasicMaterial, LineSegments, Mesh, NormalBlending,
  PlaneGeometry, RepeatWrapping, ShaderMaterial, SphereGeometry, Vector3, Vector4, type Camera, type Group, type IUniform, type Material,
} from "three";
import { azarConSemilla } from "@shared/mesa";
import { ondas } from "./campo3d";

// ---------------------------------------------------------------- la hora del día
/** `sube` y `lado`: dónde está el sol (o la luna), en grados; 0 de lado es de frente. `luz` y `ambiente`: cuánto alumbran a lo que no es agua. */
export type Hora = { alto: string; medio: string; bajo: string; nube: string; sol: string; hondo: string; claro: string; sube: number; lado: number; nubes: number; olas: number; espuma: number; estrellas: number; luz: number; ambiente: number };
export const HORAS = {
  manana: { alto: "#3a7cc0", medio: "#8fc4e2", bajo: "#ffe0b4", nube: "#fff3e4", sol: "#ffdc9e", hondo: "#0c4868", claro: "#2f9da6", sube: 15, lado: 24, nubes: 0.5, olas: 0.6, espuma: 0.5, estrellas: 0, luz: 2.9, ambiente: 0.62 },
  dia: { alto: "#2a74c2", medio: "#79b8e4", bajo: "#d6eaf0", nube: "#ffffff", sol: "#fff2d2", hondo: "#08496f", claro: "#25a0b0", sube: 44, lado: -38, nubes: 0.52, olas: 0.78, espuma: 0.7, estrellas: 0, luz: 3.3, ambiente: 0.7 },
  tarde: { alto: "#3c6bab", medio: "#dcb387", bajo: "#ffc277", nube: "#ffd9a6", sol: "#ffbf62", hondo: "#103b58", claro: "#3b8a90", sube: 11, lado: -15, nubes: 0.56, olas: 0.6, espuma: 0.55, estrellas: 0, luz: 2.8, ambiente: 0.55 },
  ocaso: { alto: "#232c5c", medio: "#7c5788", bajo: "#ff9a56", nube: "#e48a6c", sol: "#ff9148", hondo: "#0e1c3a", claro: "#2b5875", sube: 3.4, lado: 17, nubes: 0.56, olas: 0.4, espuma: 0.35, estrellas: 0.55, luz: 1.25, ambiente: 0.34 },
  noche: { alto: "#060b1e", medio: "#101d44", bajo: "#2b416e", nube: "#22335e", sol: "#c9d8ff", hondo: "#040a19", claro: "#13385a", sube: 21, lado: -18, nubes: 0.44, olas: 0.5, espuma: 0.4, estrellas: 1, luz: 1.15, ambiente: 0.26 },
  tempestad: { alto: "#0a0f17", medio: "#1b2631", bajo: "#3a4952", nube: "#2c3842", sol: "#8ea6b8", hondo: "#06111a", claro: "#1c4a53", sube: 32, lado: 40, nubes: 0.95, olas: 2.3, espuma: 1.5, estrellas: 0, luz: 0.95, ambiente: 0.34 },
  aclara: { alto: "#3d5068", medio: "#8f9fa8", bajo: "#f2caa0", nube: "#aeb2b4", sol: "#ffd6a2", hondo: "#0b2a3c", claro: "#2f7c84", sube: 7, lado: 10, nubes: 0.66, olas: 0.95, espuma: 1, estrellas: 0, luz: 1.6, ambiente: 0.45 },
  /** Ya en la ciudad, con el sol puesto: así se ve encender cada casa. */
  velada: { alto: "#121a44", medio: "#433a78", bajo: "#d9745a", nube: "#6d5285", sol: "#aeb6ff", hondo: "#0a1531", claro: "#24506e", sube: 38, lado: -46, nubes: 0.5, olas: 0.34, espuma: 0.3, estrellas: 0.8, luz: 0.72, ambiente: 0.11 },
} satisfies Record<string, Hora>;
export type NombreHora = keyof typeof HORAS;
const COLORES = ["alto", "medio", "bajo", "nube", "sol", "hondo", "claro"] as const, NUMEROS = ["nubes", "olas", "espuma", "estrellas", "luz", "ambiente"] as const;

const MEDIDAS = [...NUMEROS, "sube", "lado"] as const;
/** Una hora entre dos, para seguir desde ahí hacia otra. */
export const entreHoras = (de: Hora, a: Hora, k: number): Hora => ({ ...de, ...Object.fromEntries(COLORES.map((c) => [c, `#${new Color(de[c]).lerp(new Color(a[c]), k).getHexString()}`])), ...Object.fromEntries(MEDIDAS.map((n) => [n, de[n] + (a[n] - de[n]) * k])) });

// ---------------------------------------------------------------- las olas
/** Hacia dónde va cada ola, cuánto mide de cresta a cresta, cuánto sube y a qué paso. La última solo crece con la tempestad. */
const OLAS: [dx: number, dz: number, largo: number, sube: number, paso: number][] = [[0.16, -0.987, 27, 0.34, 0.95], [-0.68, -0.733, 16.5, 0.2, 1.25], [0.93, -0.367, 9.8, 0.1, 1.65], [-0.4, 0.917, 6.1, 0.045, 2.3]];
const LARGA: [number, number, number, number, number] = [0.07, 0.9975, 46, 0.62, 0.85];
const K = (l: number) => (Math.PI * 2) / l;
/** Cuánto sube el mar en un punto. `m`: lo bravo que está (`Hora.olas`). */
export function alturaMar(x: number, z: number, t: number, m: number): number {
  let y = 0;
  for (const [dx, dz, l, a, w] of OLAS) y += a * m * Math.sin(K(l) * (dx * x + dz * z) + w * t);
  const [dx, dz, l, a, w] = LARGA;
  return y + a * Math.max(0, m - 1) * Math.sin(K(l) * (dx * x + dz * z) + w * t);
}
const ola = ([dx, dz, l, a, w]: (typeof OLAS)[number], m: string) => `{ float f = ${K(l).toFixed(5)} * (${dx.toFixed(4)} * p.x + ${dz.toFixed(4)} * p.y) + ${w.toFixed(3)} * uT, a = ${a.toFixed(4)} * ${m}; y += a * sin(f); g += a * ${K(l).toFixed(5)} * cos(f) * vec2(${dx.toFixed(4)}, ${dz.toFixed(4)}); }`;
export const GLSL_MAR = `uniform float uT, uOlas;
float mar(vec2 p, out vec2 g) { float y = 0.; g = vec2(0.); ${OLAS.map((o) => ola(o, "uOlas")).join(" ")} ${ola(LARGA, "max(0., uOlas - 1.)")} return y; }`;

// ---------------------------------------------------------------- las nubes y la espuma
let nube: DataTexture | null = null;
/** Cuatro ruidos en una sola foto: nubes (r), nubes de otra forma (g), la red de la espuma (b) y grano (a). Se hace una vez. */
function ruidos(): DataTexture {
  if (nube) return nube;
  const L = 256, d = new Uint8Array(L * L * 4), az = azarConSemilla(97);
  const capa = (n: number) => { const v = Float32Array.from({ length: n * n }, () => az()); return (x: number, y: number) => { const X = x * n, Y = y * n, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), q = (p: number, r: number) => v[(p % n) + (r % n) * n]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w; }; };
  const A = [4, 8, 16, 32].map(capa), B = [5, 11, 23, 47].map(capa), n = 15, c = Float32Array.from({ length: n * n * 2 }, () => az());
  const fbm = (l: ReturnType<typeof capa>[], x: number, y: number) => (l[0](x, y) * 8 + l[1](x, y) * 4 + l[2](x, y) * 2 + l[3](x, y)) / 15;
  for (let y = 0, i = 0; y < L; y++) for (let x = 0; x < L; x++, i += 4) {
    // la red de la espuma va torcida por las nubes, y en unas partes es más gruesa que en otras: así no parece una malla
    const u = x / L, v = y / L, fa = fbm(A, u, v), fb = fbm(B, u, v), U = (u + (fa - 0.5) * 0.3 + 1) % 1, V = (v + (fb - 0.5) * 0.3 + 1) % 1, cx = Math.floor(U * n), cy = Math.floor(V * n), grueso = 3.6 - 3.1 * fbm(A, (v + 0.37) % 1, (u + 0.61) % 1);
    let a = 9, b = 9;
    for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) {
      const k = (((cx + q + n) % n) + ((cy + w + n) % n) * n) * 2, e = Math.hypot(cx + q + c[k] - U * n, cy + w + c[k + 1] - V * n);
      if (e < a) (b = a), (a = e);
      else if (e < b) b = e;
    }
    d.set([255 * fa, 255 * fb, 255 * Math.max(0, 1 - (b - a) * grueso), 255 * B[3](u, v)], i);
  }
  nube = new DataTexture(d, L, L);
  nube.wrapS = nube.wrapT = RepeatWrapping;
  nube.magFilter = LinearFilter;
  nube.minFilter = LinearMipmapLinearFilter;
  nube.generateMipmaps = true;
  nube.anisotropy = 4;
  nube.needsUpdate = true;
  return nube;
}
export const GLSL_CIELO = `uniform sampler2D uRuido; uniform vec3 uAlto, uMedio, uBajo, uNube, uSolC, uSol; uniform float uNubes, uEstrellas, uRayo;
vec3 cielo(vec3 d, bool todo) {
  float h = max(0., d.y), s = max(0., dot(d, uSol));
  vec3 c = mix(uBajo, uMedio, smoothstep(0., .17, h));
  c = mix(c, uAlto, smoothstep(.08, .6, h));
  c += uSolC * (pow(s, 5.) * .13 + pow(s, 40.) * .30);
  if (todo) {
    vec2 p = d.xz / (h + .17);
    float n = texture2D(uRuido, p * .055 + vec2(uT * .0016, 0.)).r * .62 + texture2D(uRuido, p * .17 + vec2(0., uT * .0024)).g * .38;
    float t = smoothstep(.98 - uNubes, 1.24 - uNubes, n) * smoothstep(.0, .085, h);
    float borde = smoothstep(.98 - uNubes, 1.1 - uNubes, n) - smoothstep(1.06 - uNubes, 1.3 - uNubes, n);
    c += uSolC * (smoothstep(.99925, .9996, s) * 1.9 + pow(s, 420.) * .5) * (1. - t * .8);
    vec2 e = d.xz / (h + .45) * 46.; vec2 ce = floor(e); float q = fract(sin(dot(ce, vec2(127.1, 311.7))) * 43758.5453);
    c += uEstrellas * step(.955, q) * smoothstep(.22, .0, length(fract(e) - .5 - (fract(q * vec2(93.3, 71.7)) - .5) * .5)) * (.55 + .45 * sin(uT * (1.5 + q * 3.) + q * 60.)) * smoothstep(.03, .2, h) * (1. - t) * 1.1;
    c = mix(c, uNube * (.82 + .25 * n) + uSolC * (pow(s, 4.) * .32 + borde * pow(s, 2.) * .25), t * .92);
  }
  return c + uRayo * vec3(.50, .58, .74) * (.25 + .75 * smoothstep(.7, 0., h));
}`;

/** La forma de la costa de llegada: una bahía. Da cuánto hay de la orilla a un punto, tierra adentro (negativo en el agua). `d`: cuánto pasó de la línea de la costa. */
export const orillaDe = (x: number, d: number) => d + (x / 34) ** 2 * 13 + 2 * Math.sin(x * 0.11 + 1.3) + 0.9 * Math.sin(x * 0.27);
const GLSL_ORILLA = "#define orillaDe(x, d) ((d) + (x) * (x) / 1156. * 13. + 2. * sin((x) * .11 + 1.3) + .9 * sin((x) * .27))";

/** A lo que no es agua le pone el aire del lugar: de lejos se va con el color del cielo, y lo alumbran los rayos. `grano`: para que una tierra de un solo color no se vea lisa. */
export function conAire<M extends Material>(m: M, a: Ambiente, grano = 0): M {
  const antes = m.onBeforeCompile, clave = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    antes.call(m, s, r);
    Object.assign(s.uniforms, a.u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vAire;").replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 w = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\n w = instanceMatrix * w;\n#endif\n vAire = (modelMatrix * w).xyz; }");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vAire; uniform float uT; ${GLSL_CIELO}`)
      .replace("#include <colorspace_fragment>", `{ vec3 V = vAire - cameraPosition; float d = length(V), n = smoothstep(55., 430., d); gl_FragColor.rgb = mix(gl_FragColor.rgb, cielo(normalize(vec3(V.x, 14. + max(0., V.y), V.z * 1.) * vec3(1., .5, 1.)), false), (.06 + .90 * n * n * (3. - 2. * n)) * smoothstep(20., 90., d)) + uRayo * vec3(.16, .19, .25); }\n#include <colorspace_fragment>`);
    if (grano) s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>\ndiffuseColor.rgb *= ${(1 - grano).toFixed(2)} + ${(grano * 2).toFixed(2)} * (texture2D(uRuido, vAire.xz * .21).a * .55 + texture2D(uRuido, vAire.xz * .047 + .3).r * .45);`);
  };
  m.customProgramCacheKey = () => `aire${grano}${clave}`;
  return m;
}

/** Los números que comparten el cielo, el agua y la tierra. Todo lo que se pinta a mano los lee de aquí. */
export class Ambiente {
  readonly u = {
    uT: { value: 0 }, uOlas: { value: 0.6 }, uRuido: { value: ruidos() }, uOnda: { value: ondas() },
    uAlto: { value: new Color() }, uMedio: { value: new Color() }, uBajo: { value: new Color() }, uNube: { value: new Color() }, uSolC: { value: new Color() }, uHondo: { value: new Color() }, uClaro: { value: new Color() },
    uSol: { value: new Vector3(0, 1, 0) }, uNubes: { value: 0.5 }, uEstrellas: { value: 0 }, uEspuma: { value: 0.5 }, uRayo: { value: 0 },
  } satisfies Record<string, IUniform>;
  luz = 1;
  ambiente = 0.6;
  private a = new Color();
  private b = new Color();
  /** Entre dos horas, `k` de 0 a 1. `mira`: hacia dónde va la ruta, para que el sol quede donde dice la hora. */
  pon(de: Hora, a: Hora, k: number, mira: number) {
    const u = this.u as unknown as Record<string, { value: any }>, entre = (x: number, y: number) => x + (y - x) * k;
    for (const c of COLORES) u[c === "sol" ? "uSolC" : `u${c[0].toUpperCase()}${c.slice(1)}`].value.copy(this.a.set(de[c]).lerp(this.b.set(a[c]), k));
    u.uNubes.value = entre(de.nubes, a.nubes);
    u.uOlas.value = entre(de.olas, a.olas);
    u.uEspuma.value = entre(de.espuma, a.espuma);
    u.uEstrellas.value = entre(de.estrellas, a.estrellas);
    this.luz = entre(de.luz, a.luz);
    this.ambiente = entre(de.ambiente, a.ambiente);
    const s = (entre(de.sube, a.sube) * Math.PI) / 180, l = mira + (entre(de.lado, a.lado) * Math.PI) / 180;
    this.u.uSol.value.set(Math.sin(l) * Math.cos(s), Math.sin(s), -Math.cos(l) * Math.cos(s));
  }
  get olas() {
    return this.u.uOlas.value;
  }
  altura = (x: number, z: number) => alturaMar(x, z, this.u.uT.value, this.u.uOlas.value);
}

// ---------------------------------------------------------------- el cielo y el agua
export class Mar {
  /** Lo que se asoma del agua cerca: x, z, qué tan ancho, y 0 una roca, 1 un banco de arena, 2 una costa. */
  readonly bajos = Array.from({ length: 14 }, () => new Vector4());
  /** El barco: dónde está y hacia dónde mira (seno y coseno). */
  readonly barco = new Vector4(0, 0, 0, 1);
  readonly sombra = { value: 1 };
  /** Qué tan fuerte es la estela: con lo que corre el barco. */
  readonly va = { value: 1 };
  /** La costa adonde se llega: en qué z empieza (`orillaDe` dice su forma). */
  readonly costa = { value: -9999 };
  private cielo: Mesh<SphereGeometry, ShaderMaterial>;
  private agua: Mesh<BufferGeometry, ShaderMaterial>;
  constructor(donde: Group, private a: Ambiente, quieto = false) {
    this.cielo = new Mesh(new SphereGeometry(1, 32, 24), new ShaderMaterial({
      uniforms: a.u, side: DoubleSide, depthWrite: false, depthTest: false,
      vertexShader: "varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.); }",
      fragmentShader: `varying vec3 vD; uniform float uT; ${GLSL_CIELO}
void main() { gl_FragColor = vec4(cielo(normalize(vD), true), 1.);
  #include <colorspace_fragment>
}` }));
    this.cielo.renderOrder = -10;
    // la red del agua: muy junta cerca del barco y cada vez más abierta hasta el horizonte
    const nx = 88, nz = quieto ? 110 : 132, g = new BufferGeometry(), p = new Float32Array((nx + 1) * (nz + 1) * 3), ix: number[] = [];
    for (let j = 0, i = 0; j <= nz; j++) for (let k = 0; k <= nx; k++, i += 3) {
      const q = j / nz, z = 26 - 46 * q - 800 * q ** 4.2, x = (k / nx) * 2 - 1;
      p.set([(x * 30 + Math.sign(x) * Math.abs(x) ** 3 * 40) * (1 + q ** 2.4 * 11), 0, z], i);
      if (j < nz && k < nx) { const o = j * (nx + 1) + k; ix.push(o, o + 1, o + nx + 1, o + 1, o + nx + 2, o + nx + 1); }
    }
    g.setAttribute("position", new BufferAttribute(p, 3));
    g.setIndex(ix);
    this.agua = new Mesh(g, new ShaderMaterial({
      uniforms: { ...a.u, uBajos: { value: this.bajos }, uBarco: { value: this.barco }, uSombra: this.sombra, uCosta: this.costa, uVa: this.va }, transparent: true, side: DoubleSide,
      vertexShader: `${GLSL_MAR}
varying vec3 vP; varying vec2 vG; varying float vH;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.); vec2 g; float lejos = length(w.xz - cameraPosition.xz), q = 1. - smoothstep(110., 260., lejos);
  float y = mar(w.xz, g); vH = y; vG = g * q; w.y = y * q; vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
}`,
      fragmentShader: `varying vec3 vP; varying vec2 vG; varying float vH; uniform float uT, uOlas, uEspuma, uSombra, uCosta, uVa; uniform sampler2D uOnda; uniform vec3 uHondo, uClaro; uniform vec4 uBajos[14], uBarco;
${GLSL_CIELO}
void main() {
  vec3 V = vP - cameraPosition; float d = length(V); V /= d;
  vec2 p = vP.xz;
  vec4 a = texture2D(uOnda, p * .034 + uT * vec2(.011, .016)), b = texture2D(uOnda, mat2(.8, .6, -.6, .8) * p * .083 - uT * vec2(.019, .012)), r = texture2D(uRuido, p * .11 + uT * vec2(.008, -.006)), r2 = texture2D(uRuido, p * .31 - uT * vec2(.012, .009));
  vec2 det = ((a.xy - .5) * .62 + (b.xy - .5) * .52) * (.55 + .32 * uOlas) * mix(1., .30, smoothstep(30., 210., d));
  vec3 N = normalize(vec3(-vG.x - det.x, 1., -vG.y - det.y));
  float F = .025 + .975 * pow(1. - max(0., dot(N, -V)), 5.);
  vec3 R = reflect(V, N); R.y = abs(R.y) + .015; R = normalize(R);
  float cresta = vH / (.35 + .62 * uOlas), somero = 0., orilla = 0., arena = 0.;
  for (int i = 0; i < 14; i++) {
    vec4 o = uBajos[i]; if (o.z <= 0.) continue;
    float q = length(p - o.xy) - o.z;
    if (o.w > .5) somero = max(somero, smoothstep(o.w > 1.5 ? 15. : 3.2, -1., q + (r.r - .5) * 3.));
    if (o.w > .5 && o.w < 1.5) arena = max(arena, smoothstep(.4, -2.4, q + (r.r - .5) * 2.));
    float onda = .35 + .35 * sin(uT * 1.1 + float(i) * 2.1);
    orilla = max(orilla, smoothstep(1.15, .1, abs(q - onda) + (r2.b - .35) * .9) * (o.w > .5 && o.w < 1.5 ? .55 : 1.));
    if (o.w < .5) orilla = max(orilla, smoothstep(.5, -.5, q) * .9);
  }
  {
    ${GLSL_ORILLA}
    float q = -orillaDe(p.x, uCosta - p.y);
    somero = max(somero, smoothstep(19., 0., q + (r.r - .5) * 4.));
    for (int i = 0; i < 2; i++) { float on = 1.5 + 2.2 * fract(uT * .085 + float(i) * .5); orilla = max(orilla, smoothstep(1.3, .1, abs(q - 4.6 + on) + (r2.b - .35) * 1.3) * sin(3.14 * fract(uT * .085 + float(i) * .5))); }
    orilla = max(orilla, smoothstep(.9, .0, abs(q - .1) + (r2.b - .4) * .8));
  }
  float pasa = clamp(.34 + cresta * .34 + (a.z - .5) * .5, 0., 1.);
  vec3 agua = mix(uHondo, uClaro, pasa * pasa * .9);
  agua += uClaro * max(0., cresta) * max(0., dot(V, uSol)) * .55;
  agua = mix(agua, uClaro * 1.25 + vec3(.02, .10, .08), somero * .8);
  agua = mix(agua, vec3(.80, .68, .44) * (.35 + .65 * length(uMedio)), arena * .78);
  // la red de luz en el fondo, donde hay poca agua
  agua += uSolC * texture2D(uOnda, p * .07 + det * .2 + uT * .01).a * somero * .30;
  vec3 c = mix(agua, cielo(R, false), F * (1. - arena * .5));
  float s = max(0., dot(R, uSol));
  c += uSolC * (pow(s, 260.) * 2.4 + pow(s, 36.) * .26) * (1. - arena * .6);
  // la espuma de las crestas, a jirones
  float red = r2.b * .62 + r.g * .5, jiron = smoothstep(.72, 1.25, cresta * .72 + red * .78 + (r.r - .5) * .7 + uEspuma * .13 - .12) * uEspuma;
  c = mix(c, mix(uBajo, vec3(1.), .55) * (.55 + .45 * red), clamp(jiron, 0., .92));
  c = mix(c, mix(uBajo, vec3(1.), .7) * (.7 + .4 * r2.b), clamp(orilla, 0., 1.) * .9);
  // la sombra del barco
  vec2 l = p - uBarco.xy; l = vec2(l.x * uBarco.w + l.y * uBarco.z, -l.x * uBarco.z + l.y * uBarco.w);
  float e = length(l / vec2(1.45, 3.5)); c *= mix(1., mix(.42, 1., smoothstep(.55, 1.35, e)), uSombra);
  // la estela: el agua revuelta detrás, los dos brazos que se abren y la que parte la proa
  float at = l.y - 1.3, lado = abs(l.x), lejos = max(0., at);
  vec4 r3 = texture2D(uRuido, vec2(l.x * .55, l.y * .34 - uT * 1.9) * .55), r4 = texture2D(uRuido, p * .8 + uT * vec2(-.02, .015));
  // cuánta espuma hay en cada punto: junto al barco lo llena todo, y atrás se va deshaciendo en encajes
  float cuanta = max(smoothstep(.95 + .05 * at, .0, lado) * exp(-lejos * .15) * step(0., at), max(smoothstep(.42 + .05 * at, .0, abs(lado - (.66 + .27 * at))) * exp(-lejos * .09) * step(-.2, at) * .9, smoothstep(.36, .0, abs(lado - .86 * sqrt(max(0., 1. - pow(l.y / 2.5, 2.))) - .12)) * smoothstep(2.5, 1.9, abs(l.y)) * .85));
  float tela = r2.b * .34 + r4.b * .20 + r3.r * .42 + r4.g * .36;
  float batida = smoothstep(1.02 - cuanta * .98, 1.34 - cuanta * .80, tela) * smoothstep(0., .12, cuanta);
  c = mix(c, mix(uBajo, vec3(1.), .72) * (.60 + .46 * tela), clamp(batida * uVa, 0., .93));
  c = mix(c, uClaro * 1.25, clamp(cuanta * uVa * .35 * (1. - batida), 0., .4));
  float niebla = smoothstep(70., 420., d);
  c = mix(c, cielo(normalize(vec3(V.x, .012, V.z)), false), niebla * niebla * (3. - 2. * niebla));
  gl_FragColor = vec4(c, 1. - somero * .30 * (1. - arena) * smoothstep(60., 20., d));
  #include <colorspace_fragment>
}` }));
    this.agua.renderOrder = 1;
    for (const m of [this.cielo, this.agua]) (m.frustumCulled = false), donde.add(m);
  }
  /** La red sigue a la cámara; las olas se quedan en su sitio. */
  sigue(camara: Camera, mira: number) {
    this.agua.position.set(camara.position.x, 0, camara.position.z);
    this.agua.rotation.y = -mira;
  }
  suelta() {
    for (const m of [this.cielo, this.agua]) m.geometry.dispose(), m.material.dispose();
  }
}

// ---------------------------------------------------------------- lo que brilla y lo que salpica
/** 0 luz · 1 llama · 2 espuma o humo · 3 aro · 4 raya · 5 remolino */
export type Mota = { x: number; y: number; z: number; tam: number; f: 0 | 1 | 2 | 3 | 4 | 5; color: readonly [number, number, number]; a?: number; giro?: number; /** Cuántas veces más largo que ancho. */ largo?: number; /** Acostado sobre el agua. */ plano?: boolean };
/** Muchas hojitas en una sola malla: miran a la cámara o van acostadas en el agua. Se ponen de nuevo en cada cuadro. */
export class Motas {
  private n = 0;
  private g = new InstancedBufferGeometry();
  private at: Record<"aDonde" | "aColor" | "aForma", InstancedBufferAttribute>;
  readonly malla: Mesh<InstancedBufferGeometry, ShaderMaterial>;
  constructor(donde: Group, a: Ambiente, private tope: number, brilla: boolean, orden: number) {
    const p = new PlaneGeometry(1, 1, 3, 3), hace = () => new InstancedBufferAttribute(new Float32Array(tope * 4), 4);
    this.g.index = p.index;
    this.g.setAttribute("position", p.getAttribute("position"));
    this.at = { aDonde: hace(), aColor: hace(), aForma: hace() };
    for (const [k, x] of Object.entries(this.at)) this.g.setAttribute(k, x);
    this.malla = new Mesh(this.g, new ShaderMaterial({
      uniforms: { uT: a.u.uT, uOlas: a.u.uOlas, uRuido: a.u.uRuido }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, side: DoubleSide, blending: brilla ? AdditiveBlending : NormalBlending,
      vertexShader: `${GLSL_MAR}
attribute vec4 aDonde, aColor, aForma; varying vec2 vQ; varying vec4 vC; varying float vF, vK;
void main() {
  vQ = position.xy * 2.; vC = aColor; vF = aForma.x; vK = aDonde.x * .37 + aDonde.z * .23;
  float c = cos(aForma.y), s = sin(aForma.y); vec2 q = mat2(c, s, -s, c) * (position.xy * vec2(1., aForma.z));
  vec4 v;
  if (aForma.w > .5) { vec3 w = aDonde.xyz + vec3(q.x, 0., -q.y) * aDonde.w; vec2 g; w.y += mar(w.xz, g); v = viewMatrix * vec4(w, 1.); }
  else { v = viewMatrix * vec4(aDonde.xyz, 1.); v.xy += q * aDonde.w; }
  gl_Position = projectionMatrix * v;
}`,
      fragmentShader: `varying vec2 vQ; varying vec4 vC; varying float vF, vK; uniform float uT; uniform sampler2D uRuido;
void main() {
  float r = length(vQ), a = 0.; vec3 c = vC.rgb;
  if (vF < .5) { a = pow(max(0., 1. - r), 2.2); c = mix(c, vec3(1., .97, .9), pow(max(0., 1. - r * 1.7), 2.) * .8); }
  else if (vF < 1.5) {
    float y = vQ.y * .5 + .5, n = texture2D(uRuido, vec2(vQ.x * .12 + vK, y * .22 - uT * .55)).g - .5;
    float w = (.50 * smoothstep(0., .25, y) * (1. - smoothstep(.25, 1., y)) + .02), l = abs(vQ.x + n * .55 * y) / max(.03, w);
    a = smoothstep(1.15, .1, l) * smoothstep(1., .55, y + n * .3); c = mix(vec3(1., .36, .05), vec3(1., .93, .62), smoothstep(.15, .95, a)) * mix(vec3(1.), vC.rgb, .35); a *= 1.25;
  }
  else if (vF < 2.5) { float n = texture2D(uRuido, vQ * .16 + vK).r; a = smoothstep(1., .25, r + (n - .5) * .9); }
  else if (vF < 3.5) a = smoothstep(.16, 0., abs(r - .82)) * .9 + smoothstep(.9, .2, r) * .10;
  else if (vF < 4.5) a = (1. - abs(vQ.x)) * (1. - vQ.y * vQ.y) * .9;
  else {
    float g = atan(vQ.y, vQ.x), b = sin(g * 3. + 9. * sqrt(r) * 2.4 - uT * 3.2) * .5 + .5, n = texture2D(uRuido, vec2(g * .32 + uT * .09, r * .5 - uT * .12)).b;
    a = smoothstep(1., .72, r) * (.25 + .75 * smoothstep(.55, .95, b * .7 + n * .5)); float ojo = smoothstep(.34, .0, r); c = mix(c, vec3(.01, .05, .09), max(ojo, .0)); a = max(a * (1. - ojo), ojo * .95);
  }
  a *= vC.a; if (a < .004) discard;
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}` }));
    this.malla.frustumCulled = false;
    this.malla.renderOrder = orden;
    donde.add(this.malla);
  }
  limpia() {
    this.n = 0;
  }
  pon({ x, y, z, tam, f, color, a = 1, giro = 0, largo = 1, plano = false }: Mota) {
    if (this.n >= this.tope || a <= 0) return;
    const i = this.n++, q = this.at;
    q.aDonde.setXYZW(i, x, y, z, tam);
    q.aColor.setXYZW(i, color[0], color[1], color[2], a);
    q.aForma.setXYZW(i, f, giro, largo, plano ? 1 : 0);
  }
  sube() {
    for (const a of Object.values(this.at)) a.needsUpdate = true;
    this.g.instanceCount = this.n;
  }
  suelta() {
    this.g.dispose();
    this.malla.material.dispose();
  }
}

/** La lluvia de la tempestad: rayas que caen alrededor de la cámara. */
export class Lluvia {
  readonly fuerza = { value: 0 };
  private m: LineSegments<BufferGeometry, ShaderMaterial>;
  constructor(donde: Group, a: Ambiente, n = 620) {
    const g = new BufferGeometry(), p = new Float32Array(n * 6), az = azarConSemilla(5), q = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const x = az(), y = az(), z = az(); p.set([x, y, z, x, y, z], i * 6); q.set([0, 1], i * 2); }
    g.setAttribute("position", new BufferAttribute(p, 3));
    g.setAttribute("aPunta", new BufferAttribute(q, 1));
    this.m = new LineSegments(g, new ShaderMaterial({
      uniforms: { uT: a.u.uT, uFuerza: this.fuerza, uRayo: a.u.uRayo }, transparent: true, depthWrite: false,
      vertexShader: `attribute float aPunta; uniform float uT; varying float vA; void main() { vec3 L = vec3(44., 26., 44.), p = position * L; p.y -= uT * 34. * (.8 + position.x * .5); p.x += uT * 7.; p = mod(p - cameraPosition, L) - L * vec3(.5, .42, .5) + cameraPosition; p += aPunta * vec3(-.22, .95, 0.); vA = aPunta; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
      fragmentShader: "varying float vA; uniform float uFuerza, uRayo; void main() { gl_FragColor = vec4(vec3(.66, .76, .86) * (1. + uRayo), (.10 + .26 * vA) * uFuerza); }",
    }));
    this.m.frustumCulled = false;
    this.m.renderOrder = 9;
    donde.add(this.m);
  }
  ver() {
    this.m.visible = this.fuerza.value > 0.01;
  }
  suelta() {
    this.m.geometry.dispose();
    this.m.material.dispose();
  }
}

/** Un rayo: una rama principal con sus hijas, del cielo al agua. */
export class Rayo {
  private m: LineSegments<BufferGeometry, LineBasicMaterial>;
  private ancho: Mesh<BufferGeometry, ShaderMaterial>;
  private t = 9;
  constructor(donde: Group, private a: Ambiente) {
    this.m = new LineSegments(new BufferGeometry(), new LineBasicMaterial({ color: "#dfeaff", transparent: true, blending: AdditiveBlending, depthWrite: false }));
    this.ancho = new Mesh(new BufferGeometry(), new ShaderMaterial({ transparent: true, blending: AdditiveBlending, depthWrite: false, side: DoubleSide, uniforms: { uA: { value: 0 } }, vertexShader: "attribute float aL; varying float vL; void main() { vL = aL; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying float vL; uniform float uA; void main() { float q = 1. - abs(vL); gl_FragColor = vec4(mix(vec3(.42, .56, 1.), vec3(1.), q * q * q), (q * q * .55 + pow(q, 8.)) * uA); }" }));
    for (const x of [this.m, this.ancho]) (x.frustumCulled = false), (x.visible = false), (x.renderOrder = 8), donde.add(x);
  }
  cae(x: number, z: number, camara: Camera) {
    const lado = new Vector3(1, 0, 0).applyQuaternion(camara.quaternion).setY(0).normalize(), P: number[] = [], L: number[] = [], ix: number[] = [], hilo: number[] = [];
    const rama = (x0: number, y0: number, z0: number, y1: number, w: number, n: number, va: number) => {
      let q = 0;
      for (let i = 0; i <= n; i++) {
        const k = i / n, y = y0 + (y1 - y0) * k;
        q += (Math.random() - 0.5) * (i && i < n ? 2.3 : 0) * (w > 0.3 ? 1 : 0.7) + va;
        const px = x0 + lado.x * q * (1 - (w > 0.3 ? k ** 4 : 0)), pz = z0 + lado.z * q * (1 - (w > 0.3 ? k ** 4 : 0)), g = w * (0.5 + 0.5 * (1 - k));
        P.push(px - lado.x * g, y, pz - lado.z * g, px, y, pz, px + lado.x * g, y, pz + lado.z * g);
        L.push(-1, 0, 1);
        const o = P.length / 3 - 3;
        if (i < n) ix.push(o, o + 1, o + 3, o + 1, o + 4, o + 3, o + 1, o + 2, o + 4, o + 2, o + 5, o + 4);
        if (i) hilo.push(P[(o - 2) * 3], P[(o - 2) * 3 + 1], P[(o - 2) * 3 + 2], px, y, pz);
        if (w > 0.3 && i > 2 && i < n - 3 && Math.random() < 0.3) rama(px, y, pz, y - 7 - Math.random() * 7, 0.22, 6, (Math.random() < 0.5 ? -1 : 1) * 0.9);
      }
    };
    rama(x, 46, z, 0, 0.75, 17, 0);
    const g = this.ancho.geometry;
    g.setAttribute("position", new BufferAttribute(new Float32Array(P), 3));
    g.setAttribute("aL", new BufferAttribute(new Float32Array(L), 1));
    g.setIndex(ix);
    this.m.geometry.setAttribute("position", new BufferAttribute(new Float32Array(hilo), 3));
    this.t = 0;
  }
  avanza(dt: number) {
    this.t += dt;
    // dos destellos seguidos, como los de verdad
    const q = this.t, a = q > 0.55 ? 0 : (q < 0.09 ? 1 : q < 0.15 ? 0.25 : Math.max(0, 1 - (q - 0.15) / 0.4));
    this.m.visible = this.ancho.visible = a > 0;
    this.m.material.opacity = a;
    this.ancho.material.uniforms.uA.value = a;
    this.a.u.uRayo.value = Math.max(a * 0.85, this.lejos);
    this.lejos = Math.max(0, this.lejos - dt * 2.2);
  }
  /** Un relámpago lejos: solo alumbra las nubes. */
  lejos = 0;
  suelta() {
    for (const x of [this.m, this.ancho]) x.geometry.dispose(), x.material.dispose();
  }
}
