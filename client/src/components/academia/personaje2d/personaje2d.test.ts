// Pruebas del personaje 2D (docs/academia-personajes-vivos.md):
//   npx tsx --test client/src/components/academia/personaje2d/personaje2d.test.ts
// - Nadie pierde nada: cada prenda y cada gesto del catálogo tiene su equivalente en 2D.
// - El dibujo sale completo: sin números rotos y con cada pieza que se mueve en su lugar.
// - El esqueleto respeta el largo de los brazos y los gestos vuelven solos a su estado de siempre.
import { test } from "node:test";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { COLORES_OJOS_3D, COLORES_PELO_3D, GESTOS_3D, PEINADOS_3D, PIELES_3D, PRENDAS_3D, aspectoInicial, type Aspecto } from "@shared/academia-personaje";
import { PRENDAS_2D } from "./alumno";
import { DE_GESTO, DEF, ESTADOS, ESTADOS_PEDIDOS, MANOS, type Estado } from "./estados";
import { esPintado, figuraDe, retratoSVG, retratoURL, svgTexto, type Quien } from "./dibujo";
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
  // (con el peinado de la otra figura este alumno se ve con el de formas, que es el que se revisa aquí)
  for (const q of [{ tipo: "alumno", aspecto: A("m", { mano: "mano:cayado", aura: "aura:brasas", torso: "torso:uniforme", pelo: "raya" }) }, { tipo: "llama" }] as Quien[]) {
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

// ---------------------------------------------------------------- el alumno pintado (docs/academia-personajes-ilustrados.md)

/** Las combinaciones que ya están pintadas: cada piel, cada color de pelo, cada peinado, cada torso (camisas, chalecos,
 *  uniformes, lino y honor), pantalón y calzado. */
function muestraPintada(): Aspecto[] {
  const out: Aspecto[] = [];
  const camisas = PRENDAS_3D.filter((p) => p.ranura === "torso").map((p) => p.id);
  const pantalones = PRENDAS_3D.filter((p) => p.ranura === "piernas").map((p) => p.id);
  const botas = PRENDAS_3D.filter((p) => p.ranura === "pies").map((p) => p.id);
  const manos = PRENDAS_3D.filter((p) => p.ranura === "mano").map((p) => p.id);
  const auras = PRENDAS_3D.filter((p) => p.ranura === "aura").map((p) => p.id);
  const pecho = PRENDAS_3D.filter((p) => p.ranura === "pecho").map((p) => p.id);
  for (let i = 0; i < 24; i++) {
    const base = i % 2 ? "m" : "h";
    const peinados = PEINADOS_3D.filter((p) => p.base === base);
    out.push(
      A(base, {
        piel: i % PIELES_3D.length,
        colorPelo: (i * 3) % COLORES_PELO_3D.length,
        pelo: peinados[Math.floor(i / 2) % peinados.length].id,
        ojos: i % COLORES_OJOS_3D.length,
        barba: base === "h" && i % 4 === 0,
        torso: camisas[i % camisas.length],
        piernas: pantalones[i % pantalones.length],
        pies: botas[i % botas.length],
        mano: manos[i % manos.length],
        aura: auras[i % auras.length],
        pecho: i % 3 ? [pecho[i % pecho.length], pecho[(i + 5) % pecho.length]] : [],
      }),
    );
  }
  return out;
}

test("el pintado se usa siempre que el peinado es de su figura (lo de la cabeza y los hombros va encima, del de formas)", () => {
  for (const base of ["h", "m"] as const) {
    assert.equal(figuraDe({ tipo: "alumno", aspecto: aspectoInicial(base) }).pintada, true, base);
    for (const cabeza of ["cabeza:cinta", "cabeza:capucha", "cabeza:capucha-arena", "cabeza:olivo", "cabeza:diadema", "cabeza:birrete"])
      for (const hombros of ["hombros:nada", "hombros:hombrera", "hombros:estola", "hombros:estola-honor"]) {
        const fig = figuraDe({ tipo: "alumno", aspecto: A(base, { cabeza, hombros }) });
        assert.equal(fig.pintada, true, `${base} ${cabeza} ${hombros}`);
        const svg = svgTexto(fig, canalesQuietos(fig.m, "saluda"), 1, { prefijo: "t", encuadre: "cuerpo" });
        assert.ok(!/NaN|undefined|Infinity|\[object/.test(svg), `${base} ${cabeza} ${hombros}`);
      }
    // (el peinado de la otra figura todavía no está pintado sobre esta cabeza)
    assert.ok(!figuraDe({ tipo: "alumno", aspecto: A(base, { pelo: base === "h" ? "largo" : "raya" }) }).pintada, `${base} con el peinado de la otra figura`);
  }
  for (const a of muestraPintada()) assert.equal(figuraDe({ tipo: "alumno", aspecto: a }).pintada, true, JSON.stringify(a));
});

test("el pintado sale completo en todos los estados y cada pieza que nombra existe", () => {
  const carpeta = fileURLToPath(new URL("../../../../public", import.meta.url));
  const vistas = new Set<string>();
  for (const a of muestraPintada()) {
    const fig = figuraDe({ tipo: "alumno", aspecto: a });
    for (const e of ESTADOS) {
      const svg = svgTexto(fig, canalesQuietos(fig.m, e), 1.3, { prefijo: "t", encuadre: "cuerpo" });
      assert.ok(!/NaN|undefined|Infinity|\[object/.test(svg), `${a.base} ${e}`);
      for (const m of svg.matchAll(/href="([^"]+)"/g)) vistas.add(m[1]);
    }
  }
  assert.ok(vistas.size > 60, `solo ${vistas.size} piezas`);
  for (const u of vistas) assert.ok(existsSync(`${carpeta}${u}`), `falta ${u}`);
});

test("cada pieza que se mueve del pintado está en el dibujo (con pestañas, objeto, aura y prendedores)", () => {
  for (const a of [A("m", { mano: "mano:antorcha", aura: "aura:brasas", pecho: ["pecho:boton-llama", "pecho:boton-libro"] }), A("h", { barba: true, pelo: "rapado", mano: "mano:libro" })]) {
    const fig = figuraDe({ tipo: "alumno", aspecto: a });
    assert.ok(fig.pintada);
    const c = canalesQuietos(fig.m, "celebra");
    c.confeti = 0.5;
    const f = marco(c, fig, 1);
    const svg = svgTexto(fig, c, 1, { prefijo: "t", encuadre: "cuerpo" });
    const enDibujo = new Set([...svg.matchAll(/data-r="([^"]+)"/g)].map((m) => m[1]));
    for (const r of enDibujo) assert.ok(r in f, `${a.base}: «${r}» no se mueve`);
    for (const r of ["raiz", "cabeza", "cejaA", "cejaB", "p-cerrA", "p-felizB", "p-boca-habla", "p-boca-feliz", "manoA", "manoB-saluda", "pbrA-arr", "pbrB-ant", "libro", "sig-piensa", "confeti"])
      assert.ok(enDibujo.has(r), `${a.base}: falta «${r}»`);
    // (en la fiesta se ríe: la boca de risa se ve y la que habla no)
    assert.ok(Number(f["p-boca-feliz"].opacity) > 0.5 && Number(f["p-boca-habla"].opacity) < 0.5, `${a.base}: la risa`);
  }
});

test("los brazos pintados no se separan: la mano va en la punta del antebrazo en todos los estados", () => {
  const fig = figuraDe({ tipo: "alumno", aspecto: aspectoInicial("h") });
  for (const e of ESTADOS) {
    const f = marco(canalesQuietos(fig.m, e), fig, 0.7);
    for (const k of ["A", "B"]) {
      const a = f[`br${k}-a`];
      const t = String(f[`mano${k}`].transform).match(/^translate\(([-\d.]+) ([-\d.]+)\)/);
      assert.ok(t, `${e} ${k}`);
      assert.ok(Math.abs(Number(t![1]) - Number(a.x2)) < 0.05 && Math.abs(Number(t![2]) - Number(a.y2)) < 0.05, `${e} ${k}`);
      assert.ok(/^translate\([-\d.]+ [-\d.]+\) rotate\([-\d.]+\) translate\([-\d.]+ [-\d.]+\)$/.test(String(f[`pbr${k}-ant`].transform)), `${e} ${k}`);
    }
  }
});

test("la foto quieta del pintado va dentro de la página, con su prefijo, y se recuerda", () => {
  const q: Quien = { tipo: "alumno", aspecto: aspectoInicial("m") };
  assert.ok(esPintado(q));
  const s1 = retratoSVG(q, "cara", "fx1");
  assert.ok(s1.startsWith("<svg") && s1.includes('id="fx1') && s1.includes("/personajes/alumno/v2/cabeza-m--piel3.webp"));
  assert.equal(retratoSVG(q, "cara", "fx1"), s1);
  assert.ok(!retratoSVG(q, "cara", "fx2").includes('id="fx1'));
});
