// Lo que la Administración hace en Comunidad y en Sitio (25-dic-2026): los avisos, los textos de la web, el anuncio con su día
// de fin, el grupo de WhatsApp, las respuestas a los mensajes y las horas de los eventos.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { GRUPOS, PARTES, alAbrirGrupo } from "../client/src/components/admin/partes-panel";
import { IDEAS_DE_AVISO, LUGARES_AVISO, leerAviso } from "@shared/avisos-panel";
import { ASUNTOS_CONTACTO, ASUNTOS_PARA_QUIEN_ESCRIBE, RESPUESTAS_LISTAS, TOPE_RESPUESTA, diasParaBorrar } from "@shared/contacto";
import { TEXTOS_PANEL, leerAnuncio, leerGrupo, leerTexto } from "@shared/textos-panel";
import { TEXTOS_ORIGINALES } from "@shared/textos-web";
import { cuandoEs } from "./eventos-panel";
import { anuncioDe, vencido } from "./textos-web";

const HOY = "2026-12-25";

test("un aviso lleva título, mensaje, una página de la lista y a quién va", () => {
  const bueno = { titulo: "  Hoy   oramos ", texto: "A las 8, por la radio.", ruta: "/radio", aQuien: "todos" };
  assert.deepEqual(leerAviso(bueno), { titulo: "Hoy oramos", texto: "A las 8, por la radio.", ruta: "/radio", aQuien: "todos" });
  for (const malo of [{ titulo: "Eh" }, { titulo: "x".repeat(61) }, { texto: "no" }, { texto: "x".repeat(241) }, { ruta: "https://otra.web" }, { ruta: "/admin" }, { aQuien: "" }, { aQuien: "rol:inventado" }, { aQuien: "pais:" }])
    assert.equal(typeof leerAviso({ ...bueno, ...malo }), "string", JSON.stringify(malo));
  assert.equal(typeof leerAviso({ ...bueno, aQuien: "rol:miembro" }), "object");
  assert.equal(typeof leerAviso({ ...bueno, aQuien: "pais:Venezuela" }), "object");
  assert.equal(typeof leerAviso(null), "string");
  for (const i of IDEAS_DE_AVISO) assert.equal(typeof leerAviso({ ...i, aQuien: "todos" }), "object", `la idea «${i.nombre}» se puede mandar tal como viene`);
});

test("las páginas a las que lleva un aviso existen", () => {
  const app = readFileSync("client/src/App.tsx", "utf8");
  for (const { ruta } of LUGARES_AVISO) if (ruta) assert.ok(app.includes(`"${ruta}"`), ruta);
});

test("de un texto se guarda solo lo que cambia; vacío o igual, vuelve a lo de siempre", () => {
  assert.deepEqual(leerTexto("home_hero", { texto: "Otra cosa" }), { texto: "Otra cosa" });
  assert.deepEqual(leerTexto("home_hero", { texto: ` ${TEXTOS_ORIGINALES.home_hero.texto} ` }), {});
  assert.deepEqual(leerTexto("home_hero", { texto: "" }), {});
  assert.deepEqual(leerTexto("home_verso", { titulo: "Juan 3:16", texto: TEXTOS_ORIGINALES.home_verso.texto }), { titulo: "Juan 3:16" });
  assert.deepEqual(leerTexto("home_hero", { titulo: "No lleva título", texto: "" }), {}, "lo que ese texto no tiene no se guarda");
  assert.equal(typeof leerTexto("home_hero", { texto: "x".repeat(161) }), "string");
  assert.equal(typeof leerTexto("live_stream_config", { texto: "x" }), "string", "solo los de la lista: ahí viven también cosas que no son textos");
  for (const t of TEXTOS_PANEL) {
    const o: { titulo?: string; texto?: string } = TEXTOS_ORIGINALES[t.clave];
    assert.ok((o.texto ?? "").length <= (t.texto?.tope ?? 0) && (o.titulo ?? "").length <= (t.titulo?.tope ?? 0), `el original de «${t.nombre}» cabe en su campo`);
  }
});

test("el anuncio se guarda entero, se quita vacío y termina el día que dice", () => {
  const a = { titulo: "Vigilia", texto: "A las 8.\nVen.", ruta: "/eventos", hasta: "2026-12-31" };
  assert.deepEqual(leerAnuncio(a, HOY), a);
  assert.equal(leerAnuncio({ titulo: " ", texto: "" }, HOY), null);
  assert.equal(typeof leerAnuncio({ ...a, hasta: "2026-12-24" }, HOY), "string", "un día que ya pasó");
  assert.equal(typeof leerAnuncio({ ...a, hasta: "2026-13-40" }, HOY), "string");
  assert.equal(typeof leerAnuncio({ ...a, ruta: "//otra.web" }, HOY), "string");
  assert.equal(typeof leerAnuncio({ ...a, titulo: "" }, HOY), "string", "con mensaje y sin título");
  const guardado = anuncioDe({ title: a.titulo, content: JSON.stringify({ texto: a.texto, ruta: a.ruta, hasta: a.hasta }) })!;
  assert.deepEqual(guardado, a);
  assert.equal(vencido(guardado, "2026-12-31"), false, "ese día todavía se ve");
  assert.equal(vencido(guardado, "2027-01-01"), true);
  assert.equal(vencido({ ...a, hasta: null }, "2030-01-01"), false);
  assert.equal(anuncioDe(undefined), null);
  assert.equal(anuncioDe({ title: "Viejo", content: "texto suelto" })?.texto, "texto suelto", "lo guardado antes del 25-dic");
});

test("el grupo solo acepta enlaces de WhatsApp", () => {
  assert.deepEqual(leerGrupo("chat.whatsapp.com/AbC123"), { enlace: "https://chat.whatsapp.com/AbC123" });
  assert.deepEqual(leerGrupo("  https://chat.whatsapp.com/AbC123 "), { enlace: "https://chat.whatsapp.com/AbC123" });
  assert.deepEqual(leerGrupo(""), { enlace: "" });
  for (const malo of ["https://otra.web/chat.whatsapp.com", "https://chat.whatsapp.com.otra.web/x", "javascript:alert(1)", "https://chat.whatsapp.com/"]) assert.equal(typeof leerGrupo(malo), "string", malo);
});

test("lo público de los textos no enseña nada más de lo guardado", () => {
  const ruta = readFileSync("server/textos-web.ts", "utf8");
  const publico = ruta.slice(ruta.indexOf("async function publicos"), ruta.indexOf("export function registerTextosRoutes"));
  assert.match(publico, /section_key = ANY\(\$1::text\[\]\)/, "pide solo los textos de la lista");
  assert.doesNotMatch(publico, /CLAVE_GRUPO|updated_by/, "ni el grupo de WhatsApp ni quién lo cambió");
  assert.doesNotMatch(readFileSync("server/routes.ts", "utf8"), /getAllSiteContent/, "la lista entera (salas y transmisión) no sale por ninguna ruta");
});

test("cada asunto de Contacto tiene su nombre, su manera de decírselo y su respuesta lista", () => {
  // «cuenta» llega desde /eliminar-cuenta; los demás, del formulario de contacto
  const formularios = readFileSync("client/src/pages/contacto.tsx", "utf8") + readFileSync("client/src/pages/eliminar-cuenta.tsx", "utf8");
  for (const clave of Object.keys(ASUNTOS_CONTACTO)) {
    assert.ok(formularios.includes(`"${clave}"`), `«${clave}» sale de algún formulario`);
    assert.ok(clave === "otro" || ASUNTOS_PARA_QUIEN_ESCRIBE[clave], clave);
    assert.ok(RESPUESTAS_LISTAS[clave] && RESPUESTAS_LISTAS[clave].length < TOPE_RESPUESTA, clave);
  }
});

test("un pedido de eliminar la cuenta cuenta los 30 días", () => {
  const ahora = new Date("2026-12-25T12:00:00Z");
  assert.equal(diasParaBorrar(new Date("2026-12-25T10:00:00Z"), ahora), 30);
  assert.equal(diasParaBorrar(new Date("2026-11-29T12:00:00Z"), ahora), 4);
  assert.ok(diasParaBorrar(new Date("2026-11-01T12:00:00Z"), ahora) <= 0);
});

test("la hora de un evento se dice con la de Texas, sin importar dónde corre el servidor", () => {
  const plano = (t: string) => t.replace(/[\u00a0\u202f]/g, " ");
  assert.match(plano(cuandoEs("2026-12-31T01:00:00Z")), /^miércoles, 30 de diciembre a las 7:00 p\.? ?m\.? \(hora de Texas\)$/);
  assert.match(plano(cuandoEs(new Date("2026-07-04T00:30:00Z"))), /^viernes, 3 de julio a las 7:30 p/, "en verano, una hora menos de diferencia");
});

test("una sección se abre donde algo espera; si no, en su parte principal", () => {
  const de = (id: string) => GRUPOS.find((g) => g.id === id)!;
  assert.equal(alAbrirGrupo(de("personas"), {}), "users");
  assert.equal(alAbrirGrupo(de("personas"), { pending: 2, users: 1 }), "pending");
  assert.equal(alAbrirGrupo(de("comunidad"), {}), "messages");
  assert.equal(alAbrirGrupo(de("comunidad"), { denuncias: 3 }), "denuncias");
  assert.equal(new Set(PARTES).size, PARTES.length);
  const pagina = readFileSync("client/src/pages/admin.tsx", "utf8");
  for (const p of PARTES) assert.ok(pagina.includes(`<TabsContent value="${p}"`), `la parte «${p}» tiene su pantalla`);
});
