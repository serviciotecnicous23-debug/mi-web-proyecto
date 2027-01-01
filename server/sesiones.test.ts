// Pruebas del cierre de sesiones (server/sesiones.ts): npx tsx --test server/sesiones.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cerrarSesionesDe, consultaCerrarSesiones, esCuentaEliminada, type ConsultaSesiones, PATRON_CUENTA_ELIMINADA, abrirCuentasSinDesactivar } from "./sesiones";

test("la consulta borra las sesiones de la cuenta por el id que guarda passport, con o sin la sesión que se queda", () => {
  const todas = consultaCerrarSesiones(170);
  assert.match(todas.texto, /^DELETE FROM "user_sessions" WHERE/);
  assert.match(todas.texto, /"sess" -> 'passport' ->> 'user'\) = \$1/);
  assert.match(todas.texto, /\$2::text IS NULL OR "sid" <> \$2::text/);
  assert.deepEqual(todas.valores, ["170", null]);
  assert.deepEqual(consultaCerrarSesiones(170, "abc123").valores, ["170", "abc123"]);
});

test("cerrarSesionesDe usa la consulta, devuelve cuántas cerró y no rompe si la base falla", async () => {
  const vistas: Array<{ texto: string; valores: unknown[] }> = [];
  const base: ConsultaSesiones = {
    query: async (texto, valores) => {
      vistas.push({ texto, valores });
      return { rowCount: 2 };
    },
  };
  assert.equal(await cerrarSesionesDe(base, 7, "sid-actual"), 2);
  assert.deepEqual(vistas[0].valores, ["7", "sid-actual"]);

  // sin base de datos (sesiones en memoria) o con un id que no es válido, no hace nada
  assert.equal(await cerrarSesionesDe(null, 7), 0);
  assert.equal(await cerrarSesionesDe(base, 0), 0);
  assert.equal(await cerrarSesionesDe(base, Number.NaN), 0);
  assert.equal(vistas.length, 1);

  const rota: ConsultaSesiones = {
    query: async () => {
      throw new Error("sin conexión");
    },
  };
  const error = console.error;
  console.error = () => {};
  try {
    assert.equal(await cerrarSesionesDe(rota, 7), 0);
  } finally {
    console.error = error;
  }
});

test("solo la fila anónima que deja «Eliminar mi cuenta» cuenta como borrada", () => {
  assert.equal(esCuentaEliminada({ id: 170, username: "eliminada-170-be0865e4", isActive: false }), true);
  // una cuenta activa, otro id, otro formato o un nombre parecido no lo son
  assert.equal(esCuentaEliminada({ id: 170, username: "eliminada-170-be0865e4", isActive: true }), false);
  assert.equal(esCuentaEliminada({ id: 171, username: "eliminada-170-be0865e4", isActive: false }), false);
  assert.equal(esCuentaEliminada({ id: 170, username: "eliminada-170-xyz", isActive: false }), false);
  assert.equal(esCuentaEliminada({ id: 170, username: "Eliminada-170-be0865e4", isActive: false }), false);
  assert.equal(esCuentaEliminada({ id: 170, username: "eliminada-170-be0865e4x", isActive: false }), false);
  // una cuenta desactivada por la Administración (inactiva, con su nombre de siempre) sigue siendo una cuenta normal
  assert.equal(esCuentaEliminada({ id: 12, username: "maria.lopez", isActive: false }), false);
  assert.equal(esCuentaEliminada(null), false);
  assert.equal(esCuentaEliminada(undefined), false);
});

test("abrir las cuentas que esperaban (18-dic) nunca reactiva una cuenta que su dueño borró", () => {
  // el mismo patrón que usa PostgreSQL con `~` (distingue mayúsculas, como RegExp sin banderas)
  const borrada = new RegExp(PATRON_CUENTA_ELIMINADA);
  assert.equal(borrada.test("eliminada-170-be0865e4"), true);
  assert.equal(borrada.test("eliminada-9-00000000"), true);
  // las cuentas que esperaban su aprobación sí pasan a activas (no son filas borradas)
  for (const u of ["maria.lopez", "pastor_juan", "Eliminada-170-be0865e4", "eliminada-170-xyz", "eliminada-170-be0865e4x", "xeliminada-170-be0865e4"]) {
    assert.equal(borrada.test(u), false, u);
  }
  // y coincide con esCuentaEliminada para las filas inactivas de su mismo id
  assert.equal(esCuentaEliminada({ id: 170, username: "eliminada-170-be0865e4", isActive: false }), borrada.test("eliminada-170-be0865e4"));
});

test("al arrancar se abren las cuentas que esperaban, nunca las que la Administración desactivó", async () => {
  const hechas: { texto: string; valores: unknown[] }[] = [];
  const db = {
    query: async (texto: string, valores: unknown[]) => {
      hechas.push({ texto, valores });
      return { rowCount: 2 };
    },
  };
  assert.equal(await abrirCuentasSinDesactivar(db), 2);
  assert.equal(hechas.length, 1);
  const { texto, valores } = hechas[0];
  // pasan a activas y en revisión (siguen en «Solicitudes»)…
  assert.match(texto, /SET is_active = true, pendiente_revision = true/);
  // …solo las inactivas que nadie desactivó y que no son la fila de una cuenta borrada
  assert.match(texto, /is_active = false/);
  assert.match(texto, /desactivada_en IS NULL/);
  assert.match(texto, /username !~ \$1/);
  assert.deepEqual(valores, [PATRON_CUENTA_ELIMINADA]);
  // sin filas que tocar devuelve 0
  assert.equal(await abrirCuentasSinDesactivar({ query: async () => ({ rowCount: null }) }), 0);
});

test("una cuenta desactivada no conserva ninguna puerta abierta: ni la sesión, ni el chat, ni la ciudad", () => {
  const rutas = readFileSync("server/routes.ts", "utf8").replace(/\r\n/g, "\n");
  assert.match(rutas, /if \(!user \|\| esCuentaEliminada\(user\) \|\| estaDesactivada\(user\)\) return done\(null, false\);/);
  const cerrar = rutas.slice(rutas.indexOf("const cerrarSesiones = async"), rutas.indexOf("return cerradas;"));
  assert.match(cerrar, /cerrarChatDe\(userId\);\n\s+cerrarCabinaDe\(userId\);\n\s+if \(!salvo\) sacarCuentaDeLaCiudad\(userId\);/, "al cambiar la contraseña, el aparato que se queda sigue en la ciudad");
});
