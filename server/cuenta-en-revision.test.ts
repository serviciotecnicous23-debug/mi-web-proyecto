// Pruebas de las cuentas en revisión (server/cuenta-en-revision.ts): npx tsx --test server/cuenta-en-revision.test.ts
// Pedido de Luis (24-dic-2026): una cuenta sin aprobar puede inscribirse en la academia y estudiar, y ninguna función
// extra, sea cual sea la clasificación que haya pedido.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextFunction, Request, Response } from "express";
import { aprobarCuentasConRolDado, cuentaEfectiva, estaDesactivada, limiteEnRevision, permitidoEnRevision } from "./cuenta-en-revision";
import { alcanceDe, CAPACIDADES } from "@shared/academia-permisos";
import { puedeRevisar, veVistaPrevia } from "@shared/academia-base";

const AQUI = dirname(fileURLToPath(import.meta.url));

test("una cuenta en revisión cuenta como miembro, sea cual sea el rol que pidió", () => {
  const pide = (role: string) => cuentaEfectiva({ id: 7, role, isActive: true, pendienteRevision: true });
  assert.deepEqual(pide("obrero"), { id: 7, role: "miembro", rolSolicitado: "obrero", isActive: false, pendienteRevision: true });
  assert.equal(pide("miembro").role, "miembro");
  assert.equal(pide("usuario").role, "usuario");
  // ni siquiera un rol de administración que hubiera quedado sin aprobar
  for (const r of ["admin", "director", "staff_global", "maestro_ministerio", "maestro_iglesia", "admin_iglesia"]) assert.equal(pide(r).role, "miembro", r);
  // la academia: ninguna capacidad de seguimiento, solo lo suyo
  const suyo = pide("obrero").role;
  for (const c of CAPACIDADES) assert.ok(["no", "propio"].includes(alcanceDe(suyo, c.id)), c.id);
  assert.equal(puedeRevisar(suyo), false);
  assert.equal(veVistaPrevia(suyo), false);
});

test("aprobada o desactivada, la cuenta queda como está", () => {
  const aprobada = { id: 7, role: "obrero", isActive: true, pendienteRevision: false };
  assert.equal(cuentaEfectiva(aprobada), aprobada);
  const sinDato = { role: "miembro", isActive: true };
  assert.equal(cuentaEfectiva(sinDato), sinDato);
  assert.equal(estaDesactivada({ isActive: false, pendienteRevision: false }), true);
  assert.equal(estaDesactivada({ isActive: false, pendienteRevision: true }), false);
  assert.equal(estaDesactivada(aprobada), false);
  assert.equal(estaDesactivada(undefined), false);
});

/** Las rutas del servidor que escriben algo, con su dirección (las de `api.…` salen de shared/routes.ts). */
function rutasQueEscriben(): string[] {
  const archivos = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      if (statSync(p).isDirectory()) return n === "node_modules" ? [] : archivos(p);
      return n.endsWith(".ts") && !n.includes(".test.") ? [p] : [];
    });
  const compartidas = readFileSync(join(AQUI, "..", "shared", "routes.ts"), "utf8");
  const direcciones = [...compartidas.matchAll(/method:\s*"(POST|PUT|PATCH|DELETE)"(?:\s+as const)?,\s*path:\s*"([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`);
  const propias = archivos(AQUI).flatMap((f) =>
    [...readFileSync(f, "utf8").matchAll(/\bapp\.(post|put|patch|delete)\(\s*["'`]([^"'`]+)["'`]/g)].map((m) => `${m[1].toUpperCase()} ${m[2]}`),
  );
  return [...new Set([...direcciones, ...propias])].sort();
}
/** Una dirección de ejemplo: `/api/events/:id` → `/api/events/7`. */
const ejemplo = (ruta: string) => ruta.replace(/\$\{[^}]+\}/g, "x").replace(/:[A-Za-z]+/g, "7");

test("fuera de la academia, solo puede escribir lo de su cuenta y lo de un visitante", () => {
  const todas = rutasQueEscriben();
  assert.ok(todas.length > 200, `se encontraron ${todas.length} rutas`);
  const abiertas = todas.filter((r) => {
    const [metodo, ruta] = r.split(" ");
    return metodo !== "DELETE" && !/^\/api\/(academia|cuaderno)\//.test(ruta) && permitidoEnRevision(metodo, ejemplo(ruta));
  });
  // Si esta lista cambia, alguien le abrió (o le cerró) una función a las cuentas sin aprobar: que sea a propósito.
  assert.deepEqual(abiertas, [
    "PATCH /api/email-preferences",
    "PATCH /api/messages/:userId/read",
    "PATCH /api/notifications/:id/read",
    "PATCH /api/notifications/read-all",
    "PATCH /api/users/:id",
    "POST /api/account/delete",
    "POST /api/alliance-requests",
    "POST /api/bloqueos",
    "POST /api/contact",
    "POST /api/correos/baja/:id/:firma",
    "POST /api/donations/public",
    "POST /api/donations/stripe-checkout",
    "POST /api/events/:eventId/rsvp",
    // la página avisa si algo se rompió, sin decir a quién (server/fallos.ts)
    "POST /api/fallos",
    "POST /api/forgot-password",
    "POST /api/juegos/:slug/logro",
    "POST /api/juegos/:slug/partida/recuperar",
    "POST /api/juegos/:slug/puntaje",
    "POST /api/juegos/actividad/:id/aplauso",
    "POST /api/link-previews",
    "POST /api/live-room/:context/:contextId/join",
    "POST /api/live-room/:context/:contextId/leave",
    "POST /api/login",
    "POST /api/logout",
    "POST /api/member-channeling",
    // solo para contestarle a la Administración cuando ella le escribió primero: lo comprueba server/chat.ts (server/chat-administracion.test.ts)
    "POST /api/messages",
    "POST /api/prayer-activities/:activityId/attend",
    "POST /api/push/subscribe",
    "POST /api/push/unsubscribe",
    "POST /api/register",
    "POST /api/reports",
    "POST /api/resend-my-verification",
    "POST /api/resend-verification",
    "POST /api/reset-password",
    // la historia de «¿Quién es sabio?» se juega sin cuenta (server/sabio-columnas.ts)
    "POST /api/sabio/columnas/${nombre}",
    "POST /api/sermons/:id/notes",
    "POST /api/stripe/webhook",
    "POST /api/teacher-profiles",
    "POST /api/upload/avatar",
    "POST /api/users/change-password",
    "POST /api/verify-email",
    "POST /api/visita",
    "POST /api/visita/rato",
    "PUT /api/app/mia",
    "PUT /api/juegos/:slug/partida",
  ]);
});

test("lo de la academia queda abierto y lo de la comunidad, los maestros y la administración, cerrado", () => {
  const abre = (m: string, r: string, carpeta?: string) => assert.equal(permitidoEnRevision(m, r, carpeta), true, `${m} ${r}`);
  const cierra = (m: string, r: string, carpeta?: string) => assert.equal(permitidoEnRevision(m, r, carpeta), false, `${m} ${r}`);
  abre("POST", "/api/academia/inscripcion");
  abre("POST", "/api/academia/materia/biblia/inscripcion");
  abre("POST", "/api/cuaderno/notas");
  abre("POST", "/api/upload/file", "academia");
  abre("GET", "/api/posts");
  abre("DELETE", "/api/posts/7");
  cierra("POST", "/api/upload/file");
  cierra("POST", "/api/upload/file", "chat");
  // (a la Administración sí le puede contestar cuando ella le escribió: server/chat-administracion.test.ts)
  for (const r of ["/api/posts", "/api/dm/messages/7/reaction", "/api/dm/typing/7", "/api/friends/request", "/api/events", "/api/prayer-requests", "/api/small-groups/7/join", "/api/bible/notes", "/api/enrollments", "/api/teacher-requests", "/api/jerusalen/personaje", "/api/region-posts/7/reactions", "/api/courses", "/api/sermons", "/api/cartelera/announcements"]) cierra("POST", r);
  cierra("PATCH", "/api/admin/users/7/role");
  cierra("DELETE", "/api/admin/users/7");
  cierra("GET", "/api/friends/search");
});

test("el límite solo toca a las cuentas en revisión, sin distinguir mayúsculas en la dirección", () => {
  const pasa = (user: unknown, method: string, path: string, query: Record<string, string> = {}) => {
    let codigo = 0;
    let siguio = false;
    const res = { status: (c: number) => ((codigo = c), res), json: () => res } as unknown as Response;
    limiteEnRevision({ user, method, path, query } as unknown as Request, res, (() => { siguio = true; }) as NextFunction);
    return siguio ? "pasa" : codigo;
  };
  const enRevision = { id: 7, role: "miembro", pendienteRevision: true };
  assert.equal(pasa(enRevision, "POST", "/api/posts"), 403);
  assert.equal(pasa(enRevision, "POST", "/API/Posts/"), 403);
  assert.equal(pasa(enRevision, "POST", "/api/academia/inscripcion"), "pasa");
  assert.equal(pasa(enRevision, "POST", "/api/upload/file", { carpeta: "academia" }), "pasa");
  assert.equal(pasa(enRevision, "GET", "/academia"), "pasa");
  assert.equal(pasa({ id: 8, role: "miembro", pendienteRevision: false }, "POST", "/api/posts"), "pasa");
  assert.equal(pasa(undefined, "POST", "/api/contact"), "pasa");
});

test("al arrancar, quien ya tenía un rol dado por la Administración queda aprobado; el que lo pidió, no", async () => {
  const hechas: { texto: string; valores: unknown[] }[] = [];
  const n = await aprobarCuentasConRolDado({ query: async (texto, valores) => (hechas.push({ texto, valores }), { rowCount: 1 }) });
  assert.equal(n, 1);
  assert.match(hechas[0].texto, /SET pendiente_revision = false WHERE pendiente_revision AND role <> ALL\(\$1::text\[\]\)/);
  assert.deepEqual(hechas[0].valores, [["miembro", "usuario", "obrero"]]);
});
