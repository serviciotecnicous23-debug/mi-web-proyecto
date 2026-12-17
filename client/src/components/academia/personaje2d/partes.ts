// Las piezas que comparten todos los personajes 2D: ojos, cejas, boca, mejillas, manos, brazos, el libro, los signos
// sobre la cabeza y el confeti. Lo que se mueve lleva data-r y toma sus atributos del primer cuadro (./rig).
// Ojo con las formas: nada que parezca una cruz (las chispas son estrellas de cinco puntas, los rayos van en número
// impar y el libro abierto no lleva adornos).
import { CONFETI, type Marco, type P, type Rostro } from "./rig";
import { borde, claro, el, g, oscuro, type Hijo, type Nodo, type Pinceles } from "./svg";
import type { Mano } from "./estados";

/** Los atributos de una pieza que se mueve, con su marca. */
export const vivo = (f0: Marco, ref: string) => ({
  "data-r": ref,
  ...(f0[ref] ?? {}),
});

const R = (v: number) => Math.round(v * 100) / 100;

/** Una estrella de cinco puntas (nunca de cuatro: parecería una cruz). */
export function estrella(cx: number, cy: number, r1: number, r2 = r1 * 0.46, giro = -90): string {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? r2 : r1;
    const a = ((giro + i * 36) * Math.PI) / 180;
    d += `${i ? "L" : "M"}${R(cx + r * Math.cos(a))} ${R(cy + r * Math.sin(a))}`;
  }
  return d + "Z";
}

/** Un dedo: una cápsula de (x, y) hacia (x2, y2). */
function dedo(x: number, y: number, x2: number, y2: number, ancho = 3.1): string {
  const dx = x2 - x;
  const dy = y2 - y;
  const l = Math.hypot(dx, dy) || 1;
  const nx = (-dy / l) * (ancho / 2);
  const ny = (dx / l) * (ancho / 2);
  const kx = (dx / l) * ancho * 0.72;
  const ky = (dy / l) * ancho * 0.72;
  return `M${R(x + nx)} ${R(y + ny)}L${R(x2 + nx)} ${R(y2 + ny)}C${R(x2 + nx + kx)} ${R(y2 + ny + ky)} ${R(x2 - nx + kx)} ${R(y2 - ny + ky)} ${R(x2 - nx)} ${R(y2 - ny)}L${R(x - nx)} ${R(y - ny)}Z`;
}

// ---------------------------------------------------------------- la cara

const CEJA_GRUESA = "M-9 1.8C-5 -1.2 2 -3.4 8.6 -2.2C10.2 -1.8 10.4 1.8 8.6 2.2C2.4 1.6 -4 2.6 -8.4 3.2C-9.7 3.3 -9.9 2.3 -9 1.8Z";
const CEJA_FINA = "M-9 2.2C-5 -0.8 2 -2.6 8.6 -1.4C9.8 -1.1 9.9 0.9 8.6 1.1C2.4 0.6 -4 1.8 -8.4 3C-9.5 3.2 -9.7 2.6 -9 2.2Z";

export type ColoresCara = {
  iris: string;
  linea: string;
  ceja: string;
  cejaFina?: boolean;
  rubor?: string;
  boca?: string;
};

export function cara(f0: Marco, p: Pinceles, r: Rostro, c: ColoresCara): Nodo[] {
  const blanco = p.paradas(
    "l",
    [
      [0, "#ded6dc"],
      [0.42, "#ffffff"],
      [1, "#f4efee"],
    ],
    { x1: 0, y1: 0, x2: 0, y2: 1 },
  );
  const ir = r.rx * 0.8;
  const iris = p.paradas(
    "r",
    [
      [0, claro(c.iris, 0.45)],
      [0.5, c.iris],
      [1, oscuro(c.iris, 0.5)],
    ],
    { cx: 0.5, cy: 0.7, r: 0.62 },
  );
  const ojo = (k: string, [ex, ey]: P): Nodo[] => {
    const recorte = p.recorte(el("path", vivo(f0, `${k}-reg`)));
    return [
      g(
        vivo(f0, `${k}-ab`),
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
              cy: ey,
              r: ir,
              fill: iris,
              stroke: oscuro(c.iris, 0.6),
              "stroke-width": 0.9,
            }),
            el("circle", {
              cx: ex,
              cy: ey + 0.3,
              r: ir * 0.5,
              fill: "#150a06",
            }),
            el("circle", {
              cx: ex + ir * 0.38,
              cy: ey - ir * 0.42,
              r: ir * 0.34,
              fill: "#ffffff",
            }),
            el("circle", {
              cx: ex - ir * 0.36,
              cy: ey + ir * 0.42,
              r: ir * 0.15,
              fill: "#ffffff",
              opacity: 0.9,
            }),
          ),
          // (la sombra del párpado sobre el ojo le da hondura)
          el("path", {
            ...vivo(f0, `${k}-tapa`),
            fill: "none",
            stroke: "#3a2422",
            "stroke-opacity": 0.2,
            "stroke-width": 4.6,
            transform: "translate(0 1.8)",
          }),
        ),
        el("path", {
          ...vivo(f0, `${k}-baj`),
          fill: "none",
          stroke: c.linea,
          "stroke-width": 1.1,
          "stroke-linecap": "round",
        }),
        el("path", {
          ...vivo(f0, `${k}-tapa`),
          fill: "none",
          stroke: c.linea,
          "stroke-width": 2.7,
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        }),
      ),
      el("path", {
        ...vivo(f0, `${k}-fe`),
        d: `M${R(ex - r.rx * 0.86)} ${R(ey + 2.4)}Q${ex} ${R(ey - r.ry * 0.8)} ${R(ex + r.rx * 0.86)} ${R(ey + 2.4)}`,
        fill: "none",
        stroke: c.linea,
        "stroke-width": 2.8,
        "stroke-linecap": "round",
      }),
    ];
  };
  const ceja = c.cejaFina ? CEJA_FINA : CEJA_GRUESA;
  const recBoca = p.recorte(el("path", vivo(f0, "boca-c")));
  const rubor = p.paradas(
    "r",
    [
      [0, c.rubor ?? "#ff7c74", 0.9],
      [1, c.rubor ?? "#ff7c74", 0],
    ],
    { cx: 0.5, cy: 0.5, r: 0.5 },
  );
  const [ax, ay] = r.ojoA;
  const [bx, by] = r.ojoB;
  return [
    g(
      vivo(f0, "rubor"),
      el("ellipse", {
        cx: ax - 4,
        cy: ay + r.ry + 3.5,
        rx: r.rx * 0.95,
        ry: r.ry * 0.5,
        fill: rubor,
      }),
      el("ellipse", {
        cx: bx + 4,
        cy: by + r.ry + 3.5,
        rx: r.rx * 0.95,
        ry: r.ry * 0.5,
        fill: rubor,
      }),
    ),
    ...ojo("ojoA", r.ojoA),
    ...ojo("ojoB", r.ojoB),
    el("path", { ...vivo(f0, "cejaA"), d: ceja, fill: c.ceja }),
    el("path", { ...vivo(f0, "cejaB"), d: ceja, fill: c.ceja }),
    el("path", { ...vivo(f0, "boca"), fill: c.boca ?? "#5b1c19" }),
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
      stroke: c.linea,
      "stroke-width": 2.2,
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    }),
  ];
}

// ---------------------------------------------------------------- las manos

/** Las formas de la mano, con la muñeca en (0, 0): las que siguen al antebrazo van hacia abajo; las fijas, hacia arriba. */
function formaMano(m: Mano, piel: string, linea: string): Nodo[] {
  const lleno = {
    fill: piel,
    stroke: linea,
    "stroke-width": 1.5,
    "stroke-linejoin": "round",
  };
  const raya = {
    fill: "none",
    stroke: linea,
    "stroke-width": 1,
    "stroke-linecap": "round",
    opacity: 0.75,
  };
  switch (m) {
    case "suelta":
      return [
        el("path", {
          d: "M4.6 2.6C8.2 3.2 9.4 7 7.6 9C6.4 10.2 4.8 9.2 4.4 7.6Z",
          ...lleno,
        }),
        el("path", {
          d: "M-5.4 0C-6.4 4 -6.6 9.5 -4.6 12.6C-2.8 15.2 2.2 15.4 4.4 12.8C6.2 10.6 6.2 4.4 5.2 0Z",
          ...lleno,
        }),
        el("path", { d: "M-1.9 10L-2 14.2M1.3 10.4L1.4 14.4", ...raya }),
      ];
    case "abierta":
      return [
        el("path", { d: dedo(5, 3, 9.8, 8.6), ...lleno }),
        el("path", { d: dedo(-4.2, 8, -5.4, 15.6), ...lleno }),
        el("path", { d: dedo(-1.4, 8.4, -1.7, 17.8), ...lleno }),
        el("path", { d: dedo(1.4, 8.4, 1.8, 17.4), ...lleno }),
        el("path", { d: dedo(4, 8, 5.2, 15), ...lleno }),
        el("path", {
          d: "M-5.6 0C-6.4 3.6 -6.2 7.8 -4.8 10.2L4.8 10.2C6.2 7.8 6.4 3.6 5.6 0Z",
          ...lleno,
          stroke: "none",
        }),
        el("path", {
          d: "M-5.6 0C-6.4 3.6 -6.2 7.8 -5.4 9.6M5.6 0C6.4 3.6 6.2 7.8 5.4 9.6",
          fill: "none",
          stroke: linea,
          "stroke-width": 1.5,
        }),
      ];
    case "saluda":
      return [
        el("path", { d: dedo(5.2, -3, 10.6, -7.6), ...lleno }),
        el("path", { d: dedo(-4.4, -8.6, -6.6, -16.4), ...lleno }),
        el("path", { d: dedo(-1.5, -9.2, -2.2, -19.2), ...lleno }),
        el("path", { d: dedo(1.5, -9.2, 2.2, -18.8), ...lleno }),
        el("path", { d: dedo(4.4, -8.6, 6.4, -15.6), ...lleno }),
        el("path", {
          d: "M-5.8 0C-6.6 -3.6 -6.4 -7.8 -5 -10.4L5 -10.4C6.4 -7.8 6.6 -3.6 5.8 0Z",
          ...lleno,
          stroke: "none",
        }),
        el("path", {
          d: "M-5.8 0C-6.6 -3.6 -6.4 -7.8 -5.4 -9.8M5.8 0C6.6 -3.6 6.4 -7.8 5.4 -9.8",
          fill: "none",
          stroke: linea,
          "stroke-width": 1.5,
        }),
      ];
    case "puno":
      return [
        el("path", {
          d: "M-5.6 0C-6.8 3 -6.8 10 -5.2 12.2C-3 14 3 14 5.2 12.2C6.8 10 6.8 3 5.6 0Z",
          ...lleno,
        }),
        el("path", { d: "M-3.2 12.6L-3 9M0 13.4L0 9.6M3.2 12.6L3 9", ...raya }),
        el("path", {
          d: "M5.4 3C8.4 4 8.4 8.4 5.4 9.4",
          fill: piel,
          stroke: linea,
          "stroke-width": 1.3,
        }),
      ];
    case "indice":
      return [
        el("path", { d: dedo(-3.2, 10, -3.6, 21.5), ...lleno }),
        el("path", {
          d: "M-5.6 0C-6.8 3 -6.8 10 -5.2 12.2C-3 14 3 14 5.2 12.2C6.8 10 6.8 3 5.6 0Z",
          ...lleno,
        }),
        el("path", { d: "M0 13.4L0 9.6M3.2 12.6L3 9", ...raya }),
      ];
    case "pulgar":
      return [
        el("path", { d: dedo(-2.6, 1, -2.8, -9.6, 4.3), ...lleno }),
        el("path", {
          d: "M-6.4 -1C-7.2 2 -6.8 9 -4.4 10.6C-1 12.2 4 11.8 6 9.6C7.4 7.6 7.2 1.4 5.8 -1Z",
          ...lleno,
        }),
        el("path", {
          d: "M-4.6 2.8L4.8 2.8M-4.6 5.8L4.8 5.8M-4.2 8.6L4.4 8.6",
          ...raya,
        }),
      ];
    case "junta":
      return [
        el("path", {
          d: "M0 2C-3.6 2 -5.8 -2 -5.8 -7.4C-5.8 -12.4 -3.4 -17.2 0 -18.4Z",
          ...lleno,
        }),
        el("path", {
          d: "M-1.8 -15.6L-1.6 -9.6M-3.8 -12.4L-3.6 -7.6",
          ...raya,
        }),
      ];
  }
}

export const MANOS_TODAS: readonly Mano[] = ["suelta", "abierta", "saluda", "puno", "indice", "pulgar", "junta"];

/** Lo que lleva en la mano: queda derecho (no gira con la mano); `detras` va tras los dedos y `delante` encima. */
export type Objeto = { detras?: Nodo[]; delante?: Nodo[] };

/** Una mano con todas sus formas (se ve la que pide el estado) y lo que lleva (solo la mano A). */
export function mano(f0: Marco, k: "A" | "B", piel: string, objeto?: Objeto): Nodo {
  const linea = borde(piel);
  const fija = (n?: Nodo[]) => (n?.length ? g(vivo(f0, `mano${k}-fija`), g(vivo(f0, "objeto"), n)) : null);
  return g(
    {},
    fija(objeto?.detras),
    g(
      vivo(f0, `mano${k}`),
      MANOS_TODAS.map((m) => g(vivo(f0, `mano${k}-${m}`), formaMano(m, piel, linea))),
    ),
    fija(objeto?.delante),
  );
}

export type Manga = {
  /** El color de la manga (o de todo el brazo, si no tiene manga). */
  manga: string;
  piel: string;
  /** Manga larga hasta la muñeca; corta: el brazo es de piel y la manga cubre la parte de arriba. */
  larga: boolean;
  grosor: readonly [number, number];
  /** El puño de la manga larga. */
  puno?: string;
  /** El filo de la manga corta. */
  filo?: string;
};

/** Un brazo: el borde abajo y el relleno encima (el codo no deja costura), una luz a lo largo y la mano. */
export function brazo(f0: Marco, k: "A" | "B", o: Manga, laMano: Nodo): Hijo[] {
  const [g1, g2] = o.grosor;
  const tapa = { "stroke-linecap": "round" as const };
  const arriba = o.larga ? o.manga : o.piel;
  const abajo = o.larga ? o.manga : o.piel;
  return [
    el("line", {
      ...vivo(f0, `br${k}-h-o`),
      stroke: borde(arriba),
      "stroke-width": g1 + 2.8,
      ...tapa,
    }),
    el("line", {
      ...vivo(f0, `br${k}-a-o`),
      stroke: borde(abajo),
      "stroke-width": g2 + 2.8,
      ...tapa,
    }),
    el("line", {
      ...vivo(f0, `br${k}-h`),
      stroke: arriba,
      "stroke-width": g1,
      ...tapa,
    }),
    el("line", {
      ...vivo(f0, `br${k}-a`),
      stroke: abajo,
      "stroke-width": g2,
      ...tapa,
    }),
    el("line", {
      ...vivo(f0, `br${k}-a-l`),
      stroke: claro(abajo, 0.4),
      "stroke-width": g2 * 0.26,
      "stroke-opacity": 0.55,
      transform: "translate(-2.2 -0.4)",
      ...tapa,
    }),
    o.larga
      ? el("line", {
          ...vivo(f0, `br${k}-h-l`),
          stroke: claro(arriba, 0.4),
          "stroke-width": g1 * 0.26,
          "stroke-opacity": 0.55,
          transform: "translate(-2.4 -0.4)",
          ...tapa,
        })
      : [
          // (la manga corta: recta en el filo y redonda en el hombro)
          el("line", {
            ...vivo(f0, `br${k}-m`),
            stroke: borde(o.manga),
            "stroke-width": g1 + 5.6,
            "stroke-linecap": "butt",
          }),
          el("circle", {
            ...vivo(f0, `br${k}-ho`),
            r: (g1 + 5.6) / 2,
            fill: borde(o.manga),
          }),
          el("line", {
            ...vivo(f0, `br${k}-m`),
            stroke: o.manga,
            "stroke-width": g1 + 3,
            "stroke-linecap": "butt",
          }),
          el("circle", {
            ...vivo(f0, `br${k}-ho`),
            r: (g1 + 3) / 2,
            fill: o.manga,
          }),
          el("line", {
            ...vivo(f0, `br${k}-mf`),
            stroke: o.filo ?? claro(o.manga, 0.3),
            "stroke-width": g1 + 3,
            "stroke-linecap": "butt",
          }),
        ],
    o.larga && o.puno
      ? el("circle", {
          ...vivo(f0, `br${k}-pu`),
          r: g2 / 2 + 0.9,
          fill: o.puno,
          stroke: borde(o.puno),
          "stroke-width": 1.2,
        })
      : null,
    laMano,
  ].flat();
}

// ---------------------------------------------------------------- el libro abierto, los signos y el confeti

export function libroAbierto(f0: Marco, p: Pinceles): Nodo {
  const tapa = "#7a3f22";
  const hoja = p.lineal("#fffaf0", "#efe3c8", 0.5, 0, 0.5, 1);
  const renglones = [-5, -1.5, 2, 5.5].map((y) => `M-15 ${y}C-10 ${y - 1.2} -5 ${y - 1} -2.4 ${y + 0.4}M2.4 ${y + 0.4}C5 ${y - 1} 10 ${y - 1.2} 15 ${y}`).join("");
  return g(
    vivo(f0, "libro"),
    el("path", {
      d: "M-20.5 -9.6C-12 -12 -3 -11.4 0 -9.4C3 -11.4 12 -12 20.5 -9.6L20.5 12.6C12 10.6 3 11 0 13C-3 11 -12 10.6 -20.5 12.6Z",
      fill: tapa,
      stroke: borde(tapa),
      "stroke-width": 1.4,
    }),
    el("path", {
      d: "M-18.6 -10.6C-11 -12.8 -3.4 -12.2 0 -10V11C-3.4 9 -11 8.6 -18.6 10.4Z",
      fill: hoja,
      stroke: "#b79d78",
      "stroke-width": 0.9,
    }),
    el("path", {
      d: "M18.6 -10.6C11 -12.8 3.4 -12.2 0 -10V11C3.4 9 11 8.6 18.6 10.4Z",
      fill: hoja,
      stroke: "#b79d78",
      "stroke-width": 0.9,
    }),
    el("path", {
      d: renglones,
      fill: "none",
      stroke: "#a89474",
      "stroke-width": 0.8,
      "stroke-linecap": "round",
      opacity: 0.75,
    }),
    el("path", { d: "M0 -10V11", stroke: "#9c8160", "stroke-width": 1 }),
  );
}

export function signos(f0: Marco): Nodo[] {
  const linea = "#3b2416";
  const sig = (s: string, ...h: Nodo[]) => g(vivo(f0, `sig-${s}`), h);
  return [
    sig(
      "exclama",
      el("path", {
        d: "M-2.4 -16C-2.6 -19 2.6 -19 2.4 -16L1.4 -2.4C1.2 -0.6 -1.2 -0.6 -1.4 -2.4Z",
        fill: "#ffb020",
        stroke: linea,
        "stroke-width": 1.4,
        "stroke-linejoin": "round",
      }),
      el("circle", {
        cx: 0,
        cy: 3.6,
        r: 2.4,
        fill: "#ffb020",
        stroke: linea,
        "stroke-width": 1.4,
      }),
      el("path", {
        d: "M-8 -12L-11.6 -15.6M8 -12L11.6 -15.6M-9 -3L-13 -3",
        stroke: "#ffb020",
        "stroke-width": 2.2,
        "stroke-linecap": "round",
      }),
    ),
    sig(
      "piensa",
      el("circle", {
        cx: -10,
        cy: 10,
        r: 1.8,
        fill: "#fff",
        stroke: linea,
        "stroke-width": 1.1,
      }),
      el("circle", {
        cx: -6,
        cy: 4.6,
        r: 2.8,
        fill: "#fff",
        stroke: linea,
        "stroke-width": 1.2,
      }),
      el("path", {
        d: "M-6 -6C-9 -12 -2 -17 3 -14C6 -18 14 -16 13 -10C18 -8 16 -1 11 -1C9 3 1 3 0 0C-5 2 -10 -1 -6 -6Z",
        fill: "#fff",
        stroke: linea,
        "stroke-width": 1.3,
        "stroke-linejoin": "round",
      }),
      el("circle", { cx: 0.5, cy: -7, r: 1.4, fill: linea }),
      el("circle", { cx: 4.5, cy: -7, r: 1.4, fill: linea }),
      el("circle", { cx: 8.5, cy: -7, r: 1.4, fill: linea }),
    ),
    sig(
      "chispas",
      el("path", {
        d: estrella(0, -6, 7.5),
        fill: "#ffd23f",
        stroke: "#c98a00",
        "stroke-width": 1.1,
        "stroke-linejoin": "round",
      }),
      el("path", {
        d: estrella(-11, 4, 4.4),
        fill: "#ffe680",
        stroke: "#c98a00",
        "stroke-width": 0.9,
        "stroke-linejoin": "round",
      }),
      el("path", {
        d: estrella(10, 6, 3.4),
        fill: "#ffe680",
        stroke: "#c98a00",
        "stroke-width": 0.8,
        "stroke-linejoin": "round",
      }),
      el("circle", { cx: 12, cy: -10, r: 1.4, fill: "#ffd23f" }),
    ),
    sig(
      "notas",
      el("path", {
        d: "M-6 -14L-6 2",
        stroke: "#6d4bd8",
        "stroke-width": 1.8,
        "stroke-linecap": "round",
      }),
      el("ellipse", {
        cx: -8.6,
        cy: 2.6,
        rx: 3.6,
        ry: 2.6,
        transform: "rotate(-20 -8.6 2.6)",
        fill: "#6d4bd8",
      }),
      el("path", {
        d: "M-6 -14C-2 -12 -1 -9 -2.4 -6",
        fill: "none",
        stroke: "#6d4bd8",
        "stroke-width": 1.8,
        "stroke-linecap": "round",
      }),
      el("path", {
        d: "M5 -10L5 4M13 -12L13 2M5 -10L13 -12M5 -7L13 -9",
        stroke: "#2f8fd8",
        "stroke-width": 1.7,
        "stroke-linecap": "round",
      }),
      el("ellipse", {
        cx: 2.6,
        cy: 4.4,
        rx: 3.2,
        ry: 2.4,
        transform: "rotate(-20 2.6 4.4)",
        fill: "#2f8fd8",
      }),
      el("ellipse", {
        cx: 10.6,
        cy: 2.4,
        rx: 3.2,
        ry: 2.4,
        transform: "rotate(-20 10.6 2.4)",
        fill: "#2f8fd8",
      }),
    ),
    sig(
      "idea",
      el("path", {
        d: "M0 -16C6.6 -16 10 -11 10 -6.4C10 -2 6.6 0.4 5 3H-5C-6.6 0.4 -10 -2 -10 -6.4C-10 -11 -6.6 -16 0 -16Z",
        fill: "#ffe46b",
        stroke: "#b88700",
        "stroke-width": 1.3,
      }),
      el("path", {
        d: "M-4.4 4.4H4.4M-3.6 7H3.6",
        stroke: "#6b6b6b",
        "stroke-width": 2,
        "stroke-linecap": "round",
      }),
      el("path", {
        d: "M0 -21V-24.6M-11 -15L-13.8 -17.4M11 -15L13.8 -17.4M-14 -5H-17.4M14 -5H17.4",
        stroke: "#ffc31f",
        "stroke-width": 1.8,
        "stroke-linecap": "round",
      }),
    ),
  ];
}

const COLORES_CONFETI = ["#f59e0b", "#ef4444", "#22c55e", "#3b82f6", "#a855f7", "#ec4899", "#eab308"];

export function confeti(f0: Marco): Nodo {
  const piezas: Nodo[] = [];
  for (let i = 0; i < CONFETI; i++) {
    const color = COLORES_CONFETI[i % COLORES_CONFETI.length];
    piezas.push(
      g(
        vivo(f0, `cf${i}`),
        i % 3 === 0
          ? el("circle", { cx: 0, cy: 0, r: 1.9, fill: color })
          : el("rect", {
              x: -2.6,
              y: -1.4,
              width: 5.2,
              height: 2.8,
              rx: 0.8,
              fill: color,
            }),
      ),
    );
  }
  return g(vivo(f0, "confeti"), piezas);
}

/** La sombra en el piso, que se achica cuando salta. */
export function piso(f0: Marco, p: Pinceles, [x, y]: P, rx: number): Nodo {
  const sombra = p.paradas(
    "r",
    [
      [0, "#2a160c", 0.38],
      [0.7, "#2a160c", 0.16],
      [1, "#2a160c", 0],
    ],
    { cx: 0.5, cy: 0.5, r: 0.5 },
  );
  return el("ellipse", {
    ...vivo(f0, "piso"),
    cx: x,
    cy: y,
    rx,
    ry: rx * 0.15,
    fill: sombra,
  });
}

/** El fondo suave detrás (sin él, el personaje queda solo sobre lo que haya). */
export function fondoSuave(p: Pinceles, oscuroModo: boolean, [x, y]: P, r: number): Nodo {
  const c = oscuroModo
    ? p.paradas(
        "r",
        [
          [0, "#6b3d17", 0.55],
          [0.6, "#3c2312", 0.3],
          [1, "#1c120c", 0],
        ],
        { cx: 0.5, cy: 0.5, r: 0.5 },
      )
    : p.paradas(
        "r",
        [
          [0, "#fff1d6", 1],
          [0.6, "#ffe0ad", 0.55],
          [1, "#ffd08a", 0],
        ],
        { cx: 0.5, cy: 0.5, r: 0.5 },
      );
  return el("circle", { cx: x, cy: y, r, fill: c });
}
