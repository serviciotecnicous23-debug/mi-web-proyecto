/**
 * El material que acompaña a la lectura de las lecciones (26-dic-2026): mapas del atlas y esquemas que ayudan a entender lo
 * que la lección ya enseña. Reglas (docs/academia.md, «El material de apoyo»):
 * - Va aparte de los bloques de la lección: no se narra, no cambia la grabación ni mueve lo que el alumno marcó en su cuaderno.
 * - Solo donde aclara algo de esa lección (un camino, un territorio, una lista que se nombra y no se explica). Si no aclara, no va.
 * - Los datos salen de la Biblia (con su cita) o de lo que la lección ya dice; lo discutido o aproximado se avisa.
 * - Se aprueba con su materia (entra en la huella del contenido) y no suma minutos: se mira si se quiere.
 */
import type { AlfabetoVista, ApoyoVista } from "@shared/academia-base";
import { armarAlfabeto } from "./alfabetos";
import { armarMapa, MAPAS } from "./atlas/index";
import type { Bloque } from "./tipos";

/** `tras`: el número del bloque de la lectura después del cual va (−1: antes del primero). */
export type ApoyoDef =
  | { tras: number; mapa: string; capas?: readonly string[]; titulo?: string }
  | { tras: number; bloque: Extract<Bloque, { t: "lista" | "nota" | "linea" | "cuadro" | "pasos" }> }
  // un cuadro largo, con sus filas por grupos: en el teléfono se abren de una en una
  | { tras: number; bloque: Extract<Bloque, { t: "cuadro" }>; fichas: { nombre: string; cuantas: number }[] }
  | { tras: number; alfabeto: AlfabetoVista["lengua"] };

export const APOYOS: Readonly<Record<string, readonly ApoyoDef[]>> = {
  // Panorama del Antiguo Testamento y del Nuevo
  "n2-panorama-at-2": [{ tras: 13, mapa: "patriarcas" }],
  "n2-panorama-at-3": [{ tras: 14, mapa: "exodo" }],
  "n2-panorama-at-4": [{ tras: 9, mapa: "reino-de-israel" }],
  "n2-panorama-at-6": [{ tras: 5, mapa: "exilio-y-regreso", capas: ["babilonia", "regreso"] }],
  "n2-panorama-nt-1": [{ tras: 3, mapa: "imperios", capas: ["persia", "grecia", "roma"], titulo: "Del imperio persa al romano" }],
  "n2-panorama-nt-3": [{ tras: 7, mapa: "tierra-de-jesus", capas: ["vida"], titulo: "La vida de Jesús, lugar por lugar" }],
  "n2-panorama-nt-4": [{ tras: 10, mapa: "viajes-de-pablo" }],
  "n2-panorama-nt-5": [{ tras: 3, mapa: "a-donde-iban-las-cartas", capas: ["pablo"] }],
  "n2-panorama-nt-6": [{ tras: 4, mapa: "siete-iglesias" }],

  // Dones espirituales y servicio
  "n2-dones-2": [
    {
      tras: 1,
      bloque: {
        t: "cuadro",
        titulo: "Los nueve dones de 1 Corintios 12, con ejemplos",
        columnas: ["Don", "Cómo se suele explicar", "Un ejemplo en la Biblia"],
        filas: [
          ["Palabra de sabiduría", "El Espíritu da qué decir o qué hacer en una situación concreta.", "Nadie podía resistir la sabiduría y el Espíritu con que hablaba Esteban (Hechos 6:10)."],
          ["Palabra de ciencia", "El Espíritu da a conocer algo que no se sabía por medios humanos.", "Pedro supo lo que Ananías había escondido (Hechos 5:1-4)."],
          ["Discernimiento de espíritus", "Reconocer si algo viene de Dios o de otro espíritu.", "Pablo reconoció el espíritu que hablaba por una muchacha de Filipos (Hechos 16:16-18)."],
          ["Fe", "Una confianza especial en que Dios va a obrar, además de la fe con que fuimos salvos.", "En plena tempestad, Pablo confió en lo que Dios le había dicho (Hechos 27:25)."],
          ["Dones de sanidades", "Dios sana a los enfermos por medio de sus siervos.", "Pablo oró por el padre de Publio, y Dios lo sanó (Hechos 28:8)."],
          ["El hacer milagros", "Obras de poder que solo Dios puede hacer.", "Pedro oró, y Dorcas volvió a la vida (Hechos 9:40)."],
          ["Profecía", "Hablar de parte de Dios para edificar, exhortar y consolar (1 Corintios 14:3).", "Agabo anunció por el Espíritu una gran hambre (Hechos 11:28)."],
          ["Lenguas e interpretación", "Hablar por el Espíritu en una lengua que no se aprendió; la interpretación hace que la iglesia la entienda.", "En Pentecostés (Hechos 2:4) y en Corinto, donde Pablo pide que uno interprete (1 Corintios 14:27-28)."],
        ],
      },
      fichas: [
        { nombre: "Dones de palabra y de conocimiento", cuantas: 3 },
        { nombre: "Dones de poder", cuantas: 3 },
        { nombre: "Dones de expresión", cuantas: 2 },
      ],
    },
  ],

  // Métodos de estudio bíblico
  "n3-metodos-estudio-5": [{ tras: 4, mapa: "viajes-de-pablo", capas: ["primero"], titulo: "El primer viaje de Pablo" }],

  // Pentateuco y libros históricos
  "n3-pentateuco-historicos-1": [{ tras: 17, mapa: "patriarcas" }],
  "n3-pentateuco-historicos-2": [
    { tras: 6, mapa: "exodo", capas: ["salida"], titulo: "De Egipto al Sinaí" },
    { tras: 11, mapa: "tabernaculo" },
  ],
  "n3-pentateuco-historicos-3": [{ tras: 6, mapa: "exodo", capas: ["desierto"], titulo: "Del Sinaí a los campos de Moab" }],
  "n3-pentateuco-historicos-4": [
    { tras: 6, mapa: "tierra-prometida" },
    {
      tras: 10,
      bloque: {
        t: "cuadro",
        titulo: "El ciclo de los jueces, vuelta por vuelta",
        columnas: ["El juez", "Quién oprimía a Israel", "Qué pasó después"],
        filas: [
          ["Otoniel (Jueces 3:7-11)", "Cusan-risataim, rey de Mesopotamia: 8 años", "La tierra reposó 40 años"],
          ["Aod (Jueces 3:12-30)", "Eglón, rey de Moab: 18 años", "La tierra reposó 80 años"],
          ["Débora, con Barac (Jueces 4 y 5)", "Jabín, rey de Canaán: 20 años", "La tierra reposó 40 años"],
          ["Gedeón (Jueces 6 al 8)", "Los madianitas: 7 años", "La tierra reposó 40 años; es la última vez que el libro lo dice"],
          ["Jefté (Jueces 10:6 a 12:7)", "Los amonitas y los filisteos: 18 años", "Juzgó a Israel solo 6 años"],
          ["Sansón (Jueces 13 al 16)", "Los filisteos: 40 años", "Juzgó 20 años, y solo comenzó a librar a Israel (Jueces 13:5)"],
        ],
      },
    },
  ],
  "n3-pentateuco-historicos-5": [{ tras: 17, mapa: "reino-de-israel" }],
  "n3-pentateuco-historicos-6": [{ tras: 14, mapa: "exilio-y-regreso", capas: ["regreso"], titulo: "Los caminos del regreso" }],

  // Los Evangelios y Hechos
  "n3-evangelios-hechos-3": [{ tras: 5, mapa: "pueblos-del-lago" }],
  "n3-evangelios-hechos-4": [{ tras: 2, mapa: "jerusalen-de-jesus", capas: ["semana"], titulo: "La última semana en Jerusalén" }],
  "n3-evangelios-hechos-5": [{ tras: 18, mapa: "de-jerusalen-a-antioquia" }],
  "n3-evangelios-hechos-6": [{ tras: 1, mapa: "viajes-de-pablo" }],

  // Historia de la iglesia
  "n3-historia-1-1": [{ tras: 13, mapa: "iglesia-antigua", capas: ["padres"], titulo: "La iglesia después de los apóstoles" }],
  "n3-historia-1-2": [{ tras: 5, mapa: "iglesia-antigua", capas: ["martires"], titulo: "Los mártires, lugar por lugar" }],
  "n3-historia-1-3": [{ tras: 11, mapa: "iglesia-antigua", capas: ["canon"], titulo: "Dónde se defendió la fe" }],
  "n3-historia-1-4": [{ tras: 9, mapa: "iglesia-antigua", capas: ["concilios"], titulo: "Los grandes concilios" }],
  "n3-historia-1-5": [{ tras: 10, mapa: "iglesia-antigua", capas: ["gracia"], titulo: "Agustín, los monjes y las misiones" }],
  "n4-historia-2-1": [{ tras: 3, mapa: "reforma", capas: ["lutero"], titulo: "Los lugares de Lutero" }],
  "n4-historia-2-2": [{ tras: 7, mapa: "reforma", capas: ["europa"], titulo: "La Reforma en otros países" }],

  // Profetas, epístolas y Apocalipsis
  "n4-poeticos-profeticos-5": [{ tras: 3, mapa: "imperios", capas: ["asiria", "babilonia", "persia"], titulo: "Los imperios del tiempo de los profetas" }],
  "n4-epistolas-apocalipsis-1": [{ tras: 1, mapa: "plan-de-romanos" }],
  "n4-epistolas-apocalipsis-3": [{ tras: 1, mapa: "a-donde-iban-las-cartas", capas: ["prision"], titulo: "El viaje de las cartas de la prisión" }],
  "n4-epistolas-apocalipsis-4": [{ tras: 6, mapa: "a-donde-iban-las-cartas", capas: ["pablo"] }],
  "n4-epistolas-apocalipsis-6": [{ tras: 4, mapa: "siete-iglesias" }],
  "n5-exegesis-1": [{ tras: 8, mapa: "plan-de-romanos" }],

  // Griego y hebreo bíblicos
  "n5-idiomas-2": [{ tras: 2, alfabeto: "hebreo" }],
  "n5-idiomas-3": [{ tras: 3, alfabeto: "griego" }],

  // Bíblicos avanzados
  "biblicos-avanzados-1-1": [{ tras: 6, mapa: "plan-de-romanos" }],
  "biblicos-avanzados-2-2": [{ tras: 8, mapa: "de-jerusalen-a-antioquia" }],
  "biblicos-avanzados-2-3": [{ tras: 2, mapa: "naciones-de-pentecostes" }],
  "biblicos-avanzados-2-5": [{ tras: 8, mapa: "viajes-de-pablo", capas: ["primero", "segundo", "tercero"], titulo: "Los tres viajes de Pablo" }],
  "biblicos-avanzados-2-6": [{ tras: 6, mapa: "viajes-de-pablo", capas: ["roma"], titulo: "El viaje de Pablo a Roma" }],
  "biblicos-avanzados-3-3": [{ tras: 7, mapa: "imperios", capas: ["babilonia", "persia", "grecia", "roma"], titulo: "Los imperios, de Babilonia a Roma" }],
  "biblicos-avanzados-3-4": [{ tras: 8, mapa: "siete-iglesias" }],
  "biblicos-avanzados-4-1": [{ tras: 9, mapa: "tierra-de-la-biblia" }],
  "biblicos-avanzados-4-2": [{ tras: 2, mapa: "patriarcas", capas: ["abraham"], titulo: "El camino de Abraham" }],
  "biblicos-avanzados-4-3": [{ tras: 9, mapa: "reino-de-israel", capas: ["dividido"], titulo: "Israel y Judá, los dos reinos" }],
  "biblicos-avanzados-4-4": [{ tras: 8, mapa: "exilio-y-regreso" }],
  "biblicos-avanzados-4-5": [{ tras: 7, mapa: "imperios", capas: ["persia", "grecia", "roma"], titulo: "Los imperios entre los dos testamentos" }],
  "biblicos-avanzados-4-6": [{ tras: 10, mapa: "tierra-de-jesus", capas: ["gobiernos"], titulo: "Quién gobernaba la tierra de Jesús" }],
  "biblicos-avanzados-5-4": [
    {
      tras: 8,
      bloque: {
        t: "cuadro",
        titulo: "Medidas, dinero y horas de la Biblia (cifras aproximadas)",
        columnas: ["Medida", "Cuánto era", "Dónde aparece"],
        filas: [
          ["El codo", "Del codo a la punta de los dedos: unos 45 centímetros", "El arca de Noé medía trescientos codos de largo (Génesis 6:15)"],
          ["El estadio", "Unos 185 metros", "Betania estaba a quince estadios de Jerusalén, casi 3 kilómetros (Juan 11:18)"],
          ["El camino de un día de reposo", "Lo que la tradición judía permitía andar ese día: cerca de 1 kilómetro", "Del monte del Olivar a Jerusalén (Hechos 1:12)"],
          ["El siclo", "Un peso de plata de unos 11 gramos", "Cada varón daba medio siclo para el santuario (Éxodo 30:13)"],
          ["El denario", "El jornal de un día", "Lo que se pagó a los obreros de la viña (Mateo 20:2)"],
          ["El talento", "Un peso de unos 34 kilos; como dinero, unos seis mil denarios", "Un siervo debía diez mil talentos, y su consiervo le debía cien denarios (Mateo 18:24, 28)"],
          ["El efa y el bato", "La misma medida, unos 22 litros: el efa para el grano y el bato para los líquidos", "Dios pide medidas justas (Ezequiel 45:10-11)"],
          ["Las horas del día", "Se contaban desde que salía el sol: la tercera, a las nueve; la sexta, al mediodía; la novena, a las tres", "La crucifixión de Jesús (Marcos 15:25, 33)"],
        ],
      },
      fichas: [
        { nombre: "Distancias", cuantas: 3 },
        { nombre: "Peso y dinero", cuantas: 3 },
        { nombre: "Cantidad y tiempo", cuantas: 2 },
      ],
    },
  ],
  "biblicos-avanzados-5-5": [
    {
      tras: 10,
      bloque: {
        t: "cuadro",
        titulo: "Las fiestas de Israel y el Nuevo Testamento",
        columnas: ["Fiesta", "Cuándo", "Qué recordaba", "En el Nuevo Testamento"],
        filas: [
          ["La Pascua", "El 14 del primer mes (marzo o abril)", "La noche en que Dios libró a Israel de Egipto (Éxodo 12:13-14)", "Cristo es nuestra pascua (1 Corintios 5:7)"],
          ["Los panes sin levadura", "Siete días, desde el 15 del primer mes", "La salida de Egipto, tan rápida que el pan no leudó (Éxodo 12:39)", "Pablo llama a vivir con sinceridad y verdad (1 Corintios 5:8)"],
          ["Las primicias", "Al comenzar la siega", "Que los primeros frutos son de Dios (Levítico 23:10)", "Cristo resucitó, primicias de los que durmieron (1 Corintios 15:20)"],
          ["Las semanas, o Pentecostés", "Cincuenta días después de las primicias (mayo o junio)", "La gratitud por la cosecha (Deuteronomio 16:9-10)", "El Espíritu Santo vino sobre la iglesia (Hechos 2:1-4)"],
          ["Las trompetas", "El 1 del séptimo mes (septiembre u octubre)", "Un día santo, anunciado al son de trompetas (Levítico 23:24)", "No la nombra"],
          ["El Día de la Expiación", "El 10 del séptimo mes", "El perdón de los pecados del pueblo (Levítico 16:30)", "Cristo entró una vez para siempre, con su propia sangre (Hebreos 9:11-12)"],
          ["Los tabernáculos", "Siete días, desde el 15 del séptimo mes", "Que Israel vivió en tiendas al salir de Egipto (Levítico 23:42-43)", "En esta fiesta Jesús ofreció el agua viva (Juan 7:37-39)"],
          ["La dedicación", "En invierno; empezó siglos después de Moisés", "La purificación del templo en el 164 a. C.", "Jesús andaba en el templo en esos días (Juan 10:22-23)"],
        ],
      },
      fichas: [
        { nombre: "En primavera", cuantas: 4 },
        { nombre: "En otoño", cuantas: 3 },
        { nombre: "En invierno", cuantas: 1 },
      ],
    },
  ],
  "biblicos-avanzados-5-6": [{ tras: 7, mapa: "jerusalen-de-jesus", capas: ["hallazgos"], titulo: "Los hallazgos en Jerusalén" }],

  // Teología de la adoración
  "alabanza-1-3": [{ tras: 1, mapa: "tabernaculo" }],
};

/** Los apoyos de una lección, listos para la página. */
export function apoyosDe(leccionId: string): ApoyoVista[] {
  return (APOYOS[leccionId] ?? []).map((a) => {
    if ("mapa" in a) return { tras: a.tras, mapa: armarMapa(MAPAS.get(a.mapa)!, a) };
    if ("alfabeto" in a) return { tras: a.tras, alfabeto: armarAlfabeto(a.alfabeto) };
    return "fichas" in a ? { tras: a.tras, bloque: a.bloque, fichas: a.fichas } : { tras: a.tras, bloque: a.bloque };
  });
}

/** Lo que se revisa de los apoyos de una lección: sus textos y sus citas, no su dibujo. Entra en la huella de su materia. */
export function textosDeApoyos(leccionId: string): unknown[] {
  return apoyosDe(leccionId).map((a) => {
    if (!("mapa" in a)) return a;
    const { titulo, capas } = a.mapa;
    return { tras: a.tras, titulo, capas: capas.map((c) => [c.nombre, c.resumen, c.aviso ?? "", c.paradas.map((p) => [p.titulo, p.texto, p.refs.map((r) => r.ref)])]) };
  });
}
