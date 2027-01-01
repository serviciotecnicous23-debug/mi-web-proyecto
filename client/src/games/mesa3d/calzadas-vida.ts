/**
 * Lo que vive en la maqueta de «Restaurador de calzadas»: la gente que camina por las calzadas abiertas, las palomas, el humo de las
 * casas, el fuego del altar, la nube de la cosecha con su lluvia y los bienes que saltan de la tierra. Casi todo lo mueve la tarjeta de
 * video sola, con el reloj de la mesa. Con «reducir movimiento» nada de esto se mueve (docs/mesas-3d.md).
 */
import { AdditiveBlending, BufferGeometry, Color, Group, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion, ShaderMaterial, Sprite, SpriteMaterial, Vector3 } from "three";
import { azarConSemilla } from "@shared/mesa";
import type { Mapa } from "@shared/mesa/calzadas-mapa";
import { rinde, type Mesa } from "@shared/mesa/calzadas";
import { fuego } from "../accion/campo3d";
import { mezcla, type Escena } from "./escena";
import { redondel } from "./materiales";
import { FAMILIAS } from "./calzadas-dibujos";
import { LAMPARA, PATIO, dondeArde, paloma, persona } from "./calzadas-ciudad";
import { A, type Tintas } from "./calzadas-tintas";
import { Barro, NUDO_CIUDAD, gavilla, rama, sillar } from "./calzadas-piezas";

/** Por dónde se puede caminar: los lados con calzada de un lugar, y a cuál se llega por cada uno. */
type Red = { hacia: (h: number) => number[]; vecino: (h: number, i: number) => number };
/** El lado por donde se entra al de al lado, saliendo por cada uno (en el orden de `LADOS3`). */
const ENFRENTE = [1, 0, 5, 4, 3, 2];
const DEL_LUGAR = [0, 1, 2, 3, 4, 5].map((i) => rama(i)), DE_LA_CIUDAD = [0, 1, 2, 3, 4, 5].map((i) => rama(i, NUDO_CIUDAD));
const TUNICAS = ["#f2e3c2", "#c9a06a", "#a8553a", "#5f7fa8", "#8c6bb0", "#e0b64a", "#6f9a6a", "#d98c5f"];
/** `ruta`: los lugares que le faltan a quien va derecho a un pueblo recién unido; al llegar, entra. */
type Anda = { h: number; i: number; t: number; va: 1 | -1; paso: number; lado: number; sale: number; ruta?: number[] };
const M4 = new Matrix4(), Q = new Quaternion(), P = new Vector3(), E = new Vector3(), YE = new Vector3(0, 1, 0), C = new Color();

/** Un plano que se repite muchas veces y que la tarjeta de video mueve sola. */
function muchos(n: number, partes: Record<string, number>, llena: (i: number) => Record<string, number[]>): InstancedBufferGeometry {
  const b = new PlaneGeometry(1, 1), g = new InstancedBufferGeometry();
  g.index = b.index;
  g.setAttribute("position", b.getAttribute("position"));
  g.setAttribute("uv", b.getAttribute("uv"));
  const l = Object.entries(partes).map(([k, t]) => [k, t, new Float32Array(n * t)] as const);
  for (let i = 0; i < n; i++) { const v = llena(i); for (const [k, t, a] of l) a.set(v[k], i * t); }
  for (const [k, t, a] of l) g.setAttribute(k, new InstancedBufferAttribute(a, t));
  g.instanceCount = n;
  return g;
}

export class Vida {
  private gente: InstancedMesh;
  private andan: Anda[] = [];
  private aves: InstancedMesh;
  private vuelo = { t: 99, falta: 5, z: 0, lado: 1 };
  private humo: Mesh;
  private lluvia: Mesh;
  private nube = new Group();
  private llama: Mesh;
  private mecha: Mesh;
  private gloria: Sprite;
  private bienes: InstancedMesh[];
  private az = azarConSemilla(Math.floor(performance.now()));
  private f: Mesa | null = null;
  /** Cuánto llueve: 0, nada; 0,35 mientras se espera la cosecha; 1, en la cosecha. */
  private agua = 0;
  private aguaVa = 0;
  private cosechando = 0;

  constructor(private e: Escena, mapa: Group, private t: Tintas, private M: Mapa, private x: number[], private z: number[], private red: Red) {
    const u = t.u, tanda = (g: BufferGeometry, m: MeshStandardMaterial, n: number) => {
      const im = new InstancedMesh(g, m, n);
      im.frustumCulled = false;
      im.count = 0;
      im.setColorAt(0, C.set("#ffffff"));
      mapa.add(im);
      return im;
    };
    const barro = t.material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
    this.gente = tanda(persona(), barro, 22);
    this.aves = tanda(paloma(), t.material(new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), "vuela"), 6);
    const lena = new Barro(91);
    for (const [y, z] of [[0, -0.024], [0, 0.024], [0.042, 0]]) lena.en({ x: -0.07, y: y + 0.026, z, ladea: -Math.PI / 2 }).cono(0.025, 0.025, 0, 0.14, 8, "#a06a3c", { arriba: "#e8b982", pie: 1, motas: 0.1 });
    const piedra = sillar().scale(0.1, 0.075, 0.075), pc = piedra.getAttribute("color");
    for (let i = 0; i < pc.count; i++) pc.setXYZ(i, pc.getX(i) * 0.84, pc.getY(i) * 0.72, pc.getZ(i) * 0.5);
    this.bienes = [lena.forma(), piedra, gavilla()].map((g) => tanda(g, barro, 24));

    // el humo: bolas de bruma que suben, se abren y se van con el viento
    this.humo = new Mesh(muchos(1, { sale: 4, como: 2 }, () => ({ sale: [0, 0, 0, 0], como: [0, 0] })), t.guarda(new ShaderMaterial({
      uniforms: { uT: u.uT, uNoche: u.uNoche }, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 sale; attribute vec2 como; uniform float uT; varying vec2 vU; varying float vA;
        void main() {
          float k = fract(uT * 0.13 + sale.w);
          vec4 p = modelViewMatrix * vec4(sale.xyz + vec3(0.2 * k * k + 0.014 * sin(uT * 1.7 + sale.w * 40.0), 0.34 * k, -0.02 * k), 1.0);
          p.xy += position.xy * como.x * (0.4 + k) * ${A.toFixed(1)};
          gl_Position = projectionMatrix * p; vU = uv * 2.0 - 1.0; vA = como.y * smoothstep(0.0, 0.16, k) * (1.0 - k);
        }`,
      fragmentShader: `uniform float uNoche; varying vec2 vU; varying float vA;
        void main() { gl_FragColor = vec4(mix(vec3(0.95, 0.93, 0.9), vec3(0.5, 0.5, 0.6), uNoche), vA * smoothstep(1.0, 0.1, length(vU))); }`,
    })));
    // la lluvia: rayitas que caen sobre todo el mapa; `uCae` dice cuántas
    const w = Math.max(...x) + 0.9, l = Math.max(...z) + 0.9, az = azarConSemilla(8);
    this.lluvia = new Mesh(muchos(520, { gota: 4 }, () => ({ gota: [(az() * 2 - 1) * w, (az() * 2 - 1) * l, az(), az()] })), t.guarda(new ShaderMaterial({
      uniforms: { uT: u.uT, uCae: { value: 0 } }, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 gota; uniform float uT, uCae; varying float vA;
        void main() {
          float k = fract(uT * (1.5 + gota.w * 0.4) + gota.z), cae = step(gota.w, uCae);
          vec3 va = normalize(vec3(-0.16, -1.0, 0.05));
          vec4 p = modelViewMatrix * vec4(vec3(gota.x, 0.0, gota.y) - va * (1.0 - k) * 2.3 - va * position.y * 0.3, 1.0);
          p.x += position.x * 0.016 * cae;
          gl_Position = projectionMatrix * p; vA = cae * (0.5 - position.y) * smoothstep(0.0, 0.12, k);
        }`,
      fragmentShader: "varying float vA; void main() { gl_FragColor = vec4(0.86, 0.95, 1.0, vA * 0.75); }",
    })));
    for (const m of [this.humo, this.lluvia]) (m.frustumCulled = false), mapa.add(m);
    this.lluvia.visible = false;
    this.lluvia.renderOrder = 6;

    // la nube de la cosecha, de algodón
    const algodon = new Barro(92);
    for (const [cx, cy, cz, r] of [[-0.62, 0, 0.02, 0.3], [-0.24, 0.1, -0.06, 0.42], [0.22, 0.14, 0, 0.46], [0.64, 0.02, 0.04, 0.32], [-0.02, -0.04, 0.22, 0.36], [0.94, -0.06, 0, 0.19], [-0.94, -0.06, 0.02, 0.18]]) algodon.bola(r, cx, cy, cz, "#ffffff", { fino: 2, achata: 0.74, terron: 0.1, abajo: 0.72, motas: 0 });
    this.nube.add(new Mesh(algodon.forma(), t.guarda(new MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: "#8fa3b8", emissiveIntensity: 0.28, transparent: true }))));
    this.nube.visible = false;
    mapa.add(this.nube);

    // el fuego del altar y la gloria de la dedicación
    const c = M.centro;
    this.llama = new Mesh(new PlaneGeometry(0.1, 0.15).translate(0, 0.062, 0), t.guarda(fuego()));
    this.llama.position.set(x[c], 0, z[c]);
    this.llama.renderOrder = 4;
    this.llama.visible = false;
    this.gloria = new Sprite(t.guarda(new SpriteMaterial({ map: t.guarda(redondel("rgba(255,222,140,.9)", "rgba(255,190,80,0)")), transparent: true, depthWrite: false, blending: AdditiveBlending, opacity: 0 })));
    this.gloria.position.set(x[c], 0.34, z[c] - 0.05);
    this.gloria.scale.setScalar(1.5);
    this.gloria.renderOrder = 5;
    // la mecha de la lámpara que hay en la mesa
    this.mecha = new Mesh(this.llama.geometry, this.llama.material);
    this.mecha.position.set(...LAMPARA);
    this.mecha.scale.setScalar(1.8);
    mapa.add(this.llama, this.gloria, this.mecha);
  }

  /** La foto cambió: sale humo de las casas que hay, arde el altar y llueve si la etapa está completa. */
  pon(f: Mesa, etapa: number) {
    const { M, x, z } = this, c = M.centro;
    this.f = f;
    this.llama.visible = etapa > 0;
    if (etapa) { const [y, d] = dondeArde(etapa); this.llama.position.set(x[c], y + 0.004, z[c] + d); }
    this.fijaGloria(etapa > 4 ? 0.34 : 0);
    this.aguaVa = f.llueve && !f.fin ? 0.35 : 0;
    const l: [number, number, number, number, number][] = [];
    f.casa.forEach((d, h) => { if (d >= 0) for (let i = 0; i < 3; i++) l.push([x[h] + (f.alto[h] > 1 ? -0.12 : 0.05), 0.2, z[h] - 0.2, 0.075, 0.34]); });
    if (etapa) for (let i = 0; i < 5; i++) l.push([this.llama.position.x, this.llama.position.y + 0.15, this.llama.position.z, 0.09, 0.3]);
    this.humo.geometry.dispose();
    this.humo.geometry = muchos(Math.max(1, l.length), { sale: 4, como: 2 }, (i) => ({ sale: l[i] ? [l[i][0], l[i][1], l[i][2], ((i * 0.381) % 1) + (i % 3) / 3] : [0, 0, 0, 0], como: l[i] ? [l[i][3], l[i][4]] : [0, 0] }));
    this.humo.visible = l.length > 0 && !this.e.quieto;
  }
  private brilla = 0;
  private fijaGloria(k: number) {
    this.brilla = k;
    (this.gloria.material as SpriteMaterial).opacity = k;
    this.gloria.visible = k > 0;
  }
  /** Una etapa terminada: un golpe de luz mientras cambia la casa de Dios, y se va pronto para que se vea lo nuevo. */
  etapaNueva() {
    const fija = this.brilla;
    this.e.anima(1800, (k) => this.fijaGloria((k < 0.2 ? k / 0.2 : Math.max(0, 1 - (k - 0.2) / 0.42) ** 1.7) * 0.85 + fija * k), () => this.fijaGloria(fija));
  }
  /** La cosecha: si llueve, la nube cruza con su sombra; de la tierra de cada casa salta lo que da (en la fiesta, nada: da puntos). */
  cosecha(llueve: boolean, da: boolean) {
    const f = this.f, { e, t } = this;
    if (!f || e.quieto) return;
    if (llueve) {
      this.cosechando++;
      const m = (this.nube.children[0] as Mesh).material as MeshStandardMaterial, z = -0.3;
      this.nube.visible = true;
      e.anima(2900, (k) => {
        const px = k < 0.3 ? mezcla(-4.6, -0.5, 1 - (1 - k / 0.3) ** 2) : k < 0.72 ? mezcla(-0.5, 0.5, (k - 0.3) / 0.42) : mezcla(0.5, 4.8, ((k - 0.72) / 0.28) ** 2), hay = Math.min(1, k / 0.16, (1 - k) / 0.14);
        this.nube.position.set(px, 1.5 + Math.sin(k * 7) * 0.02, z);
        m.opacity = 0.94 * hay;
        t.u.uNube.value.set(px + 0.35, z + 0.1, 0.44 * hay);
      }, () => {
        this.nube.visible = false;
        t.u.uNube.value.z = 0;
        this.cosechando--;
      });
    }
    if (!da) return;
    const cuenta = [0, 0, 0];
    f.casa.forEach((d, h) => {
      const i = f.terreno[h], n = d < 0 ? 0 : Math.min(3, rinde(f, h));
      for (let k = 0; k < n; k++) if (cuenta[i] < 24) this.salta(i, cuenta[i]++, this.x[h], this.z[h], k * 110);
    });
    this.bienes.forEach((im, i) => ((im.count = cuenta[i]), (im.visible = cuenta[i] > 0)));
    for (const im of this.bienes) for (let k = 0; k < im.count; k++) im.setMatrixAt(k, M4.makeScale(0, 0, 0)), im.setColorAt(k, C.set("#ffffff"));
  }
  private salta(i: number, cual: number, x: number, z: number, espera: number) {
    const im = this.bienes[i], g0 = this.az() * 6, dx = (this.az() - 0.5) * 0.2;
    this.e.anima(640, (k) => {
      const s = k < 0.2 ? k / 0.2 : k > 0.78 ? Math.max(0, (1 - k) / 0.22) : 1;
      im.setMatrixAt(cual, M4.compose(P.set(x + dx * k, 0.06 + Math.sin(Math.min(1, k * 0.72) * Math.PI) * 0.62, z + 0.05), Q.setFromAxisAngle(YE, g0 + k * 5), E.setScalar(s * 1.5)));
      im.instanceMatrix.needsUpdate = true;
    }, undefined, espera + 60);
  }

  /** Un pueblo quedó unido: sale gente de Jerusalén, una detrás de otra, a caminar hasta él. */
  peregrina(l: number[]) {
    const c = this.M.centro, i = [0, 1, 2, 3, 4, 5].find((k) => this.red.vecino(c, k) === l[0]);
    if (i === undefined || this.andan.length > 16) return;
    for (let k = 0; k < 6; k++) this.andan.push({ h: c, i, t: 0.72 - k * 0.1, va: 1, paso: k * 2, lado: (k % 2 ? 1 : -1) * 0.02, sale: -k * 0.3, ruta: [...l] });
  }

  // ---------------------------------------------------------------- cada paso
  paso(dt: number) {
    const { t, e } = this;
    (this.llama.material as ReturnType<typeof fuego>).userData.t.value = t.u.uT.value;
    for (const m of [this.llama, this.mecha]) m.quaternion.copy(e.camara.quaternion);
    // la lluvia llega y se va de a poco, y la tierra tarda más en secarse
    const va = this.cosechando ? 1 : this.aguaVa;
    this.agua += (va - this.agua) * Math.min(1, dt * (va > this.agua ? 3 : 1.6));
    (this.lluvia.material as ShaderMaterial).uniforms.uCae.value = this.agua;
    this.lluvia.visible = this.agua > 0.02;
    const moja = Math.min(1, this.agua * 1.6), u = t.u.uMoja;
    u.value += (moja - u.value) * Math.min(1, dt * (moja > u.value ? 2 : 0.35));
    t.u.uNubes.value = 0.3 + 0.5 * u.value;
    this.camina(dt);
    this.vuela(dt);
  }
  private camina(dt: number) {
    const { M, red, andan, gente } = this, f = this.f;
    if (!f) return;
    const redes = f.via.flatMap((a, h) => (a >= 0 && red.hacia(h).length ? [h] : [])), caben = Math.min(10, Math.ceil(redes.length * 0.7));
    for (let n = andan.length; n--; ) if ((n >= caben && !andan[n].ruta) || !red.hacia(andan[n].h).length || (andan[n].ruta && !andan[n].ruta!.length && andan[n].t < 0.08)) andan.splice(n, 1);
    if (andan.length < caben && this.az() < dt * 1.5) {
      const h = redes[Math.floor(this.az() * redes.length)], l = red.hacia(h);
      andan.push({ h, i: l[Math.floor(this.az() * l.length)], t: 0, va: 1, paso: this.az() * 9, lado: 0.012 + this.az() * 0.012, sale: 0 });
    }
    gente.count = andan.length;
    gente.visible = andan.length > 0;
    andan.forEach((a, n) => {
      const c = a.h === M.centro ? DE_LA_CIUDAD : DEL_LUGAR;
      a.sale = Math.min(1, a.sale + dt * 2.5);
      a.paso += dt * (a.ruta ? 20 : 9);
      a.t += (a.va * dt * (a.ruta ? 0.62 : 0.1)) / 0.42;
      if (a.t >= 1) {
        const v = red.vecino(a.h, a.i);
        if (a.ruta?.[0] === v) a.ruta.shift();
        if (v >= 0 && red.hacia(v).includes(ENFRENTE[a.i])) (a.h = v), (a.i = ENFRENTE[a.i]), (a.t = 1);
        a.va = -1;
      } else if (a.t <= 0.02 && a.va < 0) {
        // en la plazuela escoge por dónde seguir; si no hay más, se devuelve
        const otros = red.hacia(a.h).filter((i) => i !== a.i);
        const sigue = a.ruta ? [0, 1, 2, 3, 4, 5].find((i) => red.vecino(a.h, i) === a.ruta![0]) : undefined;
        a.i = sigue !== undefined ? sigue : otros.length ? otros[Math.floor(this.az() * otros.length)] : a.i;
        (a.t = 0.02), (a.va = 1);
      }
      const r = c[a.i] ?? DEL_LUGAR[a.i], t = Math.min(1, Math.max(0, a.t)), [px, pz] = r(t), [qx, qz] = r(Math.min(1, t + 0.03)), [ox, oz] = r(Math.max(0, t - 0.03)), dx = (qx - ox) * a.va, dz = (qz - oz) * a.va, l = Math.hypot(dx, dz) || 1;
      // cada quien va por su derecha, con su pasito
      P.set(this.x[a.h] + px - (dz / l) * a.lado, (a.h === M.centro && Math.abs(px) < 0.25 && pz < 0.26 ? PATIO : 0.014) + Math.abs(Math.sin(a.paso)) * 0.006, this.z[a.h] + pz + (dx / l) * a.lado);
      gente.setMatrixAt(n, M4.compose(P, Q.setFromAxisAngle(YE, Math.atan2(dx, dz)), E.setScalar(Math.max(0, a.sale) * 1.35)));
      gente.setColorAt(n, C.set(n % 3 || f.via[a.h] < 0 ? TUNICAS[n % TUNICAS.length] : FAMILIAS[f.via[a.h]].claro));
    });
    gente.instanceMatrix.needsUpdate = true;
    if (gente.instanceColor) gente.instanceColor.needsUpdate = true;
  }
  /** De vez en cuando cruza una bandada, si no llueve. */
  private vuela(dt: number) {
    const v = this.vuelo, im = this.aves, L = 9;
    if (v.t >= L) {
      im.visible = false;
      v.falta -= dt;
      if (v.falta > 0 || this.agua > 0.1) return;
      Object.assign(v, { t: 0, falta: 9 + this.az() * 10, z: (this.az() - 0.5) * 3.4, lado: this.az() > 0.5 ? 1 : -1 });
      im.count = 4 + Math.floor(this.az() * 3);
    }
    v.t += dt;
    im.visible = true;
    for (let i = 0; i < im.count; i++) {
      const s = v.t - Math.ceil(i / 2) * 0.24, k = s / L, de = (j: number): [number, number] => [v.lado * mezcla(-4.4, 4.4, j), v.z + Math.sin(j * 5) * 0.55 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.13], [x, z] = de(k), [x1, z1] = de(k + 0.01);
      im.setMatrixAt(i, M4.compose(P.set(x, 1.05 + Math.sin(k * 9 + i) * 0.05, z), Q.setFromAxisAngle(YE, Math.atan2(x1 - x, z1 - z)), E.setScalar(1.25)));
      im.setColorAt(i, C.set("#ffffff"));
    }
    im.instanceMatrix.needsUpdate = true;
  }
}
