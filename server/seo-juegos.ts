/**
 * Lo que sale al compartir un juego por WhatsApp o Facebook, y en Google (31-dic-2026): su nombre, de qué va y su tarjeta
 * (`client/public/arte-juegos/v1/compartir/<id>.jpg`, 1000 × 525). Antes salía la portada general del ministerio. La lista es
 * la misma de /juegos: a un juego nuevo solo hay que hacerle su tarjeta (docs/juegos-compartir.md), y `seo-juegos.test.ts`
 * avisa si falta.
 */
import { CATALOGO } from "../client/src/games/catalogo";

type MetaDeJuego = { title: string; description: string; portada: { ruta: string; ancho: number; alto: number; alt: string } };

const meta = (titulo: string, texto: string, tarjeta: string): MetaDeJuego => ({
  title: titulo ? `${titulo} · Juegos · Avivando el Fuego` : "Juegos · Avivando el Fuego",
  description: `${/[.?!»]$/.test(texto) ? texto : `${texto}.`} Gratis y sin instalar nada, en la web del Ministerio Avivando el Fuego.`,
  portada: { ruta: `/arte-juegos/v1/compartir/${tarjeta}.jpg`, ancho: 1000, alto: 525, alt: titulo || "Los juegos de Avivando el Fuego" },
});

const TODOS = "Juegos de la Biblia, de mesa, de palabras, de aventura y de acción, solo o con tus hermanos";
/** Las carpetas, con el título que pone cada página. */
const CARPETAS: Record<string, string> = { mesa: "Juegos de mesa", mente: "Palabras y mente", arcade: "Arcade", accion: "Arcade", biblia: "De la Biblia", preguntas: "De la Biblia", aventura: "Aventura" };

/** `path`: ya normalizada (sin consulta ni barra del final). `completa` lleva la consulta: «Jerusalén en línea» es el templo con `?ir=ciudad`. */
export function metaDeJuego(path: string, completa = path): MetaDeJuego | null {
  const [, juegos, uno, dos, tres] = path.split("/");
  if (juegos !== "juegos") return null;
  if (uno === "mesa" && dos === "sala" && tres) return meta("Sala de juegos", "Te invitan a una partida: toca el enlace y siéntate a la mesa", "sala");
  const ir = /[?&]ir=ciudad\b/.test(completa) ? `${path}?ir=ciudad` : path;
  const juego = CATALOGO.find((t) => t.ir === ir);
  if (juego) return meta(juego.nombre, juego.texto, juego.id);
  return !uno ? meta("", TODOS, "todos") : !dos && Object.hasOwn(CARPETAS, uno) ? meta(CARPETAS[uno], TODOS, "todos") : null;
}
