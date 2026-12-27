/**
 * El plano de Jerusalén en los días de Jesús. Las medidas salen de los sitios conocidos: las esquinas de la explanada del
 * templo, el palacio de Herodes, los estanques de Betesda y de Siloé y los valles. El trazo de los muros es el más aceptado
 * (el Gólgota queda fuera del segundo muro, como pide Juan 19:20).
 */
import type { Coordenada, PiezaVista } from "../../../shared/academia-atlas";
import type { MapaDef } from "./tipos";

const TEMPLO_SO: Coordenada = [35.2342, 31.7758], TEMPLO_SE: Coordenada = [35.2372, 31.7759], TEMPLO_NE: Coordenada = [35.2369, 31.7803], TEMPLO_NO: Coordenada = [35.2335, 31.7801];
const PUERTA_DEL_JARDIN: Coordenada = [35.2305, 31.7767];
/** Del palacio de Herodes hacia el sur, por el valle de Hinom y Siloé, hasta la esquina del templo. */
const MURO_OESTE_Y_SUR: Coordenada[] = [[35.2277, 31.7765], [35.2274, 31.7745], [35.2272, 31.7725], [35.2271, 31.7709], [35.2282, 31.77], [35.2305, 31.7696], [35.233, 31.7692], [35.235, 31.7694], [35.236, 31.77], [35.2364, 31.7718], [35.2368, 31.7738], TEMPLO_SE];
const SEGUNDO_MURO: Coordenada[] = [PUERTA_DEL_JARDIN, [35.2306, 31.7783], [35.2303, 31.7796], [35.2305, 31.7815], [35.2322, 31.7809], TEMPLO_NO];

const PIEZAS: PiezaVista[] = [
  { clase: "ciudad", linea: [...MURO_OESTE_Y_SUR, TEMPLO_NE, TEMPLO_NO, ...[...SEGUNDO_MURO].reverse()] },
  // las lomas: el monte de los Olivos (en tres alturas) y la ciudad alta
  { clase: "loma", linea: [[35.2408, 31.787], [35.2419, 31.7835], [35.2409, 31.78], [35.2407, 31.777], [35.24, 31.7738], [35.2402, 31.77], [35.2425, 31.7672], [35.2462, 31.7676], [35.249, 31.7705], [35.2502, 31.7745], [35.25, 31.779], [35.249, 31.7835], [35.247, 31.788]] },
  { clase: "loma", linea: [[35.2426, 31.785], [35.2431, 31.7815], [35.2423, 31.7785], [35.2423, 31.7755], [35.2426, 31.7722], [35.2447, 31.7706], [35.247, 31.7725], [35.2482, 31.776], [35.248, 31.7805], [35.2465, 31.7845]] },
  { clase: "loma", linea: [[35.2439, 31.7822], [35.2437, 31.7792], [35.2439, 31.7765], [35.245, 31.775], [35.2463, 31.777], [35.2466, 31.78], [35.2455, 31.7825]] },
  { clase: "loma", linea: [[35.2281, 31.7762], [35.2278, 31.7735], [35.228, 31.7711], [35.2298, 31.7702], [35.2315, 31.7713], [35.232, 31.774], [35.231, 31.7761], [35.2295, 31.7765]] },
  // los valles: Cedrón, Hinom y el que pasa por dentro de la ciudad
  { clase: "valle", linea: [[35.2378, 31.788], [35.2389, 31.7843], [35.2393, 31.781], [35.2391, 31.778], [35.2384, 31.7752], [35.2376, 31.7722], [35.237, 31.7697], [35.2374, 31.7668], [35.2392, 31.763]] },
  { clase: "valle", linea: [[35.2244, 31.7805], [35.2256, 31.7766], [35.226, 31.7736], [35.2262, 31.7709], [35.2275, 31.7691], [35.2304, 31.7684], [35.2333, 31.7683], [35.2356, 31.7687], [35.237, 31.7694]] },
  { clase: "valle", linea: [[35.2305, 31.7815], [35.2318, 31.7795], [35.2328, 31.7772], [35.2335, 31.775], [35.2344, 31.7726], [35.2351, 31.7708]] },
  { clase: "arroyo", linea: [[35.2378, 31.788], [35.2389, 31.7843], [35.2393, 31.781], [35.2391, 31.778], [35.2384, 31.7752], [35.2376, 31.7722], [35.237, 31.7697], [35.2374, 31.7668], [35.2392, 31.763]] },
  // los caminos: a Betania y Jericó, a Samaria, a Jope y a Belén
  { clase: "camino", linea: [[35.2371, 31.7797], [35.2392, 31.779], [35.2415, 31.7787], [35.244, 31.7779], [35.247, 31.777], [35.2505, 31.7763], [35.255, 31.7738]] },
  { clase: "camino", linea: [[35.2305, 31.7816], [35.2302, 31.784], [35.23, 31.789]] },
  { clase: "camino", linea: [[35.2277, 31.7767], [35.2252, 31.7779], [35.2205, 31.779]] },
  { clase: "camino", linea: [[35.2277, 31.7767], [35.2258, 31.7757], [35.2248, 31.773], [35.2244, 31.7695], [35.2232, 31.764]] },
  { clase: "huerto", linea: [[35.2392, 31.7799], [35.24, 31.7801], [35.2405, 31.7796], [35.2403, 31.7788], [35.2395, 31.7787], [35.2391, 31.7792]] },
  { clase: "huerto", linea: [[35.229, 31.7789], [35.2297, 31.7791], [35.2301, 31.7786], [35.2298, 31.7779], [35.2291, 31.778]] },
  { clase: "muro", linea: [[35.234, 31.7768], PUERTA_DEL_JARDIN, ...MURO_OESTE_Y_SUR] },
  { clase: "muro", linea: SEGUNDO_MURO },
  // el templo: su explanada, el atrio de Israel y el santuario
  { clase: "explanada", linea: [TEMPLO_SO, TEMPLO_SE, TEMPLO_NE, TEMPLO_NO] },
  { clase: "explanada", linea: [[35.2347, 31.7773], [35.2366, 31.7774], [35.2366, 31.7787], [35.2346, 31.7786]] },
  { clase: "edificio", linea: [[35.235, 31.7778], [35.2357, 31.7778], [35.2357, 31.7782], [35.235, 31.7782]] },
  { clase: "explanada", linea: [[35.2335, 31.7801], [35.2344, 31.7802], [35.2344, 31.7807], [35.2335, 31.7806]] },
  { clase: "explanada", linea: [[35.2277, 31.7763], [35.2283, 31.7763], [35.2281, 31.774], [35.2274, 31.774]] },
  // los estanques: los dos de Betesda y el de Siloé
  { clase: "agua", linea: [[35.2355, 31.7816], [35.2361, 31.7816], [35.2361, 31.7812], [35.2355, 31.7812]] },
  { clase: "agua", linea: [[35.2354, 31.7811], [35.2361, 31.7811], [35.2361, 31.7806], [35.2354, 31.7806]] },
  { clase: "agua", linea: [[35.2347, 31.7709], [35.2354, 31.7709], [35.2355, 31.7703], [35.2349, 31.7703]] },
];

export const JERUSALEN: MapaDef = {
  id: "jerusalen-de-jesus",
  titulo: "Jerusalén en los días de Jesús",
  alt: "Plano de Jerusalén en el siglo primero: el templo, los muros, los valles, los estanques y el monte de los Olivos.",
  proporcion: 0.85,
  plano: { piezas: PIEZAS },
  rotulos: [
    { texto: "Torrente\nde Cedrón", en: [35.24, 31.7709], clase: "mar" },
    { texto: "Valle de Hinom", en: [35.2305, 31.7683], clase: "mar" },
    { texto: "Ciudad alta", en: [35.2297, 31.7742], clase: "region" },
    { texto: "Ciudad\nde David", en: [35.2357, 31.7733], clase: "region", desde: 16000 },
    { texto: "A Betania", en: [35.2478, 31.7761], clase: "pueblo" },
    { texto: "A Samaria", en: [35.2302, 31.7828], clase: "pueblo" },
    { texto: "A Belén", en: [35.2243, 31.7695], clase: "pueblo" },
  ],
  capas: [
    {
      id: "semana",
      nombre: "La última semana",
      aviso: "Los sitios son los tradicionales, y el trazo de los muros es aproximado. Algunos ponen el pretorio en la fortaleza Antonia, junto al templo.",
      resumen: "De la entrada en Jerusalén a la tumba vacía, todo sucede en muy poco espacio: se puede caminar de un lugar a otro en unos minutos.",
      vista: [35.2236, 31.7678, 35.2492, 31.7832],
      paradas: [
        {
          titulo: "La entrada",
          texto: "Jesús baja del monte de los Olivos montado en un pollino. La multitud tiende sus mantos en el camino y lo recibe como rey.",
          refs: ["Lucas 19:35-38", "Juan 12:12-15"],
          lugares: ["monte-olivos"],
          vista: [35.233, 31.7728, 35.2495, 31.7826],
        },
        {
          titulo: "El templo",
          texto: "Echa fuera a los que vendían y compraban, y enseña aquí cada día. Los principales sacerdotes buscan cómo matarlo.",
          refs: ["Lucas 19:45-47"],
          lugares: ["templo"],
          tramos: [{ por: ["monte-olivos", [35.2428, 31.7783], [35.2412, 31.7788], [35.2392, 31.7788], [35.2371, 31.7783], "templo"], aprox: true }],
          vista: [35.2322, 31.7735, 35.246, 31.7822],
        },
        {
          titulo: "El aposento alto",
          texto: "Come la pascua con sus discípulos, les lava los pies y les da el pan y la copa del nuevo pacto.",
          refs: ["Lucas 22:12-13", "Lucas 22:19-20", "Juan 13:4-5"],
          lugares: ["aposento-alto"],
          vista: [35.2255, 31.7682, 35.2385, 31.7768],
        },
        {
          titulo: "Getsemaní",
          texto: "Ya de noche cruza el torrente de Cedrón y ora en un huerto. Allí llega Judas con mucha gente, y lo prenden.",
          refs: ["Juan 18:1", "Mateo 26:36-39", "Mateo 26:47-50"],
          lugares: ["getsemani"],
          tramos: [{ por: ["aposento-alto", [35.2305, 31.7709], [35.2322, 31.7705], [35.2342, 31.7698], [35.2368, 31.7704], [35.2378, 31.773], [35.2386, 31.7761], "getsemani"], aprox: true }],
          vista: [35.2262, 31.7683, 35.2438, 31.7808],
        },
        {
          titulo: "La casa de Caifás",
          texto: "Los escribas y los ancianos lo condenan. En el patio, Pedro lo niega tres veces, y cuando canta el gallo sale y llora amargamente.",
          refs: ["Mateo 26:57", "Mateo 26:65-66", "Mateo 26:74-75"],
          lugares: ["caifas"],
          tramos: [{ por: ["getsemani", [35.2386, 31.7761], [35.2378, 31.773], [35.2368, 31.7704], [35.2342, 31.7698], "caifas"], aprox: true }],
          vista: [35.2262, 31.7683, 35.2438, 31.7808],
        },
        {
          titulo: "El pretorio",
          texto: "Pilato, el gobernador romano, no halla en él ningún delito. Aun así, lo entrega para que lo crucifiquen.",
          refs: ["Juan 18:28", "Juan 18:38", "Juan 19:16"],
          lugares: ["pretorio"],
          tramos: [{ por: ["caifas", [35.2314, 31.7728], [35.2298, 31.7745], "pretorio"], aprox: true }],
          vista: [35.2258, 31.7696, 35.2368, 31.7792],
        },
        {
          titulo: "El Gólgota",
          texto: "Lo crucifican fuera de los muros, cerca de la ciudad. Cuando muere, el velo del templo se rasga de arriba abajo.",
          refs: ["Juan 19:17-20", "Marcos 15:37-38", "Hebreos 13:12"],
          lugares: ["golgota"],
          tramos: [{ por: ["pretorio", [35.2287, 31.777], "golgota"], aprox: true }],
          vista: [35.2262, 31.7743, 35.2372, 31.7816],
        },
        {
          titulo: "El sepulcro",
          texto: "En un huerto del mismo lugar lo ponen en un sepulcro nuevo. Al tercer día está vacío: ¡Jesús ha resucitado!",
          refs: ["Juan 19:41-42", "Mateo 28:5-6", "1 Corintios 15:4"],
          lugares: ["golgota"],
          vista: [35.2266, 31.7761, 35.2336, 31.7807],
        },
        {
          titulo: "Otra vez el monte de los Olivos",
          texto: "Cuarenta días después, los discípulos lo ven subir al cielo, y oyen la promesa: volverá de la misma manera.",
          refs: ["Hechos 1:3", "Hechos 1:9-12"],
          lugares: ["monte-olivos"],
          vista: [35.233, 31.7728, 35.2495, 31.7826],
        },
      ],
    },
    {
      id: "hallazgos",
      nombre: "Los hallazgos",
      resumen: "Los evangelios nombran lugares que se pueden buscar. Aquí está dónde se halló cada cosa en Jerusalén, y qué tan seguros estamos.",
      vista: [35.2236, 31.7678, 35.2492, 31.7832],
      ruta: false,
      paradas: [
        {
          titulo: "El estanque de Betesda",
          texto: "Junto a la iglesia de Santa Ana se excavaron dos estanques separados por un dique. En Betesda, Jesús sanó a uno que llevaba treinta y ocho años enfermo.",
          refs: ["Juan 5:2", "Juan 5:5-9"],
          lugares: ["betesda"],
          vista: [35.2316, 31.7772, 35.2404, 31.7832],
        },
        {
          titulo: "El estanque de Siloé",
          texto: "En 2004 aparecieron las gradas de un gran estanque del tiempo de Jesús. Muchos creen que es el Siloé donde se lavó el ciego, aunque algunos lo discuten.",
          refs: ["Juan 9:7"],
          lugares: ["siloe"],
          vista: [35.2306, 31.7682, 35.2396, 31.7744],
        },
        {
          titulo: "El letrero del templo",
          texto: "En 1871 se halló una piedra que prohibía a los gentiles, en griego, pasar de cierto muro del templo. A Pablo lo acusaron de meter allí a un griego.",
          refs: ["Hechos 21:28-29", "Efesios 2:14"],
          lugares: ["templo"],
          vista: [35.231, 31.7748, 35.2398, 31.7812],
        },
        {
          titulo: "La sinagoga de Teódoto",
          texto: "Una piedra hallada en 1913 cuenta quién la edificó. Quizá sea la sinagoga de los libertos que nombra Hechos, pero no se sabe.",
          refs: ["Hechos 6:9"],
          lugares: ["teodoto"],
          vista: [35.2306, 31.7702, 35.2396, 31.7768],
        },
        {
          titulo: "El osario de Caifás",
          texto: "En 1990 se halló, al sur de la ciudad, una caja de piedra para huesos con el nombre de José, hijo de Caifás. Es probable que sea el sumo sacerdote, pero no es seguro.",
          refs: ["Mateo 26:57"],
          lugares: ["osario-caifas"],
          vista: [35.2215, 31.7535, 35.2495, 31.7815],
        },
      ],
    },
  ],
  aviso: "El trazo de los muros es aproximado. El borde cortado marca el lugar que no se conoce con seguridad.",
};
