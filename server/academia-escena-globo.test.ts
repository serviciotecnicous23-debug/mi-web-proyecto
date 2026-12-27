// (27-dic-2026) El globo de quien habla no le tapa la cara a nadie, ni se sale, en las escenas con personajes: la práctica, su
// resultado, el salón, la lección y la portada del tutor. En el teléfono se montaba sobre la cara del compañero. Hace las
// cuentas de `lugares-escena.ts` como el navegador, con todos los personajes, y en pantallas desde 320 px hasta el escritorio.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { CSSProperties } from "react";
import { IDS_ANIMALES, IDS_MAESTROS, datosDe, type IdActor } from "../client/src/components/academia/actor/elenco";
import { CARA, encuadreEscena, lugarTutor, lugaresEscena } from "../client/src/components/practicas/lugares-escena";

/** Las escenas (escena-actores.tsx y guia-leccion.tsx): su alto, el de su mesa, si es la portada (los pone más grandes) y quiénes salen. */
type Escena = { nombre: string; alto: number; mesa: number; grande?: boolean; presenta: readonly IdActor[]; acompana: readonly IdActor[] };
const ESCENAS: Escena[] = [
  { nombre: "la portada de la práctica", alto: 196, mesa: 33, grande: true, presenta: ["llama", "bernabe"], acompana: IDS_ANIMALES },
  { nombre: "la práctica", alto: 156, mesa: 27, presenta: ["llama", "bernabe"], acompana: IDS_ANIMALES },
  { nombre: "la práctica baja", alto: 92, mesa: 14, presenta: ["llama", "bernabe"], acompana: IDS_ANIMALES },
  { nombre: "el resultado y la lección", alto: 150, mesa: 25, presenta: ["llama", ...IDS_MAESTROS], acompana: IDS_ANIMALES },
  { nombre: "el salón", alto: 138, mesa: 23, presenta: ["llama"], acompana: IDS_ANIMALES },
  { nombre: "el examen", alto: 132, mesa: 22, presenta: ["llama"], acompana: [...IDS_ANIMALES, ...IDS_MAESTROS] },
  { nombre: "Practicar", alto: 126, mesa: 21, presenta: ["llama"], acompana: IDS_ANIMALES },
  { nombre: "el trabajo escrito", alto: 124, mesa: 21, presenta: ["llama"], acompana: IDS_ANIMALES },
];
/** Lo que mide la escena por dentro: la pantalla menos 32 px en el teléfono (de 320 a 430), la tableta y el escritorio. */
const ANCHOS = [288, 312, 328, 343, 358, 380, 398, 448, 576, 736, 1100];
/** En una pantalla de 320 px, los más grandes no caben del todo en la portada: el globo les roza la cara (con el león, 4 px). */
const roce = (W: number) => (W < 312 ? 4.5 : 0);
/** Quienes saludan con la mano de afuera, la que podría cortar el borde (Lucas y Priscila, con la otra). */
const MANO_AFUERA: readonly IdActor[] = ["pablo", "salomon", "debora", "timoteo", "bernabe"];

/** Una medida de CSS (`max`, `min`, `clamp`, `%`, `px` y los márgenes de su escena) en píxeles, en una escena de ancho `W`. */
function enPx(css: unknown, W: number, escena: CSSProperties = {}): number {
  let todo = String(css);
  while (/var\(/.test(todo)) todo = todo.replace(/var\((--\w+)\)/g, (_, v) => `(${escena[v as keyof CSSProperties]})`);
  // (el navegador descarta entera una medida sin unidad o con un más o un menos pegado, y aquí la cuenta saldría igual)
  assert.doesNotMatch(todo.replace(/ \/ 2\b/g, ""), /\d(?![\d.%]|px)|[%x)](?:[+-]| [+-](?! ))/, `el navegador no entiende: ${todo}`);
  const js = todo.replace(/([\d.]+)%/g, (_, n) => String((Number(n) * W) / 100)).replace(/px/g, "").replace(/\b(max|min)\(/g, "Math.$1(");
  const v = new Function("clamp", `return ${js}`)((a: number, b: number, c: number) => Math.max(a, Math.min(b, c)));
  assert.ok(Number.isFinite(v), `no se entiende la medida: ${todo}`);
  return v;
}

/** Hasta dónde llega un personaje desde el borde en que está: su mano al saludar, el lado de afuera de sus ojos y, hacia el centro, su cara. */
function caraDe(id: IdActor, cuadro: ReturnType<typeof encuadreEscena>, borde: number) {
  const pisa = borde + cuadro.ancho / 2;
  const d = datosDe(id)!;
  const r = d.poses.reposo!;
  const k = cuadro.figura / d.alto;
  return { mano: pisa - k * d.poses.saluda!.px, desde: pisa - k * (r.px - r.ojos!.x), hasta: pisa + cuadro.figura * CARA[id] };
}

test("cada personaje tiene medida su cara, y pasa de sus ojos y su boca", () => {
  for (const id of ["llama", "bernabe", ...IDS_ANIMALES, ...IDS_MAESTROS] as IdActor[]) {
    const d = datosDe(id)!;
    const { ojos, boca, px } = d.poses.reposo!;
    const lejos = Math.max(ojos!.x + ojos!.w, boca!.x + boca!.w) - px;
    assert.ok(CARA[id] * d.alto > lejos - 12, `${id}: su cara llega más allá (${Math.round(lejos)} px de ${d.alto}); revisa CARA`);
  }
});

test("con dos personajes, el globo no tapa ninguna cara ni se sale, hable quien hable", () => {
  for (const { nombre, alto, mesa, grande = false, presenta, acompana } of ESCENAS)
    for (const a of presenta)
      for (const c of acompana) {
        const cA = encuadreEscena(a, alto, mesa, grande, 1);
        const cC = encuadreEscena(c, alto, mesa, grande, 0.9);
        const l = lugaresEscena(a, cA, c, cC);
        for (const W of ANCHOS) {
          const donde = `${nombre}, ${W} px, ${a} con ${c}`;
          const izq = enPx(l.anfitrion.left, W, l.escena);
          const der = enPx(l.companero.right, W, l.escena);
          const A = caraDe(a, cA, izq);
          const C = caraDe(c, cC, der);
          assert.ok(A.desde >= 0 && C.desde >= 0, `${donde}: el borde le corta los ojos a uno`);
          for (const [quien, desde, ancho, suya, otra] of [
            [a, enPx(l.globo.anfitrion.left, W, l.escena), enPx(l.globo.anfitrion.maxWidth, W, l.escena), A.hasta, C.hasta],
            [c, enPx(l.globo.companero.right, W, l.escena), enPx(l.globo.companero.maxWidth, W, l.escena), C.hasta, A.hasta],
          ] as const) {
            assert.ok(ancho >= W * 0.41 - 0.1, `${donde}: habla ${quien} y el globo queda muy angosto (${Math.round(ancho)} px)`);
            assert.ok(desde >= suya - roce(W), `${donde}: el globo le tapa la cara a ${quien}, que habla (${Math.round(suya - desde)} px)`);
            assert.ok(desde + ancho <= W - otra + roce(W), `${donde}: habla ${quien} y el globo le tapa la cara al otro (${Math.round(desde + ancho - W + otra)} px)`);
          }
          // el borde le corta la mano del saludo solo si no queda más sitio entre las dos caras (en la escena baja no se le cuida)
          const sitio = W * 0.59 - A.hasta - C.hasta;
          if (alto > 100)
            for (const [quien, { mano }, suyo] of [[a, A, izq], [c, C, der]] as const)
              if (MANO_AFUERA.includes(quien) && suyo < W * 0.03 - 0.1)
                assert.ok(mano >= -0.1 || sitio <= 4.1, `${donde}: el borde le corta la mano a ${quien} al saludar (${Math.round(-mano)} px) y sobran ${Math.round(sitio)} px`);
        }
      }
});

test("con uno solo, el globo va al lado y cabe entero, aunque se agrande la página", () => {
  for (const { nombre, alto, mesa, grande = false, presenta } of ESCENAS)
    for (const a of presenta) {
      const cA = encuadreEscena(a, alto, mesa, grande, 1);
      const l = lugaresEscena(a, cA, null, null);
      for (const W of [193, 208, 228, 256, ...ANCHOS]) {
        const desde = enPx(l.globo.anfitrion.left, W, l.escena);
        const ancho = enPx(l.globo.anfitrion.maxWidth, W, l.escena);
        const cara = caraDe(a, cA, enPx(l.anfitrion.left, W, l.escena));
        assert.ok(cara.desde >= 0, `${nombre}, ${W} px: el borde le corta los ojos a ${a}`);
        assert.ok(W < 256 || desde >= cara.hasta, `${nombre}, ${W} px: el globo le tapa la cara a ${a}`);
        assert.ok(ancho >= Math.min(W * 0.6, 130) - 0.1 && desde + ancho <= W, `${nombre}, ${W} px, ${a}: el globo mide ${Math.round(ancho)} px desde ${Math.round(desde)}`);
      }
    }
});

test("en la portada del tutor, el globo no llega a la cara de Bernabé ni el borde le corta la mano", () => {
  const cuadro = encuadreEscena("bernabe", 232, 28, true, 1);
  const { figura, globo } = lugarTutor(cuadro);
  for (const W of ANCHOS) {
    const { mano, desde, hasta } = caraDe("bernabe", cuadro, enPx(figura.left, W));
    const empieza = W - 10 - enPx(globo.maxWidth, W);
    assert.ok(desde >= 0 && hasta <= empieza, `${W} px: su cara va de ${Math.round(desde)} a ${Math.round(hasta)} y el globo empieza en ${Math.round(empieza)}`);
    assert.ok(mano >= (W < 328 ? -10 : 0), `${W} px: el borde le corta la mano (${Math.round(-mano)} px)`);
  }
});

test("los lugares salen de lugares-escena.ts: ninguna escena vuelve a ponerlos fijos", () => {
  for (const f of ["practicas/escena-actores", "practicas/tutor-portada", "academia/guia-leccion"]) {
    const texto = readFileSync(new URL(`../client/src/components/${f}.tsx`, import.meta.url), "utf8");
    assert.doesNotMatch(texto, /\b(left|right)-\[\d/, f);
    assert.match(texto, /lugaresEscena|lugarTutor/, f);
    // (los dos márgenes, --izq y --der, van en la escena: sin ellos, nada tiene su lugar)
    assert.equal(texto.split("lugares.escena").length, texto.split("lugaresEscena(").length, f);
  }
});
