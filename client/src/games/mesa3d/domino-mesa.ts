/**
 * La mesa de dominó en 3D: ocho lados de pizarra con su borde de nogal, las fichas de marfil, mi mano en su atril al frente
 * (siempre grande y a la vista) y los atriles de los demás. La fila sale de shared/mesa/domino-cadena.ts y se aleja sola
 * para que siempre quepa. Cada ficha viaja de verdad: del montón al atril y del atril a la mesa, GOLPEADA (domino-vida.ts).
 *
 * Cada ficha sabe cuál es su sitio (`userData.sitio`). Lo que se ve pasar (un golpe, la cuenta de la mano) la mueve desde ahí y la
 * devuelve exacto ahí; con `termina` todo queda en su sitio de una vez, aunque llegue otra jugada en la mitad.
 */
import {
  CanvasTexture, ExtrudeGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Shape, SphereGeometry, Vector3,
  BoxGeometry, type BufferGeometry, type Object3D, type Texture,
} from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { MesaVista } from "@shared/mesa";
import type { Ficha, JugadaDomino, VistaDomino } from "@shared/mesa/domino";
import { cadenaDomino, caja, dondeIria, mitadLibre, type FichaPuesta } from "@shared/mesa/domino-cadena";
import { Escena, mezcla, sale, suave, type Orillas } from "./escena";
import { Materiales, redondel } from "./materiales";
import { junta, losa, reparte } from "./geometria";
import { ALTO, EJE_X, EJE_Y, Estruendo, caidas, deCanto, enFila, gira, giro, guion, posa, type Golpe, type Lugar } from "./domino-vida";
import { dominoSonido } from "./domino-sonido";

type Lado = "izq" | "der";
/** Por dónde va el final de la mano, para el sello, los números y el marcador (Domino3D.tsx). */
export type PasoFinal = { que: "sello" | "gana" | "vuelan" | "anota" | "cae" | "listo" } | { que: "suma"; suma: (number | null)[] };
const clave = (f: readonly number[]) => (f[0] <= f[1] ? `${f[0]}-${f[1]}` : `${f[1]}-${f[0]}`);
const vec = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
/** Hacia dónde queda el centro de la mesa, mirando desde cada lado. */
const ADENTRO = [vec(0, 0, -1), vec(-1, 0, 0), vec(0, 0, 1), vec(1, 0, 0)];

/** Las medidas de la mesa, según si la pantalla está parada o acostada. */
const PARADA = { medio: 5.75, atras: -9.1, adelante: 10.3, fin: 12.8, corte: 1.9, limite: 4, mano: 10.7, alto: 56 };
const ACOSTADA = { medio: 11.6, atras: -6.6, adelante: 7.5, fin: 9.6, corte: 3.1, limite: 8, mano: 15.4, alto: 47 };

export class MesaDomino {
  readonly m = new Materiales();
  private formas = new Map<string, BufferGeometry>();
  private marfil: MeshPhysicalMaterial;
  /** La ficha que se está contando, y la que ya se contó. */
  private viva: MeshPhysicalMaterial;
  private contada: MeshPhysicalMaterial;
  private verde: MeshPhysicalMaterial;
  private telas: Texture[];
  private halo = redondel("rgba(150,235,120,.95)", "rgba(120,220,90,0)");
  private dorado = redondel("rgba(255,214,130,.9)", "rgba(255,190,90,0)");
  private brasa = redondel("rgba(255,150,92,.95)", "rgba(255,96,52,0)");
  private brillo = new MeshBasicMaterial({ map: this.halo, transparent: true, depthWrite: false });
  private oro = new MeshBasicMaterial({ map: this.dorado, transparent: true, depthWrite: false });
  private una = new MeshBasicMaterial({ map: this.dorado, transparent: true, depthWrite: false, opacity: 0.6 });
  private tranca = new MeshBasicMaterial({ map: this.brasa, transparent: true, depthWrite: false });
  private piso = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private toque = new BoxGeometry(1.08, 0.9, 2.1).translate(0, 0.2, 0);
  private muebles: Mesh[] = [];
  private respaldos: Mesh[] = [];
  private luces: Mesh[] = [];
  private puntas: Mesh[] = [];
  private coronas: Mesh[] = [];
  private puestas = new Map<number, Mesh>();
  private mano = new Map<string, Mesh>();
  private rivales: Mesh[][] = [[], [], [], []];
  private pozo: Mesh[] = [];
  private sombras: { lado: Lado; ficha: Mesh; p: Vector3 }[] = [];
  /** Las que van por el aire: llegan por su cuenta, y al caer miran cuál es su sitio. */
  private vuelan = new Set<Mesh>();
  private estruendo: Estruendo;
  private d = PARADA;
  private v: VistaDomino | null = null;
  private yo = 0;
  private n = 2;
  private cenital = false;
  private inclina = 1;
  private filas = 1;
  private sMano = 1.4;
  private k = 1;
  private centro = new Vector3();
  private orillas: Orillas = { arriba: 90, abajo: 90, lados: 6 };
  private marcadas = new Set<string>();
  private elegida: string | null = null;
  /** Los números que le faltan a cada quien, porque pasó con esas puntas: lo saben todos en la mesa. */
  private faltan: Set<number>[] = [];
  /** A quien le va a quedar una sola: su luz espera a que caiga la ficha que jugó. */
  private callada = -1;
  private firma = "";
  private visto = 0;
  /** Se está viendo cómo terminó la mano: un toque lo termina. */
  contando = false;
  private revelada = false;
  private acercada = false;
  private reloj = 0;
  alTocar: (f: Ficha) => void = () => {};
  alPoner: (f: Ficha, lado: Lado) => void = () => {};
  alPozo: () => void = () => {};
  /** Alguien tocó la mesa sin que le toque: que siga ya quien sigue. */
  alApurar: () => void = () => {};
  alPasar: (asiento: number) => void = () => {};
  /** Ya se vio la jugada número `n` (o ya se repartió): ahora sí se señala lo que puede jugar quien sigue. */
  alLlegar: (n: number) => void = () => {};
  alFinal: (p: PasoFinal) => void = () => {};
  /** Dónde se ve, en píxeles, el frente de cada atril (ahí van los letreros y la cuenta); al final, debajo del mío. */
  alUbicar: (sitios: { x: number; y: number }[]) => void = () => {};
  opciones: (f: Ficha) => Lado[] = () => [];

  constructor(readonly e: Escena) {
    const [color, hueco] = (this.telas = atlas());
    const marfil = { map: color, bumpMap: hueco, bumpScale: 2.4, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.2, vertexColors: true };
    this.marfil = new MeshPhysicalMaterial(marfil);
    this.viva = new MeshPhysicalMaterial({ ...marfil, color: "#fff0cc", emissive: "#ffb03c", emissiveIntensity: 0.5 });
    this.contada = new MeshPhysicalMaterial({ ...marfil, color: "#ffeecb", emissive: "#e08a1e", emissiveIntensity: 0.16 });
    this.verde = new MeshPhysicalMaterial({ map: color, color: "#a6e48c", emissive: "#3f8a2c", emissiveIntensity: 0.55, roughness: 0.4, transparent: true, opacity: 0.8, vertexColors: true });
    e.sol.position.set(-10, 23, 8);
    e.sol.angle = 0.56;
    e.sol.shadow.camera.far = 48;
    e.sol.target.position.set(0, 0, 0.8);
    this.estruendo = new Estruendo(e, this.anima);
    this.amuebla();
  }

  // ---------------------------------------------------------------- el tiempo
  private vivas = 0;
  private deprisa = false;
  /** Como `Escena.anima`, contando lo que falta por terminar de verse. */
  private anima = (ms: number, fn: (k: number) => void, fin?: () => void, espera = 0) => {
    this.vivas++;
    this.e.anima(ms, fn, () => (this.vivas--, fin?.()), espera);
  };
  private luego = (ms: number, fn: () => void) => this.anima(ms, () => {}, fn);
  /** Lo que solo es ruido, polvo o luz: si se está terminando de golpe, no va. */
  private siSeVe(fn: () => void) {
    if (!this.deprisa) fn();
  }
  /** Termina ya lo que se esté viendo (llegó otra jugada, o alguien tocó la mesa): cada cosa queda en su sitio. */
  termina() {
    if (this.vivas) {
      this.deprisa = true;
      for (let i = 0; i < 120 && this.vivas; i++) this.e.apura();
      this.deprisa = false;
      this.e.pide();
    }
    if (this.reloj) this.listo(true);
  }

  // ---------------------------------------------------------------- las fichas
  private forma(a: number, b: number, oculta = false): BufferGeometry {
    const c = oculta ? "x" : `${a}|${b}`;
    let g = this.formas.get(c);
    if (!g) this.formas.set(c, (g = ficha(a, b, oculta)));
    return g;
  }
  private nueva(f: readonly number[] | null, en: Lugar): Mesh {
    const o = new Mesh(f ? this.forma(f[0], f[1]) : this.forma(0, 0, true), this.marfil);
    o.castShadow = o.receiveShadow = true;
    o.userData.sitio = en;
    this.deja(o, en);
    this.e.mundo.add(o);
    return o;
  }
  /** Una de las mías: se puede tocar, y se enciende si casa. */
  private esMia(o: Mesh, f: Ficha) {
    const t = new Mesh(this.toque), luz = new Mesh(this.piso, this.oro);
    o.geometry = this.forma(f[0], f[1]);
    t.rotation.y = Math.PI / 2;
    t.visible = false;
    luz.position.y = -0.03;
    luz.scale.set(3.5, 1, 2.2);
    luz.visible = false;
    o.add(t, luz);
    o.userData.ficha = f;
    this.mano.set(clave(f), o);
    return o;
  }
  private deja(o: Mesh, l: Lugar) {
    o.position.copy(l.p);
    o.quaternion.copy(l.q);
    o.scale.setScalar(l.s);
  }
  private aqui = (o: Mesh): Lugar => ({ p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.x });
  private sitio = (o: Mesh) => o.userData.sitio as Lugar;
  /** Lleva una ficha a su sitio. Si ya iba para otro lado, cambia de rumbo; si va por el aire, ya llegará. */
  private va(o: Mesh, l: Lugar, ms: number, { sube = 0, espera = 0, fin }: { sube?: number; espera?: number; fin?: () => void } = {}) {
    o.userData.sitio = l;
    if (this.vuelan.has(o)) return;
    const turno = (o.userData.turno = (o.userData.turno ?? 0) + 1);
    if (ms <= 0 || (!sube && o.position.distanceToSquared(l.p) < 1e-8 && Math.abs(o.scale.x - l.s) < 1e-4 && Math.abs(o.quaternion.dot(l.q)) > 0.99999)) {
      this.deja(o, l);
      this.e.pide();
      return fin?.();
    }
    let de: Lugar | null = null;
    this.anima(ms, (k0) => {
      if (o.userData.turno !== turno) return;
      de ??= this.aqui(o);
      const k = suave(k0);
      o.position.lerpVectors(de.p, l.p, k);
      o.position.y += Math.sin(k0 * Math.PI) * sube;
      o.quaternion.slerpQuaternions(de.q, l.q, k);
      o.scale.setScalar(mezcla(de.s, l.s, k));
    }, () => o.userData.turno === turno && fin?.(), espera);
  }
  /** Un viaje que nadie corta (repartir, robar): llega a donde esté su sitio cuando caiga. */
  private vuela(o: Mesh, ms: number, { sube = 0, espera = 0, raso = 0, alLlegar }: { sube?: number; espera?: number; /** Hasta qué parte del camino va pegada a la mesa. */ raso?: number; alLlegar?: () => void } = {}) {
    this.vuelan.add(o);
    let de: Lugar | null = null;
    this.anima(ms, (k0) => {
      de ??= this.aqui(o);
      const l = this.sitio(o), k = suave(k0), alza = raso ? suave(Math.max(0, (k0 - raso) / (1 - raso))) : k;
      o.position.lerpVectors(de.p, l.p, k).setY(mezcla(de.p.y, l.p.y, alza) + Math.sin(k0 * Math.PI) * sube);
      o.quaternion.slerpQuaternions(de.q, l.q, alza);
      o.scale.setScalar(mezcla(de.s, l.s, k));
    }, () => {
      this.vuelan.delete(o);
      this.deja(o, this.sitio(o));
      alLlegar?.();
    }, espera);
  }
  /** Un brinco en su sitio: la onda del golpe le pasa por debajo. */
  private brinca(o: Mesh, alto: number, ms: number, espera = 0, alCaer?: () => void) {
    if (this.vuelan.has(o)) return;
    let turno = 0;
    this.anima(ms, (k) => {
      turno ||= o.userData.turno = (o.userData.turno ?? 0) + 1;
      if (o.userData.turno !== turno || this.vuelan.has(o)) return;
      const l = this.sitio(o), h = k >= 1 ? 0 : Math.sin(k * Math.PI);
      o.scale.setScalar(l.s);
      o.position.copy(l.p).y += h * alto;
      o.quaternion.copy(l.q);
      if (h) o.quaternion.multiply(gira(EJE_X, Math.min(0.2, alto * 0.32) * Math.sin(k * Math.PI * 2)));
    }, alCaer, espera);
  }
  private quita(o: Mesh) {
    this.vuelan.delete(o);
    o.userData.turno = (o.userData.turno ?? 0) + 1;
    this.e.mundo.remove(o);
  }

  // ---------------------------------------------------------------- los lugares
  /** El asiento que va en cada lado: yo al frente, el que sigue a mi derecha, mi pareja enfrente. */
  private silla(asiento: number): 0 | 1 | 2 | 3 {
    const d = (asiento - Math.max(0, this.yo) + this.n) % this.n;
    return (this.n === 2 ? [0, 2] : this.n === 3 ? [0, 1, 3] : [0, 1, 2, 3])[d] as 0 | 1 | 2 | 3;
  }
  private enAtril(lado: number, i: number, cuantas: number): Lugar {
    const mia = lado === 0;
    const porFila = mia ? Math.ceil(cuantas / this.filas) : cuantas, fila = mia ? Math.floor(i / porFila) : 0;
    const enEsta = Math.min(porFila, cuantas - fila * porFila), largo = this.largoAtril(lado);
    const s = mia ? this.sMano : Math.min(0.78, (largo - 0.2) / Math.max(1, cuantas) / 1.06);
    const f = mia ? mezcla(0.16, 0.88, this.inclina) : 1.3;
    // el atril «mira» hacia quien juega: se calcula como si fuera el mío y se gira
    const z0 = mia ? -fila * this.fondoFila() : 0;
    const p = new Vector3(((i % porFila) - (enEsta - 1) / 2) * s * 1.06, 0.36 + Math.sin(f) * s, z0 - Math.cos(f) * s);
    const a = [0, Math.PI / 2, Math.PI, -Math.PI / 2][lado];
    return { p: p.applyAxisAngle(EJE_Y, a).add(this.pieAtril(lado)), q: giro(a, f, -Math.PI / 2), s };
  }
  /** Terminó la mano: el atril se volcó hacia el centro y sus fichas quedan de cara a mí, recostadas en él. */
  private volcada(lado: number, i: number, cuantas: number): Lugar {
    if (!lado) return this.enAtril(0, i, cuantas);
    const pie = this.pieAtril(lado), f = mezcla(0.1, 0.6, this.inclina);
    if (lado === 2) {
      const filas = cuantas > 8 ? 2 : 1, porFila = Math.ceil(cuantas / filas), fila = Math.floor(i / porFila), enEsta = Math.min(porFila, cuantas - fila * porFila);
      const s = Math.min(filas > 1 ? 0.64 : 0.78, 6.3 / porFila / 1.06);
      return { p: vec(pie.x + ((i % porFila) - (enEsta - 1) / 2) * s * 1.06, 0.03 + Math.sin(f) * s, pie.z + 0.82 + Math.cos(f) * s + fila * (2 * s * Math.cos(f) + 0.1)), q: giro(0, f, -Math.PI / 2), s };
    }
    // los de los lados se ven acostadas, bajando del atril hacia adentro
    const s = 0.66, baja = 0.4, v = lado === 1 ? 1 : -1, cada = Math.min(0.8, 6.4 / Math.max(1, cuantas));
    return { p: vec(pie.x - v * (0.1 + s * Math.cos(baja)), 0.74 - s * Math.sin(baja), pie.z + (i - (cuantas - 1) / 2) * cada), q: gira(vec(0, 0, 1), v * baja).multiply(gira(EJE_X, f * 0.5)), s };
  }
  private fondoFila = () => this.sMano * 1.61 + 0.95;
  private largoAtril = (lado: number) => (lado === 0 ? this.d.mano : lado === 2 ? Math.min(6.2, this.d.medio * 2 - 5) : 5.9);
  private pieAtril(lado: number): Vector3 {
    const { medio, atras, adelante } = this.d;
    const zc = (atras + this.frenteCadena()) / 2 + 0.6;
    return lado === 0 ? new Vector3(0, 0, adelante - 1.35) : lado === 2 ? new Vector3(0, 0, atras + 1.25) : new Vector3((medio - 1.12) * (lado === 1 ? 1 : -1), 0, zc);
  }
  private frenteCadena = () => this.d.adelante - 1.35 - this.fondoFila() * this.filas - 0.1;
  private enPozo(i: number): Lugar {
    // de a dos, a la izquierda; o enfrente, si ahí no se sienta nadie (boca abajo, la base queda arriba: por eso el piso de más)
    const s = 0.74, col = i % 2, piso = Math.floor(i / 2), { x, z } = this.sitioPozo();
    return { p: new Vector3(x + (col - 0.5) * s * 1.05, (piso + 1) * ALTO * s + 0.01, z), q: giro(0.03 * ((i * 7) % 3) - 0.03, Math.PI, Math.PI / 2), s };
  }
  private sitioPozo = () => (this.n === 3 ? { x: 0, z: this.d.atras + 1.7 } : this.d === PARADA ? { x: -this.d.medio + 1.85, z: this.d.atras + 3.35 } : { x: -this.d.medio + 3.5, z: this.d.atras + 1.75 });
  private enMesa(p: FichaPuesta): Lugar {
    return { p: new Vector3(this.centro.x + p.x * this.k, 0, this.centro.z + p.y * this.k), q: giro(0, 0, p.acostada ? 0 : -Math.PI / 2), s: this.k };
  }

  // ---------------------------------------------------------------- la mesa y sus atriles
  private amuebla() {
    for (const o of this.muebles) {
      this.e.mundo.remove(o);
      o.geometry.dispose();
    }
    this.muebles = [];
    this.respaldos = [];
    const { medio, atras, fin, corte } = this.d, w = medio * 2, h = fin - atras, zc = (atras + fin) / 2;
    const pon = (g: BufferGeometry, mat: Mesh["material"], x = 0, y = 0, z = 0, a = 0, sombra = true) => {
      const o = new Mesh(g, mat);
      o.position.set(x, y, z);
      o.rotation.y = a;
      o.castShadow = sombra;
      o.receiveShadow = true;
      this.muebles.push(o);
      this.e.mundo.add(o);
      return o;
    };
    const nogal = this.m.de("nogal", { tinte: "#e2b48c", pulido: 0.56, relieve: 0.3, barniz: 0.35 });
    const aro = ocho(w, h, corte);
    aro.holes.push(ocho(w - 1.1, h - 1.1, corte - 0.32));
    pon(reparte(alza(ocho(w - 1.02, h - 1.02, corte - 0.3), 0.4, 0.01, 0), 15), this.m.de("pizarra", { tinte: "#c3c6c4", pulido: 0.5, relieve: 0.35 }), 0, 0, zc, 0, false);
    pon(reparte(alza(aro, 0.95, 0.09, 0.13), 5.2), nogal, 0, 0, zc);
    for (let lado = 0; lado < 4; lado++) {
      if (lado && !Array.from({ length: this.n }, (_, a) => this.silla(a)).includes(lado as 0)) continue;
      const pie = this.pieAtril(lado), a = [0, Math.PI / 2, Math.PI, -Math.PI / 2][lado];
      const s = lado ? 0.78 : this.sMano, ancho = this.largoAtril(lado) + 0.35;
      for (let fila = 0; fila < (lado ? 1 : this.filas); fila++) {
        const z = pie.z - fila * this.fondoFila();
        pon(reparte(atril(ancho, s, lado ? 1.3 : 0.88, !lado), 4.2, { dx: lado * 0.23 + fila * 0.4 }), nogal, pie.x, 0, z, a);
        // el respaldo del mío se recuesta con las fichas cuando se mira de arriba
        if (!lado) this.respaldos.push(pon(reparte(losa(ancho, s * 1.72, 0.16, { esquina: 0.14, canto: 0.05, y: 0 }).translate(0, 0, -s * 0.86), 4.2, { dx: 0.3 }), nogal, 0, 0.36, z));
      }
    }
    this.recuesta();
  }
  private recuesta = () => this.respaldos.forEach((o) => (o.rotation.x = mezcla(0.16, 0.88, this.inclina)));
  /** Cuántas filas y de qué tamaño van mis fichas: siete por fila en el teléfono, y si robo muchas, otra fila. */
  private mide(cuantas: number) {
    const cabe = this.d.mano / 1.06, n = Math.max(7, cuantas);
    const filas = cabe / n >= 1.08 ? 1 : 2;
    const s = Math.min(filas === 1 ? 1.42 : 1.14, cabe / Math.ceil(n / filas));
    const cambia = filas !== this.filas || Math.abs(s - this.sMano) > 0.01;
    this.filas = filas;
    this.sMano = s;
    return cambia;
  }

  // ---------------------------------------------------------------- poner la partida
  /**
   * La partida como está ahora. Si `ultima` es nueva, esa jugada se ve pasar; lo demás queda puesto, sin repetir nada viejo (al abrir una
   * partida guardada, al pasar el teléfono). `contar`: se abre con la mano ya terminada, a ver cómo terminó (en la ciudad).
   */
  pon(v: VistaDomino, yo: number | null, n: number, ultima: MesaVista["ultima"] = null, contar = false) {
    const antes = this.v, num = ultima?.n ?? 0, silla = yo ?? -1, nueva = !!antes && num > this.visto;
    const firma = JSON.stringify([v.mano, v.fase, v.mesa.length, v.miMano, v.cuantas, v.pozo, v.turno, silla, n]);
    this.visto = num;
    if (antes && firma === this.firma && !nueva) return void (this.v = v);
    this.firma = firma;
    this.termina();
    const otraMesa = !antes || n !== this.n || silla !== this.yo, otraMano = !antes || antes.mano !== v.mano;
    this.v = v;
    this.n = n;
    this.yo = silla;
    // las de la mano que terminó no desaparecen: con ellas mismas se revuelve la que sigue
    const viejas = otraMano && !otraMesa ? [...this.puestas.values(), ...this.mano.values(), ...this.rivales.flat(), ...this.pozo] : [];
    if (otraMesa || otraMano) this.limpia(!!viejas.length);
    const muebles = this.mide(yo === null ? 7 : v.miMano.length);
    if (otraMesa || muebles) this.amuebla();
    if (muebles || otraMesa) this.encuadra(this.orillas, antes ? 350 : 0);
    if (!antes) this.estruendo.prepara();
    if (!v.mesa.length && v.fase === "jugando" && (antes ? otraMano : v.mano === 1 && !num)) return this.reparte(viejas);
    for (const o of viejas) this.quita(o);
    if (contar && v.finMano) return this.recuerda(v, ultima?.asiento ?? 0);
    if (nueva && !otraMesa && !otraMano && ultima) return this.ve(ultima.jugada as JugadaDomino, ultima.asiento);
    this.revelada = !!v.finMano;
    this.acomoda(0);
    if (v.finMano) this.listo(true);
    this.alLlegar(num);
  }
  /** La mano ya terminada se pone como estaba justo antes del último golpe (o del último pase), y de ahí se ve. */
  private recuerda(v: VistaDomino, paso: number) {
    const fm = v.finMano!, u = v.mesa.reduce((x, y) => (y.n > x.n ? y : x)), domino = fm.como === "domino", quien = domino ? u.quien : paso;
    const mia: Ficha = [Math.min(u.izq, u.der), Math.max(u.izq, u.der)];
    this.v = { ...v, finMano: null, fase: "jugando", ...(domino ? { mesa: v.mesa.filter((x) => x !== u), cuantas: v.cuantas.map((c, a) => (a === quien ? 1 : c)), miMano: quien === this.yo ? [mia] : v.miMano } : {}) };
    this.mide(this.yo < 0 ? 7 : this.v.miMano.length) && this.amuebla();
    this.acomoda(0);
    this.v = v;
    this.luego(650, () => this.ve(domino ? { f: mia, lado: "der" } : "pasar", quien));
  }
  private limpia(quedan = false) {
    if (!quedan) for (const o of [...this.puestas.values(), ...this.mano.values(), ...this.rivales.flat(), ...this.pozo]) this.quita(o);
    for (const o of [...this.puntas, ...this.coronas]) o.removeFromParent();
    this.puestas.clear();
    this.mano.clear();
    this.rivales = [[], [], [], []];
    this.pozo = [];
    this.puntas = [];
    this.coronas = [];
    this.faltan = Array.from({ length: this.n }, () => new Set());
    this.revelada = this.contando = false;
    this.callada = -1;
  }
  /** La fila: se achica y se corre para que quepa entre los atriles. */
  private mideFila() {
    const v = this.v!, { medio, atras, limite } = this.d, c = cadenaDomino(v.mesa, limite), cajas = c.fichas.map(caja);
    const conLados = this.n > 2, mx = medio - (conLados ? 1.95 : 0.95), z0 = atras + (this.n === 2 && this.d === PARADA ? 4.5 : 2.45), z1 = this.frenteCadena();
    const x0 = Math.min(-3, ...cajas.map((q) => q.x0)) - 1, x1 = Math.max(3, ...cajas.map((q) => q.x1)) + 1, y0 = Math.min(-2, ...cajas.map((q) => q.y0)) - 1, y1 = Math.max(2, ...cajas.map((q) => q.y1)) + 1;
    this.k = Math.min(1.12, (mx * 2) / (x1 - x0), (z1 - z0) / (y1 - y0));
    this.centro.set((-(x0 + x1) / 2) * this.k, 0, (z0 + z1) / 2 - ((y0 + y1) / 2) * this.k);
    return c;
  }
  /** Lleva cada cosa a su sitio (menos las que van por el aire, que llegan solas). */
  private acomoda(ms: number) {
    const v = this.v;
    if (!v) return;
    const c = this.mideFila();
    for (const p of c.fichas) {
      const l = this.enMesa(p), o = this.puestas.get(p.n) ?? this.nueva([p.a, p.b], l);
      this.puestas.set(p.n, o);
      this.va(o, l, ms);
    }
    const quedan = new Set(v.miMano.map(clave));
    for (const [k, o] of [...this.mano]) if (!quedan.has(k)) (this.quita(o), this.mano.delete(k));
    v.miMano.forEach((f, i) => {
      const k = clave(f), l = this.enMano(i, k);
      this.va(this.mano.get(k) ?? this.esMia(this.nueva(f, l), f), l, ms);
    });
    for (let a = 0; a < this.n; a++) {
      if (a === this.yo) continue;
      const lado = this.silla(a), fs = this.rivales[lado], cuantas = v.cuantas[a] ?? 0, fin = this.revelada && v.finMano?.manos[a];
      while (fs.length > cuantas) this.quita(fs.pop()!);
      while (fs.length < cuantas) fs.push(this.nueva(null, this.enAtril(lado, fs.length, cuantas)));
      fs.forEach((o, i) => {
        if (fin) ((o.geometry = this.forma(fin[i][0], fin[i][1])), (o.material = this.contada));
        this.va(o, fin ? this.volcada(lado, i, cuantas) : this.enAtril(lado, i, cuantas), ms);
      });
    }
    while (this.pozo.length > v.pozo) this.quita(this.pozo.pop()!);
    while (this.pozo.length < v.pozo) this.pozo.push(this.nueva(null, this.enPozo(this.pozo.length)));
    this.pozo.forEach((o, i) => this.va(o, this.enPozo(i), ms && 160));
    this.corona();
    this.alumbra(c);
    this.e.pide();
  }
  private enMano(i: number, k: string): Lugar {
    const l = this.enAtril(0, i, this.v!.miMano.length), alza = this.elegida === k ? 0.75 : this.marcadas.has(k) ? 0.34 : 0;
    if (alza) l.p.add(new Vector3(0, 0, -1).applyQuaternion(gira(EJE_X, mezcla(0.16, 0.88, this.inclina))).multiplyScalar(alza * this.sMano)).add(new Vector3(0, 0.05, 0));
    return l;
  }
  private deQuien = (a: number): Mesh[] => (a === this.yo ? this.v!.miMano.map((f) => this.mano.get(clave(f))!).filter(Boolean) : this.rivales[this.silla(a)]);
  private llega = () => this.alLlegar(this.visto);

  // ---------------------------------------------------------------- empieza la mano
  /** Las fichas se revuelven boca abajo, con su ruido de piedritas, y salen resbalando a cada atril. */
  private reparte(viejas: Mesh[]) {
    const v = this.v!, { e } = this;
    this.acomoda(0);
    if (e.quieto) return (viejas.forEach((o) => this.quita(o)), this.llega());
    // en orden: una a cada quien por vuelta, y al final las que se quedan en el pozo
    const quienes = Array.from({ length: this.n }, (_, i) => this.deQuien((v.turno + i) % this.n)), van: Mesh[] = [];
    for (let i = 0; i < 7; i++) for (const q of quienes) if (q[i]) van.push(q[i]);
    const todas = [...van, ...this.pozo], revuelve = this.cenital ? 620 : 880, cada = Math.min(46, 760 / van.length);
    const z = (this.d.atras + this.frenteCadena()) / 2 + 0.7, ancho = Math.min(3.5, this.d.medio - 2.6), s = 0.78;
    todas.forEach((o, i) => {
      // dos ruedas, una para cada lado: como dos manos que revuelven
      const j = (i * 11 + v.mano * 5) % todas.length, dentro = j % 3 === 0, r = dentro ? 0.55 : 1, a0 = j * 2.39996, da = (dentro ? -1 : 1) * (2.5 + (j % 4) * 0.35), b0 = j * 1.7, db = (j % 2 ? 1 : -1) * (1.6 + (j % 5) * 0.3), capa = (j % 2) + 1;
      const pone = (k: number) => {
        const a = a0 + da * k, rr = r * (1 + 0.16 * Math.sin(k * 8 + j)) * (0.82 + 0.18 * Math.cos(k * Math.PI * 2));
        o.position.set(Math.cos(a) * ancho * rr, capa * ALTO * s + 0.012, z + Math.sin(a) * ancho * 0.82 * rr);
        o.quaternion.copy(giro(b0 + db * k, Math.PI, 0));
        o.scale.setScalar(s);
      };
      this.vuelan.add(o);
      pone(0);
      const suya = i < van.length, sale = suya ? i * cada : 120 + (i - van.length) * 22, sigue = () => this.anima(revuelve + sale, (k) => pone(Math.min(1, (k * (revuelve + sale)) / revuelve)), () => this.vuela(o, suya ? 400 : 340, { sube: suya ? (o.userData.ficha ? 1.1 : 0.5) : 0.9, raso: suya ? 0.42 : 0, alLlegar: () => {
        this.siSeVe(() => dominoSonido.llega(i));
        this.va(o, this.sitio(o), 150);
      } }));
      const vieja = viejas[i];
      if (!vieja) return sigue();
      // la de antes se voltea boca abajo de camino al montón, y ahí ya es una de las nuevas
      const a = this.aqui(o), de = this.aqui(vieja), suForma = o.geometry;
      o.geometry = vieja.geometry;
      o.material = vieja.material;
      this.quita(vieja);
      this.deja(o, de);
      this.anima(300 + (i % 5) * 26, (k0) => {
        const k = suave(k0);
        o.position.lerpVectors(de.p, a.p, k).y += Math.sin(k0 * Math.PI) * (0.9 + (i % 3) * 0.3);
        o.quaternion.slerpQuaternions(de.q, a.q, k);
        o.scale.setScalar(mezcla(de.s, a.s, k));
      }, () => ((o.geometry = suForma), (o.material = this.marfil)));
      this.luego(410, sigue);
    });
    const junta = viejas.length ? 410 : 0;
    this.luego(junta, () => this.siSeVe(() => dominoSonido.revuelve(revuelve)));
    this.luego(junta + revuelve + van.length * cada + 420, this.llega);
  }

  // ---------------------------------------------------------------- lo que juega cada quien
  private ve(j: JugadaDomino, a: number) {
    const v = this.v!, lado = this.silla(a);
    if (j === "robar") return this.roba(a, lado);
    if (j === "pasar") {
      const [izq, der] = [v.mesa[0]?.izq, v.mesa[v.mesa.length - 1]?.der];
      if (izq !== undefined) (this.faltan[a].add(izq), this.faltan[a].add(der));
      this.acomoda(260);
      this.alPasar(a);
      if (v.finMano) this.contando = true;
      return this.pasa(a, lado, () => (this.llega(), v.finMano && this.traba()));
    }
    if (typeof j === "string") return (this.acomoda(0), this.llega());
    const p = this.mideFila().fichas.reduce((x, y) => (y.n > x.n ? y : x)), fs = this.rivales[lado];
    // la ficha sale del atril de quien la jugó: del mío, esa misma; de los demás, una cualquiera (es la misma en todos los teléfonos)
    const k = clave([p.a, p.b]), mia = this.mano.get(k), o = mia ?? fs.splice((p.n * 5 + p.a) % Math.max(1, fs.length), 1)[0] ?? this.nueva(null, this.enAtril(lado, 0, 1));
    this.mano.delete(k);
    o.geometry = this.forma(p.a, p.b);
    o.children.forEach((h) => (h.visible = false));
    this.puestas.set(p.n, o);
    this.vuelan.add(o);
    this.enviada = null;
    const g = this.como(p), l = this.enMesa(p), cerca = !!mia && o.position.y > 0.5 && Math.hypot(o.position.x - l.p.x, o.position.z - l.p.z) < 3.4 * this.k, x = guion(g, { rival: !mia, cerca, cenital: this.cenital });
    this.callada = v.cuantas[a] === 1 ? a : -1;
    this.acomoda(Math.min(360, x.pega - 60));
    if (v.finMano) this.acaba(l, x.arriba);
    this.siSeVe(() => dominoSonido.alza());
    this.juega(o, p, g, x, !!mia && !cerca && g !== "resbala", () => {
      this.llega();
      if (v.finMano) return this.celebra(o);
      if (v.cuantas[a] === 1) this.luego(260, () => this.leQuedaUna(a));
    });
  }
  /** Con qué golpe cae: sale de la ficha y del número de la jugada, así todos los teléfonos ven el mismo. */
  private como(p: FichaPuesta): Golpe {
    const v = this.v!;
    if (v.finMano) return "domino";
    const g = (["plano", "canto", "plano", "resbala", "canto"] as const)[(p.n * 3 + p.a + p.b) % 5];
    // de canto solo si queda acostada: así la cara mira hacia quien juega mientras cae
    return p.doble || this.cierraElPaso() ? "martillo" : g === "canto" && !p.acostada ? "plano" : g;
  }
  /** Deja sin jugar a quien sigue: se sabe que no tiene esas puntas, o ya salieron las siete fichas de cada una. */
  private cierraElPaso(): boolean {
    const v = this.v!, [izq, der] = [v.mesa[0].izq, v.mesa[v.mesa.length - 1].der], salieron = (x: number) => v.mesa.filter((f) => f.izq === x || f.der === x).length > 6;
    return !v.pozo && [izq, der].every((x) => this.faltan[v.turno]?.has(x) || salieron(x));
  }
  /** La ficha sube del atril, gira en el aire y cae en la fila. */
  private juega(o: Mesh, p: FichaPuesta, g: Golpe, x: ReturnType<typeof guion>, voltea: boolean, alPegar?: () => void) {
    const de = this.aqui(o), hacia = this.porDonde(p);
    let t = 0;
    this.anima(x.fin, (k) => {
      const s = k * x.fin, antes = t, l = this.sitio(o);
      t = s;
      this.deja(o, k >= 1 ? l : posa(g, x, s, de, l, hacia, voltea));
      if (g === "resbala" && antes < x.cuelga && s >= x.cuelga) this.siSeVe(() => dominoSonido.resbala(x.pega - x.cuelga));
      if (g === "canto" && antes < x.toca && s >= x.toca) this.siSeVe(() => dominoSonido.llega(5));
      if (antes < x.pega && s >= x.pega) (this.siSeVe(() => this.pega(o, p, g, x.f)), alPegar?.());
    }, () => {
      this.vuelan.delete(o);
      this.deja(o, this.sitio(o));
    });
  }
  /** Por qué lado entra la que resbala: por donde va creciendo la fila, o desde adentro si ahí está la orilla. */
  private porDonde(p: FichaPuesta): Vector3 {
    const c = cadenaDomino(this.v!.mesa, this.d.limite).fichas, i = c.indexOf(c.find((x) => x.n === p.n)!), der = this.v!.mesa[this.v!.mesa.length - 1].n === p.n;
    const a = c.length < 2 ? p : der ? c[i - 1] : i === this.v!.mesa.length - 1 && i > 1 && !der ? c[i - 1] : c[0];
    const dx = p.x - a.x, dz = p.y - a.y, u = Math.abs(dx) >= Math.abs(dz) && dx ? vec(Math.sign(dx)) : vec(0, 0, Math.sign(dz) || 1);
    return Math.abs(this.centro.x + (p.x + u.x * 3.6) * this.k) > this.d.medio - 0.8 ? vec(0, 0, der ? 1 : -1) : u;
  }
  /** Lo que se siente en la mesa cuando la ficha pega. */
  private pega(o: Mesh, p: FichaPuesta, g: Golpe, f: number) {
    const en = this.sitio(o).p, otras = [...this.puestas.values()].filter((q) => q !== o);
    if (g === "resbala") {
      dominoSonido.encaja(p.doble);
      const junto = otras.sort((a, b) => a.position.distanceTo(en) - b.position.distanceTo(en))[0];
      return void (junto && this.brinca(junto, 0.05, 130));
    }
    if (g === "domino") dominoSonido.domino();
    else if (g === "martillo") dominoSonido.martillo(1, p.doble);
    else dominoSonido.golpea(f + 0.3, p.doble);
    try {
      navigator.vibrate?.(g === "domino" ? [45, 40, 70] : g === "martillo" ? 38 : 16);
    } catch {
      /* sin vibración */
    }
    this.estruendo.echa(en, f, p.doble ? 1.25 : 1.1);
    this.estruendo.onda(en, { r: 1.9 + 2.7 * f, ms: 380 + 170 * f, denso: 0.34 + 0.2 * f });
    this.estruendo.sacude(f, this.cenital ? 0.4 : 1);
    if (g === "domino") return;
    // las vecinas brincan un pelito y vuelven exacto a su sitio: la onda les pasa por debajo, primero a las de más cerca
    for (const q of otras) {
      const d = this.sitio(q).p.distanceTo(en) / this.k, h = (0.2 + 0.52 * f) * Math.exp(-d / (f > 0.9 ? 5 : 3.2));
      if (h > 0.03) this.brinca(q, h, 150 + 190 * Math.sqrt(h), 55 + d * 17);
    }
    if (f > 0.9) for (const q of [...this.rivales.flat(), ...this.pozo]) this.brinca(q, 0.09, 170, 90 + this.sitio(q).p.distanceTo(en) * 9);
  }
  /** La ficha viaja del pozo al atril. */
  private roba(a: number, lado: number) {
    const v = this.v!, o = this.pozo.pop();
    this.faltan[a].clear();
    if (!o) return this.acomoda(0);
    const nueva = a === this.yo ? v.miMano.find((f) => !this.mano.has(clave(f))) : null;
    if (nueva) this.esMia(o, nueva);
    else if (lado) this.rivales[lado].push(o);
    this.vuelan.add(o);
    this.acomoda(300);
    this.siSeVe(() => dominoSonido.roba());
    this.vuela(o, this.cenital ? 430 : 560, { sube: 2.1, alLlegar: () => {
      this.siSeVe(() => dominoSonido.llega(3));
      this.llega();
    } });
  }
  /** Quien pasa toca la mesa dos veces con una de sus fichas. */
  private pasa(a: number, lado: number, luego: () => void) {
    const fs = this.deQuien(a), o = fs[Math.floor(fs.length / 2)], k = this.cenital ? 0.85 : 1;
    if (!o) return this.luego(200, luego);
    const l = this.sitio(o), f = lado ? 1.3 : mezcla(0.16, 0.88, this.inclina), pie = l.p.clone().addScaledVector(ADENTRO[lado], lado ? 1.55 : Math.cos(f) * l.s * 2 + 0.55).setY(Math.sin(f) * l.s), en = pie.clone().addScaledVector(ADENTRO[lado], lado ? 0.1 : -Math.cos(f) * l.s);
    const alto = (s: number) => (s < 200 ? mezcla(1.5, 1, s / 200) : s < 285 ? 1 - ((s - 200) / 85) ** 2 : s < 420 ? 0.62 * Math.sin(((s - 285) / 135) * (Math.PI / 2)) : s < 500 ? 0.62 * (1 - ((s - 420) / 80) ** 2) : 0);
    this.vuelan.add(o);
    let t = 0;
    const golpea = (i: number) => this.siSeVe(() => {
      dominoSonido.toca(i);
      this.estruendo.onda(en, { r: 1.7, ms: 460, denso: 0.75 });
      this.estruendo.echa(en, 0.05, 0.5);
      this.estruendo.sacude(0.14, 0);
      for (const q of fs) if (q !== o) this.brinca(q, 0.06, 120, 20);
    });
    this.anima(820 * k, (x) => {
      const s = x * 820, antes = t, suyo = this.sitio(o);
      t = s;
      if (antes < 285 && s >= 285) golpea(0);
      if (antes < 500 && s >= 500) (golpea(1), luego());
      const ida = suave(Math.min(1, s / 200)), vuelta = suave(Math.max(0, (s - 540) / 280));
      o.position.copy(suyo.p).lerp(pie.clone().setY(pie.y + alto(s)), x >= 1 ? 0 : ida * (1 - vuelta));
      if (s > 540) o.position.y += 0.9 * Math.sin(vuelta * Math.PI);
      o.scale.setScalar(suyo.s);
      o.quaternion.copy(suyo.q);
    }, () => {
      this.vuelan.delete(o);
      this.deja(o, this.sitio(o));
    });
  }
  /** ¡Le queda una sola! Esa ficha late en su atril, suena una vez y se queda con su luz. */
  private leQuedaUna(a: number) {
    const [o] = this.deQuien(a);
    if (!o || this.v!.fase !== "jugando") return;
    this.callada = -1;
    this.corona();
    this.siSeVe(() => dominoSonido.una());
    for (let i = 0; i < 3; i++) this.brinca(o, 0.3 - i * 0.07, 210, i * 230);
    this.anima(900, (k) => (this.una.opacity = k >= 1 ? 0.6 : 0.55 + 0.45 * Math.abs(Math.sin(k * Math.PI * 3))));
  }
  /** La luz de quien tiene una sola ficha: un aro detrás de ella, que no tapa nada. */
  private corona() {
    for (const o of this.coronas) o.removeFromParent();
    this.coronas = [];
    if (this.v!.fase !== "jugando") return;
    this.v!.cuantas.forEach((c, a) => {
      const [o] = c === 1 && a !== this.callada ? this.deQuien(a) : [];
      if (!o) return;
      const luz = new Mesh(this.piso, this.una);
      // las mías me miran (y su luz va delante del atril); a los demás les veo el respaldo, y la luz va del otro lado
      luz.position.y = a === this.yo ? 0.05 : ALTO + 0.04;
      if (a !== this.yo) luz.rotation.x = Math.PI;
      luz.scale.set(4.6, 1, 3.4);
      o.add(luz);
      this.coronas.push(luz);
    });
  }

  // ---------------------------------------------------------------- cómo termina la mano
  /** La última ficha: la cámara baja y se acerca a donde va a caer. */
  private acaba(l: Lugar, ms: number) {
    this.contando = true;
    if (this.cenital || this.e.quieto) return;
    this.acercada = true;
    const { x, z } = l.p, puntos = [vec(x - 3.7, 0, z - 2.6), vec(x + 3.7, 0, z - 2.6), vec(x - 3.7, 0, z + 2.6), vec(x + 3.7, 0, z + 2.6), vec(x, this.d === PARADA ? 4.6 : 7.8, z)];
    this.e.lleva(this.e.resuelve(puntos, { alto: 38, giro: x > 0 ? -11 : 11 }, this.orillas), ms);
  }
  private vuelve(ms: number) {
    if (!this.acercada) return;
    this.acercada = false;
    this.encuadra(this.orillas, ms);
  }
  /** ¡Dominó! Toda la fila brinca en ola desde donde cayó la última, y vuelve a caer en su sitio. */
  private celebra(o: Mesh) {
    const en = this.sitio(o).p, otras = [...this.puestas.values()].filter((q) => q !== o).map((q) => ({ q, d: this.sitio(q).p.distanceTo(en) / this.k })), lejos = Math.max(1, ...otras.map((x) => x.d));
    otras.forEach(({ q, d }, i) => this.brinca(q, 0.95 * Math.exp(-d / 15), 330, 75 + (d / lejos) * 620, () => i % 2 || this.siSeVe(() => dominoSonido.ola(d / lejos))));
    this.siSeVe(() => {
      this.estruendo.brillan(en, 30, 1.9, 60);
      this.estruendo.brillan(en, 16, 1.2, 200);
      for (const q of [...this.rivales.flat(), ...this.pozo, ...this.mano.values()]) this.brinca(q, 0.16, 220, 120 + this.sitio(q).p.distanceTo(en) * 16);
    });
    this.luego(950, () => this.vuelve(750));
    this.luego(380, () => this.alFinal({ que: "sello" }));
    this.luego(1750, () => this.cuenta());
  }
  /** Nadie puede jugar: la fila se aprieta de una punta a la otra, y las dos puntas se encienden iguales. */
  private traba() {
    const v = this.v!, c = this.mideFila(), fila = enFila(v.mesa, c.fichas), cada = Math.min(40, 450 / fila.length);
    fila.forEach(({ f, u }, i) => {
      const o = this.puestas.get(f.n)!, l = this.sitio(o);
      this.anima(210, (k) => o.position.copy(l.p).addScaledVector(u, k >= 1 ? 0 : 0.2 * this.k * Math.sin(k * Math.PI)), () => i % 2 || this.siSeVe(() => dominoSonido.aprieta(i / fila.length)), i * cada);
    });
    const ya = fila.length * cada + 170;
    this.luego(ya, () => {
      this.siSeVe(() => (dominoSonido.cierra(), this.estruendo.sacude(0.4, 0.6)));
      this.enciendePuntas(fila.length > 1 ? [fila[0].f, fila[fila.length - 1].f] : [fila[0].f]);
    });
    // primero se mira la fila: el sello llega cuando ya se leyó quién pasó
    this.luego(ya + 380, () => this.alFinal({ que: "sello" }));
    this.luego(ya + 1700, () => this.cuenta());
  }
  /** Las dos puntas que nadie puede casar, con la misma luz. */
  private enciendePuntas(fs: FichaPuesta[]) {
    const c = cadenaDomino(this.v!.mesa, this.d.limite);
    for (const b of [c.izq, c.der]) {
      if (!b) continue;
      const q = mitadLibre(b), o = new Mesh(this.piso, this.tranca);
      o.position.set(this.centro.x + q.x * this.k, 0.013, this.centro.z + q.y * this.k);
      o.scale.set(3.6 * this.k, 1, 3.6 * this.k);
      this.puntas.push(o);
      this.e.mundo.add(o);
    }
    for (const f of fs) this.brinca(this.puestas.get(f.n)!, 0.34, 260);
    this.anima(2600, (k) => (this.tranca.opacity = k >= 1 ? 0.75 : 0.55 + 0.45 * Math.abs(Math.cos(k * Math.PI * 4))));
  }
  /** La cuenta: cada atril se vuelca y enseña sus fichas, se encienden una tras otra, y los puntos vuelan a quien ganó la mano. */
  private cuenta() {
    const v = this.v!, fm = v.finMano!, g = fm.ganador ?? v.turno;
    // empieza quien sigue, y quien ganó va de último
    const orden = Array.from({ length: this.n }, (_, i) => (g + 1 + i) % this.n).filter((a) => fm.manos[a].length);
    // si con esta se ganó la partida, se cuenta más de prisa: falta ver caer la fila
    const gano = v.fase === "fin", T = orden.reduce((s, a) => s + fm.manos[a].length, 0), cada = gano ? Math.max(40, Math.min(120, 950 / T)) : Math.max(45, Math.min(170, 1350 / T)), suma: (number | null)[] = fm.manos.map(() => null);
    const di = () => this.alFinal({ que: "suma", suma: [...suma] });
    this.revelada = true;
    orden.forEach((a, j) => a !== this.yo && this.vuelca(a, j * 90));
    let t = orden.some((a) => a !== this.yo) ? 470 : 150, i = 0;
    for (const a of orden) {
      this.luego(t, () => ((suma[a] = 0), di()));
      t += 50;
      fm.manos[a].forEach((f) => {
        const va = i++;
        this.luego(t, () => {
          const o = a === this.yo ? this.mano.get(clave(f)) : this.rivales[this.silla(a)][fm.manos[a].indexOf(f)];
          suma[a]! += f[0] + f[1];
          di();
          if (!o) return;
          o.material = this.viva;
          this.brinca(o, 0.3, 240);
          this.luego(240, () => (o.material = this.contada));
          this.siSeVe(() => dominoSonido.cuenta(va));
        });
        t += cada;
      });
      t += 70;
    }
    // en la tranca gana quien tiene menos: se señala antes de anotar
    if (fm.como !== "domino") {
      this.luego((t += 60), () => this.alFinal({ que: "gana" }));
      t += 300;
    }
    if (fm.puntos) {
      this.luego((t += 60), () => (this.siSeVe(() => dominoSonido.vuelan()), this.alFinal({ que: "vuelan" })));
      this.luego((t += 520), () => (this.siSeVe(() => dominoSonido.anota()), this.alFinal({ que: "anota" })));
    }
    this.luego(t + (gano ? 100 : 300), () => (gano ? this.caeLaFila() : this.listo()));
  }
  /** El atril se vuelca hacia el centro: las fichas caen de cara, una tras otra. */
  private vuelca(a: number, espera: number) {
    const lado = this.silla(a), fs = this.rivales[lado], manos = this.v!.finMano!.manos[a], cada = Math.min(40, 260 / fs.length);
    fs.forEach((o, i) => {
      o.geometry = this.forma(manos[i][0], manos[i][1]);
      this.va(o, this.volcada(lado, i, fs.length), 360, { sube: 0.55, espera: espera + i * cada, fin: () => i % 2 || this.siSeVe(() => dominoSonido.vuelca()) });
    });
  }
  /**
   * Ganó la partida: la fila entera se pone de pie y se cae como lo que es, una fila de dominó. Empieza por la última que se puso y corre
   * hasta la otra punta; cada ficha empuja a la siguiente y queda acostada exacto en su sitio.
   */
  private caeLaFila() {
    const v = this.v!, { e } = this, c = this.mideFila(), ultima = v.mesa.reduce((x, y) => (y.n > x.n ? y : x)).n;
    let fila = enFila(v.mesa, c.fichas);
    if (e.quieto || fila.length < 3) return this.listo();
    if (fila[0].f.n !== ultima) fila = fila.reverse().map((x) => ({ ...x, u: x.u.clone().negate() }));
    const fs = fila.map(({ f, u, largo }) => ({ o: this.puestas.get(f.n)!, u, largo })), T = fs.length, para = Math.min(42, 480 / T);
    for (const o of this.puntas) o.removeFromParent();
    this.alFinal({ que: "cae" });
    const pone = (i: number, a: number, salto = 0) => {
      const { o, u, largo } = fs[i], l = deCanto(this.sitio(o), u, largo, a);
      l.p.y += salto;
      this.deja(o, l);
    };
    // de pie, una por una: la de adelante deja libre el sitio donde se para la que sigue
    fs.forEach((_, i) => this.anima(250, (k) => pone(i, (Math.PI / 2) * sale(k), 0.34 * Math.sin(k * Math.PI)), () => i % 2 || this.siSeVe(() => dominoSonido.para(i / T)), i * para));
    // cuánto tarda el empujón en pasar de cada una a la siguiente: las cortas menos, la esquina un poco más, y va cogiendo velocidad
    const quiebra = fs.map(({ u }, i) => i + 1 < T && u.dot(fs[i + 1].u) < 0.5), peso = fs.map(({ largo }, i) => (largo > 1 ? 1 : 0.62) * (quiebra[i] ? 1.3 : 1) * (1.5 - (0.8 * i) / T)), total = peso.reduce((a, b) => a + b, 0), dura = Math.max(1650, Math.min(2200, T * 110));
    const toca = peso.map((_, i) => (peso.slice(0, i).reduce((a, b) => a + b, 0) / total) * dura), tope = fs.map(({ largo }, i) => (quiebra[i] ? 1.48 : i + 1 < T && largo > 1 && fs[i + 1].largo < 2 ? 1 : largo > 1 ? 0.91 : 0.62)), cae: number[] = [];
    const empieza = T * para + 320, acaba = (toca[T - 1] ?? 0) + 210;
    if (!this.cenital) {
      const cajas = fila.map((x) => caja(x.f)), x0 = this.centro.x + Math.min(...cajas.map((q) => q.x0)) * this.k, x1 = this.centro.x + Math.max(...cajas.map((q) => q.x1)) * this.k, z0 = this.centro.z + Math.min(...cajas.map((q) => q.y0)) * this.k, z1 = this.centro.z + Math.max(...cajas.map((q) => q.y1)) * this.k;
      const puntos = [vec(x0, 0, z0), vec(x1, 0, z0), vec(x0, 0, z1), vec(x1, 0, z1), vec(x0, 1.9, z0), vec(x1, 1.9, z0)], desde = fs[0].u.x > 0 ? 15 : -15;
      this.acercada = true;
      e.lleva(e.resuelve(puntos, { alto: 40, giro: desde }, this.orillas), empieza + 120, () => this.acercada && e.lleva(e.resuelve(puntos, { alto: 46, giro: -desde * 0.7 }, this.orillas), acaba));
    }
    let sono = 0;
    this.anima(acaba, (k) => {
      const t = k * acaba;
      caidas(t, toca, tope, cae);
      for (let i = 0; i < T; i++) if (t > toca[i]) pone(i, k >= 1 ? 0 : Math.PI / 2 - cae[i]);
      for (; sono < T - 1 && t >= toca[sono + 1]; sono++) {
        const i = sono;
        this.siSeVe(() => (dominoSonido.cae(i / T), i % 3 || this.estruendo.echa(this.sitio(fs[i].o).p, 0.04, 0.7)));
      }
    }, () => {
      const en = this.sitio(fs[T - 1].o).p;
      fs.forEach(({ o }) => this.deja(o, this.sitio(o)));
      this.siSeVe(() => {
        dominoSonido.domino();
        this.estruendo.echa(en, 0.7);
        this.estruendo.onda(en, { r: 4, ms: 620 });
        this.estruendo.sacude(0.8);
        this.estruendo.brillan(en, 34, 2);
      });
      this.luego(500, () => this.listo());
    }, empieza);
  }
  /** Ya se vio todo: que salga la tarjeta de la mano (o el resultado). Con «reducir movimiento» no hubo nada que ver pasar: se deja leer un rato. */
  private listo(ya = false) {
    clearTimeout(this.reloj);
    this.reloj = 0;
    if (this.e.quieto && !ya) return void (this.reloj = window.setTimeout(() => this.listo(true), 3600));
    this.contando = false;
    this.vuelve(700);
    this.alFinal({ que: "listo" });
  }

  // ---------------------------------------------------------------- lo que se puede jugar
  /** Mis fichas que casan se levantan; en las puntas donde caben, una luz. Con una elegida, su sombra verde en cada punta. */
  marca(puede: Ficha[], elegida: Ficha | null, robar: boolean) {
    // todavía me toca: la que mandé no valió, y vuelve a su atril
    if (puede.length) this.enviada = null;
    this.marcadas = new Set(puede.map(clave));
    this.elegida = elegida && clave(elegida);
    this.v?.miMano.forEach((f, i) => {
      const k = clave(f), o = this.mano.get(k);
      if (!o) return;
      // la que ya se mandó se queda donde la dejó el dedo hasta que llegue la jugada
      const espera = this.enviada && this.enviada.k === k && performance.now() < this.enviada.hasta;
      if (!espera && (this.dedo?.que !== "lleva" || this.dedo.k !== k)) this.va(o, this.enMano(i, k), 220);
      o.children[1].visible = this.marcadas.has(k);
    });
    for (const s of this.sombras) this.quita(s.ficha);
    this.sombras = [];
    if (elegida && this.v)
      for (const lado of this.opciones(elegida)) {
        const p = dondeIria(this.v.mesa, this.d.limite, elegida, lado), o = this.nueva([p.a, p.b], this.enMesa(p));
        o.material = this.verde;
        o.castShadow = false;
        const luz = new Mesh(this.piso, this.brillo), t = new Mesh(this.toque);
        luz.position.y = 0.012;
        luz.scale.set(3.9, 1, 2.7);
        t.scale.set(1.5, 2, 1.3);
        t.rotation.y = Math.PI / 2;
        t.visible = false;
        o.add(luz, t);
        o.userData.lado = lado;
        this.sombras.push({ lado, ficha: o, p: o.position.clone() });
      }
    this.pideRobar = robar;
    this.alumbra();
    if (this.sombras.length) this.late();
    this.e.pide();
  }
  private enviada: { k: string; hasta: number } | null = null;
  /** Se mandó esa jugada: la ficha responde ya, sin esperar a que conteste la sala. */
  manda(f: Ficha) {
    const k = clave(f), o = this.mano.get(k), i = this.v?.miMano.findIndex((x) => clave(x) === k) ?? -1;
    this.enviada = { k, hasta: performance.now() + 2500 };
    if (!o || this.llevaba === k || this.vuelan.has(o)) return;
    this.elegida = k;
    this.va(o, this.enMano(i, k), 110);
  }
  private llevaba: string | null = null;
  private pideRobar = false;
  private latiendo = false;
  private late() {
    if (this.latiendo || this.e.quieto) return;
    this.latiendo = true;
    this.e.anima(1100, (k) => {
      this.brillo.opacity = 0.72 + 0.28 * Math.sin(k * Math.PI * 2);
      for (const s of this.sombras) s.ficha.position.y = 0.05 + 0.05 * Math.sin(k * Math.PI * 2);
    }, () => {
      this.latiendo = false;
      if (this.sombras.length) this.late();
    });
  }
  private alumbra(c = this.v && cadenaDomino(this.v.mesa, this.d.limite)) {
    for (const o of this.luces) this.e.mundo.remove(o);
    this.luces = [];
    const pon = (x: number, z: number, w: number, d: number) => {
      const o = new Mesh(this.piso, this.oro);
      o.position.set(x, 0.012, z);
      o.scale.set(w, 1, d);
      this.luces.push(o);
      this.e.mundo.add(o);
    };
    if (this.pideRobar && this.pozo.length) pon(this.sitioPozo().x, this.sitioPozo().z, 4.2, 4);
    if (!c || this.elegida) return;
    for (const lado of ["izq", "der"] as const) {
      const b = c[lado];
      if (!b || !this.v!.miMano.some((f) => this.marcadas.has(clave(f)) && this.opciones(f).includes(lado))) continue;
      const q = mitadLibre(b);
      pon(this.centro.x + q.x * this.k, this.centro.z + q.y * this.k, 2.9 * this.k, 2.9 * this.k);
    }
  }

  // ---------------------------------------------------------------- la cámara
  mira(cenital: boolean, ms = 850) {
    if (cenital !== this.cenital) {
      if (this.contando) this.termina();
      this.cenital = cenital;
      const a = this.inclina, b = cenital ? 0 : 1;
      this.e.anima(ms, (k) => {
        this.inclina = mezcla(a, b, suave(k));
        this.recuesta();
        this.v?.miMano.forEach((f, i) => {
          const o = this.mano.get(clave(f));
          if (o) this.va(o, this.enMano(i, clave(f)), 0);
        });
        if (this.revelada) for (const lado of [1, 2, 3]) this.rivales[lado].forEach((o, i, l) => this.va(o, this.volcada(lado, i, l.length), 0));
      });
    }
    this.encuadra(this.orillas, ms);
  }
  encuadra(o: Orillas, ms = 0) {
    this.orillas = o;
    const d = this.e.alto - o.arriba - o.abajo > (this.e.ancho - o.lados * 2) * 0.92 ? PARADA : ACOSTADA;
    if (d !== this.d) {
      this.termina();
      this.d = d;
      if (this.v) this.mide(this.yo < 0 ? 7 : this.v.miMano.length);
      this.amuebla();
      this.acomoda(0);
      this.marca(this.v?.miMano.filter((f) => this.marcadas.has(clave(f))) ?? [], this.v?.miMano.find((f) => clave(f) === this.elegida) ?? null, this.pideRobar);
    }
    const x = d.medio - 0.12, puntos = [new Vector3(-x, 0, d.adelante), new Vector3(x, 0, d.adelante), new Vector3(-x, 0, d.atras), new Vector3(x, 0, d.atras)], mirada = { alto: this.cenital ? 88.5 : d.alto, giro: 0 };
    if (!this.cenital) puntos.push(new Vector3(0, 1.75, d.atras + 1.2));
    this.alUbicar(this.e.llegara([...Array.from({ length: this.n }, (_, a) => this.frenteDe(this.silla(a))), vec(0, 0, d.adelante - 0.1)], puntos, mirada, o));
    // mientras la cámara está de cerca, no la saca de ahí un botón que cambió de tamaño
    if (!this.acercada) this.e.encuadra(puntos, mirada, o, ms);
  }
  /** Delante del atril, hacia el centro: ahí se dice quién pasó y cuánto suman sus fichas. */
  private frenteDe(lado: number): Vector3 {
    const pie = this.pieAtril(lado), { d } = this;
    return lado === 0 ? vec(0, 0.6, this.frenteCadena() + 0.35) : lado === 2 ? vec(0, 0.2, pie.z + (d === PARADA ? 3.1 : 2.9)) : vec(pie.x - Math.sign(pie.x) * (d === PARADA ? 0.55 : 0.9), 0.3, pie.z + (d === PARADA ? -3.5 : 3.7));
  }

  // ---------------------------------------------------------------- tocar y arrastrar
  private dedo: { id: number; x: number; y: number; px: number; py: number; k: string | null; que: "nada" | "gira" | "lleva" } | null = null;
  get llevando() {
    return this.dedo?.que === "lleva";
  }
  private bajo(px: number, py: number): Object3D | null {
    let o: Object3D | null = this.e.toca(px, py, [...this.mano.values(), ...this.sombras.map((s) => s.ficha), ...(this.pideRobar ? this.pozo : [])])?.object ?? null;
    while (o && !o.userData.ficha && !o.userData.lado && !this.pozo.includes(o as Mesh)) o = o.parent;
    return o;
  }
  baja(ev: PointerEvent) {
    if (this.dedo) return;
    const f = this.contando ? undefined : (this.bajo(ev.clientX, ev.clientY)?.userData.ficha as Ficha | undefined);
    this.llevaba = null;
    this.dedo = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, px: ev.clientX, py: ev.clientY, k: f ? clave(f) : null, que: "nada" };
  }
  arrastra(ev: PointerEvent) {
    const d = this.dedo;
    if (!d || d.id !== ev.pointerId) return;
    const o = d.k ? this.mano.get(d.k) : undefined;
    if (d.que === "nada" && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 10) {
      d.que = o && this.opciones(o.userData.ficha).length ? "lleva" : d.k || this.acercada ? "nada" : "gira";
      if (d.que === "lleva") this.termina();
      if (d.que === "lleva" && this.elegida !== d.k) this.alTocar(o!.userData.ficha);
    }
    if (d.que === "gira" && !this.cenital) this.e.gira((d.px - ev.clientX) * 0.16, (ev.clientY - d.py) * 0.14, { alto: [36, 78], giro: [-26, 26] });
    if (d.que === "lleva" && o) {
      const en = this.e.enMesa(ev.clientX, ev.clientY - 34, 0.9);
      o.userData.turno++;
      const cerca = this.cerca(en);
      this.deja(o, { p: en, q: cerca ? cerca.ficha.quaternion.clone() : giro(0, 0.12, -Math.PI / 2), s: mezcla(this.sMano, this.k, sale(Math.min(1, Math.max(0, (d.y - ev.clientY) / 170)))) });
      this.e.pide();
    }
    d.px = ev.clientX;
    d.py = ev.clientY;
  }
  private cerca(p: Vector3) {
    const s = [...this.sombras].sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p))[0];
    return s && Math.hypot(s.p.x - p.x, s.p.z - p.z) < 3 * this.k ? s : null;
  }
  sube(ev: PointerEvent) {
    const d = this.dedo;
    if (!d || d.id !== ev.pointerId) return;
    this.dedo = null;
    if (d.que === "nada") {
      if (this.contando) return this.termina();
      const o = this.bajo(ev.clientX, ev.clientY);
      if (o?.userData.lado) this.alPoner(this.v!.miMano.find((f) => clave(f) === this.elegida)!, o.userData.lado);
      else if (o?.userData.ficha && (this.marcadas.size || this.opciones(o.userData.ficha).length)) (this.termina(), this.alTocar(o.userData.ficha));
      else if (o && !o.userData.ficha) this.alPozo();
      else if (!this.marcadas.size) (this.termina(), this.alApurar());
      return;
    }
    if (d.que !== "lleva" || !d.k) return;
    const f = this.mano.get(d.k)?.userData.ficha as Ficha | undefined;
    if (!f) return;
    const en = this.e.enMesa(ev.clientX, ev.clientY - 34, 0.9), s = this.cerca(en) ?? (this.sombras.length === 1 && en.z < this.frenteCadena() ? this.sombras[0] : null);
    if (s) ((this.llevaba = d.k), this.alPoner(f, s.lado));
    else this.va(this.mano.get(d.k)!, this.enMano(this.v!.miMano.findIndex((x) => clave(x) === d.k), d.k), 240);
  }

  suelta() {
    clearTimeout(this.reloj);
    this.estruendo.suelta();
    this.m.suelta();
    this.formas.forEach((g) => g.dispose());
    [this.halo, this.dorado, this.brasa, ...this.telas].forEach((t) => t.dispose());
    [this.marfil, this.viva, this.contada, this.verde, this.brillo, this.oro, this.una, this.tranca].forEach((m) => m.dispose());
  }
}

// ------------------------------------------------------------------ las formas
export function ocho(w: number, d: number, c: number): Shape {
  const x = w / 2, z = d / 2, s = new Shape();
  s.moveTo(-x + c, -z);
  for (const [a, b] of [[x - c, -z], [x, -z + c], [x, z - c], [x - c, z], [-x + c, z], [-x, z - c], [-x, -z + c]]) s.lineTo(a, b);
  s.closePath();
  return s;
}
export function alza(s: Shape, alto: number, canto: number, y: number): BufferGeometry {
  return new ExtrudeGeometry(s, { depth: alto - 2 * canto, bevelEnabled: true, bevelThickness: canto, bevelSize: canto, bevelOffset: -canto, bevelSegments: 4 }).rotateX(-Math.PI / 2).translate(0, y - alto + canto, 0);
}
/** Un atril de madera: la base y el labio que sujeta las fichas (el respaldo del mío va aparte). El pie de las fichas queda en z = 0. */
function atril(w: number, s: number, f: number, mio: boolean): BufferGeometry {
  const atras = 2 * s * Math.cos(f) + 0.26, frente = ALTO * s * Math.sin(f) + 0.34;
  const base = losa(w, atras + frente, 0.36, { esquina: 0.16, canto: 0.05, y: 0.36 }).translate(0, 0, (frente - atras) / 2);
  const labio = losa(w, 0.26, 0.34, { esquina: 0.12, canto: 0.06, y: 0.62 }).translate(0, 0, frente - 0.13);
  // los de los demás no llevan respaldo: así se les ve el dorso a sus fichas, de pie en la ranura
  return mio ? junta(base, labio) : junta(base, labio, labio.clone().translate(0, 0, -atras - frente + 0.2));
}

/** Una ficha acostada (2 × 1) con su base en y = 0: el cuerpo, los puntos de cada mitad, la raya con su perno y el dorso. */
function ficha(a: number, b: number, oculta: boolean): BufferGeometry {
  const uv = (g0: BufferGeometry, fn: (x: number, z: number) => [number, number]) => {
    const g = g0.index ? g0.toNonIndexed() : g0, p = g.getAttribute("position"), l: number[] = [];
    for (let i = 0; i < p.count; i++) l.push(...fn(p.getX(i), p.getZ(i)));
    g.setAttribute("uv", new Float32BufferAttribute(l, 2));
    return g;
  };
  const celda = (n: number, x: number, z: number): [number, number] => [((n % 4) + x) / 4, 1 - (Math.floor(n / 4) + z) / 3];
  const lisa = (x: number, z: number) => celda(7, 0.2 + (x + 1) * 0.3, 0.2 + (z + 0.5) * 0.6);
  const tinte = (g: BufferGeometry, c: [number, number, number]) => g.setAttribute("color", new Float32BufferAttribute(Array.from({ length: g.getAttribute("position").count }, () => c).flat(), 3));
  const plano = (w: number, d: number, x: number, y: number) => new PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, y, 0);
  const cuerpo = uv(toCreasedNormals(losa(2, 1, ALTO, { esquina: 0.14, canto: 0.06, y: ALTO, fino: 3 }), 0.75), lisa);
  const dorso = uv(new PlaneGeometry(1.88, 0.88).rotateX(Math.PI / 2).translate(0, -0.003, 0), (x, z) => [((x + 1) / 2) * 0.5, 1 - (2 + z + 0.5) / 3]);
  if (oculta) return junta(cuerpo, dorso);
  const raya = tinte(uv(plano(0.024, 0.72, 0, ALTO + 0.005), lisa), [0.34, 0.28, 0.22]) as BufferGeometry;
  const perno = tinte(uv(new SphereGeometry(0.062, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.4, 1).translate(0, ALTO + 0.003, 0), lisa), [0.86, 0.6, 0.27]) as BufferGeometry;
  return junta(cuerpo, dorso, uv(plano(0.93, 0.88, -0.475, ALTO + 0.003), (x, z) => celda(a, x + 1, z + 0.5)), uv(plano(0.93, 0.88, 0.475, ALTO + 0.003), (x, z) => celda(b, x, z + 0.5)), raya, perno);
}

const PUNTOS: [number, number][][] = [
  [], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1]],
];
/** El marfil con los puntos de cada número (y su hueco), una celda lisa y el dorso con su ramita de olivo. */
function atlas(): [Texture, Texture] {
  const C = 256;
  const hoja = (fondo: string) => {
    const c = document.createElement("canvas");
    c.width = C * 4;
    c.height = C * 3;
    const x = c.getContext("2d")!;
    x.fillStyle = fondo;
    x.fillRect(0, 0, c.width, c.height);
    return x;
  };
  const x = hoja("#f8f0e0"), h = hoja("#ffffff");
  x.strokeStyle = "rgba(178,146,98,.07)";
  for (let i = 0; i < 120; i++) {
    x.lineWidth = 1 + (i % 4);
    x.beginPath();
    x.moveTo(0, i * 6.6);
    x.bezierCurveTo(340, i * 6.6 + 9, 680, i * 6.6 - 9, 1024, i * 6.6 + 3);
    x.stroke();
  }
  PUNTOS.forEach((ps, n) =>
    ps.forEach(([i, j]) => {
      const px = ((n % 4) + 0.5 + i * 0.265) * C, py = (Math.floor(n / 4) + 0.5 + j * 0.265) * C, r = 0.098 * C;
      const g = x.createRadialGradient(px, py - r * 0.25, r * 0.1, px, py, r);
      g.addColorStop(0, "#0c0907");
      g.addColorStop(0.72, "#1d1611");
      g.addColorStop(1, "#4b3d30");
      x.fillStyle = g;
      x.beginPath();
      x.arc(px, py, r, 0, 7);
      x.fill();
      const q = h.createRadialGradient(px, py, r * 0.2, px, py, r * 1.08);
      q.addColorStop(0, "#000");
      q.addColorStop(0.7, "#333");
      q.addColorStop(1, "#fff");
      h.fillStyle = q;
      h.beginPath();
      h.arc(px, py, r * 1.08, 0, 7);
      h.fill();
    }),
  );
  // el dorso: un filete y una rama de olivo grabados
  for (const [k, tono, gr] of [[x, "#b78f5a", 5], [h, "#777", 6]] as const) {
    k.save();
    k.translate(C, C * 2.5);
    k.strokeStyle = k.fillStyle = tono;
    k.lineWidth = gr;
    k.beginPath();
    k.roundRect(-C * 0.84, -C * 0.36, C * 1.68, C * 0.72, 26);
    k.stroke();
    k.beginPath();
    k.moveTo(-96, 14);
    k.quadraticCurveTo(0, -16, 96, 6);
    k.stroke();
    for (let i = 0; i < 7; i++)
      for (const s of [-1, 1]) {
        k.beginPath();
        k.ellipse(-78 + i * 26, -2 + s * 17, 17, 6.5, s * 0.72, 0, 7);
        k.fill();
      }
    k.restore();
  }
  return [x, h].map((k, i) => {
    const t = new CanvasTexture(k.canvas);
    if (!i) t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }) as Texture[] as [Texture, Texture];
}
