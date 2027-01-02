/**
 * El reversi en 3D (diseño de Luis, 26-dic-2026; con vida desde el 1-ene-2027): fichas de dos caras sobre madera con líneas doradas. La que
 * se pone sale de su bandeja y pega seco; desde ella corre una ola por cada lado y las encerradas brincan y dan la vuelta al llegarles. Al
 * final se recogen todas y se reparten en orden, cada quien desde su orilla: así se ve cuánto tablero ganó cada uno.
 */
import { AdditiveBlending, CylinderGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, type BufferGeometry, type InstancedMesh, type Material, type Vector3 } from "three";
import type { LadoReversi, VistaReversi } from "@shared/mesa/reversi";
import { chispas } from "./destellos";
import { mezcla, suave, tramo, type Escena, type Orillas } from "./escena";
import { contorno, cuenco, junta, losa, marco, pinta, reparte, tabla, torno } from "./geometria";
import { reversiSonido as suena } from "./maderas-sonido";
import { Guion, MesaDeMadera, UNO, brinco, giroDe, muchas, vec } from "./maderas-vida";

const ALTO_R = 0.17, TINTAS_R = ["#1b1a1a", "#efe5d2"], ORO = "#ffcf7a", M4 = new Matrix4();
/** A qué altura descansa una ficha en su casilla, y cuántas volteadas hacen una ola grande. */
const PISO = ALTO_R / 2 + 0.004, GRANDE = 6;
const otro = (a: LadoReversi) => (1 - a) as LadoReversi;
const CARA = [giroDe(0, 0, 0), giroDe(Math.PI, 0, 0)];
/** Cómo se recuestan en la bandeja, unas sobre otras, enseñando su color. */
const RECUESTO = [giroDe(0, 0, 1.12), giroDe(Math.PI, 0, 1.12)];

export class MesaReversi extends MesaDeMadera<VistaReversi> {
  private fichas = new Map<number, Mesh>();
  private disco: BufferGeometry;
  private piel: Material;
  private bandejas: Group[] = [];
  private filas: InstancedMesh[] = [];
  private raya = new MeshBasicMaterial({ color: ORO, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3 });
  private bordes: Mesh[] = [];
  private frontera: Mesh | null = null;

  constructor(e: Escena) {
    super(e, 40);
    this.alturas = { parado: 60, ancho: 45 };
    // la ficha de dos caras: negra arriba y crema abajo (boca arriba o boca abajo según de quién es)
    const media = (tinte: string) => pinta(torno([[0, -ALTO_R / 2], [0.33, -ALTO_R / 2], [0.392, -ALTO_R / 2 + 0.012], [0.416, -ALTO_R / 2 + 0.042], [0.42, 0]], 52), tinte);
    this.disco = junta(media(TINTAS_R[1]), media(TINTAS_R[0]).rotateX(Math.PI));
    this.piel = this.m.liso("#ffffff", { pulido: 0.6, barniz: 0.55, sombras: true });
    const casillas = Array.from({ length: 64 }, (_, s) => reparte(losa(0.968, 0.968, 0.2, { esquina: 0.012, canto: 0.01, y: 0, fino: 2 }), 6, { dx: (s * 0.377) % 1, dy: (s * 0.613) % 1 }).translate((s & 7) - 3.5, 0, (s >> 3) - 3.5));
    // el paño es verde y claro: así se ven igual de bien las negras y las crema; por eso los puntos de «aquí puedes» van dorados
    (this.tintas.punto as MeshBasicMaterial).color.set("#ffd76a");
    this.mete(junta(...casillas), this.m.de("lino", { tinte: "#6f9a6a", pulido: 0.12, relieve: 0.4 }));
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
      const g = new Group(), fila = muchas(this.disco, this.piel, Array.from({ length: 30 }, () => ({ p: vec() })));
      this.mete(caja, madera, { sombra: true, en: g });
      this.mete(dentro, oscura, { en: g });
      g.add(fila);
      this.filas.push(fila);
      this.fila(a, 30);
      this.fijo.add(g);
      this.bandejas.push(g);
    }
    // el brillo que corre por los dos bordes cuando alguien gana una esquina
    const tira = new PlaneGeometry(1, 0.13).rotateX(-Math.PI / 2);
    for (let i = 0; i < 2; i++) this.bordes.push(this.mete(tira, this.raya, { recibe: false }));
    this.bordes.forEach((o) => (o.visible = false));
    this.acomoda();
  }
  /** Las bandejas van a los lados en pantalla ancha, y arriba y abajo con el teléfono parado. */
  private acomoda() {
    this.bandejas.forEach((g, a) => {
      const s = a === 0 ? 1 : -1;
      g.position.set(this.parado ? 0 : s * 6.35, 0, this.parado ? s * 5.95 : 0);
      // a los lados, las fichas enseñan su color hacia quien mira
      g.rotation.y = (this.parado ? 0 : Math.PI / 2 + (this.giro === 180 ? Math.PI : 0)) + (a === 0 ? 0 : Math.PI);
      g.updateMatrixWorld();
    });
  }
  encuadra(o: Orillas, ms = 0) {
    this.acomoda();
    super.encuadra(o, ms);
  }
  protected puntos() {
    const m = 4.85, [x, z] = this.parado ? [m, 6.2] : [m + 1.9, m];
    return [[-x, -z], [x, -z], [-x, z], [x, z]].map(([a, b]) => vec(a, 0, b));
  }
  private juego: number[] = [];
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (s: number) => vec((s & 7) - 3.5, 0, (s >> 3) - 3.5);

  // ---------------------------------------------------------------- poner
  private nueva(i: number): Mesh {
    const o = new Mesh(this.disco, this.piel);
    o.castShadow = o.receiveShadow = true;
    this.vivas.add(o);
    this.fichas.set(i, o);
    return o;
  }
  private echa(o: Mesh, i: number, quien: number) {
    o.position.copy(this.sitio(i)).setY(PISO);
    o.quaternion.copy(CARA[quien]);
  }
  /** La fila de fichas de una bandeja (`alza`: cuánto se levanta cada una). */
  private fila(a: number, cuantas: number, alza: (i: number) => number = () => 0) {
    const f = this.filas[a];
    f.count = Math.min(30, cuantas);
    for (let i = 0; i < f.count; i++) f.setMatrixAt(i, M4.compose(vec(-2.42 + i * 0.167, -0.03 + alza(i), 0), RECUESTO[a], UNO));
    f.instanceMatrix.needsUpdate = true;
  }
  private enFila(a: number, i: number) {
    const g = this.bandejas[a];
    return { p: vec(-2.42 + i * 0.167, -0.03, 0).applyQuaternion(g.quaternion).add(g.position), q: g.quaternion.clone().multiply(RECUESTO[a]) };
  }
  /** Las que le quedan a cada quien en su bandeja. */
  private porPoner(v: VistaReversi) {
    const faltan = v.t.filter((x) => x === null).length;
    return [0, 1].map((a) => (a === v.turno ? Math.ceil(faltan / 2) : Math.floor(faltan / 2)));
  }
  protected firma = (v: VistaReversi) => `${v.t.join()}|${v.turno}${v.fin}`;
  protected coloca(v: VistaReversi) {
    this.borraFrontera();
    for (const [i, o] of [...this.fichas]) {
      if (v.t[i] !== null) continue;
      o.removeFromParent();
      this.fichas.delete(i);
    }
    v.t.forEach((x, i) => x !== null && this.echa(this.fichas.get(i) ?? this.nueva(i), i, x));
    this.porPoner(v).forEach((n, a) => this.fila(a, n));
    this.bordes.forEach((o) => (o.visible = false));
    this.marcador(...v.cuenta);
  }

  // ---------------------------------------------------------------- una jugada
  protected relata(v: VistaReversi): Guion | null {
    const u = v.ultima;
    if (!u || this.fichas.has(u.i) || this.fichas.size !== v.cuenta[0] + v.cuenta[1] - 1 || !u.volteadas.every((i) => this.fichas.has(i))) return null;
    const g = new Guion(), n = this.n + 1, { quien } = u, a = this.sitio(u.i), rival = otro(quien), total = u.volteadas.length, grande = total >= GRANDE, cae = (u.i & 7) % 7 === 0 && (u.i >> 3) % 7 === 0;
    const r = this.cenital ? 0.8 : 1, estilo = n % 3, quedan = this.porPoner(v), dadas = u.paso ? 1 : 0;
    g.larga = grande || u.paso || v.fin;

    // sale de su bandeja, se asoma sobre la casilla y cae de golpe (en una esquina, más alto y con voltereta)
    const de = this.enFila(quien, quedan[quien] - dadas), ficha = this.nueva(u.i), alto = cae ? 1.55 : 0.92, llega = cae ? 380 : 320, pega = llega + 20 + (cae ? 105 : 85);
    const sube = de.p.clone().setY(de.p.y + 0.62), encima = a.clone().setY(alto);
    ficha.position.copy(de.p);
    ficha.quaternion.copy(de.q);
    this.fila(quien, quedan[quien] - dadas);
    if (dadas) this.fila(rival, quedan[rival] + 1);
    g.en(0, suena.saca);
    g.pista(0, 90, (k) => ficha.position.lerpVectors(de.p, sube, suave(k)));
    g.pista(80, llega, (k) => {
      const s = suave(k);
      ficha.position.lerpVectors(sube, encima, s).y += (cae ? 1.1 : 0.7) * brinco(k);
      ficha.quaternion.slerpQuaternions(de.q, CARA[quien], suave(tramo(k, 0.1, 0.85)));
      if (cae) ficha.quaternion.premultiply(giroDe(Math.PI * 2 * s, 0, 0));
    });
    g.pista(llega, pega, (k) => ficha.position.setY(k < 0.2 ? alto + 0.07 * (k / 0.2) : mezcla(alto + 0.07, PISO, ((k - 0.2) / 0.8) ** 2)));
    g.golpes.push([pega, cae ? 95 : 60]);
    g.en(pega, () => {
      suena.posa(cae ? 1.25 : 1);
      this.suma(quien, 1);
      this.sacude(cae ? 0.75 : grande ? 0.5 : 0.3);
      this.polvo.echa(a, { cuantas: cae ? 18 : 9, radio: 0.4, fuerza: cae ? 1.1 : 0.6, sube: 0.25, tam: 0.34, ms: 620, anillo: true, denso: 0.34 });
      this.brillos.pon(38, a.clone().setY(0.02), 1.9, ORO, 0.5);
    });
    g.pista(pega + 1, pega + 300, (k) => this.brillos.pon(38, a.clone().setY(0.02), 1.9 + k, ORO, 0.5 * (1 - k)));
    g.pista(pega + 3, pega + 120, (k) => ficha.position.setY(PISO + 0.035 * brinco(k)));
    // las que están pegadas a ella lo sienten (si es una esquina, todas)
    const quietas = [...this.fichas].filter(([i]) => i !== u.i && !u.volteadas.includes(i)).map(([i, o]) => ({ o, d: lejos(i, u.i) })).filter(({ d }) => d < (cae ? 9 : 2.5));
    g.pista(pega + 4, pega + 190, (k) => quietas.forEach(({ o, d }) => o.position.setY(PISO + ((cae ? 0.12 : 0.09) / d) * brinco(k))));
    if (cae) this.esquina(g, a, pega + 30, r);

    // la ola: todos los lados a la vez, de la más cercana a la más lejana
    const lados: string[] = [], dura = (grande ? 520 : 400) * r, anda = (grande ? 128 : 100) * r, sale0 = pega + 34;
    const olas = u.volteadas.map((i) => {
      const p = this.sitio(i), d = lejos(i, u.i), rumbo = vec(p.x - a.x, 0, p.z - a.z).divideScalar(d), cual = `${rumbo.x},${rumbo.z}`;
      if (!lados.includes(cual)) lados.push(cual);
      return { i, p, d, rumbo: rumbo.normalize(), t: sale0 + (d - 1) * anda + lados.indexOf(cual) * 19 * r };
    }).sort((x, y) => x.t - y.t);
    olas.forEach(({ i, p, d, rumbo, t }, j) => {
      const o = this.fichas.get(i)!, q0 = CARA[rival], vueltas = estilo === 2 ? 3 : 1, arriba = (grande ? 1.2 + d * 0.07 : 0.74) + (estilo === 2 ? 0.22 : 0), luz = p.clone().setY(0.02);
      // rodando hacia afuera, de lado como una cremallera, o con vuelta y media
      const eje = estilo === 1 ? rumbo.clone().multiplyScalar(d % 2 ? 1 : -1) : vec(rumbo.z, 0, -rumbo.x);
      if (d > 1) g.pista(t - 85, t, (k, s) => o.position.set(p.x + 0.022 * Math.sin(s * 0.16) * k, PISO + 0.02 * k, p.z + 0.022 * Math.cos(s * 0.19) * k));
      g.pista(t, t + dura, (k) => {
        o.position.set(p.x, PISO + arriba * brinco(k), p.z);
        o.quaternion.setFromAxisAngle(eje, Math.PI * vueltas * mezcla(k, suave(k), 0.5)).multiply(q0);
        this.brillos.pon(j, luz, 1.5, ORO, 0.85 * brinco(Math.min(1, k * 1.15)));
      });
      g.en(t + dura, () => {
        this.echa(o, i, quien);
        suena.voltea(j, grande ? 1.1 : 1);
        this.suma(quien, 1);
        this.suma(rival, -1);
      });
      g.pista(t + dura + 1, t + dura + 105 * r, (k) => o.position.setY(PISO + (grande ? 0.1 : 0.06) * brinco(k)));
    });
    let t = olas[olas.length - 1].t + dura;
    if (grande) {
      // de cerca, hasta que la última cae y todo el tablero cimbra
      g.en(pega + 1, () => this.ve([a, ...olas.map((x) => x.p)], 1.25, { ms: 520, baja: 9, giro: (this.sitio(u.i).x > 0 ? -1 : 1) * 7 }));
      const fin = t + 120 * r, todas = [...this.fichas.values()], suyas = new Set([ficha, ...olas.map((x) => this.fichas.get(x.i)!)]);
      g.golpes.push([fin, 70]);
      g.en(fin, () => {
        suena.cimbra();
        this.sacude(Math.min(1.3, 0.75 + total * 0.035));
        for (const [x, z] of [[-4.4, 0], [4.4, 0], [0, -4.4], [0, 4.4]]) this.polvo.echa(vec(x, 0.15, z), { cuantas: 9, radio: 2.6, fuerza: 0.5, sube: 0.45, tam: 0.5, ms: 900, denso: 0.3 });
        olas.slice(0, 30).forEach((x, j) => this.brillos.pon(j, x.p.clone().setY(0.02), 1.7, ORO, 0.9));
      });
      this.dice(g, fin, "tiro");
      g.pista(fin + 4, fin + 290, (k) => todas.forEach((o) => o.position.setY(PISO + (suyas.has(o as Mesh) ? 0.26 : 0.08) * brinco(k))));
      g.pista(fin + 4, fin + 560, (k) => olas.slice(0, 30).forEach((x, j) => this.brillos.pon(j, x.p.clone().setY(0.02), 1.7 + 0.5 * k, ORO, 0.9 * (1 - k))));
      g.en(fin + 470 * r, () => this.aleja(700));
      t = fin + 620 * r;
    }
    g.cortes.push([grande ? t - 620 * r : t, () => suena.voltea(Math.min(9, total))]);
    g.pista(t, t + 130, () => {});
    if (u.paso) this.pasa(g, rival, quedan, t + (grande ? 1120 : 260));
    return g;
  }

  /** El que no puede poner encoge los hombros (sus fichas brincan en fila) y le da una de las suyas al otro, que juega otra vez. */
  private pasa(g: Guion, quien: LadoReversi, quedan: number[], t: number) {
    const hay = quedan[quien] + 1, sigue = otro(quien), de = this.enFila(quien, hay - 1), a = this.enFila(sigue, quedan[sigue] - 1), lleva = new Mesh(this.disco, this.piel);
    lleva.castShadow = true;
    lleva.visible = false;
    this.vivas.add(lleva);
    g.cierres.push(() => lleva.removeFromParent());
    g.en(t, suena.pasa);
    this.dice(g, t, "pasa");
    g.pista(t, t + 425, (_k, s) => this.fila(quien, hay, (i) => 0.24 * brinco(tramo(s, t + i * (190 / hay), t + i * (190 / hay) + 230))));
    const va = t + 430, llega = va + 560;
    g.en(va, () => {
      this.fila(quien, hay - 1);
      lleva.visible = true;
    });
    g.pista(va, llega, (k) => {
      lleva.position.lerpVectors(de.p, a.p, suave(k)).y += 1.9 * brinco(k);
      lleva.quaternion.slerpQuaternions(de.q, a.q, suave(k));
    });
    g.en(llega, () => {
      lleva.visible = false;
      this.fila(sigue, quedan[sigue]);
      suena.posa(0.45);
    });
    g.pista(llega + 1, llega + 200, (k) => this.fila(sigue, quedan[sigue], (i) => (i > quedan[sigue] - 5 ? 0.09 * brinco(k) : 0)));
  }

  /** La esquina ganada: un brillo de oro corre por los dos bordes. */
  private esquina(g: Guion, a: Vector3, t: number, r: number) {
    const sx = Math.sign(a.x), sz = Math.sign(a.z), corre = 620 * r, largo = 8.2, e = 4.12;
    const punta = (i: number, x: number) => (i ? vec(sx * e, 0.2, sz * (e - x)) : vec(sx * (e - x), 0.2, sz * e));
    g.en(t, () => {
      suena.esquina();
      chispas(this.e, this.mancha, a.clone().setY(0.3), { cuantas: 26, fuerza: 1.25, tam: 0.34, ms: 900 });
      this.raya.opacity = 1;
      this.bordes.forEach((o) => (o.visible = true));
    });
    g.pista(t, t + corre, (k) => {
      const x = largo * suave(k);
      this.bordes.forEach((o, i) => {
        o.position.copy(punta(i, x / 2)).setY(0.18);
        o.rotation.y = i ? Math.PI / 2 : 0;
        o.scale.x = Math.max(0.01, x);
        for (let j = 0; j < 4; j++) this.brillos.pon(30 + i * 4 + j, punta(i, Math.max(0, x - j * 0.34)), 1.05 - j * 0.16, ORO, 0.8 - j * 0.18);
      });
    });
    g.pista(t + corre, t + corre + 420 * r, (k) => {
      this.raya.opacity = 1 - k;
      for (const i of [0, 1]) for (let j = 0; j < 4; j++) this.brillos.pon(30 + i * 4 + j, punta(i, largo - j * 0.34), 1.05 - j * 0.16 + k * 0.5, ORO, (0.8 - j * 0.18) * (1 - k));
    });
  }

  // ---------------------------------------------------------------- la cuenta del final
  /** Cada quien llena desde su orilla: la ficha `k` de `a` va en esta casilla. */
  private enOrden = (a: number, k: number) => (a === 0 ? (7 - (k >> 3)) * 8 + (k & 7) : (k >> 3) * 8 + 7 - (k & 7));
  /** Las fichas de cada quien en el orden en que se reparten, con su montoncito en la orilla. */
  private reparto(v: VistaReversi) {
    return [0, 1].map((a) => {
      const s = a === 0 ? 1 : -1, suyas = [...this.fichas].filter(([i]) => v.t[i] === a).sort(([i], [j]) => s * ((i & 7) - (j & 7)) || s * ((j >> 3) - (i >> 3))), sale: { o: Mesh; p: Vector3; pila: Vector3; nivel: number }[] = [];
      for (let c = 0, ya = 0; c < 8; c++) {
        const alto = Math.ceil((suyas.length - c) / 8);
        for (let nivel = 0; nivel < alto; nivel++, ya++) {
          const [i, o] = suyas[ya];
          sale[(alto - 1 - nivel) * 8 + c] = { o, nivel, p: this.sitio(i).setY(PISO), pila: vec(s * (c - 3.5), 0.17 + ALTO_R * (nivel + 0.5), s * 4.45) };
        }
      }
      return sale;
    });
  }
  private orden: ReturnType<MesaReversi["reparto"]> | null = null;
  protected relataFinal(v: VistaReversi): Guion {
    const g = new Guion(), son = (this.orden = this.reparto(v)), r = this.cenital ? 0.78 : 1, n = Math.max(...v.cuenta), menos = Math.min(...v.cuenta), gana = v.cuenta[0] === v.cuenta[1] ? null : v.cuenta[0] > v.cuenta[1] ? 0 : 1;
    g.larga = true;
    // se recogen: cada quien las suyas, en ocho montoncitos en su orilla
    const t0 = 260, junta = 360 * r, t1 = t0 + Math.ceil(n / 8) * 50 * r + junta + 110;
    g.en(t0, () => {
      suena.recoge(v.cuenta[0] + v.cuenta[1]);
      this.marcador(0, 0);
    });
    son.forEach((suyas, a) => suyas.forEach(({ o, p, pila, nivel }) => {
      const t = t0 + nivel * 50 * r;
      g.pista(t, t + junta, (k) => {
        o.position.lerpVectors(p, pila, suave(k)).y += (0.75 + nivel * 0.1) * brinco(k);
        o.quaternion.copy(CARA[a]);
      });
    }));
    // y se vuelven a poner, de una en una, con los dos números subiendo
    const cada = Math.min(70, 2000 / n) * r, vuela = (k: number) => (190 + (k >> 3) * 22) * r;
    son.forEach((suyas, a) => suyas.forEach(({ o, pila }, k) => {
      const t = t1 + k * cada, b = this.sitio(this.enOrden(a, k)).setY(PISO);
      g.pista(t, t + vuela(k), (x) => (o.position.lerpVectors(pila, b, x).y += 0.5 * brinco(x)));
      g.en(t + vuela(k), () => {
        suena.cuenta(k, k >= menos);
        this.suma(a as LadoReversi, 1);
      });
    }));
    let t = t1 + (n - 1) * cada + vuela(n - 1);
    // la frontera, y las que le sobran al que ganó brincan de alegría
    g.en(t + 60, () => {
      suena.frontera();
      this.trazaFrontera(v);
    });
    g.pista(t + 61, t + 380 * r, (k) => this.frontera?.geometry.setDrawRange(0, 6 * Math.ceil((k * this.frontera.geometry.getAttribute("position").count) / 6)));
    t += 300 * r;
    const brincan = gana === null ? son.flat().map((x, i) => ({ ...x, t: t + (i % 8) * 40 })) : son[gana].slice(menos).map((x, i, todas) => ({ ...x, t: t + i * Math.min(70, 640 / todas.length) * r }));
    brincan.forEach(({ o, t: va }, i) => {
      const casa = () => o.position.clone().setY(0.02);
      g.en(va, () => (i < 9 || i % 3 === 0) && suena.sobra(gana === null ? i % 8 : Math.round((i * 11) / Math.max(11, brincan.length))));
      g.pista(va, va + 340 * r, (k) => {
        o.position.setY(PISO + 0.55 * brinco(k));
        this.brillos.pon(i, casa(), 1.5, ORO, 0.9 * brinco(k));
      });
    });
    g.espera(480);
    return g;
  }
  protected resuelve(v: VistaReversi) {
    const son = this.orden ?? this.reparto(v);
    this.orden = null;
    this.fichas = new Map(son.flatMap((suyas, a) => suyas.map(({ o }, k) => [this.enOrden(a, k), o] as const)));
    son.forEach((suyas, a) => suyas.forEach(({ o }, k) => this.echa(o, this.enOrden(a, k), a)));
    this.trazaFrontera(v);
    this.marcador(...v.cuenta);
  }
  /** La raya de oro donde quedó cada quien. */
  private trazaFrontera(v: VistaReversi) {
    this.borraFrontera();
    const de = Array.from({ length: 64 }, () => -1), tiras: { x: number; g: BufferGeometry }[] = [];
    [0, 1].forEach((a) => Array.from({ length: v.cuenta[a] }, (_, k) => (de[this.enOrden(a, k)] = a)));
    for (let i = 0; i < 64; i++) {
      const x = (i & 7) - 3.5, z = (i >> 3) - 3.5;
      if ((i & 7) < 7 && de[i] !== de[i + 1]) tiras.push({ x: x + 0.5, g: new PlaneGeometry(0.12, 1.12).rotateX(-Math.PI / 2).translate(x + 0.5, 0.014, z) });
      if (i < 56 && de[i] !== de[i + 8]) tiras.push({ x, g: new PlaneGeometry(1.12, 0.12).rotateX(-Math.PI / 2).translate(x, 0.014, z + 0.5) });
    }
    if (!tiras.length) return;
    this.raya.opacity = 1;
    this.frontera = this.mete(junta(...tiras.sort((p, q) => p.x - q.x).map((q) => q.g)), this.raya, { recibe: false });
  }
  private borraFrontera() {
    this.frontera?.removeFromParent();
    this.frontera?.geometry.dispose();
    this.frontera = null;
  }

  // ---------------------------------------------------------------- las marcas
  marca(libres: number[], ultima: number | null) {
    this.borraMarcas();
    if (ultima !== null) this.brota(this.marcaEn("rastro", this.sitio(ultima), 0.97));
    libres.forEach((s, i) => this.brota(this.marcaEn("punto", this.sitio(s), 0.95), i * 12));
  }
  suelta() {
    super.suelta();
    this.borraFrontera();
    this.raya.dispose();
  }
}
const lejos = (i: number, j: number) => Math.max(Math.abs((i & 7) - (j & 7)), Math.abs((i >> 3) - (j >> 3)));
