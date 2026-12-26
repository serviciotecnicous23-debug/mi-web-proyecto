// La vista previa de un grupo compartido con su enlace (/grupos?grupo=). npx tsx --test server/seo-grupos.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { grupoDeLaDireccion, metaDeGrupo, renderPageHtml, type GrupoCompartido } from "./seo";

const PAGINA =
  '<html><head><title>X</title><meta name="description" content="Y" /><link rel="canonical" href="Z" />' +
  '<meta property="og:url" content="Z" /><meta property="og:title" content="T" /><meta property="og:description" content="D" />' +
  '<meta property="og:image" content="https://ministerioavivandoelfuego.com/icons/og-image.jpg?v=6" />' +
  '<meta name="twitter:title" content="T" /><meta name="twitter:description" content="D" /></head><body></body></html>';

const BASE: GrupoCompartido = {
  id: 3,
  nombre: "Jóvenes en la Palabra",
  lider: "Hna. Marta",
  dia: 4,
  hora: "19:30",
  lugar: "Casa de la familia Pérez, Houston",
  porInternet: false,
  texto: "Estudiamos **Hechos** y oramos juntos.",
};

test("solo /grupos?grupo=<número> es un grupo compartido", () => {
  assert.equal(grupoDeLaDireccion("/grupos?grupo=3"), 3);
  assert.equal(grupoDeLaDireccion("/grupos/?grupo=3&fbclid=abc"), 3);
  for (const otra of ["/grupos", "/grupos?grupo=", "/grupos?grupo=abc", "/grupos?grupo=0", "/grupos?ver=3", "/eventos?grupo=3", "/grupos?grupo=12345678901"]) {
    assert.equal(grupoDeLaDireccion(otra), null, otra);
  }
});

test("el título dice cuál es; la descripción, cuándo se reúne, dónde, quién lo dirige y de qué se trata", () => {
  const m = metaDeGrupo(BASE);
  assert.equal(m.title, "Jóvenes en la Palabra · Grupos Avivando el Fuego");
  assert.match(m.description, /^Se reúne cada jueves, 7:30 p\.\s?m\. · Casa de la familia Pérez, Houston · Dirige Hna\. Marta · Estudiamos Hechos y oramos juntos\.$/);
  assert.equal(m.url, "https://ministerioavivandoelfuego.com/grupos?grupo=3");
});

test("sin día, sin lugar o sin nada: dice lo que hay", () => {
  assert.match(metaDeGrupo({ ...BASE, dia: null, lugar: "", porInternet: true, texto: "" }).description, /^Se reúne a las 7:30 p\.\s?m\. · Por internet · Dirige Hna\. Marta$/);
  assert.equal(metaDeGrupo({ ...BASE, hora: "tarde", lugar: "", lider: "", texto: "" }).description, "Se reúne cada jueves, tarde");
  assert.equal(
    metaDeGrupo({ ...BASE, nombre: "  ", dia: null, hora: null, lugar: "", lider: "", texto: "" }).description,
    "Un grupo pequeño del Ministerio Avivando el Fuego. Entra para conocerlo y unirte.",
  );
  assert.equal(metaDeGrupo({ ...BASE, nombre: "  " }).title, "Grupo · Grupos Avivando el Fuego");
});

test("va en la página escapado, y solo en /grupos", () => {
  const html = renderPageHtml(PAGINA, "/grupos?grupo=3", null, null, { ...BASE, nombre: 'Jóvenes "<b>fuego</b>"' });
  assert.match(html, /<title>Jóvenes &quot;&lt;b&gt;fuego&lt;\/b&gt;&quot; · Grupos Avivando el Fuego<\/title>/);
  assert.match(html, /<meta property="og:url" content="https:\/\/ministerioavivandoelfuego\.com\/grupos\?grupo=3" \/>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/ministerioavivandoelfuego\.com\/grupos" \/>/);
  assert.doesNotMatch(html, /<b>fuego<\/b>/);
  const otra = renderPageHtml(PAGINA, "/eventos", null, null, BASE);
  assert.doesNotMatch(otra, /Grupos Avivando el Fuego/);
  const lista = renderPageHtml(PAGINA, "/grupos");
  assert.match(lista, /<meta name="description" content="Grupos pequeños del Ministerio Avivando el Fuego: se reúnen cada semana/);
});
