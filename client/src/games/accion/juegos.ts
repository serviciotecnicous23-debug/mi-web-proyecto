/** Los juegos de acción (/juegos/accion/…): lo que dice su portada. Las reglas están en shared/arcade; la pantalla se baja al jugar. */
import type { DefAccion } from "./tipos";

export const JUEGOS_DE_ACCION: Record<string, DefAccion> = {
  jerico: {
    id: "jerico",
    nombre: "Las murallas de Jericó",
    corto: "Rompe el muro piedra por piedra, enciende las siete bocinas y grita",
    modo: "Las siete vueltas",
    opciones: { muro: "todos" },
    niveles: { facil: "Va despacio", normal: "Como debe ser", dificil: "Va volando" },
    como: [
      "Desliza el dedo para mover la barra y que la bola no se caiga. Al soltar, la lanzas.",
      "Según dónde pegue en la barra, así sale: por la orilla sale más inclinada.",
      "Cada piedra que cae sin que la bola toque la barra vale más que la anterior.",
      "Con las siete bocinas encendidas, toca «¡Grita!»: el muro entero recibe un golpe.",
      "La casa del cordón rojo es la de Rahab. Aguanta cinco golpes; si queda en pie, ganas puntos.",
      "La piedra verde aguanta dos golpes, y la negra, tres. El cimiento de bronce no se rompe.",
      "Recoge los regalos que caen: barra larga, tres bolas, bola de fuego, escudo, más despacio o una bola más.",
    ],
    musica: "juegos-rapidos",
    carga: () => import("./Jerico"),
  },
};
