/**
 * El tablero y las tarjetas de «Jubileo» (pedido de Luis, 31-dic-2026): una vuelta a Jerusalén por cuatro tiempos de su historia.
 * Todo es propio: los lugares, los precios, las rentas, el orden de las casillas y las tarjetas. Los textos cuentan con palabras
 * nuestras lo que dice cada pasaje (no son citas) y llevan su referencia, para leerlo.
 *
 * Los lugares donde pasó lo más santo (el templo, Getsemaní, el sepulcro) no se venden: el templo está en el centro del tablero.
 */

/** Los ocho grupos de tierras, de tres en tres: dos por cada lado del tablero. */
export type Grupo = { id: string; nombre: string; color: string; /** Lo que cuesta levantar cada casa. */ casa: number };
export const GRUPOS: Grupo[] = [
  { id: "david", nombre: "La compra de David", color: "#a5693c", casa: 50 },
  { id: "salomon", nombre: "La casa del rey", color: "#4fa9c9", casa: 50 },
  { id: "torres", nombre: "Los muros", color: "#b0518f", casa: 90 },
  { id: "puertas", nombre: "Las puertas", color: "#e0862f", casa: 90 },
  { id: "betania", nombre: "El monte de los Olivos", color: "#c43f3a", casa: 130 },
  { id: "camino", nombre: "Por el camino", color: "#dcb52c", casa: 130 },
  { id: "portico", nombre: "Los primeros hermanos", color: "#3f9a5a", casa: 170 },
  { id: "abierta", nombre: "La casa abierta", color: "#3d58b8", casa: 170 },
];

export type Tierra = { t: "tierra"; id: string; nombre: string; corto: string; g: number; precio: number; /** Sin casas, con 1, 2, 3 y 4, y con palacio. */ renta: number[]; ref: string; cuento: string };
export type Camino = { t: "camino"; id: string; nombre: string; corto: string; precio: number; ref: string; cuento: string };
export type Estanque = { t: "estanque"; id: string; nombre: string; corto: string; precio: number; ref: string; cuento: string };
export type Mazo = "providencia" | "ofrendas";
export type Casilla =
  | Tierra
  | Camino
  | Estanque
  | { t: "carta"; m: Mazo }
  | { t: "tributo"; q: number }
  | { t: "salida" | "carcel" | "rincon" | "alguacil" };

const tierra = (g: number, id: string, nombre: string, corto: string, precio: number, renta: number[], ref: string, cuento: string): Tierra => ({ t: "tierra", id, nombre, corto, g, precio, renta, ref, cuento });
const camino = (id: string, nombre: string, corto: string, ref: string, cuento: string): Camino => ({ t: "camino", id, nombre, corto, precio: 150, ref, cuento });
const estanque = (id: string, nombre: string, corto: string, ref: string, cuento: string): Estanque => ({ t: "estanque", id, nombre, corto, precio: 140, ref, cuento });

export const CASILLAS: Casilla[] = [
  { t: "salida" },
  // ---------------------------------------------------------------- el primer lado: David y Salomón
  tierra(0, "arauna", "La era de Arauna", "Era de Arauna", 50, [4, 20, 60, 160, 260, 380], "2 Samuel 24:24", "David no quiso darle a Dios lo que no le costara nada. Compró la era y los bueyes por cincuenta siclos de plata."),
  tierra(0, "obed", "La casa de Obed-edom", "Obed-edom", 50, [4, 20, 60, 160, 260, 380], "2 Samuel 6:11", "El arca estuvo aquí tres meses, y Jehová bendijo a Obed-edom y a toda su casa."),
  { t: "carta", m: "ofrendas" },
  tierra(0, "sion", "La fortaleza de Sion", "Sion", 60, [6, 28, 80, 210, 320, 460], "2 Samuel 5:7", "Los jebuseos decían que David no entraría. La tomó, y la llamó la ciudad de David."),
  camino("jope", "El camino de Jope", "Camino de Jope", "2 Crónicas 2:16", "Por aquí subieron a Jerusalén los cedros del Líbano que llegaban en balsas por el mar."),
  tierra(1, "juicio", "El pórtico del juicio", "Pórtico del juicio", 90, [8, 38, 105, 280, 410, 570], "1 Reyes 7:7", "Salomón puso aquí el trono para juzgar, y lo cubrió de cedro del suelo al techo."),
  { t: "carta", m: "providencia" },
  tierra(1, "bosque", "La casa del bosque del Líbano", "Bosque del Líbano", 90, [8, 38, 105, 280, 410, 570], "1 Reyes 7:2", "Tenía tantas columnas de cedro que parecía un bosque. Salomón guardó aquí escudos de oro."),
  tierra(1, "cedro", "La casa de cedro", "Casa de cedro", 110, [10, 48, 130, 330, 470, 640], "2 Samuel 5:11", "Hiram, rey de Tiro, le mandó a David madera de cedro y carpinteros para edificarle casa."),
  { t: "carcel" },
  // ---------------------------------------------------------------- el segundo lado: Nehemías levanta los muros
  tierra(2, "ancho", "El muro ancho", "Muro ancho", 130, [12, 58, 165, 430, 610, 780], "Nehemías 3:8", "Un platero y el hijo de un perfumero lo repararon hombro con hombro."),
  tierra(2, "hornos", "La torre de los Hornos", "Torre de los Hornos", 130, [12, 58, 165, 430, 610, 780], "Nehemías 3:11", "Malquías y Hasub restauraron este tramo del muro, y también la torre."),
  { t: "carta", m: "providencia" },
  tierra(2, "hananeel", "La torre de Hananeel", "Torre de Hananeel", 150, [14, 68, 190, 480, 670, 850], "Nehemías 3:1", "Hasta aquí edificaron el sumo sacerdote Eliasib y los demás sacerdotes."),
  camino("babilonia", "El camino de Babilonia", "Camino de Babilonia", "Esdras 7:9", "Esdras y los que volvían del cautiverio caminaron cuatro meses para llegar a Jerusalén."),
  tierra(3, "pescado", "La puerta del Pescado", "Puerta del Pescado", 170, [16, 78, 215, 530, 720, 910], "Nehemías 3:3", "Los hijos de Senaa la enmaderaron y le pusieron sus puertas, sus cerraduras y sus cerrojos."),
  estanque("siloe", "El estanque de Siloé", "Estanque de Siloé", "Juan 9:7", "Jesús mandó a un ciego a lavarse aquí. Fue, se lavó y volvió viendo."),
  tierra(3, "vieja", "La puerta Vieja", "Puerta Vieja", 170, [16, 78, 215, 530, 720, 910], "Nehemías 3:6", "Joiada y Mesulam la levantaron otra vez, con sus vigas y sus cerrojos."),
  tierra(3, "aguas", "La puerta de las Aguas", "Puerta de las Aguas", 190, [18, 88, 240, 570, 770, 970], "Nehemías 8:1", "En la plaza de esta puerta se juntó todo el pueblo, y Esdras les leyó la ley desde el alba."),
  { t: "rincon" },
  // ---------------------------------------------------------------- el tercer lado: en los días de Jesús
  tierra(4, "betfage", "La aldea de Betfagé", "Betfagé", 210, [20, 98, 270, 650, 840, 1020], "Mateo 21:1", "Aquí dos discípulos hallaron la asna y el pollino, y el dueño los dejó ir."),
  tierra(4, "simon", "La casa de Simón el leproso", "Casa de Simón", 210, [20, 98, 270, 650, 840, 1020], "Mateo 26:6", "Una mujer trajo un perfume de gran precio y lo derramó sobre la cabeza de Jesús."),
  { t: "carta", m: "ofrendas" },
  tierra(4, "marta", "La casa de Marta", "Casa de Marta", 230, [22, 108, 295, 690, 880, 1070], "Lucas 10:38", "Marta recibió a Jesús en su casa. María se sentó a oírle, y escogió la buena parte."),
  camino("jerico", "El camino de Jericó", "Camino de Jericó", "Lucas 10:30", "Un hombre bajaba por aquí y cayó en manos de ladrones. Solo un samaritano se detuvo."),
  tierra(5, "meson", "El mesón del samaritano", "El mesón", 250, [24, 118, 330, 770, 940, 1120], "Lucas 10:34", "El samaritano trajo aquí al herido, cuidó de él y pagó la cuenta."),
  estanque("betesda", "El estanque de Betesda", "Betesda", "Juan 5:2", "Un hombre llevaba treinta y ocho años enfermo junto al agua. Jesús lo levantó."),
  tierra(5, "zaqueo", "La casa de Zaqueo", "Casa de Zaqueo", 250, [24, 118, 330, 770, 940, 1120], "Lucas 19:5", "Zaqueo bajó del árbol a prisa y recibió a Jesús. Ese día llegó la salvación a su casa."),
  tierra(5, "emaus", "La casa de Emaús", "Casa de Emaús", 270, [26, 128, 355, 810, 990, 1180], "Lucas 24:29", "Dos caminantes invitaron a un desconocido a cenar. Cuando partió el pan, supieron que era el Señor."),
  { t: "alguacil" },
  // ---------------------------------------------------------------- el cuarto lado: los primeros hermanos
  tierra(6, "mnason", "La casa de Mnasón", "Casa de Mnasón", 290, [28, 138, 390, 870, 1070, 1250], "Hechos 21:16", "Un discípulo antiguo, de Chipre, que hospedó a Pablo cuando subió a Jerusalén."),
  tierra(6, "salomon", "El pórtico de Salomón", "Pórtico de Salomón", 290, [28, 138, 390, 870, 1070, 1250], "Hechos 5:12", "Aquí se reunían los creyentes, todos unánimes."),
  { t: "carta", m: "providencia" },
  tierra(6, "hermosa", "La puerta la Hermosa", "La Hermosa", 310, [31, 152, 425, 930, 1130, 1320], "Hechos 3:2", "Un cojo pedía limosna aquí. Pedro no tenía plata ni oro, y le dio algo mejor."),
  camino("gaza", "El camino de Gaza", "Camino de Gaza", "Hechos 8:26", "En este camino desierto, Felipe subió al carro de un etíope y le habló de Jesús."),
  tierra(7, "bernabe", "La heredad de Bernabé", "Heredad de Bernabé", 330, [36, 172, 485, 1070, 1280, 1500], "Hechos 4:37", "Bernabé la vendió, y puso todo el dinero a los pies de los apóstoles."),
  { t: "tributo", q: 100 },
  tierra(7, "maria", "La casa de María, la madre de Marcos", "Casa de María", 340, [38, 182, 505, 1110, 1330, 1560], "Hechos 12:12", "Muchos estaban aquí orando de noche cuando Pedro, libre de la cárcel, tocó a la puerta."),
  tierra(7, "alto", "El aposento alto", "Aposento alto", 370, [46, 210, 590, 1290, 1550, 1820], "Hechos 1:13", "Los discípulos subieron aquí, y perseveraban unánimes en oración."),
];

export const VUELTA = CASILLAS.length;
export const CARCEL = CASILLAS.findIndex((c) => c.t === "carcel");
export const donde = (id: string) => CASILLAS.findIndex((c) => "id" in c && c.id === id);
/** Las casillas de cada grupo, y las que se compran aparte. */
export const DE_GRUPO: number[][] = GRUPOS.map((_, g) => CASILLAS.flatMap((c, i) => (c.t === "tierra" && c.g === g ? [i] : [])));
export const CAMINOS_J = CASILLAS.flatMap((c, i) => (c.t === "camino" ? [i] : []));
export const ESTANQUES = CASILLAS.flatMap((c, i) => (c.t === "estanque" ? [i] : []));
export const SE_COMPRAN = CASILLAS.flatMap((c, i) => ("precio" in c ? [i] : []));
/** La renta de los caminos, según cuántos tenga su dueño, y lo que se multiplica por los dados en los estanques. */
export const RENTA_CAMINO = [0, 25, 60, 120, 220];
export const RENTA_ESTANQUE = [0, 5, 12];

/** Lo que hace una tarjeta. */
export type Efecto =
  | { t: "cobra" | "paga" | "deCada" | "aCada" | "pobre" | "rico" | "porTierra" | "alPobre"; q: number }
  | { t: "obras"; casa: number; palacio: number }
  | { t: "va"; a: string }
  | { t: "pasos"; n: number }
  | { t: "salida" | "camino" | "decima" | "libre" | "carcel" | "casa" | "rescate" | "otraVez" | "lampara" };
export type Tarjeta = { id: string; titulo: string; texto: string; ref: string; e: Efecto };
const T = (id: string, titulo: string, texto: string, ref: string, e: Efecto): Tarjeta => ({ id, titulo, texto, ref, e });

export const MAZOS: Record<Mazo, { nombre: string; cartas: Tarjeta[] }> = {
  providencia: {
    nombre: "Providencia",
    cartas: [
      T("cadenas", "Las cadenas de Pedro", "Un ángel lo despertó y las cadenas se le cayeron de las manos. Guarda esta tarjeta: te saca de la cárcel.", "Hechos 12:7", { t: "libre" }),
      T("felipe", "Felipe corre al carro", "Ve al camino más cercano. Si ya tiene dueño, le pagas el doble.", "Hechos 8:30", { t: "camino" }),
      T("jonas", "Jonás toma otro barco", "Dios lo mandó a Nínive y él se fue a Tarsis. Retrocede tres casillas.", "Jonás 1:3", { t: "pasos", n: -3 }),
      T("siloe", "Ve, lávate", "Camina hasta el estanque de Siloé. Si pasas por la puerta de las Ovejas, cobra tu jornal.", "Juan 9:7", { t: "va", a: "siloe" }),
      T("prisa", "Zaqueo, date prisa", "Baja del árbol: hoy hay visita en casa. Ve a la casa de Zaqueo.", "Lucas 19:5", { t: "va", a: "zaqueo" }),
      T("prodigo", "De vuelta a casa", "El hijo menor volvió, y su padre corrió a abrazarlo. Ve a la puerta de las Ovejas y cobra tu jornal.", "Lucas 15:20", { t: "salida" }),
      T("cuervos", "Los cuervos de Elías", "Te trajeron pan y carne por la mañana, y pan y carne por la tarde. Recibe 50.", "1 Reyes 17:6", { t: "cobra", q: 50 }),
      T("pez", "Una moneda en el pez", "Pedro echó el anzuelo, y el pez traía la moneda del tributo. Recibe 80.", "Mateo 17:27", { t: "cobra", q: 80 }),
      T("ladrones", "Cayó entre ladrones", "Te asaltaron bajando a Jericó. Pierdes 60.", "Lucas 10:30", { t: "paga", q: 60 }),
      T("gastos", "No calculó los gastos", "Empezó la torre y no la pudo acabar. Paga 25 por cada casa y 100 por cada palacio.", "Lucas 14:28", { t: "obras", casa: 25, palacio: 100 }),
      T("roca", "La casa sobre la roca", "Vino la lluvia, soplaron vientos y no cayó. Levanta una casa gratis; si no puedes, recibe 60.", "Mateo 7:25", { t: "casa" }),
      T("jose", "José, preso sin culpa", "No hizo nada malo, y lo echaron en la cárcel. Ve a la cárcel sin pasar por la puerta.", "Génesis 39:20", { t: "carcel" }),
      T("carrera", "Corre la carrera", "¡No te detengas! Tira los dados otra vez.", "Hebreos 12:1", { t: "otraVez" }),
      T("bocina", "Suena la bocina", "El jubileo está más cerca. Se enciende una lámpara.", "Levítico 25:9", { t: "lampara" }),
      T("rebeca", "Agua para los camellos", "Rebeca corrió al pozo hasta que bebieron todos. Avanza cinco casillas.", "Génesis 24:20", { t: "pasos", n: 5 }),
      T("saba", "La reina de Sabá", "Llegó con camellos cargados de especias y de oro. Recibe 120.", "1 Reyes 10:10", { t: "cobra", q: 120 }),
      T("naufragio", "El barco encalló", "Se perdió la carga, pero todos llegaron a tierra. Paga 70.", "Hechos 27:41", { t: "paga", q: 70 }),
      T("red", "La red se rompía", "Pescaron toda la noche sin nada, y a su palabra echaron la red. Recibe 100.", "Lucas 5:6", { t: "cobra", q: 100 }),
    ],
  },
  ofrendas: {
    nombre: "El arca de las ofrendas",
    cartas: [
      T("blancas", "Dos blancas", "La viuda echó todo lo que tenía. Da 10 con alegría.", "Marcos 12:42", { t: "paga", q: 10 }),
      T("aceite", "El aceite de la viuda", "Vendió el aceite y pagó lo que debía. Recupera gratis una tierra empeñada; si no tienes, recibe 50.", "2 Reyes 4:7", { t: "rescate" }),
      T("zaqueo", "Zaqueo reparte", "Quien tiene más dinero le da 25 a cada uno de los demás.", "Lucas 19:8", { t: "rico", q: 25 }),
      T("pobre", "Al que menos tiene", "No siegues hasta el último rincón: déjalo para el pobre. Quien tiene menos dinero recibe 100.", "Levítico 23:22", { t: "pobre", q: 100 }),
      T("rut", "Rut vuelve con la cebada", "Espigó en el campo hasta la noche, y llenó su manto. Recibe 60.", "Rut 2:17", { t: "cobra", q: 60 }),
      T("moneda", "La moneda perdida", "Encendió la lámpara, barrió y la encontró. Todos celebran contigo y te dan 20 cada uno.", "Lucas 15:9", { t: "deCada", q: 20 }),
      T("pide", "Al que te pida, dale", "Dale 15 a cada jugador, y no te arrepientas.", "Mateo 5:42", { t: "aCada", q: 15 }),
      T("animo", "Manos a la obra", "El pueblo tuvo ánimo para trabajar en el muro. Paga 20 por cada casa y 80 por cada palacio.", "Nehemías 4:6", { t: "obras", casa: 20, palacio: 80 }),
      T("vina", "A la última hora", "Llegaste tarde a la viña y te pagaron el día completo. Recibe 100.", "Mateo 20:9", { t: "cobra", q: 100 }),
      T("talentos", "Buen siervo y fiel", "Trabajaste con lo que te dieron, y ganaste el doble. Recibe 80.", "Mateo 25:21", { t: "cobra", q: 80 }),
      T("decima", "El voto de Jacob", "Prometió dar la décima parte de todo. Da la décima parte de tu dinero.", "Génesis 28:22", { t: "decima" }),
      T("jeremias", "Jeremías compra un campo", "Lo compró estando preso, porque creyó que el pueblo volvería. Paga 17, lo mismo que pagó él.", "Jeremías 32:9", { t: "paga", q: 17 }),
      T("puertas", "Las puertas se abrieron", "De noche, un ángel sacó a los apóstoles. Guarda esta tarjeta: te saca de la cárcel.", "Hechos 5:19", { t: "libre" }),
      T("bernabe", "Lo que hizo Bernabé", "Nadie tenía necesidad entre ellos, porque compartían. Dale 50 a quien tenga menos dinero.", "Hechos 4:34", { t: "alPobre", q: 50 }),
      T("graneros", "Los graneros de José", "Guardó trigo como arena del mar. Recibe 15 por cada tierra que tengas.", "Génesis 41:49", { t: "porTierra", q: 15 }),
      T("harina", "La harina no se acabó", "La viuda de Sarepta compartió su último pan, y no le faltó. Recibe 40.", "1 Reyes 17:16", { t: "cobra", q: 40 }),
      T("marta", "Marta te espera", "Hay mesa puesta y buena compañía. Ve a la casa de Marta.", "Lucas 10:38", { t: "va", a: "marta" }),
      T("remiendo", "Bolsa rota", "Trabajaste mucho y recogiste poco. Paga 50.", "Hageo 1:6", { t: "paga", q: 50 }),
    ],
  },
};
