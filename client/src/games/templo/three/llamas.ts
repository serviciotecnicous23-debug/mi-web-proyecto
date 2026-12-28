/**
 * Las llamas del juego: lenguas de fuego que suben, se doblan y se afilan, las brasas debajo y el resplandor alrededor.
 * Todas las de un mundo se dibujan de una sola vez (una malla con copias). La forma sale de un ruido que se calcula al
 * abrir (`texturaRuido`), el mismo que da cuerpo al humo (fx.ts).
 *
 * Uso, cada cuadro: `llamas.pon(...)` por cada una y al final `llamas.listo()`. Las que no se mueven (las antorchas de la
 * ciudad) se ponen una sola vez y se prenden o se apagan con `nivel(0..1)`. Las de lo que se arma con GeoBuilder (la lámpara de
 * una casa, un horno, un brasero) se apuntan con `lumbre(...)` y salen con lo suyo en `mallaDeLuz`.
 */
import * as THREE from "three";
import type { GeoBuilder } from "./builder";
import type { Fuego } from "./luces";
import { compartido } from "./dibujantes";

const LADO = 128;
let ruido: THREE.DataTexture | null = null;

/** Un ruido que se repite sin costuras: dos capas suaves (r y g) y una de grietas (b). */
export function texturaRuido(): THREE.DataTexture {
  if (ruido) return ruido;
  const datos = new Uint8Array(LADO * LADO * 4).fill(255);
  let semilla = 7919;
  const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
  const suave = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  for (let capa = 0; capa < 3; capa++) {
    const v = new Float32Array(LADO * LADO);
    for (let oct = 0; oct < 4; oct++) {
      const f = 4 << oct, amp = 0.55 ** oct;
      const gx = new Float32Array(f * f), gy = new Float32Array(f * f);
      for (let i = 0; i < f * f; i++) {
        const a = azar() * Math.PI * 2;
        gx[i] = Math.cos(a);
        gy[i] = Math.sin(a);
      }
      for (let j = 0; j < LADO; j++) {
        const y = (j / LADO) * f, y0 = Math.floor(y), dy = y - y0, w = suave(dy), f0 = y0 * f, f1 = ((y0 + 1) % f) * f;
        for (let i = 0; i < LADO; i++) {
          const x = (i / LADO) * f, x0 = Math.floor(x), dx = x - x0, u = suave(dx), x1 = (x0 + 1) % f;
          const a = gx[f0 + x0] * dx + gy[f0 + x0] * dy, b = gx[f0 + x1] * (dx - 1) + gy[f0 + x1] * dy;
          const c = gx[f1 + x0] * dx + gy[f1 + x0] * (dy - 1), d = gx[f1 + x1] * (dx - 1) + gy[f1 + x1] * (dy - 1);
          const n = (a + (b - a) * u) * (1 - w) + (c + (d - c) * u) * w;
          v[j * LADO + i] += amp * (capa === 2 ? Math.abs(n) : n);
        }
      }
    }
    // de lo más oscuro a lo más claro, toda la escala
    let min = Infinity, max = -Infinity;
    for (const n of v) {
      if (n < min) min = n;
      if (n > max) max = n;
    }
    for (let i = 0; i < v.length; i++) datos[i * 4 + capa] = Math.round(((v[i] - min) / (max - min)) * 255);
  }
  ruido = new THREE.DataTexture(datos, LADO, LADO, THREE.RGBAFormat);
  ruido.wrapS = ruido.wrapT = THREE.RepeatWrapping;
  ruido.magFilter = THREE.LinearFilter;
  ruido.minFilter = THREE.LinearMipmapLinearFilter;
  ruido.generateMipmaps = true;
  ruido.needsUpdate = true;
  return compartido(ruido);
}

/** Un fuego fijo del escenario: dónde pone el pie la llama y su tamaño (menos de 1.2, una lámpara; más de 1.7, un brasero). */
export type Lumbre = { x: number; y: number; z: number; tam: number };

/** Qué se pone: una llamita quieta (una lámpara), una lengua viva (una hoguera), las brasas acostadas o el resplandor. */
export const QUIETA = 0, VIVA = 1, BRASAS = 2, RESPLANDOR = 3;

const VERT = `
attribute vec4 aSitio;
attribute vec4 aForma;
uniform float uNivel;
varying vec2 vP;
varying vec4 vDatos;
void main() {
  float tipo = aForma.w, fuerza = aSitio.w * uNivel;
  vec4 centro = modelMatrix * vec4(aSitio.xyz, 1.0);
  vec3 lado = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 arriba = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vP = position.xy;
  vec2 q = vP;
  if (tipo > 2.5) {
    // el resplandor: siempre de frente
  } else if (tipo > 1.5) {
    // las brasas: acostadas
    lado = vec3(1.0, 0.0, 0.0);
    arriba = vec3(0.0, 0.0, -1.0);
  } else {
    // la lengua: de pie, dando la cara; vista desde arriba se inclina un poco hacia quien mira, para que no se vea chata
    vP.y = position.y * 0.5 + 0.5;
    q = vec2(position.x, vP.y);
    lado = normalize(vec3(lado.x, 0.0, lado.z));
    arriba = normalize(vec3(0.0, 1.0, 0.0) + arriba * 0.55);
  }
  vDatos = vec4(aForma.z, tipo, fuerza, aForma.y);
  vec3 p = centro.xyz + (lado * q.x * aForma.x + arriba * q.y * aForma.y) * step(0.004, fuerza);
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  if (tipo > 2.5) {
    // el resplandor cuenta como si estuviera más cerca: si no, el piso lo corta en línea recta
    vec4 cerca = projectionMatrix * vec4(mv.xy, mv.z + min(aForma.x, -mv.z * 0.5), 1.0);
    gl_Position.z = cerca.z / cerca.w * gl_Position.w;
  }
}`;

const FRAG = `
uniform sampler2D uRuido;
uniform float uT;
uniform float uVacio;
varying vec2 vP;
varying vec4 vDatos;

// del rojo del borde al casi blanco del corazón
vec3 ardor(float k) {
  vec3 c = mix(vec3(0.3, 0.018, 0.003), vec3(1.05, 0.19, 0.014), smoothstep(0.0, 0.34, k));
  c = mix(c, vec3(1.75, 0.66, 0.075), smoothstep(0.3, 0.68, k));
  return mix(c, vec3(2.9, 1.95, 0.7), smoothstep(0.66, 1.0, k));
}

void main() {
  float fase = vDatos.x, tipo = vDatos.y, fuerza = vDatos.z;
  vec4 sale;
  if (tipo > 2.5) {
    float a = pow(max(0.0, 1.0 - length(vP)), 2.7);
    a *= 0.9 + 0.1 * sin(uT * 11.0 + fase * 5.0) * sin(uT * 6.3 + fase);
    sale = vec4(vec3(1.0, 0.36, 0.09) * a * 0.42, 0.0);
  } else if (tipo > 1.5) {
    float r = length(vP);
    float borde = texture2D(uRuido, vP * 0.35 + fase).r;
    float dentro = (1.0 - smoothstep(0.5, 0.95, r + (borde - 0.5) * 0.5)) * (1.0 - smoothstep(0.8, 1.0, r));
    float grieta = 1.0 - texture2D(uRuido, vP * 0.8 + fase * 1.7).b;
    float late = texture2D(uRuido, vP * 0.3 + vec2(uT * 0.045, -uT * 0.031)).g;
    float k = clamp(grieta * 1.15 - 0.55 + (late - 0.45) * 0.9, 0.0, 1.0) * dentro;
    sale = vec4(ardor(k * 0.8) * k * 1.2, k * 0.8);
  } else {
    float y = vP.y;
    // el ruido sube con el fuego: deprisa en las llamas chicas, más despacio en las grandes
    float sube = uT * mix(0.42, 0.62, tipo) / clamp(sqrt(vDatos.w), 0.55, 1.3);
    vec2 q = vec2(vP.x * 0.19 + fase * 0.613, y * mix(0.24, 0.42, tipo) - sube);
    vec4 r1 = texture2D(uRuido, q);
    vec4 r2 = texture2D(uRuido, q * 2.2 + vec2(fase * 0.17, -sube * 0.55));
    float n = r1.r * 0.6 + r2.g * 0.4 - 0.5;
    // se dobla más mientras más sube
    float x = vP.x + ((r1.g - 0.5) * 1.25 + sin(uT * 2.3 + fase * 3.0) * 0.12) * y * mix(0.32, 1.0, tipo);
    // la barriga abajo y la punta arriba
    float ancho = mix(0.86, 0.72, tipo) * pow(clamp(y * 3.4 + 0.06, 0.0, 1.0), 0.6) * pow(max(0.0, 1.0 - y), mix(1.05, 0.72, tipo)) + 0.015;
    float c = 1.0 - abs(x) / ancho;
    // el ruido le muerde el borde, más arriba que abajo
    c += n * mix(0.35, 0.55 + 2.3 * y, tipo) - y * 0.18 * tipo;
    float a = smoothstep(0.0, mix(0.55, 0.4, tipo), c) * smoothstep(0.0, mix(0.06, 0.17, tipo), y);
    float k = clamp(c * mix(1.35, 0.95, tipo) * (1.1 - y * 0.6) + n * 0.55 * tipo, 0.0, 1.0);
    vec3 col = ardor(k);
    // el azul de la raíz de una llamita
    col = mix(col, vec3(0.16, 0.34, 1.1), (1.0 - tipo) * (1.0 - smoothstep(0.02, 0.2, y)) * 0.7);
    // el borde suma luz y el cuerpo tapa: así no quedan rayas oscuras entre una lengua y otra
    sale = vec4(col * a, a * a * 0.88);
  }
  sale *= fuerza;
  if (max(sale.a, sale.r) < 0.004) discard;
  gl_FragColor = sale;
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.a = max(gl_FragColor.a, uVacio * max(gl_FragColor.r, gl_FragColor.g));
}`;

function materialLlamas(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uNivel: { value: 1 }, uVacio: { value: 0 }, uRuido: { value: texturaRuido() } },
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    // suma luz y a la vez tapa un poco lo de atrás: así la llama se ve también de día
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
}

let deFijas: THREE.ShaderMaterial | null = null;

export class Llamas {
  readonly malla: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
  private readonly sitio: THREE.InstancedBufferAttribute;
  private readonly forma: THREE.InstancedBufferAttribute;
  private n = 0;

  constructor(private readonly max: number, m = materialLlamas()) {
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    this.sitio = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.forma = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("aSitio", this.sitio);
    g.setAttribute("aForma", this.forma);
    g.instanceCount = 0;
    this.malla = new THREE.Mesh(g, m);
    this.malla.frustumCulled = false;
    this.malla.renderOrder = 3;
    this.malla.visible = false;
    // un toque la atraviesa: la malla es un cuadro suelto en el origen, y la llama se arma recién en la tarjeta gráfica
    this.malla.raycast = () => undefined;
    // arde sola, sin que nadie le lleve la hora
    this.malla.onBeforeRender = () => void (m.uniforms.uT.value = (performance.now() / 1000) % 1000);
  }

  /** Pone una llama con el pie en (x, y, z), de `ancho` y `alto` metros. Con `fase` distinta, cada una se mueve a su modo. */
  pon(x: number, y: number, z: number, ancho: number, alto: number, fase: number, tipo: number, fuerza = 1) {
    if (this.n >= this.max || fuerza <= 0) return;
    this.sitio.setXYZW(this.n, x, y, z, fuerza);
    this.forma.setXYZW(this.n, ancho / 2, tipo > 1.5 ? ancho / 2 : alto, fase, tipo);
    this.n++;
  }

  /** Se ven las que se pusieron; la próxima que se ponga empieza otra vez de cero. */
  listo() {
    this.malla.geometry.instanceCount = this.n;
    this.malla.visible = this.n > 0;
    this.sitio.needsUpdate = this.forma.needsUpdate = true;
    this.n = 0;
  }

  /** Cuánto arden todas (0, apagadas). */
  nivel(v: number) {
    this.malla.material.uniforms.uNivel.value = v;
    this.malla.visible = v > 0.01 && this.malla.geometry.instanceCount > 0;
  }

  /** Ya no se van a mover: si quedan fuera de la vista, no se dibujan. Su caja es la de las llamas, sin el resplandor. */
  quietas() {
    const todo = new THREE.Box3(), caja = new THREE.Box3(), p = new THREE.Vector3(), g = this.malla.geometry;
    let borde = 0;
    for (let i = 0; i < g.instanceCount; i++) {
      const x = this.sitio.getX(i), y = this.sitio.getY(i), z = this.sitio.getZ(i), a = this.forma.getX(i), h = this.forma.getY(i);
      todo.expandByPoint(p.set(x, y, z));
      borde = Math.max(borde, a, h);
      if (this.forma.getW(i) > 1.5) continue;
      caja.expandByPoint(p.set(x - a, y, z - a));
      caja.expandByPoint(p.set(x + a, y + h, z + a));
    }
    g.boundingBox = caja.isEmpty() ? todo : caja;
    g.boundingSphere = todo.getBoundingSphere(new THREE.Sphere());
    g.boundingSphere.radius += borde * 1.5;
    this.malla.frustumCulled = true;
    return this.malla;
  }

  dispose() {
    this.malla.geometry.dispose();
    this.malla.material.dispose();
  }
}

const LENGUAS = 5;
/** Las llamas que apuntó un GeoBuilder (`lumbre`), en una malla que arde sola. Todas comparten el material. */
export function llamasFijas(en: readonly number[] | undefined): THREE.Mesh | null {
  if (!en?.length) return null;
  let cuantas = 0;
  for (let i = 4; i < en.length; i += 5) cuantas += en[i] === 1 ? LENGUAS + 2 : 2;
  const l = new Llamas(cuantas, (deFijas ??= compartido(materialLlamas())));
  for (let i = 0; i < en.length; i += 5) {
    const p = { x: en[i], y: en[i + 1], z: en[i + 2] }, alto = en[i + 3], fase = Math.abs(p.x * 7.13 + p.z * 3.37 + p.y) % 6.28;
    if (en[i + 4] === 1) hoguera(l, p, alto * 0.42, alto, LENGUAS, 1, fase);
    else llamaSuelta(l, p, alto, fase, en[i + 4] / 2);
  }
  l.listo();
  return l.quietas();
}

/** Una foto con el fondo vacío (la vitrina del mercado): no hay atrás a qué sumarle luz, así que la llama tapa tanto como brilla. */
export function sobreVacio(foto: () => void) {
  const u = deFijas?.uniforms.uVacio;
  if (u) u.value = 1;
  foto();
  if (u) u.value = 0;
}

/** La luz de los fuegos de una `mallaDeLuz` (three/luces.ts): quien los prende les pone la fuerza. */
export function fuegosDe(malla: THREE.Mesh | null, alcance = 8): Fuego[] {
  const l = (malla?.geometry.userData.lumbres as number[] | undefined) ?? [], sale: Fuego[] = [];
  for (let i = 0; i < l.length; i += 5) sale.push({ x: l[i], y: l[i + 1] + l[i + 3] * 0.5, z: l[i + 2], fuerza: 0, alcance });
  return sale;
}

/** Lo que alumbra (las ventanas encendidas, unas brasas) con sus llamas: se ve y se esconde todo junto. */
export function mallaDeLuz(v: GeoBuilder, mat: THREE.Material, oclusion = true): THREE.Mesh | null {
  if (v.empty) return null;
  const g = v.build(oclusion), m = new THREE.Mesh(g, mat), l = llamasFijas(g.userData.lumbres as number[] | undefined);
  if (l) m.add(l);
  return m;
}

/** Una hoguera en `p`: las brasas, las lenguas (más altas al centro), y el resplandor. `r` es su radio y `fuerza` va de 0 a 1. */
export function hoguera(l: Llamas, p: { x: number; y: number; z: number }, r: number, alto: number, lenguas: number, fuerza = 1, fase = 0) {
  if (fuerza <= 0) return;
  const k = 0.5 + 0.5 * fuerza;
  // las brasas llenan el cuenco sin salirse; las del altar, sobre la parrilla, se riegan más
  l.pon(p.x, p.y + 0.02, p.z, r * (r < 0.3 ? 1.85 : 2.5), 0, fase * 0.37 + 0.2, BRASAS, 0.45 + 0.55 * fuerza);
  l.pon(p.x, p.y + alto * 0.45, p.z, (r + alto) * 2.4, 0, fase, RESPLANDOR, 0.5 * k);
  for (let i = 0; i < lenguas; i++) {
    const d = lenguas > 1 ? Math.sqrt((i + 0.15) / lenguas) : 0, a = i * 2.39996 + fase;
    const h = alto * (1 - 0.52 * d) * (0.86 + 0.14 * Math.sin(i * 2.7 + fase)) * k;
    l.pon(p.x + Math.cos(a) * d * r * 0.8, p.y - h * 0.07, p.z + Math.sin(a) * d * r * 0.8, h * (0.62 + 0.16 * d) + r * 0.16, h, i * 1.731 + fase, VIVA, 0.65 + 0.35 * k);
  }
}

/** Una lamparita: su llama y su resplandor (con `viva` en 1, la lengua de una antorcha). */
export function llamaSuelta(l: Llamas, p: { x: number; y: number; z: number }, alto: number, fase: number, viva: number, fuerza = 1) {
  l.pon(p.x, p.y, p.z, alto * (0.42 + 0.2 * viva), alto, fase, viva * 0.98, fuerza);
  l.pon(p.x, p.y + alto * 0.42, p.z, alto * (3.4 + viva), 0, fase, RESPLANDOR, fuerza * 0.6);
}

/** Una antorcha con el tazón de radio `r`: las brasas, una llama alta y dos más bajas a su lado. */
export function antorcha(l: Llamas, p: { x: number; y: number; z: number }, r: number, alto: number, fase: number) {
  l.pon(p.x, p.y + 0.015, p.z, r * 2, 0, fase, BRASAS, 0.9);
  llamaSuelta(l, { x: p.x, y: p.y - alto * 0.06, z: p.z }, alto, fase, 1);
  for (const q of [0, 1]) {
    const a = fase + 0.9 + q * 2.6;
    l.pon(p.x + Math.cos(a) * r * 0.5, p.y - alto * 0.04, p.z + Math.sin(a) * r * 0.5, alto * 0.42, alto * (0.66 - q * 0.12), fase + 2.1 + q * 1.7, VIVA);
  }
}
