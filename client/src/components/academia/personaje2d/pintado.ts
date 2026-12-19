// El alumno pintado (docs/academia-personajes-ilustrados.md). Las piezas las pintó ChatGPT con el estilo del elenco
// (cabeza, pelo, barba, camisa, brazos, siete manos, pantalón y botas) y el taller las recortó y tiñó de cada color
// del catálogo (recursos-2d/personajes/alumno/alumno.py → client/public/personajes/alumno/v1). Cuelgan del mismo
// esqueleto que el dibujo de formas, así que respira, parpadea, habla y hace todos los gestos igual.
// - La cara (ojos, cejas, boca) se dibuja encima, con el estilo de los pintados, para que se mueva.
// - Los brazos son dos piezas que giran en el hombro y en el codo; la mano va debajo del puño de la manga.
// - Lo que todavía no está pintado (otras camisas, sandalias, lo de la cabeza y los hombros) se ve con el dibujo de
//   formas: `figuraAlumnoPintada` devuelve null y dibujo.ts usa el de siempre. Nadie pierde lo que eligió.
// - Nada que parezca una cruz; sin aretes ni joyas.
import { COLORES_OJOS_3D, COLORES_PELO_3D, PIELES_3D, type Aspecto } from "@shared/academia-personaje";
import { aura, extrasAura, objetoEnMano, prendedor } from "./alumno";
import type { Mano } from "./estados";
import { MANOS_TODAS, confeti, fondoSuave, libroAbierto, piso, signos, vivo } from "./partes";
import { BASE_PINTADA, ESQUELETO_PINTADO, MANOS_PINTADAS, PIEZAS_PINTADAS } from "./pintado-datos";
import { clamp, type Canales, type Figura, type Marco, type Medidas, type P, type Rostro } from "./rig";
import { claro, el, g, mezcla, oscuro, r2, type Hijo, type Nodo, type Pinceles } from "./svg";

// ---------------------------------------------------------------- de la base pintada al dibujo

/** Píxeles de la base de ChatGPT → unidades del dibujo (las mismas del de formas: el piso en 304, el centro en 100). */
const K = 0.28;
const aX = (px: number) => (px - BASE_PINTADA.centroX) * K + 100;
const aY = (py: number) => (py - BASE_PINTADA.piso) * K + 304;
const aP = ([x, y]: readonly [number, number]): P => [aX(x), aY(y)];
const RUTA = "/personajes/alumno/v1/";
const R = (v: number) => Math.round(v * 100) / 100;
const grados = (a: number) => (a * 180) / Math.PI;
const angulo = (a: P, b: P) => grados(Math.atan2(b[1] - a[1], b[0] - a[0]));
const distancia = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Una pieza pintada en su lugar (null si esa variante no existe todavía). */
function pieza(nombre: string, variante: string): Nodo | null {
  const c = PIEZAS_PINTADAS[nombre];
  if (!c || !c.variantes.includes(variante)) return null;
  return el("image", {
    href: `${RUTA}${nombre}--${variante}.webp`,
    x: r2(aX(c.x)),
    y: r2(aY(c.y)),
    width: r2(c.w * K),
    height: r2(c.h * K),
    preserveAspectRatio: "none",
  });
}
const hay = (nombre: string, variante: string) => !!PIEZAS_PINTADAS[nombre]?.variantes.includes(variante);
/** "torso:estudio-azul" → "estudio-azul" (el nombre de la variante en el taller). */
const variante = (id: string) => id.slice(id.indexOf(":") + 1);

/** Las articulaciones de cada brazo tal como se pintaron (el B es su propia pieza, casi el espejo del A). */
const BRAZOS = {
  A: { s: aP(ESQUELETO_PINTADO.hombroA), e: aP(ESQUELETO_PINTADO.codoA), w: aP(ESQUELETO_PINTADO.munecaA) },
  B: { s: aP(ESQUELETO_PINTADO.hombroB), e: aP(ESQUELETO_PINTADO.codoB), w: aP(ESQUELETO_PINTADO.munecaB) },
} as const;

// ---------------------------------------------------------------- las medidas

/**
 * El esqueleto del pintado: la cabeza grande y los brazos cortos del elenco, así que las anclas de los gestos son suyas
 * (la mano en la cadera, en el pecho, en el mentón o arriba) y quedan en el mismo lugar del cuerpo que en el de formas.
 */
export const MEDIDAS_PINTADAS: Medidas = {
  pies: [100, 304],
  cadera: [100, 178],
  cuello: [100, 114],
  hombro: BRAZOS.A.s,
  eje: 100,
  brazo: [distancia(BRAZOS.A.s, BRAZOS.A.e), distancia(BRAZOS.A.e, BRAZOS.A.w)],
  anclas: {
    lado: [R(BRAZOS.A.w[0] + 0.6), R(BRAZOS.A.w[1])],
    cadera: [70, 186],
    cintura: [82, 166],
    frente: [91, 172],
    pecho: [100, 170],
    corazon: [110, 154],
    cruzado: [114, 166],
    menton: [95, 128],
    cara: [82, 106],
    alto: [51.3, 99.9],
    arriba: [67.3, 75],
  },
  giro: 2.2,
  signo: [150, 26],
  mano: 1,
  libro: 1.1,
};

const rostroPintado = (m: boolean): Rostro => ({
  ojoA: [83.1, 75],
  ojoB: [115.9, 75],
  rx: 8.3,
  ry: 7.4,
  cejaA: [m ? 82.4 : 83.4, m ? 59.4 : 60.6],
  cejaB: [m ? 115.8 : 115.6, m ? 59.4 : 60.6],
  boca: m ? [99.2, 100.2] : [99.8, 99.2],
  bocaMin: 4.4,
  bocaMax: 10.2,
  bocaHondo: 5.6,
  pestanas: m,
});

/** Las vistas, con la misma proporción que las del de formas (las páginas no cambian de tamaño). */
const VISTAS: Figura["vistas"] = {
  cuerpo: [-10, -8, 220, 318],
  medio: [22, 0, 156, 204],
  busto: [30, 4, 140, 154],
  cara: [52, 21, 96, 96],
  torso: [46, 98, 108, 120],
  pecho: [72, 128, 56, 56],
  piernas: [45, 176, 110, 136],
  pies: [64, 246, 72, 72],
  cabeza: [46, 8, 108, 108],
};

// ---------------------------------------------------------------- la cara (encima de la cabeza pintada)

type ColoresCara = { iris: string; ceja: string; piel: string; mujer: boolean };

/** Cejas pintadas (lado A: la punta gruesa adentro, hacia +x; el arco alto en el tercio de afuera). */
const CEJA_EL = "M10.8 -1.2C6 -3.4 0 -4.8 -4 -4.4C-7.6 -4 -10.2 -1.9 -11.6 0.8C-9 -0.9 -6 -1.5 -3.2 -1.3C1.4 -0.9 6.6 0.9 10.2 3C11.8 2.4 12 0 10.8 -1.2Z";
const CEJA_ELLA = "M10.6 -0.7C6 -3.7 0 -5.5 -4.2 -5.1C-7.8 -4.7 -10.2 -2.7 -11.4 0C-9 -2.1 -6.2 -2.9 -3.6 -2.9C1 -2.7 6.2 -0.5 10 1.7C11.2 1.3 11.4 0 10.6 -0.7Z";
const PELOS_CEJA_EL = "M8.4 0.8C5 -1.2 1.4 -2.3 -2.2 -2.6M4.6 1C1.6 -0.6 -1.6 -1.6 -5.6 -1.7M9.6 -0.2C6.6 -1.8 3 -3 -0.6 -3.4";
const PELOS_CEJA_ELLA = "M8.2 0.4C4.8 -1.6 1.2 -3 -2.4 -3.6M4.2 0C1 -1.8 -2.4 -3 -6 -3";

/** La cara pintada: los ojos, la boca y las mejillas van bajo el pelo; las cejas, encima (como se dibujan en este
 *  estilo: se ven aunque el flequillo llegue a la frente). */
function caraPintada(f0: Marco, p: Pinceles, r: Rostro, c: ColoresCara): { cara: Nodo[]; cejas: Nodo[] } {
  const linea = "#1c110d";
  const blanco = p.paradas(
    "l",
    [
      [0, "#cfc4c8"],
      [0.38, "#f8f4f2"],
      [1, "#ffffff"],
    ],
    { x1: 0, y1: 0, x2: 0, y2: 1 },
  );
  const ir = r.rx * 0.7;
  const iris = p.paradas(
    "r",
    [
      [0, claro(c.iris, 0.55)],
      [0.42, claro(c.iris, 0.16)],
      [0.78, c.iris],
      [1, oscuro(c.iris, 0.58)],
    ],
    { cx: 0.5, cy: 0.74, r: 0.62 },
  );
  const pliegue = oscuro(c.piel, 0.3);
  const ojo = (k: string, [ex, ey]: P, izquierda: boolean): Nodo[] => {
    const recorte = p.recorte(el("path", vivo(f0, `${k}-reg`)));
    const afuera = izquierda ? -1 : 1;
    return [
      g(
        vivo(f0, `${k}-ab`),
        // (el pliegue del párpado, como en los pintados)
        el("path", {
          d: `M${R(ex - afuera * r.rx * 0.9)} ${R(ey - r.ry - 0.4)}Q${R(ex + afuera * 1.4)} ${R(ey - r.ry - 4.6)} ${R(ex + afuera * r.rx * 1.02)} ${R(ey - r.ry + 0.2)}`,
          fill: "none",
          stroke: pliegue,
          "stroke-width": 0.9,
          "stroke-linecap": "round",
          opacity: 0.55,
        }),
        g(
          { "clip-path": recorte },
          el("ellipse", {
            cx: ex,
            cy: ey,
            rx: r.rx * 1.4,
            ry: r.ry * 1.5,
            fill: blanco,
          }),
          g(
            vivo(f0, `${k}-iris`),
            el("circle", {
              cx: ex,
              cy: R(ey - 0.2),
              r: R(ir),
              fill: iris,
              stroke: oscuro(c.iris, 0.62),
              "stroke-width": 0.8,
            }),
            el("circle", { cx: ex, cy: ey, r: R(ir * 0.5), fill: "#120705" }),
            el("ellipse", {
              cx: R(ex + ir * 0.36),
              cy: R(ey - ir * 0.4),
              rx: R(ir * 0.31),
              ry: R(ir * 0.28),
              fill: "#ffffff",
            }),
            el("circle", {
              cx: R(ex - ir * 0.4),
              cy: R(ey + ir * 0.38),
              r: R(ir * 0.13),
              fill: "#ffffff",
              opacity: 0.85,
            }),
          ),
          // (la sombra del párpado de arriba sobre el blanco)
          el("path", {
            ...vivo(f0, `${k}-tapa`),
            fill: "none",
            stroke: "#4a2c28",
            "stroke-opacity": 0.3,
            "stroke-width": 5,
            transform: "translate(0 2)",
          }),
        ),
        el("path", {
          ...vivo(f0, `${k}-baj`),
          fill: "none",
          stroke: linea,
          "stroke-width": 0.9,
          "stroke-linecap": "round",
        }),
        c.mujer
          ? el("path", {
              ...vivo(f0, `${k}-pest`),
              fill: "none",
              stroke: linea,
              "stroke-width": 1.05,
              "stroke-linecap": "round",
            })
          : null,
        el("path", {
          ...vivo(f0, `${k}-tapa`),
          fill: "none",
          stroke: linea,
          "stroke-width": c.mujer ? 3.3 : 2.9,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        }),
      ),
      el("path", {
        ...vivo(f0, `${k}-fe`),
        d: `M${R(ex - r.rx * 0.88)} ${R(ey + 2.2)}Q${ex} ${R(ey - r.ry * 0.85)} ${R(ex + r.rx * 0.88)} ${R(ey + 2.2)}`,
        fill: "none",
        stroke: linea,
        "stroke-width": 2.9,
        "stroke-linecap": "round",
      }),
    ];
  };
  const recBoca = p.recorte(el("path", vivo(f0, "boca-c")));
  const rubor = p.paradas(
    "r",
    [
      [0, "#ff8a7a", 0.85],
      [1, "#ff8a7a", 0],
    ],
    { cx: 0.5, cy: 0.5, r: 0.5 },
  );
  const cejaG = p.lineal(claro(c.ceja, 0.18), oscuro(c.ceja, 0.22), 0.5, 0, 0.5, 1);
  const ceja = c.mujer ? CEJA_ELLA : CEJA_EL;
  const pelosCeja = c.mujer ? PELOS_CEJA_ELLA : PELOS_CEJA_EL;
  const labios = c.mujer ? mezcla(c.piel, "#d9616a", 0.55) : mezcla(c.piel, "#b65a4c", 0.32);
  const [ax, ay] = r.ojoA;
  const [bx, by] = r.ojoB;
  const unaCeja = (k: "cejaA" | "cejaB") =>
    g(
      vivo(f0, k),
      el("path", { d: ceja, fill: cejaG, stroke: oscuro(c.ceja, 0.35), "stroke-width": 0.5, "stroke-linejoin": "round" }),
      el("path", { d: pelosCeja, fill: "none", stroke: claro(c.ceja, 0.3), "stroke-width": 0.5, "stroke-linecap": "round", opacity: 0.55 }),
    );
  const cara = [
    g(
      vivo(f0, "rubor"),
      el("ellipse", { cx: R(ax - 3), cy: R(ay + r.ry + 5), rx: R(r.rx * 1.05), ry: R(r.ry * 0.55), fill: rubor }),
      el("ellipse", { cx: R(bx + 3), cy: R(by + r.ry + 5), rx: R(r.rx * 1.05), ry: R(r.ry * 0.55), fill: rubor }),
    ),
    ...ojo("ojoA", r.ojoA, true),
    ...ojo("ojoB", r.ojoB, false),
    // la boca: los labios (un trazo ancho del color de la boca) bajo el interior, los dientes y la línea
    el("path", {
      ...vivo(f0, "boca-l"),
      fill: "none",
      stroke: labios,
      "stroke-width": c.mujer ? 3.8 : 2.6,
      "stroke-opacity": c.mujer ? 0.95 : 0.6,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }),
    el("path", { ...vivo(f0, "boca"), fill: "#5a1c19" }),
    g(
      { "clip-path": recBoca },
      el("rect", {
        ...vivo(f0, "dientes"),
        x: -r.bocaMax,
        y: -2.4,
        width: r.bocaMax * 2,
        height: 5.4,
        rx: 1.6,
        fill: "#fffdf7",
      }),
      el("ellipse", {
        ...vivo(f0, "lengua"),
        cx: 0,
        cy: -1.2,
        rx: r.bocaMax * 0.62,
        ry: 3.8,
        fill: "#e5726b",
      }),
    ),
    el("path", {
      ...vivo(f0, "boca-l"),
      fill: "none",
      stroke: c.mujer ? "#7c3431" : "#5a271f",
      "stroke-width": c.mujer ? 1.3 : 1.5,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }),
  ];
  return { cara, cejas: [unaCeja("cejaA"), unaCeja("cejaB")] };
}

/** Las pestañas de ella siguen al párpado: se calculan cada cuadro sobre la misma curva que el párpado (rig.ts, ojo). */
function pestanas(f: Marco, k: string, [ex, ey]: P, r: Rostro, abre: number, izquierda: boolean) {
  const rx = r.rx * (1 + 0.08 * Math.max(0, abre - 1));
  const tope = -r.ry * Math.min(abre, 1.3) + 2.6 * (1 - Math.min(1, abre));
  const kt = tope / 0.75;
  const p0: P = [ex - rx, ey];
  const p1: P = [ex - rx, ey + kt];
  const p2: P = [ex + rx, ey + kt];
  const p3: P = [ex + rx + 0.8, ey + 0.4];
  const en = (t: number, i: 0 | 1) => {
    const u = 1 - t;
    return u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i];
  };
  const tan = (t: number, i: 0 | 1) => {
    const u = 1 - t;
    return 3 * u * u * (p1[i] - p0[i]) + 6 * u * t * (p2[i] - p1[i]) + 3 * t * t * (p3[i] - p2[i]);
  };
  const afuera = izquierda ? -1 : 1;
  let d = "";
  for (const [t0, largo] of [
    [0.05, 3.6],
    [0.13, 3.3],
    [0.22, 2.9],
    [0.32, 2.4],
    [0.43, 1.9],
  ] as const) {
    const t = izquierda ? t0 : 1 - t0;
    const x = en(t, 0);
    const y = en(t, 1);
    let nx = tan(t, 1);
    let ny = -tan(t, 0);
    const n = Math.hypot(nx, ny) || 1;
    nx /= n;
    ny /= n;
    // (hacia afuera del ojo: arriba si está abierto, abajo si está cerrado)
    if (nx * (x - ex) + ny * (y - ey - 0.6) < 0) {
      nx = -nx;
      ny = -ny;
    }
    const cx = x + nx * largo * 0.6;
    const cy = y + ny * largo * 0.6;
    const fx = x + nx * largo + afuera * largo * 0.55;
    const fy = y + ny * largo * 0.85;
    d += `M${R(x)} ${R(y)}Q${R(cx)} ${R(cy)} ${R(fx)} ${R(fy)}`;
  }
  f[`${k}-pest`] = { d };
}

// ---------------------------------------------------------------- las manos

/** Las fijas no siguen del todo al antebrazo: de qué lado entra el antebrazo en su dibujo (lado A, en grados). */
const FIJA: Partial<Record<Mano, number>> = { saluda: 180, pulgar: -90, junta: 180 };
/** Cuánto entra la mano bajo el puño de la manga (en unidades). */
const BAJO_PUNO = 2.2;

function manoPintada(f0: Marco, k: "A" | "B", ip: number, objeto?: { detras?: Nodo[]; delante?: Nodo[] }): Hijo[] {
  const formas = MANOS_TODAS.map((forma) => {
    const d = MANOS_PINTADAS[forma];
    if (!d) return null;
    let x = -d.wx * K;
    let y = -d.wy * K;
    if (forma === "saluda" || forma === "junta") y += BAJO_PUNO;
    else if (forma === "pulgar") x -= BAJO_PUNO;
    else y -= BAJO_PUNO;
    // (las de la oración van cada una de su lado, palma con palma)
    if (forma === "junta") x = -d.w * K + 0.5;
    return g(
      vivo(f0, `mano${k}-${forma}`),
      el("image", {
        href: `${RUTA}mano-${forma}--piel${ip}.webp`,
        x: r2(x),
        y: r2(y),
        width: r2(d.w * K),
        height: r2(d.h * K),
        preserveAspectRatio: "none",
      }),
    );
  });
  // (lo que lleva en la mano: el dibujo de siempre, un poco más grande para la mano pintada)
  const fija = (n?: Nodo[]) =>
    n?.length ? g(vivo(f0, `mano${k}-fija`), g(vivo(f0, "objeto"), g({ transform: "translate(0 4.5) scale(1.28)" }, n))) : null;
  return [fija(objeto?.detras), g(vivo(f0, `mano${k}`), formas), fija(objeto?.delante)];
}

// ---------------------------------------------------------------- la figura

const num = (v: string | number | undefined) => (typeof v === "number" ? v : Number(v ?? 0));

/** El alumno pintado, o null si lleva algo que todavía no está pintado (entonces se ve con el de formas). */
export function figuraAlumnoPintada(a: Aspecto): Figura | null {
  const m = a.base === "m";
  const ip = Number.isInteger(a.piel) && a.piel >= 0 && a.piel < PIELES_3D.length ? a.piel : 3;
  const ic = Number.isInteger(a.colorPelo) && a.colorPelo >= 0 && a.colorPelo < COLORES_PELO_3D.length ? a.colorPelo : 2;
  const camisa = variante(a.torso ?? "torso:estudio");
  const pant = variante(a.piernas ?? "piernas:estudio");
  const botas = variante(a.pies ?? "pies:botas");
  const peinado = a.pelo === "largo" ? "pelo-largo" : `pelo-${a.pelo}`;
  if (!hay("torso-tela", camisa) || !hay("pantalon", pant) || !hay("botas", botas)) return null;
  if (!hay(peinado, `c${ic}`)) return null;
  if ((a.cabeza ?? "cabeza:nada") !== "cabeza:nada" || (a.hombros ?? "hombros:nada") !== "hombros:nada") return null;
  const piel = PIELES_3D[ip];
  const pelo = COLORES_PELO_3D[ic].color;
  const iris = COLORES_OJOS_3D[a.ojos]?.color ?? "#6b4220";
  const r = rostroPintado(m);
  const ceja = mezcla(pelo, "#1f130c", ic >= 5 && ic !== 7 ? 0.3 : 0.45);
  const barba = !m && a.barba;

  const dibujar = (f0: Marco, p: Pinceles, fondo: "nada" | "claro" | "oscuro"): Hijo[] => {
    // los botones y medallas (hasta tres), del lado del corazón, un poco más chicos para la camisa pintada
    const lugares: [number, number][] = [
      [110.6, 145],
      [117.4, 155.4],
      [106.2, 158.6],
    ];
    const prendidos: Nodo[] = [];
    (a.pecho ?? []).slice(0, 3).forEach((id, i) => {
      const [x, y] = lugares[i];
      const n = prendedor(p, id, x, y);
      if (n) prendidos.push(g({ transform: `translate(${x} ${y}) scale(0.78) translate(${-x} ${-y})` }, n));
    });
    const objeto = objetoEnMano(f0, p, a.mano);
    // (el brazo de arriba sale de detrás del hombro de la camisa: así el hombro queda limpio en cualquier gesto; el
    // antebrazo y la mano van delante de todo, con la mano bajo el puño de la manga)
    const arriba = (k: "A" | "B") => g(vivo(f0, `pbr${k}-arr`), pieza(`brazo-${k.toLowerCase()}-arr`, camisa));
    const abajo = (k: "A" | "B") => [
      ...manoPintada(f0, k, ip, k === "A" ? objeto : undefined),
      g(vivo(f0, `pbr${k}-ant`), pieza(`brazo-${k.toLowerCase()}-ant`, camisa)),
    ];
    const rasgos = caraPintada(f0, p, r, { iris, ceja, piel, mujer: m });
    const cabeza = g(
      vivo(f0, "cabeza"),
      // (el recogido se pintó sobre un cráneo más bajo: con él va la cabeza recortada hasta el pelo, y el moño queda arriba)
      pieza(peinado === "pelo-monos" && hay("cabeza-m-recogido", `piel${ip}`) ? "cabeza-m-recogido" : m ? "cabeza-m" : "cabeza-h", `piel${ip}`),
      barba ? pieza("barba", `c${ic}`) : null,
      g(vivo(f0, "cara"), rasgos.cara),
      g(vivo(f0, "peloFrente"), pieza(peinado, `c${ic}`)),
      g(vivo(f0, "cara"), rasgos.cejas),
      signos(f0),
    );
    return [
      fondo === "nada" ? null : fondoSuave(p, fondo === "oscuro", [100, 150], 150),
      piso(f0, p, [100, 304], 48),
      g(
        vivo(f0, "raiz"),
        aura(a.aura, f0, p),
        a.pelo === "largo" ? g(vivo(f0, "peloAtras"), pieza("pelo-largo-atras", `c${ic}`)) : null,
        pieza("botas", botas),
        pieza("pantalon", pant),
        arriba("B"),
        arriba("A"),
        g(vivo(f0, "torso"), pieza("torso-tela", camisa), pieza("torso-piel", `piel${ip}`), prendidos),
        cabeza,
        abajo("B"),
        abajo("A"),
        libroAbierto(f0, p),
      ),
      confeti(f0),
    ];
  };

  const auraVive = extrasAura(a.aura);
  return {
    m: MEDIDAS_PINTADAS,
    r,
    vistas: VISTAS,
    pintada: true,
    dibujar,
    extras: (t: number, c: Canales, f: Marco) => {
      auraVive(t, f);
      const s = 1 + 0.08 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 15.3);
      f["obj-llama"] = {
        transform: `scale(${Math.round((2 - s) * 1000) / 1000} ${Math.round(s * 1000) / 1000})`,
      };
      // los brazos pintados: cada pieza gira en su articulación (de las líneas que ya calculó el esqueleto)
      for (const k of ["A", "B"] as const) {
        const h = f[`br${k}-h`];
        const an = f[`br${k}-a`];
        if (!h || !an) continue;
        const s0: P = [num(h.x1), num(h.y1)];
        const e0: P = [num(h.x2), num(h.y2)];
        const w0: P = [num(an.x2), num(an.y2)];
        const pz = BRAZOS[k];
        f[`pbr${k}-arr`] = {
          transform: `translate(${R(s0[0])} ${R(s0[1])}) rotate(${R(angulo(s0, e0) - angulo(pz.s, pz.e))}) translate(${R(-pz.s[0])} ${R(-pz.s[1])})`,
        };
        f[`pbr${k}-ant`] = {
          transform: `translate(${R(e0[0])} ${R(e0[1])}) rotate(${R(angulo(e0, w0) - angulo(pz.e, pz.w))}) translate(${R(-pz.e[0])} ${R(-pz.e[1])})`,
        };
        // la mano: las que cuelgan siguen al antebrazo; las fijas lo siguen solo un poco (así el puño las tapa)
        const forma = k === "A" ? c.manoA : c.manoB;
        const giroExtra = k === "A" ? c.arot : -c.brot;
        const sigue = grados(Math.atan2(-(w0[0] - e0[0]), w0[1] - e0[1]));
        const natural = FIJA[forma];
        let giro = sigue + giroExtra;
        if (natural !== undefined) {
          // (las de la oración, derechas y palma con palma: nunca se cruzan)
          const n0 = k === "A" ? natural : -natural;
          const dif = ((((sigue - n0) % 360) + 540) % 360) - 180;
          giro = c.inclina + (forma === "junta" ? 0 : clamp(dif * 0.5, -24, 24)) + giroExtra;
        }
        f[`mano${k}`] = {
          transform: `translate(${R(w0[0])} ${R(w0[1])}) rotate(${R(giro)})${k === "B" ? " scale(-1 1)" : ""}`,
        };
      }
      // las pestañas de ella siguen al párpado
      if (r.pestanas) {
        const abre = clamp(c.abre * (1 - c.cierre), 0, 1.3);
        pestanas(f, "ojoA", r.ojoA, r, abre, true);
        pestanas(f, "ojoB", r.ojoB, r, abre * (1 - clamp(c.guino, 0, 1)), false);
      }
    },
  };
}

