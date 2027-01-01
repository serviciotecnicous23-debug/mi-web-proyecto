/**
 * El tablero de ajedrez en 3D: pone las piezas, las mueve, marca las casillas y sabe cuál se tocó o se arrastró. Cómo se atacan y se
 * rompen está en `batalla.ts`; aquí se decide cuándo, desde dónde se mira y cómo se cuenta el jaque mate.
 */
import { CanvasTexture, CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RingGeometry, SRGBColorSpace, Vector3, type BufferGeometry, type Material, type Object3D, type Texture } from "three";
import { sinSalida } from "@shared/mesa/ajedrez";
import { Escena, mezcla, sale, suave, tramo, type Mirada, type Orillas, type Pose } from "./escena";
import { Batalla, type Estatua } from "./batalla";
import { Materiales, redondel } from "./materiales";
import { junta, losa, marco, reparte, torno } from "./geometria";
import { armaPieza, formasDe, juegoDe, materiaDe } from "./ajedrez-piezas";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import type { PasoDelFinal } from "../templo/mesa/piezas-ajedrez";

type Pieza = Estatua;
export type Jugada3D = { de: number; a: number; come: boolean } | null;
/** Cómo se comen: con el duelo entero (`batalla`) o de una vez (`rapida`). */
export type Ritmo = "batalla" | "rapida";
export type Marcas3D = { elegida: number | null; destinos: number[]; ultima: [number, number] | null; jaque: number | null };
/** Con qué piezas se juega: cada tipo (1 a 6) de su colección, y el tablero. */
export type Vestido = { piezas: Record<number, string>; tablero: string };

const x = (sq: number) => (sq & 7) - 3.5, z = (sq: number) => (sq >> 3) - 3.5, en = (sq: number) => new Vector3(x(sq), 0, z(sq));
const RAD = Math.PI / 180;
const ALTO = [0, 0.84, 1.08, 1.17, 0.97, 1.24, 1.44];
/** Cada pieza sabe dos ataques y se van turnando. Sale de la posición misma: se ve igual en los dos teléfonos y al repetirla. */
const conOtro = (j: { de: number; a: number }, quedan: number): boolean => {
  const fijo = import.meta.env.DEV ? (window as { __remate?: number }).__remate : undefined;
  return fijo !== undefined ? !!fijo : ((quedan >> 1) + j.de + j.a) % 2 > 0;
};
/** Desde dónde se mira cada ataque (el de `batalla.ts` y el de `remates.ts`): cuánto se corre hacia donde se va lo que se rompe, cuánto abarca y qué tan alto. */
const MARCOS: [corre: number, abarca: number, alto: number][][] = [
  [[0, 0, 0], [0.3, 1.35, 1.55], [0, 1.4, 2.85], [0.1, 1.3, 1.6], [0.75, 1.6, 1.6], [0, 1.45, 2.6], [0.1, 1.35, 1.6]],
  [[0, 0, 0], [0, 1.35, 2.7], [0.6, 1.6, 2.3], [0.1, 1.35, 1.6], [0.15, 1.45, 1.5], [0, 1.45, 3], [-0.3, 1.6, 2.5]],
];

export class MesaAjedrez {
  readonly m = new Materiales();
  private piezas: Pieza[] = [];
  private tablero = new Group();
  private mesa: Mesh;
  private marcas = new Group();
  private n = -1;
  private vestido: Vestido | null = null;
  private armario = new Map<string, Object3D>();
  private vestida: Promise<unknown> = Promise.resolve();
  private t: number[] = [];
  private plano = 0;
  private alReves = false;
  private cenital = false;
  private batalla: Batalla;
  ritmo: Ritmo = "batalla";
  /** Hay una jugada en camino: lo que se anuncia (el jaque) espera a que llegue. */
  private moviendo = false;
  private marcado: Marcas3D | null = null;
  /** La jugada `n` ya se vio entera. */
  alLlegar: (n: number) => void = () => {};
  /** Lo que hace un toque en la mesa mientras se ve algo largo: dejarlo ya como queda. */
  private salta: (() => void) | null = null;
  private desde = 0;
  /** La vista de la mesa entera, mientras la cámara está de cerca. */
  private casa: Pose | null = null;
  private deCerca = false;
  private porque = new Group();
  private contando = false;
  private orillas: Orillas = { arriba: 90, abajo: 90, lados: 8 };
  private halo = redondel("rgba(0,0,0,.62)", "rgba(0,0,0,0)");
  private rojo = redondel("rgba(255,52,30,.95)", "rgba(255,40,20,0)");
  private apoyo = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private sombraDePie = new MeshBasicMaterial({ map: this.halo, transparent: true, depthWrite: false });
  private verde = new MeshStandardMaterial({ color: "#6f9c62", roughness: 0.55, transparent: true, opacity: 0.62, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  private vivo = new MeshStandardMaterial({ color: "#5fbf45", emissive: "#3f9e27", emissiveIntensity: 0.75, roughness: 0.4, transparent: true, opacity: 0.94, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false });
  private alarma = new MeshBasicMaterial({ map: this.rojo, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  private cerrada = new MeshBasicMaterial({ color: "#d8402a", transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  private ocupada = new MeshBasicMaterial({ color: "#b9b2a8", transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  private linea = lineaDeLuz();
  private rayo = new MeshBasicMaterial({ map: this.linea, color: "#ff6a34", transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6 });
  private hilo = new MeshBasicMaterial({ map: this.linea, color: "#ffc46b", transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 });
  private formas = { casilla: this.apoyo, punto: new CircleGeometry(0.17, 28).rotateX(-Math.PI / 2), aro: new RingGeometry(0.38, 0.47, 40).rotateX(-Math.PI / 2), marco: new RingGeometry(0.6, 0.695, 4, 1).rotateZ(Math.PI / 4).rotateX(-Math.PI / 2) };
  /** Lo que hace la pantalla cuando se toca una casilla (`suelta`: se arrastró hasta ahí). */
  alTocar: (sq: number, arrastrada?: boolean) => void = () => {};
  puede: (sq: number) => boolean = () => false;
  esDestino: (sq: number) => boolean = () => false;

  constructor(readonly e: Escena) {
    const piedra = this.m.de("caliza", { tinte: "#a89c8e", pulido: 0.42, relieve: 0.5 });
    this.mesa = new Mesh(reparte(torno([[0, -0.02], [7.1, -0.02], [7.32, -0.07], [7.4, -0.2], [7.36, -0.75], [7.1, -0.95], [0, -0.95]], 96), 5.2), piedra);
    this.mesa.position.y = -0.5;
    this.mesa.receiveShadow = true;
    e.mundo.add(this.mesa, this.tablero, this.marcas, this.porque);
    e.sol.target.position.set(0, 0, 0.4);
    this.batalla = new Batalla(e, { estatuas: () => this.piezas, materia: (v) => materiaDe(this.vestido?.piezas[Math.abs(v)] ?? "", v), en, frente: () => (this.alReves ? Math.PI : 0), acomoda: (p) => this.acuesta(p), mancha: this.halo });
  }

  // ---------------------------------------------------------------- vestir
  viste(v: Vestido) {
    const antes = this.vestido;
    if (antes && antes.tablero === v.tablero && [1, 2, 3, 4, 5, 6].every((k) => antes.piezas[k] === v.piezas[k])) return this.vestida;
    this.vestido = v;
    this.vestida = this.vestida.then(async () => {
      for (const id of new Set(Object.values(v.piezas))) {
        if (this.armario.has(`${id}|1`)) continue;
        const j = juegoDe(id, this.m), f = await formasDe(j.forma);
        for (const k of [1, 2, 3, 4, 5, 6]) for (const s of [1, -1]) this.armario.set(`${id}|${k * s}`, armaPieza(k * s, j, f));
      }
      this.ponTablero(v.tablero);
      await this.m.listas();
      if (this.t.length) {
        // si se cambia de piezas en plena jugada, primero termina lo que se está viendo
        this.e.apura();
        this.recoge();
        this.arma(this.t);
      }
      this.batalla.prepara();
      this.e.pide();
    });
    return this.vestida;
  }
  private ponTablero(id: string) {
    const { tablero: b, letras } = juegoDe(id, this.m);
    this.tablero.traverse((o) => (o as Mesh).geometry?.dispose());
    this.tablero.clear();
    // cada casilla es una losa aparte, cortada de otro pedazo de la piedra
    const de = [[], []] as BufferGeometry[][];
    for (let sq = 0; sq < 64; sq++) {
      const oscura = ((sq >> 3) + (sq & 7)) % 2;
      const g = losa(0.992, 0.992, 0.14, { esquina: 0.012, canto: 0.011, fino: 1 });
      de[oscura].push(reparte(g, 3.1, { dx: (sq * 0.377) % 1, dy: (sq * 0.713) % 1 }).translate(x(sq), 0, z(sq)));
    }
    const pon = (g: BufferGeometry, m: Material, sombra = false) => {
      const o = new Mesh(g, m);
      o.receiveShadow = true;
      o.castShadow = sombra;
      this.tablero.add(o);
      return o;
    };
    pon(junta(...de[0]), b.clara);
    pon(junta(...de[1]), b.oscura);
    pon(marco(8.14, 8.14, [8.01, 8.01], 0.12, { esquina: 0.02, canto: 0.012, y: 0.012 }), b.filete);
    pon(reparte(marco(9, 9, [8.13, 8.13], 0.56, { esquina: 0.24, canto: 0.06, y: 0.03 }), 4.4), b.marco, true);
    const letrero = new Mesh(new PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: letrasDelMarco(letras), transparent: true, roughness: 0.55, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
    letrero.position.y = 0.033;
    letrero.receiveShadow = true;
    this.tablero.add(letrero);
  }

  // ---------------------------------------------------------------- las piezas
  private nueva(v: number, sq: number): Pieza {
    const k = Math.abs(v), molde = this.armario.get(`${this.vestido?.piezas[k]}|${v}`);
    const fuera = new Group(), dentro = new Group();
    if (molde) dentro.add(molde.clone());
    const pie = new Mesh(this.apoyo, this.sombraDePie);
    pie.scale.setScalar(k === 1 ? 0.86 : 1.02);
    pie.position.y = 0.006;
    fuera.add(pie, dentro);
    fuera.position.set(x(sq), 0, z(sq));
    fuera.rotation.y = this.alReves ? Math.PI : 0;
    fuera.userData.pieza = true;
    this.e.mundo.add(fuera);
    const p = { v, sq, fuera, dentro, alto: ALTO[k] };
    this.acuesta(p);
    return p;
  }
  private quita(p: Pieza) {
    this.e.mundo.remove(p.fuera);
    this.piezas = this.piezas.filter((q) => q !== p);
  }
  private arma(t: number[]) {
    for (const p of [...this.piezas]) this.quita(p);
    t.forEach((v, sq) => v && this.piezas.push(this.nueva(v, sq)));
  }
  /** Visto de arriba, cada pieza se recuesta para que se le vea la figura (como en un diagrama, pero de verdad). */
  private acuesta(p: Pieza) {
    const k = this.plano, s = mezcla(1, 0.7, k);
    p.dentro.rotation.x = (-Math.PI / 2) * k;
    p.dentro.scale.setScalar(s);
    p.dentro.position.set(0, 0.24 * k, (p.alto * s * k) / 2);
    (p.fuera.children[0] as Mesh).visible = k < 0.5;
  }

  /**
   * Pone la posición `t`. Si llega con la jugada que sigue, se ve la jugada, y `alLlegar` avisa cuando terminó. Devuelve cuánto tarda.
   * `vuelve`: después de un duelo, la cámara regresa a la mesa entera (en la repetición no: ahí sigue la jugada que viene).
   */
  pon(t: number[], j: Jugada3D, n: number, { ms = 520, vuelve = true } = {}): number {
    // la misma posición otra vez (la sala la repite cada tanto): nada que mover
    if (n === this.n && this.piezas.length && t.every((v, i) => v === this.t[i])) return 0;
    this.e.apura();
    this.recoge();
    const sigue = j && n === this.n + 1 && this.piezas.some((p) => p.sq === j.de);
    this.n = n;
    this.t = t;
    if (!sigue) {
      this.arma(t);
      this.llega();
      return 0;
    }
    const p = this.piezas.find((q) => q.sq === j.de)!, a = en(j.a), corona = t[j.a] !== p.v;
    // lo que ya no está es la comida (al paso, no estaba en `a`); lo que cambió de sitio sin ser la jugada es la torre del enroque
    const sobran = this.piezas.filter((q) => q !== p && (q.sq === j.a || t[q.sq] !== q.v));
    const mudada = sobran.find((q) => q.sq !== j.a && t.some((v, sq) => v === q.v && sq !== j.a && !this.piezas.some((o) => o.sq === sq)));
    const comida = sobran.find((q) => q !== mudada);
    const batalla = this.ritmo === "batalla" && !this.cenital;
    this.moviendo = true;
    this.desde = performance.now();
    this.salta = () => this.e.apura();
    p.sq = j.a;
    p.fuera.userData.alza = false;
    if (comida) this.piezas = this.piezas.filter((q) => q !== comida);
    let tarda = 0;
    const llego = () => {
      if (comida) this.e.mundo.remove(comida.fuera);
      if (!corona) return this.llega();
      // el peón que llegó al fondo se convierte
      const c = this.nueva(t[j.a], j.a);
      this.piezas = this.piezas.map((q) => (q === p ? c : q));
      const ya = () => (this.e.mundo.remove(p.fuera), this.llega());
      if (batalla) return void this.batalla.corona(p, c, ya);
      p.fuera.visible = false;
      this.e.anima(420, (k) => c.dentro.scale.setScalar(mezcla(0.4, 1, sale(k)) * mezcla(1, 0.7, this.plano)), ya);
    };
    if (mudada) {
      const b = t.findIndex((v, sq) => v === mudada.v && sq !== j.a && !this.piezas.some((o) => o.sq === sq));
      mudada.sq = b;
      if (batalla) this.batalla.camina(mudada, en(b), () => {}, { salta: 1.9, espera: 260 });
      else this.lleva(mudada, b, ms, 0.9);
    }
    if (comida && batalla) {
      const otro = conOtro(j, t.filter(Boolean).length);
      tarda = this.batalla.duelo(p, comida, a, llego, otro);
      this.acerca(p, comida, otro);
    } else if (comida) tarda = this.batalla.rapido(p, comida, a, llego, Math.abs(p.v) === 2 ? 1.25 : 0.42);
    else if (batalla) {
      tarda = this.batalla.camina(p, a, llego);
      if (corona) this.asoma(p, a, tarda);
    } else {
      tarda = ms;
      this.lleva(p, j.a, ms, Math.abs(p.v) === 2 ? 1.25 : 0.42, () => (mesaSonido.pieza(), llego()));
    }
    if (corona) tarda += batalla ? 1750 : 420;
    // la cámara vuelve cuando la que ganó ya se está luciendo
    if (vuelve && this.deCerca) this.e.anima(1, () => {}, () => this.aleja(), Math.max(0, tarda - 430));
    return tarda;
  }
  private llega() {
    this.moviendo = false;
    this.salta = null;
    if (this.marcado) this.marca(this.marcado);
    this.e.pide();
    this.alLlegar(this.n);
  }
  /** Vuelve a mostrar la última jugada, desde la posición de antes (y se queda de cerca: sigue el cuento del final). */
  otraVez(antes: number[], t: number[], j: Jugada3D, n: number): number {
    this.e.apura();
    this.recoge();
    this.arma(antes);
    this.t = antes;
    this.n = n - 1;
    const tarda = this.pon(t, j, n, { vuelve: false });
    if (this.marcado) this.marca(this.marcado);
    return tarda;
  }
  /** Quita los escombros y las señales del final. */
  private recoge() {
    this.salta?.();
    this.batalla.limpia();
    this.porque.clear();
  }
  private lleva(p: Pieza, a: number, ms: number, sube: number, fin?: () => void) {
    const x0 = p.fuera.position.x, z0 = p.fuera.position.z, y0 = p.fuera.position.y;
    p.sq = a;
    this.e.anima(ms, (k) => {
      const s = suave(k);
      p.fuera.position.set(mezcla(x0, x(a), s), y0 * (1 - s) + Math.sin(k * Math.PI) * sube, mezcla(z0, z(a), s));
    }, () => {
      p.fuera.position.set(x(a), 0, z(a));
      fin?.();
    });
  }

  // ---------------------------------------------------------------- las marcas
  marca(m: Marcas3D) {
    const { elegida, destinos, ultima } = (this.marcado = m), jaque = this.moviendo ? null : m.jaque;
    this.marcas.clear();
    const pon = (g: BufferGeometry, m: Material, sq: number, y: number, s = 1) => {
      const o = new Mesh(g, m);
      o.position.set(x(sq), y, z(sq));
      o.scale.setScalar(s);
      o.receiveShadow = m === this.verde;
      this.marcas.add(o);
      return o;
    };
    for (const sq of ultima ?? []) pon(this.formas.casilla, this.verde, sq, 0.003, 0.985);
    if (jaque !== null) {
      const o = pon(this.formas.casilla, this.alarma, jaque, 0.008, 1.5), rey = this.piezas.find((p) => p.sq === jaque);
      this.e.anima(1500, (k) => {
        o.scale.setScalar(1.35 + 0.25 * Math.sin(k * Math.PI * 5) * (1 - k));
        // el rey en jaque tiembla un momento
        if (rey && !this.plano) rey.dentro.rotation.z = 0.05 * Math.sin(k * 46) * (1 - k) ** 2;
      });
    }
    if (elegida !== null) pon(this.formas.casilla, this.vivo, elegida, 0.005, 0.985);
    for (const sq of destinos) pon(this.t[sq] ? this.formas.aro : this.formas.punto, this.vivo, sq, 0.009);
    for (const p of this.piezas) if (p.fuera.position.y === 0 || p.sq === elegida || p.fuera.userData.alza) this.alza(p, p.sq === elegida);
    this.e.pide();
  }
  private alza(p: Pieza, si: boolean) {
    if (!!p.fuera.userData.alza === si) return;
    p.fuera.userData.alza = si;
    const y0 = p.fuera.position.y;
    this.e.anima(170, (k) => (p.fuera.position.y = mezcla(y0, si ? 0.16 : 0, sale(k))));
  }

  // ---------------------------------------------------------------- la cámara
  mira(cenital: boolean, alReves: boolean, ms = 900) {
    const cambia = alReves !== this.alReves;
    if (cambia || cenital !== this.cenital) this.e.apura();
    this.deCerca = false;
    this.cenital = cenital;
    this.alReves = alReves;
    const a = this.plano, b = cenital ? 1 : 0;
    if (a !== b)
      this.e.anima(ms, (k) => {
        this.plano = mezcla(a, b, suave(k));
        this.piezas.forEach((p) => this.acuesta(p));
        this.mesa.scale.set(1 + this.plano, 1, 1 + this.plano);
      });
    if (cambia) for (const p of this.piezas) p.fuera.rotation.y = alReves ? Math.PI : 0;
    this.encuadra(this.orillas, ms);
  }
  encuadra(o: Orillas, ms = 0) {
    this.orillas = o;
    const g = this.alReves ? -1 : 1, parado = this.e.alto > this.e.ancho * 1.05;
    // el tablero entero con su marco, y la fila de atrás con el alto de sus reyes
    const b = 4.44, puntos = [new Vector3(-b, 0, b), new Vector3(b, 0, b), new Vector3(-b, 0, -b), new Vector3(b, 0, -b)];
    if (!this.cenital) puntos.push(new Vector3(0, 1.45, -3.5 * g));
    const mirada = { alto: this.cenital ? 89.5 : parado ? 61 : 47, giro: this.alReves ? 180 : 0 };
    // mientras se mira un duelo de cerca, solo se anota adónde volver
    if (this.deCerca) return void (this.casa = this.e.resuelve(puntos, mirada, o));
    this.casa = null;
    this.e.encuadra(puntos, mirada, o, ms);
  }
  /** Para la repetición: la cámara baja y sigue la jugada de cerca. */
  sigue(j: NonNullable<Jugada3D>, n: number) {
    this.deCerca = false;
    this.casa = null;
    const a = en(j.de), b = en(j.a), c = a.clone().add(b).multiplyScalar(0.5);
    const r = Math.max(1.7, a.distanceTo(b) / 2 + 1.1);
    const puntos = [-1, 1].flatMap((i) => [new Vector3(c.x + r * i, 0, c.z), new Vector3(c.x, 0, c.z + r * i), new Vector3(c.x + r * i * 0.6, 1.3, c.z)]);
    this.e.encuadra(puntos, { alto: 25, giro: (this.alReves ? 180 : 0) + (n % 2 ? 26 : -26) }, this.orillas, 900);
  }
  /** Desde dónde se ven mejor esos sitios: prueba varios ángulos y se queda con el que menos piezas tapan. */
  private angulo(sitios: Vector3[], altos: number[], sin: Pieza[], u?: Vector3, cuida = 0): Mirada {
    const g0 = this.alReves ? 180 : 0, ideal = this.e.alto > this.e.ancho ? 30 : 46;
    let mejor: Mirada = { alto: altos[0], giro: g0 }, poco = Infinity;
    altos.forEach((alto, i) => {
      for (const dg of [-14, 14, -30, 30, -48, 48, -64, 64]) {
        const a = alto * RAD, g = (g0 + dg) * RAD, dx = Math.sin(g), dz = Math.cos(g), tapa = u ? u.x * dx + u.z * dz : 0;
        // de lado se ve a los dos: ni el que ataca tapa al otro, ni al revés
        let mal = Math.abs(Math.abs(dg) - ideal) * 0.01 + i * 0.3 + cuida * (tapa > 0 ? 1 : 0.5) * tapa * tapa;
        for (const p of this.piezas) {
          if (sin.includes(p)) continue;
          const q = p.fuera.position;
          for (const s of sitios) {
            const lejos = (q.x - s.x) * dx + (q.z - s.z) * dz, lado = Math.abs((q.x - s.x) * dz - (q.z - s.z) * dx);
            if (lejos > 0.1 && lado < 0.45 && s.y + lejos * Math.tan(a) < p.alto + 0.1) mal += 1 - lado;
          }
        }
        if (mal < poco) (poco = mal), (mejor = { alto, giro: g0 + dg });
      }
    });
    return mejor;
  }
  /** La cámara baja a ver el duelo de cerca. */
  private acerca(p: Pieza, q: Pieza, otro: boolean, ms = 800) {
    if (this.e.quieto) return;
    const k = Math.abs(p.v), a = q.fuera.position.clone().setY(0), de = p.fuera.position.clone().sub(a).setY(0), l = de.length(), lugar = this.batalla.lugar(p, q, otro), u = lugar.clone().sub(a).normalize();
    // la coz no siempre pega por donde vino el caballo
    if (k === 2 && otro) de.copy(u);
    de.normalize();
    // se corre hacia donde se va lo que se rompe (la torre lo lanza lejos), y deja sitio arriba para el caballo que salta y la dama que se eleva
    const [corre, r, alto] = MARCOS[+otro][k], c = a.clone().addScaledVector(de, -corre);
    const puntos = [-1, 1].flatMap((i) => [new Vector3(c.x + r * i, 0, c.z), new Vector3(c.x, 0, c.z + r * i), new Vector3(a.x + 0.4 * i, alto, a.z)]);
    puntos.push(a.clone().addScaledVector(de, Math.min(l, 1.2) + 0.3));
    // que no haya nadie delante: ni de la que va a caer ni de donde se para la que ataca (el rey, en su segundo ataque, no se mueve de su casilla)
    const desde = otro && k === 6 ? p.fuera.position.clone() : lugar, sitios = [a.clone().setY(0.35), a.clone().setY(0.9), desde.clone().setY(0.5)];
    if (otro && (k === 2 || k === 6)) sitios.push(desde.clone().setY(0.12), desde.clone().setY(0.3));
    // el alfil se queda al lado un buen rato: que no tape. El caballo, de perfil
    this.ve(puntos, this.angulo(sitios, [33, 43, 54], [p, q], u, k === 3 ? 1.6 : k === 2 ? 1.3 : this.e.alto > this.e.ancho ? 0.35 : 1), ms);
  }
  /** La cámara baja a ver al peón que llega al fondo y se convierte. */
  private asoma(p: Pieza, a: Vector3, ms: number) {
    if (this.e.quieto) return;
    const puntos = [-1, 1].flatMap((i) => [new Vector3(a.x + 1.5 * i, 0, a.z), new Vector3(a.x, 0, a.z + 1.5 * i), new Vector3(a.x + 0.4 * i, 1.75, a.z)]);
    this.ve(puntos, this.angulo([a.clone().setY(0.35), a.clone().setY(0.9)], [36, 46, 56], [p]), ms + 150);
  }
  private ve(puntos: Vector3[], m: Mirada, ms: number, letrero = 0) {
    this.casa ??= this.e.vista;
    this.deCerca = true;
    this.e.encuadra(puntos, m, { ...this.orillas, abajo: this.orillas.abajo + letrero }, ms);
  }
  /** La cámara vuelve adonde estaba. */
  private aleja(ms = 950) {
    this.deCerca = false;
    if (this.casa) this.e.lleva(this.casa, ms, () => (this.casa = null));
  }

  // ---------------------------------------------------------------- cómo fue el final
  /**
   * Cuenta cómo terminó: la línea de quien da el jaque, las casillas cerradas (y quién cierra cada una) y el rey que cae. `alPaso` dice
   * por dónde va, para el letrero; `alFin`, que ya se puede mostrar el resultado. Con `apura` queda todo puesto.
   */
  final(lado: 0 | 1, mate: boolean, alPaso: (p: PasoDelFinal) => void, alFin: () => void): void {
    const { rey, atacan, cierran } = sinSalida(this.t, lado), R = en(rey), estatua = this.piezas.find((p) => p.sq === rey);
    if (!estatua) return alFin();
    this.contando = true;
    this.desde = performance.now();
    const termina = () => {
      if (!this.contando) return;
      this.contando = false;
      this.salta = null;
      this.aleja(1100);
      alFin();
    };
    const pinta = (m: Material, sq: number) => {
      const o = new Mesh(this.formas.casilla, m);
      o.position.set(x(sq), 0.012, z(sq));
      this.porque.add(o);
      return (k: number) => (o.visible = k > 0) && o.scale.setScalar(0.94 * (k < 1 ? mezcla(0.3, 1.06, sale(k)) : 1));
    };
    /** Una línea de luz que crece de una casilla a otra. */
    const traza = (m: Material, de: number, a: number, ancho: number, y: number) => {
      const o = new Mesh(this.formas.casilla, m), A = en(de), u = en(a).sub(A), l = u.length();
      o.rotation.y = -Math.atan2(u.z, u.x);
      this.porque.add(o);
      return (k: number) => {
        o.visible = k > 0;
        o.scale.set(Math.max(0.01, l * k), 1, ancho);
        o.position.copy(A).addScaledVector(u, k / 2).setY(y);
      };
    };
    // cuándo empieza cada parte: lo bastante despacio para leer el letrero
    const C0 = mate ? 1950 : 1000, CADA = 240, C1 = C0 + Math.max(1500, cierran.length * CADA + 600), C2 = C1 + (mate ? 1500 : 1900);
    const u = atacan.length ? R.clone().sub(en(atacan[0])).normalize() : new Vector3(0, 0, 1);
    // de cerca: el rey, lo que lo rodea, adónde va a caer y quién lo ataca
    const cerca = (c: Vector3, r: number, alto: number) => [-1, 1].flatMap((i) => [new Vector3(c.x + r * i, 0, c.z), new Vector3(c.x, 0, c.z + r * i)]).concat(new Vector3(c.x, alto, c.z));
    const mirada = this.cenital ? null : this.angulo([R.clone().setY(0.2), R.clone().setY(1), ...cierran.map((c) => en(c.sq))], [50, 58, 66], [estatua]);
    const camara = new Vector3(Math.sin((mirada?.giro ?? 0) * RAD), 0, Math.cos((mirada?.giro ?? 0) * RAD));
    // cae adonde no haya nadie, lejos de quien lo ataca y sin darle la espalda a la cámara
    const rumbos = Array.from({ length: 8 }, (_, i) => new Vector3(Math.sin((i * Math.PI) / 4), 0, Math.cos((i * Math.PI) / 4)));
    const vacia = (d: Vector3) => {
      const c = Math.round(R.x + d.x * 1.1 + 3.5), f = Math.round(R.z + d.z * 1.1 + 3.5);
      return c >= 0 && c < 8 && f >= 0 && f < 8 && !this.t[f * 8 + c];
    };
    const hacia = rumbos.map((d) => ({ d, k: 0.6 * d.dot(u) + 0.7 * d.dot(camara) + (vacia(d) ? 2 : 0) })).sort((a, b) => b.k - a.k)[0].d;
    const cae = mate ? this.batalla.caida(estatua, hacia) : null;
    const puntos = [...cerca(R, 1.6, 1.5), ...atacan.flatMap((a) => cerca(en(a), 0.55, 1.1)), ...(mate ? cerca(R.clone().addScaledVector(hacia, 1.5), 0.75, 0.5) : [])];
    const rayos = atacan.map((de) => traza(this.rayo, de, rey, 0.34, 0.02));
    const casillas = cierran.map(({ sq, por }) => ({ tapa: pinta(por === null ? this.ocupada : this.cerrada, sq), hilo: por === null ? null : traza(this.hilo, por, sq, 0.13, 0.016) }));
    const pone = (s: number) => {
      rayos.forEach((f) => f(suave(tramo(s, 550, 1200))));
      casillas.forEach(({ tapa, hilo }, i) => {
        const t = C0 + i * CADA;
        hilo?.(suave(tramo(s, t, t + 230)));
        tapa(tramo(s, t + (hilo ? 130 : 0), t + 330));
      });
    };
    pone(0);
    if (mirada && !this.e.quieto) this.ve(puntos, mirada, 1000, 60);
    const hechos: [number, () => void][] = [
      ...(mate ? [[450, () => (alPaso("jaque"), mesaSonido.jaque())] as [number, () => void]] : []),
      [C0 - 100, () => alPaso(mate ? "cerradas" : "ahogado")],
      ...cierran.map((c, i): [number, () => void] => [C0 + i * CADA + 130, () => mesaSonido.cerrada(i, c.por === null)]),
      ...(mate ? [[C1, () => alPaso("nadie")], [C2, () => alPaso("cae")]] as [number, () => void][] : []),
    ];
    const fin = C2 + (cae?.dura ?? 0);
    if (this.e.quieto) {
      // sin movimiento: todo puesto de una vez, y un rato para leerlo
      pone(C1);
      if (mate) mesaSonido.jaque();
      alPaso(mate ? "cerradas" : "ahogado");
      this.e.pide();
      const t = setTimeout(termina, 4200);
      this.salta = () => (clearTimeout(t), termina());
      return;
    }
    this.salta = () => this.e.apura();
    this.batalla.cuenta(fin, (s, ds) => (pone(s), s > C2 && cae?.va(s - C2, ds)), hechos, () => (pone(fin), cae?.fin()), termina);
  }

  // ---------------------------------------------------------------- tocar y arrastrar
  private casilla(p: Vector3): number | null {
    const c = Math.floor(p.x + 4), f = Math.floor(p.z + 4);
    return c < 0 || c > 7 || f < 0 || f > 7 ? null : f * 8 + c;
  }
  /** Lo que se quiso tocar: la casilla de abajo del dedo o la pieza que se ve ahí. */
  private apunta(px: number, py: number): number | null {
    const piso = this.casilla(this.e.enMesa(px, py));
    if (piso !== null && this.esDestino(piso)) return piso;
    let o: Object3D | null = this.e.toca(px, py, this.piezas.map((p) => p.fuera))?.object ?? null;
    while (o && !o.userData.pieza) o = o.parent;
    const de = this.piezas.find((p) => p.fuera === o)?.sq ?? null;
    if (de !== null && (this.esDestino(de) || this.puede(de))) return de;
    return piso ?? de;
  }
  private dedo: { id: number; x: number; y: number; px: number; py: number; sq: number | null; que: "nada" | "gira" | "lleva" } | null = null;
  baja(ev: PointerEvent) {
    if (this.dedo) return;
    const sq = this.apunta(ev.clientX, ev.clientY);
    this.dedo = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, px: ev.clientX, py: ev.clientY, sq, que: "nada" };
  }
  arrastra(ev: PointerEvent) {
    const d = this.dedo;
    if (!d || d.id !== ev.pointerId) return;
    if (d.que === "nada" && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 9) {
      d.que = d.sq !== null && this.puede(d.sq) ? "lleva" : "gira";
      if (d.que === "lleva" && !this.esDestino(d.sq!)) {
        this.alTocar(d.sq!, true);
        this.e.apura();
      }
    }
    if (d.que === "gira" && !this.cenital) {
      const g = this.alReves ? 180 : 0;
      this.e.gira((d.px - ev.clientX) * 0.28, (ev.clientY - d.py) * 0.2, { alto: [24, 82], giro: [g - 65, g + 65] });
    }
    if (d.que === "lleva") {
      const p = this.piezas.find((q) => q.sq === d.sq);
      const en = this.e.enMesa(ev.clientX, ev.clientY - 26, 0.3);
      if (p) p.fuera.position.set(Math.max(-4.4, Math.min(4.4, en.x)), 0.45, Math.max(-4.4, Math.min(4.4, en.z)));
      this.e.pide();
    }
    d.px = ev.clientX;
    d.py = ev.clientY;
  }
  sube(ev: PointerEvent) {
    const d = this.dedo;
    if (!d || d.id !== ev.pointerId) return;
    this.dedo = null;
    if (d.que === "nada") {
      // un toque deja ya como queda lo que se está viendo (y si era una pieza suya, queda elegida)
      const cuento = this.contando;
      if (performance.now() - this.desde > 450) this.salta?.();
      if (!cuento && d.sq !== null) this.alTocar(d.sq);
      return;
    }
    if (d.que !== "lleva") return;
    const p = this.piezas.find((q) => q.sq === d.sq);
    const a = this.casilla(this.e.enMesa(ev.clientX, ev.clientY - 26, 0.3));
    if (a !== null && this.esDestino(a)) this.alTocar(a, true);
    else if (p) {
      const { x: x0, y: y0, z: z0 } = p.fuera.position;
      this.e.anima(220, (k) => p.fuera.position.set(mezcla(x0, x(p.sq), sale(k)), mezcla(y0, p.fuera.userData.alza ? 0.16 : 0, sale(k)), mezcla(z0, z(p.sq), sale(k))));
    }
  }

  suelta() {
    this.batalla.suelta();
    this.m.suelta();
    [this.halo, this.rojo, this.linea].forEach((t) => t.dispose());
    [this.sombraDePie, this.verde, this.vivo, this.alarma, this.cerrada, this.ocupada, this.rayo, this.hilo].forEach((m) => m.dispose());
  }
}

/** Las letras y los números del borde, escritos para los dos lados: cada quien los lee derechos desde el suyo. */
function letrasDelMarco(color: string): Texture {
  const L = 1024, c = document.createElement("canvas");
  c.width = c.height = L;
  const k = c.getContext("2d")!;
  k.fillStyle = color;
  k.font = "700 37px Georgia, 'Times New Roman', serif";
  k.textAlign = "center";
  k.textBaseline = "middle";
  const u = L / 9, m = L / 2;
  for (let i = 0; i < 8; i++) {
    const p = m + (i - 3.5) * u;
    for (const [s, giro] of [[1, 0], [-1, Math.PI]]) {
      const pinta = (t: string, px: number, py: number) => (k.save(), k.translate(px, py), k.rotate(giro), k.fillText(t, 0, 0), k.restore());
      pinta("abcdefgh"[i], p, m + s * 4.275 * u);
      pinta(String(8 - i), m - s * 4.275 * u, p);
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
/** Una raya de luz: clara en medio y suave en las orillas. */
function lineaDeLuz(): Texture {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 64;
  const k = c.getContext("2d")!, g = k.createLinearGradient(0, 0, 0, 64);
  for (const [en, a] of [[0, 0], [0.32, 0.5], [0.5, 1], [0.68, 0.5], [1, 0]]) g.addColorStop(en, `rgba(255,255,255,${a})`);
  k.fillStyle = g;
  k.fillRect(0, 0, 4, 64);
  return new CanvasTexture(c);
}
