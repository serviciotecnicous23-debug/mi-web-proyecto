/**
 * Las prácticas de la materia `biblicos-avanzados-5` (especialidad «Estudios bíblicos avanzados»), «Trasfondo y
 * arqueología bíblica». Hechas solo con lo que dice cada lección (server/academia/contenido/biblicos-avanzados-5.ts),
 * con la guía de docs/academia-practicas.md.
 *
 * Todo se mira desde quien enseña la Biblia en un grupo o una clase. Cada hallazgo va con lo que dice la lección (su
 * fecha, su lugar, lo que muestra y su límite) y con su misma cautela: la mayoría lee casa de David en Tel Dan, la
 * inscripción de Siloé no nombra a Ezequías, los prismas no dicen que Senaquerib tomara Jerusalén, el Cilindro de Ciro no
 * nombra a los judíos, el osario de Caifás y el Siloé de 2004 son probables y se discuten, los cinco pórticos de Betesda
 * son una interpretación, y muchos (no todos) relacionan a los esenios con Qumrán. Ninguna actividad presenta la
 * arqueología como si probara la fe. No se repiten las actividades de «Apologética» (n4-apologetica: los manuscritos y
 * los hallazgos como evidencias), de «Idiomas bíblicos» (n5-idiomas: los masoretas y el códice de Leningrado) ni de
 * «Geografía e historia bíblica» (biblicos-avanzados-4: los imperios, Pilato y el origen de los grupos judíos).
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_BIBLICOS_AVANZADOS_5: PracticasMateria = {
  materia: "biblicos-avanzados-5",
  mision: {
    titulo: "La exposición de arqueología de la iglesia",
    intro:
      "Tu iglesia te pidió preparar una exposición de arqueología bíblica y dar con ella un estudio para toda la congregación. Tendrás que explicar cómo trabaja la arqueología y qué no puede probar, examinar una noticia antes de anunciarla, presentar los hallazgos del Antiguo y del Nuevo Testamento con su fecha, su lugar y su límite, responder a quien dice que la Biblia se cambió, explicar las costumbres de la vida diaria y presentar a los grupos judíos sin caricaturas, con Cristo siempre en el centro. Repasa las seis lecciones para tener lista cada respuesta.",
    cierre:
      "Ya sabes usar la arqueología con honestidad: decir lo que muestra cada hallazgo, lo que se discute y lo que no prueba; examinar las noticias antes de repetirlas; responder con datos que Dios guardó su palabra; leer cada pasaje con los ojos de su tiempo; y llevar siempre la atención a Cristo. La arqueología ilumina la Biblia, pero no prueba la fe: la palabra del Dios nuestro permanece para siempre.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La arqueología y la Biblia
    "biblicos-avanzados-5-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué estudia la arqueología?", reverso: "Lo que dejaron los pueblos antiguos: casas, vasijas, monedas, inscripciones y tumbas.", apoyo: "La arqueología estudia lo que dejaron los pueblos antiguos: casas, vasijas, monedas, inscripciones y tumbas" },
              { frente: "¿Qué es un tel?", reverso: "Un montículo formado por las capas de ciudades construidas una sobre otra a lo largo de los siglos.", apoyo: "El tel: un montículo formado por las capas de ciudades que se construyeron una sobre otra a lo largo de los siglos" },
              { frente: "¿Qué restos puede fechar el carbono 14?", reverso: "Restos orgánicos, como madera o semillas; y necesita calibrarse.", apoyo: "El carbono 14: fecha restos orgánicos, como madera o semillas, y necesita calibrarse" },
              { frente: "¿Para qué sirven los pedazos de vasijas en una excavación?", reverso: "Ayudan a fechar cada capa, porque cada época tuvo sus formas de vasijas.", apoyo: "La cerámica: cada época tuvo sus formas de vasijas, y sus pedazos ayudan a fechar cada capa" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es cada estrato de un tel?", reverso: "Una capa que corresponde a un período; las más profundas son, por lo general, las más antiguas.", apoyo: "Los estratos: cada capa es un período; las más profundas son, por lo general, las más antiguas" },
              { frente: "¿Qué son las inscripciones que estudia la arqueología?", reverso: "Textos grabados en piedra, en arcilla o en metal, que nombran reyes, pueblos y hechos.", apoyo: "Las inscripciones: textos grabados en piedra, en arcilla o en metal, que nombran reyes, pueblos y hechos" },
              { frente: "¿Quién fue de los primeros en usar la cerámica para fechar, y cuándo?", reverso: "Flinders Petrie, en 1890.", apoyo: "Flinders Petrie fue de los primeros en usarla así, en 1890" },
              { frente: "¿Cómo trabajó Lucas antes de escribir su evangelio?", reverso: "Como un buen investigador: investigó con diligencia todas las cosas desde su origen.", apoyo: "Lucas trabajó como un buen investigador" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada herramienta de la arqueología con lo que es o lo que hace.",
            pares: [
              ["El tel", "Un montículo de ciudades construidas una sobre otra"],
              ["Los estratos", "Las capas, cada una de un período"],
              ["La cerámica", "Sus pedazos ayudan a fechar cada capa"],
              ["El carbono 14", "Fecha restos orgánicos, como madera o semillas"],
              ["Las inscripciones", "Textos grabados que nombran reyes, pueblos y hechos"],
            ],
            apoyo: "La arqueología estudia lo que dejaron los pueblos antiguos: los teles y sus estratos, la cerámica, el carbono 14 y las inscripciones",
            explica: "El tel es un montículo de ciudades construidas una sobre otra; sus estratos son las capas, cada una de un período; los pedazos de cerámica ayudan a fechar cada capa; el carbono 14 fecha restos orgánicos; y las inscripciones nombran reyes, pueblos y hechos.",
          },
          {
            consigna: "Une cada cosa que aparece en una excavación con la manera de estudiarla.",
            pares: [
              ["Unas semillas halladas en el piso de una casa", "El carbono 14, que necesita calibrarse"],
              ["Pedazos de vasijas con la forma propia de una época", "La cerámica, que ayuda a fechar la capa"],
              ["Una piedra grabada con el nombre de un rey", "Una inscripción, que nombra reyes y pueblos"],
              ["La capa más profunda de un montículo", "Por lo general, el estrato más antiguo"],
            ],
            apoyo: "Los estratos: cada capa es un período; las más profundas son, por lo general, las más antiguas",
            explica: "Las semillas, que son restos orgánicos, se fechan con el carbono 14 calibrado; los pedazos de vasijas, con la cerámica de cada época; la piedra con el nombre de un rey es una inscripción; y la capa más profunda es, por lo general, la más antigua.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Lo puede mostrar la arqueología o no lo puede probar? Lleva cada frase a su grupo.",
            grupos: ["Lo puede mostrar", "No lo puede probar"],
            frases: [
              { texto: "Que existió un rey nombrado en una inscripción", grupo: 0 },
              { texto: "Cómo eran las casas de una ciudad antigua", grupo: 0 },
              { texto: "Cómo eran los caminos del mundo bíblico", grupo: 0 },
              { texto: "Que existió un lugar que nombra la Biblia", grupo: 0 },
              { texto: "Que Cristo resucitó de los muertos", grupo: 1 },
              { texto: "Que Dios habló", grupo: 1 },
            ],
            apoyo: "La arqueología puede mostrar que los lugares y los reyes de la Biblia existieron, pero no puede probar que Dios habló ni que Cristo salva: eso se recibe por la fe",
            explica: "La arqueología puede mostrar que existieron personas, lugares y costumbres, e iluminar cómo eran las casas, los caminos o las ciudades. No puede probar las verdades de la fe, como la resurrección, ni que Dios habló: eso se recibe por la fe.",
          },
          {
            consigna: "¿Lo muestra la arqueología o se recibe por la fe? Lleva cada frase a su grupo.",
            grupos: ["Lo muestra la arqueología", "Se recibe por la fe"],
            frases: [
              { texto: "Que existieron personas que nombra la Biblia", grupo: 0 },
              { texto: "Que hubo costumbres como las que cuenta la Biblia", grupo: 0 },
              { texto: "Cómo eran las ciudades del tiempo de la Biblia", grupo: 0 },
              { texto: "Que Cristo salva", grupo: 1 },
              { texto: "El perdón de los pecados", grupo: 1 },
            ],
            apoyo: "No puede probar las verdades de la fe, como la resurrección o el perdón de los pecados (Hebreos 11:1)",
            ref: "Hebreos 11:1",
            explica: "La arqueología puede mostrar que existieron personas, lugares y costumbres de la Biblia, y cómo eran sus ciudades. Pero que Cristo salva y el perdón de los pecados son verdades de la fe: se reciben por fe (Hebreos 11:1).",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un alumno de tu clase bíblica te dice: Todavía no han hallado restos de una ciudad que nombra la Biblia; eso prueba que nunca existió.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no hallarla todavía no prueba que no existió: falta mucho por excavar.", bien: true, explica: "Que todavía no se haya hallado algo no prueba que no existió: falta mucho por excavar y mucho se perdió." },
              { texto: "Que tiene razón: si la arqueología no la halla, la Biblia se equivocó en eso.", explica: "Que todavía no se haya hallado algo no prueba que no existió: falta mucho por excavar y mucho se perdió." },
              { texto: "Que cuando por fin la hallen, eso probará todas las verdades de la fe.", explica: "Aunque se halle, la arqueología no puede probar las verdades de la fe: esas se reciben por fe." },
              { texto: "Que la arqueología no sirve para nada cuando se estudia la Biblia.", explica: "La arqueología ilumina el mundo de la Biblia: gracias a ella entendemos mejor ese mundo." },
            ],
            apoyo: "Que todavía no se haya hallado algo no prueba que no existió: falta mucho por excavar y mucho se perdió",
            explica: "Que todavía no se haya hallado algo no prueba que no existió: falta mucho por excavar y mucho se perdió. Y aun lo que se halla ilumina la Biblia, pero no prueba las verdades de la fe.",
          },
          {
            caso: "Una hermana del estudio bíblico te dice: Si la arqueología halló los lugares de la Biblia, entonces ya probó que Cristo salva.",
            pregunta: "¿Qué le explicas?",
            opciones: [
              { texto: "Que muestra que esos lugares existieron, pero que Cristo salva se recibe por fe.", bien: true, explica: "La arqueología puede mostrar que los lugares y los reyes de la Biblia existieron, pero no puede probar que Cristo salva: eso se recibe por la fe." },
              { texto: "Que tiene razón: cada hallazgo prueba cada uno de los versículos de la Biblia.", explica: "Es un mal uso de la arqueología: presentarla como si probara cada versículo." },
              { texto: "Que se equivoca, porque la arqueología siempre va en contra de lo que dice la Biblia.", explica: "También es un mal uso: presentarla como si negara la Biblia. Gracias a ella entendemos mejor el mundo de la Biblia." },
              { texto: "Que sí, y que por eso ya no hace falta creer: todo quedó demostrado.", explica: "La fe es la certeza de lo que se espera (Hebreos 11:1): la arqueología no prueba las verdades de la fe." },
            ],
            apoyo: "Un buen maestro sabe qué puede decir la arqueología y qué no",
            ref: "Hebreos 11:1",
            explica: "La arqueología muestra que muchos lugares y reyes de la Biblia existieron, pero no prueba las verdades de la fe. Se usa mal cuando se presenta como si probara cada versículo o como si negara la Biblia.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Un hermano te pide anunciar en la iglesia el video de un gran hallazgo. Ordena lo que pasa, del primer paso al último.",
            pasos: [
              "El hermano comparte el video y te pide que lo anuncies",
              "No lo compartes de inmediato: primero lo examinas",
              "Buscas quién lo dice y si lo publicó una institución seria",
              "No hallas fuentes serias, y no lo anuncias",
              "Enseñas que la fe no depende de noticias sensacionales",
            ],
            apoyo: "Paso 5, si no hay fuentes serias, no anunciarlo, aunque parezca favorable a la fe",
            ref: "1 Tesalonicenses 5:21",
            explica: "Primero no se comparte de inmediato: se examina. Después se busca quién lo dice y si lo publicó una institución seria; sin fuentes serias no se anuncia, aunque parezca favorable a la fe; y se enseña que nuestra fe no depende de noticias sensacionales, sino de la Palabra.",
          },
          {
            consigna: "Una alumna te muestra la noticia de un hallazgo para usarla en la clase. Ordena lo que pasa, del primer paso al último.",
            pasos: [
              "La alumna te muestra la noticia del hallazgo",
              "Le pides esperar antes de compartirla con el grupo",
              "Revisan juntos quién lo dice y qué dicen los que saben",
              "Ven que lo publicó una universidad seria",
              "La usas, diciendo lo que muestra y lo que no prueba",
            ],
            apoyo: "Usa la arqueología con honestidad: di lo que muestra un hallazgo, lo que se discute y lo que no prueba",
            ref: "1 Tesalonicenses 5:21",
            explica: "Antes de repetir una noticia se examina quién lo dice, dónde se halló y qué dicen los que saben. Si la publicó una institución seria, se usa con honestidad: diciendo lo que muestra, lo que se discute y lo que no prueba.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Esto vale también para las noticias de hallazgos: hay que examinar quién lo dice, dónde se halló y qué dicen los que saben, antes de repetirlo",
            ref: "1 Tesalonicenses 5:21",
            situacion: "Eres maestro de una clase bíblica de adultos. El sábado en la noche, un hermano de tu clase te manda un video que asegura que se halló el arca de Noé, con fotos impresionantes, y te pide que lo anuncies el domingo.",
            escenas: [
              {
                id: "e1",
                narra: "El video ya está circulando por los grupos de la iglesia.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "No lo comparto todavía: primero examino quién lo dice.", valor: 2, explica: "Examinadlo todo: antes de repetir una noticia, se examina quién lo dice, dónde se halló y qué dicen los que saben.", siguiente: "e2" },
                  { texto: "Le digo al hermano que no lo anunciaré, sin más explicación.", valor: 1, explica: "No anunciarlo de inmediato está bien, pero falta examinarlo y ayudar al hermano a examinarlo también.", siguiente: "e2" },
                  { texto: "Lo reenvío a mi clase para que todos lo vean antes del domingo.", valor: 0, explica: "El primer paso es no compartirlo de inmediato: examinadlo todo (1 Tesalonicenses 5:21).", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Varios hermanos ya lo reenviaron, y uno te pregunta si es verdad.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Les pido esperar mientras examino quién lo dice.", valor: 2, explica: "Todavía se puede examinar: quién lo dice, dónde se halló y qué dicen los que saben.", siguiente: "e2" },
                  { texto: "Les digo que sí es verdad, porque las fotos se ven muy reales.", valor: 0, explica: "Unas fotos impresionantes no bastan: hay que ver quién lo dice y si lo publicó una institución seria.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Buscas el origen: lo subió un canal que busca vistas, y ninguna autoridad de antigüedades ni universidad lo publicó.",
                pregunta: "¿Qué decides?",
                opciones: [
                  { texto: "No lo anuncio, aunque parezca favorable a la fe.", valor: 2, explica: "Si no hay fuentes serias, no se anuncia, aunque parezca favorable a la fe." },
                  { texto: "Lo anuncio, pero aclarando que tal vez no sea cierto.", valor: 1, explica: "Es más honesto que anunciarlo sin más, pero sin fuentes serias lo mejor es no anunciarlo." },
                  { texto: "Lo anuncio igual, porque ayuda a la fe de los hermanos.", valor: 0, explica: "La verdad no necesita exageraciones: sin fuentes serias no se anuncia, aunque parezca favorable a la fe." },
                ],
              },
              {
                id: "e3",
                narra: "El domingo, el hermano te pregunta delante de la clase por qué no anunciaste el hallazgo.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que la fe no depende de noticias sensacionales, sino de la Palabra.", valor: 2, explica: "Así la iglesia aprende a amar la verdad: nuestra fe no depende de noticias sensacionales, sino de la Palabra." },
                  { texto: "Que ya veremos si algún día una universidad seria confirma ese hallazgo.", valor: 1, explica: "Es prudente, pero falta enseñar que nuestra fe no depende de noticias sensacionales, sino de la Palabra." },
                  { texto: "Que él no sabe nada de arqueología y que no debió mandar ese video.", valor: 0, explica: "No se trata de avergonzar al hermano, sino de enseñar que nuestra fe no depende de noticias sensacionales." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 4, recordar que ha habido falsificaciones: en 2020 se supo que dieciséis fragmentos atribuidos a los manuscritos del mar Muerto que tenía un museo eran falsos",
            ref: "1 Tesalonicenses 5:21",
            situacion: "Diriges un grupo de estudio bíblico en tu casa. Una joven comparte la foto de un fragmento antiguo que, según dicen en las redes, es de los manuscritos del mar Muerto y prueba que la Biblia es verdad.",
            escenas: [
              {
                id: "e1",
                narra: "Ella quiere que el fragmento sea el tema del próximo estudio.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Examinar antes quién lo dice y dónde se halló.", valor: 2, explica: "Antes de repetir una noticia se examina quién lo dice, dónde se halló y qué dicen los que saben.", siguiente: "e2" },
                  { texto: "Dejarlo de lado sin revisarlo, por si acaso.", valor: 1, explica: "No usarlo de inmediato está bien, pero examinadlo todo también es retener lo bueno.", siguiente: "e2" },
                  { texto: "Usarlo ya, porque cualquier hallazgo favorable nos ayuda.", valor: 0, explica: "Aunque parezca favorable a la fe, primero se examina: quién lo dice y si lo publicó una institución seria.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Al preparar el estudio, un hermano te pregunta de dónde salió esa foto.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Reconoces que no lo examinaste y lo revisan juntos.", valor: 2, explica: "Todavía se puede examinar quién lo dice, dónde se halló y qué dicen los que saben.", siguiente: "e2" },
                  { texto: "Le dices que no importa de dónde salió, si favorece a la fe.", valor: 0, explica: "La verdad no necesita exageraciones: sin fuentes serias no se usa, aunque parezca favorable a la fe.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ven que la foto viene de una página que busca vistas, y que ninguna institución seria publicó ese fragmento.",
                pregunta: "¿Qué le recuerdas al grupo?",
                opciones: [
                  { texto: "Que ha habido falsificaciones, aun en un museo.", valor: 2, explica: "En 2020 se supo que dieciséis fragmentos atribuidos a los manuscritos del mar Muerto que tenía un museo eran falsos." },
                  { texto: "Que por ahora no lo usarán, sin explicar por qué.", valor: 1, explica: "No usarlo está bien, pero conviene recordar que ha habido falsificaciones." },
                  { texto: "Que si salió en tantas páginas, entonces debe ser verdadero.", valor: 0, explica: "Que muchas páginas lo repitan no lo hace verdadero: hay que buscar si lo publicó una institución seria." },
                ],
              },
              {
                id: "e3",
                narra: "La joven queda desanimada: Yo creí que esto probaba que la Biblia es verdad.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que nuestra fe descansa en la Palabra, no en hallazgos.", valor: 2, explica: "Nuestra fe no depende de noticias sensacionales, sino de la Palabra." },
                  { texto: "Que la arqueología sí ayuda a entender mejor el mundo de la Biblia.", valor: 1, explica: "Es verdad que ayuda a entender mejor el mundo de la Biblia, pero nuestra fe no depende de hallazgos, sino de la Palabra." },
                  { texto: "Que la arqueología, en realidad, siempre va contra la Biblia.", valor: 0, explica: "Es un mal uso de la arqueología: presentarla como si negara la Biblia." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Ilumina el mundo de la Biblia y muestra que muchos de sus lugares y reyes existieron, pero no prueba las verdades de la fe, que se reciben por fe (Hebreos 11:1)",
            ref: "Hebreos 11:1",
            clave: {
              id: "pr-biblicos-avanzados-5-1-a7-1",
              tipo: "corta",
              pregunta: "¿Qué puede mostrar la arqueología sobre la Biblia, y qué no puede probar?",
              ideas: [
                { id: "muestra", peso: 50, texto: "Puede mostrar que existieron personas, lugares, reyes y costumbres de la Biblia, e iluminar cómo eran las casas, los caminos o las ciudades.", formas: ["existi* (personas|lugares|reyes|costumbres|ciudades)", "(personas|lugares|reyes|costumbres|ciudades) (existieron|existio)", "(personas|lugares|reyes|costumbres|ciudades) (eran|son|fueron) reales", "ilumin*", "como eran (las|los) (casas|caminos|ciudades)", "mundo de la biblia"] },
                { id: "fe", peso: 50, negativa: true, texto: "No puede probar las verdades de la fe, como la resurrección o el perdón de los pecados, ni que Dios habló o que Cristo salva: eso se recibe por fe.", formas: ["no (puede|podra|logra) (probar|demostrar)", "no (prueba|demuestra)", "verdades de la fe", "recib* por fe", "(cuestion|asunto) de fe"] },
              ],
              errores: [
                { id: "prueba-fe", texto: "La arqueología no prueba las verdades de la fe: esas se reciben por fe.", formas: ["(puede|podria|logra|logro) (probar|demostrar) (la|las|que) (fe|resurreccion|verdades|dios|cristo|perdon)", "(prueba|demuestra) (la|las) (fe|resurreccion|verdades)", "(prueba|demuestra) que (dios|cristo)"], anula: "fe" },
              ],
              modelo: "La arqueología puede mostrar que existieron lugares, reyes y costumbres de la Biblia, e ilumina cómo eran las casas y las ciudades. Pero no puede probar las verdades de la fe, como la resurrección o el perdón de los pecados: eso se recibe por la fe.",
            },
          },
          {
            apoyo: "Pero también se usa mal: unos la presentan como si probara cada versículo, y otros como si negara la Biblia",
            ref: "Hebreos 11:1",
            clave: {
              id: "pr-biblicos-avanzados-5-1-a7-2",
              tipo: "corta",
              pregunta: "Unos presentan la arqueología como si probara cada versículo, y otros como si negara la Biblia. ¿Qué le dirías a cada uno?",
              ideas: [
                { id: "prueba", peso: 50, negativa: true, texto: "A los primeros: la arqueología no prueba las verdades de la fe, que se reciben por fe.", formas: ["no (puede|podra|logra) (probar|demostrar)", "no (prueba|demuestra)", "verdades de la fe", "recib* por fe", "(cuestion|asunto) de fe"] },
                { id: "ilumina", peso: 50, texto: "A los otros: no niega la Biblia; ilumina su mundo y muestra que muchos de sus lugares y reyes existieron.", formas: ["ilumin*", "existi* (personas|lugares|reyes|costumbres|ciudades)", "(personas|lugares|reyes|costumbres|ciudades) (existieron|existio)", "(personas|lugares|reyes|costumbres|ciudades) (eran|son|fueron) reales", "(entender|entendemos|entiende|entienda) mejor", "mundo de la biblia"] },
              ],
              errores: [
                { id: "prueba-fe", texto: "La arqueología no prueba las verdades de la fe: esas se reciben por fe.", formas: ["(puede|podria|logra|logro) (probar|demostrar) (la|las|que) (fe|resurreccion|verdades|dios|cristo|perdon)", "(prueba|demuestra) (la|las) (fe|resurreccion|verdades)", "(prueba|demuestra) que (dios|cristo)"], anula: "prueba" },
              ],
              modelo: "A los que dicen que prueba cada versículo, les diría que no puede probar las verdades de la fe, porque eso se recibe por fe. A los que dicen que niega la Biblia, que más bien ilumina su mundo y muestra que muchos de sus lugares y reyes existieron.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Los hallazgos del Antiguo Testamento
    "biblicos-avanzados-5-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué muestra la estela de Merneptah, de hacia el 1208 a. C.?", reverso: "La mención de Israel más antigua aceptada fuera de la Biblia.", apoyo: "La mención de Israel más antigua aceptada fuera de la Biblia" },
              { frente: "¿Qué cuenta la estela de Mesa, hallada en Dibón en 1868?", reverso: "La rebelión de Mesa contra Israel; además nombra a Omri y a su hijo.", apoyo: "En 1868 se halló en Dibón una estela del mismo Mesa que cuenta su rebelión contra Israel y nombra a Omri y a su hijo" },
              { frente: "¿Qué guardan los dos amuletos de plata de Ketef Hinom?", reverso: "Las palabras de la bendición sacerdotal de Números 6:24-26.", apoyo: "En 1979 se hallaron en Ketef Hinom, Jerusalén, dos pequeños amuletos de plata con estas palabras de la bendición sacerdotal" },
              { frente: "¿Cómo muestran a Ezequías los prismas de Senaquerib?", reverso: "Encerrado en Jerusalén como un pájaro en una jaula.", apoyo: "Ezequías encerrado en Jerusalén como un pájaro en una jaula" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué cuenta la inscripción hallada en 1880 dentro de un túnel de Jerusalén?", reverso: "Cómo los obreros cavaron desde los dos extremos hasta encontrarse.", apoyo: "En 1880 se halló dentro de un túnel de Jerusalén una inscripción que cuenta cómo los obreros cavaron desde los dos extremos hasta encontrarse" },
              { frente: "¿Qué lee la mayoría en la estela de Tel Dan, hallada en 1993 y 1994?", reverso: "Casa de David, aunque unos pocos lo discuten.", apoyo: "La estela de Tel Dan apareció en 1993 y 1994; la mayoría lee en ella casa de David, aunque unos pocos lo discuten" },
              { frente: "¿A quiénes nombran las tablillas de las raciones de Babilonia?", reverso: "A Joaquín, rey de Judá, y a sus cinco hijos, cautivos en Babilonia.", apoyo: "Las tablillas de las raciones de Babilonia nombran a Joaquín, rey de Judá, y a sus cinco hijos, cautivos en Babilonia" },
              { frente: "¿Qué tiene de especial la impresión del sello del rey Ezequías?", reverso: "Es la primera de un rey de Israel o de Judá hallada en una excavación científica.", apoyo: "es la primera de un rey de Israel o de Judá hallada en una excavación científica" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que nombran tres estelas de la lección.",
            texto: "La estela de [[Merneptah]] nombra a Israel hacia el 1208 antes de Cristo. La de Tel Dan menciona la casa de [[David]], y la de Mesa cuenta la rebelión de [[Moab]] contra Israel.",
            distractores: ["Siloé", "Saúl", "Egipto"],
            errores: {
              "Siloé": "La inscripción de Siloé es de hacia el 700 a. C. y cuenta la obra de un túnel; la que nombra a Israel hacia el 1208 a. C. es la estela de Merneptah.",
              "Saúl": "La estela de Tel Dan menciona la casa de David.",
              Egipto: "La estela de Mesa cuenta la rebelión de Moab, el reino de Mesa, contra Israel.",
            },
            apoyo: "La tierra ha devuelto piedras con nombres de la Biblia: la estela de Merneptah nombra a Israel hacia el 1208 antes de Cristo; la de Mesa cuenta la rebelión de Moab (2 Reyes 3:4-5); la de Tel Dan menciona la casa de David",
            explica: "La estela de Merneptah nombra a Israel hacia el 1208 antes de Cristo; la de Tel Dan menciona la casa de David, según lee la mayoría; y la de Mesa cuenta la rebelión de Moab contra Israel.",
          },
          {
            consigna: "Completa lo que guardan los amuletos de Ketef Hinom.",
            texto: "En 1979 se hallaron en Ketef Hinom dos pequeños amuletos de [[plata]] con las palabras de la [[bendición]] sacerdotal. La [[mayoría]] los fecha hacia el 600 antes de Cristo: es el texto más antiguo que se conoce que coincide con un pasaje bíblico.",
            distractores: ["oro", "maldición", "minoría"],
            errores: {
              oro: "Los amuletos de Ketef Hinom son de plata.",
              "maldición": "Guardan las palabras de la bendición sacerdotal: «Jehová te bendiga, y te guarde».",
              "minoría": "La lección dice que la mayoría los fecha hacia el 600 antes de Cristo.",
            },
            apoyo: "La mayoría los fecha hacia el 600 antes de Cristo: es el texto más antiguo que se conoce que coincide con un pasaje bíblico",
            ref: "Números 6:24-26",
            explica: "En 1979 se hallaron en Ketef Hinom dos pequeños amuletos de plata con las palabras de la bendición sacerdotal de Números 6:24-26. La mayoría los fecha hacia el 600 antes de Cristo: es el texto más antiguo que se conoce que coincide con un pasaje bíblico.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena estos hallazgos según su antigüedad, del más antiguo al más reciente.",
            eventos: [
              { texto: "Se graba la estela de Merneptah, que nombra a Israel", fecha: "Hacia el 1208 a. C." },
              { texto: "Se graba la estela de Mesa, que cuenta la rebelión de Moab", fecha: "Siglo IX a. C." },
              { texto: "Se graba en un túnel de Jerusalén la inscripción de Siloé", fecha: "Hacia el 700 a. C." },
              { texto: "Se escriben los prismas de Senaquerib sobre su campaña", fecha: "691 y 689 a. C." },
              { texto: "Se graban los amuletos de Ketef Hinom con la bendición", fecha: "Hacia el 600 a. C." },
            ],
            apoyo: "Cita los hallazgos con su fecha, su lugar y su límite",
            explica: "La estela de Merneptah es de hacia el 1208 a. C.; la de Mesa, del siglo IX a. C.; la inscripción de Siloé, de hacia el 700 a. C.; los prismas de Senaquerib, del 691 y el 689 a. C.; y los amuletos de Ketef Hinom, de hacia el 600 a. C.",
          },
          {
            consigna: "Ordena estos hallazgos según el año en que aparecieron, del primero al último.",
            eventos: [
              { texto: "Aparece en Dibón la estela de Mesa", fecha: "1868" },
              { texto: "Aparece en un túnel de Jerusalén la inscripción de Siloé", fecha: "1880" },
              { texto: "Flinders Petrie halla en Tebas la estela de Merneptah", fecha: "1896" },
              { texto: "Aparecen en Ketef Hinom dos amuletos de plata", fecha: "1979" },
              { texto: "Aparece la estela de Tel Dan", fecha: "1993 y 1994" },
              { texto: "Se anuncia la impresión del sello del rey Ezequías", fecha: "2015" },
            ],
            apoyo: "La estela de Merneptah fue hallada por Flinders Petrie en 1896 en Tebas, Egipto",
            explica: "La estela de Mesa apareció en 1868; la inscripción de Siloé, en 1880; la estela de Merneptah, en 1896; los amuletos de Ketef Hinom, en 1979; la estela de Tel Dan, en 1993 y 1994; y la impresión del sello de Ezequías se anunció en 2015.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada hallazgo con el texto de la Biblia que ilumina.",
            pares: [
              ["La estela de Mesa", "2 Reyes 3:4-5: Moab se rebela después de Acab"],
              ["La inscripción de Siloé", "2 Reyes 20:20: el estanque y el conducto de Ezequías"],
              ["Los amuletos de Ketef Hinom", "Números 6:24-26: la bendición sacerdotal"],
              ["Las tablillas de las raciones", "2 Reyes 24:15: Joaquín, cautivo en Babilonia"],
              ["El Cilindro de Ciro", "Esdras 1: la política de devolver a los pueblos"],
            ],
            apoyo: "Relacionar cada hallazgo con su texto bíblico, sin decir más de lo que muestra",
            explica: "La estela de Mesa ilumina 2 Reyes 3:4-5; la inscripción de Siloé, 2 Reyes 20:20; los amuletos de Ketef Hinom, Números 6:24-26; las tablillas de las raciones, 2 Reyes 24:15; y el Cilindro de Ciro, la política que vemos en Esdras 1, aunque no nombra a los judíos.",
          },
          {
            consigna: "Une cada texto de la Biblia con el hallazgo que se relaciona con él.",
            pares: [
              ["«Mesa rey de Moab» se rebeló contra Israel", "La estela hallada en Dibón en 1868"],
              ["Ezequías metió las aguas en la ciudad", "La inscripción hallada en un túnel de Jerusalén"],
              ["«Jehová te bendiga, y te guarde»", "Los amuletos de plata hallados en 1979"],
              ["Senaquerib amenaza a Jerusalén", "Los prismas con Ezequías como un pájaro en una jaula"],
            ],
            apoyo: "Cada hallazgo se cita con lo que muestra y con su límite",
            explica: "La rebelión de Mesa se relaciona con la estela de Dibón; la obra del agua de Ezequías, con la inscripción del túnel; la bendición sacerdotal, con los amuletos de Ketef Hinom; y la amenaza de Senaquerib, con sus prismas.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Dice lo justo o dice de más sobre el hallazgo? Lleva cada frase a su grupo.",
            grupos: ["Dice lo justo", "Dice de más"],
            frases: [
              { texto: "La estela de Mesa confirma que Mesa existió y se rebeló", grupo: 0 },
              { texto: "El Cilindro de Ciro muestra su política de devolver a los pueblos", grupo: 0 },
              { texto: "La inscripción de Siloé cuenta cómo se cavó un túnel de agua", grupo: 0 },
              { texto: "La estela de Mesa narra toda la guerra de 2 Reyes 3", grupo: 1 },
              { texto: "El Cilindro de Ciro es el decreto de Esdras 1", grupo: 1 },
              { texto: "La inscripción de Siloé lleva el nombre de Ezequías", grupo: 1 },
            ],
            apoyo: "Decir de más: que el cilindro menciona a los judíos o es el decreto de Esdras 1; no lo es",
            explica: "La estela de Mesa confirma que Mesa existió y se rebeló, pero no narra toda la guerra; el Cilindro de Ciro muestra su política, pero no es el decreto de Esdras 1; y la inscripción de Siloé cuenta la obra del túnel, aunque no nombra a Ezequías.",
          },
          {
            consigna: "¿Es una frase honesta o dice más de lo que muestra la piedra? Lleva cada frase a su grupo.",
            grupos: ["Frase honesta", "Dice más de lo que muestra"],
            frases: [
              { texto: "Esta piedra confirma que el rey existió", grupo: 0 },
              { texto: "La mayoría lee casa de David en la estela de Tel Dan", grupo: 0 },
              { texto: "Los prismas muestran a Ezequías encerrado en Jerusalén", grupo: 0 },
              { texto: "Esta piedra prueba toda la Biblia", grupo: 1 },
              { texto: "Los prismas cuentan que Senaquerib tomó Jerusalén", grupo: 1 },
              { texto: "Nadie discute que Tel Dan diga casa de David", grupo: 1 },
            ],
            apoyo: "Una frase como esta piedra confirma que el rey existió es honesta; una frase como esta piedra prueba toda la Biblia no lo es",
            explica: "Es honesto decir que una piedra confirma que el rey existió, que la mayoría lee casa de David en Tel Dan o que los prismas muestran a Ezequías encerrado. Pero ninguna piedra prueba toda la Biblia, los prismas no dicen que Senaquerib tomara Jerusalén y unos pocos discuten la lectura de Tel Dan.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Paso 3, notar lo que el rey asirio no dice: no cuenta que tomara la ciudad",
            ref: "2 Reyes 19:35-36",
            titulo: "Senaquerib en el estudio de los jueves",
            relato: [
              "Das un estudio bíblico los jueves en la noche. Esta semana toca 2 Reyes 18 y 19: Senaquerib invade Judá y amenaza a Jerusalén.",
              "Un alumno trae impresa la foto de un prisma de Senaquerib y dice: Esto prueba que todo lo que cuentan estos capítulos es verdad.",
              "Quieres usar el hallazgo con honestidad, sin perder el centro del pasaje.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué frase de los prismas les muestras?",
                opciones: [
                  { texto: "Que Ezequías quedó encerrado en Jerusalén como un pájaro en una jaula.", bien: true, explica: "Los prismas de Senaquerib, del 691 y el 689 a. C., muestran a Ezequías encerrado en Jerusalén como un pájaro en una jaula." },
                  { texto: "Que Senaquerib entró en Jerusalén y se llevó cautivo al rey Ezequías.", explica: "Los prismas no dicen que tomara Jerusalén, como tampoco lo dice la Biblia." },
                  { texto: "Que Ezequías hizo un estanque y un conducto para meter el agua en la ciudad.", explica: "Eso lo recuerda 2 Reyes 20:20, y se relaciona con la inscripción de Siloé, no con los prismas." },
                ],
                apoyo: "Paso 2, mostrar la frase de los prismas: Ezequías quedó encerrado en Jerusalén como un pájaro en una jaula",
                explica: "La frase de los prismas es que Ezequías quedó encerrado en Jerusalén como un pájaro en una jaula.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces notar sobre lo que el rey asirio no dice?",
                opciones: [
                  { texto: "Que no cuenta que tomara la ciudad, como tampoco lo dice la Biblia.", bien: true, explica: "Los prismas cuentan su campaña del 701, pero no dicen que tomara Jerusalén, como tampoco lo dice la Biblia." },
                  { texto: "Que no nombra a Ezequías, así que no se sabe a qué rey de Judá encerró.", explica: "Los prismas sí nombran a Ezequías: lo muestran encerrado en Jerusalén como un pájaro en una jaula." },
                  { texto: "Que no menciona a Judá, y por eso no sirve para enseñar este pasaje.", explica: "Los prismas cuentan la campaña del 701, cuando Senaquerib invadió Judá, y muestran a Ezequías encerrado en Jerusalén." },
                ],
                apoyo: "Los prismas de Senaquerib cuentan su campaña del 701, pero no dicen que tomara Jerusalén, como tampoco lo dice la Biblia (2 Reyes 19:35-36)",
                explica: "El rey asirio no cuenta que tomara la ciudad; la Biblia dice que Dios libró a Jerusalén y que Senaquerib volvió a Nínive (2 Reyes 19:35-36).",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes al alumno que dijo que el prisma prueba todo lo que cuentan los capítulos?",
                opciones: [
                  { texto: "Que ilumina la historia, y que la mano de Dios la muestra la Biblia.", bien: true, explica: "La arqueología ilumina la historia, y la Biblia muestra la mano de Dios en ella." },
                  { texto: "Que tiene razón: el prisma prueba todo lo que cuentan esos dos capítulos.", explica: "Decir que una piedra prueba todo no es honesto: cada hallazgo se cita con lo que muestra y con su límite." },
                  { texto: "Que el prisma no sirve de nada, porque lo mandó escribir un rey enemigo.", explica: "El hallazgo sí sirve: ilumina la historia, aunque el rey asirio no cuente todo." },
                ],
                apoyo: "Paso 6, cerrar con la idea: la arqueología ilumina la historia, y la Biblia muestra la mano de Dios en ella",
                explica: "Una frase como esta piedra confirma que el rey existió es honesta; una frase como esta piedra prueba toda la Biblia no lo es.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, aplicar: el orgullo del imperio no pudo con la oración de Ezequías (2 Reyes 19:15-19)",
                clave: {
                  id: "pr-biblicos-avanzados-5-2-a6-1",
                  tipo: "corta",
                  pregunta: "Después de mostrar el prisma, ¿qué aplicación les das del pasaje y con qué idea cierras el estudio?",
                  ideas: [
                    { id: "oracion", peso: 50, texto: "El orgullo del imperio no pudo con la oración de Ezequías.", formas: ["(oracion|oraciones|orar|oro|oraba|orando|oremos|oren|ore)", "orgullo"] },
                    { id: "mano", peso: 50, texto: "La arqueología ilumina la historia, y la Biblia muestra la mano de Dios en ella.", formas: ["mano de dios", "ilumin*", "(dios|jehova) (libro|salvo|protegio|defendio|actuo|obro)", "libr* jerusalen"] },
                  ],
                  errores: [
                    { id: "prueba", texto: "Ninguna piedra prueba toda la Biblia: la arqueología ilumina la historia.", formas: ["prueba toda la biblia", "(prisma|piedra|hallazgo) (prueba|demuestra)", "(prueba|demuestra) (todo|toda) lo"], anula: "mano" },
                  ],
                  modelo: "Les aplico que el orgullo del imperio no pudo con la oración de Ezequías. Y cierro con la idea de que la arqueología ilumina la historia, y la Biblia muestra la mano de Dios en ella.",
                },
              },
            ],
          },
          {
            apoyo: "Decir lo justo: la estela de Mesa confirma que Mesa existió y se rebeló contra Israel",
            ref: "2 Reyes 3:4-5",
            titulo: "La piedra de Mesa en la escuela dominical",
            relato: [
              "Enseñas a los adolescentes en la escuela dominical, y esta semana toca 2 Reyes 3. Un muchacho pregunta si Mesa, el rey de Moab, existió de verdad o es un cuento.",
              "Quieres mostrarles la estela de Mesa sin decir más de lo que muestra.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué les cuentas del hallazgo?",
                opciones: [
                  { texto: "Que en 1868 se halló en Dibón una estela del mismo Mesa.", bien: true, explica: "En 1868 se halló en Dibón una estela del mismo Mesa que cuenta su rebelión contra Israel; hoy está en el Museo del Louvre." },
                  { texto: "Que en 1979 se halló en Jerusalén un amuleto de plata de Mesa.", explica: "En 1979 se hallaron los amuletos de Ketef Hinom, con la bendición sacerdotal; lo de Mesa es una estela hallada en Dibón." },
                  { texto: "Que Flinders Petrie halló en Tebas, Egipto, la estela de Mesa.", explica: "Petrie halló en Tebas la estela de Merneptah, en 1896; la de Mesa apareció en Dibón en 1868." },
                ],
                apoyo: "En 1868 se halló en Dibón una estela del mismo Mesa que cuenta su rebelión contra Israel y nombra a Omri y a su hijo",
                explica: "La estela de Mesa se halló en Dibón en 1868: cuenta su rebelión contra Israel y nombra a Omri y a su hijo.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué frase sobre la estela es honesta?",
                opciones: [
                  { texto: "Confirma que Mesa existió y que se rebeló contra Israel.", bien: true, explica: "Es decir lo justo: la estela de Mesa confirma que Mesa existió y se rebeló contra Israel." },
                  { texto: "Narra paso a paso toda la guerra que cuenta 2 Reyes 3.", explica: "Es decir de más: la estela no narra toda la guerra de 2 Reyes 3." },
                  { texto: "Prueba que todo lo que dice la Biblia es verdad, sin más.", explica: "Una frase como esta piedra prueba toda la Biblia no es honesta." },
                ],
                apoyo: "Decir de más: que la estela narra toda la guerra de 2 Reyes 3; no la narra",
                explica: "Cada hallazgo se cita con lo que muestra y con su límite: confirma que Mesa existió y se rebeló, pero no narra toda la guerra.",
              },
              {
                tipo: "situacion",
                pregunta: "Otro muchacho dice que los reyes de la Biblia son leyendas. ¿Qué le muestras?",
                opciones: [
                  { texto: "Que la tierra devolvió piedras con nombres, como Omri y la casa de David.", bien: true, explica: "La tierra fue devolviendo piedras con nombres: Israel, la casa de David, Omri, Ezequías; juntos muestran que la Biblia habla de un mundo real." },
                  { texto: "Que eso no importa, porque la Biblia no tiene nada que ver con la historia real.", explica: "La Biblia habla de un mundo real: la tierra fue devolviendo piedras con nombres." },
                  { texto: "Que tiene razón, porque nunca se ha hallado en piedras el nombre de esos reyes.", explica: "Se han hallado nombres como Omri, Ezequías y la casa de David." },
                ],
                apoyo: "Pero la tierra fue devolviendo piedras con nombres: Israel, la casa de David, Omri, Ezequías",
                explica: "Cada hallazgo tiene su historia, sus límites y su debate, y juntos muestran que la Biblia habla de un mundo real.",
              },
              {
                tipo: "explica",
                apoyo: "Doy gracias porque la Biblia habla de un mundo real, y cuido de no decir más de lo que muestran las pruebas",
                clave: {
                  id: "pr-biblicos-avanzados-5-2-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué le respondes al muchacho que preguntó si Mesa existió de verdad, y qué cuidado tienes al decirlo?",
                  ideas: [
                    { id: "existio", peso: 50, texto: "Que una estela del mismo Mesa, hallada en Dibón en 1868, confirma que existió y se rebeló contra Israel.", formas: ["existi*", "(fue|es|era) real", "estela", "dibon", "1868", "se rebelo"] },
                    { id: "limite", peso: 50, negativa: true, texto: "Que no digo más de lo que muestra: la estela no narra toda la guerra de 2 Reyes 3 ni prueba toda la Biblia.", formas: ["no narra", "no cuenta toda", "no prueba", "(no|sin) decir mas", "de mas", "lo justo", "lo que muestra", "su limite"] },
                  ],
                  errores: [
                    { id: "narra", texto: "La estela de Mesa no narra toda la guerra de 2 Reyes 3, ni prueba toda la Biblia.", formas: ["(narra|cuenta) toda la guerra", "prueba toda la biblia"], anula: "limite" },
                  ],
                  modelo: "Le respondo que sí: una estela del mismo Mesa, hallada en Dibón en 1868, confirma que existió y se rebeló contra Israel. Pero cuido de no decir de más: la estela no narra toda la guerra de 2 Reyes 3.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La estela de Tel Dan apareció en 1993 y 1994; la mayoría lee en ella casa de David, aunque unos pocos lo discuten",
            clave: {
              id: "pr-biblicos-avanzados-5-2-a7-1",
              tipo: "corta",
              pregunta: "¿Qué muestra la estela de Tel Dan y cuál es su límite?",
              ideas: [
                { id: "casa", peso: 50, texto: "Muestra una mención de la casa de David, del siglo IX a. C.", formas: ["casa de david", "(nombra|menciona|mencion) david", "rey david"] },
                { id: "debate", peso: 50, texto: "La mayoría lee en ella casa de David, aunque unos pocos lo discuten.", formas: ["mayoria", "unos pocos", "(algunos|pocos|otros) discut*", "se discute", "discut*", "no todos", "debate"] },
              ],
              errores: [
                { id: "todos", texto: "No todos leen casa de David: unos pocos lo discuten.", formas: ["nadie discut*", "todos (aceptan|leen|coinciden)", "sin discusion"], anula: "debate" },
              ],
              modelo: "La estela de Tel Dan, del siglo IX antes de Cristo, muestra una mención de la casa de David. Su límite es que, aunque la mayoría lee en ella casa de David, unos pocos lo discuten.",
            },
          },
          {
            apoyo: "Es de hacia el 700 antes de Cristo, aunque no nombra a Ezequías",
            ref: "2 Reyes 20:20",
            clave: {
              id: "pr-biblicos-avanzados-5-2-a7-2",
              tipo: "corta",
              pregunta: "¿Qué cuenta la inscripción de Siloé, con qué texto bíblico se relaciona y qué no dice?",
              ideas: [
                { id: "cuenta", peso: 40, texto: "Cuenta cómo los obreros cavaron un túnel de agua desde los dos extremos hasta encontrarse.", formas: ["obreros", "cavaron", "dos extremos", "tunel", "encontrarse"] },
                { id: "texto", peso: 30, texto: "Se relaciona con la obra de Ezequías de 2 Reyes 20:20: el estanque y el conducto.", formas: ["2 reyes 20", "reyes 20", "estanque", "conducto", "obra de ezequias", "metio las aguas"] },
                { id: "nombre", peso: 30, negativa: true, texto: "No nombra a Ezequías.", formas: ["no (nombra|menciona|dice) ezequias", "sin nombre", "no (aparece|esta) nombre", "no lleva nombre"] },
              ],
              errores: [
                { id: "nombra", texto: "La inscripción de Siloé no nombra a Ezequías.", formas: ["(nombra|menciona) ezequias", "lleva el nombre de ezequias", "dice ezequias"], anula: "nombre" },
              ],
              modelo: "Cuenta cómo los obreros cavaron un túnel de agua desde los dos extremos hasta encontrarse. Se relaciona con 2 Reyes 20:20, el estanque y el conducto de Ezequías. Pero no nombra a Ezequías.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Los manuscritos y el texto de la Biblia
    "biblicos-avanzados-5-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Tenemos los escritos originales de Moisés, de Isaías o de Pablo?", reverso: "No: tenemos copias, hechas a mano durante siglos.", apoyo: "No tenemos los escritos originales de Moisés, de Isaías ni de Pablo: tenemos copias, hechas a mano durante siglos" },
              { frente: "¿Cómo se usaban las Escrituras en una sinagoga como la de Nazaret?", reverso: "Se copiaban en rollos y se leían en voz alta.", apoyo: "Las Escrituras se copiaban en rollos y se leían en voz alta" },
              { frente: "¿Qué añadieron los masoretas al texto del Antiguo Testamento?", reverso: "Las vocales y las notas.", apoyo: "los masoretas añadieron las vocales y las notas" },
              { frente: "¿Qué es el Códice de Leningrado, copiado en 1008?", reverso: "La Biblia hebrea completa más antigua que se conserva.", apoyo: "Se copia el Códice de Leningrado, la Biblia hebrea completa más antigua que se conserva" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pasó después de que el rey Joacim quemó el rollo de Jeremías?", reverso: "Dios le mandó al profeta escribir otro rollo con todas las palabras primeras.", apoyo: "Ni el fuego de un rey pudo borrar su palabra" },
              { frente: "¿A quiénes usó Dios para guardar su palabra a lo largo de los siglos?", reverso: "A escribas fieles.", apoyo: "Dios usó a escribas fieles para guardar su palabra a lo largo de los siglos" },
              { frente: "¿Cómo copiaron el Antiguo Testamento los escribas judíos?", reverso: "Con reglas muy estrictas.", apoyo: "El Antiguo Testamento lo copiaron escribas judíos con reglas muy estrictas" },
              { frente: "¿Qué contiene el Códice Sinaítico, copiado hacia el 325 al 360?", reverso: "Todo el Nuevo Testamento.", apoyo: "Se copia el Códice Sinaítico, con todo el Nuevo Testamento" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena cómo llegó a nosotros el texto de la Biblia, del hecho más antiguo al más reciente.",
            eventos: [
              { texto: "Se graba en dos amuletos la bendición de Números 6:24-26", fecha: "Hacia el 600 a. C." },
              { texto: "Se copia el Gran Rollo de Isaías", fecha: "Hacia el 125 a. C." },
              { texto: "El papiro P52 conserva unos versículos de Juan 18", fecha: "Siglo II d. C." },
              { texto: "Se copia el Códice Sinaítico, con todo el Nuevo Testamento", fecha: "Hacia el 325 al 360" },
              { texto: "Se copia el Códice de Leningrado", fecha: "1008" },
              { texto: "Se descubren en Qumrán los primeros manuscritos del mar Muerto", fecha: "1947" },
            ],
            apoyo: "Explicar cómo llegó hasta nosotros el texto de la Biblia: los rollos, los códices y los manuscritos",
            explica: "Hacia el 600 a. C. se graban los amuletos de Ketef Hinom; hacia el 125 a. C. se copia el Gran Rollo de Isaías; en el siglo II, el P52; hacia el 325 al 360, el Códice Sinaítico; en 1008, el Códice de Leningrado; y en 1947 se descubren los manuscritos de Qumrán.",
          },
          {
            consigna: "Ordena estos hechos en el tiempo, del primero al último.",
            eventos: [
              { texto: "Se copia el rollo de Isaías que siglos después aparecerá en Qumrán", fecha: "Hacia el 125 a. C." },
              { texto: "Se copia el P52, uno de los manuscritos más antiguos del Nuevo Testamento", fecha: "Siglo II d. C." },
              { texto: "Se copia un códice con todo el Nuevo Testamento: el Sinaítico", fecha: "Hacia el 325 al 360" },
              { texto: "Se copia el Códice de Alepo, un texto masorético", fecha: "Hacia el 930" },
              { texto: "Se copia la Biblia hebrea completa más antigua que se conserva", fecha: "1008" },
              { texto: "Aparecen en una cueva de Qumrán los primeros manuscritos", fecha: "1947" },
            ],
            apoyo: "Se copia el Códice de Alepo, un texto masorético del Antiguo Testamento",
            explica: "El Gran Rollo de Isaías es de hacia el 125 a. C.; el P52, del siglo II; el Códice Sinaítico, de hacia el 325 al 360; el Códice de Alepo, de hacia el 930; el de Leningrado, de 1008; y los manuscritos de Qumrán se descubrieron en 1947.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "El rey Joacim quemó el rollo de Jeremías. ¿Qué debía escribir el profeta en el rollo nuevo? Toca las palabras que lo dicen.",
            texto: "Vuelve a tomar otro rollo, y escribe en él [[todas las palabras primeras]]",
            apoyo: "Ni el fuego de un rey pudo borrar su palabra",
            ref: "Jeremías 36:28",
            explica: "Dios le dijo a Jeremías: «Vuelve a tomar otro rollo, y escribe en él todas las palabras primeras». Ni el fuego de un rey pudo borrar su palabra.",
          },
          {
            consigna: "La hierba se seca y la flor se marchita. Según Isaías, ¿qué permanece para siempre? Toca las palabras que lo dicen.",
            texto: "Sécase la hierba, marchítase la flor; mas [[la palabra del Dios nuestro]] permanece para siempre",
            apoyo: "Dios usó a escribas fieles para guardar su palabra a lo largo de los siglos",
            ref: "Isaías 40:8",
            explica: "«Sécase la hierba, marchítase la flor; mas la palabra del Dios nuestro permanece para siempre». Dios usó a escribas fieles para guardar su palabra a lo largo de los siglos.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Se dice de los manuscritos del mar Muerto o de los del Nuevo Testamento? Lleva cada frase a su grupo.",
            grupos: ["Los manuscritos del mar Muerto", "Los manuscritos del Nuevo Testamento"],
            frases: [
              { texto: "Los primeros aparecieron en 1947 en una cueva de Qumrán", grupo: 0 },
              { texto: "Traen copias o fragmentos de casi todo el Antiguo Testamento", grupo: 0 },
              { texto: "Entre ellos está el Gran Rollo de Isaías", grupo: 0 },
              { texto: "Son miles de manuscritos en griego", grupo: 1 },
              { texto: "Uno de ellos es el papiro P52, del siglo II", grupo: 1 },
              { texto: "Son más que los de cualquier otra obra antigua", grupo: 1 },
            ],
            apoyo: "Entre ellos hay copias o fragmentos de casi todos los libros del Antiguo Testamento",
            explica: "Los manuscritos del mar Muerto aparecieron en Qumrán desde 1947 y traen copias o fragmentos de casi todo el Antiguo Testamento, como el Gran Rollo de Isaías. El Nuevo Testamento se conserva en miles de manuscritos griegos, más que cualquier otra obra antigua, como el P52.",
          },
          {
            consigna: "¿De cuáles manuscritos habla cada frase: los del mar Muerto o los del Nuevo Testamento? Lleva cada frase a su grupo.",
            grupos: ["Los manuscritos del mar Muerto", "Los manuscritos del Nuevo Testamento"],
            frases: [
              { texto: "Se hallaron en Qumrán y en otras cuevas cercanas", grupo: 0 },
              { texto: "Mostraron que el texto de Isaías se copió con gran cuidado", grupo: 0 },
              { texto: "Su Gran Rollo de Isaías es de hacia el 125 a. C.", grupo: 0 },
              { texto: "Uno de los más antiguos conserva versículos de Juan 18", grupo: 1 },
              { texto: "Muestran que su texto estaba en uso muy pronto", grupo: 1 },
              { texto: "Son miles de copias escritas en griego", grupo: 1 },
            ],
            apoyo: "El papiro P52, del siglo II, y el Códice Sinaítico, del siglo IV, muestran que el texto estaba en uso muy pronto",
            explica: "En Qumrán y otras cuevas aparecieron los manuscritos del mar Muerto, con el Gran Rollo de Isaías, copiado con gran cuidado. Del Nuevo Testamento hay miles de manuscritos griegos; el P52 y el Códice Sinaítico muestran que el texto estaba en uso muy pronto.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el Gran Rollo de Isaías y los manuscritos del mar Muerto: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El Gran Rollo de Isaías es unos mil años más antiguo que los manuscritos medievales que se usaban antes.", verdad: true, explica: "El Gran Rollo de Isaías es de hacia el 125 antes de Cristo: unos mil años más antiguo que los manuscritos medievales.", apoyo: "El Gran Rollo de Isaías, de hacia el 125 antes de Cristo, es unos mil años más antiguo que los manuscritos medievales que se usaban antes" },
              { texto: "Al comparar el Gran Rollo con los manuscritos medievales, no se halló ni una sola diferencia.", verdad: false, explica: "Sí hay diferencias, pero son, en su mayoría, de ortografía y de detalles pequeños.", apoyo: "las diferencias son, en su mayoría, de ortografía y de detalles pequeños" },
              { texto: "Todos los fragmentos que aparecieron en el mercado después de 2002 son auténticos.", verdad: false, explica: "Cuidado: varios de esos fragmentos resultaron falsificaciones.", apoyo: "Cuidado con los fragmentos que aparecieron en el mercado después de 2002: varios resultaron falsificaciones" },
            ],
          },
          {
            consigna: "Sobre los manuscritos antiguos de la Biblia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El Nuevo Testamento se conserva en miles de manuscritos griegos, más que cualquier otra obra antigua.", verdad: true, explica: "Así es: miles de manuscritos griegos, más que cualquier otra obra antigua.", apoyo: "El Nuevo Testamento se conserva en miles de manuscritos griegos, más que cualquier otra obra antigua" },
              { texto: "Las diferencias entre las copias cambian varias doctrinas centrales de la fe.", verdad: false, explica: "Las diferencias entre las copias se estudian con cuidado, y ninguna cambia una doctrina central de la fe.", apoyo: "Las diferencias entre las copias se estudian con cuidado, y ninguna cambia una doctrina central de la fe" },
              { texto: "Entre los manuscritos del mar Muerto hay copias o fragmentos de casi todos los libros del Antiguo Testamento.", verdad: true, explica: "Así es: hay copias o fragmentos de casi todos los libros del Antiguo Testamento.", apoyo: "Entre ellos hay copias o fragmentos de casi todos los libros del Antiguo Testamento" },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 3, mostrar los manuscritos del mar Muerto: el Gran Rollo de Isaías es mil años más antiguo que los manuscritos que se usaban antes, y el texto es casi igual",
            ref: "Isaías 40:8",
            situacion: "Das una clase de fundamentos de la fe a jóvenes. Al final, uno levanta la mano: Mi profesor dice que la Biblia se fue cambiando con el tiempo, porque son copias de copias.",
            escenas: [
              {
                id: "e1",
                narra: "Toda la clase se queda mirando qué vas a responder.",
                pregunta: "¿Cómo empiezas?",
                opciones: [
                  { texto: "Le agradezco la pregunta y lo escucho con respeto.", valor: 2, explica: "Paso 1, escuchar la duda con respeto: es una pregunta honesta para muchos.", siguiente: "e2" },
                  { texto: "Le digo que lo hablaremos otro día, porque ya no hay tiempo.", valor: 1, explica: "Es mejor no dejarla sin respuesta: es una pregunta honesta, y se puede responder con datos.", siguiente: "e2" },
                  { texto: "Le digo que su profesor no sabe nada de la Biblia.", valor: 0, explica: "La duda se escucha con respeto: es una pregunta honesta para muchos.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "El joven se cruza de brazos: Entonces ustedes no tienen respuesta.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le pido disculpas y escucho bien su pregunta.", valor: 2, explica: "Todavía se puede escuchar la duda con respeto y responder con datos.", siguiente: "e2" },
                  { texto: "Le repito que su profesor está equivocado y sigo con la clase.", valor: 0, explica: "Sin respeto y sin datos, la duda queda en pie: es una pregunta honesta para muchos.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El joven pregunta: Si no tienen los originales, ¿cómo saben que las copias no se cambiaron?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que el Gran Rollo de Isaías es mil años más antiguo, y el texto es casi igual.", valor: 2, explica: "No tenemos los originales, sino copias, como de todos los libros antiguos; y el Gran Rollo de Isaías, mil años más antiguo, muestra que el texto se copió con gran cuidado." },
                  { texto: "Que los escribas eran muy cuidadosos, pero sin darle ningún ejemplo.", valor: 1, explica: "Es verdad, pero conviene mostrar un dato: el Gran Rollo de Isaías es mil años más antiguo y el texto es casi igual." },
                  { texto: "Que lo sabemos porque en nuestra iglesia lo hemos creído así desde hace muchos años.", valor: 0, explica: "Se puede responder con datos: los manuscritos del mar Muerto mostraron que el texto se copió con mucho cuidado." },
                ],
              },
              {
                id: "e3",
                narra: "Otro joven pregunta: ¿Entonces no hay ninguna diferencia entre las copias?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que hay pequeñas diferencias, y que se estudian abiertamente.", valor: 2, explica: "No digas que no hay ninguna diferencia entre los manuscritos: sí las hay, y casi todas son pequeñas." },
                  { texto: "Que es un tema demasiado difícil para verlo hoy en esta clase.", valor: 1, explica: "Se puede decir con sencillez: hay pequeñas diferencias entre las copias, y se estudian abiertamente." },
                  { texto: "Que no hay ni una sola diferencia entre todas las copias que existen.", valor: 0, explica: "Sí hay diferencias, y casi todas son pequeñas: la verdad dicha con exactitud convence más que una exageración." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 4, mostrar que el Nuevo Testamento tiene miles de manuscritos, algunos muy antiguos, como el P52",
            ref: "Isaías 40:8",
            situacion: "Un vecino visita por primera vez tu célula de estudio bíblico. En la conversación dice: El Nuevo Testamento lo fueron cambiando con los siglos; no se puede confiar en él.",
            escenas: [
              {
                id: "e1",
                narra: "Los hermanos de la célula se ponen tensos.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le digo que es una buena pregunta y le pido que la explique.", valor: 2, explica: "Paso 1, escuchar la duda con respeto: es una pregunta honesta para muchos.", siguiente: "e2" },
                  { texto: "Le leo un versículo y cambio de tema para evitar la discusión.", valor: 1, explica: "La Palabra es buena respuesta, pero la duda merece escucharse con respeto y responderse con datos.", siguiente: "e2" },
                  { texto: "Le digo que, si no cree, mejor no vuelva a la célula.", valor: 0, explica: "La duda se escucha con respeto: es una pregunta honesta para muchos.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "El vecino se levanta para irse, incómodo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le pido perdón y lo invito a quedarse a conversar.", valor: 2, explica: "Todavía se puede escuchar su duda con respeto y responderle con datos.", siguiente: "e2" },
                  { texto: "Lo dejo ir: así la célula se queda tranquila y sin discusiones.", valor: 0, explica: "Se pierde la ocasión de escucharlo y de invitarlo a leer la Biblia por sí mismo.", siguiente: "fin" },
                ],
              },
              {
                id: "e2",
                narra: "Él pregunta: ¿Y qué manuscritos tienen del Nuevo Testamento?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Miles de manuscritos griegos, algunos muy antiguos, como el P52.", valor: 2, explica: "El Nuevo Testamento se conserva en miles de manuscritos griegos, más que cualquier otra obra antigua, y algunos son muy antiguos, como el P52, del siglo II." },
                  { texto: "Muchos, aunque no sabría decirle cuáles son ni de cuándo.", valor: 1, explica: "Es verdad, pero un dato ayuda: miles de manuscritos griegos, algunos muy antiguos, como el P52." },
                  { texto: "Ninguno: solo lo que la iglesia se fue contando de boca en boca por siglos.", valor: 0, explica: "El Nuevo Testamento se conserva en miles de manuscritos griegos, más que cualquier otra obra antigua." },
                ],
              },
              {
                id: "e3",
                narra: "Al despedirse, te dice que lo va a pensar.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "Que lea la Biblia por sí mismo: la palabra de Dios permanece.", valor: 2, explica: "Paso 6, invitarlo a leer la Biblia por sí mismo, porque la palabra de Dios permanece para siempre (Isaías 40:8)." },
                  { texto: "Que vuelva otro día, cuando el pastor pueda explicarle todo mejor.", valor: 1, explica: "Invitarlo a volver es bueno, y también invitarlo a leer la Biblia por sí mismo." },
                  { texto: "Que no lo piense tanto y que acepte lo que le dijimos sin dudar.", valor: 0, explica: "La duda honesta se responde con datos y con la invitación a leer la Biblia por sí mismo." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "No tenemos los originales, sino copias hechas con cuidado",
            ref: "Isaías 40:8",
            clave: {
              id: "pr-biblicos-avanzados-5-3-a7-1",
              tipo: "corta",
              pregunta: "Un amigo te dice que la Biblia se cambió porque solo tenemos copias. ¿Qué datos le das?",
              ideas: [
                { id: "rollo", peso: 50, texto: "Los manuscritos del mar Muerto: el Gran Rollo de Isaías, de hacia el 125 a. C., es unos mil años más antiguo que los medievales, y el texto es casi igual.", formas: ["mar muerto", "qumran", "rollo de isaias", "gran rollo", "mil anos", "1000 anos", "casi igual", "(copio|copiaron|copiado) cuidado"] },
                { id: "nuevo", peso: 50, texto: "El Nuevo Testamento tiene miles de manuscritos, algunos muy antiguos, como el P52 del siglo II.", formas: ["miles de (manuscritos|copias)", "p52", "p 52", "papiro", "sinaitico", "siglo (ii|2|segundo)", "muy antiguos"] },
              ],
              errores: [
                { id: "originales", texto: "No tenemos los originales, sino copias.", formas: ["(tenemos|existen|hay|conservamos|guardamos) los originales"] },
                { id: "identico", texto: "No digas que no hay ninguna diferencia: sí las hay, y casi todas son pequeñas.", formas: ["no hay (ninguna|ni) diferencia", "no hay diferencias", "no existen diferencias", "(es|son) identic*", "exactamente igual*"], anula: "rollo" },
              ],
              modelo: "Le diría que el Gran Rollo de Isaías, hallado en Qumrán, es unos mil años más antiguo que los manuscritos medievales, y el texto es casi igual. Y que el Nuevo Testamento tiene miles de manuscritos, algunos muy antiguos, como el P52.",
            },
          },
          {
            apoyo: "No digas que no hay ninguna diferencia entre los manuscritos: sí las hay, y casi todas son pequeñas",
            clave: {
              id: "pr-biblicos-avanzados-5-3-a7-2",
              tipo: "corta",
              pregunta: "Al responder sobre los manuscritos, ¿por qué no conviene decir que las copias no tienen ninguna diferencia?",
              ideas: [
                { id: "pequenas", peso: 50, texto: "Porque sí hay diferencias, y casi todas son pequeñas, de ortografía y de detalles.", formas: ["si (hay|existen)", "(hay|existen) diferencias", "pequen*", "ortografia", "detalles"] },
                { id: "exactitud", peso: 50, texto: "Porque la verdad dicha con exactitud convence más que una exageración; y ninguna diferencia cambia una doctrina central.", formas: ["exactitud", "exagera*", "convence*", "doctrina central", "doctrinas centrales"] },
              ],
              errores: [
                { id: "ninguna", texto: "Sí hay diferencias entre los manuscritos, aunque casi todas son pequeñas.", formas: ["no hay (ninguna|ni) diferencia", "no hay diferencias", "no existen diferencias", "(es|son) identic*", "exactamente igual*"], anula: "pequenas" },
                { id: "doctrinas", texto: "Ninguna diferencia entre las copias cambia una doctrina central de la fe.", formas: ["(cambiaron|cambian|cambio|cambia|cambiado) doctrina*"], anula: "exactitud" },
              ],
              modelo: "Porque sí hay diferencias entre los manuscritos, y casi todas son pequeñas, de ortografía y de detalles. La verdad dicha con exactitud convence más que una exageración, y ninguna diferencia cambia una doctrina central.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. La vida diaria en tiempos bíblicos
    "biblicos-avanzados-5-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cómo era la casa sencilla en tiempos bíblicos?", reverso: "De piedra o de adobe, con pocas habitaciones, un patio y el techo plano.", apoyo: "La casa: de piedra o de adobe, con pocas habitaciones, un patio y el techo plano, que también se usaba para trabajar y para orar (Hechos 10:9)" },
              { frente: "¿Quiénes formaban la familia?", reverso: "Padres, hijos, abuelos y parientes; el padre era la cabeza de la casa.", apoyo: "La familia: grande, con padres, hijos, abuelos y parientes; el padre era la cabeza de la casa" },
              { frente: "¿Para cuándo era la carne en la mesa?", reverso: "Para las fiestas.", apoyo: "la carne era para las fiestas (Lucas 15:23)" },
              { frente: "¿Cuándo se sembraba y cuándo se cosechaba?", reverso: "Se sembraba en el otoño, con las primeras lluvias, y se cosechaba en la primavera y el verano.", apoyo: "El año: se sembraba en el otoño, con las primeras lluvias, y se cosechaba en la primavera y el verano" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿De qué estaban hechos los techos?", reverso: "De vigas, ramas y barro; eran planos.", apoyo: "Los techos eran planos, de vigas, ramas y barro, y se subía a ellos por una escalera de afuera" },
              { frente: "¿Qué era el pesebre?", reverso: "El comedero de los animales.", apoyo: "El pesebre era el comedero de los animales" },
              { frente: "¿Qué era recibir al que llegaba?", reverso: "Un deber y un honor.", apoyo: "La hospitalidad: recibir al que llegaba era un deber y un honor (Lucas 11:5-6)" },
              { frente: "¿En qué trabajaba la gente en tiempos bíblicos?", reverso: "En el campo, el pastoreo, la pesca y oficios como el de carpintero.", apoyo: "El trabajo: el campo, el pastoreo, la pesca y los oficios, como el de carpintero (Marcos 6:3)" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada parte de la vida diaria con cómo era en tiempos bíblicos.",
            pares: [
              ["La casa", "De piedra o de adobe, con un patio y el techo plano"],
              ["La familia", "Grande, con abuelos y parientes; el padre era la cabeza"],
              ["La comida", "Pan, aceite, aceitunas, higos y pescado; carne en las fiestas"],
              ["El trabajo", "El campo, el pastoreo, la pesca y oficios como el de carpintero"],
              ["La hospitalidad", "Recibir al que llegaba era un deber y un honor"],
            ],
            apoyo: "La Biblia se escribió en un mundo de casas de techo plano (Marcos 2:4), familias grandes, comidas sencillas, trabajo en el campo, hospitalidad y pureza ritual",
            explica: "La casa era de piedra o de adobe, con patio y techo plano; la familia era grande, y el padre era la cabeza; se comía pan, aceite, aceitunas, higos y pescado, y la carne era para las fiestas; se trabajaba en el campo, el pastoreo, la pesca y los oficios; y recibir al que llegaba era un deber y un honor.",
          },
          {
            consigna: "Une cada costumbre con el texto de la Biblia que la muestra.",
            pares: [
              ["El techo plano, que también servía para orar", "Hechos 10:9"],
              ["La carne, que se comía en las fiestas", "Lucas 15:23"],
              ["El oficio de carpintero", "Marcos 6:3"],
              ["Recibir al que llegaba, un deber y un honor", "Lucas 11:5-6"],
            ],
            apoyo: "La hospitalidad: recibir al que llegaba era un deber y un honor (Lucas 11:5-6)",
            explica: "El techo plano también se usaba para orar (Hechos 10:9); la carne era para las fiestas (Lucas 15:23); el oficio de carpintero aparece en Marcos 6:3; y la hospitalidad, recibir al que llegaba, en Lucas 11:5-6.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo era la casa en tiempos bíblicos.",
            texto: "La casa era de piedra o de [[adobe]], con pocas habitaciones, un [[patio]] y el techo [[plano]], que también se usaba para trabajar y para orar.",
            distractores: ["cristal", "garaje", "inclinado"],
            errores: {
              cristal: "La casa era de piedra o de adobe.",
              garaje: "La casa tenía pocas habitaciones y un patio.",
              inclinado: "El techo era plano, y también se usaba para trabajar y para orar (Hechos 10:9).",
            },
            apoyo: "La casa: de piedra o de adobe, con pocas habitaciones, un patio y el techo plano, que también se usaba para trabajar y para orar (Hechos 10:9)",
            ref: "Hechos 10:9",
            explica: "La casa era de piedra o de adobe, con pocas habitaciones, un patio y el techo plano, que también se usaba para trabajar y para orar (Hechos 10:9).",
          },
          {
            consigna: "Completa cómo era el año del campo en tiempos bíblicos.",
            texto: "En el campo se sembraba en el [[otoño]], con las primeras [[lluvias]], y se [[cosechaba]] en la primavera y el verano.",
            distractores: ["invierno", "nevadas", "quemaba"],
            errores: {
              invierno: "Se sembraba en el otoño, con las primeras lluvias.",
              nevadas: "Se sembraba con las primeras lluvias del otoño.",
              quemaba: "Lo sembrado en el otoño se cosechaba en la primavera y el verano.",
            },
            apoyo: "El año: se sembraba en el otoño, con las primeras lluvias, y se cosechaba en la primavera y el verano",
            explica: "Se sembraba en el otoño, con las primeras lluvias, y se cosechaba en la primavera y el verano.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "En la boda de Caná, ¿para qué rito eran las tinajas de piedra? Toca la palabra que lo dice.",
            texto: "seis tinajas de piedra para agua, conforme al rito de la [[purificación]] de los judíos",
            apoyo: "Las vasijas de piedra se usaban para la pureza ritual, y en Galilea y en Jerusalén se han hallado talleres y vasijas de piedra de ese tiempo",
            ref: "Juan 2:6",
            explica: "Las tinajas eran «conforme al rito de la purificación de los judíos»: las vasijas de piedra se usaban para la pureza ritual, y en Galilea y en Jerusalén se han hallado talleres y vasijas de piedra de ese tiempo.",
          },
          {
            consigna: "¿Dónde acostó María al niño recién nacido? Toca las palabras que lo dicen.",
            texto: "lo acostó [[en un pesebre]], porque no había lugar para ellos en el mesón",
            apoyo: "El pesebre era el comedero de los animales",
            ref: "Lucas 2:7",
            explica: "María «lo acostó en un pesebre, porque no había lugar para ellos en el mesón». El pesebre era el comedero de los animales, y muchos estudiosos piensan que estaba en la parte baja de la misma casa.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: la parábola del amigo a medianoche",
            ref: "Lucas 11:5-8",
            titulo: "El amigo que llegó a medianoche",
            relato: [
              "Te toca enseñar Lucas 11:5-8 en el estudio bíblico de las damas. Una hermana comenta: Ese vecino exageró; si un amigo me llega a medianoche, que espere a mañana.",
              "Otra añade: Y el que pide es un pesado; ¿por qué no esperó a que amaneciera?",
              "Decides explicar la parábola con las costumbres de su tiempo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué costumbre les explicas primero?",
                opciones: [
                  { texto: "Que recibir mal a un huésped avergonzaba a la familia y al pueblo.", bien: true, explica: "La hospitalidad era un deber y un honor: recibir mal a un huésped era una vergüenza para la familia y para el pueblo." },
                  { texto: "Que en ese tiempo nadie recibía visitas después de que se ponía el sol.", explica: "Es al revés: recibir al que llegaba era un deber y un honor." },
                  { texto: "Que el pan se compraba en tiendas que estaban abiertas toda la noche.", explica: "Es leer con ojos de hoy: el que pide va a la casa del vecino porque no hay pan en la suya." },
                ],
                apoyo: "Paso 2, conocer la costumbre: recibir mal a un huésped era una vergüenza para la familia y para el pueblo",
                explica: "Recibir al que llegaba era un deber y un honor (Lucas 11:5-6).",
              },
              {
                tipo: "situacion",
                pregunta: "¿Por qué al vecino le costaba tanto levantarse a esa hora?",
                opciones: [
                  { texto: "Porque la familia dormía junta en un cuarto, y despertaba a todos.", bien: true, explica: "La familia dormía junta en una sola habitación, y levantarse despertaba a todos." },
                  { texto: "Porque su casa era muy grande y el pan quedaba lejos de su cuarto.", explica: "Las casas sencillas tenían pocas habitaciones: la familia dormía junta en una sola." },
                  { texto: "Porque una ley prohibía abrir la puerta de la casa durante la noche.", explica: "Lo que lo detenía era la casa: la familia dormía junta en una sola habitación, y levantarse despertaba a todos." },
                ],
                apoyo: "Paso 3, ver la casa: la familia dormía junta en una sola habitación, y levantarse despertaba a todos",
                explica: "La casa sencilla tenía pocas habitaciones: la familia dormía junta, y levantarse despertaba a todos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué enseñanza de Jesús les muestras al final?",
                opciones: [
                  { texto: "Si un vecino da por la insistencia, cuánto más dará el Padre.", bien: true, explica: "Es la enseñanza de Jesús: si un vecino da por la insistencia, cuánto más dará el Padre (Lucas 11:13)." },
                  { texto: "Que Dios es como ese vecino: solo da cuando uno lo molesta mucho.", explica: "Jesús no pinta al Padre como el vecino que da de mala gana: si un vecino da por la insistencia, cuánto más dará el Padre." },
                  { texto: "Que conviene tener siempre pan guardado para cuando lleguen visitas.", explica: "La parábola no es un consejo de cocina: enseña a orar con confianza y con perseverancia." },
                ],
                apoyo: "Paso 5, ver la enseñanza de Jesús: si un vecino da por la insistencia, cuánto más dará el Padre (Lucas 11:13)",
                explica: "Por eso se aplica a la oración: orar con confianza y con perseverancia.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 4, entender el pedido: el que pide insiste porque el honor de la hospitalidad está en juego",
                clave: {
                  id: "pr-biblicos-avanzados-5-4-a5-1",
                  tipo: "corta",
                  pregunta: "¿Qué les respondes a las hermanas sobre el que pide pan a medianoche, y qué aplicación les das?",
                  ideas: [
                    { id: "honor", peso: 50, texto: "Que insiste porque el honor de la hospitalidad está en juego: recibir mal a un huésped era una vergüenza.", formas: ["honor", "hospitalidad", "verguenza", "huesped*"] },
                    { id: "orar", peso: 50, texto: "Que hay que orar con confianza y con perseverancia, porque cuánto más dará el Padre.", formas: ["(orar|oremos|orando|oracion|ora|oren) (con|sin) (confianza|perseverancia|insistencia|desmayar|parar|cansarnos)", "persever*", "confianza", "cuanto mas", "seguir orando", "no dej* de orar"] },
                  ],
                  modelo: "Les explico que insiste porque el honor de la hospitalidad está en juego: recibir mal a un huésped era una vergüenza. Y les aplico que debemos orar con confianza y con perseverancia, porque cuánto más dará el Padre.",
                },
              },
            ],
          },
          {
            apoyo: "Con ojos de hoy, romper un techo parece una locura; con ojos de entonces, un techo de barro y ramas se podía abrir y reparar",
            ref: "Marcos 2:4",
            titulo: "Los amigos que abrieron el techo",
            relato: [
              "Enseñas a los niños de la escuela dominical la historia del paralítico de Marcos 2. Un niño dice: ¡Qué locura romper el techo de una casa! Los iban a meter presos.",
              "Otro pregunta cómo pudieron subir hasta arriba cargando a su amigo.",
              "Quieres que vean la escena como la veían los primeros oyentes.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo les explicas el techo de esa casa?",
                opciones: [
                  { texto: "Era plano, de vigas, ramas y barro: se podía abrir y reparar.", bien: true, explica: "Los techos eran planos, de vigas, ramas y barro; un techo así se podía abrir y reparar." },
                  { texto: "Era de tejas inclinadas, y por eso se rompió con mucha facilidad.", explica: "Los techos eran planos, de vigas, ramas y barro." },
                  { texto: "Era de cemento, y abrirlo fue un milagro tan grande como la sanidad.", explica: "Es leer con ojos de hoy: los techos eran de vigas, ramas y barro, y se podían abrir y reparar." },
                ],
                apoyo: "Los techos eran planos, de vigas, ramas y barro, y se subía a ellos por una escalera de afuera",
                explica: "Un techo de barro y ramas se podía abrir y reparar.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo pudieron subir al techo con su amigo?",
                opciones: [
                  { texto: "Por una escalera de afuera, como tenían las casas de entonces.", bien: true, explica: "A los techos se subía por una escalera de afuera." },
                  { texto: "Por dentro de la casa, pasando con cuidado entre toda la gente.", explica: "Lo bajaron por el techo; y a los techos se subía por una escalera de afuera." },
                  { texto: "Trepando por la pared, porque las casas no tenían por dónde subir.", explica: "Las casas tenían una escalera de afuera para subir al techo." },
                ],
                apoyo: "Los techos eran planos, de vigas, ramas y barro, y se subía a ellos por una escalera de afuera",
                explica: "El techo plano también se usaba para trabajar y para orar, y se subía a él por una escalera de afuera.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le dices al niño que pensó que era una locura?",
                opciones: [
                  { texto: "Que hoy parece locura, pero entonces un techo así se abría y reparaba.", bien: true, explica: "Con ojos de hoy, romper un techo parece una locura; con ojos de entonces, un techo de barro y ramas se podía abrir y reparar." },
                  { texto: "Que tiene razón: los amigos hicieron mal en romper el techo de esa casa.", explica: "Es leer la escena con ojos de hoy: un techo de barro y ramas se podía abrir y reparar." },
                  { texto: "Que eso no importa, porque los detalles de las historias no tienen valor.", explica: "Conocer esas costumbres hace vivas las escenas y evita leer la Biblia con los ojos de hoy." },
                ],
                apoyo: "Con ojos de hoy, romper un techo parece una locura; con ojos de entonces, un techo de barro y ramas se podía abrir y reparar",
                explica: "Antes de aplicar un pasaje a hoy, se pregunta qué entendían los primeros oyentes.",
              },
              {
                tipo: "explica",
                apoyo: "Antes de aplicar un pasaje a hoy, pregunta qué entendían los primeros oyentes",
                clave: {
                  id: "pr-biblicos-avanzados-5-4-a5-2",
                  tipo: "corta",
                  pregunta: "¿Cómo ayuda conocer las casas de entonces a entender lo que hicieron los amigos del paralítico?",
                  ideas: [
                    { id: "techo", peso: 50, texto: "Los techos eran planos, de vigas, ramas y barro, y se subía a ellos por una escalera de afuera.", formas: ["plano*", "vigas", "ramas", "barro", "escalera"] },
                    { id: "abrir", peso: 50, texto: "Un techo así se podía abrir y reparar: no era una locura, como parece con ojos de hoy.", formas: ["(podia|podian|puede|pueden) abrir*", "abrir y reparar", "reparar*", "no (era|fue) locura", "ojos de (hoy|entonces)", "primeros oyentes"] },
                  ],
                  modelo: "Los techos eran planos, de vigas, ramas y barro, y se subía a ellos por una escalera de afuera. Un techo así se podía abrir y reparar, así que no era una locura, como parece con ojos de hoy.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una maestra de niños te dice: Voy a enseñar que el dueño del hotel de Belén fue muy malo, porque no les quiso dar una habitación.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que el mesón no era un hotel, sino un hospedaje sencillo o un cuarto de huéspedes.", bien: true, explica: "Con ojos de entonces, el mesón era un lugar sencillo de hospedaje o el cuarto de huéspedes de una casa." },
              { texto: "Que lo enseñe así, porque a los niños les ayuda que la historia tenga un malvado.", explica: "Es leer la escena con ojos de hoy: el mesón no era un hotel con habitaciones." },
              { texto: "Que cuente que el hotel estaba lleno porque los romanos se habían quedado con todo.", explica: "Eso es inventar: con ojos de entonces, el mesón era un lugar sencillo de hospedaje o el cuarto de huéspedes de una casa." },
              { texto: "Que no hable del mesón, porque ese detalle no ayuda en nada a entender la escena.", explica: "Conocer esas costumbres, como el pesebre de Lucas 2:7, hace vivas las escenas." },
            ],
            apoyo: "Con ojos de hoy, el mesón parece un hotel con habitaciones; con ojos de entonces, era un lugar sencillo de hospedaje o el cuarto de huéspedes de una casa",
            ref: "Lucas 2:7",
            explica: "Leer con ojos de hoy hace del mesón un hotel con habitaciones; con ojos de entonces, era un lugar sencillo de hospedaje o el cuarto de huéspedes de una casa.",
          },
          {
            caso: "Un joven de tu grupo de estudio te dice: Los fariseos se lavaban tanto las manos porque eran muy limpios, igual que nosotros con los microbios.",
            pregunta: "¿Qué le explicas?",
            opciones: [
              { texto: "Que para ellos no era solo higiene: también era un asunto de pureza ritual.", bien: true, explica: "Con ojos de hoy, lavarse las manos es solo higiene; con ojos de entonces, también era un asunto de pureza ritual (Marcos 7:3)." },
              { texto: "Que tiene razón: para ellos, lavarse las manos era solamente una cuestión de higiene.", explica: "Es leer con ojos de hoy: con ojos de entonces, también era un asunto de pureza ritual." },
              { texto: "Que en tiempos de Jesús nadie se lavaba las manos antes de comer el pan.", explica: "Sí se lavaban las manos, y con ojos de entonces eso era también un asunto de pureza ritual." },
              { texto: "Que esa costumbre no importa nada para entender lo que pasa en el pasaje.", explica: "Antes de aplicar un pasaje a hoy, se pregunta qué entendían los primeros oyentes." },
            ],
            apoyo: "Con ojos de hoy, lavarse las manos es solo higiene; con ojos de entonces, también era un asunto de pureza ritual (Marcos 7:3)",
            ref: "Marcos 7:3",
            explica: "Antes de aplicar un pasaje a hoy, se pregunta qué entendían los primeros oyentes: para ellos, lavarse las manos también era un asunto de pureza ritual.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Un libro de usos y costumbres de los tiempos bíblicos y un mapa son dos de las mejores herramientas de un maestro",
            clave: {
              id: "pr-biblicos-avanzados-5-4-a7-1",
              tipo: "corta",
              pregunta: "¿Qué pregunta conviene hacerse antes de aplicar un pasaje a hoy, y qué herramientas ayudan a responderla?",
              ideas: [
                { id: "oyentes", peso: 60, texto: "Qué entendían los primeros oyentes.", formas: ["primeros oyentes", "oyentes", "(como|que) entendian", "su tiempo", "ojos de entonces", "en su epoca", "primeros lectores"] },
                { id: "herramientas", peso: 40, texto: "Un libro de usos y costumbres de los tiempos bíblicos y un mapa.", formas: ["usos y costumbres", "libro de (usos|costumbres)", "costumbres", "mapa*"] },
              ],
              modelo: "Conviene preguntar qué entendían los primeros oyentes. Para responderla ayudan un libro de usos y costumbres de los tiempos bíblicos y un mapa, que son dos de las mejores herramientas de un maestro.",
            },
          },
          {
            apoyo: "Conocer esas costumbres, como el pesebre de Lucas 2:7, hace vivas las escenas y evita leer la Biblia con los ojos de hoy en vez de los de su tiempo",
            clave: {
              id: "pr-biblicos-avanzados-5-4-a7-2",
              tipo: "corta",
              pregunta: "¿Qué se gana al conocer las costumbres del tiempo de la Biblia, y qué error se evita? Da un ejemplo.",
              ideas: [
                { id: "vivas", peso: 35, texto: "Las escenas cobran vida y se entienden mejor.", formas: ["cobran vida", "vivas", "se entiende* mejor", "entender mejor", "entendemos mejor"] },
                { id: "evita", peso: 35, texto: "Se evita leer la Biblia con los ojos de hoy, poniendo en ella las costumbres de nuestro tiempo.", formas: ["ojos de hoy", "costumbres de (hoy|ahora)", "nuestro tiempo", "nuestras costumbres", "con los ojos"] },
                { id: "ejemplo", peso: 30, texto: "Por ejemplo: el mesón no era un hotel; un techo de barro se podía abrir; lavarse las manos era también pureza ritual.", formas: ["meson", "hotel", "techo", "pesebre", "tinajas", "manos", "medianoche", "huesped*", "hospitalidad", "paralitico"] },
              ],
              modelo: "Al conocer esas costumbres las escenas cobran vida, y se evita leer la Biblia con los ojos de hoy. Por ejemplo, el mesón no era un hotel con habitaciones, sino un lugar sencillo de hospedaje.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. El mundo religioso judío
    "biblicos-avanzados-5-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Cuántos templos había, y dónde?", reverso: "Uno solo, en Jerusalén.", apoyo: "El templo: había uno solo, en Jerusalén; allí servían los sacerdotes y se ofrecían los sacrificios" },
              { frente: "¿Qué se hacía en la sinagoga?", reverso: "Se leían la ley y los profetas, se oraba y se enseñaba.", apoyo: "allí se leían la ley y los profetas, se oraba y se enseñaba (Hechos 13:15)" },
              { frente: "¿Cuáles eran las tres fiestas de peregrinación?", reverso: "La de los panes sin levadura, la de las semanas y la de los tabernáculos.", apoyo: "tres veces al año los varones subían a Jerusalén, en la fiesta de los panes sin levadura, en la de las semanas y en la de los tabernáculos" },
              { frente: "¿Qué era el Sanedrín?", reverso: "El gran concilio de Jerusalén, presidido por el sumo sacerdote.", apoyo: "El Sanedrín: el gran concilio de Jerusalén, presidido por el sumo sacerdote" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Adónde iba Jesús en el día de reposo, conforme a su costumbre?", reverso: "A la sinagoga, donde se levantaba a leer.", apoyo: "iba a la sinagoga conforme a su costumbre (Lucas 4:16)" },
              { frente: "¿Qué cuenta la inscripción de Teódoto, hallada en Jerusalén en 1913?", reverso: "Que un sacerdote llamado Teódoto construyó una sinagoga para la lectura de la ley.", apoyo: "Una inscripción hallada en Jerusalén en 1913 cuenta que un sacerdote llamado Teódoto construyó una sinagoga para la lectura de la ley y la enseñanza de los mandamientos" },
              { frente: "¿Dónde había sinagogas?", reverso: "Muchas, en cada pueblo y en la diáspora.", apoyo: "La sinagoga: había muchas, en cada pueblo y en la diáspora" },
              { frente: "Según la Misná, escrita hacia el año 200, ¿cuántos miembros tenía el Sanedrín?", reverso: "Setenta y un miembros.", apoyo: "la Misná, escrita hacia el año 200, dice que tenía setenta y un miembros" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Se dice del templo, de la sinagoga o de las fiestas de peregrinación? Lleva cada frase a su grupo.",
            grupos: ["El templo", "La sinagoga", "Las fiestas de peregrinación"],
            frases: [
              { texto: "Había uno solo, en Jerusalén", grupo: 0 },
              { texto: "Allí servían los sacerdotes", grupo: 0 },
              { texto: "Allí se ofrecían los sacrificios", grupo: 0 },
              { texto: "Había muchas, en cada pueblo y en la diáspora", grupo: 1 },
              { texto: "Allí se leían la ley y los profetas", grupo: 1 },
              { texto: "Tres veces al año los varones subían a Jerusalén", grupo: 2 },
              { texto: "Panes sin levadura, semanas y tabernáculos", grupo: 2 },
            ],
            apoyo: "Describir el templo, la sinagoga y las fiestas del mundo religioso judío en tiempos de Jesús",
            ref: "Deuteronomio 16:16",
            explica: "Había un solo templo, en Jerusalén, donde servían los sacerdotes y se ofrecían los sacrificios; sinagogas había muchas, y allí se leían la ley y los profetas; y tres veces al año los varones subían a Jerusalén para las fiestas de los panes sin levadura, de las semanas y de los tabernáculos.",
          },
          {
            consigna: "¿Dónde pasa cada escena: en el templo o en la sinagoga? Lleva cada frase a su grupo.",
            grupos: ["En el templo", "En la sinagoga"],
            frases: [
              { texto: "Un sacerdote ofrece un sacrificio", grupo: 0 },
              { texto: "Los sacerdotes sirven en el único que hay, en Jerusalén", grupo: 0 },
              { texto: "Jesús se levanta a leer el día de reposo", grupo: 1 },
              { texto: "Teódoto construye un lugar para leer la ley", grupo: 1 },
              { texto: "Se leen la ley y los profetas en la diáspora", grupo: 1 },
            ],
            apoyo: "La sinagoga era el lugar de la lectura y la enseñanza de las Escrituras",
            ref: "Lucas 4:16",
            explica: "En el templo, uno solo y en Jerusalén, servían los sacerdotes y se ofrecían los sacrificios. En la sinagoga se leían la ley y los profetas: allí se levantó Jesús a leer, y para eso construyó una Teódoto.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada grupo del tiempo de Jesús con lo que lo distinguía.",
            pares: [
              ["Los fariseos", "Maestros de la ley y de la tradición oral; creían en la resurrección"],
              ["Los saduceos", "Unidos al templo y a los sumos sacerdotes; no creían en la resurrección"],
              ["Los esenios", "Vivían con reglas estrictas de pureza; muchos los relacionan con Qumrán"],
              ["Los zelotes", "Querían echar a Roma, aun por la fuerza"],
              ["Los escribas", "Expertos en copiar y explicar la ley"],
            ],
            apoyo: "Distinguir a los fariseos, los saduceos, los esenios y los zelotes",
            explica: "Los fariseos eran maestros de la ley y de la tradición oral y creían en la resurrección; los saduceos, unidos al templo, no la creían; los esenios vivían con reglas estrictas de pureza; los zelotes querían echar a Roma; y los escribas eran expertos en copiar y explicar la ley, muchos de ellos fariseos.",
          },
          {
            consigna: "Une cada dato con el grupo del que habla la lección.",
            pares: [
              ["Simón, uno de los doce, era de este grupo", "Los zelotes"],
              ["No aparecen en el Nuevo Testamento", "Los esenios"],
              ["Decían que no hay resurrección, ni ángel, ni espíritu", "Los saduceos"],
              ["Guardaban con cuidado la tradición de los ancianos", "Los fariseos"],
            ],
            apoyo: "Los esenios: un grupo que vivía con reglas estrictas de pureza; no aparecen en el Nuevo Testamento, y muchos los relacionan con Qumrán",
            ref: "Lucas 6:15",
            explica: "Simón, uno de los doce, fue llamado el Zelote; los esenios no aparecen en el Nuevo Testamento; los saduceos decían que no hay resurrección, ni ángel, ni espíritu; y los fariseos guardaban con cuidado la tradición de los ancianos.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "¿Qué decían los saduceos que no hay? Toca las palabras que lo dicen.",
            texto: "los saduceos dicen que no hay [[resurrección]], ni [[ángel]], ni [[espíritu]]; pero los fariseos afirman estas cosas",
            apoyo: "Pablo conocía bien a los dos grupos principales",
            ref: "Hechos 23:8",
            explica: "Hechos 23:8 lo dice así: «los saduceos dicen que no hay resurrección, ni ángel, ni espíritu; pero los fariseos afirman estas cosas».",
          },
          {
            consigna: "¿Qué grupo negaba la resurrección y cuál la afirmaba? Toca los nombres de los dos grupos.",
            texto: "[[los saduceos]] dicen que no hay resurrección, ni ángel, ni espíritu; pero [[los fariseos]] afirman estas cosas",
            apoyo: "Por eso, cuando habló de la resurrección ante el concilio, los dos grupos se dividieron (Hechos 23:6-7)",
            ref: "Hechos 23:8",
            explica: "Los saduceos decían que no hay resurrección, ni ángel, ni espíritu, y los fariseos lo afirmaban; por eso, cuando Pablo habló de la resurrección ante el concilio, los dos grupos se dividieron.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: la pregunta de los saduceos sobre la resurrección",
            ref: "Mateo 22:23-33",
            titulo: "La mujer de los siete maridos",
            relato: [
              "En tu clase de jóvenes estudian Mateo 22:23-33. Un joven se ríe: ¡Qué pregunta tan rara! ¿Quién iba a casarse siete veces?",
              "Otro pregunta por qué Jesús no les contestó directamente de quién sería esposa.",
              "Quieres explicar el encuentro a la luz de lo que creía ese grupo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué les explicas primero sobre los saduceos?",
                opciones: [
                  { texto: "Que no creían en la resurrección, y la pregunta era una trampa para ridiculizarla.", bien: true, explica: "Los saduceos no creían en la resurrección, y la pregunta era una trampa para ridiculizarla." },
                  { texto: "Que eran maestros de la tradición oral, y que creían en la resurrección y en los ángeles.", explica: "Así eran los fariseos; los saduceos, unidos al templo, no creían en la resurrección." },
                  { texto: "Que querían echar a Roma aun por la fuerza, y que preguntaban para ganar seguidores.", explica: "Los que querían echar a Roma eran los zelotes; los saduceos no creían en la resurrección." },
                ],
                apoyo: "Paso 2, saber quiénes eran: no creían en la resurrección, y la pregunta era una trampa para ridiculizarla",
                explica: "Los saduceos estaban unidos a las familias de los sumos sacerdotes y al templo, y no creían en la resurrección (Mateo 22:23).",
              },
              {
                tipo: "situacion",
                pregunta: "¿Por qué erraban los saduceos, según Jesús?",
                opciones: [
                  { texto: "Por no conocer las Escrituras ni el poder de Dios.", bien: true, explica: "Jesús les dijo que erraban por no conocer las Escrituras ni el poder de Dios (Mateo 22:29)." },
                  { texto: "Por casarse muchas veces, en contra de la ley de Moisés.", explica: "Jesús no les reprocha eso: erraban por no conocer las Escrituras ni el poder de Dios." },
                  { texto: "Por no lavarse las manos antes de comer, como pedía la tradición.", explica: "Eso era lo que reclamaban los fariseos; a los saduceos Jesús les dijo que no conocían las Escrituras ni el poder de Dios." },
                ],
                apoyo: "Paso 3, ver la respuesta de Jesús: erraban por no conocer las Escrituras ni el poder de Dios (Mateo 22:29)",
                explica: "Erraban por no conocer las Escrituras ni el poder de Dios.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué texto usa Jesús para responderles?",
                opciones: [
                  { texto: "Que Dios es Dios de Abraham, de Isaac y de Jacob: Dios de vivos.", bien: true, explica: "Jesús les recuerda que Dios es Dios de Abraham, de Isaac y de Jacob: Dios de vivos (Mateo 22:32)." },
                  { texto: "Que la palabra del Dios nuestro permanece para siempre, como dice Isaías.", explica: "Es una verdad de la Escritura, pero el texto que Jesús usa aquí es: Dios es Dios de Abraham, de Isaac y de Jacob." },
                  { texto: "Que tres veces al año los varones debían subir a Jerusalén para las fiestas.", explica: "Eso habla de las fiestas de peregrinación; Jesús usa el texto del Dios de Abraham, de Isaac y de Jacob." },
                ],
                apoyo: "Paso 4, notar el texto que usa: Dios es Dios de Abraham, de Isaac y de Jacob, Dios de vivos (Mateo 22:32)",
                explica: "Con ese texto, Jesús muestra que Dios es Dios de vivos; y la gente se admiraba de su doctrina (Mateo 22:33).",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, aplicar: la esperanza de la resurrección descansa en el poder de Dios y en su Palabra",
                clave: {
                  id: "pr-biblicos-avanzados-5-5-a5-1",
                  tipo: "corta",
                  pregunta: "¿Qué buscaban los saduceos con su pregunta, y qué aplicación les das a los jóvenes al terminar?",
                  ideas: [
                    { id: "trampa", peso: 50, negativa: true, texto: "Era una trampa: los saduceos no creían en la resurrección y querían ridiculizarla.", formas: ["trampa", "ridiculiz*", "burlarse", "se burlaban", "(saduceos|ellos) no (creian|aceptaban)", "no creian en la resurreccion"] },
                    { id: "esperanza", peso: 50, texto: "La esperanza de la resurrección descansa en el poder de Dios y en su Palabra.", formas: ["poder de dios", "esperanza de la resurreccion", "(descansa|basa|depende|apoya) (poder|palabra|dios)", "dios de vivos", "su palabra", "las escrituras"] },
                  ],
                  errores: [
                    { id: "fariseos", texto: "Los que no creían en la resurrección eran los saduceos; los fariseos sí creían en ella.", formas: ["fariseos no (creian|aceptaban)"], anula: "trampa" },
                  ],
                  modelo: "Buscaban tenderle una trampa, porque los saduceos no creían en la resurrección y querían ridiculizarla. Para hoy les aplico que la esperanza de la resurrección descansa en el poder de Dios y en su Palabra.",
                },
              },
            ],
          },
          {
            apoyo: "Jesús no despreció la pureza, pero les dijo que no pusieran las tradiciones humanas por encima del mandamiento de Dios (Marcos 7:8)",
            ref: "Marcos 7:3-8",
            titulo: "Las manos sin lavar",
            relato: [
              "En el estudio bíblico de los martes leen Marcos 7. Un hermano comenta: Jesús estaba en contra de la limpieza; los fariseos solo querían que la gente se lavara.",
              "Otra hermana dice: Los fariseos eran todos unos hipócritas, y ya está.",
              "Quieres explicar el encuentro a la luz de lo que creían los fariseos.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué guardaban los fariseos al lavarse las manos, los vasos y los jarros?",
                opciones: [
                  { texto: "La tradición de los ancianos, que ellos guardaban con mucho cuidado.", bien: true, explica: "Los fariseos guardaban con cuidado la tradición de los ancianos: lavarse las manos, los vasos y los jarros." },
                  { texto: "Una orden de los romanos para cuidar la salud de los pueblos del imperio.", explica: "No era una orden de Roma: era la tradición de los ancianos, que los fariseos guardaban con cuidado." },
                  { texto: "Una regla de los zelotes para estar listos para la guerra contra Roma.", explica: "Los zelotes querían echar a Roma; lavarse las manos, los vasos y los jarros era la tradición de los ancianos." },
                ],
                apoyo: "Los fariseos guardaban con cuidado «la tradición de los ancianos»: lavarse las manos, los vasos y los jarros",
                explica: "Los fariseos eran maestros de la ley y de la tradición oral, y guardaban con cuidado la tradición de los ancianos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes al hermano que dijo que Jesús estaba en contra de la limpieza?",
                opciones: [
                  { texto: "Que Jesús no despreció la pureza, sino la tradición puesta sobre el mandamiento.", bien: true, explica: "Jesús no despreció la pureza, pero les dijo que no pusieran las tradiciones humanas por encima del mandamiento de Dios (Marcos 7:8)." },
                  { texto: "Que tiene razón: Jesús enseñó que lavarse las manos no tiene ningún valor para Dios.", explica: "Jesús no despreció la pureza: corrigió que pusieran la tradición por encima del mandamiento de Dios." },
                  { texto: "Que Jesús les pidió lavarse todavía más veces de lo que pedían los mismos fariseos.", explica: "Jesús no pidió más lavados: les dijo que no pusieran las tradiciones humanas por encima del mandamiento de Dios." },
                ],
                apoyo: "Jesús no despreció la pureza, pero les dijo que no pusieran las tradiciones humanas por encima del mandamiento de Dios (Marcos 7:8)",
                explica: "El problema no era la pureza, sino poner las tradiciones humanas por encima del mandamiento de Dios.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes a la hermana que dijo que todos los fariseos eran hipócritas?",
                opciones: [
                  { texto: "Que muchos eran sinceros, y algunos creyeron, como Nicodemo y Pablo.", bien: true, explica: "No conviertas a los fariseos en caricaturas: muchos eran sinceros, y algunos creyeron, como Nicodemo y Pablo." },
                  { texto: "Que tiene razón: ningún fariseo amaba de verdad la ley de Dios, ni uno.", explica: "Es una caricatura: Jesús criticó la hipocresía, no el amor por la ley de Dios." },
                  { texto: "Que los fariseos eran los que no creían en la resurrección ni en los ángeles.", explica: "Eso lo creían los saduceos; los fariseos creían en la resurrección y en los ángeles." },
                ],
                apoyo: "Muchos eran sinceros, y algunos creyeron, como Nicodemo y Pablo",
                explica: "Jesús criticó la hipocresía, no el amor por la ley de Dios.",
              },
              {
                tipo: "explica",
                apoyo: "Amo la Palabra de Dios sin poner mis tradiciones por encima de ella",
                clave: {
                  id: "pr-biblicos-avanzados-5-5-a5-2",
                  tipo: "corta",
                  pregunta: "¿Qué corrigió Jesús a los fariseos en Marcos 7, y qué aplicación sacas para nuestra iglesia hoy?",
                  ideas: [
                    { id: "tradicion", peso: 50, negativa: true, texto: "No despreció la pureza, pero les dijo que no pusieran las tradiciones humanas por encima del mandamiento de Dios.", formas: ["tradicion* (humanas|humana|hombres)", "(encima|sobre|antes) mandamiento", "(encima|sobre|antes) (palabra|ley)", "no despreci* pureza"] },
                    { id: "hoy", peso: 50, negativa: true, texto: "Que no pongamos nuestras tradiciones por encima de la Palabra de Dios.", formas: ["(mis|nuestras|sus) (tradiciones|costumbres)", "(encima|sobre|antes) (palabra|biblia)", "(amar|amo|amemos|amamos) palabra"] },
                  ],
                  errores: [
                    { id: "encima", texto: "Las tradiciones no van por encima del mandamiento de Dios.", formas: ["(poner|pongamos|ponemos|ponga|pongan) tradiciones encima"], anula: "hoy" },
                  ],
                  modelo: "Jesús no despreció la pureza, pero les dijo que no pusieran las tradiciones humanas por encima del mandamiento de Dios. Para hoy aplico que no pongamos nuestras tradiciones por encima de la Palabra de Dios.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un maestro de jóvenes te dice: Voy a enseñar que los fariseos eran todos unos hipócritas que odiaban la ley de Dios.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que no los haga caricaturas: muchos eran sinceros, y algunos creyeron.", bien: true, explica: "No conviertas a los fariseos en caricaturas. Muchos eran sinceros, y algunos creyeron, como Nicodemo y Pablo." },
              { texto: "Que lo enseñe así, porque los fariseos eran los enemigos de Jesús y nada más.", explica: "Es una caricatura: muchos eran sinceros, y algunos creyeron, como Nicodemo y Pablo." },
              { texto: "Que mejor enseñe que eran los que negaban la resurrección y los ángeles.", explica: "Eso lo decían los saduceos; los fariseos creían en la resurrección y en los ángeles." },
              { texto: "Que no hable de los fariseos, porque conocerlos no aclara nada de los evangelios.", explica: "Conocer a los grupos judíos aclara muchos pasajes de los evangelios." },
            ],
            apoyo: "No conviertas a los fariseos en caricaturas",
            explica: "Jesús criticó la hipocresía, no el amor por la ley de Dios; muchos fariseos eran sinceros, y algunos creyeron, como Nicodemo y Pablo.",
          },
          {
            caso: "Una hermana de tu clase te dice: Si Jesús criticaba a los fariseos, entonces amar mucho la ley de Dios es cosa de fariseos.",
            pregunta: "¿Qué le explicas?",
            opciones: [
              { texto: "Que Jesús criticó la hipocresía, no el amor por la ley de Dios.", bien: true, explica: "Jesús criticó la hipocresía, no el amor por la ley de Dios." },
              { texto: "Que tiene razón: lo mejor es no prestar tanta atención a la ley de Dios.", explica: "Jesús no criticó el amor por la ley de Dios, sino la hipocresía." },
              { texto: "Que Jesús criticaba a los fariseos porque no creían en los ángeles.", explica: "Los fariseos sí creían en la resurrección y en los ángeles; los que no creían eran los saduceos." },
              { texto: "Que los fariseos no conocían la ley, porque nunca iban a la sinagoga.", explica: "Los fariseos eran maestros de la ley y de la tradición oral, muy respetados por el pueblo." },
            ],
            apoyo: "Jesús criticó la hipocresía, no el amor por la ley de Dios",
            explica: "Jesús criticó la hipocresía, no el amor por la ley de Dios. Los fariseos eran maestros de la ley, y muchos eran sinceros.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 1,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Los saduceos: unidos a las familias de los sumos sacerdotes y al templo; no creían en la resurrección (Mateo 22:23)",
            ref: "Hechos 23:8",
            clave: {
              id: "pr-biblicos-avanzados-5-5-a7-1",
              tipo: "corta",
              pregunta: "¿En qué se diferenciaban los fariseos y los saduceos?",
              ideas: [
                { id: "fariseos", peso: 50, texto: "Los fariseos eran maestros de la ley y de la tradición oral, y creían en la resurrección y en los ángeles.", formas: ["fariseos (creian|afirmaban|aceptaban)", "tradicion oral", "tradicion de los ancianos", "maestros de la ley", "fariseos (eran|fueron) maestros"] },
                { id: "saduceos", peso: 50, negativa: true, texto: "Los saduceos estaban unidos a las familias de los sumos sacerdotes y al templo, y no creían en la resurrección.", formas: ["saduceos no (creian|aceptaban|afirmaban)", "saduceos (negaban|rechazaban)", "(unidos|ligados|cercanos) al templo", "sumos sacerdotes", "familias de los sumos"] },
              ],
              errores: [
                { id: "f-no", texto: "Los fariseos sí creían en la resurrección y en los ángeles.", formas: ["fariseos no (creian|aceptaban|afirmaban)", "fariseos (negaban|rechazaban)"], anula: "fariseos" },
                { id: "s-si", texto: "Los saduceos no creían en la resurrección.", formas: ["saduceos (creian|afirmaban|aceptaban) resurreccion", "saduceos (si|tambien) (creian|afirmaban|aceptaban)"], anula: "saduceos" },
              ],
              modelo: "Los fariseos eran maestros de la ley y de la tradición oral, y creían en la resurrección y en los ángeles. Los saduceos estaban unidos a las familias de los sumos sacerdotes y al templo, y no creían en la resurrección.",
            },
          },
          {
            apoyo: "Los zelotes: querían echar a Roma, aun por la fuerza; uno de los doce fue Simón, llamado el Zelote (Lucas 6:15)",
            ref: "Lucas 6:15",
            clave: {
              id: "pr-biblicos-avanzados-5-5-a7-2",
              tipo: "corta",
              pregunta: "¿Quiénes eran los esenios y los zelotes, según la lección?",
              ideas: [
                { id: "esenios", peso: 50, texto: "Los esenios vivían con reglas estrictas de pureza; no aparecen en el Nuevo Testamento, y muchos los relacionan con Qumrán.", formas: ["pureza", "reglas estrictas", "qumran", "no aparecen"] },
                { id: "zelotes", peso: 50, texto: "Los zelotes querían echar a Roma, aun por la fuerza; uno de los doce fue Simón el Zelote.", formas: ["(echar|sacar|expulsar|contra) roma", "(echar|sacar|expulsar|contra) romanos", "por la fuerza", "simon"] },
              ],
              errores: [
                { id: "esenios-nt", texto: "Los esenios no aparecen en el Nuevo Testamento.", formas: ["esenios aparecen", "aparecen nuevo testamento", "aparecen evangelios"], anula: "esenios" },
                { id: "qumran", texto: "Muchos relacionan a los esenios con Qumrán, pero la lección no dice más que eso.", formas: ["esenios (escribieron|vivian|vivieron) qumran", "esenios escribieron rollos"] },
              ],
              modelo: "Los esenios eran un grupo que vivía con reglas estrictas de pureza; no aparecen en el Nuevo Testamento, y muchos los relacionan con Qumrán. Los zelotes querían echar a Roma, aun por la fuerza; uno de los doce fue Simón el Zelote.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Los hallazgos del Nuevo Testamento
    "biblicos-avanzados-5-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué título lleva Poncio Pilato en la piedra hallada en Cesarea?", reverso: "El de prefecto de Judea.", apoyo: "Poncio Pilato con el título de prefecto de Judea" },
              { frente: "¿Qué es un osario?", reverso: "Una caja de piedra para los huesos.", apoyo: "En 1990 se halló en Jerusalén un osario, una caja de piedra para los huesos, con el nombre de José hijo de Caifás" },
              { frente: "¿Qué se excavó junto a la iglesia de Santa Ana, en Jerusalén?", reverso: "Dos estanques separados por un dique.", apoyo: "Junto a la iglesia de Santa Ana, en Jerusalén, se excavaron dos estanques separados por un dique" },
              { frente: "¿Qué apareció en 2004 en la Ciudad de David?", reverso: "Las gradas de un gran estanque del tiempo de Jesús.", apoyo: "En 2004, durante unas obras, aparecieron las gradas de un gran estanque del tiempo de Jesús en la Ciudad de David" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Dónde y cuándo apareció la piedra de Pilato?", reverso: "En el teatro de Cesarea, en 1961, usada como escalón.", apoyo: "La piedra de Pilato apareció en 1961 en el teatro de Cesarea, usada como escalón" },
              { frente: "¿Qué tiene de especial la sinagoga de Magdala, hallada en 2009?", reverso: "Es la primera del tiempo del segundo templo hallada en Galilea.", apoyo: "La sinagoga de Magdala, hallada en 2009, es la primera del tiempo del segundo templo hallada en Galilea" },
              { frente: "¿Qué nombre lleva el osario hallado en Jerusalén en 1990?", reverso: "José hijo de Caifás.", apoyo: "En 1990 se halló en Jerusalén un osario, una caja de piedra para los huesos, con el nombre de José hijo de Caifás" },
              { frente: "¿A quién nombra la carta de Claudio hallada en Delfos?", reverso: "A Galión, procónsul de Acaya hacia el 51 y el 52.", apoyo: "Galión, procónsul de Acaya hacia el 51 y el 52" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que se sabe de la piedra de Pilato.",
            texto: "La piedra de Pilato apareció en 1961 en el [[teatro]] de Cesarea, usada como [[escalón]]; lleva el nombre de Poncio Pilato y su título de [[prefecto]] de Judea.",
            distractores: ["templo", "altar", "rey"],
            errores: {
              templo: "La piedra de Pilato apareció en el teatro de Cesarea.",
              altar: "En el teatro de Cesarea la piedra estaba usada como escalón.",
              rey: "La piedra lleva el título de prefecto de Judea.",
            },
            apoyo: "La piedra de Pilato apareció en 1961 en el teatro de Cesarea, usada como escalón; lleva el nombre de Poncio Pilato y su título de prefecto de Judea, con algunas letras perdidas",
            ref: "Lucas 3:1",
            explica: "La piedra de Pilato apareció en 1961 en el teatro de Cesarea, usada como escalón, y lleva el nombre de Poncio Pilato con su título de prefecto de Judea, aunque con algunas letras perdidas.",
          },
          {
            consigna: "Completa lo que se halló en Magdala.",
            texto: "La sinagoga de Magdala, hallada en 2009, es la primera del tiempo del segundo templo hallada en [[Galilea]], y tiene una piedra [[labrada]] con un candelabro de siete [[brazos]].",
            distractores: ["Egipto", "preciosa", "pisos"],
            errores: {
              Egipto: "La sinagoga de Magdala es la primera del tiempo del segundo templo hallada en Galilea.",
              preciosa: "Tiene una piedra labrada con un candelabro de siete brazos.",
              pisos: "El candelabro labrado en la piedra es de siete brazos.",
            },
            apoyo: "La sinagoga de Magdala, hallada en 2009, es la primera del tiempo del segundo templo hallada en Galilea, y tiene una piedra labrada con un candelabro de siete brazos",
            ref: "Lucas 4:16",
            explica: "La sinagoga de Magdala, hallada en 2009, es la primera del tiempo del segundo templo hallada en Galilea, y tiene una piedra labrada con un candelabro de siete brazos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre el osario de Caifás y el estanque de Siloé: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El osario hallado en Jerusalén en 1990 lleva el nombre de José hijo de Caifás.", verdad: true, explica: "Así es; y es probable que sea el del sumo sacerdote, aunque no es seguro.", apoyo: "En 1990 se halló en Jerusalén un osario, una caja de piedra para los huesos, con el nombre de José hijo de Caifás" },
              { texto: "Un osario es un altar de piedra donde se ofrecían los sacrificios.", verdad: false, explica: "Un osario es una caja de piedra para los huesos.", apoyo: "un osario, una caja de piedra para los huesos" },
              { texto: "Las gradas del gran estanque aparecieron en 2004, durante unas obras.", verdad: true, explica: "En 2004, durante unas obras, aparecieron las gradas de un gran estanque del tiempo de Jesús en la Ciudad de David.", apoyo: "En 2004, durante unas obras, aparecieron las gradas de un gran estanque del tiempo de Jesús en la Ciudad de David" },
            ],
          },
          {
            consigna: "Sobre otros hallazgos del Nuevo Testamento: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La carta de Claudio hallada en Delfos nombra a Galión, procónsul de Acaya.", verdad: true, explica: "La carta de Claudio en Delfos nombra a Galión, procónsul de Acaya hacia el 51 y el 52 (Hechos 18:12).", apoyo: "Galión, procónsul de Acaya hacia el 51 y el 52", ref: "Hechos 18:12" },
              { texto: "La sinagoga de Magdala es de después del año 70.", verdad: false, explica: "Es una sinagoga del siglo primero, anterior al año 70.", apoyo: "Una sinagoga del siglo primero, anterior al año 70" },
              { texto: "Junto a la iglesia de Santa Ana se excavó un solo estanque.", verdad: false, explica: "Se excavaron dos estanques separados por un dique.", apoyo: "Junto a la iglesia de Santa Ana, en Jerusalén, se excavaron dos estanques separados por un dique" },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un dato confirmado o algo que se discute? Lleva cada frase a su grupo.",
            grupos: ["Dato confirmado", "Se discute"],
            frases: [
              { texto: "Pilato fue prefecto de Judea", grupo: 0 },
              { texto: "Un osario lleva el nombre de José hijo de Caifás", grupo: 0 },
              { texto: "Junto a Santa Ana se excavaron dos estanques con un dique", grupo: 0 },
              { texto: "Que el osario de Caifás fuera del sumo sacerdote", grupo: 1 },
              { texto: "Que el estanque de 2004 sea el Siloé de Juan 9", grupo: 1 },
              { texto: "Cómo eran exactamente los cinco pórticos de Betesda", grupo: 1 },
            ],
            apoyo: "Unos datos están confirmados, como el título de Pilato, y otros se discuten, como los cinco pórticos",
            explica: "Están confirmados el título de Pilato, el nombre del osario y los dos estanques con su dique. Se discute si el osario fue del sumo sacerdote, si el estanque de 2004 es el Siloé de Juan 9 y cómo eran los cinco pórticos.",
          },
          {
            consigna: "¿Se sabe por el hallazgo o puede ser, pero no es seguro? Lleva cada frase a su grupo.",
            grupos: ["Se sabe por el hallazgo", "Puede ser, pero no es seguro"],
            frases: [
              { texto: "La sinagoga de Magdala es del siglo primero", grupo: 0 },
              { texto: "La piedra de Pilato lleva su título de prefecto", grupo: 0 },
              { texto: "En 2004 aparecieron las gradas de un gran estanque", grupo: 0 },
              { texto: "Que la sinagoga de Teódoto sea la de los libertos", grupo: 1 },
              { texto: "Que el osario de Caifás sea el del sumo sacerdote", grupo: 1 },
              { texto: "Que los cuatro lados y el dique expliquen los cinco pórticos", grupo: 1 },
            ],
            apoyo: "Una conjetura: que la sinagoga de Teódoto sea la de los libertos de Hechos 6:9; puede ser, pero no se sabe",
            explica: "Se sabe por el hallazgo que la sinagoga de Magdala es del siglo primero, que la piedra lleva el título de Pilato y que en 2004 aparecieron las gradas de un estanque. Puede ser, pero no es seguro, que la sinagoga de Teódoto sea la de los libertos, que el osario sea del sumo sacerdote y que el dique explique los pórticos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Cómo se une cada idea sobre el osario de Caifás? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "osario", texto: "El osario de Caifás", x: 50, y: 12 },
              { id: "lugar", texto: "Jerusalén, 1990", x: 12, y: 50 },
              { id: "nombre", texto: "José hijo de Caifás", x: 88, y: 50 },
              { id: "texto", texto: "Mateo 26:57", x: 20, y: 88 },
              { id: "duda", texto: "Que sea del sumo sacerdote", x: 80, y: 88 },
            ],
            enlaces: [
              { de: "osario", a: "lugar", relacion: "se halló en" },
              { de: "osario", a: "nombre", relacion: "lleva el nombre de" },
              { de: "osario", a: "texto", relacion: "ilumina el texto de" },
              { de: "osario", a: "duda", relacion: "es probable, no seguro" },
            ],
            distractores: ["lo prueba todo", "lo contradice"],
            apoyo: "El osario de Caifás probablemente fue del sumo sacerdote, pero no es seguro",
            ref: "Mateo 26:57",
            explica: "El osario se halló en Jerusalén en 1990 y lleva el nombre de José hijo de Caifás; ilumina Mateo 26:57, y es probable, aunque no seguro, que fuera del sumo sacerdote.",
          },
          {
            consigna: "¿Cómo se une cada idea sobre el estanque de Siloé? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "estanque", texto: "El estanque de Siloé", x: 50, y: 12 },
              { id: "gradas", texto: "Gradas halladas en 2004", x: 12, y: 50 },
              { id: "texto", texto: "Juan 9:7", x: 88, y: 50 },
              { id: "duda", texto: "Que sea el de Juan 9", x: 20, y: 88 },
              { id: "centro", texto: "Cristo, el centro", x: 80, y: 88 },
            ],
            enlaces: [
              { de: "estanque", a: "gradas", relacion: "lo que apareció" },
              { de: "estanque", a: "texto", relacion: "el texto que ilumina" },
              { de: "estanque", a: "duda", relacion: "lo que se discute" },
              { de: "texto", a: "centro", relacion: "lleva la atención a" },
            ],
            distractores: ["lo que lo prueba todo", "lo que lo niega"],
            apoyo: "Que el estanque hallado en 2004 sea el Siloé de Juan 9 es lo más aceptado, aunque se discute",
            ref: "Juan 9:7",
            explica: "En 2004 aparecieron las gradas de un gran estanque del tiempo de Jesús; ilumina Juan 9:7; se discute si es el Siloé de Juan 9, aunque es lo más aceptado; y el relato lleva la atención a Cristo, que es el centro.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Ejemplo resuelto: enseñar Juan 5 con el estanque de Betesda",
            ref: "Juan 5:2",
            situacion: "Preparas la clase de adultos de la escuela dominical sobre Juan 5:1-9, el hombre enfermo junto al estanque de Betesda. Tienes fotos de las excavaciones.",
            escenas: [
              {
                id: "e1",
                narra: "Llega la hora de empezar la clase.",
                pregunta: "¿Cómo empiezas?",
                opciones: [
                  { texto: "Leemos juntos Juan 5:1-9 y vemos la escena.", valor: 2, explica: "Paso 1, leer Juan 5:1-9: un hombre enfermo desde hacía treinta y ocho años junto al estanque.", siguiente: "e2" },
                  { texto: "Muestro primero todas las fotos de la excavación.", valor: 1, explica: "Las fotos ayudan, pero el pasaje va primero: los hallazgos no son el centro.", siguiente: "e2" },
                  { texto: "Hablo media hora de arqueología antes de abrir la Biblia.", valor: 0, explica: "Los hallazgos no son el centro: el centro es Cristo, y la clase empieza por el pasaje.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Varios alumnos miran el reloj: todavía no han leído el pasaje.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Abro la Biblia y leemos juntos Juan 5:1-9.", valor: 2, explica: "Todavía se puede volver al pasaje: los hallazgos sirven al texto, no al revés.", siguiente: "e2" },
                  { texto: "Sigo con la arqueología, que es lo más interesante.", valor: 0, explica: "Los hallazgos no son el centro: el centro es Cristo.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Un alumno pregunta: ¿Y se encontró de verdad ese estanque de los cinco pórticos?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que se hallaron dos estanques con un dique, y que los pórticos se discuten.", valor: 2, explica: "Junto a Santa Ana se excavaron dos estanques separados por un dique; cómo eran exactamente los cinco pórticos se discute." },
                  { texto: "Que sí se halló, pero no le doy más detalles para no complicar la clase.", valor: 1, explica: "Es verdad que se halló, pero conviene decir con honestidad lo que se discute: cómo eran los cinco pórticos." },
                  { texto: "Que sí: se hallaron enteros los cinco pórticos, tal como los describe Juan 5.", valor: 0, explica: "Los cinco pórticos de Betesda son una interpretación de los restos, no un hallazgo indiscutido." },
                ],
              },
              {
                id: "e3",
                narra: "Faltan diez minutos para terminar.",
                pregunta: "¿Con qué cierras?",
                opciones: [
                  { texto: "Con Jesús, que sanó al que nadie ayudaba a meterse en el agua.", valor: 2, explica: "Paso 5, volver al centro del relato: Jesús sanó al que nadie ayudaba a meterse en el agua (Juan 5:7-8)." },
                  { texto: "Con un resumen de lo que se halló junto a Santa Ana.", valor: 1, explica: "El resumen ayuda, pero el centro es Cristo: cierra con el que sanó al enfermo." },
                  { texto: "Con más detalles de cómo se excavaron los estanques de Jerusalén.", valor: 0, explica: "Los hallazgos no son el centro: lleva la atención al que sanó, enseñó, murió y resucitó." },
                ],
              },
            ],
          },
          {
            apoyo: "Los hallazgos no son el centro: el centro es Cristo",
            ref: "Juan 9:7",
            situacion: "En el grupo de jóvenes estudian Juan 9, el ciego al que Jesús le dijo que se lavara en el estanque de Siloé. Quieres usar el hallazgo de 2004.",
            escenas: [
              {
                id: "e1",
                narra: "Un joven pregunta si el estanque de Siloé existió de verdad.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que en 2004 aparecieron las gradas de un gran estanque de ese tiempo.", valor: 2, explica: "En 2004, durante unas obras, aparecieron las gradas de un gran estanque del tiempo de Jesús en la Ciudad de David.", siguiente: "e2" },
                  { texto: "Que sí existió, sin más, porque lo dice la Biblia.", valor: 1, explica: "Es verdad, pero el hallazgo ayuda a ver que el evangelio sucedió en lugares reales.", siguiente: "e2" },
                  { texto: "Que eso no importa, porque la arqueología no le sirve para nada a la iglesia.", valor: 0, explica: "Cada hallazgo hace más concreta la historia y nos recuerda que Jesús caminó por lugares reales.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "El joven se queda con la duda y deja de participar.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le cuento del estanque que apareció en 2004, durante unas obras.", valor: 2, explica: "Todavía se puede responder: en 2004 aparecieron las gradas de un gran estanque del tiempo de Jesús.", siguiente: "e2" },
                  { texto: "Sigo con la clase sin volver a su pregunta, para no perder tiempo.", valor: 0, explica: "Su pregunta era una buena ocasión para mostrar que Jesús caminó por lugares reales.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Otro joven dice: Entonces ya está probado que ese es el estanque de Juan 9.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que es lo más aceptado, aunque algunos estudiosos lo discuten.", valor: 2, explica: "Que el estanque hallado en 2004 sea el Siloé de Juan 9 es lo más aceptado, aunque se discute." },
                  { texto: "Que muchos lo creen, sin decirle que también se discute.", valor: 1, explica: "Es cierto que muchos lo identifican con el Siloé de Juan 9, pero el buen maestro dice también lo que se discute." },
                  { texto: "Que sí, que está probado y que nadie tiene ninguna duda de eso.", valor: 0, explica: "Muchos lo identifican con el Siloé de Juan 9, aunque algunos estudiosos lo discuten." },
                ],
              },
              {
                id: "e3",
                narra: "Ya casi termina la reunión.",
                pregunta: "¿Hacia dónde llevas la atención?",
                opciones: [
                  { texto: "Hacia Cristo, que sanó, enseñó, murió y resucitó.", valor: 2, explica: "Los hallazgos no son el centro: el centro es Cristo, el que sanó, enseñó, murió y resucitó." },
                  { texto: "Hacia la arqueología de Jerusalén, para la próxima reunión.", valor: 1, explica: "Puede servir otro día, pero el centro sigue siendo Cristo." },
                  { texto: "Hacia el estanque, que es lo más importante del relato.", valor: 0, explica: "El estanque no es el centro: el centro es Cristo." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a7",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Úsalos para que la clase vea que el evangelio sucedió en lugares reales, y después lleva la atención al que sanó, enseñó, murió y resucitó",
            clave: {
              id: "pr-biblicos-avanzados-5-6-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo usarías un hallazgo del Nuevo Testamento al enseñar un pasaje de los evangelios? Da un ejemplo.",
              ideas: [
                { id: "lugares", peso: 35, texto: "Para que la clase vea que el evangelio sucedió en lugares reales.", formas: ["lugares reales", "historia real", "sucedio realmente", "sucedio de verdad", "paso de verdad", "lugares (verdaderos|concretos)", "mas concreta", "es real"] },
                { id: "honesto", peso: 30, texto: "Diciendo con honestidad lo que muestra y lo que se discute.", formas: ["lo que muestra", "lo que se discute", "se discute", "honest*", "no es seguro", "confirmado"] },
                { id: "centro", peso: 35, texto: "Y llevando después la atención a Cristo, que es el centro.", formas: ["el centro", "(cristo|jesus) centro", "atencion (a|al|en) (cristo|jesus)", "llev* (a|al) (cristo|jesus)", "que sano", "murio y resucito"] },
              ],
              errores: [
                { id: "prueba", texto: "Los hallazgos no prueban todo: se dice lo que muestran y lo que se discute.", formas: ["(prueban|prueba|demuestran|demuestra) todo"], anula: "honesto" },
              ],
              modelo: "Lo usaría para que la clase vea que el evangelio sucedió en lugares reales, como el estanque de Betesda. Diría con honestidad lo que muestra y lo que se discute, y después llevaría la atención a Cristo, que es el centro.",
            },
          },
          {
            apoyo: "Los hallazgos no son el centro: el centro es Cristo",
            clave: {
              id: "pr-biblicos-avanzados-5-6-a7-2",
              tipo: "corta",
              pregunta: "Un compañero dice que, como los hallazgos son tan interesantes, la clase debería girar en torno a ellos. ¿Qué le respondes?",
              ideas: [
                { id: "centro", peso: 50, texto: "Que los hallazgos no son el centro: el centro es Cristo.", formas: ["no son el centro", "(cristo|jesus) centro", "centro (es|sigue) (cristo|jesus|el)", "atencion (a|al|en) (cristo|jesus)", "llev* (a|al) (cristo|jesus)", "que sano", "murio y resucito"] },
                { id: "lugares", peso: 50, texto: "Que sirven para que la clase vea que el evangelio sucedió en lugares reales.", formas: ["lugares reales", "historia real", "sucedio realmente", "sucedio de verdad", "paso de verdad", "lugares (verdaderos|concretos)", "mas concreta"] },
              ],
              errores: [
                { id: "centro-hallazgos", texto: "Los hallazgos no son el centro: el centro es Cristo.", formas: ["hallazgos (son|serian) centro", "(arqueologia|hallazgo) (es|seria) centro"], anula: "centro" },
              ],
              modelo: "Le respondo que los hallazgos no son el centro: el centro es Cristo. Sirven para que la clase vea que el evangelio sucedió en lugares reales, y después se lleva la atención al que sanó, enseñó, murió y resucitó.",
            },
          },
        ],
      },
    ],
  },
};
