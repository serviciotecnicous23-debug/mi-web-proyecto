/** Todos los juegos de palabras y mente con sus datos, para el servidor y las pruebas (cada pantalla carga solo lo suyo). */
import { ponBanco } from "./banco";
import { ponVersos } from "./versos";
import palabrasEs from "./datos/palabras-es.json";
import palabrasEn from "./datos/palabras-en.json";
import palabrasPt from "./datos/palabras-pt.json";
import versosEs from "./datos/versos-es.json";
import versosEn from "./datos/versos-en.json";
import versosPt from "./datos/versos-pt.json";
import "./sopa";
import "./crucigrama";
import "./lamparas";
import "./rollo";
import "./pared";
import "./frutos";
export { MENTE } from "./base";

ponBanco("es", palabrasEs);
ponBanco("en", palabrasEn);
ponBanco("pt", palabrasPt);
ponVersos("es", versosEs);
ponVersos("en", versosEn);
ponVersos("pt", versosPt);
