/**
 * El estuche del backgammon (diseño de Luis, 26-dic-2026): dos bandejas de nogal con bisagras de latón, los veinticuatro
 * puntos de dos maderas, las fichas torneadas y los dos dados. Tu casa queda siempre abajo a la derecha: en pantalla ancha el
 * estuche va a lo ancho y, con el teléfono parado, a lo largo. Aquí está puesta la mesa; cómo se ve cada momento (los dados, la
 * comida, las que salen, el final) está en `backgammon-actos.ts`.
 */
import { CylinderGeometry, Group, Mesh, Quaternion, Shape, ShapeGeometry, Vector3, type BufferGeometry } from "three";
import { BARRA, type EvBg, type FichasBg, type LadoBg, type VistaBg } from "@shared/mesa/backgammon";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import * as actos from "./backgammon-actos";
import { ALTO, BORDE, PISO, R, type Ev, type Ficha } from "./backgammon-actos";
import { Dado } from "./dados";
import { mezcla, suave, type Escena, type Orillas } from "./escena";
import { discoTorneado } from "./fichas-mesas";
import { contorno, cuenco, junta, losa, marco, reparte, tabla } from "./geometria";
import { MesaRelato, arco, azar, type Acto } from "./relato";

const PARED = 0.46, X0 = PARED, HONDO = 10.9, FUERA = X0 + 6 + PARED;
/** El tamaño de un dado, y cuánto se encoge el que ya se usó. */
const DADO = 0.78, GASTADO = 0.62;
/** Los dobles son cuatro dados, y se gastan de un lado al otro. */
const ORDEN = [2, 0, 1, 3];
/** El centro de cada punto, contado desde la orilla de la casa (1) hasta la otra (12). */
const xc = (c: number) => (c <= 6 ? X0 + 6.5 - c : -(X0 + c - 6.5));
/** Las fichas como estaban antes de que pasara eso. */
export function antesDe(f: FichasBg, l: readonly EvBg[]): FichasBg {
  const g: FichasBg = [[...f[0]], [...f[1]]];
  for (const x of [...l].reverse()) {
    if (x.t !== "mueve") continue;
    g[x.a][x.a2]--;
    g[x.a][x.d]++;
    if (!x.come) continue;
    g[1 - x.a][BARRA]--;
    g[1 - x.a][25 - x.a2]++;
  }
  return g;
}
type Tiro = { a: LadoBg; n: number; v: number[]; p: Vector3[]; g: number[] };

export class MesaBackgammon extends MesaRelato {
  static readonly TIRAR = 26;
  /** Las fichas de cada lado por distancia, como se ven en la mesa: mientras se cuenta algo, van detrás de la partida. */
  en: Ficha[][][] = [[], []];
  /** El lado del que mira: su casa va abajo a la derecha. */
  yo: LadoBg = 0;
  /** Con el teléfono parado, el estuche se mira desde el otro lado. */
  espejo = 1;
  /** Lo que salió en los dados que se ven, y cuáles ya se usaron. */
  tiro: (Tiro & { usado: boolean[] }) | null = null;
  readonly dados: Dado[];
  private brillos: Mesh[];
  private quien: LadoBg = 0;
  private ev = -1;
  private vista: VistaBg | null = null;
  private cajas = new Group();
  /** Avisa cada cosa cuando se ve, para decirla con palabras (`sobra`: el dado que no se pudo usar). */
  alPasar: (ev: EvBg & { n: number }, sobra?: number) => void = () => {};
  /** Avisa cuando ya se vio todo lo que pasó hasta ese evento. */
  alTerminar: (ev: number) => void = () => {};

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
    this.dados = [0, 1, 2, 3].map(() => new Dado(this.m, DADO));
    this.dados.forEach((d) => {
      d.obj.visible = false;
      this.vivas.add(d.obj);
    });
    this.brillos = this.dados.map(() => {
      const o = this.marcaEn("luz", new Vector3(), 2.1);
      o.visible = false;
      this.fijo.add(o);
      return o;
    });
    const disco = discoTorneado(ALTO / R).scale(R, R, R);
    const pieles = [this.m.de("marmol", { tinte: "#e9d8bb", pulido: 0.64, relieve: 0.08, barniz: 0.55 }), this.m.liso("#25272a", { pulido: 0.6, barniz: 0.7 })];
    this.fichas = [0, 1].map((a) => Array.from({ length: 15 }, () => {
      const g = new Group(), pie = this.pie(1.15), fig = new Mesh(disco, pieles[a]);
      fig.castShadow = fig.receiveShadow = true;
      g.add(pie, fig);
      this.vivas.add(g);
      return { g, fig, pie };
    }));
    this.ladea();
  }
  private fichas: Ficha[][] = [];
  listas = () => this.m.listas().then(() => this.prepara());
  get cara() {
    return this.giro;
  }
  get desdeArriba() {
    return this.cenital;
  }

  /** Desde qué lado se mira (el que juega en este aparato). */
  soy(a: LadoBg) {
    if (this.yo === a) return;
    this.yo = a;
    this.repone();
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
    if (antes !== this.espejo) this.repone();
    // en pantalla ancha las placas van en las esquinas: el estuche les deja lugar
    super.encuadra(this.parado ? o : { ...o, lados: Math.max(o.lados, this.e.ancho * 0.125) }, ms);
  }
  protected puntos() {
    const z = HONDO / 2 + PARED, a = -FUERA - (this.parado ? 0.1 : 1.6), b = FUERA + 2;
    return [[a, -z], [b, -z], [a, z], [b, z]].map(([x, w]) => new Vector3(x * this.espejo, 0, w));
  }

  // ---------------------------------------------------------------- dónde va cada cosa
  /** De qué lado del estuche juega ese asiento: 1, el de quien mira. */
  ladoDe = (a: LadoBg) => (a === this.yo ? 1 : -1);
  /** Dónde va la ficha número `k` del asiento `a` que está a la distancia `d`. */
  lugar(a: LadoBg, d: number, k: number): Vector3 {
    const mio = a === this.yo, s = this.ladoDe(a);
    if (d === 0) return new Vector3(this.espejo * (FUERA + 1.1), -0.4 + R + 0.02, s * (1.12 + k * 0.283));
    if (d === BARRA) return new Vector3(0, BORDE + 0.05 + Math.floor(k / 4) * ALTO, -s * (0.75 + (k % 4) * 0.95));
    const p = mio ? d : 25 - d, cerca = p <= 12, capa = Math.floor(k / 5);
    return new Vector3(this.espejo * xc(cerca ? p : 25 - p), PISO + capa * ALTO, (cerca ? 1 : -1) * (HONDO / 2 - 0.52 - (k % 5) * 0.93 - (capa % 2) * 0.2));
  }
  /** Lo mismo, por su centro y su giro: en la bandeja van de canto. */
  reposo(a: LadoBg, d: number, k: number): { c: Vector3; q: Quaternion } {
    const q = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), d === 0 ? Math.PI / 2 : 0);
    return { c: new Vector3(0, ALTO / 2, 0).applyQuaternion(q).add(this.lugar(a, d, k)), q };
  }
  private posa({ g, fig, pie }: Ficha, a: LadoBg, d: number, k: number) {
    g.position.copy(this.lugar(a, d, k));
    g.rotation.set(d === 0 ? Math.PI / 2 : 0, 0, 0);
    fig.position.set(0, 0, 0);
    fig.quaternion.identity();
    pie.visible = d !== 0;
    pie.scale.setScalar(1.15);
  }
  /** Cada ficha en su sitio. */
  asienta() {
    this.en.forEach((l, a) => l.forEach((x, d) => x.forEach((p, k) => this.posa(p, a as LadoBg, d, k))));
    this.e.pide();
  }
  private acomoda(f: FichasBg) {
    for (const a of [0, 1] as const) {
      if (!f[a].some((n, d) => (this.en[a][d]?.length ?? 0) !== n)) continue;
      let i = 0;
      this.en[a] = f[a].map((n) => Array.from({ length: n }, () => this.fichas[a][i++]));
    }
    this.asienta();
  }
  /** Todo puesto como va la partida, sin contar nada. */
  private repone() {
    if (!this.vista) return;
    this.acaba();
    this.borraEstelas(0);
    this.acomoda(this.vista.f);
    this.tiro = this.tiroDe(this.vista);
    this.dejaDados();
  }

  // ---------------------------------------------------------------- los dados
  private enDados = (a: LadoBg, i: number) => new Vector3(this.espejo * this.ladoDe(a) * [2.46, 3.81][i], PISO, 0);
  /** Dónde quedan los dados de esa tirada: siempre igual para la misma jugada. Los dobles son cuatro. */
  reposoDados(x: Ev<"tira">): Tiro {
    const S = this.espejo * this.ladoDe(x.a), [v, w] = x.dados, r = (k: number) => azar(x.n, k) - 0.5;
    const p = (v === w ? [2.46, 3.81, 1.2, 5.06] : [2.46, 3.81]).map((c, i) => new Vector3(S * (c + r(i + 3) * 0.1), PISO, r(i + 7) * 0.3));
    return { a: x.a, n: x.n, v: v === w ? [v, v, v, v] : [v, w], p, g: p.map((_, i) => 0.3 + i * 0.5 + r(i + 11) * 0.7) };
  }
  private tiroDe(v: VistaBg): MesaBackgammon["tiro"] {
    const x = [...v.eventos].reverse().find((y): y is Ev<"tira"> => y.t === "tira");
    if (!x || !v.dados) return null;
    const t = this.reposoDados(x), quedan = v.fase === "mover" ? v.quedan : [], van = 4 - quedan.length;
    return { ...t, usado: t.v.map((n, i) => (t.v.length > 2 ? ORDEN.indexOf(i) < van : !quedan.includes(n))) };
  }
  /** Los dados quietos, cada uno con su número; los que ya se usaron, chiquitos. */
  dejaDados() {
    const t = this.tiro;
    this.dados.forEach((d, i) => {
      d.obj.visible = !!t && i < t.v.length;
      if (!t || i >= t.v.length) return;
      const e = t.usado[i] ? GASTADO : 1;
      d.deja(t.v[i], t.p[i], t.g[i]);
      d.obj.scale.setScalar(e);
      d.obj.position.y = PISO + (DADO / 2) * e;
    });
    this.brillan(!!t && t.v.length > 2);
  }
  /** La luz de los dobles: los dados que todavía se pueden jugar. */
  brillan(si: boolean) {
    this.brillos.forEach((o, i) => {
      o.visible = si && !!this.tiro && i < this.tiro.v.length && !this.tiro.usado[i];
      if (o.visible) o.position.copy(this.tiro!.p[i]).setY(PISO + 0.006);
    });
    this.e.pide();
  }
  /** Gasta el dado de esa jugada: da un brinco y se encoge. Al sacar sirve uno más grande que el justo: se mira cuál queda. */
  gasta(x: Ev<"mueve">) {
    const t = this.tiro, v = this.vista;
    if (!t) return;
    const libres = (t.v.length > 2 ? ORDEN : [0, 1]).filter((i) => !t.usado[i]), queda = v?.ev === x.n && v.fase === "mover" && t.v.length === 2 ? v.quedan : null;
    this.usaDado((queda ? libres.find((i) => !queda.includes(t.v[i])) : libres.find((i) => t.v[i] === x.d - x.a2)) ?? [...libres].sort((i, j) => t.v[j] - t.v[i])[0]);
  }
  private usaDado(i: number | undefined) {
    const t = this.tiro;
    if (i === undefined || !t || t.usado[i]) return;
    t.usado[i] = true;
    this.brillos[i].visible = false;
    const o = this.dados[i].obj;
    this.e.anima(240, (k) => {
      if (this.tiro !== t) return;
      const e = mezcla(1, GASTADO, suave(k));
      o.scale.setScalar(e);
      o.position.y = PISO + (DADO / 2) * e + 0.34 * arco(k);
    });
  }

  // ---------------------------------------------------------------- contar lo que pasó
  fiesta = () => mesaSonido.fiesta();
  /** El golpe se siente alrededor: las fichas de cerca brincan, primero las más próximas. */
  salpica(c: Vector3, f: number, menos: Ficha[]) {
    this.en.forEach((l) => l.forEach((x, d) => d && d !== BARRA && x.forEach((p) => {
      const lejos = p.g.position.distanceTo(c);
      if (!menos.includes(p) && lejos < 3.4) this.e.anima(260, (k) => (p.fig.position.y = 0.3 * f * (1 - lejos / 4) * arco(k)), undefined, 15 + lejos * 42);
    })));
  }
  private relata(l: VistaBg["eventos"]): (() => Acto | null)[] {
    return l.map((x, i) => () => {
      // por si acaso: si esa ficha no está donde dice, no se cuenta (al final queda todo como va la partida)
      if (x.t === "mueve" && !this.en[x.a][x.d].length) return null;
      if (x.t === "tira") return actos.tira(this, x);
      if (x.t === "mueve") return x.come ? actos.golpea(this, x) : x.a2 ? actos.mueve(this, x) : actos.saca(this, x, l[i + 1]?.t === "gana");
      if (x.t === "paso") return actos.noPuede(this, x);
      if (x.t === "gana") return actos.gano(this, x);
      // le toca al otro: los dados que no se pudieron usar se apagan
      const sobra = l[i - 1]?.t === "paso" ? undefined : this.tiro?.v.find((_, k) => !this.tiro!.usado[k]);
      this.dados.forEach((_, k) => k < (this.tiro?.v.length ?? 0) && this.usaDado(k));
      this.alPasar(x, sobra);
      return null;
    });
  }
  /** Muestra la mesa. Lo que pasó desde la última vez se ve en orden; `contar`: también la última ficha que salió, aunque la partida ya terminó. */
  pon(v: VistaBg, contar = false) {
    this.acaba();
    const i = v.eventos.map((x) => x.t).lastIndexOf("mueve"), nuevos = contar ? v.eventos.slice(Math.max(0, i)) : this.ev < 0 ? [] : v.eventos.filter((x) => x.n > this.ev);
    const seguidos = contar || (nuevos.length > 0 && nuevos[0].n === this.ev + 1 && nuevos.length <= 10);
    this.ev = v.ev;
    this.vista = v;
    if (contar) {
      this.acomoda(antesDe(v.f, nuevos));
      this.tiro = this.tiroDe(v);
      this.dejaDados();
    }
    if (seguidos && nuevos.length) return this.cuenta(this.relata(nuevos));
    this.repone();
    this.alTerminar(v.ev);
  }
  protected yaConto() {
    const v = this.vista!, t = this.tiroDe(v);
    this.acomoda(v.f);
    // los dados solo se vuelven a poner si no quedaron como dice la partida
    if (t?.n !== this.tiro?.n || t?.usado.join() !== this.tiro?.usado.join()) (this.tiro = t), this.dejaDados();
    this.alTerminar(v.ev);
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
  protected agarra = (d: number) => (d === MesaBackgammon.TIRAR ? null : (this.en[this.quien][d]?.at(-1)?.g ?? null));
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
    if (this.viendo) return;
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
      // sobre una ficha sola del otro, el punto va encima: la va a comer (y ella ya tiembla)
      const otras = this.en[1 - this.quien][25 - d], sola = otras.length === 1;
      this.marcaEn("punto", this.lugar(this.quien, d, this.en[this.quien][d].length), 1.35, sola ? ALTO + 0.014 : 0.012);
      if (sola) this.e.anima(520, (h) => otras[0].fig.rotation.set(0.06 * Math.sin(h * 44) * (1 - h), 0, 0.06 * Math.cos(h * 37) * (1 - h)));
    }
    if (tirar) for (const i of [0, 1]) this.marcaEn("luz", this.enDados(this.quien, i), 2.2);
  }
}
