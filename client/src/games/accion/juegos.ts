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
  honda: {
    id: "honda",
    nombre: "La honda de David",
    corto: "Un pinball en el valle de Ela: cinco piedras lisas y un gigante al fondo",
    modo: "Cinco piedras",
    opciones: { reto: "0" },
    niveles: { facil: "Mesa tranquila", normal: "Como debe ser", dificil: "Cuesta abajo" },
    como: [
      "Mantén apretado y suelta para tirar la piedra: mientras más aprietas, más lejos sale.",
      "Toca el lado izquierdo de la pantalla para mover esa paleta, y el derecho para la otra. En la computadora, con las flechas y la barra espaciadora.",
      "Tumba las cinco piezas de la armadura. Cuando Goliat quede al descubierto, dale por el centro.",
      "La boca de la izquierda lleva al arroyo. A la tercera vez salen tres piedras juntas.",
      "La boca de la derecha es el campamento: cada pan que llevas trae un regalo distinto.",
      "Enciende las cuatro luces de los lados y todo vale más, hasta ×5. Cada toque a una paleta las corre de lugar.",
      "Mientras veas el escudo, la piedra que se cae vuelve a salir.",
    ],
    musica: "juegos-rapidos",
    carga: () => import("./Honda"),
  },
};
