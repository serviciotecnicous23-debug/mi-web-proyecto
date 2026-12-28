/**
 * Piezas para armar un campo al aire libre (el minigolf y los que vengan): bordillos hechos piedra por piedra, el agua que corre,
 * plantas recortadas que siempre miran a la cámara, la bandera y los puntos con que se apunta. No saben de reglas.
 */
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DataTexture, DoubleSide, Group, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, MirroredRepeatWrapping, PlaneGeometry,
  Quaternion, RepeatWrapping, SRGBColorSpace, Shape, ShapeGeometry, SphereGeometry, TextureLoader, Vector2, Vector3, Vector4, type Material, type Texture,
} from "three";
import type { P } from "@shared/arcade/canaan";
import { azarConSemilla } from "@shared/mesa";

export const CAMPO = "/arte-juegos/v1/campo/";
const M = new Matrix4(), V = new Vector3(), E = new Vector3(), Q = new Quaternion(), C = new Color(), Y = new Vector3(0, 1, 0);

// ---------------------------------------------------------------- las fotos
/** Las fotos del campo: cada una se baja una sola vez y se suelta al salir. */
export class Fotos {
  private ya = new Map<string, { t: Texture; lista: Promise<void> }>();
  private lector = new TextureLoader();
  pide(n: string): Texture {
    let x = this.ya.get(n);
    if (!x) {
      let si = () => {};
      const lista = new Promise<void>((r) => (si = r)), t = this.lector.load(`${CAMPO}${n}.webp`, () => si(), undefined, () => si());
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 8;
      // en espejo: así ninguna foto muestra su costura
      if (n.startsWith("t-")) t.wrapS = t.wrapT = MirroredRepeatWrapping;
      this.ya.set(n, (x = { t, lista }));
    }
    return x.t;
  }
  listas = () => Promise.all([...this.ya.values()].map((x) => x.lista));
  suelta() {
    this.ya.forEach((x) => x.t.dispose());
    this.ya.clear();
  }
}

// ---------------------------------------------------------------- formas sobre el suelo
const area = (p: readonly P[]) => p.reduce((s, [x, z], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * z; }, 0) / 2;
/** Una mancha plana con sus huecos, acostada: x y z quedan como en las reglas. `alto` dice la altura de cada punto. */
export function mancha(p: readonly P[], huecos: readonly (readonly P[])[] = [], alto: (x: number, z: number) => number = () => 0, foto = 1): BufferGeometry {
  const s = new Shape(p.map(([x, z]) => new Vector2(x, -z)));
  s.holes = huecos.map((h) => new Shape(h.map(([x, z]) => new Vector2(x, -z))));
  const g = new ShapeGeometry(s).rotateX(-Math.PI / 2), a = g.getAttribute("position"), uv = g.getAttribute("uv");
  for (let i = 0; i < a.count; i++) {
    a.setY(i, alto(a.getX(i), a.getZ(i)));
    uv.setXY(i, a.getX(i) / foto, a.getZ(i) / foto);
  }
  g.computeVertexNormals();
  return g;
}
/** Lo que queda de un contorno entre dos líneas de lado a lado (z de `z0`, arriba, a `z1`, abajo). */
export function franja(p: readonly P[], z0: number, z1: number): P[] {
  const corta = (q: readonly P[], z: number, abajo: boolean): P[] => {
    const o: P[] = [], si = (a: P) => (abajo ? a[1] <= z : a[1] >= z);
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length];
      if (si(a)) o.push(a);
      if (si(a) !== si(b)) o.push([a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]), z]);
    });
    return o;
  };
  return corta(corta(p, z0, false), z1, true);
}
export const redondo = (x: number, z: number, r: number, n = 28): P[] => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * r, z + Math.sin((i / n) * Math.PI * 2) * r] as P);

/** Un contorno corrido hacia afuera (o hacia adentro, con `d` negativo). */
export function aleja(p0: readonly P[], d: number): P[] {
  const p = area(p0) > 0 ? [...p0] : [...p0].reverse(), n = haciaAfuera(p, false);
  return p.map(([x, z], i) => [x + n[i][0] * d, z + n[i][1] * d] as P);
}
/** Hacia dónde queda «afuera» en cada esquina: a la izquierda de la marcha, alargado para que el ancho salga parejo. */
function haciaAfuera(p: readonly P[], abierto: boolean): [number, number][] {
  const n = p.length;
  return p.map((b, i) => {
    const a = p[abierto ? Math.max(0, i - 1) : (i + n - 1) % n], c = p[abierto ? Math.min(n - 1, i + 1) : (i + 1) % n], l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const x = (l1 && (b[1] - a[1]) / l1) + (l2 && (c[1] - b[1]) / l2), z = -(l1 && (b[0] - a[0]) / l1) - (l2 && (c[0] - b[0]) / l2), l = Math.hypot(x, z) || 1, corto = l1 && l2 ? Math.max(0.62, l / 2) : 1;
    return [x / l / corto, z / l / corto];
  });
}
/**
 * Un bordillo de piedras a lo largo de un contorno: cada piedra es una pieza, con su canto matado, su tono y sus hiladas. `hacia` 1 lo
 * pone por fuera; -1, por dentro. La cara de adentro baja `hondo`, y la de afuera, hasta la altura `fondo`.
 */
export function bordillo(p0: readonly P[], alto: (x: number, z: number) => number, { ancho = 0.44, sube = 0.24, fondo = -0.9, hondo = 0.07, hacia = 1, largo = 1.15, semilla = 7, junta = 0.014, foto = 2.4, tonos = 0.16, hilada = 0.52, abierto = false, salta = null as null | ((x: number, z: number) => boolean) } = {}): BufferGeometry {
  const p = abierto || area(p0) > 0 ? [...p0] : [...p0].reverse(), n = p.length, az = azarConSemilla(semilla), nor = haciaAfuera(p, abierto), s = [0];
  for (let i = 0; i < (abierto ? n - 1 : n); i++) s.push(s[i] + Math.hypot(p[(i + 1) % n][0] - p[i][0], p[(i + 1) % n][1] - p[i][1]));
  const total = s[s.length - 1], cuantas = Math.max(abierto ? 1 : 3, Math.round(total / largo)), corte = Array.from({ length: cuantas }, (_, i) => ((i + (abierto && !i ? 0 : (az() - 0.5) * 0.3)) * total) / cuantas);
  corte.push(abierto ? total : total + corte[0]);
  const en = (d: number) => {
    const q = abierto ? Math.min(total, Math.max(0, d)) : ((d % total) + total) % total;
    let i = 0;
    while (i < s.length - 2 && s[i + 1] < q) i++;
    const k = (q - s[i]) / (s[i + 1] - s[i] || 1), a = p[i], b = p[(i + 1) % n], u = nor[i], v = nor[(i + 1) % n];
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (u[0] + (v[0] - u[0]) * k) * hacia, (u[1] + (v[1] - u[1]) * k) * hacia];
  };
  const m = Math.min(0.055, Math.max(sube, 0.05) * 0.4, ancho * 0.24), pos: number[] = [], uv: number[] = [], col: number[] = [];
  for (let k = 0; k < cuantas; k++) {
    const d0 = corte[k] + junta, d1 = corte[k + 1] - junta, [mx, mz] = en((d0 + d1) / 2), tono = 1 - az() * tonos, tibio = (az() - 0.5) * 0.05, ys = (az() - 0.5) * 0.012;
    if (salta?.(mx, mz)) continue;
    // de adentro hacia afuera: cuánto se aleja, qué tan alto (sobre el suelo, o `true` si es una altura fija) y qué tan oscuro
    const perfil: [number, number, number, true?][] = [[0, -hondo, hondo > 0.1 ? 0.42 : 0.62], [0, sube - m, 0.95], [m * 0.32, sube - m * 0.32, 1.06], [m, sube, 1], [ancho - m, sube, 1], [ancho - m * 0.32, sube - m * 0.32, 1.06], [ancho, sube - m, 0.94]];
    const filasDe = Math.max(1, Math.round((alto(mx, mz) + sube - fondo) / hilada));
    for (let j = 1; j < filasDe; j++) {
      const y = fondo + ((alto(mx, mz) + sube - fondo) * (filasDe - j)) / filasDe, o = 0.94 - (0.34 * j) / filasDe;
      if (y < alto(...(en(d0).slice(0, 2) as [number, number])) + sube - 0.12 && y < alto(...(en(d1).slice(0, 2) as [number, number])) + sube - 0.12) perfil.push([ancho, y + 0.022, o, true], [ancho - 0.03, y, o * 0.5, true], [ancho, y - 0.022, o * 0.96, true]);
    }
    perfil.push([ancho, fondo, 0.46, true]);
    const mete = (q: { x: number; y: number; z: number; u: number; v: number; o: number }) => {
      pos.push(q.x, q.y, q.z);
      uv.push(q.u, q.v);
      col.push(q.o * (tono + tibio), q.o * tono, q.o * (tono - tibio));
    };
    const filas = [d0, ...s.flatMap((x) => (abierto ? [x] : [x, x + total])).filter((x) => x > d0 + 0.03 && x < d1 - 0.03).sort((a, b) => a - b).filter((x, i, l) => !i || x - l[i - 1] > 1e-6), d1].map((d) => {
      const [x, z, nx, nz] = en(d), y = alto(x, z);
      return perfil.map(([u, h, o, fija]) => { const yy = fija ? h : y + h + ys; return { x: x + nx * u, y: yy, z: z + nz * u, u: d / foto, v: (u - yy) / foto + k * 0.37, o }; });
    });
    for (let i = 0; i < filas.length - 1; i++)
      for (let j = 0; j < perfil.length - 1; j++) {
        const a = filas[i][j], b = filas[i + 1][j], c = filas[i + 1][j + 1], d = filas[i][j + 1];
        (hacia > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]).forEach(mete);
      }
    // las dos cabezas de la piedra
    for (const [f, si] of [[filas[0], hacia > 0], [filas[filas.length - 1], hacia < 0]] as const) for (let j = 1; j < f.length - 1; j++) (si ? [f[0], f[j], f[j + 1]] : [f[0], f[j + 1], f[j]]).forEach(mete);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.computeVertexNormals();
  return g;
}

/** Que el suelo se borre a lo lejos, para que siga el paisaje pintado. `donde`: hacia dónde es lejos (x, z), desde y hasta. */
export function seBorra<T extends Material>(m: T, donde: { value: Vector4 }): T {
  const antes = m.onBeforeCompile, llave = m.customProgramCacheKey();
  m.transparent = true;
  m.onBeforeCompile = (s, r) => {
    antes.call(m, s, r);
    s.uniforms.uBorra = donde;
    if (!s.vertexShader.includes("varying vec3 vDonde")) s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vDonde;").replace("#include <project_vertex>", "#include <project_vertex>\nvDonde = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec4 uBorra;${s.fragmentShader.includes("varying vec3 vDonde") ? "" : "\nvarying vec3 vDonde;"}`)
      .replace("#include <opaque_fragment>", "diffuseColor.a *= 1.0 - smoothstep(uBorra.z, uBorra.w, dot(vDonde.xz, uBorra.xy));\n#include <opaque_fragment>");
  };
  m.customProgramCacheKey = () => `${llave}|borra`;
  return m;
}

// ---------------------------------------------------------------- el agua
let onda: DataTexture | null = null;
/** Las ondas, en una foto que se repite sin costura: rojo y verde, la inclinación; azul, la altura; y en lo último, la red de brillos que deja la luz en el fondo. */
function ondas(): DataTexture {
  if (onda) return onda;
  const L = 256, d = new Uint8Array(L * L * 4), az = azarConSemilla(41), T = Math.PI * 2;
  // dos juegos de olas: las que se ven, que van casi todas hacia un lado, y las que hacen la red, que van para todas partes
  const hace = (n: number, a: number, b: number, ancho: number) => Array.from({ length: n }, () => { const k = a + az() * (b - a), g = (az() - 0.5) * ancho, kx = Math.round(Math.sin(g) * k), ky = Math.round(Math.cos(g) * k) || 1; return { kx, ky, a: 1 / Math.hypot(kx, ky) ** 1.15, f: az() * T }; });
  const olas = hace(26, 2, 13, 2.6), red = hace(11, 3, 7, T), h = new Float32Array(L * L * 4);
  let mh = 0, md = 0, mr = 0;
  for (let y = 0, i = 0; y < L; y++)
    for (let x = 0; x < L; x++, i += 4) {
      for (const q of olas) {
        const f = ((x * q.kx + y * q.ky) / L) * T + q.f, c = Math.cos(f) * q.a;
        h[i] += c * q.kx;
        h[i + 1] += c * q.ky;
        h[i + 2] += Math.sin(f) * q.a;
      }
      for (const q of red) h[i + 3] += Math.sin(((x * q.kx + y * q.ky) / L) * T + q.f) * q.a;
      mh = Math.max(mh, Math.abs(h[i + 2]));
      md = Math.max(md, Math.abs(h[i]), Math.abs(h[i + 1]));
      mr = Math.max(mr, Math.abs(h[i + 3]));
    }
  for (let i = 0; i < d.length; i += 4) d.set([127.5 + (h[i] / md) * 127, 127.5 + (h[i + 1] / md) * 127, 127.5 + (h[i + 2] / mh) * 127, 255 * Math.max(0, 1 - (Math.abs(h[i + 3]) / mr) * 2.4) ** 3], i);
  onda = new DataTexture(d, L, L);
  onda.wrapS = onda.wrapT = RepeatWrapping;
  onda.magFilter = LinearFilter;
  onda.minFilter = LinearMipmapLinearFilter;
  onda.generateMipmaps = true;
  onda.anisotropy = 4;
  onda.needsUpdate = true;
  return onda;
}
export type Agua = MeshStandardMaterial & { userData: { t: { value: number }; deja: { value: number } } };
/**
 * El agua. `a` y `b` dicen en qué direcciones está estirada (el suelo: x y z; una pared: z e y), `va` hacia dónde corre, `espuma`
 * cuánta blanca lleva y `red`, cuánto brilla la luz en el fondo (agua clara). `userData.deja` de 0 a 1 la hace aparecer o irse.
 */
export function agua({ claro = "#5fa9b5", hondo = "#0f3a4c", va = [0.02, 0.015], crece = 0.34, fuerza = 0.5, opaca = 0.9, espuma = 0, red = 0.4, a = [1, 0, 0], b = [0, 0, 1], doble = false, propia = false, cresta = 0 } = {}): Agua {
  const m = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.13, metalness: 0, transparent: true, opacity: opaca, envMapIntensity: 1.4, side: doble ? DoubleSide : 0 }) as unknown as Agua;
  m.userData = { t: { value: 0 }, deja: { value: 1 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uOnda: { value: ondas() }, uT: m.userData.t, uDeja: m.userData.deja, uVa: { value: new Vector2(...(va as [number, number])) }, uClaro: { value: new Color(claro) }, uHondo: { value: new Color(hondo) }, uA: { value: new Vector3(...(a as [number, number, number])) }, uB: { value: new Vector3(...(b as [number, number, number])) } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vDonde; varying vec2 vSuya;").replace("#include <project_vertex>", "#include <project_vertex>\nvDonde = (modelMatrix * vec4(transformed, 1.0)).xyz; vSuya = uv;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vDonde; varying vec2 vSuya; uniform sampler2D uOnda; uniform float uT, uDeja; uniform vec2 uVa; uniform vec3 uClaro, uHondo, uA, uB; vec4 onA, onB; vec2 enAgua;`)
      .replace("#include <color_fragment>", `
        enAgua = ${propia ? "vSuya" : "vec2(dot(vDonde, uA), dot(vDonde, uB))"} * ${crece.toFixed(3)};
        // la segunda va girada y a otro paso, y una muy grande las mezcla: así no se nota que la foto se repite
        float ancha = texture2D(uOnda, mat2(0.6, -0.8, 0.8, 0.6) * enAgua * 0.23 + uVa * uT * 0.3).z;
        onA = texture2D(uOnda, enAgua + uVa * uT + ancha * 0.09);
        onB = texture2D(uOnda, mat2(0.79, 0.61, -0.61, 0.79) * enAgua * 1.43 + vec2(0.31, 0.7) + uVa * uT * 1.5 - vec2(0.013, 0.021) * uT);
        float cresta = (onA.z + onB.z - 1.0) * 0.8, brillo = min(onA.w, onB.w) + onA.w * onB.w * 0.6;
        diffuseColor.rgb = mix(uHondo, uClaro, smoothstep(0.12, 0.88, ancha * 0.62 + 0.19 + cresta * 0.42));
        diffuseColor.rgb += (uClaro * 0.7 + 0.3) * brillo * ${red.toFixed(3)};
        float blanca = smoothstep(${(0.62 - espuma * 0.62).toFixed(3)}, ${(0.95 - espuma * 0.5).toFixed(3)}, cresta) * ${Math.min(1, 0.35 + espuma).toFixed(3)};
        ${cresta ? `blanca = max(blanca, smoothstep(${(1 - cresta).toFixed(3)}, 1.0, vSuya.y + (onA.z - 0.5) * 0.24));` : ""}
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.98, 1.0), blanca);
        diffuseColor.a = clamp(diffuseColor.a + blanca * 0.4, 0.0, 1.0) * uDeja;
        #include <color_fragment>`)
      .replace("#include <normal_fragment_maps>", `
        vec2 cuesta = (onA.xy + onB.xy * 0.7 - 0.85) * ${(fuerza * 1.5).toFixed(3)};
        normal = normalize(normal - (viewMatrix * vec4(uA, 0.0)).xyz * cuesta.x - (viewMatrix * vec4(uB, 0.0)).xyz * cuesta.y);`);
  };
  m.customProgramCacheKey = () => ["agua", crece, fuerza, espuma, red, propia, cresta].join();
  return m;
}
/** Una llama que sube, de una sola hoja (que mire a la cámara), o una columna de fuego pareja de abajo arriba. `userData.t` la mueve. */
export function fuego(columna = false): MeshBasicMaterial & { userData: { t: { value: number } } } {
  const m = new MeshBasicMaterial({ transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false }) as MeshBasicMaterial & { userData: { t: { value: number } } };
  m.userData = { t: { value: 0 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uOnda: { value: ondas() }, uT: m.userData.t });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vSuya;").replace("#include <project_vertex>", "#include <project_vertex>\nvSuya = uv;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSuya; uniform sampler2D uOnda; uniform float uT;").replace("#include <color_fragment>", `
        float fa = texture2D(uOnda, vec2(vSuya.x * 0.3, vSuya.y * ${columna ? "1.1" : "0.42"} - uT * 0.13)).z, fb = texture2D(uOnda, vec2(vSuya.x * 0.62 + 0.4, vSuya.y * ${columna ? "2.2" : "0.8"} - uT * 0.27)).z;
        // más angosta en el pie y en la punta, y con los bordes que se mecen
        float cuerpo = ${columna ? "0.82 * smoothstep(0.0, 0.05, vSuya.y)" : "smoothstep(0.0, 0.22, vSuya.y) * (1.0 - 0.55 * smoothstep(0.45, 1.0, vSuya.y))"};
        float lado = abs(vSuya.x - 0.5 + (fa - 0.5) * ${columna ? "0.16" : "0.34 * vSuya.y"}) * 2.0 / max(0.05, cuerpo);
        float arde = smoothstep(1.0, 0.0, lado + (fb - 0.5) * 0.5) * (1.0 - smoothstep(${columna ? "0.72" : "0.42"}, 1.0, vSuya.y + (fb - 0.5) * ${columna ? "0.2" : "0.7"}));
        vec3 brasa = mix(vec3(0.86, 0.16, 0.02), vec3(1.0, 0.5, 0.08), smoothstep(0.08, 0.42, arde));
        brasa = mix(brasa, vec3(1.0, 0.86, 0.48), smoothstep(0.42, 0.85, arde));
        diffuseColor = vec4(brasa, smoothstep(0.02, 0.36, arde) * 0.96);`);
  };
  m.customProgramCacheKey = () => `fuego${columna}`;
  return m;
}
/** Una piedra sin labrar: una bola con unas cuantas caras cortadas. */
export function canto(semilla: number, r: number, alto: number): BufferGeometry {
  const az = azarConSemilla(semilla), g = new SphereGeometry(1, 20, 14), p = g.getAttribute("position");
  const caras = Array.from({ length: 11 }, () => { const y = az() * 2 - 1, a = az() * 6.283, k = Math.sqrt(1 - y * y); return { n: new Vector3(Math.cos(a) * k, y, Math.sin(a) * k), d: 0.66 + az() * 0.26 }; });
  for (let i = 0; i < p.count; i++) {
    V.fromBufferAttribute(p, i);
    for (const c of caras) { const q = V.dot(c.n) - c.d; if (q > 0) V.addScaledVector(c.n, -q); }
    p.setXYZ(i, V.x * r, (V.y + 0.8) * alto * 0.55, V.z * r * 0.86);
  }
  g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- las plantas
export type Sembrada = { n: string; x: number; z: number; y?: number; alto: number; espejo?: boolean; gris?: number };
/**
 * Plantas recortadas de una foto tomada desde arriba. Siempre miran a la cámara, se mecen un poco y, donde está la bola, se abre un
 * hueco para no taparla (`hueco`: x, y y qué tan grande, en puntos de la pantalla).
 */
export class Plantas {
  readonly hueco = { value: new Vector3() };
  private t = { value: 0 };
  private tipos: { im: InstancedMesh; s: Sembrada[]; ancho: number }[] = [];
  private antes = new Quaternion(0, 0, 0, 0);
  private hoja = new PlaneGeometry(1, 1).translate(0, 0.5, 0);
  constructor(private donde: Group, fotos: Fotos, siembra: Sembrada[], private quieto = false) {
    for (const n of new Set(siembra.map((s) => s.n))) {
      const s = siembra.filter((x) => x.n === n), map = fotos.pide(`p-${n}`), m = new MeshStandardMaterial({ map, alphaTest: 0.4, roughness: 1, side: DoubleSide, envMapIntensity: 0.75 });
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, { uT: this.t, uHueco: this.hueco });
        sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.x += sin(uT * 1.4 + instanceMatrix[3][0] * 1.7 + instanceMatrix[3][2]) * 0.018 * position.y * position.y;");
        sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uHueco;").replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
          float lejosDe = distance(gl_FragCoord.xy, uHueco.xy) / max(uHueco.z, 0.001);
          if (uHueco.z > 0.0 && lejosDe < 0.62 + 0.38 * fract(dot(floor(gl_FragCoord.xy), vec2(0.754877, 0.56984)))) discard;`)
          .replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0.0, 1.0, 0.25, 0.0)).xyz);");
      };
      m.customProgramCacheKey = () => "planta";
      const im = new InstancedMesh(this.hoja, m, s.length);
      im.castShadow = true;
      im.frustumCulled = false;
      s.forEach((q, i) => im.setColorAt(i, C.setScalar(q.gris ?? 1)));
      donde.add(im);
      this.tipos.push({ im, s, ancho: 1 });
    }
  }
  /** Las pone de frente a la cámara. Devuelve si algo cambió. */
  mira(camara: Quaternion, dt: number): boolean {
    if (!this.quieto) this.t.value += dt;
    if (this.antes.angleTo(camara) < 1e-4) return !this.quieto && this.tipos.length > 0;
    this.antes.copy(camara);
    for (const { im, s } of this.tipos) {
      const f = (im.material as MeshStandardMaterial).map!.image as { width: number; height: number } | undefined, r = f?.height ? f.width / f.height : 1;
      s.forEach((q, i) => im.setMatrixAt(i, M.compose(V.set(q.x, q.y ?? 0, q.z), camara, E.set(q.alto * r * (q.espejo ? -1 : 1), q.alto, 1))));
      im.instanceMatrix.needsUpdate = true;
    }
    return true;
  }
  /** Cuando llegan las fotos ya se sabe su forma: hay que ponerlas otra vez. */
  otraVez = () => void this.antes.set(0, 0, 0, 0);
  suelta() {
    this.hoja.dispose();
    for (const { im } of this.tipos) {
      this.donde.remove(im);
      (im.material as Material).dispose();
      im.dispose();
    }
  }
}

// ---------------------------------------------------------------- la bandera
export class Bandera {
  readonly g = new Group();
  private tela: Mesh<PlaneGeometry, MeshStandardMaterial>;
  private asta = new Group();
  private t = 0;
  private propios: { dispose(): void }[] = [];
  constructor(alto = 1.75, color = "#c3301c") {
    const palo = new Mesh(new CylinderGeometry(0.026, 0.03, alto, 12).translate(0, alto / 2, 0), new MeshStandardMaterial({ color: "#efe3c8", roughness: 0.4 })), punta = new Mesh(new SphereGeometry(0.05, 14, 10).translate(0, alto + 0.03, 0), new MeshStandardMaterial({ color: "#d9a04a", metalness: 0.7, roughness: 0.35 }));
    this.tela = new Mesh(new PlaneGeometry(0.82, 0.5, 14, 4), new MeshStandardMaterial({ color, roughness: 0.75, side: DoubleSide }));
    this.tela.position.y = alto - 0.29;
    for (const m of [palo, punta, this.tela]) (m.castShadow = true), this.asta.add(m), this.propios.push(m.geometry, m.material as Material);
    this.g.add(this.asta);
    this.ondea(0);
  }
  /** `sube` de 0 a 1 la levanta, para que la bola entre. */
  ondea(dt: number, sube = 0) {
    this.t += dt;
    const p = this.tela.geometry.getAttribute("position"), w = 15;
    for (let i = 0; i < p.count; i++) {
      const u = (i % w) / (w - 1), v = Math.floor(i / w) / 4 - 0.5;
      p.setXYZ(i, u * 0.82, -v * 0.5 * (1 - u * 0.94), Math.sin(u * 6.4 - this.t * 5.2) * 0.075 * u + Math.sin(u * 3 - this.t * 3.1) * 0.05 * u);
    }
    p.needsUpdate = true;
    this.tela.geometry.computeVertexNormals();
    this.asta.position.y = sube * 1.1;
  }
  suelta = () => this.propios.forEach((x) => x.dispose());
}

// ---------------------------------------------------------------- apuntar
/** La flecha de rayas del golpe: va por donde rodará la bola y se borra hacia el final. */
export class Flecha {
  private rayas: InstancedMesh;
  private punta: Mesh;
  private g = new Group();
  constructor(private donde: Group, private n = 40) {
    const m = new MeshBasicMaterial({ color: "#ffd890", transparent: true, opacity: 0.92, depthWrite: false, toneMapped: false });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float deja;\nvarying float vDeja;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvDeja = deja;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vDeja;").replace("#include <opaque_fragment>", "diffuseColor.a *= vDeja;\n#include <opaque_fragment>");
    };
    const g = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    this.rayas = new InstancedMesh(g, m, n);
    g.setAttribute("deja", new InstancedBufferAttribute(new Float32Array(n).fill(1), 1));
    const s = new Shape([new Vector2(-0.17, 0), new Vector2(0.17, 0), new Vector2(0, 0.32)]);
    this.punta = new Mesh(new ShapeGeometry(s).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: "#ffd890", transparent: true, opacity: 0.96, depthWrite: false, toneMapped: false }));
    this.rayas.frustumCulled = false;
    this.rayas.renderOrder = this.punta.renderOrder = 5;
    this.g.add(this.rayas, this.punta);
    donde.add(this.g);
    this.g.visible = false;
  }
  /** `sigue` es cuánto del camino, después de la punta, se muestra más suave. */
  pinta(p: readonly P[], alto: (x: number, z: number) => number, hasta: number, largo: number) {
    const raya = 0.36, cada = 0.6, ex = this.rayas.geometry.getAttribute("deja") as BufferAttribute;
    let k = 0, va = 0, sig = 0.42, puesta = false;
    for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1], [bx, bz] = p[i], d = Math.hypot(bx - ax, bz - az);
      while (d > 0 && sig <= va + d && sig < largo) {
        const q = (sig - va) / d, x = ax + (bx - ax) * q, z = az + (bz - az) * q, y = alto(x, z) + 0.022, giro = Math.atan2(-(bx - ax), -(bz - az));
        const cuesta = Math.atan2(alto(x + ((bx - ax) / d) * 0.1, z + ((bz - az) / d) * 0.1) - alto(x, z), 0.1);
        Q.setFromAxisAngle(Y, giro).multiply(new Quaternion().setFromAxisAngle(V.set(1, 0, 0), cuesta));
        if (!puesta && sig >= hasta) {
          puesta = true;
          this.punta.position.set(x, y, z);
          this.punta.quaternion.copy(Q);
          sig += 0.3;
        } else if (k < this.n) {
          this.rayas.setMatrixAt(k, M.compose(E.set(x, y, z), Q, V.set(puesta ? 0.055 : 0.085, 1, puesta ? 0.14 : raya)));
          ex.setX(k++, puesta ? 0.75 * (1 - (sig - hasta) / Math.max(0.5, largo - hasta)) : 1);
        }
        sig += puesta ? 0.34 : cada;
      }
      va += d;
    }
    if (!puesta && p.length > 1) {
      const [bx, bz] = p[p.length - 1], [ax, az] = p[Math.max(0, p.length - 4)];
      this.punta.position.set(bx, alto(bx, bz) + 0.022, bz);
      this.punta.quaternion.setFromAxisAngle(Y, Math.atan2(-(bx - ax), -(bz - az)));
    }
    this.rayas.count = k;
    this.rayas.instanceMatrix.needsUpdate = true;
    ex.needsUpdate = true;
    this.g.visible = true;
  }
  quita = () => void (this.g.visible = false);
  suelta() {
    this.donde.remove(this.g);
    for (const m of [this.rayas, this.punta]) m.geometry.dispose(), (m.material as Material).dispose();
  }
}

// ---------------------------------------------------------------- la bola de golf
/** Los hoyuelos de la bola, repartidos parejos. */
export function hoyuelos(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 512, 256);
  const n = 230;
  for (let i = 0; i < n; i++) {
    const y = 1 - ((i + 0.5) / n) * 2, a = i * 2.399963, lat = Math.acos(y), x = ((a / (Math.PI * 2)) % 1) * 512, v = (lat / Math.PI) * 256, r = 9.5, e = r / Math.max(0.18, Math.sin(lat));
    for (const dx of [-512, 0, 512]) {
      g.fillStyle = "rgba(0,0,0,.5)";
      g.beginPath();
      g.ellipse(x + dx, v, e, r, 0, 0, 7);
      g.fill();
    }
  }
  return new CanvasTexture(c);
}
/** Un farol: la caja de madera con su luz tibia, como los del jardín. */
export function farol(madera: Material, luz: Material, alto = 0.62): Group {
  const g = new Group(), w = alto * 0.56;
  const caja = new Mesh(new CylinderGeometry(w * 0.52, w * 0.52, alto * 0.7, 4).rotateY(Math.PI / 4).translate(0, alto * 0.45, 0), luz), tapa = new Mesh(new ConeGeometry(w * 0.86, alto * 0.24, 4).rotateY(Math.PI / 4).translate(0, alto * 0.94, 0), madera), pie = new Mesh(new CylinderGeometry(w * 0.76, w * 0.8, alto * 0.1, 4).rotateY(Math.PI / 4).translate(0, alto * 0.05, 0), madera);
  g.add(caja, tapa, pie);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.add(new Mesh(new CylinderGeometry(w * 0.06, w * 0.06, alto * 0.74, 6).translate((x * w) / 2, alto * 0.45, (z * w) / 2), madera));
  g.traverse((o) => void (o.castShadow = o !== caja));
  return g;
}
