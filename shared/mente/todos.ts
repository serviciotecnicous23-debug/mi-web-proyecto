/** Todos los juegos de palabras y mente con sus datos, para el servidor y las pruebas (cada pantalla carga solo lo suyo). */
import { ponBanco } from "./banco";
import { ponCordon } from "./cordon";
import { ponPanes } from "./panes";
import { ponPiedras } from "./piedras";
import { ponRedes } from "./redes";
import { ponVersos } from "./versos";
import { ponSoy } from "./soy";
import { ponDonde } from "./donde";
import { ponTrigo } from "./trigo";
import "./oveja";
import "./graneros";
import "./viajes";
import { ponLibros } from "./libros";
import { ponFamilias } from "./familias";
import palabrasEs from "./datos/palabras-es.json";
import palabrasEn from "./datos/palabras-en.json";
import palabrasPt from "./datos/palabras-pt.json";
import versosEs from "./datos/versos-es.json";
import versosEn from "./datos/versos-en.json";
import versosPt from "./datos/versos-pt.json";
import panesEs from "./datos/panes-es.json";
import panesEn from "./datos/panes-en.json";
import panesPt from "./datos/panes-pt.json";
import piedrasEs from "./datos/piedras-es.json";
import piedrasEn from "./datos/piedras-en.json";
import piedrasPt from "./datos/piedras-pt.json";
import redesEs from "./datos/redes-es.json";
import redesEn from "./datos/redes-en.json";
import redesPt from "./datos/redes-pt.json";
import cordonEs from "./datos/cordon-es.json";
import cordonEn from "./datos/cordon-en.json";
import cordonPt from "./datos/cordon-pt.json";
import soyEs from "./datos/soy-es.json";
import soyEn from "./datos/soy-en.json";
import soyPt from "./datos/soy-pt.json";
import dondeEs from "./datos/donde-es.json";
import dondeEn from "./datos/donde-en.json";
import dondePt from "./datos/donde-pt.json";
import trigoEs from "./datos/trigo-es.json";
import trigoEn from "./datos/trigo-en.json";
import trigoPt from "./datos/trigo-pt.json";
import librosEs from "./datos/libros-es.json";
import librosEn from "./datos/libros-en.json";
import librosPt from "./datos/libros-pt.json";
import familiasEs from "./datos/familias-es.json";
import familiasEn from "./datos/familias-en.json";
import familiasPt from "./datos/familias-pt.json";
import "./sopa";
import "./crucigrama";
import "./lamparas";
import "./rollo";
import "./pared";
import "./frutos";
import "./asientos";
import "./mosaico";
import "./rompecabezas";
export { MENTE } from "./base";

for (const [l, palabras, versos, panes, piedras, redes, cordon] of [
  ["es", palabrasEs, versosEs, panesEs, piedrasEs, redesEs, cordonEs],
  ["en", palabrasEn, versosEn, panesEn, piedrasEn, redesEn, cordonEn],
  ["pt", palabrasPt, versosPt, panesPt, piedrasPt, redesPt, cordonPt],
] as const) {
  ponBanco(l, palabras);
  ponVersos(l, versos);
  ponPanes(l, panes);
  ponPiedras(l, piedras);
  ponRedes(l, redes);
  ponCordon(l, cordon);
}
for (const [l, soy, donde, trigo, libros, familias] of [
  ["es", soyEs, dondeEs, trigoEs, librosEs, familiasEs],
  ["en", soyEn, dondeEn, trigoEn, librosEn, familiasEn],
  ["pt", soyPt, dondePt, trigoPt, librosPt, familiasPt],
] as const) {
  ponSoy(l, soy);
  ponDonde(l, donde);
  ponTrigo(l, trigo);
  ponLibros(l, libros);
  ponFamilias(l, familias);
}
