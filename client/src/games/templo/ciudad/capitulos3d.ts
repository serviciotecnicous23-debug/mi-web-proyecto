/**
 * Lo que se ve en la ciudad de la historia de la temporada (shared/capitulos.ts; las cuentas las da el servidor):
 * - Capítulo 1: las tres torres nuevas del muro del oriente, que suben con la meta de toda la ciudad.
 * - Capítulo 2: el conducto de Ezequías, de la fuente de Gihón al estanque de Siloé. Las estacas marcan por dónde irá;
 *   la zanja avanza con la meta y el agua la sigue; cuando se cumple, el estanque se llena.
 * - Capítulo 3: el campamento de los asirios en el monte, el Rabsaces gritando frente a la puerta (con palabras de
 *   2 Reyes 18), el rey Ezequías orando arriba de la escalinata y el pueblo que ora al pie (más gente cuanto más
 *   avanza la meta).
 * - Capítulo 4: el campamento vacío y la plaza de fiesta; en la fiesta, los cantores en la escalinata y el pueblo
 *   que alaba.
 * Cuando la temporada cuenta otra historia, de esta solo quedan en pie las obras que la ciudad terminó la última vez
 * que se contó (las torres y el conducto con su agua): lo que se levanta, queda.
 * Todo se dibuja con figuras simples unidas en pocas mallas, como el resto de la ciudad. Nada con forma de cruz.
 */
import * as THREE from "three";
import { C, GeoBuilder } from "../three/builder";
import { tonoDe } from "../three/pinturas";
import { Telas } from "../three/telas";
import { Crowd, Figure, leviteColors, newRig, randomVisitor, type CrowdHandle, type Rig } from "../three/characters";
import { jar, pisoConTono } from "../three/structures";
import type { Overlay } from "../three/overlay";
import { K, alturaTerreno, liberar, meshes, torreDeSillares } from "./escenario";
import { Lienzo, azarDe } from "./muros-casa";
import { ventanaMat } from "./casas3d";
import { fuegosDe, mallaDeLuz } from "../three/llamas";
import { titila, type Fuego } from "../three/luces";
import { albardilla, bloque, cesta, escaleraDeMano, fogata, maceta, piedraSuelta } from "./piezas";
import * as P from "./plano";
import { SENAQUERIB, arcoDeTemporada, type CapitulosVista } from "@shared/capitulos";
import { rotular } from "../iconos";

const Y = P.SUELO;

/** A dónde va la cámara de cine para mostrar un capítulo: el lugar, hacia dónde mira, cuánto dura, cuánto se inclina y a cuántos metros se queda. */
export type TomaDeCine = { x: number; z: number; mx: number; mz: number; segundos?: number; alto?: number; lejos?: number };

/** Si ya dio gracias en la fiesta (en la gran alabanza se puede otra vez). */
export const yaDioGracias = (v: CapitulosVista) => v.fiesta.yo.fui && (v.fiesta.momento !== "vivo" || v.fiesta.yo.enVivo);

/** La invitación a dar gracias: del tamaño del dedo y, en el teléfono, sin meterse debajo de los botones. */
export function vestirInvitacion(el: HTMLElement, alTocar: () => void) {
  el.style.cssText += "pointer-events:auto;cursor:pointer;background:rgba(200,90,20,.94);white-space:normal;max-width:190px;padding:7px 14px;border-radius:16px;font-size:13px;font-weight:700;line-height:1.25;text-align:center";
  el.addEventListener("click", alTocar);
}

/** Dónde va esa invitación: de lejos, sobre el púlpito; en la plaza, con el jugador (en el teléfono, el púlpito no se alcanza a ver). */
export function seguirInvitacion(p: THREE.Vector3, lugar: { x: number; z: number; r: number }, jx: number, jz: number) {
  if (Math.hypot(jx - lugar.x, jz - lugar.z) < lugar.r) p.set(jx, P.alturaCiudad(jx, jz) + 1.55, jz);
  else p.set(P.PULPITO[0], P.SUELO + 4.2, P.PULPITO[1]);
}

/** Lo que la ciudad (ciudad/mundo.ts) le pide a la escena de cada historia de la temporada. */
export interface EscenaDeHistoria {
  readonly group: THREE.Group;
  /** Pone lo que dice el servidor (null: nada). Devuelve si cambió algo que da sombra. */
  ponerVista(v: CapitulosVista | null): boolean;
  animar(dt: number, now: number, jx: number, jz: number, noche: boolean): void;
  /** Sus fogatas, para que alumbren el suelo (three/luces.ts). */
  readonly fuegos: Fuego[];
  /** Lo que puede tapar al jugador: la ciudad lo aclara si queda entre la cámara y él. */
  ocluyentes(): THREE.Object3D[];
  /** Se rehízo algo que puede tapar al jugador: la ciudad vuelve a armar sus cajas. */
  tapaNueva: boolean;
  /** Dónde se ve el capítulo n de esta historia (null si esta no es la historia de la temporada). */
  tomaDeCapitulo(n: number): TomaDeCine | null;
  destroy(): void;
}

/** Lo que hay que dibujar, sacado de lo que dice el servidor. */
export type EstadoHistoria = {
  /** Esta temporada cuenta esta historia; si no, solo se dibujan las obras terminadas (sin cimientos ni estacas). */
  actual: boolean;
  /** Avance de las torres (0 a 1). */
  torres: number;
  /** Avance del conducto (0 a 1) y si ya llegó el agua al estanque. */
  canal: number;
  canalLleno: boolean;
  /** Si el capítulo 2 ya empezó (antes, solo se ven las estacas). */
  canalAbierto: boolean;
  /** El ejército de Asiria: no está, acampa frente a la ciudad (capítulo 3) o se fue (capítulo 4). */
  amenaza: "no" | "acampa" | "vacio";
  /** Avance de la oración de la ciudad (capítulo 3), o -1 si no es esa semana. */
  oracion: number;
  fiesta: "no" | "semana" | "fiesta" | "vivo";
  /** Ya dio gracias en la fiesta. */
  gracias: boolean;
};

const avance = (c: { meta: number | null; puntos: number; cumplido: boolean } | undefined) =>
  !c ? 0 : c.cumplido ? 1 : c.meta ? Math.max(0, Math.min(1, c.puntos / c.meta)) : 0;

export function estadoDeHistoria(v: CapitulosVista | null): EstadoHistoria {
  const nada: EstadoHistoria = { actual: true, torres: 0, canal: 0, canalLleno: false, canalAbierto: false, amenaza: "no", oracion: -1, fiesta: "no", gracias: false };
  if (!v) return nada;
  const c = (n: number) => v.capitulos.find((x) => x.n === n);
  const hoy = v.hoy?.n ?? 0;
  return {
    actual: true,
    torres: avance(c(1)),
    canal: avance(c(2)),
    canalLleno: !!c(2)?.cumplido,
    canalAbierto: (c(2)?.estado ?? "proximo") !== "proximo",
    amenaza: hoy === 3 ? "acampa" : hoy === 4 ? "vacio" : "no",
    oracion: hoy === 3 ? avance(c(3)) : -1,
    fiesta: hoy === 4 ? (v.fiesta.momento === "vivo" ? "vivo" : v.fiesta.momento === "fiesta" ? "fiesta" : "semana") : "no",
    gracias: yaDioGracias(v),
  };
}

/** Cuando la temporada cuenta otra historia: solo lo que la ciudad terminó la última vez (shared/capitulos.ts, «hechos»). */
export function estadoDeLoHecho(hechos: readonly string[]): EstadoHistoria {
  const hecho = (n: number) => hechos.includes(`${SENAQUERIB.id}:${n}`);
  return { actual: false, torres: hecho(1) ? 1 : 0, canal: hecho(2) ? 1 : 0, canalLleno: hecho(2), canalAbierto: hecho(2), amenaza: "no", oracion: -1, fiesta: "no", gracias: false };
}

// ---------------------------------------------------------------- utilidades
export function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function vary(rnd: () => number, hex: string, amt = 0.06): THREE.Color {
  const c = new THREE.Color(hex);
  const k = 1 + (rnd() - 0.5) * 2 * amt;
  c.r = Math.min(1, c.r * k);
  c.g = Math.min(1, c.g * k);
  c.b = Math.min(1, c.b * k);
  return tonoDe(hex, c);
}

/** Largo del conducto y un punto a cierta distancia desde la fuente. */
const TRAMOS = P.CONDUCTO.slice(1).map((b, i) => {
  const a = P.CONDUCTO[i];
  return { a, b, largo: Math.hypot(b[0] - a[0], b[1] - a[1]) };
});
const LARGO_CONDUCTO = TRAMOS.reduce((s, t) => s + t.largo, 0);
function puntoDelConducto(d: number): { x: number; z: number; dir: number } {
  let resto = Math.max(0, Math.min(LARGO_CONDUCTO, d));
  for (const t of TRAMOS) {
    if (resto <= t.largo) {
      const k = resto / t.largo;
      return { x: t.a[0] + (t.b[0] - t.a[0]) * k, z: t.a[1] + (t.b[1] - t.a[1]) * k, dir: Math.atan2(t.b[0] - t.a[0], t.b[1] - t.a[1]) };
    }
    resto -= t.largo;
  }
  const u = TRAMOS[TRAMOS.length - 1];
  return { x: u.b[0], z: u.b[1], dir: Math.atan2(u.b[0] - u.a[0], u.b[1] - u.a[1]) };
}

// ---------------------------------------------------------------- las piezas
function construirTorres(f: number, actual: boolean): THREE.Group {
  const g = new THREE.Group();
  // en otra historia solo quedan las torres terminadas
  if (!actual && f < 1) return g;
  const rnd = mulberry32(4101);
  const lado = P.TORRE_MEDIO * 2, x = P.TORRE_X, piedra = "#d6c4a3";
  /** Una piedra lista para subir. */
  const lista = (b: GeoBuilder, px: number, pz: number, y = Y + 0.18) => bloque(b, 0.55, 0.35, 0.4, piedraSuelta(K.piedra, rnd(), rnd(), 1.3), { x: px, y, z: pz, ry: rnd() * 1.5 }, 0.04);
  P.TORRES_NUEVAS.forEach((zt, i) => {
    // cada torre en su malla: si tapa al jugador, se aclara solo ella (como las casas)
    const b = new GeoBuilder(), l = new Lienzo();
    const cerrar = () => {
      if (!l.vacio) b.raw(l.geometria());
      for (const m of meshes(g, b, null, true)) m.userData.ocluye = true;
    };
    const fi = Math.max(0, Math.min(1, f * P.TORRES_NUEVAS.length - i));
    if (fi <= 0) {
      // los cimientos se ven siempre: aquí se alzará una torre
      b.con("campo").box(lado, 0.72, lado, "#b39d7a", { x, y: Y + 0.36, z: zt }).con(null);
      for (const s of [-1, 1]) {
        albardilla(b, x - lado / 2, zt + s * (lado / 2 - 0.2), x + lado / 2, zt + s * (lado / 2 - 0.2), Y + 0.7, 0.5, 0.2, K.piedraOsc, { largo: 0.9, redondo: 0.045, desparejo: 1.6 });
        albardilla(b, x + s * (lado / 2 - 0.2), zt - lado / 2 + 0.45, x + s * (lado / 2 - 0.2), zt + lado / 2 - 0.45, Y + 0.7, 0.5, 0.2, K.piedraOsc, { largo: 0.9, redondo: 0.045, desparejo: 1.6 });
      }
      for (let k = 0; k < 5; k++) lista(b, x - P.TORRE_MEDIO - 1.2 - rnd() * 1.2, zt + (rnd() - 0.5) * 2.6);
      cerrar();
      return;
    }
    const h = 1.0 + 7.2 * fi, lista1 = fi >= 1;
    // terminada, con sus troneras hacia la ciudad y hacia el valle
    const troneras = lista1 ? [h * 0.45, h * 0.75].map((v) => ({ u0: lado / 2 - 0.16, u1: lado / 2 + 0.16, v0: v - 0.5, v1: v + 0.5 })) : [];
    torreDeSillares(b, l, azarDe(4101 + i * 17), x, zt, lado, lado, h, vary(rnd, piedra, 0.03), [[], troneras, [], troneras], true);
    for (const t of troneras) for (const s of [-1, 1]) b.con("liso").box(0.04, t.v1 - t.v0, 0.32, "#2e2418", { x: x + s * (P.TORRE_MEDIO - 0.012), y: Y + (t.v0 + t.v1) / 2, z: zt }).con(null);
    if (lista1) {
      // la cornisa, el piso de arriba y las almenas
      bloque(b, lado + 0.2, 0.26, lado + 0.2, K.piedraClara, { x, y: Y + h + 0.1, z: zt }, 0.05);
      b.raw(pisoConTono(x - lado / 2, zt - lado / 2, x + lado / 2, zt + lado / 2, "#bfa786", Y + h + 0.235, 0.9), "losas");
      const almena = (dx: number, dz: number) => bloque(b, 0.7, 0.72, 0.7, piedraSuelta(K.piedraClara, rnd(), rnd(), 0.5), { x: x + dx, y: Y + h + 0.59, z: zt + dz }, 0.045);
      for (const dz of [-1.55, -0.52, 0.52, 1.55]) for (const dx of [-1.55, 1.55]) almena(dx, dz);
      for (const dx of [-0.52, 0.52]) for (const dz of [-1.55, 1.55]) almena(dx, dz);
    } else {
      // en obra: las piedras de la hilada que sigue, el andamio del lado de la ciudad y lo que espera al pie
      for (let k = 0; k < 4; k++) lista(b, x + (rnd() - 0.5) * 2.6, zt + (k % 2 ? 1 : -1) * 1.4, Y + h + 0.17);
      const ax = x - P.TORRE_MEDIO - 0.9;
      for (const dz of [-1.7, 1.7]) b.con("viga").cyl(0.062, 0.08, h + 1.4, "#8a6640", { x: ax, y: Y + (h + 1.4) / 2, z: zt + dz }, 7);
      for (let y = 1.6; y < h + 0.8; y += 1.6) {
        b.con("viga").cyl(0.05, 0.05, 3.7, "#7d5a38", { x: ax, y: Y + y - 0.09, z: zt, rx: Math.PI / 2 }, 6);
        for (let k = 0; k < 3; k++) b.con("cedro").box(0.31, 0.055, 3.3 + rnd() * 0.3, ["#a87a4c", "#9a6d43", "#b08355"][k], { x: ax - 0.07 + k * 0.33, y: Y + y, z: zt + (rnd() - 0.5) * 0.15 });
      }
      b.con(null);
      escaleraDeMano(b, { x: ax - 0.05, y: Y, z: zt - 0.6, ry: -Math.PI / 2 }, 1.95, 0.6, 0.44);
      for (let k = 0; k < 7; k++) lista(b, ax - 1.2 - rnd() * 1.1, zt + 0.3 + rnd() * 1.4);
      cesta(b, { x: ax - 0.75, y: Y, z: zt + 1.75, sx: 1.6, sy: 1.8, sz: 1.6 }, "nada");
    }
    cerrar();
  });
  return g;
}

function construirConducto(f: number, abierto: boolean, lleno: boolean, actual: boolean): THREE.Group {
  const g = new THREE.Group();
  // en otra historia solo queda el conducto terminado, con su agua
  if (!actual && !lleno) return g;
  const b = new GeoBuilder();
  const rnd = mulberry32(5303);
  const cavado = abierto ? f * LARGO_CONDUCTO : 0;
  let recorrido = 0;
  for (const t of TRAMOS) {
    const dir = Math.atan2(t.b[0] - t.a[0], t.b[1] - t.a[1]);
    const ux = (t.b[0] - t.a[0]) / t.largo, uz = (t.b[1] - t.a[1]) / t.largo;
    const hecho = Math.max(0, Math.min(t.largo, cavado - recorrido));
    if (hecho > 0.05) {
      const cx = t.a[0] + ux * (hecho / 2), cz = t.a[1] + uz * (hecho / 2);
      // la zanja con sus bordes de piedra (no estorba al caminar: va al ras del suelo) y el agua que ya corre
      b.con("surco").box(0.66, 0.04, hecho, "#5e4c38", { x: cx, y: Y - 0.005, z: cz, ry: dir }).con(null);
      for (const sg of [-1, 1]) {
        const ox = Math.cos(dir) * 0.41 * sg, oz = -Math.sin(dir) * 0.41 * sg;
        albardilla(b, t.a[0] + ox, t.a[1] + oz, t.a[0] + ux * hecho + ox, t.a[1] + uz * hecho + oz, Y - 0.03, 0.17, 0.15, K.piedraOsc, { largo: 0.95, redondo: 0.03, desparejo: 1.3 });
      }
      b.box(0.62, 0.02, hecho, C.agua, { x: cx, y: Y + 0.03, z: cz, ry: dir });
      // losas que lo cruzan cada tanto (por ahí se pasa sin mojarse)
      for (let d = 3; d < hecho - 0.5; d += 6) bloque(b, 1.1, 0.08, 0.7, piedraSuelta(K.piedra, rnd(), rnd()), { x: t.a[0] + ux * d, y: Y + 0.11, z: t.a[1] + uz * d, ry: dir }, 0.025);
    }
    // lo que falta: estacas a los dos lados, cada dos metros y medio
    for (let d = hecho + 1; d < t.largo; d += 2.5)
      for (const sg of [-1, 1]) b.con("viga").cyl(0.03, 0.045, 0.5, "#94703f", { x: t.a[0] + ux * d + Math.cos(dir) * 0.45 * sg, y: Y + 0.25, z: t.a[1] + uz * d - Math.sin(dir) * 0.45 * sg }, 6);
    recorrido += t.largo;
  }
  b.con(null);
  // el frente de la obra: tierra sacada, un cesto y un cántaro
  if (abierto && f > 0 && f < 1) {
    const p = puntoDelConducto(cavado);
    b.con("surco").add(new THREE.IcosahedronGeometry(0.55, 2), "#8a6b4a", { x: p.x + Math.cos(p.dir) * 1.0, y: Y + 0.06, z: p.z - Math.sin(p.dir) * 1.0, sy: 0.5 }).con(null);
    cesta(b, { x: p.x - Math.cos(p.dir) * 0.95, y: Y, z: p.z + Math.sin(p.dir) * 0.95, sx: 1.4, sy: 1.6, sz: 1.4 }, "nada");
    jar(b, p.x - Math.cos(p.dir) * 0.9 + 0.5, Y, p.z + Math.sin(p.dir) * 0.9, 0.9);
  }
  // por donde entra el agua: un arco oscuro al pie del muro del oriente y su dintel
  const [ex, ez] = P.CONDUCTO[0];
  b.con("liso").box(0.12, 0.95, 1.1, "#2a2018", { x: ex + 0.18, y: Y + 0.47, z: ez }).con(null);
  for (const s of [-1, 1]) bloque(b, 0.32, 0.96, 0.26, K.piedraOsc, { x: ex + 0.1, y: Y + 0.48, z: ez + s * 0.67 }, 0.03);
  bloque(b, 0.36, 0.28, 1.8, K.piedraClara, { x: ex + 0.08, y: Y + 1.08, z: ez }, 0.04);
  // la fuente de Gihón, afuera del muro: la peña y la losa que la cubre (2 Crónicas 32:30)
  const [gx, gz] = P.GIHON;
  const gy = alturaTerreno(gx, gz);
  for (let k = 0; k < 4; k++) b.con("tierra").add(new THREE.IcosahedronGeometry(1.0 + rnd() * 0.5, 1), vary(rnd, "#a3937a", 0.08), { x: gx + (rnd() - 0.5) * 2.2, y: gy + 0.3, z: gz + (rnd() - 0.5) * 2.4, sy: 0.6, ry: rnd() * 3 });
  b.con(null);
  bloque(b, 1.8, 0.3, 1.8, K.piedraOsc, { x: gx, y: gy + 0.85, z: gz }, 0.05);
  // el estanque de Siloé: un pilón de piedras del campo con su borde de lajas, y gradas adentro (se ven hasta que llega el agua)
  const [x0, z0, x1, z1] = P.ESTANQUE;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  const borde = 0.6, m = 0.18;
  const pretil = (xa: number, za: number, xb: number, zb: number) => {
    const alo = za === zb, largo = Math.hypot(xb - xa, zb - za);
    b.con("campo").box(alo ? largo : 0.3, borde - 0.14, alo ? 0.3 : largo, "#b9a382", { x: (xa + xb) / 2, y: Y + (borde - 0.14) / 2, z: (za + zb) / 2 }).con(null);
    albardilla(b, xa, za, xb, zb, Y + borde - 0.15, 0.42, 0.16, K.piedraClara, { largo: 0.85, redondo: 0.045, desparejo: 1.2 });
  };
  for (const z of [z0 + m, z1 - m]) pretil(x0 + 0.42, z, x1 - 0.42, z);
  for (const x of [x0 + m, x1 - m]) pretil(x, z0 + 0.42, x, z1 - 0.42);
  // los pilares de las esquinas, dos con sus flores
  [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].forEach(([sx, sz], k) => {
    const px = sx + (sx === x0 ? 0.2 : -0.2), pz = sz + (sz === z0 ? 0.2 : -0.2);
    bloque(b, 0.46, borde + 0.04, 0.46, piedraSuelta(K.piedra, rnd(), rnd()), { x: px, y: Y + (borde + 0.04) / 2, z: pz }, 0.04);
    bloque(b, 0.56, 0.13, 0.56, K.piedraClara, { x: px, y: Y + borde + 0.1, z: pz }, 0.035);
    if (k > 1) maceta(b, { x: px, y: Y + borde + 0.165, z: pz });
  });
  for (let k = 1; k <= 2; k++) {
    // una grada: cuatro piedras largas alrededor
    const gw = w - 0.66 - (k - 1) * 0.7, gd = d - 0.66 - (k - 1) * 0.7, top = borde - 0.04 - 0.17 * k;
    for (const s of [-1, 1]) {
      b.con("sillar").box(gw, top, 0.35, k === 1 ? K.piedraClara : K.piedra, { x: cx, y: Y + top / 2, z: cz + s * (gd / 2 - 0.175) });
      b.box(0.35, top, gd - 0.7, k === 1 ? K.piedraClara : K.piedra, { x: cx + s * (gw / 2 - 0.175), y: Y + top / 2, z: cz });
    }
  }
  b.con(null);
  // gradas por fuera, del lado de la calle
  for (let k = 0; k < 2; k++) bloque(b, 2.2, 0.15 * (k + 1), 0.42, piedraSuelta(K.piedra, rnd(), rnd()), { x: cx - 0.6, y: Y + 0.075 * (k + 1), z: z0 - 0.55 + k * 0.38 }, 0.03);
  if (lleno) b.box(w - 0.62, 0.04, d - 0.62, C.agua, { x: cx, y: Y + borde - 0.14, z: cz });
  else b.con("surco").box(w - 1.9, 0.04, d - 1.9, "#8a6b4a", { x: cx, y: Y + 0.1, z: cz }).con(null);
  // el caño por donde llega el conducto
  bloque(b, 0.4, 0.16, 0.7, K.piedraOsc, { x: P.CONDUCTO[2][0], y: Y + borde + 0.06, z: z0 + 0.1 }, 0.035);
  jar(b, x1 + 0.35, Y, z0 - 0.4, 1.2);
  jar(b, x0 - 0.3, Y, z0 - 0.35, 1.0);
  meshes(g, b, null, true);
  return g;
}

/** El campamento de los asirios en el monte, al oriente (las tiendas; de noche, sus fogatas). */
function construirCampamento(vacio: boolean): { grupo: THREE.Group; fogatas: THREE.Mesh | null } {
  const g = new THREE.Group();
  const b = new GeoBuilder();
  const s = new GeoBuilder({ capa: "metal" });
  const rnd = mulberry32(7717);
  const TIENDAS = ["#6e5c49", "#806c54", "#5e4f41", "#8b7859", "#54483b"];
  const fuegos = new GeoBuilder();
  for (let i = 0; i < 46; i++) {
    const x = 118 + rnd() * 34, z = -50 + rnd() * 84;
    const y = alturaTerreno(x, z);
    const r = 1.3 + rnd() * 0.8, h = 2.1 + rnd() * 1.0;
    const color = vary(rnd, TIENDAS[i % TIENDAS.length], 0.06);
    b.con("cabra");
    if (vacio) {
      // se fueron de noche: las tiendas caídas y vacías, y de cada tres, una ya no está
      if (i % 3 === 0) continue;
      b.cone(r, h * 0.3, color, { x, y: y + 0.15, z, rz: (rnd() - 0.5) * 0.6, rx: (rnd() - 0.5) * 0.5 }, 8);
      continue;
    }
    if (i % 7 === 0) {
      // las tiendas grandes de los jefes, con su estandarte: un disco de bronce en lo alto de un asta
      b.cyl(r * 1.4, r * 1.4, h * 0.6, color, { x, y: y + h * 0.3, z }, 8);
      b.cone(r * 1.6, h * 0.7, vary(rnd, "#4a3c31", 0.05), { x, y: y + h * 0.6 + h * 0.35, z }, 8);
      b.con("viga").cyl(0.05, 0.06, 4.6, "#7d5a38", { x: x - r * 1.8, y: y + 2.3, z }, 5);
      s.cyl(0.5, 0.5, 0.07, C.bronce, { x: x - r * 1.8, y: y + 4.9, z, rz: Math.PI / 2 }, 14);
    } else {
      b.cone(r, h, color, { x, y: y + h / 2, z }, 8);
      b.con("viga").cyl(0.03, 0.03, 0.6, "#7d5a38", { x, y: y + h + 0.1, z, rz: 0.2 }, 4);
    }
    if (i % 3 === 1) {
      const fx = x - r - 1.4, fz = z + (rnd() - 0.5) * 2;
      fogata(b, fuegos, { x: fx, y: alturaTerreno(fx, fz), z: fz, ry: i }, 0.48);
    }
  }
  meshes(g, b, s, true);
  const fogatas = mallaDeLuz(fuegos, ventanaMat());
  if (fogatas) {
    fogatas.visible = false;
    g.add(fogatas);
  }
  return { grupo: g, fogatas };
}

/** La plaza de fiesta: el arco de ramas sobre la puerta, el toldo sobre el púlpito y cántaros con palmas. */
export function construirFiesta(): THREE.Group {
  const g = new THREE.Group();
  const b = new GeoBuilder();
  const rnd = mulberry32(9131);
  // la guirnalda de ramas de olivo y flores colgada por dentro de la puerta (cae en curva, sin estorbar el paso)
  const gx = P.MURO_ORIENTE - 1.5, alto = Y + 4.5, cae = 0.35;
  for (let k = 0; k <= 22; k++) {
    const a = (k / 22) * Math.PI;
    b.follaje.mata(k % 4 === 2 ? "flores" : "olivo", [gx - 0.1, alto - Math.sin(a) * P.PUERTA.half * cae - 0.3, Math.cos(a) * P.PUERTA.half], 0.6, 0.55, { n: 2 });
  }
  // el toldo de colores sobre el púlpito (cuatro postes y la tela; Nehemías 8:4 habla del púlpito)
  const [ux, uz] = P.PULPITO;
  for (const dx of [-1.75, 1.75]) for (const dz of [-1.25, 1.25]) b.con("viga").cyl(0.055, 0.068, 3.3, "#8a6640", { x: ux + dx, y: Y + 1.65, z: uz + dz }, 7);
  b.con(null);
  // la tela de franjas, que cuelga un poco y se mece con el viento (three/telas.ts)
  const telas = ["#b0594c", "#dcb968", "#5f7f9e", "#eadfc6"];
  const tejido = new Telas();
  for (let k = 0; k < 4; k++) tejido.toldo([ux - 1.35 + k * 0.9, Y + 3.32 + (k % 2) * 0.05, uz], [0, 1], 2.7, 0.9, telas[k]);
  // cántaros con ramas de palmera alrededor de la plaza
  const lugares: [number, number][] = [[50.5, -10.8], [66.0, -10.8], [70.6, -5.0], [70.6, 5.0], [45.6, -9.6]];
  for (const [x, z] of lugares) {
    jar(b, x, Y, z, 1.6);
    b.follaje.corona([x, Y + 1.0, z], 1.15, 7);
    b.follaje.mata("flores", [x, Y + 0.8, z], 0.55, 0.4, { n: 2 });
  }
  meshes(g, b, null, true);
  g.add(tejido.malla());
  return g;
}

// ---------------------------------------------------------------- la escena
type Persona = { handle: CrowdHandle; rig: Rig; hace: "ora" | "alaba" | "canta" | "cava" };
type Etiqueta = { el: HTMLDivElement; p: THREE.Vector3; r: number };

/** Lo que grita el Rabsaces (2 Reyes 18, RVR1960). */
const GRITOS: { text: string; ref: string }[] = [
  { text: "¿Qué confianza es esta en que te apoyas?", ref: "2 Reyes 18:19" },
  { text: "No os engañe Ezequías, porque no os podrá librar de mi mano.", ref: "2 Reyes 18:29" },
  { text: "¿Qué dios de todos los dioses de estas tierras ha librado su tierra de mi mano, para que Jehová libre de mi mano a Jerusalén?", ref: "2 Reyes 18:35" },
];

/** Lo que hay en la plaza (el pozo, el púlpito, el tablero, las antorchas y los puestos): la gente de la fiesta no se para encima. */
export const ESTORBOS_PLAZA: [number, number, number][] = [
  [P.POZO[0], P.POZO[1], 1.9], [P.PULPITO[0], P.PULPITO[1], 2.7], [P.ANUNCIOS[0], P.ANUNCIOS[1], 1.3],
  [52.6, 3.2, 0.9], [59.4, 3.2, 0.9], [56, -0.4, 0.9], [48, 0, 0.9], [64, 0, 0.9], [69, 2.4, 0.9], [69, -2.4, 0.9], [54.6, -8.6, 0.9], [61.4, -8.6, 0.9], [46.5, 5.5, 0.9], [46.5, -5.5, 0.9],
  ...P.PUESTOS.map(([x, z]) => [x, z, 1.8] as [number, number, number]),
];

/** La gente de la fiesta final: los cantores en la escalinata y el pueblo que alaba en la plaza (sin pararse en nada). */
export function genteDeFiesta(): { x: number; z: number; yaw: number; hace: "canta" | "alaba" }[] {
  const out: { x: number; z: number; yaw: number; hace: "canta" | "alaba" }[] = [];
  for (const x of [40.4, 41.6]) for (const z of [-2.2, -1.4, 1.4, 2.2]) out.push({ x, z, yaw: Math.PI / 2, hace: "canta" });
  let puestos = 0;
  for (let k = 0; k < 24 && puestos < 12; k++) {
    const a = (k / 12) * Math.PI * 2 + (k >= 12 ? 0.26 : 0);
    const r = k >= 12 ? 6.4 : 4.7;
    const x = 56 + Math.cos(a) * r, z = -2 + Math.sin(a) * r;
    if (ESTORBOS_PLAZA.some(([ex, ez, er]) => Math.hypot(x - ex, z - ez) < er)) continue;
    out.push({ x, z, yaw: Math.atan2(56 - x, -2 - z), hace: "alaba" });
    puestos++;
  }
  return out;
}

/** Donde se arrodilla el pueblo a orar, al pie de la escalinata (sin tapar el camino del medio ni las antorchas). */
const LUGARES_ORACION: [number, number][] = [];
for (const x of [45.6, 47.2, 48.8, 50.4]) for (const z of [2.2, 3.3, 4.4]) for (const sg of [-1, 1]) LUGARES_ORACION.push([x, z * sg]);

/** La escena de la primera historia, la amenaza de Senaquerib. */
export class EscenaHistoria implements EscenaDeHistoria {
  group = new THREE.Group();
  private crowd = new Crowd(28);
  private torres: THREE.Group | null = null;
  private conducto: THREE.Group | null = null;
  private campamento: THREE.Group | null = null;
  private fogatas: THREE.Mesh | null = null;
  fuegos: Fuego[] = [];
  private fiesta: THREE.Group | null = null;
  private claves = { torres: "", conducto: "", campamento: "", fiesta: "", gente: "" };
  private gente: Persona[] = [];
  private figuras: { fig: Figure; rig: Rig; quien: "rabsaces" | "acompana" | "rey" }[] = [];
  private etiquetas: Etiqueta[] = [];
  private etiquetaRabsaces: Etiqueta | null = null;
  private etiquetaRey: Etiqueta | null = null;
  /** Dónde va la invitación a dar gracias. */
  private readonly invitacion = new THREE.Vector3();
  private grito: { el: HTMLDivElement | null; hasta: number; siguiente: number; i: number } = { el: null, hasta: 0, siguiente: 0, i: 0 };
  private estado: EstadoHistoria | null = null;
  private vista: CapitulosVista | null = null;
  /** Se rehicieron las torres (lo que puede tapar al jugador): la ciudad vuelve a armar sus cajas. */
  tapaNueva = false;

  constructor(
    private overlay: Overlay,
    private sombra: (x: number, y: number, z: number, s: number) => void,
    /** Al tocar el letrero de la fiesta (abre la historia para dar gracias). */
    private alTocarFiesta: () => void,
  ) {
    this.group.add(this.crowd.group);
  }

  ponerVista(v: CapitulosVista | null): boolean {
    this.vista = v;
    const actual = !!v && arcoDeTemporada(v.temporada)?.id === SENAQUERIB.id;
    return this.poner(actual ? estadoDeHistoria(v) : estadoDeLoHecho(v?.hechos ?? []));
  }

  tomaDeCapitulo(n: number): TomaDeCine | null {
    const v = this.vista;
    if (!v || arcoDeTemporada(v.temporada)?.id !== SENAQUERIB.id) return null;
    const c = v.capitulos.find((x) => x.n === n);
    const f = !c ? 0 : c.cumplido ? 1 : c.meta ? c.puntos / c.meta : 0;
    if (n === 1) {
      // la torre que se está levantando (o la primera, si ya están todas)
      const z = P.TORRES_NUEVAS[f >= 1 ? 0 : Math.min(P.TORRES_NUEVAS.length - 1, Math.floor(f * P.TORRES_NUEVAS.length))];
      return { x: 70, z, mx: 78, mz: z };
    }
    // si ya llegó el agua (o casi), el estanque; si no, la zanja desde la calle
    if (n === 2) return f > 0.7 ? { x: 41, z: 60, mx: 35, mz: 67.5 } : { x: 52, z: 46, mx: 70, mz: 48 };
    if (n === 3) return { x: 71, z: 0, mx: 100, mz: 0, segundos: 9, alto: 0.6 };
    return { x: 57, z: -1, mx: 44, mz: -3 };
  }

  /** Pone lo que hay que dibujar. Devuelve si cambió algo que da sombra. */
  private poner(e: EstadoHistoria): boolean {
    this.estado = e;
    let cambio = false;
    const ct = `${e.actual}:${Math.floor(e.torres * 30)}`;
    if (ct !== this.claves.torres) {
      this.claves.torres = ct;
      this.torres = this.cambiar(this.torres, construirTorres(e.torres, e.actual));
      this.tapaNueva = true;
      cambio = true;
    }
    const cc = `${e.actual}:${e.canalAbierto}:${Math.floor(e.canal * 40)}:${e.canalLleno}`;
    if (cc !== this.claves.conducto) {
      this.claves.conducto = cc;
      this.conducto = this.cambiar(this.conducto, construirConducto(e.canal, e.canalAbierto, e.canalLleno, e.actual));
      cambio = true;
    }
    if (e.amenaza !== this.claves.campamento) {
      this.claves.campamento = e.amenaza;
      if (e.amenaza === "no") {
        this.campamento = this.cambiar(this.campamento, null);
        this.fogatas = null;
      } else {
        const c = construirCampamento(e.amenaza === "vacio");
        this.campamento = this.cambiar(this.campamento, c.grupo);
        this.fogatas = c.fogatas;
      }
      this.fuegos = fuegosDe(this.fogatas);
      this.ponerFiguras(e.amenaza === "acampa");
    }
    const cf = e.fiesta === "no" ? "no" : "si";
    if (cf !== this.claves.fiesta) {
      this.claves.fiesta = cf;
      this.fiesta = this.cambiar(this.fiesta, cf === "si" ? construirFiesta() : null);
      cambio = true;
    }
    const orando = e.oracion >= 0 ? Math.min(LUGARES_ORACION.length, 4 + Math.round(e.oracion * (LUGARES_ORACION.length - 4))) : 0;
    const cavando = e.canalAbierto && e.canal > 0 && e.canal < 1 ? 2 : 0;
    const cg = `${orando}:${cavando}:${Math.floor(e.canal * 40)}:${e.fiesta}`;
    if (cg !== this.claves.gente) {
      this.claves.gente = cg;
      this.ponerGente(orando, cavando, e);
    }
    this.ponerEtiquetas(e);
    return cambio;
  }

  private cambiar(viejo: THREE.Group | null, nuevo: THREE.Group | null): THREE.Group | null {
    if (viejo) {
      this.group.remove(viejo);
      liberar(viejo);
    }
    if (nuevo) this.group.add(nuevo);
    return nuevo;
  }

  private ponerFiguras(acampa: boolean) {
    for (const f of this.figuras) {
      this.group.remove(f.fig.root);
      f.fig.dispose();
    }
    this.figuras = [];
    if (!acampa) return;
    // el Rabsaces y los suyos, frente a la puerta (2 Reyes 18:17)
    const [rx, rz] = P.RABSACES;
    const pon = (x: number, z: number, quien: "rabsaces" | "acompana", manto: string) => {
      const fig = new Figure("oficial");
      fig.setRopa({ manto, faja: "#c99a3b" });
      const rig = newRig(x, z, quien === "rabsaces" ? 1.06 : 1);
      rig.y = alturaTerreno(x, z);
      rig.yaw = -Math.PI / 2;
      rig.pose = quien === "rabsaces" ? "talk" : "idle";
      this.group.add(fig.root);
      this.figuras.push({ fig, rig, quien });
    };
    pon(rx, rz, "rabsaces", "#3a2c4f");
    pon(rx + 1.3, rz - 1.8, "acompana", "#5a2a2a");
    pon(rx + 1.3, rz + 1.9, "acompana", "#2f3f2a");
    // el rey Ezequías ora ante la casa de Jehová, arriba de la escalinata (2 Reyes 19:14-15)
    const rey = new Figure("rey");
    const rr = newRig(P.REY_ORA[0], P.REY_ORA[1], 1);
    rr.y = 0;
    rr.yaw = -Math.PI / 2;
    rr.pose = "kneel";
    this.group.add(rey.root);
    this.figuras.push({ fig: rey, rig: rr, quien: "rey" });
  }

  private ponerGente(orando: number, cavando: number, e: EstadoHistoria) {
    for (const p of this.gente) this.crowd.remove(p.handle);
    this.gente = [];
    const agregar = (x: number, z: number, yaw: number, hace: Persona["hace"], levita = false) => {
      const look = levita ? { variant: "levita" as const, colors: leviteColors("#1e4d8c"), scale: 1 } : randomVisitor();
      const handle = this.crowd.add(look.variant, look.colors);
      if (!handle) return;
      const rig = newRig(x, z, look.scale);
      rig.y = P.alturaCiudad(x, z);
      rig.yaw = yaw;
      rig.pose = hace === "ora" ? "kneel" : hace === "cava" ? "kneel" : "cheer";
      this.gente.push({ handle, rig, hace });
    };
    // el pueblo que ora al pie de la escalinata, mirando a la casa de Jehová
    for (let i = 0; i < orando; i++) agregar(LUGARES_ORACION[i][0], LUGARES_ORACION[i][1], -Math.PI / 2, "ora");
    // los que cavan el conducto, en el frente de la obra
    if (cavando) {
      const p = puntoDelConducto(e.canal * LARGO_CONDUCTO);
      agregar(p.x + Math.cos(p.dir) * 0.75 - Math.sin(p.dir) * 0.3, p.z - Math.sin(p.dir) * 0.75 - Math.cos(p.dir) * 0.3, p.dir + Math.PI, "cava");
      agregar(p.x - Math.cos(p.dir) * 0.75 - Math.sin(p.dir) * 0.6, p.z + Math.sin(p.dir) * 0.75 - Math.cos(p.dir) * 0.6, p.dir + Math.PI, "cava");
    }
    // la fiesta: los cantores en la escalinata y el pueblo que alaba en la plaza
    if (e.fiesta === "fiesta" || e.fiesta === "vivo") for (const g of genteDeFiesta()) agregar(g.x, g.z, g.yaw, g.hace, g.hace === "canta");
  }

  private ponerEtiquetas(e: EstadoHistoria) {
    for (const t of this.etiquetas) this.overlay.remove(t.el);
    this.etiquetas = [];
    // si el Rabsaces ya no está (o cambió el capítulo), su último grito se borra
    if (e.amenaza !== "acampa" && this.grito.el) {
      this.overlay.remove(this.grito.el);
      this.grito.el = null;
    }
    const pon = (texto: string, p: THREE.Vector3, r: number) => {
      const el = this.overlay.make("tpl-tag");
      rotular(el, texto);
      el.style.display = "none";
      const t = { el, p, r };
      this.etiquetas.push(t);
      return t;
    };
    P.TORRES_NUEVAS.forEach((zt, i) => {
      const fi = Math.max(0, Math.min(1, e.torres * P.TORRES_NUEVAS.length - i));
      if (!e.actual && fi < 1) return;
      const alto = 1.0 + 7.2 * fi;
      pon(fi >= 1 ? "Torre nueva (2 Crónicas 32:5)" : fi > 0 ? `Torre nueva: se levanta (${Math.round(fi * 100)} %)` : "Aquí se alzará una torre nueva", new THREE.Vector3(P.TORRE_X - 2.2, Y + alto + 1.4, zt), 24);
    });
    if (e.actual || e.canalLleno) {
      pon(
        e.canalLleno ? "El conducto de Ezequías: ¡el agua llegó!" : e.canalAbierto ? `El conducto de Ezequías (${Math.round(e.canal * 100)} %)` : "Por aquí pasará el conducto de Ezequías",
        new THREE.Vector3(58, Y + 1.6, P.CONDUCTO[0][1]),
        15,
      );
      pon(e.canalLleno ? "El estanque de Siloé" : "El estanque de Siloé (todavía seco)", new THREE.Vector3((P.ESTANQUE[0] + P.ESTANQUE[2]) / 2, Y + 2.0, (P.ESTANQUE[1] + P.ESTANQUE[3]) / 2), 16);
    }
    this.etiquetaRabsaces = e.amenaza === "acampa" ? pon("El Rabsaces, enviado de Senaquerib", new THREE.Vector3(P.RABSACES[0], alturaTerreno(P.RABSACES[0], P.RABSACES[1]) + 2.6, P.RABSACES[1]), 30) : null;
    this.etiquetaRey = e.amenaza === "acampa" ? pon("El rey Ezequías ora ante Jehová", new THREE.Vector3(P.REY_ORA[0], 2.1, P.REY_ORA[1]), 34) : null;
    if ((e.fiesta === "fiesta" || e.fiesta === "vivo") && !e.gracias) {
      const t = pon(e.fiesta === "vivo" ? "🎺 ¡La gran alabanza! Toca para dar gracias" : "🎺 La fiesta de la liberación: toca para dar gracias", this.invitacion, 28);
      vestirInvitacion(t.el, () => this.alTocarFiesta());
    }
  }

  /** Lo que puede tapar al jugador (las torres): la ciudad lo aclara si queda entre la cámara y él. */
  ocluyentes(): THREE.Object3D[] {
    return this.torres ? [this.torres] : [];
  }

  /** Cada cuadro: la gente se mueve, el Rabsaces grita si estás cerca de la puerta y de noche arden las fogatas. */
  animar(dt: number, now: number, jx: number, jz: number, noche: boolean) {
    if (this.fogatas) this.fogatas.visible = noche;
    this.fuegos.forEach((f, i) => (f.fuerza = noche ? 1.1 * titila(now / 1000, i) : 0));
    for (const p of this.gente) {
      const r = p.rig;
      r.t += dt;
      if (p.hace === "cava") r.pose = Math.sin(r.t * 2.4) > 0 ? "kneel" : "offer";
      else if (p.hace === "ora") r.pose = Math.sin(r.t * 0.5 + r.x) > 0.85 ? "bow" : "kneel";
      else if (p.hace === "canta") r.pose = this.estado?.fiesta === "vivo" ? (Math.sin(r.t * 3) > 0 ? "cheer" : "clap") : "talk";
      else r.pose = this.estado?.fiesta === "vivo" || Math.sin(r.t * 0.9 + r.z) > 0.2 ? "cheer" : "clap";
      this.crowd.update(p.handle, r);
      this.sombra(r.x, r.y, r.z, r.scale);
    }
    this.crowd.flush();
    for (const f of this.figuras) {
      f.rig.t += dt;
      f.fig.update(f.rig);
      if (f.quien !== "rey") this.sombra(f.rig.x, f.rig.y, f.rig.z, f.rig.scale);
    }
    // el Rabsaces grita a los muros (y el pueblo no le responde: 2 Reyes 18:36)
    if (this.etiquetaRabsaces) {
      const cerca = Math.hypot(jx - 76, jz) < 26;
      if (this.grito.el && (now > this.grito.hasta || !cerca)) {
        this.overlay.remove(this.grito.el);
        this.grito.el = null;
      }
      if (cerca && !this.grito.el && now > this.grito.siguiente) {
        const g = GRITOS[this.grito.i++ % GRITOS.length];
        const el = this.overlay.make("tpl-frase npc");
        const span = document.createElement("span");
        span.className = "tpl-habla";
        span.textContent = `El Rabsaces grita desde afuera: «${g.text}» (${g.ref})`;
        el.appendChild(span);
        this.grito = { el, hasta: now + 6500, siguiente: now + 11000, i: this.grito.i };
      }
      if (this.grito.el) {
        // sobre el Rabsaces si se ve (con la cámara de cine); si no, en la puerta, que es por donde se oye
        const [rx, rz] = P.RABSACES;
        if (!this.overlay.place(this.grito.el, new THREE.Vector3(rx, alturaTerreno(rx, rz) + 2.4, rz))) this.overlay.place(this.grito.el, new THREE.Vector3(P.MURO_ORIENTE - 1.6, Y + 3.4, 0));
      }
    }
    seguirInvitacion(this.invitacion, SENAQUERIB.fiesta.lugar, jx, jz);
    for (const t of this.etiquetas) {
      if (t === this.etiquetaRabsaces && this.grito.el) {
        t.el.style.display = "none";
        continue;
      }
      if (Math.hypot(jx - t.p.x, jz - t.p.z) < t.r) this.overlay.place(t.el, t.p);
      else t.el.style.display = "none";
    }
  }

  destroy() {
    for (const t of this.etiquetas) this.overlay.remove(t.el);
    this.overlay.remove(this.grito.el);
    for (const f of this.figuras) f.fig.dispose();
    for (const g of [this.torres, this.conducto, this.campamento, this.fiesta]) if (g) liberar(g);
    this.crowd.dispose();
  }
}
