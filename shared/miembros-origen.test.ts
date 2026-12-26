import { test } from "node:test";
import assert from "node:assert/strict";
import { categoriaDe, etiquetaOrigen, leerOrigen, origenDeLlegada, textoCategoria, textoFuente, textoOrigen, type OrigenMiembro } from "./miembros-origen";

const origen = (o: Partial<OrigenMiembro>): OrigenMiembro => ({ categoria: "amigo", porMedioDe: null, porMedio: null, detalle: null, automatico: false, fuente: null, fecha: "2026-12-26T12:00:00.000Z", ...o });

test("la categoría escrita se junta con la fija que se le parece; si no, queda la escrita", () => {
  assert.equal(categoriaDe("amigos"), "amigo");
  assert.equal(categoriaDe("  Redes  "), "redes");
  assert.equal(categoriaDe("REDES SOCIALES"), "redes");
  assert.equal(categoriaDe("Invitado"), "invitado");
  assert.equal(categoriaDe("Campaña de jóvenes"), "Campaña de jóvenes");
  assert.equal(categoriaDe("x".repeat(50))?.length, 32);
  assert.equal(categoriaDe("   "), null);
  assert.equal(categoriaDe(7), null);
});

test("lo que manda la Administración se revisa", () => {
  assert.deepEqual(leerOrigen({ categoria: "invitado", porMedioDe: 12, porMedioTexto: "se ignora", detalle: "  vino a la vigilia  " }), { categoria: "invitado", porMedioDe: 12, porMedioTexto: null, detalle: "vino a la vigilia" });
  assert.deepEqual(leerOrigen({ categoria: "amigo", porMedioDe: "", porMedioTexto: "el pastor Juan" }), { categoria: "amigo", porMedioDe: null, porMedioTexto: "el pastor Juan", detalle: null });
  assert.equal(typeof leerOrigen({ categoria: "" }), "string");
  assert.equal(typeof leerOrigen({ categoria: "amigo", porMedioDe: "1; DROP" }), "string");
  assert.equal(typeof leerOrigen({ categoria: "amigo", porMedioDe: 0 }), "string");
  assert.equal(typeof leerOrigen(null), "string");
});

test("lo que la web anota sola al crear la cuenta", () => {
  assert.deepEqual(origenDeLlegada({ fuente: "instagram", anuncio: true, campana: "navidad 2026" }), { categoria: "anuncio", detalle: "Instagram · campaña «navidad 2026»", fuente: "instagram:anuncio" });
  assert.deepEqual(origenDeLlegada({ fuente: "tiktok", anuncio: false, campana: null }), { categoria: "redes", detalle: "TikTok", fuente: "tiktok" });
  assert.equal(origenDeLlegada({ fuente: "radio", anuncio: false, campana: null }).categoria, "radio");
  assert.deepEqual(origenDeLlegada({ fuente: "google", anuncio: false, campana: null }), { categoria: "otro", detalle: "Búsqueda en Google", fuente: "google" });
});

test("cómo se dice en la lista y en la búsqueda", () => {
  assert.equal(etiquetaOrigen(origen({ categoria: "invitado", porMedio: "Ana Pérez" })), "Invitado · Ana Pérez");
  assert.equal(etiquetaOrigen(origen({ categoria: "anuncio", detalle: "Facebook · campaña «x»", automatico: true })), "Anuncio · Facebook");
  assert.equal(etiquetaOrigen(origen({ categoria: "redes", detalle: "un detalle largo", automatico: false })), "Redes");
  assert.equal(etiquetaOrigen(origen({ categoria: "Campaña de jóvenes" })), "Campaña de jóvenes");
  assert.equal(textoCategoria("iglesia"), "Una iglesia");
  assert.equal(textoOrigen(origen({ categoria: "invitado", porMedio: "Ana", detalle: "la vigilia" })), "Invitado Ana la vigilia");
  assert.equal(textoOrigen(null), "");
  assert.equal(textoFuente("facebook:anuncio"), "un anuncio de Facebook");
  assert.equal(textoFuente("google"), "una búsqueda en Google");
  assert.equal(textoFuente("tiktok"), "TikTok");
  assert.equal(textoFuente("nada"), "");
  assert.equal(textoFuente("invitacion"), "el enlace para invitar de un miembro");
});
