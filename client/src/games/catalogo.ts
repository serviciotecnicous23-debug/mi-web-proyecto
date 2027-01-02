/**
 * Todos los juegos de /juegos, juntos y del mismo tamaño (pedido de Luis, 26-dic-2026): ninguno manda sobre los demás. Es una
 * lista liviana, sin las reglas, para que la página abra rápido; `catalogo.test.ts` vigila que diga lo mismo que cada juego.
 */
import { portadaMente } from "./mente/portadas";
import { portadaMesa, portadaPreguntas } from "./mesa/portadas";

export type Clase = "mesa" | "mente" | "arcade" | "preguntas" | "aventura";
/** `hoy`: su nombre corto en «Los de hoy», para los que traen un tablero distinto cada día. */
export type Tarjeta = { id: string; ir: string; nombre: string; texto: string; arte: string; clase: Clase; nuevo?: boolean; hoy?: string };

/** Las carpetas, cada una con su imagen. */
export const CLASES: { id: Clase; nombre: string; arte: string }[] = [
  { id: "mesa", nombre: "De mesa", arte: portadaMesa("ajedrez") },
  { id: "mente", nombre: "Palabras y mente", arte: "mente-crucigrama" },
  { id: "arcade", nombre: "Arcade", arte: "accion-honda" },
  { id: "preguntas", nombre: "De la Biblia", arte: "sabio-2" },
  { id: "aventura", nombre: "Aventura", arte: "templo-ancho" },
];

const mesa = (id: string, nombre: string, texto: string, nuevo?: boolean): Tarjeta => ({ id, ir: `/juegos/mesa/${id}`, nombre, texto, arte: portadaMesa(id), clase: "mesa", nuevo });

const accion = (id: string, nombre: string, texto: string): Tarjeta => ({ id, ir: `/juegos/accion/${id}`, nombre, texto, arte: `accion-${id}`, clase: "arcade", nuevo: true });

/** Los que usan el motor de «Palabras y mente» pero viven en otra carpeta (`carpeta` en games/mente/juegos.ts). */
const biblia = (id: string, nombre: string, texto: string, hoy: string): Tarjeta => ({ id, ir: `/juegos/biblia/${id}`, nombre, texto, arte: portadaMente(id), clase: "preguntas", nuevo: true, hoy });

const aventura = (id: string, nombre: string, texto: string, hoy: string): Tarjeta => ({ id, ir: `/juegos/aventura/${id}`, nombre, texto, arte: portadaMente(id), clase: "aventura", nuevo: true, hoy });

const mente = (id: string, nombre: string, texto: string, hoy?: string): Tarjeta => ({ id, ir: `/juegos/mente/${id}`, nombre, texto, arte: portadaMente(id), clase: "mente", nuevo: true, hoy });

/** Los de preguntas entre varios (games/preguntas); «¿Quién soy?» entre varios se abre desde su tarjeta de siempre. */
const preguntas = (id: string, nombre: string, texto: string): Tarjeta => ({ id, ir: `/juegos/preguntas/${id}`, nombre, texto, arte: portadaPreguntas(id), clase: "preguntas", nuevo: true });

export const CATALOGO: Tarjeta[] = [
  preguntas("tribus", "Las doce tribus", "Responde, roba y haz crecer tu campamento"),
  preguntas("esgrima", "Esgrima bíblica", "Sale una cita: halla el versículo primero"),
  mesa("pool", "Pool", "Bola 8 y bola 9, con efecto y puntería", true),
  mesa("calzadas", "Restaurador de calzadas", "Levanta pueblos y caminos en ruinas", true),
  mesa("jubileo", "Jubileo", "Compra tierras, levanta casas y cobra renta", true),
  aventura("oveja", "La oveja perdida", "Sal de noche con tu lámpara a buscarla", "La oveja"),
  aventura("graneros", "Los graneros de José", "Guarda trigo para los años de hambre", "Los graneros"),
  { ...accion("viajes", "Los viajes de Pablo", "Lleva el barco y enciende cada ciudad"), clase: "aventura" },
  biblia("soy", "¿Quién soy?", "Alguien habla detrás del velo", "¿Quién soy?"),
  biblia("donde", "¿Dónde fue?", "Lee lo que pasó y tócalo en el mapa", "¿Dónde?"),
  biblia("trigo", "El trigo y la cizaña", "¿Está en la Biblia? Sepáralo deprisa", "Trigo"),
  biblia("libros", "Los sesenta y seis", "Cada libro en su lugar del estante", "Libros"),
  biblia("familias", "De generación en generación", "Arma los árboles de las familias", "Familias"),
  mente("sopa", "Sopa de letras", "Halla las palabras y lee lo que sobra", "Sopa"),
  mente("crucigrama", "Crucigrama", "Pistas de toda la Biblia, con su cita", "Crucigrama"),
  mente("lamparas", "Diez lámparas", "Adivina antes de que se apaguen", "Lámparas"),
  mente("rollo", "El rollo de Baruc", "Junta los pedazos del versículo", "Rollo"),
  mente("pared", "La escritura en la pared", "Un versículo escrito en señales", "Pared"),
  mente("frutos", "Los nueve frutos", "Amor, gozo, paz: cada uno en su lugar", "Frutos"),
  mente("panes", "Cinco panes y dos peces", "Arma palabras y da de comer a cinco mil", "Panes"),
  mente("piedras", "Doce piedras", "De palabra en palabra, cambiando una letra", "Piedras"),
  mente("redes", "La red y las cestas", "Dieciséis palabras: ¿cuáles cuatro van juntas?", "Redes"),
  mente("cordon", "El cordón de grana", "¿Qué pasó primero? Ponlo en orden", "Cordón"),
  mente("asientos", "Los asientos del banquete", "Con las pistas, sienta a cada uno", "Asientos"),
  mente("mosaico", "Mosaicos", "Llena los cuadritos y descubre el dibujo", "Mosaico"),
  mente("rompecabezas", "Rompecabezas", "28 pinturas de la Biblia, pieza por pieza", "Pintura"),
  accion("carros", "Los carros de Salomón", "Toma las riendas y corre cinco vueltas"),
  accion("fuego", "Atrapa el fuego", "Mantén tu lámpara encendida"),
  accion("canaan", "Rumbo a la tierra prometida", "Minigolf: nueve hoyos, de Egipto al Jordán"),
  accion("marrojo", "En seco", "Guía al pueblo por el fondo del mar"),
  accion("escol", "El racimo de Escol", "Junta la fruta y baja los racimos gigantes"),
  accion("salterio", "El salterio", "Toca himnos con cuatro cuerdas para el rey Saúl"),
  accion("honda", "La honda de David", "Cinco piedras lisas contra el gigante Goliat"),
  accion("jerico", "Las murallas de Jericó", "Rompe el muro, enciende las bocinas y grita"),
  mesa("ajedrez", "Ajedrez", "Gana piezas de colección"),
  mesa("domino", "Dominó", "De 2 a 4, o por parejas"),
  { id: "sabio", ir: "/juegos/quien-es-sabio", nombre: "¿Quién es sabio?", texto: "El gran concurso de la Biblia", arte: "sabio-2", clase: "preguntas" },
  mesa("backgammon", "Backgammon", "Dados, suerte y estrategia", true),
  mesa("ludo", "Ludo", "Las cuatro fichas a casa"),
  { id: "ciudad", ir: "/juegos/aprendiz-del-templo?ir=ciudad", nombre: "Jerusalén en línea", texto: "Tu casa, tu huerto y tus vecinos", arte: "ciudad", clase: "aventura" },
  mesa("damas", "Damas", "Come, corona y vuela"),
  mesa("reversi", "Reversi", "Voltea el tablero a tu color", true),
  mesa("parchis", "Parchís", "Haz barreras y llega a la corona"),
  mesa("mancala", "Mancala", "Siembra y llena tu granero", true),
  mesa("go", "Go", "Rodea la tierra, piedra por piedra", true),
  mesa("cuatro-en-raya", "Cuatro en raya", "Suelta la ficha y haz cuatro"),
  { id: "aprendiz-del-templo", ir: "/juegos/aprendiz-del-templo", nombre: "El aprendiz del templo", texto: "Sirve en la casa de Jehová", arte: "templo-ancho", clase: "aventura" },
  mesa("memoria", "Memoria bíblica", "Cada personaje con su versículo"),
  mesa("loteria", "Lotería bíblica", "¡El cantor saca la carta!"),
  mesa("tres-en-raya", "Tres en raya", "Rápido, para cualquier rato"),
  mesa("escaleras", "Escaleras de Jacob", "Sube sin resbalar"),
  mesa("damas-chinas", "Damas chinas", "Canicas de salto en salto"),
  mesa("generala", "Generala", "Cinco dados y tres tiros"),
  mesa("basta", "«Basta» bíblico", "Una letra contra el reloj"),
  mesa("dibuja", "Dibuja y adivina", "Dibuja, y que adivinen"),
];

/** Lo que se dejó a medias en este teléfono (cada partida la guardan games/mesa/motor.ts, games/mente/guardado.ts y games/preguntas/guardado.ts con estas claves). */
export function aMedias(): { t: Tarjeta; at: number }[] {
  const x: { t: Tarjeta; at: number }[] = [];
  try {
    for (const t of CATALOGO) {
      const clave = t.ir.startsWith("/juegos/mesa/") ? "mesa" : t.ir.startsWith("/juegos/preguntas/") ? "preguntas" : /^\/juegos\/(mente|biblia|aventura)\//.test(t.ir) ? "mente" : null;
      if (!clave) continue;
      // los de «Palabras y mente» guardan aparte la del día y la de la historia: aquí sale el juego una vez, con la más reciente
      const ats = (clave === "mente" ? ["", ":hoy", ":historia"] : [""]).flatMap((l) => {
        const g = JSON.parse(localStorage.getItem(`${clave}-partida-v1:${t.id}${l}`) || "null") as { at?: number; e?: unknown; jugadas?: unknown[]; extra?: unknown } | null;
        return g?.e || g?.jugadas?.length || g?.extra ? [Number(g.at) || 0] : [];
      });
      if (ats.length) x.push({ t, at: Math.max(...ats) });
    }
  } catch {
    /* sin almacenamiento */
  }
  return x.sort((a, b) => b.at - a.at);
}
/** Los de esa carpeta que traen un tablero nuevo cada día, y si ya se resolvió el de `dia` (lo anota games/mente/guardado.ts). */
export function losDeHoy(dia: string, clase: Clase): { t: Tarjeta; hecho: boolean }[] {
  return CATALOGO.filter((t) => t.hoy && t.clase === clase).map((t) => {
    try {
      return { t, hecho: JSON.parse(localStorage.getItem(`mente-hoy:${t.id}`) || "null")?.dia === dia };
    } catch {
      return { t, hecho: false };
    }
  });
}
/** Las victorias contra la computadora de este teléfono. */
export function victorias(): Record<string, { g: number }> {
  try {
    return JSON.parse(localStorage.getItem("mesa-marcas-v1") || "null") ?? {};
  } catch {
    return {};
  }
}
