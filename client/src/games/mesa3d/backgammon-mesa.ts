/**
 * El estuche del backgammon (diseño de Luis, 26-dic-2026): dos bandejas de nogal con bisagras de latón, los veinticuatro
 * puntos de dos maderas, las fichas torneadas y los dos dados. Tu casa queda siempre abajo a la derecha: en pantalla ancha el
 * estuche va a lo ancho y, con el teléfono parado, a lo largo.
 */
import { CylinderGeometry, Group, Mesh, Shape, ShapeGeometry, Vector3, type BufferGeometry, type Object3D } from "three";
import { BARRA, type EvBg, type LadoBg, type VistaBg } from "@shared/mesa/backgammon";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { Dado } from "./dados";
import { suave, type Escena, type Orillas } from "./escena";
import { discoTorneado } from "./fichas-mesas";
import { contorno, cuenco, junta, losa, marco, reparte, tabla } from "./geometria";
import { MesaTablero } from "./tablero3d";

const PARED = 0.46, X0 = PARED, HONDO = 10.9, R = 0.455, ALTO = 0.25, BORDE = 0.42;
const FUERA = X0 + 6 + PARED;
/** El centro de cada punto, contado desde la orilla de la casa (1) hasta la otra (12). */
const xc = (c: number) => (c <= 6 ? X0 + 6.5 - c : -(X0 + c - 6.5));

export class MesaBackgammon extends MesaTablero {
  static readonly TIRAR = 26;
  private en: Group[][][] = [[], []];
  private yo: LadoBg = 0;
  private quien: LadoBg = 0;
  private espejo = 1;
  private ev = -1;
  private vista: VistaBg | null = null;
  private dados: Dado[];
  private cajas = new Group();
  private corre = false;
  alTerminar: (ev: number) => void = () => {};
  alPasar: (ev: EvBg) => void = () => {};

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 64, ancho: 50 };
    const nogal = { tinte: "#b5a48f", pulido: 0.5, relieve: 0.3 };
    const madera = this.m.de("nogal", { ...nogal, barniz: 0.4 });
    const pisos: BufferGeometry[] = [], marcos: BufferGeometry[] = [], claras: BufferGeometry[] = [], oscuras: BufferGeometry[] = [];
    for (const s of [1, -1]) {
      const x = s * (X0 + 3);
      pisos.push(reparte(losa(6.1, HONDO + 0.1, 0.4, { esquina: 0.02, canto: 0.01, y: 0 }), 7, { dx: s * 0.21, veta: "z" }).translate(x, 0, 0));
      marcos.push(reparte(marco(6 + PARED * 2 - 0.03, HONDO + PARED * 2, [6, HONDO], 1, { esquina: 0.1, canto: 0.05, y: BORDE }), 5, { dx: s * 0.13 }).translate(x, 0, 0));
    }
    for (let c = 1; c <= 12; c++)
      for (const s of [1, -1]) {
        const t = new Shape();
        t.moveTo(-0.485, 0).lineTo(0.485, 0).lineTo(0, 4.75).lineTo(-0.485, 0);
        const g = new ShapeGeometry(t).rotateX(-Math.PI / 2);
        if (s < 0) g.rotateY(Math.PI);
        (((c + (s > 0 ? 0 : 1)) % 2 ? claras : oscuras)).push(reparte(g, 4, { dx: c * 0.31, dy: s * 0.2, veta: "z" }).translate(xc(c), 0.006, (s * HONDO) / 2));
      }
    this.mete(junta(...pisos), this.m.de("nogal", { ...nogal, tinte: "#dccab2" }));
    this.mete(junta(...claras), this.m.de("roble", { tinte: "#f6dfba", pulido: 0.46, relieve: 0.2 }));
    this.mete(junta(...oscuras), this.m.de("nogal", { tinte: "#4b4036", pulido: 0.46, relieve: 0.2 }));
    this.mete(junta(...marcos), madera, { sombra: true });
    // las bisagras de latón
    const laton = this.m.metal("#d8ad5f", { pulido: 0.7, puro: 0.75 });
    this.mete(junta(...[-3.3, 3.3].flatMap((z) => [
      losa(0.7, 1.05, 0.03, { esquina: 0.06, canto: 0.012, y: BORDE + 0.022 }).translate(0, 0, z),
      new CylinderGeometry(0.06, 0.06, 1.05, 18).rotateX(Math.PI / 2).translate(0, BORDE + 0.04, z),
      ...[[-0.22, -0.34], [0.22, -0.34], [-0.22, 0.34], [0.22, 0.34]].map(([x, dz]) => new CylinderGeometry(0.045, 0.05, 0.02, 14).translate(x, BORDE + 0.03, z + dz)),
    ])), laton, { sombra: true });
    // las dos bandejas para las fichas que ya salieron
    const borde = contorno(0.56, 2.32, 6, 80);
    const caja = reparte(tabla(1.7, 5.2, 0.8, [{ x: 0, z: 0, borde }], { esquina: 0.3, canto: 0.06, y: 0.1 }), 4, { veta: "z" });
    const dentro = reparte(cuenco(borde, [[1, 0.04], [0.99, -0.2], [0.95, -0.36], [0.8, -0.4], [0, -0.4]], 0.5), 4, { veta: "z" });
    for (const s of [1, -1]) {
      this.mete(caja, madera, { sombra: true, en: this.cajas }).position.z = s * 3.1;
      this.mete(dentro, this.m.de("nogal", { ...nogal, sombras: true }), { en: this.cajas }).position.z = s * 3.1;
    }
    this.fijo.add(this.cajas);
    this.mesaDePiedra(11.4, -0.58, "#9c9184");
    this.sombraBajo(FUERA * 2, HONDO + PARED * 2, -0.58);
    this.dados = [0, 1].map(() => new Dado(this.m, 0.78));
    this.dados.forEach((d) => {
      d.obj.visible = false;
      this.vivas.add(d.obj);
    });
    const disco = discoTorneado(ALTO / R).scale(R, R, R);
    const pieles = [this.m.de("marmol", { tinte: "#e9d8bb", pulido: 0.64, relieve: 0.08, barniz: 0.55 }), this.m.liso("#25272a", { pulido: 0.6, barniz: 0.7 })];
    this.fichas = [0, 1].map((a) => Array.from({ length: 15 }, () => {
      const g = new Group(), o = new Mesh(disco, pieles[a]);
      o.castShadow = o.receiveShadow = true;
      g.add(this.pie(1.15), o);
      this.vivas.add(g);
      return g;
    }));
    this.ladea();
  }
  private fichas: Group[][] = [];

  /** Desde qué lado se mira (el que juega en este aparato). */
  soy(a: LadoBg) {
    if (this.yo === a) return;
    this.yo = a;
    if (this.vista) this.acomoda(this.vista);
  }
  private ladea() {
    this.espejo = this.parado ? -1 : 1;
    this.cajas.position.x = this.espejo * (FUERA + 1.1);
    this.giro = this.parado ? -90 : 0;
  }
  mira(cenital: boolean, _giro = 0, ms = 900) {
    super.mira(cenital, this.parado ? -90 : 0, ms);
  }
  encuadra(o: Orillas, ms = 0) {
    const antes = this.espejo;
    this.ladea();
    if (antes !== this.espejo && this.vista) {
      this.e.apura();
      this.acomoda(this.vista);
      this.dejaDados(this.vista);
    }
    // en pantalla ancha las placas van en las esquinas: el estuche les deja lugar
    super.encuadra(this.parado ? o : { ...o, lados: Math.max(o.lados, this.e.ancho * 0.125) }, ms);
  }
  protected puntos() {
    const z = HONDO / 2 + PARED, a = -FUERA - (this.parado ? 0.1 : 1.6), b = FUERA + 2;
    return [[a, -z], [b, -z], [a, z], [b, z]].map(([x, w]) => new Vector3(x * this.espejo, 0, w));
  }

  /** Dónde va la ficha número `k` del asiento `a` que está a la distancia `d`. */
  private lugar(a: LadoBg, d: number, k: number): Vector3 {
    const mio = a === this.yo, s = mio ? 1 : -1;
    if (d === 0) return new Vector3(this.espejo * (FUERA + 1.1), -0.4 + R + 0.02, s * (1.12 + k * 0.283));
    if (d === BARRA) return new Vector3(0, BORDE + 0.05 + Math.floor(k / 4) * ALTO, -s * (0.75 + (k % 4) * 0.95));
    const p = mio ? d : 25 - d, cerca = p <= 12, capa = Math.floor(k / 5);
    return new Vector3(this.espejo * xc(cerca ? p : 25 - p), 0.006 + capa * ALTO, (cerca ? 1 : -1) * (HONDO / 2 - 0.52 - (k % 5) * 0.93 - (capa % 2) * 0.2));
  }
  private posa(o: Object3D, a: LadoBg, d: number, k: number) {
    o.position.copy(this.lugar(a, d, k));
    o.rotation.x = d === 0 ? Math.PI / 2 : 0;
    o.children[0].visible = d !== 0;
  }
  private acomoda(v: VistaBg) {
    for (const a of [0, 1] as const) {
      const bien = v.f[a].every((n, d) => (this.en[a][d]?.length ?? 0) === n);
      if (!bien) {
        let i = 0;
        this.en[a] = v.f[a].map((n) => Array.from({ length: n }, () => this.fichas[a][i++]));
      }
      this.en[a].forEach((l, d) => l.forEach((o, k) => this.posa(o, a, d, k)));
    }
    this.e.pide();
  }

  // ---------------------------------------------------------------- los dados
  private enDados(a: LadoBg, i: number) {
    const s = a === this.yo ? 1 : -1;
    return new Vector3(this.espejo * s * (X0 + 2.45 + i * 1.12), 0.006, i ? 0.16 : -0.12);
  }
  /** Los dados que ya se usaron se quedan chiquitos. */
  private gasta(v: VistaBg) {
    if (!v.dados) return;
    const [x, y] = v.dados, q = [...v.quedan], doble = x === y;
    const sirve = doble ? [q.length > 2, q.length > 0] : [q.includes(x), q.includes(y)];
    this.dados.forEach((d, i) => d.obj.scale.setScalar(v.fase === "mover" && !sirve[i] ? 0.62 : 1));
  }
  private dejaDados(v: VistaBg) {
    const tira = [...v.eventos].reverse().find((x) => x.t === "tira");
    if (!v.dados || !tira || tira.t !== "tira") return this.dados.forEach((d) => (d.obj.visible = false));
    this.dados.forEach((d, i) => {
      d.obj.visible = true;
      d.obj.scale.setScalar(1);
      d.deja(v.dados![i], this.enDados(tira.a, i), 0.3 + i * 0.5);
    });
    this.gasta(v);
  }

  // ---------------------------------------------------------------- jugar
  pon(v: VistaBg) {
    this.e.apura();
    const nuevos = v.eventos.filter((x) => x.n > this.ev), sigue = this.ev > 0 && nuevos.length > 0 && nuevos[0].n === this.ev + 1;
    this.ev = v.ev;
    this.vista = v;
    if (!sigue) {
      this.acomoda(v);
      this.dejaDados(v);
      return this.alTerminar(v.ev);
    }
    this.corre = true;
    let t = 0;
    for (const x of nuevos) {
      if (x.t === "tira") {
        this.dados.forEach((d, i) => {
          const a = this.enDados(x.a, i), de = new Vector3(a.x + this.espejo * (x.a === this.yo ? 4 : -4), 0, a.z + (x.a === this.yo ? 3.4 : -3.4) + i * 0.8);
          d.obj.scale.setScalar(1);
          d.tira(this.e, x.dados[i], de, a, { ms: 860 + i * 110, espera: t });
        });
        this.luego(t, () => mesaSonido.dados(2));
        t += 1000;
      } else if (x.t === "mueve") {
        const o = this.en[x.a][x.d].pop();
        if (!o) continue;
        this.en[x.a][x.a2].push(o);
        const saca = x.a2 === 0, otro = (1 - x.a) as LadoBg;
        // si come, la ficha de abajo se va a la barra: la nueva llega al primer lugar
        const presa = x.come ? this.en[otro][25 - x.a2].pop() : null;
        this.lleva(o, this.lugar(x.a, x.a2, this.en[x.a][x.a2].length - 1), { ms: 420, sube: saca ? 1.7 : 1.15, espera: t, fin: () => (saca ? mesaSonido.sube() : mesaSonido.pieza()) });
        if (saca) {
          o.children[0].visible = false;
          this.e.anima(420, (k) => (o.rotation.x = (suave(k) * Math.PI) / 2), undefined, t);
        }
        if (presa) {
          this.en[otro][BARRA].push(presa);
          this.lleva(presa, this.lugar(otro, BARRA, this.en[otro][BARRA].length - 1), { ms: 420, sube: 1.4, espera: t + 260 });
          this.luego(t + 300, () => mesaSonido.comer());
        }
        this.luego(t + 60, () => this.gasta(v));
        t += presa ? 700 : 440;
      } else if (x.t === "paso") {
        this.luego(t, () => this.alPasar(x));
        t += 500;
      }
      if (x.t === "mueve") this.luego(t - 100, () => this.alPasar(x));
    }
    this.luego(t + 20, () => {
      this.corre = false;
      this.acomoda(v);
      this.alTerminar(v.ev);
    });
  }

  // ---------------------------------------------------------------- tocar
  private juego: number[] = [];
  /** `quien` juega ahora; `ids`: las distancias que se pueden tocar (0 es sacar; 26, tirar los dados). */
  usa(quien: LadoBg, ids: number[]) {
    this.quien = quien;
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (d: number) => (d === MesaBackgammon.TIRAR ? this.enDados(this.quien, 0) : this.lugar(this.quien, d, Math.max(0, (this.en[this.quien][d]?.length ?? 1) - 1)));
  protected agarra = (d: number) => (d === MesaBackgammon.TIRAR ? null : (this.en[this.quien][d]?.at(-1) ?? null));
  /** Sirve tocar en cualquier parte del punto, de la barra o de la bandeja. */
  protected apunta(x: number, y: number, vale: (id: number) => boolean): number | null {
    const r = this.e.lienzo.getBoundingClientRect(), px = x - r.left, py = y - r.top;
    let mejor: number | null = null, d0 = 30;
    for (const d of this.juego) {
      if (!vale(d)) continue;
      const [a, b] = d === MesaBackgammon.TIRAR ? [this.enDados(this.quien, 0), this.enDados(this.quien, 1)] : d === 0 ? [this.lugar(this.quien, 0, 0), this.lugar(this.quien, 0, 14)] : d === BARRA ? [this.lugar(this.quien, d, 0), this.lugar(this.quien, d, 3)] : [this.lugar(this.quien, d, 0), this.lugar(this.quien, d, 4)];
      const p = this.e.proyecta(a), q = this.e.proyecta(b), dx = q.x - p.x, dy = q.y - p.y;
      const k = Math.max(0, Math.min(1, ((px - p.x) * dx + (py - p.y) * dy) / (dx * dx + dy * dy || 1))), l = Math.hypot(px - p.x - dx * k, py - p.y - dy * k);
      if (l < d0) [mejor, d0] = [d, l];
    }
    return mejor;
  }
  /** Las que puedes mover llevan un aro; adonde puede ir la elegida, un punto verde. */
  marca({ origenes, elegida, destinos, tirar }: { origenes: number[]; elegida: number | null; destinos: number[]; tirar: boolean }) {
    this.borraMarcas();
    if (this.corre) return;
    const encima = (d: number) => this.lugar(this.quien, d, this.en[this.quien][d].length - 1);
    if (elegida === null) for (const d of origenes) this.marcaEn("aro", encima(d), 0.98, ALTO + 0.012);
    else {
      this.marcaEn("aro", encima(elegida), 1.02, ALTO + 0.012);
      this.marcaEn("luz", encima(elegida), 1.9, ALTO + 0.008);
    }
    for (const d of destinos) {
      if (d === 0) {
        this.marcaEn("luz", new Vector3(this.espejo * (FUERA + 1.1), 0.12, 3.1 * (this.quien === this.yo ? 1 : -1)), 4.6);
        this.marcaEn("punto", new Vector3(this.espejo * (FUERA + 1.1), 0.14, 3.1 * (this.quien === this.yo ? 1 : -1)), 1.8);
        continue;
      }
      // sobre una ficha sola del otro, el punto va encima: la va a comer
      const sola = this.en[1 - this.quien][25 - d]?.length === 1;
      this.marcaEn("punto", this.lugar(this.quien, d, this.en[this.quien][d].length), 1.35, sola ? ALTO + 0.014 : 0.012);
    }
    if (tirar) for (const i of [0, 1]) this.marcaEn("luz", this.enDados(this.quien, i), 2.2);
  }
}
