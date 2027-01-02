/**
 * Las mesas que cuentan lo que pasa por actos (ludo, parchís y backgammon; pedido de Luis, 1-ene-2027). Un acto es un guion en
 * milisegundos: mueve las fichas (`va`), deja hechos en su momento (`hechos`: un sonido, el polvo, un letrero) y al terminar lo deja
 * todo en su sitio (`cierra`). Cerca de un golpe el guion corre más lento (`lentas`) y en el golpe mismo se queda clavado un instante
 * (`golpes`). Los actos van en fila; con `acaba` (un toque, u otra jugada que llega) terminan todos de una vez y nada queda a medias.
 * Aquí viven también la cámara que se acerca y vuelve, el temblor de la mesa y las luces que dejan los golpes.
 */
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, DoubleSide, Mesh, MeshBasicMaterial, NormalBlending, PlaneGeometry, SRGBColorSpace, Sprite, SpriteMaterial, Vector3, type Material, type Object3D, type Texture } from "three";
import { mezcla, sale, suave, tramo, type Escena, type Mirada, type Orillas, type Pose } from "./escena";
import { chispas } from "./destellos";
import { redondel } from "./materiales";
import { Polvo } from "./polvo";
import { MesaTablero } from "./tablero3d";

export type Acto = {
  fin: number;
  /** [desde, hasta, a qué paso] alrededor de cada golpe. */
  lentas?: [number, number, number][];
  /** Cuándo pega. */
  golpes?: number[];
  va?: (s: number, ds: number, dt: number) => void;
  /** Con `true` se hace también si el acto se corta (lo que dice un letrero). */
  hechos?: [ms: number, fn: () => void, siempre?: boolean][];
  cierra?: () => void;
  /** Con «reducir movimiento» el acto no se ve: esto es lo único que suena. */
  resumen?: () => void;
};
/** Lo que se ve un instante clavado en cada golpe: 3 ms del guion, que tardan 83. */
const CLAVADO = 3, QUIETO = 0.036;

const RAD = Math.PI / 180;
/** El mismo sitio, a la altura de la mesa. */
export const plano = (v: Vector3) => v.clone().setY(0);
export const mezclaV = (a: Vector3, b: Vector3, k: number) => new Vector3().lerpVectors(a, b, k);
/** Siempre igual para la misma jugada, de 0 a 1. */
export const azar = (n: number, k = 1) => (((n * 0.618034 + k * 0.381966) % 1) + 1) % 1;
/** Lo alto de un salto, de 0 a 1 y de vuelta a 0. */
export const arco = (u: number) => 4 * u * (1 - u);

export abstract class MesaRelato extends MesaTablero {
  readonly polvo: Polvo;
  private cola: (() => Acto | null)[] = [];
  private corriendo = false;
  private cortando = false;
  private sobra = 0;
  private ritmo = 1;
  /** Alguien tocó la mesa mientras contaba algo: queda puesto ya, y que siga quien sigue. */
  alApurar: () => void = () => {};

  constructor(e: Escena) {
    super(e);
    this.polvo = new Polvo(e);
    this.polvo.alEchar = () => this.aire();
  }

  // ---------------------------------------------------------------- los actos
  /** ¿Se está viendo algo? */
  get viendo() {
    return this.corriendo || this.cola.length > 0;
  }
  /** Ya se vio todo lo que había en la fila. */
  protected abstract yaConto(): void;
  /** Pone actos en la fila. Cada uno se arma cuando le toca, con las fichas donde las dejó el anterior. */
  protected cuenta(actos: (() => Acto | null)[]) {
    this.cola.push(...actos);
    if (!this.corriendo) this.sigue();
  }
  private sigue() {
    for (let f = this.cola.shift(); f; f = this.cola.shift()) {
      const a = f();
      if (a) return this.corre(a);
    }
    this.sobra = 0;
    this.ritmo = 1;
    this.aleja(this.cortando ? 420 : 900);
    this.yaConto();
  }
  private paso(a: Acto, s: number) {
    if (a.golpes?.some((g) => s >= g && s < g + CLAVADO)) return QUIETO;
    return (a.lentas ?? []).reduce((p, [d, h, r]) => Math.min(p, mezcla(1, r, Math.min(tramo(s, d - 50, d), 1 - tramo(s, h, h + 160)))), 1);
  }
  /** Lo que tarda un acto de verdad, con sus instantes clavados. */
  dura(a: Acto) {
    let ms = 0;
    for (let s = 0; s < a.fin; s += 4 * this.paso(a, s)) ms += 4;
    return ms;
  }
  private corre(a: Acto) {
    const ms = this.dura(a), hechos = [...(a.hechos ?? [])].sort((x, y) => x[0] - y[0]);
    let s = 0, antes = 0;
    this.corriendo = true;
    const viva = this.e.anima(ms, (k) => {
      if (k >= 1) return;
      const real = k * ms - antes;
      let ds = 0;
      antes = k * ms;
      for (let dt = real; dt > 0; dt -= 4) {
        const x = Math.min(4, dt) * this.paso(a, s);
        s += x;
        ds += x;
      }
      if (real > 0) this.ritmo = ds / real;
      while (hechos.length && hechos[0][0] <= s) hechos.shift()![1]();
      a.va?.(s, ds, real);
    }, () => {
      for (const [, fn, siempre] of hechos) if (siempre || !(this.cortando || this.e.quieto)) fn();
      a.cierra?.();
      if (this.e.quieto && !this.cortando) a.resumen?.();
      // lo que se pasó del final se le descuenta al que sigue: así la fila no se atrasa
      this.sobra = this.e.quieto || this.cortando ? 0 : Math.max(0, viva.t - ms);
      this.corriendo = false;
      this.sigue();
    });
    viva.t = this.sobra;
  }
  /** Termina de golpe lo que se está viendo. */
  acaba() {
    this.cortando = true;
    for (let k = 0; k < 60 && this.viendo; k++) this.e.apura();
    this.e.apura();
    this.cortando = false;
    this.susto.f = 0;
    this.quieta();
  }

  // ---------------------------------------------------------------- el temblor y el polvo
  private susto = { f: 0, t: 0 };
  /** El polvo y el temblor se mueven con el paso del guion, también cuando no hay ningún acto. */
  private aire() {
    if (this.e.alPaso) return;
    this.e.alPaso = (dt) => {
      const polvo = this.polvo.pasa(dt * this.ritmo), tiembla = this.tiembla(dt);
      if (!polvo && !tiembla) this.e.alPaso = null;
      return true;
    };
    this.e.pide();
  }
  /** Un golpe que se siente en la mesa entera: brinca, se ladea, y la cámara se echa encima un momento. */
  sacude(f = 1) {
    if (this.e.quieto || this.cortando) return;
    this.susto = { f: Math.max(f, this.susto.f * Math.exp(-this.susto.t / 170)), t: 0 };
    this.aire();
  }
  private quieta() {
    this.e.mundo.position.set(0, 0, 0);
    this.e.mundo.rotation.set(0, 0, 0);
    this.e.empuja(0, 0);
  }
  private tiembla(dt: number): boolean {
    const { f } = this.susto;
    if (!f) return false;
    const t = (this.susto.t += dt), k = f * Math.exp(-t / 170), c = f * Math.exp(-t / 240);
    if (k < 0.015) {
      this.susto.f = 0;
      this.quieta();
      return false;
    }
    this.e.mundo.position.y = -0.07 * k * Math.cos(t * 0.05);
    this.e.mundo.rotation.set(0.005 * k * Math.sin(t * 0.061), 0, 0.007 * k * Math.sin(t * 0.047));
    this.e.empuja(c * (this.cenital ? 0.03 : 0.1), k * 0.008 * Math.sin(t * 0.055));
    return true;
  }

  // ---------------------------------------------------------------- la cámara
  private casa: Pose | null = null;
  protected deCerca = false;
  private get mirada(): Mirada {
    return { alto: this.cenital ? this.plano : this.parado ? this.alturas.parado : this.alturas.ancho, giro: this.giro };
  }
  /** Los puntos de un encuadre: `r` a cada lado de un sitio y `alto` por encima. */
  alrededor = (c: Vector3, r: number, alto: number) => [-1, 1].flatMap((i) => [new Vector3(c.x + r * i, 0, c.z), new Vector3(c.x, 0, c.z + r * i)]).concat(new Vector3(c.x, alto, c.z));
  /** La cámara baja a ver algo de cerca; `aleja` la devuelve. Desde arriba no se mueve: ahí ya se ve todo. */
  acerca(puntos: Vector3[], m: Mirada, ms = 650, letrero = 46) {
    if (this.cortando || this.cenital || this.e.quieto) return;
    this.casa ??= this.e.casa;
    this.deCerca = true;
    this.e.encuadra(puntos, m, { ...this.orillas, abajo: this.orillas.abajo + letrero }, ms);
  }
  /** Ya de cerca, va detrás de algo que se mueve (`lento`: cuánto se queda atrás, en milisegundos). */
  persigue(puntos: Vector3[], m: Mirada, dt: number, lento = 120, letrero = 46) {
    if (this.deCerca && !this.cortando) this.e.sigue(puntos, m, { ...this.orillas, abajo: this.orillas.abajo + letrero }, 1 - Math.exp(-dt / lento));
  }
  aleja(ms = 900) {
    if (!this.deCerca) return;
    this.deCerca = false;
    if (this.casa) this.e.lleva(this.casa, ms, () => (this.casa = null));
  }
  mira(cenital: boolean, giro = this.giro, ms = 900) {
    this.deCerca = false;
    super.mira(cenital, giro, ms);
  }
  encuadra(o: Orillas, ms = 0) {
    // mientras se mira algo de cerca, solo se anota adónde volver
    if (this.deCerca) {
      this.orillas = o;
      this.casa = this.e.resuelve(this.puntos(), this.mirada, o);
      return;
    }
    this.casa = null;
    super.encuadra(o, ms);
  }
  /** Desde dónde se ve mejor, de lado (o sesgado: `sesgo`), algo que va hacia `u`: prueba varios ángulos y se queda con el que menos fichas tapan. */
  perfil(sitios: Vector3[], u: Vector3, estorban: Vector3[], altos = [30, 38, 48], tope = 60, sesgo = 0): Mirada {
    let mejor: Mirada = { alto: altos[0], giro: this.giro }, poco = Infinity;
    altos.forEach((alto, i) => {
      for (let dg = -tope; dg <= tope; dg += 12) {
        const g = (this.giro + dg) * RAD, dx = Math.sin(g), dz = Math.cos(g), frente = u.x * dx + u.z * dz;
        let mal = Math.abs(Math.abs(dg) - 24) * 0.006 + i * 0.22 + (sesgo ? 2.4 : 1.1) * (Math.abs(frente) - sesgo) ** 2;
        for (const q of estorban)
          for (const s of sitios) {
            const lejos = (q.x - s.x) * dx + (q.z - s.z) * dz, lado = Math.abs((q.x - s.x) * dz - (q.z - s.z) * dx);
            if (lejos > 0.1 && lado < 0.5 && s.y + lejos * Math.tan(alto * RAD) < 1.25) mal += 1 - lado;
          }
        if (mal < poco) (poco = mal), (mejor = { alto, giro: this.giro + dg });
      }
    });
    return mejor;
  }

  // ---------------------------------------------------------------- las luces
  private mancha = redondel("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  private haz = degradado();
  private aro = aroDeLuz();
  private plano1 = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private vela = new PlaneGeometry(2, 1).translate(0, 0.5, 0);
  private textos = new Map<string, Texture>();
  private luces = new Set<Object3D>();
  private luz(g: BufferGeometry, map: Texture, color: string, tinta = false) {
    const o = new Mesh(g, new MeshBasicMaterial({ color, map, transparent: true, opacity: 0, depthWrite: false, blending: tinta ? NormalBlending : AdditiveBlending, side: DoubleSide, toneMapped: !tinta }));
    o.renderOrder = 4;
    o.visible = false;
    this.luces.add(o);
    this.e.mundo.add(o);
    return o;
  }
  private apaga(o: Mesh | Sprite) {
    o.removeFromParent();
    this.luces.delete(o);
    (o.material as Material).dispose();
  }
  /** Una mancha de luz en el piso que se abre y se apaga (`aro`: un anillo de color, que se ve también sobre la piedra blanca). */
  destello(p: Vector3, color = "#ffe3a0", r = 1.4, { ms = 560, espera = 0, aro = false, fuerza = 1 } = {}) {
    if (this.e.quieto || this.cortando) return;
    const o = this.luz(this.plano1, aro ? this.aro : this.mancha, color, aro), m = o.material as MeshBasicMaterial;
    o.position.set(p.x, p.y + 0.035, p.z);
    this.e.anima(ms, (k) => {
      o.visible = k < 1;
      o.scale.setScalar(2 * r * mezcla(aro ? 0.35 : 0.5, 1, sale(k)));
      m.opacity = fuerza * Math.min(1, k * 8) * (1 - k) ** 1.4;
    }, () => this.apaga(o), espera);
  }
  /** Una columna de luz que sube del piso: una vela ancha de color y otra angosta y clara, siempre de frente a quien mira. */
  columna(p: Vector3, color: string, { alto = 4.5, r = 1, ms = 1100, espera = 0 } = {}) {
    if (this.e.quieto || this.cortando) return;
    const dos = [this.luz(this.vela, this.haz, color), this.luz(this.vela, this.haz, "#fff4d8")];
    dos.forEach((o) => o.position.copy(p));
    this.e.anima(ms, (k) => dos.forEach((o, i) => {
      const c = this.e.camara.position, abre = sale(tramo(k, 0, 0.2)), r1 = r * (i ? 0.42 : 1) * mezcla(1, 0.4, suave(tramo(k, 0.3, 1)));
      o.visible = k < 1;
      o.rotation.y = Math.atan2(c.x - p.x, c.z - p.z);
      o.scale.set(r1, Math.max(0.01, alto * (i ? 0.8 : 1) * abre * mezcla(1, 1.2, k)), 1);
      (o.material as MeshBasicMaterial).opacity = (i ? 0.5 : 0.85) * Math.min(1, k * 14) * (1 - tramo(k, 0.3, 1));
    }), () => dos.forEach((o) => this.apaga(o)), espera);
  }
  private cinta = cintaDeLuz();
  private estelas: Mesh[] = [];
  /** La luz que deja algo al pasar: una cinta por ese camino, que crece con él y se queda tenue hasta `borraEstelas`. */
  estela(camino: Vector3[], color: string, ms: number, { ancho = 0.6, queda = 0.5 } = {}) {
    if (this.e.quieto || this.cortando) return;
    const n = camino.length, l = plano(camino[n - 1]).sub(plano(camino[0])).normalize(), pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), ix: number[] = [];
    camino.forEach((p, i) => {
      const u = i / (n - 1), x = -l.z * ancho * (0.1 + 0.4 * u), z = l.x * ancho * (0.1 + 0.4 * u), j = i * 2;
      pos.set([p.x - x, p.y, p.z - z, p.x + x, p.y, p.z + z], i * 6);
      uv.set([u, 0, u, 1], i * 4);
      if (i) ix.push(j - 2, j - 1, j, j, j - 1, j + 1);
    });
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    g.setAttribute("uv", new BufferAttribute(uv, 2));
    g.setIndex(ix);
    const o = this.luz(g, this.cinta, color, true), m = o.material as MeshBasicMaterial;
    o.frustumCulled = false;
    this.estelas.push(o);
    this.e.anima(ms, (k) => {
      o.visible = true;
      g.setDrawRange(0, Math.ceil(k * (n - 1)) * 6);
      m.opacity = 1;
    }, () => this.e.anima(900, (k) => this.estelas.includes(o) && (m.opacity = mezcla(1, queda, suave(k)))));
  }
  /** Un aro que se abre alrededor de lo que acaba de llegar y se queda ahí, también hasta `borraEstelas`. */
  huella(p: Vector3, color: string, r: number, queda = 0.75) {
    if (this.e.quieto || this.cortando) return;
    const o = this.luz(this.plano1, this.aro, color, true), m = o.material as MeshBasicMaterial;
    o.position.copy(p);
    o.visible = true;
    this.estelas.push(o);
    this.e.anima(520, (k) => {
      o.scale.setScalar(2 * r * mezcla(1.9, 1, sale(k)));
      if (this.estelas.includes(o)) m.opacity = queda * Math.min(1, k * 4);
    });
  }
  borraEstelas(ms = 260) {
    for (const o of this.estelas.splice(0)) {
      const m = o.material as MeshBasicMaterial, de = m.opacity;
      this.e.anima(ms, (k) => (m.opacity = de * (1 - k)), () => {
        if (o.geometry !== this.plano1) o.geometry.dispose();
        this.apaga(o);
      });
    }
  }
  chispas(p: Vector3, o: Parameters<typeof chispas>[3]) {
    if (!this.cortando) chispas(this.e, this.mancha, p, o);
  }
  /** Un número que sale de la mesa («+20»), siempre del mismo tamaño en la pantalla. `cae`: se pierde. */
  numero(p: Vector3, texto: string, { ms = 1500, espera = 0, px = 44, sube = 1.3, cae = false } = {}) {
    if (this.e.quieto || this.cortando) return;
    let map = this.textos.get(texto + cae);
    if (!map) this.textos.set(texto + cae, (map = letras(texto, cae)));
    const o = new Sprite(new SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, sizeAttenuation: false, toneMapped: false }));
    o.renderOrder = 9;
    o.visible = false;
    o.position.copy(p);
    this.luces.add(o);
    this.e.mundo.add(o);
    // con 27 grados de cámara, 0,48 de ancho llena el alto de la pantalla
    const h = () => (px * 0.48) / this.e.alto;
    this.e.anima(ms, (k) => {
      const t = k * ms, sale1 = tramo(t, 0, 260), fin = tramo(t, ms - 320, ms), s = h() * (sale1 < 1 ? 1.25 * Math.sin((sale1 * Math.PI) / 1.45) / Math.sin(Math.PI / 1.45) * mezcla(1, 0.8, sale1) : 1) * (1 - (cae ? 0.3 : 0.6) * suave(fin));
      o.visible = k < 1;
      o.scale.set(s * 2, s, 1);
      o.position.y = p.y + sube * sale(tramo(t, 0, 520)) + (cae ? -2.2 * fin * fin : 0.5 * fin);
      o.material.opacity = 1 - suave(fin);
      o.material.rotation = cae ? 0.16 * Math.sin(tramo(t, 300, ms - 320) * 18) * (1 - fin) - 0.5 * fin : 0;
    }, () => this.apaga(o), espera);
  }
  /** Para que el primer golpe no se trabe: el teléfono prepara esos dibujos antes de que hagan falta. */
  prepara() {
    this.polvo.prepara();
    const o = new Sprite(new SpriteMaterial({ map: this.mancha, transparent: true, depthTest: false, sizeAttenuation: false })), l = this.luz(this.plano1, this.mancha, "#ffffff");
    this.e.mundo.add(o);
    l.visible = true;
    this.e.renderer.compile(this.e.mundo, this.e.camara, this.e.scene);
    this.apaga(o);
    this.apaga(l);
  }

  // ---------------------------------------------------------------- un toque apura
  private toque: { id: number; x: number; y: number } | null = null;
  baja(ev: PointerEvent) {
    this.toque = this.viendo ? { id: ev.pointerId, x: ev.clientX, y: ev.clientY } : null;
    super.baja(ev);
  }
  sube(ev: PointerEvent) {
    const t = this.toque;
    this.toque = null;
    super.sube(ev);
    // arrastrar mueve la vista; un toque seco deja puesto lo que se está viendo
    if (!t || t.id !== ev.pointerId || ev.type === "pointercancel" || !this.viendo || Math.hypot(ev.clientX - t.x, ev.clientY - t.y) > 9) return;
    this.acaba();
    this.alApurar();
  }

  suelta() {
    this.cola = [];
    this.polvo.suelta();
    this.estelas.forEach((o) => o.geometry.dispose());
    this.luces.forEach((o) => this.apaga(o as Mesh));
    [this.mancha, this.haz, this.aro, this.cinta, ...this.textos.values()].forEach((t) => t.dispose());
    [this.plano1, this.vela].forEach((g) => g.dispose());
    super.suelta();
  }
}

/** Lleno abajo y en el centro, y nada arriba ni en las orillas: una columna de luz que se pierde en el aire. */
function degradado(): Texture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const k = c.getContext("2d")!, d = k.createImageData(64, 128);
  for (let y = 0; y < 128; y++)
    for (let x = 0; x < 64; x++) {
      const u = Math.abs(x - 31.5) / 31.5, v = 1 - y / 127, i = (y * 64 + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = 255;
      d.data[i + 3] = 255 * (1 - u * u) ** 3 * (1 - v) ** 1.5 * Math.min(1, v * 14 + 0.35);
    }
  k.putImageData(d, 0, 0);
  return new CanvasTexture(c);
}
/** Una cinta de orillas suaves, que se aclara hacia adelante. */
function cintaDeLuz(): Texture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 16;
  const k = c.getContext("2d")!, d = k.createImageData(64, 16);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 64; x++) {
      const v = Math.abs(y - 7.5) / 7.5, i = (y * 64 + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = 255;
      d.data[i + 3] = 255 * (1 - v * v) ** 1.5 * (0.25 + 0.75 * (x / 63));
    }
  k.putImageData(d, 0, 0);
  return new CanvasTexture(c);
}
/** Un anillo de orillas suaves. */
function aroDeLuz(): Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const k = c.getContext("2d")!, g = k.createRadialGradient(64, 64, 34, 64, 64, 63);
  for (const [en, a] of [[0, 0], [0.45, 0.35], [0.74, 1], [0.86, 0.5], [1, 0]]) g.addColorStop(en, `rgba(255,255,255,${a})`);
  k.fillStyle = g;
  k.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}
/** Un número dorado con su orilla oscura (gris, si se pierde). */
function letras(texto: string, gris: boolean): Texture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const k = c.getContext("2d")!, g = k.createLinearGradient(0, 22, 0, 106);
  (gris ? ["#f1ece4", "#a79f94"] : ["#fff6cf", "#f2b33a"]).forEach((t, i) => g.addColorStop(i, t));
  k.font = "800 98px system-ui, 'Segoe UI', Roboto, sans-serif";
  k.textAlign = "center";
  k.textBaseline = "middle";
  k.lineJoin = "round";
  k.lineWidth = 20;
  k.strokeStyle = gris ? "#3b352f" : "#4a2a06";
  k.strokeText(texto, 128, 68);
  k.fillStyle = g;
  k.fillText(texto, 128, 68);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
