// Quién oye la radio: el aviso entra sin cuenta solo desde nuestras páginas, sin guardar la IP, y el pase no se puede falsificar.
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import test, { after, before } from "node:test";
import express from "express";

process.env.DATABASE_URL ??= "postgres://nadie@127.0.0.1:1/nada";
const { cuentaDelPase, firmarPase, DURA_EL_PASE, registrarEscucha } = await import("./radio-escucha");
const { pool } = await import("./db");

const RADIO = "https://radio.ministerioavivandoelfuego.com", UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/142.0.0.0 Mobile Safari/537.36";
let consultas: { sql: string; v: any[] }[] = [];
const antes = pool.query;
let servidor: ReturnType<express.Express["listen"]>, sitio = "";
before(async () => {
  (pool as any).query = async (sql: string, v: any[] = []) => {
    consultas.push({ sql, v });
    return { rows: [] };
  };
  const app = express();
  app.use(express.json());
  registrarEscucha(app);
  await new Promise<void>((listo) => (servidor = app.listen(0, "127.0.0.1", listo)));
  sitio = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});
after(() => {
  (pool as any).query = antes;
  servidor.close();
});

const aviso = { aparato: "a".repeat(32), rato: "b".repeat(16), s: 60, zona: "America/Bogota", tipo: "telefono", sistema: "Android", en: "radio", fin: false };
const manda = (cuerpo: unknown, cabeceras: Record<string, string> = {}) =>
  fetch(`${sitio}/api/radio/escucha`, { method: "POST", headers: { "Content-Type": "application/json", "User-Agent": UA, Origin: RADIO, ...cabeceras }, body: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo) });

test("el aviso entra como JSON o como texto, y lo que se guarda no lleva la IP ni la clave del aparato", async () => {
  for (const tipo of ["application/json", "text/plain;charset=UTF-8"]) {
    consultas = [];
    const r = await manda(aviso, { "Content-Type": tipo });
    assert.equal(r.status, 204);
    assert.equal(r.headers.get("access-control-allow-origin"), RADIO);
    const guardado = consultas.find((c) => /INSERT INTO radio_escuchas/.test(c.sql))!;
    const texto = JSON.stringify(guardado.v);
    assert.ok(!texto.includes("127.0.0.1") && !texto.includes(aviso.aparato));
    assert.equal(guardado.v[10], 60);
  }
});

test("ni desde otra página, ni sin origen, ni robots, ni basura", async () => {
  consultas = [];
  assert.equal((await manda(aviso, { Origin: "https://otra.example" })).status, 403);
  assert.equal((await manda("no es json", { "Content-Type": "text/plain" })).status, 400);
  assert.equal((await manda({ s: 1 })).status, 400);
  assert.equal((await manda(aviso, { "User-Agent": "Googlebot/2.1" })).status, 204);
  assert.equal(consultas.filter((c) => /INSERT/.test(c.sql)).length, 0);
});

test("el pase es de una cuenta, vence y no se falsifica", () => {
  const pase = firmarPase(7, 1000);
  assert.equal(cuentaDelPase(pase, 2000), 7);
  assert.equal(cuentaDelPase(pase, 1001 + DURA_EL_PASE), null);
  assert.equal(cuentaDelPase(pase.replace(/^7/, "8"), 2000), null);
  assert.equal(cuentaDelPase("7.999999999999.mentira", 2000), null);
  assert.equal(cuentaDelPase(null), null);
});
