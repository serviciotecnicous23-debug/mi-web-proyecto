/**
 * La mesa de pool en 3D (docs/pool.md): apuntar con el dedo, jalar el taco, mover la blanca, y ver rodar las bolas. Cada tiro se vuelve a
 * calcular aquí con la misma física del servidor (`Billar`), cuadro por cuadro; al final las bolas quedan donde dice la partida.
 */
import { BufferAttribute, BufferGeometry, CircleGeometry, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, RingGeometry, Vector3, type MeshPhysicalMaterial } from "three";
import { ANCHO, Billar, EFECTO_MAX, LARGO, PASO, R, TRONERAS, VUELTA, bola, haciaDonde, rumbo, velocidad, type Golpe } from "@shared/mesa/pool-fisica";
import { AVISO_MS, LINEA, UNO, vaPor, type Pano, type Puesta, type UltimoTiro } from "@shared/mesa/pool-reglas";
import { chispas } from "./destellos";
import { mezcla, sale, suave, tramo, type Escena, type Mirada, type Orillas, type Pose } from "./escena";
import type { Mesa3D } from "./Lienzo";
import { Materiales, redondel } from "./materiales";
import { dondeCabe, preve, type Punto } from "./pool-mira";
import { E, LARGO_TACO, ORILLA, PANOS, aqui, hazBola, hazMesa, hazSalon, hazTaco, type Mueble } from "./pool-piezas";
import { poolSonido } from "./pool-sonido";

export type Mira = "3d" | "arriba" | "taco";
/** Lo que se puede hacer ahora en la mesa. */
export type Turno = { /** Apunto yo. */ mio: boolean; de: 0 | 1; mano: null | "linea" | "libre"; larga: boolean; buenas: number[]; /** Hay que tocar una tronera. */ canta: boolean };

const TINTES = ["#8c2230", "#1d4f8f"];
const ALTO_BOLA = R;
/** Lo que se aparta el taco de la blanca sin jalar, y jalado del todo (metros). */
const CERCA = 0.014, JALADO = 0.26;

/** Una raya sobre el paño que se desvanece. */
class Raya {
  private static MAX = 160;
  private pos = new Float32Array(Raya.MAX * 6);
  private col = new Float32Array(Raya.MAX * 8);
  private g = new BufferGeometry();
  readonly mesh: Mesh<BufferGeometry, MeshBasicMaterial>;
  constructor(grupo: Group) {
    const ix: number[] = [];
    for (let i = 0; i < Raya.MAX - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    this.g.setAttribute("position", new BufferAttribute(this.pos, 3));
    this.g.setAttribute("color", new BufferAttribute(this.col, 4));
    this.g.setIndex(ix);
    this.mesh = new Mesh(this.g, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, side: 2 }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 3;
    this.mesh.visible = false;
    grupo.add(this.mesh);
  }
  /** `de` y `a`: qué tan clara empieza y termina. */
  pinta(ps0: Punto[], ancho: number, de: number, a: number, color = "#ffffff") {
    const ps = ps0.filter((p, i) => !i || Math.hypot(p[0] - ps0[i - 1][0], p[1] - ps0[i - 1][1]) > 1e-4).slice(0, Raya.MAX), n = ps.length;
    this.mesh.visible = n > 1;
    if (n < 2) return;
    const c = new Color(color), l = [0];
    for (let i = 1; i < n; i++) l.push(l[i - 1] + Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]));
    for (let i = 0; i < n; i++) {
      const p = ps[Math.max(0, i - 1)], q = ps[Math.min(n - 1, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], m = Math.hypot(dx, dy) || 1, nx = (-dy / m) * ancho, ny = (dx / m) * ancho, k = mezcla(de, a, l[i] / l[n - 1]);
      for (const s of [0, 1]) {
        const e = s ? 1 : -1, j = i * 2 + s;
        this.pos.set([(ps[i][0] + nx * e) * E, 0.0011 * E, -(ps[i][1] + ny * e) * E], j * 3);
        this.col.set([c.r, c.g, c.b, k], j * 4);
      }
    }
    this.g.setDrawRange(0, (n - 1) * 6);
    this.g.getAttribute("position").needsUpdate = true;
    this.g.getAttribute("color").needsUpdate = true;
  }
  quita() {
    this.mesh.visible = false;
  }
}

type Corre = { b: Billar; t: number; visto: number; u: UltimoTiro; final: Puesta[]; fin: () => void; quieta: number; lento: number; /** La bola que gana: cuándo cae y en cuál (se ve en cámara lenta). */ gana: { t: number; en: number; va: boolean } | null };

export class MesaPool implements Mesa3D {
  private M = new Materiales();
  private mueble: Mueble;
  private salon: ReturnType<typeof hazSalon>;
  private bolas = new Map<number, Mesh<BufferGeometry, MeshPhysicalMaterial>>();
  private manchas = new Map<number, Mesh>();
  private tacos: Group[];
  private rayas: { va: Raya; sigue: Raya; otra: Raya };
  private fantasma: Mesh<BufferGeometry, MeshBasicMaterial>;
  private relleno: Mesh<BufferGeometry, MeshBasicMaterial>;
  private luces: Mesh<BufferGeometry, MeshBasicMaterial>[] = [];
  private asa: Mesh<BufferGeometry, MeshBasicMaterial>;
  private zona: Mesh<BufferGeometry, MeshBasicMaterial>;
  private sueltos: { dispose(): void }[] = [];
  private orillas: Orillas = { arriba: 0, abajo: 0, lados: 0 };
  readonly lista: Promise<unknown>;

  /** Dónde está cada bola ahora (centésimas de milímetro). */
  private puestas: Puesta[] = [];
  private turno: Turno = { mio: false, de: 0, mano: null, larga: true, buenas: [], canta: false };
  private corre: Corre | null = null;
  private ola = 0;
  private cantada: number | null = null;
  private mira_: Mira = "3d";
  /** Está mirando desde el taco (la cámara sigue el rumbo). */
  private atras = false;
  /** Cuánto se baja la culata para que no tape la vista (1: la cámara está detrás del taco). */
  private bajo = 0;
  private viaje = 0;
  /** Con la blanca en la mano, la mesa se ve entera hasta que la deja puesta. */
  private colocada = false;
  private dedo: { id: number; x: number; y: number; ux: number; ang: number; movio: boolean; que: "apunta" | "mueve"; px: number; py: number; /** Moviendo la blanca: la bola a la que apuntaba, para seguir mirándola. */ fija: number | null } | null = null;
  /** El tiro que se está preparando. */
  a = 0;
  f = 0;
  l = 0;
  h = 0;

  /** Cambió la puntería, la blanca de sitio o lo jalado. */
  alApuntar?: () => void;
  alCaer?: (n: number, en: number) => void;
  /** Cayó la que da la victoria. */
  alGanar?: () => void;
  alCantar?: (t: number) => void;
  /** Tocó la mesa sin poder (no le toca). */
  alTocar?: () => void;

  constructor(private e: Escena) {
    // en un teléfono lento las bolas no se quedan atrás: saltan
    e.salto = 250;
    e.camara.near = 0.3;
    e.camara.far = 90;
    e.sol.position.set(-4.5, 18, 3);
    e.sol.angle = 0.44;
    e.sol.penumbra = 0.75;
    e.sol.intensity *= 1.12;
    e.sol.shadow.radius = 3;
    this.mueble = hazMesa(this.M);
    this.salon = hazSalon(this.M);
    e.mundo.add(this.mueble.grupo, this.salon.grupo);
    const g = new Group(), mancha = redondel("rgba(0,0,0,.62)", "rgba(0,0,0,0)");
    e.mundo.add(g);
    const sombra = new MeshBasicMaterial({ map: mancha, transparent: true, depthWrite: false }), plano = new PlaneGeometry(R * 2.9 * E, R * 2.9 * E).rotateX(-Math.PI / 2);
    this.sueltos.push(mancha, sombra);
    const esfera = hazBola(0);
    for (let n = 0; n < 16; n++) {
      const b = n ? hazBola(n, esfera.geometry) : esfera, m = new Mesh(plano, sombra);
      b.quaternion.setFromAxisAngle(new Vector3(0.3, 1, 0.2).normalize(), n * 1.7).premultiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -0.9));
      b.visible = m.visible = false;
      m.renderOrder = 2;
      g.add(b, m);
      this.bolas.set(n, b);
      this.manchas.set(n, m);
      this.sueltos.push(b.material, b.material.map!);
    }
    this.tacos = TINTES.map((c) => hazTaco(c));
    for (const t of this.tacos) {
      t.visible = false;
      t.rotation.order = "YZX";
      g.add(t);
    }
    this.rayas = { va: new Raya(g), sigue: new Raya(g), otra: new Raya(g) };
    const plana = (forma: BufferGeometry, color: string, opacity: number, orden = 3) => {
      const m = new Mesh(forma.rotateX(-Math.PI / 2), new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false }));
      m.renderOrder = orden;
      m.visible = false;
      g.add(m);
      this.sueltos.push(m.material);
      return m;
    };
    this.fantasma = plana(new RingGeometry(R * 0.86 * E, R * E, 40), "#ffffff", 0.95);
    this.relleno = plana(new CircleGeometry(R * 0.86 * E, 32), "#ffffff", 0.16);
    this.asa = plana(new RingGeometry(R * 1.6 * E, R * 1.86 * E, 44), "#ffe2a0", 0.9);
    this.zona = plana(new PlaneGeometry((LARGO + LINEA / UNO) * E, ANCHO * 2 * E), "#ffffff", 0.07, 1);
    this.zona.position.copy(aqui((-LARGO + LINEA / UNO) / 2, 0, 0.0007));
    for (let i = 0; i < 15; i++) this.luces.push(plana(new RingGeometry(R * 1.1 * E, R * 1.42 * E, 36), "#fff3cf", 0.5, 2));
    e.lienzo.addEventListener("wheel", this.rueda_, { passive: false });
    this.lista = this.M.listas();
  }

  /** El color del paño y de las bandas. */
  viste(p: Pano) {
    const { pano, bandas } = this.mueble;
    pano.color.set(PANOS[p]);
    bandas.color.set(PANOS[p]).multiplyScalar(0.92);
    // (en la sombra el paño sigue siendo de su color, no negro)
    for (const m of [pano, bandas]) m.emissive.copy(m.color).multiplyScalar(0.2);
    this.e.pide();
  }

  // ---------------------------------------------------------------- la cámara
  /** La mesa va a lo alto si el hueco que le dejan es más alto que ancho. */
  private get parado() {
    const o = this.orillas;
    return this.e.alto - o.arriba - o.abajo > this.e.ancho - o.lados * 2;
  }
  encuadra(o: Orillas, ms = 850) {
    this.orillas = o;
    this.encara(ms);
  }
  mira(v: Mira, ms = 850) {
    this.mira_ = v;
    this.repinta();
    this.late();
    this.encara(ms);
  }
  /** La blanca se puede arrastrar. Detrás del taco, ya puesta, el dedo solo apunta: para moverla otra vez, se cambia de vista. */
  private get enMano() {
    return !!this.turno.mano && !(this.mira_ === "taco" && this.colocada);
  }
  /** Lleva la cámara a donde toca: la mesa entera, o detrás del taco si apunto yo. */
  private encara(ms: number) {
    const e = this.e, o = this.orillas, atras = this.mira_ === "taco" && this.turno.mio && !this.corre && (!this.turno.mano || this.colocada), parado = this.parado, giro = parado ? -90 : 0;
    this.mueble.emblema.rotation.z = parado ? -Math.PI / 2 : 0;
    this.atras = false;
    const fov0 = e.camara.fov, fov1 = atras ? (parado ? 54 : 36) : 27, bajo0 = this.bajo, bajo1 = atras ? 1 : 0, viaje = ++this.viaje;
    if (fov0 !== fov1 || bajo0 !== bajo1)
      e.anima(ms, (k) => {
        // (si ya va para otro lado, manda el último viaje)
        if (this.viaje !== viaje) return;
        e.camara.fov = mezcla(fov0, fov1, suave(k));
        this.bajo = mezcla(bajo0, bajo1, suave(k));
        if (!this.corre) this.miTaco();
      });
    if (atras) {
      const p = this.detras();
      // por el lado corto
      const v = e.vista;
      p.giro = v.giro + ((((p.giro - v.giro) % 360) + 540) % 360) - 180;
      return e.lleva(p, ms, () => ((this.atras = true), this.encamina()));
    }
    const m: Mirada = this.mira_ === "arriba" ? { alto: 90, giro } : { alto: parado ? 63 : 55, giro };
    const x = LARGO + ORILLA, y = ANCHO + ORILLA, puntos = [-1, 1].flatMap((a) => [-1, 1].map((b) => aqui(a * x, b * y, 0.045)));
    if (this.mira_ !== "arriba") puntos.push(...(parado ? [aqui(-x, y, -0.14), aqui(-x, -y, -0.14)] : [aqui(x, -y, -0.14), aqui(-x, -y, -0.14)]));
    // (se mide ya con el ángulo de llegada)
    e.camara.fov = fov1;
    const pose = e.resuelve(puntos, m, o);
    e.camara.fov = fov0;
    const v = e.vista;
    pose.giro = v.giro + ((((giro - v.giro) % 360) + 540) % 360) - 180;
    e.lleva(pose, ms);
  }
  /** Detrás de la blanca, mirando a donde apunta. */
  private detras(): Pose {
    const [, x, y] = this.puestas[0] ?? [0, 0, 0], [c, s] = rumbo(this.a), px = x / UNO, py = y / UNO;
    const cerca = this.parado ? 0.5 : 0.62, sube = this.parado ? 0.3 : 0.25, lejos = 0.55, atras = cerca + lejos;
    return {
      alto: (Math.atan2(sube, atras) * 180) / Math.PI, giro: (Math.atan2(-c, s) * 180) / Math.PI, dist: Math.hypot(atras, sube) * E, dx: 0,
      dy: ((this.orillas.abajo - this.orillas.arriba) / this.e.alto) * 0.9, mira: aqui(px + c * lejos, py + s * lejos, 0.02),
    };
  }
  private encamina() {
    if (this.atras) this.e.ponte(this.detras());
  }

  // ---------------------------------------------------------------- poner la mesa
  /** Deja las bolas donde están en la partida, sin movimiento. */
  pon(mesa: Puesta[]) {
    this.termina();
    this.puestas = mesa.map((p) => [...p] as Puesta);
    const hay = new Map(mesa.map((p) => [p[0], p]));
    this.bolas.forEach((b, n) => {
      const p = hay.get(n);
      b.visible = this.manchas.get(n)!.visible = !!p;
      b.scale.setScalar(1);
      if (p) this.situa(n, p[1] / UNO, p[2] / UNO);
    });
    this.repinta();
  }
  private situa(n: number, x: number, y: number, alto = 0) {
    this.bolas.get(n)!.position.copy(aqui(x, y, ALTO_BOLA + alto));
    const m = this.manchas.get(n)!;
    m.position.copy(aqui(x + 0.004, y - 0.003, 0.0009));
    m.scale.setScalar(1 + alto * 5);
  }
  /** Dónde está la blanca (para mandar el tiro con la blanca en la mano). */
  get blanca(): { x: number; y: number } {
    const p = this.puestas[0];
    return { x: p[1], y: p[2] };
  }

  /** Ya dejó la blanca donde quería: la cámara puede bajar al taco. */
  coloca() {
    this.colocada = true;
    this.repinta();
    this.late();
    if (this.mira_ === "taco") this.encara(800);
  }
  /** Pone la blanca en ese sitio (ver otra vez el tiro la había devuelto a donde quedó). */
  ponBlanca({ x, y }: { x: number; y: number }) {
    const b = this.puestas[0];
    b[1] = x;
    b[2] = y;
    this.situa(0, x / UNO, y / UNO);
  }
  /** De quién es el turno y qué puede hacer. */
  toca(t: Turno) {
    const antes = this.turno;
    this.turno = t;
    if (!t.mio) this.colocada = false;
    this.dedo = null;
    if (!t.mio) this.f = 0;
    this.repinta();
    if (antes.mio !== t.mio && this.mira_ === "taco") this.encara(700);
    this.late();
  }
  /** Mientras algo lata o ruede, se avanza en cada cuadro. */
  private late() {
    const vivo = !!this.corre || (this.turno.mio && (this.enMano || (this.turno.canta && this.cantada === null))) || this.otro !== null;
    this.e.alPaso = vivo ? this.paso : null;
    this.e.pide();
  }
  canta(t: number | null) {
    this.cantada = t;
    this.repinta();
    this.late();
  }

  // ---------------------------------------------------------------- apuntar
  /** Gira el rumbo (en pasos de `VUELTA`). */
  gira(d: number) {
    if (!this.turno.mio) return;
    this.ponRumbo(this.a + d);
  }
  ponRumbo(a: number) {
    this.a = ((Math.round(a) % VUELTA) + VUELTA) % VUELTA;
    this.cambio();
  }
  efecto(l: number, h: number) {
    this.l = l;
    this.h = h;
    this.cambio();
  }
  /** Cuánto se jaló el taco (0 a 1000). */
  jala(f: number) {
    this.f = Math.round(f);
    this.cambio();
  }
  private cambio() {
    this.repinta();
    this.encamina();
    this.alApuntar?.();
  }
  get golpe(): Golpe {
    return { a: this.a, f: Math.max(1, this.f), l: this.l, h: this.h };
  }

  /** El rival apunta en vivo: [rumbo, jalado, x, y, lado, alto]. Sin `x`, `y`, la blanca está donde quedó. */
  private otro: { a: number; f: number; x: number; y: number; l: number; h: number; va: number[] } | null = null;
  apuntaOtro(d: number[] | null) {
    if (!d || this.corre || this.turno.mio) {
      if (this.otro) (this.otro = null), this.late();
      return;
    }
    const { x: bx, y: by } = this.puestas.length ? this.blanca : { x: 0, y: 0 }, dentro = (v: number, m: number) => Math.max(-m * UNO, Math.min(m * UNO, v));
    const a = d[0], f = d[1] ?? 0, x = dentro(d[2] ?? bx, LARGO), y = dentro(d[3] ?? by, ANCHO), l = d[4] ?? 0, h = d[5] ?? 0;
    if (!this.otro) this.otro = { a, f, x, y, l, h, va: [] };
    this.otro.va = [a, f, x, y, l, h];
    this.late();
  }

  /** Vuelve a dibujar el taco, la guía y las marcas. */
  private repinta() {
    const t = this.turno, b = this.puestas[0], guia = t.mio && !this.corre && !!b;
    // (mientras rueda un tiro se ve qué tronera cantó quien lo hizo)
    const dicha = this.corre ? this.corre.u.canto : this.cantada;
    for (const r of Object.values(this.rayas)) r.quita();
    this.fantasma.visible = this.relleno.visible = this.asa.visible = this.zona.visible = false;
    for (const x of this.luces) x.visible = false;
    this.mueble.aros.forEach((x, i) => {
      x.visible = this.corre ? dicha === i : guia && t.canta;
      x.material.opacity = dicha === i ? 1 : 0.34;
      x.material.color.set(dicha === i ? "#ffc94d" : "#fff1cf");
    });
    if (!this.corre) for (const x of this.tacos) x.visible = false;
    if (guia) {
      this.miTaco();
      const p = preve(this.puestas, { a: this.a, f: this.f || 430, l: this.l, h: this.h }, t.larga), mala = p.n !== null && !t.buenas.includes(p.n);
      this.rayas.va.pinta(p.va, 0.0021, 0.95, 0.8, mala ? "#ffb3a3" : "#ffffff");
      if (p.toca) {
        this.fantasma.position.copy(aqui(...p.toca, 0.0013));
        this.relleno.position.copy(this.fantasma.position);
        this.fantasma.material.color.set(mala ? "#ff7a62" : "#ffffff");
        this.relleno.material.color.set(mala ? "#ff7a62" : "#ffffff");
        this.fantasma.visible = this.relleno.visible = true;
        if (!mala) this.rayas.otra.pinta(p.otra, 0.0027, 1, t.larga ? 0.12 : 0.4, "#ffe08a");
        this.rayas.sigue.pinta(p.sigue, 0.0016, 0.6, 0.05);
      }
      let i = 0;
      // (con la mesa abierta valen casi todas: no hace falta señalarlas)
      if (t.buenas.length < 8) for (const [n, x, y] of this.puestas) if (n && t.buenas.includes(n)) (this.luces[i].visible = true), this.luces[i++].position.copy(aqui(x / UNO, y / UNO, 0.0008));
      if (this.enMano) {
        this.asa.visible = true;
        this.asa.position.copy(aqui(b[1] / UNO, b[2] / UNO, 0.0012));
        this.zona.visible = t.mano === "linea";
      }
    }
    this.e.pide();
  }

  /** El mío, mientras apunto. */
  private miTaco() {
    const t = this.turno, b = this.puestas[0];
    if (t.mio && b) this.taco(t.de, b[1] / UNO, b[2] / UNO, this.a, this.f / 1000, this.l, this.h);
  }
  /**
   * Pone un taco detrás de la blanca: la culata sube lo justo para no tocar la banda ni otras bolas. Con la cámara detrás sube menos (si no,
   * le tapa a uno a dónde apunta) y la punta pega un poco más arriba, que es como se libra la banda.
   */
  private taco(de: number, x: number, y: number, a: number, jalado: number, l: number, h: number, mas = 0, bajo = this.bajo) {
    const t = this.tacos[de], [c, s] = rumbo(a), el = (l / 100) * EFECTO_MAX * R, eh = (h / 100) * EFECTO_MAX * R;
    const alto = R + eh;
    let sube = 0.052;
    const falta = (d: number, hasta: number) => d > 0.005 && (sube = Math.max(sube, (hasta - alto) / d));
    // la banda de atrás
    const dx = c > 1e-6 ? (x + LARGO) / c : c < -1e-6 ? (x - LARGO) / c : 9, dy = s > 1e-6 ? (y + ANCHO) / s : s < -1e-6 ? (y - ANCHO) / s : 9;
    falta(Math.max(0.03, Math.min(dx, dy)), 0.068);
    for (const [n, bx, by] of this.puestas) {
      if (!n) continue;
      const px = bx / UNO - x, py = by / UNO - y, d = -(px * c + py * s), lado = Math.abs(px * s - py * c);
      if (d > R && d < LARGO_TACO && lado < R + 0.014) falta(d - R * 0.7, 2 * R + 0.014);
    }
    const pide = Math.min(sube, 1.1), cuesta = Math.min(pide, mezcla(1.1, this.parado ? 0.44 : 0.27, bajo));
    const punta = Math.max(eh, Math.min(0.75 * R, eh + Math.min(0.5 * R, (pide - cuesta) * 0.03)));
    const atras = Math.sqrt(Math.max(0, R * R - el * el - punta * punta)) + CERCA + jalado * JALADO + mas;
    t.position.copy(aqui(x + s * el - c * atras, y - c * el - s * atras, R + punta + cuesta * (atras - R) * 0.9));
    t.rotation.set(0, (a / VUELTA) * Math.PI * 2, -Math.atan(cuesta));
    t.visible = true;
  }

  // ---------------------------------------------------------------- el dedo
  private en(x: number, y: number): Punto {
    const p = this.e.enMesa(x, y, ALTO_BOLA * E);
    return [p.x / E, -p.z / E];
  }
  private aPixeles(p: Vector3) {
    const r = this.e.lienzo.getBoundingClientRect(), q = this.e.proyecta(p);
    return { x: q.x + r.left, y: q.y + r.top };
  }
  private angulo(x: number, y: number) {
    const [px, py] = this.en(x, y), b = this.puestas[0];
    return { ang: Math.atan2(py - b[2] / UNO, px - b[1] / UNO), d: Math.hypot(px - b[1] / UNO, py - b[2] / UNO) };
  }
  baja(ev: PointerEvent) {
    // un toque mientras ruedan las bolas: más rápido
    if (this.corre) return void (this.corre.lento = Math.min(this.corre.lento, 0.36));
    if (!this.turno.mio || !this.puestas.length) return this.alTocar?.();
    if (this.dedo) return;
    const b = this.puestas[0], q = this.aPixeles(aqui(b[1] / UNO, b[2] / UNO, R));
    if (this.turno.canta) {
      let cual = -1, d = 34;
      TRONERAS.forEach((t, i) => {
        const s = aqui(t.x, t.y, 0.03), p = this.aPixeles(s), l = Math.hypot(p.x - ev.clientX, p.y - ev.clientY);
        // (desde el taco hay troneras a la espalda: esas no se ven ni se tocan)
        if (l < d && s.project(this.e.camara).z < 1) (d = l), (cual = i);
      });
      if (cual >= 0) return void this.alCantar?.(cual);
    }
    const mueve = this.enMano && Math.hypot(q.x - ev.clientX, q.y - ev.clientY) < 42, [px, py] = this.en(ev.clientX, ev.clientY);
    this.dedo = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, ux: ev.clientX, ang: this.angulo(ev.clientX, ev.clientY).ang, movio: false, que: mueve ? "mueve" : "apunta", px: b[1] / UNO - px, py: b[2] / UNO - py, fija: mueve ? preve(this.puestas, { ...this.golpe, f: 430, l: 0, h: 0 }, false).n : null };
  }
  arrastra(ev: PointerEvent) {
    const d = this.dedo;
    if (!d || d.id !== ev.pointerId) return;
    if (!d.movio && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 5) return;
    if (!d.movio) (d.movio = true), (d.ux = ev.clientX), (d.ang = this.angulo(ev.clientX, ev.clientY).ang);
    if (d.que === "mueve") {
      const [px, py] = this.en(ev.clientX, ev.clientY), [x, y] = dondeCabe({ mesa: this.puestas, mano: this.turno.mano }, (px + d.px) * UNO, (py + d.py) * UNO), b = this.puestas[0];
      if (b[1] === x && b[2] === y) return;
      b[1] = x;
      b[2] = y;
      this.situa(0, x / UNO, y / UNO, 0.012);
      const a = d.fija && this.puestas.find(([n]) => n === d.fija);
      if (a) this.a = haciaDonde(a[1] - x, a[2] - y);
      return this.cambio();
    }
    if (this.atras) {
      // desde el taco: de lado a lado, despacio
      this.gira((-(ev.clientX - d.ux) * VUELTA) / (360 * 11));
      d.ux = ev.clientX;
      return;
    }
    const { ang, d: lejos } = this.angulo(ev.clientX, ev.clientY);
    let da = ang - d.ang;
    if (da > Math.PI) da -= 2 * Math.PI;
    if (da < -Math.PI) da += 2 * Math.PI;
    d.ang = ang;
    // pegado a la bola el dedo giraría muchísimo: se frena
    this.gira(((da * VUELTA) / (2 * Math.PI)) * Math.min(1, lejos / 0.2));
  }
  sube(ev: PointerEvent) {
    const d = this.dedo;
    if (!d || d.id !== ev.pointerId) return;
    this.dedo = null;
    if (d.que === "mueve") {
      const b = this.puestas[0];
      this.situa(0, b[1] / UNO, b[2] / UNO);
      if (d.movio) poolSonido.pone();
      return this.repinta();
    }
    if (d.movio || ev.type === "pointercancel") return;
    // (desde el taco se ve más allá de la mesa: ahí no hay a dónde apuntar)
    if (!this.e.enMesa(ev.clientX, ev.clientY, ALTO_BOLA * E).y) return;
    // un toque: apunta ahí; si es una bola, derecho a su centro
    const [px, py] = this.en(ev.clientX, ev.clientY), b = this.puestas[0];
    if (Math.hypot(px - b[1] / UNO, py - b[2] / UNO) < R * 1.3) return;
    let cerca = R * 1.7, [x, y] = [px * UNO, py * UNO];
    for (const [n, bx, by] of this.puestas) {
      const l = Math.hypot(px - bx / UNO, py - by / UNO);
      if (n && l < cerca) (cerca = l), ([x, y] = [bx, by]);
    }
    this.ponRumbo(haciaDonde(x - b[1], y - b[2]));
  }
  private rueda_ = (ev: WheelEvent) => {
    if (!this.turno.mio || this.corre) return;
    ev.preventDefault();
    this.gira(Math.sign(ev.deltaY || ev.deltaX) * (ev.shiftKey ? 60 : 380));
  };

  // ---------------------------------------------------------------- el tiro
  /** Termina de golpe lo que se esté viendo. */
  termina() {
    const c = this.corre;
    this.corre = null;
    this.otro = null;
    this.ola++;
    this.e.apura();
    poolSonido.rodar(0);
    if (c) for (const t of this.tacos) t.visible = false;
    return c;
  }
  get rodando() {
    return !!this.corre;
  }

  /**
   * Muestra un tiro: `aviso`, si lo hizo otro (se ve cómo apunta y jala); si lo hice yo, sale de una vez. `lento` 2 lo muestra al doble de
   * despacio (la repetición).
   */
  tira(u: UltimoTiro, final: Puesta[], { aviso = false, lento = 1, gana = null }: { aviso?: boolean; lento?: number; /** La bola que da la victoria. */ gana?: number | null }, fin: () => void) {
    // (el mío pega como estaba, aunque la cámara ya vaya subiendo)
    const visto = this.otro, bajo0 = this.bajo, bajo = () => (aviso ? this.bajo : bajo0);
    this.pon(u.antes);
    const e = this.e, g = u.tiro, b = new Billar(g ? u.antes.map(([n, x, y]) => bola(n, x / UNO, y / UNO)) : []);
    const c: Corre = { b, t: -1, visto: 0, u, final, fin, quieta: -1, lento, gana: e.quieto || gana === null || !g ? null : this.cuandoCae(u, gana) };
    this.corre = c;
    /** Sigue siendo este tiro y el taco no ha pegado. */
    const antes = () => this.corre === c && c.t < 0;
    this.tacos[1 - u.de].visible = false;
    this.repinta();
    // (se le acabó el tiempo: no hubo tiro)
    if (!g) return e.anima(500, () => {}, () => antes() && this.acomoda(c));
    if (this.mira_ === "taco") this.encara(900);
    const [, bx, by] = u.antes[0], x = bx / UNO, y = by / UNO, v = velocidad(g.f), jalado = g.f / 1000;
    const pega = () =>
      e.anima(95, (k) => antes() && this.taco(u.de, x, y, g.a, jalado * (1 - k * k), g.l, g.h, -CERCA * k * k, bajo()), () => {
        if (!antes()) return;
        poolSonido.taco(v);
        try {
          if (!aviso) navigator.vibrate?.(Math.round(8 + 18 * jalado));
        } catch {
          /* sin vibración */
        }
        b.golpea(g);
        c.t = 0;
        this.late();
        // el taco sigue un poco y se quita
        e.anima(420, (q) => {
          if (this.corre !== c) return;
          this.taco(u.de, x, y, g.a, 0, g.l, g.h, -CERCA - sale(Math.min(1, q * 3)) * 0.05 * jalado + tramo(q, 0.35, 1) * 0.5, bajo());
          if (q >= 1) this.tacos[u.de].visible = false;
        });
      });
    if (!aviso) return pega();
    // cómo apunta: llega, afina, jala y pega (en total, `AVISO_MS`)
    const de = visto?.a ?? g.a + (g.a % 2 ? 1 : -1) * VUELTA * 0.07, da = (((g.a - de + VUELTA / 2) % VUELTA) + VUELTA) % VUELTA - VUELTA / 2, f0 = (visto?.f ?? 0) / 1000;
    e.anima(AVISO_MS - 95, (k) => {
      if (!antes()) return;
      const q = suave(tramo(k, 0, 0.5)), j = tramo(k, 0.5, 0.92);
      this.taco(u.de, x, y, g.a - da * (1 - q), mezcla(f0 * (1 - q), jalado, suave(j)), g.l * q, g.h * q);
    }, () => antes() && pega());
  }
  /** Ya se vio entero. */
  private acaba(c: Corre) {
    if (this.corre !== c) return;
    this.corre = null;
    poolSonido.rodar(0);
    this.late();
    // (terminó de ver otra vez el último tiro y sigue en su turno: la cámara vuelve detrás del taco)
    if (this.mira_ === "taco" && this.turno.mio) this.encara(700);
    c.fin();
  }

  /** Juega el tiro en seco para saber cuándo cae esa bola. */
  private cuandoCae(u: UltimoTiro, n: number): Corre["gana"] {
    const b = new Billar(u.antes.map(([k, x, y]) => bola(k, x / UNO, y / UNO)));
    b.golpea(u.tiro!);
    while (b.moviendo) b.paso();
    const h = b.hechos.find((x) => x.k === "cae" && x.a === n);
    return h && h.k === "cae" ? { t: h.t, en: h.en, va: false } : null;
  }

  /** Un cuadro: late lo que late y ruedan las bolas. */
  private paso = (dt: number): boolean => {
    const c = this.corre;
    if (!c) return this.lateYa(dt);
    if (c.t < 0 || c.quieta > 340) return false;
    const b = c.b;
    // la bola que gana llega despacio a la tronera, con la cámara encima
    const falta = c.gana ? c.gana.t - b.t : 9;
    if (c.gana && !c.gana.va && falta < 0.75) (c.gana.va = true), this.acerca(c.gana.en, 1500);
    c.t += dt / 1000 / (c.gana && falta < 0.6 ? (falta > -0.02 ? 1 + 3.2 * (1 - Math.abs(falta - 0.24) / 0.36) ** 0.5 : 0.55) : c.lento);
    const hasta = vaPor(c.t), antes = b.t;
    while (b.moviendo && b.t + PASO <= hasta) b.paso();
    const ds = b.t - antes;
    let rapidez = 0;
    for (const q of b.bolas) {
      if (q.en >= 0 || (q.quieta && ds > 0.1)) continue;
      const m = this.bolas.get(q.n)!;
      this.situa(q.n, q.x, q.y);
      const w = Math.sqrt(q.wx * q.wx + q.wy * q.wy + q.wz * q.wz);
      if (w > 1e-3) m.quaternion.premultiply(GIRO.setFromAxisAngle(EJE.set(q.wx / w, q.wz / w, -q.wy / w), w * ds));
      rapidez += Math.sqrt(q.vx * q.vx + q.vy * q.vy);
    }
    for (; c.visto < b.hechos.length; c.visto++) {
      const h = b.hechos[c.visto];
      if (h.k === "choque") poolSonido.choque(h.v);
      else if (h.k === "banda") poolSonido.banda(h.v);
      else {
        poolSonido.cae(h.v);
        this.hunde(h.a, h.en);
        this.alCaer?.(h.a, h.en);
        if (c.gana && Math.abs(h.t - c.gana.t) < 1e-6) this.celebra(h.en);
      }
    }
    poolSonido.rodar(b.moviendo ? rapidez : 0);
    this.e.renderer.shadowMap.needsUpdate = true;
    if (!b.moviendo) {
      if (c.quieta < 0) c.quieta = 0;
      else c.quieta += dt;
      if (c.quieta > 340) {
        this.e.alPaso = null;
        this.acomoda(c);
      }
    }
    return true;
  };
  /** Termina ya el tiro que se está viendo (al volver de otra aplicación). */
  salta() {
    const c = this.corre;
    if (!c) return;
    if (c.t < 0 && c.u.tiro) c.b.golpea(c.u.tiro);
    c.t = 0;
    while (c.b.moviendo) c.b.paso();
    for (const h of c.b.hechos.slice(c.visto)) if (h.k === "cae") this.alCaer?.(h.a, h.en);
    c.visto = c.b.hechos.length;
    for (const q of c.b.bolas) if (q.en >= 0) this.bolas.get(q.n)!.visible = this.manchas.get(q.n)!.visible = false;
    for (const t of this.tacos) t.visible = false;
    this.acomoda(c);
  }

  /** La bola entra en la tronera y se pierde en lo oscuro. */
  private hunde(n: number, en: number) {
    const m = this.bolas.get(n)!, p0 = m.position.clone(), t = TRONERAS[en], ola = this.ola, p1 = aqui(t.x - t.dx * 0.012, t.y - t.dy * 0.012, 0);
    this.manchas.get(n)!.visible = false;
    this.e.anima(330, (k) => {
      if (ola !== this.ola) return;
      m.position.set(mezcla(p0.x, p1.x, sale(k)), p0.y - k * k * 0.15 * E, mezcla(p0.z, p1.z, sale(k)));
      if (k >= 1) m.visible = false;
    });
  }
  /** Ya no se mueve nada: todo a su sitio exacto, y lo que vuelve a la mesa cae desde arriba. */
  private acomoda(c: Corre) {
    // (lo que se estaba hundiendo ya se dio por caído)
    const ola = ++this.ola, fuera = new Set(c.u.caen.map(([n]) => n)), vuelven = c.final.filter(([n]) => fuera.has(n));
    this.puestas = c.final.map((p) => [...p] as Puesta);
    for (const [n, x, y] of c.final) if (!fuera.has(n)) this.situa(n, x / UNO, y / UNO);
    for (const n of fuera) this.bolas.get(n)!.visible = false;
    if (!vuelven.length) return this.acaba(c);
    for (const [n] of vuelven) this.bolas.get(n)!.visible = this.manchas.get(n)!.visible = true;
    this.e.anima(420, (k) => {
      if (ola !== this.ola) return;
      const q = tramo(k, 0, 0.6), bota = k > 0.6 ? Math.sin(((k - 0.6) / 0.4) * Math.PI) * 0.018 : 0;
      for (const [n, x, y] of vuelven) this.situa(n, x / UNO, y / UNO, (1 - q * q) * 0.22 + bota);
    }, () => ola === this.ola && (poolSonido.pone(), this.acaba(c)));
  }
  /** Lo que late mientras espera: la blanca en la mano, las troneras por cantar y el taco del rival en vivo. */
  private lateYa(dt: number): boolean {
    const o = this.otro;
    this.latido += dt;
    const k = 0.5 + 0.5 * Math.sin(this.latido / 260);
    if (this.asa.visible) (this.asa.material.opacity = 0.45 + 0.5 * k), this.asa.scale.setScalar(1 + 0.07 * k);
    if (this.turno.mio && this.turno.canta && this.cantada === null) for (const x of this.mueble.aros) x.material.opacity = 0.3 + 0.55 * k;
    if (o) {
      const p = Math.min(1, dt / 110), [a, f, x, y, l, h] = o.va, da = (((a - o.a + VUELTA / 2) % VUELTA) + VUELTA) % VUELTA - VUELTA / 2;
      o.a = (((o.a + da * p) % VUELTA) + VUELTA) % VUELTA;
      o.f = mezcla(o.f, f, p);
      o.x = mezcla(o.x, x, p);
      o.y = mezcla(o.y, y, p);
      o.l = mezcla(o.l, l, p);
      o.h = mezcla(o.h, h, p);
      // (con la blanca en la mano también se ve a dónde la lleva)
      this.situa(0, o.x / UNO, o.y / UNO);
      this.taco(this.turno.de, o.x / UNO, o.y / UNO, Math.round(o.a), o.f / 1000, o.l, o.h);
      this.e.renderer.shadowMap.needsUpdate = true;
    }
    return !!o || this.asa.visible || (this.turno.mio && this.turno.canta && this.cantada === null);
  }
  private latido = 0;

  // ---------------------------------------------------------------- el final
  /** La cámara baja a esa tronera. */
  private acerca(en: number, ms: number) {
    const t = TRONERAS[en], r = 0.34;
    this.atras = false;
    this.e.lleva(this.e.resuelve([-1, 1].flatMap((a) => [-1, 1].map((b) => aqui(t.x + t.dx * 0.16 + a * r, t.y + t.dy * 0.16 + b * r))), { alto: 48, giro: this.e.vista.giro }, this.orillas), ms);
  }
  /** La bola que da la victoria acaba de caer. */
  private celebra(en: number) {
    const mancha = redondel("rgba(255,255,255,1)", "rgba(255,255,255,0)"), p = aqui(TRONERAS[en].x, TRONERAS[en].y, 0.06);
    this.sueltos.push(mancha);
    for (let i = 0; i < 5; i++) chispas(this.e, mancha, p, { cuantas: 22, color: ["#ffd98a", "#ff9d4a", "#fff3cf", "#ffb84d", "#ffd98a"][i], fuerza: 1.5, tam: 0.2, ms: 1100, espera: 120 + i * 260 });
    this.alGanar?.();
  }
  /** Se terminó: la tronera se queda un momento a la vista y la cámara vuelve. */
  remata(en: number, suya: boolean, fin: () => void) {
    const ola = this.ola;
    if (this.e.quieto) return fin();
    if (!suya) this.acerca(en, 900);
    this.e.anima(suya ? 900 : 2300, () => {}, () => ola === this.ola && (this.encara(900), fin()));
  }

  suelta() {
    this.ola++;
    this.corre = null;
    poolSonido.rodar(0);
    this.e.alPaso = null;
    this.e.lienzo.removeEventListener("wheel", this.rueda_);
    this.sueltos.forEach((x) => x.dispose());
    this.mueble.suelta();
    this.salon.suelta();
    this.M.suelta();
  }
}
const GIRO = new Quaternion(), EJE = new Vector3();
