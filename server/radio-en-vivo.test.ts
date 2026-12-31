/** El letrero de que alguien transmite en la radio: cuándo sale, cuándo se quita, y que la emisora no reciba una pregunta por persona. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { crearRadioEnVivo } from "./radio-en-vivo";

const SEG = 1000, HORA = Date.parse("2026-12-31T20:00:00Z");
/** Una emisora de mentira con su reloj. */
function emisora() {
  const e = {
    ahora: HORA, preguntas: 0, cae: false, desde: null as number | null, sinHora: false,
    vivo: crearRadioEnVivo(async () => {
      e.preguntas++;
      if (e.cae) throw new Error("sin señal");
      return { station: { name: "Radio" }, live: { is_live: e.desde !== null, streamer_name: "", broadcast_start: e.desde === null || e.sinHora ? null : e.desde / SEG }, now_playing: { song: { title: "Oración de la noche", artist: "Ruth" } } };
    }, () => e.ahora),
    async pasan(segundos: number) {
      e.ahora += segundos * SEG;
      return (await e.vivo())?.programa ?? null;
    },
  };
  return e;
}

test("mil personas a la vez son una sola pregunta, y otra a los veinte segundos", async () => {
  const e = emisora();
  e.desde = HORA - 60 * SEG;
  const r = await Promise.all(Array.from({ length: 1000 }, () => e.vivo()));
  assert.ok(r.every((x) => x?.programa === "Oración de la noche" && x.con === "Ruth"));
  assert.equal(e.preguntas, 1);
  await e.pasan(19);
  assert.equal(e.preguntas, 1);
  await e.pasan(1);
  assert.equal(e.preguntas, 2);
});

test("quien solo comprueba su clave no hace un destello, y al terminar el letrero se quita", async () => {
  const e = emisora();
  assert.equal(await e.pasan(0), null);
  e.desde = e.ahora + 18 * SEG;
  assert.equal(await e.pasan(20), null, "entró hace dos segundos");
  e.desde = null;
  assert.equal(await e.pasan(20), null);
  e.desde = e.ahora;
  assert.equal(await e.pasan(20), "Oración de la noche");
  e.desde = null;
  assert.equal(await e.pasan(20), null);
  // sin la hora en que empezó, se le cree
  e.desde = e.ahora;
  e.sinHora = true;
  assert.equal(await e.pasan(20), "Oración de la noche");
});

test("a quien se le corta el internet y vuelve no se le espera otra vez", async () => {
  const e = emisora();
  e.desde = HORA - 60 * SEG;
  assert.equal(await e.pasan(0), "Oración de la noche");
  e.desde = e.ahora + 19 * SEG;
  assert.equal(await e.pasan(20), "Oración de la noche");
});

test("si la emisora no contesta, lo último vale un minuto y medio y nada más", async () => {
  const e = emisora();
  e.desde = HORA - 60 * SEG;
  await e.pasan(0);
  e.cae = true;
  assert.equal(await e.pasan(60), "Oración de la noche");
  assert.equal(await e.pasan(60), null);
  e.cae = false;
  assert.equal(await e.pasan(20), "Oración de la noche");
});

test("la dirección va antes de la sesión, y el letrero está en las dos barras, la bolita y la portada", () => {
  const lee = (f: string) => readFileSync(f, "utf8"), rutas = lee("server/routes.ts");
  assert.ok(rutas.indexOf("registerRadioEnVivo(app)") > 0 && rutas.indexOf("registerRadioEnVivo(app)") < rutas.indexOf("app.use(sessionMiddleware"), "lo pregunta cada página: no puede leer la cuenta");
  for (const f of ["client/src/components/MobileTabBar.tsx", "client/src/components/layout.tsx"]) {
    const s = lee(f);
    assert.ok(s.includes("sello-vivo") && s.includes('<span className="sr-only">En vivo ahora</span>'), `${f}: el letrero y su texto para quien no ve`);
  }
  assert.ok(lee("client/src/components/RadioDock.tsx").includes("sello-vivo"));
  assert.equal(lee("client/src/pages/home.tsx").match(/<RadioEnVivo \/>/g)?.length, 2, "con cuenta y sin ella");
});
