// Pruebas de guardar «Mis datos» (useUpdateUser) y de abrir una sala de video: npx tsx --test client/src/hooks/use-users.test.ts
// El gancho de verdad, dibujado una vez sin navegador (react-dom/server) y con el servidor de mentira: así se ve qué queda
// guardado en el navegador después de guardar.
import { afterEach, test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useStartLiveRoom, useUpdateUser } from "./use-users";

const CUENTA = ["/api/user"];
const fetchDeVerdad = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = fetchDeVerdad;
});

/** El servidor de mentira: contesta al PATCH con `respuesta` y anota lo que le pidieron. */
function servidor(respuesta: unknown) {
  const pedidos: { url: string; metodo?: string; cuerpo: unknown }[] = [];
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    pedidos.push({ url: String(url), metodo: init?.method, cuerpo: init?.body ? JSON.parse(String(init.body)) : null });
    return new Response(JSON.stringify(respuesta), { status: 200, headers: { "Content-Type": "application/json" } });
  }) as typeof fetch;
  return pedidos;
}

/** `guardar` de useUpdateUser, como lo usa «Mis datos». */
function guardarCon(qc: QueryClient) {
  let guardar: ReturnType<typeof useUpdateUser>["mutateAsync"] | undefined;
  function Prueba() {
    guardar = useUpdateUser({ silencioso: true }).mutateAsync;
    return null;
  }
  renderToString(createElement(QueryClientProvider, { client: qc }, createElement(Prueba)));
  return guardar!;
}

test("al guardar los datos propios, la cuenta del navegador ya queda con lo nuevo (y se vuelve a pedir igual)", async () => {
  const qc = new QueryClient();
  // lo que trae /api/user y el PATCH no (rolSolicitado de una cuenta en revisión, por ejemplo) se queda
  qc.setQueryData(CUENTA, { id: 7, username: "luis", displayName: "Luis", country: "Mexico", role: "miembro", rolSolicitado: "obrero" });
  const pedidos = servidor({ id: 7, username: "luis", displayName: "Luis Pérez", country: "Perú", role: "miembro" });
  await guardarCon(qc)({ id: 7, updates: { displayName: "Luis Pérez", country: "Perú" } });
  assert.deepEqual(pedidos, [{ url: "/api/users/7", metodo: "PATCH", cuerpo: { displayName: "Luis Pérez", country: "Perú" } }]);
  // la cabecera muestra el nombre nuevo aunque /api/user tarde, y «Mis datos» se vuelve a abrir con lo guardado
  assert.deepEqual(qc.getQueryData(CUENTA), { id: 7, username: "luis", displayName: "Luis Pérez", country: "Perú", role: "miembro", rolSolicitado: "obrero" });
  assert.equal(qc.getQueryState(CUENTA)?.isInvalidated, true, "la cuenta se vuelve a pedir igual");
});

test("si la Administración guarda a otra persona, su propia cuenta no se toca", async () => {
  const qc = new QueryClient();
  const admin = { id: 1, username: "servicio-tecnico", displayName: "Servicio Técnico", role: "admin" };
  qc.setQueryData(CUENTA, admin);
  servidor({ id: 9, username: "maria", displayName: "María", role: "miembro" });
  await guardarCon(qc)({ id: 9, updates: { displayName: "María" } });
  assert.deepEqual(qc.getQueryData(CUENTA), admin);
  assert.equal(qc.getQueryState(CUENTA)?.isInvalidated, true);
});

test("sin una cuenta guardada en el navegador, no se inventa una", async () => {
  const qc = new QueryClient();
  qc.setQueryData(CUENTA, null);
  servidor({ id: 7, username: "luis", displayName: "Luis" });
  await guardarCon(qc)({ id: 7, updates: { displayName: "Luis" } });
  assert.equal(qc.getQueryData(CUENTA), null);
});

test("si otra persona ya abrió la sala, se dice por qué no se abrió otra y se vuelve a pedir, para mostrar esa", async () => {
  const qc = new QueryClient();
  const sala = ["/api/live-room/:context/:contextId", "prayer", "main"];
  qc.setQueryData(sala, { isLive: false });
  globalThis.fetch = (async () => new Response(JSON.stringify({ message: "Esa sala ya está abierta." }), { status: 409 })) as typeof fetch;
  let abrir: ReturnType<typeof useStartLiveRoom>["mutateAsync"] | undefined;
  function Prueba() {
    abrir = useStartLiveRoom().mutateAsync;
    return null;
  }
  renderToString(createElement(QueryClientProvider, { client: qc }, createElement(Prueba)));
  await assert.rejects(abrir!({ context: "prayer", contextId: "main", enlace: null }), { message: "Esa sala ya está abierta." });
  assert.equal(qc.getQueryState(sala)?.isInvalidated, true);
});
