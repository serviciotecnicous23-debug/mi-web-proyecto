/**
 * Con qué se pinta la maqueta de «Restaurador de calzadas»: casi todo usa el mismo material, pintado por puntos (calzadas-piezas.ts
 * dice qué lleva cada punto), y aquí se le da vida a todo a la vez: el grano, el viento, las nubes que pasan, lo mojado, las ventanas
 * que de noche alumbran y el tinte de cada lugar.
 */
import { CanvasTexture, Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshStandardMaterial, NearestFilter, RepeatWrapping, SRGBColorSpace, Vector3 } from "three";
import { azarConSemilla } from "@shared/mesa";
import { FILA } from "@shared/mesa/calzadas-mapa";
import { mezcla } from "./escena";
import { hexagono } from "./calzadas-piezas";

/** Cuántas veces más grande que en lugares se ve el mapa en la mesa. */
export const A = 1.6;
const RAD = Math.PI / 180;

/** El grano de la piedra y de la tierra: rojo, fino; verde, en manchas. Se repite sin costura. */
function grano(): DataTexture {
  const L = 128, d = new Uint8Array(L * L * 4), az = azarConSemilla(77);
  const malla = (n: number) => {
    const g = Float32Array.from({ length: n * n }, () => az()), e = (k: number, l: number) => g[((l + n) % n) * n + ((k + n) % n)];
    return (x: number, y: number) => {
      const u = (x / L) * n, v = (y / L) * n, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b);
      return mezcla(mezcla(e(i, j), e(i + 1, j), p), mezcla(e(i, j + 1), e(i + 1, j + 1), p), q);
    };
  };
  const a = malla(64), b = malla(32), c = malla(6), e = malla(13);
  for (let y = 0, i = 0; y < L; y++) for (let x = 0; x < L; x++, i += 4) d.set([255 * (a(x, y) * 0.62 + b(x, y) * 0.38), 255 * (c(x, y) * 0.64 + e(x, y) * 0.36), 0, 255], i);
  const t = new DataTexture(d, L, L);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
/** La cara de una losa cubierta: labrada con un marco y una pregunta. Una foto para el color y otra para el relieve. */
export function labrada(): [color: CanvasTexture, relieve: CanvasTexture] {
  const L = 512;
  const haz = (relieve: boolean) => {
    const c = document.createElement("canvas"), g = c.getContext("2d")!, az = azarConSemilla(12);
    c.width = c.height = L;
    g.fillStyle = relieve ? "#b4b4b4" : "#938b7f";
    g.fillRect(0, 0, L, L);
    for (let i = 0; i < 900; i++) {
      const r = 2 + az() * 16, k = az();
      g.fillStyle = relieve ? `rgba(${k > 0.5 ? "255,255,255" : "60,60,60"},.05)` : `rgba(${k > 0.5 ? "255,244,224" : "58,48,36"},.075)`;
      g.beginPath();
      g.ellipse(az() * L, az() * L, r, r * (0.4 + az() * 0.6), az() * 3, 0, 7);
      g.fill();
    }
    // un surco: en el relieve, hondo; en el color, con su orilla de luz y su sombra
    const surco = (ancho: number, traza: () => void) => {
      g.lineJoin = g.lineCap = "round";
      for (const [dx, dy, w, t] of (relieve ? [[0, 0, 1.5, "#9a9a9a"], [0, 0, 1.1, "#6a6a6a"], [0, 0, 0.7, "#262626"]] : [[3.5, 4, 1, "rgba(240,232,214,.8)"], [-2.5, -3, 1, "rgba(44,36,26,.85)"], [0, 0, 0.94, "#675d4e"]]) as [number, number, number, string][]) {
        g.save();
        g.translate(dx, dy);
        g.lineWidth = ancho * w;
        g.strokeStyle = t;
        traza();
        g.stroke();
        g.restore();
      }
    };
    surco(9, () => {
      g.beginPath();
      hexagono(1).forEach(([x, z], i) => g[i ? "lineTo" : "moveTo"](L / 2 + x * 212, L / 2 + z * 212));
      g.closePath();
    });
    for (let i = 0; i < 6; i++) {
      const a = (i + 0.5) * 60 * RAD, x = Math.sin(a), z = Math.cos(a), p = (d: number, l: number): [number, number] => [L / 2 + x * d - z * l, L / 2 + z * d + x * l];
      surco(7, () => (g.beginPath(), g.moveTo(...p(150, 34)), g.lineTo(...p(166, 0)), g.lineTo(...p(150, -34))));
    }
    surco(31, () => {
      g.beginPath();
      g.moveTo(205, 218);
      g.bezierCurveTo(205, 142, 309, 142, 309, 216);
      g.bezierCurveTo(309, 264, 256, 264, 256, 310);
      g.moveTo(256, 358);
      g.lineTo(256, 359);
    });
    const t = new CanvasTexture(c);
    if (!relieve) t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return [haz(false), haz(true)];
}

/** Lo que cambia de un material a otro: las piedras que caen una por una, las alas, y el sello de cada familia. */
type Modo = "cae" | "vuela" | "sello";
export class Tintas {
  /** Lo que comparten todos: el tiempo, la losa elegida (dónde está y cuánto sube), la noche, la lluvia, las nubes, la nube de la cosecha (dónde y cuánta sombra da) y el tinte de cada lugar. */
  readonly u = { uT: { value: 0 }, uReloj: { value: 9 }, uSube: { value: new Vector3() }, uNoche: { value: 0 }, uMoja: { value: 0 }, uNubes: { value: 0.3 }, uNube: { value: new Vector3(0, 0, 0) }, uGrano: { value: grano() }, uTinte: { value: null as unknown as DataTexture } };
  private tinte = new Uint8Array(32 * 16 * 4);
  private propios: { dispose(): void }[] = [];
  constructor() {
    const t = (this.u.uTinte.value = this.guarda(new DataTexture(this.tinte, 32, 16)));
    t.minFilter = t.magFilter = NearestFilter;
    t.colorSpace = SRGBColorSpace;
    this.guarda(this.u.uGrano.value);
  }
  /** Lo que hay que soltar al salir. */
  guarda<T extends { dispose(): void }>(x: T): T {
    this.propios.push(x);
    return x;
  }
  suelta() {
    this.propios.forEach((x) => x.dispose());
  }
  /** Tiñe los lugares que están en (x, z): `de` dice el color y cuánto (de 0 a 1), o nada. */
  tine(x: number[], z: number[], de: (h: number) => [Color, number] | null) {
    this.tinte.fill(0);
    x.forEach((px, h) => {
      const t = de(h);
      if (!t) return;
      const c = t[0].getRGB({ r: 0, g: 0, b: 0 }, SRGBColorSpace);
      this.tinte.set([c.r * 255, c.g * 255, c.b * 255, t[1] * 255], (Math.floor(px + 16) + (Math.round(z[h] / FILA) + 8) * 32) * 4);
    });
    this.u.uTinte.value.needsUpdate = true;
  }
  material(m: MeshStandardMaterial, modo?: Modo): MeshStandardMaterial {
    const foto = !!m.map;
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader
        .replace("#include <common>", `#include <common>
          uniform float uT, uReloj; uniform vec3 uSube; uniform sampler2D uTinte; varying vec3 vDonde; varying float vAlto, vDe; varying vec4 vTinte;
          ${modo === "cae" ? "attribute float nace;" : modo === "sello" ? "attribute float familia;" : ""}
          // en qué losa cae un punto del mapa
          vec4 tinteDe(vec2 p) {
            float r = p.y / ${FILA.toFixed(6)}, q = p.x - r * 0.5;
            vec3 c = vec3(q, r, -q - r), n = floor(c + 0.5), d = abs(n - c);
            if (d.x > d.y && d.x > d.z) n.x = -n.y - n.z; else if (d.y > d.z) n.y = -n.x - n.z;
            return texelFetch(uTinte, ivec2(int(floor(n.x + n.y * 0.5 + 16.0)), int(n.y) + 8), 0);
          }`)
        .replace("#include <uv_vertex>", `#include <uv_vertex>
          ${modo === "sello" ? "vMapUv.x = (vMapUv.x + familia) * 0.25;" : ""}`)
        .replace("#include <color_vertex>", `#include <color_vertex>
          #if defined( USE_COLOR ) && defined( USE_INSTANCING_COLOR )
            if (uv.x > 2.5) vColor.rgb = color;
          #endif`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          #ifdef USE_INSTANCING
            mat3 gira = mat3(instanceMatrix); vec3 aqui = instanceMatrix[3].xyz;
          #else
            mat3 gira = mat3(1.0); vec3 aqui = transformed + modelMatrix[3].xyz / ${A.toFixed(2)};
          #endif
          vDe = ${foto ? "0.0" : "uv.x"};
          ${foto ? "" : modo === "vuela" ? "transformed.y += sin(uT * 15.0 + aqui.x * 9.0 + aqui.z * 7.0) * uv.y * 0.034;" : `if (uv.y > 0.0) {
            float f = uT * 1.3 - aqui.x * 1.9 - aqui.z * 0.8, racha = 0.5 + 0.5 * sin(f) * sin(f * 0.37 + 1.0);
            vec3 w = vec3(0.9, 0.0, 0.3) * (racha * 0.8 + 0.28 * sin(uT * 4.3 + aqui.x * 23.0 + aqui.z * 17.0));
            transformed += (w * gira) * uv.y * 0.022 / max(dot(gira[0], gira[0]), 0.0001);
          }`}
          ${modo === "cae" ? "if (nace >= 0.0) { float k = clamp((uReloj - nace) / 0.24, 0.0, 1.0); transformed.y += k <= 0.0 ? -0.7 : (1.0 - k * k) * 0.34; } vec2 dl = abs(aqui.xz - uSube.xy); if (max(dl.x, dl.x * 0.5 + dl.y * 0.866) < 0.5) transformed.y += uSube.z;" : ""}
          vTinte = tinteDe(aqui.xz);`)
        .replace("#include <project_vertex>", `#include <project_vertex>
          vec4 enMapa = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            enMapa = instanceMatrix * enMapa;
          #endif
          vDonde = (modelMatrix * enMapa).xyz / ${A.toFixed(2)};
          vAlto = (vec4(transformedNormal, 0.0) * viewMatrix).y;`);
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>
          uniform float uT, uNoche, uMoja, uNubes; uniform vec3 uNube; uniform sampler2D uGrano; varying vec3 vDonde; varying float vAlto, vDe; varying vec4 vTinte;`)
        .replace("#include <color_fragment>", `#include <color_fragment>
          vec2 pg = abs(vAlto) > 0.55 ? vDonde.xz : vec2(vDonde.x + vDonde.z * 0.7, vDonde.y * 1.4);
          diffuseColor.rgb *= 0.72 + 0.28 * texture2D(uGrano, pg * 0.9).g + 0.28 * texture2D(uGrano, pg * 3.1).r;
          // las nubes que pasan dejan su sombra, y la de la cosecha, más
          float nube = smoothstep(0.42, 0.66, texture2D(uGrano, vDonde.xz * 0.055 + uT * vec2(0.0045, 0.0016)).g);
          diffuseColor.rgb *= (1.0 - nube * uNubes * 0.62) * (1.0 - uNube.z * (1.0 - smoothstep(0.7, 2.0, length((vDonde.xz - uNube.xy) * vec2(0.8, 1.15))))) * (1.0 - uMoja * 0.14);`)
        .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
          roughnessFactor = abs(vDe - 1.0) < 0.5 ? 0.34 : mix(roughnessFactor, 0.36, uMoja * smoothstep(0.3, 0.9, vAlto));`)
        .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>
          if (abs(vDe - 1.0) < 0.5) metalnessFactor = 0.55;`)
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
          if (abs(vDe - 2.0) < 0.5) totalEmissiveRadiance += vec3(1.0, 0.56, 0.17) * uNoche * 2.4;
          if (abs(vDe - 1.0) < 0.5) totalEmissiveRadiance += diffuseColor.rgb * 0.26;`)
        .replace("#include <opaque_fragment>", `outgoingLight = max(vec3(0.0), mix(vec3(dot(outgoingLight, vec3(0.3, 0.59, 0.11))), outgoingLight, 1.16));
          outgoingLight = mix(outgoingLight, vTinte.rgb * (0.35 + 0.65 * smoothstep(0.0, 0.7, dot(outgoingLight, vec3(0.4)))), vTinte.a);
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => `calzadas-${modo}-${foto}`;
    return this.guarda(m);
  }
}
