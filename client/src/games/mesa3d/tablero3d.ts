/**
 * Lo común de las mesas con sitios para tocar (ludo, parchís, damas, reversi, go…): el tablero fijo, las fichas, las marcas,
 * los dedos y la cámara. Cada mesa dice cuáles son sus sitios (numerados) y dónde está cada uno; aquí se elige el más cercano
 * al dedo entre los que sirven, así también se atina en el teléfono con casillas chicas.
 */
import { CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, RingGeometry, Vector3, type BufferGeometry, type Material, type Object3D } from "three";
import { mezcla, sale, suave, type Escena, type Orillas } from "./escena";
import { reparte, torno } from "./geometria";
import { Materiales, redondel, sombraCuadrada } from "./materiales";

export type Marca = "punto" | "aro" | "casilla" | "rastro" | "luz";
type Dedo = { id: number; x: number; y: number; px: number; py: number; sitio: number | null; que: "nada" | "gira" | "lleva"; obj: Object3D | null };

export abstract class MesaTablero {
  readonly m = new Materiales();
  /** El tablero, las fichas y las marcas. */
  readonly fijo = new Group();
  readonly vivas = new Group();
  readonly marcas = new Group();
  protected cenital = false;
  protected giro = 0;
  protected orillas: Orillas = { arriba: 90, abajo: 90, lados: 8 };
  /** Los grados sobre la mesa con el teléfono parado y en pantalla ancha. */
  protected alturas = { parado: 61, ancho: 47 };
  protected dedoPx = 36;
  /** Los grados de la vista plana (desde arriba; en las mesas paradas, de frente). */
  protected plano = 89.5;
  /** Hasta dónde se gira la vista con el dedo. */
  protected topes: { alto: [number, number]; giro: number } = { alto: [24, 82], giro: 65 };
  alTocar: (id: number, arrastrada?: boolean) => void = () => {};
  /** ¿Se puede tocar ese sitio ahora? */
  sirve: (id: number) => boolean = () => false;
  /** ¿Se puede llevar con el dedo lo que hay ahí? */
  seLleva: (id: number) => boolean = () => false;

  private halo = redondel("rgba(0,0,0,.6)", "rgba(0,0,0,0)");
  private brillo = redondel("rgba(255,214,130,.95)", "rgba(255,190,90,0)");
  readonly sombraDePie = new MeshBasicMaterial({ map: this.halo, transparent: true, depthWrite: false });
  protected tintas: Record<Marca, Material> = {
    punto: new MeshStandardMaterial({ color: "#5fbf45", emissive: "#3f9e27", emissiveIntensity: 0.75, roughness: 0.4, transparent: true, opacity: 0.94, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false }),
    aro: new MeshStandardMaterial({ color: "#6fd650", emissive: "#46b32a", emissiveIntensity: 0.95, roughness: 0.4, transparent: true, opacity: 0.96, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false }),
    casilla: new MeshStandardMaterial({ color: "#5fbf45", emissive: "#3f9e27", emissiveIntensity: 0.5, roughness: 0.4, transparent: true, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }),
    rastro: new MeshStandardMaterial({ color: "#6f9c62", roughness: 0.55, transparent: true, opacity: 0.6, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }),
    luz: new MeshBasicMaterial({ map: this.brillo, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  };
  private moldes: Record<Marca, BufferGeometry> = {
    punto: new CircleGeometry(0.17, 28).rotateX(-Math.PI / 2),
    aro: new RingGeometry(0.4, 0.5, 44).rotateX(-Math.PI / 2),
    casilla: new PlaneGeometry(0.985, 0.985).rotateX(-Math.PI / 2),
    rastro: new PlaneGeometry(0.985, 0.985).rotateX(-Math.PI / 2),
    luz: new PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  };
  private cuadro = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

  constructor(readonly e: Escena) {
    e.mundo.add(this.fijo, this.vivas, this.marcas);
  }

  /** Los puntos que tienen que verse siempre (el tablero entero). */
  protected abstract puntos(): Vector3[];
  /** Todos los sitios que se podrían tocar, y dónde está cada uno. */
  abstract sitios(): Iterable<number>;
  abstract sitio(id: number): Vector3;
  /** La ficha que se va con el dedo desde ese sitio. */
  protected agarra(_id: number): Object3D | null {
    return null;
  }

  // ---------------------------------------------------------------- armar
  mete(g: BufferGeometry, mat: Material, { sombra = false, en = this.fijo as Object3D, recibe = true } = {}): Mesh {
    const o = new Mesh(g, mat);
    o.castShadow = sombra;
    o.receiveShadow = recibe;
    en.add(o);
    return o;
  }
  /** La mesa redonda de piedra donde se apoya el juego. (El perfil va de abajo hacia arriba: al revés se vería por dentro, más abajo, y todo flotaría.) */
  mesaDePiedra(radio: number, y: number, tinte = "#a89c8e"): Mesh {
    const r = radio;
    const g = reparte(torno([[0, -1], [r - 0.3, -1], [r - 0.04, -0.8], [r, -0.2], [r - 0.08, -0.05], [r - 0.3, 0], [0, 0]], 96), r * 0.7);
    const o = this.mete(g, this.m.de("caliza", { tinte, pulido: 0.42, relieve: 0.5 }));
    o.position.y = y;
    return o;
  }
  /** La sombra del tablero (de `w` por `d`) sobre la mesa donde se apoya. */
  sombraBajo(w: number, d: number, y: number) {
    this.bajo ??= new MeshBasicMaterial({ map: sombraCuadrada(), transparent: true, depthWrite: false, opacity: 0.85 });
    const o = new Mesh(this.cuadro, this.bajo);
    o.scale.set(w * 1.6, 1, d * 1.6);
    o.position.set(w * 0.02, y + 0.012, d * 0.012);
    this.fijo.add(o);
  }
  private bajo: MeshBasicMaterial | null = null;
  /** La sombra blanda que pega una ficha a la mesa. */
  pie(tam: number, y = 0.006): Mesh {
    const o = new Mesh(this.cuadro, this.sombraDePie);
    o.scale.setScalar(tam);
    o.position.y = y;
    return o;
  }

  // ---------------------------------------------------------------- marcar
  borraMarcas() {
    this.marcas.clear();
    this.e.pide();
  }
  marcaEn(que: Marca, p: Vector3, tam = 1, alto = 0.006): Mesh {
    const o = new Mesh(this.moldes[que], this.tintas[que]);
    o.position.set(p.x, p.y + alto, p.z);
    o.scale.set(tam, 1, tam);
    o.receiveShadow = que === "rastro";
    this.marcas.add(o);
    this.e.pide();
    return o;
  }

  // ---------------------------------------------------------------- mover
  /** Lleva algo hasta un punto con un arco. */
  lleva(o: Object3D, a: Vector3, { ms = 460, sube = 0.55, espera = 0, fin }: { ms?: number; sube?: number; espera?: number; fin?: () => void } = {}) {
    let de: Vector3 | null = null;
    this.e.anima(ms, (k) => {
      de ??= o.position.clone();
      const s = suave(k);
      o.position.set(mezcla(de.x, a.x, s), mezcla(de.y, a.y, s) + Math.sin(k * Math.PI) * sube, mezcla(de.z, a.z, s));
    }, () => {
      o.position.copy(a);
      fin?.();
    }, espera);
  }
  /** Va saltando de punto en punto (`ms` en cada salto). */
  salta(o: Object3D, camino: Vector3[], ms: number, { espera = 0, sube = 0.45, alPisar }: { espera?: number; sube?: number; alPisar?: (i: number) => void } = {}) {
    let de: Vector3 | null = null, i0 = -1;
    this.e.anima(ms * camino.length, (k) => {
      de ??= o.position.clone();
      const x = Math.min(camino.length - 1e-6, k * camino.length), i = Math.floor(x), s = x - i;
      const a = i ? camino[i - 1] : de, b = camino[i];
      if (i !== i0) {
        if (i0 >= 0) alPisar?.(i0);
        i0 = i;
      }
      o.position.set(mezcla(a.x, b.x, suave(s)), mezcla(a.y, b.y, s) + Math.sin(s * Math.PI) * sube, mezcla(a.z, b.z, suave(s)));
    }, () => {
      o.position.copy(camino[camino.length - 1]);
      alPisar?.(camino.length - 1);
    }, espera);
  }
  /** Se achica y desaparece. */
  borra(o: Object3D, espera = 0, ms = 260) {
    const s = o.scale.x;
    this.e.anima(ms, (k) => o.scale.setScalar(Math.max(0.001, s * (1 - k * k))), () => o.removeFromParent(), espera);
  }
  /** Llama a `fn` cuando pasen `ms` del tiempo de la mesa. */
  luego(ms: number, fn: () => void) {
    this.e.anima(1, () => {}, fn, ms);
  }

  // ---------------------------------------------------------------- la cámara
  mira(cenital: boolean, giro = this.giro, ms = 900) {
    this.cenital = cenital;
    this.giro = giro;
    this.encuadra(this.orillas, ms);
  }
  get parado() {
    return this.e.alto > this.e.ancho * 1.05;
  }
  encuadra(o: Orillas, ms = 0) {
    this.orillas = o;
    this.e.pide();
    this.e.encuadra(this.puntos(), { alto: this.cenital ? this.plano : this.parado ? this.alturas.parado : this.alturas.ancho, giro: this.giro }, o, ms);
  }

  // ---------------------------------------------------------------- tocar y arrastrar
  /** El sitio más cercano al dedo entre los que cumplen. */
  protected apunta(x: number, y: number, vale: (id: number) => boolean): number | null {
    const r = this.e.lienzo.getBoundingClientRect();
    let mejor: number | null = null, d0 = this.dedoPx;
    for (const id of this.sitios()) {
      if (!vale(id)) continue;
      const p = this.e.proyecta(this.sitio(id)), d = Math.hypot(p.x - (x - r.left), p.y - (y - r.top));
      if (d < d0) [mejor, d0] = [id, d];
    }
    return mejor;
  }
  private dedo: Dedo | null = null;
  baja(ev: PointerEvent) {
    if (this.dedo) return;
    const { clientX: x, clientY: y } = ev;
    this.dedo = { id: ev.pointerId, x, y, px: x, py: y, sitio: this.apunta(x, y, (id) => this.sirve(id) || this.seLleva(id)), que: "nada", obj: null };
  }
  arrastra(ev: PointerEvent) {
    const d = this.dedo;
    if (!d || d.id !== ev.pointerId) return;
    if (d.que === "nada" && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 9) {
      d.obj = d.sitio !== null && this.seLleva(d.sitio) ? this.agarra(d.sitio) : null;
      d.que = d.obj ? "lleva" : "gira";
      if (d.obj) {
        this.alTocar(d.sitio!, true);
        this.e.apura();
      }
    }
    if (d.que === "gira" && !this.cenital) this.desliza(d, ev);
    if (d.que === "lleva" && d.obj) {
      const p = this.e.enMesa(ev.clientX, ev.clientY - 26, 0.3);
      d.obj.position.set(p.x, 0.5, p.z);
      this.e.pide();
    }
    d.px = ev.clientX;
    d.py = ev.clientY;
  }
  /** El dedo se mueve sin llevar nada: gira la vista (o lo que haga cada mesa). `d.px`, `d.py`: dónde estaba. */
  protected desliza(d: { px: number; py: number }, ev: PointerEvent) {
    this.e.gira((d.px - ev.clientX) * 0.28, (ev.clientY - d.py) * 0.2, { alto: this.topes.alto, giro: [this.giro - this.topes.giro, this.giro + this.topes.giro] });
  }
  /** Suelta el dedo sin hacer nada (se volvió un pellizco). */
  protected olvidaDedo() {
    this.dedo = null;
  }
  sube(ev: PointerEvent) {
    const d = this.dedo;
    if (!d || d.id !== ev.pointerId) return;
    this.dedo = null;
    if (d.que === "nada" && d.sitio !== null) this.alTocar(d.sitio);
    if (d.que !== "lleva" || !d.obj) return;
    const a = this.apunta(ev.clientX, ev.clientY - 26, (id) => id !== d.sitio && this.sirve(id));
    if (a !== null) this.alTocar(a, true);
    else {
      const o = d.obj, de = o.position.clone(), b = this.sitio(d.sitio!);
      this.e.anima(220, (k) => o.position.lerpVectors(de, b, sale(k)));
    }
  }

  suelta() {
    this.m.suelta();
    [this.halo, this.brillo, this.bajo?.map].forEach((t) => t?.dispose());
    this.bajo?.dispose();
    [this.sombraDePie, ...Object.values(this.tintas)].forEach((m) => m.dispose());
    [this.cuadro, ...Object.values(this.moldes)].forEach((g) => g.dispose());
  }
}
