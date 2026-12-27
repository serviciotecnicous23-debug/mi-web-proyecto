/**
 * Las mesas de madera (diseños de Luis, 26-dic-2026): el reversi de fichas que se voltean, el go con sus cuencos y el mancala
 * de piedras que saltan de hoyo en hoyo. (El estuche del backgammon está en backgammon-mesa.ts.)
 */
import {
  CanvasTexture, CircleGeometry, CylinderGeometry, Euler, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, SphereGeometry, Sprite, SpriteMaterial,
  TorusGeometry, Vector3, type BufferGeometry, type Material,
} from "three";
import type { VistaGo } from "@shared/mesa/go";
import { GRANERO, type VistaMancala } from "@shared/mesa/mancala";
import type { VistaReversi } from "@shared/mesa/reversi";
import { mesaSonido } from "../templo/mesa/mesa-sonido";
import { suave, type Escena, type Orillas } from "./escena";
import { contorno, cuenco, junta, losa, marco, pinta, reparte, tabla, torno, type Borde, type Perfil } from "./geometria";
import { MesaTablero } from "./tablero3d";

const M4 = new Matrix4(), UNO = new Vector3(1, 1, 1);
/** Muchas piezas iguales de una sola vez. */
function muchas(g: BufferGeometry, mat: Material, sitios: { p: Vector3; r?: [number, number, number] }[]): InstancedMesh {
  const o = new InstancedMesh(g, mat, sitios.length);
  sitios.forEach(({ p, r }, i) => o.setMatrixAt(i, M4.compose(p, new Quaternion().setFromEuler(new Euler(...(r ?? [0, 0, 0]))), UNO)));
  o.castShadow = o.receiveShadow = true;
  o.frustumCulled = false;
  return o;
}

// ---------------------------------------------------------------- el reversi
const ALTO_R = 0.17, TINTAS_R = ["#1b1a1a", "#efe5d2"] as const;

export class MesaReversi extends MesaTablero {
  private fichas = new Map<number, Mesh>();
  private n = -1;
  private disco: BufferGeometry;
  private piel: Material;
  private bandejas: Group[] = [];
  private quedan: InstancedMesh[] = [];

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 60, ancho: 45 };
    // la ficha de dos caras: negra arriba y crema abajo (boca arriba o boca abajo según de quién es)
    const media = (tinte: string) => pinta(torno([[0, -ALTO_R / 2], [0.33, -ALTO_R / 2], [0.392, -ALTO_R / 2 + 0.012], [0.416, -ALTO_R / 2 + 0.042], [0.42, 0]], 52), tinte);
    this.disco = junta(media(TINTAS_R[1]), media(TINTAS_R[0]).rotateX(Math.PI));
    this.piel = this.m.liso("#ffffff", { pulido: 0.6, barniz: 0.55, sombras: true });
    const casillas = Array.from({ length: 64 }, (_, s) => reparte(losa(0.968, 0.968, 0.2, { esquina: 0.012, canto: 0.01, y: 0, fino: 2 }), 6, { dx: (s * 0.377) % 1, dy: (s * 0.613) % 1 }).translate((s & 7) - 3.5, 0, (s >> 3) - 3.5));
    this.mete(junta(...casillas), this.m.de("nogal", { tinte: "#8b7f70", pulido: 0.5, relieve: 0.3, barniz: 0.25 }));
    const oro = this.m.metal("#d9a864", { pulido: 0.62, puro: 0.7 });
    this.mete(losa(8.06, 8.06, 0.2, { esquina: 0.02, canto: 0.01, y: -0.012 }), oro);
    this.mete(junta(...[2, 6].flatMap((x) => [2, 6].map((z) => new CylinderGeometry(0.062, 0.062, 0.01, 20).translate(x - 4, 0.002, z - 4)))), oro);
    const madera = this.m.de("nogal", { tinte: "#a99a88", pulido: 0.52, barniz: 0.4 });
    this.mete(reparte(marco(9.7, 9.7, [8.06, 8.06], 0.86, { esquina: 0.16, canto: 0.07, y: 0.17 }), 5), madera, { sombra: true });
    this.mesaDePiedra(9.4, -0.68, "#a1968a");
    this.sombraBajo(9.7, 9.7, -0.68);
    // las dos bandejas con las fichas que faltan por poner
    const borde = contorno(2.72, 0.5, 5, 72);
    const caja = junta(reparte(tabla(6.1, 1.62, 0.68, [{ x: 0, z: 0, borde }], { esquina: 0.7, canto: 0.07, y: 0 }), 4));
    const dentro = reparte(cuenco(borde, [[1, -0.05], [0.985, -0.24], [0.93, -0.38], [0.8, -0.42], [0, -0.42]], 0.5), 4);
    const oscura = this.m.de("nogal", { tinte: "#a99a88", pulido: 0.4, sombras: true });
    for (const a of [0, 1]) {
      const g = new Group();
      this.mete(caja, madera, { sombra: true, en: g });
      this.mete(dentro, oscura, { en: g });
      const filas = muchas(this.disco, this.piel, Array.from({ length: 30 }, (_, i) => ({ p: new Vector3(-2.42 + i * 0.167, -0.03, 0), r: [a === 0 ? 0 : Math.PI, 0, 1.12] as [number, number, number] })));
      g.add(filas);
      this.quedan.push(filas);
      this.fijo.add(g);
      this.bandejas.push(g);
    }
    this.acomoda();
  }
  /** Las bandejas van a los lados en pantalla ancha, y arriba y abajo con el teléfono parado. */
  private acomoda() {
    this.bandejas.forEach((g, a) => {
      const s = a === 0 ? 1 : -1;
      g.position.set(this.parado ? 0 : s * 6.35, 0, this.parado ? s * 5.95 : 0);
      // las fichas de la bandeja muestran su color hacia quien mira
      g.rotation.y = (this.parado ? 0 : Math.PI / 2) + (a === 0 ? 0 : Math.PI) + (this.giro === 180 ? Math.PI : 0);
    });
  }
  encuadra(o: Orillas, ms = 0) {
    this.acomoda();
    super.encuadra(o, ms);
  }
  protected puntos() {
    const m = 4.85, [x, z] = this.parado ? [m, 6.2] : [m + 1.9, m];
    return [[-x, -z], [x, -z], [-x, z], [x, z]].map(([a, b]) => new Vector3(a, 0, b));
  }
  private juego: number[] = [];
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (s: number) => new Vector3((s & 7) - 3.5, 0, (s >> 3) - 3.5);

  private echa(o: Mesh, i: number, quien: 0 | 1) {
    o.position.copy(this.sitio(i)).setY(ALTO_R / 2 + 0.004);
    o.rotation.set(quien === 0 ? 0 : Math.PI, 0, 0);
  }
  private nueva(i: number, quien: 0 | 1): Mesh {
    const o = new Mesh(this.disco, this.piel);
    o.castShadow = o.receiveShadow = true;
    this.vivas.add(o);
    this.fichas.set(i, o);
    this.echa(o, i, quien);
    return o;
  }
  pon(v: VistaReversi, n: number) {
    this.e.apura();
    const u = v.ultima, sigue = !!u && n === this.n + 1 && this.fichas.size > 3 && !this.fichas.has(u.i);
    this.n = n;
    const faltan = v.t.filter((x) => x === null).length;
    this.quedan.forEach((q, a) => (q.count = Math.min(30, a === v.turno ? Math.ceil(faltan / 2) : Math.floor(faltan / 2))));
    v.t.forEach((x, i) => {
      const o = this.fichas.get(i);
      if (x === null) {
        o?.removeFromParent();
        this.fichas.delete(i);
      } else if (!o) this.nueva(i, x);
      else if (!sigue || !u.volteadas.includes(i)) this.echa(o, i, x);
    });
    if (!sigue) return this.e.pide();
    // la ficha nueva llega de su bandeja y las encerradas se voltean una tras otra, alejándose de ella
    const o = this.fichas.get(u.i)!, a = o.position.clone();
    o.position.copy(this.bandejas[u.quien].position).setY(0.9);
    this.lleva(o, a, { ms: 380, sube: 1.3, fin: () => mesaSonido.pieza() });
    u.volteadas.forEach((i) => {
      const f = this.fichas.get(i)!, p = this.sitio(i), eje = new Vector3(p.z - a.z, 0, a.x - p.x).normalize(), q0 = f.quaternion.clone(), y = f.position.y;
      const lejos = Math.max(Math.abs(p.x - a.x), Math.abs(p.z - a.z));
      this.e.anima(430, (k) => {
        f.quaternion.setFromAxisAngle(eje, suave(k) * Math.PI).multiply(q0);
        f.position.y = y + Math.sin(k * Math.PI) * 0.72;
      }, () => {
        this.echa(f, i, u.quien);
        mesaSonido.salto(lejos);
      }, 250 + lejos * 95);
    });
  }
  marca(libres: number[], ultima: number | null) {
    this.borraMarcas();
    if (ultima !== null) this.marcaEn("rastro", this.sitio(ultima), 0.97);
    libres.forEach((s) => this.marcaEn("punto", this.sitio(s), 0.95));
  }
}

// ---------------------------------------------------------------- el go
const R_GO = 0.478, ALTO_GO = 0.4;
const EN_ESPIRAL = (i: number, r: number, cabe: number) => {
  const k = i % cabe, q = r * Math.sqrt((k + 0.5) / cabe), t = k * 2.39996 + Math.floor(i / cabe) * 1.1;
  return [Math.cos(t) * q, Math.sin(t) * q] as const;
};

export class MesaGo extends MesaTablero {
  private piedras = new Map<number, { o: Mesh; de: 1 | 2 }>();
  private n = -1;
  private piedra: BufferGeometry;
  private colores: Material[];
  private sombraDe: Material;
  private fantasmas: MeshStandardMaterial[];
  private cuencos: Group[] = [];
  private tapas: Group[] = [];
  private presas: InstancedMesh[] = [];
  private duenos = new Group();
  private readonly orilla: number;

  constructor(e: Escena, readonly lineas: number) {
    super(e);
    const n = lineas, h = (n - 1) / 2, lado = n - 1 + 1.75;
    this.orilla = lado / 2;
    this.alturas = { parado: 63, ancho: 48 };
    this.dedoPx = 30;
    this.piedra = new SphereGeometry(R_GO, 30, 18).scale(1, ALTO_GO, 1).translate(0, R_GO * ALTO_GO, 0);
    this.colores = [this.m.liso("#191a1c", { pulido: 0.52, barniz: 0.35 }), this.m.liso("#f4efe4", { pulido: 0.68, barniz: 0.75 })];
    this.sombraDe = this.m.liso("#2a1b10", { pulido: 0.2 });
    this.fantasmas = ["#191a1c", "#f4efe4"].map((color) => new MeshStandardMaterial({ color, roughness: 0.4, transparent: true, opacity: 0.62 }));
    this.mete(reparte(losa(lado, lado, 0.95, { esquina: 0.08, canto: 0.05, y: 0 }), 9, { veta: "z" }), this.m.de("roble", { tinte: "#f2cd95", pulido: 0.45, relieve: 0.25, barniz: 0.2 }), { sombra: true });
    const raya = new MeshStandardMaterial({ color: "#3a2513", roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2 });
    this.propios.push(raya, ...this.fantasmas);
    const gs: BufferGeometry[] = [];
    for (let i = 0; i < n; i++) {
      gs.push(new PlaneGeometry(n - 1 + 0.034, 0.034).rotateX(-Math.PI / 2).translate(0, 0.004, i - h));
      gs.push(new PlaneGeometry(0.034, n - 1 + 0.034).rotateX(-Math.PI / 2).translate(i - h, 0.004, 0));
    }
    const c = n === 13 ? 3 : 2;
    for (const [x, z] of [[c, c], [n - 1 - c, c], [c, n - 1 - c], [n - 1 - c, n - 1 - c], [h, h]]) gs.push(new CircleGeometry(0.1, 24).rotateX(-Math.PI / 2).translate(x - h, 0.005, z - h));
    this.mete(junta(...gs), raya);
    // la mesa de madera, los cuencos con las piedras y las tapas donde caen las capturadas
    this.mesaDePiedra(n === 13 ? 11.5 : 9.2, -0.95).material = this.m.de("nogal", { tinte: "#a0917e", pulido: 0.46, barniz: 0.2, relieve: 0.3 });
    this.sombraBajo(lado, lado, -0.95);
    const madera = this.m.de("roble", { tinte: "#a06a42", pulido: 0.5, barniz: 0.4, relieve: 0.3 });
    const olla = reparte(torno([[0, 0], [0.62, 0], [0.98, 0.1], [1.24, 0.46], [1.27, 0.82], [1.1, 1.16], [1.02, 1.2], [0.94, 1.14], [1.06, 0.84], [1.0, 0.6], [0, 0.6]], 56), 2.4);
    const plato = reparte(torno([[0, 0], [0.8, 0], [1.08, 0.12], [1.16, 0.3], [1.08, 0.32], [0.98, 0.2], [0.7, 0.13], [0, 0.12]], 56), 2.4);
    for (const a of [0, 1]) {
      const c1 = new Group(), c2 = new Group();
      this.mete(olla, madera, { sombra: true, en: c1 });
      c1.add(muchas(this.piedra, a === 0 ? this.colores[0] : this.m.liso("#c9beab", { pulido: 0.6, barniz: 0.5 }), Array.from({ length: 21 }, (_, i) => {
        const [x, z] = EN_ESPIRAL(i, 0.56, 7);
        return { p: new Vector3(x, 0.56 + Math.floor(i / 7) * 0.17, z), r: [Math.sin(i * 3) * 0.42, 0, Math.cos(i * 5) * 0.42] as [number, number, number] };
      })));
      this.mete(plato, madera, { sombra: true, en: c2 });
      const presas = muchas(this.piedra, this.colores[1 - a], Array.from({ length: 60 }, (_, i) => {
        const [x, z] = EN_ESPIRAL(i, 0.66, 6);
        return { p: new Vector3(x, 0.13 + Math.floor(i / 6) * 0.3, z), r: [Math.sin(i * 7) * 0.12, 0, Math.cos(i * 4) * 0.12] as [number, number, number] };
      }));
      presas.count = 0;
      c2.add(presas);
      this.presas.push(presas);
      this.cuencos.push(c1);
      this.tapas.push(c2);
      this.fijo.add(c1, c2);
    }
    this.fijo.add(this.duenos);
    this.acomoda();
  }
  private propios: Material[] = [];
  private acomoda() {
    const q = this.orilla;
    [0, 1].forEach((a) => {
      const s = a === 0 ? 1 : -1;
      const [cx, cz, tx, tz] = this.parado ? [q - 1.5, q + 1.7, -q + 1.5, q + 1.7] : [q + 1.8, q - 1.5, q + 1.8, q - 4.3];
      this.cuencos[a].position.set(s * cx, -0.95, s * cz);
      this.tapas[a].position.set(s * tx, -0.95, s * tz);
    });
  }
  encuadra(o: Orillas, ms = 0) {
    this.acomoda();
    super.encuadra(o, ms);
  }
  protected puntos() {
    const m = this.orilla + 0.05, [x, z] = this.parado ? [m, m + 1.7] : [m + 2.2, m];
    return [[-x, -z], [x, -z], [-x, z], [x, z]].map(([a, b]) => new Vector3(a, 0, b));
  }
  private juego: number[] = [];
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (i: number) => new Vector3((i % this.lineas) - (this.lineas - 1) / 2, 0, Math.floor(i / this.lineas) - (this.lineas - 1) / 2);
  /** Cuántos píxeles hay entre línea y línea (si es poco, se confirma antes de poner). */
  paso() {
    const a = this.e.proyecta(this.sitio(0)), b = this.e.proyecta(this.sitio(1));
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  pon(v: VistaGo, n: number) {
    this.e.apura();
    const u = v.ultima, sigue = !!u && n === this.n + 1 && this.n >= 0;
    this.n = n;
    this.duenos.clear();
    for (const [i, p] of [...this.piedras]) {
      if (v.t[i] === p.de) continue;
      this.piedras.delete(i);
      if (sigue && u.comidas.includes(i)) {
        // la capturada vuela a la tapa de quien la capturó
        const a = this.tapas[u.quien].position.clone().setY(-0.4), k = u.comidas.indexOf(i);
        this.lleva(p.o, a, { ms: 420, sube: 1.7, espera: 300 + k * 35, fin: () => p.o.removeFromParent() });
      } else p.o.removeFromParent();
    }
    v.t.forEach((x, i) => {
      if (!x || this.piedras.has(i)) return;
      const o = new Mesh(this.piedra, this.colores[x - 1]);
      o.castShadow = o.receiveShadow = true;
      o.position.copy(this.sitio(i));
      this.vivas.add(o);
      this.piedras.set(i, { o, de: x });
      if (!sigue || i !== u.i) return;
      const a = o.position.clone();
      o.position.copy(this.cuencos[u.quien].position).setY(0.7);
      this.lleva(o, a, { ms: 360, sube: 1.2, fin: () => mesaSonido.pieza() });
    });
    const cuantas = () => this.presas.forEach((p, a) => (p.count = Math.min(60, v.capturadas[a])));
    if (sigue && u.comidas.length) this.luego(720, () => {
      cuantas();
      mesaSonido.comer();
      this.e.pide();
    });
    else cuantas();
    if (v.cuenta) {
      const { de, muertas } = v.cuenta, ficha = new CylinderGeometry(0.17, 0.17, 0.05, 24);
      de.forEach((q, i) => {
        if (!q || (v.t[i] && !muertas.includes(i))) return;
        const o = new Mesh(ficha, this.colores[q - 1]);
        o.position.copy(this.sitio(i)).setY(v.t[i] ? R_GO * ALTO_GO * 2 + 0.02 : 0.03);
        o.castShadow = o.receiveShadow = true;
        this.duenos.add(o);
      });
    }
    this.e.pide();
  }
  /** La última que se puso, y la piedra que se está por poner (transparente, con su aro). */
  marca(ultima: number | null, por: { i: number; quien: 0 | 1 } | null) {
    this.borraMarcas();
    if (ultima !== null) this.marcaEn("aro", this.sitio(ultima), 0.52, R_GO * ALTO_GO * 2 + 0.012);
    if (!por) return;
    const o = this.mete(this.piedra, this.fantasmas[por.quien], { en: this.marcas, recibe: false });
    o.position.copy(this.sitio(por.i));
    this.marcaEn("aro", this.sitio(por.i), 1.25, 0.02);
  }
  suelta() {
    super.suelta();
    this.propios.forEach((m) => m.dispose());
  }
}

// ---------------------------------------------------------------- el mancala
const PASO_M = 1.88, FILA = 1.13, R_HOYO = 0.82, X_GRANERO = 6.72;
const PIEDRAS_M = ["#a2452c", "#5f7d59", "#eadfc8", "#a2452c", "#71906a", "#e2cfae"] as const;
const PERFIL_HOYO: Perfil = [[1, -0.05], [0.955, -0.14], [0.88, -0.3], [0.7, -0.46], [0.44, -0.575], [0.18, -0.625], [0, -0.63]];
/** El lugar de cada piedra dentro de un hoyo: las primeras abajo, las demás encima. */
const EN_HOYO = Array.from({ length: 48 }, (_, j) => {
  const capa = Math.floor(j / 12), k = j % 12, dentro = k < 5;
  const t = dentro ? k * 1.2566 + 0.5 + capa : (k - 5) * 0.8976 + 0.2 + capa * 0.7;
  return new Vector3(Math.cos(t) * (dentro ? 0.27 : 0.52), (dentro ? -0.43 : -0.3) + capa * 0.3, Math.sin(t) * (dentro ? 0.27 : 0.52));
});
const EN_GRANERO = Array.from({ length: 96 }, (_, j) => {
  const capa = Math.floor(j / 18), k = (j * 7) % 18, x = (k % 3) - 1, z = Math.floor(k / 3) - 2.5;
  return new Vector3(x * 0.42 + Math.sin(j * 5) * 0.05, -0.43 + Math.abs(x) * 0.07 + (Math.abs(z) > 2 ? 0.08 : 0) + capa * 0.28, z * 0.5 + ((k % 3) % 2 ? 0.12 : -0.08));
});

export class MesaMancala extends MesaTablero {
  private piedras: Mesh[] = [];
  private en: Mesh[][] = [];
  private n = -1;
  private base = 0;
  private numeros = new Map<number, SpriteMaterial>();
  private letreros: Sprite[] = [];
  private oro = new MeshStandardMaterial({ color: "#ffd27a", emissive: "#ffb43c", emissiveIntensity: 1.4, roughness: 0.3, metalness: 0.4 });
  private aro = new TorusGeometry(R_HOYO + 0.045, 0.035, 10, 60).rotateX(Math.PI / 2);
  private canto = [0.24, 0.225, 0.25].map((r, i) => new SphereGeometry(r, 22, 16).scale(1.12 + i * 0.07, 0.74, 0.92 - i * 0.05));

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 66, ancho: 46 };
    this.dedoPx = 60;
    const hoyo = contorno(R_HOYO, R_HOYO), granero = contorno(0.88, 1.72, 3.4, 76);
    const huecos: { x: number; z: number; borde: Borde }[] = Array.from({ length: 14 }, (_, i) => ({ x: this.centro(i).x, z: this.centro(i).z, borde: i === 6 || i === 13 ? granero : hoyo }));
    const madera = { tinte: "#c6b39b", pulido: 0.52, relieve: 0.3 };
    this.mete(reparte(tabla(16.3, 5.75, 1.12, huecos, { esquina: 2.1, canto: 0.09, y: 0 }), 6.5), this.m.de("nogal", { ...madera, barniz: 0.45 }), { sombra: true });
    this.mete(junta(...huecos.map((h) => reparte(cuenco(h.borde, PERFIL_HOYO, 0.4), 6.5, { dx: h.x * 0.13, dy: h.z * 0.2 }).translate(h.x, 0, h.z))), this.m.de("nogal", { ...madera, sombras: true }));
    this.mesaDePiedra(10.4, -1.12, "#a49a8d");
    this.sombraBajo(16.3, 5.75, -1.12);
    for (let i = 0; i < 14; i++) {
      const s = new Sprite(this.numero(0)), c = this.centro(i);
      s.scale.setScalar(0.8);
      s.position.set(c.x, 0.3, i === 6 ? 2.42 : i === 13 ? -2.36 : c.z > 0 ? 2.5 : -2.36);
      this.letreros.push(s);
      this.fijo.add(s);
    }
    for (const t of PIEDRAS_M) this.tinta(t);
  }
  private tinta = (t: string) => this.m.de("marmol", { tinte: t, pulido: 0.74, relieve: 0.04, barniz: 0.85 });
  private centro = (i: number) => (i === GRANERO[0] ? new Vector3(X_GRANERO, 0, 0) : i === GRANERO[1] ? new Vector3(-X_GRANERO, 0, 0) : i < 6 ? new Vector3((i - 2.5) * PASO_M, 0, FILA) : new Vector3((9.5 - i) * PASO_M, 0, -FILA));
  private numero(n: number): SpriteMaterial {
    const ya = this.numeros.get(n);
    if (ya) return ya;
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const k = c.getContext("2d")!;
    k.fillStyle = "rgba(24,15,9,.86)";
    k.beginPath();
    k.arc(64, 64, 58, 0, Math.PI * 2);
    k.fill();
    k.fillStyle = "#f7e7c8";
    k.font = "700 76px Inter, system-ui, sans-serif";
    k.textAlign = "center";
    k.textBaseline = "middle";
    k.fillText(String(n), 64, 69);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    const m = new SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false });
    this.numeros.set(n, m);
    return m;
  }
  /** Con el teléfono parado, el tablero va a lo largo: tu granero queda cerca de ti. */
  mira(cenital: boolean, base = this.base, ms = 900) {
    this.base = base;
    super.mira(cenital, base + (this.parado ? 90 : 0), ms);
  }
  encuadra(o: Orillas, ms = 0) {
    this.giro = this.base + (this.parado ? 90 : 0);
    super.encuadra(o, ms);
  }
  protected puntos() {
    return [[-8.2, -2.95], [8.2, -2.95], [-8.2, 2.95], [8.2, 2.95]].map(([x, z]) => new Vector3(x, 0, z));
  }
  private juego: number[] = [];
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (i: number) => this.centro(i);
  private lugar = (h: number, j: number) => (h === 6 || h === 13 ? EN_GRANERO[Math.min(95, j)] : EN_HOYO[Math.min(47, j)]).clone().add(this.centro(h));

  pon(v: VistaMancala) {
    this.e.apura();
    const u = v.ultima, sigue = !!u && v.n === this.n + 1 && this.en[u.de]?.length === u.camino.length;
    this.n = v.n;
    if (!sigue) {
      const total = v.h.reduce((s, x) => s + x, 0);
      while (this.piedras.length < total) {
        const i = this.piedras.length, o = new Mesh(this.canto[i % 3], this.tinta(PIEDRAS_M[(i * 5 + Math.floor(i / 4)) % PIEDRAS_M.length]));
        o.castShadow = o.receiveShadow = true;
        o.rotation.set(Math.sin(i * 9) * 0.25, i * 2.4, Math.cos(i * 7) * 0.25);
        this.vivas.add(o);
        this.piedras.push(o);
      }
      let k = 0;
      this.en = v.h.map((n, h) => Array.from({ length: n }, (_, j) => {
        const o = this.piedras[k++];
        o.position.copy(this.lugar(h, j));
        return o;
      }));
      this.letreros.forEach((s, h) => (s.material = this.numero(v.h[h])));
      return this.e.pide();
    }
    // la mano levanta todas las del hoyo y va dejando una en cada parada
    const SALTO = 190, van = this.en[u.de], cuantas = this.en.map((l) => l.length);
    const pinta = (h: number, n: number) => (this.letreros[h].material = this.numero(n));
    this.en[u.de] = [];
    this.luego(110, () => pinta(u.de, 0));
    van.forEach((o, t) => {
      const h = u.camino[t], alto = (k: number) => this.centro(u.camino[k]).add(new Vector3(Math.cos(t * 2.4) * 0.26, 0.72 + (t % 3) * 0.16, Math.sin(t * 2.4) * 0.26));
      const camino = Array.from({ length: t + 1 }, (_, k) => (k < t ? alto(k) : this.lugar(h, this.en[h].length)));
      this.en[h].push(o);
      this.salta(o, camino, SALTO, { espera: 120, sube: 0.55 });
      const n = this.en[h].length;
      this.luego(120 + SALTO * (t + 1), () => {
        pinta(h, n);
        mesaSonido.canica(t % 8);
      });
    });
    cuantas.length = 0;
    let t = 120 + SALTO * van.length + 170;
    const guarda = (de: number[], g: number) => {
      const todas = de.flatMap((h) => this.en[h].splice(0).map((o) => ({ o, h })));
      todas.forEach(({ o }, k) => {
        const a = this.lugar(g, this.en[g].length);
        this.en[g].push(o);
        this.lleva(o, a, { ms: 430, sube: 1.5, espera: t + k * 26 });
      });
      const n = this.en[g].length;
      this.luego(t + 60, () => de.forEach((h) => pinta(h, 0)));
      this.luego(t + 430, () => {
        pinta(g, n);
        mesaSonido.comer();
      });
      t += 560;
    };
    if (u.captura) guarda(u.captura, GRANERO[u.a]);
    if (u.barrida) guarda(u.barrida.de, GRANERO[u.barrida.a]);
  }
  /** Los hoyos que puedes tocar brillan. */
  marca(libres: number[]) {
    this.borraMarcas();
    for (const i of libres) {
      const c = this.centro(i), o = this.mete(this.aro, this.oro, { en: this.marcas, recibe: false });
      o.position.set(c.x, 0.012, c.z);
      this.marcaEn("luz", c.setY(-0.56), 1.5);
    }
  }
  suelta() {
    super.suelta();
    this.oro.dispose();
    this.numeros.forEach((m) => {
      m.map?.dispose();
      m.dispose();
    });
  }
}
