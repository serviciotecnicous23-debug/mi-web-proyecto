// Cuánto tiempo está cada persona: cómo se suma cada aviso a su visita (shared/ratos.ts).
import test from "node:test";
import assert from "node:assert/strict";
import { LOTES_QUE_GUARDA, OTRA_VISITA_MS, abrirPagina, aparatoDe, juntarPartes, leerLotes, repartir, sumarLote, sumaDe, tiempoDe, type AparatoRato, type ParteRato, type Partes, type Rato } from "./ratos";

const LAS_8 = Date.parse("2027-01-12T14:00:00Z"); // 8 a. m. en Texas
const s = (n: number) => n * 1000;
const min = (n: number) => n * 60_000;

/** Los avisos, uno tras otro, como los guarda el servidor. */
function dia() {
  const filas: Rato[] = [];
  const guardar = (r: Rato | null) => {
    if (!r) return;
    if (r.id == null) filas.push({ ...r, id: filas.length + 1 });
    else filas[filas.length - 1] = r;
  };
  const cuentas = new Map<string, number>();
  const yo = {
    filas,
    abre(ms: number, parte: ParteRato = "inicio", aparato: AparatoRato = "telefono") {
      guardar(abrirPagina(filas.at(-1) ?? null, LAS_8 + ms, parte, aparato));
      return yo;
    },
    /** Un aviso de la página `pagina`. Con `n`, uno que se repite. */
    avisa(ms: number, partes: Partes, { pagina = "tel1", aparato = "telefono" as AparatoRato, hace = 0, n = 0 } = {}) {
      const num = n || (cuentas.get(pagina) ?? 0) + 1;
      cuentas.set(pagina, Math.max(num, cuentas.get(pagina) ?? 0));
      guardar(sumarLote(filas.at(-1) ?? null, LAS_8 + ms, pagina, { n: num, partes, parte: Object.keys(partes).at(-1) as ParteRato, hace }, aparato));
      return yo;
    },
  };
  return yo;
}

test("una visita: a qué hora entró, cuánto duró y en qué partes estuvo", () => {
  const { filas } = dia().abre(0).avisa(s(60), { inicio: 60 }).abre(s(70), "academia").avisa(s(120), { inicio: 10, academia: 50 }).avisa(s(145), { academia: 25 });
  assert.equal(filas.length, 1);
  const [v] = filas;
  assert.deepEqual([v.empezo, v.ultima, v.dia], [LAS_8, LAS_8 + s(145), "2027-01-12"]);
  assert.deepEqual([v.segundos, v.paginas, v.partes, v.parte], [145, 2, { inicio: 70, academia: 75 }, "academia"]);
});

test("un aviso repetido no suma dos veces, aunque hayan pasado horas", () => {
  const { filas } = dia().abre(0).avisa(s(60), { inicio: 60 }).avisa(min(20), { inicio: 60 }, { n: 1 }).avisa(min(20), { inicio: 30 }, { n: 2 });
  assert.equal(filas[0].segundos, 90);
  // la visita ya es otra y el repetido es de la anterior
  const d = dia().abre(0).avisa(s(60), { inicio: 60 }).abre(min(120), "radio").avisa(min(125), { inicio: 60 }, { n: 1 });
  assert.deepEqual(d.filas.map((f) => f.segundos), [60, 0]);
});

test("dos pestañas o dos aparatos a la vez cuentan una sola vez", () => {
  const pc = { pagina: "pc01", aparato: "computadora" as const };
  const { filas } = dia().abre(0).abre(s(5), "radio", "computadora").avisa(s(60), { inicio: 60 }).avisa(s(65), { radio: 60 }, pc).avisa(s(120), { inicio: 60 }).avisa(s(125), { radio: 60 }, pc);
  assert.equal(filas.length, 1);
  assert.equal(filas[0].segundos, 125);
  assert.deepEqual(filas[0].aparatos, ["telefono", "computadora"]);
});

test("lo que estuvo sin señal llega después, con su hora", () => {
  // dos ratos sin señal, el segundo media hora después del primero; los dos llegan juntos a las 9
  const { filas } = dia().abre(0, "academia").avisa(min(60), { academia: 60 }, { hace: 59 * 60 }).avisa(min(60), { academia: 120 }, { hace: 20 * 60 });
  assert.deepEqual(filas.map((f) => [(f.empezo - LAS_8) / 60_000, (f.ultima - LAS_8) / 60_000, f.segundos]), [[0, 1, 60], [38, 40, 120]]);
});

test("después de media hora es otra visita, aunque no haya abierto otra página", () => {
  const { filas } = dia().abre(0).avisa(s(60), { inicio: 60 }).avisa(s(60) + OTRA_VISITA_MS + s(31), { inicio: 30 });
  assert.deepEqual(filas.map((f) => [f.segundos, f.paginas]), [[60, 1], [30, 1]]);
  assert.equal(filas[1].empezo, LAS_8 + s(61) + OTRA_VISITA_MS);
  assert.equal(dia().abre(0).abre(OTRA_VISITA_MS, "academia").filas.length, 1);
  assert.equal(dia().abre(0).abre(OTRA_VISITA_MS + 1, "academia").filas.length, 2);
});

test("pasada la medianoche de Texas sigue como otra visita, y cada una queda en su día", () => {
  const las12 = Date.parse("2027-01-13T06:00:00Z") - LAS_8;
  const { filas } = dia().abre(las12 - s(90)).avisa(las12 - s(30), { inicio: 60 }).avisa(las12 + s(30), { inicio: 60 }).avisa(las12 + s(90), { inicio: 60 });
  assert.deepEqual(filas.map((f) => [f.dia, f.segundos]), [["2027-01-12", 120], ["2027-01-13", 60]]);
});

test("pasar un segundo por la página no es una visita, y un reloj que se atrasa no quita ni inventa tiempo", () => {
  assert.equal(dia().avisa(0, { inicio: 1 }).filas.length, 0);
  const { filas } = dia().abre(0).avisa(s(60), { inicio: 60 }).avisa(s(20), { inicio: 30 }).avisa(s(90), { inicio: 30 });
  assert.deepEqual([filas[0].segundos, filas[0].ultima], [90, LAS_8 + s(90)]);
});

test("se acuerda del último aviso de las páginas abiertas, no de todas las que hubo", () => {
  const d = dia().abre(0);
  for (let i = 0; i < 30; i++) d.avisa(min(i + 1), { inicio: 60 }, { pagina: `pag${i + 10}` });
  assert.equal(d.filas[0].segundos, 1800);
  assert.equal(d.filas[0].avisos.length, 8);
  assert.deepEqual(d.filas[0].avisos.at(-1), ["pag39", 1]);
});

test("repartir: cada parte se achica igual y la suma da justo", () => {
  assert.deepEqual(repartir({ inicio: 10, academia: 50 }, 30), { inicio: 5, academia: 25 });
  assert.deepEqual(repartir({ inicio: 10 }, 60), { inicio: 10 });
  assert.deepEqual(repartir({ inicio: 10, radio: 10 }, 0), {});
  for (let k = 0; k <= 97; k++) assert.equal(sumaDe(repartir({ inicio: 13, academia: 41, radio: 7, juegos: 36 }, k)), k);
  assert.deepEqual(juntarPartes({ inicio: 5, radio: 1 }, {}, { inicio: 2, academia: 3 }), { inicio: 7, radio: 1, academia: 3 });
});

test("lo que manda el navegador se revisa: solo partes que existen, en segundos y en orden", () => {
  const bien = { n: 1, parte: "academia", partes: { academia: 60 }, hace: 0 };
  const leer = (...lotes: unknown[]) => leerLotes({ pagina: "abc123", lotes })?.lotes;
  assert.deepEqual(leer({ ...bien, n: 2, partes: { academia: 60, otra: 30, radio: -4, inicio: "20", constructor: 9, juegos: 1.5 } }, bien), [bien, { ...bien, n: 2 }]);
  assert.deepEqual(leer({ ...bien, parte: "panel", partes: { panel: 60 } }), [{ ...bien, parte: "panel", partes: { panel: 60 } }]);
  assert.equal(sumaDe(leer({ ...bien, partes: { academia: 300, radio: 300 } })![0].partes), 300);
  assert.equal(leer(...Array.from({ length: 200 }, (_, i) => ({ ...bien, n: i + 1 })))!.length, LOTES_QUE_GUARDA);
  for (const malo of [null, 7, "x", {}, { ...bien, n: 0 }, { ...bien, n: "1" }, { ...bien, parte: "nada" }, { ...bien, partes: {} }, { ...bien, partes: null }, { ...bien, partes: { academia: Infinity } }, { ...bien, partes: { academia: 9000 } }, { ...bien, hace: -1 }, { ...bien, hace: 90_000 }, { ...bien, hace: undefined }]) {
    assert.equal(leer(malo), undefined, JSON.stringify(malo));
  }
  for (const malo of [null, 7, "x", {}, { pagina: "abc123" }, { pagina: "a:1,b", lotes: [bien] }, { pagina: "", lotes: [bien] }, { pagina: "abc123", lotes: "x" }]) assert.equal(leerLotes(malo), null, JSON.stringify(malo));
});

test("desde qué aparato", () => {
  assert.equal(aparatoDe("Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Mobile AvivandoApp", true), "app");
  assert.equal(aparatoDe("Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) Mobile/15E148 Safari/604.1", false), "telefono");
  assert.equal(aparatoDe("Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/143.0 Mobile Safari/537.36", false), "telefono");
  assert.equal(aparatoDe("Mozilla/5.0 (Linux; Android 15; SM-X710) AppleWebKit/537.36 Chrome/143.0 Safari/537.36", false), "tableta");
  assert.equal(aparatoDe("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36", false), "computadora");
  assert.equal(aparatoDe(undefined, false), "computadora");
  // el iPad y la Mac dicen lo mismo: la página avisa si es una tableta, y solo vale con esa firma
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/26.0 Safari/605.1.15";
  assert.deepEqual([aparatoDe(mac, false), aparatoDe(mac, false, true), aparatoDe(mac, true, true)], ["computadora", "tableta", "app"]);
  assert.equal(aparatoDe("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0 Safari/537.36", false, true), "computadora");
});

test("el tiempo, escrito", () => {
  assert.deepEqual([0, 20, 40, 480, 3600, 4320, 93_600].map(tiempoDe), ["0 min", "menos de 1 min", "1 min", "8 min", "1 h", "1 h 12 min", "26 h"]);
});
