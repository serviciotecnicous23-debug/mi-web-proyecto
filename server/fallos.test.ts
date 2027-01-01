// El registro propio de fallos: qué se anota, qué no es un fallo y que nada diga a quién le pasó.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import express from "express";
import { equipoDe, esRuido, esTipoDelNavegador, lugarSinDatos, mensajeSinDatos, pilaCorta } from "@shared/fallos";

process.env.DATABASE_URL ??= "postgres://nadie@127.0.0.1:1/nada";
const { claveDeFallo, guardarFallos, noPudo, queDijo, registerFallosRoutes, vigilarRespuestas } = await import("./fallos");
const { pool } = await import("./db");

const leer = (ruta: string) => fs.readFileSync(path.join(import.meta.dirname, ruta), "utf8");

test("la dirección queda sin números ni códigos, pero dice qué página o qué lección era", () => {
  const casos: [string, string][] = [
    ["/", "/"],
    ["/academia/leccion/biblia-1", "/academia/leccion/biblia-1"],
    ["/academia/materia/n3-hermeneutica", "/academia/materia/n3-hermeneutica"],
    ["/aula/4821?ver=notas#abajo", "/aula/:n"],
    ["/academia/certificado/AF-2026-K7QX", "/academia/certificado/:codigo"],
    ["/juegos/mesa/sala/KQZT", "/juegos/mesa/sala/:codigo"],
    ["/restablecer/9f8a7c6b5d4e3f2a1b0c9d8e7f6a5b4c", "/restablecer/:codigo"],
    ["/perfil/Juan%20P%C3%A9rez", "/perfil/:codigo"],
    ["//otro.sitio/x", "//:codigo/x"],
  ];
  for (const [ruta, queda] of casos) assert.equal(lugarSinDatos(ruta), queda);
  assert.ok(lugarSinDatos(`/${"a".repeat(5000)}`).length < 70);
});

test("el mensaje queda sin correos, números largos ni lo que alguien escribió", () => {
  assert.equal(mensajeSinDatos("TypeError: Cannot read properties of undefined (reading 'titulo')"), "TypeError: Cannot read properties of undefined (reading 'titulo')");
  assert.equal(mensajeSinDatos("No se pudo escribir a ana.perez+1@correo.com.ve (58414123456)"), "No se pudo escribir a «correo» (…)");
  assert.equal(mensajeSinDatos('error: invalid input syntax for type integer: "mi clave es 1234"'), "error: invalid input syntax for type integer");
  assert.equal(mensajeSinDatos(`SyntaxError: Unexpected token 'M', "Mi nombre "... is not valid JSON`), "SyntaxError: Unexpected token 'M' (JSON)");
  assert.equal(mensajeSinDatos("No abrió https://ministerioavivandoelfuego.com/aula/77?codigo=secreto"), "No abrió ministerioavivandoelfuego.com/aula/:n");
  assert.ok(mensajeSinDatos("x ".repeat(50_000)).length <= 220);
});

test("de la pila quedan los primeros pasos, con su archivo y su línea, sin el sitio", () => {
  const chrome = "TypeError: x\n    at Nota (https://ministerioavivandoelfuego.com/assets/nota-Ab12Cd34.js?v=2:3:41872)\n    at https://ministerioavivandoelfuego.com/assets/index-Zz.js:9:1\n    at <anonymous>";
  assert.equal(pilaCorta(chrome), "at Nota (/assets/nota-Ab12Cd34.js:3:41872)\nat /assets/index-Zz.js:9:1");
  assert.equal(pilaCorta("Nota@https://ministerioavivandoelfuego.com/assets/nota-Ab12Cd34.js:3:41872\n@https://x.com/a.js:1:2"), "Nota@/assets/nota-Ab12Cd34.js:3:41872\n@/a.js:1:2");
  assert.equal(pilaCorta("Error: y\n    at guardar (/opt/render/project/src/dist/index.cjs:120:44)"), "at guardar (index.cjs:120:44)");
  assert.equal(pilaCorta("Error: y\n    at consulta (/opt/render/project/src/node_modules/pg/lib/client.js:9:1)\n    at async node:internal/process/task_queues:104:5\n    at async cursos (/opt/render/project/src/dist/index.cjs:7:2)"), "at async cursos (index.cjs:7:2)");
  assert.equal(pilaCorta("lo que alguien escribió en su cuaderno"), "");
});

test("la señal que se va, lo que la persona cancela y las extensiones del navegador no son fallos de la web", () => {
  const error = (message: string, name = "TypeError", stack = "") => ({ name, message, stack });
  for (const e of [
    error("Failed to fetch"), error("Load failed"), error("Failed to fetch dynamically imported module: https://x.com/a.js"),
    error("The operation was aborted", "AbortError"), error("play() failed because the user didn't interact", "NotAllowedError"),
    error("Script error.", "Error"), error("ResizeObserver loop completed with undelivered notifications.", "Error"), error("404: {\"message\":\"No está\"}", "Error"),
    error("x is null", "TypeError", "at f (chrome-extension://abc/inject.js:1:2)"), error("x is null", "TypeError", "f@safari-web-extension://abc/inject.js:1:2"),
  ]) assert.equal(esRuido(e), true, e.message);
  assert.equal(esRuido(error("Cannot read properties of null (reading 'id')")), false);
  // si la página entera se cayó, hay que saberlo aunque haya sido la señal; una extensión, nunca
  assert.equal(esRuido(error("Failed to fetch dynamically imported module: https://x.com/a.js"), "pantalla"), false);
  assert.equal(esRuido(error("x is null", "TypeError", "at f (chrome-extension://abc/inject.js:1:2)"), "pantalla"), true);
});

test("el equipo dice de qué clase es, nunca cuál", () => {
  const casos: [string, string][] = [
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1", "iPhone · Safari 18"],
    ["Mozilla/5.0 (Linux; Android 14; SM-A155M) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36", "Android · Samsung 28"],
    ["Mozilla/5.0 (Linux; Android 16; Pixel 9; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 AvivandoApp", "Android · la aplicación"],
    ["Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36 Edg/159.0.0.0", "Windows · Edge 159"],
    ["Mozilla/5.0 (Linux; Android 13; M2101K7AG) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/490.0.0.0;]", "Android · Facebook"],
    ["", "Otro equipo"],
  ];
  for (const [agente, queda] of casos) assert.equal(equipoDe(agente), queda);
});

test("las lecciones de una materia cuentan como un solo fallo; otra página, no", () => {
  const f = (lugar: string) => claveDeFallo({ tipo: "parte", lugar, mensaje: "TypeError: x" });
  assert.equal(f("/academia/practica/biblia-1"), f("/academia/practica/biblia-6"));
  assert.notEqual(f("/academia/practica/biblia-1"), f("/academia/practica/oracion-1"));
  assert.ok(!esTipoDelNavegador("servidor") && !esTipoDelNavegador("otro") && esTipoDelNavegador("arranque"));
  assert.ok(noPudo(500) && noPudo(502) && !noPudo(503) && !noPudo(404));
});

test("de la base se anota lo que respondió, no la consulta con sus datos", () => {
  const consulta = "Failed query: insert into \"users\" values ($1)\nparams: ana@correo.com,secreto";
  assert.equal(queDijo(new Error(consulta, { cause: new Error('column "apodo" does not exist') })), 'Error: column "apodo" does not exist');
  assert.equal(queDijo(new Error(consulta)), "La base no respondió");
  assert.equal(queDijo(new TypeError("x is not a function")), "TypeError: x is not a function");
});

test("se anota lo que avisa la página y lo que el servidor no pudo responder, juntando los iguales y sin decir a quién", async () => {
  const guardado: unknown[][] = [];
  const antes = pool.query;
  (pool as any).query = async (sql: string, valores?: unknown[]) => {
    if (/INSERT INTO fallos_web/.test(sql)) guardado.push(valores!);
    return { rows: [], rowCount: 0 };
  };
  const app = express();
  app.use(express.json(), vigilarRespuestas);
  registerFallosRoutes(app);
  // casi todas las rutas atrapan su error, lo escriben en el registro y responden ellas mismas
  app.get("/api/cursos/:id", async (_req, res) => {
    await new Promise((listo) => setImmediate(listo));
    console.error("[cursos]", new Error("se cortó la base de ana@correo.com"));
    res.status(500).json({ message: "No se pudo" });
  });
  app.get("/api/cursos/:id/temas", (_req, res) => {
    console.error("[temas]", new Error("Failed query: select 1", { cause: Object.assign(new Error("out of range"), { code: "22003" }) }));
    res.status(500).end();
  });
  app.get("/api/apagado", (_req, res) => void res.status(503).end());
  const registro = console.error;
  const servidor = app.listen(0);
  try {
    const base = `http://127.0.0.1:${(servidor.address() as { port: number }).port}`;
    const avisar = (cuerpo: object, agente = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6) Version/18.6 Safari/604.1") =>
      fetch(`${base}/api/fallos`, { method: "POST", headers: { "Content-Type": "application/json", "User-Agent": agente }, body: JSON.stringify(cuerpo) });
    const caida = { tipo: "pantalla", mensaje: "TypeError: x is undefined", lugar: "/aula/55", pila: "at f (https://x.com/a.js:1:2)" };
    assert.equal((await avisar(caida)).status, 204);
    await avisar(caida);
    await avisar({ ...caida, tipo: "servidor" });
    await avisar({ tipo: "pantalla" });
    await avisar(caida, "Googlebot/2.1");
    await fetch(`${base}/api/cursos/812`);
    await fetch(`${base}/api/cursos/99999999999999/temas`);
    await fetch(`${base}/api/apagado`);
    // sin ser de la Administración, la lista no se ve
    (app.request as any).isAuthenticated = () => false;
    assert.equal((await fetch(`${base}/api/admin/fallos`)).status, 403);
    assert.equal((await fetch(`${base}/api/admin/fallos/1/arreglado`, { method: "POST" })).status, 403);
    await guardarFallos();
  } finally {
    servidor.close();
    (pool as any).query = antes;
    console.error = registro;
  }
  const [, tipo, lugar, mensaje, pila, , equipos, veces] = guardado[0];
  assert.deepEqual([tipo, lugar, mensaje, pila, equipos, veces], ["pantalla", "/aula/:n", "TypeError: x is undefined", "at f (/a.js:1:2)", ["iPhone · Safari 18"], 2]);
  assert.deepEqual(guardado[1].slice(1, 4), ["servidor", "GET /api/cursos/:id", "Error: se cortó la base de «correo»"]);
  assert.match(String(guardado[1][4]), /fallos\.test\.ts/);
  assert.equal(guardado.length, 2);
});

test("la página avisa sin la cuenta, y la tabla no tiene dónde guardar quién fue", () => {
  assert.match(leer("../client/src/lib/fallos.ts"), /credentials: "omit"/);
  const tabla = /CREATE TABLE IF NOT EXISTS "fallos_web" \(([\s\S]*?)\n\);/.exec(leer("fallos.ts"))![1];
  assert.doesNotMatch(tabla, /user|cuenta|correo|red|ip\b/i);
});
