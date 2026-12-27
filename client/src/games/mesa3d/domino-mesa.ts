/**
 * La mesa de dominó en 3D: ocho lados de pizarra con su borde de nogal, las fichas de marfil, mi mano en su atril al frente
 * (siempre grande y a la vista) y los atriles de los demás. La fila sale de shared/mesa/domino-cadena.ts y se aleja sola
 * para que siempre quepa. Cada ficha viaja de verdad: del pozo al atril y del atril a la mesa.
 */
import {
  CanvasTexture, ExtrudeGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Shape, SphereGeometry, Vector3,
  BoxGeometry, type BufferGeometry, type Object3D, type Texture,
} from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Ficha, VistaDomino } from "@shared/mesa/domino";
import { cadenaDomino, caja, dondeIria, mitadLibre, type FichaPuesta } from "@shared/mesa/domino-cadena";
import { Escena, mezcla, sale, suave, type Orillas } from "./escena";
import { Materiales } from "./materiales";
import { junta, losa, reparte } from "./geometria";
import { redondel } from "./ajedrez-mesa";
import { mesaSonido } from "../templo/mesa/mesa-sonido";

type Lado = "izq" | "der";
type Lugar = { p: Vector3; q: Quaternion; s: number };
const ALTO = 0.42;
const EJE_X = new Vector3(1, 0, 0), EJE_Y = new Vector3(0, 1, 0);
const giro = (a: number, x: number, b: number) => new Quaternion().setFromAxisAngle(EJE_Y, a).multiply(new Quaternion().setFromAxisAngle(EJE_X, x)).multiply(new Quaternion().setFromAxisAngle(EJE_Y, b));
const clave = (f: readonly number[]) => (f[0] <= f[1] ? `${f[0]}-${f[1]}` : `${f[1]}-${f[0]}`);

/** Las medidas de la mesa, según si la pantalla está parada o acostada. */
const PARADA = { medio: 5.75, atras: -9.1, adelante: 10.3, fin: 12.8, corte: 1.9, limite: 4, mano: 10.7, alto: 56 };
const ACOSTADA = { medio: 11.6, atras: -6.6, adelante: 7.5, fin: 9.6, corte: 3.1, limite: 8, mano: 15.4, alto: 47 };

export class MesaDomino {
  readonly m = new Materiales();
  private formas = new Map<string, BufferGeometry>();
  private marfil: MeshPhysicalMaterial;
  private verde: MeshPhysicalMaterial;
  private telas: Texture[];
  private halo = redondel("rgba(150,235,120,.95)", "rgba(120,220,90,0)");
  private dorado = redondel("rgba(255,214,130,.9)", "rgba(255,190,90,0)");
  private brillo = new MeshBasicMaterial({ map: this.halo, transparent: true, depthWrite: false });
  private oro = new MeshBasicMaterial({ map: this.dorado, transparent: true, depthWrite: false });
  private piso = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private toque = new BoxGeometry(1.08, 0.9, 2.1).translate(0, 0.2, 0);
  private muebles: Mesh[] = [];
  private respaldos: Mesh[] = [];
  private luces: Mesh[] = [];
  private puestas = new Map<number, Mesh>();
  private mano = new Map<string, Mesh>();
  private rivales: Mesh[][] = [[], [], [], []];
  private pozo: Mesh[] = [];
  private sombras: { lado: Lado; ficha: Mesh; p: Vector3 }[] = [];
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
  alTocar: (f: Ficha) => void = () => {};
  alPoner: (f: Ficha, lado: Lado) => void = () => {};
  alPozo: () => void = () => {};
  opciones: (f: Ficha) => Lado[] = () => [];

  constructor(readonly e: Escena) {
    const [color, hueco] = (this.telas = atlas());
    this.marfil = new MeshPhysicalMaterial({ map: color, bumpMap: hueco, bumpScale: 2.4, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.2, vertexColors: true });
    this.verde = new MeshPhysicalMaterial({ map: color, color: "#a6e48c", emissive: "#3f8a2c", emissiveIntensity: 0.55, roughness: 0.4, transparent: true, opacity: 0.8, vertexColors: true });
    e.sol.position.set(-10, 23, 8);
    e.sol.angle = 0.56;
    e.sol.shadow.camera.far = 48;
    e.sol.target.position.set(0, 0, 0.8);
    this.amuebla();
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
    this.deja(o, en);
    this.e.mundo.add(o);
    return o;
  }
  private deja(o: Mesh, l: Lugar) {
    o.position.copy(l.p);
    o.quaternion.copy(l.q);
    o.scale.setScalar(l.s);
  }
  /** Lleva una ficha a su lugar. Si ya iba para otro lado, cambia de rumbo. */
  private va(o: Mesh, l: Lugar, ms: number, { sube = 0, espera = 0, fin }: { sube?: number; espera?: number; fin?: () => void } = {}) {
    const turno = (o.userData.turno = (o.userData.turno ?? 0) + 1);
    if (ms <= 0) {
      this.deja(o, l);
      this.e.pide();
      return fin?.();
    }
    let de: Lugar | null = null;
    this.e.anima(ms, (k0) => {
      if (o.userData.turno !== turno) return;
      de ??= { p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.x };
      const k = suave(k0);
      o.position.lerpVectors(de.p, l.p, k);
      o.position.y += Math.sin(k0 * Math.PI) * sube;
      o.quaternion.slerpQuaternions(de.q, l.q, k);
      o.scale.setScalar(mezcla(de.s, l.s, k));
    }, () => o.userData.turno === turno && fin?.(), espera);
  }
  private quita(o: Mesh) {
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
  private fondoFila = () => this.sMano * 1.61 + 0.95;
  private largoAtril = (lado: number) => (lado === 0 ? this.d.mano : lado === 2 ? Math.min(6.2, this.d.medio * 2 - 5) : 5.9);
  private pieAtril(lado: number): Vector3 {
    const { medio, atras, adelante } = this.d;
    const zc = (atras + this.frenteCadena()) / 2 + 0.6;
    return lado === 0 ? new Vector3(0, 0, adelante - 1.35) : lado === 2 ? new Vector3(0, 0, atras + 1.25) : new Vector3((medio - 1.12) * (lado === 1 ? 1 : -1), 0, zc);
  }
  private frenteCadena = () => this.d.adelante - 1.35 - this.fondoFila() * this.filas - 0.1;
  private enPozo(i: number): Lugar {
    // de a dos, a la izquierda; o enfrente, si ahí no se sienta nadie
    const s = 0.74, col = i % 2, piso = Math.floor(i / 2), { x, z } = this.sitioPozo();
    return { p: new Vector3(x + (col - 0.5) * s * 1.05, piso * ALTO * s, z), q: giro(0.03 * ((i * 7) % 3) - 0.03, Math.PI, Math.PI / 2), s };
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
  pon(v: VistaDomino, yo: number | null, n: number) {
    const antes = this.v, otra = !antes || antes.mano !== v.mano || n !== this.n || (yo ?? -1) !== this.yo;
    this.v = v;
    this.n = n;
    this.yo = yo ?? -1;
    if (otra) this.limpia();
    const muebles = this.mide(yo === null ? 7 : v.miMano.length);
    if (otra || muebles) this.amuebla();
    if (muebles) this.encuadra(this.orillas, 350);
    this.acomoda(otra ? 0 : 460, otra && !v.mesa.length);
  }
  private limpia() {
    for (const o of [...this.puestas.values(), ...this.mano.values(), ...this.rivales.flat(), ...this.pozo]) this.quita(o);
    this.puestas.clear();
    this.mano.clear();
    this.rivales = [[], [], [], []];
    this.pozo = [];
  }
  /** Lleva cada ficha a donde le toca. `reparte`: empieza la mano, y salen todas del pozo una por una. */
  private acomoda(ms: number, reparte = false) {
    const v = this.v;
    if (!v) return;
    const { medio, atras, limite } = this.d;
    // la fila: se achica y se corre para que quepa entre los atriles
    const c = cadenaDomino(v.mesa, limite), cajas = c.fichas.map(caja);
    const conLados = this.n > 2, mx = medio - (conLados ? 1.95 : 0.95), z0 = atras + (this.n === 2 && v.pozo && this.d === PARADA ? 4.5 : 2.45), z1 = this.frenteCadena();
    const x0 = Math.min(-3, ...cajas.map((q) => q.x0)) - 1, x1 = Math.max(3, ...cajas.map((q) => q.x1)) + 1, y0 = Math.min(-2, ...cajas.map((q) => q.y0)) - 1, y1 = Math.max(2, ...cajas.map((q) => q.y1)) + 1;
    this.k = Math.min(1.12, (mx * 2) / (x1 - x0), (z1 - z0) / (y1 - y0));
    this.centro.set((-(x0 + x1) / 2) * this.k, 0, (z0 + z1) / 2 - ((y0 + y1) / 2) * this.k);
    const sobre = new Vector3(0, 1.2, (z0 + z1) / 2);
    let orden = 0;
    const sale0 = (l: Lugar): Lugar => (reparte ? { p: sobre.clone(), q: giro(0, Math.PI, Math.PI / 2), s: 0.7 } : v.pozo || this.pozo.length ? this.enPozo(Math.max(0, this.pozo.length - 1)) : l);
    const llega = (o: Mesh, l: Lugar) => this.va(o, l, reparte ? 520 : ms, { sube: reparte ? 1.4 : 1.1, espera: reparte ? 45 * orden++ : 0 });

    // las de la mesa: la que se acaba de poner sale de la mano de quien la jugó
    for (const p of c.fichas) {
      const l = this.enMesa(p);
      let o = this.puestas.get(p.n);
      if (o) {
        this.va(o, l, ms);
        continue;
      }
      const lado = this.silla(p.quien), k = clave([p.a, p.b]);
      o = this.mano.get(k) ?? (p.quien !== this.yo ? this.rivales[lado].pop() : undefined);
      this.mano.delete(k);
      if (o) o.geometry = this.forma(p.a, p.b);
      else o = this.nueva([p.a, p.b], ms ? this.enAtril(lado, 0, 1) : l);
      o.children.forEach((h) => h.userData.luz && (h.visible = false));
      this.puestas.set(p.n, o);
      this.va(o, l, ms ? 560 : 0, { sube: 1.7, fin: ms ? () => mesaSonido.ficha() : undefined });
    }
    // mi mano
    const quedan = new Set(v.miMano.map(clave));
    for (const [k, o] of [...this.mano]) if (!quedan.has(k)) (this.quita(o), this.mano.delete(k));
    v.miMano.forEach((f, i) => {
      const k = clave(f), l = this.enMano(i, k);
      let o = this.mano.get(k);
      if (o) return this.va(o, l, ms || 1);
      o = this.nueva(f, sale0(l));
      const t = new Mesh(this.toque), luz = new Mesh(this.piso, this.oro);
      t.rotation.y = Math.PI / 2;
      t.visible = false;
      luz.position.y = -0.03;
      luz.scale.set(3.5, 1, 2.2);
      luz.visible = false;
      luz.userData.luz = true;
      o.add(t, luz);
      o.userData.ficha = f;
      this.mano.set(k, o);
      llega(o, l);
    });
    // los demás
    for (let a = 0; a < this.n; a++) {
      if (a === this.yo) continue;
      const lado = this.silla(a), fs = this.rivales[lado], fin = v.finMano?.manos[a], cuantas = fin ? fin.length : (v.cuantas[a] ?? 0);
      while (fs.length > cuantas) this.quita(fs.pop()!);
      while (fs.length < cuantas) {
        const o = this.nueva(null, sale0(this.enAtril(lado, fs.length, cuantas)));
        fs.push(o);
        if (!fin) llega(o, this.enAtril(lado, fs.length - 1, cuantas));
      }
      fs.forEach((o, i) => {
        const l = this.enAtril(lado, i, cuantas);
        // termina la mano: cada uno muestra las que le quedaron, de cara a mí
        if (fin) {
          o.geometry = this.forma(fin[i][0], fin[i][1]);
          if (lado === 1 || lado === 3) Object.assign(l, { q: giro(0, 0, 0), p: l.p.clone().add(new Vector3(lado === 1 ? -0.75 : 0.75, -0.1, 0)) });
          else l.q = giro(0, 0.9, -Math.PI / 2);
          this.va(o, l, 700, { sube: 0.8, espera: 260 + i * 60 });
        } else if (!reparte && !(o.userData.turno > 0 && fs.length === cuantas && i === fs.length - 1 && ms)) this.va(o, l, ms);
      });
    }
    // el pozo
    while (this.pozo.length > v.pozo) this.quita(this.pozo.pop()!);
    while (this.pozo.length < v.pozo) this.pozo.push(this.nueva(null, this.enPozo(this.pozo.length)));
    this.pozo.forEach((o, i) => this.deja(o, this.enPozo(i)));
    this.alumbra(c);
    this.e.pide();
  }
  private enMano(i: number, k: string): Lugar {
    const l = this.enAtril(0, i, this.v!.miMano.length), alza = this.elegida === k ? 0.75 : this.marcadas.has(k) ? 0.34 : 0;
    if (alza) l.p.add(new Vector3(0, 0, -1).applyQuaternion(new Quaternion().setFromAxisAngle(EJE_X, mezcla(0.16, 0.88, this.inclina))).multiplyScalar(alza * this.sMano)).add(new Vector3(0, 0.05, 0));
    return l;
  }

  // ---------------------------------------------------------------- lo que se puede jugar
  /** Mis fichas que casan se levantan; en las puntas donde caben, una luz. Con una elegida, su sombra verde en cada punta. */
  marca(puede: Ficha[], elegida: Ficha | null, robar: boolean) {
    this.marcadas = new Set(puede.map(clave));
    this.elegida = elegida && clave(elegida);
    this.v?.miMano.forEach((f, i) => {
      const k = clave(f), o = this.mano.get(k);
      if (!o) return;
      if (this.dedo?.que !== "lleva" || this.dedo.k !== k) this.va(o, this.enMano(i, k), 200);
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
      this.cenital = cenital;
      const a = this.inclina, b = cenital ? 0 : 1;
      this.e.anima(ms, (k) => {
        this.inclina = mezcla(a, b, suave(k));
        this.recuesta();
        this.v?.miMano.forEach((f, i) => {
          const o = this.mano.get(clave(f));
          if (o) this.deja(o, this.enMano(i, clave(f)));
        });
      });
    }
    this.encuadra(this.orillas, ms);
  }
  encuadra(o: Orillas, ms = 0) {
    this.orillas = o;
    const d = this.e.alto - o.arriba - o.abajo > (this.e.ancho - o.lados * 2) * 0.92 ? PARADA : ACOSTADA;
    if (d !== this.d) {
      this.d = d;
      if (this.v) this.mide(this.yo < 0 ? 7 : this.v.miMano.length);
      this.amuebla();
      this.acomoda(0);
      this.marca(this.v?.miMano.filter((f) => this.marcadas.has(clave(f))) ?? [], this.v?.miMano.find((f) => clave(f) === this.elegida) ?? null, this.pideRobar);
    }
    const x = d.medio - 0.12, puntos = [new Vector3(-x, 0, d.adelante), new Vector3(x, 0, d.adelante), new Vector3(-x, 0, d.atras), new Vector3(x, 0, d.atras)];
    if (!this.cenital) puntos.push(new Vector3(0, 1.75, d.atras + 1.2));
    this.e.encuadra(puntos, { alto: this.cenital ? 88.5 : d.alto, giro: 0 }, o, ms);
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
    const f = this.bajo(ev.clientX, ev.clientY)?.userData.ficha as Ficha | undefined;
    this.dedo = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, px: ev.clientX, py: ev.clientY, k: f ? clave(f) : null, que: "nada" };
  }
  arrastra(ev: PointerEvent) {
    const d = this.dedo;
    if (!d || d.id !== ev.pointerId) return;
    const o = d.k ? this.mano.get(d.k) : undefined;
    if (d.que === "nada" && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 10) {
      d.que = o && this.marcadas.has(d.k!) ? "lleva" : d.k ? "nada" : "gira";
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
      const o = this.bajo(ev.clientX, ev.clientY);
      if (o?.userData.lado) this.alPoner(this.v!.miMano.find((f) => clave(f) === this.elegida)!, o.userData.lado);
      else if (o?.userData.ficha) this.alTocar(o.userData.ficha);
      else if (o) this.alPozo();
      return;
    }
    if (d.que !== "lleva" || !d.k) return;
    const f = this.mano.get(d.k)?.userData.ficha as Ficha | undefined;
    if (!f) return;
    const en = this.e.enMesa(ev.clientX, ev.clientY - 34, 0.9), s = this.cerca(en) ?? (this.sombras.length === 1 && en.z < this.frenteCadena() ? this.sombras[0] : null);
    if (s) this.alPoner(f, s.lado);
    else this.va(this.mano.get(d.k)!, this.enMano(this.v!.miMano.findIndex((x) => clave(x) === d.k), d.k), 240);
  }

  suelta() {
    this.m.suelta();
    this.formas.forEach((g) => g.dispose());
    [this.halo, this.dorado, ...this.telas].forEach((t) => t.dispose());
    [this.marfil, this.verde, this.brillo, this.oro].forEach((m) => m.dispose());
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
