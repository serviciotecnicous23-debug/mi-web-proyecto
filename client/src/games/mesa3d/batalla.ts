/**
 * La batalla del ajedrez (pedido de Luis, 1-ene-2027): al comer, las piezas son estatuas que se atacan y se rompen de verdad. Cada una
 * tiene su manera: el peón embiste con la cabeza, el caballo salta y aplasta, el alfil corta de un tajo, la torre arremete como un
 * ariete, la dama baja girando como un torbellino y el rey da un solo golpe, lento, que lo agrieta todo. Y cada una sabe otra, que
 * está en `remates.ts`: así no se repite siempre la misma.
 *
 * Cada ataque es un `Acto`: un guion en milisegundos que mueve al atacante (`va`) y deja hechos en su momento (`hechos`). El tiempo del
 * guion corre más lento alrededor del golpe, para que se vea, y en el golpe mismo se queda clavado un instante (`golpes`). «Agresivo y
 * divertido»: la que va a caer se da cuenta y tiembla (`teme`), el tablero entero brinca con el golpe (`sacude`), la losa se raja, y la
 * que ganó se luce en su casilla mientras las suyas festejan (`GESTOS`). Con `apura` todo queda en su sitio, sin pedazos sueltos.
 */
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, DoubleSide, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Vector3, type Material, type MeshPhysicalMaterial, type Object3D } from "three";
import { mezcla, sale, suave, tramo, type Escena } from "./escena";
import { chispas } from "./destellos";
import { Derrumbe, type Cuerpo, type Estorbo, type Trozo } from "./derrumbe";
import { BAJADA, TAJO, azarFijo, parte, puntasDe, tine, type Pedazo } from "./pedazos";
import { Polvo } from "./polvo";
import { REMATES } from "./remates";
import { reparte } from "./geometria";
import type { Materia } from "./ajedrez-piezas";
import { batallaSonido } from "../templo/mesa/mesa-sonido";
import type { Texture } from "three";

/** Una pieza en la mesa. `fuera` está en su casilla (con la sombra de su pie) y `dentro` es la figura, que se inclina y salta. */
export type Estatua = { v: number; sq: number; fuera: Group; dentro: Group; alto: number };
export type Contexto = {
  estatuas: () => Estatua[];
  materia: (v: number) => Materia;
  /** Dónde está una casilla. */
  en: (sq: number) => Vector3;
  /** Hacia dónde miran todas cuando están quietas. */
  frente: () => number;
  /** Deja la figura como va según la vista (de pie, o recostada en la cenital). */
  acomoda: (p: Estatua) => void;
  mancha: Texture;
};
/** `lentas`: [desde, hasta, a qué paso] alrededor de cada golpe. `golpes`: cuándo pega. `gesto`: cuándo, ya en su casilla, se luce. `resumen`: lo que suena si se corta antes de ese momento. */
export type Acto = { fin: number; lentas?: [number, number, number][]; golpes?: number[]; gesto?: number; resumen?: [hasta: number, suena: () => void]; va: (s: number, ds: number) => void; hechos: [number, () => void][]; cierra: () => void };
export type Porte = { y?: number; yaw?: number; incl?: number; rumbo?: Vector3; sy?: number };
/** Lo que hace una pieza que no pelea: brinca con el golpe, tiembla de miedo, se dobla con el viento o festeja. */
type Meneo = { o: Estatua; t0: number; ms: number; y: number; incl: number; rumbo: Vector3; tiembla?: number; suena?: number };

const ARRIBA = new Vector3(0, 1, 0), PI2 = Math.PI * 2;
const PEDAZOS = [0, 13, 16, 15, 17, 18, 20];
/** El radio de una pieza y a qué distancia se tocan dos. */
const RADIO = 0.31, TOCAN = 0.63, COZ = 0.72;
const corto = (a: number) => ((((a + Math.PI) % PI2) + PI2) % PI2) - Math.PI;
const az = (a: number) => (Math.random() * 2 - 1) * a;
const vec = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

export class Batalla {
  readonly polvo: Polvo;
  private cortes = new Map<BufferGeometry, Pedazo[]>();
  private tintes = new Map<string, BufferGeometry[]>();
  private rotos = new Map<Material, Material>();
  private piedritas: BufferGeometry[];
  private sueltos = new Set<Object3D>();
  private luz = new MeshBasicMaterial({ color: "#fff1cf", transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide });
  private arco = arcoDeLuz();
  private disco = new CircleGeometry(1, 40);
  private losa = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private raja = new MeshBasicMaterial({ map: rajadura(), transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 });
  private ritmo = 1;
  private sonoEn = 0;

  constructor(private e: Escena, private c: Contexto) {
    this.polvo = new Polvo(e);
    this.polvo.alEchar = () => this.aire();
    this.piedritas = [0, 1, 2].map((k) => piedrita(31 + k * 17));
  }

  // ---------------------------------------------------------------- partir
  private cuerpoDe(p: Estatua): Mesh | undefined {
    return p.dentro.getObjectByName("cuerpo") as Mesh | undefined;
  }
  /** Parte una figura (una sola vez por forma: las claras y las oscuras comparten los cortes). */
  private pedazos(g: BufferGeometry, v: number): Pedazo[] {
    let ps = this.cortes.get(g);
    if (!ps) {
      const m = this.c.materia(v);
      this.cortes.set(g, (ps = parte(g, { n: PEDAZOS[Math.abs(v)], veta: m.veta, aspero: m.aspero, azar: azarFijo(1200 + Math.abs(v) * 77) })));
    }
    return ps;
  }
  private tintados(g: BufferGeometry, v: number): BufferGeometry[] {
    const llave = `${g.uuid}|${v > 0}`;
    if (!this.tintes.has(llave)) this.tintes.set(llave, this.pedazos(g, v).map((p) => tine(p, this.c.materia(v).adentro)));
    return this.tintes.get(llave)!;
  }
  /** Lo de adentro no está pulido ni barnizado: una cara plana recién partida no brilla entera, como un espejo. El vidrio sí. */
  private adentro(v: number, m: Material): Material {
    const { clase } = this.c.materia(v);
    if (clase === "vidrio") return m;
    let roto = this.rotos.get(m);
    if (!roto) {
      const x = m.clone() as MeshPhysicalMaterial;
      x.roughness = clase === "metal" ? 0.52 : 0.94;
      // casi nada de barniz, pero no cero: así el teléfono usa el mismo dibujo que ya tiene listo y el golpe no se traba
      if (x.clearcoat) x.clearcoat = 0.002;
      this.rotos.set(m, (roto = x));
    }
    return roto;
  }
  /** Deja listas las figuras que hay en la mesa, de a una y cuando el teléfono está libre, para que el primer golpe no se trabe. */
  prepara() {
    const faltan = () => this.c.estatuas().find((p) => {
      const g = this.cuerpoDe(p)?.geometry;
      return g && !this.tintes.has(`${g.uuid}|${p.v > 0}`);
    });
    const libre = (f: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 300));
    const una = () => {
      if (this.muerta) return;
      const p = faltan();
      if (!p) return this.polvo.prepara();
      this.tintados(this.cuerpoDe(p)!.geometry, p.v);
      libre(una);
    };
    libre(una);
  }
  private muerta = false;

  /** Cambia la figura por sus pedazos, cada uno en su sitio (a la vista, igual que antes). `abre`: qué tanto se ven las grietas. */
  private rompe(p: Estatua): Trozo[] {
    const cuerpo = this.cuerpoDe(p);
    if (!cuerpo) return [];
    p.fuera.updateMatrixWorld(true);
    const q = new Quaternion(), s = vec(), o = vec(), ps = this.pedazos(cuerpo.geometry, p.v), ts: Trozo[] = [];
    const pon = (g: BufferGeometry, m: Material, c: Vector3, de: Object3D, extra: Omit<Trozo, "o">, roto = m) => {
      de.matrixWorld.decompose(o, q, s);
      const x = new Mesh(g, roto === m ? m : [m, roto]);
      x.position.copy(c).applyMatrix4(de.matrixWorld);
      x.quaternion.copy(q);
      x.scale.copy(s);
      x.castShadow = true;
      x.receiveShadow = !m.transparent;
      x.userData.tam = s.x;
      this.suma(x);
      ts.push({ ...extra, o: x, puntas: extra.puntas.map((u) => u.clone().multiplyScalar(s.x)), r: extra.r * s.x });
    };
    const piel = cuerpo.material as Material, roto = this.adentro(p.v, piel);
    this.tintados(cuerpo.geometry, p.v).forEach((g, i) => pon(g, piel, ps[i].c, cuerpo, { puntas: ps[i].puntas, r: ps[i].r, arriba: ps[i].arriba }, roto));
    // el aro de metal y el corazón del vidrio no se parten: caen enteros
    for (const n of ["herraje", "corazon"]) {
      const m = p.dentro.getObjectByName(n) as Mesh | undefined;
      if (!m) continue;
      const g = m.geometry;
      g.computeBoundingBox();
      const c = g.boundingBox!.getCenter(vec()), suelto = g.clone().translate(-c.x, -c.y, -c.z), puntas = puntasDe(suelto.getAttribute("position").array);
      pon(suelto, m.material as Material, c, m, { puntas, r: Math.max(...puntas.map((x) => x.length())), arriba: false });
      (ts[ts.length - 1].o as Mesh).userData.propia = true;
    }
    p.fuera.visible = false;
    return ts;
  }
  private suma(o: Object3D) {
    this.sueltos.add(o);
    this.e.mundo.add(o);
  }
  private saca(o: Object3D) {
    o.removeFromParent();
    if (o.userData.propia) (o as Mesh).geometry.dispose();
    this.sueltos.delete(o);
  }
  /** Unos pedacitos que saltan del golpe. */
  private gravilla(d: Derrumbe, p: Estatua, en: Vector3, cuantos: number, v: Vector3, abre: number): Trozo[] {
    const m = this.c.materia(p.v), cuerpo = this.cuerpoDe(p);
    if (!cuerpo) return [];
    const roto = this.adentro(p.v, cuerpo.material as Material);
    return Array.from({ length: cuantos }, (_, i) => {
      const r = 0.022 + Math.random() ** 2 * 0.05, o = new Mesh(this.piedritas[i % 3], roto);
      // la madera salta en astillas y el vidrio, en láminas
      if (m.clase === "madera") o.scale.set(r * 0.5, r * 2.4, r * 0.6);
      else if (m.clase === "vidrio") o.scale.set(r * 1.3, r * 1.6, r * 0.25);
      else o.scale.setScalar(r);
      o.position.copy(en).add(vec(az(0.16), az(0.16), az(0.16)));
      o.quaternion.set(az(1), az(1), az(1), az(1)).normalize();
      o.receiveShadow = true;
      o.userData.tam = 0;
      this.suma(o);
      const t: Trozo = { o, puntas: [], r, arriba: false, chico: true };
      d.cuerpo([t], { v: v.clone().multiplyScalar(0.3 + Math.random() * 0.9).add(vec(az(abre), Math.random() * abre * 1.1, az(abre))), w: vec(az(14), az(14), az(14)) });
      return t;
    });
  }
  /** Las grietas: cada pedazo se aparta un poquito del centro. */
  private agrieta(ts: Trozo[], centro: Vector3, k: number, antes: Map<Trozo, Vector3>) {
    for (const t of ts) {
      if (!antes.has(t)) antes.set(t, t.o.position.clone());
      const p = antes.get(t)!;
      t.o.position.copy(p).addScaledVector(vec(p.x - centro.x, (p.y - centro.y) * 0.4, p.z - centro.z), 0.085 * k);
      t.o.scale.setScalar(t.o.userData.tam * (1 - 0.018 * k));
    }
  }
  /** Los escombros se deshacen: se encogen hasta el piso y dejan un poco de polvo. */
  private barre(d: Derrumbe, ts: Trozo[], desde: number, hasta: number) {
    const cada = new Map(ts.map((t) => [t, desde + Math.random() * (hasta - desde - 360)]));
    const fijo = new Map<Trozo, { y: number; s: Vector3 }>();
    return (s: number) => {
      if (s < desde) return;
      for (const [t, en] of cada) {
        const k = tramo(s, en, en + 360);
        if (!k) continue;
        if (!fijo.has(t)) {
          fijo.set(t, { y: t.o.position.y, s: t.o.scale.clone() });
          d.cuerpos = d.cuerpos.filter((c) => !c.partes.some((x) => x.t === t));
          if (!t.chico) this.polvo.echa(t.o.position, { cuantas: 1, tam: 0.34, fuerza: 0.1, sube: 0.18, ms: 620, denso: 0.34, color: this.tonoPolvo });
        }
        const f = fijo.get(t)!, q = 1 - suave(k);
        t.o.scale.copy(f.s).multiplyScalar(Math.max(0.001, q));
        t.o.position.y = f.y * (0.12 + 0.88 * q);
        t.o.visible = k < 1;
      }
    };
  }
  private tonoPolvo = "#cfc2ae";

  // ---------------------------------------------------------------- mover
  /** Pone la estatua en (x, z), a `y` del piso, girada `yaw`, inclinada `incl` hacia `rumbo` (apoyada en el borde de su pie) y estirada `sy`. */
  private posa(p: Estatua, x: number, z: number, { y = 0, yaw = 0, incl = 0, rumbo = vec(0, 0, 1), sy = 1 }: { y?: number; yaw?: number; incl?: number; rumbo?: Vector3; sy?: number } = {}) {
    const g = this.c.frente() + yaw;
    p.fuera.position.set(x, 0, z);
    p.fuera.rotation.y = g;
    const pie = p.fuera.children[0];
    pie.visible = y < 0.45;
    if (!incl) {
      p.dentro.quaternion.identity();
      p.dentro.position.set(0, y, 0);
    } else {
      const d = vec(rumbo.x * Math.cos(-g) + rumbo.z * Math.sin(-g), 0, -rumbo.x * Math.sin(-g) + rumbo.z * Math.cos(-g)).normalize();
      const borde = d.clone().multiplyScalar(RADIO * Math.sign(incl));
      p.dentro.quaternion.setFromAxisAngle(vec().crossVectors(ARRIBA, d), incl);
      p.dentro.position.copy(borde).sub(borde.clone().applyQuaternion(p.dentro.quaternion)).add(vec(0, y, 0));
    }
    p.dentro.scale.set(1 + (1 - sy) * 0.35, sy, 1 + (1 - sy) * 0.35);
  }
  /** Cuánto tiene que girar para encarar hacia ahí. El caballo está tallado de perfil. */
  private giroHacia(p: Estatua, u: Vector3): number {
    const de = Math.atan2(u.x, u.z), caballo = Math.abs(p.v) === 2 ? NARIZ + (p.dentro.children[0]?.rotation.y ?? 0) : 0;
    return corto(de - caballo - this.c.frente());
  }
  private derrumbe(m: Materia, p: Estatua, q: Estatua | null, conAtacante: () => number) {
    return new Derrumbe({
      rebote: m.clase === "metal" ? 0.32 : m.clase === "vidrio" ? 0.28 : 0.2,
      roce: m.clase === "vidrio" || m.clase === "metal" ? 0.42 : 0.62,
      piso: (x, z) => (Math.abs(x) < 4.5 && Math.abs(z) < 4.5 ? 0 : -0.5),
      estorbos: () => {
        const es: Estorbo[] = [];
        for (const o of this.c.estatuas()) if (o !== p && o !== q && o.fuera.visible) es.push({ x: o.fuera.position.x, z: o.fuera.position.z, r: RADIO, alto: o.alto });
        es.push({ x: p.fuera.position.x, z: p.fuera.position.z, r: RADIO + 0.02, alto: p.alto + conAtacante(), base: conAtacante(), ataca: true });
        return es;
      },
      alChocar: (en, f, r, rompio) => {
        if (rompio) {
          batallaSonido.rompe(m.clase, Math.min(1, 0.45 + f * 0.1));
          this.polvo.echa(en, { cuantas: 16, color: m.polvo, radio: 0.3, fuerza: 1.1, sube: 0.7, tam: 0.62, ms: 1300 });
          this.sacude(0.8, en);
          return;
        }
        if (r < 0.1 || f < 1.1) return;
        const ya = performance.now();
        if (ya - this.sonoEn < 45) return;
        this.sonoEn = ya;
        batallaSonido.cascajo(m.clase, Math.min(1, f / 5));
        if (f > 1.8) this.polvo.echa(en, { cuantas: 2, color: m.polvo, radio: 0.08, fuerza: 0.4, sube: 0.25, tam: 0.3, ms: 700, denso: 0.34 });
      },
    });
  }
  private tiembla = 0;
  private empujon = 0;
  /** Un golpe de verdad (`f`: 1 es fuerte): tiembla la mesa, la cámara se echa encima, el teléfono vibra y brinca todo lo que esté cerca. */
  private sacude(f: number, en: Vector3) {
    this.tiembla = Math.max(this.tiembla, f);
    this.empujon = Math.max(this.empujon, Math.min(1, f * 0.62));
    navigator.vibrate?.(Math.round(12 + 22 * f));
    for (const o of this.otras()) {
      const r = o.fuera.position.clone().sub(en).setY(0), lejos = r.length(), k = f * Math.exp(-lejos / 2.5);
      if (k < 0.1) continue;
      // las de más lejos, un poco después: el golpe corre por el tablero como una ola
      this.meneos.push({ o, t0: this.reloj + lejos * 34, ms: 170 + 130 * Math.sqrt(k), y: 0.3 * k, incl: 0.17 * k, rumbo: lejos > 0.05 ? r.divideScalar(lejos) : vec(0, 0, 1), suena: lejos < 1.6 ? 0.2 : 0 });
    }
  }
  private meneos: Meneo[] = [];
  private reloj = 0;
  private pelean: Estatua[] = [];
  /** Las que miran. */
  private otras = () => this.c.estatuas().filter((o) => o.fuera.visible && !this.pelean.includes(o));
  /** Mueve a las que miran, cada una desde su casilla. */
  private menea(ds: number) {
    this.reloj += ds;
    if (!this.meneos.length) return;
    const ya = new Map<Estatua, Required<Pick<Porte, "y" | "incl" | "rumbo">> & { tiembla: number } | null>();
    this.meneos = this.meneos.filter((m) => {
      const k = tramo(this.reloj, m.t0, m.t0 + m.ms), otro = ya.get(m.o);
      if (k <= 0) return true;
      if (k >= 1) {
        if (m.suena) batallaSonido.repica(m.suena);
        if (!otro) ya.set(m.o, null);
        return false;
      }
      const f = m.tiembla ? Math.min(1, k * 5, (1 - k) * 5) : 4 * k * (1 - k);
      if (!otro || m.y * f >= otro.y) ya.set(m.o, { y: m.y * f, incl: m.incl * f, rumbo: m.rumbo, tiembla: (m.tiembla ?? 0) * f });
      return true;
    });
    for (const [o, x] of ya) {
      const c = this.c.en(o.sq);
      if (x) this.posa(o, c.x + x.tiembla * Math.sin(this.real * 0.11 + o.sq), c.z + x.tiembla * Math.cos(this.real * 0.137 + o.sq * 2), x);
      else this.enSuSitio(o, c);
    }
  }
  private calma() {
    for (const o of new Set(this.meneos.map((m) => m.o))) if (o.fuera.visible) this.enSuSitio(o, this.c.en(o.sq));
    this.meneos = [];
    this.pelean = [];
  }
  private real = 0;

  /** Corre un acto: cada cuadro avanza el guion (más lento cerca del golpe), el polvo y el temblor de la mesa. */
  private corre({ fin, lentas = [], golpes = [], resumen, va, hechos, cierra }: Acto, alFin: () => void): number {
    const paso = (s: number) => {
      // el golpe se queda clavado un instante: así pesa
      if (golpes.some((g) => s >= g && s < g + 3)) return 0.036;
      return lentas.reduce((p, [a, b, r]) => Math.min(p, mezcla(1, r, Math.min(tramo(s, a - 50, a), 1 - tramo(s, b, b + 160)))), 1);
    };
    let ms = 0;
    for (let s = 0; s < fin; s += 4 * paso(s)) ms += 4;
    const cola = [...hechos].sort((a, b) => a[0] - b[0]);
    let s = 0, antes = 0;
    this.tiembla = this.empujon = this.reloj = this.real = 0;
    this.e.anima(ms, (k) => {
      if (k >= 1) return;
      let dt = k * ms - antes, ds = 0;
      const pasa = dt;
      antes = this.real = k * ms;
      for (; dt > 0; dt -= 4) {
        const x = Math.min(4, dt) * (this.ritmo = paso(s));
        s += x;
        ds += x;
      }
      while (cola.length && cola[0][0] <= s) cola.shift()![1]();
      va(s, ds);
      this.menea(ds);
      // el temblor va con el reloj de verdad: mientras el golpe está clavado, todo vibra
      this.tiembla *= Math.exp(-pasa / 165);
      this.empujon *= Math.exp(-pasa / 230);
      const f = this.tiembla > 0.02 ? this.tiembla : 0, t = this.real;
      this.e.mundo.position.set(f * 0.045 * Math.sin(t * 0.093), f * 0.055 * Math.sin(t * 0.127 + 1), f * 0.045 * Math.cos(t * 0.108));
      this.e.mundo.rotation.set(f * 0.006 * Math.sin(t * 0.071), 0, f * 0.007 * Math.sin(t * 0.083 + 2));
      this.e.empuja(this.empujon > 0.01 ? this.empujon * 0.13 : 0, f * 0.009 * Math.sin(t * 0.061));
    }, () => {
      this.ritmo = 1;
      this.quieta();
      this.calma();
      if (resumen && s < resumen[0]) resumen[1]();
      cierra();
      alFin();
    });
    return this.e.quieto ? 0 : ms;
  }
  private quieta() {
    this.e.mundo.position.set(0, 0, 0);
    this.e.mundo.rotation.set(0, 0, 0);
    this.e.empuja(0, 0);
  }
  /** El polvo se mueve solo mientras quede algo en el aire. */
  private aire() {
    if (this.e.alPaso) return;
    this.e.alPaso = (dt) => {
      if (!this.polvo.pasa(dt * this.ritmo)) this.e.alPaso = null;
      return true;
    };
  }

  // ---------------------------------------------------------------- lo que no es un ataque
  /** Una jugada tranquila: la estatua se desliza, con su peso, y levanta polvo. El caballo salta. Devuelve cuánto tarda. */
  camina(p: Estatua, a: Vector3, alFin: () => void, { salta = Math.abs(p.v) === 2 ? 1.5 : 0, espera = 0 } = {}): number {
    const de = p.fuera.position.clone(), y0 = de.y, lejos = Math.hypot(a.x - de.x, a.z - de.z), u = vec(a.x - de.x, 0, a.z - de.z).normalize(), m = this.c.materia(p.v);
    const t0 = y0 ? 130 : 60, ida = salta ? 620 + lejos * 45 : 330 + lejos * 125, fin = espera + t0 + ida + 170;
    let polvo = 0;
    return this.corre({
      fin,
      va: (s0) => {
        const s = s0 - espera, k = tramo(s, t0, t0 + ida);
        if (s < 0) return;
        if (salta) {
          const y = Math.sin(k * Math.PI) * salta + y0 * (1 - k);
          this.posa(p, mezcla(de.x, a.x, suave(k)), mezcla(de.z, a.z, suave(k)), { y, incl: k && k < 1 ? mezcla(-0.26, 0.2, k) : 0, rumbo: u, sy: s > t0 + ida ? 1 - 0.07 * Math.sin(tramo(s, t0 + ida, fin) * Math.PI) : 1 });
          return;
        }
        const q = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, f = Math.sin(k * Math.PI);
        // arranca un poco hacia atrás y al llegar se echa un poco hacia adelante: pesa
        this.posa(p, mezcla(de.x, a.x, q), mezcla(de.z, a.z, q), { y: y0 * (1 - tramo(s, 0, t0)), incl: -0.07 * Math.sin(tramo(s, t0 * 0.3, t0 + ida * 0.5) * Math.PI) + 0.085 * Math.sin(tramo(s, t0 + ida * 0.62, fin) * Math.PI), rumbo: u });
        if (f > 0.3 && s - polvo > 85) {
          polvo = s;
          this.polvo.echa(vec(p.fuera.position.x - u.x * 0.3, 0.05, p.fuera.position.z - u.z * 0.3), { cuantas: 2, color: m.polvo, radio: 0.2, fuerza: 0.25, sube: 0.16, tam: 0.34, ms: 760, denso: 0.26 });
        }
      },
      hechos: [
        [espera + t0, () => (salta ? batallaSonido.salta() : batallaSonido.arrastra(ida, m.clase))],
        [espera + t0 + ida, () => {
          batallaSonido.asienta(salta ? 1.2 : 0.95);
          if (salta) this.polvo.echa(vec(a.x, 0.04, a.z), { cuantas: 16, color: m.polvo, radio: 0.3, fuerza: 1.1, sube: 0.12, tam: 0.42, ms: 800, anillo: true, denso: 0.36 });
        }],
      ],
      resumen: [espera + t0 + ida, () => batallaSonido.asienta(0.95)],
      cierra: () => this.enSuSitio(p, a),
    }, alFin);
  }
  private enSuSitio(p: Estatua, a: Vector3) {
    p.fuera.position.set(a.x, 0, a.z);
    p.fuera.rotation.y = this.c.frente();
    p.fuera.visible = true;
    p.fuera.children[0].visible = true;
    p.dentro.quaternion.identity();
    this.c.acomoda(p);
  }
  /** El peón que llega al fondo: se resquebraja y de adentro sale la pieza nueva. */
  corona(peon: Estatua, nueva: Estatua, alFin: () => void): number {
    const m = this.c.materia(peon.v), a = peon.fuera.position.clone(), d = this.derrumbe(m, nueva, peon, () => 0), antes = new Map<Trozo, Vector3>();
    let ts: Trozo[] = [], barre: ((s: number) => void) | null = null;
    nueva.fuera.visible = false;
    return this.corre({
      fin: 1750,
      va: (s, ds) => {
        if (ts.length && s < 420) this.agrieta(ts, a, tramo(s, 60, 420) * 1.5, antes);
        if (s >= 420) d.pasa(ds);
        if (s >= 420) {
          const k = sale(tramo(s, 420, 1050));
          nueva.fuera.visible = true;
          this.posa(nueva, a.x, a.z, { y: -0.35 * (1 - k), sy: mezcla(0.3, 1, k) });
          nueva.dentro.scale.multiplyScalar(mezcla(0.5, 1, k));
        }
        barre?.(s);
      },
      hechos: [
        [0, () => ((ts = this.rompe(peon)), batallaSonido.grieta(m.clase))],
        [210, () => batallaSonido.grieta(m.clase)],
        [420, () => {
          batallaSonido.rompe(m.clase, 0.7);
          for (const t of ts) d.cuerpo([t], { v: vec(t.o.position.x - a.x, 0, t.o.position.z - a.z).normalize().multiplyScalar(1.5 + Math.random()).add(vec(0, 1 + Math.random() * 1.4, 0)), w: vec(az(6), az(6), az(6)) });
          ts.push(...this.gravilla(d, peon, vec(a.x, 0.4, a.z), 10, vec(), 1.6));
          this.polvo.echa(vec(a.x, 0.2, a.z), { cuantas: 18, color: m.polvo, radio: 0.24, fuerza: 1, sube: 0.9, tam: 0.6, ms: 1100 });
          chispas(this.e, this.c.mancha, vec(a.x, 0.7, a.z), { cuantas: 26, fuerza: 1.1, ms: 1200 });
          barre = this.barre(d, ts, 1000, 1700);
        }],
      ],
      resumen: [420, () => batallaSonido.rompe(m.clase, 0.7)],
      cierra: () => {
        ts.forEach((t) => this.saca(t.o));
        this.enSuSitio(nueva, a);
      },
    }, alFin);
  }

  // ---------------------------------------------------------------- comer
  /** Comer sin ceremonia (la vista 3D de siempre y la cenital): llega y la otra se hace pedazos. */
  rapido(p: Estatua, q: Estatua, a: Vector3, alFin: () => void, salta = 0.42): number {
    const de = p.fuera.position.clone(), b = q.fuera.position.clone(), u = vec(b.x - de.x, 0, b.z - de.z).normalize(), m = this.c.materia(q.v), d = this.derrumbe(m, p, q, () => p.fuera.position.y), golpe = 400;
    let ts: Trozo[] = [], barre: ((s: number) => void) | null = null;
    this.tonoPolvo = m.polvo;
    return this.corre({
      fin: 1150,
      va: (s, ds) => {
        const k = tramo(s, 0, 520), x = suave(k);
        p.fuera.position.set(mezcla(de.x, a.x, x), de.y * (1 - x) + Math.sin(k * Math.PI) * salta, mezcla(de.z, a.z, x));
        d.pasa(ds);
        barre?.(s);
      },
      hechos: [
        [golpe, () => {
          ts = this.rompe(q);
          this.tiembla = 0.6;
          batallaSonido.choque(m.clase, 0.7);
          batallaSonido.rompe(m.clase, 0.6);
          for (const t of ts) d.cuerpo([t], { v: u.clone().multiplyScalar(1 + Math.random() * 1.6).add(vec(az(1), 0.6 + Math.random() * 1.5, az(1))), w: vec(az(8), az(8), az(8)) });
          ts.push(...this.gravilla(d, q, vec(b.x, q.alto * 0.4, b.z), 8, u.clone().multiplyScalar(1.6), 1.4));
          this.polvo.echa(vec(b.x, 0.25, b.z), { cuantas: 12, color: m.polvo, radio: 0.28, fuerza: 0.9, sube: 0.6, tam: 0.5, ms: 850 });
          barre = this.barre(d, ts, 720, 1140);
        }],
      ],
      resumen: [golpe, () => (batallaSonido.choque(m.clase, 0.7), batallaSonido.rompe(m.clase, 0.6))],
      cierra: () => {
        ts.forEach((t) => this.saca(t.o));
        q.fuera.visible = false;
        this.enSuSitio(p, a);
      },
    }, alFin);
  }
  /** Hacia dónde baja el corte del alfil en esa estatua: por ahí se va la parte de arriba. */
  private bajada = (q: Estatua) => BAJADA.clone().applyQuaternion((q.dentro.children[0] ?? q.dentro).getWorldQuaternion(new Quaternion())).setY(0).normalize();
  /**
   * Desde dónde da el golpe: frente a la estatua. El alfil, a su lado, en la esquina entre cuatro casillas (por donde no cae nada). Y el
   * caballo, que no viene en línea recta, para la coz busca un sitio despejado, lo más cerca posible de por donde llega.
   */
  lugar(p: Estatua, q: Estatua, otro = false): Vector3 {
    const b = q.fuera.position.clone().setY(0), u = b.clone().sub(p.fuera.position).setY(0).normalize(), lado = vec(-u.z, 0, u.x);
    if (Math.abs(p.v) === 2 && otro) {
      const viene = Math.atan2(-u.x, -u.z), estan = this.c.estatuas().filter((o) => o !== p && o !== q && o.fuera.visible).map((o) => this.c.en(o.sq));
      let mejor = b.clone().addScaledVector(u, -COZ), poco = Infinity;
      for (let i = -12; i < 12; i++) {
        const g = viene + (i * Math.PI) / 12, x = vec(b.x + Math.sin(g) * COZ, 0, b.z + Math.cos(g) * COZ), libre = Math.min(2, ...estan.map((c) => Math.hypot(c.x - x.x, c.z - x.z)));
        const mal = Math.abs(i) * 0.13 + 1.2 * Math.max(0, 1 - libre) + (libre < RADIO * 2 ? 9 : 0) + (Math.max(Math.abs(x.x), Math.abs(x.z)) < 4.3 ? 0 : 9);
        if (mal < poco) (poco = mal), (mejor = x);
      }
      return mejor;
    }
    if (Math.abs(p.v) !== 3) return b.addScaledVector(u, -TOCAN);
    if (lado.dot(this.bajada(q)) > 0) lado.negate();
    const e = b.clone().addScaledVector(lado, 0.7);
    return Math.max(Math.abs(e.x), Math.abs(e.z)) < 4.25 ? e : b.addScaledVector(lado, 0.52).addScaledVector(u, -0.52);
  }
  /** El duelo entero: `p` ataca a `q` y termina en `a`. `otro`: con su segundo ataque. Devuelve cuánto tarda. */
  duelo(p: Estatua, q: Estatua, a: Vector3, alFin: () => void, otro = false): number {
    const de = p.fuera.position.clone().setY(0), y0 = p.fuera.position.y, b = q.fuera.position.clone().setY(0), u = b.clone().sub(de).normalize(), m = this.c.materia(q.v), mio = this.c.materia(p.v), tipo = Math.abs(p.v);
    // lo que tarda en llegar crece con la distancia, pero no tanto: desde la otra punta viene más rápido
    const L = Math.min(5, de.distanceTo(b));
    const toca = b.clone().addScaledVector(u, -TOCAN), giro = this.giroHacia(p, u), H = q.alto, antes = new Map<Trozo, Vector3>();
    let alto = 0, ts: Trozo[] = [], barre: ((s: number) => void) | null = null, susto: Porte = {}, ahora = 0, rota = false;
    const d = this.derrumbe(m, p, q, () => alto), eje = vec().crossVectors(ARRIBA, u), rajas: { o: Mesh; en: number; f: number }[] = [];
    this.tonoPolvo = m.polvo;
    this.pelean = [p, q];
    const pone = (x: Vector3, o: Porte = {}) => {
      alto = o.y ?? 0;
      // al pasar, aparta los escombros
      if (p.fuera.position.distanceToSquared(x) > 1e-6) d.despierta(x.x, x.z, RADIO + 0.3);
      this.posa(p, x.x, x.z, { rumbo: u, ...o });
    };
    const poneQ = (o: Porte, dx = 0, dz = 0) => {
      if (rota) return;
      susto = { rumbo: u, ...o };
      this.posa(q, b.x + dx, b.z + dz, susto);
    };
    const quiebra = () => {
      if (!rota) {
        rota = true;
        this.posa(q, b.x, b.z, susto);
        ts.push(...this.rompe(q));
      }
      return ts;
    };
    const nube = (y: number, f = 1) => this.polvo.echa(vec(b.x, y, b.z), { cuantas: Math.round(22 * f), color: m.polvo, radio: 0.3, fuerza: 1.5 * f, sube: 0.9, tam: 0.7, ms: 1500 });
    const anillo = (f = 1, en = b) => this.polvo.echa(vec(en.x, 0.05, en.z), { cuantas: 26, color: m.polvo, radio: 0.34, fuerza: 2.7 * f, sube: 0.12, tam: 0.54, ms: 1000, anillo: true, denso: 0.42 });
    const brillo = (en: Vector3, n = 14) => m.clase !== "madera" && chispas(this.e, this.c.mancha, en, { cuantas: m.clase === "piedra" ? Math.round(n * 0.7) : n, color: m.clase === "vidrio" ? "#eaf6ff" : "#ffd08a", fuerza: 1.5, tam: 0.16, ms: 620 });
    /** Todo lo que queda junto se suelta ya: nada se queda a medias. */
    const suelta = () => d.cuerpos.filter((c) => c.partes.length > 1).forEach((c) => d.parte(c));
    const grava = (en: Vector3, n: number, v = vec(), abre = 1.6) => void ts.push(...this.gravilla(d, q, en, n, v, abre));
    /** Todo sale disparado desde el centro: `f`, hacia los lados; `sube`, hacia arriba. */
    const revienta = (f = 1, sube = 1, va = vec()) => {
      for (const t of quiebra().filter((t) => !t.chico)) {
        const r = vec(t.o.position.x - b.x, 0, t.o.position.z - b.z);
        if (r.lengthSq() < 1e-4) r.set(az(1), 0, az(1));
        r.normalize();
        d.cuerpo([t], { v: r.clone().multiplyScalar(f * (1.5 + Math.random() * 1.9)).add(vec(0, sube * (0.5 + Math.random() * 2), 0)).add(va), w: vec(r.z, 0, -r.x).multiplyScalar(5 + Math.random() * 7) });
      }
    };
    /** Lo que recibe el golpe salta ahí mismo (`parte` de los pedazos); el resto queda en un solo cuerpo, que sale entero. */
    const arranca = (en: Vector3, cuanto: number, v: Vector3, w: Vector3, dura: number): Cuerpo => {
      const orden = quiebra().filter((t) => !t.chico).sort((x, y) => x.o.position.distanceTo(en) - y.o.position.distanceTo(en)), cerca = orden.slice(0, Math.round(orden.length * cuanto));
      for (const t of cerca) d.cuerpo([t], { v: u.clone().multiplyScalar(1.6 + Math.random() * 2.6).add(vec(az(1.9), 0.9 + Math.random() * 2.2, az(1.9))), w: vec(az(11), az(11), az(11)) });
      return d.cuerpo(orden.slice(cerca.length), { v, w, dura });
    };
    /** Un pedazo sale disparado hacia quien mira y pasa rozando la cámara. */
    const alojo = () => {
      const cs = d.cuerpos.filter((c) => c.partes.length === 1 && !c.partes[0].t.chico && c.r > 0.07).sort((x, y) => x.r - y.r), c = cs[Math.floor(Math.random() * Math.min(4, cs.length))], cam = this.e.camara, T = 0.6;
      if (!c) return;
      const a = vec(Math.random() < 0.5 ? -0.9 : 0.9, -0.35, 0).applyQuaternion(cam.quaternion).add(cam.position);
      c.v.copy(a.sub(c.p).divideScalar(T)).add(vec(0, 4.25 * T, 0));
      c.w.set(az(15), az(15), az(15));
    };
    const raja = (f = 1, en = b) => {
      const o = new Mesh(this.losa, this.raja);
      o.position.set(en.x, 0.013, en.z);
      o.rotation.y = Math.random() * PI2;
      this.suma(o);
      rajas.push({ o, en: ahora, f: f * 1.7 });
    };
    const termina = (fin: number): Pick<Acto, "fin" | "cierra"> => ({
      fin,
      cierra: () => {
        ts.forEach((t) => this.saca(t.o));
        rajas.forEach((r) => this.saca(r.o));
        ts = [];
        q.fuera.visible = false;
        this.enSuSitio(p, a);
      },
    });
    // los escombros se deshacen mientras la que ganó se luce
    const limpia = (fin: number): [number, () => void] => [fin - 640, () => (barre = this.barre(d, ts, fin - 640, fin - 40))];
    // ante el alfil no voltea: el tajo ya tiene su rumbo
    const miraQ = tipo === 3 ? 0 : this.giroHacia(q, u.clone().negate());
    const hace = otro ? REMATES[tipo] : [this.embiste, this.embiste, this.aplasta, this.corta, this.arremete, this.tuerce, this.golpea][tipo].bind(this);
    const acto = hace({
      p, q, a, de, b, L, u, eje, toca, giro, miraQ, H, d, m, mio, y0, pone, poneQ, quiebra, nube, anillo, brillo, suelta, grava, revienta, arranca, alojo, raja, termina, limpia, antes,
      agrieta: (k) => this.agrieta(ts.filter((t) => !t.chico), b, k, antes),
      sacude: (f, en = b) => this.sacude(f, en),
      echa: (en, o) => this.polvo.echa(en, o),
      viento: (ms) => this.viento(b, ms),
      filo: () => this.filo(b),
      lugar: () => this.lugar(p, q, otro),
      encara: (v) => this.giroHacia(p, v),
      resto: (s: number) => barre?.(s),
    });
    // la que va a caer se da cuenta: un sobresalto, voltea a ver quién viene y se pone a temblar
    const golpe = acto.golpes?.[0] ?? 0;
    const teme = (s: number) => {
      if (s >= golpe || rota) return;
      const k = tramo(s, 260, golpe), brinco = tramo(s, 130, 300), j = s > 290 ? 0.004 + 0.016 * k : 0, t = this.real;
      poneQ({ y: 0.1 * 4 * brinco * (1 - brinco), yaw: miraQ * suave(tramo(s, 140, 380)), incl: tipo === 3 ? 0 : 0.13 * suave(k), sy: 1 + 0.07 * Math.sin(brinco * Math.PI) - 0.06 * k }, j * Math.sin(t * 0.115), j * Math.cos(t * 0.149));
    };
    // y la que ganó se luce en su casilla
    const G = GESTOS[tipo], g0 = acto.gesto ?? Infinity, cam = this.e.camara.position, hocico = this.c.frente() + NARIZ + (p.dentro.children[0]?.rotation.y ?? 0);
    const rumbo = tipo === 2 ? vec(Math.sin(hocico), 0, Math.cos(hocico)) : u;
    return this.corre({
      ...acto,
      va: (s, ds) => {
        ahora = s;
        teme(s);
        acto.va(s, ds);
        if (s >= g0) pone(a, { rumbo: tipo === 3 ? vec(cam.x - a.x, 0, cam.z - a.z).normalize() : rumbo, ...G.va(tramo(s, g0, g0 + G.ms)) });
        for (const r of rajas) r.o.scale.setScalar(r.f * mezcla(0.4, 1, sale(tramo(s, r.en, r.en + 90))));
        if (rajas.length) this.raja.opacity = 0.9 * (1 - tramo(s, acto.fin - 820, acto.fin - 120));
      },
      hechos: [
        ...acto.hechos,
        [290, () => batallaSonido.tirita(Math.max(0, golpe - 300))],
        [200, () => this.asusta(q, u, golpe - 200)],
        ...(g0 < Infinity ? [[g0 + 40, () => this.festeja(p)], ...G.pisa.map(([k, f]): [number, () => void] => [g0 + G.ms * k, () => {
          batallaSonido.asienta(0.7 + f);
          batallaSonido.repica(0.5 + f * 0.5);
          this.sacude(f, a);
          this.polvo.echa(vec(a.x, 0.04, a.z), { cuantas: 12, color: mio.polvo, radio: 0.3, fuerza: 1 + f, sube: 0.1, tam: 0.4, ms: 700, anillo: true, denso: 0.32 });
        }])] as [number, () => void][] : []),
      ],
      resumen: [g0 < Infinity ? g0 : acto.fin * 0.7, () => (batallaSonido.choque(m.clase, 0.7), batallaSonido.rompe(m.clase, 0.6))],
    }, alFin);
  }
  /** Las suyas que están cerca se encogen de miedo antes del golpe. */
  private asusta(q: Estatua, u: Vector3, ms: number) {
    for (const o of this.cercanas(q, 1).slice(0, 4)) this.meneos.push({ o, t0: this.reloj + 90 * Math.random(), ms: Math.max(120, ms), y: 0.001, incl: 0.08, rumbo: u, tiembla: 0.01 });
  }
  /** Las del mismo bando (o del otro, con -1), de la más cercana a la más lejana. */
  private cercanas(p: Estatua, bando: 1 | -1): Estatua[] {
    const c = p.fuera.position, l = (o: Estatua) => o.fuera.position.distanceToSquared(c);
    return this.otras().filter((o) => o.v * p.v * bando > 0).sort((x, y) => l(x) - l(y));
  }
  /** Las suyas brincan de contento, una tras otra. */
  private festeja(p: Estatua) {
    this.cercanas(p, 1).slice(0, 7).forEach((o, i) => [0, 1].forEach((v) => this.meneos.push({ o, t0: this.reloj + i * 52 + v * 245, ms: 215, y: 0.19 - v * 0.06, incl: 0, rumbo: vec(0, 0, 1), suena: i < 4 ? 0.15 : 0 })));
  }
  /** El torbellino dobla a las que están alrededor. */
  private viento(en: Vector3, ms: number) {
    for (const o of this.otras()) {
      const r = o.fuera.position.clone().sub(en).setY(0), lejos = r.length();
      if (lejos < 2.6) this.meneos.push({ o, t0: this.reloj, ms, y: 0.001, incl: 0.2 * (1 - lejos / 3), rumbo: r.normalize(), tiembla: 0.011 });
    }
  }
  /** El rastro de un tajo: un arco de luz que da la vuelta y, por donde pasó, la raya del corte. `s` cuenta desde que pasa. */
  private filo(b: Vector3) {
    const luz = new Mesh(this.arco, this.luz), raya = new Mesh(this.disco, this.luz), plano = new Group().add(luz, raya);
    luz.scale.setScalar(0.74);
    this.suma(plano);
    luz.visible = raya.visible = false;
    return {
      /** `h`: a qué altura. `cae`: hacia dónde baja, y cuántos `grados`. `sentido`: para qué lado gira. */
      va: (s: number, h: number, cae: Vector3, grados: number, sentido = 1) => {
        const g = (grados * Math.PI) / 180, brilla = tramo(s, -30, 200), k = tramo(s, 40, 260);
        plano.position.set(b.x, h, b.z);
        plano.quaternion.setFromUnitVectors(vec(0, 0, 1), cae.clone().multiplyScalar(Math.sin(g)).setY(Math.cos(g)));
        luz.visible = brilla > 0 && brilla < 1;
        raya.visible = k > 0 && k < 1;
        raya.scale.setScalar(mezcla(0.36, 0.22, k));
        luz.rotation.z = mezcla(1.9, -1.9, suave(brilla)) * sentido;
        luz.scale.setScalar(0.78);
        this.luz.opacity = Math.sin(Math.max(brilla < 1 ? brilla : 0, 0) * Math.PI) * 0.95 || (raya.visible ? 0.5 * (1 - k) : 0);
      },
      quita: () => this.saca(plano),
    };
  }

  /** El peón: toma impulso, embiste con la cabeza y la estatua se va de espaldas hasta partirse en el piso. */
  private embiste({ p, a, de, b, L, u, eje, toca, giro, H, d, m, mio, y0, pone, nube, brillo, grava, arranca, sacude, echa, suelta, termina, limpia, resto }: Escenario): Acto {
    const t1 = 460, t2 = t1 + 150 + 45 * L, t3 = t2 + 860, gesto = t3 + 400, fin = gesto + 720, atras = de.clone().addScaledVector(u, -0.2), cerca = toca.clone().addScaledVector(u, 0.08), reposo = toca.clone().addScaledVector(u, -0.07);
    return {
      ...termina(fin),
      golpes: [t2],
      gesto,
      lentas: [[t2 - 25, t2 + 260, 0.3]],
      va: (s, ds) => {
        if (s < t1) {
          const k = suave(tramo(s, 0, t1));
          pone(de.clone().lerp(atras, k), { y: y0 * (1 - tramo(s, 0, 130)), yaw: giro * k, incl: -0.36 * k, sy: 1 - 0.07 * k });
        } else if (s < t2) {
          const k = tramo(s, t1, t2) ** 2.2;
          pone(atras.clone().lerp(cerca, k), { yaw: giro, incl: mezcla(-0.36, 0.52, k), sy: 1 + 0.06 * Math.sin(k * Math.PI) });
        } else if (s < t3) {
          const k = tramo(s, t2 + 60, t2 + 480);
          pone(cerca.clone().lerp(reposo, sale(k)), { yaw: giro, incl: 0.52 * (1 - suave(k)) - 0.08 * Math.sin(tramo(s, t2 + 380, t2 + 720) * Math.PI) });
        } else {
          const k = tramo(s, t3, gesto);
          pone(reposo.clone().lerp(a, suave(k)), { y: Math.abs(Math.sin(k * PI2)) * 0.09 * (1 - k * 0.4), yaw: giro * (1 - suave(k)), incl: 0.07 * Math.sin(k * Math.PI) });
        }
        d.pasa(ds);
        resto(s);
      },
      hechos: [
        [60, () => batallaSonido.arrastra(t1, mio.clase, 0.5)],
        [t1, () => batallaSonido.salta()],
        [t2, () => {
          const en = b.clone().addScaledVector(u, -0.24).setY(Math.min(p.alto, H) * 0.72);
          // se va de espaldas casi entera, sin cabeza que la aguante; al tocar el piso (o a la pieza de atrás) se parte
          arranca(en, 0.2, u.clone().multiplyScalar(1.5 + H * 0.5).add(vec(0, 0.35, 0)), eje.clone().multiplyScalar(7.1 - H * 1.8), 1.6);
          batallaSonido.golpazo(0.6);
          batallaSonido.choque(m.clase, 1.05);
          batallaSonido.grieta(m.clase);
          sacude(1.25);
          brillo(en, 18);
          echa(en, { cuantas: 12, color: m.polvo, radio: 0.12, fuerza: 1.2, sube: 0.4, tam: 0.46, ms: 900 });
          grava(en, 14, u.clone().multiplyScalar(-0.5), 1.8);
        }],
        [t2 + 900, () => suelta()],
        [t2 + 930, () => nube(0.15, 0.5)],
        [t3 + 200, () => batallaSonido.asienta(0.5)],
        [gesto, () => batallaSonido.asienta(0.7)],
        limpia(fin),
      ],
    };
  }
  /** El caballo: se encabrita, salta por encima de todos y cae con todo su peso. */
  private aplasta({ a, de, b, L, u, giro, H, d, m, y0, pone, revienta, nube, anillo, brillo, grava, raja, alojo, sacude, termina, limpia, resto }: Escenario): Acto {
    const t1 = 440, t2 = t1 + 600 + 45 * L, t3 = t2 + 105, gesto = t3 + 620, fin = gesto + 720, sube = 1.95;
    return {
      ...termina(fin),
      golpes: [t2],
      gesto,
      lentas: [[t2 - 110, t2 + 230, 0.28]],
      va: (s, ds) => {
        if (s < t1) {
          const k = suave(tramo(s, 0, t1));
          pone(de, { y: y0 * (1 - tramo(s, 0, 130)), yaw: giro * k, incl: -0.42 * k, sy: 1 - 0.09 * Math.sin(k * Math.PI) });
        } else if (s < t2) {
          const k = tramo(s, t1, t2), y = k < 0.52 ? sube * sale(k / 0.52) : mezcla(sube, H * 0.86, ((k - 0.52) / 0.48) ** 2.5);
          pone(de.clone().lerp(b, 1 - (1 - Math.min(1, k / 0.9)) ** 1.7), { y, yaw: giro, incl: mezcla(-0.56, 0.26, suave(k)), sy: 1 + 0.07 * tramo(k, 0.6, 1) });
        } else {
          const k = tramo(s, t2, t3), aplana = tramo(s, t3, t3 + 300);
          pone(b.clone().lerp(a, k), { y: H * 0.86 * (1 - k * k), yaw: giro * (1 - suave(tramo(s, t3 + 260, gesto))), incl: 0.26 * (1 - k), sy: 1 - 0.17 * Math.sin(aplana * Math.PI) * (1 - aplana) * 1.6 });
        }
        d.pasa(ds);
        resto(s);
      },
      hechos: [
        [90, () => batallaSonido.arrastra(330, m.clase, 0.4)],
        [t1, () => batallaSonido.salta()],
        [t2, () => {
          batallaSonido.choque(m.clase, 1.1);
          revienta(1.3, 1);
          alojo();
          grava(vec(b.x, H * 0.6, b.z), 24, vec(), 3);
          brillo(vec(b.x, H * 0.8, b.z), 26);
          nube(H * 0.5);
          sacude(0.9);
        }],
        [t3, () => {
          batallaSonido.golpazo(1);
          batallaSonido.rompe(m.clase, 1);
          sacude(1.8);
          raja(1.25);
          anillo(1.2);
        }],
        limpia(fin),
      ],
    };
  }
  /** El alfil: pasa a su lado girando y la corta de un tajo. Le da la espalda, un instante de silencio, y la parte de arriba resbala. */
  private corta({ q, a, de, b, L, u, giro, H, d, m, mio, y0, pone, quiebra, brillo, nube, suelta, grava, sacude, filo, lugar, termina, limpia, resto, antes }: Escenario): Acto {
    const t1 = 420, t2 = t1 + 235 + 40 * L, t3 = t2 + 1120, gesto = t3 + 460, fin = gesto + 720, atras = de.clone().addScaledVector(u, -0.12);
    const cae = this.bajada(q), esquina = lugar(), g = (TAJO.grados * Math.PI) / 180, baja = cae.clone().multiplyScalar(Math.cos(g)).setY(-Math.sin(g)), rastro = filo(), fuera = termina(fin);
    // vuelta y media: termina de espaldas, y de ahí a su sitio
    const queda = giro + PI2 * 1.5, sitio = PI2 * Math.round(queda / PI2);
    let arriba: Trozo[] = [], abajo: Trozo[] = [], c: Cuerpo | null = null;
    return {
      fin,
      golpes: [t2],
      gesto,
      lentas: [[t2 - 60, t2 + 200, 0.33]],
      cierra: () => {
        rastro.quita();
        fuera.cierra();
      },
      va: (s, ds) => {
        const vuelta = mezcla(giro, queda, suave(tramo(s, t1, t2 + 260)));
        if (s < t1) {
          const k = suave(tramo(s, 0, t1));
          pone(de.clone().lerp(atras, k), { y: y0 * (1 - tramo(s, 0, 130)), yaw: giro * k, incl: -0.24 * k });
        } else if (s < t3) {
          const k = tramo(s, t1, t2 + 120);
          pone(atras.clone().lerp(esquina, k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2), { yaw: vuelta, incl: 0.34 * Math.sin(k * Math.PI) - 0.24 * (1 - tramo(s, t1, t1 + 90)) });
        } else {
          const k = suave(tramo(s, t3, gesto));
          pone(esquina.clone().lerp(a, k), { yaw: mezcla(queda, sitio, suave(tramo(s, t3 + 60, gesto))), incl: 0.08 * Math.sin(k * Math.PI), rumbo: a.clone().sub(esquina).normalize() });
        }
        rastro.va(s - t2, H * TAJO.alto, cae, TAJO.grados);
        // arriba resbala por el corte, cada vez más rápido, hasta que se suelta
        if (arriba.length && s > t2 + 210 && !c) {
          const k = (s - t2 - 210) / 1000, x = 2.3 * k * k;
          for (const t of arriba) {
            if (!antes.has(t)) antes.set(t, t.o.position.clone());
            t.o.position.copy(antes.get(t)!).addScaledVector(baja, x);
          }
          if (x > 0.33) c = d.cuerpo(arriba, { v: baja.clone().multiplyScalar(4.8 * k), w: vec().crossVectors(ARRIBA, cae).multiplyScalar(2.8), dura: 1.2 });
        }
        d.pasa(ds);
        resto(s);
      },
      hechos: [
        [60, () => batallaSonido.arrastra(t1, mio.clase, 0.45)],
        [t2 - 40, () => {
          const ts = quiebra();
          arriba = ts.filter((t) => t.arriba);
          abajo = ts.filter((t) => !t.arriba);
          batallaSonido.tajo();
        }],
        [t2, () => sacude(0.55)],
        [t2 + 40, () => (brillo(vec(b.x, H * TAJO.alto, b.z), 26), grava(vec(b.x, H * TAJO.alto, b.z), 8, cae.clone().multiplyScalar(0.8), 1.5))],
        [t2 + 230, () => batallaSonido.arrastra(540, m.clase, 0.9)],
        // lo de abajo se queda un momento y después se desmorona
        [t2 + 860, () => {
          batallaSonido.grieta(m.clase);
          for (const t of abajo) d.cuerpo([t], { v: vec(t.o.position.x - b.x, 0, t.o.position.z - b.z).multiplyScalar(4).add(vec(az(0.6), Math.random(), az(0.6))), w: vec(az(4), az(2), az(4)) });
          grava(vec(b.x, H * 0.45, b.z), 14, vec(), 1.5);
          nube(0.3, 0.8);
          sacude(1);
          batallaSonido.golpazo(0.6);
          batallaSonido.rompe(m.clase, 1);
        }],
        [t2 + 1100, () => suelta()],
        [gesto, () => batallaSonido.asienta(0.7)],
        limpia(fin),
      ],
    };
  }
  /** La torre: escarba el piso, retrocede y arremete como un ariete. La estatua sale volando. */
  private arremete({ a, de, b, L, u, eje, toca, giro, H, d, m, mio, y0, pone, nube, brillo, grava, arranca, alojo, raja, sacude, echa, suelta, termina, limpia, resto }: Escenario): Acto {
    const t1 = 640, t2 = t1 + 150 + 50 * L, gesto = t2 + 1060, fin = gesto + 760, atras = de.clone().addScaledVector(u, -0.24), cerca = toca.clone().addScaledVector(u, 0.08);
    let polvo = 0;
    return {
      ...termina(fin),
      golpes: [t2],
      gesto,
      lentas: [[t2 - 30, t2 + 300, 0.28]],
      va: (s, ds) => {
        if (s < t1) {
          // como un toro: dos veces raspa la losa antes de salir
          const k = suave(tramo(s, 40, 300)), raspa = 0.075 * Math.sin(tramo(s, 250, t1) * PI2 * 2);
          pone(de.clone().lerp(atras, k).addScaledVector(u, raspa), { y: y0 * (1 - tramo(s, 0, 130)), yaw: giro * k, incl: -0.1 * k - raspa * 1.5 });
        } else if (s < t2) {
          const k = tramo(s, t1, t2) ** 2.4;
          pone(atras.clone().lerp(cerca, k), { yaw: giro, incl: mezcla(-0.1, 0.22, k) });
        } else {
          const k = tramo(s, t2, t2 + 620);
          pone(cerca.clone().lerp(a, sale(k)), { yaw: giro * (1 - suave(tramo(s, t2 + 480, t2 + 900))), incl: 0.22 * (1 - tramo(s, t2, t2 + 260)) - 0.1 * Math.sin(tramo(s, t2 + 240, t2 + 640) * Math.PI) });
        }
        if (s > 260 && s < t2 && s - polvo > (s < t1 ? 90 : 38)) {
          polvo = s;
          echa((s < t1 ? atras.clone() : atras.clone().lerp(cerca, tramo(s, t1, t2) ** 2.4)).addScaledVector(u, -0.3).setY(0.05), { cuantas: 3, color: mio.polvo, radio: 0.22, fuerza: 0.5, sube: 0.3, tam: 0.46, ms: 800, denso: 0.36 });
        }
        d.pasa(ds);
        resto(s);
      },
      hechos: [
        [250, () => batallaSonido.arrastra(170, mio.clase, 1)],
        [450, () => batallaSonido.arrastra(170, mio.clase, 1.2)],
        [t1, () => batallaSonido.arrastra(t2 - t1 + 60, mio.clase, 1.5)],
        [t2, () => {
          const en = b.clone().addScaledVector(u, -0.28).setY(Math.min(0.55, H * 0.5));
          arranca(en, 0.32, u.clone().multiplyScalar(3.5).add(vec(0, 2.3, 0)), eje.clone().multiplyScalar(4.6).add(vec(0, az(1.5), 0)), 1.4);
          alojo();
          batallaSonido.golpazo(0.9);
          batallaSonido.choque(m.clase, 1.2);
          sacude(1.7);
          raja(0.95, b.clone().addScaledVector(u, -0.3));
          brillo(en, 30);
          echa(en, { cuantas: 18, color: m.polvo, radio: 0.2, fuerza: 1.8, sube: 0.6, tam: 0.56, ms: 1000 });
          grava(en, 22, u.clone().multiplyScalar(1.8), 2.5);
        }],
        [t2 + 1050, () => suelta()],
        [t2 + 480, () => nube(0.2, 0.5)],
        [t2 + 620, () => batallaSonido.asienta(0.9)],
        limpia(fin),
      ],
    };
  }
  /** La dama: se eleva girando y baja sobre la estatua como un torbellino, que la deshace de arriba abajo. */
  private tuerce({ a, de, b, L, H, d, m, mio, y0, pone, quiebra, anillo, nube, brillo, grava, raja, alojo, sacude, viento, echa, termina, limpia, resto }: Escenario): Acto {
    const t1 = 440, t2 = t1 + 360 + 42 * L, t3 = t2 + 720, gesto = t3 + 520, fin = gesto + 720, vueltas = PI2 * 6;
    const quedan = new Set<Trozo>();
    let polvo = 0;
    const suelto = (t: Trozo, k = 1) => {
      quedan.delete(t);
      const f = vec(t.o.position.x - b.x, 0, t.o.position.z - b.z);
      if (f.lengthSq() < 1e-4) f.set(az(1), 0, az(1));
      f.normalize();
      // salen de lado, como del borde de un torno
      d.cuerpo([t], { v: vec(f.z, 0, -f.x).multiplyScalar(3.1 * k).addScaledVector(f, 1.6 * k).add(vec(0, 0.8 + Math.random() * 1.4, 0)), w: vec(az(9), 12, az(9)) });
    };
    return {
      ...termina(fin),
      golpes: [t2, t3],
      gesto,
      lentas: [[t2 - 30, t3 - 60, 0.5]],
      va: (s, ds) => {
        const gira = vueltas * suave(tramo(s, 120, t3 + 420));
        if (s < t1) pone(de, { y: y0 * (1 - tramo(s, 0, 130)) + 0.55 * suave(tramo(s, 90, t1)), yaw: gira, incl: -0.1 * suave(tramo(s, 0, t1)) });
        else if (s < t2) {
          const k = suave(tramo(s, t1, t2));
          pone(de.clone().lerp(b, k), { y: mezcla(0.55, H + 0.1, sale(k)) + 0.35 * Math.sin(k * Math.PI), yaw: gira, incl: 0.2 * Math.sin(k * Math.PI) });
        } else {
          const k = tramo(s, t2, t3), y = (H + 0.1) * (1 - k ** 1.25);
          pone(b.clone().lerp(a, k), { y, yaw: gira, sy: 1 - 0.12 * Math.sin(tramo(s, t3, t3 + 280) * Math.PI) });
          for (const t of [...quedan]) if (t.o.position.y > y - 0.04) suelto(t);
          if (s < t3 && s - polvo > 60) {
            polvo = s;
            echa(vec(b.x, Math.max(0.1, y), b.z), { cuantas: 6, color: m.polvo, radio: 0.42, fuerza: 0.6, sube: 0.2, tam: 0.54, ms: 1100, anillo: true, giro: 7, denso: 0.44 });
            grava(vec(b.x, Math.max(0.1, y), b.z), 3, vec(), 2.7);
          }
        }
        d.pasa(ds);
        resto(s);
      },
      hechos: [
        [120, () => batallaSonido.remolino((t2 - 120) * 1.1)],
        [200, () => echa(vec(de.x, 0.06, de.z), { cuantas: 14, color: mio.polvo, radio: 0.3, fuerza: 0.9, sube: 0.2, tam: 0.44, ms: 900, anillo: true, giro: 5, denso: 0.36 })],
        [t2, () => {
          for (const t of quiebra()) quedan.add(t);
          viento(t3 - t2 + 160);
          batallaSonido.choque(m.clase, 0.9);
          batallaSonido.remolino((t3 - t2) * 1.9);
          sacude(0.7);
          brillo(vec(b.x, H, b.z), 24);
        }],
        [t2 + 240, () => (batallaSonido.rompe(m.clase, 0.8), (this.tiembla = 0.8))],
        [t2 + 360, () => alojo()],
        [t2 + 500, () => (brillo(vec(b.x, H * 0.5, b.z), 20), (this.tiembla = 0.9))],
        [t3, () => {
          for (const t of [...quedan]) suelto(t, 1.3);
          batallaSonido.golpazo(0.85);
          batallaSonido.rompe(m.clase, 0.9);
          sacude(1.5);
          raja(1.15);
          anillo(1.1);
          nube(0.25, 0.7);
        }],
        limpia(fin),
      ],
    };
  }
  /** El rey: llega despacio, se echa atrás y descarga un solo golpe. La estatua aguanta… se agrieta toda… y revienta. */
  private golpea({ a, de, b, L, u, toca, giro, H, d, m, mio, y0, pone, quiebra, revienta, agrieta, nube, anillo, brillo, grava, raja, alojo, sacude, echa, termina, limpia, resto }: Escenario): Acto {
    const t1 = 400 + 120 * L, t2 = t1 + 420, t3 = t2 + 130, t4 = t3 + 760, t5 = t4 + 420, gesto = t5 + 460, fin = gesto + 780, cerca = toca.clone().addScaledVector(u, -0.03);
    let abre = false;
    return {
      ...termina(fin),
      golpes: [t3, t4],
      gesto,
      lentas: [[t3 - 40, t3 + 150, 0.34], [t4 - 10, t4 + 170, 0.42]],
      va: (s, ds) => {
        if (s < t1) {
          const k = tramo(s, 80, t1);
          pone(de.clone().lerp(cerca, suave(k)), { y: y0 * (1 - tramo(s, 0, 130)), yaw: giro * suave(tramo(s, 0, 320)), incl: -0.05 * Math.sin(k * Math.PI) });
        } else if (s < t3) pone(cerca, { yaw: giro, incl: s < t2 ? -0.38 * suave(tramo(s, t1, t2 - 80)) : mezcla(-0.38, 0.42, tramo(s, t2, t3) ** 2.2) });
        else if (s < t5) pone(cerca, { yaw: giro, incl: 0.42 * (1 - suave(tramo(s, t3 + 200, t3 + 640))) });
        else {
          const k = suave(tramo(s, t5, gesto));
          pone(cerca.clone().lerp(a, k), { yaw: giro * (1 - suave(tramo(s, t5 + 160, gesto))), incl: 0.05 * Math.sin(k * Math.PI) });
        }
        if (abre && s < t4) agrieta(0.35 + 1.9 * tramo(s, t3, t4) ** 1.7 + 0.1 * tramo(s, t3, t4) * Math.sin(this.real * 0.09));
        d.pasa(ds);
        resto(s);
      },
      hechos: [
        [80, () => batallaSonido.arrastra(t1 - 80, mio.clase, 0.9)],
        [t2 - 60, () => batallaSonido.salta()],
        [t3, () => {
          const en = b.clone().addScaledVector(u, -0.26).setY(H * 0.74);
          quiebra();
          abre = true;
          batallaSonido.golpazo(0.7);
          batallaSonido.choque(m.clase, 1.15);
          sacude(1.3);
          brillo(en, 22);
          echa(en, { cuantas: 12, color: m.polvo, radio: 0.14, fuerza: 1.1, sube: 0.4, tam: 0.46, ms: 900 });
          grava(en, 9, u.clone().multiplyScalar(-0.5), 1.4);
        }],
        ...[190, 340, 470, 570, 650, 710].map((t, i): [number, () => void] => [t3 + t, () => {
          batallaSonido.grieta(m.clase);
          echa(vec(b.x + az(0.2), H * (0.8 - i * 0.12), b.z + az(0.2)), { cuantas: 3, color: m.polvo, radio: 0.14, fuerza: 0.5, sube: 0.1, tam: 0.28, ms: 600, denso: 0.5 });
        }]),
        [t4, () => {
          abre = false;
          revienta(1.35, 1.1, u.clone().multiplyScalar(0.7));
          alojo();
          grava(vec(b.x, H * 0.5, b.z), 22, vec(), 2.8);
          batallaSonido.golpazo(1);
          batallaSonido.rompe(m.clase, 1);
          sacude(1.7);
          raja(1.15);
          nube(H * 0.4, 1.2);
          anillo(1.1);
        }],
        [gesto, () => batallaSonido.asienta(0.9)],
        limpia(fin),
      ],
    };
  }

  // ---------------------------------------------------------------- el final
  /**
   * El rey cae: tiembla, se va de lado como una estatua y se rompe en el piso. Los pedazos se quedan: así termina la partida.
   * Devuelve los pasos para meterlos en el guion del mate (`desde`: cuándo empieza).
   */
  caida(rey: Estatua, hacia: Vector3): { dura: number; va: (s: number, ds: number) => void; fin: () => void } {
    const m = this.c.materia(rey.v), en = rey.fuera.position.clone(), eje = vec().crossVectors(ARRIBA, hacia), d = this.derrumbe(m, rey, rey, () => 99), antes = new Map<Trozo, Vector3>();
    let ts: Trozo[] = [], t0 = 0, solto = false, rompio = false;
    this.tonoPolvo = m.polvo;
    this.pelean = [rey];
    return {
      dura: 3250,
      va: (s, ds) => {
        if (s < 0) return;
        if (!ts.length) {
          ts = this.rompe(rey);
          batallaSonido.grieta(m.clase);
        }
        if (s < 760) {
          this.agrieta(ts, en, 0.9 * tramo(s, 0, 760) + 0.1 * Math.sin(s * 0.12), antes);
          if (s - t0 > 190) {
            t0 = s;
            batallaSonido.grieta(m.clase);
            this.polvo.echa(vec(en.x + az(0.2), rey.alto * Math.random(), en.z + az(0.2)), { cuantas: 3, color: m.polvo, radio: 0.14, fuerza: 0.3, sube: -0.2, tam: 0.26, ms: 700, denso: 0.5 });
          }
          return;
        }
        if (!solto) {
          solto = true;
          d.cuerpo(ts, { v: hacia.clone().multiplyScalar(0.95), w: eje.clone().multiplyScalar(2.5), dura: 1.5 });
          batallaSonido.arrastra(500, m.clase, 0.8);
        }
        const cae = d.cuerpos.find((c) => c.partes.length > 1);
        if (cae) d.vuelca(cae, eje, ds);
        d.pasa(ds);
        const entero = d.cuerpos.find((c) => c.partes.length > 1);
        if (entero && s > 2200) d.parte(entero);
        if (!rompio && (!entero || s > 2200)) {
          rompio = true;
          const c = en.clone().addScaledVector(hacia, 0.75), o = new Mesh(this.losa, this.raja);
          batallaSonido.golpazo(0.85);
          batallaSonido.caeElRey();
          this.sacude(2.1, c);
          ts.push(...this.gravilla(d, rey, c.clone().setY(0.2), 20, hacia.clone(), 2.2));
          this.polvo.echa(c.clone().setY(0.15), { cuantas: 28, color: m.polvo, radio: 0.5, fuerza: 1.5, sube: 0.8, tam: 0.78, ms: 1700 });
          this.polvo.echa(c.clone().setY(0.05), { cuantas: 26, color: m.polvo, radio: 0.4, fuerza: 2.8, sube: 0.12, tam: 0.54, ms: 1000, anillo: true, denso: 0.42 });
          o.position.set(c.x, 0.013, c.z);
          o.scale.setScalar(2.3);
          this.raja.opacity = 0.9;
          this.suma(o);
          // y las que ganaron festejan, en ola, desde la más cercana
          this.cercanas(rey, -1).forEach((g, i) => [0, 1, 2].forEach((v) => this.meneos.push({ o: g, t0: this.reloj + 360 + i * 45 + v * 250, ms: 225, y: 0.22 - v * 0.04, incl: 0, rumbo: hacia, suena: i < 5 ? 0.14 : 0 })));
        }
      },
      // si se apuró, el rey queda roto igual, con los pedazos donde iban
      fin: () => {
        if (!ts.length) ts = this.rompe(rey);
        if (!solto) d.cuerpo(ts, { v: hacia.clone().multiplyScalar(0.95), w: eje.clone().multiplyScalar(2.5), dura: 1.5 });
        solto = true;
        for (let k = 0; k < 120 && (!d.quieto || !rompio); k++) {
          d.pasa(25);
          const entero = d.cuerpos.find((c) => c.partes.length > 1);
          if (entero && (k > 45 || d.quieto)) d.parte(entero);
          rompio = !entero;
        }
      },
    };
  }
  /** El guion del mate corre con el mismo reloj que los ataques. */
  cuenta(fin: number, va: (s: number, ds: number) => void, hechos: [number, () => void][], cierra: () => void, alFin: () => void): number {
    return this.corre({ fin, va, hechos, cierra }, alFin);
  }

  /** Quita lo que haya quedado en el piso. */
  limpia() {
    for (const o of [...this.sueltos]) this.saca(o);
    this.quieta();
  }
  suelta() {
    this.muerta = true;
    this.limpia();
    this.e.alPaso = null;
    this.polvo.suelta();
    this.cortes.forEach((ps) => ps.forEach((p) => p.geo.dispose()));
    this.tintes.forEach((gs) => gs.forEach((g) => g.dispose()));
    this.piedritas.forEach((g) => g.dispose());
    this.rotos.forEach((m) => m.dispose());
    this.arco.dispose();
    this.disco.dispose();
    this.luz.dispose();
    this.losa.dispose();
    this.raja.map?.dispose();
    this.raja.dispose();
  }
}

/** Cómo se luce cada una, ya en su casilla: su porte mientras dura (`k`, de 0 a 1) y cuándo y con qué fuerza pisa. */
const GESTOS: Record<number, { ms: number; va: (k: number) => Porte; pisa: [cuando: number, fuerza: number][] }> = {
  // el peón, una voltereta; el caballo se encabrita; el alfil, una reverencia a quien mira; la torre, dos pisotones; la dama, una pirueta
  1: { ms: 520, va: (k) => ({ y: 2.3 * k * (1 - k), yaw: PI2 * suave(k), sy: 1 + 0.08 * Math.sin(k * PI2) }), pisa: [[1, 0.55]] },
  2: { ms: 600, va: (k) => ({ incl: -0.5 * Math.sin(Math.min(1, k / 0.72) * Math.PI), sy: 1 - 0.1 * Math.sin(tramo(k, 0.72, 1) * Math.PI) }), pisa: [[0.72, 0.6]] },
  3: { ms: 620, va: (k) => ({ incl: 0.36 * Math.sin(k * Math.PI) ** 0.8 }), pisa: [] },
  4: { ms: 600, va: (k) => ({ y: 0.22 * Math.abs(Math.sin(k * PI2)), sy: 1 + 0.05 * Math.sin(k * PI2 * 2) }), pisa: [[0.5, 0.6], [1, 0.8]] },
  5: { ms: 600, va: (k) => ({ y: 0.14 * Math.sin(k * Math.PI), yaw: PI2 * sale(k), incl: 0.12 * Math.sin(k * Math.PI) }), pisa: [[1, 0.35]] },
  // el rey mira a un lado y al otro, y da un pisotón
  6: { ms: 680, va: (k) => ({ yaw: 0.5 * Math.sin(tramo(k, 0, 0.72) * PI2), y: 0.16 * Math.sin(tramo(k, 0.72, 1) * Math.PI) }), pisa: [[1, 0.7]] },
};

/** Lo que tiene a mano un ataque: quiénes pelean, dónde, y todo lo que puede hacer que pase. */
export type Escenario = {
  p: Estatua; q: Estatua; a: Vector3; de: Vector3; b: Vector3; L: number; u: Vector3; eje: Vector3; toca: Vector3; giro: number; /** Cuánto gira la que recibe para verle la cara. */ miraQ: number; H: number; d: Derrumbe; m: Materia; mio: Materia; y0: number;
  /** Pone a la que ataca; `poneQ`, a la que recibe (mientras esté entera). */
  pone: (x: Vector3, o?: Porte) => void; poneQ: (o: Porte, dx?: number, dz?: number) => void;
  quiebra: () => Trozo[]; agrieta: (k: number) => void; revienta: (f?: number, sube?: number, va?: Vector3) => void; arranca: (en: Vector3, cuanto: number, v: Vector3, w: Vector3, dura: number) => Cuerpo;
  grava: (en: Vector3, n: number, v?: Vector3, abre?: number) => void; alojo: () => void; raja: (f?: number, en?: Vector3) => void; sacude: (f: number, en?: Vector3) => void; viento: (ms: number) => void;
  nube: (y: number, f?: number) => void; anillo: (f?: number, en?: Vector3) => void; brillo: (en: Vector3, n?: number) => void; echa: Polvo["echa"]; suelta: () => void; /** Desde dónde pega. */ lugar: () => Vector3; /** Cuánto tiene que girar la que ataca para mirar hacia ahí. */ encara: (v: Vector3) => number;
  filo: () => { va: (s: number, h: number, cae: Vector3, grados: number, sentido?: number) => void; quita: () => void };
  termina: (fin: number) => Pick<Acto, "fin" | "cierra">; limpia: (fin: number) => [number, () => void]; antes: Map<Trozo, Vector3>; resto: (s: number) => void;
};

/** La losa rajada: las grietas salen del centro, cada vez más finas, con el canto claro (así se ven también en las casillas oscuras). */
function rajadura(): CanvasTexture {
  const L = 256, c = document.createElement("canvas"), az = azarFijo(4211);
  c.width = c.height = L;
  const k = c.getContext("2d")!;
  k.lineCap = k.lineJoin = "round";
  const raya = (px: number, py: number, a: number, largo: number, ancho: number, ramas: number) => {
    const n = Math.max(3, Math.round(largo / 10)), ps: [number, number, number][] = [[px, py, ancho]];
    for (let i = 1; i <= n; i++) {
      a += (az() - 0.5) * 1.05;
      const [x, y] = ps[i - 1];
      ps.push([x + (Math.cos(a) * largo) / n, y + (Math.sin(a) * largo) / n, ancho * (1 - i / (n + 0.4))]);
    }
    for (const [d, color, f] of [[1.3, "rgba(255,244,222,.5)", 0.75], [0, "rgba(12,8,5,.96)", 1]] as const)
      for (let i = 1; i < ps.length; i++) {
        k.strokeStyle = color;
        k.lineWidth = Math.max(0.5, ps[i][2] * f);
        k.beginPath();
        k.moveTo(ps[i - 1][0] + d, ps[i - 1][1] + d);
        k.lineTo(ps[i][0] + d, ps[i][1] + d);
        k.stroke();
      }
    if (ramas) for (let i = 1; i < ps.length - 1; i++) if (az() < 0.38) raya(ps[i][0], ps[i][1], a + (az() < 0.5 ? -1 : 1) * (0.5 + az() * 0.6), largo * (1 - i / n) * 0.55, ps[i][2] * 0.7, ramas - 1);
  };
  const brazos = 9;
  for (let i = 0; i < brazos; i++) {
    const a = ((i + az() * 0.7) / brazos) * PI2;
    raya(L / 2 + Math.cos(a) * 5, L / 2 + Math.sin(a) * 5, a, L * (0.26 + az() * 0.18), 5.4, 2);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
/** Hacia dónde tiene la nariz el caballo, tal como se talló. */
const NARIZ = -Math.PI / 2;

/** Una piedrita de caras planas. */
function piedrita(semilla: number): BufferGeometry {
  const g = new IcosahedronGeometry(1, 0).toNonIndexed(), p = g.getAttribute("position"), azar = azarFijo(semilla), corre = new Map<string, Vector3>();
  for (let i = 0; i < p.count; i++) {
    const llave = [p.getX(i), p.getY(i), p.getZ(i)].map((x) => x.toFixed(3)).join();
    if (!corre.has(llave)) corre.set(llave, vec(azar(), azar(), azar()).multiplyScalar(0.5).addScalar(0.72));
    const c = corre.get(llave)!;
    p.setXYZ(i, p.getX(i) * c.x, p.getY(i) * c.y, p.getZ(i) * c.z);
  }
  g.computeVertexNormals();
  const col = new Float32Array(p.count * 3).map((_, i) => 0.8 + 0.3 * (((i / 9) | 0) % 2));
  g.setAttribute("color", new BufferAttribute(col, 3));
  return reparte(g, 2.4);
}
/** El rastro del tajo: un arco de luz que empieza y termina en punta. */
function arcoDeLuz(): BufferGeometry {
  const n = 40, pos: number[] = [], cara: number[] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, a = (k - 0.5) * 2.9, w = 0.17 * Math.sin(k * Math.PI) ** 0.7 * (0.35 + k * 0.9);
    pos.push(Math.cos(a) * (1 - w), Math.sin(a) * (1 - w), 0, Math.cos(a) * (1 + w * 0.5), Math.sin(a) * (1 + w * 0.5), 0);
    if (i < n) cara.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(cara);
  return g;
}
