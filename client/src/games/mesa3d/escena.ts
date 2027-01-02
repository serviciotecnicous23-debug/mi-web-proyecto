/**
 * La mesa de los juegos en 3D (pedido de Luis, 26-dic-2026; docs/mesas-3d.md): piedra, madera y metal con luz de sol y sombras
 * de hojas, como sus diseños. Esta clase es lo común a todas: el lienzo, la luz, la cámara que encuadra sola lo que le digan
 * en cualquier pantalla, las animaciones y saber qué se tocó. Solo dibuja cuando algo cambia (así no gasta la batería).
 */
import {
  ACESFilmicToneMapping, BackSide, BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, Mesh, MeshBasicMaterial, PCFShadowMap, PMREMGenerator, PerspectiveCamera, Plane, PlaneGeometry,
  Raycaster, SRGBColorSpace, Scene, SpotLight, Vector2, Vector3, WebGLRenderer, type Intersection, type Object3D, type Texture,
} from "three";

/** El color del lugar: lo que se refleja en el metal y en la piedra pulida, y el sol. */
export type Aire = { pared: string; piso: string; ventana: string; cielo: string; sol: string; fuerza?: number; /** Sin la sombra de las hojas (de noche, o bajo techo). */ hojas?: false };
export const AIRES = {
  tarde: { pared: "#4d443c", piso: "#1f1a17", ventana: "#ffcfa0", cielo: "#b3a59b", sol: "#ffe9d2", fuerza: 0.9 },
  jardin: { pared: "#57534a", piso: "#2b2721", ventana: "#fff3dc", cielo: "#b9bdae", sol: "#ffedd2" },
  manana: { pared: "#8d8373", piso: "#4b4338", ventana: "#fffaf0", cielo: "#cfd9de", sol: "#fff0d6" },
  noche: { pared: "#3b3733", piso: "#151311", ventana: "#ffe0b4", cielo: "#8d8a94", sol: "#ffe9c9", fuerza: 1.25 },
} satisfies Record<string, Aire>;

/** Desde dónde se mira: `alto` en grados sobre la mesa (90: de arriba) y `giro` alrededor. */
export type Mirada = { alto: number; giro: number };
/** Lo que tapan los botones en cada orilla, en píxeles. */
export type Orillas = { arriba: number; abajo: number; lados: number; /** Cuánto queda corrido hacia la derecha el sitio de la mesa, si los lados no tapan lo mismo. */ corre?: number };
export type Pose = Mirada & { dist: number; dx: number; dy: number; mira: Vector3 };
type Viva = { t: number; ms: number; espera: number; fn: (k: number) => void; fin?: () => void };

export const suave = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
export const sale = (k: number) => 1 - (1 - k) ** 3;
export const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const RAD = Math.PI / 180;

/** ¿Puede este aparato dibujar en 3D? (si no, se juega con la mesa plana de siempre). */
let puede: boolean | null = null;
export function hay3D(): boolean {
  if (puede === null)
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      puede = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      puede = false;
    }
  return puede;
}

/** Por dónde va `s` entre `a` y `b`: de 0 a 1, sin pasarse. */
export const tramo = (s: number, a: number, b: number) => Math.min(1, Math.max(0, (s - a) / (b - a)));

export class Escena {
  readonly scene = new Scene();
  readonly mundo = new Group();
  readonly camara = new PerspectiveCamera(27, 1, 0.5, 120);
  readonly renderer: WebGLRenderer;
  readonly sol: SpotLight;
  readonly quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** Lo más que avanza el tiempo de un cuadro a otro. En un teléfono muy lento, con un número chico las cosas duran más. */
  salto = 50;
  private pose: Pose = { alto: 60, giro: 0, dist: 20, dx: 0, dy: 0, mira: new Vector3() };
  private vivas = new Set<Viva>();
  private camaraViva: Viva | null = null;
  private rumbo: Pose | null = null;
  private raf = 0;
  private antes = 0;
  private sucio = false;
  private muerta = false;
  private previa?: Escena;
  private sombra: Texture;
  private rayo = new Raycaster();
  /** Cuántos puntos de la pantalla se dibujan por cada punto de la página, a lo más (baja si el teléfono no da abasto). */
  nitidez = 2;
  ancho = 1;
  alto = 1;
  /** Lo que se mueve solo (las llamas, una pelota): se llama en cada paso mientras esté puesto, y dice si hay que dibujar. */
  alPaso: ((dt: number) => boolean) | null = null;

  constructor(readonly lienzo: HTMLCanvasElement, aire: Aire) {
    this.renderer = new WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setClearColor(0, 0);
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.scene.add(this.mundo);
    const pm = new PMREMGenerator(this.renderer);
    const cuarto = cuartoDeLuz(aire);
    this.scene.environment = pm.fromScene(cuarto, 0.025).texture;
    this.scene.environmentIntensity = 0.62 * (aire.fuerza ?? 1);
    pm.dispose();
    this.sombra = sombraDeHojas();
    this.sol = new SpotLight(new Color(aire.sol), 3.5 * (aire.fuerza ?? 1), 0, 0.5, 0.55, 0);
    this.sol.position.set(-8.5, 17, 5.5);
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(2048, 2048);
    this.sol.shadow.camera.near = 6;
    this.sol.shadow.camera.far = 40;
    this.sol.shadow.bias = -0.0006;
    this.sol.shadow.normalBias = 0.018;
    this.sol.shadow.radius = 4.5;
    if (aire.hojas !== false) this.sol.map = this.sombra;
    const otra = new DirectionalLight(new Color(aire.cielo), 0.5);
    otra.position.set(7, 9, -6);
    this.scene.add(this.sol, this.sol.target, otra);
    lienzo.addEventListener("webglcontextlost", this.perdida);
    document.addEventListener("visibilitychange", this.pide);
    if (import.meta.env.DEV) enPrueba((this.previa = enPrueba()), this);
  }
  private perdida = (e: Event) => {
    e.preventDefault();
    setTimeout(() => !this.muerta && this.renderer.forceContextRestore(), 300);
  };

  mide(ancho: number, alto: number) {
    this.ancho = Math.max(1, ancho);
    this.alto = Math.max(1, alto);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, this.nitidez));
    this.renderer.setSize(this.ancho, this.alto, false);
    this.camara.aspect = this.ancho / this.alto;
    this.ponCamara();
  }

  // ---------------------------------------------------------------- dibujar y animar
  /** Algo cambió: dibuja el próximo cuadro (`sombras`: también las sombras). */
  pide = () => {
    this.sucio = true;
    this.renderer.shadowMap.needsUpdate = true;
    this.programa();
  };
  private programa() {
    if (this.raf || this.muerta) return;
    this.antes = performance.now();
    this.raf = requestAnimationFrame(this.cuadro);
  }
  private cuadro = (t: number) => {
    if (this.muerta) return;
    const dt = Math.min(this.salto, Math.max(0, t - this.antes));
    this.antes = t;
    let sigue = false;
    try {
      // `raf` sigue puesto mientras se avanza: lo que se pida adentro no abre un segundo reloj (se acumulaban y trababan la mesa)
      this.avanza(dt);
      sigue = !this.muerta && (this.vivas.size > 0 || this.sucio || !!this.alPaso);
    } finally {
      this.raf = sigue ? requestAnimationFrame(this.cuadro) : 0;
    }
  };
  /** Un paso de `dt` milisegundos (las pruebas lo llaman a mano, con la página escondida). */
  avanza(dt: number) {
    if (this.alPaso?.(dt)) this.sucio = true;
    for (const v of [...this.vivas]) {
      if (v.espera > 0) {
        v.espera -= dt;
        continue;
      }
      v.t += dt;
      const k = v.ms <= 0 ? 1 : Math.min(1, v.t / v.ms);
      v.fn(k);
      this.sucio = true;
      if (k >= 1) {
        this.vivas.delete(v);
        v.fin?.();
      }
    }
    if (!this.sucio) return;
    this.sucio = false;
    if (this.vivas.size) this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(this.scene, this.camara);
  }
  /** Mueve algo durante `ms`: `fn` recibe de 0 a 1. */
  anima(ms: number, fn: (k: number) => void, fin?: () => void, espera = 0): Viva {
    const v: Viva = { t: 0, ms: this.quieto ? 0 : ms, espera: this.quieto ? 0 : espera, fn, fin };
    this.vivas.add(v);
    this.programa();
    return v;
  }
  /** Termina de golpe lo que se esté moviendo (llegó otra jugada antes). */
  apura(menos?: Viva | null) {
    for (const v of [...this.vivas]) {
      if (v === menos || v === this.camaraViva) continue;
      this.vivas.delete(v);
      v.fn(1);
      v.fin?.();
    }
  }

  // ---------------------------------------------------------------- la cámara
  private golpe = { cerca: 0, ladeo: 0 };
  /** Un golpe se siente también en la cámara: se echa encima de pronto (`cerca`, de 0 a 1) y se ladea. No cambia el encuadre. */
  empuja(cerca: number, ladeo: number) {
    if (!cerca && !ladeo && !this.golpe.cerca && !this.golpe.ladeo) return;
    this.golpe = { cerca, ladeo };
    this.ponCamara();
  }
  private ponCamara(p: Pose = this.pose, c: PerspectiveCamera = this.camara) {
    const a = p.alto * RAD, g = p.giro * RAD, suya = c === this.camara;
    c.position.set(Math.sin(g) * Math.cos(a), Math.sin(a), Math.cos(g) * Math.cos(a)).multiplyScalar(p.dist * (suya ? 1 - this.golpe.cerca : 1)).add(p.mira);
    c.up.set(-Math.sin(g) * Math.sin(a), Math.cos(a), -Math.cos(g) * Math.sin(a));
    c.lookAt(p.mira);
    if (suya && this.golpe.ladeo) c.rotateZ(this.golpe.ladeo);
    c.updateProjectionMatrix();
    c.projectionMatrix.elements[8] -= p.dx;
    c.projectionMatrix.elements[9] -= p.dy;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.updateMatrixWorld(true);
    this.sucio = true;
  }
  /** Se acerca o se aleja hasta que todos los `puntos` quepan entre las orillas, vistos desde ahí. */
  resuelve(puntos: Vector3[], m: Mirada, o: Orillas): Pose {
    const c = this.camara.clone();
    const mira = puntos.reduce((s, p) => s.add(p), new Vector3()).divideScalar(puntos.length);
    const p: Pose = { ...m, dist: 20, dx: 0, dy: 0, mira };
    const ax = 2 - (4 * o.lados) / this.ancho, ay = 2 - (2 * (o.arriba + o.abajo)) / this.alto;
    const v = new Vector3();
    let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
    for (let i = 0; i < 18; i++) {
      this.ponCamara(p, c);
      x0 = y0 = Infinity;
      x1 = y1 = -Infinity;
      for (const q of puntos) {
        v.copy(q).project(c);
        x0 = Math.min(x0, v.x);
        x1 = Math.max(x1, v.x);
        y0 = Math.min(y0, v.y);
        y1 = Math.max(y1, v.y);
      }
      const s = Math.max((x1 - x0) / ax, (y1 - y0) / ay);
      if (Math.abs(s - 1) < 0.002) break;
      p.dist *= s;
    }
    p.dx = (2 * (o.corre ?? 0)) / this.ancho - (x0 + x1) / 2;
    p.dy = (o.abajo - o.arriba) / this.alto - (y0 + y1) / 2;
    return p;
  }
  /** Dónde se verán esos sitios, en píxeles, cuando la cámara termine de llegar a ese encuadre. */
  llegara(sitios: Vector3[], puntos: Vector3[], m: Mirada, o: Orillas): { x: number; y: number }[] {
    const c = this.camara.clone();
    this.ponCamara(this.resuelve(puntos, m, o), c);
    return sitios.map((p) => this.proyecta(p, c));
  }
  /** Desde dónde se mira ahora. */
  get vista(): Pose {
    return { ...this.pose, mira: this.pose.mira.clone() };
  }
  /** Adónde volver (`lleva`) después de acercarse a algo: desde donde se mira o, si la cámara iba de camino (al girar el teléfono, por ejemplo), adonde iba. */
  get casa(): Pose {
    const p = this.rumbo ?? this.pose;
    return { ...p, mira: p.mira.clone() };
  }
  encuadra(puntos: Vector3[], m: Mirada, o: Orillas, ms = 850) {
    this.lleva(this.resuelve(puntos, m, o), ms);
  }
  lleva(b: Pose, ms = 850, fin?: () => void) {
    const a = this.vista;
    if (this.camaraViva) this.vivas.delete(this.camaraViva);
    this.rumbo = b;
    this.camaraViva = this.anima(ms, (k0) => {
      const k = suave(k0);
      this.pose = { alto: mezcla(a.alto, b.alto, k), giro: mezcla(a.giro, b.giro, k), dist: mezcla(a.dist, b.dist, k), dx: mezcla(a.dx, b.dx, k), dy: mezcla(a.dy, b.dy, k), mira: new Vector3().lerpVectors(a.mira, b.mira, k) };
      this.ponCamara();
    }, () => ((this.camaraViva = this.rumbo = null), fin?.()));
    if (ms <= 0) this.avanza(0);
  }
  /** Se acerca de a poco a ese encuadre, cuadro por cuadro, para seguir a alguien que camina (`k`: cuánto se acerca ahora, de 0 a 1). */
  sigue(puntos: Vector3[], m: Mirada, o: Orillas, k: number) {
    if (this.camaraViva) this.vivas.delete(this.camaraViva);
    this.camaraViva = this.rumbo = null;
    const a = this.pose, b = this.resuelve(puntos, m, o);
    this.pose = { alto: mezcla(a.alto, b.alto, k), giro: mezcla(a.giro, b.giro, k), dist: mezcla(a.dist, b.dist, k), dx: mezcla(a.dx, b.dx, k), dy: mezcla(a.dy, b.dy, k), mira: new Vector3().lerpVectors(a.mira, b.mira, k) };
    this.ponCamara();
  }
  /** Se pone de una vez en ese encuadre (quien lo pide ya lo mueve de a poco). */
  fija(puntos: Vector3[], m: Mirada, o: Orillas) {
    if (this.camaraViva) this.vivas.delete(this.camaraViva);
    this.camaraViva = this.rumbo = null;
    this.pose = this.resuelve(puntos, m, o);
    this.ponCamara();
  }
  /** Se pone de una vez en esa vista (quien la pide ya la mueve de a poco). */
  ponte(p: Pose) {
    if (this.camaraViva) this.vivas.delete(this.camaraViva);
    this.camaraViva = null;
    this.pose = p;
    this.ponCamara();
  }
  /** Gira la vista con el dedo (sin cambiar el encuadre). */
  gira(dGiro: number, dAlto: number, tope: { alto: [number, number]; giro: [number, number] }) {
    const p = this.pose;
    this.pose = { ...p, giro: Math.min(tope.giro[1], Math.max(tope.giro[0], p.giro + dGiro)), alto: Math.min(tope.alto[1], Math.max(tope.alto[0], p.alto + dAlto)) };
    this.ponCamara();
    this.pide();
  }

  // ---------------------------------------------------------------- tocar y ubicar
  private ndc(x: number, y: number) {
    const r = this.lienzo.getBoundingClientRect();
    return new Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2);
  }
  /** Lo primero que está bajo el dedo (x, y de la ventana). */
  toca(x: number, y: number, cosas: Object3D[]): Intersection | null {
    this.rayo.setFromCamera(this.ndc(x, y), this.camara);
    return this.rayo.intersectObjects(cosas, true)[0] ?? null;
  }
  /** El punto de la mesa (a esa altura) que se ve en x, y de la ventana. */
  enMesa(x: number, y: number, altura = 0): Vector3 {
    this.rayo.setFromCamera(this.ndc(x, y), this.camara);
    return this.rayo.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), -altura), new Vector3()) ?? new Vector3();
  }
  /** Dónde se ve un punto, en píxeles dentro del lienzo. */
  proyecta(p: Vector3, c: PerspectiveCamera = this.camara): { x: number; y: number } {
    const v = p.clone().project(c);
    return { x: ((v.x + 1) / 2) * this.ancho, y: ((1 - v.y) / 2) * this.alto };
  }

  suelta() {
    this.muerta = true;
    if (import.meta.env.DEV && enPrueba() === this) enPrueba(this, this.previa);
    cancelAnimationFrame(this.raf);
    this.lienzo.removeEventListener("webglcontextlost", this.perdida);
    document.removeEventListener("visibilitychange", this.pide);
    this.vivas.clear();
    this.scene.traverse((o) => (o as Mesh).geometry?.dispose?.());
    this.scene.environment?.dispose();
    this.sombra.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

/** Solo en desarrollo: la mesa que se ve, a mano para las pruebas (`window.__m3`). */
function enPrueba(_antes?: Escena, ahora?: Escena): Escena | undefined {
  const w = window as unknown as { __m3?: Escena };
  if (_antes || ahora) w.__m3 = ahora;
  return w.__m3;
}

/** El cuarto que se refleja: paredes, tres ventanas altas con sol, el cielo arriba y una lámpara tibia. */
function cuartoDeLuz(a: Aire): Scene {
  const s = new Scene();
  const luz = (color: string, f: number) => new MeshBasicMaterial({ color: new Color(color).multiplyScalar(f), side: BackSide });
  const caja = new Mesh(new BoxGeometry(24, 12, 24), [luz(a.pared, 0.9), luz(a.pared, 0.9), luz(a.cielo, 0.75), luz(a.piso, 0.8), luz(a.pared, 0.8), luz(a.pared, 0.7)]);
  caja.position.y = 3;
  s.add(caja);
  const panel = (w: number, h: number, x: number, y: number, z: number, color: string, f: number) => {
    const m = new Mesh(new PlaneGeometry(w, h), luz(color, f));
    m.position.set(x, y, z);
    m.lookAt(x * 2, y * 2 - 3, z * 2);
    s.add(m);
  };
  for (const z of [-6, -1.6, 2.8]) panel(3, 7, -11.6, 4.6, z, a.ventana, 13);
  for (const x of [-5, 0, 5]) panel(2.6, 5.4, x, 4.4, -11.6, a.ventana, 5.5);
  panel(9, 9, 1, 8.8, 1, a.cielo, 3.4);
  panel(1.4, 5, 11.6, 3.6, 3, "#ffcf98", 6);
  panel(7, 2.4, 0, 3.2, 11.6, a.cielo, 1.8);
  return s;
}

/** La luz que pasa entre las hojas de un olivo, para que el sol caiga en manchas suaves sobre la mesa. */
function sombraDeHojas(): Texture {
  const L = 256;
  const c = document.createElement("canvas");
  c.width = c.height = L;
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff";
  x.fillRect(0, 0, L, L);
  let n = 7;
  const azar = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  const hoja = (px: number, py: number, a: number, l: number) => {
    // varias copias corridas y casi transparentes: así la orilla sale borrosa (Safari no tiene filtro de desenfoque)
    for (let k = 0; k < 7; k++) {
      const d = 3.4, an = (k / 7) * Math.PI * 2;
      x.save();
      x.translate(px + Math.cos(an) * d, py + Math.sin(an) * d);
      x.rotate(a);
      x.fillStyle = "rgba(46,40,30,.1)";
      x.beginPath();
      x.ellipse(l / 2, 0, l / 2, l * 0.13, 0, 0, Math.PI * 2);
      x.fill();
      x.restore();
    }
  };
  for (let r = 0; r < 9; r++) {
    // cada rama entra desde una orilla y deja el centro casi libre
    const lado = r % 3, an = [0.5, -0.4, 2.6][lado] + azar() * 0.7;
    let px = [-10, azar() * 90, L + 6][lado], py = [azar() * 110, L + 8, azar() * 130][lado];
    for (let k = 0; k < 13; k++) {
      px += Math.cos(an) * 8;
      py += Math.sin(an) * 8;
      hoja(px, py, an + 0.7, 20 + azar() * 13);
      hoja(px, py, an - 0.7, 20 + azar() * 13);
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
