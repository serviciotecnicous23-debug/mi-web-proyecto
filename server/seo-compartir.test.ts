// La vista previa de una publicación compartida con su enlace (/comunidad?p=). npx tsx --test server/seo-compartir.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { metaDePublicacion, publicacionDeLaDireccion, renderPageHtml } from "./seo";

const PAGINA =
  '<html><head><title>X</title><meta name="description" content="Y" /><link rel="canonical" href="Z" />' +
  '<meta property="og:url" content="Z" /><meta property="og:title" content="T" /><meta property="og:description" content="D" />' +
  '<meta name="twitter:title" content="T" /><meta name="twitter:description" content="D" /></head><body></body></html>';

test("solo /comunidad?p=<número> es una publicación compartida", () => {
  assert.equal(publicacionDeLaDireccion("/comunidad?p=12"), 12);
  assert.equal(publicacionDeLaDireccion("/comunidad/?p=12&fbclid=abc"), 12);
  assert.equal(publicacionDeLaDireccion("/comunidad?tipo=testimonio&p=5"), 5);
  for (const otra of ["/comunidad", "/comunidad?p=", "/comunidad?p=abc", "/comunidad?p=0", "/comunidad?p=1e3", "/comunidad?p=12345678901", "/comunidad?tipo=pregunta", "/oracion?p=12", "/"]) {
    assert.equal(publicacionDeLaDireccion(otra), null, otra);
  }
});

test("el título dice qué es y de quién; la descripción, lo que escribió", () => {
  assert.equal(metaDePublicacion({ id: 3, tipo: "testimonio", nombre: "Ana Sofía", texto: "Dios es fiel." }).title, "Testimonio de Ana Sofía · Comunidad Avivando el Fuego");
  assert.equal(metaDePublicacion({ id: 3, tipo: "pregunta", nombre: "Pedro", texto: "¿Qué significa?" }).title, "Pregunta de Pedro · Comunidad Avivando el Fuego");
  assert.equal(metaDePublicacion({ id: 3, tipo: "estudio", nombre: "Lucía", texto: "x" }).title, "Estudio de Lucía · Comunidad Avivando el Fuego");
  assert.equal(metaDePublicacion({ id: 3, tipo: "raro", nombre: "Lucía", texto: "x" }).title, "Mensaje de Lucía · Comunidad Avivando el Fuego");
  // el anuncio es de la Administración: va a nombre del ministerio
  assert.equal(metaDePublicacion({ id: 3, tipo: "anuncio", nombre: "Servicio Técnico", texto: "Culto el 31" }).title, "Anuncio del Ministerio Avivando el Fuego");
  const m = metaDePublicacion({ id: 9, tipo: "mensaje", nombre: "  Rosa \n Elena  ", texto: "Bendiciones\n\n  a todos  " });
  assert.equal(m.title, "Mensaje de Rosa Elena · Comunidad Avivando el Fuego");
  assert.equal(m.description, "Bendiciones a todos");
  assert.equal(m.url, "https://ministerioavivandoelfuego.com/comunidad?p=9");
});

test("un texto largo se corta sin partir palabras ni emojis; solo un enlace o nada, una invitación a verlo", () => {
  const largo = metaDePublicacion({ id: 1, tipo: "mensaje", nombre: "A", texto: "palabra ".repeat(60) + "🔥" }).description;
  assert.ok(Array.from(largo).length <= 200, String(Array.from(largo).length));
  assert.ok(largo.endsWith("palabra…"), largo);
  const emojis = metaDePublicacion({ id: 1, tipo: "mensaje", nombre: "A", texto: "🔥".repeat(300) }).description;
  assert.ok(!emojis.includes("\uFFFD") && Array.from(emojis).length === 200 && emojis.endsWith("🔥…"));
  const invitacion = "Entra a verlo en la comunidad del Ministerio Avivando el Fuego.";
  assert.equal(metaDePublicacion({ id: 1, tipo: "mensaje", nombre: "A", texto: "https://youtu.be/abc" }).description, invitacion);
  assert.equal(metaDePublicacion({ id: 1, tipo: "mensaje", nombre: "A", texto: "   " }).description, invitacion);
});

test("la página lleva lo de la publicación, con lo escrito a salvo; la canónica sigue siendo /comunidad", () => {
  const html = renderPageHtml(PAGINA, "/comunidad?p=7", { id: 7, tipo: "testimonio", nombre: 'Ana "<b>"', texto: 'Dios es fiel "siempre" & <script>x</script>' });
  assert.match(html, /<title>Testimonio de Ana &quot;&lt;b&gt;&quot; · Comunidad Avivando el Fuego<\/title>/);
  assert.match(html, /<meta property="og:url" content="https:\/\/ministerioavivandoelfuego\.com\/comunidad\?p=7" \/>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/ministerioavivandoelfuego\.com\/comunidad" \/>/);
  assert.match(html, /<meta property="og:description" content="Dios es fiel &quot;siempre&quot; &amp; &lt;script&gt;x&lt;\/script&gt;" \/>/);
  assert.match(html, /<meta name="twitter:title" content="Testimonio de Ana/);
  assert.ok(!html.includes("<script>x"), "nada de lo escrito entra como código");
});

test("sin publicación, o en otra página, la vista previa de siempre", () => {
  const siempre = renderPageHtml(PAGINA, "/comunidad");
  assert.equal(renderPageHtml(PAGINA, "/comunidad?p=7", null), siempre);
  assert.equal(renderPageHtml(PAGINA, "/comunidad?p=7"), siempre);
  const oracion = renderPageHtml(PAGINA, "/oracion", { id: 7, tipo: "testimonio", nombre: "Ana", texto: "x" });
  assert.equal(oracion, renderPageHtml(PAGINA, "/oracion"));
});
