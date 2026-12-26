/**
 * El tabernáculo por dentro, con las medidas de Éxodo 25 al 30. Se mide en codos: un codo es una milésima de grado, y el
 * punto de partida es la esquina del suroeste del atrio (el oriente queda a la derecha, como en los mapas).
 */
import type { Coordenada, PiezaVista } from "../../../shared/academia-atlas";
import type { LugarDef, MapaDef } from "./tipos";

const c = (x: number, y: number): Coordenada => [x / 1000, y / 1000];
const caja = (x: number, y: number, ancho: number, alto: number): Coordenada[] => [c(x, y), c(x + ancho, y), c(x + ancho, y + alto), c(x, y + alto)];
const centrada = (x: number, y: number, ancho: number, alto: number) => caja(x - ancho / 2, y - alto / 2, ancho, alto);
const redonda = (x: number, y: number, r: number): Coordenada[] => Array.from({ length: 20 }, (_, i) => c(x + r * Math.cos((i * Math.PI) / 10), y + r * Math.sin((i * Math.PI) / 10)));

export const MUEBLES = {
  "tab-puerta": { nombre: "Puerta del atrio", en: c(100, 25), clase: "mueble", medio: c(0.2, 10) },
  "tab-altar": { nombre: "Altar del holocausto", en: c(80, 25), clase: "mueble", medio: c(2.5, 2.5) },
  "tab-fuente": { nombre: "Fuente de bronce", en: c(63, 25), clase: "mueble", medio: c(1.9, 1.9) },
  "tab-mesa": { nombre: "Mesa", en: c(40, 28), clase: "mueble", medio: c(1, 0.5) },
  "tab-candelero": { nombre: "Candelero", en: c(40, 22), clase: "mueble", medio: c(1.75, 0.25) },
  "tab-incienso": { nombre: "Altar del incienso", en: c(32, 25), clase: "mueble", medio: c(0.5, 0.5) },
  "tab-velo": { nombre: "Velo", en: c(30, 25), clase: "mueble", medio: c(0.2, 5) },
  "tab-arca": { nombre: "Arca del pacto", en: c(25, 25), clase: "mueble", medio: c(0.75, 1.25) },
} satisfies Record<string, LugarDef>;

const PIEZAS: PiezaVista[] = [
  { clase: "suelo", linea: caja(0, 0, 100, 50) },
  // las cortinas de lino, con sus columnas cada cinco codos, y la puerta de veinte codos en medio del lado oriental
  { clase: "lino", linea: [c(100, 15), c(100, 0), c(0, 0), c(0, 50), c(100, 50), c(100, 35)] },
  { clase: "cortina", linea: [c(100, 15), c(100, 35)] },
  // la tienda: treinta codos por diez, con el velo a veinte de la entrada
  { clase: "sala", linea: caja(30, 20, 20, 10) },
  { clase: "santisimo", linea: caja(20, 20, 10, 10) },
  { clase: "cortina", linea: [c(30, 20.3), c(30, 29.7)] },
  { clase: "cortina", linea: [c(50, 20.3), c(50, 29.7)] },
  // los muebles, a su tamaño: el altar (5 por 5), la mesa (2 por 1), el del incienso (1 por 1) y el arca (2 y medio por 1 y medio)
  { clase: "bronce", linea: centrada(80, 25, 5, 5) },
  { clase: "bronce", linea: centrada(80, 25, 3.4, 3.4) },
  { clase: "bronce", linea: redonda(63, 25, 1.9) },
  { clase: "agua", linea: redonda(63, 25, 1.35) },
  { clase: "oro", linea: centrada(40, 28, 2, 1) },
  { clase: "oro", linea: centrada(40, 22, 3.1, 0.3) },
  ...[-1.5, -1, -0.5, 0, 0.5, 1, 1.5].map((d): PiezaVista => ({ clase: "oro", linea: redonda(40 + d, 22, 0.21) })),
  { clase: "oro", linea: centrada(32, 25, 1, 1) },
  { clase: "oro", linea: centrada(25, 25, 1.5, 2.5) },
];

const LA_TIENDA = [0.0185, 0.0135, 0.0515, 0.0365] as const;

export const TABERNACULO: MapaDef = {
  id: "tabernaculo",
  titulo: "El tabernáculo por dentro",
  alt: "Plano del tabernáculo visto desde arriba: el atrio con su altar y su fuente, y la tienda con el Lugar Santo y el Lugar Santísimo.",
  proporcion: 0.72,
  plano: { piezas: PIEZAS, unidad: "codos" },
  rotulos: [
    { texto: "Atrio", en: c(75, 42), clase: "region" },
    { texto: "Lugar\nSantísimo", en: c(25, 33.6), clase: "region" },
    { texto: "Lugar Santo", en: c(41, 33), clase: "region" },
  ],
  capas: [
    {
      id: "plano",
      nombre: "El plano",
      resumen: "Dios le dio a Moisés el diseño del santuario para vivir en medio de su pueblo. Entra por el oriente y avanza hasta el Lugar Santísimo.",
      vista: [-0.004, -0.004, 0.104, 0.054],
      ruta: false,
      paradas: [
        {
          titulo: "La puerta del atrio",
          texto: "El atrio mide cien codos de largo y cincuenta de ancho. Se entra por el oriente, a través de una cortina de azul, púrpura y carmesí.",
          refs: ["Éxodo 27:13", "Éxodo 27:16", "Éxodo 27:18"],
          lugares: ["tab-puerta"],
          vista: [0.055, 0.004, 0.107, 0.046],
        },
        {
          titulo: "El altar del holocausto",
          texto: "Es de madera de acacia cubierta de bronce. Aquí se ofrecen los sacrificios: lo primero, para acercarse a Dios, es que el pecado sea perdonado.",
          refs: ["Éxodo 27:1-2", "Éxodo 40:29", "Levítico 17:11"],
          lugares: ["tab-altar"],
          vista: [0.055, 0.007, 0.104, 0.043],
        },
        {
          titulo: "La fuente de bronce",
          texto: "Está entre el altar y la tienda. Los sacerdotes se lavan en ella las manos y los pies antes de servir.",
          refs: ["Éxodo 30:18-20"],
          lugares: ["tab-fuente"],
          vista: [0.043, 0.008, 0.087, 0.042],
        },
        {
          titulo: "La mesa de los panes",
          texto: "En el lado norte del Lugar Santo hay siempre doce panes delante de Dios. Los sacerdotes ponen otros cada día de reposo.",
          refs: ["Éxodo 26:35", "Levítico 24:5-8"],
          lugares: ["tab-mesa"],
          vista: LA_TIENDA,
        },
        {
          titulo: "El candelero",
          texto: "Enfrente de la mesa, en el lado sur, está el candelero de oro puro. Sus siete lámparas alumbran el Lugar Santo.",
          refs: ["Éxodo 25:31", "Éxodo 25:37", "Éxodo 40:24-25"],
          lugares: ["tab-candelero"],
          vista: LA_TIENDA,
        },
        {
          titulo: "El altar del incienso",
          texto: "Está delante del velo. Cada mañana y cada anochecer, el sacerdote quema en él el incienso, que en los Salmos es figura de la oración.",
          refs: ["Éxodo 30:6-8", "Salmos 141:2"],
          lugares: ["tab-incienso"],
          vista: LA_TIENDA,
        },
        {
          titulo: "El velo",
          texto: "Separa el Lugar Santo del Lugar Santísimo. Cuando murió Jesús, el velo del templo se rasgó en dos: por su sangre tenemos libertad para entrar.",
          refs: ["Éxodo 26:33", "Mateo 27:50-51", "Hebreos 10:19-20"],
          lugares: ["tab-velo"],
          vista: LA_TIENDA,
        },
        {
          titulo: "El arca del pacto",
          texto: "Guarda las tablas de la ley, y encima está el propiciatorio. Solo entra aquí el sumo sacerdote, una vez al año, con la sangre del sacrificio.",
          refs: ["Éxodo 25:21-22", "Levítico 16:34", "Hebreos 9:7"],
          lugares: ["tab-arca"],
          vista: [0.0095, 0.0135, 0.0425, 0.0365], // (corrida al occidente: el nombre del arca cabe a su izquierda, sin cruzar el velo)
        },
      ],
    },
  ],
  aviso: "La Biblia da las medidas del atrio y de los muebles, y el lado de cada uno. La distancia exacta entre ellos no la dice: aquí es aproximada. Un codo mide unos 45 centímetros.",
};
