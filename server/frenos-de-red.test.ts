/** Los frenos por conexión, con el express de verdad: quién gasta el cupo, y que una conexión no le quite el suyo a otra. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import type { AddressInfo } from "node:net";
import express, { type Request, type RequestHandler } from "express";
import { CUENTAS_CON_CORREO, CUENTAS_POR_HORA, claveDeRed, crearFrenoDeRegistros, frenoDeFallos, frenoDePedidos } from "./frenos-de-red";

/** Pide `veces` a una ruta frenada que contesta `estado`; devuelve lo que contestó cada vez. */
async function pide(freno: RequestHandler, tandas: { red: string; veces: number; estado: number }[]) {
  const app = express();
  app.post("/x/:estado", freno, (req, res) => void res.sendStatus(Number(req.params.estado)));
  const http = app.listen(0, "127.0.0.1");
  await new Promise((listo) => http.once("listening", listo));
  try {
    const salen: number[] = [];
    for (const { red, veces, estado } of tandas)
      for (let i = 0; i < veces; i++) salen.push((await fetch(`http://127.0.0.1:${(http.address() as AddressInfo).port}/x/${estado}`, { method: "POST", headers: { "cf-connecting-ip": red } })).status);
    return salen;
  } finally {
    http.close();
  }
}

test("pedir un correo o escribir por Contacto cuenta siempre, y la conexión de al lado sigue con su cupo", async () => {
  const salen = await pide(frenoDePedidos(3), [{ red: "203.0.113.7", veces: 5, estado: 200 }, { red: "203.0.113.8", veces: 1, estado: 200 }]);
  assert.deepEqual(salen, [200, 200, 200, 429, 429, 200]);
});

test("entrar bien no gasta el cupo de quienes comparten la wifi; equivocarse sí", async () => {
  const red = "203.0.113.9";
  assert.deepEqual(await pide(frenoDeFallos(2), [{ red, veces: 6, estado: 200 }, { red, veces: 3, estado: 401 }]), [200, 200, 200, 200, 200, 200, 401, 401, 429]);
});

test("la conexión es la que dice Cloudflare; lo que no es una dirección no vale, y una red IPv6 es una sola", () => {
  const de = (cf: string | undefined, ip = "10.0.0.1") => claveDeRed({ headers: cf === undefined ? {} : { "cf-connecting-ip": cf }, ip } as unknown as Request);
  assert.equal(de("203.0.113.7"), "203.0.113.7");
  for (const raro of [undefined, "", "hola", "203.0.113.7, 10.1.1.1"]) assert.equal(de(raro), "10.0.0.1");
  assert.equal(de("2001:db8:1:2::1"), de("2001:db8:1:2::ffff"));
  assert.notEqual(de("2001:db8:1:2::1"), de("2001:db8:9:9::1"));
});

test("de muchas cuentas seguidas en una hora: primero con su correo, luego sin él, y después hay que esperar", () => {
  let ahora = 0;
  const f = crearFrenoDeRegistros(() => ahora), red = "203.0.113.7";
  const salen = Array.from({ length: CUENTAS_POR_HORA }, () => (assert.ok(f.cabe(red)), (ahora += 1000), f.anota(red)));
  assert.equal(salen.filter(Boolean).length, CUENTAS_CON_CORREO);
  assert.ok(salen.slice(0, CUENTAS_CON_CORREO).every(Boolean), "las primeras");
  assert.equal(f.cabe(red), false);
  assert.equal(f.cabe("203.0.113.8"), true);
  ahora += 60 * 60_000;
  assert.equal(f.cabe(red), true);
  assert.equal(f.anota(red), true);
});

test("ningún freno del servidor usa la dirección del intermediario", () => {
  for (const f of readdirSync("server").filter((x) => x.endsWith(".ts") && !x.endsWith(".test.ts"))) {
    for (const l of readFileSync(`server/${f}`, "utf8").split("\n")) if (/frenar\(|keyGenerator/.test(l)) assert.doesNotMatch(l, /req\.ip/, `${f}: ${l.trim()}`);
  }
  const rutas = readFileSync("server/routes.ts", "utf8");
  for (const r of ['"/api/forgot-password"', '"/api/resend-verification"', "api.contact.send.path", '"/api/alliance-requests"'])
    assert.match(rutas, new RegExp(`app\\.post\\(${r.replace(/[.]/g, "\\.")}, [^\\n]*frenoDePedidos\\(`), `${r} cuenta todos sus pedidos`);
});
