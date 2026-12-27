/**
 * El camino de cada juego de acción: su historia contada por sus protagonistas, sus rangos, sus misiones y sus medallas. Lo usa el
 * mismo motor que los de mesa (shared/mesa/avance.ts). Los versículos son literales (Reina-Valera 1960), en `caminos-versos.ts`.
 */
import type { Camino } from "../mesa/avance";

const muro = (n: number) => ({ muro: String(n) });

export const CAMINOS_DE_ACCION: Record<string, Camino> = {
  jerico: {
    gana: "Derriba el muro",
    historia: {
      titulo: "Siete días frente a Jericó",
      texto: "Siete vueltas, siete bocinas y un cordón rojo en una ventana. Quienes estuvieron allí te llevan día por día.",
      capitulos: [
        { titulo: "La ciudad cerrada", quien: "josue", nivel: "facil", opciones: muro(1), metas: [["combo", 4], ["segundos", 120]], ref: "Josué 6:2", texto: "Jericó está bien cerrada: nadie entra y nadie sale. Pero Dios ya me dijo cómo termina esta historia, y yo le creo. Hoy damos la primera vuelta. Mueve la barra, cuida la bola y abre camino." },
        { titulo: "Siete bocinas", quien: "eleazar", nivel: "facil", opciones: muro(2), metas: [["gritos", 1], ["regalos", 2]], ref: "Josué 6:4", texto: "Siete sacerdotes van delante del arca, cada uno con su bocina de cuerno de carnero. Cada piedra que cae enciende un poco las tuyas. Cuando brillen las siete, grita, y el muro entero lo va a sentir." },
        { titulo: "Sin decir palabra", quien: "caleb", nivel: "facil", opciones: muro(3), metas: [["callado", 1], ["combo", 8]], ref: "Josué 6:10", texto: "Josué nos mandó dar la vuelta en silencio. ¡Cuánto cuesta callar cuando uno quiere gritar! Pero obedecer también es eso. Hoy guarda tu grito, aunque las bocinas estén encendidas." },
        { titulo: "El cordón rojo", quien: "rahab", nivel: "facil", opciones: muro(4), metas: [["casas", 1], ["combo", 6]], ref: "Josué 2:18", texto: "Escondí a los dos espías en mi terrado y les pedí por mi familia. Me dieron su palabra, y este cordón rojo en la ventana es la señal. Cuando golpees el muro, busca mi casa y cuídala." },
        { titulo: "Más podremos nosotros", quien: "caleb", nivel: "normal", opciones: muro(5), metas: [["sinCaer", 1], ["segundos", 150]], ref: "Números 13:30", texto: "Hace muchos años vine a ver esta tierra. Diez de los doce dijeron que no se podía, que los muros eran demasiado altos. Josué y yo dijimos que sí. No es que fuéramos fuertes: sabíamos quién iba con nosotros." },
        { titulo: "Otra vuelta más", quien: "eleazar", nivel: "normal", opciones: muro(6), metas: [["regalos", 4], ["casas", 1]], ref: "Josué 6:14", texto: "Seis días dimos la misma vuelta, y seis días el muro siguió igual. Así se ve la fe muchas veces: hacer hoy lo mismo que ayer, aunque todavía no se mueva ni una piedra." },
        { titulo: "El gran grito", quien: "josue", nivel: "normal", opciones: muro(7), metas: [["casas", 1], ["sinCaer", 1]], ref: "Josué 6:20", texto: "Llegó el séptimo día. Esta muralla no se rompe a golpes: pégale hasta encender las siete bocinas, y entonces grita con todas tus fuerzas. Al muro no lo tumbamos nosotros." },
      ],
    },
    rangos: ["Del campamento", "Explorador", "Portador de bocina", "Capitán de mil", "Mano derecha de Josué"],
    hechos: {
      ladrillos: { t: "Derriba {0} piedras" },
      combo: { t: "Derriba {0} piedras seguidas, sin que la bola toque la barra", tipo: "mayor" },
      gritos: { t: "Enciende las siete bocinas y grita {0} veces", uno: "Enciende las siete bocinas y grita" },
      regalos: { t: "Recoge {0} regalos" },
      vueltas: { t: "Derriba {0} muros", uno: "Derriba un muro" },
      casas: { t: "Deja en pie la casa de Rahab en {0} muros", uno: "Deja en pie la casa de Rahab" },
      sinCaer: { t: "Derriba {0} muros sin perder la bola", uno: "No pierdas la bola ni una vez" },
      callado: { t: "Derriba {0} muros sin gritar", uno: "Derriba el muro sin gritar" },
      segundos: { t: "Derriba el muro en {0} segundos o menos", tipo: "menor" },
      marca: { t: "Llega a {0} puntos en una partida", tipo: "mayor" },
    },
    misiones: [["partidas", 2], ["ladrillos", 90], ["regalos", 5], ["vueltas", 2], ["casas", 1], ["combo", 9], ["gritos", 2], ["ladrillos", 160], ["sinCaer", 1]],
    logros: [
      { id: "ladrillos", nombre: "Piedra sobre piedra", metas: [150, 1500, 6000] },
      { id: "gritos", nombre: "¡Griten!", metas: [1, 20, 80] },
      { id: "casas", nombre: "El cordón de grana", metas: [1, 12, 50] },
      { id: "combo", nombre: "Una tras otra", metas: [8, 14, 22] },
      { id: "vueltas", nombre: "Siete veces siete", metas: [7, 49, 150] },
      { id: "marca", nombre: "Muro de puntos", metas: [5000, 20000, 40000] },
    ],
  },
};
