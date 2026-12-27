/**
 * El camino de cada juego de acción: su historia contada por sus protagonistas, sus rangos, sus misiones y sus medallas. Lo usa el
 * mismo motor que los de mesa (shared/mesa/avance.ts). Los versículos son literales (Reina-Valera 1960), en `caminos-versos.ts`.
 */
import type { Camino } from "../mesa/avance";

const muro = (n: number) => ({ muro: String(n) }), reto = (n: number) => ({ reto: String(n) });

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
  honda: {
    historia: {
      titulo: "El valle de Ela",
      texto: "Un pastor, una honda y cinco piedras lisas frente a un gigante de casi tres metros. Quienes lo vieron te lo cuentan.",
      capitulos: [
        { titulo: "El león y el oso", quien: "david", nivel: "facil", opciones: reto(1), gana: "Toca al león y al oso 10 veces", metas: [["por", 2], ["arroyos", 1]], ref: "1 Samuel 17:37", texto: "Cuidando las ovejas de mi padre me salieron un león y un oso, y Dios me libró de los dos. Allá, en el campo, donde nadie me veía, aprendí a confiar. Tira la piedra y dales a los dos." },
        { titulo: "Pan para tus hermanos", quien: "isai", nivel: "facil", opciones: reto(2), gana: "Lleva el pan al campamento 3 veces", metas: [["animales", 6], ["vueltas", 1]], ref: "1 Samuel 17:17", texto: "Mis tres hijos mayores están en la guerra, y yo aquí sin saber de ellos. David, hijo, llévales este pan y estos quesos, y tráeme noticias. El campamento es la tienda de la derecha. ¡Y no te tardes!" },
        { titulo: "La armadura prestada", quien: "saul", nivel: "facil", opciones: reto(3), gana: "Tumba la armadura completa 3 veces", metas: [["panes", 2], ["cadena", 2]], ref: "1 Samuel 17:39", texto: "Le puse mi casco de bronce y mi coraza, lo mejor que tenía. Dio unos pasos y se la quitó toda: no podía andar con eso. Yo confiaba en el bronce. El muchacho confiaba en otra cosa. Tumba tú también esta armadura." },
        { titulo: "Cinco piedras lisas", quien: "david", nivel: "facil", opciones: reto(4), gana: "Manda la piedra por el arroyo 5 veces", metas: [["varias", 1], ["por", 3]], ref: "1 Samuel 17:40", texto: "Bajé al arroyo con mi cayado y escogí cinco piedras, lisas de tanto correr el agua sobre ellas. Dios también nos alisa así, poco a poco. La boca de la izquierda lleva al agua: a la tercera vez salen tres piedras juntas." },
        { titulo: "No vengo solo", quien: "david", nivel: "facil", opciones: reto(5), gana: "Haz girar la honda 60 veces", metas: [["vueltas", 2], ["armaduras", 1]], ref: "1 Samuel 17:45", texto: "Él traía lanza, jabalina y un escudero por delante. Yo traía mi honda, pero no venía solo. Tira por la calle de la izquierda y hazla girar con fuerza: mientras más rápido pasa la piedra, más vueltas da." },
        { titulo: "El gigante cae", quien: "jonatan", nivel: "normal", opciones: reto(6), gana: "Tumba a Goliat", metas: [["perdidas", 1], ["armas", 7]], ref: "1 Samuel 17:50", texto: "Cuarenta días salió a gritarnos, y cuarenta días nos escondimos, yo también. Entonces llegó el más joven de todos y corrió hacia él. Tumba las cinco piezas de su armadura y dale antes de que el escudero se las devuelva." },
      ],
    },
    rangos: ["Pastor de Belén", "Mensajero de Isaí", "Buen tirador", "Paje de armas", "Valiente de David"],
    hechos: {
      animales: { t: "Toca al león y al oso {0} veces" },
      armas: { t: "Tumba {0} piezas de armadura" },
      armaduras: { t: "Tumba la armadura completa {0} veces", uno: "Tumba la armadura completa" },
      gigantes: { t: "Tumba a Goliat {0} veces", uno: "Tumba a Goliat" },
      arroyos: { t: "Manda la piedra por el arroyo {0} veces", uno: "Manda la piedra por el arroyo" },
      varias: { t: "Juega {0} veces con tres piedras a la vez", uno: "Juega con tres piedras a la vez" },
      panes: { t: "Lleva el pan al campamento {0} veces", uno: "Lleva el pan al campamento" },
      giros: { t: "Haz girar la honda {0} veces" },
      vueltas: { t: "Dale {0} vueltas enteras a la mesa", uno: "Dale una vuelta entera a la mesa" },
      cadena: { t: "Haz {0} tiros buenos seguidos", tipo: "mayor" },
      por: { t: "Sube el valor de todo hasta ×{0}", tipo: "mayor" },
      perdidas: { t: "Gana sin perder más de {0} piedras", uno: "Gana sin perder más de una piedra", tipo: "menor" },
      marca: { t: "Llega a {0} puntos en una partida", tipo: "mayor" },
    },
    misiones: [["partidas", 2], ["animales", 40], ["panes", 2], ["arroyos", 3], ["armas", 12], ["gigantes", 1], ["giros", 60], ["varias", 1], ["cadena", 3]],
    logros: [
      { id: "gigantes", nombre: "Valle de Ela", metas: [1, 15, 60] },
      { id: "animales", nombre: "Del león y del oso", metas: [50, 1000, 5000] },
      { id: "arroyos", nombre: "Lisas como el agua", metas: [5, 100, 500] },
      { id: "panes", nombre: "Diez panes y diez quesos", metas: [3, 60, 300] },
      { id: "giros", nombre: "Brazo de pastor", metas: [100, 2000, 10000] },
      { id: "marca", nombre: "Diez miles", metas: [100000, 500000, 1500000] },
    ],
  },
};
