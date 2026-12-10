// La cara viva del personaje (docs/academia-personaje-comparativa.md, v2): los ojos parpadean, miran a quien los ve y
// toman el color que eligió el alumno; las cejas se levantan al celebrar. Todo en la tarjeta de video, sobre las texturas
// de Quaternius que ya están (sin modelos nuevos).
// - La textura del ojo es un solo ojo de 256 px: el iris en el centro (radio ≈ 0,108) y la esclera alrededor. El párpado
//   de la cabeza tapa lo de afuera; aquí se pinta encima el párpado que baja (del color de su piel) y la sombra que deja.
import * as THREE from "three";

/** Lo que se mueve en la cara (cada figura tiene lo suyo; el sombreador lee estos mismos objetos). */
export type EstadoCara = {
  parpado: { value: number };
  mirada: { value: THREE.Vector2 };
  cejas: { value: number };
};

export const nuevoEstadoCara = (): EstadoCara => ({ parpado: { value: 0 }, mirada: { value: new THREE.Vector2() }, cejas: { value: 0 } });

const CENTRO = "vec2(0.491, 0.487)";
const RADIO_IRIS = "0.108";

/** Los ojos: esclera clara, iris de su color, la mirada que se mueve y el párpado que baja. */
export function hacerOjos(m: THREE.MeshStandardMaterial, cara: EstadoCara, piel: THREE.Color, iris: THREE.Color | null) {
  const colorPiel = { value: piel.clone() };
  const colorIris = { value: (iris ?? new THREE.Color(0, 0, 0)).clone() };
  const conIris = { value: iris ? 1 : 0 };
  m.onBeforeCompile = (s) => {
    s.uniforms.uParpado = cara.parpado;
    s.uniforms.uMirada = cara.mirada;
    s.uniforms.uPielOjo = colorPiel;
    s.uniforms.uIris = colorIris;
    s.uniforms.uConIris = conIris;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vLadoOjo;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLadoOjo = position.x < 0.0 ? -1.0 : 1.0;");
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uParpado;
uniform vec2 uMirada;
uniform vec3 uPielOjo;
uniform vec3 uIris;
uniform float uConIris;
varying float vLadoOjo;`,
      )
      .replace(
        "#include <map_fragment>",
        `#ifdef USE_MAP
{
  vec2 uv = vMapUv;
  vec2 c = ${CENTRO};
  float R = ${RADIO_IRIS};
  vec2 g = vec2(uMirada.x * vLadoOjo, uMirada.y);
  float d0 = length(uv - c);
  float d1 = length(uv - c - g);
  vec4 t;
  if (d1 < R) {
    t = texture2D(map, uv - g);
    if (uConIris > 0.5) {
      float l = dot(t.rgb, vec3(0.2126, 0.7152, 0.0722));
      vec3 tenido = uIris * clamp(l / 0.075, 0.0, 2.2);
      tenido *= mix(1.0, 0.5, smoothstep(0.72, 1.0, d1 / R));
      t.rgb = mix(tenido, t.rgb, smoothstep(0.3, 0.55, l));
    } else {
      t.rgb *= mix(1.0, 0.6, smoothstep(0.75, 1.0, d1 / R));
    }
  } else {
    // donde estaba el iris queda esclera (la del anillo de afuera, en la misma dirección)
    vec2 dir = d0 > 1e-4 ? (uv - c) / d0 : vec2(1.0, 0.0);
    t = d0 < R + 0.02 ? texture2D(map, c + dir * (R + 0.035)) : texture2D(map, uv);
    // la esclera más clara y menos rosada (se veía gris)
    t.rgb = mix(t.rgb, vec3(0.80, 0.76, 0.72), 0.55);
  }
  // el párpado de arriba: su sombra sobre el ojo y, al parpadear, el párpado mismo con sus pestañas
  float dx = uv.x - c.x;
  float linea = mix(0.2, 0.8, uParpado) + 0.5 * dx * dx;
  float sombra = 1.0 - 0.38 * (1.0 - smoothstep(linea, linea + 0.16, uv.y));
  t.rgb *= sombra;
  if (uv.y < linea) {
    t.rgb = uPielOjo * 0.8;
    t.rgb = mix(t.rgb, vec3(0.025, 0.02, 0.018), smoothstep(linea - 0.05, linea - 0.005, uv.y) * step(0.02, uParpado));
  }
  diffuseColor *= t;
}
#endif`,
      );
  };
  m.customProgramCacheKey = () => "ojos-vivos";
}

/** Las cejas: se levantan un poco (al celebrar o al sorprenderse). */
export function hacerCejas(m: THREE.MeshStandardMaterial, cara: EstadoCara) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uCejas = cara.cejas;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uCejas;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.y += uCejas;");
  };
  m.customProgramCacheKey = () => "cejas-vivas";
}

// ---------------------------------------------------------------- el reloj de la cara

/** Cuándo parpadea y adónde mira (en la textura), con pequeños saltos de la mirada como los de verdad. */
export class RelojCara {
  private hasta = 1.5 + Math.random() * 2.5;
  private enParpadeo = -1;
  private doble = false;
  private salto = new THREE.Vector2();
  private proximoSalto = 0.8;
  private cejasMeta = 0;
  private cejasHasta = 0;
  /** Cuánto quedan cerrados los ojos aunque no parpadee (al orar o al alabar). */
  cierre = 0;

  constructor(private cara: EstadoCara) {}

  /** Levanta las cejas un rato (al celebrar). */
  sorprender(seg = 1.2) {
    this.cejasMeta = 1;
    this.cejasHasta = seg;
  }

  /** `mirada`: hacia dónde está quien mira, ya en la textura (x, y). `t`: el paso de tiempo. */
  actualizar(dt: number, mirada: THREE.Vector2, alzaCejas: number) {
    // parpadeo: cierra en 60 ms, queda 30 ms y abre en 80 ms; a veces dos seguidos
    this.hasta -= dt;
    if (this.enParpadeo < 0 && this.hasta <= 0) {
      this.enParpadeo = 0;
      this.doble = Math.random() < 0.18;
    }
    let p = 0;
    if (this.enParpadeo >= 0) {
      this.enParpadeo += dt;
      const t = this.enParpadeo;
      p = t < 0.06 ? t / 0.06 : t < 0.09 ? 1 : Math.max(0, 1 - (t - 0.09) / 0.08);
      if (t > 0.17) {
        if (this.doble) {
          this.doble = false;
          this.enParpadeo = 0;
        } else {
          this.enParpadeo = -1;
          this.hasta = 2.2 + Math.random() * 4.2;
        }
      }
    }
    this.cara.parpado.value = Math.max(p, this.cierre);
    // la mirada con sus saltitos
    this.proximoSalto -= dt;
    if (this.proximoSalto <= 0) {
      this.salto.set((Math.random() - 0.5) * 0.018, (Math.random() - 0.5) * 0.012);
      this.proximoSalto = 0.7 + Math.random() * 2.2;
    }
    const meta = mirada.clone().add(this.salto);
    this.cara.mirada.value.lerp(meta, Math.min(1, dt * 18));
    // las cejas
    if (this.cejasHasta > 0) {
      this.cejasHasta -= dt;
      if (this.cejasHasta <= 0) this.cejasMeta = 0;
    }
    const metaCejas = Math.max(this.cejasMeta, 0) * alzaCejas;
    this.cara.cejas.value += (metaCejas - this.cara.cejas.value) * Math.min(1, dt * 10);
  }

  /** Quieta y mirando (para las fotos). */
  posar(mirada: THREE.Vector2) {
    this.cara.parpado.value = this.cierre;
    this.cara.mirada.value.copy(mirada);
    this.cara.cejas.value = 0;
  }
}
