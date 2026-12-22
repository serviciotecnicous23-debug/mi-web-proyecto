// El personaje de estudio de cada alumno, en 2D (docs/academia-personajes-vivos.md). Se dibuja con su `Aspecto` de
// siempre (shared/academia-personaje.ts): hombre o mujer, piel, peinado y color, ojos, barba y cada prenda que ganó
// tiene aquí su equivalente. Nadie crea su personaje otra vez.
// - Unas 4 cabezas de alto: la cara grande se lee en el teléfono.
// - Luz de arriba a la izquierda: cada pieza lleva su degradado, su sombra y su contorno del mismo color, más oscuro.
// - Nada que parezca una cruz: el libro y el escudo llevan una llama, los rollos no llevan cinta cruzada, el arpa es
//   una lira y los rayos del resplandor van en número impar. Sin aretes ni joyas, como el vestuario de siempre.
import { COLORES_OJOS_3D, COLORES_PELO_3D, PIELES_3D, type Aspecto } from "@shared/academia-personaje";
import type { Figura, Marco, Medidas, Rostro } from "./rig";
import { brazo, cara, confeti, estrella, fondoSuave, libroAbierto, mano, piso, signos, vivo, type Objeto } from "./partes";
import { borde, claro, el, g, mezcla, oscuro, type Hijo, type Nodo, type Pinceles } from "./svg";

const X = (x: number) => 200 - x;

// ---------------------------------------------------------------- las medidas

/** La cabeza se dibuja un poco más chica que su trazo, desde el cuello (así se ve menos infantil). */
const TAM_CABEZA = 0.92;
export const ESCALA_CABEZA = `translate(100 106) scale(${TAM_CABEZA}) translate(-100 -106)`;

/** Las medidas de cada base: ellos con los hombros un poco más anchos. */
export function medidasAlumno(mujer: boolean): Medidas {
  const x = mujer ? 0 : -3;
  return {
    pies: [100, 304],
    cadera: [100, 194],
    cuello: [100, 106],
    hombro: [70 + x, 124],
    eje: 100,
    brazo: [33, 31],
    anclas: {
      lado: [62 + x, 186],
      cadera: [70 + x, 180],
      cintura: [77, 164],
      frente: [92, 170],
      pecho: [100, 152],
      corazon: [112, 146],
      cruzado: [118, 160],
      menton: [97, 104],
      cara: [81, 94],
      alto: [40 + x, 76],
      arriba: [58 + x, 42],
    },
    giro: 4.5,
    signo: [146, 30],
    mano: 1.1,
    libro: 1,
  };
}
export const MEDIDAS_ALUMNO = medidasAlumno(false);

const rostro = (m: boolean): Rostro => ({
  ojoA: [86, 70],
  ojoB: [114, 70],
  rx: 8.6,
  ry: 9.8,
  cejaA: [86, m ? 55 : 54],
  cejaB: [114, m ? 55 : 54],
  boca: [100, 91],
  bocaMin: 3.8,
  bocaMax: 10.5,
  bocaHondo: 6.2,
  pestanas: m,
});

const VISTAS: Figura["vistas"] = {
  cuerpo: [-10, -8, 220, 318],
  medio: [22, 0, 156, 204],
  busto: [30, 2, 140, 154],
  cara: [52, 18, 96, 96],
  torso: [46, 98, 108, 120],
  pecho: [72, 118, 56, 56],
  piernas: [45, 176, 110, 136],
  pies: [64, 246, 72, 72],
  cabeza: [46, 0, 108, 108],
};

// ---------------------------------------------------------------- las equivalencias de cada prenda

type Torso = {
  tipo: "camisa" | "chaleco" | "polo";
  color: string;
  camisa?: string;
  adorno?: "oro" | "lino" | "ministerio" | "radio";
};
const TORSOS: Record<string, Torso> = {
  "torso:estudio": { tipo: "camisa", color: "#ece0c4" },
  "torso:estudio-oliva": { tipo: "camisa", color: "#8c8a55" },
  "torso:estudio-azul": { tipo: "camisa", color: "#6c8fc0" },
  "torso:camino": { tipo: "chaleco", color: "#4f6b3a", camisa: "#efe4cc" },
  "torso:camino-arena": {
    tipo: "chaleco",
    color: "#c2a477",
    camisa: "#efe4cc",
  },
  "torso:camino-jacinto": {
    tipo: "chaleco",
    color: "#2f58a8",
    camisa: "#efe4cc",
  },
  "torso:camino-grana": {
    tipo: "chaleco",
    color: "#a3263a",
    camisa: "#efe4cc",
  },
  "torso:camino-purpura": {
    tipo: "chaleco",
    color: "#6b3d8f",
    camisa: "#efe4cc",
  },
  "torso:uniforme": { tipo: "polo", color: "#1f1d24", adorno: "ministerio" },
  "torso:uniforme-radio": { tipo: "polo", color: "#172440", adorno: "radio" },
  "torso:lino-fino": { tipo: "camisa", color: "#f7f2e6", adorno: "lino" },
  "torso:camino-honor": {
    tipo: "chaleco",
    color: "#d6a23a",
    camisa: "#f7f2e6",
    adorno: "oro",
  },
};
const PIERNAS: Record<string, string> = {
  "piernas:estudio": "#6b4a32",
  "piernas:estudio-oscuro": "#3b2d24",
  "piernas:camino": "#4d5c36",
  "piernas:camino-arena": "#b39867",
  "piernas:camino-jacinto": "#33508f",
  "piernas:camino-grana": "#8b2233",
};
const PIES: Record<string, string> = {
  "pies:botas": "#5c3d28",
  "pies:botas-oscuras": "#2e231d",
  "pies:camino": "#6a5638",
  "pies:camino-arena": "#9c8357",
};
const CAPUCHAS: Record<string, string> = {
  "cabeza:capucha": "#4f6b3a",
  "cabeza:capucha-arena": "#c2a477",
};
const ESTOLAS: Record<string, [string, string]> = {
  "hombros:estola": ["#5b2c83", "#e0b44a"],
  "hombros:estola-honor": ["#d9a93a", "#7a4f12"],
};

type Prendedor =
  | { tipo: "boton"; fondo: string; tinta: string; icono: string }
  | {
      tipo: "medalla";
      metal: "oro" | "plata" | "bronce";
      cinta: [string, string];
      icono: string;
    };
const B = (fondo: string, icono: string, tinta = "#fff4dc"): Prendedor => ({
  tipo: "boton",
  fondo,
  tinta,
  icono,
});
const MD = (metal: "oro" | "plata" | "bronce", cinta: [string, string], icono: string): Prendedor => ({ tipo: "medalla", metal, cinta, icono });
/** Los mismos colores e íconos de los botones y medallas del 3D (personaje3d/accesorios.ts). */
const PECHO: Record<string, Prendedor> = {
  "pecho:boton-llama": B("#b9321c", "llama"),
  "pecho:boton-libro": B("#2f5fb8", "libro"),
  "pecho:boton-diana": B("#2e7d4f", "diana"),
  "pecho:boton-radio": B("#1d1b1f", "radio", "#ff8a1f"),
  "pecho:boton-estrella": B("#c9971c", "estrella"),
  "pecho:boton-voz": B("#7b3fa0", "voz"),
  "pecho:boton-brujula": B("#0f766e", "brujula"),
  "pecho:boton-arbol": B("#5b7f2a", "arbol"),
  "pecho:boton-reloj": B("#8a4b2a", "reloj"),
  "pecho:medalla-n1": MD("bronce", ["#2f5fb8", "#f4efe2"], "1"),
  "pecho:medalla-n2": MD("plata", ["#2e7d4f", "#f4efe2"], "2"),
  "pecho:medalla-n3": MD("oro", ["#5b2a6e", "#f4efe2"], "3"),
  "pecho:medalla-n4": MD("oro", ["#9b1c2c", "#e0b44a"], "4"),
  "pecho:medalla-n5": MD("oro", ["#5b2a6e", "#e0b44a"], "5"),
  "pecho:medalla-mision": MD("plata", ["#9b1c2c", "#f4efe2"], "bandera"),
  "pecho:medalla-dominio": MD("oro", ["#1f5a3a", "#e0b44a"], "monte"),
  "pecho:medalla-oro": MD("oro", ["#e0b44a", "#f4efe2"], "laurel"),
  "pecho:medalla-materias": MD("oro", ["#2f5fb8", "#e0b44a"], "libros"),
  "pecho:medalla-maestria": MD("oro", ["#5b2a6e", "#2f5fb8"], "gema"),
  "pecho:medalla-camino": MD("plata", ["#2e7d4f", "#e9dcc0"], "senda"),
  "pecho:medalla-botones": MD("oro", ["#c9971c", "#2f5fb8"], "botones"),
  "pecho:medalla-vencedor": MD("oro", ["#7a1020", "#f0c75e"], "corona"),
};

const CABEZA = ["cabeza:nada", "cabeza:cinta", "cabeza:capucha", "cabeza:capucha-arena", "cabeza:olivo", "cabeza:diadema", "cabeza:birrete"];
const HOMBROS = ["hombros:nada", "hombros:hombrera", "hombros:estola", "hombros:estola-honor"];
const MANO = [
  "mano:nada",
  "mano:rollo",
  "mano:libro",
  "mano:pluma",
  "mano:lampara",
  "mano:cayado",
  "mano:cantaro",
  "mano:shofar",
  "mano:arpa",
  "mano:antorcha",
  "mano:gran-rollo",
  "mano:escudo",
];
const AURA = ["aura:nada", "aura:brasas", "aura:azul", "aura:resplandor", "aura:viento", "aura:gloria", "aura:fuego"];

/** Todas las prendas que el 2D sabe dibujar (la prueba revisa que estén todas las del catálogo). */
export const PRENDAS_2D: ReadonlySet<string> = new Set([
  ...Object.keys(TORSOS),
  ...Object.keys(PIERNAS),
  ...Object.keys(PIES),
  ...CABEZA,
  ...HOMBROS,
  ...MANO,
  ...AURA,
  ...Object.keys(PECHO),
]);

// ---------------------------------------------------------------- piezas pequeñas

const METALES: Record<"oro" | "plata" | "bronce", [string, string]> = {
  oro: ["#fbe08a", "#b8860b"],
  plata: ["#f4f6f9", "#8d96a1"],
  bronce: ["#f3bd86", "#94562a"],
};

function icono(nombre: string, tinta: string): Nodo {
  const t = { fill: tinta };
  const s = {
    fill: "none",
    stroke: tinta,
    "stroke-width": 0.9,
    "stroke-linecap": "round" as const,
    "stroke-linejoin": "round" as const,
  };
  switch (nombre) {
    case "llama":
      return el("path", {
        d: "M0 3.4C-2.6 3.4 -3.4 1.2 -2.8 -0.6C-2.2 -2.4 -0.6 -2.6 -0.4 -4.4C1 -3 2.8 -1.4 2.8 0.8C2.8 2.4 1.6 3.4 0 3.4Z",
        ...t,
      });
    case "libro":
      return el("path", {
        d: "M-3.4 -2.4L0 -1.6L3.4 -2.4V2.4L0 3.2L-3.4 2.4ZM0 -1.6V3.2",
        ...s,
        fill: tinta,
        "fill-opacity": 0.35,
      });
    case "diana":
      return g({}, el("circle", { cx: 0, cy: 0, r: 3.1, ...s }), el("circle", { cx: 0, cy: 0, r: 1.6, ...s }), el("circle", { cx: 0, cy: 0, r: 0.6, ...t }));
    case "radio":
      return g(
        {},
        el("path", {
          d: "M-3 1.2A3.4 3.4 0 0 1 3 1.2M-1.6 0.4A1.8 1.8 0 0 1 1.6 0.4",
          ...s,
        }),
        el("circle", { cx: 0, cy: 2, r: 0.9, ...t }),
      );
    case "estrella":
      return el("path", { d: estrella(0, 0.2, 3.5), ...t });
    case "voz":
      return g({}, el("path", { d: "M-3 -1.2H-1.4L1 -3V3L-1.4 1.2H-3Z", ...t }), el("path", { d: "M2.2 -1.6Q3.6 0 2.2 1.6", ...s }));
    case "brujula":
      return el("path", { d: "M0 -3.6L1.4 0L0 3.6L-1.4 0Z", ...t });
    case "arbol":
      return g({}, el("circle", { cx: 0, cy: -0.8, r: 2.6, ...t }), el("rect", { x: -0.6, y: 1.4, width: 1.2, height: 2.2, ...t }));
    case "reloj":
      return g({}, el("circle", { cx: 0, cy: 0, r: 3.1, ...s }), el("path", { d: "M0 0V-2M0 0H1.6", ...s }));
    case "bandera":
      return el("path", {
        d: "M-2.4 3.6V-3.6M-2.4 -3.4H3L1.8 -1.8L3 -0.2H-2.4",
        ...s,
      });
    case "monte":
      return el("path", {
        d: "M-3.6 2.8L-0.8 -2.4L0.8 0L1.8 -1.2L3.6 2.8Z",
        ...t,
      });
    case "laurel":
      return el("path", {
        d: "M-1 3C-3.6 1.6 -3.8 -1.6 -2 -3.4M1 3C3.6 1.6 3.8 -1.6 2 -3.4",
        ...s,
      });
    case "libros":
      return g(
        {},
        el("rect", {
          x: -3.2,
          y: -2.8,
          width: 6.4,
          height: 2.4,
          rx: 0.4,
          ...t,
        }),
        el("rect", { x: -2.6, y: 0.4, width: 5.6, height: 2.4, rx: 0.4, ...t }),
      );
    case "gema":
      return el("path", { d: "M-3 -1L-1.4 -3H1.4L3 -1L0 3.2Z", ...t });
    case "senda":
      return g({}, el("circle", { cx: -2.2, cy: 2.4, r: 0.8, ...t }), el("circle", { cx: 0, cy: 0, r: 0.8, ...t }), el("circle", { cx: 2.2, cy: -2.4, r: 0.8, ...t }));
    case "botones":
      return g({}, el("circle", { cx: -2.2, cy: 0, r: 1.1, ...t }), el("circle", { cx: 0.4, cy: -1.6, r: 1.1, ...t }), el("circle", { cx: 1.8, cy: 1.4, r: 1.1, ...t }));
    case "corona":
      return el("path", {
        d: "M-3.4 2.4V-1.6L-1.6 0L0 -2.8L1.6 0L3.4 -1.6V2.4Z",
        ...t,
      });
    default:
      return el(
        "text",
        {
          x: 0,
          y: 2.2,
          "text-anchor": "middle",
          "font-size": 6.2,
          "font-weight": 800,
          "font-family": "system-ui, sans-serif",
          fill: tinta,
        },
        nombre,
      );
  }
}

export function prendedor(p: Pinceles, id: string, x: number, y: number): Nodo | null {
  const d = PECHO[id];
  if (!d) return null;
  if (d.tipo === "boton") {
    return g(
      { transform: `translate(${x} ${y})` },
      el("circle", {
        cx: 0,
        cy: 0,
        r: 5.6,
        fill: p.radial(claro(d.fondo, 0.25), oscuro(d.fondo, 0.15)),
        stroke: borde(d.fondo),
        "stroke-width": 1.1,
      }),
      el("circle", {
        cx: 0,
        cy: 0,
        r: 4.4,
        fill: "none",
        stroke: claro(d.fondo, 0.4),
        "stroke-width": 0.6,
        opacity: 0.8,
      }),
      g({ transform: "scale(0.95)" }, icono(d.icono, d.tinta)),
    );
  }
  const [m1, m2] = METALES[d.metal];
  return g(
    { transform: `translate(${x} ${y})` },
    el("path", {
      d: "M-4.4 -14L-1 -5.6H0V-14Z",
      fill: d.cinta[0],
      stroke: borde(d.cinta[0]),
      "stroke-width": 0.6,
    }),
    el("path", {
      d: "M4.4 -14L1 -5.6H0V-14Z",
      fill: d.cinta[1],
      stroke: borde(d.cinta[1]),
      "stroke-width": 0.6,
    }),
    el("circle", {
      cx: 0,
      cy: 0,
      r: 5.6,
      fill: p.radial(m1, m2),
      stroke: oscuro(m2, 0.35),
      "stroke-width": 1,
    }),
    g({ transform: "scale(0.9)" }, icono(d.icono, oscuro(m2, 0.45))),
  );
}

/** Una llama pequeña, con la base en (0, 0), hacia arriba. */
const LLAMITA = "M0 0C-5.4 0 -7.4 -4.4 -6.2 -8.6C-5 -12.6 -1.8 -13.4 -0.8 -18.6C2.6 -15 6.6 -11.4 6.6 -6.4C6.6 -2.4 4.4 0 0 0Z";
const LLAMITA_DENTRO = "M0 0C-2.8 0 -3.8 -2.2 -3.2 -4.4C-2.6 -6.4 -0.8 -7 -0.4 -9.6C1.4 -7.6 3.4 -5.8 3.4 -3.2C3.4 -1.2 2.2 0 0 0Z";

function llamaViva(f0: Marco, p: Pinceles, x: number, y: number, escala: number): Nodo {
  return g(
    { transform: `translate(${x} ${y}) scale(${escala})` },
    g(
      vivo(f0, "obj-llama"),
      el("path", {
        d: LLAMITA,
        fill: p.paradas(
          "l",
          [
            [0, "#ffe27a"],
            [0.55, "#ff9a1f"],
            [1, "#e5461b"],
          ],
          { x1: 0.5, y1: 1, x2: 0.5, y2: 0 },
        ),
        stroke: "#b8350f",
        "stroke-width": 0.9,
      }),
      el("path", { d: LLAMITA_DENTRO, fill: "#fff3b0" }),
    ),
  );
}

/** Lo que lleva en la mano A, derecho, con la muñeca en (0, 0). */
export function objetoEnMano(f0: Marco, p: Pinceles, id: string): Objeto | undefined {
  const pergamino = p.lineal("#f6e7bf", "#d9bd85", 0, 0, 1, 0);
  const madera = "#7a5230";
  const barro = p.lineal("#d27a45", "#8f4521", 0.2, 0, 0.8, 1);
  switch (id) {
    case "mano:rollo":
      return {
        detras: [
          el("rect", {
            x: -4.4,
            y: -8,
            width: 8.8,
            height: 30,
            rx: 2.2,
            fill: pergamino,
            stroke: "#9c7a44",
            "stroke-width": 1,
          }),
          el("ellipse", {
            cx: 0,
            cy: -8,
            rx: 5.8,
            ry: 2.4,
            fill: madera,
            stroke: borde(madera),
            "stroke-width": 0.8,
          }),
          el("ellipse", {
            cx: 0,
            cy: 22,
            rx: 5.8,
            ry: 2.4,
            fill: madera,
            stroke: borde(madera),
            "stroke-width": 0.8,
          }),
          el("circle", { cx: 0, cy: 16, r: 1.9, fill: "#b3261e" }),
        ],
      };
    case "mano:libro":
      return {
        detras: [
          el("rect", {
            x: -10,
            y: 2,
            width: 20,
            height: 26,
            rx: 1.8,
            fill: p.lineal("#8a5432", "#5e3520"),
            stroke: "#3d2414",
            "stroke-width": 1,
          }),
          el("rect", {
            x: 7.6,
            y: 3.6,
            width: 2.6,
            height: 22.8,
            fill: "#f1e6cc",
          }),
          el("rect", { x: -10, y: 2, width: 3.4, height: 26, fill: "#4e2b19" }),
          g({ transform: "translate(1.4 19.6) scale(0.42)" }, el("path", { d: LLAMITA, fill: "#e8b24a" })),
        ],
      };
    case "mano:pluma":
      return {
        detras: [
          el("rect", {
            x: -8.4,
            y: 4,
            width: 16.8,
            height: 21,
            rx: 2.2,
            fill: "#8a5a32",
            stroke: "#4e2f18",
            "stroke-width": 1,
          }),
          el("rect", {
            x: -6.4,
            y: 6,
            width: 12.8,
            height: 17,
            rx: 1.2,
            fill: "#3f2f24",
          }),
          el("path", {
            d: "M-4 10H3M-4 13.4H4M-4 16.8H2",
            stroke: "#a58c6b",
            "stroke-width": 0.8,
            "stroke-linecap": "round",
          }),
          el("line", {
            x1: 10,
            y1: -6,
            x2: 4,
            y2: 26,
            stroke: "#c9a36a",
            "stroke-width": 1.7,
            "stroke-linecap": "round",
          }),
        ],
      };
    case "mano:lampara":
      return {
        detras: [
          el("path", {
            d: "M0 0C4 2 5 7 3 10",
            fill: "none",
            stroke: "#8f4521",
            "stroke-width": 1.8,
            "stroke-linecap": "round",
          }),
          el("path", {
            d: "M-12 12C-8 9 6 8.6 10 12C12 15 9 19.4 0 19.6C-7 19.6 -10.4 17.2 -12.6 13.4Z",
            fill: barro,
            stroke: "#6b3014",
            "stroke-width": 1,
          }),
          llamaViva(f0, p, -12, 11.4, 0.55),
        ],
      };
    case "mano:cayado":
      return {
        detras: [
          el("path", {
            d: "M0 112V-116C0 -132 17 -134 17.6 -121C18 -115 14.6 -112.4 11.4 -113.4",
            fill: "none",
            stroke: borde(madera),
            "stroke-width": 5.6,
            "stroke-linecap": "round",
          }),
          el("path", {
            d: "M0 112V-116C0 -132 17 -134 17.6 -121C18 -115 14.6 -112.4 11.4 -113.4",
            fill: "none",
            stroke: madera,
            "stroke-width": 3.4,
            "stroke-linecap": "round",
          }),
        ],
      };
    case "mano:cantaro":
      return {
        detras: [
          el("path", {
            d: "M4 9C10.6 8 12.6 16.4 8.6 20.6",
            fill: "none",
            stroke: "#8f4521",
            "stroke-width": 2.2,
            "stroke-linecap": "round",
          }),
          el("path", {
            d: "M-9 14C-12 20 -11 32 -4 35H4C11 32 12 20 9 14C7 11 5 10 4 8H-4C-5 10 -7 11 -9 14Z",
            fill: barro,
            stroke: "#6b3014",
            "stroke-width": 1.1,
          }),
          el("rect", {
            x: -5.4,
            y: 4,
            width: 10.8,
            height: 4.4,
            rx: 1.4,
            fill: "#c06a38",
            stroke: "#6b3014",
            "stroke-width": 0.9,
          }),
          el("path", {
            d: "M-8.6 21C-3 23 3 23 8.6 21",
            fill: "none",
            stroke: "#f0c27a",
            "stroke-width": 1,
            opacity: 0.7,
          }),
        ],
      };
    case "mano:shofar":
      // (el cuerno: la boquilla en la mano y la campana hacia afuera y arriba)
      return {
        detras: [
          el("path", {
            d: "M9 4C1 15 -17 13 -27 -9L-17 -17C-12 -1 -1 1 7 -5Z",
            fill: p.lineal("#f4e6c4", "#a8763f", 1, 0.5, 0, 0.5),
            stroke: "#6b4a26",
            "stroke-width": 1.2,
            "stroke-linejoin": "round",
          }),
          el("ellipse", {
            cx: -22,
            cy: -13,
            rx: 6.6,
            ry: 2.6,
            transform: "rotate(-39 -22 -13)",
            fill: "#5e3b1c",
            stroke: "#6b4a26",
            "stroke-width": 1,
          }),
          el("path", {
            d: "M1 0.6C1.6 3.6 2.4 6 3.4 8.4M-7 -1.4C-6.6 2 -6.2 5 -5.6 8.6M-14 -5.6C-14.6 -2 -14.4 1.4 -13.8 4.6",
            fill: "none",
            stroke: "#8a6538",
            "stroke-width": 0.9,
            "stroke-linecap": "round",
          }),
        ],
      };
    case "mano:arpa":
      return {
        detras: [
          el("path", {
            d: "M-10 4C-12.6 14 -10 26 0 30C10 26 12.6 14 10 4",
            fill: "none",
            stroke: "#b07a32",
            "stroke-width": 3.2,
            "stroke-linecap": "round",
          }),
          el("path", {
            d: "M-11 3.6H11",
            stroke: "#8a5a22",
            "stroke-width": 3,
            "stroke-linecap": "round",
          }),
          el("path", {
            d: "M-5 5V24M-1.7 5V27M1.7 5V27M5 5V24",
            stroke: "#f5e3b3",
            "stroke-width": 0.7,
          }),
        ],
      };
    case "mano:antorcha":
      return {
        detras: [
          el("line", {
            x1: 0,
            y1: -4,
            x2: 0,
            y2: 30,
            stroke: "#6b4325",
            "stroke-width": 4.4,
            "stroke-linecap": "round",
          }),
          el("rect", {
            x: -3.4,
            y: -9,
            width: 6.8,
            height: 6.4,
            rx: 1.4,
            fill: "#4a2e1a",
          }),
          llamaViva(f0, p, 0, -8.4, 1.05),
        ],
      };
    case "mano:gran-rollo":
      return {
        detras: [
          el("rect", {
            x: -13,
            y: -6,
            width: 26,
            height: 34,
            rx: 1,
            fill: pergamino,
            stroke: "#9c7a44",
            "stroke-width": 1,
          }),
          el("path", {
            d: "M-8 2H8M-8 6H6M-8 10H8M-8 14H5M-8 18H8",
            stroke: "#a38552",
            "stroke-width": 0.8,
            "stroke-linecap": "round",
          }),
          el("rect", {
            x: -16,
            y: -9.4,
            width: 4.4,
            height: 41,
            rx: 2.2,
            fill: madera,
            stroke: borde(madera),
            "stroke-width": 0.8,
          }),
          el("rect", {
            x: 11.6,
            y: -9.4,
            width: 4.4,
            height: 41,
            rx: 2.2,
            fill: madera,
            stroke: borde(madera),
            "stroke-width": 0.8,
          }),
        ],
      };
    case "mano:escudo":
      return {
        delante: [
          el("circle", {
            cx: 0,
            cy: 9,
            r: 15.5,
            fill: p.radial("#e0b44a", "#8a5a12"),
            stroke: "#5e3b0a",
            "stroke-width": 1.2,
          }),
          el("circle", {
            cx: 0,
            cy: 9,
            r: 12,
            fill: p.radial("#c8432b", "#7d1a12"),
            stroke: "#5e3b0a",
            "stroke-width": 0.8,
          }),
          g(
            { transform: "translate(0 17.4) scale(0.62)" },
            el("path", {
              d: LLAMITA,
              fill: "#ffc23d",
              stroke: "#a8460d",
              "stroke-width": 1,
            }),
            el("path", { d: LLAMITA_DENTRO, fill: "#fff1a8" }),
          ),
        ],
      };
    default:
      return undefined;
  }
}

// ---------------------------------------------------------------- el pelo

type Peinado = { atras?: Hijo[]; frente: Hijo[] };

function peinado(id: string, c: string, p: Pinceles, capucha: boolean): Peinado {
  const lleno = {
    fill: p.lineal(claro(c, 0.16), oscuro(c, 0.22), 0.3, 0, 0.7, 1),
    stroke: borde(c),
    "stroke-width": 1.5,
    "stroke-linejoin": "round" as const,
  };
  const luz = {
    fill: "none",
    stroke: claro(c, 0.42),
    "stroke-width": 2.2,
    "stroke-linecap": "round" as const,
    opacity: 0.6,
  };
  const raya = {
    fill: "none",
    stroke: oscuro(c, 0.3),
    "stroke-width": 1.1,
    "stroke-linecap": "round" as const,
    opacity: 0.8,
  };
  switch (id) {
    case "rapado":
      return {
        frente: [
          el("path", {
            d: "M64.4 66C62 46 74 26 100 25C126 26 138 46 135.6 66C132 56 126 49 118 46.4C106 43.4 94 43.4 82 46.4C74 49 68 56 64.4 66Z",
            ...lleno,
            opacity: 0.94,
          }),
          el("path", {
            d: "M80 32C90 28 104 27.4 116 30",
            ...luz,
            opacity: 0.4,
          }),
        ],
      };
    case "largo":
      return {
        atras: capucha
          ? []
          : [
              el("path", {
                d: "M60 64C55 38 74 18 100 18C126 18 145 38 140 64C146 96 149 132 144 168C138 178 124 179 116 170C110 176 90 176 84 170C76 179 62 178 56 168C51 132 54 96 60 64Z",
                ...lleno,
              }),
            ],
        frente: [
          el("path", {
            d: "M61.6 78C56 50 68 21 100 20C132 21 144 50 138.4 78C136 64 131 52 122 45.6C114 52.6 104 53 96 47.4C90 53 82 56 76 55C70 60 64.4 68 61.6 78Z",
            ...lleno,
          }),
          capucha
            ? null
            : el("path", {
                d: "M62 66C58 88 59 116 64 140C67 132 68.4 116 67.6 100C67 88 66 76 66.4 68Z",
                ...lleno,
              }),
          capucha
            ? null
            : el("path", {
                d: "M138 66C142 88 141 116 136 140C133 132 131.6 116 132.4 100C133 88 134 76 133.6 68Z",
                ...lleno,
              }),
          el("path", { d: "M78 30C88 24 102 22 114 25", ...luz }),
          el("path", { d: "M96 47.4C95 38 96 30 99 22", ...raya }),
        ],
      };
    case "monos":
      return {
        atras: capucha ? [] : [el("circle", { cx: 100, cy: 19, r: 15, ...lleno }), el("path", { d: "M90 12C96 8 104 8 110 12", ...luz })],
        frente: [
          el("path", {
            d: "M62.4 74C57.6 48 70 23 100 22C130 23 142.4 48 137.6 74C134.6 60 128 50 117 45C108 51 94 51.6 84 46C74 50 66.6 60 62.4 74Z",
            ...lleno,
          }),
          el("path", {
            d: "M64.4 70C62.4 80 63.4 88 66.4 94M135.6 70C137.6 80 136.6 88 133.6 94",
            fill: "none",
            stroke: oscuro(c, 0.1),
            "stroke-width": 2.2,
            "stroke-linecap": "round",
          }),
          el("path", { d: "M80 30C90 25 104 24 116 27", ...luz }),
        ],
      };
    default:
      // «raya»: corto con raya al lado
      return {
        frente: [
          el("path", {
            d: "M62.6 70C57.6 50 63 30 80 21.5C92 15.8 112 15.4 125 22C139 29.4 143.6 47 138.2 70C136 60 133 51.6 128 46C121 49 112 47.6 104 44C98 49 88 51.6 79 50.4C72 54 66.6 61 62.6 70Z",
            ...lleno,
          }),
          el("path", { d: "M104 44C101 36 100 30 101 24", ...raya }),
          el("path", { d: "M76 32C86 25 100 23 112 25", ...luz }),
          el("path", {
            d: "M114 30C120 32 126 36 130 42",
            ...luz,
            opacity: 0.35,
          }),
        ],
      };
  }
}

// ---------------------------------------------------------------- lo de la cabeza y los hombros, en el marco de esta figura

/** La capucha de atrás, en el marco de la cabeza (dentro de su escala). */
export const CAPUCHA_ATRAS = "M54 78C50 44 70 16 100 15C130 16 150 44 146 78C146 92 142 104 134 114L66 114C58 104 54 92 54 78Z";

/** Lo de la cabeza: la capucha de atrás (va dentro de la escala de la cabeza) y lo que va encima del pelo (fuera de
 *  ella). La figura pintada lo usa también, llevado a su cabeza, mientras eso no esté pintado. */
export function prendasCabeza(id: string, p: Pinceles): { atras: Nodo | null; encima: Nodo[] } {
  const capucha = CAPUCHAS[id];
  if (!capucha) return { atras: null, encima: enCabeza(id, p) };
  const capuchaG = p.lineal(claro(capucha, 0.12), oscuro(capucha, 0.18), 0.3, 0, 0.7, 1);
  return {
    atras: el("path", {
      d: CAPUCHA_ATRAS,
      fill: capuchaG,
      stroke: borde(capucha),
      "stroke-width": 1.6,
    }),
    encima: [
      el("path", {
        d: "M60 82C58 50 74 26 100 25C126 26 142 50 140 82C138.4 87 136.6 89 134 91C134 62 120 40 100 39C80 40 66 62 66 91C63.4 89 61.6 87 60 82Z",
        fill: capuchaG,
        stroke: borde(capucha),
        "stroke-width": 1.4,
      }),
      ...enCabeza(id, p),
    ],
  };
}

/** Lo que va sobre los hombros (la hombrera, las estolas), en el marco del torso de esta figura. */
export function prendasHombros(id: string, p: Pinceles): Nodo[] {
  const out: Nodo[] = [];
  if (id === "hombros:hombrera") {
    out.push(
      el("path", {
        d: "M124 124L76 196",
        stroke: "#4e3320",
        "stroke-width": 5.6,
        "stroke-linecap": "round",
      }),
      el("path", {
        d: "M124 124L76 196",
        stroke: "#7a5233",
        "stroke-width": 3.6,
        "stroke-linecap": "round",
      }),
      el("path", {
        d: "M119 112C130 106.6 143.6 113 144.4 126.4C138 123.6 130 124 123.4 128.6C121.6 122.4 120.6 117.4 119 112Z",
        fill: p.lineal("#a0714a", "#5e3d24"),
        stroke: "#3d2615",
        "stroke-width": 1.2,
      }),
    );
  }
  const estola = ESTOLAS[id];
  if (estola) {
    const [c1, c2] = estola;
    for (const d of [
      "M91.6 110C90 130 88.4 160 87.6 198L95.8 198C96 160 97 130 98.6 112Z",
      "M108.4 110C110 130 111.6 160 112.4 198L104.2 198C104 160 103 130 101.4 112Z",
    ]) {
      out.push(
        el("path", {
          d,
          fill: p.lineal(claro(c1, 0.15), oscuro(c1, 0.15)),
          stroke: c2,
          "stroke-width": 1.3,
          "stroke-linejoin": "round",
        }),
      );
    }
    out.push(
      g({ transform: "translate(91.8 188) scale(0.34)" }, el("path", { d: LLAMITA, fill: c2 })),
      g({ transform: "translate(108.2 188) scale(0.34)" }, el("path", { d: LLAMITA, fill: c2 })),
    );
  }
  return out;
}

// ---------------------------------------------------------------- lo que va en la cabeza

function enCabeza(id: string, p: Pinceles): Nodo[] {
  switch (id) {
    case "cabeza:cinta":
      return [
        el("path", {
          d: "M62.6 50C78 40.6 122 40.6 137.4 50L138 57C122 48.4 78 48.4 62 57Z",
          fill: "#efe6d2",
          stroke: "#9c8a66",
          "stroke-width": 1.1,
        }),
        el("path", {
          d: "M63 53.4C78 45 122 45 137.6 53.4",
          fill: "none",
          stroke: "#c9a86a",
          "stroke-width": 1,
          opacity: 0.8,
        }),
      ];
    case "cabeza:olivo": {
      const hojas: Nodo[] = [];
      for (const lado of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          const u = i / 6;
          const x = 100 + lado * (36 - 22 * u * u);
          const y = 60 - 28 * Math.sin(u * 1.35);
          const ang = lado * (70 - 75 * u);
          hojas.push(
            el("ellipse", {
              cx: x,
              cy: y,
              rx: 5.6,
              ry: 2.4,
              transform: `rotate(${ang} ${x} ${y})`,
              fill: i % 2 ? "#6f8a3a" : "#88a64a",
              stroke: "#3f5320",
              "stroke-width": 0.8,
            }),
          );
        }
      }
      return hojas;
    }
    case "cabeza:diadema":
      return [
        el("path", {
          d: "M64 52C80 44 120 44 136 52L136 56.4C120 48.4 80 48.4 64 56.4Z",
          fill: p.lineal("#fbe08a", "#b8860b", 0.5, 0, 0.5, 1),
          stroke: "#7a5a0a",
          "stroke-width": 1,
        }),
        el("ellipse", {
          cx: 100,
          cy: 47.6,
          rx: 3.4,
          ry: 4.2,
          fill: p.radial("#7fd3ff", "#1d4e9e"),
          stroke: "#7a5a0a",
          "stroke-width": 1.1,
        }),
      ];
    case "cabeza:birrete":
      return [
        el("path", {
          d: "M68 40C76 30 124 30 132 40L130 48C120 42 80 42 70 48Z",
          fill: "#23222c",
          stroke: "#0f0e14",
          "stroke-width": 1.2,
        }),
        el("path", {
          d: "M100 13L151 27.6L100 42L49 27.6Z",
          fill: p.lineal("#3b3a48", "#17161e", 0.5, 0, 0.5, 1),
          stroke: "#0b0a10",
          "stroke-width": 1.3,
          "stroke-linejoin": "round",
        }),
        el("path", {
          d: "M100 27.6L136 33L138 56",
          fill: "none",
          stroke: "#e0b44a",
          "stroke-width": 1.6,
          "stroke-linecap": "round",
        }),
        el("path", {
          d: "M134.4 55.6H141.6L140 66.4H136Z",
          fill: "#e0b44a",
          stroke: "#9a6f12",
          "stroke-width": 0.8,
        }),
        el("circle", { cx: 100, cy: 27.6, r: 2.2, fill: "#e0b44a" }),
      ];
    default:
      return [];
  }
}

// ---------------------------------------------------------------- el aura (detrás de todo)

export function aura(id: string, f0: Marco, p: Pinceles): Nodo[] {
  switch (id) {
    case "aura:brasas":
      return Array.from({ length: 8 }, (_, i) =>
        el("circle", {
          ...vivo(f0, `aura-e${i}`),
          cx: 0,
          cy: 0,
          r: 1.6 + (i % 3) * 0.6,
          fill: i % 2 ? "#ffb347" : "#ff7a1f",
        }),
      );
    case "aura:azul":
    case "aura:fuego": {
      const azul = id === "aura:azul";
      const relleno = azul
        ? p.paradas(
            "r",
            [
              [0, "#e6f7ff", 0.9],
              [0.55, "#7cc4ff", 0.7],
              [1, "#2563eb", 0],
            ],
            { cx: 0.5, cy: 0.62, r: 0.62 },
          )
        : p.paradas(
            "r",
            [
              [0, "#fff1a8", 0.95],
              [0.5, "#ff9a1f", 0.75],
              [1, "#d9300f", 0],
            ],
            { cx: 0.5, cy: 0.62, r: 0.62 },
          );
      return [
        g(
          vivo(f0, "aura-f"),
          el("path", {
            d: "M100 4C112 30 146 44 154 86C162 128 158 168 150 204C144 236 128 262 100 270C72 262 56 236 50 204C42 168 38 128 46 86C54 44 88 30 100 4Z",
            fill: relleno,
          }),
        ),
        g(
          vivo(f0, "aura-f2"),
          el("path", {
            d: "M72 40C78 58 64 70 66 92C56 78 60 56 72 40ZM128 40C122 58 136 70 134 92C144 78 140 56 128 40Z",
            fill: relleno,
            opacity: 0.8,
          }),
        ),
      ];
    }
    case "aura:resplandor": {
      const rayos: string[] = [];
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const b = a + 0.12;
        rayos.push(`M100 140L${100 + 150 * Math.cos(a)} ${140 + 150 * Math.sin(a)}L${100 + 150 * Math.cos(b)} ${140 + 150 * Math.sin(b)}Z`);
      }
      return [
        el("circle", {
          cx: 100,
          cy: 140,
          r: 120,
          fill: p.paradas(
            "r",
            [
              [0, "#fff3c4", 0.9],
              [0.6, "#ffd36b", 0.35],
              [1, "#ffc94a", 0],
            ],
            { cx: 0.5, cy: 0.5, r: 0.5 },
          ),
        }),
        g(vivo(f0, "aura-r"), el("path", { d: rayos.join(""), fill: "#ffe08a", opacity: 0.35 })),
      ];
    }
    case "aura:viento":
      return [0, 1, 2].map((i) =>
        el("path", {
          ...vivo(f0, `aura-v${i}`),
          d: [
            "M40 250C20 200 40 150 80 150C120 150 130 190 100 200",
            "M160 230C186 180 166 120 120 116C80 112 70 150 96 160",
            "M50 120C40 80 70 50 100 52C134 54 150 86 132 104",
          ][i],
          fill: "none",
          stroke: "#e9dcc0",
          "stroke-width": 3,
          "stroke-linecap": "round",
          "stroke-dasharray": "40 200",
          opacity: 0.75,
        }),
      );
    case "aura:gloria":
      return [
        el("circle", {
          cx: 100,
          cy: 130,
          r: 118,
          fill: p.paradas(
            "r",
            [
              [0, "#ffffff", 0.95],
              [0.5, "#fff4d0", 0.5],
              [1, "#ffe9a8", 0],
            ],
            { cx: 0.5, cy: 0.5, r: 0.5 },
          ),
        }),
        ...[
          [40, 60, 5],
          [160, 50, 6],
          [30, 170, 4],
          [170, 160, 5],
          [100, 10, 4.4],
        ].map(([x, y, r], i) =>
          el("path", {
            ...vivo(f0, `aura-s${i}`),
            d: estrella(x, y, r),
            fill: "#ffe27a",
            stroke: "#d9a21a",
            "stroke-width": 0.8,
          }),
        ),
      ];
    default:
      return [];
  }
}

export function extrasAura(id: string) {
  return (t: number, f: Marco) => {
    switch (id) {
      case "aura:brasas":
        for (let i = 0; i < 8; i++) {
          const u = (t * (0.16 + (i % 4) * 0.03) + i * 0.137) % 1;
          const x = 100 + Math.sin(i * 2.3) * 52 + Math.sin(t * 1.3 + i) * 6;
          const y = 292 - u * 280;
          f[`aura-e${i}`] = {
            transform: `translate(${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10})`,
            opacity: Math.round(Math.sin(u * Math.PI) * 90) / 100,
          };
        }
        break;
      case "aura:azul":
      case "aura:fuego": {
        const s = 1 + 0.035 * Math.sin(t * 7.3) + 0.02 * Math.sin(t * 13.1);
        f["aura-f"] = {
          transform: `translate(0 ${Math.round(270 * (1 - s) * 10) / 10}) scale(1 ${Math.round(s * 1000) / 1000})`,
        };
        f["aura-f2"] = {
          transform: `translate(0 ${Math.round(Math.sin(t * 5.1) * 30) / 10})`,
          opacity: Math.round((0.6 + 0.3 * Math.sin(t * 4.3)) * 100) / 100,
        };
        break;
      }
      case "aura:resplandor":
        f["aura-r"] = {
          transform: `rotate(${Math.round(((t * 6) % 360) * 10) / 10} 100 140)`,
        };
        break;
      case "aura:viento":
        for (let i = 0; i < 3; i++)
          f[`aura-v${i}`] = {
            "stroke-dashoffset": Math.round((-t * (60 + i * 14)) % 240),
          };
        break;
      case "aura:gloria":
        for (let i = 0; i < 5; i++)
          f[`aura-s${i}`] = {
            opacity: Math.round((0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 1.3))) * 100) / 100,
          };
        break;
    }
  };
}

// ---------------------------------------------------------------- la figura entera

export function colorPiel(a: Aspecto) {
  return PIELES_3D[a.piel] ?? PIELES_3D[3];
}

export function figuraAlumno(a: Aspecto): Figura {
  const m = a.base === "m";
  const piel = colorPiel(a);
  const pelo = COLORES_PELO_3D[a.colorPelo]?.color ?? COLORES_PELO_3D[2].color;
  const iris = COLORES_OJOS_3D[a.ojos]?.color ?? "#5a3620";
  const torso = TORSOS[a.torso] ?? TORSOS["torso:estudio"];
  const pantalon = PIERNAS[a.piernas] ?? PIERNAS["piernas:estudio"];
  const botas = PIES[a.pies] ?? PIES["pies:botas"];
  const capucha = CAPUCHAS[a.cabeza];
  const r = rostro(m);
  const lineaCara = "#2b1a14";
  const ceja = mezcla(pelo, "#2a1a10", 0.35);

  const dibujar = (f0: Marco, p: Pinceles, fondo: "nada" | "claro" | "oscuro"): Hijo[] => {
    const pielG = p.lineal(claro(piel, 0.1), oscuro(piel, 0.06), 0.3, 0, 0.7, 1);
    const bordePiel = borde(piel);
    const cuerpo = m
      ? "M69 116C79 110.6 89 108.8 100 108.8C111 108.8 121 110.6 131 116C138.4 120 140.6 128 139.4 140C138.2 154 132 166 133.6 196C120 200.6 80 200.6 66.4 196C68 166 61.8 154 60.6 140C59.4 128 61.6 120 69 116Z"
      : "M66 115C77 109.6 88 108.4 100 108.4C112 108.4 123 109.6 134 115C142.6 119 145 128 144 140L137.4 196C123 200.6 77 200.6 62.6 196L56 140C55 128 57.4 119 66 115Z";
    const recCuerpo = p.recorte(el("path", { d: cuerpo }));
    const tela = torso.tipo === "chaleco" ? torso.camisa! : torso.color;
    const telaG = p.lineal(claro(tela, 0.1), oscuro(tela, 0.1), 0.2, 0, 0.8, 1);

    // la ropa del torso
    const ropa: Nodo[] = [
      el("path", {
        d: cuerpo,
        fill: telaG,
        stroke: borde(tela),
        "stroke-width": 1.6,
        "stroke-linejoin": "round",
      }),
    ];
    const dentro: Nodo[] = [];
    if (torso.tipo === "chaleco") {
      const ch = torso.color;
      const chG = p.lineal(claro(ch, 0.14), oscuro(ch, 0.14), 0.2, 0, 0.8, 1);
      dentro.push(
        el("path", {
          d: "M50 112C66 110 83 108.6 89.4 109.4L97.4 202H50Z",
          fill: chG,
          stroke: borde(ch),
          "stroke-width": 1.4,
        }),
        el("path", {
          d: "M150 112C134 110 117 108.6 110.6 109.4L102.6 202H150Z",
          fill: chG,
          stroke: borde(ch),
          "stroke-width": 1.4,
        }),
        el("path", {
          d: "M74 160H88M112 160H126",
          stroke: oscuro(ch, 0.35),
          "stroke-width": 1.2,
          "stroke-linecap": "round",
        }),
        el("path", {
          d: "M89.4 109.4L97.4 202M110.6 109.4L102.6 202",
          stroke: torso.adorno === "oro" ? "#fff0b8" : claro(ch, 0.35),
          "stroke-width": 1.4,
          opacity: 0.8,
        }),
      );
      if (torso.adorno === "oro")
        dentro.push(
          g(
            { transform: "translate(82 146) scale(0.55)" },
            el("path", {
              d: LLAMITA,
              fill: "#fff3c4",
              stroke: "#8a5a12",
              "stroke-width": 1,
            }),
          ),
        );
    }
    if (torso.tipo === "polo") {
      const radio = torso.adorno === "radio";
      const filo = radio ? "#7cc4ff" : "#d6a43a";
      // las llamas que suben por los costados (ministerio) o las ondas (radio)
      if (radio) {
        dentro.push(
          el("path", {
            d: "M58 176C74 168 88 174 100 168C112 162 126 168 142 160M58 186C74 178 88 184 100 178C112 172 126 178 142 170",
            fill: "none",
            stroke: filo,
            "stroke-width": 1.6,
            opacity: 0.55,
          }),
        );
      } else {
        const fuego = p.paradas(
          "l",
          [
            [0, "#e5461b"],
            [0.6, "#ff9a1f"],
            [1, "#ffd23f"],
          ],
          { x1: 0.5, y1: 1, x2: 0.5, y2: 0 },
        );
        dentro.push(
          el("path", {
            d: "M58 202C60 182 68 176 66 162C73 170 71 181 77 185C79 175 75 166 79 157C86 168 87 184 85 202Z",
            fill: fuego,
            opacity: 0.95,
          }),
          el("path", {
            d: "M142 202C140 182 132 176 134 162C127 170 129 181 123 185C121 175 125 166 121 157C114 168 113 184 115 202Z",
            fill: fuego,
            opacity: 0.95,
          }),
        );
      }
      // el escudo en el pecho
      dentro.push(
        g(
          { transform: "translate(84 140)" },
          el("path", {
            d: "M-6.4 -7H6.4V0.4C6.4 4.4 3.2 7 0 8.4C-3.2 7 -6.4 4.4 -6.4 0.4Z",
            fill: radio ? "#22325a" : "#2c2a33",
            stroke: filo,
            "stroke-width": 1.2,
          }),
          radio
            ? g(
                {},
                el("rect", {
                  x: -1.8,
                  y: -4.6,
                  width: 3.6,
                  height: 6,
                  rx: 1.8,
                  fill: filo,
                }),
                el("path", {
                  d: "M-3.2 -0.4C-3.2 3 3.2 3 3.2 -0.4M0 2.6V4.6",
                  fill: "none",
                  stroke: filo,
                  "stroke-width": 0.9,
                }),
              )
            : g({ transform: "translate(0 4.6) scale(0.42)" }, el("path", { d: LLAMITA, fill: "#ff9a1f" }), el("path", { d: LLAMITA_DENTRO, fill: "#ffe27a" })),
        ),
      );
    }
    // la sombra del lado derecho
    dentro.push(
      el("path", {
        d: "M134 115C142.6 119 145 128 144 140L137.4 196C131 198 125 199 119 199.4L126 140C127 130 130 121 134 115Z",
        fill: "#2b160c",
        opacity: 0.16,
      }),
    );
    ropa.push(g({ "clip-path": recCuerpo }, dentro));

    // el cuello de la camisa
    if (torso.tipo === "polo") {
      const radio = torso.adorno === "radio";
      const filo = radio ? "#7cc4ff" : "#d6a43a";
      const cuelloC = radio ? "#22325a" : "#2c2a33";
      ropa.push(
        el("path", { d: "M91 109.4L100 120L109 109.4Z", fill: pielG }),
        el("path", {
          d: "M86 109.4L95 121.6L100 116L105 121.6L114 109.4L108.6 108.4L100 112.6L91.4 108.4Z",
          fill: cuelloC,
          stroke: filo,
          "stroke-width": 1.1,
          "stroke-linejoin": "round",
        }),
        el("path", {
          d: "M100 116V134",
          stroke: oscuro(torso.color, 0.3),
          "stroke-width": 1,
        }),
        el("circle", { cx: 100, cy: 124, r: 1.2, fill: filo }),
        el("circle", { cx: 100, cy: 130, r: 1.2, fill: filo }),
      );
    } else {
      const cuelloC = torso.tipo === "chaleco" ? torso.camisa! : torso.color;
      ropa.push(
        el("path", { d: "M91 109.4L100 122L109 109.4Z", fill: pielG }),
        el("path", {
          d: "M86 110.6L100 125L114 110.6L109 108.8L100 118L91 108.8Z",
          fill: claro(cuelloC, 0.12),
          stroke: borde(cuelloC),
          "stroke-width": 1.1,
          "stroke-linejoin": "round",
        }),
      );
      if (torso.tipo === "camisa") {
        ropa.push(
          el("path", {
            d: "M100 125V194",
            stroke: oscuro(torso.color, 0.3),
            "stroke-width": 1,
          }),
          ...[140, 156, 172].map((y) =>
            el("circle", {
              cx: 100,
              cy: y,
              r: 1.5,
              fill: claro(torso.color, 0.35),
              stroke: oscuro(torso.color, 0.3),
              "stroke-width": 0.6,
            }),
          ),
        );
        if (torso.adorno === "lino")
          ropa.push(
            el("path", {
              d: "M86 110.6L100 125L114 110.6M100 125V194",
              fill: "none",
              stroke: "#c99a2e",
              "stroke-width": 1.2,
              "stroke-dasharray": "2 1.6",
            }),
          );
      }
    }

    // lo que va sobre los hombros
    ropa.push(...prendasHombros(a.hombros, p));

    // los botones y medallas (hasta tres), del lado del corazón
    const lugares: [number, number][] = [
      [117, 141],
      [127.6, 152],
      [108.6, 154],
    ];
    a.pecho.slice(0, 3).forEach((id, i) => {
      const n = prendedor(p, id, ...lugares[i]);
      if (n) ropa.push(n);
    });

    // las piernas y las botas
    const pant = m ? "M67 188H133L134 290H106.6L101.4 222H98.6L93.4 290H66Z" : "M66 188H134L132.6 290H106L101.4 222H98.6L94 290H67.4Z";
    const pantG = p.lineal(claro(pantalon, 0.1), oscuro(pantalon, 0.12), 0.3, 0, 0.7, 1);
    const piernas: Nodo[] = [
      el("path", {
        d: pant,
        fill: pantG,
        stroke: borde(pantalon),
        "stroke-width": 1.6,
        "stroke-linejoin": "round",
      }),
      el("path", {
        d: "M98.6 222L94 290H88.6L95.6 222ZM101.4 222L106 290H112.4L104.8 222Z",
        fill: "#2b160c",
        opacity: 0.16,
      }),
      el("path", {
        d: "M76 246C80 248 86 248 90 246M110 246C114 248 120 248 124 246",
        fill: "none",
        stroke: oscuro(pantalon, 0.3),
        "stroke-width": 1,
        "stroke-linecap": "round",
        opacity: 0.7,
      }),
      el("path", {
        d: "M65.4 186H134.6V196H65.4Z",
        fill: "#3a2618",
        stroke: "#1f140c",
        "stroke-width": 1,
      }),
      el("rect", {
        x: 95,
        y: 186.6,
        width: 10,
        height: 8.8,
        rx: 2,
        fill: "none",
        stroke: "#d9b45a",
        "stroke-width": 1.6,
      }),
    ];
    const botaI = "M66.6 284H94V298C94 302 91.4 304 87.6 304H62.4C58.6 304 57.4 300.4 60.4 297.6L66.6 292Z";
    const botaD = "M133.4 284H106V298C106 302 108.6 304 112.4 304H137.6C141.4 304 142.6 300.4 139.6 297.6L133.4 292Z";
    const botaG = p.lineal(claro(botas, 0.18), oscuro(botas, 0.2), 0.3, 0, 0.7, 1);
    for (const d of [botaI, botaD])
      piernas.push(
        el("path", {
          d,
          fill: botaG,
          stroke: borde(botas),
          "stroke-width": 1.4,
          "stroke-linejoin": "round",
        }),
      );
    piernas.push(
      el("path", {
        d: "M58.8 300.6H94V304H62.4C60.4 304 59 302.6 58.8 300.6ZM141.2 300.6H106V304H137.6C139.6 304 141 302.6 141.2 300.6Z",
        fill: oscuro(botas, 0.45),
      }),
      el("path", {
        d: "M66.6 284H94V288.4H66.6ZM106 284H133.4V288.4H106Z",
        fill: claro(botas, 0.15),
        opacity: 0.9,
      }),
    );

    // la cabeza
    const cabezaD = m
      ? "M100 27C122 27 136 42 136 64C136 83 128 97 116 104C111 107.4 105.6 108.6 100 108.6C94.4 108.6 89 107.4 84 104C72 97 64 83 64 64C64 42 78 27 100 27Z"
      : "M100 26C123 26 137 42 137 64C137 82 130 96 118 103C112 107 106 108.5 100 108.5C94 108.5 88 107 82 103C70 96 63 82 63 64C63 42 77 26 100 26Z";
    const oreja = "M65 66C59 63.5 55.6 68 56.6 74C57.6 80 61 83.6 66 81.4Z";
    const orejaD = "M135 66C141 63.5 144.4 68 143.4 74C142.4 80 139 83.6 134 81.4Z";
    const pelado = peinado(a.pelo, pelo, p, !!capucha);
    const prendas = prendasCabeza(a.cabeza, p);
    const barba =
      !m && a.barba
        ? {
            antes: el("path", {
              d: "M65 74C65.6 92 78 109 100 110.4C122 109 134.4 92 135 74C131.6 86 125.4 94.4 117 98C111 100.6 105.6 98 100 98C94.4 98 89 100.6 83 98C74.6 94.4 68.4 86 65 74Z",
              fill: p.lineal(claro(pelo, 0.12), oscuro(pelo, 0.1)),
              stroke: borde(pelo),
              "stroke-width": 1.2,
            }),
            bigote: el("path", {
              d: "M87 87.6C91 84.4 96.4 84.2 100 86.4C103.6 84.2 109 84.4 113 87.6C109 89.4 104.4 89 100 88.2C95.6 89 91 89.4 87 87.6Z",
              fill: oscuro(pelo, 0.05),
              stroke: borde(pelo),
              "stroke-width": 0.9,
            }),
          }
        : null;

    const caraNodos = cara(f0, p, r, {
      iris,
      linea: lineaCara,
      ceja,
      cejaFina: m,
    });
    const cabeza = g(
      vivo(f0, "cabeza"),
      g(
        { transform: ESCALA_CABEZA },
        prendas.atras,
        el("path", {
          d: oreja,
          fill: pielG,
          stroke: bordePiel,
          "stroke-width": 1.5,
        }),
        el("path", {
          d: orejaD,
          fill: pielG,
          stroke: bordePiel,
          "stroke-width": 1.5,
        }),
        el("path", {
          d: "M63.6 70.4C61 70 60 73.4 61.2 76.2M136.4 70.4C139 70 140 73.4 138.8 76.2",
          fill: "none",
          stroke: oscuro(piel, 0.35),
          "stroke-width": 1.1,
          "stroke-linecap": "round",
        }),
        el("path", {
          d: cabezaD,
          fill: pielG,
          stroke: bordePiel,
          "stroke-width": 1.7,
        }),
        el("path", {
          d: "M137 64C137 82 130 96 118 103C112 107 106 108.5 100 108.5C110 104 124 94 129 76C131 70 132 66 132 60Z",
          fill: oscuro(piel, 0.25),
          opacity: 0.35,
        }),
        el("ellipse", {
          cx: 80,
          cy: 46,
          rx: 11,
          ry: 6.4,
          fill: claro(piel, 0.55),
          opacity: 0.3,
        }),
        g(
          vivo(f0, "cara"),
          barba?.antes ?? null,
          el("path", {
            d: "M100.2 78.8C98.4 81.8 97.6 84 99.4 84.8C100.6 85.3 102.2 85 103.2 84.2",
            fill: "none",
            stroke: oscuro(piel, 0.42),
            "stroke-width": 1.6,
            "stroke-linecap": "round",
          }),
          el("ellipse", {
            cx: 98.6,
            cy: 80.6,
            rx: 1.1,
            ry: 1.5,
            fill: claro(piel, 0.6),
            opacity: 0.7,
          }),
          caraNodos,
          barba?.bigote ?? null,
        ),
        g(vivo(f0, "peloFrente"), pelado.frente),
        prendas.encima,
      ),
      signos(f0),
    );

    // los brazos (la camisa y el chaleco llevan manga larga; el polo del uniforme, corta)
    const larga = torso.tipo !== "polo";
    const manga = torso.tipo === "chaleco" ? torso.camisa! : torso.color;
    const ropaBrazo = {
      manga,
      piel,
      larga,
      grosor: [15.4, 13.8] as const,
      puno: claro(manga, 0.08),
      filo: torso.adorno === "radio" ? "#7cc4ff" : "#d6a43a",
    };
    const brazos = [...brazo(f0, "B", ropaBrazo, mano(f0, "B", piel)), ...brazo(f0, "A", ropaBrazo, mano(f0, "A", piel, objetoEnMano(f0, p, a.mano)))];

    return [
      fondo === "nada" ? null : fondoSuave(p, fondo === "oscuro", [100, 150], 150),
      piso(f0, p, [100, 304], 48),
      g(
        vivo(f0, "raiz"),
        aura(a.aura, f0, p),
        g(vivo(f0, "peloAtras"), g({ transform: ESCALA_CABEZA }, pelado.atras ?? [])),
        piernas,
        g(
          vivo(f0, "torso"),
          el("path", {
            d: "M91 98H109V120C109 123 91 123 91 120Z",
            fill: pielG,
            stroke: bordePiel,
            "stroke-width": 1.4,
          }),
          el("path", {
            d: "M91 100H109V109C104 112 96 112 91 109Z",
            fill: oscuro(piel, 0.3),
            opacity: 0.45,
          }),
          ropa,
        ),
        cabeza,
        brazos,
        libroAbierto(f0, p),
      ),
      confeti(f0),
    ];
  };

  const auraVive = extrasAura(a.aura);
  return {
    m: medidasAlumno(m),
    r,
    vistas: VISTAS,
    dibujar,
    extras: (t, _c, f) => {
      auraVive(t, f);
      const s = 1 + 0.08 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 15.3);
      f["obj-llama"] = {
        transform: `scale(${Math.round((2 - s) * 1000) / 1000} ${Math.round(s * 1000) / 1000})`,
      };
    },
  };
}

export { X as espejoX };
