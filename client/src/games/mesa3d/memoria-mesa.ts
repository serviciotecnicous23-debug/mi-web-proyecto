/**
 * La memoria bíblica en 3D: las cartas de cuero verde con filo dorado sobre la mesa de roble. La carta se dobla como una hoja al darse
 * vuelta; las dos que son pareja vuelan al frente, se dejan leer, chocan y se van al letrero de quien las ganó; las que no, tiemblan antes
 * de taparse.
 */
import { CanvasTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Shape, ShapeGeometry, Vector3, type BufferGeometry, type Material } from "three";
import { PAREJAS, type MemoriaVista } from "@shared/mesa/memoria";
import { t } from "../../idioma/contexto";
import { pintada } from "../templo/mesa/pintado";
import { colorDe } from "../templo/mesa/vida";
import { mezcla, sale, suave, tramo, type Escena, type Orillas } from "./escena";
import { chispas } from "./destellos";
import { losa, marco, reparte } from "./geometria";
import { redondel } from "./materiales";
import { discoTorneado } from "./fichas-mesas";
import { memoriaSonido } from "./memoria-sonido";
import { Doblada, deCara, enElAire, pxPorUnidad } from "./memoria-vida";
import { MesaTablero } from "./tablero3d";

const W = 0.9, H = 1.2, PASO_X = 1.03, PASO_Z = 1.34, GRUESO = 0.05;
type Carta = { obj: Group; frente: Mesh; ficha: Mesh | null; estado: "oculta" | "abierta" | "tomada"; cara: string };
/** Lo que va pasando con la pareja, para que la pantalla ponga el letrero y suba la cuenta cuando llega. */
export type Muestra = { que: "muestra"; a: number; par: number; x: number; y: number } | { que: "vuela" } | { que: "llega"; a: number } | { que: "fin" };
const ORO_SOLO = "#e0a93a";
/** El ancho de una carta que se muestra, y cuánto de la pantalla (hacia abajo) queda su centro. */
const CENTRO = 0.46;

/** Un rectángulo de esquinas redondas, con su foto de lado a lado. */
function lamina(w: number, h: number, r: number): BufferGeometry {
  const s = new Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new ShapeGeometry(s, 6), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + x) / w, (p.getY(i) + y) / h);
  return g;
}
const PX = [252, 336] as const;
function lienzo(k = 1): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  [c.width, c.height] = [PX[0] * k, PX[1] * k];
  const x = c.getContext("2d")!;
  x.scale(k, k);
  return [c, x];
}
const textura = (c: HTMLCanvasElement) => {
  const x = new CanvasTexture(c);
  x.colorSpace = SRGBColorSpace;
  x.anisotropy = 4;
  return x;
};
/** El dorso: cuero verde repujado, con doble filo de oro y una lámpara al centro. */
function dorso(): CanvasTexture {
  const [c, x] = lienzo(), [w, h] = PX;
  const g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, h * 0.62);
  g.addColorStop(0, "#2f6a4b");
  g.addColorStop(1, "#17402b");
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) {
    const k = (i * 0.61803) % 1, y = (i * 0.75487) % 1;
    x.fillStyle = i % 2 ? "rgba(0,0,0,.10)" : "rgba(190,240,205,.055)";
    x.beginPath();
    x.arc(k * w, y * h, 1 + (i % 5) * 0.42, 0, 7);
    x.fill();
  }
  x.strokeStyle = "#d9b060";
  x.lineWidth = 5;
  x.strokeRect(17, 17, w - 34, h - 34);
  x.lineWidth = 1.8;
  x.strokeRect(27, 27, w - 54, h - 54);
  x.save();
  x.translate(w / 2, h / 2 + 10);
  x.lineWidth = 4.5;
  x.lineCap = x.lineJoin = "round";
  // la lámpara de barro con su llama
  x.beginPath();
  x.moveTo(-46, 6);
  x.bezierCurveTo(-34, 44, 28, 44, 40, 14);
  x.bezierCurveTo(48, 10, 56, 2, 58, -6);
  x.bezierCurveTo(40, -2, 26, -4, 12, -4);
  x.bezierCurveTo(-10, -12, -32, -10, -46, 6);
  x.stroke();
  x.beginPath();
  x.moveTo(-44, 4);
  x.bezierCurveTo(-74, -10, -72, 30, -38, 22);
  x.stroke();
  x.fillStyle = "#e7c277";
  x.beginPath();
  x.moveTo(60, -10);
  x.bezierCurveTo(44, -26, 58, -40, 60, -62);
  x.bezierCurveTo(76, -40, 78, -22, 60, -10);
  x.fill();
  x.restore();
  return textura(c);
}
/** Parte un texto en renglones que quepan. */
function renglones(x: CanvasRenderingContext2D, texto: string, ancho: number): string[] {
  const r: string[] = [];
  for (const p of texto.split(/\s+/)) {
    const u = r.length ? `${r[r.length - 1]} ${p}` : p;
    if (r.length && x.measureText(u).width <= ancho) r[r.length - 1] = u;
    else r.push(p);
  }
  return r;
}
function cara(par: number, que: "figura" | "verso", alLlegar: () => void): CanvasTexture {
  // al doble: en grande se tiene que leer
  const [c, x] = lienzo(2), [w, h] = PX, p = PAREJAS[par], tx = textura(c);
  x.textAlign = "center";
  x.fillStyle = que === "figura" ? "#fbf3df" : "#f4e6c6";
  x.fillRect(0, 0, w, h);
  x.strokeStyle = "#c69a4c";
  x.lineWidth = 7;
  x.strokeRect(5, 5, w - 10, h - 10);
  if (que === "figura") {
    let tam = 34;
    const nombre = t(p.nombre).toUpperCase();
    do x.font = `900 ${--tam}px Georgia, serif`;
    while (x.measureText(nombre).width > w - 34 && tam > 14);
    x.fillStyle = "#3a2616";
    x.fillText(nombre, w / 2, h - 25);
    const im = new Image();
    im.onload = () => {
      const [a, b] = [w - 30, h - 76], k = Math.max(a / im.width, b / im.height);
      x.imageSmoothingQuality = "high";
      x.save();
      x.beginPath();
      x.rect(15, 15, a, b);
      x.clip();
      x.drawImage(im, 15 + (a - im.width * k) / 2, 15 + (b - im.height * k) / 2, im.width * k, im.height * k);
      x.restore();
      tx.needsUpdate = true;
      alLlegar();
    };
    im.src = pintada(`lo-${p.figura}`);
  } else {
    const i = p.verso.ref.lastIndexOf(" ");
    x.fillStyle = "#7a4a12";
    let tam = 38;
    const libro = t(p.verso.ref.slice(0, i));
    do x.font = `900 ${--tam}px Georgia, serif`;
    while (x.measureText(libro).width > w - 36 && tam > 16);
    x.fillText(libro, w / 2, 62);
    x.font = "900 44px Georgia, serif";
    x.fillText(p.verso.ref.slice(i + 1), w / 2, 110);
    x.fillStyle = "#33220f";
    // el versículo entero: si es largo, con letra un poco más chica
    let t2 = 23, l: string[];
    do (x.font = `italic 700 ${--t2}px Georgia, serif`), (l = renglones(x, t(p.verso.text), w - 40));
    while (l.length * (t2 + 3) > 180 && t2 > 14);
    l.forEach((r, k) => x.fillText(r, w / 2, 142 + k * (t2 + 3)));
  }
  return tx;
}

export class MesaMemoria extends MesaTablero {
  private cartas: Carta[] = [];
  private caras = new Map<string, MeshStandardMaterial>();
  private hoja = lamina(W - 0.03, H - 0.03, 0.06).rotateX(-Math.PI / 2);
  private cuerpo = losa(W, H, GRUESO, { esquina: 0.07, canto: 0.015, y: GRUESO / 2, fino: 3 });
  private cuero = new MeshStandardMaterial({ map: dorso(), roughness: 0.52, metalness: 0.08 });
  private vacia = new MeshStandardMaterial({ color: "#efe2c6", roughness: 0.6 });
  private forma = { c: 0, f: 0 };
  private tabla = new Group();

  constructor(e: Escena) {
    super(e);
    this.alturas = { parado: 66, ancho: 52 };
    this.dedoPx = 80;
    this.fijo.add(this.tabla);
    (["roble", "nogal", "caliza"] as const).forEach((n) => this.m.tela(n));
  }
  protected puntos() {
    const x = (this.forma.c * PASO_X) / 2 + 0.38, z = (this.forma.f * PASO_Z) / 2 + 0.38;
    return [[-x, -z], [x, -z], [-x, z], [x, z]].map(([a, b]) => new Vector3(a, 0, b));
  }
  /** Reparte las cartas en las filas que las dejan más grandes en esta pantalla. */
  private reparte(o: Orillas) {
    const n = this.cartas.length;
    if (!n || this.e.alto < 10) return;
    const w = this.e.ancho - o.lados * 2, h = this.e.alto - o.arriba - o.abajo, k = Math.sin(((this.parado ? this.alturas.parado : this.alturas.ancho) * Math.PI) / 180);
    let mejor = { c: 6, f: Math.ceil(n / 6) }, tam = 0;
    for (let c = 3; c <= 12; c++) {
      const f = Math.ceil(n / c), s = Math.min(w / (c * PASO_X + 0.76), h / ((f * PASO_Z + 0.76) * k)) * (1 - 0.012 * (c * f - n));
      if (s > tam) [mejor, tam] = [{ c, f }, s];
    }
    if (mejor.c === this.forma.c && mejor.f === this.forma.f) return;
    this.forma = mejor;
    this.tabla.clear();
    const [a, b] = [mejor.c * PASO_X + 0.2, mejor.f * PASO_Z + 0.2];
    this.mete(reparte(losa(a, b, 0.3, { esquina: 0.12, canto: 0.02, y: 0 }), 5), this.m.de("roble", { tinte: "#b08a62", pulido: 0.4, barniz: 0.2 }), { en: this.tabla });
    this.mete(reparte(marco(a + 0.56, b + 0.56, [a, b], 0.68, { esquina: 0.24, canto: 0.07, y: 0.1 }), 5), this.m.de("nogal", { tinte: "#c9a07c", pulido: 0.5, barniz: 0.45 }), { sombra: true, en: this.tabla });
    this.tabla.add(this.mesaDePiedra(Math.hypot(a / 2 + 0.28, b / 2 + 0.28) + 0.75, -0.62, "#a39787"));
    this.cartas.forEach((q, i) => q.obj.position.copy(this.sitio(i)));
  }
  encuadra(o: Orillas, ms = 0) {
    const ancho = this.e.ancho, lados = this.parado ? o.lados : ancho >= 1100 ? 304 : this.e.alto < 600 ? ancho * 0.205 : o.lados;
    if (this.viendo) this.acaba();
    this.reparte({ ...o, lados });
    super.encuadra({ ...o, lados }, ms);
  }
  private juego: number[] = [];
  usa(ids: number[]) {
    this.juego = ids;
  }
  sitios = () => this.juego;
  sitio = (i: number) => {
    const { c, f } = this.forma, fila = Math.floor(i / c), en = fila === f - 1 ? this.cartas.length - fila * c : c;
    return new Vector3(((i % c) - (en - 1) / 2) * PASO_X, GRUESO / 2 + 0.004, (fila - (f - 1) / 2) * PASO_Z);
  };
  private material(par: number, que: "figura" | "verso") {
    const k = [par, que].join();
    let m = this.caras.get(k);
    if (!m) this.caras.set(k, (m = new MeshStandardMaterial({ map: cara(par, que, () => this.e.pide()), roughness: 0.55 })));
    return m;
  }
  private nueva(): Carta {
    const obj = new Group(), dentro = new Group();
    const cuerpo = new Mesh(this.cuerpo, this.m.metal("#d1a659", { pulido: 0.6 })), frente = new Mesh(this.hoja, this.vacia), atras = new Mesh(this.hoja, this.cuero);
    frente.position.y = GRUESO / 2 + 0.001;
    atras.rotation.z = Math.PI;
    atras.position.y = -GRUESO / 2 - 0.001;
    cuerpo.castShadow = true;
    frente.receiveShadow = atras.receiveShadow = true;
    dentro.add(cuerpo, frente, atras);
    dentro.rotation.z = Math.PI;
    obj.add(dentro);
    this.vivas.add(obj);
    return { obj, frente, ficha: null, estado: "oculta", cara: "" };
  }
  /** La carta se dobla como una hoja, gira y asienta. */
  private voltea(q: Carta, arriba: boolean, ms: number, espera = 0) {
    const d = q.obj.children[0], de = arriba ? Math.PI : 0, a = arriba ? 0 : Math.PI, y = GRUESO / 2 + 0.004;
    let hoja: Doblada | null = null;
    this.e.anima(ms, (k) => {
      if (k >= 1) return;
      if (!hoja) {
        q.obj.add((hoja = new Doblada(W - 0.03, H - 0.03, q.frente.material as Material, this.cuero)).g);
        d.visible = false;
        memoriaSonido.dobla(!arriba);
      }
      hoja.pon(de, a, k);
      q.obj.position.y = y + Math.sin(k * Math.PI) * 0.55;
    }, () => {
      hoja?.suelta();
      d.visible = !q.ficha; // si mientras giraba quedó su ficha, la carta ya no vuelve
      d.rotation.z = a;
      q.obj.position.y = y;
      if (ms && !this.cortando && !this.e.quieto) memoriaSonido.asienta();
    }, espera);
  }

  // ---------------------------------------------------------------- la pareja y el fallo
  /** ¿Se está viendo una pareja? */
  viendo = false;
  private cortando = false;
  private firma = "";
  alShow: (m: Muestra) => void = () => {};
  alApurar: () => void = () => {};
  /** Dónde está el letrero de cada quien, en píxeles del lienzo. */
  meta: (a: number) => { x: number; y: number } | null = () => null;
  private velo = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ color: "#140d08", transparent: true, opacity: 0, depthWrite: false }));
  private luz = redondel("rgba(255,240,205,1)", "rgba(255,196,96,0)");
  private disco = discoTorneado(0.3).scale(0.3, 0.3, 0.3);
  private claras = new Map<Material, MeshBasicMaterial>();

  /** Termina de golpe lo que se esté viendo. */
  acaba() {
    this.cortando = true;
    this.e.apura();
    this.cortando = false;
    this.e.empuja(0, 0);
  }
  /** La cara de una carta, para pintarla en la cascada del final. */
  imagen = (par: number, que: "figura" | "verso") => this.material(par, que).map!.image as HTMLCanvasElement;

  /** La pareja ya tiene dueño: queda su ficha en el sitio. */
  private marca(q: Carta, i: number, de: number | null, solo: boolean, nace: boolean) {
    q.obj.children[0].visible = false;
    q.obj.quaternion.identity();
    q.obj.scale.setScalar(1);
    q.obj.position.copy(this.sitio(i));
    if (q.ficha) return;
    const o = (q.ficha = new Mesh(this.disco, this.m.liso(solo || de === null ? ORO_SOLO : colorDe(de), { pulido: 0.75, barniz: 1 })));
    o.castShadow = o.receiveShadow = true;
    o.position.y = -GRUESO / 2;
    q.obj.add(o);
    if (nace) this.e.anima(300, (k) => {
      o.position.y = -GRUESO / 2 + (1 - sale(k)) * 0.5;
      o.scale.setScalar(k < 0.75 ? sale(k / 0.75) * 1.15 : mezcla(1.15, 1, (k - 0.75) * 4));
    });
  }
  /** Las dos vuelan al frente, se dejan leer, chocan y se van al letrero de quien las ganó. */
  private muestra(ids: number[], a: number, par: number, solo: boolean, racha: number, manera: number) {
    const cs = ids.map((i) => this.cartas[i]), cam = this.e.camara, { ancho, alto } = this.e;
    const lejos = cam.position.length() * 0.5, u = pxPorUnidad(cam, alto, lejos);
    const bajo = alto < 600, w = Math.min((ancho - 34) / 2, alto * (bajo ? 0.3 : 0.34), 230), h = (w * H) / W, cx = ancho / 2;
    // sin tapar la fila de arriba con el letrero
    const cy = Math.max(alto * CENTRO, h / 2 + (bajo ? alto * 0.33 : 150)), s = w / u / W;
    const giro = deCara(cam), derecha = new Vector3(1, 0, 0).applyQuaternion(cam.quaternion), arriba = new Vector3(0, 1, 0).applyQuaternion(cam.quaternion), hacia = new Vector3(0, 0, 1).applyQuaternion(cam.quaternion), eje = new Vector3(0, 0, 1).applyQuaternion(cam.quaternion);
    const sitio = (dx: number, dy = 0, z = 0) => enElAire(cam, ancho, alto, cx, cy, lejos).addScaledVector(derecha, dx / u).addScaledVector(arriba, dy / u).addScaledVector(hacia, z);
    const meta = this.meta(a) ?? { x: cx, y: 30 }, llega = enElAire(cam, ancho, alto, meta.x, meta.y, lejos), chico = 30 / u / W;
    const de = ids.map((i) => this.sitio(i)), suyo = cs.map((q) => q.frente.material as Material);
    this.viendo = true;
    this.velo.position.copy(enElAire(cam, ancho, alto, ancho / 2, alto / 2, lejos + 1.2));
    this.velo.quaternion.copy(cam.quaternion);
    this.velo.scale.setScalar(lejos * 2);
    const velo = this.velo.material;
    velo.opacity = 0;
    const T = 3560, hechos: [number, () => void, boolean?][] = [
      [0, () => memoriaSonido.impulso()],
      [620, () => {
        memoriaSonido.pareja(racha);
        this.alShow({ que: "muestra", a, par, x: cx, y: cy - h / 2 });
      }],
      [2500, () => {
        memoriaSonido.junta(racha);
        const p = sitio(0, -h * 0.2, -0.5);
        chispas(this.e, this.luz, p, { cuantas: 30, fuerza: 2.1, tam: 0.38, ms: 900 });
        this.e.anima(320, (k) => this.e.empuja(0.035 * (1 - k), 0.007 * Math.sin(k * 22) * (1 - k)), () => this.e.empuja(0, 0));
      }],
      [2780, () => {
        memoriaSonido.vuela();
        this.alShow({ que: "vuela" });
      }],
      [3260, () => {
        memoriaSonido.llega(racha);
        this.alShow({ que: "llega", a });
        cs.forEach((q, i) => this.marca(q, ids[i], a, solo, true));
      }, true],
    ];
    const pon = (t: number) => {
      // el impulso, el vuelo, la lectura, el tirón hacia atrás, el choque (clavado un instante) y el letrero
      const alza = sale(tramo(t, 0, 220)), vuela = suave(tramo(t, 220, 640)), tira = suave(tramo(t, 2220, 2400)), choca = tramo(t, 2400, 2500) ** 2, va = suave(tramo(t, 2780, 3260));
      velo.opacity = 0.68 * tramo(t, 220, 500) * (1 - tramo(t, 2800, 3150));
      this.velo.visible = velo.opacity > 0.01;
      cs.forEach((q, i) => {
        const lado = i ? 1 : -1, o = q.obj;
        if (t >= 3260) return;
        let dx = lado * (w / 2 + 6) + lado * w * 0.12 * tira, dy = Math.sin(t / 300 + i * 2) * 3 * tramo(t, 640, 900), z = i * 0.06, vuelta = -lado * 0.07 * tira;
        const junto = lado * w * 0.37;
        if (manera === 1 && i === 1) {
          // una salta y cae encima de la otra
          dy += Math.sin(choca * Math.PI) * h * 0.22 + h * 0.06 * tira;
          z += 0.5 * tramo(t, 2380, 2430);
        }
        dx = mezcla(dx, junto, choca);
        if (manera === 2) {
          // dan media vuelta una alrededor de la otra y se encuentran
          const r = Math.PI * suave(tramo(t, 2220, 2500)), ancha = mezcla(w / 2 + 6, w * 0.37, choca);
          dx = lado * ancha * Math.cos(r * 2);
          dy += lado * h * 0.2 * Math.sin(r * 2);
        }
        vuelta += lado * 0.09 * choca;
        const p = sitio(dx, dy, z);
        o.position.lerpVectors(de[i], p, vuela);
        o.position.y += 0.35 * alza * (1 - vuela) + Math.sin(vuela * Math.PI) * 1.2;
        o.quaternion.identity().slerp(giro, vuela).premultiply(new Quaternion().setFromAxisAngle(eje, vuelta + Math.sin(t / 22) * 0.04 * alza * (1 - vuela)));
        o.scale.setScalar(mezcla(1 + 0.08 * alza, s * (1 + 0.07 * (t >= 2500 && t < 2640 ? 1 : 0)), vuela));
        if (va > 0) {
          o.position.lerp(llega, va);
          o.position.addScaledVector(derecha, (lado * Math.sin(va * Math.PI) * w * 0.35) / u);
          o.scale.setScalar(mezcla(s, chico, va));
          o.quaternion.premultiply(new Quaternion().setFromAxisAngle(eje, lado * va * 0.8));
        }
      });
    };
    // de cara, las caras se pintan sin sombras: se lee mejor
    cs.forEach((q) => {
      const m = q.frente.material as MeshStandardMaterial;
      let c = this.claras.get(m);
      if (!c) this.claras.set(m, (c = new MeshBasicMaterial({ map: m.map, toneMapped: false })));
      q.frente.material = c;
    });
    this.e.scene.add(this.velo);
    this.e.anima(T, (k) => {
      const t = k * T;
      while (hechos.length && hechos[0][0] <= t) {
        const [, fn, siempre] = hechos.shift()!;
        if (siempre || !this.cortando) fn();
      }
      pon(t);
    }, () => {
      cs.forEach((q, i) => {
        q.frente.material = suyo[i];
        this.marca(q, ids[i], a, solo, false);
      });
      this.velo.removeFromParent();
      this.viendo = false;
      this.alShow({ que: "fin" });
    }, 480);
  }

  /** Pone la mesa como va la partida. Devuelve de quién es la pareja que se va a mostrar (para que su cuenta suba cuando llegue). */
  pon(v: MemoriaVista, contar = false): number | null {
    const nueva = this.cartas.length !== v.cartas.length;
    const firma = v.cartas.map((c) => (c.estado === "oculta" ? "" : [c.estado, c.par, c.cara].join())).join(";");
    if (!nueva && firma === this.firma) return null;
    this.firma = firma;
    this.acaba();
    if (nueva) {
      this.vivas.clear();
      this.cartas = v.cartas.map(() => this.nueva());
      this.forma = { c: 0, f: 0 };
      this.encuadra(this.orillas);
    }
    const parejas = v.eventos.flatMap((e) => (e.t === "pareja" ? [e] : [])), ultima = parejas[parejas.length - 1];
    // el tablero final de la ciudad se abre ya terminado: la última pareja se enseña igual
    const repite = nueva && contar && v.fase === "fin" && ultima ? ultima.c : [];
    const recien: number[] = [];
    v.cartas.forEach((c, i) => {
      const q = this.cartas[i];
      if (c.estado !== "oculta" && q.cara !== [c.par, c.cara].join()) {
        q.cara = [c.par, c.cara].join();
        q.frente.material = this.material(c.par, c.cara);
      }
      if (q.estado === c.estado) return;
      const antes = q.estado, otra = (repite as number[]).includes(i);
      q.estado = c.estado;
      if (c.estado === "oculta") {
        q.ficha?.removeFromParent();
        q.ficha = null;
        q.obj.children[0].visible = true;
        return this.voltea(q, false, 420);
      }
      if (antes === "oculta") {
        // (la que ya tiene dueño y no se va a enseñar se marca sin girar)
        const deGolpe = c.estado === "tomada" && ((nueva && !otra) || this.e.quieto);
        if ((!nueva || otra) && !deGolpe) this.voltea(q, true, 480);
        else q.obj.children[0].rotation.z = 0;
      }
      if (c.estado !== "tomada") return;
      if ((!nueva || otra) && !this.e.quieto) recien.push(i);
      else this.marca(q, i, c.de, v.puntos.length === 1, false);
    });
    const abiertas = v.cartas.flatMap((c, i) => (c.estado === "abierta" ? [{ c, i }] : []));
    if (!nueva && abiertas.length === 2 && abiertas[0].c.estado === "abierta" && abiertas[1].c.estado === "abierta" && abiertas[0].c.par !== abiertas[1].c.par) this.falla(abiertas.map((x) => x.i));
    let dueno: number | null = null;
    if (recien.length) {
      // si llegaron varias de golpe, solo se enseña la última
      const ids = ultima && ultima.c.every((i) => recien.includes(i)) ? [...ultima.c] : recien.slice(-2);
      for (const i of recien) {
        const c = v.cartas[i];
        if (!ids.includes(i) && c.estado === "tomada") this.marca(this.cartas[i], i, c.de, v.puntos.length === 1, false);
      }
      const c = v.cartas[ids[0]];
      if (ids.length === 2 && c.estado === "tomada") {
        // el personaje a la izquierda y su versículo a la derecha
        ids.sort((x) => (v.cartas[x].estado !== "oculta" && (v.cartas[x] as { cara: string }).cara === "figura" ? -1 : 1));
        dueno = c.de ?? 0;
        let racha = 0;
        for (let k = parejas.length - 2; k >= 0 && parejas[k].a === dueno; k--) racha++;
        this.muestra(ids, dueno, c.par, v.puntos.length === 1, racha, (v.puntos.reduce((n, x) => n + x, 0) - 1) % 3);
      }
    }
    this.e.pide();
    return dueno;
  }
  /** No eran: tiemblan las dos un momento antes de taparse. */
  private falla(ids: number[]) {
    const cs = ids.map((i) => this.cartas[i]), x = ids.map((i) => this.sitio(i).x);
    let sono = false;
    this.e.anima(420, (k) => {
      if (!sono && k < 1) (sono = true), memoriaSonido.falla();
      cs.forEach((q, i) => {
        const v = Math.sin(k * Math.PI * 7) * (1 - k);
        q.obj.position.x = x[i] + 0.07 * v;
        q.obj.rotation.y = 0.09 * v * (i ? -1 : 1);
      });
    }, () => cs.forEach((q, i) => ((q.obj.position.x = x[i]), (q.obj.rotation.y = 0))), 1450);
  }
  sube(ev: PointerEvent) {
    if (this.viendo && ev.type !== "pointercancel") {
      this.acaba();
      this.alApurar();
    }
    super.sube(ev);
  }
  suelta() {
    super.suelta();
    for (const m of [...this.caras.values(), this.cuero, this.vacia]) {
      m.map?.dispose();
      m.dispose();
    }
    this.claras.forEach((m) => m.dispose());
    this.velo.geometry.dispose();
    this.velo.material.dispose();
    this.disco.dispose();
    this.luz.dispose();
  }
}
