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
import redesFr from "./datos/redes-fr.json";
import redesHt from "./datos/redes-ht.json";
import redesIt from "./datos/redes-it.json";
import redesDe from "./datos/redes-de.json";
import cordonEs from "./datos/cordon-es.json";
import cordonEn from "./datos/cordon-en.json";
import cordonPt from "./datos/cordon-pt.json";
import cordonFr from "./datos/cordon-fr.json";
import cordonHt from "./datos/cordon-ht.json";
import cordonIt from "./datos/cordon-it.json";
import cordonDe from "./datos/cordon-de.json";
import soyEs from "./datos/soy-es.json";
import soyEn from "./datos/soy-en.json";
import soyPt from "./datos/soy-pt.json";
import soyFr from "./datos/soy-fr.json";
import soyHt from "./datos/soy-ht.json";
import soyIt from "./datos/soy-it.json";
import soyDe from "./datos/soy-de.json";
import dondeEs from "./datos/donde-es.json";
import dondeEn from "./datos/donde-en.json";
import dondePt from "./datos/donde-pt.json";
import dondeFr from "./datos/donde-fr.json";
import dondeHt from "./datos/donde-ht.json";
import dondeIt from "./datos/donde-it.json";
import dondeDe from "./datos/donde-de.json";
import trigoEs from "./datos/trigo-es.json";
import trigoEn from "./datos/trigo-en.json";
import trigoPt from "./datos/trigo-pt.json";
import trigoFr from "./datos/trigo-fr.json";
import trigoHt from "./datos/trigo-ht.json";
import trigoIt from "./datos/trigo-it.json";
import trigoDe from "./datos/trigo-de.json";
import librosEs from "./datos/libros-es.json";
import librosEn from "./datos/libros-en.json";
import librosPt from "./datos/libros-pt.json";
import librosFr from "./datos/libros-fr.json";
import librosHt from "./datos/libros-ht.json";
import librosIt from "./datos/libros-it.json";
import librosDe from "./datos/libros-de.json";
import familiasEs from "./datos/familias-es.json";
import familiasEn from "./datos/familias-en.json";
import familiasPt from "./datos/familias-pt.json";
import familiasFr from "./datos/familias-fr.json";
import familiasHt from "./datos/familias-ht.json";
import familiasIt from "./datos/familias-it.json";
import familiasDe from "./datos/familias-de.json";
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

for (const [l, palabras, versos, panes, piedras] of [
  ["es", palabrasEs, versosEs, panesEs, piedrasEs],
  ["en", palabrasEn, versosEn, panesEn, piedrasEn],
  ["pt", palabrasPt, versosPt, panesPt, piedrasPt],
] as const) {
  ponBanco(l, palabras);
  ponVersos(l, versos);
  ponPanes(l, panes);
  ponPiedras(l, piedras);
}
for (const [l, redes, cordon, soy, donde, trigo, libros, familias] of [
  ["es", redesEs, cordonEs, soyEs, dondeEs, trigoEs, librosEs, familiasEs],
  ["en", redesEn, cordonEn, soyEn, dondeEn, trigoEn, librosEn, familiasEn],
  ["pt", redesPt, cordonPt, soyPt, dondePt, trigoPt, librosPt, familiasPt],
  ["fr", redesFr, cordonFr, soyFr, dondeFr, trigoFr, librosFr, familiasFr],
  ["ht", redesHt, cordonHt, soyHt, dondeHt, trigoHt, librosHt, familiasHt],
  ["it", redesIt, cordonIt, soyIt, dondeIt, trigoIt, librosIt, familiasIt],
  ["de", redesDe, cordonDe, soyDe, dondeDe, trigoDe, librosDe, familiasDe],
] as const) {
  ponRedes(l, redes);
  ponCordon(l, cordon);
  ponSoy(l, soy);
  ponDonde(l, donde);
  ponTrigo(l, trigo);
  ponLibros(l, libros);
  ponFamilias(l, familias);
}
