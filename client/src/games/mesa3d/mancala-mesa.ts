/**
 * El mancala en 3D (diseño de Luis, 26-dic-2026; con vida desde el 1-ene-2027): semillas de piedra en hoyos de madera. El puñado se levanta
 * junto y va dejando una en cada hoyo, que cae, rebota y empuja a las otras; la captura salta en un arco grande y llueve en el granero, y al
 * final lo que queda se barre hoyo por hoyo y los dos graneros cuentan a la vez.
 */
import { Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from "three";
import { GRANERO, type VistaMancala } from "@shared/mesa/mancala";
import { chispas } from "./destellos";
import { mezcla, sale, suave, tramo, type Escena, type Orillas } from "./escena";
import { contorno, cuenco, junta, reparte, tabla, type Borde, type Perfil } from "./geometria";
import { mancalaSonido as suena } from "./maderas-sonido";
import { Cifra, Guion, MesaDeMadera, amontona, brinco, giroDe, vec, type Sitio } from "./maderas-vida";

const PASO_M = 1.88, FILA = 1.13, R_HOYO = 0.82, X_GRANERO = 6.72, ANCHO_G = 0.88, LARGO_G = 1.72, CURVA_G = 3.4;
const PIEDRAS_M = ["#a2452c", "#5f7d59", "#eadfc8", "#a2452c", "#71906a", "#e2cfae"] as const, ORO = "#ffcf73";
const PERFIL_HOYO: Perfil = [[1, -0.05], [0.955, -0.14], [0.88, -0.3], [0.7, -0.46], [0.44, -0.575], [0.18, -0.625], [0, -0.63]];
/** Lo hondo de un hoyo a esa parte de su ancho (0 en el medio, 1 en el borde). */
const hondo = (f: number) => {
  if (f >= 1) return 0;
  const i = PERFIL_HOYO.findIndex(([r]) => r <= f), [r0, y0] = PERFIL_HOYO[i], [r1, y1] = PERFIL_HOYO[Math.max(0, i - 1)];
  return r1 > r0 ? mezcla(y0, y1, (f - r0) / (r1 - r0)) : y0;
};
/** Dónde descansa cada semilla de un hoyo y de un granero, unas sobre otras. */
let EN_HOYO: Sitio[] | null = null, EN_GRANERO: Sitio[] | null = null;
const R_SEMILLA = 0.245, CHATA = 0.735;
const enHoyo = () => (EN_HOYO ??= amontona(30, R_SEMILLA, CHATA, [0.6, 0.6], (x, z) => hondo(Math.hypot(x, z) / R_HOYO), (x, z) => (Math.hypot(x, z) > 0.62 ? 9 : 0)));
const parte = (x: number, z: number) => (Math.abs(x / ANCHO_G) ** CURVA_G + Math.abs(z / LARGO_G) ** CURVA_G) ** (1 / CURVA_G);
const enGranero = () => (EN_GRANERO ??= amontona(73, R_SEMILLA, CHATA, [0.66, 1.48], (x, z) => hondo(parte(x, z)), (x, z) => (parte(x, z) > 0.86 ? 9 : 0.03 * Math.abs(z))));
/** La semilla `j` de un puñado de `n`, apretadas en la mano (la última es la de más abajo). */
function enMano(j: number, n: number, giro: number): Vector3 {
  if (n < 2) return vec();
  const y = 1 - (2 * (j + 0.5)) / n, r = Math.sqrt(1 - y * y), t = j * 2.39996 + giro, tam = 0.1 + 0.115 * Math.sqrt(n - 1);
  return vec(Math.cos(t) * r * tam, y * tam * 0.8, Math.sin(t) * r * tam);
}
type Parada = { t: number; p: Vector3 };
const ALTO_MANO = 1.05;
/** Por dónde va la mano en ese momento, de parada en parada. */
function mano(ps: Parada[], s: number): Vector3 {
  const i = ps.findIndex((x) => x.t > s);
  if (i <= 0) return ps[i < 0 ? ps.length - 1 : 0].p.clone().setY(ALTO_MANO);
  const a = ps[i - 1], b = ps[i], k = (s - a.t) / (b.t - a.t);
  return a.p.clone().lerp(b.p, suave(k)).setY(ALTO_MANO + 0.16 * brinco(k));
}

export class MesaMancala extends MesaDeMadera<VistaMancala> {
  private piedras: Mesh[] = [];
  /** Las semillas de cada hoyo, en el orden en que cayeron. */
  private en: Mesh[][] = [];
  private base = 0;
  private cifras: Cifra[] = [];
  /** Cómo quedó la mesa antes de barrer lo último (eso se ve en la cuenta). */
  private previa: number[] | null = null;
  private oro = new MeshStandardMaterial({ color: "#ffd27a", emissive: "#ffb43c", emissiveIntensity: 1.4, roughness: 0.3, metalness: 0.4 });
  private aro = new TorusGeometry(R_HOYO + 0.045, 0.035, 10, 60).rotateX(Math.PI / 2);
  private canto = [0.24, 0.225, 0.25].map((r, i) => new SphereGeometry(r, 22, 16).scale(1.12 + i * 0.07, 0.74, 0.92 - i * 0.05));

  constructor(e: Escena) {
    super(e, 40);
    this.alturas = { parado: 66, ancho: 46 };
    this.dedoPx = 60;
    const hoyo = contorno(R_HOYO, R_HOYO), granero = contorno(ANCHO_G, LARGO_G, CURVA_G, 76);
    const huecos: { x: number; z: number; borde: Borde }[] = Array.from({ length: 14 }, (_, i) => ({ x: this.centro(i).x, z: this.centro(i).z, borde: i === 6 || i === 13 ? granero : hoyo }));
    const madera = { tinte: "#c6b39b", pulido: 0.52, relieve: 0.3 };
    this.mete(reparte(tabla(16.3, 5.75, 1.12, huecos, { esquina: 2.1, canto: 0.09, y: 0 }), 6.5), this.m.de("nogal", { ...madera, barniz: 0.45 }), { sombra: true });
    this.mete(junta(...huecos.map((h) => reparte(cuenco(h.borde, PERFIL_HOYO, 0.4), 6.5, { dx: h.x * 0.13, dy: h.z * 0.2 }).translate(h.x, 0, h.z))), this.m.de("nogal", { ...madera, sombras: true }));
    this.mesaDePiedra(10.4, -1.12, "#a49a8d");
    this.sombraBajo(16.3, 5.75, -1.12);
    for (let i = 0; i < 14; i++) {
      const s = new Cifra(e, 0.8), c = this.centro(i);
      s.o.position.set(c.x, 0.3, i === 6 ? 2.42 : i === 13 ? -2.36 : c.z > 0 ? 2.5 : -2.36);
      this.cifras.push(s);
      this.fijo.add(s.o);
    }
    for (const t of PIEDRAS_M) this.tinta(t);
  }
  private tinta = (t: string) => this.m.de("marmol", { tinte: t, pulido: 0.74, relieve: 0.04, barniz: 0.85 });
  private centro = (i: number) => (i === GRANERO[0] ? vec(X_GRANERO, 0, 0) : i === GRANERO[1] ? vec(-X_GRANERO, 0, 0) : i < 6 ? vec((i - 2.5) * PASO_M, 0, FILA) : vec((9.5 - i) * PASO_M, 0, -FILA));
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
    return [[-8.2, -2.95], [8.2, -2.95], [-8.2, 2.95], [8.2, 2.95]].map(([x, z]) => vec(x, 0, z));
  }
  private juego: number[] = [];
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (i: number) => this.centro(i);

  // ---------------------------------------------------------------- poner
  /** Dónde descansa la semilla `j` del hoyo `h` (cada hoyo, con su montón girado a su manera). */
  private lugar(h: number, j: number): Sitio {
    const g = h === 6 || h === 13, todos = g ? enGranero() : enHoyo(), s = todos[Math.min(todos.length - 1, j)], q = giroDe(0, g ? (h === 13 ? Math.PI : 0) : h * 1.3, 0);
    return { p: s.p.clone().applyQuaternion(q).add(this.centro(h)).add(vec(0, Math.max(0, j - todos.length + 1) * 0.05)), q: q.multiply(s.q) };
  }
  private echa(o: Mesh, h: number, j: number) {
    const s = this.lugar(h, j);
    o.position.copy(s.p);
    o.quaternion.copy(s.q);
  }
  private reparte(h: number[]) {
    if (!this.en.length || h.some((n, i) => this.en[i].length !== n)) {
      const total = h.reduce((s, x) => s + x, 0);
      this.piedras.splice(total).forEach((o) => o.removeFromParent());
      while (this.piedras.length < total) {
        const i = this.piedras.length, o = new Mesh(this.canto[i % 3], this.tinta(PIEDRAS_M[(i * 5 + Math.floor(i / 4)) % PIEDRAS_M.length]));
        o.castShadow = o.receiveShadow = true;
        this.vivas.add(o);
        this.piedras.push(o);
      }
      let k = 0;
      this.en = h.map((n) => Array.from({ length: n }, () => this.piedras[k++]));
    }
    this.en.forEach((l, i) => l.forEach((o, j) => this.echa(o, i, j)));
  }
  protected firma = (v: VistaMancala) => `${v.h.join()}|${v.turno}${v.fin}`;
  protected coloca(v: VistaMancala) {
    if (!v.fin) this.previa = null;
    const h = this.previa ?? v.h;
    this.reparte(h);
    this.cifras.forEach((c, i) => c.pon(h[i], { brinca: false }));
    this.marcador(h[GRANERO[0]], h[GRANERO[1]]);
  }

  // ---------------------------------------------------------------- sembrar
  /** Cae en el hoyo `h`, encima de las `hay` que tiene: rebota, empuja a las de al lado y en ese instante pasa lo demás (`alCaer`). */
  private cae(g: Guion, o: Mesh, h: number, hay: number, t: number, ms: number, alto: number, alCaer: () => void) {
    const s = this.lugar(h, hay), cae = t + ms, suyas = this.en[h].slice(-7).map((x, i, l) => ({ o: x, s: this.lugar(h, hay - l.length + i) }));
    let p0: Vector3 | null = null, q0: Quaternion | null = null;
    g.pista(t, cae, (k) => {
      p0 ??= o.position.clone();
      q0 ??= o.quaternion.clone();
      o.position.lerpVectors(p0, s.p, k).setY(mezcla(p0.y, s.p.y, k * k));
      o.quaternion.slerpQuaternions(q0, s.q, k);
    });
    g.en(cae, alCaer);
    const t1 = cae + 70 + alto * 420, t2 = t1 + 60 + alto * 90;
    g.pista(cae + 1, t1, (k) => o.position.copy(s.p).setY(s.p.y + alto * brinco(k)));
    g.pista(t1, t2, (k) => o.position.copy(s.p).setY(s.p.y + alto * 0.26 * brinco(k)));
    g.pista(cae + 1, cae + 150, (k) => suyas.forEach((x) => {
      const d = x.s.p.clone().sub(s.p).setY(0), lejos = Math.max(0.3, d.length());
      x.o.position.copy(x.s.p).addScaledVector(d, (0.05 * brinco(k)) / lejos).y += (0.018 / lejos) * brinco(k);
    }));
  }
  /** Una luz sobre el hoyo o el granero `h` (`f`: su fuerza). */
  private luz(h: number, f: number, desde = 30, tam = 1) {
    const c = this.centro(h).setY(0.03);
    if (h !== 6 && h !== 13) return this.brillos.pon(desde, c, 2.3 * tam, ORO, f * 0.62);
    // (sin quemar el color de las semillas: se tienen que seguir contando)
    for (const k of [-1, 0, 1]) this.brillos.pon(desde + k + 1, c.clone().setZ(k * 0.95), 2.6 * tam, ORO, f * (k ? 0.3 : 0.36));
  }
  protected relata(v: VistaMancala): Guion | null {
    const u = v.ultima;
    if (!u?.camino.length || this.en[u.de]?.length !== u.camino.length) return null;
    const g = new Guion(), r = this.cenital ? 0.85 : 1, van = this.en[u.de], m = van.length, casa = GRANERO[u.a];
    this.en[u.de] = [];
    g.larga = !!u.captura || m > 7 || v.fin;
    // el puñado se levanta junto…
    const alza = 240, desde = van.map((o) => ({ p: o.position.clone(), q: o.quaternion.clone() }));
    g.en(20, () => suena.puno(m));
    g.en(120, () => this.cifras[u.de].pon(0));
    // …y va de hoyo en hoyo dejando una; el paso arranca calmado y se apura
    const paradas: Parada[] = [{ t: alza, p: this.centro(u.de) }];
    u.camino.forEach((h, k) => paradas.push({ t: paradas[k].t + Math.max(120, 235 - 11 * k) * r, p: this.centro(h) }));
    const deja = paradas.slice(1).map((x) => x.t - 25), CAE = 140;
    u.camino.forEach((h, k) => {
      const j = m - 1 - k, o = van[j], hay = this.en[h].length, suelta = giroDe(j, j * 2, j * 3), ultima = k === m - 1;
      g.pista(0, deja[k], (_x, s) => {
        // al soltar una, las demás se aprietan en la mano
        const ya = deja.filter((t) => t <= s).length, apreta = ya ? tramo(s, deja[ya - 1], deja[ya - 1] + 90) : 1, k0 = suave(tramo(s, 20 + (j % 4) * 14, alza - 10));
        const p = mano(paradas, s).add(enMano(j, m - ya + (ya ? 1 : 0), s * 0.0022).lerp(enMano(j, m - ya, s * 0.0022), apreta));
        o.position.lerpVectors(desde[j].p, p, k0);
        o.quaternion.slerpQuaternions(desde[j].q, suelta, k0);
      });
      this.cae(g, o, h, hay, deja[k], CAE, ultima && u.repite ? 0.5 : 0.1, () => {
        const oro = ultima && u.repite;
        this.cifras[h].pon(hay + 1, { oro });
        suena.semilla(k, hay + 1);
        if (h === casa) this.suma(u.a, 1);
        if (!oro) return;
        // la última en su granero: se enciende, y juega otra vez
        suena.granero();
        this.sacude(0.15);
        chispas(this.e, this.mancha, this.centro(h).setY(0.2), { cuantas: 20, fuerza: 1, tam: 0.3, ms: 850 });
      });
      this.en[h].push(o);
    });
    let t = deja[m - 1] + CAE;
    g.cortes.push([t, () => suena.semilla(4, 3)]);
    if (u.repite) {
      this.dice(g, t, "repite");
      g.pista(t, t + 620, (k) => this.luz(casa, 0.85 * Math.sin(k * Math.PI), 30, 1 + 0.2 * k));
      t += 500;
    }
    if (u.captura) t = this.captura(g, u.captura, u.a, t, r);
    // lo que queda en la mesa se barre después, en la cuenta
    this.previa = u.barrida ? this.en.map((l) => l.length) : null;
    g.pista(t, t + 150, () => {});
    return g;
  }
  /** La última queda sola un instante, brilla, y el puñado de enfrente salta con ella y llueve en el granero. */
  private captura(g: Guion, [i, frente]: [number, number], a: 0 | 1, t: number, r: number): number {
    const casa = GRANERO[a], todas = [...this.en[i], ...this.en[frente]], son = todas.length, muchas = son >= 7, fuerza = Math.min(1, 0.45 + son * 0.06), base = this.en[casa].length;
    const salta = t + 540 * r, dura = 640 * r, cada = Math.min(64, 640 / son) * r, alto = muchas ? 3.3 : 2.5, fin = salta + dura + (son - 1) * cada;
    const quedan = todas.map((_, j) => (j < this.en[i].length ? this.lugar(i, j) : this.lugar(frente, j - this.en[i].length)));
    g.en(t + 30, () => this.ve([this.centro(i), this.centro(frente)], 2.1, { ms: 480, baja: this.parado ? 18 : 13 }));
    g.en(t + 130, suena.sola);
    g.pista(t + 90, salta, (k, s) => this.luz(i, (0.35 + 0.55 * k) * (0.85 + 0.15 * Math.sin(s * 0.03)), 30));
    // las de enfrente ya lo sienten
    g.pista(salta - 260 * r, salta - 40, (k, s) => todas.forEach((o, j) => j > 0 && o.position.copy(quedan[j].p).add(vec(0.02 * k * Math.sin(s * 0.14 + j), 0.03 * k * Math.abs(Math.sin(s * 0.1 + j * 2)), 0.02 * k * Math.cos(s * 0.15 + j)))));
    g.pista(salta - 110, salta, (k) => todas[0].position.copy(quedan[0].p).setY(quedan[0].p.y + 0.22 * brinco(k)));
    g.golpes.push([salta, muchas ? 75 : 50]);
    g.en(salta, () => {
      suena.salta(fuerza);
      this.sacude(0.25 + 0.5 * fuerza);
      this.cifras[i].pon(0);
      this.cifras[frente].pon(0);
      for (const h of [i, frente]) this.polvo.echa(this.centro(h), { cuantas: 8 + son, radio: 0.5, fuerza: 0.7, sube: 0.9, tam: 0.4, ms: 700, denso: 0.3 });
      // si son muchas, la cámara se va con ellas a ver la lluvia
      if (muchas) this.ve([-1.95, 1.95].flatMap((z) => [0, 3.4].map((x) => this.centro(casa).add(vec(a ? x : -x, 0, z)))), 1.15, { ms: 640, baja: this.parado ? 15 : 11, sube: 1.2 });
      else this.aleja(620);
    });
    g.pista(salta, salta + 420, (k) => (this.luz(i, 0.9 * (1 - k), 30, 1 + k * 0.5), this.luz(frente, 0.7 * (1 - k), 31, 1 + k * 0.5)));
    todas.forEach((o, j) => {
      const { p, q } = quedan[j], b = this.lugar(casa, base + j), sale = salta + (j % 6) * 12, llega = salta + dura + j * cada, eje = vec(Math.sin(j * 2.1), 0, Math.cos(j * 1.7)).normalize(), sube = alto * (0.86 + 0.28 * ((j * 0.618) % 1)), gira = new Quaternion();
      g.pista(sale, llega, (k) => {
        o.position.lerpVectors(p, b.p, mezcla(k, suave(k), 0.25)).y += sube * brinco(k);
        o.quaternion.slerpQuaternions(q, b.q, k).premultiply(gira.setFromAxisAngle(eje, Math.PI * 4 * (1 - k)));
      });
      g.en(llega, () => {
        suena.llueve(j, son);
        this.suma(a, 1);
        this.cifras[casa].pon(base + j + 1);
      });
      g.pista(llega + 1, llega + 130, (k) => o.position.copy(b.p).setY(b.p.y + 0.15 * brinco(k)));
    });
    g.pista(salta + dura, fin + 420, (k) => this.luz(casa, 0.62 * Math.sin(Math.min(1, k * 1.1) * Math.PI), 33, 1.1));
    g.en(fin + 30, () => {
      suena.asienta(fuerza);
      this.sacude(0.15 + 0.35 * fuerza);
      if (muchas) chispas(this.e, this.mancha, this.centro(casa).setY(0.3), { cuantas: 26, fuerza: 1.2, tam: 0.32, ms: 900 });
    });
    if (muchas) g.en(fin + 260, () => this.aleja(700));
    this.dice(g, salta, "captura");
    g.cortes.push([fin, () => suena.asienta(0.8)]);
    this.en[casa].push(...todas);
    this.en[i] = [];
    this.en[frente] = [];
    return fin + (muchas ? 620 : 300);
  }

  // ---------------------------------------------------------------- la cuenta del final
  protected relataFinal(v: VistaMancala): Guion {
    const g = new Guion(), r = this.cenital ? 0.85 : 1, b = v.ultima?.barrida, son = GRANERO.map((c) => v.h[c]), n = Math.max(...son), menos = Math.min(...son), ya = new Map<Mesh, number>();
    g.larga = true;
    let t = 240;
    if (this.previa && b) {
      // la mano barre lo que queda, hoyo por hoyo, y lo derrama en su granero
      const casa = GRANERO[b.a], hoyos = b.de.filter((i) => this.en[i].length), PASO = 185 * r, llega = t + (hoyos.length - 1) * PASO + 340 * r, total = hoyos.reduce((s, i) => s + this.en[i].length, 0), cada = Math.min(32, 460 / total) * r;
      const paradas: Parada[] = [...hoyos.map((i, k) => ({ t: t + k * PASO, p: this.centro(i) })), { t: llega, p: this.centro(casa) }];
      const van: Mesh[] = [];
      hoyos.forEach((i, k) => {
        const en = Math.max(20, t + k * PASO - 60);
        g.en(en + 20, () => {
          suena.barre(k);
          this.cifras[i].pon(0);
        });
        this.en[i].forEach((o) => {
          const j = van.length, p = o.position.clone(), q = o.quaternion.clone(), suelta = giroDe(j, j * 2, j * 3);
          g.pista(en, llega + (total - 1 - j) * cada, (_x, s) => {
            const x = suave(tramo(s, en, en + 165 * r));
            o.position.lerpVectors(p, mano(paradas, s).add(enMano(j, total, s * 0.0025)), x);
            o.quaternion.slerpQuaternions(q, suelta, x);
          });
          van.push(o);
        });
        this.en[i] = [];
      });
      g.en(llega, () => suena.puno(total));
      for (let j = total - 1; j >= 0; j--) {
        const cae = llega + (total - 1 - j) * cada;
        this.cae(g, van[j], casa, this.en[casa].length, cae, 150, 0.1, () => {});
        ya.set(van[j], cae + 320);
        this.en[casa].push(van[j]);
      }
      t = llega + 150 + (total * cada) / 2;
    }
    // los dos graneros cuentan a la vez: cada semilla brinca y los números suben juntos
    const cada = Math.min(42, 1050 / n) * r, deA = Math.max(1, Math.ceil(44 / cada)), t0 = t + 120;
    g.en(t, () => {
      this.marcador(0, 0);
      GRANERO.forEach((c) => this.cifras[c].pon(0, { brinca: false }));
    });
    for (let k = 0; k < n; k++) {
      const en = t0 + k * cada;
      g.en(en, () => {
        GRANERO.forEach((c, a) => {
          if (k >= son[a]) return;
          this.suma(a as 0 | 1, 1);
          this.cifras[c].pon(k + 1, { brinca: k % 4 === 3 });
        });
        if (k % deA === 0) suena.cuenta(k, k >= menos);
      });
      GRANERO.forEach((c, a) => {
        const o = this.en[c][k];
        if (!o || k >= son[a]) return;
        const { p } = this.lugar(c, k);
        g.pista(en, en + 210, (x, s) => s > (ya.get(o) ?? 0) && o.position.copy(p).setY(p.y + 0.16 * brinco(x)));
      });
    }
    t = t0 + n * cada + 100;
    g.pista(t0, t, (k) => GRANERO.forEach((c, a) => this.luz(c, 0.5 * Math.min(k, son[a] / n), 30 + a * 3)));
    // y el que ganó desborda de luz (si empataron, los dos)
    const ganan = GRANERO.filter((_, a) => son[a] === n);
    g.golpes.push([t, 50]);
    g.en(t, () => {
      suena.desborda();
      this.sacude(0.35);
      ganan.forEach((c) => {
        this.cifras[c].pon(n, { oro: true });
        for (const z of [-0.9, 0.9]) chispas(this.e, this.mancha, this.centro(c).add(vec(0, 0.3, z)), { cuantas: 24, fuerza: 1.35, tam: 0.34, ms: 1050 });
      });
    });
    GRANERO.forEach((c, a) => {
      if (son[a] < n) return g.pista(t, t + 320, (k) => this.luz(c, 0.5 * (son[a] / n) * (1 - k), 30 + a * 3));
      this.en[c].forEach((o, j) => {
        const { p } = this.lugar(c, j), en = t + 10 + (j % 9) * 22;
        g.pista(en, en + 380, (k) => o.position.copy(p).setY(p.y + (0.3 + 0.16 * ((j * 0.618) % 1)) * brinco(k)));
      });
      g.pista(t, t + 1050, (k) => {
        this.luz(c, 1.05 * (1 - k * k), 30 + a * 3, 1 + 0.5 * suave(k));
        for (let j = 0; j < 14; j++) {
          const w = (j / 14) * Math.PI * 2 + 0.22, d = 0.75 + 0.95 * sale(k);
          this.brillos.pon(a * 14 + j, this.centro(c).add(vec(Math.cos(w) * d, 0.05, Math.sin(w) * (d + 0.85))), 1.15 + 0.75 * k, ORO, 0.34 * Math.min(1, k * 6) * (1 - k));
        }
      });
    });
    g.espera(240);
    return g;
  }
  protected resuelve(v: VistaMancala) {
    this.previa = null;
    this.coloca(v);
    const n = Math.max(...GRANERO.map((c) => v.h[c]));
    for (const c of GRANERO) if (v.h[c] === n) this.cifras[c].pon(n, { oro: true, brinca: false });
  }

  // ---------------------------------------------------------------- las marcas
  /** Los hoyos que puedes tocar brillan. */
  marca(libres: number[]) {
    this.borraMarcas();
    libres.forEach((i, k) => {
      const c = this.centro(i), o = this.mete(this.aro, this.oro, { en: this.marcas, recibe: false });
      o.position.set(c.x, 0.012, c.z);
      this.brota(o, k * 24);
      this.brota(this.marcaEn("luz", c.setY(-0.56), 1.5), k * 24);
    });
  }
  suelta() {
    super.suelta();
    this.cifras.forEach((c) => c.suelta());
    this.oro.dispose();
  }
}
