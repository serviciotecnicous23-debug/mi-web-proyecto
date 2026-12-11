// Lo que el personaje 3D lleva en la mano, en la cabeza y sobre los hombros, y su resplandor: hecho con geometría
// (madera, pergamino, barro, bronce y oro), sin archivos que bajar. Nada que parezca una cruz (CLAUDE.md): el cayado
// es un gancho, el escudo lleva anillos y el arpa es un marco con cuerdas.
//
// Convenciones:
// - Lo que se empuña (rollo, cayado, antorcha…) se arma en el «espacio del puño»: el origen en el hueco del puño y el
//   eje +Y lo atraviesa (del meñique al índice). +X va hacia los dedos.
// - Lo que cuelga (lámpara, cántaro, arpa) tiene el origen arriba, en el asa, y cuelga hacia -Y.
// - Lo de la cabeza se arma con la cabeza de radio 1 centrada en el origen a la altura de la frente.
import * as THREE from "three";

/** Lo que se le pone a la figura: el objeto, lo que se anima y lo que es solo suyo (se suelta con ella). */
export type Pieza = { objeto: THREE.Object3D; actualizar?: (t: number) => void; geometrias?: THREE.BufferGeometry[]; propios?: THREE.Material[] };

/** Un rectángulo redondeado (con lo que tenga el navegador). */
export function rectRedondo(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  if (typeof g.roundRect === "function") {
    g.roundRect(x, y, w, h, r);
    return;
  }
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

const estandar = (color: string, rugosidad = 0.8, metal = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rugosidad, metalness: metal, ...extra });

// (compartidos por todas las figuras: nada se tiñe por persona)
let M: ReturnType<typeof crearMateriales> | null = null;
function crearMateriales() {
  return {
    madera: estandar("#7a5233", 0.72),
    maderaOscura: estandar("#4a2f1c", 0.7),
    pergamino: estandar("#eadcbf", 0.88),
    pergaminoBorde: estandar("#c9b48c", 0.9),
    cuero: estandar("#6b4428", 0.75),
    barro: estandar("#b86a3f", 0.92),
    barroOscuro: estandar("#8e4b2a", 0.92),
    bronce: estandar("#b4803e", 0.38, 1),
    oro: estandar("#e0b44a", 0.28, 1),
    lino: estandar("#efe7d6", 0.95, 0, { side: THREE.DoubleSide }),
    hoja: estandar("#6c7a3a", 0.7, 0, { side: THREE.DoubleSide }),
    hojaClara: estandar("#8f9b5c", 0.7, 0, { side: THREE.DoubleSide }),
    aceituna: estandar("#3b2a3a", 0.4),
    negro: estandar("#1d1b1f", 0.82),
    zafiro: estandar("#2f5fb8", 0.12, 0.1, { emissive: new THREE.Color("#0c1d44"), emissiveIntensity: 0.6 }),
    cuerda: estandar("#d8c9a3", 0.9),
    tablilla: estandar("#c8a14f", 0.55),
    calamo: estandar("#cdb27a", 0.6),
    azul: estandar("#2f5fb8", 0.7),
    tela: estandar("#5a3a24", 0.95),
    vidrio: new THREE.MeshStandardMaterial({ color: "#ffd9a0", roughness: 0.15, metalness: 0, transparent: true, opacity: 0.45, emissive: new THREE.Color("#ffb347"), emissiveIntensity: 0.9, depthWrite: false }),
    cuerno: new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0, vertexColors: true }),
    llama: new THREE.MeshBasicMaterial({ color: "#ffb02e", transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }),
  };
}
export const materiales = () => (M ??= crearMateriales());

// ---------------------------------------------------------------- texturas pintadas (brillos y llamas)

const lienzos = new Map<string, THREE.Texture>();
function lienzo(clave: string, pintar: (g: CanvasRenderingContext2D, n: number) => void, n = 128): THREE.Texture {
  let t = lienzos.get(clave);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = c.height = n;
    pintar(c.getContext("2d")!, n);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    lienzos.set(clave, t);
  }
  return t;
}

const brilloRedondo = (color: string) =>
  lienzo(`brillo-${color}`, (g, n) => {
    const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    r.addColorStop(0, color);
    r.addColorStop(0.35, color.replace(/[\d.]+\)$/, "0.45)"));
    r.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = r;
    g.fillRect(0, 0, n, n);
  });

const texturaLlama = () =>
  lienzo("llama", (g, n) => {
    // una lengua de fuego: blanca abajo, ámbar y luego roja hacia la punta
    const r = g.createRadialGradient(n / 2, n * 0.72, 2, n / 2, n * 0.6, n * 0.5);
    r.addColorStop(0, "rgba(255,248,220,1)");
    r.addColorStop(0.25, "rgba(255,200,90,0.95)");
    r.addColorStop(0.6, "rgba(240,110,30,0.55)");
    r.addColorStop(1, "rgba(200,40,10,0)");
    g.fillStyle = r;
    g.beginPath();
    g.moveTo(n / 2, n * 0.02);
    g.bezierCurveTo(n * 0.78, n * 0.38, n * 0.9, n * 0.7, n / 2, n * 0.98);
    g.bezierCurveTo(n * 0.1, n * 0.7, n * 0.22, n * 0.38, n / 2, n * 0.02);
    g.fill();
  });

/** La llama azul (premio del traje azul jacinto, v6): la misma lengua de fuego, en azul, clara abajo y oscura en la punta. */
const texturaLlamaAzul = () =>
  lienzo("llama-azul", (g, n) => {
    const r = g.createRadialGradient(n / 2, n * 0.72, 2, n / 2, n * 0.6, n * 0.5);
    r.addColorStop(0, "rgba(200,228,255,0.98)");
    r.addColorStop(0.3, "rgba(90,155,255,0.92)");
    r.addColorStop(0.65, "rgba(35,90,225,0.6)");
    r.addColorStop(1, "rgba(20,50,170,0)");
    g.fillStyle = r;
    g.beginPath();
    g.moveTo(n / 2, n * 0.02);
    g.bezierCurveTo(n * 0.8, n * 0.36, n * 0.92, n * 0.7, n / 2, n * 0.98);
    g.bezierCurveTo(n * 0.08, n * 0.7, n * 0.2, n * 0.36, n / 2, n * 0.02);
    g.fill();
  });

/** La cinta de viento con arena (v6): fuerte en el medio, se desvanece en las puntas y en los bordes, con vetas. */
const texturaCinta = () =>
  lienzo("cinta-arena", (g, n) => {
    const h = g.createLinearGradient(0, 0, n, 0);
    // (ocre y no beige: sobre el fondo claro de las fotos también tiene que verse)
    h.addColorStop(0, "rgba(190,138,62,0)");
    h.addColorStop(0.55, "rgba(190,138,62,0.92)");
    h.addColorStop(0.88, "rgba(222,182,112,0.75)");
    h.addColorStop(1, "rgba(222,182,112,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, n, n);
    g.strokeStyle = "rgba(130,84,34,0.6)";
    g.lineWidth = n / 40;
    for (let i = 0; i < 5; i++) {
      const y = n * (0.3 + i * 0.1);
      g.beginPath();
      g.moveTo(n * 0.12 * i, y);
      g.lineTo(n * (0.68 + 0.05 * i), y);
      g.stroke();
    }
    g.globalCompositeOperation = "destination-in";
    const v = g.createLinearGradient(0, 0, 0, n);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(0.5, "rgba(0,0,0,1)");
    v.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = v;
    g.fillRect(0, 0, n, n);
    g.globalCompositeOperation = "source-over";
  });

/** Los rayos de la luz del graduado (v6): muchos y finos, de dos largos (nada que parezca una cruz). */
const texturaRayos = () =>
  lienzo(
    "rayos-graduado",
    (g, n) => {
      const c = n / 2;
      const k = 22;
      for (let i = 0; i < k; i++) {
        const a = (i / k) * Math.PI * 2;
        const largo = (i % 2 ? 0.33 : 0.48) * n;
        const grad = g.createLinearGradient(c, c, c + Math.cos(a) * largo, c + Math.sin(a) * largo);
        grad.addColorStop(0, "rgba(255,222,130,0.9)");
        grad.addColorStop(1, "rgba(255,196,80,0)");
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(c, c);
        g.lineTo(c + Math.cos(a - 0.07) * largo, c + Math.sin(a - 0.07) * largo);
        g.lineTo(c + Math.cos(a + 0.07) * largo, c + Math.sin(a + 0.07) * largo);
        g.closePath();
        g.fill();
      }
      const centro = g.createRadialGradient(c, c, 0, c, c, n * 0.24);
      centro.addColorStop(0, "rgba(255,236,180,0.85)");
      centro.addColorStop(1, "rgba(255,214,120,0)");
      g.fillStyle = centro;
      g.fillRect(0, 0, n, n);
    },
    256,
  );

function sprite(textura: THREE.Texture, ancho: number, alto: number, opacidad = 1): THREE.Sprite {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura, transparent: true, opacity: opacidad, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.set(ancho, alto, 1);
  return s;
}

/** Las llamas del resplandor: sin el centro blanco (sobre el fondo claro se veían como velas) y más anaranjadas. */
const texturaLlamaViva = () =>
  lienzo("llama-viva", (g, n) => {
    const r = g.createRadialGradient(n / 2, n * 0.74, 2, n / 2, n * 0.6, n * 0.5);
    r.addColorStop(0, "rgba(255,214,110,1)");
    r.addColorStop(0.3, "rgba(255,146,38,0.95)");
    r.addColorStop(0.65, "rgba(226,72,18,0.7)");
    r.addColorStop(1, "rgba(170,30,8,0)");
    g.fillStyle = r;
    g.beginPath();
    g.moveTo(n / 2, n * 0.02);
    g.bezierCurveTo(n * 0.78, n * 0.38, n * 0.9, n * 0.7, n / 2, n * 0.98);
    g.bezierCurveTo(n * 0.1, n * 0.7, n * 0.22, n * 0.38, n / 2, n * 0.02);
    g.fill();
  });

/** Una llama viva: tres lenguas que tiemblan y un brillo. `escala` 1 = una llama de antorcha; `brillo`: cuánto alumbra alrededor. */
function llama(escala = 1, brillo = 1, textura = texturaLlama(), pintada = false, colorHalo = "rgba(255,170,60,0.55)"): Pieza {
  const g = new THREE.Group();
  const lenguas = [0, 1, 2].map((k) => {
    const s = sprite(textura, 0.11 * escala * (1 - k * 0.18), 0.2 * escala * (1 - k * 0.12));
    // (pintada: se mezcla como pintura y no como luz, así conserva su color también sobre el fondo claro de las fotos)
    if (pintada) s.material.blending = THREE.NormalBlending;
    s.position.y = 0.09 * escala;
    g.add(s);
    return s;
  });
  const halo = sprite(brilloRedondo(colorHalo), 0.42 * escala, 0.42 * escala);
  halo.position.y = 0.08 * escala;
  g.add(halo);
  return {
    objeto: g,
    actualizar: (t) => {
      lenguas.forEach((s, k) => {
        const f = 1 + 0.12 * Math.sin(t * (9 + k * 3.1) + k) + 0.06 * Math.sin(t * 23 + k * 2);
        s.scale.y = 0.2 * escala * (1 - k * 0.12) * f;
        s.position.x = 0.008 * escala * Math.sin(t * 7 + k * 1.7);
      });
      halo.material.opacity = brillo * (0.85 + 0.15 * Math.sin(t * 11));
    },
  };
}

// ---------------------------------------------------------------- piezas de geometría

const cilindro = (r0: number, r1: number, alto: number, lados = 16) => new THREE.CylinderGeometry(r1, r0, alto, lados);

function malla(geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0): THREE.Mesh {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z);
  o.castShadow = true;
  return o;
}

/** Un tubo que se adelgaza a lo largo de una curva (cuerno, brazos del arpa, gancho del cayado). */
function tuboAhusado(curva: THREE.Curve<THREE.Vector3>, tramos: number, r0: number, r1: number, colores?: [THREE.Color, THREE.Color]): THREE.BufferGeometry {
  const geo = new THREE.TubeGeometry(curva, tramos, 1, 12, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const anillo = 13;
  const centro = new THREE.Vector3();
  const v = new THREE.Vector3();
  const col = colores ? new Float32Array(pos.count * 3) : null;
  for (let i = 0; i <= tramos; i++) {
    const u = i / tramos;
    curva.getPointAt(u, centro);
    const r = r0 + (r1 - r0) * u;
    const c = colores ? colores[0].clone().lerp(colores[1], u) : null;
    for (let k = 0; k < anillo; k++) {
      const j = i * anillo + k;
      v.fromBufferAttribute(pos, j).sub(centro).multiplyScalar(r).add(centro);
      pos.setXYZ(j, v.x, v.y, v.z);
      if (col && c) col.set([c.r, c.g, c.b], j * 3);
    }
  }
  if (col) geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

function rollo(largo: number, radio: number): THREE.Group {
  const m = materiales();
  const g = new THREE.Group();
  g.add(malla(cilindro(radio, radio, largo, 20), m.pergamino));
  // los bordes un poco más oscuros y dos cintas que lo atan
  for (const y of [-largo / 2 + 0.004, largo / 2 - 0.004]) g.add(malla(new THREE.TorusGeometry(radio * 0.98, 0.0025, 6, 24).rotateX(Math.PI / 2), m.pergaminoBorde, 0, y, 0));
  for (const y of [-largo * 0.22, largo * 0.22]) g.add(malla(new THREE.TorusGeometry(radio * 1.03, 0.0032, 6, 24).rotateX(Math.PI / 2), m.cuero, 0, y, 0));
  return g;
}

const HECHOS: Record<string, () => Pieza> = {
  "mano:rollo": () => ({ objeto: rollo(0.24, 0.024) }),

  "mano:libro": () => {
    const m = materiales();
    const g = new THREE.Group();
    // se toma del borde de arriba: el libro cuelga hacia los dedos (+X)
    const tapa = new THREE.BoxGeometry(0.21, 0.155, 0.006);
    const hojas = new THREE.BoxGeometry(0.2, 0.146, 0.026);
    const cuerpo = new THREE.Group();
    cuerpo.add(malla(tapa, m.cuero, 0, 0, 0.0155), malla(tapa, m.cuero, 0, 0, -0.0155), malla(hojas, m.pergamino));
    cuerpo.add(malla(new THREE.BoxGeometry(0.21, 0.006, 0.037), m.cuero, 0, -0.0775, 0));
    // un borde dorado en la tapa
    cuerpo.add(malla(new THREE.BoxGeometry(0.17, 0.11, 0.001), m.oro, 0, 0, 0.0192));
    cuerpo.rotation.z = Math.PI / 2;
    cuerpo.position.x = 0.085;
    g.add(cuerpo);
    return { objeto: g };
  },

  "mano:pluma": () => {
    const m = materiales();
    const g = new THREE.Group();
    // la tablilla de dos hojas de madera, colgando hacia los dedos, y el cálamo en el puño
    const tabla = new THREE.Group();
    tabla.add(malla(new THREE.BoxGeometry(0.17, 0.12, 0.01), m.madera, 0, 0, 0.006));
    tabla.add(malla(new THREE.BoxGeometry(0.17, 0.12, 0.01), m.maderaOscura, 0, 0, -0.006));
    tabla.add(malla(new THREE.BoxGeometry(0.15, 0.1, 0.002), m.tablilla, 0, 0, 0.012));
    tabla.rotation.z = Math.PI / 2;
    tabla.position.x = 0.07;
    g.add(tabla);
    const calamo = malla(cilindro(0.0035, 0.0055, 0.2, 8), m.calamo, 0, 0.03, 0.03);
    calamo.add(malla(new THREE.ConeGeometry(0.0035, 0.02, 8).rotateX(Math.PI), m.negro, 0, -0.11, 0));
    g.add(calamo);
    return { objeto: g };
  },

  "mano:gran-rollo": () => {
    const m = materiales();
    const g = new THREE.Group();
    // el rollo de la ley: dos varas con perillas y el pergamino enrollado en ambas
    for (const x of [-0.05, 0.05]) {
      g.add(malla(cilindro(0.011, 0.011, 0.56, 10), m.maderaOscura, x, 0.06, 0));
      g.add(malla(cilindro(0.046, 0.046, 0.33, 24), m.pergamino, x, 0.06, 0));
      for (const y of [-0.12, 0.24]) g.add(malla(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 24), m.oro, x, y, 0));
      g.add(malla(new THREE.SphereGeometry(0.022, 12, 10), m.oro, x, 0.35, 0));
      g.add(malla(new THREE.SphereGeometry(0.02, 12, 10), m.maderaOscura, x, -0.23, 0));
    }
    g.add(malla(new THREE.BoxGeometry(0.1, 0.3, 0.004), m.pergamino, 0, 0.06, 0.04));
    g.add(malla(new THREE.BoxGeometry(0.11, 0.05, 0.006), m.cuero, 0, 0.06, 0.044));
    g.position.y = -0.04;
    return { objeto: g };
  },

  "mano:shofar": () => {
    const m = materiales();
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.12, 0), new THREE.Vector3(0.0, 0.0, 0.0), new THREE.Vector3(0.02, 0.12, 0.03),
      new THREE.Vector3(0.07, 0.21, 0.05), new THREE.Vector3(0.15, 0.25, 0.04),
    ]);
    const geo = tuboAhusado(curva, 40, 0.011, 0.042, [new THREE.Color("#f0e2bf"), new THREE.Color("#6e4a2c")]);
    return { objeto: malla(geo, m.cuerno), geometrias: [geo] };
  },

  "mano:cayado": () => {
    const m = materiales();
    const g = new THREE.Group();
    // (el largo hasta el suelo se ajusta al ponerlo: `estirar`)
    const vara = malla(cilindro(0.017, 0.013, 1, 10), m.madera, 0, -0.5, 0);
    vara.name = "vara";
    g.add(vara);
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.3, 0), new THREE.Vector3(0.015, 0.4, 0),
      new THREE.Vector3(0.07, 0.46, 0), new THREE.Vector3(0.13, 0.43, 0), new THREE.Vector3(0.15, 0.36, 0), new THREE.Vector3(0.135, 0.31, 0),
    ]);
    const geo = tuboAhusado(curva, 36, 0.014, 0.011);
    g.add(malla(geo, m.madera));
    return { objeto: g, geometrias: [geo] };
  },

  "mano:antorcha": () => {
    const m = materiales();
    const g = new THREE.Group();
    g.add(malla(cilindro(0.016, 0.022, 0.42, 10), m.madera, 0, 0.07, 0));
    g.add(malla(cilindro(0.03, 0.034, 0.1, 12), m.tela, 0, 0.3, 0));
    g.add(malla(new THREE.TorusGeometry(0.031, 0.004, 6, 16).rotateX(Math.PI / 2), m.bronce, 0, 0.255, 0));
    const f = llama(1);
    f.objeto.position.y = 0.33;
    g.add(f.objeto);
    return { objeto: g, actualizar: f.actualizar };
  },

  "mano:escudo": () => {
    const m = materiales();
    const g = new THREE.Group();
    // redondo, de bronce con anillos de oro y un umbo al centro (cara hacia +Z)
    const disco = new THREE.CylinderGeometry(0.27, 0.27, 0.025, 48).rotateX(Math.PI / 2);
    g.add(malla(disco, m.bronce));
    g.add(malla(new THREE.TorusGeometry(0.27, 0.014, 8, 48), m.oro, 0, 0, 0.004));
    for (const r of [0.2, 0.13]) g.add(malla(new THREE.TorusGeometry(r, 0.006, 6, 40), m.oro, 0, 0, 0.014));
    g.add(malla(new THREE.SphereGeometry(0.06, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2), m.oro, 0, 0, 0.012));
    return { objeto: g };
  },

  // ---- lo que cuelga del asa (origen arriba)
  "mano:lampara": () => {
    const m = materiales();
    const g = new THREE.Group();
    g.add(malla(new THREE.TorusGeometry(0.03, 0.004, 6, 16), m.bronce, 0, -0.03, 0));
    g.add(malla(new THREE.ConeGeometry(0.06, 0.05, 8), m.bronce, 0, -0.08, 0));
    g.add(malla(new THREE.CylinderGeometry(0.062, 0.062, 0.012, 8), m.bronce, 0, -0.108, 0));
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      g.add(malla(cilindro(0.004, 0.004, 0.13, 6), m.bronce, Math.cos(a) * 0.052, -0.175, Math.sin(a) * 0.052));
    }
    g.add(malla(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 8, 1, true), m.vidrio, 0, -0.175, 0));
    g.add(malla(new THREE.CylinderGeometry(0.066, 0.06, 0.016, 8), m.bronce, 0, -0.247, 0));
    const f = llama(0.32);
    f.objeto.position.y = -0.21;
    g.add(f.objeto);
    return { objeto: g, actualizar: f.actualizar };
  },

  "mano:cantaro": () => {
    const m = materiales();
    const g = new THREE.Group();
    const perfil = [
      [0.0, -0.36], [0.05, -0.36], [0.085, -0.33], [0.11, -0.27], [0.115, -0.21], [0.1, -0.15], [0.065, -0.11], [0.045, -0.08], [0.05, -0.05], [0.058, -0.04],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const cuerpo = new THREE.LatheGeometry(perfil, 28);
    g.add(malla(cuerpo, m.barro));
    g.add(malla(new THREE.TorusGeometry(0.1, 0.006, 6, 28).rotateX(Math.PI / 2), m.barroOscuro, 0, -0.22, 0));
    // el asa: de la boca al hombro del cántaro, de donde se toma
    g.add(malla(new THREE.TorusGeometry(0.05, 0.009, 8, 20, Math.PI * 1.1).rotateZ(-0.15), m.barro, 0.03, -0.075, 0));
    g.position.y = 0.01;
    return { objeto: g };
  },

  "mano:arpa": () => {
    const m = materiales();
    const g = new THREE.Group();
    // el kinor: una caja abajo, dos brazos que suben y el yugo de donde se toma
    g.add(malla(new THREE.BoxGeometry(0.22, 0.1, 0.05), m.madera, 0, -0.38, 0));
    for (const s of [-1, 1]) {
      const curva = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.085 * s, -0.34, 0), new THREE.Vector3(0.12 * s, -0.2, 0), new THREE.Vector3(0.105 * s, -0.08, 0), new THREE.Vector3(0.13 * s, 0.0, 0),
      ]);
      g.add(malla(tuboAhusado(curva, 20, 0.016, 0.012), m.madera));
    }
    g.add(malla(cilindro(0.012, 0.012, 0.3, 10).rotateZ(Math.PI / 2), m.maderaOscura, 0, -0.01, 0));
    for (let k = 0; k < 7; k++) {
      const x = -0.06 + k * 0.02;
      g.add(malla(cilindro(0.0012, 0.0012, 0.33, 4), m.cuerda, x, -0.185, 0.012));
    }
    return { objeto: g };
  },
};

/** Lo que se lleva en la mano (null si nada). */
export function accesorioDeMano(id: string): Pieza | null {
  const hacer = HECHOS[id];
  return hacer ? hacer() : null;
}

/** Lo que cuelga del asa (se mantiene derecho aunque la mano se mueva). */
export const CUELGA = new Set(["mano:lampara", "mano:cantaro", "mano:arpa"]);

// ---------------------------------------------------------------- en la cabeza (radio 1, origen en la frente)

export function accesorioDeCabeza(id: string): Pieza | null {
  const m = materiales();
  const g = new THREE.Group();
  if (id === "cabeza:cinta") {
    g.add(malla(new THREE.TorusGeometry(1.04, 0.09, 8, 48).rotateX(Math.PI / 2), m.lino));
    g.add(malla(new THREE.TorusGeometry(1.06, 0.025, 6, 48).rotateX(Math.PI / 2), m.azul, 0, 0.02, 0));
    g.rotation.x = -0.12;
    return { objeto: g };
  }
  if (id === "cabeza:diadema") {
    g.add(malla(new THREE.TorusGeometry(1.04, 0.05, 8, 56).rotateX(Math.PI / 2), m.oro));
    // al frente, una piedra en forma de almendra en su engaste
    const engaste = malla(new THREE.SphereGeometry(0.2, 18, 12).scale(0.7, 1, 0.35), m.oro, 0, 0.12, 1.05);
    const piedra = malla(new THREE.SphereGeometry(0.15, 18, 12).scale(0.7, 1, 0.4), m.zafiro, 0, 0.12, 1.1);
    g.add(engaste, piedra);
    g.rotation.x = -0.1;
    return { objeto: g };
  }
  if (id === "cabeza:olivo") {
    // dos hileras de hojas de olivo alrededor, con unas aceitunas
    const hoja = new THREE.SphereGeometry(1, 8, 6).scale(0.09, 0.022, 0.24);
    const n = 30;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2;
      for (const fila of [0, 1]) {
        const h = malla(hoja, fila ? m.hojaClara : m.hoja);
        const r = 1.06 + fila * 0.05;
        h.position.set(Math.sin(a) * r, fila * 0.05, Math.cos(a) * r);
        h.rotation.set(0.5 + fila * 0.3, a + (fila ? 0.5 : -0.5), 0.35 * (k % 2 ? 1 : -1));
        g.add(h);
      }
      if (k % 6 === 2) g.add(malla(new THREE.SphereGeometry(0.06, 8, 6), m.aceituna, Math.sin(a) * 1.12, -0.06, Math.cos(a) * 1.12));
    }
    g.rotation.x = -0.14;
    return { objeto: g };
  }
  if (id === "cabeza:birrete") {
    // (se pone sobre el pelo: el motor lo sube a lo más alto de la cabeza)
    const tapa = malla(new THREE.BoxGeometry(2.7, 0.08, 2.7), m.negro, 0, 0.42, 0);
    tapa.rotation.y = Math.PI / 4;
    g.add(tapa);
    g.add(malla(new THREE.CylinderGeometry(1.05, 1.08, 0.5, 32), m.negro, 0, 0.18, 0));
    g.add(malla(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12), m.oro, 0, 0.48, 0));
    const borla = new THREE.Group();
    borla.add(malla(cilindro(0.025, 0.025, 1.0, 6).rotateZ(Math.PI / 2), m.oro, 0.5, 0, 0));
    borla.add(malla(cilindro(0.02, 0.022, 0.75, 6), m.oro, 1.0, -0.37, 0));
    borla.add(malla(cilindro(0.04, 0.12, 0.45, 10), m.oro, 1.0, -0.9, 0));
    borla.position.set(0, 0.48, 0);
    borla.rotation.y = -0.5;
    g.add(borla);
    g.userData.encima = true;
    return { objeto: g };
  }
  return null;
}

// ---------------------------------------------------------------- el resplandor

function puntos(n: number, color: string, tam: number, mezcla: THREE.Blending = THREE.AdditiveBlending): { pts: THREE.Points; pos: Float32Array } {
  const pos = new Float32Array(n * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: brilloRedondo(color), size: tam, transparent: true, depthWrite: false, blending: mezcla, sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  return { pts, pos };
}

/** El resplandor alrededor de la figura (`alto`: hasta dónde llega la cabeza). */
export function crearAura(id: string, alto: number): Pieza | null {
  if (id === "aura:nada" || !id) return null;
  const g = new THREE.Group();
  const azar = (k: number) => {
    const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const actualizadores: ((t: number) => void)[] = [];
  const geometrias: THREE.BufferGeometry[] = [];
  const propios: THREE.Material[] = [];
  // (mezcla normal en los de la v6: se mezclan como pintura y conservan su color también sobre el fondo claro)
  const subir = (n: number, color: string, tam: number, radio: [number, number], vel: number, desde = 0.05, mezcla?: THREE.Blending) => {
    const { pts, pos } = puntos(n, color, tam, mezcla);
    geometrias.push(pts.geometry);
    propios.push(pts.material as THREE.Material);
    g.add(pts);
    actualizadores.push((t) => {
      for (let k = 0; k < n; k++) {
        const fase = (azar(k) + t * vel * (0.6 + azar(k + 9) * 0.8)) % 1;
        const a = azar(k + 3) * Math.PI * 2 + t * 0.3;
        const r = radio[0] + (radio[1] - radio[0]) * azar(k + 5);
        pos[k * 3] = Math.cos(a) * r;
        pos[k * 3 + 1] = desde + fase * alto * 1.05;
        pos[k * 3 + 2] = Math.sin(a) * r * 0.7;
      }
      (pts.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (pts.material as THREE.PointsMaterial).opacity = 0.9;
    });
  };
  if (id === "aura:brasas") {
    subir(34, "rgba(255,150,50,1)", 0.045, [0.28, 0.5], 0.12);
  } else if (id === "aura:resplandor") {
    const halo = sprite(brilloRedondo("rgba(255,214,120,0.75)"), alto * 1.05, alto * 1.25, 0.8);
    halo.position.set(0, alto * 0.55, -0.35);
    halo.material.blending = THREE.NormalBlending;
    g.add(halo);
    subir(22, "rgba(255,232,160,1)", 0.035, [0.22, 0.45], 0.06, 0.4);
    actualizadores.push((t) => (halo.material.opacity = 0.72 + 0.1 * Math.sin(t * 1.6)));
  } else if (id === "aura:fuego") {
    // (v2) un aro de llamas: altas detrás de la figura y bajas delante, para que se vean los pies; cada una alumbra
    // poco (antes eran nueve hogueras grandes y sus brillos sumados encandilaban)
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: brilloRedondo("rgba(255,110,30,0.6)"), transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }));
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.y = 0.004;
    geometrias.push(suelo.geometry);
    g.add(suelo);
    const n = 16;
    const llamas = Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2 + (azar(k + 2) - 0.5) * 0.25;
      const detras = Math.sin(a) < 0;
      const f = llama(detras ? 1.1 + azar(k) * 0.6 : 0.55 + azar(k) * 0.3, 0.16, texturaLlamaViva(), true);
      f.objeto.position.set(Math.cos(a) * 0.42, 0, Math.sin(a) * 0.3);
      g.add(f.objeto);
      return f;
    });
    actualizadores.push((t) => llamas.forEach((f, k) => f.actualizar?.(t + k * 0.7)));
    subir(24, "rgba(255,140,50,1)", 0.035, [0.22, 0.5], 0.14);
  } else if (id === "aura:azul") {
    // (v6, premio del traje azul jacinto: la llama más caliente, la de la racha que no se corta) un aro de llamas azules,
    // altas y delgadas detrás de la figura y bajitas delante, una columna de luz azul detrás y chispas azules que suben
    const columna = sprite(brilloRedondo("rgba(70,130,245,0.55)"), alto * 0.95, alto * 1.55, 0.55);
    columna.material.blending = THREE.NormalBlending;
    columna.position.set(0, alto * 0.58, -0.45);
    propios.push(columna.material);
    g.add(columna);
    aroDeSuelo("rgba(60,115,240,0.6)", 1.15);
    const n = 11;
    const llamas = Array.from({ length: n }, (_, k) => {
      const a = (k / n) * Math.PI * 2 + (azar(k + 5) - 0.5) * 0.3;
      const detras = Math.sin(a) < 0;
      const f = llama(detras ? 1.3 + azar(k + 1) * 0.8 : 0.5 + azar(k + 1) * 0.25, 0.14, texturaLlamaAzul(), true, "rgba(80,140,255,0.5)");
      f.objeto.position.set(Math.cos(a) * 0.4, 0, Math.sin(a) * 0.28);
      g.add(f.objeto);
      return f;
    });
    actualizadores.push((t) => {
      llamas.forEach((f, k) => f.actualizar?.(t + k * 0.9));
      columna.material.opacity = 0.5 + 0.08 * Math.sin(t * 2.2);
    });
    subir(30, "rgba(70,130,255,1)", 0.045, [0.24, 0.5], 0.1, 0.05, THREE.NormalBlending);
  } else if (id === "aura:viento") {
    // (v6, premio del traje de arena) cintas de viento con arena que dan vueltas alrededor de la figura, a distintas
    // alturas y velocidades, y granos de arena que giran y suben
    aroDeSuelo("rgba(214,165,90,0.6)", 1.25);
    cinta(0, alto * 0.2, 0.46, 1.5, 2.4);
    cinta(1, alto * 0.5, 0.42, -1.15, 2.1);
    cinta(2, alto * 0.8, 0.38, 1.8, 1.8);
    remolino(56, "rgba(186,134,64,1)", 0.045, 1.3);
    remolino(24, "rgba(246,222,172,1)", 0.06, 0.9);
  } else if (id === "aura:gloria") {
    // (v6, premio de los cinco peldaños) rayos dorados detrás, que giran despacio, y polvo de oro que sube
    const rayos = sprite(texturaRayos(), alto * 1.55, alto * 1.55, 0.55);
    rayos.material.blending = THREE.NormalBlending;
    rayos.position.set(0, alto * 0.6, -0.42);
    propios.push(rayos.material);
    g.add(rayos);
    aroDeSuelo("rgba(240,190,80,0.5)", 1.15);
    subir(28, "rgba(240,190,70,1)", 0.04, [0.22, 0.46], 0.07, 0.3, THREE.NormalBlending);
    actualizadores.push((t) => {
      rayos.material.rotation = t * 0.12;
      rayos.material.opacity = 0.5 + 0.08 * Math.sin(t * 1.2);
    });
  } else return null;
  return { objeto: g, actualizar: (t) => actualizadores.forEach((f) => f(t)), geometrias, propios };

  /** Un brillo redondo en el suelo, bajo los pies (v6). */
  function aroDeSuelo(color: string, tam: number) {
    const mat = new THREE.MeshBasicMaterial({ map: brilloRedondo(color), transparent: true, opacity: 0.55, depthWrite: false });
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), mat);
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.y = 0.004;
    geometrias.push(suelo.geometry);
    propios.push(mat);
    g.add(suelo);
  }

  /** Una cinta de viento: un pedazo de anillo de arena que da vueltas alrededor de la figura (el viento del desierto, v6). */
  function cinta(k: number, y: number, radio: number, vel: number, largo: number) {
    const geo = new THREE.CylinderGeometry(radio, radio * 1.08, alto * 0.075, 40, 1, true, 0, largo);
    const mat = new THREE.MeshBasicMaterial({ map: texturaCinta(), transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false });
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    geometrias.push(geo);
    propios.push(mat);
    g.add(m);
    actualizadores.push((t) => {
      m.rotation.y = t * vel + k * 2.1;
      m.rotation.z = 0.1 * Math.sin(t * 0.9 + k * 1.7);
      mat.opacity = 0.62 + 0.14 * Math.sin(t * 1.7 + k);
    });
  }

  /** Partículas que giran rápido alrededor de la figura y suben despacio (el viento del desierto, v6). */
  function remolino(n: number, color: string, tam: number, vel: number) {
    const { pts, pos } = puntos(n, color, tam, THREE.NormalBlending);
    geometrias.push(pts.geometry);
    propios.push(pts.material as THREE.Material);
    g.add(pts);
    actualizadores.push((t) => {
      for (let k = 0; k < n; k++) {
        const fase = (azar(k) + t * 0.08 * (0.6 + azar(k + 9) * 0.8)) % 1;
        const a = azar(k + 3) * Math.PI * 2 + t * vel * (0.7 + azar(k + 4) * 0.6);
        const r = 0.26 + 0.26 * azar(k + 5) + 0.04 * Math.sin(t * 2 + k);
        pos[k * 3] = Math.cos(a) * r;
        pos[k * 3 + 1] = 0.04 + fase * alto * 0.78;
        pos[k * 3 + 2] = Math.sin(a) * r * 0.7;
      }
      (pts.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    });
  }
}

// ---------------------------------------------------------------- el banquito para estudiar sentado

export function banquito(altoAsiento: number): Pieza {
  const m = materiales();
  const g = new THREE.Group();
  g.add(malla(new THREE.CylinderGeometry(0.2, 0.19, 0.045, 24), m.madera, 0, altoAsiento - 0.022, 0));
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
    const pata = malla(cilindro(0.018, 0.014, altoAsiento, 8), m.maderaOscura, Math.cos(a) * 0.13, altoAsiento / 2 - 0.02, Math.sin(a) * 0.13);
    pata.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12);
    g.add(pata);
  }
  // un libro abierto en el asiento, a su lado
  const libro = new THREE.Group();
  for (const s of [-1, 1]) {
    const hoja = malla(new THREE.BoxGeometry(0.1, 0.012, 0.14), m.pergamino, s * 0.05, 0, 0);
    hoja.rotation.z = s * 0.08;
    libro.add(hoja);
  }
  libro.add(malla(new THREE.BoxGeometry(0.21, 0.006, 0.15), m.cuero, 0, -0.008, 0));
  libro.position.set(0.11, altoAsiento + 0.01, 0.06);
  libro.rotation.y = -0.4;
  g.add(libro);
  return { objeto: g };
}

// ---------------------------------------------------------------- la estola (una cinta que sigue al cuerpo)

/**
 * Una cinta de tela sobre los hombros y alrededor del cuello que cae por delante: se arma siguiendo el cuerpo
 * (`superficie` da el frente o la espalda a una altura) y se ata a los huesos de la espalda para que se mueva con él.
 */
export function cintaEstola(
  camino: THREE.Vector3[],
  ancho: number,
  normalEn: (p: THREE.Vector3) => THREE.Vector3,
  colorCentro: string,
  colorBorde: string,
): THREE.BufferGeometry {
  const curva = new THREE.CatmullRomCurve3(camino, false, "centripetal");
  const n = 90;
  const cortes = [0, 0.1, 0.13, 0.87, 0.9, 1];
  const cc = new THREE.Color(colorCentro), cb = new THREE.Color(colorBorde);
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const p = new THREE.Vector3(), tg = new THREE.Vector3(), lado = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    curva.getPointAt(u, p);
    curva.getTangentAt(u, tg);
    const nor = normalEn(p);
    lado.crossVectors(tg, nor).normalize();
    for (let k = 0; k < cortes.length; k++) {
      const s = (cortes[k] - 0.5) * ancho;
      pos.push(p.x + lado.x * s + nor.x * 0.004, p.y + lado.y * s + nor.y * 0.004, p.z + lado.z * s + nor.z * 0.004);
      const c = k === 0 || k === 1 || k === 4 || k === 5 ? cb : cc;
      col.push(c.r, c.g, c.b);
    }
  }
  const w = cortes.length;
  for (let i = 0; i < n; i++)
    for (let k = 0; k < w - 1; k++) {
      const a = i * w + k, b = a + 1, c = a + w, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

export const materialEstola = () => estandar("#ffffff", 0.85, 0, { vertexColors: true, side: THREE.DoubleSide });

// ---------------------------------------------------------------- botones y medallas de conocimiento (en el pecho)

type Dibujo = (g: CanvasRenderingContext2D) => void;

// (los íconos se dibujan en un lienzo de 128: centro 64, radio útil ~42)
const ICONOS: Record<string, Dibujo> = {
  llama: (g) => {
    g.beginPath();
    g.moveTo(64, 20);
    g.bezierCurveTo(88, 46, 96, 70, 86, 88);
    g.bezierCurveTo(78, 104, 48, 104, 42, 88);
    g.bezierCurveTo(36, 72, 46, 62, 52, 50);
    g.bezierCurveTo(56, 62, 60, 66, 64, 60);
    g.bezierCurveTo(70, 46, 62, 34, 64, 20);
    g.fill();
    g.fillStyle = "rgba(255,200,80,0.95)";
    g.beginPath();
    g.moveTo(64, 62);
    g.bezierCurveTo(76, 74, 76, 92, 64, 96);
    g.bezierCurveTo(52, 92, 54, 78, 64, 62);
    g.fill();
  },
  libro: (g) => {
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(64, 48);
      g.quadraticCurveTo(64 + s * 18, 40, 64 + s * 40, 44);
      g.lineTo(64 + s * 40, 88);
      g.quadraticCurveTo(64 + s * 18, 84, 64, 92);
      g.closePath();
      g.fill();
    }
  },
  diana: (g) => {
    g.lineWidth = 8;
    for (const r of [38, 24]) {
      g.beginPath();
      g.arc(64, 64, r, 0, Math.PI * 2);
      g.stroke();
    }
    g.beginPath();
    g.arc(64, 64, 10, 0, Math.PI * 2);
    g.fill();
  },
  radio: (g) => {
    g.beginPath();
    rectRedondo(g, 52, 22, 24, 42, 12);
    g.fill();
    g.lineWidth = 6;
    g.beginPath();
    g.arc(64, 50, 20, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
    g.fillRect(61, 70, 6, 16);
    g.beginPath();
    rectRedondo(g, 46, 86, 36, 7, 3);
    g.fill();
  },
  estrella: (g) => {
    g.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 17 : 41;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      g.lineTo(64 + Math.cos(a) * r, 66 + Math.sin(a) * r);
    }
    g.closePath();
    g.fill();
  },
  voz: (g) => {
    g.beginPath();
    rectRedondo(g, 26, 30, 76, 50, 16);
    g.fill();
    g.beginPath();
    g.moveTo(42, 76);
    g.lineTo(36, 98);
    g.lineTo(60, 78);
    g.fill();
  },
  brujula: (g) => {
    g.lineWidth = 6;
    g.beginPath();
    g.arc(64, 64, 38, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(64, 30);
    g.lineTo(74, 64);
    g.lineTo(54, 64);
    g.fill();
    g.globalAlpha = 0.55;
    g.beginPath();
    g.moveTo(64, 98);
    g.lineTo(74, 64);
    g.lineTo(54, 64);
    g.fill();
    g.globalAlpha = 1;
  },
  arbol: (g) => {
    g.fillRect(59, 66, 10, 30);
    for (const [x, y, r] of [[64, 48, 22], [46, 60, 15], [82, 60, 15]]) {
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  },
  reloj: (g) => {
    g.fillRect(38, 22, 52, 7);
    g.fillRect(38, 99, 52, 7);
    g.beginPath();
    g.moveTo(42, 30);
    g.lineTo(86, 30);
    g.lineTo(64, 64);
    g.closePath();
    g.moveTo(64, 64);
    g.lineTo(86, 98);
    g.lineTo(42, 98);
    g.closePath();
    g.fill();
  },
  bandera: (g) => {
    g.fillRect(40, 24, 6, 78);
    g.beginPath();
    g.moveTo(46, 26);
    g.quadraticCurveTo(66, 18, 90, 30);
    g.lineTo(90, 62);
    g.quadraticCurveTo(66, 50, 46, 58);
    g.closePath();
    g.fill();
  },
  monte: (g) => {
    g.beginPath();
    g.moveTo(20, 96);
    g.lineTo(56, 34);
    g.lineTo(74, 62);
    g.lineTo(84, 48);
    g.lineTo(108, 96);
    g.closePath();
    g.fill();
  },
  laurel: (g) => {
    g.lineWidth = 5;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(64, 64, 34, Math.PI / 2 + s * 0.35, Math.PI / 2 + s * 2.4, s < 0);
      g.stroke();
      for (let k = 0; k < 5; k++) {
        const a = Math.PI / 2 + s * (0.6 + k * 0.38);
        g.beginPath();
        g.ellipse(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34, 9, 4, a + s * 0.9, 0, Math.PI * 2);
        g.fill();
      }
    }
    ICONOS.estrella(g);
  },
  libros: (g) => {
    g.fillRect(30, 80, 68, 14);
    g.fillRect(36, 62, 58, 14);
    g.fillRect(32, 44, 62, 14);
    g.fillRect(42, 28, 48, 12);
  },
  gema: (g) => {
    g.beginPath();
    g.moveTo(40, 46);
    g.lineTo(54, 30);
    g.lineTo(74, 30);
    g.lineTo(88, 46);
    g.lineTo(64, 98);
    g.closePath();
    g.fill();
  },
  // (v6, premios de los conjuntos)
  senda: (g) => {
    // un camino que sube serpenteando hasta el horizonte, entre dos lomas, con el sol arriba
    g.lineWidth = 5;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(22, 70);
    g.quadraticCurveTo(42, 52, 62, 64);
    g.quadraticCurveTo(84, 50, 106, 68);
    g.stroke();
    g.beginPath();
    g.moveTo(40, 108);
    g.bezierCurveTo(46, 92, 74, 90, 61, 78);
    g.bezierCurveTo(56, 73, 60, 68, 62, 65);
    g.lineTo(67, 65);
    g.bezierCurveTo(68, 69, 66, 73, 71, 78);
    g.bezierCurveTo(86, 91, 62, 96, 88, 108);
    g.closePath();
    g.fill();
    g.beginPath();
    g.arc(64, 36, 9, 0, Math.PI * 2);
    g.fill();
  },
  corona: (g) => {
    // una corona de olivo abierta arriba, con una llama pequeña en medio
    g.lineWidth = 5;
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc(64, 64, 34, Math.PI / 2 + s * 0.35, Math.PI / 2 + s * 2.4, s < 0);
      g.stroke();
      for (let k = 0; k < 5; k++) {
        const a = Math.PI / 2 + s * (0.6 + k * 0.38);
        g.beginPath();
        g.ellipse(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34, 9, 4, a + s * 0.9, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.save();
    g.translate(64, 66);
    g.scale(0.5, 0.5);
    g.translate(-64, -62);
    ICONOS.llama(g);
    g.restore();
  },
  botones: (g) => {
    // tres botones juntos, cada uno con su aro y sus dos agujeros
    g.lineWidth = 5;
    for (const [x, y] of [[64, 42], [42, 80], [86, 80]] as const) {
      g.beginPath();
      g.arc(x, y, 17, 0, Math.PI * 2);
      g.stroke();
      for (const d of [-6, 6]) {
        g.beginPath();
        g.arc(x + d, y, 3.5, 0, Math.PI * 2);
        g.fill();
      }
    }
  },
};

const numero = (n: number): Dibujo => (g) => {
  g.font = "bold 70px Georgia, 'Times New Roman', serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(String(n), 64, 70);
};

type Prendedor = { tipo: "boton"; fondo: string; tinta: string; icono: Dibujo } | { tipo: "medalla"; metal: "oro" | "plata" | "bronce"; cinta: [string, string]; icono: Dibujo };

const B = (fondo: string, icono: string, tinta = "#fff4dc"): Prendedor => ({ tipo: "boton", fondo, tinta, icono: ICONOS[icono] });
const MD = (metal: "oro" | "plata" | "bronce", cinta: [string, string], icono: Dibujo): Prendedor => ({ tipo: "medalla", metal, cinta, icono });

export const PRENDEDORES: Record<string, Prendedor> = {
  "pecho:boton-llama": B("#b9321c", "llama"),
  "pecho:boton-libro": B("#2f5fb8", "libro"),
  "pecho:boton-diana": B("#2e7d4f", "diana"),
  "pecho:boton-radio": B("#1d1b1f", "radio", "#ff8a1f"),
  "pecho:boton-estrella": B("#c9971c", "estrella"),
  "pecho:boton-voz": B("#7b3fa0", "voz"),
  "pecho:boton-brujula": B("#0f766e", "brujula"),
  "pecho:boton-arbol": B("#5b7f2a", "arbol"),
  "pecho:boton-reloj": B("#8a4b2a", "reloj"),
  "pecho:medalla-n1": MD("bronce", ["#2f5fb8", "#f4efe2"], numero(1)),
  "pecho:medalla-n2": MD("plata", ["#2e7d4f", "#f4efe2"], numero(2)),
  "pecho:medalla-n3": MD("oro", ["#5b2a6e", "#f4efe2"], numero(3)),
  "pecho:medalla-n4": MD("oro", ["#9b1c2c", "#e0b44a"], numero(4)),
  "pecho:medalla-n5": MD("oro", ["#5b2a6e", "#e0b44a"], numero(5)),
  "pecho:medalla-mision": MD("plata", ["#9b1c2c", "#f4efe2"], ICONOS.bandera),
  "pecho:medalla-dominio": MD("oro", ["#1f5a3a", "#e0b44a"], ICONOS.monte),
  "pecho:medalla-oro": MD("oro", ["#e0b44a", "#f4efe2"], ICONOS.laurel),
  "pecho:medalla-materias": MD("oro", ["#2f5fb8", "#e0b44a"], ICONOS.libros),
  "pecho:medalla-maestria": MD("oro", ["#5b2a6e", "#2f5fb8"], ICONOS.gema),
  // (v6, premios de los conjuntos)
  "pecho:medalla-camino": MD("plata", ["#2e7d4f", "#e9dcc0"], ICONOS.senda),
  "pecho:medalla-botones": MD("oro", ["#c9971c", "#2f5fb8"], ICONOS.botones),
  "pecho:medalla-vencedor": MD("oro", ["#7a1020", "#f0c75e"], ICONOS.corona),
};

const METALES = { oro: ["#fff0b8", "#e0b44a", "#8a6418"], plata: ["#ffffff", "#c9ccd2", "#6d727a"], bronce: ["#ffd9b0", "#c07a3e", "#6b3d18"] } as const;

function caraDe(id: string, p: Prendedor): THREE.Texture {
  return lienzo(`prendedor-${id}`, (g, n) => {
    if (p.tipo === "boton") {
      g.fillStyle = p.fondo;
      g.fillRect(0, 0, n, n);
      const brillo = g.createRadialGradient(n * 0.35, n * 0.3, 2, n * 0.5, n * 0.5, n * 0.7);
      brillo.addColorStop(0, "rgba(255,255,255,0.28)");
      brillo.addColorStop(1, "rgba(0,0,0,0.18)");
      g.fillStyle = brillo;
      g.fillRect(0, 0, n, n);
      g.fillStyle = p.tinta;
      g.strokeStyle = p.tinta;
      p.icono(g);
    } else {
      const [claro, medio, oscuro] = METALES[p.metal];
      const fondo = g.createRadialGradient(n * 0.38, n * 0.32, 4, n * 0.5, n * 0.5, n * 0.62);
      fondo.addColorStop(0, claro);
      fondo.addColorStop(0.55, medio);
      fondo.addColorStop(1, oscuro);
      g.fillStyle = fondo;
      g.fillRect(0, 0, n, n);
      g.strokeStyle = oscuro;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(64, 64, 52, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = oscuro;
      g.strokeStyle = oscuro;
      p.icono(g);
    }
  });
}

function cintaDe(id: string, c: [string, string]): THREE.Texture {
  return lienzo(`cinta-${id}`, (g, n) => {
    g.fillStyle = c[0];
    g.fillRect(0, 0, n, n);
    g.fillStyle = c[1];
    g.fillRect(n * 0.4, 0, n * 0.2, n);
    g.fillRect(0, 0, n * 0.08, n);
    g.fillRect(n * 0.92, 0, n * 0.08, n);
  }, 64);
}

/** Un botón o una medalla, de frente hacia +Z, con el punto donde se prende en el origen. */
export function prendedor(id: string): Pieza | null {
  const p = PRENDEDORES[id];
  if (!p) return null;
  const m = materiales();
  const g = new THREE.Group();
  if (p.tipo === "boton") {
    const cara = new THREE.MeshStandardMaterial({ map: caraDe(id, p), roughness: 0.32, metalness: 0.05 });
    g.add(malla(new THREE.CylinderGeometry(0.0175, 0.0175, 0.004, 28).rotateX(Math.PI / 2), m.oro));
    g.add(malla(new THREE.CircleGeometry(0.0158, 28), cara, 0, 0, 0.0021));
    g.add(malla(new THREE.TorusGeometry(0.0168, 0.0016, 6, 28), m.oro, 0, 0, 0.002));
    return { objeto: g, propios: [cara] };
  }
  const cara = new THREE.MeshStandardMaterial({ map: caraDe(id, p), roughness: 0.3, metalness: 1 });
  const cinta = new THREE.MeshStandardMaterial({ map: cintaDe(id, p.cinta), roughness: 0.85, side: THREE.DoubleSide });
  const banda = malla(new THREE.PlaneGeometry(0.026, 0.03), cinta, 0, 0.004, 0.001);
  g.add(banda);
  g.add(malla(new THREE.BoxGeometry(0.028, 0.004, 0.003), m.oro, 0, 0.02, 0.001));
  g.add(malla(new THREE.TorusGeometry(0.0035, 0.0012, 6, 12), m.oro, 0, -0.0125, 0.002));
  const disco = new THREE.Group();
  disco.add(malla(new THREE.CylinderGeometry(0.0185, 0.0185, 0.004, 32).rotateX(Math.PI / 2), m.oro));
  disco.add(malla(new THREE.CircleGeometry(0.0172, 32), cara, 0, 0, 0.0021));
  disco.position.set(0, -0.034, 0.003);
  g.add(disco);
  return { objeto: g, propios: [cara, cinta] };
}
