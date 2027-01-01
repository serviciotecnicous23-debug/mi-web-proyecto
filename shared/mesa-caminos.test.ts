/** Los puntos, las misiones, las medallas y las historias de los juegos de mesa (shared/mesa/avance.ts, caminos.ts y hechos.ts). */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { ACCION } from "./arcade/todos";
import { esPreguntas } from "./preguntas-local";
import { IDIOMAS, IDIOMA_ORIGINAL } from "./idioma";
import { MENTE } from "./mente/todos";
import { azarConSemilla, nombreDeBot, opcionesElegidas, quienesJuegan, type NivelBot } from "./mesa";
import { NUEVO, PUNTOS_ESTRELLA, RANGO_DESDE, TOPE_PARTIDAS, abierto, defHecho, esDelCapitulo, misionesDe, rangoDe, semanaDe, sumar, textoMeta } from "./mesa/avance";
import { CAMINOS, CITAS_DE_CAMINOS, NARRADORES } from "./mesa/caminos";
import { VERSOS_CAMINO } from "./mesa/caminos-versos";
import { rejuega } from "./mesa/hechos";
import { MESAS } from "./mesa/index";
import { azarDeJugada, type PartidaJugada } from "./mesa/repetir";

const ARTE = "client/public/arte-juegos/v1/";
const ONLINE = new Set(["basta", "dibuja"]);

/** Una partida de principio a fin, como la juega el teléfono: con la hora de verdad (`desde`) en los que llevan reloj. */
function partida(id: string, nivel: NivelBot, rivales: number, op: Record<string, string>, semilla: number, desde = 1_798_000_000_000): { p: PartidaJugada; gano: boolean } {
  const g = MESAS[id], n = Math.max(g.min, rivales + 1), opciones = opcionesElegidas(g, op), az = azarConSemilla(semilla);
  const asientos = Array.from({ length: n }, (_, k) => ({ n: k, nombre: k ? nombreDeBot(k) : "Yo", bot: k ? nivel : null }));
  let e = g.estadoInicial(asientos, azarDeJugada(semilla, 0), opciones, desde), t = 0;
  const jugadas: PartidaJugada["jugadas"] = [];
  const azar = () => azarDeJugada(semilla, jugadas.length + 1);
  for (let k = 0; !g.terminado(e); k++) {
    assert.ok(k < 60_000, `${id}: no termina`);
    if (!g.relojPropio) {
      const a = quienesJuegan(g, e)[0], j = g.jugadaDeBot(e, a, "facil", az);
      e = g.aplicar(e, a, j, azar(), 0);
      jugadas.push([a, j]);
      continue;
    }
    t += 120;
    const x = g.alTiempo?.(e, desde + t, azar());
    if (x && x !== e) {
      e = x;
      jugadas.push([-1, 0, t]);
    } else if (k % 9 === 0) {
      let j: unknown = null;
      try {
        j = g.jugadaDeBot(e, 0, "normal", az);
      } catch {
        /* no me toca */
      }
      if (j == null || g.porQueNo?.(e, 0, j, desde + t)) continue;
      const y = g.aplicar(e, 0, j, azar(), desde + t);
      if (y === e) continue;
      e = y;
      jugadas.push([0, j, t]);
    }
  }
  return { p: { nivel, semilla, sillas: n, opciones, jugadas }, gano: g.terminado(e)!.ganadores.includes(0) };
}

test("cada juego trae lo suyo: rangos, misiones, medallas y, si se juega contra la computadora, su historia", () => {
  // los de mesa, los de acción (shared/arcade), los de palabras y mente (shared/mente), los de preguntas (shared/preguntas-local.ts) y «¿Quién es sabio?», que lleva su historia aparte
  assert.deepEqual(Object.keys(CAMINOS).sort(), [...Object.keys(MESAS), ...Object.keys(ACCION), ...Object.keys(MENTE), "tribus", "esgrima", "sabio"].sort());
  for (const [id, c] of Object.entries(CAMINOS)) {
    assert.equal(new Set(c.rangos).size, 5, id);
    assert.ok(c.misiones.length >= 9 && c.logros.length >= 3, id);
    assert.equal(!!c.historia, !ONLINE.has(id), id);
    const metas = [...c.misiones, ...c.logros.flatMap((l) => l.metas.map((n) => [l.id, n] as [string, number])), ...(c.historia?.capitulos.flatMap((k) => k.metas) ?? [])];
    for (const m of metas) {
      assert.ok(defHecho(c, m[0]), `${id}: ${m[0]} no existe`);
      const [t, n] = textoMeta(c, m);
      assert.ok(t.includes("{0}") || n === 1, `${id}: «${t}» no dice cuántas`);
    }
    // las medallas suben: bronce, plata y oro
    for (const l of c.logros) assert.ok(defHecho(c, l.id).tipo === "menor" ? l.metas[0] > l.metas[1] && l.metas[1] > l.metas[2] : l.metas[0] < l.metas[1] && l.metas[1] < l.metas[2], `${id}: ${l.nombre}`);
    for (const k of c.historia?.capitulos ?? []) {
      const g = MESAS[id], n = (k.rivales ?? 1) + 1;
      assert.ok(NARRADORES[k.quien] && existsSync(`${ARTE}retratos/${k.quien}.webp`) && existsSync(`${ARTE}retratos/cara/${k.quien}.webp`), `${id}: falta el retrato de ${k.quien}`);
      assert.notDeepEqual(k.metas[0], k.metas[1]);
      if (id === "sabio" || esPreguntas(id) || id in ACCION || id in MENTE) continue;
      assert.ok(n >= g.min && n <= g.max, `${id}: ${k.titulo} con ${n} sillas`);
      for (const [o, v] of Object.entries(k.opciones ?? {})) assert.ok(g.opciones?.find((x) => x.id === o)?.valores.some((x) => x.id === v), `${id}: ${o}=${v}`);
    }
  }
  for (const x of [...RANGO_DESDE.map((_, i) => `rango${i + 1}`), "bronce", "plata", "oro"]) assert.ok(existsSync(`${ARTE}medallas/${x}.webp`), x);
});

test("cada capítulo tiene su versículo", () => {
  assert.deepEqual(Object.keys(VERSOS_CAMINO).sort(), [...CITAS_DE_CAMINOS].sort());
  for (const [ref, v] of Object.entries(VERSOS_CAMINO)) assert.ok(v.length > 20 && v.length < 260, ref);
  // los versículos de los juegos y los nombres de quienes cuentan, también en las otras lenguas (el extractor no los ve todos)
  const textos = [...Object.entries(VERSOS_CAMINO).flat(), ...Object.values(MESAS).flatMap((g) => [g.verso.text, g.verso.ref]), ...Object.values(NARRADORES)];
  for (const { codigo: l } of IDIOMAS.filter((i) => i.codigo !== IDIOMA_ORIGINAL && existsSync(`client/src/idioma/catalogos/${i.codigo}.sitio.json`))) {
    const cat = JSON.parse(readFileSync(`client/src/idioma/catalogos/${l}.juego.json`, "utf8"));
    assert.deepEqual(textos.filter((x) => !(x in cat)), [], l);
  }
});

for (const id of Object.keys(MESAS).filter((x) => !ONLINE.has(x)))
  test(`${id}: el servidor repite la partida y saca los mismos hechos`, () => {
    for (const s of [11, 22]) {
      const { p, gano } = partida(id, "facil", Math.min(2, MESAS[id].max - 1), CAMINOS[id].historia!.capitulos[0].opciones ?? {}, s);
      const r = rejuega(id, JSON.parse(JSON.stringify(p)));
      assert.ok(r, "no se pudo repetir");
      assert.equal(r.h.gano === 1, gano);
      for (const k of Object.keys(r.h)) assert.ok(k === "gano" || k in CAMINOS[id].hechos || k === "rapido", `${id}: ${k} sobra`);
      // cortada o con la última jugada cambiada de dueño, no vale
      assert.equal(rejuega(id, { ...p, jugadas: p.jugadas.slice(0, -1) }), null);
    }
  });

test("los puntos de una partida, su tope del día y la racha", () => {
  const c = CAMINOS.ajedrez, dia = "2026-12-27";
  let x = sumar("ajedrez", c, null, { gano: 1, rapido: 90 }, { dia, nivel: "normal" });
  assert.equal(x.g.partida, 30);
  assert.equal(x.a.racha, 1);
  assert.equal(x.a.puntos, x.g.puntos);
  assert.equal(x.a.deSemana, x.g.puntos);
  for (let i = 0; i < 20; i++) x = sumar("ajedrez", c, x.a, { gano: 1 }, { dia, nivel: "normal" });
  assert.equal(x.a.dePartidas, TOPE_PARTIDAS);
  assert.ok(x.g.tope && x.g.partida === 0);
  assert.equal(x.a.total.seguidas, 21);
  assert.equal(x.a.logros.seguidas, 3);
  // al otro día vuelve a contar; perder corta la racha
  x = sumar("ajedrez", c, x.a, { gano: 0 }, { dia: "2026-12-28", nivel: "normal" });
  assert.equal(x.g.partida, 5);
  assert.equal(x.a.racha, 0);
  assert.equal(x.a.hoy.partidas, 1);
  // el 28 es lunes: la semana empieza de cero, y lo de siempre se queda
  assert.equal(x.a.semana, "2026-12-28");
  assert.equal(x.a.deSemana, x.g.puntos);
  assert.ok(x.a.puntos > x.a.deSemana);
});

test("las misiones: tres distintas, las mismas para todos, y cada una se cobra una vez", () => {
  for (const [id, c] of Object.entries(CAMINOS))
    for (let d = 1; d <= 28; d++) {
      const l = misionesDe(id, c, `2027-02-${String(d).padStart(2, "0")}`);
      assert.equal(new Set(l.map((m) => c.misiones[m][0])).size, 3, `${id} ${d}`);
    }
  const c = CAMINOS.damas, dia = "2026-12-27", hoy = misionesDe("damas", c, dia);
  const h: Record<string, number> = { gano: 1, comidas: 50, damas: 9, salto: 6, quedan: 12 };
  let x = sumar("damas", c, null, h, { dia, nivel: "normal" });
  x = sumar("damas", c, x.a, h, { dia, nivel: "normal" });
  assert.deepEqual([...x.a.hechas].sort(), [...hoy].sort());
  assert.ok(x.g.todas === false || x.g.misiones.length > 0);
  const y = sumar("damas", c, x.a, h, { dia, nivel: "normal" });
  assert.deepEqual(y.g.misiones, []);
});

test("la historia: las estrellas se juntan, el que sigue se abre al ganar y un capítulo cerrado no da nada", () => {
  const c = CAMINOS.ajedrez, dia = "2026-12-27", o = { dia, nivel: "facil" as const };
  let x = sumar("ajedrez", c, NUEVO, { gano: 0, comidas: 9 }, { ...o, capitulo: 0 });
  assert.equal(x.g.estrellas, 0);
  assert.equal(abierto(x.a, 1), false);
  assert.equal(sumar("ajedrez", c, x.a, { gano: 1 }, { ...o, capitulo: 1 }).g.capitulo, null);
  x = sumar("ajedrez", c, x.a, { gano: 1, comidas: 9, rapido: 60 }, { ...o, capitulo: 0 });
  assert.equal(x.g.nuevas, 0b011);
  assert.ok(abierto(x.a, 1));
  const antes = x.a.puntos;
  x = sumar("ajedrez", c, x.a, { gano: 1, comidas: 1, rapido: 20 }, { ...o, capitulo: 0 });
  assert.equal(x.g.nuevas, 0b100);
  assert.equal(x.a.historia[0], 0b111);
  assert.ok(x.a.puntos - antes >= PUNTOS_ESTRELLA);
  // contra la computadora perfecta de tres en raya, empatar también vale
  const t = CAMINOS["tres-en-raya"], a = { ...NUEVO, historia: [1, 1] };
  assert.equal(sumar("tres-en-raya", t, a, { gano: 0.5, tapadas: 1 }, { dia, nivel: "dificil", capitulo: 2 }).g.estrellas & 1, 1);
  assert.equal(sumar("tribus", CAMINOS.tribus, null, { gano: 0.5 }, { dia, nivel: "facil", capitulo: 0 }).g.estrellas, 1, "el empate de las tribus también pasa el capítulo");
  assert.equal(sumar("esgrima", CAMINOS.esgrima, null, { gano: 0.5 }, { dia, nivel: "facil", capitulo: 0 }).g.estrellas, 0);
});

test("un capítulo solo cuenta si se jugó como pide", () => {
  const c = CAMINOS.go, p = { nivel: "facil" as const, sillas: 2, opciones: { modo: "captura", tamano: "9" } };
  assert.ok(esDelCapitulo(c, 0, p));
  assert.ok(!esDelCapitulo(c, 0, { ...p, opciones: { modo: "territorio" } }));
  assert.ok(!esDelCapitulo(c, 2, p));
  assert.ok(!esDelCapitulo(c, 0, { ...p, sillas: 3 }));
  assert.ok(!esDelCapitulo(c, "0", p) && !esDelCapitulo(c, undefined, p) && !esDelCapitulo(c, 99, p));
});

test("los rangos y la semana", () => {
  assert.deepEqual([0, 149, 150, 599, 600, 1800, 4500, 99999].map(rangoDe), [0, 0, 1, 1, 2, 3, 4, 4]);
  assert.deepEqual(["2026-12-27", "2026-12-28", "2027-01-03"].map(semanaDe), ["2026-12-21", "2026-12-28", "2026-12-28"]);
});
