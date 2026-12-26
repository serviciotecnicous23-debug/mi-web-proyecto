import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { api } from "@shared/routes";
import { REGLAS, SIN_ANOTAR, leerFila, lineaDe, reglaDe } from "./historial";
import { leerNota } from "./admin-miembros";

const anota = (metodo: string, ruta: string, ctx: { cuerpo?: any; r?: any; antes?: any; yo?: number } = {}) => {
  const h = reglaDe(metodo, ruta);
  return h && lineaDe(h.regla, { cuerpo: ctx.cuerpo ?? {}, r: ctx.r ?? {}, antes: ctx.antes ?? {}, dato: h.dato, yo: ctx.yo ?? 1 });
};

test("cada cosa que hace la Administración queda dicha en una frase", () => {
  assert.deepEqual(anota("PATCH", "/api/admin/users/7/aprobar", { r: { role: "obrero" } }), { texto: "Aprobó la cuenta de {persona} como «Maestro»", persona: 7 });
  assert.deepEqual(anota("PATCH", "/api/admin/users/7/toggle-active", { r: { isActive: false } }), { texto: "Desactivó la cuenta de {persona}", persona: 7 });
  assert.deepEqual(anota("DELETE", "/api/admin/users/7", { antes: { nombre: "Ana" } }), { texto: "Eliminó la cuenta de Ana", persona: null }, "la cuenta ya no está: queda su nombre");
  assert.equal(anota("POST", "/api/admin/users/aprobar-miembros", { r: { aprobadas: 0 } }), null, "si no había a quién aprobar, no se anota nada");
  assert.equal(anota("POST", "/api/admin/users/aprobar-miembros", { r: { aprobadas: 1 } })?.texto, "Aprobó de una vez a 1 persona");
  assert.deepEqual(anota("PATCH", "/api/enrollments/4", { cuerpo: { status: "completado" }, antes: { nombre: "Fe  viva", persona: 9 } }), { texto: "Dio por completado «Fe viva» a {persona}, con su certificado", persona: 9 });
  assert.equal(anota("PATCH", "/api/enrollments/4", { cuerpo: { status: "rechazado" }, antes: { nombre: "Fe", persona: 9, estado: "aprobado" } })?.texto, "Sacó a {persona} de «Fe»: dejó el curso");
  assert.equal(anota("PATCH", "/api/enrollments/4", { cuerpo: { status: "rechazado" }, antes: { nombre: "Fe", persona: 9, estado: "solicitado" } })?.texto, "Rechazó la inscripción de {persona} en «Fe»");
  assert.equal(anota("DELETE", "/api/courses/3", { antes: { nombre: "Fe" }, r: { resultado: "desactivado" } })?.texto, "Desactivó el curso «Fe»");
  assert.equal(anota("POST", "/api/events", { cuerpo: { title: "Vigilia" } })?.texto, "Creó el evento «Vigilia»");
  assert.equal(anota("POST", "/api/admin/finanzas/gastos", { cuerpo: { nombre: "Render" }, r: { id: 4 } })?.texto, "Anotó un gasto: «Render»");
  assert.equal(anota("POST", "/api/admin/finanzas/gastos", { cuerpo: { nombre: "Render" }, r: { repetido: true } }), null, "se preguntó si era el mismo y no se guardó");
  assert.equal(anota("DELETE", "/api/admin/finanzas/suscripciones/3", { antes: { nombre: "Claude" } })?.texto, "Borró un pago que se repite: «Claude»");
  assert.equal(anota("POST", "/api/team-members", { cuerpo: { name: "Ana" } })?.texto, "Sumó al equipo a «Ana»");
  assert.equal(anota("DELETE", "/api/team-members/2", { antes: { nombre: "Ana" } })?.texto, "Quitó del equipo a «Ana»");
  assert.equal(anota("POST", "/api/library-resources", { cuerpo: { title: "Guía" } })?.texto, "Subió a la biblioteca «Guía»");
  assert.equal(anota("PUT", "/api/admin/textos/anuncio_general", { cuerpo: { titulo: "Vigilia" }, r: { clave: "anuncio_general", quitado: false } })?.texto, "Puso un anuncio en la portada: «Vigilia»");
  assert.equal(anota("PUT", "/api/admin/textos/anuncio_general", { cuerpo: { titulo: "" }, r: { clave: "anuncio_general", quitado: true } })?.texto, "Quitó el anuncio de la portada");
  assert.equal(anota("PUT", "/api/admin/textos/home_verso", { r: { clave: "home_verso", quitado: true } })?.texto, "Volvió a dejar como siempre un texto de la web: «El versículo»");
  assert.equal(anota("PUT", "/api/admin/textos/whatsapp_group_link", { r: { clave: "whatsapp_group_link", quitado: false } })?.texto, "Cambió el enlace del grupo de WhatsApp");
  assert.equal(anota("POST", "/api/admin/avisos", { cuerpo: { titulo: "Estamos en vivo" }, r: { personas: 27 } })?.texto, "Mandó el aviso «Estamos en vivo» a 27 personas");
  assert.equal(anota("POST", "/api/admin/messages/6/responder", {})?.texto, "Contestó un mensaje de contacto");
  assert.equal(anota("PATCH", "/api/admin/live-stream", { r: { isLive: true, sourceType: "youtube", title: "Culto" } })?.texto, "Puso la web en vivo por YouTube: «Culto»");
  assert.equal(anota("PATCH", "/api/admin/live-stream", { r: { isLive: false } })?.texto, "Dejó la web con la radio");
  assert.equal(anota("POST", "/api/admin/correos/enviar", { cuerpo: { para: [1, 2], plantilla: "aprobada" } })?.texto.endsWith("a 2 personas"), true);
});

test("borrar lo propio no es una decisión de la Administración", () => {
  assert.equal(anota("DELETE", "/api/posts/5", { antes: { persona: 1 }, yo: 1 }), null);
  assert.deepEqual(anota("DELETE", "/api/posts/5", { antes: { persona: 8 }, yo: 1 }), { texto: "Borró una publicación de {persona}", persona: 8 });
  assert.equal(anota("DELETE", "/api/posts/5", { antes: {}, yo: 1 }), null, "si ya no estaba, tampoco");
  assert.equal(reglaDe("GET", "/api/events"), null);
  assert.equal(reglaDe("POST", "/api/posts"), null, "publicar lo hace cualquiera");
});

test("ninguna ruta del panel que cambia algo se queda sin anotar", () => {
  const rutas: string[] = [];
  const valor = (expr: string): string => (expr.startsWith("api.") ? String(expr.split(".").slice(1).reduce((o: any, k) => o?.[k], api)) : expr.slice(1, -1));
  for (const f of readdirSync("server").filter((x) => x.endsWith(".ts") && !x.endsWith(".test.ts"))) {
    for (const m of readFileSync(`server/${f}`, "utf8").matchAll(/app\.(post|patch|put|delete)\(\s*(api\.[\w.]+|"[^"]+")/g)) {
      const ruta = valor(m[2]);
      if (ruta.startsWith("/api/admin/")) rutas.push(`${m[1].toUpperCase()} ${ruta}`);
    }
  }
  assert.ok(rutas.length > 15, `solo se encontraron ${rutas.length} rutas del panel`);
  const sueltas = rutas.filter((r) => {
    const [metodo, ruta] = r.split(" ");
    return !SIN_ANOTAR.includes(ruta) && !reglaDe(metodo, ruta.replace(/:(category|fileName|key)/g, "algo").replace(/:\w+/g, "7"));
  });
  assert.deepEqual(sueltas, []);
  assert.equal(new Set(REGLAS.map((r) => `${r.metodo} ${r.ruta}`)).size, REGLAS.length, "no hay dos reglas para la misma ruta");
});

const fila = (mas: object) => ({ id: 1, action: "cuentas.aprobar", entity_type: "panel", details: '{"texto":"Aprobó la cuenta de {persona}"}', t: 1_798_000_000, user_id: 2, quien: "Luis", foto: null, persona_id: 7, persona: "Ana", ...mas });

test("al leerlo, el nombre de la persona se busca; si su cuenta ya no existe, no queda su nombre", () => {
  assert.deepEqual(leerFila(fila({}))!.persona, { id: 7, nombre: "Ana" });
  const sin = leerFila(fila({ persona_id: null, persona: null }))!;
  assert.deepEqual([sin.texto, sin.persona], ["Aprobó una cuenta que ya no existe", null]);
  assert.equal(leerFila(fila({ persona_id: null, persona: null, details: '{"texto":"Le dio a {persona} el rol «Miembro»"}' }))!.texto, "Le dio a alguien que ya no tiene cuenta el rol «Miembro»");
  const academia = leerFila(fila({ entity_type: "academia", action: "academia.nota", details: '{"texto":"Cambió una nota","motivo":"Error"}' }))!;
  assert.deepEqual([academia.grupo, academia.motivo], ["academia", "Error"]);
  assert.equal(leerFila(fila({ entity_type: "alliance_request", action: "review_alliance", details: "aprobada", persona_id: null, persona: null }))!.texto, "Aprobó una alianza", "lo anotado antes del 25-dic también se entiende");
  assert.equal(leerFila(fila({ details: "{roto" })), null, "una línea dañada no rompe la lista");
});

test("una nota necesita su tipo, qué pasó y, si lleva recordatorio, un día que exista y no haya pasado", () => {
  const lee = (x: object) => leerNota(x, "2026-12-25");
  assert.deepEqual(lee({ tipo: "llamada", texto: "  Hablé   con ella.\n\n\n\nTodo bien ", hablarle: "2027-01-08" }), { tipo: "llamada", texto: "Hablé con ella.\n\nTodo bien", hablarle: "2027-01-08" });
  assert.deepEqual(lee({ texto: "Pidió oración", hablarle: "" }), { tipo: "nota", texto: "Pidió oración", hablarle: null });
  assert.deepEqual(lee({ texto: "Para hoy mismo", hablarle: "2026-12-25" }), { tipo: "nota", texto: "Para hoy mismo", hablarle: "2026-12-25" });
  for (const malo of [{ texto: "ok" }, { texto: "Pidió oración", tipo: "otra" }, { texto: "Pidió oración", hablarle: "2026-12-24" }, { texto: "Pidió oración", hablarle: "2027-02-30" }, { texto: "Pidió oración", hablarle: "2028-12-25" }, { texto: "Pidió oración", hablarle: "mañana" }, null]) assert.equal(typeof lee(malo as object), "string", JSON.stringify(malo));
});
