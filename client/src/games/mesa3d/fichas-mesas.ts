/** Las mesas de fichas de dos: las damas de piedra, el cuatro en línea de vidrio ahumado y el tres en raya de travertino. */
import { ConeGeometry, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Path, Shape, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Material } from "three";
import type { VistaDamas } from "@shared/mesa/damas";
import { COLUMNAS, FILAS, type VistaCuatro } from "@shared/mesa/cuatro-en-raya";
import type { VistaTres } from "@shared/mesa/tres-en-raya";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import type { Escena } from "./escena";
import { junta, losa, marco, reparte, torno } from "./geometria";
import { MesaTablero } from "./tablero3d";

/** Un disco torneado con dos anillos en la cara, de radio 1. */
export const discoTorneado = (alto: number) =>
  torno([[0, 0], [0.93, 0], [1, 0.07], [1, alto - 0.07], [0.94, alto], [0.81, alto], [0.77, alto - 0.055], [0.63, alto - 0.055], [0.59, alto], [0.38, alto], [0.34, alto - 0.055], [0, alto - 0.055]], 56);

/** La luz dorada de una línea ganadora. */
const ORO_VIVO = () => new MeshStandardMaterial({ color: "#ffd27a", emissive: "#ffb43c", emissiveIntensity: 1.5, roughness: 0.3, metalness: 0.4 });

// ---------------------------------------------------------------- las damas
const R_DAMA = 0.42, ALTO_DAMA = 0.17;
export type MarcaDamas = { camino: number[]; destinos: number[]; obligadas: number[]; ultima: number[] };

export class MesaDamas extends MesaTablero {
  private fichas = new Map<number, Group>();
  private n = -1;
  private disco = discoTorneado(ALTO_DAMA / R_DAMA).scale(R_DAMA, R_DAMA, R_DAMA);
  private corona = junta(
    torno([[0.2, 0], [0.27, 0], [0.31, 0.12], [0.27, 0.12], [0.235, 0.03], [0.2, 0.03]], 40),
    ...Array.from({ length: 9 }, (_, i) => new SphereGeometry(0.036, 12, 10).translate(Math.cos((i / 9) * Math.PI * 2) * 0.29, 0.14, Math.sin((i / 9) * Math.PI * 2) * 0.29)),
  );

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 58, ancho: 45 };
    const claras: BufferGeometry[] = [], oscuras: BufferGeometry[] = [];
    for (let s = 0; s < 64; s++) {
      const f = s >> 3, c = s & 7;
      ((f + c) % 2 ? oscuras : claras).push(reparte(losa(0.985, 0.985, 0.2, { esquina: 0.02, canto: 0.016, y: 0, fino: 2 }), 4, { dx: (s * 0.377) % 1, dy: (s * 0.713) % 1 }).translate(c - 3.5, 0, f - 3.5));
    }
    this.mete(junta(...claras), this.m.de("travertino", { tinte: "#f0e4d0", pulido: 0.55, relieve: 0.25 }));
    this.mete(junta(...oscuras), this.m.de("travertino", { tinte: "#8b6a51", pulido: 0.55, relieve: 0.25 }));
    this.mete(reparte(marco(9.9, 9.9, [8.12, 8.12], 0.7, { esquina: 0.32, canto: 0.09, y: 0.13 }), 5), this.m.de("nogal", { tinte: "#c9a07c", pulido: 0.5, barniz: 0.45 }), { sombra: true });
    this.mete(marco(8.3, 8.3, [8.04, 8.04], 0.2, { esquina: 0.02, canto: 0.02, y: 0.08 }), this.m.metal("#cfa566", { pulido: 0.7 }));
    this.mete(losa(8.1, 8.1, 0.3, { esquina: 0.02, canto: 0.01, y: -0.1 }), this.m.liso("#1d1713", { pulido: 0.3 }));
    this.mesaDePiedra(8.6, -0.55, "#a39787");
    this.sombraBajo(9.9, 9.9, -0.55);
  }
  protected puntos() {
    const m = 4.95;
    return [[-m, -m], [m, -m], [-m, m], [m, m]].map(([x, z]) => new Vector3(x, 0, z));
  }
  private juego: number[] = [];
  /** Las casillas que sirven (las mías que se pueden mover y las de llegada). */
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (s: number) => new Vector3((s & 7) - 3.5, 0, (s >> 3) - 3.5);
  protected agarra = (s: number) => this.fichas.get(s) ?? null;

  private nueva(v: number): Group {
    const g = new Group(), blanca = v > 0;
    const mat = blanca ? this.m.de("marmol", { tinte: "#f2e6d2", pulido: 0.68, relieve: 0.08, barniz: 0.7 }) : this.m.liso("#2b2019", { pulido: 0.66, barniz: 0.85 });
    const pon = (geo: BufferGeometry, m: Material, y: number) => {
      const o = new Mesh(geo, m);
      o.position.y = y;
      o.castShadow = o.receiveShadow = true;
      g.add(o);
    };
    g.add(this.pie(1.1));
    pon(this.disco, mat, 0);
    if (Math.abs(v) === 2) {
      pon(this.disco, mat, ALTO_DAMA);
      pon(this.corona, this.m.metal("#d8ab5c", { pulido: 0.78 }), ALTO_DAMA * 2 - 0.02);
    }
    this.vivas.add(g);
    return g;
  }
  pon(v: VistaDamas, n: number) {
    this.e.apura();
    const u = v.ultima, de = u?.camino[0] ?? -1, sigue = !!u && n === this.n + 1 && this.fichas.has(de);
    this.n = n;
    if (!sigue) {
      this.vivas.clear();
      this.fichas.clear();
      v.t.forEach((x, s) => {
        if (!x) return;
        const o = this.nueva(x);
        o.position.copy(this.sitio(s));
        this.fichas.set(s, o);
      });
      return this.e.pide();
    }
    const o = this.fichas.get(de)!, pasos = u.camino.slice(1), a = pasos[pasos.length - 1], come = u.comidas.length > 0, ms = come ? 380 : 340;
    this.fichas.delete(de);
    this.salta(o, pasos.map(this.sitio), ms, { sube: come ? 0.95 : 0.22, alPisar: () => mesaSonido.pieza() });
    u.comidas.forEach((s, i) => {
      const c = this.fichas.get(s);
      if (!c) return;
      this.fichas.delete(s);
      this.luego(ms * (i + 0.55), () => mesaSonido.comer());
      this.borra(c, ms * (i + 0.6));
    });
    this.fichas.set(a, o);
    if (u.corona)
      this.luego(ms * pasos.length + 60, () => {
        o.removeFromParent();
        const dama = this.nueva(v.t[a]);
        dama.position.copy(this.sitio(a));
        this.fichas.set(a, dama);
        this.e.anima(420, (k) => dama.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.22));
        mesaSonido.sube();
      });
  }
  marca({ camino, destinos, obligadas, ultima }: MarcaDamas) {
    this.borraMarcas();
    ultima.forEach((s) => this.marcaEn("rastro", this.sitio(s)));
    camino.forEach((s) => this.marcaEn("casilla", this.sitio(s)));
    destinos.forEach((s) => this.marcaEn("punto", this.sitio(s), 1.15));
    obligadas.forEach((s) => this.marcaEn("aro", this.sitio(s), 0.98));
  }
}

// ---------------------------------------------------------------- el cuatro en línea
const R_CUATRO = 0.44, BASE = 0.62;
const TINTA_CUATRO = ["#b22a20", "#e6a934"] as const;

export class MesaCuatro extends MesaTablero {
  private fichas = new Map<number, Mesh>();
  private oro = ORO_VIVO();
  private aros = new Group();
  private flechas: Mesh[] = [];
  private disco: BufferGeometry;
  private verde = new MeshStandardMaterial({ color: "#7fd45f", emissive: "#4fae33", emissiveIntensity: 0.9, roughness: 0.4 });
  private listo = false;

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 13, ancho: 11 };
    this.plano = 3;
    this.topes = { alto: [3, 45], giro: 60 };
    this.disco = discoTorneado(0.24 / R_CUATRO).scale(R_CUATRO, R_CUATRO, R_CUATRO).translate(0, -0.12, 0).rotateX(Math.PI / 2);
    // dos vidrios ahumados con sus 42 huecos: las fichas caen entre los dos
    const vidrio = (z: number) => {
      const s = new Shape(), w = COLUMNAS / 2 + 0.06, h = FILAS + 0.1, r = 0.12;
      s.moveTo(-w + r, 0).lineTo(w - r, 0).quadraticCurveTo(w, 0, w, r).lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h).lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r).lineTo(-w, r).quadraticCurveTo(-w, 0, -w + r, 0);
      for (let c = 0; c < COLUMNAS; c++) for (let f = 0; f < FILAS; f++) s.holes.push(new Path().absarc(c - 3, f + 0.55, 0.405, 0, Math.PI * 2, true));
      return new ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 22 }).translate(0, BASE - 0.55 + 0.05, z);
    };
    const humo = this.m.vidrio("#3b3029", 0.42);
    this.mete(junta(vidrio(0.17), vidrio(-0.26)), humo, { recibe: false });
    const bronce = this.m.metal("#b98f5e", { pulido: 0.62, puro: 0.6 }), acero = this.m.metal("#dcbf90", { pulido: 0.74, puro: 0.7 });
    const aros: BufferGeometry[] = [];
    for (let c = 0; c < COLUMNAS; c++) for (let f = 0; f < FILAS; f++) aros.push(new TorusGeometry(0.41, 0.021, 8, 40).translate(c - 3, f + BASE, 0.285));
    this.mete(junta(...aros), acero);
    const w = COLUMNAS / 2 + 0.2, alto = FILAS + 0.32;
    const barra = (dx: number, dy: number, dz: number, x: number, y: number, z: number) => losa(dx, dz, dy, { esquina: 0.06, canto: 0.05, y: dy / 2 }).translate(x, y, z);
    this.mete(
      junta(
        barra(0.26, alto, 0.62, -w, alto / 2 + 0.04, 0), barra(0.26, alto, 0.62, w, alto / 2 + 0.04, 0),
        barra(w * 2, 0.16, 0.62, 0, 0.14, 0), barra(w * 2, 0.09, 0.1, 0, alto + 0.02, 0.24), barra(w * 2, 0.09, 0.1, 0, alto + 0.02, -0.24),
        losa(0.62, 2.9, 0.2, { esquina: 0.3, canto: 0.06, y: 0.1 }).translate(-w, 0, 0), losa(0.62, 2.9, 0.2, { esquina: 0.3, canto: 0.06, y: 0.1 }).translate(w, 0, 0),
      ),
      bronce, { sombra: true },
    );
    for (let c = 0; c < COLUMNAS; c++) {
      const f = this.mete(new ConeGeometry(0.17, 0.26, 24).rotateX(Math.PI), acero);
      f.position.set(c - 3, FILAS + 0.72, 0);
      this.flechas.push(f);
    }
    this.fijo.add(this.aros);
    this.mesaDePiedra(6.6, -0.02, "#8d8072");
    this.sombraBajo(7.6, 2.6, -0.02);
    e.sol.target.position.set(0, 3, 0);
  }
  protected puntos() {
    const w = COLUMNAS / 2 + 0.55, p = [[-w, 0, 0.6], [w, 0, 0.6], [-w, FILAS + 0.85, 0], [w, FILAS + 0.85, 0]].map(([x, y, z]) => new Vector3(x, y, z));
    if (!this.cenital) p.push(new Vector3(0, 0, 2.2));
    return p;
  }
  private juego: number[] = [];
  usa(columnas: number[]) {
    this.juego = columnas;
  }
  sitios = () => this.juego;
  sitio = (c: number) => new Vector3(c - 3, FILAS / 2 + BASE, 0);
  /** Sirve tocar en cualquier parte de la columna. */
  protected apunta(x: number, y: number, vale: (id: number) => boolean): number | null {
    const r = this.e.lienzo.getBoundingClientRect(), px = x - r.left, py = y - r.top;
    const cerca = Array.from({ length: COLUMNAS }, (_, c) => ({ c, p: this.e.proyecta(this.sitio(c)) })).sort((a, b) => Math.abs(a.p.x - px) - Math.abs(b.p.x - px))[0];
    const arriba = this.e.proyecta(new Vector3(0, FILAS + 1.3, 0)).y, abajo = this.e.proyecta(new Vector3(0, -0.1, 0)).y;
    const medio = Math.abs(this.e.proyecta(this.sitio(1)).x - this.e.proyecta(this.sitio(0)).x) * 0.7;
    return py > arriba - 24 && py < abajo + 10 && Math.abs(cerca.p.x - px) < medio && vale(cerca.c) ? cerca.c : null;
  }
  private lugar = (i: number) => new Vector3((i % COLUMNAS) - 3, Math.floor(i / COLUMNAS) + BASE, 0);

  pon(v: VistaCuatro) {
    this.e.apura();
    for (const [i, o] of [...this.fichas]) if (v.t[i] === null) {
      o.removeFromParent();
      this.fichas.delete(i);
      this.listo = false;
    }
    const nuevas = v.t.flatMap((x, i) => (x !== null && !this.fichas.has(i) ? [i] : []));
    const cae = this.listo && nuevas.length === 1;
    for (const i of nuevas) {
      const q = v.t[i]!, o = new Mesh(this.disco, q === 0 ? this.m.liso(TINTA_CUATRO[0], { pulido: 0.7, barniz: 0.9 }) : this.m.metal(TINTA_CUATRO[1], { pulido: 0.7, puro: 0.42 }));
      o.castShadow = o.receiveShadow = true;
      this.vivas.add(o);
      this.fichas.set(i, o);
      const p = this.lugar(i);
      o.position.copy(p);
      if (!cae) continue;
      const y0 = FILAS + 1.25, h = y0 - p.y, caida = 130 + Math.sqrt(h) * 150, bote = 190;
      o.position.y = y0;
      this.e.anima(caida + bote, (k) => {
        const t = k * (caida + bote);
        if (t < caida) o.position.y = y0 - h * (t / caida) ** 2;
        else {
          const b = (t - caida) / bote;
          o.position.y = p.y + Math.min(0.32, h * 0.06) * 4 * b * (1 - b);
        }
        o.rotation.z = -h * 0.12 * (1 - Math.min(1, t / caida)) * (i % 2 ? 1 : -1);
      }, () => o.position.copy(p));
      this.luego(caida, () => mesaSonido.cae());
    }
    this.listo = true;
    this.aros.clear();
    if (v.linea) {
      const linea = v.linea;
      this.luego(cae ? 700 : 0, () => {
        if (cae) mesaSonido.linea();
        linea.forEach((i, k) => {
          const a = new Mesh(new TorusGeometry(0.43, 0.05, 12, 44), this.oro), p = this.lugar(i);
          a.position.set(p.x, p.y, 0.3);
          this.aros.add(a);
          const o = this.fichas.get(i)!;
          this.e.anima(520, (x) => o.position.setZ(Math.sin(x * Math.PI) * 0.25), undefined, k * 110);
        });
      });
    }
    this.e.pide();
  }
  /** Las flechas verdes dicen dónde puedes soltar la ficha. */
  marca(columnas: number[]) {
    this.flechas.forEach((f, c) => {
      f.material = columnas.includes(c) ? this.verde : this.m.metal("#dcbf90", { pulido: 0.74, puro: 0.7 });
      f.visible = columnas.includes(c);
    });
    this.e.pide();
  }
  mira(frente: boolean, _giro = 0, ms = 900) {
    super.mira(frente, frente ? 0 : -19, ms);
  }
  suelta() {
    super.suelta();
    this.oro.dispose();
    this.verde.dispose();
  }
}

// ---------------------------------------------------------------- el tres en raya
const PASO = 1.32;
export class MesaTres extends MesaTablero {
  private piezas = new Map<number, Mesh>();
  private oro = ORO_VIVO();
  private luces = new Group();
  private listo = false;
  private equis = junta(...[1, -1].map((s) => losa(1.02, 0.235, 0.17, { esquina: 0.11, canto: 0.05, y: 0.17, fino: 6 }).rotateY((s * Math.PI) / 4)));
  private aro = new TorusGeometry(0.335, 0.108, 22, 56).rotateX(Math.PI / 2).scale(1, 0.86, 1).translate(0, 0.093, 0);

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 56, ancho: 43 };
    this.dedoPx = 70;
    const piedra = this.m.de("travertino", { tinte: "#eee1cc", pulido: 0.42, relieve: 0.5 });
    const casillas = Array.from({ length: 9 }, (_, i) => reparte(losa(PASO - 0.07, PASO - 0.07, 0.22, { esquina: 0.07, canto: 0.035, y: 0, fino: 4 }), 3.2, { dx: i * 0.31, dy: i * 0.17 }).translate(((i % 3) - 1) * PASO, 0, (Math.floor(i / 3) - 1) * PASO));
    this.mete(junta(...casillas), piedra, { sombra: true });
    this.mete(reparte(losa(PASO * 3 + 0.02, PASO * 3 + 0.02, 0.3, { esquina: 0.1, canto: 0.02, y: -0.07 }), 3), this.m.liso("#3a2f27", { pulido: 0.35 }));
    this.mete(reparte(marco(PASO * 3 + 1, PASO * 3 + 1, [PASO * 3 + 0.05, PASO * 3 + 0.05], 0.62, { esquina: 0.34, canto: 0.1, y: 0.05 }), 4), piedra, { sombra: true });
    this.fijo.add(this.luces);
    this.mesaDePiedra(5.2, -0.5, "#8d8172");
    this.sombraBajo(PASO * 3 + 1, PASO * 3 + 1, -0.5);
  }
  protected puntos() {
    const m = PASO * 1.5 + 0.55;
    return [[-m, -m], [m, -m], [-m, m], [m, m]].map(([x, z]) => new Vector3(x, 0, z));
  }
  private juego: number[] = [];
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (i: number) => new Vector3(((i % 3) - 1) * PASO, 0, (Math.floor(i / 3) - 1) * PASO);
  pon(v: VistaTres) {
    this.e.apura();
    if ([...this.piezas.keys()].some((i) => v.tablero[i] === null)) {
      this.vivas.clear();
      this.piezas.clear();
      this.listo = false;
    }
    const nuevas = v.tablero.flatMap((x, i) => (x !== null && !this.piezas.has(i) ? [i] : [])), cae = this.listo && nuevas.length === 1;
    for (const i of nuevas) {
      const o = v.tablero[i] === 0 ? new Mesh(this.equis, this.m.metal("#d2a766", { pulido: 0.76 })) : new Mesh(this.aro, this.m.liso("#17120f", { pulido: 0.78, barniz: 1 }));
      o.castShadow = o.receiveShadow = true;
      o.position.copy(this.sitio(i));
      o.rotation.y = (((i * 37) % 11) - 5) * 0.016;
      this.vivas.add(o);
      this.piezas.set(i, o);
      if (!cae) continue;
      const ry = o.rotation.y;
      o.position.y = 2.6;
      this.e.anima(430, (k) => {
        o.position.y = 2.6 * (1 - Math.min(1, k / 0.72) ** 2) + (k > 0.72 ? Math.sin(((k - 0.72) / 0.28) * Math.PI) * 0.12 : 0);
        o.rotation.y = ry + (1 - k) * 0.9;
      }, () => o.position.setY(0));
      this.luego(300, () => mesaSonido.pieza());
    }
    this.listo = true;
    this.luces.clear();
    if (v.linea) {
      const linea = v.linea;
      this.luego(cae ? 520 : 0, () => {
        if (cae) mesaSonido.linea();
        linea.forEach((i, k) => {
          const l = new Mesh(marco(PASO - 0.04, PASO - 0.04, [PASO - 0.2, PASO - 0.2], 0.07, { esquina: 0.1, canto: 0.02, y: 0.045 }), this.oro);
          l.position.copy(this.sitio(i));
          this.luces.add(l);
          const o = this.piezas.get(i)!;
          this.e.anima(560, (x) => o.position.setY(Math.sin(x * Math.PI) * 0.5), undefined, k * 120);
        });
      });
    }
    this.e.pide();
  }
  marca(libres: number[], ultima: number | null) {
    this.borraMarcas();
    if (ultima !== null) this.marcaEn("rastro", this.sitio(ultima), PASO * 0.9);
    libres.forEach((i) => this.marcaEn("punto", this.sitio(i), 0.85));
  }
  suelta() {
    super.suelta();
    this.oro.dispose();
  }
}
