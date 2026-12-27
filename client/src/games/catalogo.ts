/**
 * Todos los juegos de /juegos, juntos y del mismo tamaño (pedido de Luis, 26-dic-2026): ninguno manda sobre los demás. Es una
 * lista liviana, sin las reglas, para que la página abra rápido; `catalogo.test.ts` vigila que diga lo mismo que cada juego.
 */
import { portadaMesa } from "./mesa/portadas";

export type Clase = "mesa" | "arcade" | "preguntas" | "aventura";
export type Tarjeta = { id: string; ir: string; nombre: string; texto: string; arte: string; clase: Clase; nuevo?: boolean };

export const CLASES: { id: Clase; nombre: string }[] = [
  { id: "mesa", nombre: "De mesa" },
  { id: "arcade", nombre: "Arcade" },
  { id: "preguntas", nombre: "De la Biblia" },
  { id: "aventura", nombre: "Aventura" },
];

const mesa = (id: string, nombre: string, texto: string, nuevo?: boolean): Tarjeta => ({ id, ir: `/juegos/mesa/${id}`, nombre, texto, arte: portadaMesa(id), clase: "mesa", nuevo });

const accion = (id: string, nombre: string, texto: string): Tarjeta => ({ id, ir: `/juegos/accion/${id}`, nombre, texto, arte: `accion-${id}`, clase: "arcade", nuevo: true });

export const CATALOGO: Tarjeta[] = [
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
  { id: "atrapa-el-fuego", ir: "/juegos/atrapa-el-fuego", nombre: "Atrapa el fuego", texto: "Mantén tu lámpara encendida", arte: "fuego", clase: "aventura" },
  mesa("damas-chinas", "Damas chinas", "Canicas de salto en salto"),
  mesa("generala", "Generala", "Cinco dados y tres tiros"),
  mesa("basta", "«Basta» bíblico", "Una letra contra el reloj"),
  mesa("dibuja", "Dibuja y adivina", "Dibuja, y que adivinen"),
];

/** Lo que se dejó a medias en este teléfono (games/mesa/motor.ts guarda cada partida con esta clave). */
export function aMedias(): { t: Tarjeta; at: number }[] {
  const x: { t: Tarjeta; at: number }[] = [];
  try {
    for (const t of CATALOGO) {
      if (t.clase !== "mesa") continue;
      const g = JSON.parse(localStorage.getItem(`mesa-partida-v1:${t.id}`) || "null") as { at?: number; e?: unknown } | null;
      if (g?.e) x.push({ t, at: Number(g.at) || 0 });
    }
  } catch {
    /* sin almacenamiento */
  }
  return x.sort((a, b) => b.at - a.at);
}
/** Las victorias contra la computadora de este teléfono. */
export function victorias(): Record<string, { g: number }> {
  try {
    return JSON.parse(localStorage.getItem("mesa-marcas-v1") || "null") ?? {};
  } catch {
    return {};
  }
}
