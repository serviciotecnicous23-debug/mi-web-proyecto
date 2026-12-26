// La vista previa de un evento compartido con su enlace (/eventos?ver=). npx tsx --test server/seo-eventos.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { eventoDeLaDireccion, metaDeEvento, renderPageHtml, type EventoCompartido } from "./seo";

const PAGINA =
  '<html><head><title>X</title><meta name="description" content="Y" /><link rel="canonical" href="Z" />' +
  '<meta property="og:url" content="Z" /><meta property="og:title" content="T" /><meta property="og:description" content="D" />\n' +
  '    <meta property="og:image" content="https://ministerioavivandoelfuego.com/icons/og-image.jpg?v=6" />\n' +
  '    <meta property="og:image:type" content="image/jpeg" />\n' +
  '    <meta property="og:image:width" content="1200" />\n' +
  '    <meta property="og:image:height" content="630" />\n' +
  '    <meta property="og:image:alt" content="Llama" />\n' +
  '<meta name="twitter:title" content="T" /><meta name="twitter:description" content="D" />' +
  '<meta name="twitter:image" content="https://ministerioavivandoelfuego.com/icons/og-image.jpg?v=6" /></head><body></body></html>';

// martes 29 de diciembre de 2026, 7:00 p. m. en Texas (UTC-6)
const BASE: EventoCompartido = {
  id: 4,
  titulo: "Campaña «Fuego en Houston»",
  fecha: new Date("2026-12-30T01:00:00Z"),
  lugar: "Iglesia Central, Houston, TX",
  texto: "Tres noches de **alabanza** y oración.",
  foto: null,
};

test("solo /eventos?ver=<número> es un evento compartido", () => {
  assert.equal(eventoDeLaDireccion("/eventos?ver=12"), 12);
  assert.equal(eventoDeLaDireccion("/eventos/?ver=12&fbclid=abc"), 12);
  for (const otra of ["/eventos", "/eventos?ver=", "/eventos?ver=abc", "/eventos?ver=0", "/eventos?ver=1e3", "/eventos?ver=12345678901", "/eventos?p=3", "/comunidad?ver=3", "/calendario?ver=3"]) {
    assert.equal(eventoDeLaDireccion(otra), null, otra);
  }
});

test("el título dice cuál es; la descripción, cuándo en la hora de Texas, dónde y de qué se trata", () => {
  const m = metaDeEvento(BASE);
  assert.equal(m.title, "Campaña «Fuego en Houston» · Eventos Avivando el Fuego");
  assert.match(m.description, /^Martes 29 de diciembre, 7:00 p\.\s?m\. \(hora de Texas\) · Iglesia Central, Houston, TX · Tres noches de alabanza y oración\.$/);
  assert.equal(m.url, "https://ministerioavivandoelfuego.com/eventos?ver=4");
  assert.equal(m.imagen, null);
  const largo = metaDeEvento({ ...BASE, texto: "palabra ".repeat(80) }).description;
  assert.ok(Array.from(largo).length <= 200 && largo.endsWith("palabra…"), largo);
});

test("el cartel sale solo si es una dirección web segura o de la propia página", () => {
  assert.equal(metaDeEvento({ ...BASE, foto: "https://pub-x.r2.dev/eventos/cartel.jpg" }).imagen, "https://pub-x.r2.dev/eventos/cartel.jpg");
  assert.equal(metaDeEvento({ ...BASE, foto: "/uploads/eventos/cartel.png" }).imagen, "https://ministerioavivandoelfuego.com/uploads/eventos/cartel.png");
  for (const mala of ["javascript:alert(1)", "data:image/png;base64,AAAA", "//otro.com/x.jpg", "http://inseguro.com/x.jpg", "https://x.com/a b.jpg", ""]) {
    assert.equal(metaDeEvento({ ...BASE, foto: mala }).imagen, null, mala);
  }
});

test("la página lleva lo del evento, con lo escrito a salvo, y su cartel en lugar de la imagen general", () => {
  const html = renderPageHtml(PAGINA, "/eventos?ver=4", null, { ...BASE, titulo: 'Vigilia "<b>"', foto: "https://pub-x.r2.dev/c.jpg?a=1&b=2" });
  assert.match(html, /<title>Vigilia &quot;&lt;b&gt;&quot; · Eventos Avivando el Fuego<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/ministerioavivandoelfuego\.com\/eventos" \/>/);
  assert.match(html, /<meta property="og:url" content="https:\/\/ministerioavivandoelfuego\.com\/eventos\?ver=4" \/>/);
  assert.match(html, /<meta property="og:image" content="https:\/\/pub-x\.r2\.dev\/c\.jpg\?a=1&amp;b=2" \/>/);
  assert.match(html, /<meta name="twitter:image" content="https:\/\/pub-x\.r2\.dev\/c\.jpg\?a=1&amp;b=2" \/>/);
  assert.ok(!/og:image:(type|width|height)/.test(html), "sin el tamaño de la imagen general");
  assert.match(html, /<meta property="og:image:alt" content="Cartel del evento «Vigilia &quot;&lt;b&gt;&quot;»" \/>/);
  assert.ok(!html.includes("<b>"), "nada de lo escrito entra como código");
});

test("sin cartel, la imagen general; sin evento, o en otra página, la vista previa de siempre", () => {
  const sinCartel = renderPageHtml(PAGINA, "/eventos?ver=4", null, BASE);
  assert.match(sinCartel, /og:image" content="https:\/\/ministerioavivandoelfuego\.com\/icons\/og-image\.jpg\?v=6"/);
  assert.match(sinCartel, /og:image:width" content="1200"/);
  const siempre = renderPageHtml(PAGINA, "/eventos");
  assert.equal(renderPageHtml(PAGINA, "/eventos?ver=4", null, null), siempre);
  assert.equal(renderPageHtml(PAGINA, "/eventos?ver=4"), siempre);
  assert.equal(renderPageHtml(PAGINA, "/calendario", null, BASE), renderPageHtml(PAGINA, "/calendario"));
});
