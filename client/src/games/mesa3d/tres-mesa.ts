/**
 * El tres en raya de travertino, vivo (pedido de Luis, 1-ene-2027). La equis se clava de dos golpes, un brazo y luego el otro; el aro cae de
 * canto y gira como una moneda, cada vez más rápido y más bajo, hasta quedar plano. Al ganar, una grieta de luz corre por la losa de la
 * primera a la tercera: cada pieza salta al pasarle por debajo y vuelve a caer, ya dorada, y las del que perdió se parten y se hunden en
 * polvo. En el empate, la losa se ladea a un lado y al otro, como quien dice que no.
 */
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, TorusGeometry, Vector3 } from "three";
import type { VistaTres } from "@shared/mesa/tres-en-raya";
import { Derrumbe, type Trozo } from "./derrumbe";
import { chispas } from "./destellos";
import { mezcla, suave, tramo, type Escena } from "./escena";
import { ARRIBA, Guion, MesaViva, az, giro, vec, type Receta } from "./fichas-viva";
import { tresSonido as suena } from "./fichas-sonido";
import { junta, losa, marco, reparte } from "./geometria";
import { azarFijo } from "./pedazos";

const PASO = 1.32, ANCHO = PASO * 3 + 1, VUELTA = Math.PI * 2, LADO = vec(1, 0, 0), ARENA = "#c6af88";
/** El aro: su radio (al medio de lo grueso) y la mitad de lo alto. */
const RA = 0.335, HA = 0.093;
/** `partes`: los dos brazos de la equis, o el aro entero. */
type Pieza = { q: 0 | 1; g: Group; partes: Mesh[] };

/** Una cinta quebrada de `a` a `b` que se angosta en las puntas, con sus ramitas. Sus caras van en el orden en que corre la grieta. */
function cinta(a: Vector3, b: Vector3, ancho: number, semilla: number) {
  const azar = azarFijo(semilla), u = b.clone().sub(a), largo = u.length(), caras: { t: number; p: Vector3[] }[] = [];
  u.normalize();
  const tira = (de: Vector3, dir: Vector3, l: number, w: number, t0: number, entera: boolean) => {
    const n = Math.max(3, Math.round(l / 0.12)), al = vec(-dir.z, 0, dir.x), medio: Vector3[] = [];
    let antes: [Vector3, Vector3] | null = null, desvio = 0;
    for (let j = 0; j <= n; j++) {
      // se tuerce sin orden, como la piedra de verdad
      desvio = j && j < n ? desvio * 0.35 + (azar() - 0.5) * 0.19 : 0;
      const s = j / n, m = de.clone().addScaledVector(dir, s * l).addScaledVector(al, desvio);
      const x = (w / 2) * (0.6 + azar() * 0.7) * (entera ? Math.min(1, s * 6 + 0.1) : 1) * Math.min(1, (1 - s) * (entera ? 6 : 1.2) + 0.04);
      const una = m.clone().addScaledVector(al, -x), otra = m.clone().addScaledVector(al, x), t = t0 + (s * l) / largo;
      medio.push(m);
      if (antes) caras.push({ t, p: [antes[0], antes[1], una] }, { t, p: [antes[1], otra, una] });
      antes = [una, otra];
    }
    return medio;
  };
  const m = tira(a, u, largo, ancho, 0, true);
  for (let j = 2; j < m.length - 2; j += 2 + Math.floor(azar() * 2)) {
    const lado = azar() < 0.5 ? -1 : 1;
    tira(m[j], u.clone().applyAxisAngle(ARRIBA, lado * (0.6 + azar() * 0.7)), 0.18 + azar() * 0.36, ancho * 0.62, j / (m.length - 1), false);
  }
  caras.sort((x, y) => x.t - y.t);
  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(caras.flatMap((c) => c.p.flatMap((p) => [p.x, p.y, p.z]))), 3));
  return { geo, llega: caras.map((c) => c.t) };
}

export class MesaTres extends MesaViva {
  private piezas = new Map<number, Pieza>();
  private n = -9;
  /** La losa entera con sus piezas: en el empate se ladea de una sola pieza. */
  private cuerpo = new Group();
  private casillas: Mesh[] = [];
  private bronce = this.m.metal("#d2a766", { pulido: 0.76 });
  private negro = this.m.liso("#17120f", { pulido: 0.78, barniz: 1 });
  private brazo = junta(losa(1.02, 0.235, 0.17, { esquina: 0.11, canto: 0.05, y: 0.17, fino: 6 }));
  private aro = junta(new TorusGeometry(RA, 0.108, 22, 56).rotateX(Math.PI / 2).scale(1, 0.86, 1).translate(0, HA, 0));
  // por dentro, el bronce sin pulir y la piedra negra recién rota
  private recetas: [Receta, Receta] = [
    { n: 4, adentro: [1, 1, 1], roto: this.m.metal("#8f6231", { pulido: 0.3 }), semilla: 331 },
    { n: 8, adentro: [1, 1, 1], roto: this.m.liso("#8a7f75", { pulido: 0.08, barniz: 0.002 }), semilla: 877 },
  ];
  private oro = new MeshStandardMaterial({ color: "#ffbf3f", emissive: "#e08a12", emissiveIntensity: 0.42, roughness: 0.2, metalness: 0.82 });
  private hondo = new MeshBasicMaterial({ color: "#2a1606", transparent: true, opacity: 0.86, depthWrite: false });
  private luz = new MeshBasicMaterial({ color: "#fff3c4", transparent: true, depthWrite: false, toneMapped: false });
  // sobre una piedra tan clara la luz no puede sumar (se iría a blanco): tiñe
  private aureola = new MeshBasicMaterial({ map: this.mancha, color: "#ffab24", transparent: true, opacity: 0.72, depthWrite: false });
  private plano1 = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  /** La grieta de la línea que ganó: `corre` la deja por donde va (0 a 1). */
  private grieta: { g: Group; corre: (k: number) => void; suelta: () => void } | null = null;
  /** La casilla de la última jugada: la dice la pantalla, para poder repetirla. */
  ultima: number | null = null;

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 56, ancho: 43 };
    this.dedoPx = 70;
    e.mundo.add(this.cuerpo);
    this.cuerpo.add(this.vivas);
    const piedra = this.m.de("travertino", { tinte: "#eee1cc", pulido: 0.42, relieve: 0.5 }), en = this.cuerpo;
    this.casillas = Array.from({ length: 9 }, (_, i) => {
      const o = this.mete(reparte(losa(PASO - 0.07, PASO - 0.07, 0.22, { esquina: 0.07, canto: 0.035, y: 0, fino: 4 }), 3.2, { dx: i * 0.31, dy: i * 0.17 }), piedra, { sombra: true, en });
      o.position.copy(this.sitio(i));
      return o;
    });
    this.mete(reparte(losa(PASO * 3 + 0.02, PASO * 3 + 0.02, 0.3, { esquina: 0.1, canto: 0.02, y: -0.07 }), 3), this.m.liso("#3a2f27", { pulido: 0.35 }), { en });
    this.mete(reparte(marco(ANCHO, ANCHO, [PASO * 3 + 0.05, PASO * 3 + 0.05], 0.62, { esquina: 0.34, canto: 0.1, y: 0.05 }), 4), piedra, { sombra: true, en });
    this.mesaRedonda(5.2, -0.5, "#8d8172");
    this.sombraBajo(ANCHO, ANCHO, -0.5);
    this.prepara([
      ...[0, 1].map((j) => () => this.corta(`0${j}`, this.brazo, this.receta(0, j))), () => this.corta("10", this.aro, this.receta(1, 0)),
      // el dorado, la luz y lo de adentro: que el teléfono los tenga listos antes de que hagan falta
      () => this.calienta([this.oro, this.hondo, this.luz, this.aureola, ...this.recetas.map((r) => r.roto)]),
    ]);
  }
  private receta = (q: number, j: number): Receta => ({ ...this.recetas[q], semilla: this.recetas[q].semilla + j * 53 });
  protected puntos() {
    const m = PASO * 1.5 + 0.55;
    return [[-m, -m], [m, -m], [-m, m], [m, m]].map(([x, z]) => vec(x, 0, z));
  }
  private juego: number[] = [];
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (i: number) => vec(((i % 3) - 1) * PASO, 0, (Math.floor(i / 3) - 1) * PASO);

  // ---------------------------------------------------------------- poner la jugada
  private nueva(q: 0 | 1, i: number): Pieza {
    const partes = q === 0 ? [this.brazo, this.brazo].map((g) => new Mesh(g, this.bronce)) : [new Mesh(this.aro, this.negro)], p: Pieza = { q, g: new Group(), partes };
    for (const o of partes) o.castShadow = o.receiveShadow = true;
    p.g.add(...partes);
    this.vivas.add(p.g);
    this.piezas.set(i, p);
    this.asienta(i);
    return p;
  }
  /** Lo poquito que quedó torcida (nadie las pone derechas). */
  private torcida = (i: number) => (((i * 37) % 11) - 5) * 0.016;
  /** Cada pieza en su casilla, quieta. */
  private asienta(i: number) {
    const p = this.piezas.get(i)!;
    p.g.position.copy(this.sitio(i));
    p.g.rotation.set(0, this.torcida(i), 0);
    p.partes.forEach((o, j) => {
      o.visible = true;
      // el segundo brazo queda un pelo encima del primero
      o.position.set(0, j * 0.004, 0);
      o.rotation.set(0, p.q ? 0 : ((j ? -1 : 1) * Math.PI) / 4, 0);
    });
    this.casillas[i].position.y = 0;
  }
  private arma(v: VistaTres) {
    this.limpia();
    this.vivas.clear();
    this.piezas.clear();
    this.grieta?.suelta();
    this.grieta = null;
    this.cuerpo.position.set(0, 0, 0);
    this.cuerpo.rotation.set(0, 0, 0);
    this.casillas.forEach((o) => (o.position.y = 0));
    v.tablero.forEach((q, i) => q !== null && this.nueva(q, i));
    if (v.linea) {
      this.abre(v.linea).corre(1);
      v.linea.forEach((i) => this.dora(this.piezas.get(i)!));
    }
    this.e.pide();
  }
  /** Pone la posición; si es la que sigue, la pieza cae de verdad. Devuelve cuánto tarda. */
  pon(v: VistaTres, n: number): number {
    // la misma posición otra vez (la sala la repite cada tanto): nada que mover
    if (n === this.n && v.tablero.every((q, i) => q === (this.piezas.get(i)?.q ?? null))) return 0;
    this.termina();
    const nuevas = v.tablero.flatMap((q, i) => (q !== null && !this.piezas.has(i) ? [i] : [])), sigue = n === this.n + 1 && nuevas.length === 1 && [...this.piezas].every(([i, p]) => v.tablero[i] === p.q);
    this.n = n;
    const fin = !!v.linea || v.tablero.every((q) => q !== null);
    if (!sigue) {
      this.arma(v);
      this.alLlegar(n);
      if (fin) this.alContar();
      return 0;
    }
    const g = new Guion(), i = nuevas[0], p = this.nueva(v.tablero[i]!, i);
    if (p.q) this.gira(g, p, i);
    else this.clava(g, p, i);
    g.cierres.push(() => [...this.piezas.keys()].forEach((k) => this.asienta(k)));
    return this.corre(g, () => {
      this.alLlegar(n);
      if (v.linea) this.raja(v.linea, i);
      else if (fin) this.niega();
    });
  }
  /** Vuelve a mostrar la última jugada (donde solo se ve el final: la ciudad). */
  otraVez(v: VistaTres, n: number) {
    const i = this.ultima;
    if (i === null || v.tablero[i] === null) return this.alContar();
    this.termina();
    this.arma({ ...v, linea: null, tablero: v.tablero.map((q, k) => (k === i ? null : q)) });
    this.n = n - 1;
    this.pon(v, n);
  }

  /** La equis: un brazo cae y se clava, y el otro se le cruza encima. */
  private clava(g: Guion, { partes }: Pieza, i: number) {
    const c = this.sitio(i), ends = 0.42;
    [[0, 170], [150, 325]].forEach(([de, toca], k) => {
      const o = partes[k], ry = ((k ? -1 : 1) * Math.PI) / 4, y = k * 0.004, s = k ? -1 : 1, u = vec(Math.cos(ry), 0, -Math.sin(ry));
      o.visible = false;
      g.en(de, () => (o.visible = true));
      g.pista(de, toca, (x) => {
        // baja dando media vuelta, con una punta por delante
        const t = s * 1.05 * (1 - x);
        o.position.y = y + 2.5 * (1 - x * x) + 0.51 * Math.abs(Math.sin(t));
        o.rotation.set(0, ry + s * 1.5 * (1 - x), t);
      });
      g.golpes.push(toca);
      g.en(toca, () => {
        suena.brazo(k);
        this.sacude(0.16 + 0.1 * k);
        for (const x of [-ends, ends]) this.polvo.echa(c.clone().addScaledVector(u, x), { cuantas: 5, color: ARENA, radio: 0.09, fuerza: 0.7, sube: 0.35, tam: 0.36, ms: 640, denso: 0.44 });
        chispas(this.e, this.mancha, c.clone().setY(0.16), { cuantas: k ? 9 : 4, fuerza: 0.7, tam: 0.13, ms: 480 });
      });
      // rebota apenas, y la losa se hunde un pelo bajo el golpe
      g.pista(toca, toca + 120, (x) => (o.position.y = y + 0.055 * Math.sin(x * Math.PI)));
      this.siente(g, i, toca, 0.6 + 0.4 * k);
    });
    g.alarga(500);
    g.resumen = [325, () => suena.brazo(1)];
  }
  /** El aro: cae de canto y gira como una moneda, cada vez más rápido y más bajo, hasta quedar plano. */
  private gira(g: Guion, { partes: [o] }: Pieza, i: number) {
    const toca = 160, plano = 940, c = this.sitio(i), vueltas: [number, number][] = [[0, 0.9]], x0 = i * 1.3;
    const va = (s: number) => {
      const t = (s - toca) / 1000;
      return x0 + VUELTA * (2.4 * t + 4.6 * Math.max(0, t) ** 3);
    };
    const pone = (acostado: number, vuelta: number, y = 0) => {
      const q = giro(ARRIBA, vuelta).multiply(giro(LADO, acostado));
      o.quaternion.copy(q);
      o.position.set(0, (RA + 0.015) * Math.sin(acostado) + HA + y, 0).sub(vec(0, HA, 0).applyQuaternion(q));
    };
    for (let s = toca + 140, antes = Math.floor((va(s) - x0) / Math.PI); s < plano - 12; s += 4) {
      const k = Math.floor((va(s) - x0) / Math.PI);
      if (k > antes) vueltas.push([s - toca, 0.35 + 0.6 * tramo(s, toca, plano)]);
      antes = k;
    }
    g.pista(0, toca, (k, s) => pone(1.5, va(s), 2.4 * (1 - k * k)));
    g.pista(toca, plano, (k, s) => pone(1.5 * (1 - tramo(k, 0.1, 1)) ** 0.8, va(s), 0.5 * Math.max(0, tramo(s, toca, toca + 150) * (1 - tramo(s, toca, toca + 150)))));
    g.en(toca, () => {
      suena.moneda(vueltas);
      this.polvo.echa(c, { cuantas: 5, color: ARENA, radio: 0.12, fuerza: 0.5, sube: 0.35, tam: 0.34, ms: 600, denso: 0.4 });
    });
    g.en(plano, () => {
      suena.plano();
      this.sacude(0.14);
      this.polvo.echa(c, { cuantas: 12, color: ARENA, radio: 0.42, fuerza: 0.55, sube: 0.12, tam: 0.3, ms: 620, denso: 0.4, anillo: true });
    });
    this.siente(g, i, toca, 0.5);
    this.siente(g, i, plano, 0.6);
    g.alarga(plano + 150);
    g.resumen = [plano, () => suena.plano()];
  }
  /** La losa siente el golpe: la casilla se hunde un pelo y las vecinas dan un brinquito, las de cerca primero. */
  private siente(g: Guion, i: number, t: number, f: number) {
    const c = this.sitio(i), suya = this.piezas.get(i)!;
    g.pista(t, t + 150, (k) => (suya.g.position.y = this.casillas[i].position.y = -0.045 * f * Math.sin(k * Math.PI)));
    for (const [j, p] of this.piezas) {
      if (j === i) continue;
      const d = c.distanceTo(this.sitio(j)) / PASO, de = t + 24 * d;
      g.pista(de, de + 130, (k) => (p.g.position.y = (0.085 / d) * f * Math.sin(k * Math.PI)));
    }
  }

  // ---------------------------------------------------------------- cómo terminó
  private dora(p: Pieza) {
    p.partes.forEach((o) => (o.material = this.oro));
  }
  /** Prepara la grieta que cruza esas tres casillas. */
  private abre(linea: readonly number[]) {
    const [a, , b] = linea.map(this.sitio), u = b.clone().sub(a).normalize(), fuera = PASO * (Math.abs(u.x * u.z) > 0.1 ? 0.62 : 0.46);
    a.addScaledVector(u, -fuera);
    b.addScaledVector(u, fuera);
    const largo = a.distanceTo(b), semilla = linea[0] * 31 + linea[2] * 7 + 5, g = new Group(), capas = [cinta(a, b, 0.2, semilla), cinta(a, b, 0.095, semilla)];
    capas.forEach((c, k) => {
      const o = new Mesh(c.geo, k ? this.luz : this.hondo);
      o.position.y = 0.005 + k * 0.004;
      o.renderOrder = 1 + k;
      g.add(o);
    });
    const halo = new Mesh(this.plano1, this.aureola);
    halo.rotation.y = -Math.atan2(u.z, u.x);
    halo.renderOrder = 3;
    g.add(halo);
    // y un charco de luz debajo de cada una
    const charcos = linea.map((i) => {
      const o = new Mesh(this.plano1, this.aureola);
      o.position.copy(this.sitio(i)).setY(0.012);
      g.add(o);
      return o;
    });
    const corre = (k: number) => {
      for (const { geo, llega } of capas) {
        let n = llega.findIndex((t) => t > k * 1.12);
        if (n < 0) n = llega.length;
        geo.setDrawRange(0, n * 3);
      }
      const l = Math.max(0.01, largo * k);
      halo.scale.set(l * 1.15, 1, 0.78);
      halo.position.copy(a).addScaledVector(u, l / 2).setY(0.016);
      charcos.forEach((o, j) => o.scale.setScalar(Math.max(0.001, 1.75 * suave(tramo(k * largo, fuera + (j * (largo - 2 * fuera)) / 2 - 0.3, fuera + (j * (largo - 2 * fuera)) / 2 + 0.3)))));
    };
    this.cuerpo.add(g);
    this.grieta?.suelta();
    this.grieta = { g, corre, suelta: () => (g.removeFromParent(), capas.forEach((c) => c.geo.dispose())) };
    return { corre, a, b, largo, fuera };
  }
  /** Ganó: la grieta corre de la primera a la tercera, y las del que perdió se parten. */
  private raja(linea0: readonly number[], ultima: number) {
    // sale de la que se acaba de poner, si quedó en una punta
    const linea = linea0[2] === ultima ? [...linea0].reverse() : [...linea0], g = new Guion(), plana = this.cenital, r = plana ? 0.66 : 1;
    const { corre, a, b, largo, fuera } = this.abre(linea), tg = 400 * r, dura = 560 * r, salta = 400 * r, alto = plana ? 0.55 : 0.95;
    corre(0);
    const cs = linea.map(this.sitio);
    if (!plana) g.en(70, () => this.ve(cs.flatMap((c) => [vec(c.x - 0.95, 0, c.z - 0.95), vec(c.x + 0.95, 0, c.z + 0.95), vec(c.x, 1.45, c.z - 0.3)]), { alto: 37, giro: this.giro + (Math.abs(a.x - b.x) < 0.1 ? 16 : 0) }, 620));
    g.en(tg, () => suena.grieta(dura));
    g.pista(tg, tg + dura, corre);
    for (let j = 0; j <= 9; j++) {
      const p = a.clone().lerp(b, j / 9);
      g.en(tg + (j / 9) * dura, () => {
        chispas(this.e, this.mancha, p.clone().setY(0.04), { cuantas: 4, fuerza: 0.62, tam: 0.12, ms: 460 });
        this.polvo.echa(p, { cuantas: 2, color: ARENA, radio: 0.12, fuerza: 0.45, sube: 0.5, tam: 0.36, ms: 620, denso: 0.4 });
      });
    }
    let cae = 0;
    linea.forEach((i, k) => {
      const p = this.piezas.get(i)!, de = tg + ((fuera + (k * (largo - 2 * fuera)) / 2) / largo) * dura - 10, ry = this.torcida(i);
      cae = de + salta;
      g.en(de, () => {
        this.dora(p);
        suena.salta(k);
        chispas(this.e, this.mancha, cs[k].clone().setY(0.2), { cuantas: 9, fuerza: 0.9, tam: 0.16, ms: 560 });
      });
      g.pista(de, cae, (x) => {
        // el aro da una voltereta en el aire; la equis, un cuarto de vuelta
        const y = 4 * alto * x * (1 - x), v = suave(x);
        if (p.q) {
          const q = giro(ARRIBA, ry).multiply(giro(LADO, VUELTA * v));
          p.g.quaternion.copy(q);
          p.g.position.copy(cs[k]).add(vec(0, y + HA, 0)).sub(vec(0, HA, 0).applyQuaternion(q));
        } else {
          p.g.rotation.set(0.22 * Math.sin(x * VUELTA), ry + (Math.PI / 2) * v, 0);
          p.g.position.y = y;
        }
      });
      g.en(cae, () => {
        if (p.q) suena.plano();
        else suena.brazo(k % 2);
        this.sacude(k < 2 ? 0.3 : 0.75);
        this.polvo.echa(cs[k], { cuantas: k < 2 ? 8 : 14, color: k < 2 ? ARENA : "#ffc861", radio: 0.42, fuerza: k < 2 ? 0.7 : 1.1, sube: 0.2, tam: 0.4, ms: 760, denso: 0.5, anillo: true });
      });
    });
    g.golpes.push(cae);
    // con el último golpe, las del que perdió se parten: las de más cerca primero
    const gano = this.piezas.get(linea[0])!.q, pierden = [...this.piezas].filter(([, p]) => p.q !== gano).sort((x, y) => this.sitio(x[0]).distanceTo(cs[2]) - this.sitio(y[0]).distanceTo(cs[2]));
    const d = new Derrumbe({ rebote: 0.3, roce: 0.55, piso: (x, z) => (Math.max(Math.abs(x), Math.abs(z)) < ANCHO / 2 ? 0 : -0.5), estorbos: () => cs.map((c) => ({ x: c.x, z: c.z, r: 0.46, alto: 0.2 })) });
    let fin = cae + 300 * r;
    if (!plana && pierden.length) g.en(cae - 120, () => this.ve(this.puntos(), { alto: 46, giro: this.giro }, 520));
    pierden.forEach(([i, p], k) => {
      const t = cae + 30 + k * 85 * r, c = this.sitio(i), ry = this.torcida(i), todo: Trozo[] = [];
      // se asustan cuando ven venir la luz
      g.pista(tg + dura * 0.5, t, (x, s) => {
        p.g.rotation.y = ry + 0.045 * x * Math.sin(s * 0.075 + i);
        p.g.position.x = c.x + 0.014 * x * Math.sin(s * 0.11 + i * 2);
      });
      g.en(t, () => {
        if (k < 3) suena.quiebra();
        const ts = p.partes.flatMap((o, j) => this.rompe(o, `${p.q}${j}`, this.receta(p.q, j)));
        for (const x of ts) {
          const v = vec(x.o.position.x - c.x + az(0.1), 0, x.o.position.z - c.z + az(0.1)).normalize();
          d.cuerpo([x], { v: v.multiplyScalar(0.35 + Math.random() * 0.8).add(vec(0, 1.3 + Math.random() * 1.5, 0)), w: vec(az(9), az(7), az(9)) });
        }
        todo.push(...ts, ...this.gravilla(d, this.recetas[p.q].roto, c.clone().setY(0.1), 5, vec(), 1.5));
        this.polvo.echa(c, { cuantas: 8, color: ARENA, radio: 0.36, fuerza: 0.7, sube: 0.7, tam: 0.6, ms: 950, denso: 0.5 });
      });
      let barre: ((s: number) => void) | null = null;
      const de = t + 360 * r, a2 = de + 560 * r;
      g.cada((s) => s >= de && (barre ??= this.barre(d, todo, de, a2, ARENA))(s));
      fin = Math.max(fin, a2 + 140 * r);
    });
    g.cada((_, ds) => d.pasa(ds));
    g.alarga(fin + 200 * r);
    g.en(fin - 260, () => this.aleja(760));
    g.cierres.push(() => {
      this.limpia();
      for (const i of this.piezas.keys()) this.asienta(i);
      corre(1);
      linea.forEach((i) => this.dora(this.piezas.get(i)!));
      pierden.forEach(([, p]) => p.partes.forEach((o) => (o.visible = false)));
      this.aleja(500);
    });
    this.corre(g, () => this.alContar());
  }
  /** Empate: la losa se ladea a un lado y al otro, las piezas resbalan y topan, y de un brinco quedan otra vez en su sitio. */
  private niega() {
    const g = new Guion(), t = 260, LADEA = 0.13;
    /** Cuánto está ladeada en cada momento. */
    const ladeo = (s: number) => -LADEA * suave(tramo(s, t, t + 210)) + 2 * LADEA * suave(tramo(s, t + 430, t + 740)) - LADEA * tramo(s, t + 960, t + 1110) ** 2;
    g.pista(t, t + 1110, (_, s) => {
      const a = ladeo(s);
      this.cuerpo.rotation.z = a;
      // gira sobre el canto que se queda en la mesa
      this.cuerpo.position.y = (ANCHO / 2) * Math.sin(Math.abs(a));
    });
    g.en(t, () => suena.ladea(1));
    g.en(t + 430, () => suena.ladea(0.9));
    const cae = t + 1110;
    for (const [i, p] of this.piezas) {
      const c = this.sitio(i), ry = this.torcida(i), x1 = 0.27 + ((i * 13) % 5) * 0.012, x2 = -0.25 - ((i * 7) % 5) * 0.014, d1 = t + 110 + ((i * 5) % 4) * 22, d2 = t + 590 + ((i * 3) % 4) * 24, w = (((i * 29) % 7) - 3) * 0.06;
      g.pista(d1, d1 + 200, (k) => ((p.g.position.x = c.x + x1 * k * k), (p.g.rotation.y = ry + w * k)));
      g.pista(d2, d2 + 230, (k) => ((p.g.position.x = c.x + mezcla(x1, x2, k * k)), (p.g.rotation.y = ry + w * (1 - 2.2 * k))));
      // el golpe de la losa al caer las hace saltar, y caen en su sitio
      g.pista(cae, cae + 250, (k) => {
        p.g.position.set(mezcla(c.x + x2, c.x, suave(k)), 1.5 * k * (1 - k), c.z);
        p.g.rotation.y = mezcla(ry - 1.2 * w, ry, k);
      });
    }
    g.en(t + 330, () => suena.topan(0.8));
    g.en(t + 840, () => suena.topan(1));
    g.golpes.push(cae);
    g.en(cae, () => {
      suena.brazo(0);
      this.sacude(0.6);
      for (const s of [-1, 1]) this.polvo.echa(vec((s * ANCHO) / 2, -0.46, 0), { cuantas: 9, color: "#cdbb9f", radio: 0.5, fuerza: 0.8, sube: 0.35, tam: 0.5, ms: 800, denso: 0.42 });
    });
    g.en(cae + 250, () => suena.topan(0.55));
    g.alarga(cae + 480);
    g.cierres.push(() => {
      this.cuerpo.position.set(0, 0, 0);
      this.cuerpo.rotation.set(0, 0, 0);
      for (const i of this.piezas.keys()) this.asienta(i);
    });
    this.corre(g, () => this.alContar());
  }

  marca(libres: number[], ultima: number | null) {
    this.borraMarcas();
    if (ultima !== null) this.marcaEn("rastro", this.sitio(ultima), PASO * 0.9);
    libres.forEach((i) => this.marcaEn("punto", this.sitio(i), 0.85));
  }
  suelta() {
    super.suelta();
    this.grieta?.suelta();
    [this.oro, this.hondo, this.luz, this.aureola, this.brazo, this.aro, this.plano1].forEach((x) => x.dispose());
  }
}
