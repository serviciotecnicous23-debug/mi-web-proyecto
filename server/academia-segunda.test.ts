// La segunda oportunidad por su ruta, con el express de verdad y una base fingida que anota lo que se le pide: quién la puede
// pedir, cuándo, y que por ella nunca se guarda nada (npx tsx --test server/academia-segunda.test.ts).
// Cómo vuelve cada actividad, y que no trae su respuesta, se prueba en academia-practicas-formas.test.ts.
import { after, before, mock, test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import express from "express";
import { PRACTICAS, REPRODUCTOR, conoce, type ModoPractica } from "@shared/practicas";
import { pool } from "./db";
import { registerAcademiaPracticasRoutes } from "./academia-practicas";
import { formatosPosibles, nuevoEstado, type EstadoItem } from "./academia-practicas-calificar";
import { actividadesDe } from "./academia/practicas/index";

const LECCION = "n1-salvacion-4";
const actividades = actividadesDe(LECCION)!;
const numeroDePieza = (pieza: string) => actividades.findIndex((a) => a.pieza === pieza);
const SITUACION = numeroDePieza("situacion");
const [ANA, BETO] = [7, 8];
const [TERMINADA, A_MEDIAS, FINAL, RETO, TUTOR, TODO_BIEN] = [1, 2, 3, 4, 5, 6];

/** Una práctica de Ana, respondida entera y con el mismo puntaje en todo. */
const intento = (id: number, modo: ModoPractica, puntaje = 0, terminado_at: string | null = "2026-12-31T20:00:00Z") => ({
  id, user_id: ANA, modo, materia_id: "n1-salvacion", leccion_id: LECCION, prueba: false, modalidad: null, terminado_at,
  items: actividades.map((a, n): EstadoItem => ({ ...nuevoEstado(LECCION, a, 0, id + n, formatosPosibles(a, 0, "cuenta")[0]), terminada: true, puntajes: [puntaje], puntaje })),
});
const intentos = [intento(TERMINADA, "cuenta"), intento(A_MEDIAS, "cuenta", 0, null), intento(FINAL, "mision"), intento(RETO, "reto"), intento(TUTOR, "tutor"), intento(TODO_BIEN, "cuenta", 1)];

const consultas: string[] = [];
(pool as { query: unknown }).query = async (sql: string, valores: unknown[] = []) => {
  consultas.push(sql.trim());
  if (/FROM site_content/.test(sql)) return { rows: [{ content: "1" }] }; // (la academia, abierta)
  if (/FROM academia_practicas_intentos WHERE id = \$1 AND user_id = \$2/.test(sql)) return { rows: intentos.filter((x) => x.id === valores[0] && x.user_id === valores[1]) };
  return { rows: [], rowCount: 0 };
};

const app = express();
app.use(express.json({ limit: "30mb" }), (req, _res, sigue) => {
  const id = Number(req.get("x-cuenta"));
  Object.assign(req, { user: id ? { id, role: "miembro", isActive: true } : undefined, isAuthenticated: () => !!id });
  sigue();
});
registerAcademiaPracticasRoutes(app);
const servidor = app.listen(0, "127.0.0.1");
before(async () => {
  if (!servidor.listening) await new Promise((listo) => servidor.once("listening", listo));
  mock.timers.enable({ apis: ["Date"], now: Date.now() });
});
after(() => {
  mock.timers.reset();
  servidor.close();
});

/** Entre una llamada y otra pasa un segundo, para no toparse con el freno (200 ms). */
async function pedir(quien: number, id: number, que: "terminar" | "segunda", cuerpo: object, pasan = 1000) {
  mock.timers.tick(pasan);
  consultas.length = 0;
  const r = await fetch(`http://127.0.0.1:${(servidor.address() as AddressInfo).port}/api/academia/practicas/intento/${id}/${que}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-cuenta": String(quien) },
    body: JSON.stringify(cuerpo),
  });
  return { estado: r.status, d: (await r.json()) as any };
}
const vuelta = (n: number, k: number, ...respuestas: unknown[]) => ({ n, vuelta: k, respuestas, reproductor: REPRODUCTOR });

test("al terminar llega lo que se falló, con sus vueltas; en la final, el reto y el tutor, nada", async () => {
  const { estado, d } = await pedir(ANA, TERMINADA, "terminar", { reproductor: REPRODUCTOR });
  assert.equal(estado, 200);
  assert.deepEqual(d.segunda.map((x: any) => [x.n, x.vueltas.length]), actividades.flatMap((a, n) => (a.pieza === "explica" ? [] : [[n, PRACTICAS.vueltasSegunda]])));
  // una página abierta desde antes no dice qué formas conoce: termina igual, y nada le llega en una que no sepa jugar
  const vieja = await pedir(ANA, TERMINADA, "terminar", {});
  assert.deepEqual([vieja.estado, vieja.d.puntaje], [200, d.puntaje]);
  for (const v of vieja.d.segunda.flatMap((x: any) => x.vueltas)) assert.ok(conoce(1, v.formato), v.formato);
  for (const id of [TODO_BIEN, FINAL, RETO, TUTOR]) {
    const otra = await pedir(ANA, id, "terminar", { reproductor: REPRODUCTOR });
    assert.deepEqual([otra.estado, otra.d.segunda ?? []], [200, []], `el intento ${id}`);
  }
});

test("la vuelta extra se corrige y no guarda nada, por más veces que se mande", async () => {
  const antes = structuredClone(intentos);
  const opciones = (actividades[SITUACION].versiones[0] as { opciones: unknown[] }).opciones.length;
  for (let k = 1; k <= PRACTICAS.vueltasSegunda; k++) {
    const buenas: number[] = [];
    for (let veces = 0; veces < 2; veces++) {
      for (let opcion = 0; opcion < opciones; opcion++) {
        const { estado, d } = await pedir(ANA, TERMINADA, "segunda", vuelta(SITUACION, k, { pieza: "situacion", opcion }));
        assert.deepEqual([estado, d.terminada], [200, true]);
        if (d.puntajeActividad === 1) buenas.push(opcion);
        assert.ok(consultas.length && consultas.every((q) => q.startsWith("SELECT ")), consultas.join("\n"));
      }
    }
    // (una sola buena, y en el mismo lugar cada vez que se manda)
    assert.deepEqual([buenas.length, buenas[0]], [2, buenas[1]], `vuelta ${k}`);
  }
  assert.deepEqual(intentos, antes);
});

test("a mano tampoco: ni la de otra persona, ni antes de terminar, ni en la final, ni de más", async () => {
  const r = { pieza: "situacion", opcion: 0 };
  const casos: [string, number, number, number, object][] = [
    ["sin su cuenta", 401, 0, TERMINADA, vuelta(SITUACION, 1, r)],
    ["la de otra persona", 404, BETO, TERMINADA, vuelta(SITUACION, 1, r)],
    ["una práctica que no existe", 404, ANA, 99, vuelta(SITUACION, 1, r)],
    ["una actividad que no existe", 404, ANA, TERMINADA, vuelta(99, 1, r)],
    ["sin terminar la práctica", 409, ANA, A_MEDIAS, vuelta(SITUACION, 1, r)],
    ["la práctica final", 409, ANA, FINAL, vuelta(SITUACION, 1, r)],
    ["el reto de dominio", 409, ANA, RETO, vuelta(SITUACION, 1, r)],
    ["el repaso con el tutor", 409, ANA, TUTOR, vuelta(SITUACION, 1, r)],
    ["una que salió bien", 409, ANA, TODO_BIEN, vuelta(SITUACION, 1, r)],
    ["«Explícalo»", 409, ANA, TERMINADA, vuelta(numeroDePieza("explica"), 1, { pieza: "explica", texto: "Dios nos salva por gracia" })],
    ["la vuelta 0", 400, ANA, TERMINADA, vuelta(SITUACION, 0, r)],
    ["una vuelta de más", 400, ANA, TERMINADA, vuelta(SITUACION, PRACTICAS.vueltasSegunda + 1, r)],
    ["sin respuestas", 400, ANA, TERMINADA, vuelta(SITUACION, 1)],
    ["una respuesta vacía", 400, ANA, TERMINADA, vuelta(SITUACION, 1, null)],
    ["la de otra pieza", 400, ANA, TERMINADA, vuelta(SITUACION, 1, { pieza: "verdad", verdad: true })],
    ["más respuestas que pasos", 400, ANA, TERMINADA, vuelta(SITUACION, 1, r, r)],
    ["un montón de respuestas", 400, ANA, TERMINADA, vuelta(SITUACION, 1, ...Array(61).fill(r))],
    ["una respuesta enorme", 400, ANA, TERMINADA, vuelta(SITUACION, 1, { ...r, de_mas: "a".repeat(200_000) })],
  ];
  for (const [que, estado, quien, id, cuerpo] of casos) {
    const x = await pedir(quien, id, "segunda", cuerpo);
    // (ni con su error llega nunca la corrección)
    assert.deepEqual([x.estado, Object.keys(x.d)], [estado, ["message"]], `${que}: ${JSON.stringify(x.d)}`);
  }
  assert.equal((await pedir(ANA, TERMINADA, "segunda", vuelta(SITUACION, 1, r))).estado, 200);
  assert.equal((await pedir(ANA, TERMINADA, "segunda", vuelta(SITUACION, 1, r), 100)).estado, 429, "dos seguidas");
});
