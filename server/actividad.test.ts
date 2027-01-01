// Quién puede ver la actividad de las personas (server/actividad.ts): npx tsx --test server/actividad.test.ts
// Las cuentas se comparan con un cálculo aparte sobre una base de verdad; aquí, sin base, van los permisos y las consultas.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import express from "express";
import { ROLES, ROLES_ADMIN_WEB } from "@shared/roles";
import { ADMINISTRA, registerActividadRoutes } from "./actividad";
import { permitidoEnRevision } from "./cuenta-en-revision";

const leer = (archivo: string) => readFileSync(new URL(archivo, import.meta.url), "utf8").replace(/\r\n/g, "\n");
type Cuenta = { id: number; role: string; pendienteRevision?: boolean };

async function conServidor(hacer: (pedir: (metodo: string, ruta: string, quien?: Cuenta) => Promise<Response>) => Promise<void>) {
  const app = express();
  let quien: Cuenta | undefined;
  app.use(express.json(), (req, _res, next) => {
    Object.assign(req, { user: quien, isAuthenticated: () => !!quien });
    next();
  });
  registerActividadRoutes(app);
  const servidor = app.listen(0);
  try {
    await new Promise((listo) => servidor.once("listening", listo));
    const base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}/api/admin/actividad`;
    await hacer((metodo, ruta, u) => {
      quien = u;
      return fetch(base + ruta, { method: metodo, ...(metodo === "POST" ? { headers: { "Content-Type": "application/json" }, body: "{}" } : {}) });
    });
  } finally {
    servidor.close();
  }
}

const RUTAS: [string, string][] = [["GET", ""], ["GET", "?desde=2026-12-01&hasta=2026-12-27&equipo=1"], ["GET", "/7"], ["POST", "/excel"]];

test("solo la Administración ve quién entra: nadie más, ni sin cuenta ni por aprobar", async () => {
  await conServidor(async (pedir) => {
    const sinPermiso: (Cuenta | undefined)[] = [
      undefined,
      ...Object.keys(ROLES).filter((r) => !(ROLES_ADMIN_WEB as readonly string[]).includes(r)).map((role) => ({ id: 7, role })),
      ...ROLES_ADMIN_WEB.map((role) => ({ id: 7, role, pendienteRevision: true })),
    ];
    assert.ok(sinPermiso.length > 6);
    for (const u of sinPermiso) {
      for (const [metodo, ruta] of RUTAS) {
        const r = await pedir(metodo, ruta, u);
        assert.equal(r.status, 403, `${metodo} ${ruta} con ${u ? `${u.role}${u.pendienteRevision ? " por aprobar" : ""}` : "nadie"}`);
        assert.ok(!(await r.text()).includes("{"), "un 403 no trae datos");
      }
    }
  });
  assert.equal(permitidoEnRevision("POST", "/api/admin/actividad/excel"), false);
});

test("un número de cuenta imposible dice que no existe, sin preguntarle a la base", async () => {
  await conServidor(async (pedir) => {
    for (const id of ["abc", "0", "-3", "7.5", "99999999999999", "1%20OR%201=1"]) {
      const r = await pedir("GET", `/${id}`, { id: 1, role: "admin" });
      assert.equal(r.status, 404, id);
      assert.equal((await r.json()).message, "Esa cuenta ya no existe.");
      assert.equal(r.headers.get("cache-control"), "no-store");
    }
  });
});

test("las consultas llevan las fechas aparte, y quien administra solo cuenta si su cuenta está aprobada", () => {
  const codigo = leer("./actividad.ts");
  // dentro de una consulta solo puede ir texto fijo del propio archivo
  for (const consulta of codigo.match(/pool\.query\(\s*`[^`]+`/g) ?? []) {
    for (const [, dentro] of consulta.matchAll(/\$\{([^}]+)\}/g)) assert.match(dentro, /^(ADMINISTRA|quienes|tabla|COLUMNAS_RATO|TOPE_VISITAS \+ 1|enMs\("[a-z_.]+"\))$/, dentro);
  }
  for (const r of ROLES_ADMIN_WEB) assert.ok(ADMINISTRA.includes(`'${r}'`), r);
  assert.match(ADMINISTRA, /AND NOT u\.pendiente_revision/);
});

test("las salas de video se abren en su propia pestaña: Jitsi ya no deja usarlas dentro de otra página", () => {
  assert.match(leer("../client/src/components/sala-de-video.tsx"), /href=\{sala\.enlace \?\? salaDeVideo\([^>]+target="_blank" rel="noopener noreferrer"/);
  for (const pieza of ["sala-de-video", "LiveRoom", "LiveClassroom"]) assert.doesNotMatch(leer(`../client/src/components/${pieza}.tsx`), /external_api|<iframe/, pieza);
});

test("el botón atrás cierra las ventanas de las salas de video en vez de sacar de la página", () => {
  for (const pieza of ["sala-de-video", "LiveRoom", "LiveClassroom"]) assert.match(leer(`../client/src/components/${pieza}.tsx`), /<CerrarConAtras alCerrar=/, pieza);
});
