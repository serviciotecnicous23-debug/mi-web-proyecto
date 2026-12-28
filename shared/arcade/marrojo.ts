/**
 * «En seco» (Éxodo 14): el pueblo cruza el mar con las aguas como muro a los dos lados, y quien juega lo guía. Lo suyo:
 * - La fila crece: hombres, mujeres, niños, ancianos y animales se unen al alcanzarlos. «No quedará ni una pezuña» (10:26).
 * - Tropezar con una roca no quita a nadie para siempre: los de atrás se rezagan, y si no se vuelve a tropezar, los alcanzan.
 * - Los carros de Faraón vienen detrás. Cada tropiezo los acerca; correr bien los aleja.
 * - Las brasas encienden la columna de fuego: mientras alumbra, las rocas no estorban y los carros no avanzan (14:24).
 *
 * La mano dice a dónde ir: 0, nada nuevo; de 1 a 201, de la orilla izquierda a la derecha.
 */
import { azarConSemilla, type Azar, type NivelBot } from "../mesa";
import type { Hechos } from "../mesa/avance";
import { entre, registra, seno, type Estado, type Inicio } from "./base";

/** El camino seco: de −`medio` a `medio`. Una persona mide 1,7 de alto. */
export const MAR = { medio: 2.45, hombro: 0.4, vista: 48, sale: -34 };
/** g gente · a animal · r roca · c algas · h charco · o ola que se sale del muro (0 izquierda, 1 derecha) · b brasa · p ayuda (0 el pandero de Miriam, 1 el viento del oriente) */
export type Tipo = "g" | "a" | "r" | "c" | "h" | "o" | "b" | "p";
export const GENTE = ["hombre", "padre", "mujer", "joven", "nino", "nina", "anciano", "anciana"] as const;
export const ANIMALES = ["oveja", "cabra", "burro", "vaca"] as const;
/** Una familia: hombre, mujer, niño y anciano. De qué parte es cada quien. */
export const parte = (k: number) => k >> 1;
export const BRASAS = 30;
/** Cuadros que dura cada cosa. */
export const DURA = { pandero: 60 * 7, viento: 60 * 6, columna: 60 * 6, tropiezo: 48, enredo: 40, rezago: 60 * 6 };

export type Cosa = { i: number; t: Tipo; k: number; x: number; z: number; r: number; x0: number; a: number; w: number; f: number; /** 0 está · 1 se tomó o se tocó · 2 quedó atrás */ ya: number };
/** `rocas`: cuántas de las rocas se quedan · `extra`: cuántas más salen entre trozo y trozo. */
type Nivel = { v: number; carros: number; rocas: number; extra: number };
export const NIVELES: Record<NivelBot, Nivel> = {
  facil: { v: 7.2, carros: 0.92, rocas: 0.62, extra: 0 },
  normal: { v: 8.6, carros: 0.975, rocas: 0.9, extra: 0.3 },
  dificil: { v: 10.2, carros: 1, rocas: 1, extra: 0.75 },
};

type Pone = (t: Tipo, x: number, z: number, k?: number, r?: number, a?: number) => void;
type Trozo = (z: number, az: Azar, pon: Pone, q: number) => number;
const CARRIL = [-1.9, -0.65, 0.65, 1.9], uno = (az: Azar, n: number) => Math.floor(az() * n), signo = (az: Azar) => (az() < 0.5 ? -1 : 1);
const alguien = (az: Azar, pon: Pone, x: number, z: number) => pon("g", x, z, uno(az, 8));
/** Los trozos del camino. Cada uno pone lo suyo desde `z` y dice cuánto ocupa. */
const TROZOS: Record<string, Trozo> = {
  curva(z, az, pon) {
    const f = az() * 6, a = 1 + az() * 0.9;
    for (let i = 0; i < 10; i++) pon("b", seno(f + i * 0.52) * a, z + i * 1.5);
    alguien(az, pon, seno(f + 5.4) * a, z + 16.5);
    if (az() < 0.5) alguien(az, pon, -seno(f + 3) * 1.8, z + 8);
    return 19;
  },
  familia(z, az, pon) {
    const l = [0, 1, 2, 3].sort(() => 0), p = signo(az);
    for (let i = 0; i < 4; i++) pon("g", CARRIL[p > 0 ? i : 3 - i] + (az() - 0.5) * 0.4, z + i * 2.6, l[i] * 2 + uno(az, 2));
    return 12;
  },
  zigzag(z, az, pon, q) {
    let s = signo(az);
    for (let i = 0; i < 4; i++, s = -s) {
      if (az() < q) pon("r", s * (0.75 + az() * 0.9), z + i * 5.4, uno(az, 2), 0.72);
      for (let j = 0; j < 3; j++) pon("b", -s * 1.45, z + i * 5.4 - 1 + j * 1.1);
    }
    alguien(az, pon, s * 1.4, z + 18.5);
    return 23;
  },
  puerta(z, az, pon, q) {
    const g = uno(az, 3) - 1;
    for (let i = 0; i < 4; i++) {
      const x = -1.95 + i * 1.3;
      if (Math.abs(x - g * 1.35) > 1 && (i !== 1 || az() < q + 0.2)) pon("r", x, z + 4 + (i % 2) * 0.3, i % 2, 0.62);
    }
    for (let j = 0; j < 6; j++) pon("b", g * 1.35, z + j * 1.4);
    if (az() < 0.5) pon("a", g * 0.8, z + 11, uno(az, 4), 0.5, 0.5);
    else alguien(az, pon, g * -0.9, z + 11);
    return 14;
  },
  charcos(z, az, pon) {
    const s = signo(az);
    pon("h", s * 1.3, z + 1, 0, 1.05);
    pon("h", -s * 1.4, z + 6, 1, 1.15);
    pon("h", s * (0.4 + az()), z + 11, 0, 0.95);
    alguien(az, pon, -s * 1.3, z + 1.5);
    alguien(az, pon, s * 1.5, z + 6.5);
    return 14;
  },
  rebano(z, az, pon) {
    const n = 4 + uno(az, 3), cual = az() < 0.65 ? 0 : 1;
    for (let i = 0; i < n; i++) pon("a", CARRIL[(i * 3 + 1) % 4] * 0.85, z + i * 1.9, cual, 0.5, 0.75);
    pon("g", signo(az) * 1.2, z + n * 1.9 + 0.8, uno(az, 2));
    return n * 1.9 + 4;
  },
  algas(z, az, pon) {
    const s = signo(az);
    pon("c", s * 1.5, z, 0, 0.8);
    pon("c", -s * 0.6, z + 4.4, 1, 0.8);
    pon("c", s * 1.3, z + 8.6, 0, 0.8);
    for (let j = 0; j < 4; j++) pon("b", -s * 1.5 + j * s * 0.75, z + j * 2.2);
    alguien(az, pon, -s * 1.5, z + 9);
    return 12;
  },
  olas(z, az, pon) {
    let s = signo(az);
    for (let i = 0; i < 3; i++, s = -s) {
      pon("o", s * 1.35, z + i * 8.5, s > 0 ? 1 : 0, 1.3);
      for (let j = 0; j < 4; j++) pon("b", -s * 1.35, z + i * 8.5 - 2.4 + j * 1.6);
    }
    alguien(az, pon, -s * 1.3, z + 21.5);
    return 25;
  },
  carga(z, az, pon, q) {
    const s = signo(az);
    pon("a", s * 1.2, z, 2, 0.5, 0.35);
    if (az() < q) pon("r", -s * 0.5, z + 3.4, 0, 0.72);
    pon("a", -s * 1.7, z + 6, 3, 0.55, 0.35);
    if (az() < q) pon("r", s * 1.1, z + 8.6, 1, 0.72);
    alguien(az, pon, -s * 0.9, z + 11);
    return 14;
  },
};
/** Lo que mide cada tramo y de qué está hecho (cada letra, un trozo; la mano de la semilla los escoge). El último es la travesía entera. */
export const TRAMOS: { largo: number; de: string[] }[] = [
  { largo: 300, de: ["curva", "familia", "familia", "charcos", "zigzag"] },
  { largo: 350, de: ["curva", "familia", "rebano", "zigzag", "puerta"] },
  { largo: 390, de: ["curva", "familia", "olas", "puerta", "puerta", "zigzag"] },
  { largo: 420, de: ["curva", "algas", "carga", "rebano", "olas", "familia"] },
  { largo: 450, de: ["zigzag", "puerta", "algas", "olas", "familia", "carga"] },
  { largo: 500, de: ["curva", "familia", "zigzag", "puerta", "charcos", "rebano", "algas", "olas", "carga"] },
  { largo: 640, de: ["curva", "familia", "familia", "zigzag", "puerta", "charcos", "rebano", "algas", "olas", "carga"] },
];

export interface EstadoMar extends Estado {
  nivel: Nivel;
  largo: number;
  cosas: Cosa[];
  /** La primera cosa que todavía no quedó atrás. */
  i: number;
  z: number;
  x: number;
  /** Dónde estaba en el cuadro de antes (la pantalla dibuja entre los dos). */
  az: number;
  ax: number;
  v: number;
  va: number;
  carros: number;
  /** Los que siguen a Moisés, en orden: 0–7 gente, 8–11 animales. */
  fila: number[];
  /** Los rezagados, y en cuántos cuadros alcanzan a la fila si no se tropieza otra vez. */
  atras: number[];
  vuelven: number;
  freno: number;
  enredo: number;
  charco: boolean;
  familia: number[];
  brasas: number;
  pandero: number;
  viento: number;
  columna: number;
  total: number;
  cuenta: Record<string, number>;
}
const suma = (e: EstadoMar, k: string, n = 1) => (e.cuenta[k] = (e.cuenta[k] ?? 0) + n);

function arma(o: Inicio, nivel: Nivel): { cosas: Cosa[]; largo: number } {
  const n = entre(Number(o.opciones?.tramo) || TRAMOS.length, 1, TRAMOS.length), q = TRAMOS[Math.floor(n) - 1], az = azarConSemilla(o.semilla), cosas: Cosa[] = [];
  const pon: Pone = (t, x, z, k = 0, r = t === "b" ? 0.55 : t === "p" ? 0.6 : 0.5, a = 0) => {
    x = entre(x, -MAR.medio + 0.2, MAR.medio - 0.2);
    cosas.push({ i: 0, t, k, x, z, r, x0: x, a, w: 0.02 + az() * 0.018, f: az() * 6, ya: 0 });
  };
  let z = 20, antes = "", ayuda = 70 + az() * 30, cual = uno(az, 2);
  while (z < q.largo - 34) {
    if (z > ayuda) {
      pon("p", CARRIL[uno(az, 4)], z + 1, cual);
      cual = 1 - cual;
      ayuda = z + 95 + az() * 40;
      z += 6;
      continue;
    }
    // no dos veces seguidas lo mismo
    let t = q.de[uno(az, q.de.length)];
    if (t === antes) t = q.de[(q.de.indexOf(t) + 1) % q.de.length];
    z += TROZOS[t](z, az, pon, nivel.rocas * (z < 90 ? 0.7 : 1)) + 4.5;
    if (z > 70 && az() < nivel.extra) pon("r", CARRIL[uno(az, 4)], z - 1.5, uno(az, 2), 0.72), (z += 3.5);
    antes = t;
  }
  cosas.sort((a, b) => a.z - b.z).forEach((c, i) => (c.i = i));
  return { cosas, largo: q.largo };
}
function tropieza(e: EstadoMar, c: Cosa) {
  e.freno = DURA.tropiezo;
  suma(e, "tropiezos");
  const n = Math.min(e.fila.length, 2 + Math.floor(e.fila.length / 10));
  if (n) {
    e.atras.push(...e.fila.splice(e.fila.length - n));
    e.vuelven = DURA.rezago;
  }
  e.sucesos.push({ t: "tropieza", x: c.x, z: c.z, n });
}
function junta(e: EstadoMar, c: Cosa) {
  const animal = c.t === "a";
  e.fila.push(animal ? 8 + c.k : c.k);
  e.puntos += animal ? 30 : 20;
  suma(e, animal ? "animales" : "gente");
  e.sucesos.push({ t: "junta", x: c.x, z: c.z, n: e.fila.length, k: animal ? ANIMALES[c.k] : GENTE[c.k] });
  if (animal) return;
  e.familia[parte(c.k)]++;
  if (e.familia.every((n) => n > 0)) {
    e.familia = e.familia.map((n) => n - 1);
    e.puntos += 150;
    suma(e, "familias");
    e.sucesos.push({ t: "familia", x: c.x, z: c.z, n: 150 });
  }
}

export const MARROJO = registra<EstadoMar>({
  id: "marrojo",
  empezar(o) {
    const nivel = NIVELES[o.nivel], { cosas, largo } = arma(o, nivel);
    return {
      fin: null, puntos: 0, n: 0, sucesos: [], nivel, largo, cosas, i: 0, z: 0, x: 0, az: 0, ax: 0, v: 0, va: 0, carros: MAR.sale, fila: [], atras: [], vuelven: 0, freno: 0, enredo: 0, charco: false,
      familia: [0, 0, 0, 0], brasas: 0, pandero: 0, viento: 0, columna: 0, total: cosas.filter((c) => c.t === "g" || c.t === "a").length, cuenta: {},
    };
  },
  cuadro(e, m) {
    if (e.fin !== null) return;
    e.n++;
    e.az = e.z;
    e.ax = e.x;
    if (m >= 1 && m <= 201) e.va = ((m - 101) / 100) * MAR.medio;
    for (const k of ["freno", "enredo", "pandero", "viento", "columna"] as const) if (e[k] > 0) e[k]--;
    const paso = e.nivel.v * (1 + (0.18 * e.z) / e.largo), quiere = paso * (e.freno ? 0.34 : e.viento ? 1.28 : 1) * (e.charco && !e.viento ? 0.6 : 1) * (e.enredo && !e.viento ? 0.66 : 1);
    e.v += (quiere - e.v) * (e.freno > DURA.tropiezo - 8 ? 0.4 : 0.07);
    e.z += e.v / 60;
    e.x += entre((e.va - e.x) * 0.28, -0.17, 0.17);
    // los carros no se alejan más de la cuenta, y con la columna encendida no avanzan
    if (!e.columna) e.carros += (paso * e.nivel.carros) / 60;
    e.carros = Math.max(e.carros, e.z + MAR.sale);
    if (e.vuelven > 0 && !--e.vuelven) {
      e.sucesos.push({ t: "alcanzan", n: e.atras.length });
      e.fila.push(...e.atras);
      e.atras = [];
    }
    let charco = false;
    const l = e.cosas;
    while (e.i < l.length && (l[e.i].ya || l[e.i].z < e.z - 3)) e.i++;
    for (let i = e.i; i < l.length && l[i].z < e.z + 24; i++) {
      const c = l[i];
      if (c.ya) continue;
      if (c.t === "g" || c.t === "a") {
        // van para allá también, más despacio; el pandero de Miriam los llama
        c.z += 1.3 / 60;
        if (e.pandero && c.z < e.z + 15) c.x += entre((e.x - c.x) * 0.09, -0.13, 0.13);
        else c.x = entre(c.x + seno(e.n * c.w + c.f) * c.a * c.w * 0.9, -MAR.medio + 0.2, MAR.medio - 0.2);
      }
      const dx = Math.abs(c.x - e.x), dz = c.z - e.z;
      if (dz < -0.9) {
        if (c.t === "g" || c.t === "a") {
          c.ya = 2;
          suma(e, "faltan");
          e.sucesos.push({ t: "paso", x: c.x, z: c.z });
        } else if (dz < -2) c.ya = 2;
        continue;
      }
      if (c.t === "o") {
        // la ola tapa medio camino: enreda y empuja para el otro lado
        if (dx < c.r + 0.12 && Math.abs(dz) < 1.5) {
          if (!e.viento) (e.enredo = DURA.enredo), (e.va = entre(e.va + (c.k ? -0.6 : 0.6), -MAR.medio, MAR.medio));
          c.ya = 1;
          e.sucesos.push({ t: "ola", x: c.x, z: c.z });
        }
        continue;
      }
      if (c.t === "h") {
        const q = dx / (c.r + 0.1), y = dz / (c.r * 1.2);
        if (q * q + y * y < 1) {
          if (!e.charco) e.sucesos.push({ t: "charco", x: e.x, z: e.z });
          charco = true;
        }
        continue;
      }
      if (dz > 0.62 || dx > c.r + (c.t === "r" ? MAR.hombro * 0.5 : MAR.hombro)) continue;
      if (c.t === "r") {
        c.ya = 1;
        if (e.columna) (e.puntos += 25), e.sucesos.push({ t: "rompe", x: c.x, z: c.z, n: 25 });
        else tropieza(e, c);
      } else if (c.t === "c") {
        c.ya = 1;
        if (!e.columna && !e.viento) (e.enredo = DURA.enredo), e.sucesos.push({ t: "enreda", x: c.x, z: c.z });
      } else if (c.t === "b") {
        c.ya = 1;
        e.puntos += 5;
        suma(e, "brasas");
        if (!e.columna && ++e.brasas >= BRASAS) {
          e.brasas = 0;
          e.columna = DURA.columna;
          suma(e, "columnas");
          e.sucesos.push({ t: "columna" });
        } else e.sucesos.push({ t: "brasa", x: c.x, z: c.z, n: e.brasas });
      } else if (c.t === "p") {
        c.ya = 1;
        if (c.k) e.viento = DURA.viento;
        else e.pandero = DURA.pandero;
        suma(e, "ayudas");
        e.sucesos.push({ t: c.k ? "viento" : "pandero", x: c.x, z: c.z });
      } else {
        c.ya = 1;
        junta(e, c);
      }
    }
    e.charco = charco;
    if (e.z >= e.largo) {
      e.fin = 1;
      e.puntos += e.fila.length * 10 + (e.cuenta.tropiezos ? 0 : 500);
      e.sucesos.push({ t: "llego", n: e.fila.length });
    } else if (e.carros >= e.z - 1.2) {
      e.fin = e.z >= e.largo * 0.6 ? 0.5 : 0;
      e.sucesos.push({ t: "alcanzado" });
    }
  },
  hechos(e) {
    const { tropiezos = 0, faltan = 0, ...c } = e.cuenta, h: Hechos = { gano: e.fin ?? 0, marca: e.puntos, ...c };
    if (e.fin === 1) {
      h.pueblo = e.fila.length;
      h.tropiezos = tropiezos;
      if (!tropiezos) h.sinCaer = 1;
      if (!faltan && !e.atras.length) h.todos = 1;
    }
    return h;
  },
});
