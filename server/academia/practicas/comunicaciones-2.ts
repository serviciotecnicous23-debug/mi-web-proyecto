/**
 * Las prácticas de la materia `comunicaciones-2` (especialidad «Comunicaciones y medios»): «Radio cristiana». Hechas
 * solo con lo que dice cada lección (server/academia/contenido/comunicaciones-2.ts), con la guía de
 * docs/academia-practicas.md.
 *
 * Todo se mira desde quien produce o conduce un programa en la radio de su iglesia. Las lecciones no marcan nada por
 * confirmar. De las licencias de la música, de la FCC y de los patrocinadores solo se pregunta lo que la lección afirma
 * (la lección es una guía general, no un consejo legal), sin datos legales propios. El oyente en crisis se practica con
 * los pasos de la lección, con el 988 y el 911 tal como ella los dice. Para no repetir «Homilética» ni «Consejería
 * básica», Nehemías 8:8 y Santiago 1:19 no se practican como pasaje para tocar; Tito 3:1 sí, pero con otras palabras
 * marcadas que las de «Administración».
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_COMUNICACIONES_2: PracticasMateria = {
  materia: "comunicaciones-2",
  mision: {
    titulo: "Al aire, para que se oiga la buena noticia",
    intro:
      "Tu iglesia quiere su propia radio, y el pastor te pidió que ayudes a ponerla en marcha y a conducir uno de sus programas. Vas a recorrer todo el camino: entender por qué la radio sirve al evangelio y elegir la clase de radio que conviene; preparar tu voz y tus mensajes; armar la programación de cada día; poner en regla la música; obedecer las reglas de una emisora no comercial y responder a sus patrocinadores, y atender a los oyentes, también al que llama en crisis. Repasa las seis lecciones para tener lista cada respuesta.",
    cierre:
      "Ya sabes usar la radio para el evangelio: elegir la radio que le conviene a tu iglesia, hablar con claridad y calidez, darle a cada programa su hora, pagar lo que se usa, obedecer las reglas como parte del testimonio y escuchar a cada oyente. «Así que la fe es por el oír, y el oír, por la palabra de Dios».",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La radio al servicio del evangelio
    "comunicaciones-2-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Romanos 10:14, ¿qué hace falta para que oigan?", reverso: "Que haya quien les predique.", apoyo: "nadie oye si no hay quien predique" },
              { frente: "¿Qué tiene que ver la radio con Romanos 10:17?", reverso: "La fe es por el oír, y la radio es un medio para oír.", apoyo: "La radio es un medio para oír" },
              { frente: "¿Adónde llega la radio, según la lección?", reverso: "A la cocina, al auto, al trabajo y al teléfono.", apoyo: "La radio llega a la cocina, al auto, al trabajo y al teléfono" },
              { frente: "¿Quiénes escuchan la radio mientras hacen otra cosa?", reverso: "Muchas personas que nunca entrarían a una iglesia.", apoyo: "Muchas personas que nunca entrarían a una iglesia escuchan una canción, una oración o una palabra de esperanza mientras hacen otra cosa" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿A quiénes celebra Pablo en Romanos 10:15?", reverso: "A los mensajeros, los que anuncian la paz y las buenas nuevas.", apoyo: "Y celebra a los mensajeros" },
              { frente: "Según el Salmo 19:4, ¿dónde hablan de Dios los cielos?", reverso: "En todo el mundo: su voz salió por toda la tierra.", apoyo: "Los cielos hablan de Dios en todo el mundo" },
              { frente: "¿Qué sigue siendo la radio para el evangelio?", reverso: "Una gran herramienta.", apoyo: "Por eso la radio sigue siendo una gran herramienta para el evangelio" },
              { frente: "Si la fe viene por el oír, ¿qué hace falta?", reverso: "Que alguien hable.", apoyo: "La fe viene por el oír: alguien tiene que hablar" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Pablo celebra a los mensajeros. ¿Qué anuncian? Toca las palabras que lo dicen.",
            texto: "¡Cuán hermosos son los pies de los que anuncian la [[paz]], de los que anuncian [[buenas nuevas]]!",
            apoyo: "Y celebra a los mensajeros",
            ref: "Romanos 10:15",
            explica: "Pablo celebra a los mensajeros: «¡Cuán hermosos son los pies de los que anuncian la paz, de los que anuncian buenas nuevas!». La fe viene por el oír: alguien tiene que hablar.",
          },
          {
            consigna: "La fe es por el oír. Y el oír, ¿por qué viene? Toca las palabras que lo dicen.",
            texto: "Así que la fe es por el oír, y el oír, por la [[palabra de Dios]]",
            apoyo: "La radio es un medio para oír",
            ref: "Romanos 10:17",
            explica: "«Así que la fe es por el oír, y el oír, por la palabra de Dios». La radio es un medio para oír.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada fecha o nombre con lo que cuenta la lección.",
            pares: [
              ["2 de enero de 1921", "KDKA transmite el culto vespertino de una iglesia episcopal"],
              ["25 de diciembre de 1931", "HCJB sale al aire en Quito, Ecuador"],
              ["Clarence Jones", "El misionero que fundó HCJB"],
              ["Hoy", "Radios por internet que se escuchan en el teléfono"],
            ],
            apoyo: "El 25 de diciembre de 1931 salió al aire HCJB, en Quito, Ecuador, fundada por el misionero Clarence Jones",
            explica: "El 2 de enero de 1921, KDKA de Pittsburgh transmitió el culto vespertino de la iglesia episcopal del Calvario; el 25 de diciembre de 1931 salió al aire HCJB, en Quito, fundada por el misionero Clarence Jones; y hoy hay radios por internet que se escuchan en el teléfono.",
          },
          {
            consigna: "Une cada uno con lo que dice de él la lección.",
            pares: [
              ["KDKA", "La emisora de Pittsburgh que transmitió un culto en 1921"],
              ["La iglesia episcopal del Calvario", "Su culto vespertino se transmitió por radio"],
              ["HCJB", "Una de las primeras radios misioneras, que llegó a muchos países"],
              ["Quito, Ecuador", "La ciudad donde HCJB salió al aire en 1931"],
            ],
            apoyo: "El 2 de enero de 1921, la emisora KDKA de Pittsburgh transmitió el culto vespertino de la iglesia episcopal del Calvario, una de las primeras transmisiones religiosas por radio",
            explica: "KDKA, de Pittsburgh, transmitió en 1921 el culto vespertino de la iglesia episcopal del Calvario. HCJB salió al aire en 1931 en Quito, Ecuador: una de las primeras radios misioneras, que llegó a muchos países.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre cómo empezó la radio cristiana: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En 1921, la emisora KDKA de Pittsburgh transmitió el culto vespertino de una iglesia.", verdad: true, explica: "Fue el culto de la iglesia episcopal del Calvario, el 2 de enero de 1921: una de las primeras transmisiones religiosas por radio.", apoyo: "una de las primeras transmisiones religiosas por radio" },
              { texto: "HCJB salió al aire en Pittsburgh, fundada por un pastor de esa ciudad.", verdad: false, explica: "HCJB salió al aire el 25 de diciembre de 1931 en Quito, Ecuador, fundada por el misionero Clarence Jones.", apoyo: "El 25 de diciembre de 1931 salió al aire HCJB, en Quito, Ecuador, fundada por el misionero Clarence Jones" },
              { texto: "HCJB fue una de las primeras radios misioneras y llegó a muchos países.", verdad: true, explica: "Así lo cuenta la lección: salió al aire en Quito en 1931 y llegó a muchos países.", apoyo: "una de las primeras radios misioneras, que llegó a muchos países" },
            ],
          },
          {
            consigna: "Sobre la historia de la radio cristiana: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La radio cristiana empezó hace poco, cuando aparecieron las radios por internet.", verdad: false, explica: "Empezó mucho antes: en 1921 se transmitió un culto desde Pittsburgh, y en 1931 HCJB salió al aire en Quito.", apoyo: "La radio cristiana empezó en 1921 con un culto transmitido desde Pittsburgh, y en 1931 HCJB salió al aire en Quito" },
              { texto: "HCJB salió al aire en Quito, Ecuador, el 25 de diciembre de 1931.", verdad: true, explica: "Así fue, y la fundó el misionero Clarence Jones.", apoyo: "El 25 de diciembre de 1931 salió al aire HCJB, en Quito, Ecuador" },
              { texto: "Las radios por internet solo se pueden escuchar en la ciudad de la emisora.", verdad: false, explica: "Hoy hay radios por internet que se escuchan en el teléfono desde cualquier lugar.", apoyo: "hay radios por internet que se escuchan en el teléfono desde cualquier lugar" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una radio por internet, una FM de baja potencia o un programa en otra emisora? Lleva cada frase a su grupo.",
            grupos: ["Radio por internet", "FM de baja potencia", "Programa en otra emisora"],
            frases: [
              { texto: "No necesita una licencia de la FCC para transmitir", grupo: 0 },
              { texto: "Se escucha en todo el mundo", grupo: 0 },
              { texto: "Se escucha en el teléfono desde cualquier lugar", grupo: 0 },
              { texto: "La iglesia necesita su propia licencia de la FCC", grupo: 1 },
              { texto: "Es solo para organizaciones sin fines de lucro", grupo: 1 },
              { texto: "Llega a unos 5,6 kilómetros a la redonda", grupo: 1 },
              { texto: "Se compra o se recibe un espacio", grupo: 2 },
              { texto: "Se siguen las reglas de quien da el espacio", grupo: 2 },
            ],
            apoyo: "Hoy una iglesia puede tener una radio por internet, una emisora de baja potencia o un programa en otra emisora",
            explica: "La radio por internet no necesita una licencia de la FCC para transmitir y se escucha en todo el mundo; la FM de baja potencia necesita una licencia de la FCC, es solo para organizaciones sin fines de lucro y llega a unos 5,6 kilómetros; en un programa en otra emisora se compra o se recibe un espacio, y se siguen sus reglas.",
          },
          {
            consigna: "¿Qué manera de estar en la radio describe cada frase? Lleva cada frase a su grupo.",
            grupos: ["Radio por internet", "FM de baja potencia", "Programa en otra emisora"],
            frases: [
              { texto: "Llega a las familias de la iglesia que viven en otros países", grupo: 0 },
              { texto: "Transmite sin licencia de la FCC, pero con las de la música", grupo: 0 },
              { texto: "Sus oyentes la escuchan desde cualquier lugar", grupo: 0 },
              { texto: "Solo la puede tener una organización sin fines de lucro", grupo: 1 },
              { texto: "Se oye a unos 5,6 kilómetros a la redonda", grupo: 1 },
              { texto: "La iglesia compra media hora cada semana", grupo: 2 },
              { texto: "La iglesia recibe un espacio y sigue las reglas de quien se lo da", grupo: 2 },
            ],
            apoyo: "Una radio por internet: no necesita una licencia de la FCC para transmitir, pero sí las licencias de la música; se escucha en todo el mundo",
            explica: "La radio por internet se escucha en todo el mundo y no necesita una licencia de la FCC, pero sí las de la música; la FM de baja potencia es solo para organizaciones sin fines de lucro y llega a unos 5,6 kilómetros; y en otra emisora se compra o se recibe un espacio, con sus reglas.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Hoy una iglesia puede tener una radio por internet, una emisora de baja potencia o un programa en otra emisora, y empieza con un propósito, un equipo, las licencias y pocas horas bien hechas",
            ref: "Lucas 14:28",
            titulo: "Una radio para las familias lejanas",
            relato: [
              "Conduces un programa en una emisora cristiana de la ciudad, y tu pastor te pide ayuda: la iglesia quiere tener su propia radio.",
              "Quieren llevar el evangelio a su ciudad y a muchas familias de la iglesia que viven en otros países.",
              "En la primera reunión, unos proponen salir al aire la semana que viene con veinte horas de programas al día; otros no saben por dónde empezar.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué propones hacer primero?",
                opciones: [
                  { texto: "Orar y escribir el propósito: a quién llegar y con qué mensaje.", bien: true, explica: "Es el primer paso: orar y escribir a quién quiere llegar la radio y con qué mensaje." },
                  { texto: "Comprar el mejor equipo, para que la radio suene como las grandes.", explica: "Antes de comprar nada se ora y se escribe el propósito; y la iglesia calcula el costo, como enseña Jesús en Lucas 14:28." },
                  { texto: "Llenar desde ya muchas horas con lo que haya, para que nunca calle.", explica: "Se empieza con pocas horas bien hechas, en vez de muchas horas sin cuidado." },
                ],
                apoyo: "Paso 1, orar y escribir el propósito: a quién quiere llegar y con qué mensaje",
                explica: "Una radio empieza con oración y con un propósito escrito: a quién quiere llegar y con qué mensaje.",
              },
              {
                tipo: "situacion",
                pregunta: "Como muchas familias viven en otros países, ¿qué clase de radio les conviene?",
                opciones: [
                  { texto: "Una radio por internet, que se escucha en todo el mundo.", bien: true, explica: "Como muchas de sus familias están lejos, la iglesia empieza con una radio por internet, que se escucha en todo el mundo." },
                  { texto: "Una FM de baja potencia, que llega a unos 5,6 kilómetros a la redonda.", explica: "Llega a unos 5,6 kilómetros a la redonda: no llegaría a las familias que viven en otros países." },
                  { texto: "Ninguna, hasta tener la licencia de la FCC que pide una radio por internet.", explica: "Una radio por internet no necesita una licencia de la FCC para transmitir, pero sí las licencias de la música." },
                ],
                apoyo: "Paso 2, elegir la manera: como muchas de sus familias están lejos, empieza con una radio por internet",
                explica: "Una radio por internet se escucha en todo el mundo: llega a la ciudad y a las familias que están lejos.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué tienen que conseguir antes de transmitir?",
                opciones: [
                  { texto: "Las licencias de la música y un presupuesto para cada mes.", bien: true, explica: "Antes de transmitir se consiguen las licencias de la música, y se escribe un presupuesto para cada mes." },
                  { texto: "Muchas horas de canciones grabadas, aunque todavía sin licencias.", explica: "Las licencias de la música se consiguen antes de transmitir, no después." },
                  { texto: "Nada más: las canciones cristianas se pueden poner sin pedir permiso.", explica: "También las canciones cristianas necesitan sus licencias, y se consiguen antes de transmitir." },
                ],
                apoyo: "Paso 4, conseguir las licencias de la música antes de transmitir, y escribir un presupuesto para cada mes",
                explica: "Antes de salir al aire, la radio consigue las licencias de la música y escribe un presupuesto para cada mes.",
              },
              {
                tipo: "explica",
                apoyo: "Una radio es un ministerio de largo plazo: cuesta dinero, tiempo y gente cada mes",
                clave: {
                  id: "pr-comunicaciones-2-1-a6-1",
                  tipo: "corta",
                  pregunta: "Un hermano insiste en empezar con veinte horas de programas al día. ¿Qué le aconsejas, y qué debe hacer la iglesia antes de empezar?",
                  ideas: [
                    { id: "pocas", peso: 50, texto: "Empezar con pocas horas bien hechas, en vez de muchas horas sin cuidado.", formas: ["pocas horas", "bien hech*", "menos horas", "pocos programas", "empezar con poc*", "empezar con menos", "poco a poco"] },
                    { id: "costo", peso: 50, texto: "Calcular el costo, porque una radio cuesta dinero, tiempo y gente cada mes.", formas: ["calcul*", "cost*", "presupuesto", "largo plazo", "tiempo y gente", "dinero tiempo"] },
                  ],
                  modelo: "Le aconsejo empezar con pocas horas bien hechas, en vez de muchas horas sin cuidado. Antes de empezar, la iglesia calcula el costo, como enseña Jesús, porque una radio cuesta dinero, tiempo y gente cada mes.",
                },
              },
            ],
          },
          {
            apoyo: "Un programa en una emisora que ya existe: se compra o se recibe un espacio, y se siguen las reglas de esa emisora",
            titulo: "Media hora los domingos",
            relato: [
              "Produces el programa de jóvenes de tu iglesia, y el dueño de una emisora cristiana de la ciudad les ofrece media hora los domingos.",
              "En el equipo, una hermana prefiere esperar y pedir una FM propia de baja potencia, y un joven propone una radio por internet.",
              "El pastor te pide que expliques cada camino antes de decidir.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Si aceptan la media hora en esa emisora, ¿qué reglas siguen?",
                opciones: [
                  { texto: "Las reglas de esa emisora, porque reciben un espacio en ella.", bien: true, explica: "En un programa en otra emisora se compra o se recibe un espacio, y se siguen las reglas de esa emisora." },
                  { texto: "Solo las de la iglesia, porque el programa es de la iglesia.", explica: "El programa es de la iglesia, pero el espacio es de la emisora: se siguen sus reglas." },
                  { texto: "Ninguna en especial, porque el espacio se lo dieron sin cobrar.", explica: "Se compre o se reciba el espacio, se siguen las reglas de esa emisora." },
                ],
                apoyo: "Un programa en una emisora que ya existe: se compra o se recibe un espacio, y se siguen las reglas de esa emisora",
                explica: "Un programa en una emisora que ya existe sigue las reglas de esa emisora, se compre o se reciba el espacio.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué necesitaría la iglesia para tener su propia FM de baja potencia?",
                opciones: [
                  { texto: "Una licencia de la FCC, y ser una organización sin fines de lucro.", bien: true, explica: "La FM de baja potencia necesita una licencia de la FCC y es solo para organizaciones sin fines de lucro." },
                  { texto: "Ninguna licencia, porque una emisora tan pequeña no la necesita.", explica: "Aunque sea de baja potencia, una emisora FM necesita una licencia de la FCC." },
                  { texto: "Solo un buen equipo y una antena, porque la FCC no se ocupa de eso.", explica: "La FM de baja potencia necesita una licencia de la FCC." },
                ],
                apoyo: "Una emisora FM de baja potencia: necesita una licencia de la FCC, es solo para organizaciones sin fines de lucro y llega a unos 5,6 kilómetros a la redonda",
                explica: "Para tener su propia FM de baja potencia, la iglesia necesita una licencia de la FCC, y esa FM es solo para organizaciones sin fines de lucro.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Hasta dónde llegaría esa FM de baja potencia?",
                opciones: [
                  { texto: "A unos 5,6 kilómetros a la redonda.", bien: true, explica: "Así lo dice la lección: la FM de baja potencia llega a unos 5,6 kilómetros a la redonda." },
                  { texto: "A todo el mundo, igual que una radio por internet.", explica: "La que se escucha en todo el mundo es la radio por internet; la FM de baja potencia llega a unos 5,6 kilómetros." },
                  { texto: "Hasta los hermanos que se mudaron a otros países.", explica: "Con unos 5,6 kilómetros a la redonda no llegaría a otros países." },
                ],
                apoyo: "Una emisora FM de baja potencia: necesita una licencia de la FCC, es solo para organizaciones sin fines de lucro y llega a unos 5,6 kilómetros a la redonda",
                explica: "La FM de baja potencia llega a unos 5,6 kilómetros a la redonda; la que se escucha en todo el mundo es la radio por internet.",
              },
              {
                tipo: "explica",
                apoyo: "Una radio por internet: no necesita una licencia de la FCC para transmitir, pero sí las licencias de la música; se escucha en todo el mundo",
                clave: {
                  id: "pr-comunicaciones-2-1-a6-2",
                  tipo: "corta",
                  pregunta: "El joven quiere llegar también a los hermanos que se mudaron a otros países. ¿Qué clase de radio les conviene para eso, y qué licencias necesitaría?",
                  ideas: [
                    { id: "internet", peso: 50, texto: "Una radio por internet, porque se escucha en todo el mundo.", formas: ["por internet", "internet", "todo el mundo", "cualquier lugar"] },
                    { id: "licencias", peso: 50, texto: "No necesita una licencia de la FCC para transmitir, pero sí las licencias de la música.", formas: ["licencias de la musica", "licencia de la musica", "licencias de musica", "licencias musicales", "las de la musica", "pagar la musica"] },
                  ],
                  errores: [
                    { id: "fm-lejos", texto: "La FM de baja potencia llega a unos 5,6 kilómetros a la redonda: no llega a otros países.", formas: ["(fm|potencia) (llega|llegaria|alcanza|alcanzaria) (a|hasta) (todo|otros|otro)", "(fm|potencia) (escucha|oye) en (todo|otros|otro)"], anula: "internet" },
                    { id: "internet-fcc", texto: "Una radio por internet no necesita una licencia de la FCC para transmitir.", formas: ["internet (necesita|necesitaria|requiere|pide) (una|la) licencia de la fcc"], anula: "licencias" },
                  ],
                  modelo: "Les conviene una radio por internet, porque se escucha en todo el mundo. No necesita una licencia de la FCC para transmitir, pero sí las licencias de la música.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La fe viene por el oír, y el oír por la palabra de Dios; nadie oye si no hay quien predique",
            ref: "Romanos 10:17",
            clave: {
              id: "pr-comunicaciones-2-1-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué la radio sirve para que el evangelio se oiga? Explícalo con Romanos 10.",
              ideas: [
                { id: "oir", peso: 50, texto: "La fe es por el oír, y el oír, por la palabra de Dios: la radio es un medio para oír.", formas: ["por el oir", "fe (viene|es|nace|llega) por", "medio para (oir|escuchar)", "(oir|oigan|escuchen|escuchar) la palabra", "por la palabra de dios"] },
                { id: "hablar", peso: 50, negativa: true, texto: "Nadie oye si no hay quien predique: alguien tiene que hablar.", formas: ["quien predique", "alguien (tiene|tenga|debe) que (hablar|predicar|anunciar)", "alguien (hable|predique|anuncie)", "como oiran", "nadie oye", "sin (alguien|nadie|quien) que (hable|predique|anuncie)", "hace falta (alguien|quien)"] },
              ],
              errores: [
                { id: "sin-predicar", texto: "Nadie oye si no hay quien predique: alguien tiene que hablar.", formas: ["no hace falta (que|quien|alguien)", "no (necesita|necesitan) (que|quien|alguien)"], anula: "hablar" },
              ],
              modelo: "La fe es por el oír, y el oír, por la palabra de Dios. Pero nadie oye si no hay quien predique: alguien tiene que hablar. La radio es un medio para oír, y lleva esa palabra a muchos.",
            },
          },
          {
            apoyo: "La fe viene por el oír: alguien tiene que hablar",
            ref: "Romanos 10:17",
            clave: {
              id: "pr-comunicaciones-2-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que hoy la radio ya no sirve para el evangelio. ¿Qué le respondes con Romanos 10:17 y con lo que dice la lección de quienes escuchan la radio?",
              ideas: [
                { id: "oir", peso: 50, texto: "La fe es por el oír, y el oír, por la palabra de Dios: la radio es un medio para oír.", formas: ["por el oir", "fe (viene|es|nace|llega) por", "medio para (oir|escuchar)", "(oir|oigan|escuchen|escuchar) la palabra", "por la palabra de dios"] },
                { id: "llega", peso: 50, texto: "La radio llega a la cocina, al auto, al trabajo y al teléfono, también a personas que nunca entrarían a una iglesia.", formas: ["(la|al|en) cocina", "(el|al|en) auto", "(el|al) trabajo", "(el|al) telefono", "nunca entrarian", "nunca (van|irian|entran|pisan)", "no (van|irian|entran|entrarian) a (una|la) iglesia", "gran herramienta"] },
              ],
              modelo: "Le respondo que la fe es por el oír, y el oír, por la palabra de Dios, y la radio es un medio para oír. Llega a la cocina, al auto, al trabajo y al teléfono, a personas que nunca entrarían a una iglesia.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. La voz y el micrófono
    "comunicaciones-2-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "En la radio no hay caras ni gestos. ¿Qué hay?", reverso: "Solo la voz.", apoyo: "En la radio no hay caras ni gestos: solo la voz" },
              { frente: "¿Qué no puede hacer el oyente con lo que no entendió?", reverso: "Volver atrás para preguntarlo.", apoyo: "El oyente no puede volver atrás para preguntar lo que no entendió" },
              { frente: "¿Cómo leían la ley los que la leyeron al pueblo con Esdras?", reverso: "Claramente, y ponían el sentido para que entendieran.", apoyo: "Los que leían la ley lo hacían claramente y ponían el sentido para que el pueblo entendiera" },
              { frente: "En la radio, ¿qué vale más que un discurso largo?", reverso: "La palabra justa y breve.", apoyo: "En la radio, la palabra justa y breve vale más que un discurso largo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cómo dice su mensaje el que habla en la radio?", reverso: "Con claridad, como si conversara con una sola persona.", apoyo: "lo dice con claridad, como si conversara con una sola persona" },
              { frente: "¿Qué pedía Pablo en Colosenses 4:3-4?", reverso: "Puerta para la palabra, y saber cómo debía hablar.", apoyo: "y Pablo pedía saber cómo hablar" },
              { frente: "¿Para qué ponían el sentido los que leían la ley?", reverso: "Para que el pueblo entendiera la lectura.", apoyo: "Los que leían la ley lo hacían claramente y ponían el sentido para que el pueblo entendiera" },
              { frente: "¿Qué no busca el que habla en la radio, según la lección?", reverso: "Que lo admiren: habla para que lo entiendan.", apoyo: "Hablo para que me entiendan, no para que me admiren" },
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
            consigna: "Completa por qué en la radio hay que hablar con claridad.",
            texto: "En la radio no hay caras ni [[gestos]]: solo la [[voz]], y el oyente no puede volver atrás para [[preguntar]] lo que no entendió.",
            distractores: ["palabras", "música", "aplaudir"],
            errores: {
              palabras: "En la radio sí hay palabras: lo que no hay son caras ni gestos.",
              "música": "De quien habla en la radio, al oyente solo le llega la voz.",
              aplaudir: "El oyente no puede volver atrás para preguntar lo que no entendió.",
            },
            apoyo: "El oyente no puede volver atrás para preguntar lo que no entendió",
            explica: "En la radio no hay caras ni gestos: solo la voz. Y como el oyente no puede volver atrás para preguntar lo que no entendió, el que habla prepara lo que va a decir y lo dice con claridad.",
          },
          {
            consigna: "Completa lo que hacían los que leían la ley en tiempos de Esdras.",
            texto: "Los que leían la ley lo hacían con [[claridad]] y ponían el [[sentido]], para que el [[pueblo]] entendiera la lectura.",
            distractores: ["prisa", "precio", "rey"],
            errores: {
              prisa: "Los que leían la ley lo hacían claramente.",
              precio: "Ponían el sentido, de modo que entendieran la lectura.",
              rey: "Leían la ley para que el pueblo entendiera la lectura.",
            },
            apoyo: "Los que leían la ley lo hacían claramente y ponían el sentido para que el pueblo entendiera",
            ref: "Nehemías 8:8",
            explica: "Cuando Esdras le leyó la ley al pueblo, los que leían lo hacían «claramente, y ponían el sentido, de modo que entendiesen la lectura». En la radio también se habla para que entiendan.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Así se habla en la radio o así no se habla? Lleva cada frase a su grupo.",
            grupos: ["Así se habla en la radio", "Así no se habla en la radio"],
            frases: [
              { texto: "Pronunciar bien, sin comerse las palabras", grupo: 0 },
              { texto: "Hablar como a un amigo, con una sonrisa en la voz", grupo: 0 },
              { texto: "Hacer pausas para que el oyente piense", grupo: 0 },
              { texto: "Hablarle al oyente como si fuera uno solo", grupo: 0 },
              { texto: "Hablar muy rápido para decir más cosas", grupo: 1 },
              { texto: "Hablarle a una multitud, no a una persona", grupo: 1 },
              { texto: "Decir el nombre de la radio solo al empezar", grupo: 1 },
              { texto: "Usar frases largas, con muchas comas", grupo: 1 },
            ],
            apoyo: "En la radio solo hay voz: se habla con claridad, calidez y buen ritmo, como a una sola persona, y se repite lo importante",
            explica: "En la radio se habla con claridad (pronunciar bien y usar frases cortas), con calidez (como a un amigo), con buen ritmo (con pausas) y como a una sola persona, y se repiten el nombre de la radio, la hora y la idea principal, porque siempre llegan oyentes nuevos.",
          },
          {
            consigna: "¿Qué muestra cada consejo para la voz: claridad, calidez o ritmo? Lleva cada frase a su grupo.",
            grupos: ["Claridad", "Calidez", "Ritmo"],
            frases: [
              { texto: "Pronunciar bien cada palabra", grupo: 0 },
              { texto: "Decir las palabras enteras, sin comérselas", grupo: 0 },
              { texto: "Usar frases cortas", grupo: 0 },
              { texto: "Hablar como a un amigo", grupo: 1 },
              { texto: "Una sonrisa que se nota en la voz", grupo: 1 },
              { texto: "Ni muy rápido ni muy lento", grupo: 2 },
              { texto: "Pausas para que el oyente piense", grupo: 2 },
            ],
            apoyo: "Claridad: pronunciar bien, sin comerse las palabras, y usar frases cortas",
            explica: "Claridad es pronunciar bien, sin comerse las palabras, y usar frases cortas; calidez es hablar como a un amigo, con una sonrisa que se nota en la voz; y ritmo es ni muy rápido ni muy lento, con pausas para que el oyente piense.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un locutor nuevo del programa de la tarde te dice: Ya dije el nombre de la radio al empezar; ¿para qué repetirlo?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que siempre llegan oyentes nuevos: por eso se repite lo importante.", bien: true, explica: "Lo que se repite: el nombre de la radio, la hora y la idea principal, porque siempre llegan oyentes nuevos." },
              { texto: "Que no lo repita, porque decirlo más de una vez cansa a los oyentes.", explica: "Siempre llegan oyentes nuevos: por eso se repiten el nombre de la radio, la hora y la idea principal." },
              { texto: "Que basta con repetirlo una sola vez, cuando termine el programa.", explica: "Los oyentes nuevos llegan en cualquier momento del programa: el nombre de la radio se repite." },
              { texto: "Que lo repita solo si alguien llama para preguntar qué radio es.", explica: "No hace falta que pregunten: se repite porque siempre llegan oyentes nuevos." },
            ],
            apoyo: "Lo que se repite: el nombre de la radio, la hora y la idea principal, porque siempre llegan oyentes nuevos",
            explica: "En la radio se repite lo importante: el nombre de la radio, la hora y la idea principal, porque siempre llegan oyentes nuevos.",
          },
          {
            caso: "La hermana que conduce el programa de la mañana te dice: Hablo rápido y sin pausas; así digo más cosas en mi tiempo.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que hable ni muy rápido ni muy lento, con pausas para que piensen.", bien: true, explica: "Ese es el buen ritmo: ni muy rápido ni muy lento, con pausas para que el oyente piense." },
              { texto: "Que siga así: cuantas más cosas diga, más aprenderá el que la escucha.", explica: "En la radio, la palabra justa y breve vale más que un discurso largo." },
              { texto: "Que hable más despacio, pero sin pausas, para no perder su tiempo.", explica: "El buen ritmo lleva pausas, para que el oyente piense." },
              { texto: "Que hable más rápido todavía, para que le sobre tiempo al final.", explica: "El buen ritmo es ni muy rápido ni muy lento." },
            ],
            apoyo: "Ritmo: ni muy rápido ni muy lento, con pausas para que el oyente piense",
            explica: "El buen ritmo cuida al oyente: ni muy rápido ni muy lento, con pausas para que piense. Y la palabra justa y breve vale más que un discurso largo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Te piden un mensaje de ánimo de dos minutos. Ordena tu trabajo, del primer paso al último.",
            pasos: [
              "Orar y elegir un solo versículo y una sola idea",
              "Escribir unas doscientas cincuenta palabras, con frases cortas",
              "Leerlo en voz alta y cambiar lo que suena difícil",
              "Grabar en un lugar callado, con el micrófono a un palmo de la boca",
              "Escuchar la grabación y volver a grabar si hay errores o ruido",
              "Entregarlo a tiempo al encargado de la programación",
            ],
            apoyo: "Se escribe para oír, con frases cortas y palabras sencillas, y cada mensaje se prepara, se graba y se escucha antes de entregarlo",
            explica: "Primero se ora y se elige un solo versículo y una sola idea; después se escriben unas doscientas cincuenta palabras con frases cortas, se lee en voz alta y se cambia lo difícil; luego se graba en un lugar callado, se escucha la grabación y se entrega a tiempo.",
          },
          {
            consigna: "Preparas una reflexión corta para el programa de la mañana. Ordena los pasos, del primero al último.",
            pasos: [
              "Pedirle ayuda a Dios y escoger una sola idea",
              "Escribirla como para una persona cansada que va a su trabajo",
              "Leer en voz alta lo escrito y cambiar lo que suena difícil",
              "Grabar sin golpes de aire, en un lugar callado",
              "Oír lo grabado y repetir la grabación si hay ruido",
            ],
            apoyo: "Paso 3, leerlo en voz alta y cambiar lo que suena difícil",
            explica: "Se ora y se elige una sola idea; se escribe como si le hablaras a una persona cansada que va a su trabajo; se lee en voz alta y se cambia lo difícil; se graba en un lugar callado, sin golpes de aire; y se escucha la grabación para volver a grabar si hay ruido.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 5, escuchar la grabación: si hay errores o ruido, volver a grabar",
            ref: "Proverbios 15:23",
            situacion: "Conduces el programa de la mañana en la radio de tu iglesia, y el encargado de la programación te pide grabar un mensaje de ánimo de dos minutos.",
            escenas: [
              {
                id: "e1",
                narra: "Te sientas a prepararlo, y se te ocurren muchas ideas buenas.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Oras y eliges un solo versículo y una sola idea.", valor: 2, explica: "Es el primer paso: orar y elegir un solo versículo y una sola idea, por ejemplo Mateo 11:28.", siguiente: "e2" },
                  { texto: "Juntas tres versículos y cinco ideas, para que rinda más.", valor: 0, explica: "En la radio, la palabra justa y breve vale más que un discurso largo: un solo versículo y una sola idea.", siguiente: "e1b" },
                  { texto: "Eliges una sola idea, pero sin orar, porque ya la conoces bien.", valor: 1, explica: "Elegir una sola idea está bien, pero el primer paso es orar y elegir.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al leer tu borrador, ves que dura casi diez minutos.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Te quedas con un solo versículo y una sola idea.", valor: 2, explica: "La palabra justa y breve vale más que un discurso largo.", siguiente: "e2" },
                  { texto: "Lo dejas así y lo lees muy rápido para que quepa en dos minutos.", valor: 0, explica: "El buen ritmo es ni muy rápido ni muy lento; mejor un solo versículo y una sola idea.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya escribiste unas doscientas cincuenta palabras, con frases cortas.",
                pregunta: "¿Qué haces antes de grabar?",
                opciones: [
                  { texto: "Lo lees en voz alta y cambias lo que suena difícil.", valor: 2, explica: "Antes de grabar se lee en voz alta y se cambia lo que suena difícil." },
                  { texto: "Lo grabas de una vez, sin leerlo antes en voz alta, para ganar tiempo.", valor: 0, explica: "Se lee en voz alta antes de grabar: así se nota lo que suena difícil." },
                  { texto: "Lo lees en silencio y corriges solo las faltas de ortografía.", valor: 1, explica: "Revisar ayuda, pero se lee en voz alta, porque se escribe para oír." },
                ],
              },
              {
                id: "e3",
                narra: "Grabas en tu cuarto, y al escuchar la grabación oyes el ruido de la calle y un golpe de aire.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Vuelves a grabar en un lugar callado, a un palmo del micrófono.", valor: 2, explica: "Si hay errores o ruido, se vuelve a grabar: en un lugar callado, con el micrófono a un palmo de la boca y sin golpes de aire." },
                  { texto: "Lo entregas así: casi nadie va a notar el ruido de la calle al oírlo.", valor: 0, explica: "Se escucha la grabación y, si hay errores o ruido, se vuelve a grabar." },
                  { texto: "Lo entregas y le pides al encargado que él lo arregle en la radio.", valor: 0, explica: "El que graba escucha su grabación y, si hay ruido, vuelve a grabar antes de entregarla." },
                ],
              },
            ],
          },
          {
            apoyo: "Se escribe para oír, con frases cortas y palabras sencillas, y cada mensaje se prepara, se graba y se escucha antes de entregarlo",
            ref: "Nehemías 8:8",
            situacion: "Produces el programa de la mañana de la radio de tu iglesia, y te toca escribir una reflexión corta para los que van a su trabajo.",
            escenas: [
              {
                id: "e1",
                narra: "Empiezas a escribir la reflexión.",
                pregunta: "¿Cómo la escribes?",
                opciones: [
                  { texto: "Con frases cortas y palabras de todos los días.", valor: 2, explica: "Para oír: frases cortas, una idea en cada frase, y palabras de todos los días.", siguiente: "e2" },
                  { texto: "Con frases largas y palabras difíciles, que suenan más serias.", valor: 0, explica: "Las frases largas y las palabras difíciles son para leer; para oír, frases cortas y palabras de todos los días.", siguiente: "e1b" },
                  { texto: "Con frases cortas, pero con algunas palabras difíciles de entender.", valor: 1, explica: "Las frases cortas están bien, pero para oír se usan palabras de todos los días.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al leerla en voz alta, te trabas en las frases largas.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Las acortas, con una idea en cada frase.", valor: 2, explica: "Para oír: frases cortas, una idea en cada frase.", siguiente: "e2" },
                  { texto: "Las dejas: el oyente puede volver atrás y oírlas otra vez.", valor: 0, explica: "El oyente no puede volver atrás para preguntar lo que no entendió.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Quieres contar que este año oraron en la radio 1.237 personas.",
                pregunta: "¿Cómo lo dices al aire?",
                opciones: [
                  { texto: "Con un número redondo: más de mil doscientas personas.", valor: 2, explica: "Para oír se usan números redondos y fáciles de recordar." },
                  { texto: "Exacto: mil doscientas treinta y siete personas en total.", valor: 0, explica: "Los números exactos y largos son para leer; para oír, números redondos y fáciles de recordar." },
                  { texto: "Lo dices dos veces seguidas, con todas sus cifras exactas.", valor: 0, explica: "Para oír se usan números redondos y fáciles de recordar." },
                ],
              },
              {
                id: "e3",
                narra: "Llegas al final de la reflexión.",
                pregunta: "¿Cómo la terminas?",
                opciones: [
                  { texto: "Con una invitación clara, como orar u oír el programa de la noche.", valor: 2, explica: "El mensaje termina con una invitación clara, como orar o escuchar el programa de la noche." },
                  { texto: "Repitiendo la idea principal, pero sin invitar al oyente a nada.", valor: 1, explica: "Repetir la idea principal ayuda, pero el mensaje termina con una invitación clara." },
                  { texto: "Sin ningún cierre: cuando se acaba el tiempo, cortas y pones una canción.", valor: 0, explica: "El mensaje termina con una invitación clara, como orar o escuchar el programa de la noche." },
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
            apoyo: "En la radio solo hay voz: se habla con claridad, calidez y buen ritmo, como a una sola persona, y se repite lo importante",
            clave: {
              id: "pr-comunicaciones-2-2-a7-1",
              tipo: "corta",
              pregunta: "Un hermano va a hablar por primera vez en la radio. ¿Qué tres consejos le das para usar bien su voz?",
              ideas: [
                { id: "claridad", peso: 34, texto: "Claridad: pronunciar bien, sin comerse las palabras, y usar frases cortas.", formas: ["claridad", "claramente", "(hablar|hable|hables|habla|hablen) claro", "pronunci*", "comer* las palabras", "frases cortas"] },
                { id: "calidez", peso: 33, texto: "Calidez: hablar como a un amigo, con una sonrisa que se nota en la voz.", formas: ["calidez", "calido", "como a un amigo", "como un amigo", "sonri*"] },
                { id: "ritmo", peso: 33, texto: "Ritmo: ni muy rápido ni muy lento, con pausas para que el oyente piense.", formas: ["ritmo", "pausa*", "ni muy rapido", "ni (tan|muy) lento", "no (hablar|hable|hables) (muy|tan|demasiado) rapido", "sin prisa", "sin apur*", "despacio"] },
              ],
              modelo: "Le aconsejo hablar con claridad: pronunciar bien y usar frases cortas. También con calidez, como a un amigo, con una sonrisa en la voz. Y con buen ritmo, ni muy rápido ni muy lento, con pausas para que el oyente piense.",
            },
          },
          {
            apoyo: "Una sola persona: hablarle al oyente como si fuera uno solo, no a una multitud",
            clave: {
              id: "pr-comunicaciones-2-2-a7-2",
              tipo: "corta",
              pregunta: "Un locutor empieza su programa así: ¡Buenas noches a todos los oyentes de todo el mundo! ¿Qué le aconsejas sobre a quién hablarle y qué repetir?",
              ideas: [
                { id: "uno", peso: 50, texto: "Hablarle al oyente como si fuera uno solo, no a una multitud.", formas: ["uno solo", "una sola persona", "una persona", "un solo oyente", "como a un amigo", "no a una multitud", "no a todos", "no a la multitud"] },
                { id: "repite", peso: 50, texto: "Repetir el nombre de la radio, la hora y la idea principal, porque siempre llegan oyentes nuevos.", formas: ["nombre de la radio", "(decir|diga|repetir|repita) la hora", "la hora y", "idea principal", "oyentes nuevos", "nuevos oyentes"] },
              ],
              modelo: "Le aconsejo hablarle al oyente como si fuera uno solo, como a un amigo, y no a una multitud. Y repetir el nombre de la radio, la hora y la idea principal, porque siempre llegan oyentes nuevos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. La programación de una radio cristiana
    "comunicaciones-2-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Eclesiastés 3:1, ¿qué tiene lo que se quiere debajo del cielo?", reverso: "Su hora: todo tiene su tiempo.", apoyo: "«Todo tiene su tiempo, y todo lo que se quiere debajo del cielo tiene su hora»" },
              { frente: "¿Qué decide la programación de una radio?", reverso: "Qué se oye a cada hora, pensando en quién escucha.", apoyo: "La programación decide qué se oye a cada hora, pensando en quién escucha" },
              { frente: "¿A qué invita el Salmo 96?", reverso: "A cantar cántico nuevo y a anunciar de día en día su salvación.", apoyo: "El salmo invita: «Cantad a Jehová cántico nuevo», y «Anunciad de día en día su salvación»" },
              { frente: "En una programación pensada, ¿qué tiene cada hora?", reverso: "Un propósito y un público.", apoyo: "Pensada: cada hora tiene un propósito y un público" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según la lección, ¿una radio es solo poner canciones?", reverso: "No: también decide qué se oye a cada hora, según quién escucha.", apoyo: "Una radio no es solo poner canciones" },
              { frente: "¿Con qué cantos manda cantar Pablo en Efesios 5:19?", reverso: "Con salmos, con himnos y cánticos espirituales.", apoyo: "Pablo habla de cantar «con salmos, con himnos y cánticos espirituales»" },
              { frente: "En la radio, ¿para qué música hay lugar?", reverso: "Para la música de muchas épocas y estilos.", apoyo: "En la radio hay lugar para la música de muchas épocas y estilos" },
              { frente: "¿Qué es cada hora del día para la radio cristiana?", reverso: "Una oportunidad para anunciar a Cristo.", apoyo: "Cada hora del día es una oportunidad para anunciar a Cristo" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Según Eclesiastés 3:1, ¿qué tiene todo lo que se quiere debajo del cielo? Toca las palabras que lo dicen.",
            texto: "Todo tiene su tiempo, y todo lo que se quiere debajo del cielo tiene [[su hora]]",
            apoyo: "También en la radio cada programa tiene su hora",
            ref: "Eclesiastés 3:1",
            explica: "«Todo tiene su tiempo, y todo lo que se quiere debajo del cielo tiene su hora». También en la radio cada programa tiene su hora.",
          },
          {
            consigna: "El Salmo 96 invita a anunciar la salvación de Dios. ¿Cada cuánto? Toca las palabras que lo dicen.",
            texto: "Anunciad [[de día en día]] su salvación",
            apoyo: "La radio canta y anuncia cada día",
            ref: "Salmos 96:2",
            explica: "El salmo invita: «Anunciad de día en día su salvación». La radio canta y anuncia cada día.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada programa de una radio cristiana con lo que lleva.",
            pares: [
              ["La música", "Alabanza, himnos y cantos de distintos estilos"],
              ["La Palabra", "La lectura de la Biblia, los estudios y las predicaciones"],
              ["Los mensajes cortos", "Reflexiones de uno o dos minutos entre canciones"],
              ["La oración", "Un espacio para orar con los oyentes y por sus pedidos"],
              ["Las identificaciones", "El nombre de la radio, la hora y los avisos de la iglesia"],
            ],
            apoyo: "Una radio cristiana tiene música, Palabra, mensajes cortos, oración, programas especiales y sus identificaciones",
            explica: "La música lleva alabanza, himnos y cantos de distintos estilos; la Palabra, la lectura de la Biblia, los estudios y las predicaciones; los mensajes cortos son reflexiones de uno o dos minutos; la oración es un espacio para orar con los oyentes; y las identificaciones dicen el nombre de la radio, la hora y los avisos.",
          },
          {
            consigna: "¿Qué clase de programa es cada ejemplo? Une cada ejemplo con su programa.",
            pares: [
              ["Media hora para niños, con historias y cantos", "Un programa especial"],
              ["Una predicación en la noche", "La Palabra"],
              ["Una reflexión de dos minutos entre canción y canción", "Un mensaje corto"],
              ["Orar por los pedidos de los oyentes", "La oración"],
              ["El nombre de la radio y la hora", "Una identificación"],
            ],
            apoyo: "Los programas especiales: para niños, para jóvenes y para las familias, y las noticias de la comunidad",
            explica: "Un programa para niños es un programa especial; una predicación es parte de la Palabra; una reflexión de dos minutos es un mensaje corto; orar por los pedidos es la oración; y el nombre de la radio y la hora son una identificación.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cómo se eligen las canciones de la radio.",
            texto: "Las canciones se eligen por su letra y su [[calidad]]; la letra debe estar de acuerdo con la [[Biblia]], y si hay una duda, se le pregunta al [[pastor]].",
            distractores: ["precio", "moda", "vecino"],
            errores: {
              precio: "Las canciones se eligen por su letra y su calidad.",
              moda: "La letra debe estar de acuerdo con la Biblia.",
              vecino: "Si hay una duda sobre la doctrina de una canción, se le pregunta al pastor antes de ponerla al aire.",
            },
            apoyo: "Si hay una duda sobre la doctrina de una canción, se le pregunta al pastor antes de ponerla al aire",
            ref: "Efesios 5:19",
            explica: "La música se elige por su letra y su calidad: la letra debe estar de acuerdo con la Biblia, y si hay una duda sobre la doctrina de una canción, se le pregunta al pastor antes de ponerla al aire.",
          },
          {
            consigna: "Completa qué son los mensajes cortos y la oración en la radio.",
            texto: "Los mensajes cortos son reflexiones de uno o dos [[minutos]], y la oración es un espacio para orar con los [[oyentes]] y por sus [[pedidos]].",
            distractores: ["días", "artistas", "canciones"],
            errores: {
              "días": "Los mensajes cortos son reflexiones de uno o dos minutos entre canción y canción.",
              artistas: "La oración es un espacio para orar con los oyentes.",
              canciones: "En la oración se ora por los pedidos de los oyentes.",
            },
            apoyo: "Los mensajes cortos: reflexiones de uno o dos minutos entre canción y canción",
            explica: "Los mensajes cortos son reflexiones de uno o dos minutos entre canción y canción, y la oración es un espacio para orar con los oyentes y por sus pedidos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena la parrilla de lunes a viernes de la radio de la iglesia, de la mañana a la madrugada.",
            eventos: [
              { texto: "Alabanza alegre, la Biblia en un minuto y un mensaje de ánimo", fecha: "De 6 a 9 de la mañana" },
              { texto: "Música tranquila, un estudio bíblico y un espacio de oración", fecha: "De 9 a 12" },
              { texto: "Un programa para niños, con historias de la Biblia y cantos", fecha: "De 3 a 5 de la tarde" },
              { texto: "Una predicación y un programa para la familia", fecha: "De 7 a 9 de la noche" },
              { texto: "Música e himnos", fecha: "La madrugada" },
            ],
            apoyo: "La programación se piensa según quién escucha a cada hora, se arma en una parrilla, empieza a tiempo y se revisa con lo que dicen los oyentes",
            explica: "De 6 a 9 de la mañana, alabanza alegre, la Biblia en un minuto y un mensaje de ánimo; de 9 a 12, música tranquila, un estudio bíblico y oración; de 3 a 5 de la tarde, un programa para niños; de 7 a 9 de la noche, una predicación y un programa para la familia; después, música e himnos para la madrugada.",
          },
          {
            consigna: "¿Quién escucha a cada hora? Ordena a los oyentes del día, del más temprano al último.",
            eventos: [
              { texto: "Los que van al trabajo", fecha: "Temprano" },
              { texto: "Las madres en casa", fecha: "A media mañana" },
              { texto: "Los niños", fecha: "En la tarde" },
              { texto: "Las familias", fecha: "En la noche" },
            ],
            apoyo: "Paso 1, pensar quién escucha a cada hora: temprano, los que van al trabajo; a media mañana, las madres en casa; en la tarde, los niños; en la noche, las familias",
            explica: "Temprano escuchan los que van al trabajo; a media mañana, las madres en casa; en la tarde, los niños; y en la noche, las familias. Por eso cada programa tiene su hora.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "situacion",
        versiones: [
          {
            caso: "El encargado de la programación te dice: Pongamos tu programa para niños a las diez de la noche, que es cuando hay espacio.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que vaya en la tarde, de 3 a 5, cuando escuchan los niños.", bien: true, explica: "La programación piensa en quién escucha a cada hora: en la tarde, los niños; por eso el programa para niños va de 3 a 5 de la tarde." },
              { texto: "Que está bien: la hora no importa si el programa es bueno.", explica: "Todo tiene su tiempo: cada programa tiene su hora, pensada según quién escucha." },
              { texto: "Que mejor lo ponga temprano, con la alabanza de los que van al trabajo.", explica: "Temprano escuchan los que van al trabajo; en la tarde, los niños." },
              { texto: "Que lo saque de la parrilla, porque los niños no escuchan la radio.", explica: "La radio tiene programas especiales, también para niños, y en la tarde escuchan los niños." },
            ],
            apoyo: "Paso 4, de 3 a 5 de la tarde: un programa para niños, con historias de la Biblia y cantos",
            explica: "La programación se piensa según quién escucha a cada hora: en la tarde escuchan los niños.",
          },
          {
            caso: "Una hermana del equipo te dice: Ya armamos la parrilla; ahora no hay que tocarla nunca más.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que se revisa cada tres meses, con lo que dicen los oyentes.", bien: true, explica: "La parrilla se revisa cada tres meses con lo que dicen los oyentes." },
              { texto: "Que tiene razón: cambiarla confundiría a los oyentes de siempre.", explica: "La parrilla se revisa cada tres meses con lo que dicen los oyentes." },
              { texto: "Que se cambia cada semana, según lo que quiera el locutor de turno.", explica: "No se cambia al gusto del locutor: se revisa cada tres meses con lo que dicen los oyentes." },
              { texto: "Que se revisa solo cuando llega un pastor nuevo a la iglesia.", explica: "Se revisa cada tres meses, con lo que dicen los oyentes." },
            ],
            apoyo: "Paso 6, poner la identificación de la radio cada hora, y revisar la parrilla cada tres meses con lo que dicen los oyentes",
            explica: "La parrilla lleva la identificación de la radio cada hora y se revisa cada tres meses con lo que dicen los oyentes.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Todo tiene su tiempo, y cada programa tiene su hora",
            ref: "Eclesiastés 3:1",
            clave: {
              id: "pr-comunicaciones-2-3-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué en la radio cada programa tiene su hora? Explícalo con Eclesiastés 3:1.",
              ideas: [
                { id: "tiempo", peso: 50, texto: "Todo tiene su tiempo, y todo lo que se quiere debajo del cielo tiene su hora.", formas: ["todo tiene su (tiempo|hora|momento)", "tiene su tiempo", "debajo del cielo", "cada cosa (tiene|a) su (tiempo|hora|momento)"] },
                { id: "quien", peso: 50, texto: "La programación piensa en quién escucha a cada hora: cada hora tiene un propósito y un público.", formas: ["quien escucha", "quienes escuchan", "quien oye", "(un|su) publico", "un proposito", "los que van al trabajo", "las madres", "los ninos", "las familias", "el que no puede dormir"] },
              ],
              modelo: "Porque todo tiene su tiempo, y todo lo que se quiere debajo del cielo tiene su hora. La programación piensa en quién escucha a cada hora: los que van al trabajo, las madres en casa, los niños y las familias.",
            },
          },
          {
            apoyo: "Pensada: cada hora tiene un propósito y un público. Improvisada: se pone lo que hay",
            ref: "Eclesiastés 3:1",
            clave: {
              id: "pr-comunicaciones-2-3-a7-2",
              tipo: "corta",
              pregunta: "Un locutor dice que en la radio se pone lo que haya, a cualquier hora. ¿Qué diferencia hay entre una programación improvisada y una pensada?",
              ideas: [
                { id: "pensada", peso: 50, texto: "En una programación pensada, cada hora tiene un propósito y un público, y los programas empiezan a tiempo.", formas: ["proposito", "un publico", "su publico", "empiezan a tiempo", "a tiempo", "quien escucha", "por su letra", "su doctrina"] },
                { id: "improvisada", peso: 50, texto: "En una improvisada se pone lo que hay, cualquier canción que suena bonita, y el oyente nunca sabe qué va a escuchar.", formas: ["se pone lo que hay", "cualquier cancion", "suena bonit*", "nunca sabe", "no sabe que va", "lo primero que", "sin (pensar|proposito|plan)"] },
              ],
              errores: [
                { id: "pensada-cualquiera", texto: "En la programación pensada, cada hora tiene un propósito y un público.", formas: ["pensada pone lo que", "pensada pone cualquier"], anula: "pensada" },
                { id: "improvisada-proposito", texto: "En la improvisada se pone lo que hay; la que tiene un propósito y un público es la pensada.", formas: ["improvisada (tiene|lleva) proposito", "improvisada (tiene|lleva) (un|su) publico"], anula: "improvisada" },
              ],
              modelo: "En una programación pensada, cada hora tiene un propósito y un público, y los programas empiezan a tiempo. En una improvisada se pone lo que hay, cualquier canción que suena bonita, y el oyente nunca sabe qué va a escuchar.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. La música y los derechos de autor
    "comunicaciones-2-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Quiénes son los dueños de una canción?", reverso: "El que la escribió, el que la publicó y el que la grabó.", apoyo: "Cada canción tiene dueños: el que la escribió, el que la publicó y el que la grabó" },
              { frente: "¿Qué es usar una canción sin permiso, aunque sea para Dios?", reverso: "Tomar lo que no es nuestro.", apoyo: "Usarla sin permiso es tomar lo que no es nuestro, aunque sea para Dios" },
              { frente: "¿Qué mandamiento corto y claro recuerda la lección?", reverso: "«No hurtarás».", apoyo: "El mandamiento es corto y claro: «No hurtarás»" },
              { frente: "¿Qué pide Pablo en Romanos 13:7?", reverso: "«Pagad a todos lo que debéis».", apoyo: "Pablo pide: «Pagad a todos lo que debéis»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué enseñó Jesús del obrero en Lucas 10:7?", reverso: "Que el obrero es digno de su salario.", apoyo: "Jesús enseñó que «el obrero es digno de su salario»" },
              { frente: "Según la lección, ¿quiénes también trabajan con la música?", reverso: "Los que la escriben y la graban.", apoyo: "Los que escriben y graban la música también trabajan" },
              { frente: "¿En qué da testimonio también una radio cristiana?", reverso: "En la manera en que paga lo que usa.", apoyo: "Una radio cristiana también da testimonio en la manera en que paga lo que usa" },
              { frente: "¿Qué es también respetar el trabajo de otros?", reverso: "Honrar a Dios.", apoyo: "Respetar el trabajo de otros también es honrar a Dios" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre por qué se respetan los derechos de autor tiene un error. Tócala.",
            frases: [
              "El mandamiento es corto y claro: «No hurtarás».",
              "Pablo pide pagar a todos lo que les debemos.",
              "Si una canción es para Dios, se puede usar sin permiso.",
              "Los que escriben y graban la música también trabajan.",
            ],
            malo: 2,
            correccion: "Usar una canción sin permiso es tomar lo que no es nuestro, aunque sea para Dios.",
            apoyo: "Usarla sin permiso es tomar lo que no es nuestro, aunque sea para Dios",
            ref: "Éxodo 20:15",
            explica: "Cada canción tiene dueños, y usarla sin permiso es tomar lo que no es nuestro, aunque sea para Dios: el mandamiento dice «No hurtarás».",
          },
          {
            consigna: "Una de estas frases sobre la música y sus dueños tiene un error. Tócala.",
            frases: [
              "Cada canción tiene dueños: el que la escribió, el que la publicó y el que la grabó.",
              "Jesús enseñó que el obrero es digno de su salario.",
              "Como sirven a Dios, los que escriben cantos no merecen recibir nada.",
              "Una radio cristiana da testimonio en la manera en que paga lo que usa.",
            ],
            malo: 2,
            correccion: "Los que escriben y graban la música también trabajan, y el obrero es digno de su salario.",
            apoyo: "Los que escriben y graban la música también trabajan",
            ref: "Lucas 10:7",
            explica: "Jesús enseñó que «el obrero es digno de su salario», y los que escriben y graban la música también trabajan.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada cosa que suena en la radio con lo que dice la lección de su licencia.",
            pares: [
              ["La canción: la letra y la música", "Las sociedades de autores, como ASCAP, BMI, SESAC y GMR"],
              ["La grabación que suena por internet", "SoundExchange, con una licencia que fija la ley"],
              ["La alabanza de un culto transmitido", "CCLI, con su licencia de transmisión"],
              ["Un pódcast o una descarga", "Hace falta otro permiso"],
            ],
            apoyo: "las canciones se licencian con las sociedades de autores, como ASCAP, BMI, SESAC y GMR, y las grabaciones que suenan por internet, con SoundExchange",
            explica: "La canción, es decir, la letra y la música, se licencia con las sociedades de autores; la grabación que suena por internet, con SoundExchange; la alabanza de un culto transmitido, con la licencia de transmisión de CCLI; y para los pódcasts y las descargas hace falta otro permiso.",
          },
          {
            consigna: "Une cada licencia con lo que hay que saber de ella, según la lección.",
            pares: [
              ["Las licencias de las canciones", "Se piden según el catálogo de cada canción"],
              ["La licencia de SoundExchange", "Las radios no comerciales pagan según sus propias tarifas"],
              ["Lo que la licencia de SoundExchange no cubre", "Los pódcasts, las descargas y que el oyente escoja la canción"],
              ["La licencia de transmisión de CCLI", "Se suma a la licencia de derechos de autor de la iglesia"],
            ],
            apoyo: "Lo que esa licencia no cubre: los pódcasts, las descargas, ni que el oyente escoja qué canción escuchar",
            explica: "Las licencias de las canciones se piden según el catálogo de cada canción; con la de SoundExchange, las radios no comerciales pagan según sus propias tarifas, y no cubre los pódcasts, las descargas ni que el oyente escoja; la de CCLI se suma a la licencia de derechos de autor de la iglesia.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "El encargado de la música de la radio por internet te dice: Ya tenemos la licencia de una sociedad de autores; con eso ya podemos poner las grabaciones.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que también falta la licencia de las grabaciones, con SoundExchange.", bien: true, explica: "Son dos licencias: la de las canciones, con las sociedades de autores, y la de las grabaciones que suenan por internet, con SoundExchange." },
              { texto: "Que sí: la licencia de la canción ya cubre también todas sus grabaciones.", explica: "La licencia de la canción no es la de la grabación: la de las grabaciones por internet la administra SoundExchange." },
              { texto: "Que no hace falta ninguna licencia, porque la radio no es comercial.", explica: "Las radios no comerciales también pagan: lo hacen según sus propias tarifas." },
              { texto: "Que basta con la licencia de CCLI que la iglesia usa para sus cultos.", explica: "La licencia de transmisión de CCLI es para las canciones de la alabanza de los cultos transmitidos." },
            ],
            apoyo: "Paso 2, averiguar qué licencias necesita: las de las canciones, con las sociedades de autores, y la de las grabaciones, con SoundExchange",
            explica: "Una radio por internet necesita las licencias de las canciones, con las sociedades de autores, y la de las grabaciones, con SoundExchange.",
          },
          {
            caso: "Un joven que produce el programa de los sábados te dice: Subamos los programas como pódcast; la licencia de SoundExchange ya lo cubre.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que esa licencia no cubre los pódcasts: hace falta otro permiso.", bien: true, explica: "La licencia de SoundExchange no cubre los pódcasts, las descargas ni que el oyente escoja la canción: hace falta otro permiso." },
              { texto: "Que sí: esa licencia cubre todo lo que la radio haga con la música.", explica: "Esa licencia no lo cubre todo: deja fuera los pódcasts, las descargas y que el oyente escoja la canción." },
              { texto: "Que lo suba igual: si la radio no es comercial, no necesita permisos.", explica: "Las radios no comerciales también necesitan sus licencias, y para los pódcasts hace falta otro permiso." },
              { texto: "Que mejor deje que los oyentes escojan las canciones, que sí está cubierto.", explica: "Que el oyente escoja qué canción escuchar tampoco lo cubre esa licencia." },
            ],
            apoyo: "Lo que esa licencia no cubre: los pódcasts, las descargas, ni que el oyente escoja qué canción escuchar",
            explica: "La licencia de SoundExchange es para transmitir las grabaciones por internet sin que el oyente elija la canción; no cubre los pódcasts, las descargas ni que el oyente escoja.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una radio con la música en regla o sin permiso? Lleva cada frase a su grupo.",
            grupos: ["Música en regla", "Música sin permiso"],
            frases: [
              { texto: "Tiene sus licencias", grupo: 0 },
              { texto: "Lleva el registro de lo que suena", grupo: 0 },
              { texto: "El que crea recibe lo que le corresponde", grupo: 0 },
              { texto: "Puede crecer sin miedo", grupo: 0 },
              { texto: "Pone lo que encuentra en internet", grupo: 1 },
              { texto: "El creador no recibe nada", grupo: 1 },
              { texto: "Se arriesga a reclamos y cierres", grupo: 1 },
              { texto: "Pierde su testimonio", grupo: 1 },
            ],
            apoyo: "Una radio en regla tiene sus licencias, lleva su registro y da testimonio también en la manera en que paga",
            explica: "En regla, la radio tiene sus licencias, lleva el registro de lo que suena, el que crea recibe lo suyo y puede crecer sin miedo. Sin permiso, pone lo que encuentra en internet, el creador no recibe nada y se arriesga a reclamos y cierres, y pierde su testimonio.",
          },
          {
            consigna: "¿Pone en regla la música o la deja sin permiso? Lleva cada frase a su grupo.",
            grupos: ["Pone en regla la música", "La deja sin permiso"],
            frases: [
              { texto: "Pide los precios para una radio no comercial", grupo: 0 },
              { texto: "Usa un programa que registra cada canción que suena", grupo: 0 },
              { texto: "Busca música con el permiso escrito de sus autores", grupo: 0 },
              { texto: "Revisa sus licencias cada año", grupo: 0 },
              { texto: "Pone canciones que bajó de internet", grupo: 1 },
              { texto: "Sigue al aire mientras averigua qué licencias le faltan", grupo: 1 },
              { texto: "No lleva ningún registro de lo que suena", grupo: 1 },
            ],
            apoyo: "Paso 5, buscar también música que sus autores permiten usar, con su permiso por escrito",
            explica: "Para poner en regla la música se detiene lo que no está en regla, se piden los precios para una radio no comercial, se usa un programa que registra cada canción, se busca música con el permiso escrito de sus autores y se revisan las licencias cada año.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "La radio por internet de la iglesia empezó poniendo canciones cristianas que bajó de internet, sin ninguna licencia",
            ref: "Romanos 13:7",
            titulo: "Canciones bajadas de internet",
            relato: [
              "Te piden producir el programa de música de la radio por internet de tu iglesia.",
              "Al empezar, descubres que la radio pone canciones cristianas que bajó de internet, sin ninguna licencia.",
              "El encargado te dice: Total, es para Dios, y nadie se ha quejado.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Detener lo que no está en regla y explicarle al equipo por qué.", bien: true, explica: "Es el primer paso: usar una canción sin permiso es tomar lo que no es nuestro, aunque sea para Dios." },
                  { texto: "Seguir igual mientras nadie se queje, y ver qué pasa más adelante.", explica: "Sin permiso, la radio se arriesga a reclamos y cierres, y pierde su testimonio: primero se detiene lo que no está en regla." },
                  { texto: "Cambiar las canciones por otras, también bajadas, pero más nuevas.", explica: "Cambiar unas canciones bajadas por otras no pone en regla la música." },
                ],
                apoyo: "Paso 1, detener lo que no está en regla, y explicarle al equipo por qué",
                explica: "Primero se detiene lo que no está en regla, y se le explica al equipo por qué.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Con quién piden la licencia de las grabaciones que suenan por internet?",
                opciones: [
                  { texto: "Con SoundExchange, que administra una licencia que fija la ley.", bien: true, explica: "Para transmitir las grabaciones por internet sin que el oyente elija la canción, SoundExchange administra una licencia que fija la ley." },
                  { texto: "Con las sociedades de autores, que también dan la de las canciones.", explica: "Las sociedades de autores dan las licencias de las canciones; la de las grabaciones, SoundExchange." },
                  { texto: "Con CCLI, que da la licencia de transmisión de los cultos de la iglesia.", explica: "La licencia de transmisión de CCLI es para la alabanza de los cultos transmitidos." },
                ],
                apoyo: "Paso 2, averiguar qué licencias necesita: las de las canciones, con las sociedades de autores, y la de las grabaciones, con SoundExchange",
                explica: "Las canciones se licencian con las sociedades de autores, y las grabaciones que suenan por internet, con SoundExchange.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué programa de transmisión conviene usar?",
                opciones: [
                  { texto: "Uno que lleve el registro de cada canción que suena.", bien: true, explica: "Las licencias piden el registro de cada canción que suena." },
                  { texto: "El más barato, aunque no guarde nada de lo que suena.", explica: "Las licencias piden llevar el registro de cada canción que suena." },
                  { texto: "Uno que deje a cada oyente escoger qué canción escuchar.", explica: "La licencia de SoundExchange no cubre que el oyente escoja qué canción escuchar." },
                ],
                apoyo: "Paso 4, usar un programa de transmisión que lleve el registro de cada canción que suena, porque las licencias lo piden",
                explica: "Se usa un programa de transmisión que lleve el registro de cada canción que suena, porque las licencias lo piden.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, pedir los precios para una radio no comercial, y ponerlos en el presupuesto",
                clave: {
                  id: "pr-comunicaciones-2-4-a6-1",
                  tipo: "corta",
                  pregunta: "El encargado pregunta qué más hay que hacer para volver al aire y seguir en regla. ¿Qué le dices?",
                  ideas: [
                    { id: "precios", peso: 34, texto: "Pedir los precios para una radio no comercial y ponerlos en el presupuesto.", formas: ["precio*", "presupuesto", "no comercial", "tarifa*"] },
                    { id: "permiso", peso: 33, texto: "Buscar también música que sus autores permiten usar, con su permiso por escrito.", formas: ["por escrito", "permiso escrito", "autores (permiten|permitan|dejan)", "su permiso", "con permiso"] },
                    { id: "revisar", peso: 33, texto: "Volver al aire en regla y revisar las licencias cada año.", formas: ["cada ano", "todos los anos", "revis* (las|sus) licencias", "renov*"] },
                  ],
                  modelo: "Le digo que pidamos los precios para una radio no comercial y los pongamos en el presupuesto, que busquemos música que sus autores permiten usar, con su permiso por escrito, y que, ya en regla, revisemos las licencias cada año.",
                },
              },
            ],
          },
          {
            apoyo: "Una radio en regla tiene sus licencias, lleva su registro y da testimonio también en la manera en que paga",
            ref: "Lucas 10:7",
            titulo: "La radio que quiere ahorrar",
            relato: [
              "Conduces el programa de alabanza de la radio por internet de tu iglesia. La radio ya está en regla: tiene sus licencias y lleva el registro de lo que suena.",
              "Un hermano propone ahorrar el año que viene el dinero de las licencias y poner la música que encuentre en internet.",
              "Otro pregunta si pueden ofrecer también las descargas de las canciones.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes al que quiere ahorrar el dinero de las licencias?",
                opciones: [
                  { texto: "Que sin permiso el creador no recibe nada y la radio pierde su testimonio.", bien: true, explica: "En regla, el que crea recibe lo que le corresponde; sin permiso, el creador no recibe nada, y la radio se arriesga a reclamos y cierres y pierde su testimonio." },
                  { texto: "Que está bien: con el dinero que ahorren se pueden comprar equipos nuevos.", explica: "El obrero es digno de su salario: los que escriben y graban la música también trabajan." },
                  { texto: "Que solo lo hagan un año, y que al siguiente vuelvan a pagar las licencias.", explica: "Usar la música sin permiso, aunque sea un año, es tomar lo que no es nuestro." },
                ],
                apoyo: "En regla: el que crea recibe lo que le corresponde. Sin permiso: el creador no recibe nada",
                explica: "Una radio cristiana también da testimonio en la manera en que paga lo que usa.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué respondes sobre ofrecer las descargas de las canciones?",
                opciones: [
                  { texto: "Que la licencia de SoundExchange no las cubre: hace falta otro permiso.", bien: true, explica: "Lo que esa licencia no cubre: los pódcasts, las descargas, ni que el oyente escoja qué canción escuchar." },
                  { texto: "Que sí se puede, porque la licencia de la radio cubre también las descargas.", explica: "La licencia de SoundExchange no cubre las descargas: hace falta otro permiso." },
                  { texto: "Que se puede, siempre que las descargas sean gratis para los oyentes de la radio.", explica: "La licencia de SoundExchange no cubre las descargas: hace falta otro permiso." },
                ],
                apoyo: "Lo que esa licencia no cubre: los pódcasts, las descargas, ni que el oyente escoja qué canción escuchar",
                explica: "La licencia de SoundExchange no cubre los pódcasts ni las descargas: para eso hace falta otro permiso.",
              },
              {
                tipo: "situacion",
                pregunta: "Les queda una duda sobre una licencia. ¿A quién le preguntan?",
                opciones: [
                  { texto: "A la sociedad de autores, a SoundExchange o a un abogado.", bien: true, explica: "Ante una duda, se pregunta a la sociedad de autores, a SoundExchange o a un abogado." },
                  { texto: "Al primer foro de internet que encuentren sobre música cristiana.", explica: "Ante una duda, se pregunta a la sociedad de autores, a SoundExchange o a un abogado." },
                  { texto: "A nadie: si no están seguros, siguen como mejor les parezca a ellos.", explica: "Las reglas y los precios de las licencias cambian: ante una duda, se pregunta." },
                ],
                apoyo: "ante una duda, se pregunta a la sociedad de autores, a SoundExchange o a un abogado",
                explica: "Las reglas y los precios de las licencias cambian, y la lección es una guía general, no un consejo legal: ante una duda, se pregunta a quien sabe.",
              },
              {
                tipo: "explica",
                apoyo: "Una radio en regla tiene sus licencias, lleva su registro y da testimonio también en la manera en que paga",
                clave: {
                  id: "pr-comunicaciones-2-4-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué tiene que seguir haciendo la radio para mantener su música en regla?",
                  ideas: [
                    { id: "licencias", peso: 34, texto: "Tener sus licencias: las de las canciones y la de las grabaciones.", formas: ["sus licencias", "las licencias", "pagar (las|sus) licencias", "soundexchange", "sociedad* de autores"] },
                    { id: "registro", peso: 33, texto: "Llevar el registro de cada canción que suena.", formas: ["registr*"] },
                    { id: "revisar", peso: 33, texto: "Revisar las licencias cada año.", formas: ["cada ano", "todos los anos", "revis* (las|sus) licencias", "renov*"] },
                  ],
                  errores: [
                    { id: "ahorrar", texto: "Una radio en regla tiene sus licencias: sin permiso, el creador no recibe nada.", formas: ["ahorr*", "sin (licencias|permiso)", "bajad* de internet", "(encontremos|encuentre|encuentren) en internet"], anula: "licencias" },
                    { id: "sin-registro", texto: "Las licencias piden llevar el registro de cada canción que suena.", formas: ["(deje|dejar|dejen|dejemos) de llevar", "sin (registro|registrar)"], anula: "registro" },
                  ],
                  modelo: "Tiene que seguir con sus licencias, las de las canciones y la de las grabaciones con SoundExchange, llevar el registro de cada canción que suena y revisar las licencias cada año.",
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
            apoyo: "Las canciones, es decir, la letra y la música: sus licencias se piden a las sociedades de autores, como ASCAP, BMI, SESAC y GMR, según el catálogo de cada canción",
            clave: {
              id: "pr-comunicaciones-2-4-a7-1",
              tipo: "corta",
              pregunta: "¿Qué dos licencias necesita una radio por internet para su música, y quién da cada una?",
              ideas: [
                { id: "canciones", peso: 50, texto: "La de las canciones, la letra y la música, con las sociedades de autores, como ASCAP, BMI, SESAC y GMR.", formas: ["sociedad* de autores", "ascap", "bmi", "sesac", "gmr", "letra y la musica", "letra y musica"] },
                { id: "grabaciones", peso: 50, texto: "La de las grabaciones que suenan por internet, con SoundExchange.", formas: ["soundexchange", "sound exchange", "grabacion*"] },
              ],
              errores: [
                { id: "canciones-sx", texto: "Las canciones se licencian con las sociedades de autores; SoundExchange es para las grabaciones.", formas: ["canciones (con|a) soundexchange", "letra (con|a) soundexchange"], anula: "canciones" },
                { id: "grabaciones-soc", texto: "Las grabaciones que suenan por internet se licencian con SoundExchange.", formas: ["grabacion* (con|a) (las|una) sociedad*", "grabacion* (con|a) (ascap|bmi|sesac|gmr)"], anula: "grabaciones" },
              ],
              modelo: "Necesita la licencia de las canciones, es decir, la letra y la música, que dan las sociedades de autores como ASCAP o BMI, y la licencia de las grabaciones que suenan por internet, que da SoundExchange.",
            },
          },
          {
            apoyo: "Las grabaciones: para transmitirlas por internet sin que el oyente elija la canción, SoundExchange administra una licencia que fija la ley, y las radios no comerciales pagan según sus propias tarifas",
            clave: {
              id: "pr-comunicaciones-2-4-a7-2",
              tipo: "corta",
              pregunta: "Un hermano cree que la licencia de SoundExchange le permite a la radio hacer cualquier cosa con la música. ¿Qué cubre esa licencia y qué no cubre?",
              ideas: [
                { id: "cubre", peso: 50, texto: "Cubre transmitir las grabaciones por internet sin que el oyente elija la canción.", formas: ["transmit* grabaciones", "grabaciones por internet", "transmit* por internet", "sin que el oyente (elija|escoja)", "por internet"] },
                { id: "no-cubre", peso: 50, negativa: true, texto: "No cubre los pódcasts, las descargas ni que el oyente escoja qué canción escuchar: hace falta otro permiso.", formas: ["podcast*", "descarga*", "otro permiso"] },
              ],
              errores: [
                { id: "cubre-podcast", texto: "La licencia de SoundExchange no cubre los pódcasts ni las descargas.", formas: ["cubre (los|las) (podcast*|descarga*)", "(si|tambien) cubre (los|las)", "(sirve|vale) para (los|las) (podcast*|descarga*)"], anula: "no-cubre" },
              ],
              modelo: "La licencia de SoundExchange cubre transmitir las grabaciones por internet sin que el oyente elija la canción. No cubre los pódcasts, las descargas ni que el oyente escoja qué canción escuchar: para eso hace falta otro permiso.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. La radio al aire y sus reglas
    "comunicaciones-2-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué la FCC les da licencia y les pone reglas a las emisoras?", reverso: "Porque las emisoras usan ondas que son de todos.", apoyo: "Las emisoras que salen al aire usan ondas que son de todos, y por eso la FCC, la comisión federal de comunicaciones, les da su licencia y les pone reglas" },
              { frente: "¿Qué es la FCC?", reverso: "La comisión federal de comunicaciones.", apoyo: "la FCC, la comisión federal de comunicaciones" },
              { frente: "¿Qué le pide Pablo a Tito que les recuerde a los creyentes?", reverso: "Que se sujeten a los gobernantes y autoridades, y que obedezcan.", apoyo: "Pablo le pide a Tito: «Recuérdales que se sujeten a los gobernantes y autoridades, que obedezcan, que estén dispuestos a toda buena obra»" },
              { frente: "¿Qué es una identificación a tiempo, según la lección?", reverso: "También es fidelidad.", apoyo: "Una identificación a tiempo también es fidelidad" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es obedecer las reglas para una radio cristiana, según la lección?", reverso: "Parte de su testimonio.", apoyo: "Obedecer las reglas también es parte del testimonio" },
              { frente: "¿Qué escribe Pedro en 1 Pedro 2:13?", reverso: "«Por causa del Señor someteos a toda institución humana».", apoyo: "Y Pedro escribe: «Por causa del Señor someteos a toda institución humana»" },
              { frente: "¿Qué dijo Jesús del que es fiel en lo muy poco?", reverso: "Que también en lo más es fiel.", apoyo: "Jesús dijo: «El que es fiel en lo muy poco, también en lo más es fiel»" },
              { frente: "¿Qué licencias necesita una radio que solo transmite por internet?", reverso: "Las de la música; la de la FCC no la necesita.", apoyo: "Una radio que solo transmite por internet no necesita una licencia de la FCC, pero sí necesita las licencias de la música" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "Pedro pide someterse a toda institución humana. ¿Por causa de quién? Toca la palabra que lo dice.",
            texto: "Por causa del [[Señor]] someteos a toda institución humana",
            apoyo: "Obedecer las reglas también es parte del testimonio",
            ref: "1 Pedro 2:13",
            explica: "Pedro escribe: «Por causa del Señor someteos a toda institución humana». Obedecer las reglas también es parte del testimonio.",
          },
          {
            consigna: "¿Qué dos cosas pide Pablo que hagan los creyentes con los gobernantes y autoridades? Toca las dos palabras que lo dicen.",
            texto: "Recuérdales que se [[sujeten]] a los gobernantes y autoridades, que [[obedezcan]], que estén dispuestos a toda buena obra",
            apoyo: "La Biblia pide sujetarse a las autoridades y someterse a toda institución humana, y ser fieles en lo poco",
            ref: "Tito 3:1",
            explica: "Pablo le pide a Tito: «Recuérdales que se sujeten a los gobernantes y autoridades, que obedezcan, que estén dispuestos a toda buena obra». Una radio cristiana obedece las reglas como parte de su testimonio.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Lo puede decir al aire una emisora no comercial sobre su patrocinador? Lleva cada frase a su grupo.",
            grupos: ["Se puede decir al aire", "No se puede decir al aire"],
            frases: [
              { texto: "Este programa es posible gracias a la Panadería La Espiga", grupo: 0 },
              { texto: "La Panadería La Espiga, panes y pasteles desde 1990", grupo: 0 },
              { texto: "La Panadería La Espiga está en la calle Main", grupo: 0 },
              { texto: "Vaya hoy a la Panadería La Espiga", grupo: 1 },
              { texto: "Compre hoy y reciba un veinte por ciento de descuento", grupo: 1 },
              { texto: "Lleve dos panes y le regalamos otro", grupo: 1 },
            ],
            apoyo: "Los patrocinadores: la emisora puede decir quién la apoya, a qué se dedica y dónde está, pero no puede llamar a comprar ni ofrecer descuentos o regalos para que compren",
            explica: "De un patrocinador se puede decir quién apoya, a qué se dedica y dónde está; no se puede llamar a comprar ni ofrecer descuentos o regalos para que compren.",
          },
          {
            consigna: "Un taller mecánico apoya la emisora no comercial de la iglesia. ¿Se puede decir al aire o no se puede? Lleva cada frase a su grupo.",
            grupos: ["Se puede decir al aire", "No se puede decir al aire"],
            frases: [
              { texto: "Este programa es posible gracias al Taller Hermanos García", grupo: 0 },
              { texto: "Taller Hermanos García, mecánica general", grupo: 0 },
              { texto: "El Taller Hermanos García está en la calle Elm", grupo: 0 },
              { texto: "Traiga su auto hoy", grupo: 1 },
              { texto: "Le damos el cambio de aceite gratis", grupo: 1 },
              { texto: "Llame ya y aparte su cita en el taller", grupo: 1 },
              { texto: "Los precios más bajos de toda la ciudad", grupo: 1 },
            ],
            apoyo: "Paso 2, proponerle lo que sí se permite: el nombre del taller, a qué se dedica y dónde está",
            explica: "Se puede decir el nombre del taller, a qué se dedica y dónde está, de forma breve y objetiva; no se puede llamar a comprar, ofrecer regalos ni promover lo que se vende.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre las reglas de una emisora no comercial: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Ninguna emisora de AM o FM puede salir al aire sin una licencia de la FCC.", verdad: true, explica: "Así lo dice la lección: la licencia la da la FCC.", apoyo: "La licencia: ninguna emisora de AM o FM puede salir al aire sin una licencia de la FCC" },
              { texto: "Una FM de baja potencia puede vender anuncios, como cualquier emisora comercial.", verdad: false, explica: "La FM de baja potencia es solo educativa y no comercial, para organizaciones sin fines de lucro, como las iglesias.", apoyo: "La FM de baja potencia: es solo educativa y no comercial, para organizaciones sin fines de lucro, como las iglesias" },
              { texto: "Cada hora, la emisora dice sus letras de llamada y la ciudad de su licencia.", verdad: true, explica: "Lo hace al empezar y al terminar cada tiempo de transmisión, y cada hora, lo más cerca posible de la hora en punto.", apoyo: "La emisora se identifica cada hora con sus letras de llamada y su ciudad" },
            ],
          },
          {
            consigna: "Sobre la licencia y la identificación: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Una radio que solo transmite por internet necesita una licencia de la FCC.", verdad: false, explica: "No la necesita, pero sí necesita las licencias de la música.", apoyo: "Una radio que solo transmite por internet no necesita una licencia de la FCC, pero sí necesita las licencias de la música" },
              { texto: "Con 100 vatios, una FM de baja potencia llega a unos 5,6 kilómetros a la redonda.", verdad: true, explica: "Así lo dice la lección.", apoyo: "con 100 vatios llega a unos 5,6 kilómetros a la redonda" },
              { texto: "La emisora se identifica una sola vez al día, cuando empieza a transmitir.", verdad: false, explica: "Se identifica al empezar y al terminar cada tiempo de transmisión, y cada hora, lo más cerca posible de la hora en punto.", apoyo: "al empezar y al terminar cada tiempo de transmisión, y cada hora, lo más cerca posible de la hora en punto" },
              { texto: "La FM de baja potencia se pide cuando la FCC abre un período para solicitarla.", verdad: true, explica: "Como el período de diciembre de 2023.", apoyo: "se pide cuando la FCC abre un período para solicitarla, como el de diciembre de 2023" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "El locutor del turno de la tarde te dice: Ya dije las letras de llamada al empezar el turno; no hace falta repetirlas cada hora.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que cada hora, cerca de la hora en punto, se dicen las letras y la ciudad.", bien: true, explica: "La emisora dice sus letras de llamada y la ciudad de su licencia al empezar y al terminar cada tiempo de transmisión, y cada hora, lo más cerca posible de la hora en punto." },
              { texto: "Que tiene razón: basta con decirlas una sola vez, al empezar el turno de la tarde.", explica: "También se identifica cada hora, no solo al empezar." },
              { texto: "Que solo hace falta decir el nombre del programa, no las letras de llamada.", explica: "La identificación lleva las letras de llamada y la ciudad de la licencia." },
              { texto: "Que las diga cuando se acuerde, porque la hora exacta no le importa a nadie.", explica: "Se dicen cada hora, lo más cerca posible de la hora en punto: una identificación a tiempo también es fidelidad." },
            ],
            apoyo: "Una identificación a tiempo también es fidelidad",
            ref: "Lucas 16:10",
            explica: "«El que es fiel en lo muy poco, también en lo más es fiel»: una identificación a tiempo también es fidelidad.",
          },
          {
            caso: "Un hermano de la junta de la iglesia te dice: Pidamos una FM de baja potencia y vendamos anuncios para sostener la iglesia.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que esa FM es solo educativa y no comercial: no se venden anuncios.", bien: true, explica: "La FM de baja potencia es solo educativa y no comercial, para organizaciones sin fines de lucro, como las iglesias." },
              { texto: "Que está bien: con 100 vatios se pueden vender anuncios a todo el barrio.", explica: "Llega a unos 5,6 kilómetros, pero es solo educativa y no comercial." },
              { texto: "Que primero salgan al aire con los anuncios, y que pidan la licencia después.", explica: "Ninguna emisora de AM o FM puede salir al aire sin una licencia de la FCC." },
              { texto: "Que vendan anuncios solo los domingos, para no abusar de la emisora.", explica: "La FM de baja potencia es no comercial todos los días." },
            ],
            apoyo: "la FM de baja potencia es educativa, no comercial y para organizaciones sin fines de lucro",
            explica: "La FM de baja potencia es educativa, no comercial y para organizaciones sin fines de lucro: a sus patrocinadores solo los agradece de forma objetiva.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 1, agradecerle su apoyo y explicarle con amabilidad que una emisora no comercial no puede llamar a comprar ni ofrecer regalos",
            ref: "Tito 3:1",
            situacion: "Produces el programa de la tarde en la FM de baja potencia de tu iglesia. El dueño de un taller mecánico apoya el programa y te pide que digan al aire: traiga su auto hoy y le damos el cambio de aceite gratis.",
            escenas: [
              {
                id: "e1",
                narra: "El dueño del taller te llama para pedirte el anuncio.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Le agradeces su apoyo y le explicas con amabilidad la regla.", valor: 2, explica: "Es el primer paso: agradecerle su apoyo y explicarle con amabilidad que una emisora no comercial no puede llamar a comprar ni ofrecer regalos.", siguiente: "e2" },
                  { texto: "Le dices que sí: un anuncio así ayuda a sostener el programa.", valor: 0, explica: "Una emisora no comercial no puede llamar a comprar ni ofrecer regalos para que compren.", siguiente: "e1b" },
                  { texto: "Le dices que no, sin explicarle por qué, y cortas la llamada.", valor: 1, explica: "Decir que no está bien, pero se le agradece su apoyo y se le explica con amabilidad.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "El encargado de la emisora oye el anuncio y te pregunta qué pasó.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Lo sacas del aire y hablas con el dueño para cambiar el texto.", valor: 2, explica: "Obedecer las reglas también es parte del testimonio: se corrige y se habla con el patrocinador.", siguiente: "e2" },
                  { texto: "Lo dejas al aire toda la semana, para no quedar mal con el dueño.", valor: 0, explica: "Una emisora no comercial no puede llamar a comprar ni ofrecer regalos, aunque el patrocinador lo pida.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "El dueño entiende y te pregunta qué sí pueden decir de su taller.",
                pregunta: "¿Qué le propones?",
                opciones: [
                  { texto: "El nombre del taller, a qué se dedica y dónde está.", valor: 2, explica: "Es lo que sí se permite: el nombre del taller, a qué se dedica y dónde está." },
                  { texto: "Sus precios y sus ofertas, pero dichos con mucha cortesía.", valor: 0, explica: "No se pueden ofrecer descuentos ni promover lo que se vende, aunque sea con cortesía." },
                  { texto: "Solo el nombre del taller, sin decir a qué se dedica ni dónde está.", valor: 1, explica: "Se puede decir más: quién apoya, a qué se dedica y dónde está." },
                ],
              },
              {
                id: "e3",
                narra: "Ya escribieron juntos el texto: este programa es posible gracias al Taller Hermanos García, mecánica general, en la calle Elm.",
                pregunta: "¿Qué haces antes de grabarlo?",
                opciones: [
                  { texto: "Lo revisas con el encargado de la emisora.", valor: 2, explica: "Antes de grabar el texto, se revisa con el encargado de la emisora." },
                  { texto: "Lo grabas de una vez, porque ya lo escribieron entre los dos.", valor: 1, explica: "El texto está bien, pero antes de grabarlo se revisa con el encargado de la emisora." },
                  { texto: "Le agregas al final una invitación: visítelo hoy mismo.", valor: 0, explica: "Eso es una llamada a comprar, y una emisora no comercial no la puede hacer." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 5, guardar en los archivos de la emisora el texto que salió al aire",
            ref: "Lucas 16:10",
            situacion: "Conduces el programa de la mañana en la emisora FM de baja potencia de tu iglesia. La Panadería La Espiga apoya el programa, y su dueña quiere que digas al aire: compre hoy y reciba un veinte por ciento de descuento.",
            escenas: [
              {
                id: "e1",
                narra: "La dueña te entrega el texto que quiere que leas.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le agradeces y le explicas que no se pueden ofrecer descuentos.", valor: 2, explica: "Se le agradece su apoyo y se le explica que una emisora no comercial no puede ofrecer descuentos o regalos para que compren." },
                  { texto: "Lo lees tal cual: ella apoya el programa y hay que cuidarla mucho.", valor: 0, explica: "Una emisora no comercial no puede llamar a comprar ni ofrecer descuentos, aunque el patrocinador lo pida." },
                  { texto: "Lo lees, pero cambias el veinte por un diez por ciento de descuento.", valor: 0, explica: "Ningún descuento se puede ofrecer: ni el veinte ni el diez por ciento." },
                ],
              },
              {
                id: "e2",
                narra: "Ella acepta y te pide ayuda para escribir otro texto.",
                pregunta: "¿Qué texto le propones?",
                opciones: [
                  { texto: "Este programa es posible gracias a la Panadería La Espiga, en la calle Main.", valor: 2, explica: "Es un agradecimiento permitido: dice quién apoya y dónde está." },
                  { texto: "Vaya hoy mismo a la Panadería La Espiga, en la calle Main, y pruebe sus panes.", valor: 0, explica: "Eso es una llamada a comprar, y no se permite." },
                  { texto: "La Panadería La Espiga, con los panes más ricos y más baratos de toda la ciudad.", valor: 0, explica: "Eso es la promoción de lo que se vende, no una información breve y objetiva." },
                ],
              },
              {
                id: "e3",
                narra: "El agradecimiento ya salió al aire.",
                pregunta: "¿Qué haces con el texto?",
                opciones: [
                  { texto: "Lo guardas en los archivos de la emisora.", valor: 2, explica: "El texto que salió al aire se guarda en los archivos de la emisora." },
                  { texto: "Lo borras, porque una vez dicho ya no hace falta para nada.", valor: 0, explica: "El texto que salió al aire se guarda en los archivos de la emisora." },
                  { texto: "Se lo devuelves a la dueña, para que ella lo guarde en la panadería.", valor: 0, explica: "Lo guarda la emisora, en sus propios archivos." },
                ],
              },
              {
                id: "e4",
                narra: "La dueña quiere agregar otra frase, y tú no estás seguro de si la regla la permite.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le preguntas a un abogado que conozca las reglas de la FCC.", valor: 2, explica: "Si hay una duda, se le pregunta a un abogado que conozca las reglas de la FCC." },
                  { texto: "La dices al aire una vez, y si nadie se queja, la dejas en el texto.", valor: 0, explica: "Ante una duda no se prueba al aire: se pregunta a un abogado que conozca las reglas de la FCC." },
                  { texto: "Le dices que no a todo lo que ella pida, sin averiguar nada más.", valor: 1, explica: "Cuidar la regla está bien, pero ante una duda se pregunta a un abogado que conozca las reglas de la FCC." },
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
            apoyo: "Paso 2, proponerle lo que sí se permite: el nombre del taller, a qué se dedica y dónde está",
            ref: "Tito 3:1",
            clave: {
              id: "pr-comunicaciones-2-5-a7-1",
              tipo: "corta",
              pregunta: "La cafetería que apoya la emisora no comercial pide que digan al aire: venga hoy y le regalamos un café. ¿Qué le respondes al dueño?",
              ideas: [
                { id: "agradece", peso: 30, texto: "Agradecerle su apoyo, con amabilidad.", formas: ["agradec*", "amabilidad", "amable*", "gracias por", "doy las gracias", "con carino"] },
                { id: "regla", peso: 40, negativa: true, texto: "Explicarle que una emisora no comercial no puede llamar a comprar ni ofrecer regalos.", formas: ["llamar a comprar", "invitar a comprar", "no (puede|podemos|pueden) (llamar|ofrecer|regalar|invitar|decir)", "no se (puede|permite) (llamar|ofrecer|regalar|invitar|decir)", "ni (ofrecer|regalar|regalos|descuentos)", "no comercial"] },
                { id: "propone", peso: 30, texto: "Proponerle lo que sí se permite: el nombre, a qué se dedica y dónde está.", formas: ["a que se dedica", "donde esta", "el nombre", "su nombre", "es posible gracias"] },
              ],
              errores: [
                { id: "regalo", texto: "Una emisora no comercial no puede llamar a comprar ni ofrecer regalos para que compren.", formas: ["(puede|pueden|podemos) (ofrecer|dar|anunciar|regalar) (descuentos|regalos|regalo|cafe)", "(puede|pueden|podemos) (llamar|invitar) a comprar", "(decimos|diremos|digamos) (venga|vengan|regalamos)"], anula: "regla" },
              ],
              modelo: "Le agradezco su apoyo y le explico con amabilidad que una emisora no comercial no puede llamar a comprar ni ofrecer regalos. Le propongo decir lo que sí se permite: el nombre de su cafetería, a qué se dedica y dónde está.",
            },
          },
          {
            apoyo: "la emisora puede decir quién la apoya, a qué se dedica y dónde está, pero no puede llamar a comprar ni ofrecer descuentos o regalos para que compren",
            ref: "1 Pedro 2:13",
            clave: {
              id: "pr-comunicaciones-2-5-a7-2",
              tipo: "corta",
              pregunta: "La dueña de una floristería que apoya la emisora no comercial pide que digan: compre dos ramos y le regalamos uno. ¿Qué le respondes, y qué texto le propones?",
              ideas: [
                { id: "regla", peso: 50, negativa: true, texto: "Que una emisora no comercial no puede llamar a comprar ni ofrecer descuentos o regalos para que compren.", formas: ["llamar a comprar", "invitar a comprar", "no (puede|podemos|pueden) (llamar|ofrecer|regalar|invitar|decir)", "no se (puede|permite) (llamar|ofrecer|regalar|invitar|decir)", "ni (ofrecer|regalar|regalos|descuentos)", "no comercial"] },
                { id: "texto", peso: 50, texto: "Un agradecimiento con quién apoya, a qué se dedica y dónde está: este programa es posible gracias a la floristería.", formas: ["es posible gracias", "gracias a (la|su)", "a que se dedica", "donde esta", "quien apoya"] },
              ],
              errores: [
                { id: "regalo", texto: "Una emisora no comercial no puede ofrecer descuentos ni regalos para que compren.", formas: ["(puede|pueden|podemos) (ofrecer|dar|anunciar) (descuentos|regalos|regalo)", "(puede|pueden|podemos) (llamar|invitar) a comprar", "(decimos|diremos|digamos) regalamos"], anula: "regla" },
              ],
              modelo: "Le respondo que una emisora no comercial no puede llamar a comprar ni ofrecer regalos para que compren. Le propongo decir: este programa es posible gracias a la floristería, flores y arreglos, en la calle principal.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Los oyentes: llamadas, pedidos y comunidad
    "comunicaciones-2-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hay detrás de cada oyente?", reverso: "Una persona: alguien solo, alguien enfermo, alguien que busca a Dios.", apoyo: "Detrás de cada oyente hay una persona: alguien que está solo, alguien enfermo, alguien que busca a Dios" },
              { frente: "¿Qué dijo Jesús de sus ovejas en Juan 10:27?", reverso: "«Mis ovejas oyen mi voz, y yo las conozco, y me siguen».", apoyo: "Jesús dijo: «Mis ovejas oyen mi voz, y yo las conozco, y me siguen»" },
              { frente: "¿Quién abre el corazón del que escucha?", reverso: "Dios, como abrió el corazón de Lidia.", apoyo: "Es Dios quien abre el corazón del que escucha" },
              { frente: "¿Qué pide Santiago 1:19, también al que habla en la radio?", reverso: "Ser pronto para oír, tardo para hablar y tardo para airarse.", apoyo: "«todo hombre sea pronto para oír, tardo para hablar, tardo para airarse»" },
            ],
          },
          {
            tarjetas: [
              { frente: "Además de hablar, ¿qué hace una radio cristiana?", reverso: "Escucha, ora y acompaña a los que la escuchan.", apoyo: "Una radio cristiana no solo habla: también escucha, ora y acompaña a los que la escuchan" },
              { frente: "¿A quiénes conoce el buen pastor?", reverso: "A los suyos: a sus ovejas.", apoyo: "El buen pastor conoce a los suyos" },
              { frente: "¿Qué hizo el Señor mientras Lidia oía a Pablo?", reverso: "Le abrió el corazón para que estuviera atenta.", apoyo: "Lidia estaba oyendo a Pablo, y «el Señor abrió el corazón de ella para que estuviese atenta»" },
              { frente: "¿Qué no sabe una radio que solo habla?", reverso: "Quién la oye.", apoyo: "Que habla: no sabe quién la oye" },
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
            consigna: "¿Es una radio que solo habla o una radio que escucha? Lleva cada frase a su grupo.",
            grupos: ["Una radio que solo habla", "Una radio que escucha"],
            frases: [
              { texto: "Solo transmite", grupo: 0 },
              { texto: "No sabe quién la oye", grupo: 0 },
              { texto: "Termina el programa y se olvida", grupo: 0 },
              { texto: "Recibe llamadas, mensajes y pedidos, y los atiende", grupo: 1 },
              { texto: "Conoce a sus oyentes y ora por ellos", grupo: 1 },
              { texto: "Les da seguimiento a los que piden ayuda", grupo: 1 },
            ],
            apoyo: "Una radio cristiana no solo habla: también escucha, ora y acompaña a los que la escuchan",
            ref: "Juan 10:27",
            explica: "La radio que solo habla transmite, no sabe quién la oye y se olvida al terminar; la que escucha recibe y atiende las llamadas y los pedidos, conoce a sus oyentes, ora por ellos y da seguimiento a los que piden ayuda.",
          },
          {
            consigna: "¿Así escucha una radio a sus oyentes, o así no los escucha? Lleva cada frase a su grupo.",
            grupos: ["Así escucha a sus oyentes", "Así no los escucha"],
            frases: [
              { texto: "Ora por los pedidos que llegan cada día", grupo: 0 },
              { texto: "Vuelve a llamar a quien necesita conversar más", grupo: 0 },
              { texto: "Lee y responde los mensajes que recibe", grupo: 0 },
              { texto: "Deja sin respuesta los mensajes que llegan", grupo: 1 },
              { texto: "Olvida los pedidos al terminar el programa", grupo: 1 },
              { texto: "Habla sin saber quién la está oyendo", grupo: 1 },
            ],
            apoyo: "Que escucha: recibe llamadas, mensajes y pedidos, y los atiende",
            ref: "Santiago 1:19",
            explica: "Una radio que escucha recibe llamadas, mensajes y pedidos, y los atiende; ora por sus oyentes y vuelve a llamar a quien necesita conversar más. La que no escucha deja todo sin respuesta y se olvida al terminar.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una oyente que llama al programa te dice: Soy Marta Ríos, vivo en la calle Oak; oren por mi hijo, que está preso.",
            pregunta: "Al aire, ¿cómo presentas su pedido?",
            opciones: [
              { texto: "Con su primer nombre, y oras con respeto, sin contar lo privado.", bien: true, explica: "Al aire se usa solo el primer nombre, y se ora por los pedidos con respeto, sin contar lo que la persona no quiere que se sepa." },
              { texto: "Con su nombre completo y su calle, para que los vecinos la ayuden.", explica: "Al aire no se dicen apellidos, direcciones ni detalles privados." },
              { texto: "Contando lo de su hijo preso, para que todos oren con más fuerza.", explica: "Se ora sin contar lo que la persona no quiere que se sepa: al aire no se dicen detalles privados." },
              { texto: "No lo presentas: un pedido tan delicado no se lleva a la oración.", explica: "Los pedidos de oración se oran con respeto; no se dejan de lado." },
            ],
            apoyo: "Al aire: se usa solo el primer nombre, y no se dicen apellidos, direcciones ni detalles privados",
            explica: "Al aire se usa solo el primer nombre, y no se dicen apellidos, direcciones ni detalles privados; se ora por el pedido con respeto.",
          },
          {
            caso: "Un niño llama al programa y te dice: Hola, soy Tomás Pérez, vivo en la calle Pine y quiero saludar a mi abuela.",
            pregunta: "¿Qué haces?",
            opciones: [
              { texto: "No le pides datos al aire, y le pides que llame con permiso de sus padres.", bien: true, explica: "A los niños no se les piden datos al aire, y se les pide que llamen con el permiso de sus padres." },
              { texto: "Le pides su dirección completa, para mandarle un regalo de parte de la radio.", explica: "A los niños no se les piden datos al aire." },
              { texto: "Lo saludas con su nombre completo y su calle, para que su abuela lo oiga.", explica: "Al aire no se dicen apellidos ni direcciones, y a los niños no se les piden datos." },
              { texto: "Le cuelgas enseguida, porque un niño no puede llamar a la radio.", explica: "Los niños pueden llamar, con el permiso de sus padres, y no se les piden datos al aire." },
            ],
            apoyo: "Los niños: no se les piden datos al aire, y se les pide que llamen con el permiso de sus padres",
            explica: "A los niños no se les piden datos al aire, y se les pide que llamen con el permiso de sus padres.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena cómo se atiende una llamada con un pedido de oración, del primer paso al último.",
            pasos: [
              "Alguien del equipo recibe la llamada antes del aire",
              "El equipo pregunta el nombre y el motivo, y avisa al locutor",
              "Al aire, el locutor usa solo el primer nombre",
              "Se ora por el pedido con respeto, sin contar lo privado",
              "Fuera del aire, el equipo vuelve a llamar a quien necesita conversar más",
            ],
            apoyo: "Una radio cristiana escucha: recibe las llamadas antes del aire, usa solo el primer nombre, ora por los pedidos sin exponer a nadie y da seguimiento fuera del aire",
            explica: "Antes del aire, alguien del equipo recibe la llamada, pregunta el nombre y el motivo, y le avisa al locutor; al aire se usa solo el primer nombre y se ora con respeto; y fuera del aire, el equipo vuelve a llamar a quien necesita conversar más.",
          },
          {
            consigna: "Una oyente llama para pedir oración por su salud, y necesita conversar más. Ordena lo que hace el equipo, del primer paso al último.",
            pasos: [
              "Le preguntan su nombre y el motivo de la llamada",
              "Le avisan al locutor antes de pasarla al aire",
              "Al aire, la llaman solo por su primer nombre",
              "Oran por ella con respeto, sin detalles privados",
              "Después del programa, una hermana preparada la vuelve a llamar",
            ],
            apoyo: "Antes del aire: alguien del equipo recibe la llamada, pregunta el nombre y el motivo, y le avisa al locutor",
            explica: "Antes del aire se pregunta el nombre y el motivo, y se le avisa al locutor; al aire se usa solo el primer nombre y se ora con respeto; fuera del aire, un hermano o una hermana preparados vuelven a llamar.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Ante un oyente en crisis, lo escucha, saca la llamada del aire, no lo deja solo, le da el 988 o llama al 911 si hay peligro, y le avisa al pastor",
            ref: "Santiago 1:19",
            titulo: "Una llamada en el programa de la noche",
            relato: [
              "Conduces el programa de la noche de la radio de tu iglesia, en vivo.",
              "Entra una llamada: un hombre llora y dice al aire que ya no quiere vivir.",
              "Tu compañero de cabina te mira, esperando lo que vas a hacer.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Mantengo la calma, lo escucho y le digo que hizo bien en llamar.", bien: true, explica: "Lo primero es mantener la calma, escucharlo con atención y decirle que hizo bien en llamar." },
                  { texto: "Le digo enseguida que no piense así, porque la vida es muy bonita.", explica: "Antes de hablar, se escucha: hay que ser pronto para oír y tardo para hablar." },
                  { texto: "Paso una canción y cuelgo, para que nadie más lo oiga llorar al aire.", explica: "Al oyente en crisis no se le deja solo en la línea." },
                ],
                apoyo: "Paso 1, mantener la calma, escucharlo con atención y decirle que hizo bien en llamar",
                explica: "Ante un oyente en crisis, primero se mantiene la calma, se le escucha con atención y se le dice que hizo bien en llamar.",
              },
              {
                tipo: "situacion",
                pregunta: "La llamada sigue al aire. ¿Qué haces con ella?",
                opciones: [
                  { texto: "La saco del aire con cuidado, para hablar con él en privado.", bien: true, explica: "Se saca la llamada del aire con cuidado, para hablar con él en privado y proteger su intimidad." },
                  { texto: "La dejo al aire, para que los oyentes lo animen con sus mensajes.", explica: "Se saca la llamada del aire, para proteger su intimidad." },
                  { texto: "La dejo al aire, pero le pido que no diga su nombre ni su ciudad.", explica: "Aunque no diga su nombre, la llamada se saca del aire para hablar con él en privado." },
                ],
                apoyo: "Paso 2, sacar la llamada del aire con cuidado, para hablar con él en privado y proteger su intimidad",
                explica: "La llamada se saca del aire con cuidado, para hablar con él en privado y proteger su intimidad.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya están fuera del aire. ¿Qué haces ahora?",
                opciones: [
                  { texto: "Le pregunto dónde está y si está a salvo, y no lo dejo solo.", bien: true, explica: "Se le pregunta dónde está y si está a salvo, y no se le deja solo en la línea." },
                  { texto: "Le doy un número de ayuda y cuelgo, para volver pronto al programa.", explica: "No se le deja solo en la línea." },
                  { texto: "Le digo que me llame mañana, cuando esté más tranquilo y descansado.", explica: "Ante una crisis no se deja la llamada para después: se le pregunta si está a salvo y no se le deja solo." },
                ],
                apoyo: "Paso 3, preguntarle dónde está y si está a salvo, y no dejarlo solo en la línea",
                explica: "Fuera del aire se le pregunta dónde está y si está a salvo, y no se le deja solo en la línea.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué número le das, y cuándo llamas al 911?",
                opciones: [
                  { texto: "Le doy el 988, y llamo al 911 si su vida corre un peligro inmediato.", bien: true, explica: "Se le da el 988 y, si su vida corre un peligro inmediato, se llama al 911." },
                  { texto: "Le doy el 911 para que llame él cuando quiera, y sigo con el programa.", explica: "Se le da el 988, y el 911 se llama si su vida corre un peligro inmediato; y no se le deja solo." },
                  { texto: "Ninguno: con orar con él ya basta, aunque su vida esté en peligro.", explica: "Se ora con él si lo desea, pero se le da el 988 y, si su vida corre un peligro inmediato, se llama al 911." },
                ],
                apoyo: "Paso 4, darle el 988 y, si su vida corre un peligro inmediato, llamar al 911",
                explica: "Se le da el 988 y, si su vida corre un peligro inmediato, se llama al 911.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, al aire, pedirles a los oyentes que oren por los que sufren, sin dar su nombre, y avisarle al pastor",
                clave: {
                  id: "pr-comunicaciones-2-6-a5-1",
                  tipo: "corta",
                  pregunta: "Cuando el hombre ya está acompañado, ¿qué haces después con él, y qué dices al volver al aire?",
                  ideas: [
                    { id: "seguimiento", peso: 50, texto: "Orar con él si lo desea y pedirle sus datos para que un hermano preparado le dé seguimiento.", formas: ["seguimiento", "sus datos", "hermano preparado", "hermana preparada", "(oro|orar|oramos|orare) con el", "si lo desea"] },
                    { id: "aire", peso: 50, texto: "Al aire, pedir que oren por los que sufren, sin dar su nombre, y avisarle al pastor.", formas: ["sin (dar|decir) su nombre", "por los que sufren", "avis* al pastor", "al pastor"] },
                  ],
                  modelo: "Oro con él si lo desea y le pido sus datos para que un hermano preparado le dé seguimiento. Al volver al aire, pido a los oyentes que oren por los que sufren, sin dar su nombre, y le aviso al pastor.",
                },
              },
            ],
          },
          {
            apoyo: "El equipo de la radio se prepara antes para estas llamadas: tiene a mano los números de ayuda, sabe a quién avisar y nunca da consejos médicos ni legales al aire",
            ref: "Juan 10:27",
            titulo: "El equipo de la madrugada",
            relato: [
              "Produces el programa de oración de la madrugada, y el pastor quiere que el equipo esté listo por si llama alguien en crisis.",
              "Una noche llama una mujer que dice, entre lágrimas, que ya no quiere vivir.",
              "La llamada está al aire, y tu compañero que conduce te pide ayuda.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "Antes de esa noche, ¿cómo se preparó el equipo?",
                opciones: [
                  { texto: "Con los números de ayuda a mano y sabiendo a quién avisar.", bien: true, explica: "El equipo se prepara antes: tiene a mano los números de ayuda y sabe a quién avisar." },
                  { texto: "Con consejos médicos listos, para darlos al aire si hace falta.", explica: "El equipo nunca da consejos médicos ni legales al aire." },
                  { texto: "No se preparó: estas llamadas casi nunca llegan a una radio.", explica: "El equipo de la radio se prepara antes para estas llamadas." },
                ],
                apoyo: "El equipo de la radio se prepara antes para estas llamadas: tiene a mano los números de ayuda, sabe a quién avisar y nunca da consejos médicos ni legales al aire",
                explica: "El equipo se prepara antes: tiene a mano los números de ayuda, sabe a quién avisar y nunca da consejos médicos ni legales al aire.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué hace tu compañero con la llamada?",
                opciones: [
                  { texto: "La saca del aire con cuidado, para proteger su intimidad.", bien: true, explica: "Se saca la llamada del aire con cuidado, para hablar con ella en privado y proteger su intimidad." },
                  { texto: "La deja al aire, para que la iglesia entera ore por ella ahora.", explica: "La llamada se saca del aire para proteger su intimidad; después se pide orar sin dar su nombre." },
                  { texto: "Le pide que diga su nombre completo al aire, para poder buscarla.", explica: "Al aire no se dicen apellidos ni detalles privados, y la llamada se saca del aire." },
                ],
                apoyo: "Paso 2, sacar la llamada del aire con cuidado, para hablar con él en privado y proteger su intimidad",
                explica: "La llamada se saca del aire con cuidado, para hablar en privado y proteger su intimidad.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya en privado, ella dice que su vida está en peligro en este momento. ¿Qué hacen?",
                opciones: [
                  { texto: "Llaman al 911 y no la dejan sola en la línea.", bien: true, explica: "Si su vida corre un peligro inmediato, se llama al 911, y no se la deja sola en la línea." },
                  { texto: "Le dan el 988 y cuelgan, para seguir con el programa de oración.", explica: "Si su vida corre un peligro inmediato, se llama al 911, y no se la deja sola." },
                  { texto: "Le dan un consejo médico para que se calme mientras tanto en casa.", explica: "El equipo nunca da consejos médicos; si su vida corre un peligro inmediato, se llama al 911." },
                ],
                apoyo: "Paso 4, darle el 988 y, si su vida corre un peligro inmediato, llamar al 911",
                explica: "Si su vida corre un peligro inmediato, se llama al 911, y no se la deja sola en la línea.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 3, preguntarle dónde está y si está a salvo, y no dejarlo solo en la línea",
                clave: {
                  id: "pr-comunicaciones-2-6-a5-2",
                  tipo: "corta",
                  pregunta: "Explica qué cuidados tiene el que atiende la llamada de un oyente en crisis mientras habla con él en privado.",
                  ideas: [
                    { id: "salvo", peso: 50, texto: "Preguntarle dónde está y si está a salvo, y no dejarlo solo en la línea.", formas: ["donde esta", "a salvo", "no (lo|la) (deja|dejo|dejamos|dejar|deje) sol*", "sin dejarl* sol*", "acompan*", "no colgar", "no cuelg*"] },
                    { id: "numeros", peso: 50, texto: "Darle el 988 y, si su vida corre un peligro inmediato, llamar al 911.", formas: ["988", "911"] },
                  ],
                  modelo: "Le pregunta dónde está y si está a salvo, y no lo deja solo en la línea. Le da el 988 y, si su vida corre un peligro inmediato, llama al 911.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre cómo acompañar a un oyente en crisis tiene un error. Tócala.",
            frases: [
              "Se mantiene la calma y se le dice que hizo bien en llamar.",
              "Se saca la llamada del aire para hablar con él en privado.",
              "Se le da el 988 y se cuelga, para volver pronto al programa.",
              "Si su vida corre un peligro inmediato, se llama al 911.",
            ],
            malo: 2,
            correccion: "Se le da el 988, pero no se le deja solo en la línea.",
            apoyo: "Paso 3, preguntarle dónde está y si está a salvo, y no dejarlo solo en la línea",
            explica: "Al oyente en crisis no se le deja solo en la línea: se le da el 988 y, si su vida corre un peligro inmediato, se llama al 911.",
          },
          {
            consigna: "Una de estas frases sobre lo que se hace después de una llamada en crisis tiene un error. Tócala.",
            frases: [
              "Se ora con él si lo desea.",
              "Se le piden sus datos para que un hermano preparado le dé seguimiento.",
              "Al volver al aire, se cuenta su nombre para que todos oren por él.",
              "Se le avisa al pastor lo que pasó.",
            ],
            malo: 2,
            correccion: "Al volver al aire, se pide que oren por los que sufren, sin dar su nombre.",
            apoyo: "Paso 6, al aire, pedirles a los oyentes que oren por los que sufren, sin dar su nombre, y avisarle al pastor",
            explica: "Después de la crisis se ora con él si lo desea, se piden sus datos para darle seguimiento y se le avisa al pastor; al aire se pide orar por los que sufren, sin dar su nombre.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Las ovejas oyen la voz del buen pastor, Dios abrió el corazón de Lidia para que estuviera atenta, y todos debemos ser prontos para oír",
            ref: "Santiago 1:19",
            clave: {
              id: "pr-comunicaciones-2-6-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué una radio cristiana también escucha a sus oyentes? Explícalo con Juan 10:27 y Santiago 1:19.",
              ideas: [
                { id: "pastor", peso: 50, texto: "El buen pastor conoce a los suyos: sus ovejas oyen su voz, y él las conoce.", formas: ["buen pastor", "las conozco", "las conoce", "conoce a (los|sus)", "conocer a (los|sus)", "oyen (mi|su) voz", "ovejas"] },
                { id: "pronto", peso: 50, texto: "Todos debemos ser prontos para oír y tardos para hablar, también el que habla en la radio.", formas: ["pronto* para (oir|escuchar)", "tardo* para hablar", "primero (escuchar|oir|escucha|oye)", "antes de hablar"] },
              ],
              modelo: "Porque el buen pastor conoce a los suyos: sus ovejas oyen su voz, y él las conoce. Y Santiago pide ser pronto para oír y tardo para hablar, también al que habla en la radio. Por eso la radio escucha, ora y acompaña.",
            },
          },
          {
            apoyo: "Detrás de cada oyente hay una persona: alguien que está solo, alguien enfermo, alguien que busca a Dios",
            ref: "Juan 10:27",
            clave: {
              id: "pr-comunicaciones-2-6-a7-2",
              tipo: "corta",
              pregunta: "Un locutor dice que su trabajo es solo hablar bien, y que los oyentes no son asunto suyo. ¿Qué le respondes?",
              ideas: [
                { id: "persona", peso: 50, texto: "Detrás de cada oyente hay una persona: alguien solo, alguien enfermo, alguien que busca a Dios.", formas: ["una persona", "detras de cada", "esta solo", "enferm*", "busca a dios", "cada oyente"] },
                { id: "escucha", peso: 50, texto: "Una radio cristiana no solo habla: también escucha, ora y acompaña a los que la escuchan.", formas: ["tambien escucha", "escucha* ora*", "acompan*", "no solo habla", "ora por (ellos|sus|los)", "da seguimiento", "dar seguimiento", "pronto para oir"] },
              ],
              modelo: "Le respondo que detrás de cada oyente hay una persona: alguien que está solo, alguien enfermo, alguien que busca a Dios. Una radio cristiana no solo habla: también escucha, ora y acompaña a los que la escuchan.",
            },
          },
        ],
      },
    ],
  },
};
