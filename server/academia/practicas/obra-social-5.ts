/**
 * Las prácticas de la materia `obra-social-5` (especialidad Obra social y misericordia). Hechas solo con lo que dice
 * cada lección (server/academia/contenido/obra-social-5.ts), con la guía de docs/academia-practicas.md.
 * Voluntariado y alianzas: servir junto a otros (Eclesiastés 4:12; Juan 17:21), las alianzas con otras iglesias, con
 * escuelas, negocios y organizaciones, y con el gobierno (la regla federal de 2024), los voluntarios de la comunidad (con
 * los niños, el reporte del abuso: toda persona de inmediato y los profesionales a más tardar en 24 horas) y el cuidado
 * de la alianza. Las situaciones son de quien coordina los voluntarios y las alianzas de la iglesia con otras iglesias,
 * organizaciones y el gobierno local; no repite Equipos y voluntarios (liderazgo-administracion-3), que mira a los
 * voluntarios de la iglesia por dentro.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_OBRA_SOCIAL_5: PracticasMateria = {
  materia: "obra-social-5",
  mision: {
    titulo: "Juntos por el barrio: las alianzas de tu iglesia",
    intro: "El pastor te pidió coordinar los voluntarios y las alianzas de la obra social de tu iglesia. Vas a recorrer todo el camino: entender por qué se sirve junto a otros, unirte a otras iglesias en lo que las une, escribir acuerdos con escuelas, negocios y organizaciones, colaborar con el gobierno sin perder la identidad, recibir a los voluntarios del barrio con los cuidados debidos y cuidar cada alianza hasta el final. Repasa las seis lecciones para tener listo cada paso.",
    cierre: "Ya sabes servir junto a otros por el bien de tu ciudad: escoger bien a los socios, empezar por lo que une, poner por escrito cada acuerdo, colaborar con las autoridades en lo bueno sin perder tus convicciones, recibir y agradecer a los voluntarios cuidando a los niños, y cuidar cada alianza con verdad, con paz y con perdón. «Cordón de tres dobleces no se rompe pronto».",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Juntos por el bien de la ciudad
    "obra-social-5-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Eclesiastés 4:12, ¿qué no se rompe pronto?", reverso: "El cordón de tres dobleces.", apoyo: "«Cordón de tres dobleces no se rompe pronto»" },
              { frente: "¿Qué pasa con lo que uno solo no puede hacer?", reverso: "Varios juntos lo resisten.", apoyo: "Lo que uno solo no puede, varios juntos lo resisten" },
              { frente: "¿Para qué oró Jesús que todos los suyos fueran uno?", reverso: "Para que el mundo crea que el Padre lo envió.", apoyo: "Jesús oró por los suyos «para que todos sean uno», y dijo para qué: «para que el mundo crea que tú me enviaste»" },
              { frente: "¿Puede una iglesia atender sola todas las necesidades de su ciudad?", reverso: "No: ninguna iglesia puede atenderlas sola.", apoyo: "Ninguna iglesia puede atender sola todas las necesidades de su ciudad" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué es la unidad de los creyentes?", reverso: "Parte del testimonio: ayuda a que el mundo crea.", apoyo: "La unidad de los creyentes es parte del testimonio" },
              { frente: "¿Por qué daba gracias Pablo por los filipenses?", reverso: "Por su comunión en el evangelio: eran sus socios en la misión.", apoyo: "Eran sus socios en la misión" },
              { frente: "Cuando la iglesia se une a otros, ¿cómo cambia su servicio?", reverso: "Llega más lejos, se repite menos y da testimonio de unidad.", apoyo: "su servicio llega más lejos, se repite menos y da testimonio de unidad" },
              { frente: "¿Qué hay que hacer para cuidar una alianza?", reverso: "Escoger bien, ponerse de acuerdo y rendir cuentas.", apoyo: "hay que escoger bien, ponerse de acuerdo y rendir cuentas" },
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
            consigna: "Según Eclesiastés 4:12, ¿qué es lo que no se rompe pronto? Toca las palabras que lo dicen.",
            texto: "[[Cordón de tres dobleces]] no se rompe pronto",
            apoyo: "Lo que uno solo no puede, varios juntos lo resisten",
            ref: "Eclesiastés 4:12",
            explica: "«Cordón de tres dobleces no se rompe pronto»: lo que uno solo no puede, varios juntos lo resisten. Por eso la iglesia sirve junto a otros.",
          },
          {
            consigna: "Jesús oró para que los suyos fueran uno. Al ver esa unidad, ¿qué creería el mundo? Toca las palabras que lo dicen.",
            texto: "para que el mundo crea [[que tú me enviaste]]",
            apoyo: "La unidad de los creyentes es parte del testimonio",
            ref: "Juan 17:21",
            explica: "Jesús oró «para que todos sean uno», y dijo para qué: «para que el mundo crea que tú me enviaste». La unidad de los creyentes es parte del testimonio.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Lo hace una iglesia aislada o una iglesia aliada? Lleva cada frase a su grupo.",
            grupos: ["Iglesia aislada", "Iglesia aliada"],
            frases: [
              { texto: "Abre su despensa sin saber que hay otra a dos calles", grupo: 0 },
              { texto: "Busca sola todo el dinero que necesita", grupo: 0 },
              { texto: "Carga sola con todo y se agota pronto", grupo: 0 },
              { texto: "Se pone de acuerdo con la otra despensa y cubren días distintos", grupo: 1 },
              { texto: "Recibe aportes del banco de alimentos, de un negocio y de otra iglesia", grupo: 1 },
              { texto: "Reparte la carga y dura más", grupo: 1 },
            ],
            apoyo: "Aislada: se agota pronto. Aliada: reparte la carga y dura más",
            explica: "La iglesia aislada abre su despensa sin saber de la otra, busca sola todo el dinero y se agota pronto; la aliada se pone de acuerdo con la otra, recibe aportes de varios socios y reparte la carga, y así dura más.",
          },
          {
            consigna: "¿Es lo que hace una iglesia aislada o una iglesia aliada? Lleva cada frase a su grupo.",
            grupos: ["Iglesia aislada", "Iglesia aliada"],
            frases: [
              { texto: "Da despensa el mismo sábado que otras dos iglesias, sin saberlo", grupo: 0 },
              { texto: "Empieza un proyecto nuevo sin preguntar quién ya lo hace", grupo: 0 },
              { texto: "Lo hace todo sola, y pronto se agota", grupo: 0 },
              { texto: "Cubre lo que falta, en vez de repetir lo que otros hacen", grupo: 1 },
              { texto: "Aprende de los socios que tienen más experiencia", grupo: 1 },
              { texto: "Suma lo que tiene a lo que otros ya hacen bien", grupo: 1 },
              { texto: "Da testimonio de unidad junto a otras iglesias", grupo: 1 },
            ],
            apoyo: "Se repite menos: en vez de que tres iglesias den despensa el mismo sábado, cada una cubre lo que falta",
            ref: "Juan 17:21",
            explica: "La iglesia aislada repite lo que otros hacen, empieza sin preguntar y se agota; la aliada cubre lo que falta, aprende de los socios con experiencia, suma lo que tiene a lo que otros hacen bien y da testimonio de unidad.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada socio con lo que puede aportar a la iglesia.",
            pares: [
              ["Otras iglesias", "Voluntarios, salones y oración"],
              ["Escuelas", "El conocimiento de los alumnos y de sus familias"],
              ["Negocios", "Donaciones, empleos y voluntarios"],
              ["Organizaciones sin fines de lucro", "Experiencia, recursos y capacitación"],
              ["Gobierno", "Programas, fondos y coordinación"],
            ],
            apoyo: "Los socios de una iglesia y lo que aporta cada uno",
            explica: "Otras iglesias aportan voluntarios, salones y oración; las escuelas, el conocimiento de los alumnos y de sus familias; los negocios, donaciones, empleos y voluntarios; las organizaciones, experiencia, recursos y capacitación; y el gobierno, programas, fondos y coordinación.",
          },
          {
            consigna: "En el proyecto de tutoría del barrio, une cada socio con lo que aporta.",
            pares: [
              ["La escuela", "Conoce a los alumnos"],
              ["La biblioteca", "Tiene libros y un salón"],
              ["Otra iglesia del barrio", "Tiene maestros"],
            ],
            apoyo: "Paso 3, ver qué aporta cada uno: la escuela conoce a los alumnos, la biblioteca tiene libros y un salón, y otra iglesia tiene maestros",
            explica: "En la tutoría, la escuela conoce a los alumnos, la biblioteca tiene libros y un salón, y otra iglesia tiene maestros: cada socio aporta lo que tiene, y juntos atienden lo que nadie podría solo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Antes de empezar algo nuevo, pregunta quién ya lo está haciendo",
            situacion: "Coordinas la obra social de tu iglesia. Muchas familias del barrio pasan hambre, y el pastor te pide abrir una despensa.",
            escenas: [
              {
                id: "e1",
                narra: "Tienes un salón, algunos voluntarios y muchas ganas de empezar.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Oras y preguntas quién más da alimentos en el barrio.", valor: 2, explica: "Antes de empezar algo nuevo, pregunta quién ya lo está haciendo: muchas veces lo mejor es sumarse a lo que otros ya hacen bien.", siguiente: "e2" },
                  { texto: "Oras con tu equipo y abres la despensa el próximo sábado.", valor: 1, explica: "Orar está bien, pero antes de empezar algo nuevo se pregunta quién ya lo está haciendo.", siguiente: "e1b" },
                  { texto: "Abres el sábado y buscas tú solo todo el dinero que falte.", valor: 0, explica: "Así sirve una iglesia aislada: busca sola todo el dinero y se agota pronto.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "El primer sábado descubres que otra iglesia tiene una despensa a dos calles, el mismo día.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Hablas con ellos para ponerse de acuerdo y cubrir días distintos.", valor: 2, explica: "Así sirve la iglesia aliada: se pone de acuerdo con la otra y cubren días distintos.", siguiente: "e2" },
                  { texto: "Sigues igual: cada iglesia puede tener su despensa el día que quiera.", valor: 0, explica: "Se repite menos cuando cada una cubre lo que falta, en vez de dar despensa el mismo sábado.", siguiente: "e2" },
                  { texto: "Cambias tu día en silencio, sin hablar nada con la otra iglesia.", valor: 1, explica: "Repetir menos está bien, pero la iglesia aliada se pone de acuerdo con la otra.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Dos grupos se ofrecen como socios. Uno ya sirve a las familias con los mismos valores; el otro quiere usar la despensa para hacerse propaganda.",
                pregunta: "¿Con quién te alías?",
                opciones: [
                  { texto: "Con el que comparte los valores del proyecto.", valor: 2, explica: "Se escoge con cuidado: un socio que no comparte los valores del proyecto puede dañarlo." },
                  { texto: "Con los dos, porque entre más socios, mejor para todos.", valor: 0, explica: "Un socio que no comparte los valores del proyecto puede dañarlo: se escoge con cuidado." },
                  { texto: "Con el de la propaganda, porque es el que trae más dinero.", valor: 0, explica: "Con los negocios se cuida que la alianza no sea solo propaganda, y un socio sin los valores del proyecto puede dañarlo." },
                ],
              },
              {
                id: "e3",
                narra: "Ya tienes socio, y los dos quieren empezar cuanto antes.",
                pregunta: "¿Cómo empiezan?",
                opciones: [
                  { texto: "Escriben el acuerdo, nombran un contacto de cada uno y empiezan en pequeño.", valor: 2, explica: "Así lo hace el ejemplo de la lección: escribir el acuerdo, nombrar a una persona de contacto de cada socio y empezar en pequeño." },
                  { texto: "Empiezan en grande y dejan el acuerdo para cuando aparezca algún problema.", valor: 0, explica: "El acuerdo se escribe desde el principio y se empieza en pequeño, reuniéndose cada mes para ver cómo va." },
                  { texto: "Empiezan en pequeño, pero sin acuerdo escrito ni persona de contacto de cada uno.", valor: 1, explica: "Empezar en pequeño está bien, pero también se escribe el acuerdo y se nombra a una persona de contacto de cada socio." },
                ],
              },
            ],
          },
          {
            apoyo: "Muchas veces la mejor manera de servir es sumarse a lo que otros ya hacen bien, aportando lo que a ellos les falta",
            situacion: "Tu iglesia quiere ayudar a los estudiantes del barrio que van mal en la escuela, pero tiene pocos maestros. El pastor te encarga el proyecto.",
            escenas: [
              {
                id: "e1",
                narra: "Solo dos maestros de la iglesia se ofrecieron a ayudar.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Oras y preguntas quién más ayuda a estudiantes en el barrio.", valor: 2, explica: "Es el primer paso del ejemplo de la lección: orar y preguntar quién más trabaja con estudiantes en el barrio.", siguiente: "e2" },
                  { texto: "Abres la tutoría el lunes con los dos maestros que tienes.", valor: 0, explica: "Antes de empezar algo nuevo, pregunta quién ya lo está haciendo.", siguiente: "e1b" },
                  { texto: "Pides oración en el culto y empiezas solo con los dos maestros.", valor: 1, explica: "Orar está bien, pero también se pregunta quién más trabaja con estudiantes en el barrio.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Al mes, los dos maestros están agotados, y te enteras de que la biblioteca ya ayuda con las tareas.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Visitas la biblioteca para ver cómo sumarte.", valor: 2, explica: "Muchas veces la mejor manera de servir es sumarse a lo que otros ya hacen bien, aportando lo que a ellos les falta.", siguiente: "e2" },
                  { texto: "Cierras la tutoría, porque sin más maestros no se puede.", valor: 0, explica: "La iglesia aliada reparte la carga y dura más: se busca a quienes ya trabajan con estudiantes.", siguiente: "e2" },
                  { texto: "Sigues solo con los dos maestros, aunque estén agotados.", valor: 0, explica: "La iglesia aislada se agota pronto; la aliada reparte la carga y dura más.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Visitas la escuela, la biblioteca y otra iglesia del barrio.",
                pregunta: "¿Qué buscas en esas visitas?",
                opciones: [
                  { texto: "Conocer lo que ya hacen y ver qué aporta cada uno.", valor: 2, explica: "Así lo hace el ejemplo de la lección: visitar para conocer lo que ya hacen y ver qué aporta cada uno." },
                  { texto: "Pedirles que trabajen para el proyecto de tu iglesia.", valor: 0, explica: "Se visita para conocer lo que ya hacen y acordar juntos un solo proyecto, con una tarea clara para cada socio." },
                  { texto: "Contarles tu plan, y que ellos decidan si se suman.", valor: 1, explica: "Contar el plan no basta: se conoce lo que ya hacen, se ve qué aporta cada uno y se acuerda juntos." },
                ],
              },
              {
                id: "e3",
                narra: "La escuela conoce a los alumnos, la biblioteca tiene libros y un salón, y la otra iglesia tiene maestros.",
                pregunta: "¿Qué les propones?",
                opciones: [
                  { texto: "Un solo proyecto de tutoría, con una tarea clara para cada socio.", valor: 2, explica: "Es el paso 4 del ejemplo: acordar juntos un solo proyecto de tutoría, con una tarea clara para cada socio." },
                  { texto: "Que cada uno siga con su propia tutoría, sin coordinarse con nadie.", valor: 0, explica: "Juntos atienden lo que nadie podría solo: se acuerda un solo proyecto, con una tarea para cada socio." },
                  { texto: "Un proyecto juntos, y que las tareas se vayan viendo sobre la marcha.", valor: 1, explica: "Un solo proyecto está bien, pero cada socio necesita una tarea clara." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Lo que uno solo no puede, varios juntos lo resisten",
            ref: "Eclesiastés 4:12",
            clave: {
              id: "pr-obra-social-5-1-a6-1",
              tipo: "corta",
              pregunta: "Con Eclesiastés 4:12 y Juan 17:21, explica por qué la iglesia sirve junto a otros.",
              ideas: [
                { id: "juntos", peso: 50, texto: "Cordón de tres dobleces no se rompe pronto: lo que uno solo no puede, varios juntos lo resisten.", formas: ["cordon", "tres dobleces", "no se rompe", "varios juntos", "juntos (resisten|resistimos|resistir|pueden|podemos|llegan|llegamos|logran|logramos)", "uno solo no", "solo no (puede|podemos|puedo|pueden)", "mas lejos"] },
                { id: "unidad", peso: 50, texto: "La unidad de los creyentes es parte del testimonio: ayuda a que el mundo crea.", formas: ["unidad", "sean uno", "seamos uno", "fueran uno", "fuesen uno", "mundo (crea|creera|cree|crean|creyera)", "testimonio"] },
              ],
              errores: [
                { id: "sola", texto: "Ninguna iglesia puede atender sola todas las necesidades de su ciudad.", formas: ["iglesia (puede|debe|deberia) (servir|atender|trabajar) sola", "mejor (servir|trabajar) sola"], anula: "juntos" },
              ],
              modelo: "Eclesiastés 4:12 dice que el cordón de tres dobleces no se rompe pronto: lo que uno solo no puede, varios juntos lo resisten. Y en Juan 17:21 Jesús oró para que todos sean uno, para que el mundo crea: la unidad es parte del testimonio.",
            },
          },
          {
            apoyo: "Ninguna iglesia puede atender sola todas las necesidades de su ciudad",
            ref: "Juan 17:21",
            clave: {
              id: "pr-obra-social-5-1-a6-2",
              tipo: "corta",
              pregunta: "Un hermano dice que la iglesia no necesita a nadie para servir a su barrio. ¿Qué le respondes con Eclesiastés 4:12 y Juan 17:21?",
              ideas: [
                { id: "sola", peso: 30, texto: "Ninguna iglesia puede atender sola todas las necesidades de su ciudad.", formas: ["ninguna iglesia", "no puede sola", "no puede atender", "no puede hacerlo", "no podemos solos", "sola no (puede|alcanza)"] },
                { id: "juntos", peso: 35, texto: "Cordón de tres dobleces no se rompe pronto: lo que uno solo no puede, varios juntos lo resisten.", formas: ["cordon", "tres dobleces", "no se rompe", "varios juntos", "juntos (resisten|resistimos|resistir|pueden|podemos|llegan|llegamos|logran|logramos)", "uno solo no", "solo no (puede|podemos|puedo|pueden)", "mas lejos"] },
                { id: "unidad", peso: 35, texto: "La unidad de los creyentes es parte del testimonio: ayuda a que el mundo crea.", formas: ["unidad", "sean uno", "seamos uno", "fueran uno", "fuesen uno", "mundo (crea|creera|cree|crean|creyera)", "testimonio"] },
              ],
              errores: [
                { id: "sola-error", texto: "Ninguna iglesia puede atender sola todas las necesidades de su ciudad.", formas: ["iglesia (puede|debe|deberia) (servir|atender|trabajar) sola", "mejor (servir|trabajar) sola"], anula: "sola" },
              ],
              modelo: "Le digo que ninguna iglesia puede atender sola todas las necesidades de su ciudad. El cordón de tres dobleces no se rompe pronto: juntos resistimos lo que uno solo no puede. Y Jesús oró para que seamos uno, para que el mundo crea.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Alianzas con otras iglesias
    "obra-social-5-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Por qué querían los discípulos prohibir al que echaba demonios en el nombre de Jesús?", reverso: "Porque no andaba con ellos.", apoyo: "Los discípulos quisieron prohibir a uno que echaba fuera demonios en el nombre de Jesús porque no andaba con ellos" },
              { frente: "Cuando los discípulos quisieron prohibírselo, ¿qué les dijo Jesús?", reverso: "«No se lo prohibáis»: el que no es contra nosotros, por nosotros es.", apoyo: "Jesús dijo: «No se lo prohibáis», porque «el que no es contra nosotros, por nosotros es»" },
              { frente: "Según la lección, ¿qué no hace falta para servir a Cristo?", reverso: "Ser del mismo grupo.", apoyo: "No hace falta ser del mismo grupo para servir a Cristo" },
              { frente: "¿En qué pueden servir juntas las iglesias de una ciudad?", reverso: "En lo que las une: amar al prójimo y anunciar a Cristo.", apoyo: "pueden servir juntas en lo que las une: amar al prójimo y anunciar a Cristo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué dieron los apóstoles de Jerusalén a Pablo y a Bernabé?", reverso: "La diestra en señal de compañerismo.", apoyo: "Los apóstoles de Jerusalén dieron a Pablo y a Bernabé «la diestra en señal de compañerismo»" },
              { frente: "Aunque se reconocían como compañeros, ¿qué tenía cada apóstol?", reverso: "Su propio campo.", apoyo: "Cada uno tenía su campo, pero se reconocían como compañeros" },
              { frente: "Según 1 Corintios 3:9, ¿qué somos los que servimos?", reverso: "Colaboradores de Dios.", apoyo: "Pablo escribe: «nosotros somos colaboradores de Dios»" },
              { frente: "¿Compiten las iglesias entre sí?", reverso: "No compiten: colaboran en la misma obra.", apoyo: "Las iglesias no compiten: colaboran en la misma obra" },
            ],
          },
        ],
      },
      {
        id: "a2",
        objetivo: 0,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre lo que pasó en Marcos 9:39-40: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Jesús les dijo a sus discípulos que no prohibieran al que servía en su nombre.", verdad: true, explica: "Jesús dijo: «No se lo prohibáis», porque «el que no es contra nosotros, por nosotros es».", apoyo: "Jesús dijo: «No se lo prohibáis», porque «el que no es contra nosotros, por nosotros es»", ref: "Marcos 9:39-40" },
              { texto: "Para servir a Cristo hace falta ser del mismo grupo que los discípulos.", verdad: false, explica: "No hace falta ser del mismo grupo para servir a Cristo.", apoyo: "No hace falta ser del mismo grupo para servir a Cristo", ref: "Marcos 9:39-40" },
              { texto: "Los discípulos querían prohibir al que echaba demonios en el nombre de Jesús porque no andaba con ellos.", verdad: true, explica: "Quisieron prohibírselo porque no andaba con ellos, y Jesús les dijo que no se lo prohibieran.", apoyo: "Los discípulos quisieron prohibir a uno que echaba fuera demonios en el nombre de Jesús porque no andaba con ellos", ref: "Marcos 9:39-40" },
            ],
          },
          {
            consigna: "Sobre las iglesias que sirven juntas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Las iglesias de una ciudad no piensan igual en todo, pero pueden servir juntas.", verdad: true, explica: "Pueden servir juntas en lo que las une: amar al prójimo y anunciar a Cristo.", apoyo: "Las iglesias de una ciudad no piensan igual en todo, pero pueden servir juntas en lo que las une" },
              { texto: "Según 1 Corintios 3:9, las iglesias compiten entre sí por la misma obra.", verdad: false, explica: "«nosotros somos colaboradores de Dios»: las iglesias no compiten, colaboran en la misma obra.", apoyo: "Las iglesias no compiten: colaboran en la misma obra", ref: "1 Corintios 3:9" },
              { texto: "Los apóstoles de Jerusalén le negaron la mano a Pablo porque tenía otro campo.", verdad: false, explica: "Le dieron «la diestra en señal de compañerismo»: cada uno tenía su campo, pero se reconocían como compañeros.", apoyo: "Cada uno tenía su campo, pero se reconocían como compañeros", ref: "Gálatas 2:9" },
            ],
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada actitud de competencia con la de colaboración que la reemplaza.",
            pares: [
              ["Cuidar a los miembros como si fueran clientes", "Servir todas al mismo Señor y al mismo barrio"],
              ["Criticar a la otra iglesia en público", "Orar por la iglesia vecina y darle la mano"],
              ["Poner al proyecto el nombre de una iglesia", "Ponerle el nombre del barrio, y la gloria es de Dios"],
            ],
            apoyo: "Competencia: se critica a la otra iglesia en público. Colaboración: se ora por ella y se le da la mano",
            explica: "En la competencia cada iglesia cuida a sus miembros como clientes, critica a la otra en público y pone su nombre al proyecto; en la colaboración todas sirven al mismo Señor y al mismo barrio, oran por la otra y le dan la mano, y el proyecto lleva el nombre del barrio, y la gloria es de Dios.",
          },
          {
            consigna: "Tres iglesias preparan una despensa común. Une cada error con lo que hace una alianza sana.",
            pares: [
              ["Una iglesia quiere que la despensa lleve solo su nombre", "La despensa lleva el nombre del barrio"],
              ["Un pastor habla mal de otra iglesia del proyecto", "Ora por la otra iglesia y le da la mano"],
              ["Discuten la doctrina en las reuniones de la despensa", "Sirven juntas en lo que las une"],
              ["Una iglesia decide sola lo que hará cada una", "Acuerdan juntas el propósito y lo que aporta cada una"],
            ],
            apoyo: "Servir con otras iglesias no es negociar la doctrina: es amar juntos al prójimo",
            explica: "En una alianza sana el proyecto lleva el nombre del barrio, se ora por la otra iglesia y se le da la mano, se sirve en lo que une sin discutir la doctrina, y las iglesias acuerdan juntas el propósito y lo que aporta cada una.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre cómo se forma una alianza entre iglesias tiene un error. Tócala.",
            frases: [
              "El proyecto empieza por la necesidad del barrio y el amor de Cristo.",
              "Para servir juntas, cada iglesia deja su propia enseñanza y su propio gobierno.",
              "Las diferencias de doctrina y de estilo se respetan, sin discutirlas en el proyecto.",
              "El mérito se comparte: el proyecto no lleva el nombre de una sola iglesia.",
            ],
            malo: 1,
            correccion: "Se deja claro que cada iglesia sigue con su propia enseñanza y su propio gobierno.",
            apoyo: "Dejar claro que cada iglesia sigue con su propia enseñanza y su propio gobierno",
            explica: "Servir con otras iglesias no es negociar la doctrina: lo que cada iglesia cree y enseña sigue siendo suyo, y en el proyecto se sirve en lo que une.",
          },
          {
            consigna: "Una de estas frases sobre una alianza entre iglesias tiene un error. Tócala.",
            frases: [
              "La alianza empieza por discutir las diferencias de doctrina hasta estar de acuerdo.",
              "Se acuerda el propósito del proyecto y lo que cada iglesia aporta.",
              "Cada iglesia sigue con su propia enseñanza y su propio gobierno.",
              "Los desacuerdos se resuelven hablando directamente y con amor.",
            ],
            malo: 0,
            correccion: "La alianza empieza por lo que nos une, la necesidad del barrio y el amor de Cristo, y respeta las diferencias de doctrina y de estilo, sin discutirlas en el proyecto.",
            apoyo: "Empezar por lo que nos une: la necesidad del barrio y el amor de Cristo",
            explica: "Una alianza entre iglesias empieza por lo que las une y respeta las diferencias de doctrina y de estilo, sin discutirlas en el proyecto.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Resolver los desacuerdos hablando directamente y con amor, buscando la paz",
            titulo: "La despensa de las fiestas",
            relato: [
              "Coordinas la obra social de tu iglesia. Con otras dos iglesias del barrio quieren organizar juntas una despensa para las fiestas.",
              "En la reunión surge un desacuerdo: una iglesia quiere predicar durante el reparto, y otra dice que la ayuda no debe tener condiciones.",
              "El ambiente se pone tenso, y te piden ayuda para que la alianza no se rompa.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué propones primero?",
                opciones: [
                  { texto: "Reunir a los pastores para orar y recordar el propósito.", bien: true, explica: "Es el primer paso del ejemplo: orar juntos y recordar el propósito, dar de comer a las familias del barrio." },
                  { texto: "Votar ya, y que la iglesia que pierda acepte lo que se decida.", explica: "Antes de decidir se ora juntos, se recuerda el propósito y se escucha a cada iglesia." },
                  { texto: "Hacer cada iglesia su propia despensa, para no discutir más.", explica: "La alianza busca la paz sin romperse: primero se ora juntos y se recuerda el propósito." },
                ],
                apoyo: "Paso 1, reunir a los pastores para orar juntos y recordar el propósito: dar de comer a las familias del barrio",
                explica: "Un desacuerdo entre iglesias aliadas se empieza a resolver orando juntos y recordando el propósito: dar de comer a las familias del barrio.",
              },
              {
                tipo: "situacion",
                pregunta: "Después de orar, ¿qué hacen con las dos posturas?",
                opciones: [
                  { texto: "Escuchar a cada iglesia y entender sus razones.", bien: true, explica: "Es el paso 2 del ejemplo: escuchar a cada iglesia y entender sus razones." },
                  { texto: "Decirle a la iglesia que quiere predicar que está equivocada.", explica: "Se escucha a cada iglesia para entender sus razones, sin criticarla." },
                  { texto: "Dejar que decida la iglesia que más voluntarios pone en el proyecto.", explica: "Se escucha a cada iglesia y se busca una solución que respete a todos." },
                ],
                apoyo: "Paso 2, escuchar a cada iglesia y entender sus razones",
                explica: "Antes de buscar una solución, se escucha a cada iglesia y se entienden sus razones.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué solución respeta a todos?",
                opciones: [
                  { texto: "Un reparto sin condiciones y un momento aparte de oración voluntaria.", bien: true, explica: "Es la solución del ejemplo: un reparto sin condiciones y un momento aparte, voluntario, de oración y testimonio." },
                  { texto: "Repartir solo a las familias que se queden a escuchar toda la predicación.", explica: "El reparto es sin condiciones; la oración y el testimonio van en un momento aparte y voluntario." },
                  { texto: "Que nadie ore ni dé testimonio en ningún momento de la despensa.", explica: "La solución respeta a todos: el reparto sin condiciones y un momento aparte, voluntario, de oración y testimonio." },
                ],
                apoyo: "Paso 3, acordar una solución que respete a todos: un reparto sin condiciones y un momento aparte, voluntario, de oración y testimonio",
                explica: "La solución que respeta a todos separa las dos cosas: el reparto es sin condiciones, y la oración y el testimonio van en un momento aparte, para quien quiera.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, escribir el acuerdo y nombrar a un coordinador de cada iglesia",
                clave: {
                  id: "pr-obra-social-5-2-a5-1",
                  tipo: "corta",
                  pregunta: "Ya hay acuerdo. ¿Qué hacen ahora las tres iglesias para que la alianza siga bien hasta el final de la despensa?",
                  ideas: [
                    { id: "escrito", peso: 50, texto: "Escribir el acuerdo y nombrar a un coordinador de cada iglesia.", formas: ["escrib* (el|un|los|nuestro) acuerdo*", "acuerdo (escrito|firmado)", "por escrito", "coordinador*", "encargado de cada"] },
                    { id: "evaluar", peso: 50, texto: "Evaluar juntos al terminar y dar gracias a Dios por la unidad.", formas: ["evalu*", "dar gracias", "dando gracias", "damos gracias", "daremos gracias", "agradec* a dios", "gracias a dios por"] },
                  ],
                  modelo: "Escribimos el acuerdo y nombramos a un coordinador de cada iglesia. Al terminar la despensa, evaluamos juntos lo que pasó y damos gracias a Dios por la unidad.",
                },
              },
            ],
          },
          {
            apoyo: "Las iglesias no compiten: colaboran en la misma obra",
            titulo: "La lona de la fiesta",
            relato: [
              "Tu iglesia y otras dos sirven juntas una tutoría para los niños del barrio desde hace un año.",
              "Para la fiesta de fin de curso, el pastor de una de ellas mandó hacer una lona con el nombre de su iglesia, y en su culto dijo que las otras dos casi no ayudan.",
              "Los hermanos de tu iglesia están molestos, y algunos quieren salirse de la alianza.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Hablas directamente con él, con amor y buscando la paz.", bien: true, explica: "Los desacuerdos se resuelven hablando directamente y con amor, buscando la paz." },
                  { texto: "Respondes en tu propio culto, para que todos sepan la verdad.", explica: "Criticar a la otra iglesia en público es competencia: se le habla directamente, con amor." },
                  { texto: "Sales de la alianza en silencio, sin decirle nada a nadie.", explica: "Antes de romper, se habla directamente y con amor, buscando la paz." },
                ],
                apoyo: "Resolver los desacuerdos hablando directamente y con amor, buscando la paz",
                explica: "En la colaboración no se critica a la otra iglesia en público: se le habla directamente y con amor, y se ora por ella.",
              },
              {
                tipo: "situacion",
                pregunta: "En la conversación, ¿qué le recuerdas sobre la lona?",
                opciones: [
                  { texto: "Que el mérito se comparte: el proyecto lleva el nombre del barrio.", bien: true, explica: "Se comparte el mérito: el proyecto no lleva el nombre de una sola iglesia; lleva el nombre del barrio, y la gloria es de Dios." },
                  { texto: "Que, para ser justos, la próxima lona lleve el nombre de tu iglesia.", explica: "El proyecto no lleva el nombre de una sola iglesia, tampoco el de la tuya." },
                  { texto: "Que la lona debe llevar el nombre de la iglesia que más trabaja en él.", explica: "El mérito se comparte: el proyecto lleva el nombre del barrio, y la gloria es de Dios." },
                ],
                apoyo: "Competencia: el proyecto lleva el nombre de una iglesia. Colaboración: lleva el nombre del barrio, y la gloria es de Dios",
                explica: "Compartir el mérito es parte de la alianza: el proyecto no lleva el nombre de una sola iglesia.",
              },
              {
                tipo: "situacion",
                pregunta: "Algunos hermanos quieren responderle con críticas en las redes. ¿Qué les pides?",
                opciones: [
                  { texto: "Que oren por esa iglesia y le sigan dando la mano.", bien: true, explica: "En la colaboración se ora por la otra iglesia y se le da la mano." },
                  { texto: "Que contesten, pero sin decir el nombre de esa iglesia.", explica: "Criticar a la otra iglesia en público, aun sin nombrarla, es competencia." },
                  { texto: "Que dejen de saludar a los hermanos de esa iglesia.", explica: "Las iglesias no compiten: colaboran en la misma obra, oran por la otra y le dan la mano." },
                ],
                apoyo: "Competencia: se critica a la otra iglesia en público. Colaboración: se ora por ella y se le da la mano",
                explica: "La colaboración ora por la otra iglesia y le da la mano, aun cuando hay un desacuerdo.",
              },
              {
                tipo: "explica",
                apoyo: "Las iglesias no compiten: colaboran en la misma obra",
                clave: {
                  id: "pr-obra-social-5-2-a5-2",
                  tipo: "corta",
                  pregunta: "¿Qué les dices a los hermanos que quieren salirse de la alianza? Usa 1 Corintios 3:9 o Marcos 9:40.",
                  ideas: [
                    { id: "colaboran", peso: 50, texto: "Las iglesias no compiten: somos colaboradores de Dios en la misma obra.", formas: ["colaborador*", "colabor*", "misma obra", "no compet*", "mismo senor"] },
                    { id: "contra", peso: 50, texto: "El que no es contra nosotros, por nosotros es: se busca la paz y se sigue sirviendo juntos.", formas: ["no es contra", "por nosotros es", "busc* la paz", "en paz", "lo que (nos|las) une", "segu* (sirviendo|juntos|unidos)", "sigamos (sirviendo|juntos|unidos)"] },
                  ],
                  modelo: "Les digo que las iglesias no compiten: somos colaboradores de Dios en la misma obra. Y Jesús dijo que el que no es contra nosotros, por nosotros es; por eso buscamos la paz y seguimos sirviendo juntos.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "No hace falta ser del mismo grupo para servir a Cristo",
            ref: "Marcos 9:39-40",
            clave: {
              id: "pr-obra-social-5-2-a6-1",
              tipo: "corta",
              pregunta: "Con Marcos 9:39-40, explica por qué Jesús no prohibió a uno que servía en su nombre.",
              ideas: [
                { id: "contra", peso: 50, texto: "Porque el que no es contra nosotros, por nosotros es.", formas: ["no es contra", "por nosotros es", "no (esta|estaba) contra", "a favor nuestro", "a favor de nosotros", "a favor de (jesus|cristo)"] },
                { id: "grupo", peso: 50, texto: "No hace falta ser del mismo grupo para servir a Cristo.", formas: ["no hace falta", "no hay que", "no es necesario", "no se necesita", "no necesita* ser", "no tiene* que ser", "no import*", "no (era|eran|sea|fuera|fueran) del mismo grupo", "de otro grupo"] },
              ],
              errores: [
                { id: "prohibir", texto: "Jesús dijo: «No se lo prohibáis».", formas: ["jesus (lo|se lo) prohibio", "jesus les dio la razon"], anula: "contra" },
              ],
              modelo: "Jesús dijo que no se lo prohibieran, porque el que no es contra nosotros, por nosotros es. Aunque no andaba con los discípulos, servía en el nombre de Jesús: no hace falta ser del mismo grupo para servir a Cristo.",
            },
          },
          {
            apoyo: "Jesús dijo: «No se lo prohibáis», porque «el que no es contra nosotros, por nosotros es»",
            ref: "Marcos 9:39-40",
            clave: {
              id: "pr-obra-social-5-2-a6-2",
              tipo: "corta",
              pregunta: "Un hermano no quiere servir con la iglesia vecina porque no es de su grupo. ¿Qué le enseñas con Marcos 9:39-40?",
              ideas: [
                { id: "contra", peso: 40, texto: "Jesús dijo que no se lo prohibieran, porque el que no es contra nosotros, por nosotros es.", formas: ["no es contra", "por nosotros es", "no (esta|estaba) contra", "a favor nuestro", "a favor de nosotros", "a favor de (jesus|cristo)", "no se lo prohib*"] },
                { id: "grupo", peso: 30, texto: "No hace falta ser del mismo grupo para servir a Cristo.", formas: ["no hace falta", "no hay que", "no es necesario", "no se necesita", "no necesita* ser", "no tiene* que ser", "no import*", "no (era|eran|sea|fuera|fueran) del mismo grupo", "de otro grupo"] },
                { id: "une", peso: 30, texto: "Las iglesias pueden servir juntas en lo que las une: amar al prójimo y anunciar a Cristo.", formas: ["lo que (nos|las) une", "amar al projimo", "anunciar a cristo", "servir juntas", "servir juntos", "trabajar juntos", "trabajar juntas"] },
              ],
              errores: [
                { id: "prohibir", texto: "Jesús dijo: «No se lo prohibáis».", formas: ["jesus (lo|se lo) prohibio", "jesus les dio la razon"], anula: "contra" },
              ],
              modelo: "Le enseño que Jesús dijo que no se lo prohibieran, porque el que no es contra nosotros, por nosotros es. No hace falta ser del mismo grupo: las iglesias pueden servir juntas en lo que las une, amar al prójimo y anunciar a Cristo.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Alianzas con escuelas, negocios y organizaciones
    "obra-social-5-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pregunta hace el profeta en Amós 3:3?", reverso: "«¿Andarán dos juntos, si no estuvieren de acuerdo?»", apoyo: "«¿Andarán dos juntos, si no estuvieren de acuerdo?»" },
              { frente: "¿En qué dos cosas se ponen de acuerdo los socios al empezar una alianza?", reverso: "En el propósito y en la manera de trabajar.", apoyo: "Una alianza empieza por ponerse de acuerdo en el propósito y en la manera de trabajar" },
              { frente: "¿Qué pidió Nehemías al rey para reconstruir?", reverso: "Cartas y madera.", apoyo: "Nehemías pidió al rey cartas y madera para reconstruir" },
              { frente: "¿Con qué mandó el decreto de Ciro que ayudaran los vecinos?", reverso: "Con plata, oro y bienes.", apoyo: "el decreto de Ciro mandó que los vecinos ayudaran con plata, oro y bienes" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Usó Dios solo los recursos de su pueblo para su obra?", reverso: "No: usó también recursos de afuera del pueblo.", apoyo: "Dios usó recursos de afuera del pueblo para su obra" },
              { frente: "¿Para quién pidió Nehemías una carta, y para qué?", reverso: "Para el guarda del bosque del rey, para que le diera madera.", apoyo: "Nehemías pidió una carta para el guarda del bosque del rey, «para que me dé madera»" },
              { frente: "Según el decreto de Ciro, ¿quiénes colaboraron con la obra de Dios?", reverso: "Los vecinos, los hombres de su lugar.", apoyo: "Los vecinos colaboraron con la obra de Dios" },
              { frente: "¿Con qué condición puede una iglesia aliarse con escuelas, negocios y organizaciones?", reverso: "Siempre que estén de acuerdo en lo que van a hacer.", apoyo: "siempre que estén de acuerdo en lo que van a hacer" },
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
            consigna: "Completa por qué una alianza necesita estar de acuerdo.",
            texto: "Dos no andan [[juntos]] si no están de acuerdo: una alianza empieza por acordar el [[propósito]] y la [[manera]] de trabajar.",
            distractores: ["lejos", "precio", "fama"],
            errores: {
              lejos: "Amós 3:3 pregunta si andarán dos juntos sin estar de acuerdo.",
              precio: "Una alianza empieza por ponerse de acuerdo en el propósito, no en el precio.",
              fama: "Los socios se ponen de acuerdo en el propósito y en la manera de trabajar.",
            },
            apoyo: "Una alianza empieza por ponerse de acuerdo en el propósito y en la manera de trabajar",
            ref: "Amós 3:3",
            explica: "«¿Andarán dos juntos, si no estuvieren de acuerdo?». Por eso una alianza empieza por ponerse de acuerdo en el propósito y en la manera de trabajar.",
          },
          {
            consigna: "Completa para qué se une la iglesia con otros socios y con qué condición.",
            texto: "Una iglesia puede aliarse con escuelas, negocios y organizaciones para el bien del [[barrio]], siempre que estén de [[acuerdo]] en lo que van a [[hacer]].",
            distractores: ["templo", "silencio", "cobrar"],
            errores: {
              templo: "La alianza es para el bien del barrio.",
              silencio: "La condición es que estén de acuerdo en lo que van a hacer.",
              cobrar: "Se ponen de acuerdo en lo que van a hacer: el propósito y la manera de trabajar.",
            },
            apoyo: "Hoy una iglesia puede aliarse con escuelas, negocios y organizaciones para el bien del barrio, siempre que estén de acuerdo en lo que van a hacer",
            ref: "Amós 3:3",
            explica: "Dos no andan juntos si no están de acuerdo: la iglesia se alía con escuelas, negocios y organizaciones para el bien del barrio, siempre que estén de acuerdo en lo que van a hacer.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Con qué socio va cada aporte o cuidado: escuelas, negocios u organizaciones? Lleva cada frase a su grupo.",
            grupos: ["Escuelas", "Negocios", "Organizaciones sin fines de lucro"],
            frases: [
              { texto: "Conocen a los alumnos y a sus familias", grupo: 0 },
              { texto: "Los voluntarios pasan sus revisiones y siguen sus reglas", grupo: 0 },
              { texto: "No se usan sus programas para evangelizar a los alumnos", grupo: 0 },
              { texto: "Pueden donar, ofrecer empleos o mandar voluntarios", grupo: 1 },
              { texto: "Se cuida que la alianza no sea solo propaganda", grupo: 1 },
              { texto: "La iglesia no anuncia sus productos", grupo: 1 },
              { texto: "Traen experiencia y recursos, como una clínica", grupo: 2 },
              { texto: "Se cuida que compartan los valores del proyecto", grupo: 2 },
            ],
            apoyo: "Las escuelas, los negocios y las organizaciones pueden aportar mucho al barrio",
            explica: "Las escuelas conocen a los alumnos y a sus familias, y con ellas se siguen sus reglas y sus revisiones sin usar sus programas para evangelizar; los negocios donan, dan empleos o voluntarios, sin que la alianza sea solo propaganda; las organizaciones traen experiencia y recursos, y se cuida que compartan los valores del proyecto.",
          },
          {
            consigna: "¿De qué socio se habla en cada frase: escuelas, negocios u organizaciones? Lleva cada frase a su grupo.",
            grupos: ["Escuelas", "Negocios", "Organizaciones sin fines de lucro"],
            frases: [
              { texto: "Antes de servir, el voluntario pasa la revisión que piden", grupo: 0 },
              { texto: "Conocen bien a cada alumno y a su familia", grupo: 0 },
              { texto: "Los tutores de la iglesia siguen sus reglas", grupo: 0 },
              { texto: "Ofrecen empleos a la gente del barrio", grupo: 1 },
              { texto: "Mandan a sus empleados como voluntarios", grupo: 1 },
              { texto: "Donan para el proyecto, sin que sea solo propaganda", grupo: 1 },
              { texto: "Traen la experiencia de un banco de alimentos", grupo: 2 },
              { texto: "Se revisa que tengan los mismos valores del proyecto", grupo: 2 },
            ],
            apoyo: "Las organizaciones sin fines de lucro: traen experiencia y recursos, como el banco de alimentos o una clínica; se cuida que compartan los valores del proyecto",
            explica: "Con las escuelas se pasan sus revisiones y se siguen sus reglas, y ellas conocen a los alumnos; los negocios dan empleos, voluntarios y donaciones, sin que sea solo propaganda; las organizaciones traen experiencia, como un banco de alimentos, y comparten los valores del proyecto.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "La directora de la escuela te dice: Sus voluntarios pueden ayudar en la tutoría, pero aquí no se evangeliza a los alumnos.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que seguirán las reglas de la escuela y pasarán sus revisiones.", bien: true, explica: "Con las escuelas, los voluntarios siguen sus reglas, pasan sus revisiones y no usan sus programas para evangelizar a los alumnos." },
              { texto: "Que entonces no conviene la alianza, porque la iglesia está para evangelizar.", explica: "La iglesia no esconde su fe, pero en cada alianza respeta las reglas del socio." },
              { texto: "Que sí, pero que los tutores darán un folleto de la iglesia a cada alumno.", explica: "Los voluntarios no usan los programas de la escuela para evangelizar a los alumnos." },
              { texto: "Que la iglesia esconderá su fe por completo para poder seguir en la escuela.", explica: "La iglesia no esconde su fe: en cada alianza respeta las reglas del socio." },
            ],
            apoyo: "La iglesia no esconde su fe, pero en cada alianza respeta las reglas del socio",
            explica: "Con las escuelas, los voluntarios siguen las reglas de la escuela, pasan sus revisiones y no usan sus programas para evangelizar a los alumnos. La iglesia no esconde su fe, pero respeta las reglas del socio.",
          },
          {
            caso: "El gerente del supermercado aliado te dice: Pásenme la lista de las familias de la despensa, con sus teléfonos, para mandarles ofertas.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que los datos de las familias no se comparten sin su permiso.", bien: true, explica: "Los datos de las personas servidas no se comparten con ningún socio sin su permiso." },
              { texto: "Que se la darás, porque él dona los alimentos cada semana.", explica: "Aunque done, los datos de las personas servidas no se comparten con ningún socio sin su permiso." },
              { texto: "Que le darás solo los teléfonos, y no los nombres de las familias.", explica: "Los teléfonos también son datos de las personas: no se comparten sin su permiso." },
              { texto: "Que le pasarás la lista si a cambio dona más alimentos cada mes.", explica: "Los datos de las familias no se comparten con ningún socio sin su permiso, ni a cambio de nada." },
            ],
            apoyo: "Los datos de las personas servidas no se comparten con ningún socio sin su permiso",
            explica: "Los datos de las personas servidas no se comparten con ningún socio sin su permiso: en el ejemplo de la lección, la iglesia le explica al supermercado que los datos de las familias no se comparten.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Todo acuerdo importante se escribe: quién hace qué, quién paga qué, cómo se usan los nombres y cómo se termina",
            situacion: "Coordinas la despensa de tu iglesia. Un supermercado del barrio ofrece donar alimentos cada semana y quiere poner su nombre en los volantes.",
            escenas: [
              {
                id: "e1",
                narra: "El gerente te llama para hablar de su oferta.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Agradeces y conversas sobre lo que él quiere y lo que puede dar.", valor: 2, explica: "Es el primer paso del ejemplo: agradecer la oferta y conversar con el gerente sobre lo que quiere y lo que puede dar.", siguiente: "e2" },
                  { texto: "Aceptas de inmediato, sin preguntar qué espera a cambio de su ayuda.", valor: 0, explica: "Una alianza empieza por ponerse de acuerdo en el propósito y en la manera de trabajar.", siguiente: "e1b" },
                  { texto: "Le pides que te mande su propuesta por escrito, sin hablar con él antes.", valor: 1, explica: "El acuerdo se escribe, pero primero se agradece y se conversa con el gerente sobre lo que quiere y lo que puede dar.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "A las dos semanas, los volantes de la despensa salen llenos de anuncios de las ofertas del supermercado.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Hablas con el gerente para acordar cómo se menciona su nombre.", valor: 2, explica: "Se acuerda cómo se menciona su nombre: con un agradecimiento sencillo y sin anunciar sus productos.", siguiente: "e2" },
                  { texto: "Lo dejas así, porque gracias a ellos hay alimentos cada semana.", valor: 0, explica: "Con los negocios se cuida que la alianza no sea solo propaganda y que la iglesia no anuncie sus productos.", siguiente: "e2" },
                  { texto: "Cortas la alianza ese mismo día, sin hablar antes con el gerente.", valor: 0, explica: "Primero se conversa y se acuerda cómo se menciona su nombre: con un agradecimiento sencillo y sin anunciar sus productos.", siguiente: "fin" },
                ],
              },
              {
                id: "e2",
                narra: "Ya conversaron, y quieren poner por escrito lo que acordaron.",
                pregunta: "¿Qué escriben en el acuerdo?",
                opciones: [
                  { texto: "Quién hace qué, quién paga qué, cómo se usan los nombres y cómo se termina.", valor: 2, explica: "Todo acuerdo importante se escribe: quién hace qué, quién paga qué, cómo se usan los nombres y cómo se termina." },
                  { texto: "Solo qué alimentos da el supermercado; lo demás lo arreglan de palabra.", valor: 1, explica: "Se escribe qué alimentos, cada cuánto y cómo se recogen, pero también lo demás: de palabra, cada uno recuerda algo distinto." },
                  { texto: "Nada: entre gente de confianza basta con la palabra y con un buen apretón de manos.", valor: 0, explica: "De palabra, cada uno recuerda algo distinto; por escrito, todos saben lo que prometieron." },
                ],
              },
              {
                id: "e3",
                narra: "El gerente pregunta si la despensa cobra algo y si le pasarán los datos de las familias.",
                pregunta: "¿Qué dejan en claro en el acuerdo?",
                opciones: [
                  { texto: "Que la despensa es gratis para todos y que los datos no se comparten.", valor: 2, explica: "Es el paso 4 del ejemplo: la despensa es gratis para todos y los datos de las familias no se comparten." },
                  { texto: "Que la despensa es gratis, y que él recibirá la lista con los datos de las familias.", valor: 0, explica: "Los datos de las personas servidas no se comparten con ningún socio sin su permiso." },
                  { texto: "Que se cobrará una cuota pequeña para ayudar con los gastos del supermercado.", valor: 0, explica: "La despensa es gratis para todos." },
                ],
              },
            ],
          },
          {
            apoyo: "Las organizaciones sin fines de lucro: traen experiencia y recursos, como el banco de alimentos o una clínica; se cuida que compartan los valores del proyecto",
            situacion: "Una clínica sin fines de lucro quiere dar consultas gratis una vez al mes en el salón de tu iglesia. Te toca preparar la alianza.",
            escenas: [
              {
                id: "e1",
                narra: "La directora de la clínica viene a conocer el salón.",
                pregunta: "¿Qué cuidas primero con esta organización?",
                opciones: [
                  { texto: "Que la clínica comparta los valores del proyecto.", valor: 2, explica: "Con las organizaciones sin fines de lucro se cuida que compartan los valores del proyecto.", siguiente: "e2" },
                  { texto: "Que tenga experiencia, sin preguntar nada sobre sus valores.", valor: 1, explica: "Las organizaciones traen experiencia y recursos, pero se cuida que compartan los valores del proyecto.", siguiente: "e1b" },
                  { texto: "Nada: si las consultas son gratis, cualquier clínica sirve igual.", valor: 0, explica: "Con las organizaciones se cuida que compartan los valores del proyecto.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "En la primera jornada, la clínica reparte folletos que van contra los valores del proyecto.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Hablas con la directora y revisan juntos los valores del proyecto.", valor: 2, explica: "Con las organizaciones se cuida que compartan los valores del proyecto: se habla y se acuerda antes de seguir.", siguiente: "e2" },
                  { texto: "No dices nada, porque las consultas gratis valen más que los folletos.", valor: 0, explica: "Se cuida que compartan los valores del proyecto.", siguiente: "e2" },
                  { texto: "Repartes tus propios folletos en las consultas, sin consultarlo con ellos.", valor: 0, explica: "Una alianza empieza por ponerse de acuerdo en el propósito y en la manera de trabajar.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya se conocen bien y quieren poner la alianza por escrito.",
                pregunta: "¿Qué escriben?",
                opciones: [
                  { texto: "Quién hace qué, quién paga qué, cómo se usan los nombres y cómo se termina.", valor: 2, explica: "Todo acuerdo importante se escribe: quién hace qué, quién paga qué, cómo se usan los nombres y cómo se termina." },
                  { texto: "Solo los días de las consultas; lo demás lo hablan cuando haga falta.", valor: 1, explica: "Los días se escriben, pero también lo demás: de palabra, nadie sabe quién paga lo que falta." },
                  { texto: "Nada: con la buena voluntad de las dos partes es más que suficiente para todo.", valor: 0, explica: "De palabra, cada uno recuerda algo distinto; por escrito, queda claro quién aporta qué." },
                ],
              },
              {
                id: "e3",
                narra: "Seis meses después de firmar, la alianza va bien.",
                pregunta: "¿Qué hacen con el acuerdo?",
                opciones: [
                  { texto: "Lo revisan juntos y dan las gracias en público.", valor: 2, explica: "Así termina el ejemplo de la lección: revisar el acuerdo cada seis meses y dar las gracias en público." },
                  { texto: "Nada: si todo va bien, no hace falta revisar el acuerdo.", valor: 0, explica: "El acuerdo se revisa cada seis meses, también cuando todo va bien." },
                  { texto: "Lo revisas tú solo y le avisas a la clínica lo que cambiaste.", valor: 1, explica: "Revisarlo está bien, pero se revisa con el socio, y se dan las gracias en público." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Todo acuerdo importante se escribe: quién hace qué, quién paga qué, cómo se usan los nombres y cómo se termina",
            clave: {
              id: "pr-obra-social-5-3-a6-1",
              tipo: "corta",
              pregunta: "¿Qué puntos pondrías en el acuerdo escrito con el supermercado que dona alimentos a la despensa?",
              ideas: [
                { id: "tareas", peso: 40, texto: "Quién hace qué y quién paga qué: qué alimentos da, cada cuánto y cómo se recogen.", formas: ["quien hace", "quien paga", "que alimentos", "cada cuanto", "como se recogen", "quien (aporta|recoge|da|dona)"] },
                { id: "nombres", peso: 30, texto: "Cómo se usan los nombres: un agradecimiento sencillo, sin anunciar sus productos.", formas: ["(su|el|los|sus) nombre*", "agradecimiento sencillo", "sin anunciar"] },
                { id: "termina", peso: 30, texto: "Cómo se termina el acuerdo.", formas: ["como se termina", "se termina", "terminar el acuerdo", "termina el acuerdo", "terminarlo", "cuando termina", "se acaba"] },
              ],
              modelo: "Pondría quién hace qué y quién paga qué: qué alimentos dona, cada cuánto y cómo se recogen. También cómo se usa su nombre, con un agradecimiento sencillo, y cómo se termina el acuerdo.",
            },
          },
          {
            apoyo: "Un acuerdo de una página, con lo que cada uno hace, lo que se cuida y cómo se termina, evita la mayoría de los malentendidos",
            clave: {
              id: "pr-obra-social-5-3-a6-2",
              tipo: "corta",
              pregunta: "Un socio dice que entre amigos basta un acuerdo de palabra. ¿Por qué conviene escribirlo, y qué debe decir?",
              ideas: [
                { id: "escrito", peso: 40, texto: "Por escrito todos saben lo que prometieron, y la alianza sigue aunque cambie el encargado; de palabra, cada uno recuerda algo distinto.", formas: ["lo que prometieron", "prometi*", "recuerda algo distinto", "cada uno recuerda", "se olvida*", "cambia el encargado", "cambie el encargado", "la alianza sigue", "malentendidos", "queda claro"] },
                { id: "tareas", peso: 30, texto: "Debe decir quién hace qué y quién paga qué.", formas: ["quien hace", "quien paga", "quien aporta", "que hace cada", "cada uno hace"] },
                { id: "termina", peso: 30, texto: "Y cómo se usan los nombres y cómo se termina.", formas: ["(su|el|los|sus) nombre*", "como se termina", "se termina", "terminar el acuerdo", "termina el acuerdo"] },
              ],
              modelo: "Conviene escribirlo porque de palabra cada uno recuerda algo distinto; por escrito todos saben lo que prometieron, y la alianza sigue aunque cambie el encargado. Debe decir quién hace qué, quién paga qué, cómo se usan los nombres y cómo se termina.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Alianzas con el gobierno
    "obra-social-5-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Romanos 13:4, ¿qué es la autoridad?", reverso: "Servidora de Dios para nuestro bien.", apoyo: "Pablo dice que la autoridad «es servidor de Dios para tu bien»" },
              { frente: "¿Con quién puede colaborar la iglesia, y en qué?", reverso: "Con las autoridades, en lo bueno.", apoyo: "La iglesia respeta a las autoridades y puede colaborar con ellas en lo bueno" },
              { frente: "Según Tito 3:1, ¿a qué deben estar dispuestos los creyentes?", reverso: "A toda buena obra.", apoyo: "Pablo pide que los creyentes se sujeten a las autoridades y que estén «dispuestos a toda buena obra»" },
              { frente: "¿Qué propuso Daniel en su corazón?", reverso: "No contaminarse.", apoyo: "«Daniel propuso en su corazón no contaminarse»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué busca también el gobierno?", reverso: "El bien de la ciudad.", apoyo: "El gobierno también busca el bien de la ciudad" },
              { frente: "Según la lección, ¿qué es colaborar en el bien de la ciudad?", reverso: "Parte de la buena obra a la que estamos dispuestos.", apoyo: "Colaborar en el bien de la ciudad es parte de esa buena obra" },
              { frente: "¿Cómo sirvió Daniel al rey de Babilonia?", reverso: "Con excelencia, pero cuidando sus convicciones.", apoyo: "Sirvió al rey con excelencia, pero cuidó sus convicciones, y lo pidió con respeto" },
              { frente: "¿Cuándo publicaron nueve agencias federales la regla para las organizaciones de fe?", reverso: "El 4 de marzo de 2024; está vigente desde el 3 de abril de 2024.", apoyo: "Nueve agencias federales publicaron en el Registro Federal, el 4 de marzo de 2024, la regla sobre las alianzas con las organizaciones de fe y de los barrios (89 FR 15671), vigente desde el 3 de abril de 2024" },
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
            consigna: "Completa la actitud de la iglesia ante las autoridades.",
            texto: "La autoridad es [[servidora]] de Dios para nuestro bien: la iglesia la [[respeta]] y puede colaborar con ella en lo [[bueno]].",
            distractores: ["enemiga", "desprecia", "malo"],
            errores: {
              enemiga: "Pablo dice que la autoridad «es servidor de Dios para tu bien».",
              desprecia: "La iglesia respeta a las autoridades.",
              malo: "La iglesia colabora con las autoridades en lo bueno.",
            },
            apoyo: "La iglesia respeta a las autoridades y puede colaborar con ellas en lo bueno",
            ref: "Romanos 13:4",
            explica: "Pablo dice que la autoridad «es servidor de Dios para tu bien». Por eso la iglesia respeta a las autoridades y puede colaborar con ellas en lo bueno.",
          },
          {
            consigna: "Completa lo que pide Pablo en Tito 3:1.",
            texto: "Pablo pide que los creyentes se [[sujeten]] a las autoridades y estén dispuestos a toda [[buena]] obra: colaborar en el bien de la [[ciudad]] es parte de esa obra.",
            distractores: ["opongan", "mala", "empresa"],
            errores: {
              opongan: "Pablo pide que los creyentes se sujeten a las autoridades.",
              mala: "Pablo pide que estén dispuestos a toda buena obra.",
              empresa: "Colaborar en el bien de la ciudad es parte de la buena obra.",
            },
            apoyo: "Colaborar en el bien de la ciudad es parte de esa buena obra",
            ref: "Tito 3:1",
            explica: "Pablo pide que los creyentes se sujeten a las autoridades y que estén «dispuestos a toda buena obra». Colaborar en el bien de la ciudad es parte de esa buena obra.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "Con la ayuda federal directa, ¿se puede o no se puede? Lleva cada frase a su grupo.",
            grupos: ["Se puede", "No se puede"],
            frases: [
              { texto: "Competir por los fondos en igualdad con las demás organizaciones", grupo: 0 },
              { texto: "Conservar el carácter religioso de la iglesia", grupo: 0 },
              { texto: "Ofrecer actividades religiosas por separado, en tiempo o en lugar", grupo: 0 },
              { texto: "Servir a todos y dar el aviso por escrito de sus protecciones", grupo: 0 },
              { texto: "Usar la ayuda directa para actividades explícitamente religiosas", grupo: 1 },
              { texto: "Mezclar el culto con el programa que recibe la ayuda", grupo: 1 },
              { texto: "Obligar a los participantes a asistir a las actividades religiosas", grupo: 1 },
              { texto: "Condicionar la ayuda a la fe de las personas", grupo: 1 },
            ],
            apoyo: "La ayuda federal directa: lo que se puede y lo que no",
            explica: "Con la ayuda federal directa se puede competir en igualdad, conservar el carácter religioso, ofrecer las actividades religiosas por separado y servir a todos con el aviso por escrito; no se puede usarla para actividades explícitamente religiosas, mezclar el culto con el programa, obligar a asistir ni condicionar la ayuda a la fe.",
          },
          {
            consigna: "En las comidas para los ancianos que paga un fondo federal, ¿se puede o no se puede? Lleva cada frase a su grupo.",
            grupos: ["Se puede", "No se puede"],
            frases: [
              { texto: "Ofrecer un estudio bíblico en otro horario, para quien quiera", grupo: 0 },
              { texto: "Orar con quien lo desee en otro salón, aparte de la comida", grupo: 0 },
              { texto: "Dar a cada anciano el aviso por escrito de sus protecciones", grupo: 0 },
              { texto: "Dar la comida a todos, sin condiciones", grupo: 0 },
              { texto: "Predicar durante la comida que paga el fondo", grupo: 1 },
              { texto: "Dar la comida solo a los ancianos que van al culto", grupo: 1 },
              { texto: "Pagar con el fondo los gastos del culto", grupo: 1 },
              { texto: "Pedir a los ancianos que vayan al estudio para poder comer", grupo: 1 },
            ],
            apoyo: "Paso 2, separar el programa de las actividades religiosas: la comida es para todos, sin condiciones",
            explica: "La comida es para todos y sin condiciones; la oración o el estudio se ofrecen en otro horario o en otro salón, para quien quiera, y se da el aviso por escrito. No se predica durante la comida que paga el fondo, no se usa para el culto y no se condiciona a la fe.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Qué dice la regla federal de 2024? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "org", texto: "Las organizaciones de fe", x: 50, y: 10 },
              { id: "fondos", texto: "Los fondos federales", x: 15, y: 45 },
              { id: "caracter", texto: "Su carácter religioso", x: 85, y: 45 },
              { id: "ayuda", texto: "La ayuda federal directa", x: 25, y: 88 },
              { id: "actividades", texto: "Actividades explícitamente religiosas", x: 75, y: 88 },
            ],
            enlaces: [
              { de: "org", a: "fondos", relacion: "compiten en igualdad por" },
              { de: "org", a: "caracter", relacion: "conservan" },
              { de: "ayuda", a: "actividades", relacion: "no se usa para" },
            ],
            distractores: ["pierden", "se usa para"],
            apoyo: "Las organizaciones de fe compiten en igualdad por los fondos federales y conservan su carácter religioso",
            explica: "Según la regla federal de 2024, las organizaciones de fe compiten en igualdad por los fondos federales y conservan su carácter religioso, pero no usan la ayuda federal directa para actividades explícitamente religiosas.",
          },
          {
            consigna: "¿Qué piden las órdenes ejecutivas 13279 y 13559? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "actividades", texto: "Las actividades religiosas", x: 50, y: 12 },
              { id: "programa", texto: "El programa con ayuda federal", x: 15, y: 55 },
              { id: "personas", texto: "Las personas", x: 85, y: 55 },
              { id: "protecciones", texto: "Sus protecciones", x: 70, y: 92 },
            ],
            enlaces: [
              { de: "actividades", a: "programa", relacion: "van por separado del" },
              { de: "personas", a: "actividades", relacion: "asisten si quieren a" },
              { de: "personas", a: "protecciones", relacion: "reciben aviso escrito de" },
            ],
            distractores: ["se mezclan con", "están obligadas a"],
            apoyo: "Según la orden ejecutiva 13279, esas actividades se ofrecen por separado, en tiempo o en lugar, del programa que recibe la ayuda federal directa",
            explica: "Según la orden ejecutiva 13279, las actividades religiosas se ofrecen por separado, en tiempo o en lugar, del programa con ayuda federal directa; según la 13559, la participación es voluntaria, y la regla trae protecciones para las personas y un aviso por escrito.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Colaborar con el gobierno puede abrir puertas para servir, pero pide orden: cuentas separadas, reglas leídas y la fe ofrecida en libertad",
            ref: "Daniel 1:8",
            titulo: "Las comidas para los ancianos",
            relato: [
              "La ciudad ofrece a tu iglesia un fondo federal para dar comidas a los ancianos del barrio en el salón de la iglesia.",
              "El consejo te encarga coordinar el programa. Algunos hermanos quieren orar y predicar durante la comida, y otros temen que les pidan esconder su fe.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces antes de aceptar el fondo?",
                opciones: [
                  { texto: "Leer las reglas del programa y la regla de 2024, y consultar a un abogado si hay dudas.", bien: true, explica: "Es el primer paso del ejemplo: leer con calma las reglas del programa y la regla federal de 2024, y consultar a un abogado si hay dudas." },
                  { texto: "Aceptarlo de inmediato, porque es dinero para una buena obra y no hay nada que leer ni revisar.", explica: "Antes de recibir fondos del gobierno, la iglesia lee las reglas del programa y consulta a un abogado o a un contador." },
                  { texto: "Rechazarlo sin leer nada, porque la iglesia nunca debe colaborar con el gobierno.", explica: "La iglesia respeta a las autoridades y puede colaborar con ellas en lo bueno." },
                ],
                apoyo: "Paso 1, leer con calma las reglas del programa y la regla federal de 2024, y consultar a un abogado si hay dudas",
                explica: "Lo legal es una guía general, no un consejo legal: antes de recibir fondos del gobierno, la iglesia lee las reglas del programa y consulta a un abogado o a un contador.",
              },
              {
                tipo: "situacion",
                pregunta: "Algunos hermanos quieren orar y predicar durante la comida. ¿Qué propones?",
                opciones: [
                  { texto: "Comida para todos y sin condiciones; la oración, en otro horario o salón para quien quiera.", bien: true, explica: "Así lo hace el ejemplo: la comida es para todos, sin condiciones, y la oración o el estudio van en otro horario o en otro salón, para quien quiera." },
                  { texto: "Predicar un poco durante la comida, porque así los ancianos oyen el evangelio sin moverse de su mesa.", explica: "No se usa la ayuda federal directa para actividades explícitamente religiosas: se ofrecen por separado, en tiempo o en lugar." },
                  { texto: "Dar la comida solo a los que se quedan a orar, para que el programa tenga sentido.", explica: "La comida es para todos, sin condiciones: no se condiciona la ayuda a la fe de las personas." },
                  { texto: "Prohibir toda oración en el salón, en cualquier horario, para no tener problemas.", explica: "Se pueden ofrecer actividades religiosas por separado, en tiempo o en lugar, y con participación voluntaria." },
                ],
                apoyo: "Paso 3, ofrecer un momento de oración o un estudio en otro horario o en otro salón, para quien quiera",
                explica: "Se separa el programa de las actividades religiosas: la comida es para todos, sin condiciones, y la oración o el estudio se ofrecen en otro horario o en otro salón, para quien quiera.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con el dinero del fondo y con los participantes?",
                opciones: [
                  { texto: "Llevar cuentas claras, separadas de las ofrendas, y dar a todos el aviso por escrito.", bien: true, explica: "Así lo pide el ejemplo: cuentas claras del fondo, separadas de las ofrendas de la iglesia, y el aviso por escrito de sus protecciones." },
                  { texto: "Juntar el fondo con las ofrendas en una sola cuenta, para que sea más fácil de manejar.", explica: "Las cuentas del fondo van claras y separadas de las ofrendas de la iglesia." },
                  { texto: "Usar lo que sobre del fondo para los gastos del culto del domingo, sin decirle a nadie.", explica: "Usar los fondos del gobierno para el culto es colaborar perdiendo la identidad." },
                ],
                apoyo: "Paso 5, llevar cuentas claras del fondo, separadas de las ofrendas de la iglesia",
                explica: "Colaborar con el gobierno pide orden: cuentas separadas, reglas leídas y la fe ofrecida en libertad; y la regla pide dar a los participantes el aviso por escrito de sus protecciones.",
              },
              {
                tipo: "explica",
                apoyo: "Perdiendo la identidad: aceptar cualquier condición. Como Daniel: pedir con respeto lo que la conciencia necesita, o no aceptar el fondo",
                clave: {
                  id: "pr-obra-social-5-4-a5-1",
                  tipo: "corta",
                  pregunta: "Si el programa te pidiera esconder que son una iglesia para recibir el fondo, ¿qué harías, como Daniel?",
                  ideas: [
                    { id: "esconder", peso: 50, texto: "No esconder la fe: ser claros en lo que creemos y cumplir las reglas del programa.", formas: ["no (esconder|escondo|esconderia|esconderiamos|escondemos|escondamos|ocultar|ocultaria|ocultariamos)", "sin esconder", "sin ocultar", "ser claros", "seriamos claros", "claros en lo que creemos"] },
                    { id: "pedir", peso: 50, texto: "Pedir con respeto lo que la conciencia necesita, o no aceptar el fondo.", formas: ["pedir* con respeto", "pediria* con respeto", "con respeto", "la conciencia", "no aceptaria*", "no aceptamos", "no aceptar", "no lo acept*", "rechaz* el fondo", "renunci* al fondo", "sin el fondo"] },
                  ],
                  errores: [
                    { id: "acepta", texto: "Esconder la fe para recibir fondos es colaborar perdiendo la identidad.", formas: ["acept* cualquier condicion", "escond* (la|nuestra|mi) fe", "esconderia* que somos"], anula: "esconder" },
                  ],
                  modelo: "Como Daniel, no escondería la fe: seríamos claros en lo que creemos y cumpliríamos las reglas del programa. Pediría con respeto lo que la conciencia necesita, y si no se puede, la iglesia no aceptaría el fondo.",
                },
              },
            ],
          },
          {
            apoyo: "Las organizaciones de fe compiten en igualdad por los fondos federales y conservan su carácter religioso",
            ref: "Daniel 1:8",
            titulo: "La despensa con fondos federales",
            relato: [
              "La ciudad invita a tu iglesia a recibir un fondo federal para repartir despensas a las familias del barrio.",
              "Un hermano propone poner una mesa a la entrada para que cada familia escuche un mensaje antes de recibir su despensa. Otro teme que, por recibir el fondo, la iglesia tenga que dejar de ser iglesia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le respondes al hermano que teme dejar de ser iglesia?",
                opciones: [
                  { texto: "Que las organizaciones de fe conservan su carácter religioso.", bien: true, explica: "Según la regla federal de 2024, las organizaciones de fe compiten en igualdad por los fondos federales y conservan su carácter religioso." },
                  { texto: "Que tiene razón: para recibir el fondo hay que esconder la fe por un tiempo.", explica: "Esconder la fe para recibir fondos es colaborar perdiendo la identidad; las organizaciones de fe conservan su carácter religioso." },
                  { texto: "Que la iglesia puede usar el fondo como quiera, porque ya es suyo.", explica: "La ayuda federal directa no se usa para actividades explícitamente religiosas." },
                  { texto: "Que solo las organizaciones sin fe pueden competir por los fondos.", explica: "Las organizaciones de fe compiten en igualdad por los fondos federales." },
                ],
                apoyo: "Las organizaciones de fe compiten en igualdad por los fondos federales y conservan su carácter religioso",
                explica: "La regla federal de 2024 deja que las organizaciones de fe compitan en igualdad y conserven su carácter religioso.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con la propuesta del mensaje antes de la despensa?",
                opciones: [
                  { texto: "La despensa sin condiciones y el mensaje aparte, en otro horario, para quien quiera.", bien: true, explica: "Las actividades religiosas se ofrecen por separado, en tiempo o en lugar, del programa que recibe la ayuda federal directa, y son voluntarias." },
                  { texto: "Aceptarla, porque escuchar un mensaje de cinco minutos antes de recibir la despensa no le hace daño a nadie.", explica: "La ayuda federal directa no se usa para actividades explícitamente religiosas: se ofrecen por separado, en tiempo o en lugar." },
                  { texto: "Aceptarla, pero dar la despensa también a los que no quieran escuchar el mensaje.", explica: "Aunque nadie quede sin despensa, el mensaje va por separado, en tiempo o en lugar, del programa." },
                  { texto: "Rechazar el fondo de inmediato, porque así ya no se podría compartir la fe nunca.", explica: "Se puede ofrecer la fe por separado, en tiempo o en lugar, y con participación voluntaria." },
                ],
                apoyo: "Según la orden ejecutiva 13279, esas actividades se ofrecen por separado, en tiempo o en lugar, del programa que recibe la ayuda federal directa",
                explica: "El programa no se mezcla con el culto: las actividades religiosas van por separado, en tiempo o en lugar.",
              },
              {
                tipo: "situacion",
                pregunta: "Una familia de otra religión pregunta si tiene que asistir a algo para recibir la despensa. ¿Qué le dices?",
                opciones: [
                  { texto: "Que no: participar en las actividades religiosas es voluntario.", bien: true, explica: "Según la orden ejecutiva 13559, la participación en esas actividades es voluntaria, y no se condiciona la ayuda a la fe de las personas." },
                  { texto: "Que sí: para recibirla debe quedarse al estudio bíblico una vez al mes.", explica: "No se obliga a los participantes a asistir a las actividades religiosas." },
                  { texto: "Que puede recibirla, pero solo si se inscribe como miembro de la iglesia.", explica: "No se condiciona la ayuda a la fe de las personas." },
                  { texto: "Que solo reciben despensa las familias que comparten la fe de la iglesia.", explica: "Se sirve a todos, y no se condiciona la ayuda a la fe de las personas." },
                ],
                apoyo: "Según la orden ejecutiva 13559, la participación de las personas en esas actividades es voluntaria, y la regla trae protecciones para ellas y un aviso por escrito",
                explica: "La participación es voluntaria, y la regla trae protecciones para las personas y un aviso por escrito.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, evaluar si la alianza deja servir con libertad y con fidelidad; si no, la iglesia puede no aceptar el fondo",
                clave: {
                  id: "pr-obra-social-5-4-a5-2",
                  tipo: "corta",
                  pregunta: "Al final del año, ¿qué evalúa tu iglesia para decidir si sigue recibiendo el fondo?",
                  ideas: [
                    { id: "libertad", peso: 60, texto: "Si la alianza le deja servir con libertad y con fidelidad.", formas: ["libertad", "libremente", "fidelidad", "sin perder (la|su|nuestra|nuestras)"] },
                    { id: "no-aceptar", peso: 40, negativa: true, texto: "Si no, la iglesia puede no aceptar el fondo.", formas: ["no acept*", "no segui* (recibiendo|con)", "no recib*", "dejar el fondo", "rechaz*", "renunci*", "sin el fondo"] },
                  ],
                  modelo: "Evaluamos si la alianza nos deja servir con libertad y con fidelidad, sin perder nuestras convicciones. Si no es así, la iglesia puede no aceptar el fondo el próximo año.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La iglesia respeta a las autoridades y puede colaborar con ellas en lo bueno",
            ref: "Romanos 13:4",
            clave: {
              id: "pr-obra-social-5-4-a6-1",
              tipo: "corta",
              pregunta: "Con Romanos 13:4 y Tito 3:1, explica cuál es la actitud de la iglesia ante las autoridades.",
              ideas: [
                { id: "servidora", peso: 50, texto: "La autoridad es servidora de Dios para nuestro bien: la iglesia la respeta.", formas: ["servidor*", "para (nuestro|tu) bien", "sirve a dios", "sirven a dios", "respet*"] },
                { id: "buena-obra", peso: 50, texto: "La iglesia se sujeta y está dispuesta a toda buena obra: colabora con las autoridades en lo bueno, por el bien de la ciudad.", formas: ["buena obra", "buenas obras", "dispuest*", "sujet*", "colabor*", "en lo bueno", "bien de la ciudad"] },
              ],
              errores: [
                { id: "rechazo", texto: "La iglesia respeta a las autoridades y puede colaborar con ellas en lo bueno.", formas: ["no colabora* con", "nunca colabora*"], anula: "buena-obra" },
              ],
              modelo: "Romanos 13:4 dice que la autoridad es servidora de Dios para nuestro bien, por eso la iglesia la respeta. Y Tito 3:1 pide sujetarnos y estar dispuestos a toda buena obra: la iglesia colabora con las autoridades en lo bueno, por el bien de la ciudad.",
            },
          },
          {
            apoyo: "Colaborar en el bien de la ciudad es parte de esa buena obra",
            ref: "Tito 3:1",
            clave: {
              id: "pr-obra-social-5-4-a6-2",
              tipo: "corta",
              pregunta: "Un hermano dice que la iglesia no debe tener nada que ver con el gobierno. ¿Qué le respondes con Romanos 13:4 y Tito 3:1?",
              ideas: [
                { id: "servidora", peso: 40, texto: "La autoridad es servidora de Dios para nuestro bien.", formas: ["servidor*", "para (nuestro|tu) bien", "sirve a dios", "sirven a dios", "respet*"] },
                { id: "buena-obra", peso: 40, texto: "Estamos dispuestos a toda buena obra: la iglesia colabora con el gobierno en lo bueno.", formas: ["buena obra", "buenas obras", "dispuest*", "sujet*", "colabor*", "en lo bueno", "bien de la ciudad"] },
                { id: "daniel", peso: 20, negativa: true, texto: "Colabora sin contaminarse, como Daniel: sin perder las convicciones.", formas: ["daniel", "sin contamin*", "no contamin*", "sin perder (sus|las|nuestras) convicciones"] },
              ],
              errores: [
                { id: "rechazo", texto: "La iglesia respeta a las autoridades y puede colaborar con ellas en lo bueno.", formas: ["no colabora* con", "nunca colabora*"], anula: "buena-obra" },
              ],
              modelo: "Le respondo que la autoridad es servidora de Dios para nuestro bien, y que Tito 3:1 nos pide estar dispuestos a toda buena obra. La iglesia puede colaborar con el gobierno en lo bueno, sin contaminarse, como Daniel.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Los voluntarios de la comunidad
    "obra-social-5-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Al construir el tabernáculo, ¿qué le dijeron los artesanos a Moisés?", reverso: "Que el pueblo traía mucho más de lo que se necesitaba para la obra.", apoyo: "Los artesanos le dijeron a Moisés: «El pueblo trae mucho más de lo que se necesita para la obra»" },
              { frente: "¿Qué hace la gente cuando ve una causa buena?", reverso: "Da con generosidad.", apoyo: "Cuando la gente ve una causa buena, da con generosidad" },
              { frente: "¿Cómo recibieron a Pablo los habitantes de Malta?", reverso: "Con gran humanidad, aunque no conocían a Cristo.", apoyo: "los habitantes de la isla, que no conocían a Cristo, recibieron a Pablo con gran humanidad" },
              { frente: "Según Hechos 28:2, ¿en quiénes pone Dios bondad?", reverso: "Aun en personas que no lo conocen.", apoyo: "Dios pone bondad aun en personas que no lo conocen, y la iglesia puede servir junto a ellas" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Quiénes del barrio quieren ayudar, según la lección?", reverso: "Estudiantes, empleados de empresas y vecinos.", apoyo: "Muchas personas del barrio quieren ayudar: estudiantes, empleados de empresas y vecinos" },
              { frente: "¿Qué puede hacer la iglesia con los que quieren ayudar?", reverso: "Abrirles la puerta para servir juntos.", apoyo: "La iglesia puede abrirles la puerta para servir juntos" },
              { frente: "¿Cómo llama Pablo a Priscila y a Aquila?", reverso: "Sus colaboradores en Cristo Jesús.", apoyo: "Pablo saluda a Priscila y a Aquila, «mis colaboradores en Cristo Jesús»" },
              { frente: "¿Qué merecen los que sirven a nuestro lado?", reverso: "Nuestra gratitud.", apoyo: "Los que sirven a nuestro lado merecen nuestra gratitud" },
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
            consigna: "¿Qué le dijeron los artesanos a Moisés sobre lo que traía el pueblo? Toca las palabras que lo dicen.",
            texto: "El pueblo trae [[mucho más de lo que se necesita]] para la obra",
            apoyo: "Cuando la gente ve una causa buena, da con generosidad",
            ref: "Éxodo 36:5",
            explica: "Los artesanos le dijeron a Moisés: «El pueblo trae mucho más de lo que se necesita para la obra». Dios mueve a muchos a dar y a servir.",
          },
          {
            consigna: "Lucas cuenta cómo los trataron los habitantes de Malta. ¿Cómo fue? Toca las palabras que lo dicen.",
            texto: "los naturales nos trataron con [[no poca humanidad]]",
            apoyo: "Dios pone bondad aun en personas que no lo conocen, y la iglesia puede servir junto a ellas",
            ref: "Hechos 28:2",
            explica: "Lucas cuenta que «los naturales nos trataron con no poca humanidad»: Dios pone bondad aun en personas que no lo conocen, y la iglesia puede servir junto a ellas.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena cómo se recibe a los voluntarios de la comunidad, del primer paso al último.",
            pasos: [
              "Invitar con claridad: qué se necesita, cuándo y por cuánto tiempo",
              "Dar una orientación corta: propósito, reglas, seguridad y a quién preguntar",
              "Poner a cada uno en una tarea clara, junto a un voluntario de la iglesia",
              "Agradecer y reconocer su servicio al terminar",
            ],
            apoyo: "La iglesia recibe a los voluntarios de la comunidad con una invitación clara, una orientación, una tarea junto a alguien de la iglesia y los cuidados con los niños",
            explica: "Primero se invita con claridad, después se da una orientación corta, luego cada uno recibe una tarea clara junto a un voluntario de la iglesia, y al final se agradece y se reconoce su servicio.",
          },
          {
            consigna: "Una empresa quiere mandar a veinte empleados un sábado a ayudar. Ordena lo que haces, del primer paso al último.",
            pasos: [
              "Acordar con la empresa la fecha, las tareas y el número de personas",
              "Preparar las tareas y los materiales, con alguien de la iglesia en cada grupo",
              "Dar una orientación de quince minutos sobre el proyecto y la seguridad",
              "Terminar con un tiempo de agradecimiento y contar lo que se logró",
              "Enviar después una carta de gracias a la empresa, sin datos de las familias",
            ],
            apoyo: "Paso 3, dar una orientación de quince minutos sobre el proyecto, la seguridad y el trato a las familias",
            explica: "Primero se acuerda con la empresa la fecha, las tareas y el número de personas; luego se preparan las tareas con un voluntario de la iglesia a cargo de cada grupo; el día empieza con la orientación y termina dando gracias; y después se envía una carta de gracias sin datos de las familias.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un empleado de la empresa que vino a ayudar te dice: Yo cuido a los niños mientras sus papás hacen fila; tengo tres hijos y sé hacerlo.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que con los niños solo sirve quien pasó la revisión y la capacitación.", bien: true, explica: "Se cuida que nadie que no esté revisado y capacitado quede a cargo de los niños." },
              { texto: "Que sí, porque tener tres hijos ya es una buena preparación para cuidarlos.", explica: "Los que sirven con menores pasan la revisión de antecedentes y la capacitación." },
              { texto: "Que sí, pero solo por esta vez, mientras llega un voluntario de la iglesia.", explica: "Ni por una vez: nadie que no esté revisado y capacitado queda a cargo de los niños." },
              { texto: "Que sí, si deja su licencia de conducir en la entrada mientras los cuida.", explica: "Dejar una identificación no reemplaza la revisión de antecedentes y la capacitación." },
            ],
            apoyo: "Paso 4, cuidar que nadie que no esté revisado y capacitado quede a cargo de los niños",
            explica: "Los que sirven con menores pasan la revisión de antecedentes y la capacitación, y conocen el deber de reportar: nadie que no esté revisado y capacitado queda a cargo de los niños. Al empleado se le da otra tarea clara.",
          },
          {
            caso: "Un estudiante que sirve en la tutoría te dice: Creo que a un niño lo maltratan en su casa, pero yo no soy de la iglesia ni soy maestro; eso no me toca, ¿verdad?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que en Texas toda persona reporta de inmediato la sospecha de abuso.", bien: true, explica: "En Texas, toda persona reporta de inmediato la sospecha de abuso de un menor, y los profesionales a más tardar en 24 horas." },
              { texto: "Que tiene razón: el deber de reportar es solo de los maestros y los pastores.", explica: "En Texas, toda persona reporta la sospecha de abuso de un menor, no solo los profesionales." },
              { texto: "Que primero junte pruebas durante unas semanas, para estar seguro antes de hablar.", explica: "La sospecha de abuso de un menor se reporta de inmediato, sin esperar." },
              { texto: "Que, como no es de la iglesia, se lo deje a los voluntarios de la iglesia.", explica: "En Texas el deber es de toda persona: también de los voluntarios que no son de la iglesia." },
            ],
            apoyo: "en Texas, toda persona reporta de inmediato la sospecha de abuso de un menor, y los profesionales a más tardar en 24 horas",
            explica: "Los que sirven con menores conocen el deber de reportar: en Texas, toda persona reporta de inmediato la sospecha de abuso de un menor, y los profesionales a más tardar en 24 horas.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es un voluntario que se pierde o uno que vuelve? Lleva cada frase a su grupo.",
            grupos: ["El voluntario que se pierde", "El voluntario que vuelve"],
            frases: [
              { texto: "Llega y nadie lo saluda ni le dice qué hacer", grupo: 0 },
              { texto: "Siente que lo usan para la foto", grupo: 0 },
              { texto: "Nadie le da las gracias", grupo: 0 },
              { texto: "Alguien lo recibe, le explica y lo acompaña", grupo: 1 },
              { texto: "Ve que su trabajo cambia algo", grupo: 1 },
              { texto: "Lo reconocen y lo invitan otra vez", grupo: 1 },
            ],
            apoyo: "Se pierde: nadie le da las gracias. Vuelve: lo reconocen y lo invitan otra vez",
            explica: "El voluntario se pierde cuando nadie lo recibe, siente que lo usan para la foto y nadie le da las gracias; vuelve cuando alguien lo recibe y lo acompaña, ve que su trabajo cambia algo y lo reconocen.",
          },
          {
            consigna: "¿Así se agradece a los voluntarios de la comunidad, o así no? Lleva cada frase a su grupo.",
            grupos: ["Así se agradece", "Así no se agradece"],
            frases: [
              { texto: "Dar una constancia de horas al estudiante que la necesita", grupo: 0 },
              { texto: "Contar al final del día lo que se logró con su trabajo", grupo: 0 },
              { texto: "Enviar a la empresa una carta de gracias con lo que se hizo", grupo: 0 },
              { texto: "Invitarlos a servir otra vez", grupo: 0 },
              { texto: "Tomarles fotos para la página, sin explicarles nada", grupo: 1 },
              { texto: "Despedirlos sin una palabra de gratitud", grupo: 1 },
              { texto: "Mandar a la empresa una carta con los datos de las familias", grupo: 1 },
            ],
            apoyo: "Agradecer y reconocer su servicio, y dar una constancia de horas a los estudiantes que la necesitan",
            explica: "Se agradece dando la constancia de horas a quien la necesita, contando lo que se logró, enviando una carta de gracias sin datos de las familias e invitando otra vez; no se agradece con fotos sin explicación, despidiéndolos sin gratitud ni compartiendo los datos de las familias.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Dios pone bondad aun en personas que no lo conocen, y la iglesia puede servir junto a ellas",
            ref: "Hechos 28:2",
            clave: {
              id: "pr-obra-social-5-5-a6-1",
              tipo: "corta",
              pregunta: "Con Éxodo 36:5 y Hechos 28:2, explica por qué la iglesia puede abrir la puerta a voluntarios que no son de la iglesia.",
              ideas: [
                { id: "generosidad", peso: 50, texto: "Dios mueve a muchos a dar y a servir: el pueblo trajo mucho más de lo que se necesitaba para la obra.", formas: ["mas de lo necesario", "mas de lo que se necesita*", "mas de lo que hacia falta", "generos*", "causa buena", "mueve a muchos", "mueve a todos", "mueve a la gente", "trajo (mas|mucho)", "traia (mas|mucho)", "trae mucho"] },
                { id: "bondad", peso: 50, texto: "Dios pone bondad aun en los que no lo conocen, como en los habitantes de Malta.", formas: ["bondad", "humanidad", "malta", "no lo conocen", "no lo conocian", "no conocen a (dios|cristo)", "no conocian a (dios|cristo)", "no son creyentes", "no creyentes"] },
              ],
              modelo: "En Éxodo 36:5 el pueblo trajo mucho más de lo que se necesitaba para la obra: Dios mueve a muchos a dar y a servir. Y en Hechos 28:2 los habitantes de Malta trataron a Pablo con humanidad: Dios pone bondad aun en los que no lo conocen.",
            },
          },
          {
            apoyo: "Muchas personas del barrio quieren ayudar: estudiantes, empleados de empresas y vecinos",
            ref: "Éxodo 36:5",
            clave: {
              id: "pr-obra-social-5-5-a6-2",
              tipo: "corta",
              pregunta: "Un hermano no quiere que sirvan en la despensa personas que no son creyentes. ¿Qué le enseñas con Éxodo 36:5 y Hechos 28:2?",
              ideas: [
                { id: "generosidad", peso: 35, texto: "Dios mueve a muchos a dar y a servir: el pueblo trajo mucho más de lo que se necesitaba para la obra.", formas: ["mas de lo necesario", "mas de lo que se necesita*", "mas de lo que hacia falta", "generos*", "causa buena", "mueve a muchos", "mueve a todos", "mueve a la gente", "trajo (mas|mucho)", "traia (mas|mucho)", "trae mucho"] },
                { id: "bondad", peso: 35, texto: "Dios pone bondad aun en los que no lo conocen, como en los habitantes de Malta.", formas: ["bondad", "humanidad", "malta", "no lo conocen", "no lo conocian", "no conocen a (dios|cristo)", "no conocian a (dios|cristo)"] },
                { id: "respeto", peso: 30, texto: "Se les invita a servir, respetando su fe o su falta de fe, sin presionarlos para que crean.", formas: ["respet*", "sin presion*", "no presion*", "no se les presiona", "falta de fe", "puerta para el evangelio", "bendicion"] },
              ],
              modelo: "Le enseño que Dios mueve a muchos a dar, como al pueblo que trajo más de lo necesario, y pone bondad aun en los que no lo conocen, como en Malta. Los invitamos a servir respetando su fe o su falta de fe, sin presionarlos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Cuidar la alianza
    "obra-social-5-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué pasó entre Pablo y Bernabé, según Hechos 15:39-40?", reverso: "Tuvieron un desacuerdo tan fuerte que se separaron.", apoyo: "«Hubo tal desacuerdo entre ellos, que se separaron el uno del otro»" },
              { frente: "Después de separarse, ¿con quién siguió cada uno?", reverso: "Bernabé con Marcos, y Pablo con Silas.", apoyo: "Bernabé siguió con Marcos y Pablo con Silas, y la obra siguió por dos caminos" },
              { frente: "Años después, ¿qué pidió Pablo sobre Marcos?", reverso: "Que se lo llevaran, porque le era útil para el ministerio.", apoyo: "Años después, Pablo escribió: «Toma a Marcos y tráele contigo, porque me es útil para el ministerio»" },
              { frente: "¿Qué muestra el pedido de Pablo sobre Marcos?", reverso: "Que la relación se había restaurado.", apoyo: "La relación se había restaurado" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Romanos 12:18, ¿con quiénes procuramos estar en paz?", reverso: "Con todos, en cuanto dependa de nosotros.", apoyo: "«Si es posible, en cuanto dependa de vosotros, estad en paz con todos los hombres»" },
              { frente: "¿Qué hace la iglesia en cada alianza para que haya paz?", reverso: "Hace su parte.", apoyo: "En cada alianza, la iglesia hace su parte para que haya paz" },
              { frente: "¿A qué se parecen las alianzas?", reverso: "A las amistades: necesitan tiempo, verdad y perdón.", apoyo: "Las alianzas se parecen a las amistades: necesitan tiempo, verdad y perdón" },
              { frente: "Cuando Pablo y Bernabé se separaron, ¿qué pasó con la obra?", reverso: "Siguió por dos caminos.", apoyo: "Bernabé siguió con Marcos y Pablo con Silas, y la obra siguió por dos caminos" },
              { frente: "¿Qué puede hacer Dios con las relaciones, con el tiempo?", reverso: "Restaurarlas.", apoyo: "Dios puede restaurar las relaciones con el tiempo" },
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
            consigna: "Completa lo que pasó cuando Pablo y Bernabé se separaron.",
            texto: "Bernabé siguió con [[Marcos]] y Pablo con [[Silas]], y la obra siguió por dos [[caminos]].",
            distractores: ["Timoteo", "Lucas", "pleitos"],
            errores: {
              Timoteo: "Bernabé siguió con Marcos, el joven por el que habían discutido.",
              Lucas: "Pablo siguió con Silas.",
              pleitos: "La obra no se detuvo: siguió por dos caminos.",
            },
            apoyo: "Bernabé siguió con Marcos y Pablo con Silas, y la obra siguió por dos caminos",
            ref: "Hechos 15:39-40",
            explica: "«Hubo tal desacuerdo entre ellos, que se separaron el uno del otro»: Bernabé siguió con Marcos y Pablo con Silas, y la obra siguió por dos caminos.",
          },
          {
            consigna: "Completa cómo terminó la historia que separó a Pablo y a Bernabé.",
            texto: "Años después, Pablo pidió que le llevaran a [[Marcos]], el joven por el que habían [[discutido]], porque le era [[útil]].",
            distractores: ["Silas", "cantado", "molesto"],
            errores: {
              Silas: "Pablo pidió a Marcos, el joven por el que habían discutido.",
              cantado: "Pablo y Bernabé habían discutido por Marcos.",
              molesto: "Pablo pidió a Marcos porque le era útil: la relación se había restaurado.",
            },
            apoyo: "Años después, Pablo pidió que le llevaran a Marcos, el joven por el que habían discutido, porque le era útil",
            ref: "2 Timoteo 4:11",
            explica: "Años después, Pablo escribió: «Toma a Marcos y tráele contigo, porque me es útil para el ministerio». La relación se había restaurado.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "La coordinadora de la clínica aliada te dice: Ya pasaron seis meses desde que empezamos las consultas. ¿Seguimos igual o qué hacemos?",
            pregunta: "¿Qué le propones?",
            opciones: [
              { texto: "Evaluar juntos si se cumple el propósito, si cada uno hace su parte y si se cuidan los valores.", bien: true, explica: "Una alianza cuidada se evalúa juntos cada cierto tiempo: si se cumple el propósito, si cada uno hace su parte y si se cuidan los valores." },
              { texto: "Seguir igual sin revisar nada, porque si nadie se ha quejado es que todo va bien y no hace falta.", explica: "En la alianza descuidada nadie revisa nada hasta que estalla un problema; en la cuidada se evalúa cada seis meses." },
              { texto: "Que cada uno evalúe por su cuenta y, si algo no le gusta, termine la alianza sin decir nada.", explica: "Se evalúa juntos, y si hace falta terminar, se termina en paz y por escrito." },
              { texto: "Revisar solo cuántas consultas se dieron, sin preguntar por los valores ni por la parte de cada uno.", explica: "La evaluación mira si se cumple el propósito, si cada uno hace su parte y si se cuidan los valores." },
            ],
            apoyo: "Evaluar juntos cada cierto tiempo: si se cumple el propósito, si cada uno hace su parte y si se cuidan los valores",
            explica: "Una alianza cuidada se evalúa juntos cada cierto tiempo: si se cumple el propósito, si cada uno hace su parte y si se cuidan los valores. Con eso se decide si se renueva, se cambia o se termina.",
          },
          {
            caso: "La líder de la iglesia aliada te dice: En la evaluación vimos que se cumple el propósito, que cada uno hace su parte y que se cuidan los valores.",
            pregunta: "¿Qué deciden con la alianza?",
            opciones: [
              { texto: "Seguir con ella, por escrito, y volver a evaluarla en seis meses.", bien: true, explica: "Si la evaluación sale bien, la alianza se renueva con respeto y por escrito, y se sigue evaluando: la cuidada se evalúa cada seis meses." },
              { texto: "Terminarla sin aviso, para probar suerte con otro socio distinto.", explica: "La alianza cuidada no se rompe sin aviso: si hace falta terminar, se termina en paz y por escrito; y si la evaluación sale bien, se renueva." },
              { texto: "Seguir igual, pero sin volver a evaluarla nunca más, porque ya funciona.", explica: "La alianza cuidada se evalúa cada seis meses; la descuidada no revisa nada hasta que estalla un problema." },
              { texto: "Cambiarla por completo, para que no se vuelva una rutina aburrida.", explica: "Lo que funciona se renueva: la evaluación mira el propósito, la parte de cada uno y los valores." },
            ],
            apoyo: "Seguir, cambiar o cerrar la alianza con respeto y por escrito",
            explica: "La evaluación ayuda a decidir si la alianza se renueva, se cambia o se termina, siempre con respeto y por escrito. Si todo va bien, se renueva y se vuelve a evaluar.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena en el tiempo cómo se forma y se cuida una alianza, del primer paso al último.",
            eventos: [
              { texto: "Visitarse, orar juntos y conocer lo que cada uno hace y cree", fecha: "Conocerse" },
              { texto: "Decidir juntos qué necesidad atenderán y qué aporta cada uno", fecha: "Acordar el propósito" },
              { texto: "Una página con las tareas, el dinero, los nombres, los datos y cómo se termina", fecha: "Escribir el acuerdo" },
              { texto: "Probar con un proyecto corto antes de comprometerse a más", fecha: "Empezar en pequeño" },
              { texto: "Reunirse cada cierto tiempo para ver si se cumple el propósito", fecha: "Evaluar juntos" },
              { texto: "Seguir, cambiar o cerrar la alianza con respeto y por escrito", fecha: "Renovar o terminar en paz" },
            ],
            apoyo: "Cómo se forma y se cuida una alianza",
            explica: "Primero se conocen, después acuerdan el propósito y escriben el acuerdo, empiezan en pequeño, evalúan juntos cada cierto tiempo y, al final, renuevan o terminan la alianza en paz.",
          },
          {
            consigna: "Tu iglesia y una clínica del barrio forman una alianza. Ordena en el tiempo lo que hacen, del primer paso al último.",
            eventos: [
              { texto: "Se visitan, oran juntos y conocen lo que cada uno hace y cree", fecha: "Conocerse" },
              { texto: "Deciden qué necesidad del barrio atenderán y qué aporta cada uno", fecha: "Acordar el propósito" },
              { texto: "Escriben en una página las tareas, el dinero, los nombres y los datos", fecha: "Escribir el acuerdo" },
              { texto: "Prueban con una sola jornada de consultas antes de comprometerse a más", fecha: "Empezar en pequeño" },
              { texto: "Se reúnen a los seis meses para ver si se cumple el propósito", fecha: "Evaluar juntos" },
              { texto: "Deciden seguir, cambiar o cerrar la alianza, con respeto y por escrito", fecha: "Renovar o terminar en paz" },
            ],
            apoyo: "Probar con un proyecto corto antes de comprometerse a más",
            explica: "La alianza con la clínica sigue los pasos de la lección: conocerse, acordar el propósito, escribir el acuerdo, empezar en pequeño, evaluar juntos y renovar o terminar en paz.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Si hace falta, terminar en paz, cumpliendo lo prometido y agradeciendo lo vivido",
            ref: "Romanos 12:18",
            titulo: "Las firmas en la clase de inglés",
            relato: [
              "Tu iglesia se alió con una organización para dar clases de inglés a los vecinos. El acuerdo escrito dice que las clases son para todos y sin fines políticos.",
              "Este mes, la organización empezó a pedirles a los alumnos que firmen para un partido político al final de cada clase.",
              "Varios alumnos se sienten incómodos, y el consejo te pide que te encargues.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Hablar en privado con el encargado y explicarle la preocupación.", bien: true, explica: "Es el paso 1 del ejemplo: hablar en privado con el encargado de la organización y explicarle la preocupación, como enseña Mateo 18:15." },
                  { texto: "Avisar a los alumnos que esa organización no es de confianza.", explica: "En la alianza descuidada se habla mal del socio a sus espaldas; en la cuidada se le habla primero a él, con respeto." },
                  { texto: "Romper la alianza ese mismo día, con un mensaje enojado al encargado.", explica: "La alianza descuidada se rompe con enojo y sin aviso; la cuidada habla primero en privado." },
                  { texto: "Callar y esperar a que se les pase, para no tener problemas con ellos.", explica: "Los problemas se comunican pronto, sin dejar que crezcan." },
                ],
                apoyo: "Paso 1, hablar en privado con el encargado de la organización y explicarle la preocupación",
                explica: "Los conflictos se resuelven hablando directamente y en privado primero, como enseña Mateo 18:15.",
              },
              {
                tipo: "situacion",
                pregunta: "En la conversación, ¿en qué te apoyas?",
                opciones: [
                  { texto: "En el acuerdo escrito: clases para todos y sin fines políticos.", bien: true, explica: "Es el paso 2 del ejemplo: recordar el acuerdo escrito, que dice que las clases son para todos y sin fines políticos." },
                  { texto: "En tu opinión sobre ese partido político y sobre sus ideas.", explica: "Se recuerda el acuerdo escrito: las clases son para todos y sin fines políticos." },
                  { texto: "En lo que dicen los alumnos molestos, sin mencionar el acuerdo.", explica: "Se recuerda el acuerdo escrito, y se busca una solución juntos." },
                  { texto: "En que la iglesia aporta más que ellos, así que decide la iglesia.", explica: "Se recuerda el acuerdo escrito y se busca una solución: que la organización deje de pedir firmas en las clases." },
                ],
                apoyo: "Paso 2, recordar el acuerdo escrito: las clases son para todos y sin fines políticos",
                explica: "Se recuerda el acuerdo escrito y se busca una solución: que la organización deje de pedir firmas en las clases.",
              },
              {
                tipo: "situacion",
                pregunta: "Pasan dos semanas y la organización sigue pidiendo firmas. ¿Qué haces?",
                opciones: [
                  { texto: "Informar al pastor y al consejo, y decidir juntos.", bien: true, explica: "Es el paso 4 del ejemplo: si no hay cambio, informar al pastor y al consejo, y decidir juntos." },
                  { texto: "Decidir tú solo y anunciar en las redes que la alianza se acabó.", explica: "Se informa al pastor y al consejo, y se decide juntos; si hace falta terminar, se hace en paz y por escrito." },
                  { texto: "Seguir igual, porque ya hablaste una vez y no hay nada más que hacer.", explica: "Si no hay cambio, se informa al pastor y al consejo, y se decide juntos." },
                ],
                apoyo: "Paso 4, si no hay cambio, informar al pastor y al consejo, y decidir juntos",
                explica: "Si después de hablar no hay cambio, se informa al pastor y al consejo, y se decide juntos.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, si hace falta, terminar la alianza en paz y por escrito, cumpliendo lo que se prometió a los alumnos",
                clave: {
                  id: "pr-obra-social-5-6-a5-1",
                  tipo: "corta",
                  pregunta: "El consejo decide terminar la alianza. ¿Cómo la terminan, y qué pasa con los alumnos?",
                  ideas: [
                    { id: "paz", peso: 50, texto: "Terminarla en paz y por escrito, cumpliendo lo que se prometió y agradeciendo lo vivido.", formas: ["en paz", "por escrito", "pacific*", "lo prometido", "lo que se prometio", "lo que prometimos", "agradec*", "con respeto"] },
                    { id: "servicio", peso: 50, texto: "Seguir con las clases con otro socio o por cuenta de la iglesia, para no dejar a los alumnos sin servicio.", formas: ["otro socio", "otra organizacion", "por cuenta de la iglesia", "la iglesia (sigue|seguira|continua|continuara)", "segui* con las clases", "segui* dando clases", "continu* (las|con) clases", "no (dejar|dejarlos|dejamos|dejaremos|quedan|queden|quedaran) sin"] },
                  ],
                  modelo: "La terminamos en paz y por escrito, cumpliendo lo que se prometió a los alumnos y agradeciendo lo vivido. Después seguimos con las clases con otro socio o por cuenta de la iglesia, para no dejar a los alumnos sin servicio.",
                },
              },
            ],
          },
          {
            apoyo: "A veces se cambian o se terminan, pero siempre se puede actuar en paz, y Dios puede restaurar las relaciones con el tiempo",
            ref: "2 Timoteo 4:11",
            titulo: "El comedor de los sábados",
            relato: [
              "Desde hace dos años, tu iglesia y una organización del barrio sirven juntas un comedor los sábados.",
              "En la evaluación, la organización avisa que el próximo año cambiará de trabajo y ya no podrá cumplir su parte. Todavía quedan tres meses de comidas prometidas.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué propones en la reunión?",
                opciones: [
                  { texto: "Terminar la alianza en paz y por escrito, cumpliendo los meses prometidos.", bien: true, explica: "Si hace falta, se termina en paz y por escrito, cumpliendo lo prometido y agradeciendo lo vivido." },
                  { texto: "Cerrar el comedor desde mañana, porque sin socio ya no tiene sentido seguir con él.", explica: "Se cumple lo prometido y no se deja sin servicio a las personas." },
                  { texto: "Hablar mal de la organización con los voluntarios, por dejarlos solos.", explica: "En la alianza descuidada se habla mal del socio a sus espaldas; en la cuidada se le habla a él, con respeto." },
                  { texto: "Hacer como si nada pasara, y ver qué sucede cuando ellos se vayan.", explica: "Los problemas se comunican pronto, sin dejar que crezcan, y si hace falta se termina en paz y por escrito." },
                ],
                apoyo: "Si hace falta, terminar en paz, cumpliendo lo prometido y agradeciendo lo vivido",
                explica: "La alianza cuidada se termina en paz y por escrito, si hace falta, cumpliendo lo prometido.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué pasa con las personas que comen cada sábado?",
                opciones: [
                  { texto: "Se sigue con otro socio o por cuenta de la iglesia, para no dejarlas sin servicio.", bien: true, explica: "Al terminar una alianza no se deja sin servicio a las personas: se sigue con otro socio o por cuenta de la iglesia." },
                  { texto: "Se les avisa que el comedor cierra pronto, porque ya no hay nadie que cumpla esa parte.", explica: "Se sigue con otro socio o por cuenta de la iglesia, para no dejar a nadie sin servicio." },
                  { texto: "Que la organización siga sola con el comedor, aunque ya no pueda hacerlo.", explica: "La organización ya no puede cumplir su parte; la iglesia busca otro socio o sigue por su cuenta." },
                ],
                apoyo: "Paso 6, seguir con las clases con otro socio o por cuenta de la iglesia, para no dejar a los alumnos sin servicio",
                explica: "Una alianza se termina sin dejar sin servicio a las personas.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo despiden a la organización?",
                opciones: [
                  { texto: "Agradeciendo lo vivido y despidiéndose en paz.", bien: true, explica: "Si hace falta terminar, se termina en paz, cumpliendo lo prometido y agradeciendo lo vivido." },
                  { texto: "Sin decir nada: si se van, ya no merecen ni las gracias.", explica: "Se termina agradeciendo lo vivido: siempre se puede actuar en paz." },
                  { texto: "Con una carta que cuente todo lo que hicieron mal en dos años.", explica: "Se termina en paz y agradeciendo lo vivido; las alianzas necesitan tiempo, verdad y perdón." },
                ],
                apoyo: "Las alianzas se parecen a las amistades: necesitan tiempo, verdad y perdón",
                explica: "A veces las alianzas se terminan, pero siempre se puede actuar en paz, y Dios puede restaurar las relaciones con el tiempo.",
              },
              {
                tipo: "explica",
                apoyo: "Dios puede restaurar las relaciones con el tiempo",
                clave: {
                  id: "pr-obra-social-5-6-a5-2",
                  tipo: "corta",
                  pregunta: "Un voluntario dice que, si la alianza termina, ya nunca podrán volver a servir con esa organización. ¿Qué le respondes con la historia de Pablo y Marcos?",
                  ideas: [
                    { id: "marcos", peso: 50, texto: "Pablo y Bernabé se separaron por un desacuerdo, y años después Pablo pidió a Marcos porque le era útil.", formas: ["marcos", "bernabe", "le era util", "me es util", "anos despues", "se separaron"] },
                    { id: "restaurar", peso: 50, texto: "Siempre se puede actuar en paz, y Dios puede restaurar las relaciones con el tiempo.", formas: ["restaur*", "reconcili*", "con el tiempo", "actuar en paz", "terminar en paz"] },
                  ],
                  modelo: "Le respondo que Pablo y Bernabé se separaron por un desacuerdo, pero años después Pablo pidió a Marcos porque le era útil. Siempre se puede actuar en paz, y Dios puede restaurar las relaciones con el tiempo.",
                },
              },
            ],
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "La relación se había restaurado",
            ref: "2 Timoteo 4:11",
            clave: {
              id: "pr-obra-social-5-6-a6-1",
              tipo: "corta",
              pregunta: "Con Hechos 15:39-40 y 2 Timoteo 4:11, explica qué enseñan Pablo, Bernabé y Marcos sobre los desacuerdos entre buenos socios.",
              ideas: [
                { id: "desacuerdo", peso: 50, texto: "Aun los buenos socios tienen desacuerdos: Pablo y Bernabé se separaron, y la obra siguió por dos caminos.", formas: ["se separaron", "dos caminos", "aun los buenos", "buenos socios tienen desacuerdos", "buenos compañeros", "grandes compañeros", "tienen desacuerdos", "tuvieron un desacuerdo", "hubo (tal|un) desacuerdo", "desacuerdo tan fuerte", "pueden discutir", "pueden tener desacuerdos", "podemos tener desacuerdos"] },
                { id: "restaurar", peso: 50, texto: "Pueden reconciliarse: años después Pablo pidió a Marcos porque le era útil, y la relación se había restaurado.", formas: ["restaur*", "reconcili*", "le era util", "me es util", "util para el ministerio", "pidio a marcos", "anos despues"] },
              ],
              modelo: "Enseñan que aun los buenos socios tienen desacuerdos: Pablo y Bernabé se separaron, y la obra siguió por dos caminos. Pero pueden reconciliarse: años después Pablo pidió a Marcos porque le era útil, y la relación se había restaurado.",
            },
          },
          {
            apoyo: "«Hubo tal desacuerdo entre ellos, que se separaron el uno del otro»",
            ref: "Hechos 15:39-40",
            clave: {
              id: "pr-obra-social-5-6-a6-2",
              tipo: "corta",
              pregunta: "Un hermano dice que, si dos líderes tienen un desacuerdo fuerte, uno de los dos no era de Dios. ¿Qué le respondes con Hechos 15:39-40 y 2 Timoteo 4:11?",
              ideas: [
                { id: "desacuerdo", peso: 40, texto: "Pablo y Bernabé eran grandes compañeros y aun así tuvieron un desacuerdo tan fuerte que se separaron.", formas: ["se separaron", "dos caminos", "aun los buenos", "buenos socios tienen desacuerdos", "buenos compañeros", "grandes compañeros", "tienen desacuerdos", "tuvieron un desacuerdo", "hubo (tal|un) desacuerdo", "desacuerdo tan fuerte", "pueden discutir", "pueden tener desacuerdos", "podemos tener desacuerdos"] },
                { id: "restaurar", peso: 40, texto: "Años después Pablo pidió a Marcos porque le era útil: la relación se restauró.", formas: ["restaur*", "reconcili*", "le era util", "me es util", "util para el ministerio", "pidio a marcos", "anos despues"] },
                { id: "paz", peso: 20, texto: "En cuanto depende de nosotros, buscamos estar en paz con todos.", formas: ["en paz", "paz con todos", "dependa de", "depende de nosotros"] },
              ],
              modelo: "Le respondo que Pablo y Bernabé eran grandes compañeros y aun así tuvieron un desacuerdo tan fuerte que se separaron. Años después Pablo pidió a Marcos porque le era útil: la relación se restauró. Por eso buscamos estar en paz con todos.",
            },
          },
        ],
      },
    ],
  },
};
