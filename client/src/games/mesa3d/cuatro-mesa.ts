/**
 * El cuatro en raya de vidrio ahumado, vivo (pedido de Luis, 1-ene-2027). La ficha se asoma arriba de la columna, cae con su peso, rebota y
 * el tablero entero cimbra. Al ganar, las cuatro se encienden una por una, un rayo de luz las cruza, se abre la compuerta de abajo (como en
 * el juguete de verdad) y todas las demás caen en cascada a la mesa (`cuatro-caida.ts`), mientras las cuatro siguen arriba brillando.
 */
import { AdditiveBlending, ConeGeometry, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Path, PlaneGeometry, Shape, SphereGeometry, TorusGeometry, Vector3, type BufferGeometry, type Material } from "three";
import { COLUMNAS, FILAS, type VistaCuatro } from "@shared/mesa/cuatro-en-raya";
import { Caida } from "./cuatro-caida";
import { chispas } from "./destellos";
import { mezcla, sale, suave, tramo, type Escena } from "./escena";
import { Guion, MesaViva, discoTorneado, vec } from "./fichas-viva";
import { cuatroSonido as suena } from "./fichas-sonido";
import { junta, losa } from "./geometria";

const R = 0.44;
/** A qué altura queda el centro de la fila de abajo: debajo del vidrio cabe una ficha parada. */
const BASE = 1.5, BAJO = BASE - 0.5, TOPE = BASE + FILAS - 0.3;
const TINTA = ["#b22a20", "#e6a934"] as const;
/** Con qué fuerza cae una ficha (en casillas por segundo, por segundo). */
const PESO = 71;
type Ficha = { o: Mesh; q: 0 | 1 };

export class MesaCuatro extends MesaViva {
  private fichas = new Map<number, Ficha>();
  private n = -9;
  /** El tablero entero, con sus fichas: se mece de una sola pieza. */
  private cuerpo = new Group();
  private compuerta = new Group();
  private luces = new Group();
  private flechas: Mesh[] = [];
  private disco: BufferGeometry;
  private argolla = new TorusGeometry(0.43, 0.05, 12, 44);
  private plano1 = new PlaneGeometry(1, 1);
  private oro = new MeshStandardMaterial({ color: "#ffd27a", emissive: "#ffb43c", emissiveIntensity: 1.5, roughness: 0.3, metalness: 0.4 });
  private verde = new MeshStandardMaterial({ color: "#7fd45f", emissive: "#4fae33", emissiveIntensity: 0.9, roughness: 0.4 });
  private aureola = new MeshBasicMaterial({ map: this.mancha, color: "#ffc766", transparent: true, opacity: 0.55, blending: AdditiveBlending, depthWrite: false });
  private rayo = new MeshBasicMaterial({ map: this.mancha, color: "#fff0c8", transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, depthTest: false });
  /** La columna de la última jugada: la dice la pantalla, para poder repetirla. */
  columna: number | null = null;

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 13, ancho: 11 };
    this.plano = 3;
    this.topes = { alto: [3, 45], giro: 60 };
    this.disco = discoTorneado(0.24 / R).scale(R, R, R).translate(0, -0.12, 0).rotateX(Math.PI / 2);
    e.mundo.add(this.cuerpo);
    this.cuerpo.add(this.vivas, this.compuerta, this.luces);
    // dos vidrios ahumados con sus 42 huecos: las fichas caen entre los dos
    const vidrio = (z: number) => {
      const s = new Shape(), w = COLUMNAS / 2 + 0.06, h = FILAS + 0.1, r = 0.12;
      s.moveTo(-w + r, 0).lineTo(w - r, 0).quadraticCurveTo(w, 0, w, r).lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h).lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r).lineTo(-w, r).quadraticCurveTo(-w, 0, -w + r, 0);
      for (let c = 0; c < COLUMNAS; c++) for (let f = 0; f < FILAS; f++) s.holes.push(new Path().absarc(c - 3, f + 0.55, 0.405, 0, Math.PI * 2, true));
      return new ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 22 }).translate(0, BAJO, z);
    };
    const en = this.cuerpo;
    this.mete(junta(vidrio(0.17), vidrio(-0.26)), this.m.vidrio("#3b3029", 0.42), { recibe: false, en });
    const bronce = this.m.metal("#b98f5e", { pulido: 0.62, puro: 0.6 }), acero = this.m.metal("#dcbf90", { pulido: 0.74, puro: 0.7 });
    const aros: BufferGeometry[] = [];
    for (let c = 0; c < COLUMNAS; c++) for (let f = 0; f < FILAS; f++) aros.push(new TorusGeometry(0.41, 0.021, 8, 40).translate(c - 3, f + BASE, 0.285));
    this.mete(junta(...aros), acero, { en });
    const w = COLUMNAS / 2 + 0.2, alto = TOPE + 0.02;
    const barra = (dx: number, dy: number, dz: number, x: number, y: number, z: number) => losa(dx, dz, dy, { esquina: 0.06, canto: 0.05, y: dy / 2 }).translate(x, y, z);
    this.mete(
      junta(
        barra(0.26, alto, 0.62, -w, alto / 2 + 0.04, 0), barra(0.26, alto, 0.62, w, alto / 2 + 0.04, 0),
        barra(w * 2, 0.09, 0.1, 0, alto + 0.02, 0.24), barra(w * 2, 0.09, 0.1, 0, alto + 0.02, -0.24),
        losa(0.62, 2.9, 0.2, { esquina: 0.3, canto: 0.06, y: 0.1 }).translate(-w, 0, 0), losa(0.62, 2.9, 0.2, { esquina: 0.3, canto: 0.06, y: 0.1 }).translate(w, 0, 0),
      ),
      bronce, { sombra: true, en },
    );
    // la compuerta: una corredera con un puentecito debajo de cada columna; se corre media casilla y todas quedan en el aire
    const y = BASE - 0.48;
    this.mete(
      junta(
        barra(w * 2 + 0.1, 0.16, 0.11, 0, y, 0.255), barra(w * 2 + 0.1, 0.16, 0.11, 0, y, -0.255),
        ...Array.from({ length: COLUMNAS }, (_, c) => barra(0.12, 0.12, 0.44, c - 3, y, 0)),
        barra(0.16, 0.22, 0.66, w + 0.2, y, 0),
      ),
      bronce, { sombra: true, en: this.compuerta },
    );
    this.mete(new SphereGeometry(0.13, 22, 16).translate(w + 0.36, y, 0), acero, { sombra: true, en: this.compuerta });
    for (let c = 0; c < COLUMNAS; c++) {
      const f = this.mete(new ConeGeometry(0.17, 0.26, 24).rotateX(Math.PI), acero);
      f.position.set(c - 3, TOPE + 0.4, 0);
      this.flechas.push(f);
    }
    this.mesaRedonda(6.6, -0.02, "#8d8072");
    this.sombraBajo(7.6, 2.6, -0.02);
    e.sol.target.position.set(0, 3.2, 0);
    this.prepara([() => this.calienta([this.oro, this.aureola, this.rayo])]);
  }
  protected puntos() {
    const w = COLUMNAS / 2 + 0.55, p = [[-w, 0, 0.6], [w, 0, 0.6], [-w, TOPE + 0.55, 0], [w, TOPE + 0.55, 0]].map(([x, y, z]) => vec(x, y, z));
    if (!this.cenital) p.push(vec(0, 0, 2.2));
    return p;
  }
  private juego: number[] = [];
  usa(columnas: number[]) {
    this.juego = columnas;
  }
  sitios = () => this.juego;
  sitio = (c: number) => vec(c - 3, FILAS / 2 + BASE, 0);
  /** Sirve tocar en cualquier parte de la columna. */
  protected apunta(x: number, y: number, vale: (id: number) => boolean): number | null {
    const r = this.e.lienzo.getBoundingClientRect(), px = x - r.left, py = y - r.top;
    const cerca = Array.from({ length: COLUMNAS }, (_, c) => ({ c, p: this.e.proyecta(this.sitio(c)) })).sort((a, b) => Math.abs(a.p.x - px) - Math.abs(b.p.x - px))[0];
    const arriba = this.e.proyecta(vec(0, TOPE + 1, 0)).y, abajo = this.e.proyecta(vec(0, -0.1, 0)).y;
    const medio = Math.abs(this.e.proyecta(this.sitio(1)).x - this.e.proyecta(this.sitio(0)).x) * 0.7;
    return py > arriba - 24 && py < abajo + 10 && Math.abs(cerca.p.x - px) < medio && vale(cerca.c) ? cerca.c : null;
  }
  private lugar = (i: number) => vec((i % COLUMNAS) - 3, Math.floor(i / COLUMNAS) + BASE, 0);

  // ---------------------------------------------------------------- poner la jugada
  private nueva(q: 0 | 1, i: number): Ficha {
    const mat: Material = q === 0 ? this.m.liso(TINTA[0], { pulido: 0.7, barniz: 0.9 }) : this.m.metal(TINTA[1], { pulido: 0.7, puro: 0.42 }), o = new Mesh(this.disco, mat);
    o.castShadow = o.receiveShadow = true;
    o.position.copy(this.lugar(i));
    this.vivas.add(o);
    const f: Ficha = { o, q };
    this.fichas.set(i, f);
    return f;
  }
  private arma(t: VistaCuatro["t"]) {
    this.limpia();
    this.vivas.clear();
    this.luces.clear();
    this.fichas.clear();
    this.compuerta.position.x = 0;
    this.cuerpo.rotation.set(0, 0, 0);
    t.forEach((q, i) => q !== null && this.nueva(q, i));
    this.e.pide();
  }
  /** Pone la posición; si es la que sigue, la ficha cae de verdad. Devuelve cuánto tarda. */
  pon(v: VistaCuatro, n: number): number {
    // la misma posición otra vez (la sala la repite cada tanto): nada que mover
    if (n === this.n && v.t.every((q, i) => q === (this.fichas.get(i)?.q ?? null))) return 0;
    this.termina();
    const nuevas = v.t.flatMap((q, i) => (q !== null && !this.fichas.has(i) ? [i] : [])), sigue = n === this.n + 1 && nuevas.length === 1 && [...this.fichas].every(([i, f]) => v.t[i] === f.q);
    this.n = n;
    const fin = !!v.linea || v.t.every((q) => q !== null);
    if (!sigue) {
      this.arma(v.t);
      v.linea?.forEach((i) => this.brilla(i, 1));
      this.alLlegar(n);
      if (fin) this.alContar();
      return 0;
    }
    const g = new Guion(), i = nuevas[0], f = this.nueva(v.t[i]!, i);
    this.cae(g, f, i);
    return this.corre(g, () => {
      this.alLlegar(n);
      if (fin) this.acaba(v);
    });
  }
  /** Vuelve a mostrar la última jugada (donde solo se ve el final: la ciudad). */
  otraVez(v: VistaCuatro, n: number) {
    const c = this.columna, i = c === null ? -1 : v.t.reduce((y, q, k) => (q !== null && k % COLUMNAS === c ? k : y), -1);
    if (i < 0) return this.alContar();
    this.termina();
    this.arma(v.t.map((q, k) => (k === i ? null : q)));
    this.n = n - 1;
    this.pon(v, n);
  }

  /** Se asoma arriba de la columna, la sueltan, cae con aceleración de verdad y rebota dos veces; el tablero cimbra. */
  private cae(g: Guion, { o }: Ficha, i: number) {
    const p = this.lugar(i), y0 = TOPE + 0.42, h = y0 - p.y, asoma = 130, suelta = 165, toca = suelta + Math.sqrt((2 * h) / PESO) * 1000, fila = Math.floor(i / COLUMNAS);
    const botes = [0.085 * h, 0.0085 * h].map((x) => ({ x, ms: 2000 * Math.sqrt((2 * x) / PESO) })), lado = i % 2 ? 1 : -1, fuerza = 0.35 + 0.65 * (h / (FILAS + 0.1));
    g.en(0, () => suena.asoma());
    g.pista(0, asoma, (k) => {
      o.position.set(p.x, y0 + 1.25 * (1 - sale(k)), 0);
      o.scale.setScalar(Math.min(1, 0.2 + k * 1.8));
    });
    g.en(suelta, () => suena.baja(toca - suelta));
    g.pista(suelta, toca, (k) => {
      o.position.y = y0 - h * k * k;
      // entre los dos vidrios va dando topecitos
      o.rotation.set(0.05 * Math.sin(k * 13) * (1 - k), 0.07 * lado * Math.sin(k * 17) * (1 - k), 0);
    });
    let t = toca;
    const golpe = (en: number, f: number) => g.en(en, () => suena.choca(f));
    golpe(toca, fuerza);
    botes.forEach(({ x, ms }, k) => {
      const de = t;
      g.pista(de, de + ms, (z) => (o.position.y = p.y + 4 * x * z * (1 - z)));
      golpe((t = de + ms), fuerza * (k ? 0.12 : 0.34));
    });
    // las de abajo sienten el golpe, y todo el tablero se mece: más, cuanto más alto cayó
    for (let k = 1; k <= fila; k++) {
      const de = this.fichas.get(i - k * COLUMNAS)?.o, en = toca + k * 13;
      if (de) g.pista(en, en + 130, (z) => (de.position.y = p.y - k + (0.055 / k) * fuerza * Math.sin(z * Math.PI)));
    }
    this.mece(g, toca, fuerza, lado);
    g.en(toca, () => {
      navigator.vibrate?.(Math.round(6 + 12 * fuerza));
      if (fila) return;
      // la del fondo levanta polvo dorado
      for (const z of [0.4, -0.4]) this.polvo.echa(vec(p.x, BASE - 0.42, z), { cuantas: 9, color: "#ffc861", radio: 0.3, fuerza: 0.85, sube: 0.5, tam: 0.34, ms: 820, denso: 0.62 });
      chispas(this.e, this.mancha, vec(p.x, BASE - 0.36, 0.4), { cuantas: 9, fuerza: 0.7, tam: 0.12, ms: 560 });
    });
    g.alarga(t + 90);
    g.resumen = [toca, () => suena.choca(0.7)];
    g.cierres.push(() => {
      for (const [k, f] of this.fichas) {
        f.o.position.copy(this.lugar(k));
        f.o.rotation.set(0, 0, 0);
        f.o.scale.setScalar(1);
      }
      this.cuerpo.rotation.set(0, 0, 0);
    });
  }
  /** El tablero se mece sobre sus patas y se va calmando. */
  private mece(g: Guion, t: number, f: number, lado: number, ms = 430) {
    g.pista(t, t + ms, (k, s) => {
      const x = f * (1 - k) ** 2, w = (s - t) / 1000;
      this.cuerpo.rotation.set(0.011 * x * Math.sin(w * 46), 0, 0.0035 * x * lado * Math.sin(w * 38));
    });
  }

  // ---------------------------------------------------------------- cómo terminó
  /** Una que ganó: sale al frente (`k`: cuánto) con su argolla de luz. */
  private brilla(i: number, k: number) {
    const f = this.fichas.get(i)!, p = this.lugar(i);
    f.o.position.set(p.x, p.y, 0.46 * k);
    let luz = f.o.userData.luz as Group | undefined;
    if (!luz) {
      f.o.userData.luz = luz = new Group();
      const h = new Mesh(this.plano1, this.aureola);
      h.scale.setScalar(1.9);
      h.position.z = -0.13;
      luz.add(new Mesh(this.argolla, this.oro), h);
      this.luces.add(luz);
    }
    luz.position.copy(f.o.position);
    luz.scale.setScalar(Math.max(0.001, k));
  }
  private acaba(v: VistaCuatro) {
    const g = new Guion(), plana = this.cenital, linea = [...(v.linea ?? [])].sort((a, b) => (a % COLUMNAS) - (b % COLUMNAS) || a - b), demas = [...this.fichas].filter(([i]) => !linea.includes(i)).sort(([a], [b]) => a - b);
    const rayo = new Mesh(this.plano1, this.rayo);
    let t = plana ? 150 : 260;
    if (linea.length) {
      const ps = linea.map(this.lugar), cada = plana ? 150 : 215;
      if (!plana) g.en(40, () => this.ve(ps.flatMap((p) => [vec(p.x - 1, p.y - 1, 0), vec(p.x + 1, p.y + 1, 0)]), { alto: 9, giro: this.giro * 0.55 }, 620));
      // se encienden una por una
      linea.forEach((i, k) => {
        const en = t + k * cada, p = ps[k];
        g.pista(en, en + 260, (z) => this.brilla(i, sale(z) * (1 + 0.24 * Math.sin(z * Math.PI))));
        g.en(en, () => {
          suena.enciende(k);
          chispas(this.e, this.mancha, vec(p.x, p.y, 0.6), { cuantas: 10, fuerza: 0.85, tam: 0.15, ms: 620 });
        });
      });
      t += linea.length * cada + 130;
      // y un rayo de luz las cruza
      const a = ps[0], b = ps[ps.length - 1], largo = a.distanceTo(b), dura = 330, t1 = t;
      rayo.rotation.z = Math.atan2(b.y - a.y, b.x - a.x);
      g.en(t1, () => {
        this.suma(rayo);
        suena.rayo();
      });
      g.pista(t1, t1 + dura + 260, (k, s) => {
        const x = tramo(s, t1, t1 + dura), cola = suave(tramo(s, t1 + 120, t1 + dura + 260)), z0 = mezcla(-0.7, largo + 0.7, cola * 0.5), z1 = mezcla(-0.7, largo + 0.7, suave(x)), m = (z0 + z1) / 2 / largo;
        rayo.position.set(mezcla(a.x, b.x, m), mezcla(a.y, b.y, m), 0.74);
        rayo.scale.set(Math.max(0.3, z1 - z0) * 1.25, 0.95, 1);
        this.rayo.opacity = Math.min(1, x * 5) * (1 - tramo(k, 0.55, 1));
        // cada una brinca cuando le pasa por encima
        linea.forEach((i, j) => {
          const q = tramo(s, t1 + (j / linea.length) * dura, t1 + (j / linea.length) * dura + 230);
          if (q > 0) this.brilla(i, 1 + 0.5 * Math.sin(q * Math.PI));
        });
      });
      g.en(t1 + dura + 260, () => this.saca(rayo));
      t += dura + (plana ? 60 : 130);
    }
    // se abre la compuerta y cae todo lo demás
    const abre = t + (plana ? 100 : linea.length ? 420 : 560), tope = Math.max(BASE + 3.5, ...linea.map((i) => this.lugar(i).y + 0.8));
    if (!plana) g.en(t, () => this.ve([vec(-3.6, 0, 0.5), vec(3.6, 0, 0.5), vec(-2.7, 0, 3.5), vec(2.7, 0, 3.5), ...[-3.4, 3.4].map((x) => vec(x, tope, 0))], { alto: 21, giro: this.giro * 0.6 }, 760));
    let caida: Caida | null = null, sono = 0, dura = 0;
    if (demas.length) {
      // primero se ensaya sin que se vea: el resultado espera justo hasta que la última quede quieta
      const ensayo = this.cascada(demas, v), cae = (c: Caida) => c.lleva(demas.map(([, f]) => f.o));
      while (ensayo.pasa(20)) dura += 20;
      g.pista(abre - 130, abre, (k) => (this.compuerta.position.x = -0.05 * Math.sin(k * Math.PI)));
      g.pista(abre, abre + 110, (k) => (this.compuerta.position.x = 0.5 * sale(k)));
      g.golpes.push(abre + 60);
      g.en(abre, () => suena.compuerta());
      this.mece(g, abre, 0.9, 1, 420);
      g.en(abre + 70, () => {
        this.sacude(0.34);
        caida = this.cascada(demas, v);
        caida.alChocar = (en, f) => {
          const ya = performance.now();
          if (f > 5 && en.y < 0.1) this.polvo.echa(en.clone().setY(0.03), { cuantas: 2, color: "#cdb89a", radio: 0.1, fuerza: 0.7, sube: 0.3, tam: 0.34, ms: 640, denso: 0.3 });
          if (ya - sono < 34) return;
          sono = ya;
          suena.rueda(Math.min(1, f / 9));
        };
      });
      g.cada((_, ds) => {
        if (!caida) return;
        caida.pasa(ds);
        cae(caida);
      });
      g.alarga(abre + 70 + dura + 480);
    } else g.alarga(abre + 500);
    g.en(g.fin - 380, () => this.aleja(900));
    g.cierres.push(() => {
      // si se cortó antes de abrir, el tablero se queda lleno; si ya estaban cayendo, quedan donde iban a quedar
      caida?.termina();
      caida?.lleva(demas.map(([, f]) => f.o));
      if (!caida) this.compuerta.position.x = 0;
      linea.forEach((i) => this.brilla(i, 1));
      rayo.removeFromParent();
      this.cuerpo.rotation.set(0, 0, 0);
      this.aleja(500);
    });
    this.corre(g, () => this.alContar());
  }
  private cascada(demas: [number, Ficha][], v: VistaCuatro): Caida {
    // con un azar que sale de la posición: en los dos teléfonos cae igual
    const semilla = v.t.reduce<number>((s, q, i) => (s * 31 + (q === null ? 0 : q + 1) * (i + 7)) % 99991, 17);
    return new Caida(demas.map(([i]) => ({ p: this.lugar(i), col: (i % COLUMNAS) - 3 })), { bajo: BAJO, pata: [3.39, 1.75], lejos: 4.7 }, semilla);
  }

  /** Las flechas verdes dicen dónde puedes soltar la ficha. */
  marca(columnas: number[]) {
    this.flechas.forEach((f, c) => {
      f.material = this.verde;
      f.visible = columnas.includes(c);
    });
    this.e.pide();
  }
  mira(frente: boolean, _giro = 0, ms = 900) {
    super.mira(frente, frente ? 0 : -19, ms);
  }
  suelta() {
    super.suelta();
    [this.oro, this.verde, this.aureola, this.rayo, this.disco, this.argolla, this.plano1].forEach((x) => x.dispose());
  }
}
