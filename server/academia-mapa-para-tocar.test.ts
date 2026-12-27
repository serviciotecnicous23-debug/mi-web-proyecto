// «En el mapa»: en cada práctica que lo usa, los lugares se ven y se tocan bien en cualquier teléfono (nombres enteros,
// sin pisarse, y marcas que se distinguen), y nada del mapa da la respuesta (client/src/components/practicas/sitios.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { acomodar, cajaDeMarca } from "../client/src/components/practicas/sitios";
import { armarMapaParaTocar, lugarPorId } from "./academia/atlas/index";
import type { VersionMapa } from "./academia/practicas/tipos";
import { TODAS_LAS_PRACTICAS } from "./academia/practicas/index";

/** Lo que mide cada letra de Inter en negrita (medido en el navegador, en partes de su tamaño). */
const LETRAS: Record<string, number> = {
  A: 0.75, B: 0.66, C: 0.74, D: 0.72, E: 0.61, F: 0.59, G: 0.75, H: 0.75, I: 0.28, J: 0.58, K: 0.72, L: 0.57, M: 0.93, N: 0.76, Ñ: 0.76, O: 0.77, P: 0.65, Q: 0.78, R: 0.66, S: 0.65, T: 0.67, U: 0.73, V: 0.75, W: 1.04, X: 0.74, Y: 0.73, Z: 0.66,
  a: 0.58, b: 0.63, c: 0.59, d: 0.63, e: 0.6, f: 0.4, g: 0.63, h: 0.62, i: 0.27, j: 0.27, k: 0.58, l: 0.27, m: 0.91, n: 0.62, ñ: 0.62, o: 0.61, p: 0.63, q: 0.63, r: 0.41, s: 0.56, t: 0.37, u: 0.62, v: 0.6, w: 0.85, x: 0.58, y: 0.6, z: 0.57, " ": 0.24,
};
const medir = (texto: string) => {
  const letras = [...texto].map((l) => (l === "ñ" || l === "Ñ" ? l : l.normalize("NFD")[0]));
  for (const l of letras) assert.ok(LETRAS[l], `falta la medida de «${l}»`);
  return letras.reduce((a, l) => a + LETRAS[l] * 13, 0);
};
/** El ancho del mapa y el alto de la pantalla, del teléfono más chico a la computadora (y un teléfono acostado). */
const PANTALLAS = [[288, 568], [328, 640], [343, 667], [358, 664], [343, 812], [358, 844], [398, 932], [544, 1024], [544, 800], [544, 390]] as const;
/** El alto del mapa: el de `.fj-mapa` (practicas.css). */
const altoDe = (pantalla: number) => Math.max(288, Math.min(pantalla * 0.38, 440));

const MAPAS_PARA_TOCAR = TODAS_LAS_PRACTICAS.flatMap((p) => Object.entries(p.lecciones).flatMap(([leccion, acts]) =>
  acts.filter((a) => a.pieza === "mapa").flatMap((a) => (a.versiones as VersionMapa[]).map((v, i) => ({ donde: `${leccion}/${a.id} v${i + 1}`, v })))));

test("los lugares de cada mapa caben enteros, sin pisarse, en todas las pantallas", () => {
  assert.ok(MAPAS_PARA_TOCAR.length > 0, "no hay ninguno");
  const problemas: string[] = [];
  for (const { donde, v } of MAPAS_PARA_TOCAR) {
    const mapa = armarMapaParaTocar(v);
    for (const [w, pantalla] of PANTALLAS) {
      const h = altoDe(pantalla);
      const { sitios, cabe } = acomodar(mapa, w, h, medir);
      const aqui = `${donde} a ${w}×${Math.round(h)}`;
      if (!cabe) { problemas.push(`${aqui}: no caben los nombres`); continue; }
      sitios.forEach((a, i) => {
        const [x0, y0, x1, y1] = a.caja;
        if (x0 < 0 || y0 < 0 || x1 > w || y1 > h) problemas.push(`${aqui}: ${a.nombre} se sale`);
        const m = cajaDeMarca(a.x, a.y);
        if (m[0] < 0 || m[1] < 0 || m[2] > w || m[3] > h) problemas.push(`${aqui}: la marca de ${a.nombre} se sale`);
        // (el letrero queda más cerca de su marca que de la de cualquier otro lugar)
        const lejos = (o: { x: number; y: number }) => Math.hypot(Math.max(x0 - o.x, 0, o.x - x1), Math.max(y0 - o.y, 0, o.y - y1));
        for (const o of sitios) if (o !== a && lejos(o) < lejos(a) + 4) problemas.push(`${aqui}: el letrero de ${a.nombre} parece el de ${o.nombre}`);
        for (const b of sitios.slice(i + 1)) {
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 16) problemas.push(`${aqui}: ${a.nombre} y ${b.nombre} quedan a ${d.toFixed(0)} px`);
          if (x0 < b.caja[2] && x1 > b.caja[0] && y0 < b.caja[3] && y1 > b.caja[1]) problemas.push(`${aqui}: ${a.nombre} pisa a ${b.nombre}`);
        }
      });
    }
  }
  assert.deepEqual(problemas, []);
});

test("lo que recibe el teléfono no trae la respuesta ni dibuja nada que la dé", () => {
  for (const { donde, v } of MAPAS_PARA_TOCAR) {
    const mapa = armarMapaParaTocar(v);
    assert.deepEqual(mapa.lugares.map((l) => l.id).sort(), [...v.lugares].sort(), donde);
    // (por nombre: el orden no dice cuáles responden)
    const nombres = mapa.lugares.map((l) => l.nombre);
    assert.deepEqual(nombres, [...nombres].sort((a, b) => a.localeCompare(b, "es")), donde);
    assert.ok(!mapa.zonas.length && !mapa.trazos.length && mapa.capas.every((c) => !c.paradas.length && !c.resumen), `${donde}: el fondo cuenta algo`);
    for (const p of v.preguntas) assert.ok(!p.texto.toLowerCase().includes(lugarPorId(p.lugar)!.nombre.toLowerCase()), `${donde}: la pregunta nombra ${p.lugar}`);
  }
});
