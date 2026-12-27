/**
 * El ludo y el parchís en 3D: el tablero de mármol en su marco de nogal, las fichas que saltan casilla por casilla, el dado de
 * marfil y las casas con sus nidos. Las dos mesas cuentan lo que pasa con los mismos eventos (`EvParchis`), y cada una trae
 * su trazado: dónde está cada casilla y cómo se construye.
 */
import { CylinderGeometry, ExtrudeGeometry, Group, Mesh, Shape, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Material } from "three";
import { ANIMA, CASA, META, PARCHIS, ULTIMA_PISTA, casillaDe, msDeMover, pasoMs, type EvParchis } from "@shared/mesa/parchis";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { D, GEO, anguloCamino, anguloCasilla, centroCasa, lugarDe } from "../templo/mesa/parchis-geo";
import { Dado } from "./dados";
import { mezcla, suave, type Escena, type Orillas } from "./escena";
import { junta, losa, marco, reparte, torno } from "./geometria";
import { MesaTablero } from "./tablero3d";

export type VistaCarrera = { colores: number[]; nFichas: number; fichas: number[][]; turno: number; fase: "tirar" | "mover" | "fin"; dado: number | null; ganador: number | null; ev: number; eventos: (EvParchis & { n: number })[] };

export type Trazado = {
  meta: number;
  /** El color del mármol y el de las fichas (más vivo), por color. */
  marmol: string[];
  ficha: string[];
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
  medio: number;
};

const TIRAR = 999;
const NEGRO = "#1d1713";

export class MesaCarrera extends MesaTablero {
  private fichas: Group[][] = [];
  private v: VistaCarrera | null = null;
  private ev = -1;
  private dado: Dado;
  private bandeja = new Group();
  private piedra: Mesh;
  private turnoLuz: Mesh | null = null;
  /** Lo que falta para que termine lo que se está viendo (ms). */
  private falta = 0;
  /** Avisa cada cosa cuando se ve (para decirla con palabras). */
  alPasar: (ev: EvParchis) => void = () => {};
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
    this.dado.deja(6, new Vector3(0, 0, 0), 0.4);
    this.bandeja.add(this.dado.obj);
    this.fijo.add(this.bandeja);
    if (t.bandeja) {
      const piedra = this.m.de("travertino", { tinte: "#d9cdb9", pulido: 0.35 }), nogal = this.m.de("nogal", { tinte: "#b98e6a", pulido: 0.5, barniz: 0.3 });
      this.mete(reparte(marco(7.4, 3.9, [6.5, 3], 0.82, { esquina: 0.7, canto: 0.09, y: 0.2 }), 5), piedra, { sombra: true, en: this.bandeja });
      this.mete(reparte(losa(6.6, 3.1, 0.3, { esquina: 0.1, canto: 0.02, y: -0.18 }), 4), nogal, { en: this.bandeja });
    }
    e.sol.target.position.set(0, 0, 1);
    this.acomodaBandeja();
  }
  listas = () => this.m.listas();

  // ---------------------------------------------------------------- el tablero
  /** Una ficha torneada y brillante, como las del ludo de siempre. */
  private nueva(color: number): Group {
    const g = new Group();
    const cuerpo = junta(
      torno([[0, 0], [0.37, 0], [0.395, 0.035], [0.395, 0.085], [0.36, 0.125], [0.27, 0.2], [0.2, 0.34], [0.158, 0.52], [0.15, 0.62], [0.2, 0.665], [0.205, 0.7], [0.14, 0.73], [0, 0.73]], 40),
      new SphereGeometry(0.232, 28, 20).translate(0, 0.9, 0),
    );
    const o = new Mesh(cuerpo, this.m.liso(this.t.ficha[color], { pulido: 0.8, barniz: 1 }));
    o.castShadow = o.receiveShadow = true;
    g.add(this.pie(1.05, 0.012), o);
    this.vivas.add(g);
    return g;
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
  /** Dónde va cada ficha, repartiendo la casilla entre las que la comparten. */
  private lugares(v: VistaCarrera, fichas: number[][]) {
    const t = this.t, casillas = new Map<string, [number, number][]>();
    const clave = (p: Vector3) => `${p.x.toFixed(1)},${p.z.toFixed(1)}`;
    fichas.forEach((l, a) => l.forEach((pos, f) => {
      if (pos === CASA) return;
      const k = clave(t.donde(v.colores[a], pos));
      casillas.set(k, [...(casillas.get(k) ?? []), [a, f]]);
    }));
    return (a: number, f: number): { p: Vector3; s: number } => {
      const c = v.colores[a], pos = fichas[a][f];
      if (pos === CASA) return { p: t.casa(c, f, v.nFichas), s: t.escala };
      const p = t.donde(c, pos), en = casillas.get(clave(p))!, r = t.juntas(c, pos, en.findIndex(([b, g]) => b === a && g === f), en.length);
      return { p: p.clone().add(new Vector3(r.x, 0, r.z)), s: r.s };
    };
  }
  private asienta(v: VistaCarrera, fichas: number[][], ms = 0) {
    const lugar = this.lugares(v, fichas);
    fichas.forEach((l, a) => l.forEach((_, f) => {
      const o = this.fichas[a][f], { p, s } = lugar(a, f);
      if (ms <= 0) {
        o.position.copy(p);
        o.scale.setScalar(s);
        return;
      }
      const de = o.position.clone(), s0 = o.scale.x;
      if (de.distanceTo(p) < 0.001 && Math.abs(s0 - s) < 0.001) return;
      this.e.anima(ms, (k) => {
        o.position.lerpVectors(de, p, suave(k));
        o.scale.setScalar(mezcla(s0, s, suave(k)));
      });
    }));
    this.e.pide();
  }
  private luzDe(v: VistaCarrera) {
    if (!this.turnoLuz) {
      this.turnoLuz = this.marcaEn("luz", new Vector3(), this.t.luzTam);
      this.fijo.add(this.turnoLuz);
    }
    const p = this.t.luz(v.colores[v.turno]);
    this.turnoLuz.position.set(p.x, p.y + 0.004, p.z);
    this.turnoLuz.visible = v.fase !== "fin";
    this.e.pide();
  }

  /** Muestra la mesa. Lo que pasó desde la última vez se ve en orden: el dado, el camino, la comida, la llegada. */
  pon(v: VistaCarrera) {
    this.e.apura();
    if (!this.fichas.length || this.fichas.length !== v.fichas.length || this.fichas[0].length !== v.nFichas) {
      this.vivas.clear();
      this.fichas = v.fichas.map((l, a) => l.map(() => this.nueva(v.colores[a])));
      this.ev = -1;
    }
    const nuevos = this.ev < 0 ? [] : v.eventos.filter((x) => x.n > this.ev);
    const seguidos = !nuevos.length || nuevos[0].n === this.ev + 1;
    const antes = this.v?.fichas;
    this.v = v;
    this.ev = v.ev;
    this.falta = 0;
    if (!nuevos.length || !seguidos || !antes || nuevos.length > 14) {
      this.asienta(v, v.fichas);
      if (v.dado) this.dado.deja(v.dado, new Vector3(0, this.t.bandeja ? -0.18 : 0.02, 0));
      this.luzDe(v);
      this.alTerminar(v.ev);
      return;
    }
    const pos = antes.map((l) => [...l]);
    let t = 0;
    for (const x of nuevos) {
      const dicho = x;
      if (x.t !== "turno" && x.t !== "fin" && x.t !== "mueve") this.luego(t + (x.t === "dado" ? ANIMA.dado : 60), () => this.alPasar(dicho));
      if (x.t === "dado") {
        const y = this.t.bandeja ? -0.18 : 0.02, ancho = this.t.bandeja ? 1.5 : 0.7;
        this.luego(t, () => mesaSonido.dado());
        this.dado.tira(this.e, x.v, new Vector3(this.t.bandeja ? 4.6 : 3.4, y + 1.6, this.t.bandeja ? 2.4 : 4), new Vector3((((x.n * 0.618) % 1) - 0.5) * ancho, y, (((x.n * 0.382) % 1) - 0.5) * 0.5), { ms: ANIMA.dado, espera: t });
        t += ANIMA.dado;
      } else if (x.t === "mueve") {
        const o = this.fichas[x.a][x.f], c = v.colores[x.a];
        const camino = x.desde === CASA ? [this.t.donde(c, 0)] : Array.from({ length: x.hasta - x.desde }, (_, k) => this.t.donde(c, x.desde + 1 + k));
        this.luego(t, () => o.scale.setScalar(this.t.escala));
        this.salta(o, camino, x.desde === CASA ? ANIMA.sale : pasoMs(camino.length), { espera: t, sube: x.desde === CASA ? 1.6 : 0.42, alPisar: (k) => mesaSonido.salto(k) });
        pos[x.a][x.f] = x.hasta;
        t += msDeMover(x.desde, x.hasta);
        const foto = pos.map((l) => [...l]);
        this.luego(t - ANIMA.asentar, () => this.asienta(v, foto, ANIMA.asentar * 0.9));
      } else if (x.t === "come" || (x.t === "tres" && x.f !== null)) {
        const a = x.t === "come" ? x.victima : x.a, f = x.t === "come" ? x.vf : x.f!;
        const o = this.fichas[a][f];
        pos[a][f] = CASA;
        this.luego(t + 40, () => mesaSonido.comer());
        this.lleva(o, this.t.casa(v.colores[a], f, v.nFichas), { ms: 700, sube: 4.2, espera: t + 40 });
        t += x.t === "come" ? ANIMA.come : ANIMA.tres;
      } else if (x.t === "meta") {
        this.luego(t, () => (x.quedan ? mesaSonido.bien() : mesaSonido.fiesta()));
        t += ANIMA.meta;
      } else if (x.t === "sin" || x.t === "pierde" || x.t === "tres") t += x.t === "tres" ? ANIMA.tres : x.t === "sin" ? ANIMA.sin : ANIMA.pierde;
    }
    this.falta = t;
    this.luego(t, () => {
      this.asienta(v, v.fichas, 160);
      this.luzDe(v);
      this.alTerminar(v.ev);
    });
  }

  /** Marca las fichas que se pueden mover (y el dado, si toca tirarlo) cuando termina de verse lo anterior. */
  marca(a: number | null, fichas: number[], tirar: boolean) {
    this.borraMarcas();
    if (a === null || !this.v) return;
    const de = this.v;
    this.luego(this.falta, () => {
      if (this.v !== de) return;
      this.borraMarcas();
      if (tirar) this.marcaEn("luz", new Vector3(0, this.t.bandeja ? -0.18 : 0.02, 0).applyMatrix4(this.bandeja.matrixWorld), 4.2);
      for (const f of fichas) {
        const o = this.fichas[a][f];
        this.marcaEn("aro", o.position, o.scale.x * 1.34, 0.02);
        const y = o.position.y;
        this.e.anima(420, (k) => (o.position.y = y + Math.sin(k * Math.PI) * 0.32));
      }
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
    const o = this.fichas[this.quien.a]?.[id];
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
