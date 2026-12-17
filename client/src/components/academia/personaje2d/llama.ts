// La llama, la mascota que se propone para la academia (docs/academia-personajes-vivos.md, sección 2): una llama con
// cara, brazos cortos y pies, sin ropa ni capa. Mientras Luis no apruebe su diseño, solo se ve en la galería del panel.
// - Silueta simple: un bulbo de fuego con tres lenguas que se mecen con retraso cuando se mueve, y una llamita adentro.
// - La cara grande sobre la parte clara (amarilla): ojos cafés grandes, cejas gruesas y boca que habla.
// - Brilla un poco detrás y suelta chispas hacia arriba.
import type { Figura, Marco, Medidas, Rostro } from "./rig";
import { brazo, cara, confeti, fondoSuave, libroAbierto, mano, piso, signos, vivo } from "./partes";
import { borde, el, g, type Hijo, type Pinceles } from "./svg";

export const MEDIDAS_LLAMA: Medidas = {
  pies: [100, 300],
  cadera: [100, 252],
  cuello: [100, 238],
  hombro: [50, 212],
  eje: 100,
  brazo: [19, 18],
  anclas: {
    lado: [37, 242],
    cadera: [46, 246],
    cintura: [56, 244],
    frente: [72, 238],
    pecho: [82, 224],
    corazon: [86, 216],
    cruzado: [84, 232],
    menton: [80, 202],
    cara: [66, 190],
    alto: [22, 190],
    arriba: [34, 178],
  },
  giro: 6,
  signo: [150, 62],
  mano: 0.74,
  libro: 0.8,
};

const ROSTRO: Rostro = {
  ojoA: [81, 184],
  ojoB: [119, 184],
  rx: 10.6,
  ry: 12.4,
  cejaA: [81, 161],
  cejaB: [119, 161],
  boca: [100, 214],
  bocaMin: 5.6,
  bocaMax: 14.4,
  bocaHondo: 8,
  pestanas: false,
};

const VISTAS: Figura["vistas"] = {
  cuerpo: [4, 22, 192, 288],
  medio: [22, 70, 156, 196],
  busto: [30, 64, 140, 172],
  cara: [44, 136, 112, 112],
  torso: [36, 150, 128, 140],
  pecho: [60, 170, 80, 80],
  piernas: [50, 220, 100, 92],
  pies: [56, 246, 88, 64],
  cabeza: [30, 26, 140, 140],
};

// el bulbo (sin las puntas) y las tres lenguas, con su base dentro del bulbo
const BULBO = "M100 280C60 280 39 254 39 218C39 182 60 158 80 138C90 128 96 118 100 104C106 120 118 130 130 142C150 162 161 186 161 218C161 254 140 280 100 280Z";
const LENGUAS: { d: string; base: [number, number] }[] = [
  {
    d: "M78 152C76 122 90 100 95 74C97 62 95 50 89 38C114 52 127 76 126 102C125 122 118 138 120 154Z",
    base: [100, 150],
  },
  { d: "M64 176C50 160 45 138 50 114C58 132 70 142 82 150Z", base: [72, 164] },
  {
    d: "M124 146C130 124 142 110 159 102C158 124 152 142 142 160Z",
    base: [134, 152],
  },
];
const DENTRO = "M88 168C85 148 92 132 100 114C108 132 116 148 112 168C109 176 91 176 88 168Z";

const NARANJA = "#ff9824";
const LINEA = "#9c330b";

function dibujar(f0: Marco, p: Pinceles, fondo: "nada" | "claro" | "oscuro"): Hijo[] {
  const cuerpoG = p.paradas(
    "r",
    [
      [0, "#fff6b8"],
      [0.3, "#ffe066"],
      [0.62, "#ffb028"],
      [0.88, "#ff7f1e"],
      [1, "#f2581b"],
    ],
    { cx: 0.5, cy: 0.66, r: 0.62 },
  );
  const lenguaG = p.paradas(
    "l",
    [
      [0, "#ffb02a"],
      [0.55, "#ff7a1c"],
      [1, "#e8461a"],
    ],
    { x1: 0.5, y1: 1, x2: 0.5, y2: 0 },
  );
  const dentroG = p.paradas(
    "l",
    [
      [0, "#fffbe0", 0.95],
      [1, "#ffe27a", 0.6],
    ],
    { x1: 0.5, y1: 1, x2: 0.5, y2: 0 },
  );
  const brillo = p.paradas(
    "r",
    [
      [0, "#ffd36b", 0.5],
      [0.55, "#ffb347", 0.18],
      [1, "#ffa230", 0],
    ],
    { cx: 0.5, cy: 0.5, r: 0.5 },
  );
  const pieG = p.lineal("#ff9a26", "#e05a18", 0.3, 0, 0.7, 1);
  const contorno = {
    fill: "none",
    stroke: LINEA,
    "stroke-width": 4.2,
    "stroke-linejoin": "round" as const,
  };

  const lenguas = LENGUAS.map((l, i) =>
    g(
      vivo(f0, `ll-t${i}`),
      el("path", { d: l.d, ...contorno }),
      el("path", { d: l.d, fill: lenguaG }),
      i === 0
        ? el("path", {
            d: "M92 140C90 118 99 100 103 82C106 98 112 116 110 138Z",
            fill: "#ffd04a",
            opacity: 0.7,
          })
        : null,
    ),
  );

  const caraNodos = cara(f0, p, ROSTRO, {
    iris: "#7a4019",
    linea: "#4a1d08",
    ceja: "#6a2a0c",
    rubor: "#ff4a3a",
    boca: "#5e1a0c",
  });
  const pieza = (x: number) => [
    el("path", {
      d: `M${x - 7} 266V286H${x + 7}V266Z`,
      fill: pieG,
      stroke: LINEA,
      "stroke-width": 1.6,
      "stroke-linejoin": "round",
    }),
    el("path", {
      d: `M${x - 12.4} 292C${x - 12.4} 284 ${x - 6} 282.4 ${x} 282.4C${x + 8} 282.4 ${x + 13.4} 285 ${x + 13.4} 292C${x + 13.4} 296.6 ${x + 9} 298.4 ${x} 298.4C${x - 8} 298.4 ${x - 12.4} 296.6 ${x - 12.4} 292Z`,
      fill: pieG,
      stroke: LINEA,
      "stroke-width": 1.6,
    }),
    el("path", {
      d: `M${x - 7} 287.6C${x - 3} 285.8 ${x + 4} 285.8 ${x + 8} 287.6`,
      fill: "none",
      stroke: "#ffd27a",
      "stroke-width": 1.4,
      "stroke-linecap": "round",
      opacity: 0.8,
    }),
  ];
  const ropaBrazo = {
    manga: NARANJA,
    piel: NARANJA,
    larga: true,
    grosor: [10.4, 9.4] as const,
  };
  const brazos = [...brazo(f0, "B", ropaBrazo, mano(f0, "B", "#ffa62c")), ...brazo(f0, "A", ropaBrazo, mano(f0, "A", "#ffa62c"))];

  return [
    fondo === "nada" ? null : fondoSuave(p, fondo === "oscuro", [100, 170], 150),
    piso(f0, p, [100, 300], 44),
    g(
      vivo(f0, "raiz"),
      g(vivo(f0, "ll-brillo"), el("circle", { cx: 100, cy: 182, r: 98, fill: brillo })),
      Array.from({ length: 6 }, (_, i) =>
        el("circle", {
          ...vivo(f0, `ll-e${i}`),
          cx: 0,
          cy: 0,
          r: 1.5 + (i % 3) * 0.7,
          fill: i % 2 ? "#ffd04a" : "#ff8a1f",
        }),
      ),
      pieza(84),
      pieza(116),
      // (el contorno del bulbo va debajo de las lenguas, y el relleno encima: una sola silueta sin costuras)
      g(vivo(f0, "torso"), el("path", { d: BULBO, ...contorno })),
      g(vivo(f0, "peloAtras"), lenguas),
      g(
        vivo(f0, "torso"),
        el("path", { d: BULBO, fill: cuerpoG }),
        g(vivo(f0, "ll-dentro"), el("path", { d: DENTRO, fill: dentroG })),
        el("path", {
          d: "M52 214C52 184 66 164 82 148",
          fill: "none",
          stroke: "#fff3c4",
          "stroke-width": 4,
          "stroke-linecap": "round",
          opacity: 0.55,
        }),
        el("path", {
          d: "M148 226C146 252 130 270 104 274",
          fill: "none",
          stroke: "#c2410c",
          "stroke-width": 5,
          "stroke-linecap": "round",
          opacity: 0.25,
        }),
      ),
      g(vivo(f0, "cabeza"), g(vivo(f0, "cara"), caraNodos), signos(f0)),
      brazos,
      libroAbierto(f0, p),
    ),
    confeti(f0),
  ];
}

const R = (v: number) => Math.round(v * 1000) / 1000;

function extras(t: number, _c: unknown, f: Marco) {
  // las lenguas titilan, cada una a su ritmo (se estiran desde su base)
  LENGUAS.forEach((l, i) => {
    const sy = 1 + 0.07 * Math.sin(t * (6.1 + i * 1.7) + i * 2.1) + 0.035 * Math.sin(t * (12.7 + i) + i);
    const sx = 1 - 0.45 * (sy - 1);
    const [bx, by] = l.base;
    f[`ll-t${i}`] = {
      transform: `translate(${bx} ${by}) skewX(${R(3 * Math.sin(t * 1.9 + i))}) scale(${R(sx)} ${R(sy)}) translate(${-bx} ${-by})`,
    };
  });
  const sd = 1 + 0.06 * Math.sin(t * 8.3) + 0.03 * Math.sin(t * 15.1);
  f["ll-dentro"] = {
    transform: `translate(100 172) scale(${R(2 - sd)} ${R(sd)}) translate(-100 -172)`,
  };
  f["ll-brillo"] = {
    opacity: R(0.8 + 0.2 * Math.sin(t * 2.3)),
    transform: `translate(100 182) scale(${R(1 + 0.03 * Math.sin(t * 1.7))}) translate(-100 -182)`,
  };
  // las chispas que suben desde las puntas
  for (let i = 0; i < 6; i++) {
    const u = (t * (0.22 + (i % 3) * 0.05) + i * 0.173) % 1;
    const x = 100 + Math.sin(i * 2.7) * 34 + Math.sin(t * 2.1 + i) * 5;
    const y = 120 - u * 110;
    f[`ll-e${i}`] = {
      transform: `translate(${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10})`,
      opacity: R(Math.sin(u * Math.PI) * 0.9),
    };
  }
}

export function figuraLlama(): Figura {
  return { m: MEDIDAS_LLAMA, r: ROSTRO, vistas: VISTAS, dibujar, extras };
}

export const COLOR_LLAMA = { naranja: NARANJA, borde: borde(NARANJA) };
