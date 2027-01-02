/**
 * Lo que comparten las damas, el cuatro y el tres en raya cuando cobran vida (pedido de Luis, 1-ene-2027): cada jugada es un guion
 * (`Guion`) con su impulso, su golpe que se queda clavado un instante, lo que se rompe y el respiro de después. La mesa brinca, levanta
 * polvo, y la cámara se acerca y vuelve. Con un toque, lo que se ve queda ya como termina (`cierres`), sin nada suelto.
 */
import { Group, Matrix4, Mesh, PlaneGeometry, Quaternion, Vector3, type BufferGeometry, type Material, type MeshPhysicalMaterial, type Object3D } from "three";
import { mezcla, suave, tramo, type Escena, type Mirada, type Orillas, type Pose } from "./escena";
import type { Derrumbe, Trozo } from "./derrumbe";
import { azarFijo, parte, tine, type Pedazo } from "./pedazos";
import { Polvo } from "./polvo";
import { junta, reparte, torno } from "./geometria";
import { redondel } from "./materiales";
import { MesaTablero } from "./tablero3d";

/** Un disco torneado con dos anillos en la cara, de radio 1. */
export const discoTorneado = (alto: number) =>
  torno([[0, 0], [0.93, 0], [1, 0.07], [1, alto - 0.07], [0.94, alto], [0.81, alto], [0.77, alto - 0.055], [0.63, alto - 0.055], [0.59, alto], [0.38, alto], [0.34, alto - 0.055], [0, alto - 0.055]], 56);

export const vec = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
/** Un número al azar entre −a y a. */
export const az = (a: number) => (Math.random() * 2 - 1) * a;
export const ARRIBA = vec(0, 1, 0);
/** El giro de `a` radianes alrededor de ese eje. */
export const giro = (eje: Vector3, a: number) => new Quaternion().setFromAxisAngle(eje, a);

/** Un guion en milisegundos que se arma por partes: lo que se mueve entre dos momentos (`pista`) y lo que pasa en uno (`en`). */
export class Guion {
  fin = 0;
  /** Cuándo pega: ahí el guion se queda clavado un instante, y así pesa. */
  readonly golpes: number[] = [];
  /** [desde, hasta, a qué paso]: los ratos en cámara lenta. */
  readonly lentas: [number, number, number][] = [];
  readonly hechos: [number, () => void][] = [];
  /** Deja todo como queda, se haya visto o no. */
  readonly cierres: (() => void)[] = [];
  /** Lo que suena si se corta antes de ese momento. */
  resumen: [hasta: number, suena: () => void] | null = null;
  private pistas: { a: number; b: number; f: (k: number, s: number) => void }[] = [];
  private siempre: ((s: number, ds: number) => void)[] = [];

  /** Dura por lo menos hasta ahí. */
  alarga(t: number) {
    this.fin = Math.max(this.fin, t);
  }
  en(t: number, f: () => void) {
    this.hechos.push([t, f]);
    this.alarga(t);
  }
  /** Mueve algo entre `a` y `b`: `f` recibe de 0 a 1, y siempre llega a 1. */
  pista(a: number, b: number, f: (k: number, s: number) => void) {
    this.pistas.push({ a, b, f });
    this.alarga(b);
  }
  cada(f: (s: number, ds: number) => void) {
    this.siempre.push(f);
  }
  va(s: number, ds: number) {
    this.pistas = this.pistas.filter((p) => {
      if (s < p.a) return true;
      const k = p.b > p.a ? Math.min(1, (s - p.a) / (p.b - p.a)) : 1;
      p.f(k, s);
      return k < 1;
    });
    for (const f of this.siempre) f(s, ds);
  }
}

/** Cómo se parte una forma: en cuántos pedazos, de qué tono es por dentro y con qué material se ve lo partido. */
export type Receta = { n: number; adentro: readonly [number, number, number]; roto: Material; semilla: number; mide?: number; aspero?: number };

export abstract class MesaViva extends MesaTablero {
  readonly polvo: Polvo;
  protected mancha = redondel("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  /** La jugada `n` ya se vio entera. */
  alLlegar: (n: number) => void = () => {};
  /** Ya se vio cómo terminó la partida: puede salir el resultado. */
  alContar: () => void = () => {};
  private corren = 0;
  private desde = 0;
  private ritmo = 1;

  constructor(e: Escena) {
    super(e);
    this.polvo = new Polvo(e);
    this.polvo.alEchar = () => this.vive(this.sopla);
  }
  /** Hay algo viéndose ahora. */
  get ocupada() {
    return this.corren > 0;
  }

  // ---------------------------------------------------------------- el guion
  private tiembla = 0;
  private empujon = 0;
  /** Corre un guion. Devuelve cuánto tarda de verdad (con sus golpes clavados y su cámara lenta). */
  corre(g: Guion, alFin: () => void = () => {}): number {
    const paso = (s: number) => {
      if (g.golpes.some((x) => s >= x && s < x + 3)) return 0.036;
      return g.lentas.reduce((p, [a, b, r]) => Math.min(p, mezcla(1, r, Math.min(tramo(s, a - 50, a), 1 - tramo(s, b, b + 140)))), 1);
    };
    let ms = 0;
    for (let s = 0; s < g.fin; s += 4 * paso(s)) ms += 4;
    const cola = [...g.hechos].sort((a, b) => a[0] - b[0]);
    let s = 0, antes = 0;
    this.tiembla = this.empujon = 0;
    this.corren++;
    this.desde = performance.now();
    this.e.anima(ms, (k) => {
      if (k >= 1) return;
      const pasa = k * ms - antes;
      let ds = 0;
      antes = k * ms;
      for (let dt = pasa; dt > 0; dt -= 4) {
        const x = Math.min(4, dt) * (this.ritmo = paso(s));
        s += x;
        ds += x;
      }
      while (cola.length && cola[0][0] <= s) cola.shift()![1]();
      g.va(s, ds);
      // el temblor va con el reloj de verdad: mientras el golpe está clavado, todo vibra
      this.tiembla *= Math.exp(-pasa / 165);
      this.empujon *= Math.exp(-pasa / 230);
      const f = this.tiembla > 0.02 ? this.tiembla : 0;
      this.e.mundo.position.set(f * 0.045 * Math.sin(antes * 0.093), f * 0.055 * Math.sin(antes * 0.127 + 1), f * 0.045 * Math.cos(antes * 0.108));
      this.e.mundo.rotation.set(f * 0.006 * Math.sin(antes * 0.071), 0, f * 0.007 * Math.sin(antes * 0.083 + 2));
      this.e.empuja(this.empujon > 0.01 && !this.cenital ? this.empujon * 0.12 : 0, f * 0.008 * Math.sin(antes * 0.061));
    }, () => {
      this.corren--;
      this.ritmo = 1;
      this.e.mundo.position.set(0, 0, 0);
      this.e.mundo.rotation.set(0, 0, 0);
      this.e.empuja(0, 0);
      if (g.resumen && s < g.resumen[0]) g.resumen[1]();
      g.cierres.forEach((f) => f());
      alFin();
    });
    return this.e.quieto ? 0 : ms;
  }
  /** Un golpe de verdad (`f`: 1 es fuerte): tiembla la mesa, la cámara se echa encima y el teléfono vibra. */
  sacude(f: number) {
    this.tiembla = Math.max(this.tiembla, f);
    this.empujon = Math.max(this.empujon, Math.min(1, f * 0.62));
    navigator.vibrate?.(Math.round(10 + 20 * f));
  }
  /** Termina ya todo lo que se esté viendo, también lo que empezaría después (llegó otra jugada). */
  termina() {
    for (let i = 0; i < 4; i++) this.e.apura();
  }

  // ---------------------------------------------------------------- lo que se mueve solo
  private vivos = new Set<(dt: number) => boolean>();
  /** `f` se llama en cada cuadro mientras devuelva que sí. */
  protected vive(f: (dt: number) => boolean) {
    this.vivos.add(f);
    this.e.alPaso ??= this.pasoVivo;
    this.e.pide();
  }
  private pasoVivo = (dt: number) => {
    for (const f of [...this.vivos]) if (!f(dt)) this.vivos.delete(f);
    if (!this.vivos.size) this.e.alPaso = null;
    return true;
  };
  private sopla = (dt: number) => this.polvo.pasa(dt * this.ritmo);

  // ---------------------------------------------------------------- lo que se rompe
  private cortes = new Map<string, { ps: Pedazo[]; gs: BufferGeometry[] }>();
  private sueltos = new Set<Object3D>();
  /** Parte una forma, una sola vez (`clave`: la forma y su tono). */
  protected corta(clave: string, g: BufferGeometry, r: Receta) {
    let c = this.cortes.get(clave);
    if (!c) {
      const ps = parte(g, { n: r.n, aspero: r.aspero ?? 1, mide: r.mide ?? 1.4, azar: azarFijo(r.semilla) });
      this.cortes.set(clave, (c = { ps, gs: ps.map((p) => tine(p, r.adentro)) }));
    }
    return c;
  }
  /** Cambia una figura por sus pedazos, cada uno en su sitio: a la vista, igual que antes. */
  protected rompe(o: Mesh, clave: string, r: Receta): Trozo[] {
    const { ps, gs } = this.corta(clave, o.geometry, r), q = new Quaternion(), s = vec();
    this.e.mundo.updateWorldMatrix(true, false);
    o.updateWorldMatrix(true, false);
    const m = new Matrix4().copy(this.e.mundo.matrixWorld).invert().multiply(o.matrixWorld);
    m.decompose(vec(), q, s);
    o.visible = false;
    return ps.map((p, i) => {
      const x = new Mesh(gs[i], [o.material as Material, r.roto]);
      x.position.copy(p.c).applyMatrix4(m);
      x.quaternion.copy(q);
      x.castShadow = x.receiveShadow = true;
      this.suma(x);
      return { o: x, puntas: p.puntas, r: p.r, arriba: p.arriba };
    });
  }
  /** Lo de adentro no está pulido ni barnizado: recién partido no brilla como un espejo. */
  protected adentro(m: Material, aspero = 0.94): Material {
    const x = m.clone() as MeshPhysicalMaterial;
    x.roughness = aspero;
    // casi nada de barniz, pero no cero: así el teléfono usa el mismo dibujo que ya tiene listo y el golpe no se traba
    if (x.clearcoat) x.clearcoat = 0.002;
    this.propios.push(x);
    return x;
  }
  protected propios: { dispose(): void }[] = [];
  /** Pone algo suelto en la mesa, que se recoge al terminar. */
  protected suma<T extends Object3D>(o: T): T {
    this.sueltos.add(o);
    this.e.mundo.add(o);
    return o;
  }
  protected saca(o: Object3D) {
    o.removeFromParent();
    this.sueltos.delete(o);
  }
  /** Recoge todo lo suelto. */
  protected limpia() {
    for (const o of [...this.sueltos]) this.saca(o);
  }
  private piedritas = [0, 1, 2].map((k) => junta(torno([[0, -1], [0.72 + k * 0.1, -0.5], [0.95 - k * 0.12, 0.15], [0.5, 0.8 - k * 0.1], [0, 1]], 5 + k)));
  /** Unos pedacitos que saltan del golpe. */
  protected gravilla(d: Derrumbe, m: Material, en: Vector3, cuantos: number, v: Vector3, abre: number, sube = 1.1): Trozo[] {
    return Array.from({ length: cuantos }, (_, i) => {
      const r = 0.018 + Math.random() ** 2 * 0.036, o = new Mesh(this.piedritas[i % 3], m);
      o.scale.setScalar(r);
      o.position.copy(en).add(vec(az(0.16), az(0.05), az(0.16)));
      o.quaternion.set(az(1), az(1), az(1), az(1)).normalize();
      o.receiveShadow = true;
      this.suma(o);
      const t: Trozo = { o, puntas: [], r, arriba: false, chico: true };
      d.cuerpo([t], { v: v.clone().multiplyScalar(0.3 + Math.random() * 0.9).add(vec(az(abre), Math.random() * abre * sube, az(abre))), w: vec(az(14), az(14), az(14)) });
      return t;
    });
  }
  /** Los escombros se deshacen entre `desde` y `hasta`: se encogen hasta el piso y dejan un poco de polvo. */
  protected barre(d: Derrumbe, ts: Trozo[], desde: number, hasta: number, color: string) {
    const cada = ts.map((t) => ({ t, en: desde + Math.random() * Math.max(0, hasta - desde - 300), y: 0, s: null as Vector3 | null }));
    return (s: number) => {
      if (s < desde) return;
      for (const c of cada) {
        const k = tramo(s, c.en, c.en + 300), { t } = c;
        if (!k || !t.o.parent) continue;
        if (!c.s) {
          c.y = t.o.position.y;
          c.s = t.o.scale.clone();
          d.cuerpos = d.cuerpos.filter((x) => !x.partes.some((p) => p.t === t));
          if (!t.chico) this.polvo.echa(t.o.position, { cuantas: 1, tam: 0.32, fuerza: 0.1, sube: 0.16, ms: 560, denso: 0.32, color });
        }
        const q = 1 - suave(k);
        t.o.scale.copy(c.s).multiplyScalar(Math.max(0.001, q));
        t.o.position.y = c.y * (0.12 + 0.88 * q);
        if (k >= 1) this.saca(t.o);
      }
    };
  }
  /** Lo que conviene tener listo (los cortes, los dibujos del golpe), de a poco y cuando el teléfono está libre: así el primer golpe no se traba. */
  protected prepara(cosas: (() => void)[]) {
    const cola = [...cosas, () => this.polvo.prepara()], libre = (f: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 300));
    const una = () => {
      if (this.muerta) return;
      cola.shift()?.();
      if (cola.length) libre(una);
    };
    libre(una);
  }
  /** Deja listos en el teléfono unos materiales que van a aparecer de pronto: sin esto, el primer golpe se traba. */
  protected calienta(ms: Material[]) {
    const g = new Group(), t = new PlaneGeometry(0.01, 0.01);
    g.add(...ms.map((m) => new Mesh(t, m)));
    this.e.renderer.compile(g, this.e.camara, this.e.scene);
    t.dispose();
  }
  protected muerta = false;

  // ---------------------------------------------------------------- la cámara
  /** La vista de la mesa entera, mientras la cámara está de cerca. */
  private casa: Pose | null = null;
  /** Adónde va la cámara mientras se acomoda (giraron el teléfono, cambiaron de vista): si algo la llama a medio camino, después vuelve ahí. */
  private rumbo: Pose | null = null;
  private deCerca = false;
  private get mirada(): Mirada {
    return { alto: this.cenital ? this.plano : this.parado ? this.alturas.parado : this.alturas.ancho, giro: this.giro };
  }
  /** ¿Se mira de cerca lo grande? (desde arriba, o con menos movimiento, la cámara ni se mueve) */
  get conCamara() {
    return !this.cenital && !this.e.quieto;
  }
  /** La cámara va a ver eso. */
  protected ve(puntos: Vector3[], m: Mirada, ms: number) {
    if (!this.conCamara) return;
    this.sale();
    this.e.encuadra(puntos, m, this.orillas, ms);
  }
  /** La cámara acompaña lo que se mueve, cuadro por cuadro (`k`: cuánto se acerca ahora). */
  protected acompana(puntos: Vector3[], m: Mirada, k: number) {
    if (!this.conCamara) return;
    this.sale();
    this.e.sigue(puntos, m, this.orillas, k);
  }
  private sale() {
    this.casa ??= this.rumbo ?? this.e.vista;
    this.rumbo = null;
    this.deCerca = true;
  }
  /** La cámara vuelve adonde estaba. */
  protected aleja(ms = 800) {
    if (!this.deCerca) return;
    this.deCerca = false;
    if (this.casa) this.e.lleva(this.casa, ms, () => (this.casa = null));
  }
  mira(cenital: boolean, g = this.giro, ms = 900) {
    if (cenital !== this.cenital || g !== this.giro) this.e.apura();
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
    this.orillas = o;
    this.e.pide();
    const va = (this.rumbo = this.e.resuelve(this.puntos(), this.mirada, o));
    this.e.lleva(va, ms, () => this.rumbo === va && (this.rumbo = null));
  }
  /** La mesa redonda donde se apoya el juego y donde cae lo que se sale del tablero. */
  protected mesaRedonda(r: number, y: number, tinte: string): Mesh {
    const g = reparte(torno([[0, -0.9], [r - 0.3, -0.9], [r - 0.04, -0.7], [r, -0.2], [r - 0.08, -0.05], [r - 0.3, 0], [0, 0]], 96), r * 0.7);
    const o = this.mete(g, this.m.de("caliza", { tinte, pulido: 0.42, relieve: 0.5 }));
    o.position.y = y;
    return o;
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
    // lo que se está viendo queda ya como termina (el toque que hizo la jugada no cuenta)
    if (a && this.ocupada && Math.hypot(ev.clientX - a.x, ev.clientY - a.y) < 10 && performance.now() - this.desde > 450) this.e.apura();
    super.sube(ev);
  }
  protected desliza(d: { px: number; py: number }, ev: PointerEvent) {
    if (!this.deCerca) super.desliza(d, ev);
  }

  suelta() {
    this.muerta = true;
    super.suelta();
    this.polvo.suelta();
    this.mancha.dispose();
    this.propios.forEach((x) => x.dispose());
    this.piedritas.forEach((g) => g.dispose());
    this.cortes.forEach(({ ps, gs }) => (ps.forEach((p) => p.geo.dispose()), gs.forEach((g) => g.dispose())));
  }
}
