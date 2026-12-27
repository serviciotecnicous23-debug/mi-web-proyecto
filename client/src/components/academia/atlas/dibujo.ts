// Las cuentas del dibujo del atlas: los caminos de las costas con su detalle, las líneas suaves de las rutas, los montes
// que caben a cada distancia y dónde va cada nombre para que no se pisen.
import { aX, aY, type Camara, type ClasePieza, type Coordenada, type PlanoVista } from "@shared/academia-atlas";
import { CADENAS, ISLAS, LAGOS, MARES, RIOS } from "./tierra";

type XY = readonly [x: number, y: number];
const r1 = (n: number) => Math.round(n * 10) / 10;
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Un número fijo entre −1 y 1 para cada tramo: la misma costa se dibuja siempre igual. */
function azar(x: number, y: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}

/** Entre dos puntos lejanos pone otros con un desvío pequeño: la costa se ve natural y no con esquinas de regla. */
function conDetalle(ps: readonly XY[], cierra: boolean, minimo: number, fuerza: number): XY[] {
  const out: XY[] = [];
  const partir = (a: XY, b: XY, nivel: number) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], largo = Math.hypot(dx, dy);
    if (largo < minimo || nivel > 4 || (largo > 400 && (dx === 0 || dy === 0))) return; // (los bordes del mapa van rectos)
    const d = azar(a[0] + b[0], a[1] - b[1]) * largo * fuerza;
    const m: XY = [(a[0] + b[0]) / 2 - (dy / largo) * d, (a[1] + b[1]) / 2 + (dx / largo) * d];
    partir(a, m, nivel + 1);
    out.push(m);
    partir(m, b, nivel + 1);
  };
  const n = ps.length;
  for (let i = 0; i < (cierra ? n : n - 1); i++) {
    out.push(ps[i]);
    partir(ps[i], ps[(i + 1) % n], 0);
  }
  if (!cierra) out.push(ps[n - 1]);
  return out;
}

const alPlano = (cs: readonly Coordenada[]): XY[] => cs.map(([a, b]) => [aX(a), aY(b)] as const);
const aCamino = (ps: readonly XY[], cierra: boolean) => ps.map((p, i) => `${i ? "L" : "M"}${r1(p[0])} ${r1(p[1])}`).join("") + (cierra ? "Z" : "");

/** Una curva suave que pasa por todos los puntos (ríos, lagos, territorios, lomas). */
function suave(p: readonly XY[], cierra: boolean): string {
  const n = p.length;
  if (n < 2) return "";
  const en = (i: number): XY => (cierra ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${r2(p[0][0])} ${r2(p[0][1])}`;
  for (let i = 0; i < (cierra ? n : n - 1); i++) {
    const a = en(i - 1), b = en(i), c = en(i + 1), e = en(i + 2);
    d += `C${r2(b[0] + (c[0] - a[0]) / 6)} ${r2(b[1] + (c[1] - a[1]) / 6)} ${r2(c[0] - (e[0] - b[0]) / 6)} ${r2(c[1] - (e[1] - b[1]) / 6)} ${r2(c[0])} ${r2(c[1])}`;
  }
  return d + (cierra ? "Z" : "");
}
export const curva = (cs: readonly Coordenada[], cierra = false): string => suave(alPlano(cs), cierra);
export const recta = (cs: readonly Coordenada[], cierra = false): string => aCamino(alPlano(cs), cierra);

/** Todo lo fijo del mapa, calculado una sola vez: la tierra (el rectángulo del mundo sin los mares), las islas, los lagos y los ríos. */
let hecho: { tierra: string; islas: string; lagos: { id: string; d: string }[]; rios: { id: string; peso: number; desde: number; d: string }[] } | null = null;
export function lienzo() {
  if (hecho) return hecho;
  const x0 = aX(-42), x1 = aX(98), y0 = aY(75), y1 = aY(-20);
  const marco = `M${x0} ${r1(y0)}L${x1} ${r1(y0)}L${x1} ${r1(y1)}L${x0} ${r1(y1)}Z`;
  hecho = {
    tierra: marco + MARES.map((m) => aCamino(conDetalle(alPlano(m), true, 9, 0.13), true)).join(""),
    islas: ISLAS.map((m) => aCamino(conDetalle(alPlano(m), true, 5, 0.12), true)).join(""),
    lagos: LAGOS.map((l) => ({ id: l.id, d: curva(l.ring, true) })),
    rios: RIOS.map((r) => ({ id: r.id, peso: r.peso, desde: r.desde ?? 0, d: curva(r.linea) })),
  };
  return hecho;
}

const SUAVES: ReadonlySet<ClasePieza> = new Set(["loma", "valle", "arroyo", "camino", "huerto"]);
const ABIERTAS: ReadonlySet<ClasePieza> = new Set(["valle", "arroyo", "camino", "muro", "lino", "cortina"]);
/** Las piezas de un plano, medidas desde su primer punto y en milésimas: a esa escala, las cuentas del navegador perderían los metros. */
export function piezasDe(plano: PlanoVista): { origen: XY; piezas: { clase: ClasePieza; d: string }[] } {
  const [[ox, oy]] = alPlano([plano.piezas[0].linea[0]]);
  return {
    origen: [ox, oy],
    piezas: plano.piezas.map((z) => {
      const ps = alPlano(z.linea).map(([x, y]) => [(x - ox) * 1000, (y - oy) * 1000] as const);
      const cierra = !ABIERTAS.has(z.clase);
      return { clase: z.clase, d: SUAVES.has(z.clase) ? suave(ps, cierra) : aCamino(ps, cierra) };
    }),
  };
}

/** El camino de una ruta en la pantalla: suave, y con la punta de la flecha un poco después de la mitad (si hay sitio). */
export function camino(ps: readonly XY[]): { d: string; pasos: readonly XY[]; punta: { x: number; y: number; giro: number } | null } {
  const n = ps.length;
  if (n < 2) return { d: "", pasos: ps, punta: null };
  let d = `M${r1(ps[0][0])} ${r1(ps[0][1])}`;
  const pasos: XY[] = [ps[0]];
  for (let i = 0; i < n - 1; i++) {
    const a = ps[Math.max(0, i - 1)], p = ps[i], q = ps[i + 1], e = ps[Math.min(n - 1, i + 2)];
    // (los apoyos nunca pasan de un tercio del tramo: con puntos muy desiguales la curva no hace lazos)
    const largo = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const corta = (vx: number, vy: number): XY => { const m = Math.hypot(vx, vy); const f = m > largo / 3 ? largo / 3 / m : 1; return [vx * f, vy * f]; };
    const [ux, uy] = corta((q[0] - a[0]) / 6, (q[1] - a[1]) / 6), [vx, vy] = corta((e[0] - p[0]) / 6, (e[1] - p[1]) / 6);
    const c1: XY = [p[0] + ux, p[1] + uy], c2: XY = [q[0] - vx, q[1] - vy];
    d += `C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(q[0])} ${r1(q[1])}`;
    for (let j = 1; j <= 8; j++) {
      const t = j / 8, s = 1 - t;
      pasos.push([s * s * s * p[0] + 3 * s * s * t * c1[0] + 3 * s * t * t * c2[0] + t * t * t * q[0], s * s * s * p[1] + 3 * s * s * t * c1[1] + 3 * s * t * t * c2[1] + t * t * t * q[1]]);
    }
  }
  let total = 0;
  for (let i = 1; i < pasos.length; i++) total += Math.hypot(pasos[i][0] - pasos[i - 1][0], pasos[i][1] - pasos[i - 1][1]);
  if (total < 38) return { d, pasos, punta: null };
  let va = 0;
  for (let i = 1; i < pasos.length; i++) {
    const [x0, y0] = pasos[i - 1], [x1, y1] = pasos[i], largo = Math.hypot(x1 - x0, y1 - y0);
    if (va + largo >= total * 0.56) {
      const t = (total * 0.56 - va) / (largo || 1);
      return { d, pasos, punta: { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, giro: (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI } };
    }
    va += largo;
  }
  return { d, pasos, punta: null };
}

/** Un punto de la tierra en la pantalla. */
export const enPantalla = (c: Coordenada, cam: Camara): XY => [aX(c[0]) * cam.k + cam.dx, aY(c[1]) * cam.k + cam.dy];

export type Monte = { en: Coordenada; alto: number };
/** Los montes que se dibujan a esta distancia: a lo largo de cada cadena, separados según su tamaño en la pantalla. */
export function montesPara(k: number): Monte[] {
  const porGrado = k * 100;
  const out: Monte[] = [];
  for (const c of CADENAS) {
    if (porGrado < (c.desde ?? 0)) continue;
    const paso = (9 + c.alto * 4.2) / k; // (en unidades del dibujo)
    const ps = alPlano(c.linea);
    let sobra = 0;
    ps.forEach((p, i) => {
      const lon = c.linea[i][0], lat = c.linea[i][1];
      if (i === 0) { out.push({ en: [lon, lat], alto: c.alto }); return; }
      const q = ps[i - 1], largo = Math.hypot(p[0] - q[0], p[1] - q[1]);
      let d = paso - sobra;
      while (d <= largo) {
        const t = d / largo;
        const vaiven = azar(q[0] + d, p[1]) * 0.16;
        const la = c.linea[i - 1], lb = c.linea[i];
        out.push({
          en: [la[0] + (lb[0] - la[0]) * t - ((p[1] - q[1]) / largo) * vaiven * (paso / 100), la[1] + (lb[1] - la[1]) * t + ((p[0] - q[0]) / largo) * vaiven * (paso / 100)],
          alto: c.alto * (0.82 + Math.abs(azar(d, q[1])) * 0.3),
        });
        d += paso;
      }
      sobra = largo - (d - paso);
    });
  }
  // los de más al sur van encima de los de más al norte
  return out.sort((a, b) => b.en[1] - a.en[1]);
}

// ---------------------------------------------------------------- dónde va cada nombre

export type Lado = "e" | "o" | "n" | "s" | "ne" | "no" | "se" | "so" | "c";
/** `lados`: los nombres de los lugares, al lado de su marca; los de las regiones y mares («c»), centrados y sin marca. */
export type Nombre = { id: string; ancho: number; alto: number; x: number; y: number; /** Lo que ocupa la marca del lugar. */ aire: number; /** Si es una pieza de un plano, lo que ocupa de alto (a lo ancho, `aire`). */ airey?: number; lados: readonly Lado[]; fijo?: boolean };
export type Puesto = { lado: Lado; dx: number; dy: number };
export type Caja = readonly [x0: number, y0: number, x1: number, y1: number];
/** Un nombre centrado puede correrse un poco para no quedar sobre una ruta o sobre otro nombre. */
const CORRIDAS = [[0, 0], [0, -15], [0, 15], [-26, 0], [26, 0], [-26, -15], [26, -15], [-26, 15], [26, 15], [0, -30], [0, 30]] as const;

/** El sitio que ocupa un nombre si va de un lado de su lugar. */
export const cajaEn = (n: Nombre, lado: Lado): Caja => {
  const g = n.aire + 3, gy = (n.airey ?? n.aire) + 3, ey = n.airey == null ? gy * 0.7 : gy, w = n.ancho, h = n.alto;
  const [x, y] =
    lado === "e" ? [n.x + g, n.y - h / 2]
    : lado === "o" ? [n.x - g - w, n.y - h / 2]
    : lado === "n" ? [n.x - w / 2, n.y - gy - h + 1]
    : lado === "s" ? [n.x - w / 2, n.y + gy - 1]
    : lado === "ne" ? [n.x + g * 0.7, n.y - ey - h]
    : lado === "no" ? [n.x - g * 0.7 - w, n.y - ey - h]
    : lado === "se" ? [n.x + g * 0.7, n.y + ey]
    : lado === "so" ? [n.x - g * 0.7 - w, n.y + ey]
    : [n.x - w / 2, n.y - h / 2];
  return [x, y, x + w, y + h];
};
const sePisan = (a: Caja, b: Caja, aire = 1.5) => a[0] < b[2] + aire && a[2] > b[0] - aire && a[1] < b[3] + aire && a[3] > b[1] - aire;

/**
 * Reparte los nombres por orden de importancia (los primeros de la lista eligen primero): cada uno prueba sus lados y se
 * queda en el primero que no pisa a otro nombre ni a la marca de otro lugar (los centrados tampoco pisan las rutas:
 * `rutas` son puntos de ellas). Si no cabe, no sale.
 */
export function repartir(nombres: readonly Nombre[], ancho: number, alto: number, ocupado: readonly Caja[] = [], rutas: readonly XY[] = []): Map<string, Puesto> {
  const out = new Map<string, Puesto>();
  const puestas: Caja[] = [...ocupado];
  const marcas = nombres.filter((n) => n.aire > 0).map((n) => ({ id: n.id, caja: [n.x - n.aire, n.y - (n.airey ?? n.aire), n.x + n.aire, n.y + (n.airey ?? n.aire)] as Caja }));
  for (const n of nombres) {
    if (n.x < -4 || n.y < -4 || n.x > ancho + 4 || n.y > alto + 4) continue;
    const suelto = n.lados[0] === "c";
    const intentos: Puesto[] = suelto ? CORRIDAS.map(([dx, dy]) => ({ lado: "c", dx, dy })) : n.lados.map((lado) => ({ lado, dx: 0, dy: 0 }));
    for (const q of intentos) {
      const c0 = cajaEn(n, q.lado);
      const c: Caja = [c0[0] + q.dx, c0[1] + q.dy, c0[2] + q.dx, c0[3] + q.dy];
      if (c[0] < 3 || c[1] < 3 || c[2] > ancho - 3 || c[3] > alto - 3) continue;
      if (puestas.some((p) => sePisan(c, p)) || marcas.some((m) => m.id !== n.id && sePisan(c, m.caja, 0))) continue;
      if (suelto && rutas.some(([x, y]) => x > c[0] - 3 && x < c[2] + 3 && y > c[1] - 2 && y < c[3] + 2)) continue;
      puestas.push(c);
      out.set(n.id, q);
      break;
    }
    if (n.fijo && !out.has(n.id)) out.set(n.id, { lado: n.lados[0], dx: 0, dy: 0 });
  }
  return out;
}

let pincel: CanvasRenderingContext2D | null | undefined;
const anchos = new Map<string, number>();
/** Al llegar las letras de la página, lo medido con otras ya no vale. */
export const olvidarMedidas = () => anchos.clear();
/** Lo que mide un texto con su letra (para repartir los nombres antes de dibujarlos). */
export function medir(texto: string, letra: string): number {
  const clave = `${letra}|${texto}`;
  const ya = anchos.get(clave);
  if (ya != null) return ya;
  if (pincel === undefined) pincel = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  let ancho = texto.length * 6.6;
  if (pincel) {
    pincel.font = letra;
    ancho = pincel.measureText(texto).width;
  }
  anchos.set(clave, ancho);
  return ancho;
}

/** La escala: una distancia redonda que mida entre 44 y 100 pixeles, dicha en metros, en kilómetros o en codos. */
export function escala(cam: Camara, latitud: number, unidad?: "codos"): { texto: string; ancho: number } {
  const redonda = (pasos: readonly number[], porPixel: number) => { const n = pasos.find((p) => p / porPixel >= 44) ?? pasos[pasos.length - 1]; return { n, ancho: n / porPixel }; };
  if (unidad === "codos") {
    const { n, ancho } = redonda([1, 2, 5, 10, 20, 50, 100], 10 / cam.k);
    return { texto: `${n} ${n === 1 ? "codo" : "codos"}`, ancho };
  }
  const { n, ancho } = redonda([50, 100, 200, 500, 1e3, 2e3, 5e3, 1e4, 2e4, 5e4, 1e5, 2e5, 5e5, 1e6, 2e6], (1113.2 * Math.cos((latitud * Math.PI) / 180)) / cam.k);
  return { texto: n < 1000 ? `${n} m` : `${(n / 1000).toLocaleString("es")} km`, ancho };
}
