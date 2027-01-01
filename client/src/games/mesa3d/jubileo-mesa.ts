/**
 * La mesa de «Jubileo» en 3D (docs/jubileo.md): un tablero con un dibujo claro y el nombre de cada lugar (jubileo-casillas.ts), la
 * ciudad con el templo en el centro y, de fichas, personas que caminan casilla por casilla con la túnica de su color. La cámara va
 * cerca de quien juega, para que se lea todo en un teléfono; el dedo corre el tablero y «Todo» lo muestra entero. Las casas se levantan
 * en la orilla del campo, por dentro de cada lugar. Aquí solo se dibuja: lo que pasa lo cuentan los eventos de la partida, uno detrás de otro.
 */
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, DoubleSide, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, Points, PointsMaterial, SphereGeometry, Vector3,
} from "three";
import { CARCEL, CASILLAS, VUELTA } from "@shared/mesa/jubileo-tablero";
import { MS_J, duraJ, rentaDe, ritmoDe, type EvJubileo, type VistaJubileo } from "@shared/mesa/jubileo";
import { Caminante, moldeCaminante } from "./caminante";
import type { Figura } from "@shared/mesa/figuras";
import type { Pose } from "../templo/three/pose";
import { mesaSonido as suena } from "../templo/mesa/mesa-sonido";
import { Dado } from "./dados";
import { mezcla, sale, suave, type Escena, type Orillas } from "./escena";
import { junta, losa, marco, mueve, reparte } from "./geometria";
import { redondel } from "./materiales";
import { MesaTablero } from "./tablero3d";
import { avanzaFoto, fotoDe, type Foto } from "./jubileo-foto";
import { CENTRO, Casillas, Placas, cuadro, esEsquina, ladoDe, plana, vistela } from "./jubileo-casillas";
import { BANDERA, CASITAS, COLORES_J, JAULA, LLAMA, PALACIO, ciudad, monton, oros, reja, techo, verdes } from "./jubileo-formas";

/** Medidas: la esquina, la mitad del tablero (nueve casillas de 1 por lado) y la orilla del campo donde van las casas. */
const K = 1.7, H = K + 4.5, ORILLA = 0.56, ALTO = 0.06;
export { COLORES_J };
/** Los lugares que llevan placa: los que se compran y el tributo. */
const CON_PLACA = CASILLAS.flatMap((k, c) => ("precio" in k || k.t === "tributo" ? [c] : []));
/** El centro de una casilla (con `adentro`, corrido hacia el centro del tablero). Se empieza abajo a la izquierda y se va hacia la derecha. */
export function centro(c: number, adentro = 0): Vector3 {
  const k = c % 10, o = H - K / 2 - adentro, a = k === 0 ? -(H - K / 2) : -H + K + k - 0.5;
  return [new Vector3(a, ALTO, o), new Vector3(o, ALTO, -a), new Vector3(-a, ALTO, -o), new Vector3(-o, ALTO, a)][ladoDe(c)];
}
/** El ancho y el fondo de una casilla. */
const medida = (c: number): [number, number] => (esEsquina(c) ? [K, K] : ladoDe(c) % 2 ? [K, 1] : [1, K]);
/** Por dónde se camina: del lado del dibujo, para no tapar nunca un nombre. */
const carril = (c: number): Vector3 => {
  const v = centro(c), l = ladoDe(c);
  return v.add(c === CARCEL ? new Vector3(0.5, 0, 0.12) : esEsquina(c) ? new Vector3(c === 20 ? 0.15 : -0.15, 0, 0.1) : l % 2 ? new Vector3(l === 1 ? 0.48 : -0.48, 0, 0) : new Vector3(0, 0, -0.33));
};
/** Cómo se acomodan los que comparten una casilla (a lo ancho y a lo hondo). */
const JUNTOS: [number, number][][] = [
  [[0, 0]], [[-0.23, 0], [0.23, 0]], [[-0.24, 0.1], [0.24, 0.1], [0, -0.2]], [[-0.24, 0.13], [0.24, 0.13], [-0.24, -0.2], [0.24, -0.2]],
  [[-0.26, 0.15], [0.26, 0.15], [0, -0.02], [-0.26, -0.24], [0.26, -0.24]], [[-0.3, 0.15], [0, 0.15], [0.3, 0.15], [-0.3, -0.22], [0, -0.22], [0.3, -0.22]],
];

export type Pintor = { nombre: (c: number) => string; num: (n: number) => string; empenada: string; titulo: string; mazos: { providencia: string; ofrendas: string } };
/** Cuánto se ve de cerca: lo que mide en la pantalla cada casilla (en píxeles), de un teléfono a una computadora. */
const PX_CASILLA = { chica: 84, grande: 104 };
/** Hasta dónde llega el tablero, con su marco. */
const BORDE = 6.62;

export class MesaJubileo extends MesaTablero {
  static readonly DADOS = 100;
  protected alturas = { parado: 56, ancho: 47 };
  protected topes: { alto: [number, number]; giro: number } = { alto: [26, 84], giro: 180 };
  /** 0: cerca de quien juega. 1: el tablero entero. Entre los dos, va en camino. */
  private lejos = 0;
  private quiere = 0;
  /** El centro de lo que se ve de cerca, y a dónde va. */
  private foco = new Vector3(-4.3, 0, 4.3);
  private meta = new Vector3(-4.3, 0, 4.3);
  /** El lugar que se está mirando en la hoja, cuánto tapa ella y cuánto subió ya el tablero (de 0 a 1). */
  private mirado: number | null = null;
  private hoja = 0;
  private tapada = false;
  private sube1 = 0;
  private alLado = 0;
  private corre1 = 0;
  /** La persona corrió el tablero con el dedo: la cámara espera a que pase algo. */
  private suelto = false;
  private quieta = false;
  private gente: Caminante[] = [];
  private casas: Group[] = [];
  private velos: Mesh[] = [];
  /** El marco de cada casilla, con el color de quien tiene el lugar. */
  private aros: Mesh[] = [];
  private bordes: BufferGeometry[];
  private altar: Mesh;
  private jaula = new Group();
  /** El marco dorado del lugar a donde va quien camina. */
  private llega: Mesh;
  private lamparas: { llama: Mesh; luz: number }[] = [];
  private fuego: PointLight;
  private monton: Mesh;
  private dados: Dado[];
  private foto: Foto | null = null;
  private cola: (EvJubileo & { n: number })[] = [];
  private visto = -1;
  private vista: VistaJubileo | null = null;
  private corriendo = false;
  /** A quién acompaña la cámara. */
  private sigo: Caminante | null = null;
  /** Por qué lado del tablero va quien camina. */
  private rumbo: number | null = null;
  /** Se alejó para ver el jubileo: después vuelve sola. */
  private fiesta = false;
  private reloj = 0;
  private antes = 0;
  /** Cada cosa que pasa, cuando le toca verse, con la foto de cómo queda la partida. */
  alPasar: (ev: EvJubileo & { n: number }, f: Foto) => void = () => {};
  alTerminar: (ev: number) => void = () => {};
  /** ¿Se queda quieto hasta que alguien lo cierre? (la tarjeta de quien juega en este teléfono). */
  espera: (ev: EvJubileo) => boolean = () => false;
  /** Se ve cerca o entero (también si la persona pellizcó la pantalla). */
  alMirar: (entero: boolean) => void = () => {};
  /** Se saltó lo que se había juntado: así quedó todo. */
  alSaltar: (f: Foto) => void = () => {};
  private sigueLuego: (() => void) | null = null;
  /** La pausa de lo que se está viendo (al tocar la tarjeta de otro, se acaba antes). */
  private pausada: ReturnType<Escena["anima"]> | null = null;
  /** Lo que se está viendo es una tarjeta. */
  private leyendo = false;
  /** Cambia cada vez que la partida se arma de nuevo. */
  private vuelta = 0;
  /** Cuánto se alarga o se acorta todo, según el ritmo que se eligió. */
  private get r() {
    return this.vista ? ritmoDe(this.vista) : 1;
  }
  private casillas: Casillas;
  private placas = new Placas(CON_PLACA);
  private losas: MeshStandardMaterial;
  private placasCerca: Mesh;
  private placasLejos: Mesh;
  private chispa = redondel("rgba(255,240,200,1)", "rgba(255,190,80,0)");

  constructor(e: Escena, figuras: Figura[], readonly pintor: Pintor) {
    super(e);
    const m = this.m, piedra = m.de("caliza", { tinte: "#eadcc0", pulido: 0.3, relieve: 0.55, sombras: true });
    // la luz pareja que necesitan las personas (sus pinturas no brillan)
    e.scene.add(new HemisphereLight("#fff4df", "#6b5138", 1.1));
    this.mesaDePiedra(9.8, -0.62);
    this.sombraBajo(13.4, 13.4, -0.62);
    this.mete(reparte(losa(13.3, 13.3, 0.56, { esquina: 0.55, canto: 0.1, y: -0.6 }), 5), m.de("nogal", { pulido: 0.55, barniz: 0.35 }), { sombra: true });
    this.mete(reparte(marco(13.3, 13.3, [12.5, 12.5], 0.16, { esquina: 0.55, canto: 0.05, y: -0.04 }), 5, { veta: "z" }), m.de("nogal", { tinte: "#c9a680", pulido: 0.6, barniz: 0.4 }), { sombra: true });
    // las casillas: una losa por lugar, con su dibujo y su nombre en el idioma de cada quien
    const fina = devicePixelRatio > 1.4 && ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) >= 4;
    this.casillas = new Casillas(pintor, fina, () => (this.placas.olvida(), this.pintaPlacas(), this.e.pide()));
    const losas = junta(...CASILLAS.map((_, c) => {
      const p = centro(c), [w, d] = medida(c), g = losa(w - 0.035, d - 0.035, 0.08, { esquina: 0.06, canto: 0.018, y: ALTO - 0.08 });
      return mueve(vistela(g, c, w - 0.035, d - 0.035), p.x, 0, p.z);
    }));
    // la pintura da un poco de luz propia y no pasa por el tono de la escena: así los colores salen vivos y la letra se lee
    this.losas = new MeshStandardMaterial({ map: this.casillas.cerca, emissiveMap: this.casillas.cerca, emissive: "#ffffff", color: "#9a9a9a", emissiveIntensity: 0.5, roughness: 0.8, envMapIntensity: 0.12, toneMapped: false });
    this.mete(losas, this.losas, { sombra: true });
    const placa = new MeshBasicMaterial({ map: this.placas.textura, transparent: true, depthWrite: false, toneMapped: false });
    const placasDe = (sitio: (c: number) => [dx: number, dz: number, w: number]) => this.mete(junta(...CON_PLACA.map((c) => {
      const p = centro(c), [dx, dz, w] = sitio(c);
      return cuadro(p.x + dx, ALTO + 0.006, p.z + dz, w, w * (112 / 256), this.placas.sitio(c));
    })), placa, { recibe: false });
    // acostadas: el nombre va del lado de la ciudad; paradas: sobre la raya, entre el dibujo y el nombre
    this.placasCerca = placasDe((c) => (ladoDe(c) === 1 ? [-0.35, 0.3, 0.64] : ladoDe(c) === 3 ? [0.35, 0.3, 0.64] : [0, 0.147, 0.64]));
    this.placasLejos = placasDe((c) => (ladoDe(c) === 1 ? [-0.38, 0, 0.9] : ladoDe(c) === 3 ? [0.38, 0, 0.9] : [0, 0.5, 0.98]));
    this.placasLejos.visible = false;
    // el campo, con los caminos que salen de las puertas; en la orilla, junto a cada lugar, se levantan sus casas
    const b = H - K;
    this.mete(plana(losa(b * 2 - 0.02, b * 2 - 0.02, 0.05, { esquina: 0.03, canto: 0.01 }), b * 2, b * 2), new MeshStandardMaterial({ map: this.casillas.suelo, emissiveMap: this.casillas.suelo, emissive: "#ffffff", color: "#a2a2a2", emissiveIntensity: 0.34, roughness: 0.95, envMapIntensity: 0.1, toneMapped: false }));
    this.mete(reparte(marco(b * 2, b * 2, [b * 2 - 0.1, b * 2 - 0.1], 0.1, { esquina: 0.04, canto: 0.02, y: 0 }), 2), m.de("caliza", { tinte: "#e6d4ad", pulido: 0.25, relieve: 0.5 }), { sombra: true });
    this.mete(reparte(ciudad(), 2.6), piedra, { sombra: true });
    this.mete(oros(), m.metal("#e9b949", { pulido: 0.72, sombras: true, puro: 0.85 }), { sombra: true });
    this.mete(verdes(), m.liso("#ffffff", { pulido: 0.1, sombras: true }), { sombra: true });
    // el nombre del juego y los dos mazos, delante de la ciudad
    const tinta = new MeshBasicMaterial({ map: this.casillas.centro, transparent: true, depthWrite: false, toneMapped: false });
    this.mete(cuadro(0, 0.056, 2.62, 3.9, 0.975, CENTRO.titulo), tinta, { recibe: false });
    const dorso = new MeshStandardMaterial({ map: this.casillas.centro, emissiveMap: this.casillas.centro, emissive: "#ffffff", color: "#9a9a9a", emissiveIntensity: 0.5, roughness: 0.7, envMapIntensity: 0.12, toneMapped: false });
    for (const [x, sitio] of [[-2.72, CENTRO.providencia], [2.72, CENTRO.ofrendas]] as const) {
      for (let i = 0; i < 6; i++) this.mete(mueve(losa(1.06, 0.795, 0.03, { esquina: 0.08, canto: 0.008 }).rotateY((((i * 7) % 5) - 2) * 0.012), x, 0.045 + i * 0.032, 2.62), m.liso(i % 2 ? "#f6ead0" : "#e7d6b2", { pulido: 0.3 }), { sombra: true });
      this.mete(cuadro(x, 0.05 + 6 * 0.032, 2.62, 1.04, 0.78, sitio), dorso);
    }
    // la jaula baja cuando llega un preso
    this.jaula.position.copy(centro(CARCEL)).add(new Vector3(JAULA.x, 0, JAULA.z));
    this.mete(techo(), piedra, { sombra: true, en: this.jaula });
    this.mete(reja(), m.metal("#6d6a68", { pulido: 0.5, puro: 0.8 }), { sombra: true, en: this.jaula });
    this.jaula.visible = false;
    this.vivas.add(this.jaula);
    // lo que hay para espigar: un montón de monedas que crece
    this.monton = this.mete(monton(), m.metal("#f0c04a", { pulido: 0.7, puro: 0.85 }), { sombra: true, en: this.vivas });
    this.monton.position.copy(centro(20)).add(new Vector3(0.5, 0, 0));
    // las siete lámparas del jubileo, delante del muro
    const arcilla = m.liso("#b06a3a", { pulido: 0.4 }), poste = m.de("caliza", { tinte: "#d9c39a", pulido: 0.25 });
    const llama = LLAMA();
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.72, z = 1.72;
      this.mete(mueve(new CylinderGeometry(0.15, 0.08, 0.11, 18), x, 0.62, z), arcilla, { sombra: true });
      this.mete(mueve(new CylinderGeometry(0.08, 0.13, 0.52, 14), x, 0.31, z), poste, { sombra: true });
      const f = this.mete(llama, new MeshBasicMaterial({ color: "#ffc24a", toneMapped: false }), { en: this.vivas });
      f.position.set(x, 0.68, z);
      f.scale.setScalar(0.001);
      this.lamparas.push({ llama: f, luz: 0 });
    }
    this.fuego = new PointLight("#ffb35a", 0, 7, 1.5);
    this.fuego.position.set(0, 1.4, 2.5);
    e.scene.add(this.fuego);
    // los velos de lo empeñado, y el lugar de las casas
    const velo = new MeshBasicMaterial({ color: "#1b1512", transparent: true, opacity: 0.55, depthWrite: false });
    this.altar = this.mete(LLAMA(true), new MeshBasicMaterial({ vertexColors: true, toneMapped: false }), { en: this.vivas, recibe: false });
    this.altar.position.set(0, 0.56, -1.05);
    const aro = ([[K, K], [1, K], [K, 1]] as const).map(([w, d]) => marco(w - 0.03, d - 0.03, [w - 0.13, d - 0.13], 0.05, { esquina: 0.07, canto: 0.016, y: -0.005 }));
    CASILLAS.forEach((_, c) => {
      const g = new Group();
      // las de arriba quedan delante de su lugar: un poco más lejos, para que no tapen el nombre
      g.position.copy(centro(c, K / 2 + ORILLA / 2 + (ladoDe(c) === 2 ? 0.14 : 0.03))).setY(0.05);
      g.rotation.y = (ladoDe(c) * Math.PI) / 2;
      this.vivas.add(g);
      this.casas.push(g);
      const [w, d] = medida(c), v = new Mesh(new PlaneGeometry(w - 0.04, d - 0.04).rotateX(-Math.PI / 2), velo);
      v.position.copy(centro(c)).setY(ALTO + 0.004);
      v.visible = false;
      this.fijo.add(v);
      this.velos.push(v);
      const t = new Mesh(esEsquina(c) ? aro[0] : aro[ladoDe(c) % 2 ? 2 : 1], velo);
      t.position.copy(centro(c)).setY(ALTO);
      t.visible = false;
      t.castShadow = true;
      this.fijo.add(t);
      this.aros.push(t);
    });
    this.llega = this.mete(new BufferGeometry(), new MeshBasicMaterial({ color: "#ffd84a", transparent: true, toneMapped: false }), { en: this.vivas, recibe: false });
    this.llega.visible = false;
    this.bordes = ([[K, K], [1, K], [K, 1]] as const).map(([w, d]) => marco(w + 0.06, d + 0.06, [w - 0.1, d - 0.1], 0.07, { esquina: 0.1, canto: 0.02, y: 0 }));
    const molde = moldeCaminante();
    for (let a = 0; a < figuras.length; a++) {
      const p = new Caminante(figuras[a], COLORES_J[a % COLORES_J.length], molde, this.pie(0.85, 0.008), () => this.e.pide());
      (p.aro.material as MeshBasicMaterial).color.set("#ffd23c");
      this.vivas.add(p.obj);
      this.gente.push(p);
    }
    this.dados = [0, 1].map(() => new Dado(m, 0.6));
    this.dados.forEach((d, i) => (d.deja(i ? 3 : 5, this.caen(0, i), 0.4 - i * 0.7), this.vivas.add(d.obj)));
    e.alPaso = this.paso;
    // aquí todo va contado: en un teléfono lento se ven menos cuadros, pero la mesa no se atrasa de la partida
    e.salto = 100;
  }
  /** Cuando ya bajaron las piedras y los dibujos del tablero. */
  listas = () => Promise.all([this.m.listas(), this.casillas.listas]);
  /** Lo que dice cada placa: el precio, lo que cuesta caer ahí o que está empeñada. */
  private pintaPlacas() {
    const f = this.foto;
    for (const c of CON_PLACA) {
      const k = CASILLAS[c], a = f?.dueno[c] ?? null, { num, empenada } = this.pintor;
      if (f && a !== null) this.placas.pon(c, f.empeno[c] ? { texto: empenada, color: null, empeno: true } : { texto: k.t === "estanque" ? `×${rentaDe(f as VistaJubileo, c, 1)}` : num(rentaDe(f as VistaJubileo, c)), color: COLORES_J[a] });
      else this.placas.pon(c, { texto: k.t === "tributo" ? `−${num(k.q)}` : "precio" in k ? num(k.precio) : "", color: null });
    }
  }

  // ---------------------------------------------------------------- la cámara
  protected puntos() {
    return [new Vector3(-6.5, 0, 6.5), new Vector3(6.5, 0, 6.5), new Vector3(-6.4, 0.4, -6.4), new Vector3(6.4, 0.4, -6.4)];
  }
  /** Medio ancho y medio fondo de lo que se ve de cerca: las casillas salen del mismo tamaño en cualquier pantalla. */
  private vano(): [number, number] {
    const { ancho, alto } = this.e, o = this.margen(), px = 2 * (Math.min(ancho, alto) < 600 ? PX_CASILLA.chica : PX_CASILLA.grande), tope = (v: number) => Math.max(2.1, Math.min(BORDE, v / px));
    return [tope(ancho - 2 * o.lados), Math.max(mezcla(2.1, 0.8, this.sube1), Math.min(BORDE, (alto - o.arriba - o.abajo) / 0.86 / px))];
  }
  /** En una pantalla ancha, las placas de quienes juegan van a un lado: de cerca, el tablero no se mete debajo. */
  private margen(): Orillas {
    return { ...this.orillas, lados: this.e.ancho >= 1100 ? 300 : this.orillas.lados, abajo: mezcla(this.orillas.abajo, this.hoja, this.sube1) };
  }
  /** Muestra un lugar (el que se compra, se subasta o se mira). La hoja tapa `px` abajo, o `lado` a la derecha: el tablero se corre para que se vea. */
  ensena(c: number | null, px = 0, lado = 0) {
    const cabe = this.e.alto - this.orillas.arriba - px > 130;
    this.mirado = c;
    if (px && cabe) this.hoja = px + 8;
    this.tapada = c !== null && px > 0 && cabe;
    this.alLado = c === null ? 0 : lado;
    this.quieta = false;
    if (c !== null) this.suelto = false;
    else if (this.sigo && !this.suelto) this.hacia(this.sigo, this.rumbo);
    this.e.pide();
  }
  /** El centro de lo que se ve, sin salirse del tablero. */
  private dentro(v: Vector3) {
    const [a, b] = this.vano(), x = Math.max(0, BORDE - a) + 3 * this.corre1;
    // arriba sobra un poco de lugar, para las cabezas
    return v.set(Math.max(-x, Math.min(x, v.x)), 0, Math.max(Math.min(0, b - BORDE - 0.4), Math.min(Math.max(0, BORDE - b), v.z)));
  }
  /** La cámara de este momento: entre cerca (alrededor de `foco`) y el tablero entero. */
  private ponla() {
    const k = suave(this.lejos), [a, b] = this.vano(), { x, z } = this.dentro(this.foco), de = ([[-1, 1], [1, 1], [-1, -1], [1, -1]] as const), o = this.margen();
    const todo = this.puntos(), puntos = de.map(([i, j], n) => new Vector3(x + i * a, 0, z + j * b).lerp(todo[n], k));
    this.e.fija(puntos, { alto: mezcla(this.parado ? 60 : 54, this.parado ? 64 : 54, k), giro: this.giro }, { ...o, lados: mezcla(o.lados, this.orillas.lados, k) });
    const entera = this.lejos > 0.5;
    if (this.placasLejos.visible === entera) return;
    this.placasLejos.visible = entera;
    this.placasCerca.visible = !entera;
    this.losas.map = this.losas.emissiveMap = entera ? this.casillas.lejos : this.casillas.cerca;
  }
  /** Mira a quien juega, un poco por delante de donde está parado. */
  private sigue(p: Caminante | null, c: number | null = null) {
    this.sigo = p;
    this.suelto = false;
    this.quieta = false;
    if (p) this.hacia(p, c);
    this.e.pide();
  }
  private hacia(p: Caminante, c: number | null = null) {
    const l = c === null ? null : ladoDe(c), d = 0.55;
    this.dentro(this.meta.set(p.rig.x + (l === 0 ? d : l === 2 ? -d : 0), 0, p.rig.z + (l === 1 ? -d : l === 3 ? d : 0)));
  }
  encuadra(o: Orillas) {
    this.orillas = o;
    this.ponla();
    this.e.pide();
  }
  /** De cerca o entero. */
  mira(entero: boolean) {
    this.quiere = entero ? 1 : 0;
    this.quieta = false;
    if (!entero && this.foto) this.sigue(this.gente[this.foto.turno], this.foto.pos[this.foto.turno]);
    this.e.pide();
  }
  protected desliza(d: { px: number; py: number }, ev: PointerEvent) {
    if (this.lejos > 0.5) return super.desliza(d, ev);
    const a = this.e.enMesa(d.px, d.py), b = this.e.enMesa(ev.clientX, ev.clientY);
    this.suelto = true;
    this.dentro(this.foco.add(a.sub(b)));
    this.meta.copy(this.foco);
    this.ponla();
    this.e.pide();
  }
  // con dos dedos se acerca y se aleja
  private dedos = new Map<number, [number, number]>();
  private pinza = 0;
  private abre() {
    const [a, b] = [...this.dedos.values()];
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  }
  baja(ev: PointerEvent) {
    this.dedos.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (this.dedos.size === 2) {
      this.olvidaDedo();
      this.pinza = this.abre();
    } else if (this.dedos.size === 1) super.baja(ev);
  }
  arrastra(ev: PointerEvent) {
    if (!this.dedos.has(ev.pointerId)) return;
    this.dedos.set(ev.pointerId, [ev.clientX, ev.clientY]);
    if (this.dedos.size !== 2) return super.arrastra(ev);
    const k = this.abre() / this.pinza;
    if (k > 1.18 || k < 0.85) {
      this.pinza = this.abre();
      if (k > 1 === this.quiere > 0.5) this.alMirar(k < 1);
    }
  }
  sube(ev: PointerEvent) {
    this.dedos.delete(ev.pointerId);
    super.sube(ev);
  }
  /** El lugar que está debajo del dedo, o los dados. */
  protected apunta(x: number, y: number, vale: (id: number) => boolean): number | null {
    const p = this.e.enMesa(x, y, ALTO), d = this.sitio(MesaJubileo.DADOS);
    if (vale(MesaJubileo.DADOS) && Math.hypot(p.x - d.x, p.z - d.z) < 0.95) return MesaJubileo.DADOS;
    const c = CASILLAS.findIndex((_, i) => { const q = centro(i), [w, h] = medida(i); return Math.abs(p.x - q.x) <= w / 2 && Math.abs(p.z - q.z) <= h / 2; });
    return c >= 0 && vale(c) ? c : null;
  }
  *sitios() {
    yield MesaJubileo.DADOS;
    for (let c = 0; c < VUELTA; c++) yield c;
  }
  sitio(c: number) {
    return c === MesaJubileo.DADOS ? this.dados[0].obj.position.clone().lerp(this.dados[1].obj.position, 0.5) : centro(c);
  }

  // ---------------------------------------------------------------- lo que se ve de la partida
  /** Dónde se para `a` en esa casilla, con los demás que están ahí. */
  private lugar(a: number, c: number, f = this.foto!): Vector3 {
    const preso = f.preso[a] > 0 && c === CARCEL, ahi = f.pos.flatMap((p, b) => (b === a || (p === c && !f.fuera[b] && f.preso[b] > 0 === preso) ? [b] : [])), [x, z] = JUNTOS[Math.min(6, ahi.length) - 1][ahi.indexOf(a)];
    if (preso) return centro(c).add(new Vector3(JAULA.x + x * 0.55, 0, JAULA.z + z * 0.55));
    return carril(c).add(c === CARCEL ? new Vector3(0, 0, -ahi.indexOf(a) * 0.4) : ladoDe(c) % 2 && !esEsquina(c) ? new Vector3(z, 0, x) : new Vector3(x * (esEsquina(c) ? 1.5 : 1), 0, z));
  }
  private quietos(ms = 450) {
    const f = this.foto!;
    this.gente.forEach((p, a) => {
      if (f.fuera[a] || p.rig.moving) return;
      const q = this.lugar(a, f.pos[a]), { x, z } = p.rig;
      if (Math.hypot(q.x - x, q.z - z) < 0.02) return;
      this.e.anima(ms * this.r, (k) => (Object.assign(p.rig, { x: mezcla(x, q.x, suave(k)), z: mezcla(z, q.z, suave(k)) }), p.mira()));
    });
  }
  private coloca() {
    const f = this.foto!;
    this.gente.forEach((p, a) => {
      const q = this.lugar(a, f.pos[a]);
      Object.assign(p.rig, { x: q.x, y: ALTO, z: q.z, yaw: 0, moving: 0, pose: "idle" });
      p.obj.visible = !f.fuera[a];
      p.mira();
    });
  }
  /** Las casas y la bandera de un lugar (con `nueva`, lo último cae del cielo y rebota). */
  private viste(c: number, nueva: "casa" | "bandera" | null = null) {
    const f = this.foto!, n = f.casas[c], g = this.casas[c], due = f.dueno[c], piedra = this.m.liso("#ffffff", { pulido: 0.3, sombras: true });
    g.clear();
    this.velos[c].visible = f.empeno[c] > 0;
    this.aros[c].visible = due !== null;
    this.pintaPlacas();
    if (due !== null) {
      this.aros[c].material = this.m.liso(COLORES_J[due], { pulido: 0.5 });
      const b = new Mesh(BANDERA(due), piedra);
      b.position.set(n ? -0.43 : 0, 0, n ? -0.16 : 0);
      b.scale.setScalar(ladoDe(c) === 2 ? 0.72 : f.empeno[c] ? 0.7 : n ? 1 : 1.2);
      // las banderas miran siempre hacia quien juega
      // (y la tela, hacia el campo: así no tapa el nombre)
      b.rotation.y = (-ladoDe(c) * Math.PI) / 2 + (ladoDe(c) === 1 ? Math.PI : 0);
      g.add(b);
    }
    if (n === 5) g.add(new Mesh(PALACIO(), piedra));
    else if (n) {
      const cae = nueva === "casa" ? 1 : 0;
      if (n - cae) g.add(new Mesh(CASITAS(n - cae, n), piedra));
      if (cae) g.add(new Mesh(CASITAS(1, n, n - 1), piedra));
    }
    g.children.forEach((o) => (o.castShadow = o.receiveShadow = true));
    const ultima = nueva === "bandera" ? g.children[0] : g.children[g.children.length - 1];
    if (nueva && ultima) {
      const y = ultima.position.y, s = ultima.scale.x;
      this.e.anima(800 * this.r, (k) => {
        ultima.position.y = y + (1 - sale(Math.min(1, k * 1.35))) * 1.7;
        const r = k > 0.62 ? Math.sin(((k - 0.62) / 0.38) * Math.PI) * 0.22 : 0;
        ultima.scale.set(s * (1 + r), s * (1 - r), s * (1 + r));
      });
      this.chispas(this.casas[c].position, due === null ? "#ffe2a0" : COLORES_J[due], 560 * this.r);
    }
    this.e.pide();
  }
  /** Un puñado de chispas que saltan y caen. */
  private chispas(en: Vector3, color: string, espera = 0, n = 26) {
    if (this.e.quieto) return;
    const g = new BufferGeometry(), v = new Float32Array(n * 3), vel = Array.from({ length: n }, () => [(Math.random() - 0.5) * 2.6, 1.6 + Math.random() * 2.1, (Math.random() - 0.5) * 2.6]);
    g.setAttribute("position", new BufferAttribute(v, 3));
    const m = new PointsMaterial({ map: this.chispa, color, size: 0.24, transparent: true, depthWrite: false, blending: AdditiveBlending }), o = new Points(g, m), p = en.clone();
    o.frustumCulled = false;
    o.visible = false;
    this.e.scene.add(o);
    this.e.anima(1200, (k) => {
      o.visible = true;
      const t = k * 0.9;
      vel.forEach(([a, b, c], i) => v.set([p.x + a * t, p.y + 0.15 + b * t - 3.4 * t * t, p.z + c * t], i * 3));
      g.getAttribute("position").needsUpdate = true;
      m.opacity = 1 - k * k;
    }, () => {
      o.removeFromParent();
      g.dispose();
      m.dispose();
    }, espera);
  }
  /** Una bandada que sale del templo y se va por el cielo. */
  private palomas() {
    if (this.e.quieto) return;
    const blanco = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, side: DoubleSide }), cuerpo = new SphereGeometry(0.07, 10, 8).scale(0.75, 0.75, 1.9), ala = new BufferGeometry(), todas = new Group();
    ala.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, 0.07, 0, 0, -0.08, 0.3, 0.02, -0.04]), 3));
    ala.computeVertexNormals();
    const aves = Array.from({ length: 16 }, (_, i) => {
      const g = new Group(), a = [new Mesh(ala, blanco), new Mesh(ala, blanco)];
      a[1].scale.x = -1;
      g.add(new Mesh(cuerpo, blanco), ...a);
      todas.add(g);
      return { g, a, an: (i / 16) * Math.PI * 2, v: 0.75 + Math.random() * 0.5, h: 2.6 + Math.random() * 2.4, f: Math.random() * 6 };
    });
    this.e.scene.add(todas);
    this.e.anima(4800, (k) => {
      for (const b of aves) {
        const t = Math.max(0, k * 1.15 - b.f * 0.025), r = 0.3 + t * 7 * b.v, an = b.an + t * 2.6;
        b.g.position.set(Math.cos(an) * r, 1.5 + b.h * Math.sin(Math.min(1, t * 1.1) * 1.5), -2 + Math.sin(an) * r * 0.9 + t * 2);
        b.g.rotation.set(0, Math.PI / 2 - an - 1.25, 0);
        const s = Math.sin(k * 120 * b.v + b.f) * 0.85;
        b.a[0].rotation.z = s;
        b.a[1].rotation.z = -s;
        b.g.scale.setScalar(Math.min(1.5, t * 12) * (k > 0.9 ? (1 - k) * 10 : 1) + 0.001);
      }
    }, () => {
      todas.removeFromParent();
      [cuerpo, ala, blanco].forEach((x) => x.dispose());
    }, 5000 * this.r);
  }
  private enciende(n: number) {
    this.lamparas.forEach((l, i) => (l.luz = i < n ? 1 : 0));
  }
  private llena(q: number) {
    const s = q > 0 ? 0.55 + Math.min(1, q / 500) * 0.75 : 0.001, de = this.monton.scale.x;
    if (Math.abs(s - de) > 0.001) this.e.anima(620 * this.r, (k) => this.monton.scale.setScalar(mezcla(de, s, sale(k))));
  }
  private paso = (dt: number) => {
    this.reloj += dt;
    const f = this.foto;
    let mueve = false;
    for (const [a, p] of this.gente.entries()) {
      p.rig.t += dt / 1000;
      // (las piernas van al compás de los pasos)
      if (p.rig.moving) p.rig.phase += (dt * 2.1) / (MS_J.paso * this.r);
      if (p.gesto > 0 && (p.gesto -= dt) <= 0) p.rig.pose = "idle";
      const vivo = p.rig.moving > 0 || p.gesto > 0;
      mueve ||= vivo;
      (p.aro.material as MeshBasicMaterial).opacity = f?.turno === a ? 0.5 + 0.4 * Math.sin(this.reloj / 260) : 0;
      if (vivo) p.mira();
    }
    this.lamparas.forEach((l, i) => {
      const x = l.llama.scale.x, y = l.llama.scale.y, a = l.luz ? 0.94 + 0.1 * Math.sin(this.reloj / 90 + i * 2.1) : 0.001;
      l.llama.scale.set(mezcla(x, a, 0.25), mezcla(y, a * (1 + 0.12 * Math.sin(this.reloj / 60 + i)), 0.3), mezcla(x, a, 0.25));
    });
    (this.llega.material as MeshBasicMaterial).opacity = 0.72 + 0.28 * Math.sin(this.reloj / 120);
    this.altar.scale.set(1 + 0.1 * Math.sin(this.reloj / 110), 1 + 0.18 * Math.sin(this.reloj / 73), 1 + 0.1 * Math.cos(this.reloj / 95));
    this.altar.rotation.y = this.reloj / 900;
    this.fuego.intensity = mezcla(this.fuego.intensity, this.lamparas.filter((l) => l.luz).length * 1.7, 0.1);
    if (this.mirado !== null && !this.suelto) {
      this.dentro(this.meta.copy(centro(this.mirado)));
      // con la hoja al costado, el lugar va al medio de lo que queda libre (entre las placas y la hoja)
      if (this.alLado) this.meta.x = centro(this.mirado).x + ((this.alLado - Math.min(300, this.e.ancho * 0.25)) * this.vano()[0]) / (this.e.ancho - 2 * this.margen().lados);
    }
    else if (this.sigo && !this.suelto && this.sigo.rig.moving) this.hacia(this.sigo, this.rumbo);
    if (!this.quieta) {
      const k = this.e.quieto ? 1 : 1 - Math.exp(-dt / (370 * this.r)), falta = this.quiere - this.lejos;
      this.lejos = Math.abs(falta) < 0.002 ? this.quiere : this.lejos + Math.sign(falta) * Math.min(Math.abs(falta), this.e.quieto ? 1 : dt / (880 * this.r));
      const sube = this.tapada ? 1 : 0, corre = this.alLado ? 1 : 0;
      this.sube1 = Math.abs(sube - this.sube1) < 0.004 ? sube : mezcla(this.sube1, sube, k);
      this.corre1 = Math.abs(corre - this.corre1) < 0.004 ? corre : mezcla(this.corre1, corre, k);
      this.foco.lerp(this.meta, k);
      this.ponla();
      if (this.lejos === this.quiere && this.sube1 === sube && this.corre1 === corre && this.foco.distanceTo(this.meta) < 0.006 && !this.sigo?.rig.moving) this.quieta = true;
      return true;
    }
    if (mueve || this.corriendo) return true;
    // respirar y las llamas van a pocos cuadros por segundo, para cuidar la batería
    if (this.e.quieto || this.reloj - this.antes < 90) return false;
    this.antes = this.reloj;
    for (const p of this.gente) p.mira();
    return true;
  };

  /** Llegó la partida: lo que falta por contar se pone en fila; si es la primera vez, se arma como está. */
  pon(v: VistaJubileo) {
    this.vista = v;
    if (!this.foto || v.ev < this.visto || (v.ev > this.visto && !v.eventos.some((x) => x.n === this.visto + 1))) return this.arma(v);
    this.cola.push(...v.eventos.filter((x) => x.n > this.visto + this.cola.length));
    if (!this.corriendo) this.cuenta();
  }
  private arma(v: VistaJubileo) {
    this.cola = [];
    this.corriendo = false;
    this.sigueLuego = null;
    this.vuelta++;
    this.visto = v.ev;
    this.foto = fotoDe(v);
    if (v.dados) this.dados.forEach((d, i) => d.deja(v.dados![i], this.caen(v.pos[v.turno], i)));
    this.redibuja();
    this.foco.copy(this.meta);
    this.alTerminar(v.ev);
  }
  /** Pone el tablero como está en la foto, sin contar cómo llegó ahí. */
  private redibuja() {
    const f = this.foto!;
    CASILLAS.forEach((_, c) => this.viste(c));
    this.enciende(f.lamparas);
    this.llena(f.rincon);
    this.enjaula(f.preso.some((n) => n > 0));
    this.senala(null);
    this.coloca();
    this.rumbo = f.pos[f.turno];
    this.sigue(this.gente[f.turno], this.rumbo);
  }
  /**
   * Si se juntó demasiado por contar (la pantalla estuvo apagada, o alguien se quedó leyendo su tarjeta), va derecho al último
   * turno: lo que se saltó queda escrito en «Lo que pasó».
   */
  private alcanza() {
    if (this.cola.reduce((s, x) => s + duraJ(x, this.r), 0) < 20_000 * this.r) return;
    let k = this.cola.length - 2;
    while (k > 0 && this.cola[k].t !== "turno") k--;
    if (k <= 0) return;
    for (const ev of this.cola.splice(0, k)) {
      this.foto = avanzaFoto(this.foto!, ev);
      this.visto = ev.n;
    }
    this.redibuja();
    this.alSaltar(this.foto!);
  }
  /** Sigue con lo que viene (se cerró la tarjeta). */
  continua() {
    const s = this.sigueLuego;
    this.sigueLuego = null;
    if (s) s();
    else if (this.pausada && this.leyendo) this.pausada.espera = 0;
  }
  private pausa(ms: number, fn: () => void) {
    // (si mientras tanto la partida se armó de nuevo, esta cuenta ya no va)
    const n = this.vuelta, v = this.e.anima(1, () => {}, () => n === this.vuelta && fn(), ms);
    // sin animaciones, igual hay que dar tiempo a leer
    v.espera = ms;
    this.pausada = v;
  }
  private cuenta() {
    this.pausada = null;
    this.alcanza();
    const ev = this.cola.shift();
    if (!ev) {
      const f = (this.foto = fotoDe(this.vista!));
      this.corriendo = false;
      this.enciende(f.lamparas);
      this.llena(f.rincon);
      this.pintaPlacas();
      this.alTerminar(this.visto);
      return this.e.pide();
    }
    this.corriendo = true;
    this.visto = ev.n;
    this.leyendo = ev.t === "carta";
    this.foto = avanzaFoto(this.foto!, ev);
    const ms = duraJ(ev, this.r), rueda = ev.t === "dados" && !this.e.quieto ? MS_J.rueda * this.r : 0;
    this.muestra(ev);
    // lo que salió se dice cuando los dados se quedan quietos
    if (rueda) return this.pausa(rueda, () => (this.alPasar(ev, this.foto!), this.pausa(ms - rueda, () => this.cuenta())));
    this.alPasar(ev, this.foto);
    if (this.espera(ev)) return void (this.sigueLuego = () => this.cuenta());
    // (sin animaciones, la ficha ya está donde va: no hay que esperar a que camine)
    this.pausa(ev.t === "mueve" && this.e.quieto ? 900 : ms, () => this.cuenta());
  }
  /** Lo que se mueve con cada cosa que pasa, al ritmo de la partida (cuánto dura cada una lo dice `duraJ`). */
  private muestra(ev: EvJubileo) {
    const p = "a" in ev && ev.a !== null ? this.gente[ev.a] : null, r = this.r;
    const haz = (pose: Pose, ms = 1100, quien = p) => quien?.haz(pose, ms * r);
    switch (ev.t) {
      case "turno":
        if (this.fiesta) this.alMirar((this.fiesta = false));
        this.sigue(p, this.foto!.pos[ev.a]);
        break;
      case "otra": haz("cheer"); break;
      case "dados":
        suena.dados(2);
        if (this.suelto) this.sigue(p, this.foto!.pos[ev.a]);
        this.dados.forEach((d, i) => { const a = this.caen(this.foto!.pos[ev.a], i); d.tira(this.e, ev.v[i], a.clone().add(new Vector3(1.5 + i * 0.3, 0.5, 1.9)), a, { ms: (MS_J.rueda - 100) * r, espera: i * 100 * r }); });
        break;
      case "mueve": this.camina(ev.a, ev.de, ev.k); break;
      case "compra": suena.sello(); this.viste(ev.c, "bandera"); haz("cheer", 1400); break;
      case "subasta": suena.martillo(); break;
      case "puja": suena.pieza(); haz("point", 650); break;
      case "remate": suena.martillo(); if (p) (this.viste(ev.c, "bandera"), haz("cheer", 1400)); break;
      case "casa": suena.pieza(); this.viste(ev.c, "casa"); break;
      case "vende":
      case "empena":
      case "rescata": suena.monedas(3); this.viste(ev.c); break;
      case "trato": haz("offer", 1100, this.gente[ev.x.de]); break;
      case "acuerdo":
        if (ev.si) {
          suena.sello();
          [...ev.x.da.c, ...ev.x.pide.c].forEach((c) => this.viste(c, "bandera"));
          for (const a of [ev.x.de, ev.x.a]) haz("clap", 1400, this.gente[a]);
        }
        break;
      case "lampara": suena.lampara(ev.k); this.enciende(ev.k); this.chispas(new Vector3((ev.k - 4) * 0.72, 0.8, 1.72), "#ffc860", 0, 16); break;
      case "jubileo":
        suena.bocina();
        this.fiesta = this.quiere < 0.5;
        this.alMirar(true);
        this.enciende(7);
        CASILLAS.forEach((_, c) => this.velos[c].visible && this.viste(c));
        this.gente.forEach((x) => haz("cheer", 6800, x));
        this.palomas();
        for (let i = 0; i < 6; i++) this.chispas(new Vector3((i - 2.5) * 1.3, 0.9, -0.6 + (i % 2) * 1.2), COLORES_J[i], (5000 + i * 300) * r, 30);
        break;
      case "carcel": {
        const q = p!, a = this.lugar(ev.a, CARCEL), { x, z } = q.rig;
        haz("gasp", 2200);
        this.sigue(q);
        this.dentro(this.meta.copy(a));
        this.e.anima(1350 * r, (k) => {
          const s = suave(k);
          Object.assign(q.rig, { x: mezcla(x, a.x, s), z: mezcla(z, a.z, s), y: ALTO + Math.sin(k * Math.PI) * 2.4 });
          q.mira();
        }, () => this.quietos());
        this.e.anima(1, () => {}, () => this.enjaula(true, 420 * r), 1200 * r);
        this.e.anima(1, () => {}, () => suena.reja(), 1600 * r);
        break;
      }
      case "sale": suena.bien(); haz("cheer"); this.enjaula(this.foto!.preso.some((n) => n > 0), 620 * r); this.quietos(720); break;
      case "preso": haz("think"); break;
      case "quiebra": suena.mal(); CASILLAS.forEach((_, c) => this.viste(c)); this.e.anima(1100 * r, (k) => p!.obj.scale.setScalar(Math.max(0.001, 1 - k * k)), () => (p!.obj.visible = false)); break;
      case "carta": suena.carta(); break;
      case "jornal":
      case "cobra": suena.monedas(4); haz("cheer"); break;
      case "espiga": suena.monedas(8); this.llena(0); this.chispas(this.monton.position, "#ffd45e"); haz("cheer", 1400); break;
      case "paga": suena.monedas(3); haz("offer"); if (ev.x === null) this.llena(this.foto!.rincon); break;
      case "debe": suena.mal(); haz("gasp"); break;
      case "descanso": suena.bien(); break;
      case "fin": this.alMirar(true); p?.haz("cheer", 4000); break;
    }
  }
  /** Dónde caen los dados: entre la ciudad y las casas, al lado de quien los tira. */
  private caen(c: number, i: number): Vector3 {
    const { x, z } = centro(c), q = i ? 0.4 : -0.4, l = ladoDe(c), entre = (v: number, t: number) => Math.max(-t, Math.min(t, v));
    return l % 2 && !esEsquina(c) ? new Vector3(l === 1 ? 3.54 : -3.54, 0.05, entre(z, 2.9) + q) : new Vector3(entre(x, 2.95) + q, 0.05, z > 0 ? 3.45 : -3.68);
  }
  /** El marco dorado que señala a dónde va a llegar. */
  private senala(c: number | null) {
    this.llega.visible = c !== null;
    if (c === null) return;
    this.llega.geometry = this.bordes[esEsquina(c) ? 0 : ladoDe(c) % 2 ? 2 : 1];
    this.llega.position.copy(centro(c)).setY(ALTO - 0.02);
  }
  /** La jaula baja si hay alguien preso, y se va cuando no queda nadie. */
  private enjaula(hay: boolean, ms = 0) {
    const j = this.jaula, de = j.visible ? j.position.y - ALTO : 5, a = hay ? 0 : 5;
    if (j.visible === hay && Math.abs(de - a) < 0.01) return;
    j.visible = true;
    this.e.anima(ms, (k) => (j.position.y = ALTO + mezcla(de, a, hay ? k * k : suave(k))), () => (j.visible = hay));
  }
  private camina(a: number, de: number, n: number) {
    const p = this.gente[a], pasos = Math.abs(n), s = Math.sign(n), ms = MS_J.paso * Math.min(14, pasos) * this.r, hasta = (de + n + VUELTA) % VUELTA;
    const camino = Array.from({ length: pasos }, (_, i) => (i === pasos - 1 ? this.lugar(a, hasta) : carril((de + s * (i + 1) + VUELTA) % VUELTA))), sale0 = new Vector3(p.rig.x, 0, p.rig.z);
    this.rumbo = de;
    this.sigue(p, de);
    this.senala(hasta);
    let i0 = -1;
    Object.assign(p.rig, { moving: 1, pose: "walk" });
    p.gesto = 0;
    this.e.anima(ms, (k) => {
      const x = Math.min(pasos - 1e-6, k * pasos), i = Math.floor(x), u = x - i, d = i ? camino[i - 1] : sale0, h = camino[i];
      if (i !== i0) (i0 = i), (this.rumbo = (de + s * (i + 1) + VUELTA) % VUELTA), suena.salto(i % 6);
      const dif = ((((Math.atan2(h.x - d.x, h.z - d.z) - p.rig.yaw) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      Object.assign(p.rig, { x: mezcla(d.x, h.x, u), z: mezcla(d.z, h.z, u), yaw: p.rig.yaw + dif * 0.3 });
      p.mira();
    }, () => {
      Object.assign(p.rig, { moving: 0, pose: "idle", yaw: 0 });
      p.mira();
      this.senala(null);
      this.quietos();
    });
    this.quietos();
  }
  suelta() {
    super.suelta();
    this.casillas.suelta();
    this.placas.suelta();
    this.chispa.dispose();
  }
}
