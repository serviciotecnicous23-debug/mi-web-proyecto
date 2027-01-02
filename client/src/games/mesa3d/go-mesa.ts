/**
 * El go en 3D (diseño de Luis, 26-dic-2026; con vida desde el 1-ene-2027): tablero de madera clara, piedras en sus cuencos y las tapas donde
 * caen las capturadas. La piedra baja entre dos dedos, hace «tac» y se desliza hasta su cruce; el grupo que se queda con un solo lugar libre
 * tirita; el rodeado se afloja y vuela en hilera a la tapa de quien lo ganó, y al final se cuenta el tablero a la vista, región por región.
 */
import {
  CircleGeometry, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, SphereGeometry, type BufferGeometry, type Material, type Object3D, type Vector3,
} from "three";
import { PASA, cadena, vecinos, type VistaGo } from "@shared/mesa/go";
import { mezcla, sale, suave, tramo, type Escena, type Orillas } from "./escena";
import { junta, losa, reparte, torno } from "./geometria";
import { goSonido as suena } from "./maderas-sonido";
import { Guion, MesaDeMadera, UNO, amontona, brinco, giroDe, muchas, vec, type Sitio } from "./maderas-vida";

const R_GO = 0.478, CHATA = 0.4, MEDIA = R_GO * CHATA, M4 = new Matrix4(), NADA = new Quaternion(), LUCES = 64;
/** El resplandor de lo que gana cada quien: ámbar para las negras, blanco para las blancas. */
const LUZ = ["#ffb451", "#e9f0ff"];
/** Un grupo grande: la cámara acompaña. */
const GRANDE = 5;
/** La tapa: cuánto crece la de siempre, para que quepan bien las capturadas. */
const TAPA = 1.22;
type Presa = Sitio & { medio: Vector3 };
let PRESAS: Presa[] | null = null;
/** El montón de capturadas: primero llenan la tapa y, cuando ya no caben, se desparraman hacia el lado libre (+x). `p`: dónde va su base. */
function presas(): Presa[] {
  const fondo = (x: number, z: number) => {
    const r = Math.hypot(x, z) / TAPA;
    return r > 1.16 ? 0 : TAPA * (r < 0.7 ? 0.125 : r < 0.98 ? mezcla(0.13, 0.2, (r - 0.7) / 0.28) : r < 1.08 ? mezcla(0.2, 0.32, (r - 0.98) / 0.1) : 0.31);
  };
  const cuesta = (x: number, z: number) => {
    const r = Math.hypot(x, z);
    return r < 1 ? r * 0.2 : x > 1.9 ? 0.95 + (x - 1.9) * 0.12 : 9;
  };
  const CORRE = 1.3;
  return (PRESAS ??= amontona(60, R_GO, CHATA, [2.4, 1], (x, z) => fondo(x + CORRE, z), (x, z) => cuesta(x + CORRE, z)).map(({ p, q }) => {
    const medio = p.add(vec(CORRE));
    return { medio, p: medio.clone().sub(vec(0, MEDIA, 0).applyQuaternion(q)), q };
  }));
}
/** A qué altura descansa una piedra que se pone ahí, con las primeras `n` capturadas ya en su montón. */
const encima = (x: number, z: number, n: number) => presas().slice(0, n).reduce((y, { medio: c }) => {
  const d = (c.x - x) ** 2 + (c.z - z) ** 2;
  return d < 4 * R_GO * R_GO ? Math.max(y, c.y + CHATA * Math.sqrt(4 * R_GO * R_GO - d) - MEDIA) : y;
}, 0);
/** La media piedra de las blancas. */
const mediaPiedra = () => junta(new SphereGeometry(R_GO, 24, 16, 0, Math.PI), new CircleGeometry(R_GO, 30).rotateY(Math.PI)).scale(1, CHATA, 1).translate(0, MEDIA, 0);

export class MesaGo extends MesaDeMadera<VistaGo> {
  private piedras = new Map<number, { o: Mesh; de: 1 | 2 }>();
  private piedra: BufferGeometry;
  private media = mediaPiedra();
  private cerco = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private alerta = new MeshBasicMaterial({ color: "#d8552a", map: this.mancha, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  private colores: Material[];
  private fantasmas: MeshStandardMaterial[];
  private cuencos: Group[] = [];
  private tapas: Group[] = [];
  private presas: InstancedMesh[] = [];
  /** Las fichitas que dicen de quién es cada punto, y las seis y media de las blancas. */
  private duenos: InstancedMesh[] = [];
  private regalo: Mesh[] = [];
  private readonly orilla: number;
  private propios: Material[] = [];

  constructor(e: Escena, readonly lineas: number) {
    super(e, LUCES);
    const n = lineas, h = (n - 1) / 2, lado = n - 1 + 1.75;
    this.orilla = lado / 2;
    this.alturas = { parado: 63, ancho: 48 };
    this.dedoPx = 30;
    this.piedra = new SphereGeometry(R_GO, 30, 18).scale(1, CHATA, 1).translate(0, MEDIA, 0);
    this.colores = [this.m.liso("#191a1c", { pulido: 0.52, barniz: 0.35 }), this.m.liso("#f4efe4", { pulido: 0.68, barniz: 0.75 })];
    this.fantasmas = ["#191a1c", "#f4efe4"].map((color) => new MeshStandardMaterial({ color, roughness: 0.4, transparent: true, opacity: 0.62 }));
    this.mete(reparte(losa(lado, lado, 0.95, { esquina: 0.08, canto: 0.05, y: 0 }), 9, { veta: "z" }), this.m.de("roble", { tinte: "#f2cd95", pulido: 0.45, relieve: 0.25, barniz: 0.2 }), { sombra: true });
    const raya = new MeshStandardMaterial({ color: "#3a2513", roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2 });
    this.propios.push(raya, this.alerta, ...this.fantasmas);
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
    const plato = reparte(torno(([[0, 0], [0.8, 0], [1.08, 0.12], [1.16, 0.3], [1.08, 0.32], [0.98, 0.2], [0.7, 0.13], [0, 0.12]] as [number, number][]).map(([r, y]) => [r * TAPA, y * TAPA]), 56), 2.4);
    const ficha = new CylinderGeometry(0.17, 0.17, 0.05, 24);
    for (const a of [0, 1]) {
      const c1 = new Group(), c2 = new Group();
      this.mete(olla, madera, { sombra: true, en: c1 });
      c1.add(muchas(this.piedra, a === 0 ? this.colores[0] : this.m.liso("#c9beab", { pulido: 0.6, barniz: 0.5 }), Array.from({ length: 21 }, (_, i) => {
        const r = 0.56 * Math.sqrt(((i % 7) + 0.5) / 7), t = (i % 7) * 2.39996 + Math.floor(i / 7) * 1.1;
        return { p: vec(Math.cos(t) * r, 0.56 + Math.floor(i / 7) * 0.17, Math.sin(t) * r), q: giroDe(Math.sin(i * 3) * 0.42, 0, Math.cos(i * 5) * 0.42) };
      })));
      this.mete(plato, madera, { sombra: true, en: c2 });
      const suyas = muchas(this.piedra, this.colores[1 - a], presas());
      suyas.count = 0;
      c2.add(suyas);
      this.presas.push(suyas);
      this.cuencos.push(c1);
      this.tapas.push(c2);
      const d = muchas(ficha, this.colores[a], Array.from({ length: n * n }, () => ({ p: vec() })));
      this.duenos.push(d);
      this.fijo.add(c1, c2, d);
    }
    for (let j = 0; j < 7; j++) {
      const o = this.mete(j < 6 ? this.piedra : this.media, this.colores[1], { sombra: true });
      o.visible = false;
      this.regalo.push(o);
    }
    this.acomoda();
  }
  private acomoda() {
    const q = this.orilla;
    [0, 1].forEach((a) => {
      const s = a === 0 ? 1 : -1;
      const [cx, cz, tx, tz] = this.parado ? [q - 1.5, q + 1.7, -q + 1.5, q + 1.7] : [q + 1.8, q - 1.5, q + 1.8, q - 4.3];
      this.cuencos[a].position.set(s * cx, -0.95, s * cz);
      this.tapas[a].position.set(s * tx, -0.95, s * tz);
      // el lado libre de la tapa: hacia su cuenco con el teléfono parado, hacia el medio en pantalla ancha
      this.tapas[a].rotation.y = (a ? Math.PI : 0) + (this.parado ? 0 : Math.PI / 2);
      this.tapas[a].updateMatrixWorld();
    });
    this.regalo.forEach((o, j) => {
      const s = this.enRegalo(j);
      o.position.copy(s.p);
      o.quaternion.copy(s.q);
    });
  }
  encuadra(o: Orillas, ms = 0) {
    this.acomoda();
    super.encuadra(o, ms);
  }
  protected puntos() {
    const m = this.orilla + 0.05, [x, z] = this.parado ? [m, m + 1.7] : [m + 2.2, m];
    return [[-x, -z], [x, -z], [-x, z], [x, z]].map(([a, b]) => vec(a, 0, b));
  }
  private juego: number[] = [];
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (i: number) => vec((i % this.lineas) - (this.lineas - 1) / 2, 0, Math.floor(i / this.lineas) - (this.lineas - 1) / 2);
  /** Cuántos píxeles hay entre línea y línea (si es poco, se confirma antes de poner). */
  paso() {
    const a = this.e.proyecta(this.sitio(0)), b = this.e.proyecta(this.sitio(1));
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  // ---------------------------------------------------------------- poner
  private nueva(i: number, de: 1 | 2): Mesh {
    const o = new Mesh(this.piedra, this.colores[de - 1]);
    o.castShadow = o.receiveShadow = true;
    o.position.copy(this.sitio(i));
    this.vivas.add(o);
    this.piedras.set(i, { o, de });
    return o;
  }
  private quita(i: number) {
    this.piedras.get(i)?.o.removeFromParent();
    this.piedras.delete(i);
  }
  /** Un sitio de la tapa de `a`, visto desde la mesa. */
  private enTapa(a: number, s: Sitio): Sitio {
    const t = this.tapas[a];
    return { p: s.p.clone().applyQuaternion(t.quaternion).add(t.position), q: t.quaternion.clone().multiply(s.q) };
  }
  /** Las seis y media de las blancas, en dos filas junto a su tapa (encima de las `hay` capturadas que se hayan desparramado). */
  private enRegalo(j: number, hay = this.presas[1].count): Sitio {
    const x = 2 + Math.floor(j / 2) * 0.99, z = j % 2 ? 0.06 : -0.93;
    return this.enTapa(1, { p: vec(x, encima(x, z, hay), z), q: giroDe(0, j < 6 ? j * 1.3 : 0.4, 0) });
  }
  private dueno(i: number, de: number, tam: number) {
    this.duenos[de].setMatrixAt(i, M4.compose(this.sitio(i).setY(0.03), NADA, UNO.clone().setScalar(Math.max(0.0001, tam))));
    this.duenos[de].instanceMatrix.needsUpdate = true;
  }
  protected firma = (v: VistaGo) => `${v.t.join("")}|${v.turno}${v.pasos}${v.ganador}`;
  protected coloca(v: VistaGo) {
    for (const [i, p] of [...this.piedras]) if (v.t[i] !== p.de) this.quita(i);
    v.t.forEach((x, i) => {
      if (!x) return;
      const o = this.piedras.get(i)?.o ?? this.nueva(i, x);
      o.position.copy(this.sitio(i));
      o.quaternion.identity();
    });
    this.presas.forEach((p, a) => (p.count = Math.min(60, v.capturadas[a])));
    for (const a of [0, 1]) for (let i = 0; i < v.t.length; i++) this.dueno(i, a, 0);
    this.regalo.forEach((o) => (o.visible = false));
    this.marcador(...v.capturadas);
  }

  // ---------------------------------------------------------------- una jugada
  /** Una piedra inclinada que se apoya en el tablero por su orilla. */
  private apoya(o: Object3D, p: Vector3, eje: Vector3, incl: number, y = 0) {
    o.quaternion.setFromAxisAngle(eje, incl);
    o.position.copy(p).setY(p.y + y + Math.hypot(R_GO * Math.sin(incl), MEDIA * Math.cos(incl))).sub(vec(0, MEDIA, 0).applyQuaternion(o.quaternion));
  }
  /** Donde se pone la luz de una tapa: en su fondo, por debajo de las piedras. */
  private bajoTapa = (a: number) => this.tapas[a].position.clone().setY(-0.77);
  private boca = (a: number) => this.cuencos[a].position.clone().add(vec(0.12, 0.98, 0.1));
  protected relata(v: VistaGo): Guion | null {
    const u = v.ultima;
    if (!u || [...this.piedras.keys()].filter((i) => v.t[i] === 0).length !== u.comidas.length) return null;
    const g = new Guion(), { quien } = u, r = this.cenital ? 0.8 : 1;
    if (u.i === PASA) {
      g.larga = true;
      // los dos pases seguidos: las dos piedras a la vez, y se termina
      for (const a of v.ganador === null ? [quien] : [0, 1]) this.ofrece(g, a, r, a === quien);
      if (v.cuenta) this.dice(g, 250, "cuenta");
      return g;
    }
    if (this.piedras.has(u.i)) return null;
    const k = u.comidas.length, grande = k >= GRANDE, a = this.sitio(u.i), s = quien ? -1 : 1, o = this.nueva(u.i, (quien + 1) as 1 | 2);
    // baja entre dos dedos, toca con la orilla y se desliza un pelito hasta su cruce
    const de = this.boca(quien), corrida = a.clone().add(vec(Math.cos(u.i * 2.4) * 0.1, 0, s * 0.15)), eje = vec(-s, 0, Math.sin(u.i * 1.7) * 0.5).normalize(), INCL = 0.36, pega = 395;
    g.larga = k > 2;
    o.position.copy(de);
    g.en(0, suena.saca);
    g.pista(0, 300, (x) => {
      const h = suave(tramo(x, 0.16, 1)), y = mezcla(de.y, 0.6, h) + 0.72 * brinco(Math.min(1, x * 1.02));
      this.apoya(o, vec(mezcla(de.x, corrida.x, h), 0, mezcla(de.z, corrida.z, h)), eje, INCL * tramo(x, 0.2, 0.7), y);
    });
    g.pista(300, pega, (x) => this.apoya(o, corrida, eje, INCL, 0.6 * (1 - x * x)));
    g.golpes.push([pega, k ? (grande ? 85 : 65) : 42]);
    g.en(pega, () => {
      suena.tac(k ? 1.15 : 1);
      this.sacude(grande ? 0.55 : k ? 0.32 : 0.16);
      this.polvo.echa(a, { cuantas: 6, radio: 0.4, fuerza: 0.4, sube: 0.2, tam: 0.28, ms: 480, anillo: true, denso: 0.28 });
    });
    g.en(pega + 22, suena.desliza);
    g.pista(pega + 3, pega + 130, (x) => this.apoya(o, corrida.clone().lerp(a, sale(x)), eje, INCL * (1 - suave(tramo(x, 0, 0.85)))));
    g.pista(pega + 130, pega + 250, (x) => this.apoya(o, a, eje, 0.05 * Math.sin(x * Math.PI * 2) * (1 - x)));
    g.en(pega + 110, () => this.marca(u.i, null));
    if (!k) this.peligro(g, v, pega + 150, quien);
    else this.captura(g, v, pega + (grande ? 190 : 150), r);
    return g;
  }
  /** Los grupos del otro que se quedaron con un solo lugar libre tiritan una vez, y una luz se cierra sobre ese lugar. */
  private peligro(g: Guion, v: VistaGo, t: number, quien: 0 | 1) {
    const vistas = new Set<number>(), suyo = quien ? 1 : 2;
    let j = 0;
    for (const i of vecinos(v.n, v.ultima!.i)) {
      if (v.t[i] !== suyo || vistas.has(i)) continue;
      const c = cadena(v.t, v.n, i);
      c.piedras.forEach((p) => vistas.add(p));
      if (c.libres.length !== 1) continue;
      const libre = this.sitio(c.libres[0]).setY(0.014), luz = this.mete(this.cerco, this.alerta, { recibe: false });
      if (!j++) g.en(t, () => suena.tirita(400, 0.55));
      c.piedras.forEach((p) => g.pista(t, t + 440, (k, s) => this.tirita(p, s, Math.sin(k * Math.PI))));
      luz.position.copy(libre);
      luz.visible = false;
      g.cierres.push(() => luz.removeFromParent());
      g.pista(t, t + 560, (k) => {
        luz.visible = k < 1;
        luz.scale.setScalar(mezcla(2.4, 1.15, sale(k)));
        this.alerta.opacity = Math.min(1, k * 6, (1 - k) * 3.2);
      });
    }
  }
  private tirita(i: number, s: number, f: number) {
    const o = this.piedras.get(i)?.o;
    if (!o) return;
    o.position.copy(this.sitio(i)).add(vec(0.085 * f * Math.sin(s * 0.13 + i), 0.05 * f * Math.abs(Math.sin(s * 0.11 + i)), 0.075 * f * Math.cos(s * 0.145 + i * 2)));
    o.rotation.set(0.2 * f * Math.sin(s * 0.12 + i * 3), 0, 0.2 * f * Math.cos(s * 0.135 + i));
  }
  /** Vuela por el mismo camino que las demás —sube, va en hilera por el aire y cae en su sitio de la tapa—. */
  private vuela(g: Guion, o: Object3D, de: Vector3, por: Vector3, a: Sitio, t: number, ms: number, vueltas = 1) {
    const q0 = new Quaternion(), sobre = a.p.clone().setY(Math.max(1.5, por.y)), eje = vec(a.p.z - de.z, 0, de.x - a.p.x).normalize(), gira = new Quaternion();
    g.pista(t, t + ms, (k) => {
      const x = mezcla(k, suave(k), 0.4), y = 1 - x;
      o.position.set(0, 0, 0).addScaledVector(de, y * y * y).addScaledVector(por, 3 * y * y * x).addScaledVector(sobre, 3 * y * x * x).addScaledVector(a.p, x * x * x);
      o.quaternion.slerpQuaternions(q0, a.q, suave(k)).premultiply(gira.setFromAxisAngle(eje, -Math.PI * 2 * vueltas * suave(k)));
    });
  }
  /** El grupo rodeado tiembla, se afloja y se va piedra por piedra, desde la que quedó ahogada. */
  private captura(g: Guion, v: VistaGo, t: number, r: number) {
    const { comidas, quien, i: puesta } = v.ultima!, k = comidas.length, grande = k >= GRANDE, hay = v.capturadas[quien] - k, a = this.sitio(puesta);
    // en orden: las pegadas a la que se puso, luego las pegadas a esas…
    const suyas = new Set(comidas), orden: number[] = vecinos(v.n, puesta).filter((i) => suyas.has(i));
    for (let j = 0; j < orden.length; j++) for (const i of vecinos(v.n, orden[j])) if (suyas.has(i) && !orden.includes(i)) orden.push(i);
    const suelta = t + (grande ? 330 : 250) * r, cada = Math.max(45, Math.min(125, 1300 / k)) * r, dura = (grande ? 640 : 560) * r;
    g.en(t, () => {
      suena.tirita((suelta - t) * 1.05, grande ? 1 : 0.7);
      if (grande) this.ve([a, ...comidas.map((i) => this.sitio(i))], 1.35, { ms: 420, baja: 9 });
    });
    orden.forEach((i, j) => {
      g.pista(t, suelta, (x, s) => this.tirita(i, s, 0.35 + 0.95 * x));
      const { o } = this.piedras.get(i)!, p = this.sitio(i), alza = suelta + 90 * r + j * cada, sitio = this.enTapa(quien, presas()[Math.min(59, hay + j)]), luz = j % LUCES;
      // se afloja: se despega del tablero y cabecea hasta que le toca irse
      g.pista(suelta, alza, (x, s) => {
        const f = Math.min(1, (s - suelta) / 90);
        o.position.set(p.x, 0.07 * f, p.z);
        o.rotation.set(0.14 * f * Math.sin(s * 0.021 + i), 0, 0.14 * f * Math.cos(s * 0.019 + i * 2));
      });
      g.en(alza, () => suena.alza(j));
      const por = a.clone().lerp(p, 0.35).setY(1.75);
      this.vuela(g, o, p.clone().setY(0.07), por, sitio, alza, dura);
      g.pista(alza, alza + 560, (x) => this.brillos.pon(luz, p.clone().setY(0.02), 1.25 - 0.35 * x, "#ffe2a6", 0.62 * (1 - x) ** 1.5));
      g.en(alza + dura, () => {
        this.quita(i);
        this.presas[quien].count = Math.min(60, hay + j + 1);
        this.suma(quien, 1);
        suena.cae(j, Math.min(1.15, 0.85 + j * 0.03));
      });
    });
    const fin = suelta + 90 * r + (k - 1) * cada + dura;
    if (grande) {
      g.lentas.push([suelta - 20, suelta + 60, 0.45]);
      g.en(suelta + 90 * r + 2 * cada, () => this.aleja(620));
      const centro = this.bajoTapa(quien);
      g.en(fin + 30, () => {
        suena.grande(k);
        this.sacude(Math.min(0.9, 0.4 + k * 0.03));
      });
      g.pista(fin + 30, fin + 480, (x) => this.brillos.pon(LUCES - 1, centro, 3.5 + x, "#ffd98a", 0.85 * (1 - x)));
    }
    g.en(suelta, suena.afloja);
    g.cortes.push([fin, () => suena.cae(5)]);
    g.pista(fin, fin + 130, () => {});
  }
  /** Pasar: la piedra se ofrece sobre la tapa, la toca con suavidad y vuelve a su cuenco. */
  private ofrece(g: Guion, a: number, r: number, conSonido: boolean) {
    const o = new Mesh(this.piedra, this.colores[a]), de = this.boca(a), tapa = this.enTapa(a, { p: vec(0.95, Math.max(0.3, encima(0.95, 0, this.presas[a].count)), 0), q: NADA }).p, arriba = tapa.clone().setY(tapa.y + 0.95), va = 380 * r, toca = va + 190 * r, vuelve = toca + 130 * r, fin = vuelve + 400 * r;
    o.castShadow = true;
    o.position.copy(de);
    this.vivas.add(o);
    g.cierres.push(() => o.removeFromParent());
    if (conSonido) {
      g.en(90, suena.ofrece);
      g.en(toca, suena.toca);
      g.en(fin, suena.saca);
    }
    g.pista(0, va, (k) => (o.position.lerpVectors(de, arriba, suave(k)).y += 0.5 * brinco(k)));
    g.pista(va, toca, (k) => o.position.lerpVectors(arriba, tapa, suave(k)));
    g.pista(toca, toca + 420, (k) => this.brillos.pon(a, this.bajoTapa(a), 3.4 + k * 0.7, LUZ[a], 0.6 * (1 - k)));
    g.pista(toca + 40, vuelve, (k) => o.position.lerpVectors(tapa, arriba, suave(k)));
    g.pista(vuelve, fin, (k) => (o.position.lerpVectors(arriba, de, suave(k)).y += 0.5 * brinco(k)));
    g.pista(fin, fin + 120, (k) => o.position.setY(de.y - 0.3 * k));
  }

  // ---------------------------------------------------------------- la cuenta del final
  /** Los trozos del tablero que son de alguien, cada uno en el orden en que se enciende. */
  private regiones(v: VistaGo) {
    const { de } = v.cuenta!, vistos = new Set<number>(), son: { a: number; puntos: number[] }[] = [];
    // se empieza por la orilla de cada quien
    const orden = de.map((_, i) => i).sort((i, j) => j - i);
    for (const a of [0, 1]) {
      for (const i of a ? [...orden].reverse() : orden) {
        if (de[i] !== a + 1 || vistos.has(i)) continue;
        const puntos = [i];
        vistos.add(i);
        for (let k = 0; k < puntos.length; k++) for (const j of vecinos(v.n, puntos[k])) if (de[j] === a + 1 && !vistos.has(j)) (vistos.add(j), puntos.push(j));
        son.push({ a, puntos });
      }
    }
    // un trozo de cada quien, los grandes primero
    const de2 = [0, 1].map((a) => son.filter((x) => x.a === a).sort((x, y) => y.puntos.length - x.puntos.length));
    return Array.from({ length: Math.max(de2[0].length, de2[1].length) }, (_, k) => [de2[0][k], de2[1][k]].filter((x) => !!x)).flat();
  }
  protected relataFinal(v: VistaGo): Guion {
    const g = new Guion(), r = this.cenital ? 0.8 : 1, n = this.n;
    g.larga = true;
    if (!v.cuenta) return this.festeja(g, v);
    this.marcador(0, 0);
    const { muertas, puntos } = v.cuenta, gana = puntos[0] > puntos[1] ? 0 : 1;
    let t = 220;
    this.dice(g, 60, "cuenta", n);
    // las muertas se aflojan y se van a la tapa del otro
    if (muertas.length) {
      const cada = Math.min(80, 640 / muertas.length) * r, va = t + 300 * r, hay = [...v.capturadas];
      g.en(t, () => suena.tirita(300, 0.7));
      muertas.forEach((i, j) => {
        const { o, de } = this.piedras.get(i)!, a = 2 - de, p = this.sitio(i), lugar = Math.min(59, hay[a]++), alza = va + j * cada;
        g.pista(t, alza, (x, s) => this.tirita(i, s, 0.4 + 0.6 * tramo(s, t, va)));
        this.vuela(g, o, p, p.clone().lerp(this.tapas[a].position, 0.2).setY(1.7), this.enTapa(a, presas()[lugar]), alza, 480 * r);
        g.pista(alza, alza + 420, (x) => this.brillos.pon(j % LUCES, p.clone().setY(0.02), 1.2, "#ffe6b0", 0.6 * (1 - x)));
        g.en(alza + 480 * r, () => {
          this.quita(i);
          this.presas[a].count = Math.min(60, lugar + 1);
          suena.cae(j, 0.75);
        });
      });
      t = va + (muertas.length - 1) * cada + 340 * r;
    }
    // el tablero se enciende región por región, y el número sube con cada punto
    const regiones = this.regiones(v), total = regiones.reduce((s, x) => s + x.puntos.length, 0), entre = Math.min(110, 700 / regiones.length) * r, cada = Math.min(34, 1900 / total) * r, suenaCada = Math.max(1, Math.ceil(48 / cada));
    let j = 0;
    const vivas = new Set(muertas);
    for (const { a, puntos: ps } of regiones) {
      ps.forEach((i, k) => {
        const luz = j % (LUCES - 2), en = t + k * cada, p = this.sitio(i), piedra = v.t[i] && !vivas.has(i);
        j++;
        g.en(en, () => {
          this.suma(a as 0 | 1, 1);
          if (k % suenaCada === 0) suena.punto(k / suenaCada, a === 1);
        });
        g.pista(en, en + 260, (x) => {
          if (piedra) this.piedras.get(i)?.o.position.setY(0.2 * brinco(x));
          else this.dueno(i, a, x < 0.6 ? 1.5 * suave(x / 0.6) : mezcla(1.5, 1, (x - 0.6) / 0.4));
        });
        g.pista(en, en + 400, (x) => this.brillos.pon(luz, p.clone().setY(0.02), 1.2, LUZ[a], (piedra ? 0.26 : 0.5) * brinco(Math.min(1, x * 0.72 + 0.28))));
      });
      t += ps.length * cada + entre;
    }
    // y lo que llevan las blancas por jugar segundas: seis piedras y media
    t += 120 * r;
    this.dice(g, t, "seis", n);
    const boca = this.boca(1), hay = v.capturadas[1] + muertas.filter((i) => v.t[i] === 1).length;
    this.regalo.forEach((o, k) => {
      const s = this.enRegalo(k, hay), sale0 = t + k * 95 * r, llega = sale0 + 300 * r;
      g.en(sale0, () => (o.visible = true));
      g.pista(sale0, llega, (x) => {
        o.position.lerpVectors(boca, s.p, suave(x)).y += 0.8 * brinco(x);
        o.quaternion.slerpQuaternions(NADA, s.q, x);
      });
      g.en(llega, () => {
        this.suma(1, k < 6 ? 1 : 0.5);
        if (k < 6) suena.cae(k, 0.8);
        else suena.medio();
      });
    });
    t += (6 * 95 + 300) * r + 260;
    // brilla el tablero de quien ganó
    const suyos = regiones.filter((x) => x.a === gana).flatMap((x) => x.puntos), salta = Math.min(14, 520 / suyos.length);
    g.en(t, suena.gana);
    suyos.forEach((i, k) => {
      const en = t + k * salta, p = this.sitio(i), piedra = v.t[i] && !vivas.has(i);
      g.pista(en, en + 320, (x) => {
        if (piedra) this.piedras.get(i)?.o.position.setY(0.34 * brinco(x));
        else this.dueno(i, gana, 1 + 0.6 * brinco(x));
        if (k % Math.ceil(suyos.length / 60) === 0) this.brillos.pon(Math.floor(k / Math.ceil(suyos.length / 60)), p.clone().setY(0.02), 1.35, LUZ[gana], 0.55 * brinco(x));
      });
    });
    g.espera(420);
    return g;
  }
  /** «Captura»: las cinco que ganó se levantan en su tapa, una por una. */
  private festeja(g: Guion, v: VistaGo): Guion {
    const a = v.ganador ?? 0, son = Math.min(60, v.capturadas[a]), desde = Math.max(0, son - 5), m = this.presas[a], centro = this.bajoTapa(a), t0 = 260;
    const pon = (j: number, y: number) => {
      const s = presas()[j];
      m.setMatrixAt(j, M4.compose(s.p.clone().setY(s.p.y + y), s.q, UNO));
      m.instanceMatrix.needsUpdate = true;
    };
    for (let j = desde; j < son; j++) {
      const t = t0 + (j - desde) * 150;
      g.en(t, () => suena.cae(3 + j - desde, 1));
      g.pista(t, t + 380, (k) => pon(j, 0.75 * brinco(k)));
    }
    const fin = t0 + 5 * 150;
    g.en(fin, suena.gana);
    g.pista(fin, fin + 420, (k) => Array.from({ length: son - desde }, (_, j) => pon(desde + j, 0.5 * brinco(k))));
    g.pista(t0, fin + 700, (k) => this.brillos.pon(0, centro, 4.2, LUZ[a], 0.9 * Math.sin(k * Math.PI)));
    g.cierres.push(() => Array.from({ length: son }, (_, j) => pon(j, 0)));
    g.espera(300);
    return g;
  }
  /** Ya contada: las muertas en su tapa, cada punto con su dueño y las seis y media de las blancas sobre la mesa. */
  protected resuelve(v: VistaGo) {
    this.coloca(v);
    if (!v.cuenta) return;
    const { de, muertas, puntos } = v.cuenta, hay = [...v.capturadas];
    for (const i of muertas) {
      hay[2 - v.t[i]]++;
      this.quita(i);
    }
    this.presas.forEach((p, a) => (p.count = Math.min(60, hay[a])));
    de.forEach((q, i) => q && !this.piedras.has(i) && this.dueno(i, q - 1, 1));
    this.regalo.forEach((o) => (o.visible = true));
    this.acomoda();
    this.marcador(...puntos);
  }

  // ---------------------------------------------------------------- las marcas
  private conAro: number | null = null;
  /** La última que se puso, y la piedra que se está por poner (transparente, con su aro). */
  marca(ultima: number | null, por: { i: number; quien: 0 | 1 } | null) {
    this.borraMarcas();
    if (ultima !== null) {
      const o = this.marcaEn("aro", this.sitio(ultima), 0.52, MEDIA * 2 + 0.012);
      if (ultima !== this.conAro) this.brota(o);
    }
    this.conAro = ultima;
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
