/**
 * Las damas de piedra, vivas (pedido de Luis, 1-ene-2027). Comer es lo grande: la que come toma impulso, pega, y la otra se hace pedazos.
 * Hay cuatro maneras, y cuál toca sale de la posición (los dos teléfonos ven la misma): el aplastón, la embestida (la manda girando como un
 * trompo contra el borde de madera), la sierra (cae de canto y la abre en dos) y el trineo de la dama, que arrolla desde lejos y derrapa.
 * En una cadena cada salto va más rápido. Coronar, la partida ganada, el «Sin salida» y las tablas también se ven aquí.
 */
import { Group, HemisphereLight, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, Vector3, type BufferGeometry } from "three";
import { jugadasDamas, type VistaDamas } from "@shared/mesa/damas";
import { Derrumbe, type Estorbo, type Trozo } from "./derrumbe";
import { chispas } from "./destellos";
import { mezcla, sale, suave, tramo, type Escena, type Mirada } from "./escena";
import { Guion, MesaViva, az, discoTorneado, giro, vec, type Receta } from "./fichas-viva";
import { damasSonido as suena } from "./fichas-sonido";
import { junta, losa, marco, reparte, torno } from "./geometria";
import { puntasDe } from "./pedazos";

const R = 0.42, H = 0.17, CORONA = 0.11;
/** Hasta dónde llegan las casillas y el marco de madera, y a qué altura está cada cosa. */
const CASILLAS = 4.06, MARCO = 4.95, MADERA = 0.13, PISO = -0.55;
export type MarcaDamas = { camino: number[]; destinos: number[]; obligadas: number[]; ultima: number[] };
/** Lo que se dice mientras se ve: cuántas lleva la cadena, o que al otro no le queda salida. */
export type CuentoDamas = { racha: number } | "salida" | null;

type Ficha = { v: number; s: number; g: Group; dentro: Group; pie: Mesh; discos: Mesh[]; corona: Mesh | null };
/** Un salto de la cadena: quién, a quién, de dónde, por dónde y hasta dónde. `r`: qué tan de prisa va. */
type Salto = { g: Guion; t: number; r: number; i: number; f: Ficha; q: Ficha; a: Vector3; b: Vector3; c: Vector3; y0: number; u: Vector3; d: Derrumbe; mira: (ps: Vector3[] | (() => Vector3[]), ms?: number) => void };
type Meneo = { f: Ficha; t0: number; ms: number; y: number; incl: number; rumbo: Vector3; suena: number };

const alta = (f: Ficha) => (Math.abs(f.v) === 2 ? H * 2 : H);
/** El eje para inclinarse hacia `u`. */
const ejeDe = (u: Vector3) => vec(u.z, 0, -u.x);
const aux = vec();

export class MesaDamas extends MesaViva {
  private fichas = new Map<number, Ficha>();
  private n = -1;
  // (con su color en cada punto, como sus pedazos: así el golpe no estrena dibujo)
  private disco = junta(discoTorneado(H / R).scale(R, R, R));
  private corona = junta(
    torno([[0.2, 0], [0.27, 0], [0.31, 0.12], [0.27, 0.12], [0.235, 0.03], [0.2, 0.03]], 40),
    ...Array.from({ length: 9 }, (_, i) => new SphereGeometry(0.036, 12, 10).translate(Math.cos((i / 9) * Math.PI * 2) * 0.29, 0.14, Math.sin((i / 9) * Math.PI * 2) * 0.29)),
  );
  private clara = this.m.de("marmol", { tinte: "#f2e6d2", pulido: 0.68, relieve: 0.08, barniz: 0.7, sombras: true });
  private oscura = this.m.liso("#2b2019", { pulido: 0.66, barniz: 0.85, sombras: true });
  private oro = this.m.metal("#d8ab5c", { pulido: 0.78 });
  private recetas: [Receta, Receta] = [
    { n: 10, adentro: [0.98, 0.84, 0.66], roto: this.adentro(this.clara), semilla: 713 },
    { n: 10, adentro: [7.6, 9.4, 10.6], roto: this.adentro(this.oscura), semilla: 1291 },
  ];
  private polvos = ["#eadfcc", "#9c8874"] as const;
  private rojo = new MeshStandardMaterial({ color: "#e5341f", emissive: "#d3160c", emissiveIntensity: 0.95, roughness: 0.4, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  /** Dice lo que se ve (la racha, «Sin salida»), o null cuando ya no hay nada que decir. */
  alDecir: (x: CuentoDamas) => void = () => {};

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 58, ancho: 45 };
    // el tablero le devuelve luz a lo que mira hacia abajo (las fichas dan vueltas y se les ve la panza)
    e.scene.add(new HemisphereLight("#000000", "#d2ad86", 1.7));
    const claras: BufferGeometry[] = [], oscuras: BufferGeometry[] = [];
    for (let s = 0; s < 64; s++) {
      const f = s >> 3, c = s & 7;
      ((f + c) % 2 ? oscuras : claras).push(reparte(losa(0.985, 0.985, 0.2, { esquina: 0.02, canto: 0.016, y: 0, fino: 2 }), 4, { dx: (s * 0.377) % 1, dy: (s * 0.713) % 1 }).translate(c - 3.5, 0, f - 3.5));
    }
    this.mete(junta(...claras), this.m.de("travertino", { tinte: "#f0e4d0", pulido: 0.55, relieve: 0.25 }));
    this.mete(junta(...oscuras), this.m.de("travertino", { tinte: "#8b6a51", pulido: 0.55, relieve: 0.25 }));
    this.mete(reparte(marco(9.9, 9.9, [8.12, 8.12], 0.7, { esquina: 0.32, canto: 0.09, y: MADERA }), 5), this.m.de("nogal", { tinte: "#c9a07c", pulido: 0.5, barniz: 0.45 }), { sombra: true });
    this.mete(marco(8.3, 8.3, [8.04, 8.04], 0.2, { esquina: 0.02, canto: 0.02, y: 0.08 }), this.m.metal("#cfa566", { pulido: 0.7 }));
    this.mete(losa(8.1, 8.1, 0.3, { esquina: 0.02, canto: 0.01, y: -0.1 }), this.m.liso("#1d1713", { pulido: 0.3 }));
    this.mesaRedonda(8, PISO, "#a39787");
    this.sombraBajo(9.9, 9.9, PISO);
    this.prepara([0, 1].flatMap((l) => [0, 1].map((j) => () => this.corta(`${l}${j}`, this.disco, this.receta(l, j)))));
  }
  protected puntos() {
    return [[-MARCO, -MARCO], [MARCO, -MARCO], [-MARCO, MARCO], [MARCO, MARCO]].map(([x, z]) => vec(x, 0, z));
  }
  private juego: number[] = [];
  /** Las casillas que sirven (las mías que se pueden mover y las de llegada). */
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (s: number) => vec((s & 7) - 3.5, 0, (s >> 3) - 3.5);
  protected agarra = (s: number) => this.fichas.get(s)?.g ?? null;

  // ---------------------------------------------------------------- las fichas
  /** La de abajo y la de encima de una dama no se parten igual. */
  private receta = (l: number, j: number): Receta => ({ ...this.recetas[l], semilla: this.recetas[l].semilla + j * 97 });
  private nueva(v: number, s: number): Ficha {
    const g = new Group(), dentro = new Group(), pie = this.pie(1.1), discos: Mesh[] = [];
    const pon = (geo: BufferGeometry, m: Mesh["material"], y: number) => {
      const o = new Mesh(geo, m);
      o.position.y = y;
      o.castShadow = o.receiveShadow = true;
      dentro.add(o);
      return o;
    };
    const mat = v > 0 ? this.clara : this.oscura;
    for (let i = 0; i < Math.abs(v); i++) discos.push(pon(this.disco, mat, i * H));
    const corona = Math.abs(v) === 2 ? pon(this.corona, this.oro, H * 2 - 0.02) : null;
    g.add(pie, dentro);
    g.position.copy(this.sitio(s));
    this.vivas.add(g);
    return { v, s, g, dentro, pie, discos, corona };
  }
  /** Levanta la ficha `y` y la gira `q` alrededor del centro de su pila, sin sacarla de donde está. */
  private alza(f: Ficha, y: number, q?: Quaternion) {
    const h = alta(f) / 2;
    if (q) {
      f.dentro.quaternion.copy(q);
      f.dentro.position.set(0, -h, 0).applyQuaternion(q).add(aux.set(0, y + h, 0));
    } else {
      f.dentro.quaternion.identity();
      f.dentro.position.set(0, y, 0);
    }
    f.pie.visible = y < 1;
    f.pie.scale.setScalar(1.1 * (1 - 0.5 * Math.min(1, Math.max(0, y))));
  }
  private posa(f: Ficha, x: number, z: number, y = 0, q?: Quaternion) {
    f.g.position.set(x, 0, z);
    this.alza(f, y, q);
  }
  /** Cuánto hay que subirla para que, girada así, toque el piso justo con su borde. */
  private canto(f: Ficha, q: Quaternion): number {
    const h = alta(f) / 2, c = Math.min(1, Math.abs(aux.set(0, 1, 0).applyQuaternion(q).y));
    return h * c + R * Math.sqrt(1 - c * c) - h;
  }
  private enSuSitio(f: Ficha) {
    const p = this.sitio(f.s);
    this.posa(f, p.x, p.z);
    f.g.rotation.set(0, 0, 0);
    f.g.visible = true;
  }
  private arma(t: number[]) {
    this.vivas.clear();
    this.fichas.clear();
    this.elegida = null;
    this.meneos = [];
    t.forEach((x, s) => x && this.fichas.set(s, this.nueva(x, s)));
    this.e.pide();
  }

  // ---------------------------------------------------------------- poner la jugada
  /** Pone la posición. Si llega con la jugada que sigue, se ve entera, y `alLlegar` avisa cuando terminó. Devuelve cuánto tarda. */
  pon(v: VistaDamas, n: number): number {
    // la misma posición otra vez (la sala la repite cada tanto): nada que mover
    if (n === this.n && this.fichas.size && v.t.every((x, s) => x === (this.fichas.get(s)?.v ?? 0))) return 0;
    this.termina();
    this.limpia();
    this.impacienta([]);
    const u = v.ultima, f = u && this.fichas.get(u.camino[0]), sigue = !!u && !!f && n === this.n + 1 && u.comidas.every((s) => this.fichas.has(s));
    this.n = n;
    if (!sigue) {
      this.arma(v.t);
      this.alLlegar(n);
      if (v.fin) this.alContar();
      return 0;
    }
    const g = new Guion(), a = f.g.position.clone().setY(0), y0 = f.g.position.y + f.dentro.position.y, hasta = u.camino[u.camino.length - 1];
    // desde dónde salta (si vino con el dedo, desde donde la soltó)
    const camino = [a, ...u.camino.slice(1).map(this.sitio)], comidas = u.comidas.map((s) => this.fichas.get(s)!);
    if (this.elegida === f) this.elegida = null;
    this.fichas.delete(u.camino[0]);
    comidas.forEach((q) => this.fichas.delete(q.s));
    f.s = hasta;
    this.fichas.set(hasta, f);
    f.g.position.y = 0;
    this.alza(f, y0);
    let t = comidas.length ? this.cadena(g, f, comidas, camino, y0, a.distanceTo(this.sitio(u.camino[0])) > 0.3, u.corona) : this.pasea(g, f, a, camino[1], y0);
    if (u.corona) t = this.encaja(g, t, f, v.t[hasta], !comidas.length);
    g.cada((_, ds) => this.menea(ds));
    g.cierres.push(() => {
      this.meneos = [];
      this.limpia();
      comidas.forEach((q) => q.g.removeFromParent());
      if (u.corona) {
        f.g.removeFromParent();
        this.fichas.set(hasta, this.nueva(v.t[hasta], hasta));
      }
      for (const o of this.fichas.values()) if (o !== this.elegida) this.enSuSitio(o);
      this.aleja(500);
    });
    return this.corre(g, () => {
      this.alLlegar(n);
      if (v.fin) this.acaba(v, hasta);
    });
  }
  /** Vuelve a mostrar la última jugada (donde solo se ve el final: la ciudad). */
  otraVez(v: VistaDamas, n: number) {
    const u = v.ultima;
    if (!u) return this.alContar();
    this.termina();
    this.limpia();
    const antes = [...v.t], hasta = u.camino[u.camino.length - 1], va = v.t[hasta];
    antes[hasta] = 0;
    antes[u.camino[0]] = u.corona ? Math.sign(va) : va;
    for (const s of u.comidas) antes[s] = -Math.sign(va);
    this.arma(antes);
    this.n = n - 1;
    this.pon(v, n);
  }

  // ---------------------------------------------------------------- lo que no come
  /** Mover sin comer: se levanta apenas, resbala con su peso y se posa con un «clac». */
  private pasea(g: Guion, f: Ficha, a: Vector3, b: Vector3, y0: number): number {
    const lejos = a.distanceTo(b), u = b.clone().sub(a).setY(0).normalize(), eje = ejeDe(u), corta = lejos < 0.75;
    const t0 = corta ? 0 : y0 > 0.05 ? 50 : 90, ida = corta ? 150 : 205 + 92 * lejos, fin = t0 + ida, alto = corta ? y0 : 0.1;
    let sono = 0;
    if (t0) g.pista(0, t0, (k) => this.alza(f, mezcla(y0, alto, suave(k))));
    g.pista(t0, fin, (k, s) => {
      const q = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, x = mezcla(a.x, b.x, q), z = mezcla(a.z, b.z, q);
      // arranca un poco hacia atrás y al llegar se echa adelante: pesa
      this.posa(f, x, z, alto * (1 - k ** 5), corta ? undefined : giro(eje, -0.11 * Math.sin(Math.min(1, k * 2) * Math.PI) + 0.1 * Math.sin(tramo(k, 0.55, 1) * Math.PI)));
      if (lejos > 2 && s - sono > 70 && k > 0.15 && k < 0.85) {
        sono = s;
        this.polvo.echa(vec(x - u.x * 0.3, 0.05, z - u.z * 0.3), { cuantas: 2, color: "#cdbba2", radio: 0.16, fuerza: 0.25, sube: 0.14, tam: 0.32, ms: 620, denso: 0.26 });
      }
    });
    if (!corta) g.en(t0, () => suena.resbala(ida));
    g.en(fin, () => this.pisa(b, corta ? 0.7 : 0.9));
    g.resumen = [fin, () => suena.posa(0.8)];
    // y se acomoda con un temblorcito
    g.pista(fin, fin + 130, (k) => this.posa(f, b.x, b.z, 0.016 * (1 - k), giro(eje, 0.045 * Math.sin(k * Math.PI * 2.5) * (1 - k))));
    return fin + 130;
  }
  /** Se posa: suena a piedra y levanta una pizca de polvo. */
  private pisa(p: Vector3, f: number) {
    suena.posa(f);
    this.polvo.echa(vec(p.x, 0.03, p.z), { cuantas: Math.round(9 + 9 * f), color: "#d6c6ae", radio: 0.36, fuerza: 0.9 * f, sube: 0.1, tam: 0.3, ms: 640, anillo: true, denso: 0.34 });
  }

  // ---------------------------------------------------------------- comer
  /** Toda la cadena, salto por salto. Devuelve cuándo termina de posarse. */
  private cadena(g: Guion, f: Ficha, comidas: Ficha[], camino: Vector3[], y0: number, conDedo: boolean, corona: boolean): number {
    const son = comidas.length, dama = Math.abs(f.v) === 2, parado = this.parado;
    const d = new Derrumbe({
      rebote: 0.24, roce: 0.5, peso: 11,
      piso: (x, z) => {
        const m = Math.max(Math.abs(x), Math.abs(z));
        return m < CASILLAS ? 0 : m < MARCO ? MADERA : Math.hypot(x, z) < 7.7 ? PISO : -40;
      },
      estorbos: () => {
        const es: Estorbo[] = [];
        for (const o of this.fichas.values()) if (o !== f) es.push({ x: o.g.position.x, z: o.g.position.z, r: R, alto: alta(o) });
        for (const o of comidas) if (o.g.visible && o.dentro.position.y < 0.2) es.push({ x: o.g.position.x, z: o.g.position.z, r: R, alto: alta(o) });
        es.push({ x: f.g.position.x, z: f.g.position.z, r: R, alto: f.dentro.position.y + alta(f), base: f.dentro.position.y, ataca: true });
        return es;
      },
      alChocar: (en, fuerza, r, rompio) => {
        if (rompio) return void suena.rompe(0.5);
        if (r < 0.09 || fuerza < 1.2) return;
        const ya = performance.now();
        if (ya - this.sonoEn < 42) return;
        this.sonoEn = ya;
        suena.cascajo(Math.min(1, fuerza / 5));
      },
    });
    g.cada((_, ds) => d.pasa(ds));
    // la cámara baja, se acerca y acompaña la cadena entera: sigue al salto que va
    const u0 = comidas[0].g.position.clone().sub(camino[0]), lado = -Math.sign(u0.x * u0.z || 1) * 15;
    const mirada: Mirada = { alto: parado ? 42 : 34, giro: this.giro + lado };
    let puntos: Vector3[] | (() => Vector3[]) | null = null, rapido = 190;
    const mira: Salto["mira"] = (ps, ms = 190) => ((puntos = ps), (rapido = ms));
    g.cada((s, ds) => puntos && this.acompana(typeof puntos === "function" ? puntos() : puntos, mirada, (1 - Math.exp(-ds / rapido)) * tramo(s, 0, 160)));

    let t = 0, pego = 0, antes = -1;
    comidas.forEach((q, i) => {
      const a = camino[i], c = camino[i + 1], b = q.g.position.clone().setY(0), u = c.clone().sub(i || !conDedo ? a : b.clone().multiplyScalar(2).sub(c)).setY(0).normalize();
      const p: Salto = { g, t, i, r: Math.max(0.56, 1 - 0.19 * i), f, q, a, b, c, y0: i ? 0 : y0, u, d, mira };
      const lejos = a.distanceTo(b) > 1.9 || b.distanceTo(c) > 1.9;
      // cuál toca sale de la posición. En una cadena no se repite dos veces seguidas, y la embestida solo cierra (hay que seguir a la que vuela)
      let cual = (Math.round(a.x * 3 + a.z * 5 + b.x * 2 + this.fichas.size) + 60) % 3;
      if (cual === antes || (cual === 1 && i < son - 1)) cual = antes === 2 ? 0 : 2;
      antes = !i && conDedo ? 0 : cual;
      const golpea: (p: Salto) => [toca: number, llega: number, rompe?: number] = this.cenital ? (lejos ? this.trineo : this.aplasta) : !i && conDedo ? this.aplasta : lejos ? this.trineo : dama ? [this.aplasta, this.embiste, this.trineo][cual] : [this.aplasta, this.embiste, this.sierra][cual];
      // se asusta: tiembla desde que empieza el salto
      const susto = t, [toca, llega, rompe = toca] = golpea.call(this, p);
      g.pista(susto, toca, (k, s) => {
        if (!q.g.visible) return;
        const x = 0.012 + 0.03 * k;
        q.g.position.set(b.x + x * Math.sin(s * 0.11), 0, b.z + x * Math.cos(s * 0.143));
        q.g.rotation.y = 0.1 * k * Math.sin(s * 0.09);
      });
      if (!i) g.en(t + 30, () => suena.tirita(Math.max(120, toca - t - 60)));
      if (i) g.en(toca, () => (this.alDecir({ racha: i + 1 }), suena.racha(i + 1)));
      pego = Math.max(pego, rompe);
      t = llega;
    });
    const fin = t;
    g.resumen = [fin, () => (suena.golpazo(son - 1, 0.7), suena.rompe(0.6))];
    // la que ganó se acomoda, y si fue una racha las compañeras brincan
    const ul = camino[son], eje = ejeDe(ul.clone().sub(camino[son - 1]).setY(0).normalize());
    g.pista(fin, fin + 150, (k) => this.posa(f, ul.x, ul.z, 0.02 * (1 - k), giro(eje, 0.06 * Math.sin(k * Math.PI * 2.5) * (1 - k))));
    if (son > 1) g.en(fin + 170, () => this.festejan(f));
    // (si se corona, la cámara se queda a verlo)
    g.en(corona ? fin + 120 : Math.max(fin + (son > 1 ? 420 : 250), pego + 470), () => ((puntos = null), corona || this.aleja(760)));
    return fin + (this.cenital ? 60 : 240);
  }
  private sonoEn = 0;

  /** La ficha comida, hecha pedazos en su sitio. La corona cae entera. */
  private quiebra(q: Ficha): Trozo[] {
    const l = q.v > 0 ? 0 : 1, ts = q.discos.flatMap((o, j) => this.rompe(o, `${l}${j}`, this.receta(l, j)));
    if (q.corona) {
      q.corona.updateWorldMatrix(true, false);
      const o = this.suma(new Mesh(this.corona, this.oro));
      q.corona.getWorldPosition(o.position);
      q.corona.getWorldQuaternion(o.quaternion);
      o.castShadow = true;
      const puntas = puntasDe(this.corona.getAttribute("position").array);
      ts.push({ o, puntas, r: 0.3, arriba: true });
    }
    q.g.visible = false;
    return ts;
  }
  /** El golpe: se hace pedazos en `en`, todo brinca y se levanta el polvo. Devuelve los pedazos, para que cada manera los mande por donde toca. */
  private golpe({ g, i, q, d }: Salto, en: Vector3, fuerza: number, t: number): { ts: Trozo[]; grava: (n: number, v: Vector3, abre: number, sube?: number) => void } {
    const ts = this.quiebra(q), l = q.v > 0 ? 0 : 1, color = this.polvos[l];
    this.sacude(fuerza);
    this.ola(en, fuerza, q);
    this.polvo.echa(vec(en.x, en.y + 0.1, en.z), { cuantas: 17, color, radio: 0.3, fuerza: 1.5, sube: 0.95, tam: 0.62, ms: 1150 });
    this.polvo.echa(vec(en.x, en.y + 0.04, en.z), { cuantas: 20, color, radio: 0.36, fuerza: 2.9 * fuerza, sube: 0.12, tam: 0.46, ms: 820, anillo: true, denso: 0.44 });
    chispas(this.e, this.mancha, vec(en.x, en.y + 0.15, en.z), { cuantas: 9 + i * 3, color: "#ffd08a", fuerza: 1.25, tam: 0.13, ms: 560 });
    const todo = [...ts], [de, a] = this.recogida(t);
    let barre: ((s: number) => void) | null = null;
    g.cada((s) => s >= de && (barre ??= this.barre(d, todo, de, a, color))(s));
    return { ts, grava: (n, v, abre, sube) => void todo.push(...this.gravilla(d, this.recetas[l].roto, vec(en.x, en.y + 0.1, en.z), n, v, abre, sube)) };
  }
  /** Entre qué momentos se deshacen los escombros de un golpe. */
  private recogida = (t: number): [number, number] => (this.cenital ? [t + 130, t + 560] : [t + 480, t + 1100]);
  /** El aplastón: salta alto, queda un instante colgada y cae encima. */
  private aplasta(p: Salto): [number, number] {
    const { g, t, r, i, f, q, a, b, c, y0, u, d, mira } = p, rapida = this.cenital, eje = ejeDe(u);
    const t0 = t + (rapida ? 0 : (i ? 60 : 180) * r), arriba = t0 + (rapida ? 130 : 245) * r, cae = arriba + (rapida ? 0 : 80 * r), toca = cae + (rapida ? 85 : 100) * r, alto = (rapida ? 1 : 1.35) - 0.12 * i, hq = alta(q);
    const a0 = a.clone().addScaledVector(u, rapida ? 0 : -0.14);
    g.en(t, () => mira([...this.cerca(b, 1.75), a, c, vec(b.x, alto + 0.35, b.z)]));
    if (t0 > t) g.pista(t, t0, (k) => {
      // se agacha: se echa atrás y levanta el frente
      const q0 = giro(eje, -0.36 * Math.sin((k * Math.PI) / 1.6));
      this.posa(f, mezcla(a.x, a0.x, suave(k)), mezcla(a.z, a0.z, suave(k)), y0 * (1 - tramo(k, 0, 0.5)) + this.canto(f, q0), q0);
    });
    g.en(t0, () => suena.salta(i));
    g.pista(t0, cae, (k, s) => {
      const x = suave(k), y = sale(tramo(s, t0, arriba));
      this.posa(f, mezcla(a0.x, b.x, x), mezcla(a0.z, b.z, x), alto * y + 0.04 * Math.sin(tramo(s, arriba, cae) * Math.PI), giro(eje, -0.55 * (1 - k) * Math.min(1, k * 5) + 0.12 * k));
    });
    g.pista(cae, toca, (k) => this.posa(f, b.x, b.z, mezcla(alto, hq, k * k), giro(eje, 0.12 * (1 - k))));
    if (!rapida && !i) g.lentas.push([arriba - 20, cae - 10, 0.5]);
    g.golpes.push(toca);
    g.alarga(this.recogida(toca)[1]);
    g.en(toca, () => {
      const { ts, grava } = this.golpe(p, b, rapida ? 0.6 : 1 - 0.1 * i, toca);
      suena.golpazo(i, rapida ? 0.7 : 1);
      suena.rompe(rapida ? 0.6 : 1);
      // aplastada: los pedazos salen por el piso, hacia todos lados
      for (const x of ts) {
        const v = vec(x.o.position.x - b.x + az(0.12), 0, x.o.position.z - b.z + az(0.12)).normalize();
        d.cuerpo([x], { v: v.clone().multiplyScalar(1.5 + Math.random() * 1.7).add(vec(0, 0.5 + Math.random() * 1.3, 0)), w: vec(v.z, 0, -v.x).multiplyScalar(4 + Math.random() * 6) });
      }
      grava(8, vec(), 2.1, 1);
    });
    const sale1 = toca + 40 * r, llega = sale1 + (rapida ? 150 : 235) * r;
    g.pista(toca, sale1, (k) => this.posa(f, b.x, b.z, hq * (1 - k)));
    this.rebota(p, sale1, llega, rapida ? 0.35 : 0.62);
    return [toca, llega];
  }
  /** De donde pegó, rebota hasta su casilla. */
  private rebota({ g, f, b, c, u, i }: Salto, de: number, a: number, alto: number) {
    const eje = ejeDe(u);
    g.pista(de, a, (k) => this.posa(f, mezcla(b.x, c.x, k), mezcla(b.z, c.z, k), 4 * alto * k * (1 - k), giro(eje, 0.34 * Math.sin(k * Math.PI * 2) * (1 - k * 0.5))));
    g.en(a, () => {
      this.pisa(c, 1);
      this.sacude(0.3);
      this.ola(c, 0.34 + 0.05 * i);
    });
  }
  /** La embestida: retrocede, arranca rasante y le pega de lado; la otra sale girando como un trompo y se hace pedazos contra el borde de madera. */
  private embiste(p: Salto): [number, number, number] {
    const { g, t, r, i, f, q, a, b, c, y0, u, d, mira } = p, eje = ejeDe(u), a0 = a.clone().addScaledVector(u, -0.34), e = b.clone().addScaledVector(u, -2 * R);
    const t0 = t + (i ? 110 : 210) * r, toca = t0 + 150 * r, llega = toca + 330 * r, cae = this.contraElBorde(b, u), lejos = cae.distanceTo(b), vuela = 190 + 88 * lejos, pega = toca + vuela, w = cae.clone().sub(b).setY(0).normalize();
    g.en(t, () => {
      mira([...this.cerca(b, 1.5), a0, c, cae.clone().setY(0.2), vec((b.x + cae.x) / 2, 1.25, (b.z + cae.z) / 2)], 150);
      suena.resbala(t0 - t, 0.8);
    });
    g.pista(t, t0, (k) => {
      const q0 = giro(eje, -0.3 * Math.sin((k * Math.PI) / 1.5));
      this.posa(f, mezcla(a.x, a0.x, sale(k)), mezcla(a.z, a0.z, sale(k)), y0 * (1 - tramo(k, 0, 0.5)) + this.canto(f, q0), q0);
    });
    g.en(t0, () => {
      suena.embiste(i);
      this.polvo.echa(vec(a0.x - u.x * 0.3, 0.05, a0.z - u.z * 0.3), { cuantas: 9, color: "#cdbba2", radio: 0.16, fuerza: 0.9, sube: 0.45, tam: 0.42, ms: 720 });
    });
    g.pista(t0, toca, (k) => this.posa(f, mezcla(a0.x, e.x, k ** 1.9), mezcla(a0.z, e.z, k ** 1.9), 0.012));
    g.golpes.push(toca);
    g.en(toca, () => {
      suena.golpazo(i, 0.85);
      suena.trompo(vuela);
      mira([c, ...this.cerca(cae, 0.9), vec(cae.x, 1.05, cae.z)], 130);
      this.sacude(0.75);
      this.ola(b, 0.6, q);
      const en = b.clone().addScaledVector(u, -R);
      chispas(this.e, this.mancha, en.setY(0.14), { cuantas: 16, color: "#ffd08a", fuerza: 1.5, tam: 0.14, ms: 520 });
      this.polvo.echa(vec(b.x, 0.08, b.z), { cuantas: 15, color: this.polvos[q.v > 0 ? 0 : 1], radio: 0.3, fuerza: 2, sube: 0.5, tam: 0.48, ms: 820 });
    });
    // la que ganó sigue de largo y frena en su casilla, echada de lado
    g.en(toca + 40, () => suena.derrape(300 * r));
    g.pista(toca, llega, (k) => {
      const x = sale(k), q0 = giro(eje, 0.2 * Math.sin(k * Math.PI) * (1 - k));
      this.posa(f, mezcla(e.x, c.x, x), mezcla(e.z, c.z, x), this.canto(f, q0), q0);
      f.g.rotation.y = Math.PI * 1.5 * x;
    });
    g.en(llega, () => ((f.g.rotation.y = 0), this.pisa(c, 0.7)));
    // y la otra, por el aire, con vueltas de trompo
    const ladea = ejeDe(w), y1 = MADERA;
    g.pista(toca, pega, (k) => {
      const x = mezcla(b.x, cae.x, k), z = mezcla(b.z, cae.z, k), q0 = giro(vec(0, 1, 0), 0.031 * vuela * k).multiply(giro(ladea, 0.34 + 0.3 * k));
      q.g.rotation.y = 0;
      this.posa(q, x, z, mezcla(0.02, y1, k) + (0.72 + 0.13 * lejos) * 4 * k * (1 - k) + 0.1 * Math.min(1, k * 6), q0);
    });
    g.alarga(this.recogida(pega)[1]);
    g.en(pega, () => {
      const en = cae.clone().setY(y1), { ts, grava } = this.golpe(p, en, 0.7, pega);
      suena.madera(1);
      suena.rompe(0.9);
      const al = vec(-w.z, 0, w.x);
      for (const x of ts) {
        // unos vuelven al tablero y otros saltan por encima del marco a la mesa
        const fuera = Math.random() < 0.4 ? 1 : -0.85;
        d.cuerpo([x], { v: w.clone().multiplyScalar(fuera * (0.7 + Math.random() * 1.3)).addScaledVector(al, az(1.5)).add(vec(0, 1.1 + Math.random() * 1.6, 0)), w: vec(az(9), az(9), az(9)) });
      }
      grava(9, w.clone().multiplyScalar(-0.6), 1.8);
    });
    return [toca, llega, pega];
  }
  /** Dónde cae la que salió volando: encima del marco de madera, lo más de lado que se pueda y sin que le quede nadie debajo al bajar. */
  private contraElBorde(b: Vector3, u: Vector3): Vector3 {
    let mejor = vec(Math.sign(b.x || 1) * 4.42, 0, b.z), poco = Infinity;
    const giro0 = Math.atan2(u.x, u.z);
    for (let k = -8; k <= 8; k++) {
      const g = giro0 + (k * Math.PI) / 13, w = vec(Math.sin(g), 0, Math.cos(g));
      const l = Math.min(w.x ? (Math.sign(w.x) * 4.42 - b.x) / w.x : 99, w.z ? (Math.sign(w.z) * 4.42 - b.z) / w.z : 99), p = b.clone().addScaledVector(w, l);
      const bajo = b.clone().addScaledVector(w, l - 0.95), estorba = [...this.fichas.values()].some((o) => o.g.position.distanceTo(bajo) < 0.8);
      const mal = Math.abs(l - 2.2) * 0.8 + Math.abs(Math.abs(k) - 4) * 0.22 + (estorba ? 1.1 : 0) + (Math.max(Math.abs(p.x), Math.abs(p.z)) > 4.5 || Math.min(Math.abs(p.x), Math.abs(p.z)) > 4 ? 3 : 0);
      if (mal < poco) (poco = mal), (mejor = p);
    }
    return mejor;
  }
  /** La sierra: salta dando una vuelta, cae de canto y la abre en dos; sigue rodando como una rueda y se acuesta en su casilla. */
  private sierra(p: Salto): [number, number] {
    const { g, t, r, i, f, q, a, b, c, y0, u, d, mira } = p, t0 = t + (i ? 60 : 180) * r, toca = t0 + 360 * r, llega = toca + 430 * r, alto = 1.5 - 0.14 * i, h = H / 2, lado = ejeDe(u);
    g.en(t, () => mira([...this.cerca(b, 1.75), a, c, vec(b.x, 1.95, b.z)]));
    // toma impulso ladeándose
    g.pista(t, t0, (k) => {
      const q0 = giro(u, -0.38 * Math.sin((k * Math.PI) / 1.6));
      this.posa(f, a.x, a.z, y0 * (1 - tramo(k, 0, 0.5)) + this.canto(f, q0), q0);
    });
    g.en(t0, () => suena.salta(i));
    // en el aire gira sobre su línea hasta quedar de canto; `centro`: a qué altura va su centro
    const deCanto = (x: number, z: number, centro: number, an: number) => this.posa(f, x, z, centro - h, giro(u, an));
    g.pista(t0, toca, (k) => {
      const x = k < 0.72 ? suave(k / 0.72) * 0.93 : 0.93 + 0.07 * tramo(k, 0.72, 1), y = k < 0.62 ? mezcla(h, alto, sale(k / 0.62)) : mezcla(alto, H + R, tramo(k, 0.62, 1) ** 2);
      deCanto(mezcla(a.x, b.x, x), mezcla(a.z, b.z, x), y, Math.PI * 2.5 * sale(tramo(k, 0, 0.8)));
    });
    if (!i) g.lentas.push([t0 + 190 * r, t0 + 235 * r, 0.5]);
    g.golpes.push(toca);
    g.alarga(this.recogida(toca)[1]);
    g.en(toca, () => {
      // el corte de en medio va a lo largo de por donde viene: se abre hacia los dos lados
      q.g.rotation.y = Math.atan2(-lado.z, lado.x);
      const { ts, grava } = this.golpe(p, b, 0.95 - 0.1 * i, toca);
      suena.sierra(i);
      suena.rompe(0.55);
      for (const arriba of [true, false]) {
        const media = ts.filter((x) => x.arriba === arriba), s = arriba ? 1 : -1;
        if (media.length) d.cuerpo(media, { v: lado.clone().multiplyScalar(s * 1.85).addScaledVector(u, 0.25).add(vec(0, 2.3, 0)), w: u.clone().multiplyScalar(-s * 2.7), dura: 0.7 });
      }
      grava(10, u.clone().multiplyScalar(0.5), 1.9);
    });
    // pasa por en medio rodando, y se acuesta al llegar
    g.pista(toca, toca + 45 * r, (k) => deCanto(b.x, b.z, mezcla(H + R, R, k), Math.PI / 2));
    g.en(toca + 50 * r, () => suena.rueda(260 * r));
    g.pista(toca + 45 * r, llega, (k) => {
      const x = 1 - (1 - k) ** 1.7, cae = tramo(k, 0.5, 1) ** 2.2, an = (Math.PI / 2) * (1 - cae), q0 = giro(u, an);
      this.posa(f, mezcla(b.x, c.x, x), mezcla(b.z, c.z, x), this.canto(f, q0), q0);
    });
    g.en(llega, () => {
      suena.acuesta(0.9);
      this.pisa(c, 0.9);
      this.sacude(0.22);
    });
    return [toca, llega];
  }
  /** El trineo de la dama: toma carrera desde lejos, arrolla sin detenerse y frena con un derrape. */
  private trineo(p: Salto): [number, number] {
    const { g, t, r, i, f, q, a, b, c, y0, u, d, mira } = p, rapida = this.cenital, eje = ejeDe(u), e = b.clone().addScaledVector(u, -2 * R), l1 = Math.max(0.3, a.distanceTo(e)), l2 = e.distanceTo(c);
    const a0 = a.clone().addScaledVector(u, rapida ? 0 : -0.26), t0 = t + (rapida ? 40 : (i ? 120 : 230) * r), ida = (rapida ? 130 + 38 * l1 : 190 + 62 * l1) * r, toca = t0 + ida, frena = (rapida ? 170 + 30 * l2 : 300 + 72 * l2) * r, llega = toca + frena;
    const giro1 = (Math.round(a.x + b.z) % 2 ? 1 : -1) * Math.PI;
    // se ve de dónde sale, la cámara se le adelanta a la que van a arrollar y luego la sigue hasta donde frena
    const largo = l1 + l2 > 3.2;
    g.en(t, () => mira([...this.cerca(b, 1.5), a, largo ? b : c, vec(b.x, 1.3, b.z)], 170));
    if (largo) {
      g.en(t0, () => mira(() => [...this.cerca(b, 1.35), ...this.cerca(f.g.position, 0.7), vec(b.x, 1.2, b.z)], 90));
      g.en(toca + 90, () => mira([...this.cerca(b, 0.9), ...this.cerca(c, 0.75)], 210));
    }
    g.pista(t, t0, (k) => {
      const q0 = giro(eje, -0.13 * Math.sin((k * Math.PI) / 1.5));
      this.posa(f, mezcla(a.x, a0.x, sale(k)) + 0.012 * Math.sin(k * 60), mezcla(a.z, a0.z, sale(k)), y0 * (1 - tramo(k, 0, 0.5)) + this.canto(f, q0), q0);
    });
    g.en(t0, () => suena.trineo(ida));
    let polvo = 0;
    const estela = (x: number, z: number, s: number, f2: number) => {
      if (s - polvo < 26) return;
      polvo = s;
      this.polvo.echa(vec(x - u.x * 0.34, 0.05, z - u.z * 0.34), { cuantas: 3, color: "#c9b291", radio: 0.28, fuerza: 0.6 * f2, sube: 0.42 * f2, tam: 0.5, ms: 820, denso: 0.5 });
    };
    g.pista(t0, toca, (k, s) => {
      const x = k ** 1.7;
      this.posa(f, mezcla(a0.x, e.x, x), mezcla(a0.z, e.z, x), 0.012);
      estela(f.g.position.x, f.g.position.z, s, 0.6 + k);
    });
    g.golpes.push(toca);
    g.alarga(this.recogida(toca)[1]);
    g.en(toca, () => {
      const { ts, grava } = this.golpe(p, b, rapida ? 0.6 : 0.95 - 0.08 * i, toca), al = vec(-u.z, 0, u.x);
      suena.golpazo(i, rapida ? 0.7 : 1);
      suena.rompe(rapida ? 0.6 : 0.95);
      suena.derrape(frena);
      // la arrolla: los pedazos saltan hacia adelante y se abren a los lados
      for (const x of ts) {
        const s = Math.sign(al.dot(vec(x.o.position.x - b.x, 0, x.o.position.z - b.z)) + az(0.1)) || 1;
        d.cuerpo([x], { v: u.clone().multiplyScalar(0.9 + Math.random() * 2).addScaledVector(al, s * (0.8 + Math.random() * 1.7)).add(vec(0, 1.5 + Math.random() * 2, 0)), w: vec(az(11), az(11), az(11)) });
      }
      grava(10, u.clone().multiplyScalar(1.7), 1.7);
    });
    g.pista(toca, llega, (k, s) => {
      const x = 1 - (1 - k) ** 2.1, q0 = giro(eje, 0.16 * Math.sin(k * Math.PI) ** 2);
      this.posa(f, mezcla(e.x, c.x, x), mezcla(e.z, c.z, x), this.canto(f, q0), q0);
      f.g.rotation.y = giro1 * suave(Math.min(1, k * 1.15));
      if (k < 0.8) estela(f.g.position.x, f.g.position.z, s, 1.5 * (1 - k));
    });
    g.en(llega, () => ((f.g.rotation.y = 0), this.pisa(c, 0.8)));
    return [toca, llega];
  }
  /** Los puntos que rodean un sitio, para que la cámara lo encuadre. */
  private cerca = (p: Vector3, r: number) => [vec(p.x - r, 0, p.z), vec(p.x + r, 0, p.z), vec(p.x, 0, p.z - r), vec(p.x, 0, p.z + r)];

  // ---------------------------------------------------------------- las que miran
  private meneos: Meneo[] = [];
  private reloj = 0;
  /** El golpe corre por el tablero: las de cerca brincan, y las de más lejos un poco después. */
  private ola(en: Vector3, fuerza: number, menos?: Ficha) {
    for (const f of this.fichas.values()) {
      const r = f.g.position.clone().sub(en).setY(0), lejos = r.length(), k = fuerza * Math.exp(-lejos / 2.3);
      if (k < 0.07 || lejos < 0.3 || f === menos || f === this.elegida) continue;
      this.meneos.push({ f, t0: this.reloj + lejos * 36, ms: 170 + 130 * Math.sqrt(k), y: 0.3 * k, incl: 0.3 * k, rumbo: r.divideScalar(lejos), suena: lejos < 2.2 ? 0.16 + 0.14 * k : 0 });
    }
  }
  /** Las compañeras dan un brinquito: la que está más cerca, primero. */
  private festejan(quien: Ficha) {
    const mias = [...this.fichas.values()].filter((o) => o !== quien && o.v > 0 === quien.v > 0 && o !== this.elegida).sort((x, y) => x.g.position.distanceTo(quien.g.position) - y.g.position.distanceTo(quien.g.position));
    mias.forEach((f, i) => this.meneos.push({ f, t0: this.reloj + 40 + i * 34, ms: 300, y: 0.26, incl: 0, rumbo: vec(0, 0, 1), suena: i < 5 ? 0.3 : 0 }));
  }
  private menea(ds: number) {
    this.reloj += ds;
    if (!this.meneos.length) return;
    const ya = new Map<Ficha, Meneo & { f1: number }>(), quietas = new Set<Ficha>();
    this.meneos = this.meneos.filter((m) => {
      if (!this.fichas.has(m.f.s) || this.fichas.get(m.f.s) !== m.f) return false;
      const k = tramo(this.reloj, m.t0, m.t0 + m.ms);
      if (k <= 0) return true;
      if (k >= 1) {
        if (m.suena) suena.posa(m.suena);
        quietas.add(m.f);
        return false;
      }
      const f1 = 4 * k * (1 - k), otro = ya.get(m.f);
      if (!otro || m.y * f1 > otro.y * otro.f1) ya.set(m.f, { ...m, f1 });
      return true;
    });
    for (const f of quietas) if (!ya.has(f)) this.alza(f, 0);
    for (const [f, m] of ya) this.alza(f, m.y * m.f1, m.incl ? giro(ejeDe(m.rumbo), m.incl * m.f1) : undefined);
  }

  // ---------------------------------------------------------------- coronar
  /** La segunda ficha cae del cielo y se encaja; la corona da sus vueltas y se asienta. Devuelve cuándo termina. */
  private encaja(g: Guion, t: number, f: Ficha, v: number, acerca: boolean): number {
    const p = this.sitio(f.s), l = v > 0 ? 0 : 1, dos = new Mesh(this.disco, l ? this.oscura : this.clara), co = new Mesh(this.corona, this.oro), pega = t + 300, puesta = pega + 560;
    for (const o of [dos, co]) {
      o.visible = false;
      o.castShadow = o.receiveShadow = true;
    }
    g.en(t - (acerca ? 200 : 0), () => this.ve([...this.cerca(p, 1.6), vec(p.x, 1.9, p.z)], { alto: this.parado ? 40 : 32, giro: this.giro + (p.x > 0 ? -12 : 12) }, acerca ? 620 : 380));
    g.en(t, () => {
      this.suma(dos);
      this.suma(co);
      suena.cae();
    });
    g.pista(t, pega, (k) => {
      dos.visible = true;
      dos.position.set(p.x, H + 5.2 * (1 - k * k), p.z);
      dos.rotation.set(0.5 * (1 - k), 0, 0.35 * (1 - k));
    });
    g.golpes.push(pega);
    g.en(pega, () => {
      suena.encaja();
      this.sacude(0.7);
      this.ola(p, 0.75);
      // una onda de polvo dorado
      this.polvo.echa(vec(p.x, 0.05, p.z), { cuantas: 48, color: "#ffc861", radio: 0.44, fuerza: 3.4, sube: 0.12, tam: 0.48, ms: 1050, anillo: true, denso: 0.8 });
      this.polvo.echa(vec(p.x, H, p.z), { cuantas: 16, color: "#ffcf78", radio: 0.34, fuerza: 1, sube: 1.1, tam: 0.42, ms: 950, denso: 0.66 });
    });
    g.en(pega + 120, () => suena.corona());
    g.pista(pega + 110, puesta, (k) => {
      co.visible = true;
      const y = H * 2 - 0.02;
      co.position.set(p.x, y + 1.15 * (1 - sale(k)) + 0.06 * Math.sin(k * Math.PI), p.z);
      // se ladea menos y menos, como una moneda que se asienta
      const la = 0.34 * (1 - k) ** 1.4, an = 15 * sale(k);
      co.quaternion.copy(giro(vec(Math.cos(an), 0, Math.sin(an)), la)).multiply(giro(vec(0, 1, 0), an));
      co.scale.setScalar(Math.min(1, 0.3 + k * 2.2));
    });
    g.en(puesta, () => {
      suena.acorde();
      chispas(this.e, this.mancha, vec(p.x, H * 2 + CORONA, p.z), { cuantas: 30, fuerza: 1.05, tam: 0.19, ms: 900 });
      this.aleja(820);
    });
    g.alarga(puesta + 260);
    return puesta + 260;
  }

  // ---------------------------------------------------------------- cómo terminó
  private acaba(v: VistaDamas, hasta: number) {
    const g = new Guion(), pierde = v.turno, son = [...this.fichas.values()], centro = this.sitio(hasta), quien = this.fichas.get(hasta)!;
    const suyas = son.filter((f) => f.v > 0 === (pierde === 0)), mias = son.filter((f) => !suyas.includes(f)), trancada = suyas.length > 0 && !jugadasDamas(v.t, v.turno).length, tablas = suyas.length > 0 && !trancada;
    const lejos = (f: Ficha) => this.sitio(f.s).distanceTo(centro);
    let t = 280;
    if (tablas) {
      // nadie ganó: todas dan el mismo saludo, del centro hacia afuera
      son.forEach((f) => {
        const t0 = t + Math.hypot(this.sitio(f.s).x, this.sitio(f.s).z) * 70;
        g.pista(t0, t0 + 330, (k) => this.alza(f, 0.24 * Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k * 0.45)));
        g.en(t0 + 330, () => suena.posa(0.2));
      });
      g.alarga(t + 1350);
    } else {
      if (trancada) {
        // le quedan fichas, pero ninguna puede moverse: tiemblan en su sitio, con el aro rojo
        const aros = suyas.map((f) => this.marcaRoja(f));
        g.en(60, () => {
          this.ve([...suyas.flatMap((f) => this.cerca(this.sitio(f.s), 1.5)), vec(0, 0, 0)], { alto: this.parado ? 46 : 36, giro: this.giro }, 700);
          this.alDecir("salida");
          suena.trancada();
          suena.tirita(700);
        });
        g.pista(60, 1950, (k, s) => {
          const x = Math.sin(Math.min(1, k * 4, (1 - k) * 4) * (Math.PI / 2));
          this.rojo.opacity = 0.95 * x;
          suyas.forEach((f) => {
            const p = this.sitio(f.s), m = 0.028 * x * (0.55 + 0.45 * Math.sin(s * 0.011 + f.s));
            this.posa(f, p.x + m * Math.sin(s * 0.1 + f.s), p.z + m * Math.cos(s * 0.127 + f.s * 2), 0, giro(vec(Math.cos(f.s), 0, Math.sin(f.s)), m * 0.9));
          });
        });
        g.en(1950, () => (this.alDecir(null), aros.forEach((o) => this.saca(o))));
        g.cierres.push(() => this.alDecir(null));
        t = 2000;
      }
      // la cámara baja a verlas saltar
      const baja: Mirada = { alto: this.parado ? 40 : 33, giro: this.giro + (centro.x > 0 ? -14 : 14) };
      g.en(trancada ? 1500 : 0, () => this.ve([...son.flatMap((f) => this.cerca(this.sitio(f.s), 0.85)), vec(centro.x, 1.9, centro.z)], baja, 900));
      // las que ganaron celebran en ola, desde la que dio el golpe
      const orden = [...mias].sort((a, b) => lejos(a) - lejos(b));
      let fin = t;
      orden.forEach((f, i) => {
        const t0 = t + lejos(f) * 95, p = this.sitio(f.s), hacia = f === quien ? vec(0, 0, 1) : p.clone().sub(centro).setY(0).normalize(), eje = ejeDe(hacia), alto = f === quien ? 1.05 : 0.72, ms = f === quien ? 520 : 440;
        g.pista(t0, t0 + ms, (k) => this.alza(f, 4 * alto * k * (1 - k), giro(eje, Math.PI * 2 * suave(k))));
        g.en(t0 + ms, () => {
          suena.ola(i, i < 8 ? 1 : 0.5);
          this.polvo.echa(vec(p.x, 0.03, p.z), { cuantas: 6, color: "#ffdf9f", radio: 0.34, fuerza: 0.8, sube: 0.1, tam: 0.3, ms: 560, anillo: true, denso: 0.4 });
        });
        // y otro brinquito, todas juntas
        g.pista(t + 1330, t + 1620, (k) => this.alza(f, 0.9 * k * (1 - k)));
        fin = Math.max(fin, t0 + ms);
      });
      g.en(t, () => {
        suena.racha(4);
        chispas(this.e, this.mancha, centro.clone().setY(0.6), { cuantas: 36, fuerza: 1.3, tam: 0.2, ms: 1100 });
      });
      g.en(t + 1620, () => suena.posa(0.9));
      // las del que perdió se caen: la ola las levanta, dan media vuelta y quedan boca abajo
      suyas.forEach((f, i) => {
        const p = this.sitio(f.s), t0 = t + 190 + lejos(f) * 95, eje = ejeDe(p.clone().sub(centro).setY(0).normalize()), corona = f.corona;
        g.pista(t0, t0 + 400, (k) => {
          const an = Math.PI * suave(Math.min(1, k * 1.1)), q0 = giro(eje, an);
          this.alza(f, Math.max(this.canto(f, q0), 2.1 * k * (1 - k)), q0);
        });
        g.pista(t0 + 400, t0 + 660, (k) => {
          const an = k * 17, q0 = giro(vec(Math.cos(an), 0, Math.sin(an)), 0.16 * (1 - k) ** 1.5).multiply(giro(eje, Math.PI));
          this.alza(f, this.canto(f, q0), q0);
        });
        if (i < 5) g.en(t0 + 400, () => suena.acuesta(0.6));
        if (corona) this.ruedaCorona(g, f, corona, t0);
        g.cierres.push(() => this.alza(f, 0, giro(eje, Math.PI)));
        fin = Math.max(fin, t0 + 660);
      });
      const acaba = Math.max(fin, t + 1620);
      g.en(acaba + 150, () => this.aleja(650));
      g.alarga(acaba + 620);
      g.cierres.push(() => (mias.forEach((f) => this.alza(f, 0)), this.aleja(500)));
    }
    this.corre(g, () => this.alContar());
  }
  private marcaRoja(f: Ficha): Mesh {
    const o = this.suma(new Mesh(this.aro, this.rojo)), p = this.sitio(f.s);
    o.position.set(p.x, 0.012, p.z);
    return o;
  }
  private aro = torno([[0.54, 0], [0.43, 0]], 44);
  /** La corona de una dama que perdió se le cae y queda en la casilla de al lado. */
  private ruedaCorona(g: Guion, f: Ficha, corona: Mesh, t0: number) {
    const p = this.sitio(f.s), x = p.x + (p.x > 0 ? -1 : 1), de = H * 2 - 0.02;
    const pon = (k: number) => {
      if (corona.parent !== this.vivas) this.vivas.add(corona);
      const an = -Math.sign(x - p.x) * Math.PI * 2 * k;
      corona.position.set(mezcla(p.x, x, k), mezcla(de, 0.005, k * k) + 1.9 * k * (1 - k) + 0.3 * Math.abs(Math.sin(an)) * 0.5, p.z);
      corona.rotation.set(0, 0, an);
    };
    g.pista(t0, t0 + 520, pon);
    g.cierres.push(() => pon(1));
  }

  // ---------------------------------------------------------------- las marcas, la elegida y la impaciencia
  marca({ camino, destinos, obligadas, ultima }: MarcaDamas) {
    this.borraMarcas();
    ultima.forEach((s) => this.marcaEn("rastro", this.sitio(s)));
    camino.forEach((s) => this.marcaEn("casilla", this.sitio(s)));
    destinos.forEach((s) => this.marcaEn("punto", this.sitio(s), 1.15));
    obligadas.forEach((s) => this.marcaEn("aro", this.sitio(s), 0.98));
    this.elige(camino.length ? camino[0] : null);
    this.impacienta(obligadas);
  }
  private elegida: Ficha | null = null;
  /** La elegida se alza un poco y queda viva en el aire. */
  private elige(s: number | null) {
    const f = s === null ? null : (this.fichas.get(s) ?? null), antes = this.elegida;
    if (f === antes) return;
    this.elegida = f;
    if (antes && this.fichas.get(antes.s) === antes) {
      const y0 = antes.dentro.position.y;
      this.e.anima(120, (k) => this.elegida !== antes && this.alza(antes, y0 * (1 - k * k)), () => suena.posa(0.4));
    }
    if (!f) return;
    suena.alza();
    if (this.e.quieto) return this.alza(f, 0.2);
    let t = 0;
    // (un rato después se queda quieta en el aire, para no gastar batería)
    this.vive((dt) => {
      if (this.elegida !== f) return false;
      t += dt;
      const k = t < 190 ? sale(t / 190) * 1.12 : 1 + 0.12 * Math.exp(-(t - 190) / 120);
      this.alza(f, 0.21 * k + 0.02 * Math.sin(t * 0.0042), giro(vec(Math.cos(t * 0.0021), 0, Math.sin(t * 0.0021)), 0.055 * Math.min(1, t / 500)));
      return t < 12_000;
    });
  }
  private aviso = 0;
  /** Las que tienen que comer dan un saltito de impaciencia cada tanto, y cada vez más de tarde en tarde. */
  private impacienta(ids: number[]) {
    clearTimeout(this.aviso);
    if (!ids.length || this.e.quieto) return;
    let k = 0;
    const otra = () => {
      this.aviso = window.setTimeout(() => {
        if (!this.ocupada && !document.hidden && !this.elegida) ids.slice(0, 6).forEach((s, i) => this.saltito(s, i));
        otra();
      }, [1500, 3200, 4800, 7000, 10_000][Math.min(k++, 4)]);
    };
    otra();
  }
  private saltito(s: number, i: number) {
    const f = this.fichas.get(s);
    if (!f) return;
    this.e.anima(420, (k) => this.elegida !== f && this.fichas.get(s) === f && this.alza(f, 0.15 * Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k * 0.5), giro(vec(0, 0, 1), 0.07 * Math.sin(k * Math.PI * 4) * (1 - k))), () => i || suena.toquecito(), i * 80);
  }

  suelta() {
    clearTimeout(this.aviso);
    super.suelta();
    this.rojo.dispose();
    [this.disco, this.corona, this.aro].forEach((g) => g.dispose());
  }
}
