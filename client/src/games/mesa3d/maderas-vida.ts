/**
 * Lo que comparten las tres mesas de madera —el reversi, el go y el mancala— desde que cobran vida (pedido de Luis, 1-ene-2027). Cada jugada
 * es un guion (`Guion`) con su impulso, su golpe que se queda clavado un instante, lo que pasa y el respiro de después. La mesa siente los
 * golpes, la cámara se acerca a lo grande y vuelve, y un toque deja ya lo que se está viendo como termina, sin nada suelto ni en otro sitio.
 */
import {
  AdditiveBlending, CanvasTexture, Color, Euler, InstancedMesh, Matrix4, MeshBasicMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Sprite, SpriteMaterial, Vector3, type BufferGeometry, type Material, type Object3D,
  type Texture,
} from "three";
import { mezcla, suave, tramo, type Escena, type Mirada, type Orillas, type Pose } from "./escena";
import { redondel } from "./materiales";
import { Polvo } from "./polvo";
import { MesaTablero } from "./tablero3d";

export const vec = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
export const ARRIBA = vec(0, 1, 0), UNO = vec(1, 1, 1);
export const giroDe = (x: number, y: number, z: number) => new Quaternion().setFromEuler(new Euler(x, y, z));
/** Un brinco: sube y baja, de 0 a 1 y a 0. */
export const brinco = (k: number) => 4 * k * (1 - k);
const M4 = new Matrix4();

/** Muchas piezas iguales en un solo dibujo. */
export function muchas(g: BufferGeometry, mat: Material, sitios: { p: Vector3; q?: Quaternion }[]): InstancedMesh {
  const o = new InstancedMesh(g, mat, sitios.length), nada = new Quaternion();
  sitios.forEach(({ p, q }, i) => o.setMatrixAt(i, M4.compose(p, q ?? nada, UNO)));
  o.castShadow = o.receiveShadow = true;
  o.frustumCulled = false;
  return o;
}

export type Sitio = { p: Vector3; q: Quaternion };
/** Los puntos de la panza de una piedra con los que se apoya en el fondo. */
const PANZA = [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4) * 0.72, Math.sin((i * Math.PI) / 4) * 0.72])];
/**
 * Un montón de verdad: cada piedra (de radio `r` y aplastada a `chata`) queda en el sitio más bajo donde cabe, sin meterse en las que ya
 * están. `piso` es el fondo, y `cuesta` lo que pesa ponerse ahí. Sale siempre igual: los dos teléfonos ven lo mismo.
 */
export function amontona(cuantas: number, r: number, chata: number, [ax, az]: [number, number], piso: (x: number, z: number) => number, cuesta: (x: number, z: number) => number): Sitio[] {
  const ps: Vector3[] = [], sitios: Sitio[] = [];
  const alto = (x: number, z: number) => {
    let y = -9;
    for (const [dx, dz] of PANZA) y = Math.max(y, piso(x + dx * r, z + dz * r) + chata * r * Math.sqrt(1 - dx * dx - dz * dz));
    for (const p of ps) {
      const d = (p.x - x) ** 2 + (p.z - z) ** 2;
      if (d < 4 * r * r) y = Math.max(y, p.y + chata * Math.sqrt(4 * r * r - d));
    }
    return y;
  };
  for (let i = 0; i < cuantas; i++) {
    let x = 0, z = 0, mejor = Infinity;
    const prueba = (a: number, b: number) => {
      const v = alto(a, b) + cuesta(a, b);
      if (v < mejor) [x, z, mejor] = [a, b, v];
    };
    for (let j = 1; j < 240; j++) prueba((((j + i * 7) * 0.75487767) % 1) * 2 * ax - ax, (((j + i * 7) * 0.56984029) % 1) * 2 * az - az);
    for (const d of [0.1, 0.05, 0.025]) for (const [dx, dz] of PANZA) prueba(x + dx * d * 1.4, z + dz * d * 1.4);
    // se recuesta sobre lo que tiene debajo
    const e = 0.07, tope = (k: number) => Math.max(-0.42, Math.min(0.42, k / (2 * e)));
    const n = vec(tope(alto(x - e, z) - alto(x + e, z)), 1, tope(alto(x, z - e) - alto(x, z + e))).normalize(), p = vec(x, alto(x, z), z);
    ps.push(p);
    sitios.push({ p, q: new Quaternion().setFromUnitVectors(ARRIBA, n).multiply(giroDe(0, i * 2.4, 0)) });
  }
  return sitios;
}

/** Un guion en milisegundos: lo que se mueve entre dos momentos (`pista`), lo que pasa en uno (`en`) y los golpes. */
export class Guion {
  fin = 0;
  /** [cuándo pega, cuánto se queda todo clavado]: así pesa. */
  readonly golpes: [number, number][] = [];
  /** [desde, hasta, a qué paso]: los ratos en cámara lenta. */
  readonly lentas: [number, number, number][] = [];
  /** Dura lo bastante para que un toque solo la apure, sin jugar. */
  larga = false;
  /** Lo que de todos modos se oye o se dice si se corta antes de ese momento. */
  readonly cortes: [antesDe: number, f: () => void][] = [];
  /** Lo que se quita al final, se haya visto entero o no. */
  readonly cierres: (() => void)[] = [];
  private hechos: [number, () => void][] = [];
  private pistas: { a: number; b: number; f: (k: number, s: number) => void }[] = [];

  en(t: number, f: () => void) {
    this.hechos.push([t, f]);
    this.fin = Math.max(this.fin, t);
  }
  /** Mueve algo entre `a` y `b`: `f` recibe de 0 a 1, y siempre llega a 1. */
  pista(a: number, b: number, f: (k: number, s: number) => void) {
    this.pistas.push({ a, b, f });
    this.fin = Math.max(this.fin, b);
  }
  espera(ms: number) {
    this.fin += ms;
  }
  va(s: number) {
    if (this.hechos.some(([t]) => t <= s)) {
      const ya = this.hechos.filter(([t]) => t <= s).sort((x, y) => x[0] - y[0]);
      this.hechos = this.hechos.filter(([t]) => t > s);
      ya.forEach(([, f]) => f());
    }
    this.pistas = this.pistas.filter((p) => {
      if (s < p.a) return true;
      const k = p.b > p.a ? Math.min(1, (s - p.a) / (p.b - p.a)) : 1;
      p.f(k, s);
      return k < 1;
    });
  }
  private paso(s: number) {
    const g = this.golpes.find(([t]) => s >= t && s < t + 3);
    if (g) return 3 / g[1];
    return this.lentas.reduce((p, [a, b, r]) => Math.min(p, mezcla(1, r, Math.min(tramo(s, a - 50, a), 1 - tramo(s, b, b + 140)))), 1);
  }
  /** Adónde llega el guion desde `s` después de `dt` milisegundos de verdad. */
  sigue(s: number, dt: number) {
    while (dt > 0) {
      const p = this.paso(s), d = Math.min(4, dt), g = this.golpes.find(([t]) => t > s && t < s + d * p), x = g ? g[0] - s : d * p;
      s += x;
      dt -= Math.max(0.001, x / p);
    }
    return s;
  }
  /** Cuánto dura de verdad, con sus golpes y su cámara lenta. */
  get dura() {
    let ms = 0;
    for (let s = 0; s < this.fin; ms += 4) s = this.sigue(s, 4);
    return ms;
  }
}

/** Resplandores acostados en la mesa, todos en un solo dibujo: cada uno con su sitio, su tamaño y su fuerza. */
export class Brillos {
  readonly o: InstancedMesh;
  private c = new Color();
  private nada = new Quaternion();
  constructor(private cuantos: number, mapa: Texture) {
    this.o = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: mapa, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1 }), cuantos);
    this.o.frustumCulled = false;
    this.o.renderOrder = 3;
    this.apaga();
  }
  pon(i: number, p: Vector3, tam: number, color: string, f: number) {
    if (i >= this.cuantos) return;
    this.o.setMatrixAt(i, M4.compose(p, this.nada, UNO.clone().setScalar(f > 0 ? tam : 0)));
    this.o.setColorAt(i, this.c.set(color).multiplyScalar(Math.max(0, f)));
    this.o.instanceMatrix.needsUpdate = this.o.instanceColor!.needsUpdate = true;
  }
  apaga() {
    for (let i = 0; i < this.cuantos; i++) this.pon(i, vec(), 0, "#000", 0);
  }
  suelta() {
    this.o.geometry.dispose();
    (this.o.material as Material).dispose();
    this.o.dispose();
  }
}

/** Un número grande en la mesa, siempre de frente: brinca al cambiar y se pone dorado al ganar. */
export class Cifra {
  readonly o: Sprite;
  private c = document.createElement("canvas");
  private t = new CanvasTexture(this.c);
  private dice = "";
  constructor(private e: Escena, private tam: number) {
    this.c.width = this.c.height = 128;
    this.t.colorSpace = SRGBColorSpace;
    this.o = new Sprite(new SpriteMaterial({ map: this.t, transparent: true, depthWrite: false, toneMapped: false }));
    this.o.scale.setScalar(tam);
    this.o.renderOrder = 6;
  }
  pon(n: number | string, { oro = false, brinca = true } = {}) {
    const dice = `${n}${oro}`, x = String(n);
    if (dice === this.dice) return;
    this.dice = dice;
    const k = this.c.getContext("2d")!;
    k.clearRect(0, 0, 128, 128);
    k.fillStyle = oro ? "rgba(58,34,8,.94)" : "rgba(24,15,9,.86)";
    k.beginPath();
    k.arc(64, 64, oro ? 56 : 58, 0, Math.PI * 2);
    k.fill();
    if (oro) {
      k.strokeStyle = "#ffcf73";
      k.lineWidth = 7;
      k.stroke();
    }
    k.fillStyle = oro ? "#ffe3a1" : "#f7e7c8";
    k.font = `700 ${[76, 76, 76, 58, 50][Math.min(4, x.length)]}px Inter, system-ui, sans-serif`;
    k.textAlign = "center";
    k.textBaseline = "middle";
    k.fillText(x, 64, 69);
    this.t.needsUpdate = true;
    if (brinca) this.brinca(oro ? 0.6 : 0.34, oro ? 420 : 190);
  }
  private vez = 0;
  brinca(f = 0.34, ms = 190) {
    const vez = ++this.vez;
    this.e.anima(ms, (k) => vez === this.vez && this.o.scale.setScalar(this.tam * (1 + f * Math.sin(k * Math.PI))));
  }
  suelta() {
    this.t.dispose();
    this.o.material.dispose();
  }
}

export abstract class MesaDeMadera<V = unknown> extends MesaTablero {
  readonly polvo: Polvo;
  protected mancha = redondel("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  protected brillos: Brillos;
  /** La última jugada que se puso, y cómo quedó la mesa con ella. */
  protected n = -1;
  private puesta = "";
  /** La jugada `n` ya está puesta (`seVio`: se vio cómo pasó). */
  alLlegar: (n: number, seVio: boolean) => void = () => {};
  /** Algo que conviene decir con palabras en ese momento de la jugada `n`. */
  alDecir: (que: string, n: number) => void = () => {};
  private corren = 0;
  private desde = 0;
  /** Lo que se está viendo es largo: un toque solo lo apura, no juega. */
  private larga = false;

  constructor(e: Escena, brillos = 24) {
    super(e);
    this.polvo = new Polvo(e);
    this.polvo.alEchar = () => {
      if (e.alPaso) return;
      e.alPaso = (dt) => {
        if (!this.polvo.pasa(dt * this.ritmo)) e.alPaso = null;
        return true;
      };
    };
    this.brillos = new Brillos(brillos, this.mancha);
    this.fijo.add(this.brillos.o);
  }

  // ---------------------------------------------------------------- poner y contar
  /** La mesa exactamente como dice el estado, sin contar nada. */
  protected abstract coloca(v: V): void;
  /** Lo que se ve de la jugada con la que se llegó a `v` (`null`: no es la que seguía, y solo se pone). */
  protected abstract relata(v: V): Guion | null;
  /** La cuenta del final, a la vista. */
  protected abstract relataFinal(v: V): Guion;
  /** Cómo queda la mesa ya contada. */
  protected abstract resuelve(v: V): void;
  /** Lo que tiene que ser igual para que la mesa ya esté puesta. */
  protected abstract firma(v: V): string;

  pon(v: V, n: number) {
    const firma = this.firma(v);
    if (n === this.n && firma === this.puesta) return;
    this.termina();
    const g = this.n >= 0 && n === this.n + 1 ? this.relata(v) : null;
    this.n = n;
    this.puesta = firma;
    const cierra = () => {
      this.coloca(v);
      this.alLlegar(n, !!g);
      this.e.pide();
    };
    if (g) this.corre(g, cierra);
    else cierra();
  }
  /** Cuenta la partida a la vista y avisa al terminar. */
  cuenta(v: V, fin: () => void) {
    const g = this.relataFinal(v), cierra = () => {
      this.resuelve(v);
      // sin movimiento, se pone ya contada y se deja un rato para mirarla (un toque la pasa)
      if (this.e.quieto) this.reloj = setTimeout((this.sigue = () => {
        this.sigue = null;
        fin();
      }), 1400);
      else fin();
    };
    this.corre(g, cierra);
  }
  /** Ya contada, sin verla contar (se abrió una partida que había terminado). */
  contada(v: V) {
    this.resuelve(v);
    this.e.pide();
  }
  private reloj: ReturnType<typeof setTimeout> | undefined;
  private sigue: (() => void) | null = null;

  // ---------------------------------------------------------------- lo que lleva cada quien
  /** Lo que lleva cada quien, al paso de lo que se ve en la mesa (las placas lo siguen). */
  van: readonly [number, number] = [0, 0];
  private oyen = new Set<() => void>();
  oye = (f: () => void) => {
    this.oyen.add(f);
    return () => void this.oyen.delete(f);
  };
  protected marcador(a: number, b: number) {
    if (this.van[0] === a && this.van[1] === b) return;
    this.van = [a, b];
    this.oyen.forEach((f) => f());
  }
  protected suma(a: 0 | 1, n: number) {
    this.marcador(this.van[0] + (a ? 0 : n), this.van[1] + (a ? n : 0));
  }

  // ---------------------------------------------------------------- el guion
  private tiembla = 0;
  private empujon = 0;
  private ritmo = 1;
  /** Hay algo viéndose ahora. */
  get ocupada() {
    return this.corren > 0;
  }
  /** Corre un guion y al final llama a `cierra`, se haya visto entero o no. */
  private corre(g: Guion, cierra: () => void) {
    const ms = g.dura;
    let s = 0, antes = 0;
    this.tiembla = this.empujon = 0;
    this.larga = g.larga;
    this.corren++;
    this.desde = performance.now();
    this.e.anima(ms, (k) => {
      if (k >= 1) return;
      const dt = k * ms - antes, s1 = g.sigue(s, dt);
      antes = k * ms;
      this.ritmo = dt > 0 ? Math.max(0.05, (s1 - s) / dt) : 1;
      g.va((s = s1));
      // el temblor va con el reloj de verdad: mientras el golpe está clavado, todo vibra
      this.tiembla *= Math.exp(-dt / 165);
      this.empujon *= Math.exp(-dt / 230);
      const f = this.tiembla > 0.02 ? this.tiembla : 0, t = antes;
      this.e.mundo.position.set(f * 0.045 * Math.sin(t * 0.093), f * 0.055 * Math.sin(t * 0.127 + 1), f * 0.045 * Math.cos(t * 0.108));
      this.e.mundo.rotation.set(f * 0.006 * Math.sin(t * 0.071), 0, f * 0.007 * Math.sin(t * 0.083 + 2));
      this.e.empuja(this.empujon > 0.01 && !this.cenital ? this.empujon * 0.11 : 0, f * 0.008 * Math.sin(t * 0.061));
    }, () => {
      this.corren--;
      this.ritmo = 1;
      this.e.mundo.position.set(0, 0, 0);
      this.e.mundo.rotation.set(0, 0, 0);
      this.e.empuja(0, 0);
      this.brillos.apaga();
      g.cortes.forEach(([t, f]) => s < t && f());
      g.cierres.forEach((f) => f());
      this.aleja();
      cierra();
    });
  }
  /** Lo que se dice con palabras a los `t` milisegundos de la jugada `n` (aunque se corte antes). */
  protected dice(g: Guion, t: number, que: string, n = this.n + 1) {
    const f = () => this.alDecir(que, n);
    g.en(t, f);
    g.cortes.push([t, f]);
  }
  /** Un golpe de verdad (`f`: 1 es fuerte): tiembla la mesa, la cámara se echa encima y el teléfono vibra. */
  protected sacude(f: number) {
    this.tiembla = Math.max(this.tiembla, f);
    this.empujon = Math.max(this.empujon, Math.min(1, f * 0.62));
    navigator.vibrate?.(Math.round(8 + 20 * f));
  }
  /** Deja ya todo como termina, también lo que empezaría después (llegó otra jugada). */
  protected termina() {
    for (let i = 0; i < 3; i++) this.e.apura();
  }

  // ---------------------------------------------------------------- las marcas
  /** Una marca que brota en su sitio. */
  protected brota(o: Object3D, espera = 0) {
    const s = o.scale.clone();
    o.scale.setScalar(0.001);
    this.e.anima(190, (k) => o.scale.copy(s).multiplyScalar(Math.max(0.001, k < 0.7 ? suave(k / 0.7) * 1.14 : mezcla(1.14, 1, (k - 0.7) / 0.3))), undefined, espera);
  }

  // ---------------------------------------------------------------- la cámara
  /** La vista de la mesa entera, mientras la cámara está de cerca. */
  private casa: Pose | null = null;
  private deCerca = false;
  /** ¿Se mira de cerca lo grande? (desde arriba, o con menos movimiento, la cámara ni se mueve) */
  protected get conCamara() {
    return !this.cenital && !this.e.quieto;
  }
  protected get mirada(): Mirada {
    return { alto: this.cenital ? this.plano : this.parado ? this.alturas.parado : this.alturas.ancho, giro: this.giro };
  }
  /** La cámara va a ver esos sitios, con `m` de aire alrededor y `baja` grados más abajo. */
  protected ve(sitios: Vector3[], m: number, { ms = 500, baja = 8, giro = 0, sube = 0.8 } = {}) {
    if (!this.conCamara) return;
    this.casa ??= this.e.casa;
    this.deCerca = true;
    const puntos = sitios.flatMap((p) => [-m, m].flatMap((d) => [vec(p.x + d, 0, p.z), vec(p.x, 0, p.z + d)]).concat(vec(p.x, sube, p.z))), { alto, giro: g } = this.mirada;
    this.e.encuadra(puntos, { alto: alto - baja, giro: g + giro }, this.orillas, ms);
  }
  /** La cámara vuelve adonde estaba. */
  protected aleja(ms = 750) {
    if (!this.deCerca) return;
    this.deCerca = false;
    if (this.casa) this.e.lleva(this.casa, ms, () => (this.casa = null));
  }
  mira(cenital: boolean, g = this.giro, ms = 900) {
    if (cenital !== this.cenital || g !== this.giro) this.termina();
    this.deCerca = false;
    super.mira(cenital, g, ms);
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

  // ---------------------------------------------------------------- un toque apura
  private toque: { x: number; y: number } | null = null;
  baja(ev: PointerEvent) {
    this.toque = { x: ev.clientX, y: ev.clientY };
    super.baja(ev);
  }
  sube(ev: PointerEvent) {
    const a = this.toque;
    this.toque = null;
    if (a && Math.hypot(ev.clientX - a.x, ev.clientY - a.y) < 10) {
      if (this.sigue) {
        clearTimeout(this.reloj);
        this.sigue();
      }
      if (this.ocupada) {
        const { larga } = this;
        // lo que se está viendo queda ya como termina (el toque que hizo la jugada no cuenta)
        if (performance.now() - this.desde > 450) this.e.apura();
        // en lo largo todavía no se ve dónde se puede jugar: ese toque no pone nada sin querer
        if (larga) return this.olvidaDedo();
      }
    }
    super.sube(ev);
  }
  protected desliza(d: { px: number; py: number }, ev: PointerEvent) {
    if (!this.deCerca) super.desliza(d, ev);
  }

  suelta() {
    clearTimeout(this.reloj);
    super.suelta();
    this.polvo.suelta();
    this.brillos.suelta();
    this.mancha.dispose();
  }
}
