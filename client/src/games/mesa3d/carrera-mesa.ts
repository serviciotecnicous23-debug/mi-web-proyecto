/**
 * El ludo y el parchís en 3D: el tablero de mármol en su marco de nogal, las fichas, el dado de marfil y las casas con sus nidos. Las
 * dos mesas cuentan lo que pasa con los mismos eventos (`EvParchis`), y cada una trae su trazado: dónde está cada casilla y cómo se
 * construye. Aquí está puesta la mesa; cómo se ve cada momento (el dado, los pasos, la comida, la llegada) está en `carrera-actos.ts`.
 */
import { CylinderGeometry, ExtrudeGeometry, Group, Mesh, Shape, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Material } from "three";
import { CASA, META, PARCHIS, ULTIMA_PISTA, casillaDe, topaCon, type EvParchis } from "@shared/mesa/parchis";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { D, GEO, anguloCamino, anguloCasilla, centroCasa, lugarDe } from "../templo/mesa/parchis-geo";
import * as actos from "./carrera-actos";
import type { Ev, Peon } from "./carrera-actos";
import { Dado } from "./dados";
import { suave, type Escena, type Orillas } from "./escena";
import { junta, losa, marco, reparte, torno } from "./geometria";
import { MesaRelato, type Acto } from "./relato";

export type VistaCarrera = { colores: number[]; nFichas: number; fichas: number[][]; turno: number; fase: "tirar" | "mover" | "fin"; dado: number | null; ganador: number | null; ev: number; eventos: (EvParchis & { n: number })[] };

export type Trazado = {
  meta: number;
  /** El color del mármol y el de las fichas (más vivo), por color. */
  marmol: string[];
  ficha: string[];
  /** El mismo color hecho luz, para los destellos. */
  vivos: string[];
  /** El tamaño de una ficha sola en su casilla. */
  escala: number;
  /** Grados que hay que girar la vista para que ese color quede abajo a la izquierda. */
  giro: (color: number) => number;
  donde: (color: number, pos: number) => Vector3;
  casa: (color: number, f: number, n: number) => Vector3;
  /** Varias en la misma casilla: cuánto se corre la número `k` de `n`, y su tamaño. */
  juntas: (color: number, pos: number, k: number, n: number) => { x: number; z: number; s: number };
  construye: (mesa: MesaCarrera) => void;
  /** El centro de cada casa y el tamaño de la luz de turno (que no se salga del marco). */
  luz: (color: number) => Vector3;
  luzTam: number;
  /** ¿El dado va en una bandeja al lado del tablero, o en el centro? */
  bandeja: boolean;
  /** En el parchís, comer da 20 para contar y llegar da 10, y dos juntas son una barrera. */
  premios: boolean;
  medio: number;
};

const TIRAR = 999;
const NEGRO = "#1d1713";

export class MesaCarrera extends MesaRelato {
  private peones: Peon[][] = [];
  private v: VistaCarrera | null = null;
  private ev = -1;
  /** Dónde está cada ficha en lo que ya se vio: mientras se cuenta algo, va detrás de la partida. */
  pos: number[][] = [];
  readonly dado: Dado;
  readonly bandeja = new Group();
  private piedra: Mesh;
  private turnoLuz: Mesh | null = null;
  /** Avisa cada cosa cuando se ve (para decirla con palabras y contarla en el marcador). */
  alPasar: (ev: EvParchis & { n: number }) => void = () => {};
  /** Avisa cuando ya se vio todo lo que pasó hasta ese evento. */
  alTerminar: (ev: number) => void = () => {};

  constructor(e: Escena, readonly t: Trazado) {
    super(e);
    this.alturas = { parado: 62, ancho: 48 };
    this.dedoPx = 42;
    this.piedra = this.mesaDePiedra(t.bandeja ? 13.4 : 12.6, -0.62);
    this.sombraBajo(t.medio * 2, t.medio * 2, -0.62);
    t.construye(this);
    this.dado = new Dado(this.m, t.bandeja ? 1.75 : 1.5);
    this.dado.deja(6, new Vector3(0, this.piso, 0), 0.4);
    this.bandeja.add(this.dado.obj);
    this.fijo.add(this.bandeja);
    if (t.bandeja) {
      const piedra = this.m.de("travertino", { tinte: "#d9cdb9", pulido: 0.35 }), nogal = this.m.de("nogal", { tinte: "#b98e6a", pulido: 0.5, barniz: 0.3 });
      this.mete(reparte(marco(7.4, 3.9, [6.5, 3], 0.82, { esquina: 0.7, canto: 0.09, y: 0.2 }), 5), piedra, { sombra: true, en: this.bandeja });
      this.mete(reparte(losa(6.6, 3.1, 0.3, { esquina: 0.1, canto: 0.02, y: this.piso }), 4), nogal, { en: this.bandeja });
    }
    e.sol.target.position.set(0, 0, 1);
    this.acomodaBandeja();
  }
  listas = () => this.m.listas().then(() => this.prepara());
  /** Lo alto del piso donde rueda el dado. */
  get piso() {
    return this.t.bandeja ? -0.18 : 0.02;
  }
  get cara() {
    return this.giro;
  }
  get desdeArriba() {
    return this.cenital;
  }

  // ---------------------------------------------------------------- el tablero
  /** Una ficha torneada y brillante, como las del ludo de siempre. */
  private nueva(color: number): Peon {
    const cuerpo = junta(
      torno([[0, 0], [0.37, 0], [0.395, 0.035], [0.395, 0.085], [0.36, 0.125], [0.27, 0.2], [0.2, 0.34], [0.158, 0.52], [0.15, 0.62], [0.2, 0.665], [0.205, 0.7], [0.14, 0.73], [0, 0.73]], 40),
      new SphereGeometry(0.232, 28, 20).translate(0, 0.9, 0),
    );
    const g = new Group(), pie = this.pie(1.05, 0.012), fig = new Mesh(cuerpo, this.m.liso(this.t.ficha[color], { pulido: 0.8, barniz: 1 }));
    fig.castShadow = fig.receiveShadow = true;
    g.add(pie, fig);
    this.vivas.add(g);
    return { g, fig, pie };
  }
  private acomodaBandeja() {
    const g = (this.giro * Math.PI) / 180;
    if (!this.t.bandeja) return void (this.bandeja.rotation.y = g);
    const amplia = this.parado ? 1 : 1.24;
    this.piedra.scale.set(amplia, 1, amplia);
    const p = this.parado ? new Vector3(0, 0, this.t.medio + 2.35) : new Vector3(this.t.medio + 4.1, 0, 2.2);
    this.bandeja.rotation.y = g + (this.parado ? 0 : Math.PI / 2);
    this.bandeja.position.copy(p.applyAxisAngle(new Vector3(0, 1, 0), g));
    this.bandeja.updateWorldMatrix(true, true);
  }
  protected puntos() {
    const m = this.t.medio, p = [[-m, -m], [m, -m], [-m, m], [m, m]].map(([x, z]) => new Vector3(x, 0, z));
    if (!this.cenital) p.push(new Vector3(-m + 2, 1, -m + 2).applyAxisAngle(new Vector3(0, 1, 0), (this.giro * Math.PI) / 180));
    if (this.t.bandeja) {
      const w = this.parado ? new Vector3(3.6, 0, 1.9) : new Vector3(1.9, 0, 3.6);
      const c = this.parado ? new Vector3(0, 0.2, this.t.medio + 2.35) : new Vector3(this.t.medio + 4.1, 0.2, 2.2);
      const g = (this.giro * Math.PI) / 180;
      p.push(...[-1, 1].map((k) => c.clone().add(w.clone().multiplyScalar(k)).applyAxisAngle(new Vector3(0, 1, 0), g)));
      // en pantalla ancha, un hueco igual del otro lado: ahí va la columna de los que juegan
      if (!this.parado) p.push(new Vector3(-this.t.medio - 4.8, 0, 0).applyAxisAngle(new Vector3(0, 1, 0), g));
    }
    return p;
  }
  encuadra(o: Orillas, ms = 0) {
    this.acomodaBandeja();
    super.encuadra(o, ms);
  }

  // ---------------------------------------------------------------- las fichas
  get nFichas() {
    return this.v!.nFichas;
  }
  color = (a: number) => this.v!.colores[a];
  /** El color de sus fichas, más claro: para las luces y las chispas. */
  vivo = (c: number) => this.t.vivos[c];
  peon = (a: number, f: number) => this.peones[a][f];
  suyas = (a: number) => this.peones[a];
  todas(fn: (p: Peon, a: number, f: number) => void) {
    this.peones.forEach((l, a) => l.forEach((p, f) => fn(p, a, f)));
  }
  get gana() {
    return this.t.premios;
  }
  /** ¿Hay alguna ficha parada en ese punto? */
  hayEn(p: Vector3, pos: number[][]) {
    return pos.some((l, a) => l.some((x) => x !== CASA && this.t.donde(this.color(a), x).distanceToSquared(p) < 0.01));
  }
  /** El número que da gusto: el seis, y en el parchís también el cinco, si queda alguna ficha por sacar. */
  buena = (x: { a: number; v: number }) => x.v === 6 || (this.t.premios && x.v === PARCHIS.sacar && this.pos[x.a].includes(CASA));
  /** La barrera que no deja contar `n` a ese asiento. */
  topa = (a: number, n: number) => (this.t.premios ? topaCon({ fichas: this.pos, colores: this.v!.colores }, a, n) : null);

  /** Dónde va cada ficha, repartiendo la casilla entre las que la comparten. */
  lugares(fichas: number[][]) {
    const t = this.t, casillas = new Map<string, [number, number][]>();
    const clave = (p: Vector3) => `${p.x.toFixed(1)},${p.z.toFixed(1)}`;
    fichas.forEach((l, a) => l.forEach((pos, f) => {
      if (pos === CASA) return;
      const k = clave(t.donde(this.color(a), pos));
      casillas.set(k, [...(casillas.get(k) ?? []), [a, f]]);
    }));
    return (a: number, f: number): { p: Vector3; s: number } => {
      const c = this.color(a), pos = fichas[a][f];
      if (pos === CASA) return { p: t.casa(c, f, this.nFichas), s: t.escala };
      const p = t.donde(c, pos), en = casillas.get(clave(p))!, r = t.juntas(c, pos, en.findIndex(([b, g]) => b === a && g === f), en.length);
      return { p: p.clone().add(new Vector3(r.x, 0, r.z)), s: r.s };
    };
  }
  /** Cada ficha en su sitio y de pie. */
  asienta() {
    const lugar = this.lugares(this.pos);
    this.todas(({ g }, a, f) => {
      const { p, s } = lugar(a, f);
      g.position.copy(p);
      g.scale.setScalar(s);
    });
    this.e.pide();
  }
  /** La luz del turno se muda a la casa de quien sigue. */
  alumbra(a: number | null, ms = 420) {
    if (!this.turnoLuz) {
      this.turnoLuz = this.marcaEn("luz", new Vector3(), this.t.luzTam);
      this.fijo.add(this.turnoLuz);
      ms = 0;
    }
    const o = this.turnoLuz;
    if (a === null) return void ((o.visible = false), this.e.pide());
    const de = o.position.clone(), p = this.t.luz(this.color(a)), b = new Vector3(p.x, p.y + 0.004, p.z), tam = this.t.luzTam;
    o.visible = true;
    this.e.anima(ms, (k) => {
      o.position.lerpVectors(de, b, suave(k));
      const s = tam * (1 - 0.3 * Math.sin(k * Math.PI));
      o.scale.set(s, 1, s);
    });
  }
  /** Un brinco corto de una ficha que no está haciendo otra cosa. */
  private brinquito(p: Peon, espera: number, alto: number, ms = 300) {
    this.e.anima(ms, (k) => actos.posa(p, { y: alto * 4 * k * (1 - k), sy: k >= 1 ? 1 : 1 + 0.1 * Math.sin(k * Math.PI * 2), aire: true }), undefined, espera);
  }
  /** El golpe se siente alrededor: las fichas de cerca brincan, primero las más próximas. */
  salpica(c: Vector3, fuerza: number, menos: Peon[]) {
    this.todas((p) => {
      const d = p.g.position.distanceTo(c);
      if (!menos.includes(p) && d < 4.2) this.brinquito(p, 20 + d * 42, 0.5 * fuerza * (1 - d / 5), 280);
    });
  }
  /** Las compañeras celebran con dos brinquitos. */
  festeja(a: number, menos: Peon, espera = 0) {
    this.peones[a].filter((p) => p !== menos).forEach((p, i) => [0, 1].forEach((k) => this.brinquito(p, espera + i * 90 + k * 300, 0.55 - k * 0.15, 270)));
  }
  fiesta = () => mesaSonido.fiesta();

  // ---------------------------------------------------------------- contar lo que pasó
  /** Los actos que cuentan esos eventos. La comida y la llegada van con el camino que las trajo. */
  private relata(l: VistaCarrera["eventos"]): (() => Acto | null)[] {
    const fila: (() => Acto | null)[] = [];
    l.forEach((x, i) => {
      const y = l[i + 1];
      if (x.t === "dado") fila.push(() => actos.dado(this, x, y?.t === "tres"));
      else if (x.t === "mueve") fila.push(y?.t === "come" ? () => actos.come(this, x, y as Ev<"come">) : y?.t === "meta" ? () => actos.meta(this, x, y as Ev<"meta">) : () => actos.mueve(this, x));
      else if (x.t === "sin" || x.t === "pierde") fila.push(() => actos.noPuede(this, x));
      else if (x.t === "tres") fila.push(() => actos.tres(this, x));
      else if (x.t === "turno") fila.push(() => actos.turno(this, x));
      else if (x.t === "fin") fila.push(() => actos.gano(this, x));
    });
    return fila;
  }
  /** Muestra la mesa. Lo que pasó desde la última vez se ve en orden; `contar`: también lo último, aunque la partida ya esté terminada. */
  pon(v: VistaCarrera, contar = false) {
    this.acaba();
    if (!this.peones.length || this.peones.length !== v.fichas.length || this.peones[0].length !== v.nFichas) {
      this.vivas.clear();
      this.v = v;
      this.peones = v.fichas.map((l, a) => l.map(() => this.nueva(v.colores[a])));
      this.ev = -1;
    }
    const nuevos = contar ? this.loUltimo(v) : this.ev < 0 ? [] : v.eventos.filter((x) => x.n > this.ev);
    const seguidos = contar || (nuevos.length > 0 && nuevos[0].n === this.ev + 1 && nuevos.length <= 14);
    this.v = v;
    this.ev = v.ev;
    if (seguidos && nuevos.length) return this.cuenta(this.relata(nuevos));
    this.pos = v.fichas.map((l) => [...l]);
    this.todas((p) => actos.posa(p));
    this.asienta();
    if (v.dado) this.dado.deja(v.dado, new Vector3(0, this.piso, 0));
    this.alumbra(v.fase === "fin" ? null : v.turno, 0);
    this.alTerminar(v.ev);
  }
  protected yaConto() {
    const v = this.v!;
    // por si acaso: lo que se ve queda igual que la partida
    this.pos = v.fichas.map((l) => [...l]);
    this.todas((p) => actos.posa(p));
    this.asienta();
    this.alumbra(v.fase === "fin" ? null : v.turno, 0);
    this.alTerminar(v.ev);
  }
  /** Deshace lo que pasó desde la última tirada, para verlo otra vez. */
  private loUltimo(v: VistaCarrera) {
    const i = v.eventos.map((x) => x.t).lastIndexOf("dado"), l = v.eventos.slice(Math.max(0, i));
    this.pos = v.fichas.map((x) => [...x]);
    for (const x of [...l].reverse())
      if (x.t === "mueve") this.pos[x.a][x.f] = x.desde;
      else if (x.t === "come") this.pos[x.victima][x.vf] = x.desde;
      else if (x.t === "tres" && x.f !== null) this.pos[x.a][x.f] = x.desde!;
    this.asienta();
    if (l[0]) this.alumbra(l[0].a, 0);
    return l;
  }

  // ---------------------------------------------------------------- lo que se puede tocar
  /** Marca las fichas que se pueden mover (y el dado, si toca tirarlo). */
  marca(a: number | null, fichas: number[], tirar: boolean) {
    this.borraMarcas();
    if (a === null || !this.v || this.viendo) return;
    if (tirar) {
      this.marcaEn("luz", new Vector3(0, this.piso, 0).applyMatrix4(this.bandeja.matrixWorld), 4.2);
      // el dado avisa con un brinquito que le toca
      const d = this.dado.obj, y = d.position.y;
      this.e.anima(460, (k) => (d.position.y = y + 0.42 * Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k * 0.6)));
    }
    fichas.forEach((f, i) => {
      const p = this.peones[a][f];
      this.marcaEn("aro", p.g.position, p.g.scale.x * 1.34, 0.02);
      this.brinquito(p, i * 70, 0.36, 400);
    });
  }
  private quien: { a: number; fichas: number[]; tirar: boolean } = { a: 0, fichas: [], tirar: false };
  /** Lo que se puede tocar ahora. */
  toca(a: number | null, fichas: number[], tirar: boolean) {
    this.quien = { a: a ?? 0, fichas, tirar };
  }
  sirve = (id: number) => this.sitios().includes(id);
  sitios() {
    return this.quien.tirar ? [TIRAR] : this.quien.fichas;
  }
  sitio(id: number) {
    if (id === TIRAR) return this.dado.obj.getWorldPosition(new Vector3());
    const o = this.peones[this.quien.a]?.[id]?.g;
    return o ? o.position.clone().setY(o.position.y + 0.45 * o.scale.x) : new Vector3(99, 0, 99);
  }
  static readonly TIRAR = TIRAR;
}

// ---------------------------------------------------------------- piezas de los dos tableros
const gira = (x: number, z: number, veces: number): [number, number] => {
  for (let k = 0; k < veces; k++) [x, z] = [-z, x];
  return [x, z];
};
const marmolDe = (m: MesaCarrera, tinte: string): Material => m.m.de("marmol", { tinte, pulido: 0.62, relieve: 0.12, barniz: 0.55 });
/** El nido de una ficha en su casa: un aro de bronce y el hueco pulido. */
function nidos(mesa: MesaCarrera, lugares: Vector3[], tinte: string, r: number) {
  mesa.mete(junta(...lugares.map((p) => new TorusGeometry(r, r * 0.13, 10, 40).rotateX(Math.PI / 2).translate(p.x, p.y + 0.015, p.z))), mesa.m.metal("#c79a5a", { pulido: 0.72 }), { sombra: true });
  mesa.mete(junta(...lugares.map((p) => new CylinderGeometry(r * 0.94, r * 0.94, 0.02, 36).translate(p.x, p.y - 0.004, p.z))), mesa.m.liso(tinte, { pulido: 0.5 }));
}
function marcoDeNogal(mesa: MesaCarrera, hueco: number, ancho: number, fondo: Material = mesa.m.liso(NEGRO, { pulido: 0.3 })) {
  const total = hueco + ancho * 2;
  mesa.mete(reparte(marco(total, total, [hueco, hueco], 1.05, { esquina: 0.55, canto: 0.1, y: 0.2 }), 7), mesa.m.de("nogal", { tinte: "#c9a07c", pulido: 0.5, barniz: 0.45 }), { sombra: true });
  mesa.mete(marco(hueco + 0.16, hueco + 0.16, [hueco - 0.12, hueco - 0.12], 0.2, { esquina: 0.02, canto: 0.02, y: 0.1 }), mesa.m.metal("#cfa566", { pulido: 0.7 }));
  mesa.mete(reparte(losa(hueco, hueco, 0.4, { esquina: 0.02, canto: 0.01, y: -0.1 }), 6), fondo);
}

// ---------------------------------------------------------------- el ludo: 15 por 15, cuatro casas y la cruz de caminos
const PISTA: [number, number][] = (() => {
  // el primer cuarto (del color de abajo a la izquierda) y los otros tres, girados
  const cuarto: [number, number][] = [[-1, 6], [-1, 5], [-1, 4], [-1, 3], [-1, 2], [-2, 1], [-3, 1], [-4, 1], [-5, 1], [-6, 1], [-7, 1], [-7, 0], [-7, -1]];
  return [0, 1, 2, 3].flatMap((k) => cuarto.map(([x, z]) => gira(x, z, k)));
})();
const MARMOL_LUDO = ["#d9a326", "#a8322a", "#2c5f9e", "#2f7d49"];
export const TRAZO_LUDO: Trazado = {
  meta: 56,
  marmol: MARMOL_LUDO,
  ficha: ["#eda50a", "#c4201a", "#1f5fbd", "#128241"],
  vivos: ["#ffc53d", "#ff5a48", "#4f9dff", "#45d07a"],
  escala: 1.16,
  giro: (c) => -90 * c,
  donde(c, pos) {
    if (pos <= 50) {
      const [x, z] = PISTA[(13 * c + pos) % 52];
      return new Vector3(x, 0.03, z);
    }
    const [x, z] = gira(0, pos === 56 ? 0.98 : 6 - (pos - 51), c);
    return new Vector3(x, pos === 56 ? 0.05 : 0.03, z);
  },
  casa(c, f, n) {
    const [dx, dz] = n === 2 ? [[-0.95, 0], [0.95, 0]][f] : [[-0.95, -0.95], [0.95, -0.95], [-0.95, 0.95], [0.95, 0.95]][f];
    const [x, z] = gira(-4.5 + dx, 4.5 + dz, c);
    return new Vector3(x, 0.1, z);
  },
  juntas(c, pos, k, n) {
    if (pos === 56) {
      const [x, z] = gira((k - (n - 1) / 2) * 0.5, 0, c);
      return { x, z, s: 0.62 };
    }
    if (n === 1) return { x: 0, z: 0, s: 1.08 };
    if (n === 2) return { x: k ? 0.21 : -0.21, z: k ? -0.16 : 0.16, s: 0.8 };
    return { x: (k % 2 ? 1 : -1) * 0.22, z: (k % 4 < 2 ? 1 : -1) * 0.22, s: n > 4 ? 0.52 : 0.62 };
  },
  luz(c) {
    const [x, z] = gira(-4.5, 4.5, c);
    return new Vector3(x, 0.03, z);
  },
  luzTam: 7.2,
  bandeja: true,
  premios: false,
  medio: 8.25,
  construye(mesa) {
    const clara = mesa.m.de("travertino", { tinte: "#f0e6d6", pulido: 0.5, relieve: 0.25 });
    const sueltas: BufferGeometry[] = [], deColor: BufferGeometry[][] = [[], [], [], []], aros: BufferGeometry[] = [];
    const casilla = (x: number, z: number, n: number) => reparte(losa(0.95, 0.95, 0.16, { esquina: 0.05, canto: 0.02, y: 0.03, fino: 2 }), 3.4, { dx: (n * 0.377) % 1, dy: (n * 0.713) % 1 }).translate(x, 0, z);
    PISTA.forEach(([x, z], i) => {
      const c = Math.floor(i / 13), salida = i % 13 === 0;
      (salida ? deColor[c] : sueltas).push(casilla(x, z, i));
      if (salida || i % 13 === 8) aros.push(new TorusGeometry(0.35, 0.026, 8, 44).rotateX(Math.PI / 2).translate(x, 0.034, z));
    });
    for (let c = 0; c < 4; c++) for (let k = 0; k < 5; k++) deColor[c].push(casilla(...gira(0, 6 - k, c), 60 + c * 5 + k));
    mesa.mete(junta(...sueltas), clara);
    mesa.mete(junta(...aros), mesa.m.metal("#c79a5a", { pulido: 0.75 }));
    for (let c = 0; c < 4; c++) {
      const marmol = marmolDe(mesa, MARMOL_LUDO[c]), [x, z] = gira(-4.5, 4.5, c);
      // el triángulo de la meta
      const s = new Shape();
      ([[-1.42, 1.46], [1.42, 1.46], [0, 0.04]] as const).forEach(([px, pz], i) => {
        const [gx, gz] = gira(px, pz, c);
        if (i) s.lineTo(gx, -gz);
        else s.moveTo(gx, -gz);
      });
      const punta = new ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }).rotateX(-Math.PI / 2).translate(0, -0.09, 0);
      mesa.mete(junta(...deColor[c], reparte(punta, 4), reparte(losa(5.92, 5.92, 0.2, { esquina: 0.12, canto: 0.03, y: 0.03 }), 7, { dx: c * 0.27 }).translate(x, 0, z)), marmol);
      mesa.mete(reparte(losa(4.3, 4.3, 0.12, { esquina: 0.5, canto: 0.04, y: 0.1 }), 5, { dx: c * 0.31 }).translate(x, 0, z), clara, { sombra: true });
      nidos(mesa, [0, 1, 2, 3].map((f) => TRAZO_LUDO.casa(c, f, 4)), MARMOL_LUDO[c], 0.6);
    }
    marcoDeNogal(mesa, 15.1, 0.7);
  },
};

// ---------------------------------------------------------------- el parchís: «el estadio», todo en círculos
const U = 6.35;
const aqui = (p: { x: number; y: number }, y = 0.03) => new Vector3((p.x - 50) / U, y, (p.y - 50) / U);
const RAD = Math.PI / 180;
/** Un pedazo de anillo con su canto. */
function gajo(r0: number, r1: number, a0: number, a1: number, alto: number, y: number): BufferGeometry {
  const s = new Shape(), g = 0.02;
  const [i, o] = [r0 / U + g, r1 / U - g], [p, q] = [a0 * RAD + g / o, a1 * RAD - g / o];
  s.absarc(0, 0, o, -p, -q, true);
  s.absarc(0, 0, i, -q, -p, false);
  return new ExtrudeGeometry(s, { depth: alto - 0.03, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 1, curveSegments: 5 }).rotateX(-Math.PI / 2).translate(0, y - alto + 0.015, 0);
}
const MARMOL_PARCHIS = ["#d9a326", "#2c5f9e", "#a8322a", "#2f7d49"];
export const TRAZO_PARCHIS: Trazado = {
  meta: META,
  marmol: MARMOL_PARCHIS,
  ficha: ["#eda50a", "#1f5fbd", "#c4201a", "#128241"],
  vivos: ["#ffc53d", "#4f9dff", "#ff5a48", "#45d07a"],
  escala: 0.86,
  giro: (c) => 90 * c,
  donde: (c, pos) => aqui(lugarDe(c, pos, 0, 0, 0), pos === META ? 0.12 : 0.03),
  casa: (c, f, n) => aqui(lugarDe(c, CASA, 0, n === 2 ? [0, 3][f] : f), 0.1),
  juntas(c, pos, k, n) {
    if (pos === META) {
      const a = lugarDe(c, META, 0, 0, k), b = lugarDe(c, META, 0, 0, 0);
      return { x: (a.x - b.x) / U, z: (a.y - b.y) / U, s: 0.7 };
    }
    if (n === 1) return { x: 0, z: 0, s: 0.86 };
    const an = (pos <= ULTIMA_PISTA ? anguloCasilla(casillaDe(c, pos)!) : anguloCamino(c, pos - ULTIMA_PISTA)) * RAD, r = (k ? -2.1 : 2.1) / U;
    return { x: Math.cos(an) * r, z: Math.sin(an) * r, s: 0.7 };
  },
  luz: (c) => aqui(centroCasa(c, 0)),
  luzTam: 4.6,
  bandeja: false,
  premios: true,
  medio: 8.55,
  construye(mesa) {
    const clara = mesa.m.de("travertino", { tinte: "#f0e6d6", pulido: 0.5, relieve: 0.25 }), oro = mesa.m.metal("#cfa566", { pulido: 0.72 });
    const sueltas: BufferGeometry[] = [], aros: BufferGeometry[] = [];
    const color: BufferGeometry[][] = [[], [], [], []];
    for (let k = 1; k <= PARCHIS.casillas; k++) {
      const a = anguloCasilla(k), g = reparte(gajo(GEO.ri, GEO.ro, a - D / 2, a + D / 2, 0.16, 0.03), 3.4, { dx: (k * 0.377) % 1 });
      const c = (PARCHIS.salida as readonly number[]).indexOf(k);
      (c >= 0 ? color[c] : sueltas).push(g);
      if ((PARCHIS.seguros as readonly number[]).includes(k)) aros.push(new TorusGeometry(0.25, 0.022, 8, 36).rotateX(Math.PI / 2).translate((Math.cos(a * RAD) * GEO.rm) / U, 0.034, (Math.sin(a * RAD) * GEO.rm) / U));
    }
    mesa.mete(junta(...sueltas), clara);
    mesa.mete(junta(...aros), oro);
    for (let c = 0; c < 4; c++) {
      for (let i = 1; i <= PARCHIS.pasillo; i++) {
        const a = anguloCamino(c, i);
        color[c].push(reparte(gajo(GEO.rl, GEO.ri - 0.35, a - GEO.dl / 2, a + GEO.dl / 2, 0.16, 0.03), 3.4, { dx: i * 0.31 }));
      }
      // la casa: la esquina que queda fuera de la pista
      const s = new Shape(), r = 47.9 / U, m = 48.6 / U, corte = Math.sqrt(r * r - (18.4 / U) ** 2);
      s.moveTo(-m, 18.4 / U);
      s.lineTo(-corte, 18.4 / U);
      s.absarc(0, 0, r, Math.PI - Math.asin(18.4 / U / r), Math.PI / 2 + Math.asin(18.4 / U / r), true);
      s.lineTo(-18.4 / U, m);
      s.lineTo(-m, m);
      s.closePath();
      const casa = new ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 24 }).rotateX(Math.PI / 2).translate(0, 0.07, 0).rotateY((Math.PI / 2) * c);
      mesa.mete(junta(...color[c], reparte(casa, 6, { dx: c * 0.27 })), marmolDe(mesa, MARMOL_PARCHIS[c]), { sombra: true });
      nidos(mesa, [0, 1, 2, 3].map((f) => TRAZO_PARCHIS.casa(c, f, 4)), "#efe4d2", 0.38);
    }
    // el centro: el paño de piedra oscura donde rueda el dado, y la corona de laurel
    mesa.mete(reparte(torno([[0, 0], [GEO.rl / U - 0.12, 0], [GEO.rl / U - 0.08, -0.03], [GEO.rl / U - 0.08, -0.2], [0, -0.2]], 80), 5), mesa.m.de("pizarra", { tinte: "#77716b", pulido: 0.5, relieve: 0.1 })).position.y = 0.02;
    const hojas: BufferGeometry[] = [], R = GEO.corona / U;
    for (let k = 0; k < 34; k++)
      for (const lado of [-1, 1]) {
        const an = (k / 34) * Math.PI * 2;
        hojas.push(new SphereGeometry(1, 10, 8).scale(0.115, 0.035, 0.34).translate(0, 0, 0.24).rotateY(lado * 0.55).translate(R + lado * 0.05, 0.085, 0).rotateY(an));
      }
    mesa.mete(junta(...hojas, new TorusGeometry(R, 0.035, 8, 90).rotateX(Math.PI / 2).translate(0, 0.06, 0)), oro, { sombra: true });
    marcoDeNogal(mesa, 15.7, 0.7, mesa.m.de("nogal", { tinte: "#8a6248", pulido: 0.5, barniz: 0.4 }));
  },
};
