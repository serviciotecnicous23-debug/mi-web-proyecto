/**
 * Lo propio de cada juego de mesa: su historia bíblica por capítulos (la cuentan sus protagonistas), sus rangos, sus misiones y
 * sus logros. El motor que lo cuenta está en `avance.ts`, y de dónde salen los hechos, en `hechos.ts`. Los versículos son
 * literales (Reina-Valera 1960) y están en `caminos-versos.ts`; los retratos, en `/arte-juegos/v1/retratos/<quien>.webp`.
 * «¿Quién es sabio?» no es de mesa, pero usa el mismo motor: lo suyo está en `shared/sabio-columnas.ts`.
 */
import { CAMINOS_DE_ACCION } from "../arcade/caminos-accion";
import { CAMINOS_DE_MENTE } from "../mente/caminos-mente";
import { CIERRES } from "../mente/caminos-mente-3";
import { CAMINO_SABIO, IMPLEMENTOS } from "../sabio-columnas";
import type { Camino, DefHecho } from "./avance";
import { CAMINOS_DE_PREGUNTAS } from "./caminos-preguntas";

/** Quién cuenta cada capítulo (y juega contra ti). */
export const NARRADORES: Record<string, string> = {
  aaron: "Aarón", abraham: "Abraham", acsa: "Acsa", ana: "Ana", asuero: "El rey Asuero", baruc: "Baruc", bernabe: "Bernabé", bezaleel: "Bezaleel", booz: "Booz", caleb: "Caleb",
  carcelero: "El carcelero", copero: "El copero", daniel: "Daniel", david: "David", debora: "Débora", eleazar: "Eleazar", elias: "Elías", elisabet: "Elisabet", eliseo: "Eliseo", esau: "Esaú", esdras: "Esdras", ester: "Ester", etan: "Etán",
  ezequias: "Ezequías", felipe: "Felipe el evangelista", gedeon: "Gedeón", hageo: "Hageo", heman: "Hemán", hiram: "Hiram", isaac: "Isaac", isai: "Isaí", isaias: "Isaías", israel: "Jacob",
  jacob: "Jacob", jeremias: "Jeremías", jonas: "Jonás", jonatan: "Jonatán", jose: "José", josue: "Josué", juda: "Judá", lazaro: "Lázaro", lidia: "Lidia", lucas: "Lucas", mago: "El sabio de oriente",
  mardoqueo: "Mardoqueo", "maria-betania": "María de Betania", marinero: "El marinero", marta: "Marta", miriam: "María", moises: "Moisés", natan: "Natán", nehemias: "Nehemías", noa: "Noa",
  noe: "Noé", noemi: "Noemí", pablo: "Pablo", pastor: "El pastor", pedro: "Pedro", priscila: "Priscila", rahab: "Rahab", raquel: "Raquel", ruben: "Rubén", rut: "Rut", saba: "La reina de Sabá",
  salomon: "Salomón", samuel: "Samuel", sara: "Sara", saul: "El rey Saúl", timoteo: "Timoteo", "zacarias-profeta": "Zacarías",
};

const RAPIDO: DefHecho = { t: "Gana en {0} jugadas o menos", tipo: "menor" };
const CARRERA: Record<string, DefHecho> = {
  comidas: { t: "Come {0} fichas", uno: "Come una ficha" },
  seises: { t: "Saca {0} seises" },
  perdidas: { t: "Gana y que te coman {0} fichas o menos", uno: "Gana y que te coman una ficha o ninguna", tipo: "menor" },
};

export const CAMINOS: Record<string, Camino> = {
  ajedrez: {
    historia: {
      titulo: "Reyes de Israel",
      texto: "Cinco reyes y profetas te esperan ante el tablero. Todos tuvieron que pensar bien antes de mover.",
      capitulos: [
        { titulo: "Cinco piedras lisas", quien: "david", nivel: "facil", metas: [["comidas", 6], ["rapido", 40]], ref: "1 Samuel 17:47", texto: "Yo cuidaba ovejas cuando el gigante desafió a Israel. Todos miraban su armadura; yo miré a Dios. En este tablero tampoco gana el más grande, sino el que ve más lejos." },
        { titulo: "La verdad al rey", quien: "natan", nivel: "facil", metas: [["jaques", 3], ["rapido", 35]], ref: "2 Samuel 12:13", texto: "Un día tuve que decirle al rey que había pecado. No fue fácil, pero un buen consejero no se calla. Escucha a tus alfiles: ven lo que el rey no alcanza a mirar." },
        { titulo: "Un corazón que entiende", quien: "salomon", nivel: "normal", metas: [["comidas", 8], ["coronas", 1]], ref: "1 Reyes 3:9", texto: "Dios me dijo: pide lo que quieras. Pude pedir riquezas o victorias, y pedí saber entender. Haz lo mismo antes de cada jugada: respira, mira todo el tablero y decide." },
        { titulo: "Gritos frente al muro", quien: "isaias", nivel: "normal", metas: [["jaques", 4], ["rapido", 45]], ref: "Isaías 37:6", texto: "El ejército de Asiria rodeó Jerusalén y su jefe gritaba para meternos miedo. Yo le mandé decir al rey: no temas. Defiende tu ciudad con calma; el que más grita no siempre gana." },
        { titulo: "La carta extendida", quien: "ezequias", nivel: "normal", metas: [["damaViva", 1], ["rapido", 35]], ref: "Isaías 37:14", texto: "Recibí una carta llena de amenazas. En vez de contestarla, la extendí delante de Dios, y la ciudad se salvó. Esta es la batalla final: cuida a tu rey hasta la última jugada." },
      ],
    },
    rangos: ["Pastor de ovejas", "Escudero", "Capitán", "Consejero del rey", "Gran estratega"],
    hechos: {
      comidas: { t: "Come {0} piezas" },
      jaques: { t: "Da {0} jaques", uno: "Da un jaque" },
      coronas: { t: "Corona {0} peones", uno: "Corona un peón" },
      enroques: { t: "Enroca en {0} partidas", uno: "Enroca a tu rey" },
      mates: { t: "Gana {0} partidas con jaque mate", uno: "Gana con jaque mate" },
      damaViva: { t: "Gana {0} partidas sin perder la dama", uno: "Gana sin perder la dama" },
      rapido: RAPIDO,
    },
    misiones: [["partidas", 2], ["enroques", 1], ["comidas", 8], ["comidas", 15], ["jaques", 5], ["coronas", 1], ["mates", 1], ["ganadas", 2], ["damaViva", 1]],
    logros: [
      { id: "mates", nombre: "La honda de David", metas: [1, 10, 40] },
      { id: "jaques", nombre: "¡Jaque!", metas: [10, 60, 200] },
      { id: "comidas", nombre: "Botín de campaña", metas: [15, 100, 400] },
      { id: "coronas", nombre: "De pastor a rey", metas: [1, 8, 25] },
      { id: "seguidas", nombre: "Racha del capitán", metas: [2, 4, 7] },
      { id: "dificiles", nombre: "Sin temor", metas: [1, 5, 15] },
    ],
  },
  damas: {
    historia: {
      titulo: "En seco al otro lado",
      texto: "Cuando Dios abre camino, se llega al otro lado. Cruza el tablero con los que pasaron las aguas en seco.",
      capitulos: [
        { titulo: "El mar se abre", quien: "moises", nivel: "facil", metas: [["comidas", 6], ["damas", 1]], ref: "Éxodo 14:22", texto: "Delante teníamos el mar, y detrás, los carros de Faraón. Extendí mi mano y el viento sopló toda la noche. Al amanecer había un camino. Avanza sin miedo: a veces se abre cuando das el paso." },
        { titulo: "Canto en la otra orilla", quien: "miriam", como: "María la profetisa", nivel: "facil", metas: [["damas", 2], ["quedan", 5]], ref: "Éxodo 15:21", texto: "Soy la hermana de Moisés. Al llegar a la otra orilla tomé un pandero, y todas las mujeres salieron cantando detrás de mí. La ficha que llega al fondo también merece su fiesta: ¡corónala!" },
        { titulo: "Los pies en el Jordán", quien: "josue", nivel: "normal", metas: [["comidas", 8], ["quedan", 4]], ref: "Josué 3:17", texto: "El Jordán venía crecido. Los sacerdotes mojaron los pies en la orilla, y entonces las aguas se detuvieron. Primero el paso y después el milagro: así se mueve también aquí." },
        { titulo: "El manto doblado", quien: "elias", nivel: "normal", metas: [["salto", 2], ["rapido", 38]], ref: "2 Reyes 2:8", texto: "Doblé mi manto, golpeé las aguas y pasamos los dos por lo seco. Mi compañero no quiso dejarme solo. Que tus fichas tampoco vayan solas: juntas llegan más lejos." },
        { titulo: "¿Dónde está el Dios de Elías?", quien: "eliseo", nivel: "normal", metas: [["quedan", 5], ["salto", 3]], ref: "2 Reyes 2:14", texto: "Mi maestro subió al cielo y me quedé con su manto en las manos. Volví al río, pregunté por Dios, y las aguas se abrieron otra vez. Lo que Él hizo con otros lo hace contigo." },
      ],
    },
    rangos: ["Caminante", "Explorador", "Guía del camino", "Capitán del paso", "Maestro de las aguas"],
    hechos: {
      comidas: { t: "Come {0} fichas", uno: "Come una ficha" },
      damas: { t: "Corona {0} damas", uno: "Corona una dama" },
      salto: { t: "Come {0} fichas de un solo salto", tipo: "mayor" },
      quedan: { t: "Gana con {0} fichas en el tablero", tipo: "mayor" },
      rapido: RAPIDO,
    },
    misiones: [["partidas", 2], ["comidas", 8], ["damas", 1], ["salto", 2], ["comidas", 20], ["damas", 3], ["ganadas", 2], ["quedan", 6], ["normales", 1]],
    logros: [
      { id: "damas", nombre: "Coronas del otro lado", metas: [2, 15, 50] },
      { id: "comidas", nombre: "Redada", metas: [20, 120, 400] },
      { id: "salto", nombre: "Salto del ciervo", metas: [2, 3, 4] },
      { id: "quedan", nombre: "Todos en la orilla", metas: [4, 7, 10] },
      { id: "ganadas", nombre: "Tierra firme", metas: [3, 15, 50] },
      { id: "dificiles", nombre: "Contra la corriente", metas: [1, 5, 15] },
    ],
  },
  domino: {
    historia: {
      titulo: "José y sus hermanos",
      texto: "Una ficha empuja a la otra, y una decisión también. Sigue la historia de José hasta el abrazo.",
      capitulos: [
        { titulo: "La túnica de colores", quien: "jose", nivel: "facil", rivales: 1, metas: [["manos", 3], ["dobles", 3]], ref: "Génesis 37:3", texto: "Mi padre me regaló una túnica de colores, y yo contaba mis sueños sin fijarme en la cara de mis hermanos. Ahí empezó todo. Mira bien la mesa antes de poner tu ficha." },
        { titulo: "La cisterna vacía", quien: "ruben", nivel: "facil", rivales: 1, metas: [["dominos", 2], ["ventaja", 30]], ref: "Génesis 37:29", texto: "Mis hermanos querían matarlo. Yo dije: échenlo en la cisterna, y pensaba sacarlo después. Cuando volví, ya no estaba. No guardes para después tu mejor jugada." },
        { titulo: "El copero olvidadizo", quien: "copero", nivel: "normal", rivales: 2, metas: [["manos", 2], ["dobles", 4]], ref: "Génesis 40:23", texto: "En la cárcel, José me explicó mi sueño y solo me pidió que me acordara de él. ¡Y se me olvidó dos años! Tú no olvides qué fichas ya salieron: ahí está el secreto." },
        { titulo: "La copa en el costal", quien: "juda", nivel: "normal", rivales: 3, metas: [["dominos", 1], ["ventaja", 20]], ref: "Génesis 44:33", texto: "La copa apareció en el costal de Benjamín. Años atrás yo había vendido a un hermano; esta vez me ofrecí en su lugar. Aquí también juegas por tu compañero: cuídalo." },
        { titulo: "El abrazo", quien: "israel", nivel: "dificil", rivales: 3, metas: [["manos", 3], ["ventaja", 40]], ref: "Génesis 50:20", texto: "Me dijeron que José vivía y no lo creí, hasta que vi los carros que mandó por mí. Lo abracé y lloré largo rato. Dios encaminó a bien hasta la peor de las fichas." },
      ],
    },
    rangos: ["Soñador", "Mayordomo", "Intérprete", "Señor de los graneros", "Gobernador de Egipto"],
    hechos: {
      manos: { t: "Gana {0} manos", uno: "Gana una mano" },
      dominos: { t: "Cierra {0} manos con dominó", uno: "Cierra una mano con dominó" },
      tranques: { t: "Gana {0} manos por tranque", uno: "Gana una mano por tranque" },
      dobles: { t: "Juega {0} fichas dobles" },
      ventaja: { t: "Gana con {0} puntos de ventaja", tipo: "mayor" },
    },
    misiones: [["partidas", 2], ["manos", 3], ["dobles", 5], ["dominos", 2], ["tranques", 1], ["manos", 6], ["ganadas", 2], ["ventaja", 40], ["enLinea", 1]],
    logros: [
      { id: "dominos", nombre: "¡Dominó!", metas: [2, 20, 80] },
      { id: "tranques", nombre: "Candado", metas: [1, 6, 20] },
      { id: "manos", nombre: "Mano tras mano", metas: [5, 40, 150] },
      { id: "dobles", nombre: "Siete vacas y siete espigas", metas: [14, 77, 250] },
      { id: "ventaja", nombre: "Graneros llenos", metas: [30, 60, 90] },
      { id: "enLinea", nombre: "Mesa de hermanos", metas: [1, 10, 40] },
    ],
  },
  jubileo: {
    historia: {
      titulo: "Cada uno a su heredad",
      texto: "Cinco personas de la Biblia que compraron, rescataron o devolvieron una tierra. Juega con ellas hasta que suene la bocina.",
      capitulos: [
        { titulo: "Libertad en toda la tierra", quien: "moises", nivel: "facil", rivales: 1, opciones: { dura: "2", reparto: "3" }, metas: [["compras", 4], ["casas", 1]], ref: "Levítico 25:10", texto: "Dios nos dio una ley que ningún otro pueblo tenía: cada cincuenta años sonaba la bocina y todos volvían a su tierra. Nadie se quedaba pobre para siempre. Aquí también va a sonar: prepárate." },
        { titulo: "La parcela de Noemí", quien: "booz", nivel: "facil", rivales: 2, opciones: { dura: "2" }, metas: [["rentas", 4], ["lamparas", 3]], ref: "Rut 4:9", texto: "Noemí volvió de Moab sin nada, y la tierra de su esposo estaba por perderse. Yo la compré delante de los ancianos, y Rut fue mi esposa. Compra con paciencia: una tierra lleva a la otra." },
        { titulo: "Algo que me cueste", quien: "david", nivel: "normal", rivales: 2, metas: [["casas", 4], ["rentas", 6]], ref: "2 Samuel 24:24", texto: "Arauna me quería regalar su era, y los bueyes también. Le dije que no: yo no iba a darle a Dios algo que no me costara nada. Junta las tres tierras de un color y levanta tus casas." },
        { titulo: "Un campo en plena guerra", quien: "jeremias", nivel: "normal", rivales: 3, metas: [["compras", 8], ["colores", 1]], ref: "Jeremías 32:15", texto: "La ciudad estaba rodeada y yo, preso. Justo entonces compré un campo, y muchos pensaron que estaba loco. Pero Dios había dicho que el pueblo volvería. A veces la mejor compra es la que nadie entiende." },
        { titulo: "Devuélvanles sus tierras", quien: "nehemias", nivel: "normal", rivales: 3, metas: [["palacios", 1], ["rentas", 10]], ref: "Nehemías 5:11", texto: "Mientras levantábamos el muro, unos se hacían ricos con la necesidad de sus hermanos. Me enojé mucho. Les pedí que devolvieran las tierras ese mismo día, y dijeron que sí. Juega esta última, y cuando suene la bocina, alégrate con todos." },
      ],
    },
    rangos: ["Jornalero", "Vecino", "Dueño de casa", "Anciano de la puerta", "Príncipe de la ciudad"],
    hechos: {
      compras: { t: "Compra {0} tierras", uno: "Compra una tierra" },
      casas: { t: "Levanta {0} casas", uno: "Levanta una casa" },
      palacios: { t: "Levanta {0} palacios", uno: "Levanta un palacio" },
      rentas: { t: "Cobra renta {0} veces", uno: "Cobra renta una vez" },
      colores: { t: "Termina con {0} colores completos", uno: "Termina con un color completo" },
      tratos: { t: "Haz {0} tratos", uno: "Haz un trato" },
      subastas: { t: "Gana {0} subastas", uno: "Gana una subasta" },
      lamparas: { t: "Enciende {0} lámparas", uno: "Enciende una lámpara" },
    },
    misiones: [["partidas", 1], ["compras", 5], ["rentas", 4], ["casas", 3], ["subastas", 1], ["rentas", 10], ["casas", 8], ["ganadas", 1], ["enLinea", 1]],
    logros: [
      { id: "compras", nombre: "Muchas heredades", metas: [10, 100, 400] },
      { id: "casas", nombre: "Manos a la obra", metas: [5, 60, 250] },
      { id: "palacios", nombre: "Casa de rey", metas: [1, 15, 60] },
      { id: "rentas", nombre: "Buen hospedaje", metas: [10, 120, 500] },
      { id: "tratos", nombre: "Palabra dada", metas: [1, 15, 60] },
      { id: "ganadas", nombre: "El último toque", metas: [2, 12, 40] },
    ],
  },
  calzadas: {
    historia: {
      titulo: "La tierra que esperaba",
      texto: "Setenta años estuvo vacía Judá. Vuelve con las familias, escucha a quienes las animaron y levanta lo que estaba caído.",
      capitulos: [
        { titulo: "Señales en el camino", quien: "jeremias", nivel: "facil", rivales: 1, metas: [["casas", 5], ["pueblos", 2]], ref: "Jeremías 31:21", texto: "Vi a mi pueblo salir encadenado hacia Babilonia. Dios me mandó decirles que pusieran señales y se fijaran bien en la calzada, porque iban a volver por ella. Yo no alcancé a verlo: te toca a ti. Abre camino y levanta las primeras casas." },
        { titulo: "Cada uno a su ciudad", quien: "esdras", nivel: "facil", rivales: 2, metas: [["aldeas", 3], ["exploradas", 7]], ref: "Esdras 2:1", texto: "Yo llegué años después, pero guardé la lista de los primeros que volvieron, familia por familia. Casi nadie la lee, porque son puros nombres. A mí me gusta: cada nombre es una casa que se levantó otra vez. Explora y busca dónde va la tuya." },
        { titulo: "Subid al monte", quien: "hageo", nivel: "normal", rivales: 1, metas: [["etapas", 4], ["encargos", 2]], ref: "Hageo 1:8", texto: "Sembraban mucho y recogían poco, y todos decían que no era tiempo de levantar la casa de Dios. Les dije: piensen bien en lo que hacen, suban al monte y traigan madera. Y el pueblo entero se puso a trabajar. Aquí la obra es de todos, y la lluvia también." },
        { titulo: "Los que se ofrecieron", quien: "nehemias", nivel: "normal", rivales: 2, metas: [["cosechas", 5], ["regiones", 3]], ref: "Nehemías 11:2", texto: "El muro ya estaba en pie, pero adentro casi no había casas ni gente. Echamos suertes para que uno de cada diez se mudara a Jerusalén, y otros se ofrecieron sin que nadie los llamara. El pueblo los bendijo. Tú también ofrécete: que en cada cosecha haya algo tuyo en la obra." },
        { titulo: "Las calles llenas de niños", quien: "zacarias-profeta", nivel: "dificil", rivales: 1, metas: [["puntos", 70], ["terminadas", 1]], ref: "Zacarías 8:5", texto: "Por donde uno miraba había piedras y silencio, y Dios me mostró otra cosa: ancianos sentados en las calles y niños jugando por todas partes. A muchos les pareció imposible. A él no. Termina lo que empezamos, que ya casi se oyen las risas." },
      ],
    },
    rangos: ["Recién llegado", "Labrador", "Albañil", "Reparador de portillos", "Restaurador de calzadas"],
    hechos: {
      exploradas: { t: "Explora {0} lugares", uno: "Explora un lugar" },
      calzadas: { t: "Abre {0} calzadas", uno: "Abre una calzada" },
      pueblos: { t: "Une {0} pueblos con Jerusalén", uno: "Une un pueblo con Jerusalén" },
      casas: { t: "Levanta {0} casas", uno: "Levanta una casa" },
      aldeas: { t: "Haz {0} aldeas", uno: "Haz una aldea" },
      vecinas: { t: "Levanta {0} casas en calzadas de otros", uno: "Levanta una casa en la calzada de otro" },
      cosechas: { t: "Ayuda en la casa de Dios en {0} cosechas", uno: "Ayuda en la casa de Dios" },
      etapas: { t: "Completen {0} etapas de la casa de Dios", uno: "Completen una etapa de la casa de Dios" },
      terminadas: { t: "Terminen la casa de Dios {0} veces", uno: "Terminen la casa de Dios" },
      encargos: { t: "Cumple {0} encargos", uno: "Cumple un encargo" },
      regiones: { t: "Termina primero en {0} regiones", uno: "Termina primero en una región" },
      puntos: { t: "Llega a {0} puntos", tipo: "mayor" },
    },
    misiones: [["partidas", 1], ["pueblos", 2], ["calzadas", 5], ["exploradas", 9], ["cosechas", 5], ["encargos", 2], ["aldeas", 4], ["ganadas", 1], ["enLinea", 1]],
    logros: [
      { id: "exploradas", nombre: "Ronda de noche", metas: [10, 150, 600] },
      { id: "pueblos", nombre: "Camino al pueblo", metas: [1, 20, 80] },
      { id: "casas", nombre: "Donde había ruinas", metas: [6, 90, 350] },
      { id: "cosechas", nombre: "Uno más en la obra", metas: [5, 70, 300] },
      { id: "encargos", nombre: "Encargo cumplido", metas: [2, 30, 120] },
      { id: "terminadas", nombre: "Hasta la última piedra", metas: [1, 10, 40] },
      { id: "ganadas", nombre: "Ruinas que cantan", metas: [2, 12, 40] },
    ],
  },
  ludo: {
    historia: {
      titulo: "De vuelta a casa",
      texto: "Setenta años lejos de Jerusalén. Acompaña a los que volvieron, paso a paso, hasta el centro.",
      capitulos: [
        { titulo: "Una carta con esperanza", quien: "jeremias", nivel: "facil", rivales: 1, opciones: { fichas: "2" }, metas: [["comidas", 1], ["seises", 4]], ref: "Jeremías 29:11", texto: "Les escribí a los que estaban lejos, en Babilonia: siembren huertos, oren por la ciudad y esperen, porque van a volver. Saca tu primera ficha: todo regreso empieza con una promesa." },
        { titulo: "La ventana abierta", quien: "daniel", nivel: "facil", rivales: 1, metas: [["comidas", 3], ["perdidas", 3]], ref: "Daniel 9:3", texto: "Leí a Jeremías y conté los años: ya casi se cumplían. Tres veces al día abría mi ventana hacia Jerusalén y oraba. Tú también: no pierdas de vista a dónde vas." },
        { titulo: "Un camino sin soldados", quien: "esdras", nivel: "normal", rivales: 2, metas: [["comidas", 4], ["perdidas", 3]], ref: "Esdras 8:23", texto: "Me dio vergüenza pedirle soldados al rey: ya le había dicho que Dios cuida a los que le buscan. Ayunamos, oramos y salimos. Cuida tus fichas: en el camino hay quien espera para atraparlas." },
        { titulo: "Cada uno frente a su casa", quien: "nehemias", nivel: "normal", rivales: 3, metas: [["comidas", 5], ["seises", 8]], ref: "Nehemías 4:6", texto: "El muro estaba en el suelo y se burlaban de nosotros. Cada familia levantó su pedazo, y lo terminamos en cincuenta y dos días. Aquí también cuentan todas tus fichas, no solo la primera." },
        { titulo: "La fiesta de la plaza", quien: "esdras", nivel: "normal", rivales: 3, metas: [["comidas", 6], ["perdidas", 5]], ref: "Nehemías 8:10", texto: "Abrí el libro delante de todos y el pueblo lloraba al oírlo. Les dijimos: hoy no se llora, hoy se come y se comparte. Lleva tu última ficha a casa, que allá la esperan con fiesta." },
      ],
    },
    rangos: ["Desterrado", "Peregrino", "Albañil", "Guarda del muro", "Gobernador"],
    hechos: { ...CARRERA, metas: { t: "Lleva {0} fichas al centro", uno: "Lleva una ficha al centro" } },
    misiones: [["partidas", 1], ["seises", 5], ["metas", 2], ["comidas", 3], ["metas", 6], ["seises", 12], ["ganadas", 1], ["comidas", 8], ["enLinea", 1]],
    logros: [
      { id: "metas", nombre: "En casa", metas: [4, 40, 150] },
      { id: "comidas", nombre: "Devuelto a la salida", metas: [3, 30, 100] },
      { id: "seises", nombre: "Puros seises", metas: [10, 80, 300] },
      { id: "ganadas", nombre: "Retorno feliz", metas: [2, 12, 40] },
      { id: "seguidas", nombre: "Viento a favor", metas: [2, 3, 5] },
      { id: "enLinea", nombre: "Con la familia", metas: [1, 10, 40] },
    ],
  },
  parchis: {
    historia: {
      titulo: "Los viajes de Pablo",
      texto: "De ciudad en ciudad, con tropiezos y con amigos. Corre con Pablo hasta la corona.",
      capitulos: [
        { titulo: "Dos amigos y un barco", quien: "bernabe", nivel: "facil", rivales: 1, opciones: { fichas: "2" }, metas: [["comidas", 1], ["barreras", 1]], ref: "Hechos 13:3", texto: "Nadie creía que Saulo había cambiado; yo lo tomé de la mano y respondí por él. Después salimos juntos a las naciones. Aquí tampoco conviene andar solo: dos fichas juntas cierran el paso." },
        { titulo: "Junto al río", quien: "lidia", nivel: "facil", rivales: 1, metas: [["barreras", 3], ["comidas", 2]], ref: "Hechos 16:15", texto: "Yo vendía púrpura en Filipos. Un sábado, junto al río, oí a Pablo, y el Señor abrió mi corazón. Ese mismo día abrí también mi casa. Abre la tuya: ¡saca las fichas!" },
        { titulo: "Canciones a medianoche", quien: "carcelero", nivel: "normal", rivales: 2, metas: [["comidas", 4], ["perdidas", 3]], ref: "Hechos 16:31", texto: "Los encerré en lo más hondo de la cárcel, y se pusieron a cantar. La tierra tembló, se abrieron las puertas y nadie se escapó. A veces te mandan de vuelta a casa, y ahí empieza lo mejor." },
        { titulo: "El taller de las tiendas", quien: "priscila", nivel: "normal", rivales: 3, metas: [["barreras", 5], ["comidas", 4]], ref: "Hechos 18:3", texto: "Mi esposo Aquila, Pablo y yo hacíamos tiendas para vivir, y entre puntada y puntada hablábamos del Señor. Reparte el trabajo: que avancen todas tus fichas, no una sola." },
        { titulo: "La carrera terminada", quien: "pablo", nivel: "dificil", rivales: 3, metas: [["comidas", 5], ["perdidas", 2]], ref: "2 Timoteo 4:7", texto: "Naufragué, me apedrearon y pasé noches en la cárcel, y volvería a correr. Ya veo la meta desde aquí. Ahora te toca a ti: que ninguna ficha se quede a mitad del camino." },
      ],
    },
    rangos: ["Compañero de viaje", "Mensajero", "Corredor", "Embajador", "Campeón de la carrera"],
    hechos: { ...CARRERA, metas: { t: "Lleva {0} fichas a la corona", uno: "Lleva una ficha a la corona" }, barreras: { t: "Haz {0} barreras", uno: "Haz una barrera" } },
    misiones: [["partidas", 1], ["barreras", 2], ["metas", 2], ["comidas", 3], ["barreras", 6], ["seises", 10], ["ganadas", 1], ["comidas", 8], ["enLinea", 1]],
    logros: [
      { id: "metas", nombre: "Corona segura", metas: [4, 40, 150] },
      { id: "comidas", nombre: "Te alcancé", metas: [3, 30, 100] },
      { id: "barreras", nombre: "Mejores son dos que uno", metas: [5, 50, 200] },
      { id: "seises", nombre: "Pies ligeros", metas: [10, 80, 300] },
      { id: "ganadas", nombre: "Buena carrera", metas: [2, 12, 40] },
      { id: "enLinea", nombre: "Saludos a los hermanos", metas: [1, 10, 40] },
    ],
  },
  backgammon: {
    historia: {
      titulo: "Las naves de Salomón",
      texto: "Cedros por el mar, oro de Ofir y una reina con preguntas. Lleva tu carga a puerto.",
      capitulos: [
        { titulo: "Cedros que flotan", quien: "hiram", nivel: "facil", metas: [["golpes", 1], ["dobles", 2]], ref: "1 Reyes 5:10", texto: "Mi amigo Salomón necesitaba madera para la casa de Dios. Bajamos los cedros del Líbano y los mandamos por el mar, amarrados como balsas. Mueve tu carga en orden y llegará completa." },
        { titulo: "Marineros prestados", quien: "salomon", nivel: "facil", metas: [["golpes", 2], ["perdidas", 2]], ref: "1 Reyes 9:27", texto: "Yo sabía de muchas cosas, pero no del mar. Por eso Hiram me mandó marineros que conocían el agua. Nadie navega bien solo: deja tus fichas de a dos y nadie podrá golpearlas." },
        { titulo: "Rumbo a Tarsis", quien: "marinero", nivel: "normal", metas: [["dobles", 3], ["perdidas", 2]], ref: "1 Reyes 10:22", texto: "¡Tres años de viaje! Trajimos oro, plata, marfil, monos y pavos reales. Con viento en contra se espera, y con viento a favor se corre. Aquí los dados son tu viento." },
        { titulo: "Preguntas difíciles", quien: "saba", nivel: "normal", metas: [["golpes", 3], ["perdidas", 1]], ref: "1 Reyes 10:3", texto: "Vine de muy lejos, con camellos cargados y una lista de preguntas difíciles. Salomón me contestó todas. A ver si tú resuelves esta partida." },
        { titulo: "Lo que vale más que el oro", quien: "salomon", nivel: "dificil", metas: [["golpes", 3], ["completas", 1]], ref: "Proverbios 16:16", texto: "Llegaron las naves cargadas, y la plata era tan común como las piedras. Pero lo más valioso no venía en ellas. Saca todas tus fichas y recuerda qué vale más que el oro." },
      ],
    },
    rangos: ["Cargador del puerto", "Remero", "Timonel", "Capitán de nave", "Almirante de Salomón"],
    hechos: {
      golpes: { t: "Golpea {0} fichas sueltas", uno: "Golpea una ficha suelta" },
      dobles: { t: "Saca {0} dobles", uno: "Saca un doble" },
      fuera: { t: "Saca {0} fichas del tablero" },
      perdidas: { t: "Gana y que te golpeen {0} veces o menos", uno: "Gana y que te golpeen una vez o ninguna", tipo: "menor" },
      completas: { t: "Gana {0} veces antes de que el otro saque una ficha", uno: "Gana antes de que el otro saque una ficha" },
    },
    misiones: [["partidas", 1], ["dobles", 2], ["golpes", 2], ["fuera", 15], ["golpes", 5], ["dobles", 5], ["ganadas", 1], ["completas", 1], ["normales", 1]],
    logros: [
      { id: "fuera", nombre: "Carga entregada", metas: [15, 150, 600] },
      { id: "golpes", nombre: "Golpe de mar", metas: [5, 40, 150] },
      { id: "dobles", nombre: "Viento en popa", metas: [5, 50, 200] },
      { id: "completas", nombre: "Flota completa", metas: [1, 5, 15] },
      { id: "ganadas", nombre: "Puerto seguro", metas: [2, 12, 40] },
      { id: "dificiles", nombre: "Mar bravo", metas: [1, 5, 15] },
    ],
  },
  reversi: {
    historia: {
      titulo: "De la noche al día",
      texto: "Cinco noches de la Biblia en las que una luz lo cambió todo. Voltea la oscuridad.",
      capitulos: [
        { titulo: "Cuenta las estrellas", quien: "abraham", nivel: "facil", metas: [["golpe", 6], ["ventaja", 10]], ref: "Génesis 15:5", texto: "Yo ya era viejo y no tenía hijos. Dios me sacó de la tienda y me dijo: cuenta las estrellas, si puedes. Pon la primera ficha y mira cómo cambian las demás." },
        { titulo: "Una voz en la noche", quien: "samuel", nivel: "facil", metas: [["esquinas", 2], ["ventaja", 16]], ref: "1 Samuel 3:10", texto: "Yo dormía cerca de la lámpara cuando oí mi nombre. Corrí tres veces donde Elí, y no era él. A la cuarta contesté: habla, porque tu siervo oye. Juega sin prisa y escucha." },
        { titulo: "Trescientas antorchas", quien: "gedeon", nivel: "normal", metas: [["golpe", 8], ["ventaja", 10]], ref: "Jueces 7:20", texto: "Éramos trescientos contra un campamento enorme. Rompimos los cántaros, brillaron las antorchas y el enemigo salió corriendo. ¿Vas perdiendo? Una buena jugada voltea la noche." },
        { titulo: "Los que velaban", quien: "pastor", nivel: "normal", metas: [["esquinas", 3], ["ventaja", 20]], ref: "Lucas 2:10", texto: "Cuidábamos el rebaño y de pronto la noche se llenó de luz. ¡Qué susto! Pero el ángel nos dijo que no temiéramos, y corrimos a Belén. Toma las esquinas: desde ahí se alumbra todo." },
        { titulo: "La estrella", quien: "mago", nivel: "normal", metas: [["esquinas", 4], ["ventaja", 30]], ref: "Mateo 2:10", texto: "La vimos en el oriente y la seguimos por desiertos enteros. Cuando se detuvo sobre la casa, no cabíamos de alegría. Sigue tu luz hasta la última casilla." },
      ],
    },
    rangos: ["Chispa", "Lámpara", "Antorcha", "Estrella", "Amanecer"],
    hechos: {
      volteadas: { t: "Voltea {0} fichas" },
      esquinas: { t: "Toma {0} esquinas", uno: "Toma una esquina" },
      golpe: { t: "Voltea {0} fichas en una jugada", tipo: "mayor" },
      ventaja: { t: "Gana con {0} fichas de ventaja", tipo: "mayor" },
    },
    misiones: [["partidas", 2], ["volteadas", 60], ["esquinas", 1], ["golpe", 7], ["esquinas", 4], ["volteadas", 140], ["ganadas", 2], ["ventaja", 24], ["normales", 1]],
    logros: [
      { id: "volteadas", nombre: "De las tinieblas a la luz", metas: [60, 600, 2500] },
      { id: "esquinas", nombre: "Los cuatro vientos", metas: [3, 30, 120] },
      { id: "golpe", nombre: "Relámpago", metas: [6, 10, 14] },
      { id: "ventaja", nombre: "Mediodía", metas: [12, 28, 44] },
      { id: "ganadas", nombre: "Nuevas cada mañana", metas: [3, 15, 50] },
      { id: "dificiles", nombre: "Luz en la hora oscura", metas: [1, 5, 15] },
    ],
  },
  mancala: {
    historia: {
      titulo: "Siembra y cosecha",
      texto: "Abre la mano, siembra de hoyo en hoyo y espera la cosecha, como en los campos de Belén.",
      capitulos: [
        { titulo: "Ciento por uno", quien: "isaac", nivel: "facil", metas: [["turnos", 3], ["capturas", 1]], ref: "Génesis 26:12", texto: "Había hambre en la tierra, y aun así sembré. Ese mismo año coseché cien veces más, porque Dios me bendijo. Siembra, aunque el granero todavía esté vacío." },
        { titulo: "Volver a Belén", quien: "noemi", nivel: "facil", metas: [["guardadas", 28], ["turnos", 5]], ref: "Rut 1:22", texto: "Salí de Belén con las manos llenas y volví sin nada. Pero llegamos justo cuando empezaba la siega de la cebada. No cuentes solo lo que perdiste: mira en qué momento estás." },
        { titulo: "Espigas del suelo", quien: "rut", nivel: "normal", metas: [["capturas", 2], ["golpe", 5]], ref: "Rut 2:17", texto: "Me levanté temprano a recoger las espigas que caían al suelo. Grano a grano junté para mi suegra y para mí. De a poquito también se llena un granero." },
        { titulo: "Manojos a propósito", quien: "booz", nivel: "normal", metas: [["turnos", 6], ["ventaja", 8]], ref: "Rut 2:16", texto: "Les dije a mis segadores que dejaran caer manojos a propósito, para que ella los recogiera sin pena. Dar también es sembrar. Y aprovecha tus turnos extra: son un regalo." },
        { titulo: "Un niño en los brazos", quien: "noemi", nivel: "normal", metas: [["golpe", 8], ["ventaja", 10]], ref: "Salmos 126:5", texto: "Las vecinas se reían conmigo: ¡a Noemí le ha nacido un hijo! Volví con las manos vacías, y ahora no me alcanzan los brazos para mi nieto. Eso sí es una cosecha." },
      ],
    },
    rangos: ["Semilla", "Brote", "Espiga", "Gavilla", "Granero lleno"],
    hechos: {
      guardadas: { t: "Guarda {0} piedras en tu granero" },
      turnos: { t: "Consigue {0} turnos extra" },
      capturas: { t: "Haz {0} capturas", uno: "Haz una captura" },
      golpe: { t: "Guarda {0} piedras en una jugada", tipo: "mayor" },
      ventaja: { t: "Gana con {0} piedras de ventaja", tipo: "mayor" },
    },
    misiones: [["partidas", 2], ["turnos", 5], ["guardadas", 30], ["capturas", 3], ["turnos", 12], ["golpe", 7], ["ganadas", 2], ["ventaja", 12], ["normales", 1]],
    logros: [
      { id: "guardadas", nombre: "Medida apretada y rebosando", metas: [30, 300, 1200] },
      { id: "turnos", nombre: "La siguiente milla", metas: [5, 80, 300] },
      { id: "capturas", nombre: "Buena siega", metas: [3, 40, 150] },
      { id: "golpe", nombre: "Canasta llena", metas: [6, 10, 15] },
      { id: "ganadas", nombre: "Fiesta de la siega", metas: [3, 15, 50] },
      { id: "dificiles", nombre: "Tierra dura", metas: [1, 5, 15] },
    ],
  },
  go: {
    historia: {
      titulo: "La tierra repartida",
      texto: "Piedra a piedra se marca una herencia. Rodea la tuya con los que se atrevieron a pedirla.",
      capitulos: [
        { titulo: "Cinco hermanas valientes", quien: "noa", nivel: "facil", opciones: { modo: "captura" }, metas: [["golpe", 2], ["rapido", 25]], ref: "Números 27:7", texto: "Papá murió sin hijos varones y a nosotras no nos iban a dar tierra. Fuimos las cinco delante de Moisés y lo dijimos, y Dios nos dio la razón. No tengas pena de pedir tu lugar." },
        { titulo: "La tierra en un libro", quien: "josue", nivel: "facil", opciones: { modo: "captura" }, metas: [["golpe", 3], ["rapido", 20]], ref: "Josué 18:9", texto: "Mandé hombres a recorrer la tierra y a escribirla en un libro, para repartirla bien. Haz como ellos: antes de poner tu piedra, recorre el tablero entero con los ojos." },
        { titulo: "Dame este monte", quien: "caleb", nivel: "normal", metas: [["capturas", 4], ["ventaja", 5]], ref: "Josué 14:11", texto: "Tenía ochenta y cinco años y la misma fuerza que a los cuarenta. Pedí el monte más difícil, donde vivían los gigantes, y Dios me ayudó. Ve por el rincón que otros no quieren." },
        { titulo: "Las fuentes de arriba", quien: "acsa", nivel: "normal", metas: [["golpe", 3], ["ventaja", 10]], ref: "Josué 15:19", texto: "Mi padre me dio tierra seca. Me bajé del asno, le pedí también los manantiales, y me dio los de arriba y los de abajo. Tus piedras necesitan lo mismo: un lugar para respirar." },
        { titulo: "No faltó palabra", quien: "josue", nivel: "dificil", metas: [["capturas", 6], ["ventaja", 8]], ref: "Josué 21:45", texto: "Cada familia encontró su lugar. De todo lo bueno que Dios había prometido, no faltó nada. Cierra bien tus fronteras: al final se cuenta la tierra." },
      ],
    },
    rangos: ["Piedra suelta", "Cimiento", "Muro", "Torre", "Ciudad fuerte"],
    hechos: {
      capturas: { t: "Captura {0} piedras" },
      golpe: { t: "Captura {0} piedras de una vez", tipo: "mayor" },
      ventaja: { t: "Gana con {0} puntos de ventaja", tipo: "mayor" },
      rapido: RAPIDO,
    },
    misiones: [["partidas", 1], ["capturas", 5], ["golpe", 2], ["capturas", 12], ["golpe", 4], ["partidas", 3], ["ganadas", 1], ["ventaja", 12], ["normales", 1]],
    logros: [
      { id: "capturas", nombre: "Tiempo de juntar piedras", metas: [5, 80, 300] },
      { id: "golpe", nombre: "Red llena", metas: [2, 5, 9] },
      { id: "ventaja", nombre: "Herencia amplia", metas: [5, 15, 30] },
      { id: "ganadas", nombre: "Tierra propia", metas: [2, 12, 40] },
      { id: "seguidas", nombre: "De victoria en victoria", metas: [2, 4, 7] },
      { id: "dificiles", nombre: "El monte de Caleb", metas: [1, 5, 15] },
    ],
  },
  "cuatro-en-raya": {
    historia: {
      titulo: "La tienda del encuentro",
      texto: "Tablas, hilos, oro y piedras preciosas: todo en su orden. Pon cuatro en fila y levanta el tabernáculo.",
      capitulos: [
        { titulo: "El modelo del monte", quien: "moises", nivel: "facil", metas: [["rapido", 12], ["columnas", 1]], ref: "Éxodo 25:40", texto: "En el monte, Dios me mostró cómo debía ser su casa, hasta el último detalle. Abajo había que hacerla igual. Mira bien antes de soltar tu ficha: ya no se mueve." },
        { titulo: "Hilos de colores", quien: "miriam", como: "María la profetisa", nivel: "facil", metas: [["tapadas", 1], ["filas", 1]], ref: "Éxodo 35:25", texto: "Las mujeres sabias de corazón hilaron azul, púrpura, carmesí y lino fino. Hebra por hebra parecía poco; junto, era una maravilla. Une así tus fichas." },
        { titulo: "Manos llenas de arte", quien: "bezaleel", nivel: "normal", metas: [["diagonales", 1], ["rapido", 14]], ref: "Éxodo 31:3", texto: "Dios me llenó de su Espíritu para trabajar el oro, la plata y la madera. Sí, ¡también para eso! Arma tu diagonal con paciencia de artesano." },
        { titulo: "Cuatro hileras de piedras", quien: "aaron", nivel: "normal", metas: [["tapadas", 2], ["filas", 1]], ref: "Éxodo 28:17", texto: "Sobre el pecho llevaba doce piedras en cuatro hileras, con los nombres de las tribus. Así cargaba a todo el pueblo cerca del corazón. Que no se te escape ninguna hilera." },
        { titulo: "La nube y la gloria", quien: "moises", nivel: "normal", metas: [["diagonales", 1], ["rapido", 9]], ref: "Éxodo 40:34", texto: "Terminamos la obra y una nube cubrió la tienda. Ni yo pude entrar: la gloria de Dios la llenaba. Pon la última pieza y levanta la mirada." },
      ],
    },
    rangos: ["Estaca", "Cortina", "Tabla de acacia", "Candelero", "Santuario"],
    hechos: {
      tapadas: { t: "Tapa {0} líneas de tres", uno: "Tapa una línea de tres" },
      filas: { t: "Gana {0} partidas de lado a lado", uno: "Gana de lado a lado" },
      columnas: { t: "Gana {0} partidas de abajo arriba", uno: "Gana de abajo arriba" },
      diagonales: { t: "Gana {0} partidas en diagonal", uno: "Gana en diagonal" },
      rapido: { t: "Gana con {0} fichas o menos", tipo: "menor" },
    },
    misiones: [["partidas", 3], ["tapadas", 2], ["ganadas", 1], ["columnas", 1], ["filas", 1], ["tapadas", 5], ["ganadas", 3], ["diagonales", 1], ["normales", 2]],
    logros: [
      { id: "diagonales", nombre: "Bordado en diagonal", metas: [1, 12, 40] },
      { id: "columnas", nombre: "Columna firme", metas: [1, 12, 40] },
      { id: "filas", nombre: "Tabla con tabla", metas: [1, 12, 40] },
      { id: "tapadas", nombre: "Ojo de artesano", metas: [5, 50, 200] },
      { id: "rapido", nombre: "Obra bien hecha", metas: [10, 7, 5] },
      { id: "dificiles", nombre: "Maestro de la obra", metas: [1, 6, 20] },
    ],
  },
  "tres-en-raya": {
    historia: {
      titulo: "Tres hermanos de Betania",
      texto: "Marta, María y Lázaro vivían juntos y se cuidaban. Cordón de tres dobleces no se rompe pronto.",
      capitulos: [
        { titulo: "La buena parte", quien: "maria-betania", nivel: "facil", metas: [["rapido", 3], ["tapadas", 1]], ref: "Lucas 10:42", texto: "Mi hermana corría por toda la cocina, y yo me senté a escuchar. No era pereza: era lo mejor del día. Siéntate tú también, que son solo nueve casillas." },
        { titulo: "Yo he creído", quien: "marta", nivel: "normal", metas: [["dobles", 1], ["tapadas", 1]], ref: "Juan 11:27", texto: "Todos recuerdan que me afanaba con la comida. Pocos recuerdan que, en mi día más triste, dije: yo he creído. Pon tu ficha donde valga por dos." },
        { titulo: "Cuatro días después", quien: "lazaro", nivel: "dificil", metas: [["tapadas", 1], ["tapadas", 2]], ref: "Juan 11:43", texto: "Llevaba cuatro días en la tumba cuando oí mi nombre. Salí con las vendas puestas, y mis hermanas lloraban de alegría. Aquí nadie se rinde: si no puedes ganar, empata." },
      ],
    },
    rangos: ["Hebra", "Hilo", "Trenza", "Cordón", "Tres dobleces"],
    hechos: {
      tapadas: { t: "Tapa {0} líneas", uno: "Tapa una línea" },
      dobles: { t: "Haz {0} jugadas dobles", uno: "Haz una jugada doble: dos líneas a la vez" },
      rapido: RAPIDO,
    },
    misiones: [["partidas", 5], ["tapadas", 3], ["ganadas", 2], ["dobles", 1], ["tapadas", 8], ["partidas", 10], ["ganadas", 5], ["dobles", 3], ["normales", 2]],
    logros: [
      { id: "dobles", nombre: "Dos caminos", metas: [1, 15, 60] },
      { id: "tapadas", nombre: "Puerta cerrada", metas: [5, 60, 250] },
      { id: "ganadas", nombre: "Buena trenza", metas: [5, 40, 150] },
      { id: "seguidas", nombre: "Sin soltar el hilo", metas: [2, 4, 7] },
      { id: "partidas", nombre: "Una más y ya", metas: [10, 80, 300] },
    ],
  },
  loteria: {
    historia: {
      titulo: "La fiesta de Purim",
      texto: "Un hombre malo echó suertes para escoger un día de tristeza, y Dios lo volvió día de fiesta.",
      capitulos: [
        { titulo: "Mi prima Ester", quien: "mardoqueo", nivel: "facil", rivales: 2, opciones: { modo: "linea", ritmo: "lento" }, metas: [["marcas", 4], ["rapido", 30]], ref: "Ester 2:11", texto: "Ester quedó sin padres y la crié como hija. Un día la llevaron al palacio y la hicieron reina. Yo pasaba a diario para saber de ella. Escucha bien al cantor: puede salir tu carta." },
        { titulo: "Para esta hora", quien: "ester", nivel: "facil", rivales: 3, opciones: { modo: "esquinas" }, metas: [["marcas", 6], ["rapido", 30]], ref: "Ester 5:2", texto: "Entrar sin permiso podía costarme la vida. Pedí que ayunaran conmigo tres días, me puse el vestido real y entré. Quizá para esta hora llegué al reino. ¿Y tú?" },
        { titulo: "Una noche sin dormir", quien: "asuero", nivel: "normal", rivales: 3, opciones: { modo: "centro" }, metas: [["marcas", 7], ["rapido", 28]], ref: "Ester 6:1", texto: "No podía dormir y pedí que me leyeran las crónicas. Ahí supe que Mardoqueo me había salvado la vida y nadie le había dado las gracias. Hasta un desvelo sirve si Dios lo usa." },
        { titulo: "El segundo banquete", quien: "ester", nivel: "normal", rivales: 3, opciones: { modo: "linea", ritmo: "rapido" }, metas: [["marcas", 5], ["rapido", 22]], ref: "Eclesiastés 3:7", texto: "Invité al rey dos veces antes de decirle la verdad. No fue miedo: esperé el momento. En la lotería también hay que cantar a tiempo, ni antes ni después." },
        { titulo: "Luz y alegría", quien: "mardoqueo", nivel: "normal", rivales: 3, opciones: { modo: "llena" }, metas: [["rapido", 52], ["rapido", 48]], ref: "Ester 8:16", texto: "El día de luto se volvió día de fiesta. Desde entonces nos mandamos comida unos a otros y damos regalos a los pobres. ¡Llena tu tabla y canta fuerte!" },
      ],
    },
    rangos: ["Primer frijol", "Buen oído", "Tabla viva", "Voz de la plaza", "Gran cantor"],
    hechos: { marcas: { t: "Marca {0} cartas" }, rapido: { t: "Canta lotería con {0} cartas o menos", tipo: "menor" } },
    misiones: [["partidas", 1], ["marcas", 10], ["partidas", 2], ["marcas", 25], ["partidas", 4], ["marcas", 40], ["ganadas", 1], ["rapido", 25], ["enLinea", 1]],
    logros: [
      { id: "ganadas", nombre: "¡Lotería!", metas: [1, 10, 35] },
      { id: "marcas", nombre: "Mano lista", metas: [40, 400, 1500] },
      { id: "rapido", nombre: "Antes que nadie", metas: [28, 18, 12] },
      { id: "partidas", nombre: "Nunca falta", metas: [3, 25, 80] },
      { id: "enLinea", nombre: "Feria del pueblo", metas: [1, 10, 40] },
    ],
  },
  generala: {
    historia: {
      titulo: "La suerte y la decisión",
      texto: "En la Biblia también se echaban suertes, y todos sabían quién tenía la última palabra.",
      capitulos: [
        { titulo: "Dos machos cabríos", quien: "aaron", nivel: "facil", rivales: 1, metas: [["llenos", 1], ["maximo", 120]], ref: "Levítico 16:22", texto: "Una vez al año echaba suertes sobre dos machos cabríos. Uno se iba lejos, al desierto, cargando los pecados del pueblo. Eso no era un juego: era perdón. Hoy sí jugamos: ¡tira!" },
        { titulo: "Siete tribus sin tierra", quien: "josue", nivel: "facil", rivales: 1, metas: [["escaleras", 1], ["maximo", 130]], ref: "Josué 18:10", texto: "Siete tribus esperaban su parte. Eché suertes delante de Dios y cada una supo cuál era la suya, sin pelear. Tienes tres tiros: decide con qué dados te quedas." },
        { titulo: "Tormenta en el barco", quien: "jonas", nivel: "normal", rivales: 2, metas: [["pokers", 1], ["maximo", 140]], ref: "Jonás 1:7", texto: "Yo huía de Dios, dormido en el fondo del barco. Los marineros echaron suertes para saber por quién venía la tormenta, y la suerte cayó sobre mí. De Él nadie se esconde." },
        { titulo: "El turno de Zacarías", quien: "elisabet", nivel: "normal", rivales: 2, metas: [["escaleras", 1], ["llenos", 1]], ref: "Lucas 1:9", texto: "A mi esposo le tocó en suerte entrar a ofrecer el incienso. Salió mudo y haciendo señas: ¡íbamos a tener un hijo! Hay turnos que cambian la vida entera." },
        { titulo: "El que faltaba", quien: "pedro", nivel: "normal", rivales: 2, metas: [["maximo", 160], ["generalas", 1]], ref: "Proverbios 16:33", texto: "Nos faltaba uno para ser doce. Oramos, echamos suertes entre dos hermanos y le tocó a Matías. Pocos días después vino el Espíritu Santo, y Él nos fue guiando." },
      ],
    },
    rangos: ["Dado inquieto", "Buena mano", "Mano firme", "Mano de oro", "General de cinco dados"],
    hechos: {
      escaleras: { t: "Haz {0} escaleras", uno: "Haz una escalera" },
      llenos: { t: "Haz {0} full", uno: "Haz un full" },
      pokers: { t: "Haz {0} póker", uno: "Haz un póker" },
      generalas: { t: "Haz {0} generalas", uno: "Haz una generala" },
      servidas: { t: "Haz {0} jugadas servidas", uno: "Haz una jugada servida: al primer tiro" },
      maximo: { t: "Termina con {0} puntos", tipo: "mayor" },
    },
    misiones: [["partidas", 1], ["llenos", 1], ["escaleras", 1], ["pokers", 1], ["maximo", 150], ["escaleras", 2], ["ganadas", 1], ["generalas", 1], ["servidas", 1]],
    logros: [
      { id: "generalas", nombre: "¡Generala!", metas: [1, 8, 25] },
      { id: "escaleras", nombre: "Cinco en orden", metas: [2, 15, 50] },
      { id: "pokers", nombre: "Cuatro iguales", metas: [2, 15, 50] },
      { id: "servidas", nombre: "A la primera", metas: [1, 8, 25] },
      { id: "maximo", nombre: "Planilla de oro", metas: [150, 200, 250] },
      { id: "ganadas", nombre: "Buena mesa", metas: [2, 12, 40] },
    ],
  },
  escaleras: {
    historia: {
      titulo: "El camino de Jacob",
      texto: "Huyó de noche con un bastón y volvió con una familia. Sube y baja con Jacob hasta la casa de Dios.",
      capitulos: [
        { titulo: "Una piedra por almohada", quien: "jacob", nivel: "facil", rivales: 1, metas: [["subidas", 2], ["pocas", 3]], ref: "Génesis 28:16", texto: "Huía de mi hermano y me agarró la noche en el campo. Soñé con una escalera que llegaba al cielo, y ángeles que subían y bajaban. Dios estaba en ese lugar, y yo no lo sabía." },
        { titulo: "El pozo de Harán", quien: "raquel", nivel: "facil", rivales: 1, metas: [["subidas", 3], ["rapido", 35]], ref: "Génesis 29:20", texto: "Llegué con las ovejas, y un desconocido movió él solo la piedra del pozo. Era mi primo Jacob. Trabajó siete años por mí, y le parecieron pocos días. Así también se sube: escalón por escalón." },
        { titulo: "No te dejaré", quien: "israel", nivel: "normal", rivales: 2, metas: [["caidas", 2], ["pocas", 2]], ref: "Génesis 32:26", texto: "Luché toda la noche con un varón y no lo solté hasta que me bendijo. Salí cojeando y con un nombre nuevo: Israel. Si te toca bajar, no te sueltes." },
        { titulo: "El abrazo de Esaú", quien: "esau", nivel: "normal", rivales: 2, metas: [["subidas", 3], ["rapido", 28]], ref: "Génesis 33:4", texto: "Fui a su encuentro con cuatrocientos hombres, y él creyó que venía a vengarme. Corrí, lo abracé y lloramos los dos. Perdonar es la escalera más alta." },
        { titulo: "Otra vez en Bet-el", quien: "israel", nivel: "dificil", rivales: 3, metas: [["pocas", 1], ["rapido", 24]], ref: "Génesis 35:3", texto: "Volví al lugar de la piedra, ya mayor y con toda mi familia. Dios me había cuidado en cada paso, como me dijo aquella noche. ¡Un tramo más y llegas!" },
      ],
    },
    rangos: ["Primer peldaño", "Buen paso", "Escalón firme", "Cerca de las nubes", "Puerta del cielo"],
    hechos: {
      subidas: { t: "Sube {0} escaleras", uno: "Sube una escalera" },
      caidas: { t: "Levántate de {0} caídas", uno: "Levántate de una caída" },
      pocas: { t: "Gana con {0} caídas o menos", uno: "Gana con una caída o ninguna", tipo: "menor" },
      rapido: { t: "Llega en {0} tiradas o menos", tipo: "menor" },
    },
    misiones: [["partidas", 1], ["subidas", 3], ["caidas", 1], ["subidas", 6], ["caidas", 4], ["partidas", 3], ["ganadas", 1], ["ganadas", 2], ["enLinea", 1]],
    logros: [
      { id: "subidas", nombre: "Sube que sube", metas: [5, 60, 200] },
      { id: "caidas", nombre: "Siete veces cae el justo", metas: [7, 49, 150] },
      { id: "pocas", nombre: "Pie seguro", metas: [2, 1, 0] },
      { id: "rapido", nombre: "Alas de águila", metas: [30, 22, 16] },
      { id: "ganadas", nombre: "Casa de Dios", metas: [2, 12, 40] },
    ],
  },
  "damas-chinas": {
    historia: {
      titulo: "Sal de tu tierra",
      texto: "Abraham y Sara salieron sin mapa hacia una tierra que no conocían. Lleva a todos los tuyos al otro lado.",
      capitulos: [
        { titulo: "Sin saber a dónde", quien: "abraham", nivel: "facil", rivales: 1, metas: [["saltos", 10], ["cadena", 2]], ref: "Hebreos 11:8", texto: "Dios me dijo: vete de tu tierra. No me dio un mapa, me dio una promesa. Recogimos las tiendas y salimos. Mueve la primera canica: las demás la van a seguir." },
        { titulo: "Escoge tú primero", quien: "abraham", nivel: "facil", rivales: 1, metas: [["cadena", 3], ["rapido", 70]], ref: "Génesis 13:8", texto: "Los pastores de Lot peleaban con los míos. Le dije: si tú vas a la izquierda, yo iré a la derecha. Ceder también es avanzar. Usa las canicas de otros para saltar más lejos." },
        { titulo: "La risa tras la puerta", quien: "sara", nivel: "normal", rivales: 1, metas: [["saltos", 20], ["cadena", 4]], ref: "Génesis 18:14", texto: "Nos visitaron y dijeron que yo tendría un hijo. A mis años, me reí detrás de la puerta. Pero para Dios no hay nada difícil. Salta más lejos de lo que crees posible." },
        { titulo: "Isaac quiere decir risa", quien: "sara", nivel: "normal", rivales: 2, metas: [["cadena", 5], ["rapido", 62]], ref: "Génesis 21:6", texto: "Mi hijo nació cuando Dios dijo, ni un día después. Le pusimos Isaac, que quiere decir risa. Junta bien a tus canicas, y verás cómo se abren los caminos." },
        { titulo: "Pozos y paciencia", quien: "isaac", nivel: "normal", rivales: 2, metas: [["cadena", 6], ["rapido", 58]], ref: "Génesis 26:22", texto: "Abrí un pozo y me lo pelearon; abrí otro, y también. Por el tercero nadie peleó. Si te cierran un camino, busca el siguiente: hay lugar para todos." },
      ],
    },
    rangos: ["Una tienda", "Pequeña caravana", "Caravana", "Gran caravana", "Pueblo numeroso"],
    hechos: { saltos: { t: "Da {0} saltos" }, cadena: { t: "Da {0} saltos en una jugada", tipo: "mayor" }, rapido: RAPIDO },
    misiones: [["partidas", 1], ["saltos", 15], ["cadena", 2], ["saltos", 30], ["cadena", 4], ["partidas", 2], ["ganadas", 1], ["cadena", 5], ["normales", 1]],
    logros: [
      { id: "saltos", nombre: "Como las estrellas", metas: [20, 250, 900] },
      { id: "cadena", nombre: "Salto de caravana", metas: [3, 5, 7] },
      { id: "rapido", nombre: "Sin mirar atrás", metas: [70, 58, 48] },
      { id: "ganadas", nombre: "Tierra prometida", metas: [2, 12, 40] },
      { id: "dificiles", nombre: "Paso difícil", metas: [1, 5, 15] },
    ],
  },
  memoria: {
    historia: {
      titulo: "Para no olvidar",
      texto: "Dios sabe que olvidamos, y por eso dejó señales. Recuerda con quienes las vieron.",
      capitulos: [
        { titulo: "El arco en las nubes", quien: "noe", nivel: "facil", rivales: 1, metas: [["parejas", 7], ["hilo", 2]], ref: "Génesis 9:16", texto: "Cuando bajó el agua, Dios puso su arco en las nubes y dijo que se acordaría de su pacto. Cada vez que llueve y sale el sol, yo también me acuerdo." },
        { titulo: "Doce piedras del río", quien: "josue", nivel: "facil", rivales: 1, metas: [["hilo", 3], ["intentos", 20]], ref: "Josué 4:22", texto: "Sacamos doce piedras del fondo del Jordán y las llevamos con nosotros. Así, cuando los niños pregunten qué significan, tendremos algo que contarles. ¿Dónde viste esa carta?" },
        { titulo: "Dios se acordó", quien: "ana", nivel: "normal", rivales: 1, metas: [["parejas", 8], ["hilo", 3]], ref: "1 Samuel 1:20", texto: "Lloré años pidiendo un hijo, y hasta el sacerdote pensó que estaba ebria. Pero Dios se acordó de mí, y nació Samuel. Él nunca olvida lo que le pides." },
        { titulo: "El rollo quemado", quien: "baruc", nivel: "normal", rivales: 2, metas: [["parejas", 6], ["hilo", 2]], ref: "Isaías 40:8", texto: "Escribí todo lo que Jeremías me dictó, y el rey lo fue echando al fuego. Entonces tomamos otro rollo y lo escribimos todo de nuevo. Lo que Dios dijo no se pierde." },
        { titulo: "Para memoria de ella", quien: "maria-betania", nivel: "normal", rivales: 1, opciones: { tamano: "grande" }, metas: [["parejas", 10], ["hilo", 3]], ref: "Mateo 26:13", texto: "Derramé mi perfume y muchos se enojaron. Pero el Señor dijo que en todo el mundo se contaría lo que hice. Y ya ves: hoy te lo estoy contando a ti." },
      ],
    },
    rangos: ["Buena vista", "Buena memoria", "Escriba", "Cronista", "Memoria de Israel"],
    hechos: {
      parejas: { t: "Encuentra {0} parejas" },
      hilo: { t: "Encuentra {0} parejas seguidas", tipo: "mayor" },
      intentos: { t: "Gana en {0} intentos o menos", tipo: "menor" },
    },
    misiones: [["partidas", 1], ["parejas", 8], ["hilo", 2], ["parejas", 16], ["hilo", 3], ["partidas", 3], ["ganadas", 1], ["hilo", 4], ["normales", 1]],
    logros: [
      { id: "parejas", nombre: "Tal para cual", metas: [10, 120, 450] },
      { id: "hilo", nombre: "El hilo de la memoria", metas: [2, 4, 6] },
      { id: "intentos", nombre: "De un vistazo", metas: [18, 14, 11] },
      { id: "ganadas", nombre: "Nada se me olvida", metas: [2, 15, 50] },
      { id: "dificiles", nombre: "Archivo del reino", metas: [1, 5, 15] },
    ],
  },
  basta: {
    rangos: ["Primera letra", "Buena pluma", "Escriba veloz", "Maestro de palabras", "Diccionario vivo"],
    hechos: { palabras: { t: "Suma {0} puntos en tus hojas" }, bastas: { t: "Grita ¡Basta! {0} veces", uno: "Grita ¡Basta! una vez" } },
    misiones: [["partidas", 1], ["bastas", 1], ["palabras", 60], ["palabras", 120], ["bastas", 3], ["partidas", 2], ["ganadas", 1], ["palabras", 250], ["seguidas", 2]],
    logros: [
      { id: "palabras", nombre: "Pluma de escribiente", metas: [100, 1500, 6000] },
      { id: "bastas", nombre: "¡Basta!", metas: [2, 25, 100] },
      { id: "ganadas", nombre: "Última palabra", metas: [1, 10, 35] },
      { id: "partidas", nombre: "De la A a la Z", metas: [3, 25, 80] },
    ],
  },
  dibuja: {
    rangos: ["Primer trazo", "Buen pulso", "Ilustrador", "Pintor", "Gran artista"],
    hechos: { aplausos: { t: "Suma {0} puntos dibujando y adivinando" } },
    misiones: [["partidas", 1], ["aplausos", 50], ["partidas", 2], ["aplausos", 120], ["aplausos", 200], ["partidas", 3], ["ganadas", 1], ["aplausos", 300], ["seguidas", 2]],
    logros: [
      { id: "aplausos", nombre: "Obra maestra", metas: [100, 1500, 6000] },
      { id: "ganadas", nombre: "Ojo de pintor", metas: [1, 10, 35] },
      { id: "partidas", nombre: "Taller abierto", metas: [3, 25, 80] },
    ],
  },
  sabio: CAMINO_SABIO,
  ...CAMINOS_DE_PREGUNTAS,
  ...CAMINOS_DE_ACCION,
  ...CAMINOS_DE_MENTE,
};

/** Todas las citas de las historias y de los implementos de los sabios (para el archivo de versículos y su prueba). */
export const CITAS_DE_CAMINOS = [...new Set([...Object.values(CAMINOS).flatMap((c) => c.historia?.capitulos.map((k) => k.ref) ?? []), ...Object.values(IMPLEMENTOS).map((x) => x.ref), ...Object.values(CIERRES).flat()])];
