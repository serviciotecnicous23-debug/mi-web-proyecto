import { test } from "node:test";
import assert from "node:assert/strict";
import { deDondeViene, leerLlegada, limpiarCampana } from "./de-donde-viene";

const CASA = "ministerioavivandoelfuego.com";
const web = (q = "") => `https://${CASA}/bienvenida${q}`;

test("lo que dice el anuncio manda: la red, si se pagó y la campaña", () => {
  assert.deepEqual(deDondeViene(web("?utm_source=ig&utm_medium=paid_social&utm_campaign=navidad_2026"), "", CASA), { fuente: "instagram", anuncio: true, campana: "navidad 2026" });
  assert.deepEqual(deDondeViene(web("?utm_source=facebook&utm_medium=cpc"), "https://l.instagram.com/", CASA), { fuente: "facebook", anuncio: true, campana: null });
  assert.deepEqual(deDondeViene(web("?utm_source=tiktok&utm_medium=social"), "", CASA), { fuente: "tiktok", anuncio: false, campana: null });
  assert.equal(deDondeViene(web("?utm_source=boletin"), "", CASA)?.fuente, "otra-web");
});

test("sin marcas, la página de donde venía; también desde las aplicaciones de Android", () => {
  assert.deepEqual(deDondeViene(web(), "https://l.facebook.com/", CASA), { fuente: "facebook", anuncio: false, campana: null });
  assert.equal(deDondeViene(web(), "https://www.youtube.com/", CASA)?.fuente, "youtube");
  assert.equal(deDondeViene(web(), "https://www.google.com.mx/", CASA)?.fuente, "google");
  assert.equal(deDondeViene(web(), "https://t.co/abc", CASA)?.fuente, "x");
  assert.equal(deDondeViene(web(), "android-app://com.instagram.android", CASA)?.fuente, "instagram");
  assert.equal(deDondeViene(web(), "https://radio.ministerioavivandoelfuego.com/public/avivando", CASA)?.fuente, "radio");
  assert.equal(deDondeViene(web("?desde=radio"), "", CASA)?.fuente, "radio", "el botón «Ministerio» de la página de la radio");
  assert.equal(deDondeViene(web("?source=radio-app"), "", CASA)?.fuente, "radio", "la aplicación de la radio");
  assert.equal(deDondeViene(web(), "https://un-blog.org/articulo", CASA)?.fuente, "otra-web");
});

test("las marcas de clic: fbclid no dice que fue un anuncio; ttclid y gclid sí", () => {
  assert.deepEqual(deDondeViene(web("?fbclid=IwAR0abc"), "", CASA), { fuente: "facebook", anuncio: false, campana: null });
  assert.deepEqual(deDondeViene(web("?ttclid=E.C.P.abc"), "", CASA), { fuente: "tiktok", anuncio: true, campana: null });
  assert.deepEqual(deDondeViene(web("?gclid=Cj0abc"), "https://www.google.com/", CASA), { fuente: "google", anuncio: true, campana: null });
});

test("no cuenta como llegada: directo, desde la misma web, desde la prueba local ni al volver de pagar", () => {
  assert.equal(deDondeViene(web(), "", CASA), null);
  assert.equal(deDondeViene(web(), `https://www.${CASA}/academia`, CASA), null);
  assert.equal(deDondeViene(web(), "http://localhost:5000/", CASA), null);
  assert.equal(deDondeViene(web(), "https://checkout.stripe.com/c/pay/abc", CASA), null);
  assert.equal(deDondeViene(web(), "https://accounts.google.com/", CASA)?.fuente, "otra-web");
  assert.equal(deDondeViene("no es una dirección", "", CASA), null);
});

test("lo que manda el navegador se revisa: red conocida, sí o no, y la campaña limpia y corta", () => {
  assert.deepEqual(leerLlegada({ fuente: "instagram", anuncio: true, campana: "Navidad <script>" }), { fuente: "instagram", anuncio: true, campana: "Navidad script" });
  assert.deepEqual(leerLlegada({ fuente: "tiktok", anuncio: "sí" }), { fuente: "tiktok", anuncio: false, campana: null });
  assert.equal(leerLlegada({ fuente: "myspace" }), null);
  assert.equal(leerLlegada("facebook"), null);
  assert.equal(leerLlegada(null), null);
  assert.equal(limpiarCampana("x".repeat(90))?.length, 60);
  assert.equal(limpiarCampana("  ___ "), null);
});
