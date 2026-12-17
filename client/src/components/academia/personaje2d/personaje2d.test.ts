// Pruebas del personaje 2D (docs/academia-personajes-vivos.md):
//   npx tsx --test client/src/components/academia/personaje2d/personaje2d.test.ts
// - Nadie pierde nada: cada prenda y cada gesto del catálogo tiene su equivalente en 2D.
// - El dibujo sale completo: sin números rotos y con cada pieza que se mueve en su lugar.
// - El esqueleto respeta el largo de los brazos y los gestos vuelven solos a su estado de siempre.
import { test } from "node:test";
import assert from "node:assert/strict";
import { COLORES_OJOS_3D, COLORES_PELO_3D, GESTOS_3D, PEINADOS_3D, PIELES_3D, PRENDAS_3D, aspectoInicial, type Aspecto } from "@shared/academia-personaje";
import { PRENDAS_2D } from "./alumno";
import { DE_GESTO, DEF, ESTADOS, ESTADOS_PEDIDOS, MANOS, type Estado } from "./estados";
import { figuraDe, retratoURL, svgTexto, type Quien } from "./dibujo";
import { CONFETI, Vida, canalesQuietos, ik, marco } from "./rig";

const RANURAS_CUERPO = new Set(["torso", "piernas", "pies", "cabeza", "hombros", "mano", "aura", "pecho"]);

test("cada prenda del catálogo que va en el cuerpo tiene su dibujo en 2D", () => {
  const faltan = PRENDAS_3D.filter((p) => RANURAS_CUERPO.has(p.ranura) && !PRENDAS_2D.has(p.id)).map((p) => p.id);
  assert.deepEqual(faltan, []);
});

test("cada gesto que se gana tiene su estado (y solo «tranquilo» es el reposo)", () => {
  for (const g of GESTOS_3D) {
    assert.ok(DE_GESTO[g.id], `falta el gesto ${g.id}`);
    if (g.id !== "tranquilo") assert.notEqual(DE_GESTO[g.id], "reposo", g.id);
  }
});

test("los estados que piden las instrucciones están todos, y cada estado es completo", () => {
  for (const e of ESTADOS_PEDIDOS) assert.ok(DEF[e], e);
  for (const e of ESTADOS) {
    const d = DEF[e];
    assert.ok(MANOS.includes(d.a.mano) && MANOS.includes(d.b.mano), e);
    if (d.dura !== undefined) assert.ok(d.dura > 0.5 && d.dura < 6, `${e}: dura ${d.dura}`);
  }
});

test("el brazo mide siempre lo mismo y el codo queda hacia afuera", () => {
  const s = [70, 124] as const;
  for (const objetivo of [
    [62, 186],
    [40, 76],
    [100, 152],
    [118, 160],
    [58, 42],
  ] as const) {
    const b = ik(s, objetivo, 33, 31);
    assert.ok(Math.abs(Math.hypot(b.e[0] - s[0], b.e[1] - s[1]) - 33) < 0.01);
    assert.ok(Math.abs(Math.hypot(b.h[0] - b.e[0], b.h[1] - b.e[1]) - 31) < 0.01);
  }
  // (lejos de su alcance: estira el brazo hacia allá sin pasarse)
  const lejos = ik(s, [0, 300], 33, 31);
  assert.ok(Math.hypot(lejos.h[0] - s[0], lejos.h[1] - s[1]) <= 64);
});

test("los gestos vuelven solos al estado de siempre", () => {
  const fig = figuraDe({ tipo: "alumno", aspecto: aspectoInicial("h") });
  for (const e of ESTADOS) {
    const d = DEF[e];
    if (!d.dura) continue;
    const v = new Vida(fig.m, "conversa", 5);
    v.poner(e);
    for (let i = 0; i < Math.ceil((d.dura + 0.5) * 30); i++) v.avanzar(1 / 30);
    assert.equal(v.estado, "conversa", e);
  }
});

const A = (base: "h" | "m", x: Partial<Aspecto>): Aspecto => ({ ...aspectoInicial(base), ...x });

/** Una muestra que pasa por todas las prendas, peinados y colores. */
function muestra(): Aspecto[] {
  const out: Aspecto[] = [];
  const por = (r: string) => PRENDAS_3D.filter((p) => p.ranura === r).map((p) => p.id);
  const torsos = por("torso");
  const piernas = por("piernas");
  const pies = por("pies");
  const cabezas = por("cabeza");
  const hombros = por("hombros");
  const manos = por("mano");
  const auras = por("aura");
  const pecho = por("pecho");
  const n = Math.max(torsos.length, manos.length, auras.length, cabezas.length, PIELES_3D.length);
  for (let i = 0; i < n; i++) {
    const base = i % 2 ? "m" : "h";
    const peinados = PEINADOS_3D.filter((p) => p.base === base);
    out.push(
      A(base, {
        piel: i % PIELES_3D.length,
        pelo: peinados[i % peinados.length].id,
        colorPelo: i % COLORES_PELO_3D.length,
        ojos: i % COLORES_OJOS_3D.length,
        barba: base === "h" && i % 3 === 0,
        torso: torsos[i % torsos.length],
        piernas: piernas[i % piernas.length],
        pies: pies[i % pies.length],
        cabeza: cabezas[i % cabezas.length],
        hombros: hombros[i % hombros.length],
        mano: manos[i % manos.length],
        aura: auras[i % auras.length],
        pecho: [pecho[i % pecho.length], pecho[(i + 7) % pecho.length], pecho[(i + 13) % pecho.length]],
      }),
    );
  }
  return out;
}

test("el dibujo sale completo, sin números rotos, para todos y en todos los estados", () => {
  const quienes: Quien[] = [...muestra().map((a) => ({ tipo: "alumno" as const, aspecto: a })), { tipo: "llama" }];
  for (const q of quienes) {
    const fig = figuraDe(q);
    for (const e of ESTADOS) {
      const c = canalesQuietos(fig.m, e);
      const svg = svgTexto(fig, c, 1.3, { prefijo: "t", encuadre: "cuerpo" });
      assert.ok(!/NaN|undefined|Infinity|\[object/.test(svg), `${q.tipo} ${e}`);
    }
  }
});

test("cada pieza que se mueve está en el dibujo (y no hay piezas huérfanas)", () => {
  for (const q of [{ tipo: "alumno", aspecto: A("m", { mano: "mano:cayado", aura: "aura:brasas", torso: "torso:uniforme" }) }, { tipo: "llama" }] as Quien[]) {
    const fig = figuraDe(q);
    const c = canalesQuietos(fig.m, "celebra");
    c.confeti = 0.5;
    const f = marco(c, fig, 1);
    const svg = svgTexto(fig, c, 1, { prefijo: "t", encuadre: "cuerpo" });
    const enDibujo = new Set([...svg.matchAll(/data-r="([^"]+)"/g)].map((m) => m[1]));
    for (const r of enDibujo) assert.ok(r in f, `${q.tipo}: «${r}» no se mueve`);
    for (const r of ["raiz", "cabeza", "ojoA-reg", "ojoB-tapa", "boca", "manoA", "manoB-saluda", "libro", "sig-piensa", "confeti", `cf${CONFETI - 1}`]) assert.ok(enDibujo.has(r), `${q.tipo}: falta «${r}»`);
  }
});

test("los ojos se cierran del todo al parpadear (no queda blanco a la vista)", () => {
  const fig = figuraDe({ tipo: "alumno", aspecto: aspectoInicial("h") });
  const c = canalesQuietos(fig.m, "reposo");
  c.cierre = 1;
  const d = String(marco(c, fig, 0)["ojoA-reg"].d);
  // (la curva de arriba y la de abajo pasan por el mismo lugar: «M L y C L arriba D arriba D y C D abajo L abajo L y Z»)
  const n = [...d.matchAll(/-?\d+(\.\d+)?/g)].map((m) => Number(m[0]));
  assert.ok(Math.abs(n[3] - n[9]) < 0.5, d);
});

test("la foto quieta es una imagen SVG que se recuerda", () => {
  const q: Quien = { tipo: "alumno", aspecto: aspectoInicial("m") };
  const u1 = retratoURL(q, "cara");
  assert.ok(u1.startsWith("data:image/svg+xml"));
  assert.equal(retratoURL(q, "cara"), u1);
  assert.notEqual(retratoURL(q, "cara", "feliz" as Estado), u1);
});
