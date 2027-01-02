// El correo de la Cabina: a dónde va cada carta y qué se le contesta.
import assert from "node:assert/strict";
import test from "node:test";
import { atender, destinoDe, motivoDe } from "./correo";

const CLAVE = "k3f9a0c2d4e6b8a1";
const carta = (que: string, datos?: unknown) => ({ af: "cabina", tipo: "guarda", id: 7, que, datos });

test("cada carta a su sitio", () => {
  assert.deepEqual(destinoDe("programa", { clave: CLAVE }), { ruta: `/api/radio/cabina/programas/${CLAVE}`, metodo: "PUT", cuerpo: { clave: CLAVE } });
  assert.equal(destinoDe("programa", { clave: "../../admin" }), null);
  assert.deepEqual(destinoDe("hechos", [1])?.cuerpo, { hechos: [1] });
  assert.deepEqual(destinoDe("hechos", { hechos: [2] })?.cuerpo, { hechos: [2] });
  assert.equal(destinoDe("hechos", {}), null);
  assert.deepEqual(destinoDe("invitacion", undefined), { ruta: "/api/radio/cabina/invitacion", metodo: "POST", cuerpo: {} });
  assert.equal(destinoDe("borrar-todo", {}), null);
});

test("se contesta si llegó, y si no, por qué", async () => {
  const con = (estado: number) => async () => ({ estado, datos: { ok: true } });
  assert.deepEqual(await atender(carta("programa", { clave: CLAVE }), con(200)), { af: "mensajes", tipo: "guardado", id: 7, ok: true, datos: { ok: true } });
  for (const [estado, motivo] of [[401, "sesion"], [403, "no"], [413, "no"], [429, "red"], [503, "red"]] as const) {
    assert.equal(motivoDe(estado), motivo);
    assert.deepEqual(await atender(carta("hechos", []), con(estado)), { af: "mensajes", tipo: "guardado", id: 7, ok: false, motivo });
  }
  assert.equal(((await atender(carta("hechos", []), async () => { throw new TypeError("sin señal"); })) as { motivo: string }).motivo, "red");
  assert.equal(((await atender(carta("otra"), con(200))) as { motivo: string }).motivo, "no");
});

test("lo que no es una carta se deja pasar", async () => {
  for (const x of [null, "hola", { af: "cabina", tipo: "estado" }, { af: "otro", tipo: "guarda", id: 1 }, { af: "cabina", tipo: "guarda", que: "hechos" }]) assert.equal(await atender(x), null);
});
