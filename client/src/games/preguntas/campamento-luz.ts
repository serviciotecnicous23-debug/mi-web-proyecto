/** La luz del campamento: un solo material para casi todo, las banderas que se mecen, la nube y el fuego, las llamas, el suelo y el cielo. */
import {
  AdditiveBlending, CanvasTexture, DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, ShaderMaterial, Vector3, Vector4, type IUniform, type Texture,
} from "three";

export type Comunes = ReturnType<typeof comunes>;
export const comunes = () => ({
  uT: { value: 2 } as IUniform<number>,
  /** De 0 (día) a 1 (noche). */
  uNoche: { value: 0 } as IUniform<number>,
  /** Cuánto se ilumina cada campamento (1: le toca) y cuánto celebra su gente. */
  uAviva: { value: new Vector4(1, 1, 1, 1) },
  uFiesta: { value: new Vector4() },
  /** La fogata grande de cada campamento (x, y, z y cuánto alumbra) y, la última, el fuego sobre el tabernáculo. */
  uFogatas: { value: Array.from({ length: 5 }, () => new Vector4(0, 0.3, 0, 0)) },
});

/** El material de todo lo que se repite. Las marcas del `uv` las explica campamento-formas.ts. */
export function comun(u: Comunes): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: DoubleSide, envMapIntensity: 0.9 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        uniform float uT, uNoche; uniform vec4 uAviva, uFiesta, uFogatas[5]; varying vec4 vLumbre;
        #ifdef USE_INSTANCING
        attribute vec3 aDe; // en qué campamento, su suerte y si es gente (1) o animal (2)
        #endif`)
      .replace("#include <color_vertex>", `
        vColor = vec4(color, 1.0);
        #ifdef USE_INSTANCING_COLOR
        vColor.rgb *= mix(vec3(1.0), instanceColor, uv.x);
        #endif`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        #ifdef USE_INSTANCING
        int cual = int(aDe.x + 0.5);
        if (aDe.z > 0.5) {
          float fi = uFiesta[cual], su = aDe.y * 6.283, salta = max(0.0, sin(uT * (7.4 + aDe.y * 1.6) + su));
          if (aDe.z < 1.5) {
            transformed.y += salta * 0.05 * fi - uv.y * fi * (0.17 + 0.03 * sin(uT * 9.0 + su));
            transformed.x += sin(uT * 1.1 + su) * 0.012 * transformed.y * 4.0;
          } else transformed.y += sin(uT * 0.9 + su) * 0.012 * step(0.5, transformed.x);
        }
        #endif`)
      .replace("#include <project_vertex>", `#include <project_vertex>
        {
          vec4 sitio = vec4(transformed, 1.0); vec3 cara = objectNormal;
          #ifdef USE_INSTANCING
          sitio = instanceMatrix * sitio; cara = mat3(instanceMatrix) * cara;
          #endif
          sitio = modelMatrix * sitio; cara = normalize(mat3(modelMatrix) * cara);
          vec3 luz = vec3(0.0);
          for (int i = 0; i < 5; i++) {
            vec3 d = uFogatas[i].xyz - sitio.xyz; float q = dot(d, d) + 0.02;
            luz += vec3(1.0, 0.5, 0.17) * uFogatas[i].w * (max(dot(cara, d) / sqrt(q), 0.0) * 0.8 + 0.2) / (0.22 + q * (i == 4 ? 0.1 : 1.1));
          }
          vLumbre = vec4(luz, max(0.0, uv.y));
          #ifdef USE_INSTANCING
          vColor.rgb *= mix(0.8, 1.12, uAviva[cual]);
          #endif
        }`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uNoche; varying vec4 vLumbre;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vLumbre.rgb + (vColor.rgb * 1.5 + 0.35) * vec3(1.0, 0.56, 0.2) * vLumbre.w * (0.05 + uNoche);");
  };
  m.customProgramCacheKey = () => "campamento";
  return m;
}

/** La tela de una bandera: se mece desde el asta, con su luz; a contraluz deja pasar un poco. `uVa` guarda su compás y cuánto la ilumina su turno. */
export const TELA = { ancho: 1.86, alto: 1.26 };
export function bandera(u: Comunes, map: Texture, uVa: IUniform<Vector3>): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ map, roughness: 0.72, side: DoubleSide, envMapIntensity: 0.9, alphaTest: 0.5 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uT: u.uT, uNoche: u.uNoche, uVa });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        uniform float uT; uniform vec3 uVa; varying float vOnda;
        float onda(vec2 p) {
          float q = p.x / ${TELA.ancho.toFixed(2)}, t = uT * (1.0 + uVa.z * 0.5) + uVa.x;
          return (sin(p.x * 3.9 - t * 3.3 + p.y * 0.9) * 0.105 + sin(p.x * 7.3 - t * 5.1 - p.y * 1.6) * 0.03) * smoothstep(0.0, 0.55, q) * (0.7 + q * 0.6);
        }`)
      .replace("#include <beginnormal_vertex>", `
        float oz = onda(position.xy), ox = (onda(position.xy + vec2(0.02, 0.0)) - oz) / 0.02, oy = (onda(position.xy + vec2(0.0, 0.02)) - oz) / 0.02;
        vec3 objectNormal = normalize(vec3(-ox, -oy, 1.0));`)
      .replace("#include <begin_vertex>", `
        vec3 transformed = position + vec3(0.0, -0.1 * pow(position.x / ${TELA.ancho.toFixed(2)}, 2.0) + sin(position.x * 2.1 - uT * 2.0 + uVa.x) * 0.018 * position.x, oz);
        transformed.x -= 0.07 * position.x; vOnda = ox;`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uNoche; uniform vec3 uVa; varying float vOnda;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (mix(0.16, 0.3, uNoche) + uVa.y * mix(0.14, 0.26, uNoche)) * (1.0 + clamp(vOnda, -0.5, 0.5) * 0.7) * mix(vec3(1.0), vec3(1.0, 0.82, 0.62), uNoche);");
  };
  m.customProgramCacheKey = () => "bandera";
  return m;
}

/** Una foto de ruido que se repite sin costura (cuatro tamaños de grano), para la nube. */
export function ruido(): DataTexture {
  const L = 128, d = new Uint8Array(L * L * 4), azar = (x: number, y: number, n: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5453; return s - Math.floor(s); };
  const grano = (x: number, y: number, c: number) => {
    const fx = (x / L) * c, fy = (y / L) * c, x0 = Math.floor(fx), y0 = Math.floor(fy), u = fx - x0, v = fy - y0, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (i: number, j: number) => azar((x0 + i) % c, (y0 + j) % c, c);
    return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b;
  };
  for (let y = 0, i = 0; y < L; y++) for (let x = 0; x < L; x++, i += 4) { const g = [4, 8, 16, 32].map((c) => grano(x, y, c)); d.set([(g[0] * 0.5 + g[1] * 0.27 + g[2] * 0.15 + g[3] * 0.08) * 255, (g[1] * 0.5 + g[2] * 0.3 + g[3] * 0.2) * 255, g[2] * 255, 255], i); }
  const t = new DataTexture(d, L, L);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/** La nube de día y el fuego de noche (Números 9:15-16): copos que miran a la cámara. De noche el fuego arde por dentro. */
export const nube = (u: Comunes, uRuido: IUniform<Texture>, uNube: IUniform<Vector4>) => new ShaderMaterial({
  transparent: true, depthWrite: false, toneMapped: true,
  uniforms: { uT: u.uT, uNoche: u.uNoche, uRuido, uNube, uSol: { value: new Vector3(-0.55, 0.72, 0.42) } },
  vertexShader: /* glsl */ `
    uniform float uT; uniform vec4 uNube; attribute vec2 aCopo; varying vec2 vP; varying float vS; varying vec2 vEn;
    void main() {
      vP = uv; vS = aCopo.y;
      vec3 c = vec3(instanceMatrix[3]);
      vEn = vec2(c.x, c.y);
      c.x += sin(uT * 0.23 + vS * 20.0) * 0.06; c.y += sin(uT * 0.31 + vS * 33.0) * 0.045;
      c = c * vec3(uNube.w, 1.0, uNube.w) + uNube.xyz;
      vec4 m = modelViewMatrix * vec4(c, 1.0);
      float a = vS * 6.283 + sin(uT * 0.05 + vS * 9.0) * 0.25, t = aCopo.x * (1.0 + 0.04 * sin(uT * 0.4 + vS * 50.0));
      m.xy += position.xy * t * vec2(1.16, 0.94);
      vP = mat2(cos(a), -sin(a), sin(a), cos(a)) * (uv - 0.5) + 0.5;
      gl_Position = projectionMatrix * m;
    }`,
  fragmentShader: /* glsl */ `
    uniform float uT, uNoche; uniform sampler2D uRuido; uniform vec3 uSol; varying vec2 vP; varying float vS; varying vec2 vEn;
    #include <common>
    void main() {
      vec2 p = (vP - 0.5) * 2.0; float r = length(p);
      if (r > 1.0) discard;
      float g = vS * 6.283 + sin(uT * 0.05 + vS * 9.0) * 0.25;
      vec2 q = vP * 0.42 + vec2(vS * 7.0, vS * 3.0), corre = vec2(0.006, -0.011) * uT;
      float n = texture2D(uRuido, q + corre).r, n2 = texture2D(uRuido, q * 2.3 - corre * 1.7).g;
      float lleno = 1.0 - r + (n - 0.5) * 1.15 + (n2 - 0.5) * 0.5, a = smoothstep(0.1, 0.5, lleno) * (1.0 - smoothstep(3.6, 6.4, vEn.y));
      // el bulto: una bola con el relieve del ruido, puesta otra vez derecha para que el sol le dé a todas por igual
      float e = 0.02;
      vec2 cuesta = vec2(texture2D(uRuido, q + corre + vec2(e, 0.0)).r - n, texture2D(uRuido, q + corre + vec2(0.0, e)).r - n) * 9.0;
      vec2 lado = mat2(cos(g), sin(g), -sin(g), cos(g)) * (p * 0.9 - cuesta);
      vec3 N = normalize(vec3(lado, 0.75));
      float luz = dot(N, normalize(uSol)) * 0.5 + 0.5, alto = clamp((vEn.y - 1.0) / 4.0, 0.0, 1.0);
      vec3 dia = mix(vec3(0.42, 0.47, 0.6), vec3(1.0, 0.96, 0.88) * 1.16, smoothstep(0.22, 0.82, luz));
      // de noche: humo azul por fuera y fuego por dentro, que sube
      float sube = texture2D(uRuido, vec2(vEn.x * 0.2 + vP.x * 0.5 + vS, vP.y * 0.5 + vEn.y * 0.25 - uT * 0.16)).r;
      float medio = vEn.x + (vP.x - 0.5) * 1.1, dentro = exp(-medio * medio * 1.5) * (1.0 - alto * 0.3), arde = clamp(dentro * (0.5 + lleno * 0.7) + (sube - 0.5) * 1.0, 0.0, 1.3);
      vec3 humo = mix(vec3(0.07, 0.06, 0.12), vec3(0.5, 0.17, 0.06), clamp(dentro * 1.2, 0.0, 1.0));
      vec3 fuego = mix(humo, vec3(1.0, 0.28, 0.04), smoothstep(0.2, 0.55, arde));
      fuego = mix(fuego, vec3(1.0, 0.66, 0.18) * 1.5, smoothstep(0.5, 0.82, arde));
      fuego = mix(fuego, vec3(1.0, 0.92, 0.66) * 1.9, smoothstep(0.82, 1.15, arde));
      gl_FragColor = vec4(mix(dia, fuego, uNoche), a * mix(0.94, 0.32 + 0.6 * smoothstep(0.1, 0.6, arde), uNoche));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});

/** El ruedo de luz de quien tiene el turno: claro por dentro y con su orilla marcada. */
export function ruedo(): CanvasTexture {
  const c = document.createElement("canvas"), x = c.getContext("2d")!, g = x.createRadialGradient(128, 128, 0, 128, 128, 127);
  c.width = c.height = 256;
  for (const [k, a] of [[0, 0.5], [0.5, 0.34], [0.8, 0.2], [0.87, 0.3], [0.91, 1], [0.94, 0.3], [1, 0]]) g.addColorStop(k, `rgba(255,255,255,${a})`);
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Las llamas de las fogatas: hojas que miran a la cámara. `aLlama`: su tamaño, su suerte y en qué campamento están (4: el altar). */
export const llamas = (u: Comunes) => new ShaderMaterial({
  transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uT: u.uT, uNoche: u.uNoche },
  vertexShader: /* glsl */ `
    attribute vec2 aLlama; varying vec2 vP; varying float vS;
    void main() { vP = uv; vS = aLlama.y; float k = length(vec3(instanceMatrix[1])); vec4 m = modelViewMatrix * vec4(vec3(instanceMatrix[3]), 1.0); m.xy += position.xy * aLlama.x * k; m.z += 0.06; gl_Position = projectionMatrix * m; }`,
  fragmentShader: /* glsl */ `
    uniform float uT, uNoche; varying vec2 vP; varying float vS;
    void main() {
      float y = vP.y, t = uT * 1.1 + vS * 17.0, x = (vP.x - 0.5) * 2.0 + sin(y * 5.0 - t * 6.1) * 0.15 * y + sin(y * 9.0 - t * 9.7) * 0.08 * y;
      float w = 0.8 * pow(y + 0.015, 0.4) * pow(max(0.0, 1.0 - y), 0.8) * (0.93 + 0.07 * sin(t * 11.0)), d = abs(x) / max(w, 0.001), c = smoothstep(1.0, 0.35, d) * smoothstep(0.0, 0.05, y);
      vec3 col = mix(vec3(1.0, 0.3, 0.04), vec3(1.0, 0.86, 0.5), smoothstep(0.95, 0.15, d) * smoothstep(1.0, 0.12, y));
      gl_FragColor = vec4(col * 1.5 * c * mix(0.78, 1.0, uNoche), 1.0);
    }`,
});

/** El paisaje del fondo: la pintura, con su horizonte donde termina el desierto de la maqueta. De noche se oscurece y salen las estrellas. */
export const paisaje = (u: Comunes) => new ShaderMaterial({
  depthTest: false, depthWrite: false, uniforms: { uNoche: u.uNoche, uFoto: { value: null as Texture | null }, uHay: { value: 0 }, /** Dónde queda el horizonte en la pantalla y en la foto, y cuántas fotos caben a lo ancho y a lo alto. */ uVa: { value: new Vector4(0.8, 0.6, 1, 1) } },
  vertexShader: "varying vec2 vP; void main() { vP = uv; gl_Position = vec4(position.xy * 2.0, 1.0, 1.0); }",
  fragmentShader: /* glsl */ `
    uniform float uNoche, uHay; uniform sampler2D uFoto; uniform vec4 uVa; varying vec2 vP;
    #include <common>
    float azar(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main() {
      float h = vP.y - uVa.x;
      vec3 propio = h > 0.0 ? mix(vec3(0.94, 0.82, 0.66), vec3(0.5, 0.68, 0.85), smoothstep(0.0, 0.4, h)) : vec3(0.72, 0.53, 0.34);
      vec3 foto = texture2D(uFoto, vec2(0.5 + (vP.x - 0.5) * uVa.z, clamp(uVa.y + h * uVa.w, 0.002, 0.998))).rgb;
      vec3 dia = mix(propio, foto, uHay);
      float gris = dot(dia, vec3(0.3, 0.55, 0.15));
      vec3 noche = mix(vec3(gris) * vec3(0.16, 0.21, 0.42), dia * vec3(0.1, 0.12, 0.24), 0.4);
      vec2 c = floor(gl_FragCoord.xy / 2.6); float s = step(0.9978, azar(c)) * smoothstep(0.02, 0.1, h) * smoothstep(0.6, 0.78, gris) * (0.35 + 0.65 * azar(c + 7.0));
      gl_FragColor = vec4(mix(dia, noche + s * vec3(0.75, 0.82, 1.0), uNoche), 1.0);
      #include <colorspace_fragment>
    }`,
});

/** Lo pisado: la sombra suave bajo cada campamento y el atrio, y las veredas que van de cada bandera a la puerta. Gris medio: no cambia nada. */
export const LADO_MANCHA = 22;
export function pisadas(campos: { x: number; z: number }[], radio: number, atrio: { ancho: number; largo: number; giro: number; z: number }): CanvasTexture {
  const L = 1024, c = document.createElement("canvas"), x = c.getContext("2d")!, k = L / LADO_MANCHA, P = (a: number, b: number): [number, number] => [L / 2 + a * k, L / 2 + b * k];
  c.width = c.height = L;
  x.fillStyle = "#808080";
  x.fillRect(0, 0, L, L);
  const mancha = (a: number, b: number, r: number, color: string, fuerza: number) => {
    const [px, py] = P(a, b), g = x.createRadialGradient(px, py, 0, px, py, r * k);
    g.addColorStop(0, `rgba(${color},${fuerza})`);
    g.addColorStop(0.55, `rgba(${color},${fuerza * 0.6})`);
    g.addColorStop(1, `rgba(${color},0)`);
    x.fillStyle = g;
    x.fillRect(0, 0, L, L);
  };
  const s = (n: number) => { const q = Math.sin(n * 91.7) * 43758.5; return q - Math.floor(q); };
  for (let i = 0; i < 46; i++) mancha((s(i) - 0.5) * 20, (s(i + 60) - 0.5) * 20, 0.8 + s(i + 9) * 2, i % 2 ? "166,150,128" : "96,82,66", 0.16);
  const puerta: [number, number] = [Math.sin(atrio.giro) * atrio.largo * 0.56, atrio.z + Math.cos(atrio.giro) * atrio.largo * 0.56];
  x.lineCap = "round";
  for (const q of campos) {
    mancha(q.x, q.z, radio * 1.12, "84,66,48", 0.42);
    // la vereda, en muchas pasadas corridas: así queda con la orilla deshecha
    for (let i = 0; i < 26; i++) {
      const d = (s(i + q.x * 9) - 0.5) * 0.5, [ax, ay] = P(q.x + d, q.z + 0.5 + (s(i + 31) - 0.5) * 0.5), [bx, by] = P(puerta[0] + d * 0.7, puerta[1] + 0.25 + (s(i + 77) - 0.5) * 0.4), [mx, my] = P((q.x + puerta[0]) / 2 + d * 2, Math.max(q.z, puerta[1]) * 0.72 + 0.6 + d);
      x.strokeStyle = i % 3 ? "rgba(178,160,136,.055)" : "rgba(92,72,54,.07)";
      x.lineWidth = (0.1 + s(i + 5) * 0.3) * k;
      x.beginPath();
      x.moveTo(ax, ay);
      x.quadraticCurveTo(mx, my, bx, by);
      x.stroke();
    }
  }
  const [cx, cy] = P(0, atrio.z);
  x.save();
  x.translate(cx, cy);
  x.rotate(-atrio.giro);
  x.shadowColor = "rgba(58,40,26,.75)";
  x.shadowBlur = 26;
  x.fillStyle = "rgba(150,134,112,1)";
  x.fillRect((-atrio.ancho / 2) * k, (-atrio.largo / 2) * k, atrio.ancho * k, atrio.largo * k);
  x.restore();
  const t = new CanvasTexture(c);
  t.anisotropy = 4;
  t.flipY = false; // z crece hacia abajo, como en el dibujo
  return t;
}
/** El suelo del desierto: la foto de arena con lo pisado encima; a lo lejos se deshace para que siga la pintura. */
export function arena(map: Texture, uPisado: IUniform<Texture | null>): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ map, bumpMap: map, bumpScale: 1.1, roughness: 0.97, envMapIntensity: 0.7, transparent: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.uPisado = uPisado;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vDonde;").replace("#include <project_vertex>", "#include <project_vertex>\nvDonde = transformed.xz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vDonde; uniform sampler2D uPisado;").replace("#include <map_fragment>", `#include <map_fragment>
      // una segunda pasada girada y más grande quita la repetición de la foto
      diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(map, mat2(0.8, 0.6, -0.6, 0.8) * vMapUv * 0.31).rgb * diffuse, 0.45);
      // la foto es muy amarilla: se le baja el color hacia el de la tierra del Sinaí
      diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(0.35, 0.55, 0.1)) * vec3(1.2, 0.97, 0.74), 0.55);
      diffuseColor.rgb *= texture2D(uPisado, clamp(vDonde / ${LADO_MANCHA.toFixed(1)} + 0.5, 0.0, 1.0)).rgb * 1.992;
      diffuseColor.a = smoothstep(-21.0, -12.0, vDonde.y + sin(vDonde.x * 0.7) * 0.6);`);
  };
  m.customProgramCacheKey = () => "arena";
  return m;
}

/** La tela bordada de una tribu: su color, la trama, la orla de oro y su emblema en el centro. */
export function bordado(color: string, emblema: CanvasImageSource | null, icono: string): CanvasTexture {
  const W = 768, H = 520, c = document.createElement("canvas"), x = c.getContext("2d")!;
  c.width = W;
  c.height = H;
  // la punta de la tela termina en dos picos
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(W, 0);
  x.lineTo(W - 78, H / 2);
  x.lineTo(W, H);
  x.lineTo(0, H);
  x.closePath();
  x.save();
  x.clip();
  x.fillStyle = color;
  x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "rgba(255,240,210,.2)");
  g.addColorStop(0.5, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(20,8,4,.26)");
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  for (let i = 0; i < H; i += 4) (x.fillStyle = i % 8 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.05)"), x.fillRect(0, i, W, 2);
  for (let i = 0; i < W; i += 5) (x.fillStyle = "rgba(0,0,0,.03)"), x.fillRect(i, 0, 2, H);
  // la orla
  const borde = (d: number, ancho: number, tinta: string, raya: number[] = []) => {
    x.strokeStyle = tinta;
    x.lineWidth = ancho;
    x.setLineDash(raya);
    x.beginPath();
    x.moveTo(d, d);
    x.lineTo(W - d * 1.9, d);
    x.lineTo(W - 78 - d * 0.85, H / 2);
    x.lineTo(W - d * 1.9, H - d);
    x.lineTo(d, H - d);
    x.closePath();
    x.stroke();
  };
  borde(20, 26, "rgba(40,18,8,.35)");
  borde(18, 20, "#e0a83c");
  borde(18, 7, "#fff0b8", [3, 11]);
  borde(38, 4, "#f2cf78");
  // el óvalo claro donde va el emblema
  const cx = W * 0.445, cy = H / 2, r = H * 0.335;
  const o = x.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.25);
  o.addColorStop(0, "rgba(255,246,220,.34)");
  o.addColorStop(1, "rgba(255,246,220,0)");
  x.fillStyle = o;
  x.fillRect(0, 0, W, H);
  x.shadowColor = "rgba(20,8,0,.55)";
  x.shadowBlur = 16;
  x.shadowOffsetY = 7;
  if (emblema) x.drawImage(emblema, cx - r * 1.16, cy - r * 1.16, r * 2.32, r * 2.32);
  else {
    x.font = `${r * 1.5}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(icono, cx, cy + r * 0.08);
  }
  x.restore();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
