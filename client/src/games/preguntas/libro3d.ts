/**
 * El libro de «Esgrima bíblica» en 3D: un libro antiguo abierto sobre la mesa de un escriba, con su lámpara de aceite. Mientras se
 * busca, las hojas pasan dobladas de verdad y el polvo brilla en la luz; al hallarlo, se detiene, cae la cinta y la página se ilumina.
 * Las hojas no llevan letras: solo renglones de tinta. No sabe de reglas: muestra lo que le dicen.
 */
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, Points,
  SRGBColorSpace, ShaderMaterial, SphereGeometry, TextureLoader, TorusGeometry, Vector3, type IUniform, type Material, type Object3D, type Texture,
} from "three";
import { fuego } from "@/games/accion/campo3d";
import { chispas } from "@/games/mesa3d/destellos";
import { mezcla, suave, type Aire, type Escena, type Orillas } from "@/games/mesa3d/escena";
import { junta, losa, mueve, pinta, reparte, torno } from "@/games/mesa3d/geometria";
import { ARTE3D, Materiales, redondel, sombraCuadrada } from "@/games/mesa3d/materiales";
import { Calidad } from "./calidad";
import type { Vista } from "./Escenario";
import type { DatoLibro, FaseLibro } from "./Libro";

export const AIRE: Aire = { pared: "#4a3826", piso: "#1c130d", ventana: "#ffc98c", cielo: "#8a7a6a", sol: "#ffdcae", hojas: false };
/** El ancho y el alto de una hoja, y cuántas se ven volando a la vez. */
const /** Hasta dónde llega la mesa hacia atrás: más allá se ve el cuarto. */ BORDE = 4.9, W = 3.05, H = 4.25, VUELAN = 11, NU = 22, NV = 6;
/** A qué altura de la pintura empieza su mesa (de abajo arriba). */
const MESA_PINTADA = 0.235;
const suerte = (n: number) => { const s = Math.sin(n * 91.3 + 4.1) * 43758.5453; return s - Math.floor(s); };

/**
 * La curva de una hoja desde el lomo hasta su orilla: `a` es hacia dónde sale del lomo (0: acostada a la derecha; π: a la izquierda) y
 * `b`, hacia dónde termina. Entre las dos se dobla sin estirarse: por eso se suman pedacitos del mismo largo.
 */
function curva(a: number, b: number, pega: number, y0: number, sale: Float32Array) {
  let x = 0, y = y0;
  for (let i = 0; i <= NU; i++) {
    sale[i * 2] = x;
    sale[i * 2 + 1] = y;
    const s = (i + 0.5) / NU, k = 1 - Math.exp(-s * pega), an = a + (b - a) * (k / (1 - Math.exp(-pega)));
    x += (Math.cos(an) * W) / NU;
    y += (Math.sin(an) * W) / NU;
  }
}

export class Libro3D implements Vista<DatoLibro> {
  readonly lista: Promise<unknown>;
  private mat = new Materiales();
  private propios: { dispose(): void }[] = [];
  private libro = new Group();
  private hojas: Mesh<BufferGeometry, MeshStandardMaterial>;
  private bloques: [Mesh, Mesh];
  private abiertas: [Mesh<BufferGeometry, MeshStandardMaterial>, Mesh<BufferGeometry, MeshStandardMaterial>];
  private van: { t: number; v: number; s: number }[] = Array.from({ length: VUELAN }, (_, i) => ({ t: -1, v: 0, s: suerte(i) }));
  private cinta!: Mesh<BufferGeometry, MeshStandardMaterial>;
  private cae = { value: 0 };
  private luzPagina = { value: 0 };
  private halo!: Mesh<PlaneGeometry, MeshBasicMaterial>;
  /** La lámpara y el tintero: cambian de lugar si la pantalla es más alta que ancha. */
  private pie = new Group();
  private tintero = new Group();
  private llama = fuego(false);
  private lumbre = new PointLight("#ffb060", 20, 16, 1.5);
  private haz = new PointLight("#ffe2a0", 0, 9, 1.6);
  private claro: DirectionalLight | undefined;
  private polvo!: Points<BufferGeometry, ShaderMaterial>;
  private uPolvo: Record<string, IUniform> = { uT: { value: 0 }, uFuerza: { value: 0.5 }, uTam: { value: 1 } };
  private mancha = redondel("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  private calidad: Calidad;
  private fase: FaseLibro = "preparar";
  private ronda = 0;
  /** En qué parte del libro va abierto, de 0 a 1, y hacia dónde pasan las hojas (1: hacia adelante). */
  private lugar = 0.42;
  private meta = 0.42;
  private va = 1;
  private prisa = 0;
  private sigue = 0;
  private junto = 0;
  private t = 0;
  private hora = 0;
  private soltada = false;
  private c = new Float32Array((NU + 1) * 2);

  constructor(private e: Escena) {
    const g = e.mundo;
    e.camara.fov = 30;
    this.claro = e.scene.children.find((o): o is DirectionalLight => o instanceof DirectionalLight);
    this.mesa();
    g.add(this.libro);
    this.libro.rotation.y = -0.05;
    const papel = this.papel();
    this.abiertas = [this.pagina(papel[0], true), this.pagina(papel[1], false)];
    this.bloques = [this.bloque(), this.bloque()];
    this.hojas = this.vuelo(papel[2]);
    this.tapas();
    this.ponCinta();
    this.libro.add(...this.abiertas, ...this.bloques, this.hojas);
    this.lampara();
    this.hacePolvo();
    this.acomoda();
    this.calidad = new Calidad(e, (si) => (e.sol.castShadow = si));
    e.sol.position.set(-6.5, 11, -4.5);
    e.sol.angle = 0.62;
    if (!e.quieto) e.alPaso = this.paso;
    this.lista = Promise.all([this.mat.listas(), this.fondo()]);
  }

  /** El cuarto del escriba, pintado: se ve más allá de la mesa. */
  private async fondo() {
const cual = this.e.alto > this.e.ancho ? "alto" : "ancho", t = await new Promise<Texture | null>((si) => new TextureLoader().load(`${ARTE3D}f-escriba-${cual}.webp`, si, undefined, () => si(null)));
    if (!t || this.soltada) return t?.dispose();
    t.colorSpace = SRGBColorSpace;
    this.propia(t);
    this.e.scene.background = t;
    this.cuadra();
  }
  /** La pintura cubre la pantalla, y su mesa queda donde termina la de verdad. */
  private cuadra() {
    const e = this.e, t = e.scene.background as Texture | null, im = t?.image as { width: number; height: number } | undefined;
    if (!t || !im) return;
    const y = 1 - e.proyecta(new Vector3(0, 0, -BORDE)).y / e.alto, a = e.ancho / e.alto, r = im.width / im.height, alto = Math.min(1, Math.max(0.62, r / a)) * 0.9, ancho = Math.min(1, (alto * a) / r);
    t.repeat.set(ancho, alto);
    // lo que sobra por abajo no se ve: lo tapa la mesa
    t.offset.set((1 - ancho) / 2, Math.min(1 - alto, MESA_PINTADA - y * alto));
  }

  // ---------------------------------------------------------------- las hojas
  /** Las dos páginas abiertas y la hoja que vuela: pergamino con dos columnas de renglones de tinta, sin ninguna letra. */
  private papel(): CanvasTexture[] {
    return [0, 1, 2].map((cual) => {
      const L = 1024, A = 1428, c = document.createElement("canvas"), x = c.getContext("2d")!;
      c.width = L;
      c.height = A;
      let n = cual * 97 + 13;
      const az = () => ((n = (n * 16807) % 2147483647) / 2147483647);
      x.fillStyle = "#f1e2c0";
      x.fillRect(0, 0, L, A);
      for (let i = 0; i < 70; i++) {
        const px = az() * L, py = az() * A, r = 60 + az() * 260, g = x.createRadialGradient(px, py, 0, px, py, r), q = az() > 0.5 ? "190,150,90" : "255,246,222";
        g.addColorStop(0, `rgba(${q},.1)`);
        g.addColorStop(1, `rgba(${q},0)`);
        x.fillStyle = g;
        x.fillRect(0, 0, L, A);
      }
      // las orillas gastadas
      for (const [x0, y0, x1, y1] of [[0, 0, 90, 0], [L, 0, L - 90, 0], [0, 0, 0, 100], [0, A, 0, A - 100]]) {
        const g = x.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, "rgba(140,92,40,.42)");
        g.addColorStop(0.35, "rgba(160,112,56,.14)");
        g.addColorStop(1, "rgba(160,112,56,0)");
        x.fillStyle = g;
        x.fillRect(0, 0, L, A);
      }
      const mi = 120, md = 120, entre = 62, ancho = (L - mi - md - entre) / 2, alto = 31;
      for (let col = 0; col < 2; col++) {
        const x0 = mi + col * (ancho + entre), capital = col === 0 && cual !== 2;
        for (let r = 0; r * alto < A - 290; r++) {
          const y = 150 + r * alto;
          // donde empieza un párrafo, la sangría; donde termina, el renglón corto
          const fin = (r + col * 3 + cual) % 9 === 8 ? 0.3 + az() * 0.4 : 1, desde = capital && r < 5 ? 128 : 0;
          x.strokeStyle = `rgba(62,38,20,${0.62 + az() * 0.2})`;
          x.lineWidth = 4.4;
          x.lineCap = "round";
          // cada «palabra» es un trazo ondulado: se ve escrito, pero no dice nada
          for (let p = desde; p < ancho * fin - 16; ) {
            const l = 18 + az() * 62, h = Math.min(p + l, ancho * fin);
            x.beginPath();
            x.moveTo(x0 + p, y);
            for (let q = p; q < h; q += 6) x.lineTo(x0 + q, y + (az() - 0.5) * 8.5);
            x.stroke();
            p = h + 11 + az() * 6;
          }
          if (r % 9 === 4) (x.fillStyle = "rgba(170,44,30,.75)"), x.fillRect(x0 - 20, y - 6, 8, 12);
        }
        if (capital) {
          // el cuadro pintado de la entrada: una rama con hojas, en oro, azul y carmesí
          const k = 116, y0 = 128;
          x.fillStyle = "#233f7d";
          x.fillRect(x0 - 4, y0, k, k + 26);
          x.strokeStyle = "#d9a441";
          x.lineWidth = 8;
          x.strokeRect(x0 - 4, y0, k, k + 26);
          x.lineWidth = 5;
          x.beginPath();
          x.moveTo(x0 + 18, y0 + 122);
          x.bezierCurveTo(x0 + 20, y0 + 50, x0 + 96, y0 + 96, x0 + 88, y0 + 24);
          x.stroke();
          for (let i = 0; i < 9; i++) { const q = i / 8, hx = x0 + 22 + q * 62 + Math.sin(i * 2) * 8, hy = y0 + 110 - q * 84; x.fillStyle = i % 3 ? "#e3b95a" : "#b83a2c"; x.beginPath(); x.ellipse(hx + (i % 2 ? 13 : -9), hy, 10, 5.5, i % 2 ? -0.7 : 0.6, 0, 7); x.fill(); }
        }
      }
      // un filete de oro entre las columnas
      x.strokeStyle = "rgba(190,138,52,.6)";
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(mi + ancho + entre / 2, 130);
      x.lineTo(mi + ancho + entre / 2, A - 130);
      x.stroke();
      const t = new CanvasTexture(c);
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 8;
      this.propios.push(t);
      return t;
    });
  }
  /** `alReves`: la página izquierda es la misma en espejo, y sus caras también. */
  private rejilla(filas: number, alReves = false): BufferGeometry {
    const g = new BufferGeometry(), n = (NU + 1) * (NV + 1) * filas, ix: number[] = [], uv = new Float32Array(n * 2);
    for (let h = 0; h < filas; h++)
      for (let j = 0; j <= NV; j++)
        for (let i = 0; i <= NU; i++) {
          const k = h * (NU + 1) * (NV + 1) + j * (NU + 1) + i;
          uv.set([i / NU, j / NV], k * 2);
          if (i < NU && j < NV) alReves ? ix.push(k, k + NU + 2, k + 1, k, k + NU + 1, k + NU + 2) : ix.push(k, k + 1, k + NU + 2, k, k + NU + 2, k + NU + 1);
        }
    g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("normal", new BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("uv", new BufferAttribute(uv, 2));
    g.setIndex(ix);
    return g;
  }
  /** El pergamino: deja pasar un poco de la luz que tiene detrás, y al hallarlo brilla desde la cita. */
  private pergamino(map: Texture, halla: boolean): MeshStandardMaterial {
    const m = new MeshStandardMaterial({ map, roughness: 0.78, side: DoubleSide, envMapIntensity: 0.8 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uLuz: halla ? this.luzPagina : { value: 0 } });
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uLuz;").replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        // la cita hallada: una franja de luz tibia sobre sus renglones
        vec2 en = (vMapUv - vec2(0.72, 0.6)) / vec2(0.27, 0.085);
        float cita = exp(-pow(dot(en, en), 1.6) * 0.75);
        totalEmissiveRadiance += diffuseColor.rgb * (vec3(1.0, 0.72, 0.3) * cita * 0.62 + vec3(1.0, 0.8, 0.48) * 0.1) * uLuz + diffuseColor.rgb * 0.045;`);
    };
    m.customProgramCacheKey = () => "pergamino";
    this.propios.push(m);
    return m;
  }
  private pagina(map: Texture, izquierda: boolean) {
    const m = new Mesh(this.rejilla(1, izquierda), this.pergamino(map, !izquierda));
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    return m;
  }
  private vuelo(map: Texture) {
    const m = new Mesh(this.rejilla(VUELAN), this.pergamino(map, false));
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    return m;
  }
  /** Escribe una hoja en la malla: su curva de abajo y la de arriba (una esquina se adelanta), y su luz. */
  private escribe(g: BufferGeometry, h: number, lado: number, a: number, b: number, pega: number, y0: number, tuerce = 0) {
    const p = g.getAttribute("position") as BufferAttribute, n = g.getAttribute("normal") as BufferAttribute, c = this.c, base = h * (NU + 1) * (NV + 1);
    for (let j = 0; j <= NV; j++) {
      const v = j / NV;
      curva(a, b + tuerce * (v - 0.35), pega, y0, c);
      for (let i = 0; i <= NU; i++) {
        const k = base + j * (NU + 1) + i, q = Math.min(i, NU - 1), dx = c[q * 2 + 2] - c[q * 2], dy = c[q * 2 + 3] - c[q * 2 + 1], l = Math.hypot(dx, dy) || 1;
        p.setXYZ(k, c[i * 2] * lado, c[i * 2 + 1], (0.5 - v) * H);
        n.setXYZ(k, (-dy / l) * lado, dx / l, 0);
      }
    }
  }
  /** El grueso de las hojas de cada lado: un bloque con la misma curva de la página que lleva encima. */
  private bloque(): Mesh {
    const g = new BufferGeometry(), n = (NU + 1) * 4 + 4;
    g.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
    const ix: number[] = [], w = NU + 1;
    // las dos cabezas (arriba y abajo) y el canto de afuera
    for (const [o, si] of [[0, true], [w * 2, false]] as const) for (let i = 0; i < NU; i++) { const a = o + i, b = o + i + 1, c = o + w + i, d = o + w + i + 1; si ? ix.push(a, c, d, a, d, b) : ix.push(a, d, c, a, b, d); }
    const k = w * 4;
    ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
    g.setIndex(ix);
    const uv = new Float32Array(n * 2);
    for (let i = 0; i < w; i++) for (const [o, v] of [[0, 1], [w, 0], [w * 2, 1], [w * 3, 0]]) uv.set([(i / NU) * 2, v], (o + i) * 2);
    uv.set([0, 0, 0, 1, 3, 1, 3, 0], k * 2);
    g.setAttribute("uv", new BufferAttribute(uv, 2));
    const m = new Mesh(g, this.cantos());
    m.castShadow = m.receiveShadow = true;
    m.frustumCulled = false;
    return m;
  }
  private canto: MeshStandardMaterial | null = null;
  /** El canto de las hojas: rayitas finas, con un baño de oro gastado. */
  private cantos(): MeshStandardMaterial {
    if (this.canto) return this.canto;
    const c = document.createElement("canvas"), x = c.getContext("2d")!;
    c.width = 64;
    c.height = 256;
    for (let i = 0; i < 256; i++) { const s = suerte(i); x.fillStyle = `rgb(${200 + s * 40},${164 + s * 44},${104 + s * 46})`; x.fillRect(0, i, 64, 1); if (s > 0.8) (x.fillStyle = "rgba(80,48,20,.5)"), x.fillRect(0, i, 64, 1); }
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    this.canto = new MeshStandardMaterial({ map: t, bumpMap: t, bumpScale: 0.6, roughness: 0.55, metalness: 0.25, side: DoubleSide });
    this.propios.push(t, this.canto);
    return this.canto;
  }
  private llena(m: Mesh, lado: number) {
    const g = m.geometry, p = g.getAttribute("position") as BufferAttribute, c = this.c, w = NU + 1, z = H / 2 - 0.02, base = 0.16;
    for (let i = 0; i <= NU; i++) {
      const x = c[i * 2] * lado * 0.994, y = c[i * 2 + 1] - 0.012, yb = Math.min(y, base);
      p.setXYZ(i, x, y, z);
      p.setXYZ(w + i, x, yb, z);
      p.setXYZ(w * 2 + i, x, y, -z);
      p.setXYZ(w * 3 + i, x, yb, -z);
    }
    const x = c[NU * 2] * lado * 0.994, y = c[NU * 2 + 1] - 0.012, k = w * 4;
    p.setXYZ(k, x, base, z);
    p.setXYZ(k + 1, x, Math.max(y, base + 0.01), z);
    p.setXYZ(k + 2, x, Math.max(y, base + 0.01), -z);
    p.setXYZ(k + 3, x, base, -z);
    p.needsUpdate = true;
    g.computeVertexNormals();
  }
  /** Cada lado, según por dónde va abierto: con más hojas, más alto. */
  private grueso = (derecha: boolean) => 0.2 + 0.62 * (derecha ? 1 - this.lugar : this.lugar);
  private lomo = () => 0.3 + 0.14 * (1 - Math.abs(this.lugar - 0.5) * 2);
  /** Por dónde va una página acostada: sube del lomo, se curva y termina casi plana. */
  private reposo(derecha: boolean): [number, number] {
    const h = this.grueso(derecha), y0 = this.lomo();
    // cuánto tiene que subir decide con qué ángulo sale
    return [0.72 + (h - y0) * 0.7, -0.06 + (h - 0.5) * 0.06];
  }
  private acomoda() {
    for (const d of [0, 1] as const) {
      const [a, b] = this.reposo(d === 1), lado = d ? 1 : -1, g = this.abiertas[d].geometry;
      this.escribe(g, 0, lado, a, b, 5.2, this.lomo());
      g.getAttribute("position").needsUpdate = g.getAttribute("normal").needsUpdate = true;
      // la de la izquierda se lee al derecho: su foto empieza en la orilla de afuera
      if (!d) { const uv = g.getAttribute("uv"); for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) uv.setX(j * (NU + 1) + i, 1 - i / NU); uv.needsUpdate = true; }
      curva(a, b, 5.2, this.lomo(), this.c);
      this.llena(this.bloques[d], lado);
    }
  }
  /** Las hojas que van por el aire: cada una se dobla según la prisa con que pasa. */
  private ponVuelo() {
    const g = this.hojas.geometry, [ad, bd] = this.reposo(true), [ai, bi] = this.reposo(false);
    this.van.forEach((h, i) => {
      if (h.t < 0) return this.escribe(g, i, 1, ad, bd, 5.2, -3);
      // de la derecha (k = 0) a la izquierda (k = 1): el lomo va adelante y la orilla se queda atrás
      const k = h.t, q = k * k * (3 - 2 * k), lomo = mezcla(ad, Math.PI - ai, q);
      // la orilla se atrasa, pero al salir nunca tanto que la hoja se hunda en las de abajo
      const atras = Math.min((lomo - ad) * 1.2, Math.sin(k * Math.PI) ** 0.8 * (1.15 + 0.75 * h.s) * (0.7 + this.prisa * 0.5)), orilla = mezcla(bd, Math.PI - bi, suave(Math.max(0, Math.min(1, k * 1.12 - 0.06)))) - atras;
      this.escribe(g, i, 1, lomo, orilla, mezcla(5.2, 1.3, Math.sin(k * Math.PI)), this.lomo() + 0.006 + 0.03 * Math.sin(k * Math.PI), Math.sin(k * Math.PI) * 0.7 * (h.s - 0.4));
    });
    g.getAttribute("position").needsUpdate = g.getAttribute("normal").needsUpdate = true;
  }

  // ---------------------------------------------------------------- lo que no se mueve
  private tapas() {
    const cuero = new MeshPhysicalMaterial({ color: "#5a2415", roughness: 0.52, clearcoat: 0.25, clearcoatRoughness: 0.5, bumpMap: this.mat.tela("lino"), bumpScale: 1.2 }), oro = this.mat.metal("#b98a3e", { pulido: 0.5 });
    this.propios.push(cuero);
    const tapa = new Mesh(reparte(junta(mueve(losa(W + 0.28, H + 0.34, 0.11, { esquina: 0.12, canto: 0.035, y: 0.13 }), (W + 0.28) / 2 + 0.12, 0, 0), mueve(losa(W + 0.28, H + 0.34, 0.11, { esquina: 0.12, canto: 0.035, y: 0.13 }), -(W + 0.28) / 2 - 0.12, 0, 0), new CylinderGeometry(0.34, 0.34, H + 0.3, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.42, 1).translate(0, 0.02, 0)), 1.3), cuero);
    // las esquineras y los broches de bronce
    const e: BufferGeometry[] = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) e.push(mueve(losa(0.46, 0.46, 0.13, { esquina: 0.1, canto: 0.03, y: 0.145 }), a * (W + 0.2), 0, b * (H / 2 + 0.02)));
    const metal = new Mesh(junta(...e), oro);
    for (const m of [tapa, metal]) (m.castShadow = m.receiveShadow = true), this.libro.add(m);
    const sombra = new Mesh(new PlaneGeometry(W * 2 + 2.4, H + 2).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: this.propia(sombraCuadrada()), transparent: true, opacity: 0.75, depthWrite: false }));
    sombra.position.y = 0.008;
    this.libro.add(sombra);
  }
  private propia<T extends { dispose(): void }>(x: T): T {
    this.propios.push(x);
    return x;
  }
  private ponCinta() {
    // cae desde arriba, sobre la página derecha, y su punta cuelga por la orilla de abajo
    const nu = 2, nv = 40, g = new PlaneGeometry(0.2, 1, nu, nv), m = new MeshStandardMaterial({ color: "#a8231d", roughness: 0.45, side: DoubleSide });
    this.propios.push(m);
    this.cinta = new Mesh(g, m);
    this.cinta.castShadow = this.cinta.receiveShadow = true;
    this.cinta.frustumCulled = false;
    this.cinta.visible = false;
    this.libro.add(this.cinta);
    this.halo = new Mesh(new PlaneGeometry(4.6, 3.1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: this.mancha, color: "#ffcf7a", transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, toneMapped: false }));
    this.halo.position.set(W * 0.68, 1.02, -0.42);
    this.halo.renderOrder = 4;
    this.libro.add(this.halo);
    this.haz.position.set(W * 0.6, 2.3, -0.3);
    this.libro.add(this.haz);
  }
  /** `k` de 0 a 1: la cinta baja desde el aire y se acuesta sobre la página, con una onda que se apaga. */
  private bajaCinta(k: number) {
    const g = this.cinta.geometry, p = g.getAttribute("position") as BufferAttribute, [a, b] = this.reposo(true), x0 = W * 0.33, c = this.c;
    curva(a, b, 5.2, this.lomo(), c);
    const alto = (x: number) => { const i = Math.min(NU - 1, Math.max(0, Math.floor((x / c[NU * 2]) * NU))); return c[i * 2 + 1]; }, piso = alto(x0) + 0.014;
    for (let i = 0; i < p.count; i++) {
      const u = (i % 3) / 2 - 0.5, v = Math.floor(i / 3) / 40, z = mezcla(-H / 2 - 0.1, H / 2 + 0.72, v), llega = Math.max(0, Math.min(1, k * 1.7 - v * 0.7)), cuanto = 1 - suave(llega);
      // pasada la orilla de la página, cae hasta la mesa
      const cuelga = z > H / 2 ? Math.min(1, (z - H / 2) / 0.3) : z < -H / 2 ? -1 : 0, y = cuelga > 0 ? mezcla(piso, 0.05, suave(cuelga)) : cuelga < 0 ? piso - 0.05 : piso;
      const pico = v > 0.985 ? Math.abs(u) * 0.2 : 0;
      p.setXYZ(i, x0 + u * 0.2 + Math.sin(v * 5 + 1) * 0.06 + Math.sin(v * 9 + k * 11) * 0.12 * cuanto, y + cuanto * (2.6 + 0.5 * Math.sin(v * 6 + k * 9)) + Math.abs(u) * 0.006, (z > H / 2 ? H / 2 + 0.04 + (z - H / 2) * (0.25 + 0.55 * cuelga) : z) + pico);
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
    this.cinta.visible = k > 0;
  }
  private mesa() {
    // la foto de la madera se repite cada VETA: corrida a la mitad, sus uniones quedan fuera del libro
    const VETA = 9, tabla = new Mesh(mueve(reparte(mueve(losa(34, 17, 0.5, { esquina: 0.2, canto: 0.1, y: 0 }), VETA / 2, 0, 17 / 2 - BORDE), VETA), -VETA / 2, 0, 0), this.mat.de("nogal", { tinte: "#a58a74", pulido: 0.18, relieve: 0.9 }));
    tabla.receiveShadow = true;
    this.e.mundo.add(tabla);
    // un rollo atado, el tintero con su cálamo y dos tablillas: lo que usa un escriba
    const pergamino = this.mat.liso("#dcc191", { pulido: 0.25 }), barro = this.mat.liso("#8a4a2c", { pulido: 0.3 }), palo = this.mat.de("roble", { tinte: "#8a5a34", pulido: 0.4 }), cordel = this.mat.liso("#8f2a20", { pulido: 0.3 });
    let donde: Object3D = this.e.mundo;
    const pon = (g: BufferGeometry, m: Material, x: number, y: number, z: number, giro = 0) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.rotation.y = giro; o.castShadow = o.receiveShadow = true; donde.add(o); return o; };
    const rollo = (r: number, l: number) => junta(new CylinderGeometry(r, r, l, 26).rotateZ(Math.PI / 2), new CylinderGeometry(r * 0.72, r * 0.72, l + 0.02, 20).rotateZ(Math.PI / 2));
    const vara = (r: number, l: number) => junta(new CylinderGeometry(r, r, l, 12).rotateZ(Math.PI / 2), mueve(new SphereGeometry(r * 1.9, 14, 10), l / 2, 0, 0), mueve(new SphereGeometry(r * 1.9, 14, 10), -l / 2, 0, 0));
    for (const [x, z, giro, r, l] of [[4.9, -2.5, 0.5, 0.3, 2.5], [5.35, -1.75, 0.34, 0.25, 2.1], [-5.2, 2.3, -0.9, 0.26, 2.2]] as const) {
      pon(rollo(r, l), pergamino, x, r, z, giro);
      pon(vara(0.07, l + 0.7), palo, x, r, z, giro);
      pon(new TorusGeometry(r + 0.012, 0.022, 8, 30).rotateY(Math.PI / 2), cordel, x, r, z, giro);
    }
    this.e.mundo.add(this.tintero);
    donde = this.tintero;
    pon(torno([[0, 0], [0.3, 0], [0.36, 0.06], [0.38, 0.24], [0.3, 0.38], [0.2, 0.44], [0.19, 0.5], [0.25, 0.54], [0.24, 0.57], [0.15, 0.55], [0.14, 0.4], [0, 0.38]], 34), barro, 0, 0, 0);
    pon(new CylinderGeometry(0.14, 0.14, 0.01, 20), this.mat.liso("#0d0a0c", { pulido: 0.95 }), 0, 0.47, 0);
    const calamo = pon(junta(new CylinderGeometry(0.035, 0.03, 1.5, 10), mueve(new CylinderGeometry(0.03, 0.004, 0.2, 10), 0, -0.85, 0)), this.mat.liso("#c39a55", { pulido: 0.4 }), 0.13, 0.92, -0.07);
    calamo.rotation.set(0.12, 0.3, -0.36);
  }
  private lampara() {
    const g = this.pie, barro = this.mat.de("travertino", { tinte: "#8a6a55", pulido: 0.3, relieve: 0.5 });
    // la lámpara de aceite sobre su pie, con la mecha en el pico
    const cuerpo = junta(torno([[0, 0], [0.5, 0], [0.54, 0.05], [0.42, 0.14], [0.16, 0.24], [0.13, 0.9], [0.17, 1.02], [0.44, 1.1], [0.46, 1.16], [0.3, 1.18], [0, 1.18]], 36), mueve(torno([[0, 0], [0.34, 0.02], [0.5, 0.14], [0.52, 0.24], [0.42, 0.34], [0.2, 0.4], [0.16, 0.46], [0.1, 0.44], [0.1, 0.38], [0, 0.36]], 36), 0, 1.17, 0), new CylinderGeometry(0.1, 0.19, 0.62, 18).rotateZ(-Math.PI / 2 + 0.32).translate(0.62, 1.47, 0), new TorusGeometry(0.19, 0.05, 10, 22, Math.PI * 1.2).rotateZ(Math.PI * 0.42).translate(-0.56, 1.42, 0));
    const c = new Mesh(reparte(cuerpo, 1.6), barro), mecha = new Mesh(pinta(new CylinderGeometry(0.022, 0.03, 0.14, 8), "#1d120b"), this.mat.liso("#1d120b"));
    c.castShadow = c.receiveShadow = true;
    mecha.position.set(0.93, 1.62, 0);
    const llama = new Mesh(new PlaneGeometry(0.66, 1.15).translate(0, 0.5, 0), this.llama);
    llama.name = "llama";
    llama.position.set(0.93, 1.6, 0);
    llama.renderOrder = 6;
    const halo = new Mesh(new PlaneGeometry(6, 6), new MeshBasicMaterial({ map: this.mancha, color: "#ff9a40", transparent: true, opacity: 0.26, blending: AdditiveBlending, depthWrite: false, toneMapped: false }));
    halo.name = "halo";
    halo.position.set(0.93, 1.95, 0);
    halo.renderOrder = 5;
    g.add(c, mecha, llama, halo);
    g.rotation.y = -0.35;
    this.e.mundo.add(g);
    this.e.mundo.add(this.lumbre);
  }
  private hacePolvo() {
    const n = 150, g = new BufferGeometry(), v = new Float32Array(n * 3), s = new Float32Array(n);
    for (let i = 0; i < n; i++) v.set([(suerte(i) - 0.5) * 11, 0.5 + suerte(i + 200) * 4.4, (suerte(i + 400) - 0.5) * 7.5], i * 3), (s[i] = suerte(i + 600));
    g.setAttribute("position", new BufferAttribute(v, 3));
    g.setAttribute("aS", new BufferAttribute(s, 1));
    this.polvo = new Points(g, new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: this.uPolvo,
      vertexShader: "uniform float uT, uTam, uFuerza; attribute float aS; varying float vA; void main() { vec3 p = position; float t = uT * (0.12 + aS * 0.12); p.x += sin(t * 2.1 + aS * 40.0) * 0.5 + sin(t * 5.0 + aS * 9.0) * 0.12; p.y = 0.4 + mod(p.y + t * 0.9, 4.6); p.z += cos(t * 1.7 + aS * 70.0) * 0.4; vec4 m = modelViewMatrix * vec4(p, 1.0); float luz = exp(-pow(length(p.xz - vec2(-2.0, -1.4)) * 0.24, 2.0)) + 0.16; vA = luz * uFuerza * (0.35 + 0.65 * abs(sin(t * 6.0 + aS * 30.0))) * smoothstep(0.4, 1.0, p.y) * smoothstep(5.0, 3.6, p.y); gl_Position = projectionMatrix * m; gl_PointSize = uTam * (0.5 + aS) * 54.0 / -m.z; }",
      fragmentShader: "varying float vA; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.8, 0.5) * vA * pow(max(0.0, 1.0 - r), 1.8), 1.0); }",
    }));
    this.polvo.frustumCulled = false;
    this.polvo.renderOrder = 7;
    this.e.mundo.add(this.polvo);
  }

  // ---------------------------------------------------------------- lo que pasa
  pon(d: DatoLibro, primera: boolean) {
    const nueva = d.ronda !== this.ronda, antes = this.fase;
    this.fase = d.fase;
    if (nueva || primera) {
      this.ronda = d.ronda;
      // cada cita está en otra parte del libro: las hojas pasan hacia allá
      const a = 0.16 + 0.68 * suerte(d.ronda * 1.7 + 3);
      this.va = a >= this.lugar ? 1 : -1;
      this.meta = a;
    }
    // la primera hoja sale enseguida
    if (d.fase === "buscando" && antes !== "buscando") this.sigue = 0;
    if (this.e.quieto || primera) (this.lugar = this.meta), this.acomoda();
    if (d.fase === "hallado" && antes !== "hallado") this.halla(d.hallado === true);
    else if (d.fase !== "hallado") this.olvida(d.fase === "fin");
    this.e.pide();
  }
  private vez = 0;
  private halla(alguien: boolean) {
    const v = ++this.vez, e = this.e;
    this.cinta.material.color.set(alguien ? "#a8231d" : "#6d5646");
    const brilla = alguien ? 1 : 0.42;
    if (e.quieto) return (this.cae.value = 1), (this.luzPagina.value = brilla), this.dibuja();
    e.anima(900, (k) => { if (v === this.vez) this.cae.value = k; }, undefined, 260);
    e.anima(800, (k) => { if (v === this.vez) this.luzPagina.value = suave(k) * brilla; }, undefined, 560);
    if (alguien) for (let i = 0; i < 3; i++) chispas(e, this.mancha, new Vector3(W * (0.45 + i * 0.22), 1, -0.5 + (i % 2) * 0.5), { cuantas: 16, color: "#ffdf95", tam: 0.16, fuerza: 0.9, ms: 1500, espera: 620 + i * 130 });
  }
  private olvida(fin: boolean) {
    const v = ++this.vez, de = this.cae.value, luz = this.luzPagina.value, a = fin ? 0.55 : 0;
    this.e.anima(this.e.quieto ? 0 : 420, (k) => {
      if (v !== this.vez) return;
      if (!fin) this.cae.value = de * (1 - k);
      this.luzPagina.value = mezcla(luz, a, k);
      if (this.e.quieto) this.dibuja();
    });
  }
  private paso = (dt: number): boolean => {
    this.junto += dt;
    // buscando, a toda la velocidad del aparato; quieto, a 30 cuadros por segundo
    const corre = this.fase === "buscando" || this.van.some((h) => h.t >= 0);
    if (!corre && this.junto < 30) return false;
    this.calidad.cuida(this.junto, corre ? 16.7 : 33.4);
    const s = Math.min(60, this.junto) / 1000;
    this.junto = 0;
    this.t += s;
    const busca = this.fase === "buscando" ? 1 : 0;
    this.prisa += (busca - this.prisa) * Math.min(1, s * (busca ? 3 : 5));
    // sale otra hoja cada tanto; en «preparar», una de vez en cuando
    this.sigue -= s;
    if (this.sigue <= 0 && (busca || this.fase === "preparar")) {
      const h = this.van.find((x) => x.t < 0);
      if (h) {
        h.t = 0;
        h.s = Math.random();
        h.v = busca ? mezcla(1.55, 2.2, h.s) : 0.7;
        this.sigue = busca ? 0.07 + h.s * 0.05 : 2.6 + h.s * 2;
      }
      // cuando llega a la parte que buscaba, sigue hojeando alrededor
      if (busca && Math.abs(this.meta - this.lugar) < 0.02) (this.meta = Math.max(0.16, Math.min(0.84, this.meta + (this.va > 0 ? -1 : 1) * (0.2 + Math.random() * 0.25)))), (this.va = this.meta > this.lugar ? 1 : -1);
    }
    for (const h of this.van) if (h.t >= 0 && (h.t += s * h.v * (busca ? 1 : 1.15)) >= 1) h.t = -1;
    if (corre) {
      this.lugar += Math.sign(this.meta - this.lugar) * Math.min(Math.abs(this.meta - this.lugar), s * (busca ? 0.12 : 0.3));
      this.e.renderer.shadowMap.needsUpdate = true;
    }
    this.dibuja(corre);
    return true;
  };
  private dibuja(corre = true) {
    if (corre) this.acomoda(), this.ponVuelo();
    this.hojas.scale.x = this.va > 0 ? 1 : -1;
    if (this.cae.value > 0 || this.cinta.visible) this.bajaCinta(this.cae.value);
    const u = this.luzPagina.value, t = this.t, tiembla = 1 + 0.05 * Math.sin(t * 9.3) + 0.035 * Math.sin(t * 15.1);
    this.halo.material.opacity = u * 0.22;
    this.haz.intensity = u * 3.2;
    this.lumbre.intensity = mezcla(11, 24, this.hora) * tiembla;
    this.llama.userData.t.value = t;
    this.uPolvo.uT.value = t;
    this.uPolvo.uFuerza.value = 0.55 + this.prisa * 0.75 + u * 0.35;
  }
  noche(si: boolean, ms: number) {
    const de = this.hora, a = si ? 1 : 0;
    this.e.anima(ms, (k) => {
      const n = (this.hora = mezcla(de, a, k)), e = this.e;
      // de día entra luz por la ventana; de noche casi todo lo alumbra la lámpara
      e.sol.intensity = mezcla(3.1, 0.75, n);
      e.sol.color.set("#ffe4bf").lerp(new Color("#9db2ff"), n);
      e.scene.environmentIntensity = mezcla(0.6, 0.2, n);
      e.scene.backgroundIntensity = mezcla(0.9, 0.42, n);
      if (this.claro) this.claro.intensity = mezcla(0.5, 0.12, n);
      this.dibuja(false);
      e.pide();
    });
    if (!ms) this.e.avanza(0);
  }
  encuadra(o: Orillas, ms: number) {
    const e = this.e, a = e.ancho / e.alto, parado = a < 0.9;
    this.uPolvo.uTam.value = Math.min(2, devicePixelRatio || 1) * Math.max(0.55, e.alto / 800);
    this.calidad.pon();
    this.pie.position.set(parado ? -2.7 : -5.3, 0, parado ? -3.65 : -2.9);
    this.lumbre.position.set(parado ? -1.3 : -3.7, 3.5, parado ? -2.4 : -1.3);
    this.tintero.position.set(parado ? 2.6 : 4.35, 0, parado ? 3.7 : 1.35);
    const w = parado ? W + 0.5 : mezcla(W + 0.7, W + 1.9, Math.min(1, Math.max(0, (a - 1.35) / 0.3))), ps = [new Vector3(-w, 0, H / 2 + 0.35), new Vector3(w, 0, H / 2 + 0.35), new Vector3(-w, 0.6, -H / 2 - 0.3), new Vector3(w, 0.6, -H / 2 - 0.3), new Vector3(-w, 1.9, -1.6)];
    // en una franja ancha, el libro se acerca y su orilla de abajo queda detrás de la pregunta
    const franja = a > 2.6;
    if (franja) ps.splice(0, ps.length, new Vector3(-w, 0.6, -H / 2 - 0.1), new Vector3(w, 0.6, -H / 2 - 0.1), new Vector3(0, 0.5, H * 0.36));
    if (parado) ps.push(new Vector3(-2, 2.6, -3.65), new Vector3(2.6, 0, 4.1));
    e.encuadra(ps, { alto: parado ? 52 : mezcla(44, 36, Math.min(1, Math.max(0, (a - 1.3) / 0.3))), giro: 0 }, franja ? { arriba: o.arriba * 0.4, abajo: o.abajo, lados: 0 } : { arriba: o.arriba + 4, abajo: o.abajo + 4, lados: o.lados }, ms);
    this.cuadra();
    for (const n of ["llama", "halo"]) e.mundo.traverse((x: Object3D) => { if (x.name === n) x.quaternion.copy(x.parent!.getWorldQuaternion(x.quaternion.clone()).invert().multiply(e.camara.quaternion)); });
  }
  suelta() {
    this.soltada = true;
    this.e.alPaso = null;
    this.e.scene.traverse((o) => ((o as Mesh).material as Material | undefined)?.dispose?.());
    for (const x of [this.mancha, this.llama, this.e.sol.shadow, ...this.propios]) x.dispose();
    this.mat.suelta();
  }
}
