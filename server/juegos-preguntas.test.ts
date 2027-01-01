/** Lo que reparte /api/juegos-preguntas, y los capítulos de sus historias: node --import tsx --test server/juegos-preguntas.test.ts */
import { test } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import type { AddressInfo } from "node:net";
import { CAMINOS } from "@shared/mesa/caminos";
import { cumple, esDelCapitulo } from "@shared/mesa/avance";
import { leePartida, rejuega } from "@shared/mesa/hechos";
import { PARTES_BIBLIA, contraLaComputadora, empezarLocal, hechosLocal, jugarLocal, avanzarLocal, opcionesPreguntas, paraMandar, partesDe, puedeAyudar, puedeLocal, tribuEn, type PartidaLocal, type PideReparto } from "@shared/preguntas-local";
import { tribuDe } from "@shared/tribus";
import { preguntasDe as delConcurso } from "./concurso";
import { BANCO } from "./jerusalen-banco";
import { ESGRIMA_BANCO, ESGRIMA_CLASICOS } from "./juegos-grupo-banco";
import { BANCO_SABIO } from "./sabio-banco";
import { semanaClave } from "./misiones";
import { SABIO_HASTA, registerJuegosPreguntasRoutes, repartir } from "./juegos-preguntas";

const clave = (t: string) => t.normalize("NFD").replace(/[^a-z\d ]/gi, "").trim().toLowerCase();
const pide = (juego: "tribus" | "esgrima" | "quien", semilla: number, x: Partial<PideReparto> = {}): PideReparto => ({ semilla, nivel: "normal", sillas: 4, ...opcionesPreguntas(juego, x), ...x });
const delTemplo = new Map(BANCO.map((q) => [q.id, q])), deSabio = new Map(BANCO_SABIO.map((q) => [q.id, q]));
const deTribus = (o: PideReparto & { semana?: string }) => {
  const r = repartir("tribus", o);
  assert.ok(r.juego === "tribus");
  return r;
};

test("de «¿Quién es sabio?» solo salen los cuatro primeros niveles, y nunca una del concurso de esta semana", () => {
  const altas = new Set(BANCO_SABIO.filter((q) => q.n > SABIO_HASTA).map((q) => clave(q.pregunta)));
  for (const semana of [semanaClave(), "2027-01-04", "2027-01-11", "2026-06-01"]) {
    const no = new Set(delConcurso(semana).flatMap((q) => [q.id, clave(q.pregunta)]));
    assert.ok(no.size);
    for (const nivel of ["facil", "normal", "dificil"] as const)
      for (const { id: parte } of partesDe("tribus"))
        for (let s = 0; s < 12; s++) {
          const r = deTribus({ ...pide("tribus", s * 7919 + 1, { nivel, parte, preguntas: 20 }), semana }), todas = [...r.rondas, ...r.repuesto];
          assert.deepEqual([r.rondas.length, r.repuesto.length], [20, 4], `${parte} ${nivel}`);
          assert.equal(new Set(todas.map((q) => clave(q.texto))).size, 24, "ninguna se repite en la partida");
          for (const q of todas) {
            const sabio = deSabio.get(q.id);
            assert.ok(sabio ? sabio.n <= SABIO_HASTA : delTemplo.has(q.id), q.id);
            assert.ok(!no.has(q.id) && !no.has(clave(q.texto)), `del concurso: ${q.id}`);
            // (una que está en los dos bancos y allá es de un nivel alto tampoco saldría con su respuesta)
            if (!sabio) assert.ok(!altas.has(clave(q.texto)), `de un nivel alto: ${q.id}`);
            assert.equal(new Set(q.opciones).size, 4);
            assert.ok(q.opciones.includes(q.correcta));
          }
        }
  }
});

test("fácil, casi todas de las fáciles; normal, mitad y mitad; difícil, todas del templo", () => {
  const cuantas = (nivel: "facil" | "normal" | "dificil") => deTribus(pide("tribus", 3, { nivel, preguntas: 20 })).rondas.filter((q) => deSabio.has(q.id)).length;
  assert.deepEqual([cuantas("facil"), cuantas("normal"), cuantas("dificil")], [16, 10, 0]);
});

test("la misma semilla y lo mismo elegido dan la misma partida; lo que se vio hace poco no sale si hay otras", () => {
  for (const juego of ["tribus", "esgrima", "quien"] as const) {
    const o = pide(juego, 123), r = repartir(juego, o);
    assert.deepEqual(repartir(juego, o), r);
    assert.notDeepEqual(repartir(juego, { ...o, semilla: 124 }).rondas, r.rondas);
    const vistas = r.rondas.map((x) => x.id), otra = repartir(juego, { ...o, vistas });
    if (juego !== "quien") assert.ok(otra.rondas.every((x) => !vistas.includes(x.id)), juego);
    assert.deepEqual(otra.vistas, vistas);
  }
});

test("esgrima: de la parte que se pide, con los versículos enteros, y con la Biblia en la mano solo citas", () => {
  const entero = new Map(ESGRIMA_BANCO.map((v) => [v.ref, v.texto]));
  for (const { id: parte } of partesDe("esgrima")) {
    const { rondas } = repartir("esgrima", pide("esgrima", 11, { parte, preguntas: 20, nivel: "dificil" })) as Extract<ReturnType<typeof repartir>, { juego: "esgrima" }>;
    assert.equal(rondas.length, 20, PARTES_BIBLIA[parte].nombre);
    for (const q of rondas) {
      assert.equal(entero.get(q.verso.ref), q.verso.text);
      assert.equal(new Set(q.opciones).size, 4);
      assert.ok(q.opciones.includes(q.correcta));
      if (q.modo === "cita") q.enteras!.forEach((t, k) => assert.ok(t.startsWith(q.opciones[k].replace(/…$/, "")) && [...entero.values()].includes(t)));
    }
  }
  const b = repartir("esgrima", pide("esgrima", 11, { biblia: true }));
  assert.ok(b.juego === "esgrima" && b.rondas.every((q) => q.modo === "cita" && !q.opciones.length));
});

test("esgrima: en fácil salen más de los conocidos, ninguno está dos veces, y los de siempre guardan su lugar", () => {
  assert.equal(new Set(ESGRIMA_BANCO.map((v) => v.ref)).size, ESGRIMA_BANCO.length);
  assert.equal(new Set(ESGRIMA_BANCO.map((v) => v.texto)).size, ESGRIMA_BANCO.length);
  assert.deepEqual(ESGRIMA_BANCO.slice(0, ESGRIMA_CLASICOS.length), ESGRIMA_CLASICOS);
  const conocidos = new Set(ESGRIMA_CLASICOS.map((v) => v.ref));
  const cuantos = (["facil", "normal", "dificil"] as const).map((nivel) => repartir("esgrima", pide("esgrima", 5, { nivel, preguntas: 20 })).rondas.filter((q) => conocidos.has(q.id)).length);
  assert.deepEqual(cuantos, [16, 10, 5]);
});

test("esgrima: fuera de fácil, las cuatro opciones son de la misma parte de la Biblia, y ninguna sale dos veces", () => {
  const citaDe = new Map(ESGRIMA_BANCO.map((v) => [v.texto, v.ref])), profetas = new Set<string>();
  for (const v of ESGRIMA_BANCO) if (/^(Isaías|Jeremías|Lamentaciones|Ezequiel|Daniel|Joel|Amós|Jonás|Miqueas|Habacuc|Sofonías|Zacarías|Malaquías) /.test(v.ref)) profetas.add(v.ref);
  for (const nivel of ["normal", "dificil"] as const) {
    const r = repartir("esgrima", pide("esgrima", 9, { nivel, parte: "profetas", preguntas: 20 }));
    assert.ok(r.juego === "esgrima");
    for (const q of r.rondas) {
      const citas = q.modo === "verso" ? q.opciones : q.enteras!.map((t) => citaDe.get(t)!);
      assert.equal(new Set(citas).size, 4);
      assert.ok(citas.every((c) => profetas.has(c)), citas.join(" · "));
    }
  }
});

// ------------------------------------------------------------ la historia
/** Juega un capítulo como quien se lo sabe casi todo, y usa su ayuda en cuanto puede. */
function capitulo(juego: "tribus" | "esgrima", k: number, semilla: number): PartidaLocal {
  const cap = CAMINOS[juego].historia!.capitulos[k], sillas = (cap.rivales ?? 1) + 1, op = opcionesPreguntas(juego, cap.opciones);
  let p = empezarLocal(repartir(juego, { semilla, nivel: cap.nivel, sillas, ...op }), contraLaComputadora(juego, sillas, cap.nivel, String(cap.opciones?.tribus ?? "").split(",")), cap.nivel, op);
  for (let t = 0; p.fase !== "fin" && t < 3_600_000; t += 500) {
    p = avanzarLocal(p, t);
    if (p.fase === "revelar") p = jugarLocal(p, 0, "seguir", t)!;
    else if (puedeLocal(p, 0) && t >= p.desde + 3500) {
      if (puedeAyudar(p, 0)) p = jugarLocal(p, 0, "ayuda", t)!;
      const q = p.reparto.juego === "tribus" && p.cambiada !== null ? p.reparto.repuesto[p.cambiada] : p.reparto.rondas[p.ronda];
      p = jugarLocal(p, 0, q.opciones.indexOf(q.correcta), t)!;
    }
  }
  return p;
}

test("cada capítulo se puede jugar como se pide, el servidor lo repite igual, y sus metas se alcanzan", () => {
  for (const juego of ["tribus", "esgrima"] as const) {
    const c = CAMINOS[juego], caps = c.historia!.capitulos;
    assert.equal(caps.length, 7);
    assert.equal(new Set(caps.map((x) => JSON.stringify([x.nivel, x.rivales, x.opciones]))).size, 7, "ninguno se juega igual que otro");
    caps.forEach((cap, k) => {
      const op = opcionesPreguntas(juego, cap.opciones), tribus = String(cap.opciones?.tribus ?? "").split(",");
      for (const [x, v] of Object.entries(cap.opciones ?? {})) if (x !== "tribus") assert.equal(String(op[x as keyof typeof op]), v, `${cap.titulo}: ${x}=${v}`);
      if (juego === "tribus") assert.ok(tribus.length === (cap.rivales ?? 1) + 1 && new Set(tribus).size === tribus.length && tribus.every(tribuDe), cap.titulo);
      const sacadas = [0, 0, 0];
      for (let s = 1; s <= 12; s++) {
        const p = capitulo(juego, k, s), h = hechosLocal(p, 0), m = paraMandar(p)!;
        if (juego === "tribus") assert.equal(tribuEn(p, 0).id, tribus[0]);
        const leida = leePartida(JSON.parse(JSON.stringify(m)))!;
        assert.ok(esDelCapitulo(c, k, leida), cap.titulo);
        assert.deepEqual(rejuega(juego, leida)!.h, h, cap.titulo);
        if (h.gano === 1) [true, ...cap.metas.map((x) => cumple(c, x, h[x[0]]))].forEach((si, n) => si && sacadas[n]++);
      }
      assert.ok(sacadas.every((n) => n > 0), `${juego} ${cap.titulo}: ${sacadas}`);
    });
  }
});

test("una partida cambiada no se acepta", () => {
  const m = JSON.parse(JSON.stringify(paraMandar(capitulo("tribus", 0, 5))!));
  assert.ok(rejuega("tribus", m));
  assert.equal(rejuega("tribus", { ...m, semilla: m.semilla + 1 })?.h.aciertos === 4, false);
  assert.equal(rejuega("tribus", { ...m, opciones: { ...m.opciones, tribus: "juda,juda" } }), null);
  assert.equal(rejuega("tribus", { ...m, sillas: 1 }), null);
  assert.equal(rejuega("quien", m), null);
});

// ------------------------------------------------------------ la ruta
test("GET /api/juegos-preguntas/:juego reparte sin sesión, no se guarda, y tiene tope por minuto", async () => {
  const app = express();
  registerJuegosPreguntasRoutes(app);
  const srv = app.listen(0, "127.0.0.1");
  await new Promise((r) => srv.once("listening", r));
  const ruta = (x: string) => fetch(`http://127.0.0.1:${(srv.address() as AddressInfo).port}/api/juegos-preguntas/${x}`);
  try {
    const r = await ruta("tribus?semilla=9&nivel=facil&sillas=3&preguntas=8&parte=nuevo");
    assert.equal(r.headers.get("cache-control"), "no-store");
    const d = await r.json();
    assert.deepEqual(d, JSON.parse(JSON.stringify(repartir("tribus", { ...pide("tribus", 9, { preguntas: 8, parte: "nuevo" }), nivel: "facil", sillas: 3 }))));
    assert.equal(d.rondas.length, 9);
    assert.equal(d.semana, semanaClave());
    // la semana la pone el servidor, no quien pide
    assert.equal((await (await ruta("tribus?semilla=9&semana=2020-01-06")).json()).semana, semanaClave());
    assert.equal((await ruta("sabio?semilla=1")).status, 404);
    for (const mala of ["tribus", "tribus?semilla=-1", "tribus?semilla=1.5", "esgrima?semilla=1&sillas=9", "tribus?semilla=x"]) assert.equal((await ruta(mala)).status, 400, mala);
    let tope = 0;
    for (let i = 0; i < 32; i++) if ((await ruta("quien?semilla=1")).status === 429) tope++;
    assert.ok(tope > 0);
  } finally {
    srv.close();
  }
});
