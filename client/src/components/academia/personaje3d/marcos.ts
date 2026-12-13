// Los marcos de la foto del personaje (v7, docs/academia-personaje-comparativa.md): cómo se dibuja cada uno alrededor
// de la foto en las clasificaciones y en el perfil. Aquí solo van los datos (colores y adornos); el dibujo lo hace
// `MarcoDeFoto` en ./index.tsx, en SVG, sin imágenes.
// Nada que parezca una cruz: los adornos van en número impar (estrellas, llamas), en hojas a los dos lados o en muchos
// rayos finos que no caen sobre los ejes (lo cuida marcos.test.ts).

export type AdornoMarco = "nada" | "vetas" | "gema" | "estrellas" | "olivo" | "llamas" | "rayos";

export type DibujoMarco = {
  /** Los colores del aro, de arriba a la izquierda hacia abajo a la derecha (el brillo del metal o de la madera). */
  aro: readonly string[];
  /** El grosor del aro, sobre 100 (100 es el ancho de la foto). */
  grosor: number;
  adorno: AdornoMarco;
  /** El color de la gema de abajo (con el adorno `gema`). */
  gema?: string;
  /** Cuántos adornos: estrellas o llamas alrededor, rayos, u hojas por lado en el olivo. */
  cuantos?: number;
  /** El resplandor de afuera (las legendarias). */
  halo?: string;
};

export const DIBUJO_MARCO: Readonly<Record<string, DibujoMarco>> = {
  "marco:cedro": { aro: ["#4a2c14", "#9a6534", "#c08a52", "#6e4320", "#a8723f"], grosor: 8, adorno: "vetas" },
  "marco:cobre": { aro: ["#6e3a1c", "#d08a55", "#f6c39b", "#a85a2c", "#e3a072"], grosor: 8, adorno: "nada" },
  "marco:plata": { aro: ["#68717d", "#e6eaef", "#a0a9b5", "#ffffff", "#87919e"], grosor: 8, adorno: "nada" },
  "marco:estrellas": { aro: ["#121a42", "#2c3c8c", "#1a2462", "#3d52ad"], grosor: 11, adorno: "estrellas", cuantos: 5 },
  "marco:olivo": { aro: ["#8a6510", "#f1d47a", "#b88a1a", "#fff0b8"], grosor: 5, adorno: "olivo", cuantos: 7 },
  "marco:zafiro": { aro: ["#0b2a6b", "#3f7fe8", "#16388f", "#a9ccff", "#1d4fc4"], grosor: 9, adorno: "gema", gema: "#1f5fd6" },
  "marco:oro": { aro: ["#8a5d0c", "#f6d36b", "#c9971c", "#fff3b8", "#b07d12"], grosor: 9, adorno: "gema", gema: "#b3122e" },
  "marco:llamas": { aro: ["#7a1d06", "#e2531a", "#ffb347", "#c2410c"], grosor: 8, adorno: "llamas", cuantos: 11, halo: "#ff7a1a" },
  "marco:gloria": { aro: ["#a77b14", "#fff1b0", "#d4a62a", "#fffbe6", "#b8891c"], grosor: 8, adorno: "rayos", cuantos: 26, halo: "#ffd75e" },
};

/**
 * El ángulo del rayo `k` de `n` (en grados): repartidos parejo y corridos un cuarto de su espacio, así ninguno cae sobre
 * los ejes (arriba, abajo ni a los lados) y no se forma una cruz.
 */
export const anguloRayo = (k: number, n: number) => (k * 360) / n + 90 / n;

/** Un punto del círculo de radio `r` (centro en 50, 50) en el ángulo `grados`, contado desde arriba y a la derecha. */
export function puntoMarco(r: number, grados: number): [number, number] {
  const t = (grados * Math.PI) / 180;
  return [50 + r * Math.sin(t), 50 - r * Math.cos(t)];
}

/** Un arco del círculo de radio `r` entre dos ángulos (contados desde arriba, a la derecha), para un `path`. */
export function arcoMarco(r: number, desde: number, hasta: number): string {
  const [x0, y0] = puntoMarco(r, desde);
  const [x1, y1] = puntoMarco(r, hasta);
  const grande = ((hasta - desde + 360) % 360) > 180 ? 1 : 0;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${grande} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

/** Una estrella de cinco puntas centrada en (cx, cy), para un `path`. */
export function estrellaMarco(cx: number, cy: number, r: number): string {
  const puntos: string[] = [];
  for (let i = 0; i < 10; i++) {
    const [x, y] = puntoMarco(i % 2 ? r * 0.45 : r, i * 36);
    puntos.push(`${(x - 50 + cx).toFixed(2)} ${(y - 50 + cy).toFixed(2)}`);
  }
  return `M${puntos.join("L")}Z`;
}

/**
 * Las hojas de la corona de olivo: dos ramas que suben desde abajo por los dos lados y se abren arriba. Cada hoja, su
 * centro, su largo y su giro (en grados, como `rotate` de SVG).
 */
export function hojasOlivo(porLado: number): { x: number; y: number; largo: number; giro: number; clara: boolean }[] {
  const out: { x: number; y: number; largo: number; giro: number; clara: boolean }[] = [];
  for (const lado of [1, -1]) {
    for (let k = 0; k < porLado; k++) {
      const t = porLado > 1 ? k / (porLado - 1) : 0;
      // de cerca de abajo (180°) a arriba de los lados (a 48° de lo alto)
      const g = 180 - lado * (16 + t * 116);
      const rad = (g * Math.PI) / 180;
      // la dirección de la rama hacia arriba y la de afuera
      const dx = lado > 0 ? -Math.cos(rad) : Math.cos(rad);
      const dy = lado > 0 ? -Math.sin(rad) : Math.sin(rad);
      const ox = Math.sin(rad);
      const oy = -Math.cos(rad);
      // una hoja hacia afuera y la siguiente hacia adentro, inclinadas
      const inclina = ((k % 2 ? -1 : 1) * 32 * Math.PI) / 180;
      const fx = dx * Math.cos(inclina) + ox * Math.sin(inclina);
      const fy = dy * Math.cos(inclina) + oy * Math.sin(inclina);
      const largo = 6.4 * (1 - 0.3 * t);
      const [sx, sy] = puntoMarco(50, g);
      out.push({ x: sx + fx * largo * 0.55, y: sy + fy * largo * 0.55, largo, giro: (Math.atan2(fy, fx) * 180) / Math.PI, clara: k % 2 === 1 });
    }
  }
  return out;
}
