/** Las piezas de colección: una partida ganada se repite igual y vale; tocada, no (server/mesa-vitrina.ts). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { MESAS } from "@shared/mesa/index";
import { azarConSemilla, opcionesElegidas, type AsientoMesa, type NivelBot } from "@shared/mesa";
import { azarDeJugada, type PartidaJugada } from "@shared/mesa/repetir";
import { CLASICA, JUGADAS_MINIMAS, VITRINAS, piezaQueToca } from "@shared/mesa/colecciones";
import { ganoDeVerdad } from "./mesa-vitrina";

/** Juega una partida entera como lo hace el teléfono (client/src/games/mesa/motor.ts): dos compañeros de la computadora. */
function juega(juego: string, semilla: number, yo: NivelBot, rival: NivelBot): { p: PartidaJugada; gane: boolean } | null {
  const g = MESAS[juego], pensar = azarConSemilla(semilla ^ 77), opciones = opcionesElegidas(g, {});
  const asientos: AsientoMesa[] = [{ n: 0, nombre: "Tú", bot: null }, { n: 1, nombre: "Rut", bot: rival }];
  let e = g.estadoInicial(asientos, azarDeJugada(semilla, 0), opciones, 0);
  const jugadas: [number, unknown][] = [];
  while (!g.terminado(e)) {
    if (jugadas.length > 700) return null;
    const a = g.turnoDe(e)!, j = g.jugadaDeBot(e, a, a ? rival : yo, pensar);
    e = g.aplicar(e, a, j, azarDeJugada(semilla, jugadas.length + 1), 0);
    jugadas.push([a, JSON.parse(JSON.stringify(j))]);
  }
  return { p: { nivel: rival, semilla, sillas: 2, opciones, jugadas }, gane: g.terminado(e)!.ganadores.includes(0) };
}

for (const juego of ["domino", "ajedrez"])
  test(`${juego}: la partida repetida da el mismo resultado, y una tocada no vale`, () => {
    let ganadas = 0, perdidas = 0;
    for (let s = 1; s < 60 && (!ganadas || (juego === "domino" && !perdidas)); s++) {
      const r = juega(juego, s * 7919, juego === "domino" ? "normal" : "dificil", "facil");
      if (!r) continue;
      assert.equal(ganoDeVerdad(juego, r.p), r.gane && r.p.jugadas.filter(([a]) => a === 0).length >= JUGADAS_MINIMAS);
      if (!r.gane) {
        perdidas++;
        continue;
      }
      ganadas++;
      // sin la última jugada no terminó; con una de más o cambiada, no vale; y con otra semilla las fichas serían otras
      assert.equal(ganoDeVerdad(juego, { ...r.p, jugadas: r.p.jugadas.slice(0, -1) }), false);
      assert.equal(ganoDeVerdad(juego, { ...r.p, jugadas: [...r.p.jugadas, r.p.jugadas[0]] }), false);
      if (juego === "domino") assert.equal(ganoDeVerdad(juego, { ...r.p, semilla: r.p.semilla + 1 }), false);
    }
    assert.ok(ganadas > 0);
  });

test("cada victoria da la pieza que sigue de la colección que se junta, y al completarla pasa a otra", () => {
  const { piezas, colecciones } = VITRINAS.ajedrez;
  const tengo: Record<string, string[]> = {};
  const vistas = new Set<string>();
  for (let i = 0; i < piezas.length * colecciones.length; i++) {
    const p = piezaQueToca("ajedrez", tengo, "vidrio", "dificil")!;
    assert.ok(p, `falta la pieza ${i}`);
    assert.ok(!vistas.has(`${p.coleccion}${p.pieza}`));
    vistas.add(`${p.coleccion}${p.pieza}`);
    if (i < piezas.length) assert.equal(p.coleccion, "vidrio");
    (tengo[p.coleccion] ??= []).push(p.pieza);
  }
  assert.equal(piezaQueToca("ajedrez", tengo, "vidrio", "dificil"), null);
  // en fácil solo se junta lo que se gana en fácil
  assert.equal(piezaQueToca("ajedrez", {}, "reino", "facil")!.coleccion, "piedra");
  assert.ok(colecciones.every((c) => c.id !== CLASICA));
});
