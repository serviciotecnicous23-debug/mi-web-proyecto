/** El tablero de ajedrez en 3D: pone las piezas, las mueve, marca las casillas y sabe cuál se tocó o se arrastró. */
import { CanvasTexture, CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RingGeometry, SRGBColorSpace, Vector3, type BufferGeometry, type Material, type Object3D, type Texture } from "three";
import { Escena, mezcla, sale, suave, type Orillas } from "./escena";
import { Materiales } from "./materiales";
import { junta, losa, marco, reparte, torno } from "./geometria";
import { armaPieza, formasDe, juegoDe } from "./ajedrez-piezas";
import { mesaSonido } from "../templo/mesa/mesa-sonido";

type Pieza = { v: number; sq: number; fuera: Group; dentro: Group; alto: number };
export type Jugada3D = { de: number; a: number; come: boolean } | null;
export type Marcas3D = { elegida: number | null; destinos: number[]; ultima: [number, number] | null; jaque: number | null };
/** Con qué piezas se juega: cada tipo (1 a 6) de su colección, y el tablero. */
export type Vestido = { piezas: Record<number, string>; tablero: string };

const x = (sq: number) => (sq & 7) - 3.5, z = (sq: number) => (sq >> 3) - 3.5;
const ALTO = [0, 0.84, 1.08, 1.17, 0.97, 1.24, 1.44];

export class MesaAjedrez {
  readonly m = new Materiales();
  private piezas: Pieza[] = [];
  private tablero = new Group();
  private mesa: Mesh;
  private marcas = new Group();
  private n = -1;
  private vestido: Vestido | null = null;
  private armario = new Map<string, Object3D>();
  private vestida: Promise<unknown> = Promise.resolve();
  private t: number[] = [];
  private plano = 0;
  private alReves = false;
  private cenital = false;
  private orillas: Orillas = { arriba: 90, abajo: 90, lados: 8 };
  private halo = redondel("rgba(0,0,0,.62)", "rgba(0,0,0,0)");
  private rojo = redondel("rgba(255,52,30,.95)", "rgba(255,40,20,0)");
  private apoyo = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  private sombraDePie = new MeshBasicMaterial({ map: this.halo, transparent: true, depthWrite: false });
  private verde = new MeshStandardMaterial({ color: "#6f9c62", roughness: 0.55, transparent: true, opacity: 0.62, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  private vivo = new MeshStandardMaterial({ color: "#5fbf45", emissive: "#3f9e27", emissiveIntensity: 0.75, roughness: 0.4, transparent: true, opacity: 0.94, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false });
  private alarma = new MeshBasicMaterial({ map: this.rojo, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  private formas = { casilla: this.apoyo, punto: new CircleGeometry(0.17, 28).rotateX(-Math.PI / 2), aro: new RingGeometry(0.38, 0.47, 40).rotateX(-Math.PI / 2), marco: new RingGeometry(0.6, 0.695, 4, 1).rotateZ(Math.PI / 4).rotateX(-Math.PI / 2) };
  /** Lo que hace la pantalla cuando se toca una casilla (`suelta`: se arrastró hasta ahí). */
  alTocar: (sq: number, arrastrada?: boolean) => void = () => {};
  puede: (sq: number) => boolean = () => false;
  esDestino: (sq: number) => boolean = () => false;

  constructor(readonly e: Escena) {
    const piedra = this.m.de("caliza", { tinte: "#a89c8e", pulido: 0.42, relieve: 0.5 });
    this.mesa = new Mesh(reparte(torno([[0, -0.02], [7.1, -0.02], [7.32, -0.07], [7.4, -0.2], [7.36, -0.75], [7.1, -0.95], [0, -0.95]], 96), 5.2), piedra);
    this.mesa.position.y = -0.5;
    this.mesa.receiveShadow = true;
    e.mundo.add(this.mesa, this.tablero, this.marcas);
    e.sol.target.position.set(0, 0, 0.4);
  }

  // ---------------------------------------------------------------- vestir
  viste(v: Vestido) {
    const antes = this.vestido;
    if (antes && antes.tablero === v.tablero && [1, 2, 3, 4, 5, 6].every((k) => antes.piezas[k] === v.piezas[k])) return this.vestida;
    this.vestido = v;
    this.vestida = this.vestida.then(async () => {
      for (const id of new Set(Object.values(v.piezas))) {
        if (this.armario.has(`${id}|1`)) continue;
        const j = juegoDe(id, this.m), f = await formasDe(j.forma);
        for (const k of [1, 2, 3, 4, 5, 6]) for (const s of [1, -1]) this.armario.set(`${id}|${k * s}`, armaPieza(k * s, j, f));
      }
      this.ponTablero(v.tablero);
      await this.m.listas();
      const t = this.t;
      if (t.length) this.arma(t);
      this.e.pide();
    });
    return this.vestida;
  }
  private ponTablero(id: string) {
    const { tablero: b, letras } = juegoDe(id, this.m);
    this.tablero.traverse((o) => (o as Mesh).geometry?.dispose());
    this.tablero.clear();
    // cada casilla es una losa aparte, cortada de otro pedazo de la piedra
    const de = [[], []] as BufferGeometry[][];
    for (let sq = 0; sq < 64; sq++) {
      const oscura = ((sq >> 3) + (sq & 7)) % 2;
      const g = losa(0.992, 0.992, 0.14, { esquina: 0.012, canto: 0.011, fino: 1 });
      de[oscura].push(reparte(g, 3.1, { dx: (sq * 0.377) % 1, dy: (sq * 0.713) % 1 }).translate(x(sq), 0, z(sq)));
    }
    const pon = (g: BufferGeometry, m: Material, sombra = false) => {
      const o = new Mesh(g, m);
      o.receiveShadow = true;
      o.castShadow = sombra;
      this.tablero.add(o);
      return o;
    };
    pon(junta(...de[0]), b.clara);
    pon(junta(...de[1]), b.oscura);
    pon(marco(8.14, 8.14, [8.01, 8.01], 0.12, { esquina: 0.02, canto: 0.012, y: 0.012 }), b.filete);
    pon(reparte(marco(9, 9, [8.13, 8.13], 0.56, { esquina: 0.24, canto: 0.06, y: 0.03 }), 4.4), b.marco, true);
    const letrero = new Mesh(new PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new MeshStandardMaterial({ map: letrasDelMarco(letras), transparent: true, roughness: 0.4, metalness: 0.5, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
    letrero.position.y = 0.033;
    letrero.receiveShadow = true;
    letrero.rotation.y = this.alReves ? Math.PI : 0;
    letrero.name = "letras";
    this.tablero.add(letrero);
  }

  // ---------------------------------------------------------------- las piezas
  private nueva(v: number, sq: number): Pieza {
    const k = Math.abs(v), molde = this.armario.get(`${this.vestido?.piezas[k]}|${v}`);
    const fuera = new Group(), dentro = new Group();
    if (molde) dentro.add(molde.clone());
    const pie = new Mesh(this.apoyo, this.sombraDePie);
    pie.scale.setScalar(k === 1 ? 0.86 : 1.02);
    pie.position.y = 0.006;
    fuera.add(pie, dentro);
    fuera.position.set(x(sq), 0, z(sq));
    fuera.rotation.y = this.alReves ? Math.PI : 0;
    fuera.userData.pieza = true;
    this.e.mundo.add(fuera);
    const p = { v, sq, fuera, dentro, alto: ALTO[k] };
    this.acuesta(p);
    return p;
  }
  private quita(p: Pieza) {
    this.e.mundo.remove(p.fuera);
    this.piezas = this.piezas.filter((q) => q !== p);
  }
  private arma(t: number[]) {
    for (const p of [...this.piezas]) this.quita(p);
    t.forEach((v, sq) => v && this.piezas.push(this.nueva(v, sq)));
  }
  /** Visto de arriba, cada pieza se recuesta para que se le vea la figura (como en un diagrama, pero de verdad). */
  private acuesta(p: Pieza) {
    const k = this.plano, s = mezcla(1, 0.7, k);
    p.dentro.rotation.x = (-Math.PI / 2) * k;
    p.dentro.scale.setScalar(s);
    p.dentro.position.set(0, 0.24 * k, (p.alto * s * k) / 2);
    (p.fuera.children[0] as Mesh).visible = k < 0.5;
  }

  /** Pone la posición `t`. Si llega con la jugada que sigue, la pieza se levanta, va y se asienta. */
  pon(t: number[], j: Jugada3D, n: number, ms = 520) {
    this.e.apura();
    const sigue = j && n === this.n + 1 && this.piezas.some((p) => p.sq === j.de);
    this.n = n;
    this.t = t;
    if (!sigue) {
      this.arma(t);
      this.e.pide();
      return;
    }
    const p = this.piezas.find((q) => q.sq === j.de)!;
    // lo que ya no está (comida, al paso) cae; lo que cambió de sitio sin ser la jugada es la torre del enroque
    const sobran = this.piezas.filter((q) => q !== p && (q.sq === j.a || t[q.sq] !== q.v));
    const mudada = sobran.find((q) => q.sq !== j.a && t.some((v, sq) => v === q.v && sq !== j.a && !this.piezas.some((o) => o.sq === sq)));
    this.lleva(p, j.a, ms, Math.abs(p.v) === 2 ? 1.25 : 0.42, () => {
      if (t[j.a] !== p.v) {
        this.quita(p);
        const c = this.nueva(t[j.a], j.a);
        this.piezas.push(c);
        this.e.anima(420, (k) => c.dentro.scale.setScalar(mezcla(0.4, 1, sale(k)) * mezcla(1, 0.7, this.plano)));
      }
      if (j.come) mesaSonido.comer();
      else mesaSonido.pieza();
    });
    for (const q of sobran) {
      if (q === mudada) {
        const a = t.findIndex((v, sq) => v === q.v && sq !== j.a && !this.piezas.some((o) => o.sq === sq));
        this.lleva(q, a, ms, 0.9);
        continue;
      }
      this.piezas = this.piezas.filter((o) => o !== q);
      const lado = q.v > 0 ? 1 : -1;
      this.e.anima(ms * 0.75, (k) => {
        const s = suave(k);
        q.fuera.rotation.z = 1.35 * s * lado;
        q.fuera.position.y = Math.sin(k * Math.PI) * 0.25 - s * 0.05;
        q.fuera.position.x = x(q.sq) - 0.45 * s * lado;
        q.fuera.scale.setScalar(1 - Math.max(0, k - 0.45) * 1.8);
      }, () => this.e.mundo.remove(q.fuera), ms * 0.42);
    }
  }
  private lleva(p: Pieza, a: number, ms: number, sube: number, fin?: () => void) {
    const x0 = p.fuera.position.x, z0 = p.fuera.position.z, y0 = p.fuera.position.y;
    p.sq = a;
    this.e.anima(ms, (k) => {
      const s = suave(k);
      p.fuera.position.set(mezcla(x0, x(a), s), y0 * (1 - s) + Math.sin(k * Math.PI) * sube, mezcla(z0, z(a), s));
    }, () => {
      p.fuera.position.set(x(a), 0, z(a));
      fin?.();
    });
  }

  // ---------------------------------------------------------------- las marcas
  marca({ elegida, destinos, ultima, jaque }: Marcas3D) {
    this.marcas.clear();
    const pon = (g: BufferGeometry, m: Material, sq: number, y: number, s = 1) => {
      const o = new Mesh(g, m);
      o.position.set(x(sq), y, z(sq));
      o.scale.setScalar(s);
      o.receiveShadow = m === this.verde;
      this.marcas.add(o);
      return o;
    };
    for (const sq of ultima ?? []) pon(this.formas.casilla, this.verde, sq, 0.003, 0.985);
    if (jaque !== null) {
      const o = pon(this.formas.casilla, this.alarma, jaque, 0.008, 1.5);
      this.e.anima(1500, (k) => o.scale.setScalar(1.35 + 0.25 * Math.sin(k * Math.PI * 5) * (1 - k)));
    }
    if (elegida !== null) pon(this.formas.casilla, this.vivo, elegida, 0.005, 0.985);
    for (const sq of destinos) pon(this.t[sq] ? this.formas.aro : this.formas.punto, this.vivo, sq, 0.009);
    for (const p of this.piezas) if (p.fuera.position.y === 0 || p.sq === elegida || p.fuera.userData.alza) this.alza(p, p.sq === elegida);
    this.e.pide();
  }
  private alza(p: Pieza, si: boolean) {
    if (!!p.fuera.userData.alza === si) return;
    p.fuera.userData.alza = si;
    const y0 = p.fuera.position.y;
    this.e.anima(170, (k) => (p.fuera.position.y = mezcla(y0, si ? 0.16 : 0, sale(k))));
  }

  // ---------------------------------------------------------------- la cámara
  mira(cenital: boolean, alReves: boolean, ms = 900) {
    const cambia = alReves !== this.alReves;
    this.cenital = cenital;
    this.alReves = alReves;
    const a = this.plano, b = cenital ? 1 : 0;
    if (a !== b)
      this.e.anima(ms, (k) => {
        this.plano = mezcla(a, b, suave(k));
        this.piezas.forEach((p) => this.acuesta(p));
        this.mesa.scale.set(1 + this.plano, 1, 1 + this.plano);
      });
    if (cambia) {
      for (const p of this.piezas) p.fuera.rotation.y = alReves ? Math.PI : 0;
      const l = this.tablero.getObjectByName("letras");
      if (l) l.rotation.y = alReves ? Math.PI : 0;
    }
    this.encuadra(this.orillas, ms);
  }
  encuadra(o: Orillas, ms = 0) {
    this.orillas = o;
    const g = this.alReves ? -1 : 1, parado = this.e.alto > this.e.ancho * 1.05;
    // el tablero entero con su marco, y la fila de atrás con el alto de sus reyes
    const b = 4.44, puntos = [new Vector3(-b, 0, b), new Vector3(b, 0, b), new Vector3(-b, 0, -b), new Vector3(b, 0, -b)];
    if (!this.cenital) puntos.push(new Vector3(0, 1.45, -3.5 * g));
    this.e.encuadra(puntos, { alto: this.cenital ? 89.5 : parado ? 61 : 47, giro: this.alReves ? 180 : 0 }, o, ms);
  }
  /** Para la repetición: la cámara baja y sigue la jugada de cerca. */
  sigue(j: NonNullable<Jugada3D>, n: number) {
    const a = new Vector3(x(j.de), 0, z(j.de)), b = new Vector3(x(j.a), 0, z(j.a)), c = a.clone().add(b).multiplyScalar(0.5);
    const r = Math.max(1.7, a.distanceTo(b) / 2 + 1.1);
    const puntos = [-1, 1].flatMap((i) => [new Vector3(c.x + r * i, 0, c.z), new Vector3(c.x, 0, c.z + r * i), new Vector3(c.x + r * i * 0.6, 1.3, c.z)]);
    this.e.encuadra(puntos, { alto: 25, giro: (this.alReves ? 180 : 0) + (n % 2 ? 26 : -26) }, this.orillas, 900);
  }

  // ---------------------------------------------------------------- tocar y arrastrar
  private casilla(p: Vector3): number | null {
    const c = Math.floor(p.x + 4), f = Math.floor(p.z + 4);
    return c < 0 || c > 7 || f < 0 || f > 7 ? null : f * 8 + c;
  }
  /** Lo que se quiso tocar: la casilla de abajo del dedo o la pieza que se ve ahí. */
  private apunta(px: number, py: number): number | null {
    const piso = this.casilla(this.e.enMesa(px, py));
    if (piso !== null && this.esDestino(piso)) return piso;
    let o: Object3D | null = this.e.toca(px, py, this.piezas.map((p) => p.fuera))?.object ?? null;
    while (o && !o.userData.pieza) o = o.parent;
    const de = this.piezas.find((p) => p.fuera === o)?.sq ?? null;
    if (de !== null && (this.esDestino(de) || this.puede(de))) return de;
    return piso ?? de;
  }
  private dedo: { id: number; x: number; y: number; px: number; py: number; sq: number | null; que: "nada" | "gira" | "lleva" } | null = null;
  baja(ev: PointerEvent) {
    if (this.dedo) return;
    const sq = this.apunta(ev.clientX, ev.clientY);
    this.dedo = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, px: ev.clientX, py: ev.clientY, sq, que: "nada" };
  }
  arrastra(ev: PointerEvent) {
    const d = this.dedo;
    if (!d || d.id !== ev.pointerId) return;
    if (d.que === "nada" && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 9) {
      d.que = d.sq !== null && this.puede(d.sq) ? "lleva" : "gira";
      if (d.que === "lleva" && !this.esDestino(d.sq!)) {
        this.alTocar(d.sq!, true);
        this.e.apura();
      }
    }
    if (d.que === "gira" && !this.cenital) {
      const g = this.alReves ? 180 : 0;
      this.e.gira((d.px - ev.clientX) * 0.28, (ev.clientY - d.py) * 0.2, { alto: [24, 82], giro: [g - 65, g + 65] });
    }
    if (d.que === "lleva") {
      const p = this.piezas.find((q) => q.sq === d.sq);
      const en = this.e.enMesa(ev.clientX, ev.clientY - 26, 0.3);
      if (p) p.fuera.position.set(Math.max(-4.4, Math.min(4.4, en.x)), 0.45, Math.max(-4.4, Math.min(4.4, en.z)));
      this.e.pide();
    }
    d.px = ev.clientX;
    d.py = ev.clientY;
  }
  sube(ev: PointerEvent) {
    const d = this.dedo;
    if (!d || d.id !== ev.pointerId) return;
    this.dedo = null;
    if (d.que === "nada") {
      if (d.sq !== null) this.alTocar(d.sq);
      return;
    }
    if (d.que !== "lleva") return;
    const p = this.piezas.find((q) => q.sq === d.sq);
    const a = this.casilla(this.e.enMesa(ev.clientX, ev.clientY - 26, 0.3));
    if (a !== null && this.esDestino(a)) this.alTocar(a, true);
    else if (p) {
      const { x: x0, y: y0, z: z0 } = p.fuera.position;
      this.e.anima(220, (k) => p.fuera.position.set(mezcla(x0, x(p.sq), sale(k)), mezcla(y0, p.fuera.userData.alza ? 0.16 : 0, sale(k)), mezcla(z0, z(p.sq), sale(k))));
    }
  }

  suelta() {
    this.m.suelta();
    [this.halo, this.rojo].forEach((t) => t.dispose());
    [this.sombraDePie, this.verde, this.vivo, this.alarma].forEach((m) => m.dispose());
  }
}

/** Una mancha redonda y suave (la sombra bajo cada pieza, el aviso del jaque). */
export function redondel(dentro: string, afuera: string): Texture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const k = c.getContext("2d")!;
  const g = k.createRadialGradient(64, 64, 8, 64, 64, 63);
  g.addColorStop(0, dentro);
  g.addColorStop(0.45, dentro.replace(/[\d.]+\)$/, (a) => `${parseFloat(a) * 0.62})`));
  g.addColorStop(1, afuera);
  k.fillStyle = g;
  k.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
function letrasDelMarco(color: string): Texture {
  const L = 1024, c = document.createElement("canvas");
  c.width = c.height = L;
  const k = c.getContext("2d")!;
  k.fillStyle = color;
  k.font = "600 27px Georgia, 'Times New Roman', serif";
  k.textAlign = "center";
  k.textBaseline = "middle";
  const u = L / 9, m = L / 2;
  for (let i = 0; i < 8; i++) {
    const p = m + (i - 3.5) * u;
    for (const [s, giro] of [[1, 0], [-1, Math.PI]]) {
      const pinta = (t: string, px: number, py: number) => (k.save(), k.translate(px, py), k.rotate(giro), k.fillText(t, 0, 0), k.restore());
      pinta("abcdefgh"[i], p, m + s * 4.275 * u);
      pinta(String(8 - i), m - s * 4.275 * u, p);
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
