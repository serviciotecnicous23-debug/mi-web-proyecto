/**
 * Las damas chinas en 3D (shared/mesa/damas-chinas.ts): la estrella de madera con sus 121 hoyos labrados y las canicas de
 * vidrio con su veta adentro. Cada punta está teñida del color de quien la tiene que llenar. Tu punta queda siempre cerca: se
 * giran los lugares, no la cámara, para que la luz y las sombras vengan siempre del mismo lado.
 */
import {
  BufferGeometry, Color, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Path, PlaneGeometry, RingGeometry, Shape, ShapeGeometry,
  SphereGeometry, TorusGeometry, Vector2, Vector3,
} from "three";
import { CELDAS, HOYOS, VECINOS, celdaEn, enfrente, hoyosDePunta, type DamasChinasVista, type EvDamasChinas } from "@shared/mesa/damas-chinas";
import { golpe, nota } from "../templo/mesa/mesa-sonido";
import { colorDe } from "../templo/mesa/vida";
import { chispas } from "./destellos";
import { mezcla, type Escena, type Orillas } from "./escena";
import { contorno, cuenco, junta, reparte, type Perfil } from "./geometria";
import { redondel } from "./materiales";
import { MesaTablero } from "./tablero3d";

type Ev = EvDamasChinas & { n: number };
type Mueve = Extract<EvDamasChinas, { t: "mueve" }>;
type Bola = { o: Mesh; a: number };

/** La estrella llega hasta `R`; la moldura, un poco más. Los hoyos están a 1 de distancia. */
const R = 8.03, R_MOLDE = R + 0.72, R_HOYO = 0.335, R_BOLA = 0.43, REPOSO = Math.sqrt(R_BOLA ** 2 - R_HOYO ** 2) - 0.012;
/** Donde se juntan las maderas de las puntas con la del centro (a mitad de camino entre la fila 4 y la 5). */
const R_CENTRO = 4.5;
const MADERA = "#bd8f5c";
const GRADOS = Math.PI / 180, SEN60 = Math.sqrt(3) / 2;
export const SALTO = 330;
const COLA = 300;
const PERFIL_HOYO: Perfil = [[1, 0], [0.965, -0.01], [0.92, -0.042], [0.84, -0.105], [0.66, -0.195], [0.4, -0.255], [0, -0.275]];
/** Las cintas de adentro de cada canica: cuántas salen del eje, cuánto se retuercen y su color. Nunca cuatro: harían una cruz. */
const VETAS = [[2, 2.5, "#fff3df"], [3, 1.7, "#e6f6ff"], [2, 3.7, "#f6f3a4"], [3, 2.4, "#8a2d0c"], [3, 3.2, "#f1dcff"], [2, 1.5, "#ffffff"]] as const;
/** Cada salto de la cadena suena más alto (una escala que siempre cae bien). */
const ESCALA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28];

/** Una canica que cae sobre madera: el toque de vidrio y el golpecito. */
function vidrio(k: number, fuerte = 1) {
  const f = 1175 * 2 ** (ESCALA[Math.min(k, ESCALA.length - 1)] / 12);
  nota(f, 0, 0.26, "sine", 0.17 * fuerte);
  nota(f * 2.74, 0.002, 0.11, "sine", 0.055 * fuerte);
  golpe(0, 0.03, 1900, 0.2 * fuerte, 3);
}
/** Cae y rebota (de 0 a 1). */
function rebota(k: number) {
  if (k < 1 / 2.75) return 7.5625 * k * k;
  if (k < 2 / 2.75) return 7.5625 * (k -= 1.5 / 2.75) * k + 0.75;
  if (k < 2.5 / 2.75) return 7.5625 * (k -= 2.25 / 2.75) * k + 0.9375;
  return 7.5625 * (k -= 2.625 / 2.75) * k + 0.984375;
}
/** Un punto a `grados` de quien mira (en el sentido del reloj) y a `r` del centro, en el dibujo de una forma. */
const rumbo = (grados: number, r: number) => new Vector2(-Math.sin(grados * GRADOS) * r, -Math.cos(grados * GRADOS) * r);
/** La estrella, con las seis puntas redondas. */
function estrella<T extends Path>(hasta: number, redonda: number, s: T): T {
  // en contra del reloj: así, al biselar, el hueco de la moldura se cierra en vez de abrirse
  const lado = hasta / Math.sqrt(3);
  for (let p = 0; p < 6; p++) {
    const v = rumbo(-p * 60, hasta), a = rumbo(30 - p * 60, lado), b = rumbo(-30 - p * 60, lado);
    const de = v.clone().lerp(a, redonda / lado), al = v.clone().lerp(b, redonda / lado);
    if (p) s.lineTo(de.x, de.y);
    else s.moveTo(de.x, de.y);
    s.quadraticCurveTo(v.x, v.y, al.x, al.y);
    s.lineTo(b.x, b.y);
  }
  s.closePath();
  return s;
}
const hoyo = (x: number, z: number) => new Path().setFromPoints(contorno(R_HOYO, R_HOYO, 2, 26).map(([a, b]) => new Vector2(x + a, -z - b)));
/** Acuesta un dibujo sobre la mesa. */
const plano = (s: Shape) => new ShapeGeometry(s, 8).rotateX(-Math.PI / 2);

/** El mismo color, más profundo (el vidrio grueso se ve más oscuro y más vivo que la pintura). */
const hondo = (c: string) => {
  const x = new Color(c);
  return x.setRGB(x.r ** 1.35, x.g ** 1.35, x.b ** 1.35);
};
/** El vidrio de las canicas: se sigue la luz por dentro de la bola y se pintan las cintas que va encontrando. */
function canica(a: number) {
  const [hojas, giro, veta] = VETAS[a % 6];
  const u = { uBase: { value: hondo(colorDe(a)) }, uVeta: { value: new Color(veta) }, uHojas: { value: hojas }, uGiro: { value: giro }, uLuz: { value: 0 }, uSol: { value: new Vector3(8.5, -17, -5.5).normalize() } };
  const m = new MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.07, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.8 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = `varying vec3 vBola;varying vec3 vOjo;varying vec3 vFoco;uniform vec3 uSol;\n${s.vertexShader}`.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      mat4 alReves = inverse(modelMatrix);
      vBola = position;
      vOjo = (alReves * vec4(cameraPosition, 1.0)).xyz;
      vFoco = normalize((alReves * vec4(uSol, 0.0)).xyz);`,
    );
    s.fragmentShader = `varying vec3 vBola;varying vec3 vOjo;varying vec3 vFoco;uniform vec3 uBase;uniform vec3 uVeta;uniform float uHojas;uniform float uGiro;uniform float uLuz;\n${s.fragmentShader}`.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>
      vec3 pb = normalize(vBola), rb = refract(normalize(vBola - vOjo), pb, 0.66);
      float largo = -2.0 * dot(rb, pb), tapa = 0.0, lejos = 0.0;
      for (int i = 0; i < 16; i++) {
        float s = (float(i) + 0.5) / 16.0;
        vec3 q = pb + rb * largo * s;
        float r2 = length(q.xz), an = atan(q.z, q.x) + q.y * uGiro;
        float cinta = smoothstep(0.085, 0.015, abs(sin(an * uHojas * 0.5)) * r2) * smoothstep(0.68, 0.48, r2) * smoothstep(0.82, 0.6, abs(q.y));
        float suma = cinta * (1.0 - tapa) * 0.34;
        tapa += suma;
        lejos += suma * s;
      }
      // la luz entra por un lado y se junta en el otro
      float foco = pow(max(0.0, dot(pb + rb * largo, vFoco)), 2.6);
      vec3 cristal = uBase * (0.38 + 2.0 * foco + 0.36 * uLuz) + vec3(0.03) * foco;
      vec3 cintas = mix(uVeta, uBase * 2.0, clamp(0.16 + lejos * 1.7, 0.0, 0.85)) * (0.36 + 0.55 * foco + 0.1 * uLuz);
      vec3 adentro = mix(cristal, cintas, tapa * 0.72);
      diffuseColor.rgb = adentro * 0.3;
      totalEmissiveRadiance += adentro * 0.56;`,
    );
  };
  return { m, u };
}

/** La partida como estaba antes de la última jugada: así se abre el tablero del final en la ciudad. */
export function antesDeAcabar(v: DamasChinasVista) {
  const k = v.eventos.map((x) => x.t).lastIndexOf("mueve"), u = v.eventos[k];
  if (v.fase !== "fin" || u?.t !== "mueve") return null;
  const hoyos = [...v.hoyos];
  hoyos[u.camino[u.camino.length - 1]] = -1;
  hoyos[u.desde] = u.a;
  return { k, v: { ...v, fase: "jugando" as const, turno: u.a, hoyos } };
}

export class MesaDamasChinas extends MesaTablero {
  private cerca = 0;
  private vista: DamasChinasVista | null = null;
  private visto = 0;
  private bolas: (Bola | null)[] = new Array(HOYOS).fill(null);
  private bola = new SphereGeometry(R_BOLA, 30, 20);
  private vidrios = Array.from({ length: 6 }, (_, a) => canica(a));
  private puntas6: MeshPhysicalMaterial[] = [];
  /** Lo que late en cada punta: de quién es (o nadie) y cuánto brilla. */
  private duenos: number[] = new Array(6).fill(-1);
  private chispa = redondel("rgba(255,240,200,1)", "rgba(255,190,80,0)");
  private matPozo = new MeshStandardMaterial({ color: "#5fc23a", emissive: "#3fae1c", emissiveIntensity: 0.9, roughness: 0.5 });
  private matAro = new MeshStandardMaterial({ color: "#8fe86a", emissive: "#4fc926", emissiveIntensity: 1.1, roughness: 0.35 });
  private matHalo = new MeshBasicMaterial({ map: redondel("rgba(140,255,90,.95)", "rgba(90,220,50,0)"), transparent: true, depthWrite: false, opacity: 0.6 });
  private matHuella = new MeshStandardMaterial({ color: "#ffffff", roughness: 0.45, transparent: true, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  private pozo = cuenco(contorno(R_HOYO, R_HOYO, 2, 26), PERFIL_HOYO, 0.75);
  private aro = new TorusGeometry(R_HOYO + 0.045, 0.035, 8, 34).rotateX(Math.PI / 2);
  private brillo1 = new PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2);
  private huella = new Group();
  private gota = new RingGeometry(0, 0.066, 18).rotateX(-Math.PI / 2);
  private anillo = new RingGeometry(R_HOYO + 0.02, R_HOYO + 0.075, 34).rotateX(-Math.PI / 2);
  private cola: Ev[] = [];
  private ocupada = false;
  private tanda = 0;
  private reloj = 0;
  private alzada: { i: number; t: number } | null = null;
  private enMano = false;
  private arrastrada = false;
  private miTurno = false;
  private tocables: number[] = [];
  private libres = new Set<number>();
  /** Lo que ya se vio en la mesa: para que los nombres, las cuentas y las frases vayan con las canicas. */
  alPasar: (ev: Ev) => void = () => {};
  alCuadrar: (v: DamasChinasVista) => void = () => {};
  /** Ya se contó cómo llegaron las diez: puede salir el resultado. */
  alAcabar: () => void = () => {};
  /** Se está contando el final. */
  cuentaFinal = false;

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 64, ancho: 50 };
    this.dedoPx = 34;
    this.talla();
    this.fijo.add(this.huella);
    if (import.meta.env.DEV) (window as unknown as { __mesa?: unknown }).__mesa = this;
    e.alPaso = (dt) => this.paso(dt);
  }

  // ---------------------------------------------------------------- la madera
  private talla() {
    const clara = { tinte: MADERA, pulido: 0.46, relieve: 0.35, barniz: 0.4 };
    // el canto de la estrella (sin su cara de arriba: esa va en siete piezas, con los hoyos)
    const canto = new ExtrudeGeometry(estrella(R, 0.75, new Shape()), { depth: 0.4, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 10 }).rotateX(-Math.PI / 2).translate(0, -0.45, 0);
    this.mete(reparte(sinTapas(canto, 0, -0.5), 6), this.m.de("roble", clara));
    // el centro, con sus 61 hoyos
    const centro = new Shape(Array.from({ length: 6 }, (_, k) => rumbo(k * 60 + 30, R_CENTRO)));
    centro.holes.push(...CELDAS.filter((c) => c.punta === null).map((c) => hoyo(...this.base(c.i))));
    this.mete(reparte(plano(centro), 6.4), this.m.de("roble", clara));
    // cada punta es una chapa teñida, con la veta a lo largo
    const punta = new Shape([rumbo(-30, R_CENTRO), rumbo(-30, R / Math.sqrt(3))]), lado = R / Math.sqrt(3), v = rumbo(0, R), de = v.clone().lerp(rumbo(-30, lado), 0.75 / lado), al = v.clone().lerp(rumbo(30, lado), 0.75 / lado);
    punta.lineTo(de.x, de.y).quadraticCurveTo(v.x, v.y, al.x, al.y).lineTo(rumbo(30, lado).x, rumbo(30, lado).y).lineTo(rumbo(30, R_CENTRO).x, rumbo(30, R_CENTRO).y);
    punta.holes.push(...hoyosDePunta(0).map((i) => hoyo(...this.base(i))));
    const chapa = reparte(plano(punta), 5, { veta: "z" });
    for (let s = 0; s < 6; s++) {
      const mat = (this.m.de("roble", clara) as MeshPhysicalMaterial).clone();
      this.puntas6.push(mat);
      this.mete(chapa.clone().rotateY(-s * 60 * GRADOS), mat);
    }
    // los hoyos, labrados en la madera de abajo
    const borde = contorno(R_HOYO, R_HOYO, 2, 26);
    this.mete(junta(...CELDAS.map((c) => reparte(cuenco(borde, PERFIL_HOYO, 0.3).translate(this.base(c.i)[0], 0, this.base(c.i)[1]), 6.4))), this.m.de("roble", { ...clara, tinte: "#8f6238", barniz: 0, sombras: true }));
    // las rayas grabadas que dicen hacia dónde se puede ir
    const rayas = CELDAS.flatMap((c) => VECINOS[c.i].filter((j) => j > c.i).map((j) => {
      const [x0, z0] = this.base(c.i), [x1, z1] = this.base(j);
      return new PlaneGeometry(1 - 2 * R_HOYO, 0.035).rotateX(-Math.PI / 2).rotateY(-Math.atan2(z1 - z0, x1 - x0)).translate((x0 + x1) / 2, 0.003, (z0 + z1) / 2);
    }));
    this.raya = new MeshBasicMaterial({ color: "#2c1808", transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    this.mete(junta(...rayas), this.raya, { recibe: false });
    // el filete de bronce entre las maderas y la moldura de nogal
    const filete = new Shape(Array.from({ length: 6 }, (_, k) => rumbo(k * 60 + 30, R_CENTRO + 0.045)));
    filete.holes.push(new Path(Array.from({ length: 6 }, (_, k) => rumbo(k * 60 + 30, R_CENTRO - 0.045))));
    const radios = Array.from({ length: 6 }, (_, k) => new PlaneGeometry(0.07, R / Math.sqrt(3) - R_CENTRO).rotateX(-Math.PI / 2).translate(0, 0, (R / Math.sqrt(3) + R_CENTRO) / 2).rotateY(-(k * 60 + 30) * GRADOS));
    const bronce = this.m.metal("#d7ab62", { pulido: 0.66, puro: 0.85 });
    this.mete(junta(plano(filete), ...radios).translate(0, 0.006, 0), bronce, { recibe: false });
    const aro = (fuera: number, dentro: number, r0: number, r1: number, alto: number, y: number, bisel: number) => {
      const s = estrella(fuera, r0, new Shape());
      s.holes.push(estrella(dentro, r1, new Path()));
      return new ExtrudeGeometry(s, { depth: alto - 2 * bisel, bevelEnabled: true, bevelThickness: bisel, bevelSize: bisel, bevelSegments: 4, curveSegments: 12 }).rotateX(-Math.PI / 2).translate(0, y - alto + bisel, 0);
    };
    this.mete(aro(R + 0.24, R + 0.14, 0.78, 0.77, 0.16, 0.07, 0.015), bronce);
    this.mete(reparte(aro(R_MOLDE, R + 0.4, 1, 0.8, 0.86, 0.19, 0.08), 6), this.m.de("nogal", { tinte: "#c9a07c", pulido: 0.52, barniz: 0.5 }), { sombra: true });
    this.mesaDePiedra(R_MOLDE + 0.95, -0.67, "#a39787");
    const som = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.sombraDePie);
    som.scale.setScalar((R_MOLDE + 0.6) * 2.25);
    som.position.y = -0.655;
    this.fijo.add(som);
  }
  private raya: MeshBasicMaterial | null = null;
  /** Dónde está tallado cada hoyo, con la punta 0 cerca. */
  private base = (i: number): [number, number] => [CELDAS[i].x + CELDAS[i].z / 2, CELDAS[i].z * SEN60];
  /** Dónde se ve cada hoyo, con la punta de quien mira cerca. */
  private lugar(i: number, y = REPOSO) {
    const [x, z] = this.base(i), t = this.cerca * 60 * GRADOS, c = Math.cos(t), s = Math.sin(t);
    return new Vector3(x * c + z * s, y, z * c - x * s);
  }
  protected puntos() {
    return Array.from({ length: 6 }, (_, k) => rumbo(k * 60, R_MOLDE - 0.34)).flatMap((v) => [new Vector3(v.x, 0.19, -v.y), new Vector3(v.x * 0.9, 0.75, -v.y * 0.9), new Vector3(v.x, -0.67, -v.y)]);
  }
  sitios = () => this.tocables;
  sitio = (i: number) => this.lugar(i, this.bolas[i] ? REPOSO : 0);
  protected agarra(i: number) {
    this.enMano = true;
    return this.bolas[i]?.o ?? null;
  }
  sube(ev: PointerEvent) {
    this.arrastrada = this.enMano;
    this.enMano = false;
    super.sube(ev);
    // si se soltó donde no iba, vuelve a su hoyo y se levanta otra vez
    if (this.arrastrada && this.yaEsta === null && this.alzada) this.alzada.t = -230;
    this.arrastrada = false;
  }

  // ---------------------------------------------------------------- las canicas
  private pinta() {
    const v = this.vista!;
    for (let s = 0; s < 6; s++) {
      const p = (s + this.cerca) % 6, a = v.puntas.findIndex((q) => enfrente(q) === p), m = this.puntas6[s];
      this.duenos[s] = a;
      m.color.set(MADERA);
      m.emissive.set("#000000");
      m.emissiveIntensity = 0;
      if (a < 0) continue;
      m.color.set(colorDe(a)).lerp(new Color(MADERA), 0.12).multiplyScalar(0.85);
      m.emissive.set(colorDe(a));
      m.emissiveIntensity = 0.1;
    }
  }
  /** Pone todas las canicas donde van, sin animar. */
  private arma() {
    const v = this.vista!;
    this.tanda++;
    this.cola = [];
    this.ocupada = false;
    this.e.apura();
    this.cola = [];
    this.ocupada = false;
    this.cerca = v.yo === null ? 0 : v.puntas[v.yo];
    this.pinta();
    this.vivas.clear();
    this.huella.clear();
    this.bolas = v.hoyos.map((a, i) => {
      if (a < 0) return null;
      const o = new Mesh(this.bola, this.vidrios[a % 6].m);
      o.castShadow = true;
      o.position.copy(this.lugar(i));
      o.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      this.vivas.add(o);
      return { o, a };
    });
    this.e.pide();
    this.alCuadrar(v);
  }
  /** Al empezar, las canicas caen en sus hoyos. */
  private llueve() {
    if (this.e.quieto) return;
    let n = 0;
    for (let f = 0; f < 10; f++)
      for (const p of this.vista!.puntas) {
        const i = hoyosDePunta(p)[f], o = this.bolas[i]?.o;
        if (!o) continue;
        const k0 = n++, alto = 5 + Math.random() * 2;
        o.visible = false;
        this.e.anima(560, (k) => {
          o.visible = true;
          o.position.y = mezcla(alto, REPOSO, rebota(k));
        }, () => (o.position.y = REPOSO), 120 + f * 70 + Math.random() * 60);
        if (k0 % 4 === 0) this.luego(120 + f * 70 + 220, () => vidrio(Math.floor(Math.random() * 6), 0.35));
      }
  }
  /** `contar`: se abre con la partida ya terminada, a ver la última jugada y cómo ganó (en la ciudad). */
  pon(v: DamasChinasVista, contar = false) {
    const antes = contar && !this.vista ? antesDeAcabar(v) : null;
    const ult = v.eventos.length ? v.eventos[v.eventos.length - 1].n : 0, nuevos = v.eventos.filter((x) => x.n > this.visto), primera = !this.vista;
    const otra = primera || v.yo !== this.vista!.yo || v.puntas.join() !== this.vista!.puntas.join();
    const falta = otra || ult < this.visto || (nuevos.length > 0 && nuevos[0].n !== this.visto + 1) || [...this.cola, ...nuevos].filter((x) => x.t === "mueve").length > 3;
    this.vista = v;
    this.visto = ult;
    if (antes) {
      this.vista = antes.v;
      this.arma();
      this.vista = v;
      this.cola = v.eventos.slice(antes.k);
      return this.sigue();
    }
    if (falta) {
      this.arma();
      if (primera && v.fase === "preparar") this.llueve();
      return;
    }
    this.cola.push(...nuevos);
    if (!this.ocupada) this.sigue();
  }
  private sigue() {
    const ev = this.cola.shift(), yo = this.tanda;
    if (!ev) {
      this.ocupada = false;
      const v = this.vista!;
      if (v.hoyos.some((a, i) => a !== (this.bolas[i]?.a ?? -1))) return this.arma();
      return this.alCuadrar(v);
    }
    this.ocupada = true;
    if (ev.t === "mueve") return this.camina(ev, () => yo === this.tanda && (this.alPasar(ev), this.sigue()));
    if (ev.t === "turno" && ev.a === this.vista!.yo) this.ola(ev.a, 0.13);
    if (ev.t === "llego") this.gana(ev.a, () => this.alPasar(ev));
    else this.alPasar(ev);
    this.sigue();
  }
  /** Lo que se esté moviendo termina ya (se tocó algo y no hay que esperar). */
  termina() {
    for (let i = 0; i < 40 && this.ocupada; i++) this.e.apura();
  }
  private camina(ev: Mueve, fin: () => void) {
    const n = ev.camino.length, hasta = ev.camino[n - 1], b = this.bolas[ev.desde];
    if (this.alzada?.i === ev.desde) this.alzada = null;
    this.baja1();
    if (!b || b.a !== ev.a || this.bolas[hasta]) return fin();
    this.bolas[ev.desde] = null;
    this.bolas[hasta] = b;
    this.huella.clear();
    const o = b.o, de = o.position.clone(), pts = ev.camino.map((i) => this.lugar(i)), paradas = [ev.desde, ...ev.camino];
    // si se llevó con el dedo solo falta que se asiente; la que gana la partida va con más calma; y si ya llegó otra jugada
    // (en un aparato lento), más ligera: así nadie se queda atrás
    const dedo = this.yaEsta === hasta, atras = this.cola.some((x) => x.t === "mueve"), gana = this.vista!.fase === "fin" && ev.a === this.vista!.ganador && !atras;
    const ms = dedo ? 0 : atras ? SALTO * 0.6 : gana ? SALTO * 1.3 : SALTO, total = n * ms + COLA, deCerca = !dedo && !atras && !this.e.quieto && (gana || n > 3);
    if (deCerca) this.acerca(paradas);
    this.yaEsta = null;
    const antes = o.position.clone(), eje = new Vector3();
    let van = 0;
    this.e.anima(total, (k) => {
      const t = k * total, pisadas = ms ? Math.min(n, Math.floor(t / ms + 1e-6)) : n;
      while (van < pisadas) {
        const i = van++;
        // terminada de golpe (o con el dedo), solo suena la última
        if (pisadas - i > 1) continue;
        vidrio(i);
        if (!dedo) this.tiembla(paradas[i], paradas[i + 1]);
        if (deCerca) this.onda(pts[i], colorDe(ev.a), 2 + i * 0.35);
      }
      if (t < n * ms) {
        const i = Math.floor(t / ms), s = t / ms - i, a = i ? pts[i - 1] : de, c = pts[i], lejos = a.distanceTo(c) > 1.3;
        const u = Math.min(1, s / 0.82), w = u - (Math.sin(u * Math.PI * 2) / (Math.PI * 2)) * 0.55, r = s > 0.82 ? (s - 0.82) / 0.18 : 0;
        o.position.set(mezcla(a.x, c.x, w), mezcla(a.y, c.y, w) + 4 * u * (1 - u) * (lejos ? 1.02 : 0.34) + 4 * r * (1 - r) * 0.07, mezcla(a.z, c.z, w));
      } else {
        // los dos rebotes del final
        const u = COLA ? (t - n * ms) / COLA : 1, p = pts[n - 1];
        if (dedo) o.position.lerpVectors(de, p, Math.min(1, u * 3));
        else o.position.copy(p);
        o.position.y = REPOSO + (dedo && u < 1 / 3 ? mezcla(de.y - REPOSO, 0, u * 3) : u < 0.58 ? 4 * (u / 0.58) * (1 - u / 0.58) * 0.15 : 4 * ((u - 0.58) / 0.42) * (1 - (u - 0.58) / 0.42) * 0.045);
      }
      // rueda de acuerdo con lo que avanza
      const dx = o.position.x - antes.x, dz = o.position.z - antes.z, d = Math.hypot(dx, dz);
      if (d > 1e-5) o.rotateOnWorldAxis(eje.set(dz / d, 0, -dx / d), d / R_BOLA);
      antes.copy(o.position);
    }, () => {
      o.position.copy(pts[n - 1]);
      this.marcaHuella(ev.a, paradas);
      if (ev.llego) this.enCasa(hasta, ev.a);
      if (deCerca && !gana) this.luego(380, () => this.aleja(900));
      fin();
    });
  }
  /** Se está mirando de cerca: si cambia de tamaño algún letrero, la cámara no se devuelve. */
  private cercano = false;
  encuadra(o: Orillas, ms = 0) {
    if (this.cercano) this.orillas = o;
    else super.encuadra(o, ms);
  }
  private aleja(ms: number) {
    this.cercano = false;
    this.encuadra(this.orillas, ms);
  }
  /** Una cadena larga se mira de cerca: la cámara baja a los hoyos por donde va a pasar. */
  private acerca(paradas: number[]) {
    this.cercano = true;
    const p = paradas.map((i) => this.lugar(i)), c = p.reduce((s, q) => s.add(q), new Vector3()).divideScalar(p.length), alto = this.e.casa.alto;
    const caja = [-3.4, 3.4].flatMap((x) => [new Vector3(c.x + x, 0, c.z - 2.4), new Vector3(c.x + x, 0, c.z + 2.4)]);
    this.e.encuadra([...caja, ...p.map((q) => q.clone().setY(1.5))], { alto: alto > 80 ? alto : alto - 11, giro: 0 }, this.orillas, 620);
  }
  /** Un aro de luz que se abre sobre la madera. */
  private onda(p: Vector3, color: string, hasta = 2.4, ms = 460, espera = 0) {
    if (this.e.quieto) return;
    const m = new MeshBasicMaterial({ color: new Color(color).lerp(new Color("#ffffff"), 0.4), transparent: true, opacity: 0, depthWrite: false }), o = new Mesh(this.anillo, m);
    o.position.copy(p).setY(0.014);
    this.fijo.add(o);
    this.e.anima(ms, (k) => {
      o.scale.setScalar(1 + k * (hasta - 1));
      m.opacity = 0.95 * (1 - k) ** 1.4;
    }, () => (o.removeFromParent(), m.dispose()), espera);
  }
  /** El hoyo que queda debajo de un salto (o −1 si fue un paso). */
  private entre(a: number, b: number) {
    const p = CELDAS[a], q = CELDAS[b];
    return (p.x + q.x) % 2 || (p.z + q.z) % 2 ? -1 : celdaEn((p.x + q.x) / 2, (p.z + q.z) / 2);
  }
  /** A la canica que saltaron le tiembla el susto. */
  private tiembla(a: number, b: number) {
    const i = this.entre(a, b), q = i >= 0 ? this.bolas[i] : null;
    if (!q) return;
    const p = this.lugar(i), d = this.lugar(b).sub(this.lugar(a)).normalize();
    this.e.anima(300, (k) => q.o.position.copy(p).addScaledVector(d, Math.sin(k * Math.PI * 4) * 0.055 * (1 - k)), () => q.o.position.copy(p));
  }
  /** Por dónde fue la última: puntos de su color entre hoyo y hoyo. */
  private marcaHuella(a: number, paradas: number[]) {
    this.huella.clear();
    this.matHuella.color.set(colorDe(a)).lerp(new Color("#ffffff"), 0.35);
    const pon = (g: BufferGeometry, p: Vector3) => {
      const o = new Mesh(g, this.matHuella);
      o.position.copy(p).setY(0.008);
      this.huella.add(o);
    };
    pon(this.anillo, this.lugar(paradas[0]));
    for (let k = 1; k < paradas.length; k++) {
      const p = this.lugar(paradas[k - 1]), q = this.lugar(paradas[k]), largo = Math.round(p.distanceTo(q));
      for (let j = 0; j < largo; j++) pon(this.gota, p.clone().lerp(q, (j + 0.5) / largo));
    }
    this.e.pide();
  }
  /** Una canica llegó a su meta: chispas de su color y una campanita. */
  private enCasa(i: number, a: number) {
    const p = this.lugar(i);
    chispas(this.e, this.chispa, p, { cuantas: 20, color: "#ffe2a0" });
    chispas(this.e, this.chispa, p, { cuantas: 12, color: colorDe(a), fuerza: 0.75, tam: 0.34 });
    nota(1568, 0.05, 0.5, "sine", 0.12);
    nota(2093, 0.16, 0.7, "sine", 0.11);
  }
  /** Las canicas de alguien dan un saltito, de atrás para adelante. */
  private ola(a: number, alto: number, ms = 300, cada = 34) {
    if (this.e.quieto) return;
    const suyas = this.bolas.flatMap((b, i) => (b?.a === a ? [{ o: b.o, p: this.lugar(i) }] : [])).sort((p, q) => q.p.z - p.p.z || p.p.x - q.p.x);
    suyas.forEach(({ o, p }, k) => this.e.anima(ms, (s) => (o.position.y = p.y + Math.sin(s * Math.PI) * alto), () => o.position.setY(p.y), k * cada));
  }
  /** Las diez en casa: se cuentan una por una, de la punta a la boca, con la escala que sube; después saltan todas juntas (`golpea`: el letrero). */
  private gana(a: number, golpea: () => void) {
    this.cuentaFinal = true;
    const acaba = () => this.cuentaFinal && ((this.cuentaFinal = false), this.alAcabar());
    if (this.e.quieto) return golpea(), void setTimeout(acaba, 1600);
    const todas = hoyosDePunta(enfrente(this.vista!.puntas[a])).map((i) => ({ o: this.bolas[i]?.o, p: this.lugar(i) })).sort((x, y) => y.p.lengthSq() - x.p.lengthSq());
    const brinca = (q: (typeof todas)[number], alto: number, ms: number, espera: number) => q.o && this.e.anima(ms, (k) => q.o!.position.setY(q.p.y + Math.sin(k * Math.PI) * alto), () => q.o!.position.setY(q.p.y), espera);
    this.cercano = true;
    this.e.encuadra(todas.flatMap(({ p }) => [new Vector3(p.x, 0, p.z + 0.85), p.clone().setY(1.7)]), { alto: this.parado ? 46 : 38, giro: 0 }, this.orillas, 1000);
    todas.forEach((q, k) => {
      const en = 560 + k * 150;
      brinca(q, 0.55, 320, en);
      this.onda(q.p, colorDe(a), 2.3, 460, en + 290);
      chispas(this.e, this.chispa, q.p, { cuantas: 6, color: k % 2 ? "#ffe2a0" : colorDe(a), espera: en + 290 });
      this.luego(en + 290, () => (vidrio(k), nota(523.25 * 2 ** (ESCALA[k] / 12), 0, 0.34, "triangle", 0.1)));
    });
    const juntas = 560 + todas.length * 150 + 360, centro = todas.reduce((s, q) => s.add(q.p), new Vector3()).divideScalar(todas.length);
    todas.forEach((q) => brinca(q, 1.05, 640, juntas));
    this.luego(juntas + 620, () => {
      golpea();
      this.e.empuja(0.09, 0);
      golpe(0, 0.12, 420, 0.42, 1.2);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => nota(f, k * 0.03, 1.1, "triangle", 0.11));
      for (let k = 0; k < 3; k++) this.onda(centro, k % 2 ? "#ffe2a0" : colorDe(a), 9 + k * 5, 900 + k * 160, k * 110);
      for (const q of todas) chispas(this.e, this.chispa, q.p, { cuantas: 9, color: "#ffe2a0", fuerza: 1.3 });
    });
    this.luego(juntas + 2900, acaba);
    this.luego(juntas + 3100, () => this.aleja(1100));
  }
  /** Un toque mientras se cuenta el final: que salga ya el resultado. */
  apuraFinal() {
    for (let i = 0; i < 12 && this.cuentaFinal; i++) this.e.apura();
  }

  // ---------------------------------------------------------------- elegir
  /** Lo que se puede tocar ahora, y si me toca a mí (mis canicas brillan por dentro). */
  usa(tocables: number[], miTurno: boolean) {
    this.tocables = tocables;
    if (this.miTurno !== miTurno) {
      this.miTurno = miTurno;
      this.e.pide();
    }
  }
  /** La que ya está donde va porque se llevó con el dedo. */
  private yaEsta: number | null = null;
  /** Se escogió un hoyo: los demás se apagan y se espera la respuesta. */
  promete(a: number) {
    if (this.arrastrada) [this.yaEsta, this.alzada] = [a, null];
    this.marcas.children.forEach((x) => (x.visible = x.userData.i === a));
    this.e.pide();
  }
  /** La jugada no se pudo: todo vuelve a como estaba. */
  deshaz() {
    this.yaEsta = null;
    this.alzada = null;
    this.borraMarcas();
    this.arma();
  }
  /** Levanta una canica y enciende los hoyos a donde puede ir (los de más saltos se encienden después). */
  elige(i: number | null, destinos: { i: number; saltos: number }[] = []) {
    this.borraMarcas();
    if (this.alzada && this.alzada.i !== i) this.baja1();
    this.libres = new Set(destinos.map((d) => d.i));
    if (i === null || !this.bolas[i]) return;
    if (this.alzada?.i !== i) this.alzada = { i, t: 0 };
    for (const d of destinos) {
      const g = new Group(), p = this.lugar(d.i, 0.004);
      const pozo = new Mesh(this.pozo, this.matPozo), aro = new Mesh(this.aro, this.matAro), halo = new Mesh(this.brillo1, this.matHalo);
      halo.position.y = 0.03;
      halo.renderOrder = 2;
      g.add(pozo, aro, halo);
      g.position.copy(p);
      g.userData.i = d.i;
      this.marcas.add(g);
      if (this.e.quieto) continue;
      g.scale.setScalar(0.001);
      this.e.anima(240, (k) => g.scale.setScalar(Math.max(0.001, k < 0.6 ? (k / 0.6) * 1.18 : mezcla(1.18, 1, (k - 0.6) / 0.4))), undefined, (d.saltos - 1) * 60);
    }
    this.e.pide();
  }
  /** La canica levantada vuelve a su hoyo. */
  private baja1() {
    const q = this.alzada, b = q && this.bolas[q.i];
    this.alzada = null;
    this.libres.clear();
    this.borraMarcas();
    if (!b || this.enMano) return;
    const p = this.lugar(q.i), de = b.o.position.y;
    if (de > p.y + 0.01) this.e.anima(260, (k) => b.o.position.setY(mezcla(de, p.y, rebota(k))), () => b.o.position.setY(p.y));
  }
  /** No tiene a dónde ir: dice que no con un meneo. */
  niega(i: number) {
    const b = this.bolas[i], p = this.lugar(i);
    if (b) this.e.anima(320, (k) => b.o.position.setX(p.x + Math.sin(k * Math.PI * 5) * 0.09 * (1 - k)), () => b.o.position.copy(p));
  }
  private ultimo = 0;
  private paso(dt: number): boolean {
    const v = this.vista;
    if (!v) return false;
    this.reloj += dt;
    const q = this.alzada, b = q && this.bolas[q.i];
    let hay = false;
    if (q && b && !this.enMano) {
      q.t += this.e.quieto ? 999 : dt;
      const s = Math.min(1, Math.max(0, q.t / 260)), y = REPOSO + 0.46 * (1 + 2.2 * (s - 1) ** 3 + 1.2 * (s - 1) ** 2);
      hay = s < 1 || !this.e.quieto;
      b.o.position.copy(this.lugar(q.i, y + (s < 1 || this.e.quieto ? 0 : Math.sin((q.t - 260) / 340) * 0.045)));
      if (!this.e.quieto) b.o.rotation.y += dt * 0.0017;
    }
    // en reposo basta con pocos cuadros por segundo (y ninguno con «reducir movimiento»)
    const late = this.e.quieto ? 0.5 : 0.5 + 0.5 * Math.sin(this.reloj / 420);
    if (!hay && (this.e.quieto || this.reloj - this.ultimo < 66)) return false;
    this.ultimo = this.reloj;
    const meta = (a: number) => (a < 0 ? 0 : a === v.yo ? (this.miTurno ? 0.26 + 0.3 * late : 0.16) : a === v.turno && v.fase === "jugando" ? 0.16 + 0.16 * late : 0.09);
    let cambio = hay;
    this.duenos.forEach((a, s) => {
      const x = meta(a);
      if (Math.abs(x - this.puntas6[s].emissiveIntensity) > 0.004) [this.puntas6[s].emissiveIntensity, cambio] = [x, true];
    });
    this.vidrios.forEach((c, a) => {
      const x = this.miTurno && a === v.yo ? 0.22 + 0.5 * late : 0;
      if (Math.abs(x - c.u.uLuz.value) > 0.01) [c.u.uLuz.value, cambio] = [x, true];
    });
    if (this.libres.size) {
      this.matPozo.emissiveIntensity = 0.55 + 0.6 * late;
      this.matAro.emissiveIntensity = 0.6 + 0.8 * late;
      this.matHalo.opacity = 0.25 + 0.35 * late;
      cambio = true;
    }
    return cambio;
  }
  suelta() {
    super.suelta();
    this.chispa.dispose();
    this.matHalo.map?.dispose();
    for (const m of [...this.vidrios.map((c) => c.m), ...this.puntas6, this.matPozo, this.matAro, this.matHalo, this.matHuella, this.raya]) m?.dispose();
    for (const g of [this.bola, this.pozo, this.aro, this.brillo1, this.gota, this.anillo]) g.dispose();
  }
}

/** Quita las tapas de una forma (la de arriba la ponen otras piezas; la de abajo no se ve). */
function sinTapas(g0: BufferGeometry, arriba: number, abajo: number): BufferGeometry {
  const g = g0.index ? g0.toNonIndexed() : g0, p = g.getAttribute("position").array as Float32Array, n = g.getAttribute("normal").array as Float32Array, a: number[] = [], b: number[] = [];
  for (let i = 0; i < p.length; i += 9) {
    const plana = (y: number) => [1, 4, 7].every((k) => Math.abs(p[i + k] - y) < 1e-4);
    if (plana(arriba) || plana(abajo)) continue;
    a.push(...p.slice(i, i + 9));
    b.push(...n.slice(i, i + 9));
  }
  const s = new BufferGeometry();
  s.setAttribute("position", new Float32BufferAttribute(a, 3));
  s.setAttribute("normal", new Float32BufferAttribute(b, 3));
  return s;
}
