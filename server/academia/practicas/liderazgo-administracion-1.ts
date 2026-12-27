/**
 * Las prácticas de la materia `liderazgo-administracion-1` («Administración eclesiástica», especialidad Liderazgo y
 * administración). Hechas solo con lo que dice cada lección (server/academia/contenido/liderazgo-administracion-1.ts),
 * con la guía de docs/academia-practicas.md.
 *
 * Las situaciones son de quien administra una iglesia o un ministerio: el diagnóstico de sus áreas, el archivo, las
 * reuniones y las actas, el templo y los bienes, los riesgos y los seguros, y los procesos y el manual. En los cargos y
 * el gobierno de la iglesia, la buena respuesta es siempre la de la lección: el que administra no reemplaza al pastor ni
 * al consejo, se decide según los estatutos de la iglesia y con el quórum que piden, y el consejo aprueba lo que la
 * lección dice que aprueba; de Hechos 15 se pregunta solo lo que la lección cuenta, sin decir quién decide en cada
 * iglesia. Lo legal (lo que el IRS pide guardar y la opción de Texas sobre el seguro de compensación laboral) se pregunta
 * con las palabras de la lección, que es una guía general: ante una duda, la buena respuesta es consultar a un contador o
 * a la aseguradora. La lección no marca ningún punto «por confirmar». No se repiten las actividades de «Liderazgo
 * cristiano I» (Nivel 3), «Liderazgo II», el «Seminario de liderazgo ministerial», «Administración y gobierno de la
 * iglesia» ni «Teología pastoral» (Nivel 5).
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_LIDERAZGO_ADMINISTRACION_1: PracticasMateria = {
  materia: "liderazgo-administracion-1",
  mision: {
    titulo: "La casa en orden: tu primer año en la administración",
    intro: "El consejo de tu iglesia te pidió ayuda para ordenar la administración, para que el pastor tenga tiempo para la oración y la Palabra. Vas a recorrer todo el camino: hacer el diagnóstico de las seis áreas, ordenar el archivo, preparar las reuniones y escribir sus actas, armar el plan de mantenimiento del templo, hacer el inventario de riesgos de una actividad y escribir los procesos y el manual de la iglesia. Repasa las seis lecciones para tener listo cada paso.",
    cierre: "Ya sabes administrar para que la obra siga en orden: servir para que otros sirvan, guardar bien los registros, reunirse y decidir con orden, cuidar a tiempo el templo, prever los riesgos y escribir los procesos para que otros los puedan continuar. Con sabiduría se edifica la casa, y con prudencia se afirma.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. La administración al servicio del reino
    "liderazgo-administracion-1-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué dijeron los apóstoles cuando faltó la atención de las viudas?", reverso: "Que no era justo dejar la palabra de Dios para servir a las mesas.", apoyo: "Cuando faltó la atención de las viudas, los apóstoles dijeron: «No es justo que nosotros dejemos la palabra de Dios, para servir a las mesas»" },
              { frente: "¿A quiénes buscaron los apóstoles, y en qué siguieron ellos?", reverso: "A siete hombres de buen testimonio; ellos siguieron en la oración y el ministerio de la Palabra.", apoyo: "Los apóstoles no dejaron la Palabra para servir a las mesas: buscaron siete hombres de buen testimonio y siguieron en la oración y el ministerio de la Palabra" },
              { frente: "¿Qué dice la lección de administrar, a partir de 1 Corintios 12:28?", reverso: "Que también es un don para servir.", apoyo: "Administrar también es un don para servir" },
              { frente: "¿Qué parte de la administración enseña Tito 1:5?", reverso: "Ver lo que falta y ordenarlo: corregir lo deficiente.", apoyo: "Una parte de la administración es ver lo que falta y ordenarlo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Cuándo le queda poco tiempo al pastor para la oración y la Palabra?", reverso: "Cuando nadie responde las preguntas prácticas y él termina haciéndolo todo.", apoyo: "Cuando nadie responde, el pastor termina haciéndolo todo y le queda poco tiempo para la oración y la Palabra" },
              { frente: "¿Administrar es mandar?", reverso: "No: es servir para que otros sirvan.", apoyo: "Administrar no es mandar: es servir para que otros sirvan" },
              { frente: "¿Qué hace el que administra con las decisiones del pastor y del consejo?", reverso: "Hace que se cumplan con orden, sin reemplazarlos.", apoyo: "El que administra no reemplaza al pastor ni al consejo: hace que sus decisiones se cumplan con orden" },
              { frente: "En una iglesia que improvisa, ¿de quién depende todo?", reverso: "Del pastor.", apoyo: "Improvisa: todo depende del pastor" },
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
            consigna: "Sobre Hechos 6 y el don de administrar: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Los apóstoles dijeron que no era justo dejar la palabra de Dios para servir a las mesas.", verdad: true, explica: "Así lo dijeron: «No es justo que nosotros dejemos la palabra de Dios, para servir a las mesas».", apoyo: "Los apóstoles no dejaron la Palabra para servir a las mesas", ref: "Hechos 6:2" },
              { texto: "Los apóstoles dejaron sin atender a las viudas para dedicarse solo a la Palabra.", verdad: false, explica: "Buscaron siete hombres de buen testimonio para ese servicio, y ellos siguieron en la oración y el ministerio de la Palabra.", apoyo: "buscaron siete hombres de buen testimonio y siguieron en la oración y el ministerio de la Palabra", ref: "Hechos 6:3-4" },
              { texto: "Según la lección, administrar también es un don para servir.", verdad: true, explica: "Entre los dones que Dios puso en la iglesia, Pablo nombra a «los que ayudan, los que administran».", apoyo: "Administrar también es un don para servir", ref: "1 Corintios 12:28" },
            ],
          },
          {
            consigna: "Sobre el que administra en la iglesia: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Administrar es mandar: el que administra decide en lugar del pastor y del consejo.", verdad: false, explica: "Administrar no es mandar: es servir para que otros sirvan. El que administra no reemplaza al pastor ni al consejo: hace que sus decisiones se cumplan con orden.", apoyo: "El que administra no reemplaza al pastor ni al consejo: hace que sus decisiones se cumplan con orden" },
              { texto: "Una parte de la administración es ver lo que falta y ordenarlo.", verdad: true, explica: "Pablo dejó a Tito en Creta «para que corrigieses lo deficiente».", apoyo: "Una parte de la administración es ver lo que falta y ordenarlo", ref: "Tito 1:5" },
              { texto: "En una iglesia que administra, todo depende del pastor.", verdad: false, explica: "En la iglesia que administra, cada área tiene un responsable; en la que improvisa, todo depende del pastor.", apoyo: "Administra: cada área tiene un responsable. Improvisa: todo depende del pastor" },
              { texto: "Cuando todo depende del pastor, le queda poco tiempo para la oración y la Palabra.", verdad: true, explica: "Cuando nadie responde las preguntas prácticas, el pastor termina haciéndolo todo: la administración existe para que eso no pase.", apoyo: "Cuando nadie responde, el pastor termina haciéndolo todo y le queda poco tiempo para la oración y la Palabra" },
            ],
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿A qué área de la administración pertenece cada tarea? Lleva cada frase a su grupo.",
            grupos: ["Las personas", "Los registros", "El edificio y los bienes"],
            frases: [
              { texto: "Saber qué voluntarios sirven en cada ministerio", grupo: 0 },
              { texto: "Que cada persona sepa a quién rinde cuentas", grupo: 0 },
              { texto: "Atender a los empleados de la iglesia, si los hay", grupo: 0 },
              { texto: "Guardar las actas del consejo", grupo: 1 },
              { texto: "Tener a mano los contratos y los documentos legales", grupo: 1 },
              { texto: "Revisar el techo y el aire acondicionado", grupo: 2 },
              { texto: "Llevar el inventario de los equipos", grupo: 2 },
              { texto: "Cuidar la seguridad del templo", grupo: 2 },
            ],
            apoyo: "Los registros: las actas, la membresía, los contratos y los documentos legales",
            explica: "Las personas son la membresía, los voluntarios y los empleados; los registros, las actas, los contratos y los documentos legales; y el edificio y los bienes, el mantenimiento, el inventario, la seguridad y el uso de los espacios.",
          },
          {
            consigna: "¿Es del área del dinero, del calendario o de la comunicación interna? Lleva cada frase a su grupo.",
            grupos: ["El dinero", "El calendario y las reuniones", "La comunicación interna"],
            frases: [
              { texto: "Preparar el presupuesto del año", grupo: 0 },
              { texto: "Pagar la luz y las demás cuentas", grupo: 0 },
              { texto: "Recibir cada mes un informe de las ofrendas", grupo: 0 },
              { texto: "Fijar las fechas de las actividades del año", grupo: 1 },
              { texto: "Decidir quién prepara cada actividad", grupo: 1 },
              { texto: "Poner día y hora para que se junte el consejo", grupo: 1 },
              { texto: "Que cada líder sepa lo que se decidió", grupo: 2 },
              { texto: "Avisar a cada líder lo que le toca", grupo: 2 },
            ],
            apoyo: "La comunicación interna: que cada líder sepa lo que se decidió y lo que le toca",
            explica: "El dinero abarca el presupuesto, las ofrendas y los pagos; el calendario y las reuniones, qué pasa, cuándo y quién lo prepara; y la comunicación interna, que cada líder sepa lo que se decidió y lo que le toca.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada área de la administración con su pregunta para el diagnóstico.",
            pares: [
              ["Las personas", "¿Cada persona sabe a quién rinde cuentas?"],
              ["Los registros", "¿Encontramos cualquier documento en cinco minutos?"],
              ["El edificio y los bienes", "¿Sabemos qué hay que reparar este año?"],
              ["El dinero", "¿Hay controles y un informe cada mes?"],
            ],
            apoyo: "Las áreas de la administración y su pregunta clave",
            explica: "Cada área tiene su pregunta: las personas, si cada una sabe a quién rinde cuentas; los registros, si encontramos cualquier documento en cinco minutos; el edificio, qué hay que reparar este año; y el dinero, si hay controles y un informe cada mes.",
          },
          {
            consigna: "Une cada área de la administración con la pregunta práctica que le toca responder.",
            pares: [
              ["Los registros", "¿Dónde están las actas?"],
              ["El dinero", "¿Quién paga la luz?"],
              ["El edificio y los bienes", "¿A quién se llama si se rompe el aire acondicionado?"],
              ["El calendario y las reuniones", "¿Todos conocen las fechas con tiempo?"],
              ["La comunicación interna", "¿Cada líder sabe lo que se decidió?"],
            ],
            apoyo: "En una iglesia que crece aparecen preguntas prácticas: quién abre el templo, dónde están las actas, quién paga la luz, a quién se llama si se rompe el aire acondicionado",
            explica: "Cada pregunta práctica toca un área: dónde están las actas, a los registros; quién paga la luz, al dinero; a quién se llama si se rompe el aire, al edificio; si todos conocen las fechas, al calendario; y si cada líder sabe lo que se decidió, a la comunicación interna.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena los pasos del diagnóstico administrativo de una iglesia, del primero al último.",
            pasos: [
              "Reunirse con el pastor y el consejo, orar y escuchar qué les preocupa",
              "Hacer una lista de las seis áreas de la administración",
              "En cada área, escribir qué funciona, qué falta y quién es el responsable",
              "Elegir solo tres prioridades para los próximos tres meses",
              "Nombrar un responsable y una fecha para cada prioridad",
              "Revisar el avance a los tres meses y elegir las siguientes prioridades",
            ],
            apoyo: "Se empieza con un diagnóstico: qué funciona, qué falta y quién es el responsable, con pocas prioridades y fechas",
            explica: "Primero se ora y se escucha al pastor y al consejo; después se hace la lista de las seis áreas y en cada una se anota qué funciona, qué falta y quién es el responsable; luego se eligen tres prioridades, cada una con su responsable y su fecha, y a los tres meses se revisa el avance.",
          },
          {
            consigna: "Una hermana con el don de administrar ayuda a ordenar una iglesia de 120 miembros. Ordena lo que hace, del primer paso al último.",
            pasos: [
              "Ora con el pastor y el consejo, y escucha qué les preocupa",
              "Anota las seis áreas: personas, registros, edificio, dinero, calendario y comunicación",
              "Escribe en cada área qué funciona, qué falta y quién responde hoy",
              "Escoge tres prioridades, como ordenar las actas y hacer un calendario",
              "Con el consejo, nombra un responsable y una fecha para cada prioridad",
              "A los tres meses, revisa el avance y elige las siguientes prioridades",
            ],
            apoyo: "Paso 4, elegir solo tres prioridades para los próximos tres meses, como ordenar las actas y hacer un calendario",
            explica: "Primero ora y escucha al pastor y al consejo; después anota las seis áreas y escribe en cada una qué funciona, qué falta y quién es el responsable; luego escoge tres prioridades y, con la aprobación del consejo, les pone responsable y fecha; a los tres meses revisa el avance.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 3, en cada área, escribir qué funciona, qué falta y quién es el responsable hoy",
            situacion: "El consejo te pide ayudar a ordenar tu iglesia. El pastor abre el templo, paga las cuentas, hace los anuncios y guarda las llaves, y casi no le queda tiempo para la oración y la Palabra.",
            escenas: [
              {
                id: "e1",
                narra: "Es tu primera semana, y todos esperan que empieces a cambiar cosas.",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Te reúnes con el pastor y el consejo, oran y escuchas qué les preocupa.", valor: 2, explica: "El diagnóstico empieza así: reunirse con el pastor y el consejo, orar y escuchar qué les preocupa.", siguiente: "e2" },
                  { texto: "Reorganizas tú solo los ministerios, para que se vean resultados pronto.", valor: 0, explica: "Administrar no es mandar: el que administra no reemplaza al pastor ni al consejo, sino que hace que sus decisiones se cumplan con orden.", siguiente: "e1b" },
                  { texto: "Le pides al pastor la lista de todo lo que hace, sin hablar con el consejo.", valor: 1, explica: "Escuchar al pastor ayuda, pero el primer paso es reunirse con el pastor y el consejo, orar y escuchar qué les preocupa.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Dos líderes se quejan de que cambiaste su ministerio sin hablar con nadie.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Pides perdón y empiezas por orar y escuchar al pastor y al consejo.", valor: 2, explica: "Administrar no es mandar: es servir para que otros sirvan. El diagnóstico empieza escuchando al pastor y al consejo.", siguiente: "e2" },
                  { texto: "Sigues igual: alguien tiene que mandar para que la iglesia tenga orden.", valor: 0, explica: "Administrar no es mandar: es servir para que otros sirvan.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya tienes la lista de las seis áreas: las personas, los registros, el edificio, el dinero, el calendario y la comunicación.",
                pregunta: "¿Qué escribes en cada área?",
                opciones: [
                  { texto: "Qué funciona, qué falta y quién es el responsable hoy.", valor: 2, explica: "Así se hace el diagnóstico: en cada área se escribe qué funciona, qué falta y quién es el responsable hoy." },
                  { texto: "Solo lo que falta, para ir directo a los problemas.", valor: 1, explica: "Lo que falta es parte del diagnóstico, pero también se anota qué funciona y quién es el responsable hoy." },
                  { texto: "Los nombres de los que tienen la culpa de cada problema.", valor: 0, explica: "El diagnóstico anota qué funciona, qué falta y quién es el responsable hoy; no busca culpables." },
                ],
              },
              {
                id: "e3",
                narra: "Encontraste catorce cosas que faltan en las seis áreas.",
                pregunta: "¿Qué le propones al consejo?",
                opciones: [
                  { texto: "Tres prioridades para tres meses, cada una con su responsable y su fecha.", valor: 2, explica: "Se eligen solo tres prioridades para los próximos tres meses, y cada una lleva un responsable y una fecha, con la aprobación del consejo." },
                  { texto: "Arreglar las catorce cosas este mismo mes, todas a la vez, para terminar.", valor: 0, explica: "Se eligen solo tres prioridades para los próximos tres meses; a los tres meses se revisa y se eligen las siguientes." },
                  { texto: "Escoger tres prioridades, sin decir quién las hará ni para cuándo se harán.", valor: 1, explica: "Elegir tres está bien, pero cada prioridad necesita un responsable y una fecha, con la aprobación del consejo." },
                ],
              },
            ],
          },
          {
            apoyo: "Administrar no es mandar: es servir para que otros sirvan",
            situacion: "Tu iglesia creció, y aparecen preguntas que nadie responde: quién abre el templo, dónde están las actas, a quién se llama si se rompe el aire. El consejo te pide un diagnóstico.",
            escenas: [
              {
                id: "e1",
                narra: "Un diácono te dice: Lo que falta aquí es alguien que mande.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que administrar no es mandar, sino servir para que otros sirvan.", valor: 2, explica: "Administrar no es mandar: es servir para que otros sirvan, y hacer que las decisiones del pastor y del consejo se cumplan con orden.", siguiente: "e2" },
                  { texto: "Que tiene razón, y que desde hoy tú decides cómo se hace cada cosa.", valor: 0, explica: "El que administra no reemplaza al pastor ni al consejo: hace que sus decisiones se cumplan con orden.", siguiente: "e1b" },
                  { texto: "Que el pastor debería seguir encargándose de todo, como hasta ahora.", valor: 0, explica: "Cuando todo depende del pastor, le queda poco tiempo para la oración y la Palabra.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al mes, el consejo nota que tomas decisiones que le tocan a él.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Reconoces que no lo reemplazas y le presentas tus propuestas.", valor: 2, explica: "El que administra no reemplaza al pastor ni al consejo: hace que sus decisiones se cumplan con orden.", siguiente: "e2" },
                  { texto: "Le explicas al consejo que así se avanza más rápido que con reuniones.", valor: 0, explica: "Administrar no es mandar: el que administra hace que las decisiones del pastor y del consejo se cumplan con orden.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Recorres las seis áreas con tu lista de preguntas.",
                pregunta: "¿Qué pregunta te haces en el área de los registros?",
                opciones: [
                  { texto: "¿Encontramos cualquier documento en cinco minutos?", valor: 2, explica: "Es la pregunta del diagnóstico para los registros: las actas, la membresía, los contratos y los documentos legales." },
                  { texto: "¿Sabemos qué hay que reparar en el templo este año?", valor: 0, explica: "Esa es la pregunta del edificio y los bienes; la de los registros es si encontramos cualquier documento en cinco minutos." },
                  { texto: "¿Están todas las actas guardadas en algún lugar de la iglesia?", valor: 1, explica: "Es un comienzo, pero la pregunta del diagnóstico es si encontramos cualquier documento en cinco minutos." },
                ],
              },
              {
                id: "e3",
                narra: "Terminaste el diagnóstico, y presentas al consejo tres prioridades.",
                pregunta: "¿Qué pides para cada prioridad?",
                opciones: [
                  { texto: "Un responsable y una fecha, con la aprobación del consejo.", valor: 2, explica: "Así termina el diagnóstico: un responsable y una fecha para cada prioridad, con la aprobación del consejo." },
                  { texto: "Que cada hermano ayude como pueda y cuando pueda, sin presión.", valor: 0, explica: "Cada prioridad necesita un responsable y una fecha; si no, los problemas se descubren cuando ya hacen daño." },
                  { texto: "Un responsable, y que la fecha la decida él más adelante, sin apuro.", valor: 1, explica: "El responsable está bien, pero cada prioridad necesita también su fecha." },
                ],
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
            apoyo: "Los apóstoles no dejaron la Palabra para servir a las mesas: buscaron siete hombres de buen testimonio y siguieron en la oración y el ministerio de la Palabra",
            ref: "Hechos 6:2-4",
            clave: {
              id: "pr-liderazgo-administracion-1-1-a7-1",
              tipo: "corta",
              pregunta: "Según Hechos 6:2-4, ¿por qué la administración sirve al ministerio de la Palabra?",
              ideas: [
                { id: "mesas", peso: 40, texto: "Los apóstoles no dejaron la palabra de Dios para servir a las mesas.", formas: ["no (dejaron|dejar|dejan|dejaban|dejarian) la palabra", "no (era|es) justo", "servir a las mesas", "las mesas", "atencion de las viudas", "atender a las viudas", "a las viudas"] },
                { id: "siete", peso: 30, texto: "Buscaron siete hombres de buen testimonio para ese servicio.", formas: ["siete (hombres|varones|personas|servidores)", "a siete", "los siete", "buen testimonio", "llenos del espiritu", "busc* (hombres|varones|personas|servidores|ayudantes)", "otros (sirvieran|atendieran|sirven|atienden)", "deleg*"] },
                { id: "palabra", peso: 30, texto: "Así ellos siguieron en la oración y el ministerio de la Palabra.", formas: ["en la oracion", "oracion y (el|la|en) (ministerio|palabra)", "ministerio de la palabra", "persist*", "siguieron (en|con) la (oracion|palabra)", "tiempo para la (oracion|palabra)", "dedicar* a la (oracion|palabra)"] },
              ],
              errores: [
                { id: "dejaron", texto: "Los apóstoles no dejaron la palabra de Dios para servir a las mesas.", formas: ["dejaron la palabra", "dejaron de predicar", "dejaron la oracion", "abandonaron la palabra"], anula: "mesas" },
                { id: "dejaron-oracion", texto: "Los apóstoles buscaron a siete, y ellos siguieron en la oración y el ministerio de la Palabra.", formas: ["dejaron la palabra", "dejaron de predicar", "dejaron la oracion", "abandonaron la palabra"], anula: "palabra" },
              ],
              modelo: "Los apóstoles no dejaron la palabra de Dios para servir a las mesas. Buscaron siete hombres de buen testimonio, llenos del Espíritu Santo, y así ellos persistieron en la oración y en el ministerio de la Palabra.",
            },
          },
          {
            apoyo: "Administrar no es mandar: es servir para que otros sirvan",
            ref: "1 Corintios 12:28",
            clave: {
              id: "pr-liderazgo-administracion-1-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que administrar la iglesia no es algo espiritual. ¿Qué le respondes con Hechos 6 y 1 Corintios 12:28?",
              ideas: [
                { id: "palabra", peso: 50, texto: "En Hechos 6, los apóstoles buscaron a siete para servir a las mesas, y ellos siguieron en la oración y el ministerio de la Palabra.", formas: ["siete (hombres|varones|personas|servidores)", "a siete", "los siete", "servir a las mesas", "las mesas", "en la oracion", "ministerio de la palabra", "persist*", "las viudas", "no (dejaron|dejar) la palabra"] },
                { id: "don", peso: 50, texto: "Pablo nombra a los que administran entre los dones: administrar también es un don para servir.", formas: ["es un don", "un don", "los dones", "los que administran", "don de administr*", "don para servir", "servir para que otros sirvan"] },
              ],
              modelo: "Le respondo que en Hechos 6 los apóstoles buscaron a siete para servir a las mesas, y ellos siguieron en la oración y el ministerio de la Palabra. Y Pablo nombra a los que administran entre los dones: administrar también es un don para servir.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. Los registros y el archivo
    "liderazgo-administracion-1-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué les pasó a los sacerdotes que no hallaron su registro de genealogías?", reverso: "Fueron excluidos del sacerdocio.", apoyo: "Al volver del exilio, algunos sacerdotes «buscaron su registro de genealogías, y no fue hallado; y fueron excluidos del sacerdocio»" },
              { frente: "¿Dónde mandó Dios guardar la carta de venta del campo de Jeremías?", reverso: "En una vasija de barro, para que se conservara muchos días.", apoyo: "Dios mandó guardar la carta de venta del campo de Jeremías" },
              { frente: "¿Cómo se entregó el tesoro en el templo, según Esdras 8?", reverso: "Por cuenta y por peso, y se apuntó todo.", apoyo: "el tesoro se entregó por cuenta y por peso, apuntándolo todo" },
              { frente: "¿A quién protege un buen archivo?", reverso: "A la iglesia y a su gente.", apoyo: "Un buen archivo protege a la iglesia y a su gente" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué enseña lo que les pasó a los sacerdotes de Esdras 2:62?", reverso: "Que un registro perdido tuvo consecuencias.", apoyo: "Un registro perdido tuvo consecuencias" },
              { frente: "¿Qué enseña la carta de venta guardada en una vasija de barro?", reverso: "Que lo importante se guarda en un lugar seguro.", apoyo: "Lo importante se guarda en un lugar seguro" },
              { frente: "¿Qué pueden pedirle un día a la iglesia?", reverso: "Una constancia de bautismo, el acta donde se nombró al tesorero o el inventario.", apoyo: "Un día alguien pide una constancia de bautismo, el banco pide el acta donde se nombró al tesorero o la aseguradora pide el inventario" },
              { frente: "¿Qué dice la lección de lo que se guarda bien?", reverso: "Que sirve muchos días.", apoyo: "Lo que se guarda bien, sirve muchos días" },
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
            consigna: "Al volver del exilio, algunos sacerdotes buscaron su registro. ¿Qué pasó con el registro, y qué les costó? Toca las palabras que lo dicen.",
            texto: "buscaron su registro de genealogías, y [[no fue hallado]]; y [[fueron excluidos del sacerdocio]]",
            apoyo: "Un registro perdido tuvo consecuencias",
            ref: "Esdras 2:62",
            explica: "El registro no fue hallado, y fueron excluidos del sacerdocio: un registro perdido tuvo consecuencias. Por eso la iglesia guarda bien sus registros.",
          },
          {
            consigna: "¿Dónde mandó Dios poner la carta de venta del campo de Jeremías, y para qué? Toca las palabras que lo dicen.",
            texto: "ponlas [[en una vasija de barro]], para que [[se conserven muchos días]]",
            apoyo: "Lo importante se guarda en un lugar seguro",
            ref: "Jeremías 32:14",
            explica: "Dios mandó guardar la carta de venta en una vasija de barro, para que se conservara muchos días: lo importante se guarda en un lugar seguro.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Qué tipo de registro es cada documento: legal, de membresía o de bienes? Lleva cada frase a su grupo.",
            grupos: ["Registros legales", "Registros de membresía", "Registros de bienes"],
            frases: [
              { texto: "Los estatutos de la iglesia y sus cambios", grupo: 0 },
              { texto: "Las actas del consejo y de las asambleas", grupo: 0 },
              { texto: "El número de identificación del empleador", grupo: 0 },
              { texto: "Las altas y las bajas de los miembros", grupo: 1 },
              { texto: "Los bautismos y las presentaciones de niños", grupo: 1 },
              { texto: "Las escrituras de la propiedad del templo", grupo: 2 },
              { texto: "Las pólizas de seguro y las garantías", grupo: 2 },
              { texto: "El inventario de los equipos", grupo: 2 },
            ],
            apoyo: "La iglesia guarda sus registros legales, de membresía, de bienes, de dinero, de personal y de protección",
            explica: "Los legales son el certificado de formación, los estatutos y sus cambios, las actas y el número de identificación del empleador; los de membresía, las altas y las bajas, los bautismos, las presentaciones de niños y las bodas; y los de bienes, las escrituras, los contratos, las pólizas, el inventario y las garantías.",
          },
          {
            consigna: "¿Qué tipo de registro es cada documento: de dinero, de personal o de protección? Lleva cada frase a su grupo.",
            grupos: ["Registros de dinero", "Registros de personal", "Registros de protección"],
            frases: [
              { texto: "Los recibos de las donaciones", grupo: 0 },
              { texto: "Los estados de cuenta y los comprobantes", grupo: 0 },
              { texto: "Los presupuestos y los informes", grupo: 0 },
              { texto: "Los registros de la nómina y sus impuestos", grupo: 1 },
              { texto: "Los contratos de los empleados", grupo: 1 },
              { texto: "Los permisos firmados por los padres", grupo: 2 },
              { texto: "Los registros de los voluntarios que sirven con niños", grupo: 2 },
            ],
            apoyo: "La protección: los permisos de los padres y los registros de los voluntarios que sirven con niños",
            explica: "Los de dinero son los presupuestos, los informes, los comprobantes, los estados de cuenta y los recibos de las donaciones; los de personal, los contratos y los registros de la nómina y sus impuestos; y los de protección, los permisos de los padres y los registros de los voluntarios que sirven con niños.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa cuánto tiempo se guardan los registros de la iglesia.",
            texto: "Si la iglesia tiene empleados, los registros de los impuestos de la nómina se guardan al menos [[cuatro]] años. Los estatutos, las actas y las escrituras conviene guardarlos [[siempre]]. Ante una duda, se consulta a un [[contador]].",
            distractores: ["tres", "poco", "diácono"],
            errores: {
              tres: "Tres años es lo que el IRS sugiere en general para los demás registros que respaldan los impuestos; los de la nómina se guardan al menos 4 años.",
              poco: "Los estatutos, las actas y las escrituras conviene guardarlos siempre.",
              "diácono": "Lo legal es una guía general: ante una duda, se consulta a un contador.",
            },
            apoyo: "Los de la nómina se guardan al menos 4 años, y los estatutos, las actas y las escrituras, siempre",
            explica: "Si hay empleados, el IRS pide guardar los registros de los impuestos de la nómina al menos 4 años; los estatutos, las actas y las escrituras conviene guardarlos siempre; y ante una duda se consulta a un contador, porque lo legal es una guía general.",
          },
          {
            consigna: "Completa cómo es un archivo ordenado.",
            texto: "Un archivo ordenado guarda los documentos en un gabinete con [[llave]], tiene una copia [[digital]] con respaldo y lleva un [[índice]] de lo que guarda.",
            distractores: ["polvo", "única", "desorden"],
            errores: {
              polvo: "El archivo se guarda en un gabinete con llave en la iglesia, no en cajas sin nombre en un cuarto.",
              "única": "Un archivo ordenado tiene una copia digital con respaldo: si el único papel se moja en una gotera, se pierde.",
              desorden: "Un archivo ordenado lleva un índice y una tabla de cuánto tiempo se guarda cada cosa.",
            },
            apoyo: "Un archivo ordenado tiene su lugar con llave, una copia digital, un índice y personas responsables",
            explica: "Un archivo ordenado tiene su lugar con llave en la iglesia, una copia digital con respaldo, un índice y personas responsables: así se encuentra lo que se busca y no se pierde en una gotera.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "La iglesia guarda sus papeles en tres cajas, en la casa de un diácono y en la oficina, sin ningún orden",
            titulo: "Las tres cajas de papeles",
            relato: [
              "Eres el secretario de tu iglesia. Los papeles están en tres cajas, unas en la casa de un diácono y otras en la oficina, sin ningún orden.",
              "Esta semana el banco pidió el acta donde se nombró al tesorero, y nadie sabe en qué caja está.",
              "El consejo te pide ordenar el archivo de la iglesia.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué haces primero?",
                opciones: [
                  { texto: "Reúno todo en un solo lugar, con la ayuda de dos personas de confianza.", bien: true, explica: "Es el primer paso: reunir todos los documentos en un solo lugar, con la ayuda de dos personas de confianza." },
                  { texto: "Busco solo el acta que pide el banco, y dejo las demás cajas como están.", explica: "Así el problema volverá: para ordenar el archivo, primero se reúnen todos los documentos en un solo lugar." },
                  { texto: "Le pido al diácono que siga guardando en su casa las cajas que ya tiene.", explica: "Si los papeles están en la casa de un hermano que se mudó, la iglesia pasa vergüenza: se reúnen en un solo lugar." },
                ],
                apoyo: "Paso 1, reunir todos los documentos en un solo lugar, con la ayuda de dos personas de confianza",
                explica: "Primero se reúne todo en un solo lugar, con dos personas de confianza; después se separa por tipo.",
              },
              {
                tipo: "situacion",
                pregunta: "Ya está todo en un solo lugar. ¿Cómo separas los documentos?",
                opciones: [
                  { texto: "Por tipo: legales, membresía, bienes, dinero, personal y protección.", bien: true, explica: "Así se separan: legales, membresía, bienes, dinero, personal y protección." },
                  { texto: "Por año, todos juntos en una misma caja grande, sin importar de qué son.", explica: "Se separan por tipo: legales, membresía, bienes, dinero, personal y protección." },
                  { texto: "Por el tamaño de las hojas, para que quepan mejor dentro del gabinete.", explica: "Lo que ordena el archivo es separar por tipo: legales, membresía, bienes, dinero, personal y protección." },
                ],
                apoyo: "Paso 2, separarlos por tipo: legales, membresía, bienes, dinero, personal y protección",
                explica: "Cuando se separa por tipo, cada documento tiene su carpeta y su lugar.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Dónde y cómo guardas los documentos?",
                opciones: [
                  { texto: "En un gabinete con llave en la iglesia, y escaneo lo importante.", bien: true, explica: "Se guardan en un gabinete con llave en la iglesia, y los importantes se escanean en una cuenta de la iglesia con respaldo." },
                  { texto: "En mi casa, para tenerlos siempre a mano cuando alguien los pida.", explica: "Se guardan en la iglesia, en un gabinete con llave, no en la casa de un hermano." },
                  { texto: "Los escaneo en mi cuenta personal y tiro los papeles a la basura.", explica: "Se escanean en una cuenta de la iglesia con respaldo, no en cuentas personales, y los papeles se guardan en un gabinete con llave." },
                ],
                apoyo: "Paso 3, guardarlos en un gabinete con llave en la iglesia, y escanear los importantes en una cuenta de la iglesia con respaldo",
                explica: "Un archivo ordenado tiene su lugar con llave y una copia digital con respaldo, en una cuenta de la iglesia.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, hacer un índice y una tabla de cuánto tiempo se guarda cada cosa",
                clave: {
                  id: "pr-liderazgo-administracion-1-2-a5-1",
                  tipo: "corta",
                  pregunta: "¿Qué harás para que el archivo siga en orden en los años que vienen?",
                  ideas: [
                    { id: "acceso", peso: 30, texto: "Decidir quién tiene acceso a cada tipo de documento, como el secretario a las actas y el tesorero a las finanzas.", formas: ["acceso", "quien (puede|pueda|podra) (ver|abrir|usar|tocar)", "el secretario", "el tesorero", "permiso* para (ver|abrir)"] },
                    { id: "indice", peso: 35, texto: "Hacer un índice y una tabla de cuánto tiempo se guarda cada cosa.", formas: ["indice", "tabla", "cuanto tiempo se guarda", "cuanto tiempo (guardar|dura)"] },
                    { id: "revisar", peso: 35, texto: "Revisarlo cada año y destruir con cuidado lo vencido.", formas: ["cada ano", "una vez al ano", "anualmente", "destru*", "tritur*", "lo vencido", "vencid*"] },
                  ],
                  modelo: "Decidiré quién tiene acceso a cada tipo de documento, como el secretario a las actas y el tesorero a las finanzas. Haré un índice y una tabla de cuánto tiempo se guarda cada cosa, y revisaré el archivo cada año para destruir con cuidado lo vencido.",
                },
              },
            ],
          },
          {
            apoyo: "Ordenado: hay una copia digital con respaldo. Perdido: el único papel se mojó en una gotera",
            titulo: "La constancia de bautismo",
            relato: [
              "Eres el encargado del archivo de tu iglesia. Una hermana pide una constancia de su bautismo, y el registro no aparece.",
              "Descubres que el único libro de bautismos se mojó en una gotera, y que la gaveta de las actas no tiene llave.",
              "El pastor te pide ordenar el archivo para que esto no vuelva a pasar.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué te enseña lo que pasó con el libro de bautismos?",
                opciones: [
                  { texto: "Que hace falta una copia digital con respaldo.", bien: true, explica: "En un archivo ordenado hay una copia digital con respaldo; en uno perdido, el único papel se mojó en una gotera." },
                  { texto: "Que los bautismos no hace falta anotarlos en ningún lado.", explica: "La membresía guarda las altas y las bajas, los bautismos, las presentaciones de niños y las bodas." },
                  { texto: "Que basta con poner el libro más arriba, en la misma oficina.", explica: "Guardarlo mejor ayuda, pero un archivo ordenado tiene además una copia digital con respaldo." },
                ],
                apoyo: "Ordenado: hay una copia digital con respaldo. Perdido: el único papel se mojó en una gotera",
                explica: "Lo que se guarda bien sirve muchos días: con una copia digital con respaldo, el registro no se pierde en una gotera.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué haces con la gaveta de las actas, que cualquiera abre?",
                opciones: [
                  { texto: "La cierro con llave y decido quién tiene acceso a cada tipo.", bien: true, explica: "En un archivo ordenado se sabe quién puede verlo: por ejemplo, el secretario a las actas y el tesorero a las finanzas." },
                  { texto: "La dejo abierta, porque en la iglesia todos son de confianza.", explica: "En un archivo perdido, cualquiera abre la gaveta de las actas; en uno ordenado, se sabe quién puede verlo." },
                  { texto: "Me llevo las actas a mi casa, para que nadie más las pueda tocar.", explica: "Los documentos se guardan en un gabinete con llave en la iglesia, no en la casa de un hermano." },
                ],
                apoyo: "Ordenado: se sabe quién puede verlo. Perdido: cualquiera abre la gaveta de las actas",
                explica: "Se decide quién tiene acceso a cada tipo de documento, y el archivo se guarda con llave en la iglesia.",
              },
              {
                tipo: "situacion",
                pregunta: "Entre los papeles hay notas de consejería y los teléfonos de los miembros. ¿Cómo los cuidas?",
                opciones: [
                  { texto: "No los dejo a la vista ni los guardo en cuentas personales.", bien: true, explica: "Los registros con datos privados no se dejan a la vista ni se guardan en cuentas personales." },
                  { texto: "Los escaneo en mi cuenta personal, que es más fácil de usar.", explica: "Los registros con datos privados no se guardan en cuentas personales." },
                  { texto: "Pego la lista de teléfonos en el tablero, para que todos la vean.", explica: "Los registros con datos privados, como los teléfonos de los miembros, no se dejan a la vista." },
                ],
                apoyo: "Los registros con datos privados, como los de la consejería o los teléfonos de los miembros, no se dejan a la vista ni se guardan en cuentas personales",
                explica: "Los datos privados, como los de la consejería o los teléfonos de los miembros, no se dejan a la vista ni van a cuentas personales.",
              },
              {
                tipo: "explica",
                apoyo: "Un archivo ordenado tiene su lugar con llave, una copia digital, un índice y personas responsables",
                clave: {
                  id: "pr-liderazgo-administracion-1-2-a5-2",
                  tipo: "corta",
                  pregunta: "Escribe en dos o tres frases cómo quedará ordenado el archivo de tu iglesia.",
                  ideas: [
                    { id: "llave", peso: 35, texto: "Un lugar con llave en la iglesia.", formas: ["con llave", "bajo llave", "una llave", "gabinete", "cerrad*"] },
                    { id: "copia", peso: 35, texto: "Una copia digital con respaldo, en una cuenta de la iglesia.", formas: ["copia digital", "digital", "escane*", "respaldo"] },
                    { id: "indice", peso: 30, texto: "Un índice y personas responsables.", formas: ["indice", "responsable*", "acceso", "tabla"] },
                  ],
                  modelo: "El archivo quedará en un gabinete con llave en la iglesia, con una copia digital con respaldo en una cuenta de la iglesia, un índice y personas responsables de cada tipo de documento.",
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
            apoyo: "Un registro perdido tuvo consecuencias",
            ref: "Esdras 2:62",
            clave: {
              id: "pr-liderazgo-administracion-1-2-a6-1",
              tipo: "corta",
              pregunta: "¿Por qué la iglesia guarda bien sus registros? Usa Esdras 2:62 y Jeremías 32:14.",
              ideas: [
                { id: "perdido", peso: 50, texto: "En Esdras 2:62, los sacerdotes que no hallaron su registro fueron excluidos del sacerdocio: un registro perdido tuvo consecuencias.", formas: ["excluid*", "fuera del sacerdocio", "sacaron del sacerdocio", "no (fue|fueron) hallad*", "no (hallaron|encontraron) su registro", "registro perdido", "perd* (el|su|un|sus) registro*", "consecuencia*"] },
                { id: "seguro", peso: 50, texto: "Dios mandó guardar la carta de venta en una vasija de barro: lo importante se guarda en un lugar seguro, para que se conserve muchos días.", formas: ["vasija", "lugar seguro", "muchos dias", "se conserv*", "carta de venta"] },
              ],
              modelo: "Porque un registro perdido tiene consecuencias: en Esdras 2:62, los sacerdotes que no hallaron su registro fueron excluidos del sacerdocio. Y Dios mandó guardar la carta de venta en una vasija de barro: lo importante se guarda en un lugar seguro, para que se conserve muchos días.",
            },
          },
          {
            apoyo: "Lo que se guarda bien, sirve muchos días",
            ref: "Jeremías 32:14",
            clave: {
              id: "pr-liderazgo-administracion-1-2-a6-2",
              tipo: "corta",
              pregunta: "Un hermano dice que guardar papeles en la iglesia es perder el tiempo. ¿Qué le respondes?",
              ideas: [
                { id: "biblia", peso: 50, texto: "Un registro perdido tuvo consecuencias: los sacerdotes que no hallaron el suyo fueron excluidos del sacerdocio; y lo importante se guarda en un lugar seguro.", formas: ["excluid*", "registro perdido", "consecuencia*", "sacerdo*", "vasija", "lugar seguro", "muchos dias", "carta de venta"] },
                { id: "protege", peso: 50, texto: "Un buen archivo protege a la iglesia y a su gente: un día piden una constancia de bautismo, un acta o el inventario.", formas: ["proteg*", "constancia", "verguenza", "lo que le corresponde", "el banco", "aseguradora", "el inventario", "un acta"] },
              ],
              modelo: "Le respondo que un registro perdido tiene consecuencias: los sacerdotes que no hallaron el suyo fueron excluidos del sacerdocio. Un buen archivo protege a la iglesia y a su gente, porque un día alguien pide una constancia de bautismo o el banco pide un acta.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. Las reuniones y las actas
    "liderazgo-administracion-1-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "En Hechos 15, ¿qué hicieron en Jerusalén antes de decidir?", reverso: "Escucharon a todos.", apoyo: "Escucharon a todos antes de decidir" },
              { frente: "¿Qué decidieron en Jerusalén, y cómo fue esa decisión?", reverso: "Elegir a algunos varones y enviarlos a Antioquía: una decisión clara.", apoyo: "La decisión fue clara" },
              { frente: "¿En qué pusieron por escrito la decisión?", reverso: "En una carta, y lo que se decidió llegó a todos.", apoyo: "Y la pusieron por escrito en una carta" },
              { frente: "¿Qué logra una buena reunión?", reverso: "Ahorra tiempo, une al equipo y deja todo claro.", apoyo: "Una buena reunión ahorra tiempo, une al equipo y deja todo claro" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué dice la carta de Hechos 15:28 sobre la decisión?", reverso: "Que había parecido bien al Espíritu Santo y a ellos.", apoyo: "Y la pusieron por escrito en una carta: «ha parecido bien al Espíritu Santo, y a nosotros»" },
              { frente: "¿Dónde queda escrito lo que se decide en una reunión?", reverso: "En el acta.", apoyo: "Y lo que se decide queda escrito en el acta" },
              { frente: "¿Cómo terminan muchas reuniones de iglesia?", reverso: "Sin saber qué se decidió, después de empezar tarde y dar vueltas.", apoyo: "Muchas reuniones de iglesia empiezan tarde, se alargan, dan vueltas sobre lo mismo y terminan sin saber qué se decidió" },
              { frente: "¿Qué dice la lección de lo que se decide en orden?", reverso: "Que se cumple.", apoyo: "Lo que se decide en orden, se cumple" },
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
            consigna: "Une cada versículo de Hechos 15 con lo que enseña sobre las reuniones de la iglesia.",
            pares: [
              ["Hechos 15:6", "Se reunieron para conocer del asunto y escucharon a todos"],
              ["Hechos 15:22", "La decisión fue clara, con toda la iglesia"],
              ["Hechos 15:28", "La carta dijo que pareció bien al Espíritu Santo y a ellos"],
              ["El acta de hoy", "Guarda por escrito lo que se decidió"],
            ],
            apoyo: "En Jerusalén se reunieron los apóstoles y los ancianos para conocer el asunto, decidieron con toda la iglesia y lo pusieron por escrito",
            ref: "Hechos 15:6-28",
            explica: "En Hechos 15:6 se reunieron para conocer del asunto y escucharon a todos; en 15:22 la decisión fue clara, con toda la iglesia; y en 15:28 la pusieron por escrito en una carta: «ha parecido bien al Espíritu Santo, y a nosotros». Hoy, lo que se decide queda escrito en el acta.",
          },
          {
            consigna: "Une cada momento de Hechos 15 con lo que hizo la iglesia de Jerusalén.",
            pares: [
              ["Ante una pregunta difícil", "Se reunieron los apóstoles y los ancianos"],
              ["Antes de decidir", "Escucharon a todos"],
              ["Al decidir", "Les pareció bien enviar varones a Antioquía"],
              ["Después de decidir", "La pusieron por escrito en una carta"],
            ],
            apoyo: "Ante una pregunta difícil, «se reunieron los apóstoles y los ancianos para conocer de este asunto»",
            ref: "Hechos 15:6-28",
            explica: "Ante una pregunta difícil se reunieron para conocer del asunto; escucharon a todos antes de decidir; la decisión fue clara, y la pusieron por escrito en una carta para que llegara a todos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "linea",
        versiones: [
          {
            consigna: "Ordena lo que se hace en una reunión del consejo, desde antes de empezar hasta después de terminar.",
            eventos: [
              { texto: "Definir el propósito, enviar la agenda y confirmar que habrá quórum", fecha: "Antes" },
              { texto: "Orar, empezar a la hora y repasar las tareas de la reunión anterior", fecha: "Al empezar" },
              { texto: "Escuchar a todos y cerrar cada tema con qué, quién y para cuándo", fecha: "Durante" },
              { texto: "Leer en voz alta las decisiones y terminar a tiempo con oración", fecha: "Al terminar" },
              { texto: "Enviar el borrador del acta en la semana", fecha: "Después" },
            ],
            apoyo: "De la reunión al acta",
            explica: "Antes se define el propósito, se envía la agenda y se confirma el quórum; al empezar se ora y se repasan las tareas; durante se escucha a todos y se cierra cada tema; al terminar se leen las decisiones; y después se envía el borrador del acta.",
          },
          {
            consigna: "Preparas la reunión del consejo que decidirá la fecha del aniversario. Ordena lo que pasa, del primer momento al último.",
            eventos: [
              { texto: "Envías la agenda con los temas y los documentos que hay que leer", fecha: "Antes" },
              { texto: "Empiezan con oración, a la hora", fecha: "Al empezar" },
              { texto: "Escuchan a todos y cierran el tema con una decisión clara", fecha: "Durante" },
              { texto: "Leen en voz alta las tareas y terminan a tiempo", fecha: "Al terminar" },
              { texto: "El acta se aprueba en la próxima reunión, se firma y se archiva", fecha: "Después" },
            ],
            apoyo: "Una agenda enviada antes, con los temas y los documentos que hay que leer",
            explica: "Antes se envía la agenda con los temas y los documentos; al empezar se ora, a la hora; durante se escucha a todos y cada tema se cierra con una decisión clara; al terminar se leen las tareas y se termina a tiempo; y después el acta se aprueba en la próxima reunión, se firma y se archiva.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un hermano del consejo te dice: Hoy no tenemos el quórum que piden los estatutos, pero igual votemos la compra del equipo de sonido.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que sin el quórum que piden los estatutos, la decisión no valdría.", bien: true, explica: "El quórum que piden los estatutos hace falta para que las decisiones valgan." },
              { texto: "Que voten los presentes, y después les cuentan a los demás qué se decidió.", explica: "Sin el quórum que piden los estatutos, lo que se vote no vale." },
              { texto: "Que decida el que más sabe de sonido, para no perder más tiempo hoy.", explica: "Se escucha a todos y se decide según los estatutos de la iglesia, con el quórum que piden." },
              { texto: "Que lo hablen ahora sin anotar nada, y que quede como un acuerdo.", explica: "Lo que se decide queda escrito en el acta, y para que valga hace falta el quórum." },
            ],
            apoyo: "El quórum que piden los estatutos, para que las decisiones valgan",
            explica: "Una reunión que sirve tiene el quórum que piden los estatutos, para que las decisiones valgan, y decide según los estatutos de la iglesia.",
          },
          {
            caso: "Una líder de ministerio te dice: Para la reunión del jueves no hace falta agenda; hablamos de lo que vaya saliendo.",
            pregunta: "¿Qué le aconsejas?",
            opciones: [
              { texto: "Que envíe antes una agenda con los temas y lo que hay que leer.", bien: true, explica: "Una reunión que sirve tiene una agenda enviada antes, con los temas y los documentos que hay que leer." },
              { texto: "Que está bien: así cada uno trae sus temas y nadie se siente limitado.", explica: "Sin rumbo se habla de lo que vaya saliendo; con rumbo, hay una agenda de cinco temas." },
              { texto: "Que reparta la agenda al final, como resumen de lo que se habló ese día.", explica: "La agenda se envía antes, con los temas y los documentos que hay que leer." },
              { texto: "Que la reunión dure lo que haga falta, aunque se alargue hasta la noche.", explica: "Una reunión que sirve empieza a la hora y termina a tiempo." },
            ],
            apoyo: "Con rumbo: una agenda de cinco temas. Sin rumbo: se habla de lo que vaya saliendo",
            explica: "Con rumbo hay una agenda de cinco temas; sin rumbo, se habla de lo que vaya saliendo. La agenda se envía antes, con los temas y los documentos que hay que leer.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre lo que lleva un acta tiene un error. Tócala.",
            frases: [
              "El acta anota la fecha, la hora y el lugar de la reunión.",
              "El acta dice quiénes estuvieron y si hubo quórum.",
              "El acta copia toda la discusión, con lo que opinó cada uno.",
              "El acta pone los responsables y las fechas de cada tarea.",
              "El acta lleva la firma del secretario.",
            ],
            malo: 2,
            correccion: "El acta guarda las decisiones y las votaciones, sin copiar toda la discusión: lo que se decidió, no lo que cada uno opinó.",
            apoyo: "El acta guarda lo que se decidió, no lo que cada uno opinó",
            explica: "Un acta lleva la fecha, la hora y el lugar, los presentes y el quórum, los temas, las decisiones y las votaciones sin copiar toda la discusión, los responsables y las fechas, y la firma del secretario.",
          },
          {
            consigna: "Una de estas frases sobre el acta del consejo tiene un error. Tócala.",
            frases: [
              "El acta anota que el aniversario será el domingo 12 de octubre.",
              "El acta anota que la compra del equipo se aprobó por cinco votos contra uno.",
              "El acta anota que la hermana Rosa presentará su plan el 15 de mayo.",
              "El borrador del acta se firma ese mismo día, sin enviarlo a nadie.",
              "Los temas delicados se anotan sin detalles que expongan a nadie.",
            ],
            malo: 3,
            correccion: "El borrador se envía al pastor y al consejo en la semana, para que lo revisen, y se aprueba y se firma en la reunión siguiente.",
            apoyo: "Paso 5, enviar el borrador al pastor y al consejo en la semana, para que lo revisen",
            explica: "El acta anota cada tema con su decisión, la votación cuando la hay y el responsable con su fecha, sin detalles que expongan a nadie; el borrador se envía en la semana y se aprueba en la reunión siguiente.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El consejo se reúne para decidir la fecha del aniversario, aprobar la compra de un equipo de sonido y nombrar a quien coordinará la escuela bíblica de vacaciones",
            titulo: "El acta del aniversario",
            relato: [
              "Eres el secretario del consejo. Hoy se reunieron para decidir la fecha del aniversario, aprobar la compra de un equipo de sonido y nombrar a quien coordinará la escuela bíblica de vacaciones.",
              "La discusión del equipo de sonido fue larga, y al final se votó.",
              "Ahora te toca escribir el acta.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Con qué empiezas el acta?",
                opciones: [
                  { texto: "Con la fecha, la hora, el lugar, los presentes y que hubo quórum.", bien: true, explica: "Es el primer paso del acta: la fecha, la hora, el lugar, los presentes y que hubo quórum." },
                  { texto: "Con un resumen de lo que opinó cada uno durante toda la discusión.", explica: "El acta guarda lo que se decidió, no lo que cada uno opinó." },
                  { texto: "Con la oración de apertura, copiada palabra por palabra en la hoja.", explica: "El acta empieza con la fecha, la hora, el lugar, los presentes y el quórum; no copia todo lo que se dijo." },
                ],
                apoyo: "Paso 1, anotar la fecha, la hora, el lugar, los presentes y que hubo quórum",
                explica: "El acta empieza con los datos de la reunión: la fecha, la hora, el lugar, los presentes y si hubo quórum.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo anotas lo del equipo de sonido?",
                opciones: [
                  { texto: "Se aprobó la compra, hasta 1,500 dólares, por cinco votos contra uno.", bien: true, explica: "Se anota la decisión y la votación, sin copiar toda la discusión." },
                  { texto: "Copio toda la discusión, para que quede claro quién se opuso y por qué.", explica: "El acta anota las decisiones y las votaciones, sin copiar toda la discusión." },
                  { texto: "Escribo que se habló del sonido, sin decir qué se decidió ni cómo se votó.", explica: "El acta guarda lo que se decidió y, si la hubo, la votación." },
                ],
                apoyo: "Paso 3, anotar la votación cuando la hay: se aprobó la compra del equipo, hasta 1,500 dólares, por cinco votos contra uno",
                explica: "Cuando hay votación, se anota: se aprobó la compra del equipo, hasta 1,500 dólares, por cinco votos contra uno.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo anotas lo de la escuela bíblica de vacaciones?",
                opciones: [
                  { texto: "La hermana Rosa la coordinará y presentará su plan el 15 de mayo.", bien: true, explica: "Se pone el responsable y la fecha de cada tarea." },
                  { texto: "Alguien la coordinará más adelante, cuando tenga un poco de tiempo.", explica: "Cada tarea lleva su responsable y su fecha; si no, todos están de acuerdo, pero nadie lo hace." },
                  { texto: "La escuela bíblica es muy importante y todos la apoyan con entusiasmo.", explica: "El acta pone los responsables y las fechas de cada tarea, no solo buenas intenciones." },
                ],
                apoyo: "Paso 4, poner el responsable y la fecha: la hermana Rosa coordinará la escuela bíblica y presentará su plan el 15 de mayo",
                explica: "El acta anota quién lo hará y para cuándo: la hermana Rosa coordinará la escuela bíblica y presentará su plan el 15 de mayo.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 6, aprobarlo en la reunión siguiente, firmarlo y guardarlo en el archivo",
                clave: {
                  id: "pr-liderazgo-administracion-1-3-a6-1",
                  tipo: "corta",
                  pregunta: "Ya escribiste el acta. ¿Qué harás con ella después?",
                  ideas: [
                    { id: "borrador", peso: 50, texto: "Enviar el borrador al pastor y al consejo en la semana, para que lo revisen.", formas: ["borrador", "en la semana", "lo revisen", "la revisen", "para que (la|lo) revis*", "envi* al (pastor|consejo)", "mand* al (pastor|consejo)"] },
                    { id: "aprobar", peso: 50, texto: "Aprobarla en la reunión siguiente, firmarla y guardarla en el archivo.", formas: ["reunion siguiente", "proxima reunion", "aprob*", "firm*", "archiv*"] },
                  ],
                  modelo: "Enviaré el borrador al pastor y al consejo en la semana, para que lo revisen. Después la aprobaremos en la reunión siguiente, la firmaré y la guardaré en el archivo.",
                },
              },
            ],
          },
          {
            apoyo: "Con rumbo: cada tema termina con un responsable. Sin rumbo: todos están de acuerdo, pero nadie lo hace",
            titulo: "La reunión que dio vueltas",
            relato: [
              "Eres el nuevo secretario del consejo. En la última reunión se habló de lo que fue saliendo: todos estuvieron de acuerdo en pintar el salón, pero nadie lo hizo.",
              "En esa reunión también se trató un caso de disciplina de un hermano.",
              "El pastor te pide que desde ahora las actas ayuden a que lo decidido se cumpla.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué debe decir el acta sobre la pintura del salón?",
                opciones: [
                  { texto: "Qué se hará, quién lo hará y para cuándo.", bien: true, explica: "Cada tema termina con una decisión clara: qué se hará, quién lo hará y para cuándo, y el acta lo anota." },
                  { texto: "Que todos estuvieron de acuerdo, y que alguien se ocupará.", explica: "Sin rumbo, todos están de acuerdo, pero nadie lo hace: el acta pone el responsable y la fecha." },
                  { texto: "Los nombres de los que no cumplieron la vez pasada.", explica: "El acta anota las decisiones, los responsables y las fechas, no culpables." },
                ],
                apoyo: "Terminar cada tema con una decisión clara: qué se hará, quién lo hará y para cuándo",
                explica: "Con rumbo, cada tema termina con un responsable; sin rumbo, todos están de acuerdo, pero nadie lo hace.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo anotas el caso de disciplina?",
                opciones: [
                  { texto: "Sin detalles que expongan a nadie.", bien: true, explica: "Los temas delicados, como la disciplina o la consejería, se anotan sin detalles que expongan a nadie." },
                  { texto: "Con todos los detalles, para que quede constancia de todo.", explica: "Los temas delicados se anotan sin detalles que expongan a nadie." },
                  { texto: "Con lo que opinó cada uno del consejo sobre el hermano.", explica: "El acta guarda lo que se decidió, no lo que cada uno opinó." },
                ],
                apoyo: "Los temas delicados, como la disciplina o la consejería, se anotan sin detalles que expongan a nadie",
                explica: "El acta guarda lo que se decidió, no lo que cada uno opinó, y los temas delicados se anotan sin detalles que expongan a nadie.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cuándo envías el acta?",
                opciones: [
                  { texto: "En la semana, como borrador para el pastor y el consejo.", bien: true, explica: "Con rumbo, el acta llega en la semana: el borrador se envía al pastor y al consejo para que lo revisen." },
                  { texto: "Justo antes de la próxima reunión, para que nadie la discuta.", explica: "Sin rumbo, en la próxima reunión se discute lo mismo: el acta llega en la semana." },
                  { texto: "Nunca: basta con que tú recuerdes bien lo que se decidió.", explica: "Lo que se decide queda escrito en el acta; si no, nadie recuerda qué se decidió." },
                ],
                apoyo: "Con rumbo: el acta llega en la semana. Sin rumbo: en la próxima reunión se discute lo mismo",
                explica: "El acta llega en la semana: así, en la próxima reunión no se discute lo mismo.",
              },
              {
                tipo: "explica",
                apoyo: "El acta guarda la fecha, los presentes y el quórum, los temas, las decisiones y las votaciones, los responsables, la firma del secretario y su aprobación",
                clave: {
                  id: "pr-liderazgo-administracion-1-3-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué debe llevar desde ahora cada acta del consejo? Nombra lo principal.",
                  ideas: [
                    { id: "datos", peso: 30, texto: "La fecha, la hora y el lugar, quiénes estuvieron y si hubo quórum.", formas: ["fecha", "la hora", "lugar", "quienes estuvieron", "presentes", "quorum"] },
                    { id: "decisiones", peso: 40, texto: "Los temas tratados, las decisiones y las votaciones, sin copiar toda la discusión.", formas: ["decisiones", "lo que se decidio", "votacion*", "votos", "temas tratados"] },
                    { id: "responsables", peso: 30, texto: "Los responsables y las fechas de cada tarea, y la firma del secretario.", formas: ["responsable*", "firma*", "quien lo hara", "quien lo hace"] },
                  ],
                  modelo: "Cada acta llevará la fecha, la hora y el lugar, quiénes estuvieron y si hubo quórum, los temas tratados, las decisiones y las votaciones, los responsables y las fechas de cada tarea, y la firma del secretario.",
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
            apoyo: "En Jerusalén se reunieron los apóstoles y los ancianos para conocer el asunto, decidieron con toda la iglesia y lo pusieron por escrito",
            ref: "Hechos 15:6-28",
            clave: {
              id: "pr-liderazgo-administracion-1-3-a7-1",
              tipo: "corta",
              pregunta: "Según Hechos 15, ¿cómo se reunió la iglesia, cómo decidió y qué hizo con lo que decidió?",
              ideas: [
                { id: "reunieron", peso: 35, texto: "Se reunieron para conocer del asunto y escucharon a todos antes de decidir.", formas: ["se reunieron", "reuni*", "conocer del asunto", "conocer el asunto", "conocer de este asunto", "escuch*"] },
                { id: "decidieron", peso: 30, texto: "Tomaron una decisión clara, con toda la iglesia.", formas: ["decision clara", "decidieron", "toda la iglesia", "pareci* bien", "decidi* con claridad"] },
                { id: "escrito", peso: 35, texto: "La pusieron por escrito en una carta, y lo decidido llegó a todos.", formas: ["por escrito", "una carta", "escrib*", "llego a todos", "llegara a todos"] },
              ],
              modelo: "Los apóstoles y los ancianos se reunieron para conocer del asunto y escucharon a todos antes de decidir. Tomaron una decisión clara, con toda la iglesia, y la pusieron por escrito en una carta, para que llegara a todos.",
            },
          },
          {
            apoyo: "Lo que se decide en orden, se cumple",
            ref: "Hechos 15:28",
            clave: {
              id: "pr-liderazgo-administracion-1-3-a7-2",
              tipo: "corta",
              pregunta: "Tu equipo decide cosas en las reuniones, pero después nadie recuerda qué se decidió. ¿Qué te enseña Hechos 15 para eso?",
              ideas: [
                { id: "escuchar", peso: 50, texto: "Reunirse para conocer el asunto, escuchar a todos y tomar una decisión clara.", formas: ["escuch*", "se reunieron", "conocer el asunto", "conocer del asunto", "decision clara", "decidir con claridad"] },
                { id: "escrito", peso: 50, texto: "Poner por escrito lo decidido, como en la carta, para que llegue a todos: hoy, en el acta.", formas: ["por escrito", "una carta", "escrib*", "el acta", "llegue a todos", "llego a todos"] },
              ],
              modelo: "Hechos 15 me enseña a reunirnos para conocer el asunto, escuchar a todos y tomar una decisión clara. Después hay que poner por escrito lo decidido, como en la carta, para que llegue a todos: hoy lo hacemos en el acta.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. El templo y los bienes
    "liderazgo-administracion-1-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué mandó el rey Joás a los sacerdotes?", reverso: "Que repararan los portillos del templo dondequiera que hubiera grietas.", apoyo: "El rey Joás mandó a los sacerdotes que «reparen los portillos del templo dondequiera que se hallen grietas»" },
              { frente: "¿Qué hicieron los artesanos con la casa de Dios?", reverso: "La restituyeron a su antigua condición y la consolidaron.", apoyo: "Los artesanos trabajaron, «y restituyeron la casa de Dios a su antigua condición, y la consolidaron»" },
              { frente: "¿Qué conoce el que administra, según Proverbios 27:23?", reverso: "El estado de lo que tiene a su cargo.", apoyo: "El que administra conoce el estado de lo que tiene a su cargo" },
              { frente: "¿Qué son los bienes de la iglesia?", reverso: "Ofrendas del pueblo de Dios.", apoyo: "El templo es la casa donde la iglesia se reúne, y sus bienes son ofrendas del pueblo de Dios" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué cuesta más que cuidar a tiempo?", reverso: "Una gotera que nadie arregla, una salida bloqueada o un equipo que se pierde.", apoyo: "Una gotera que nadie arregla, una salida bloqueada o un equipo que se pierde cuestan más que cuidarlos a tiempo" },
              { frente: "¿Qué es también cuidar lo que Dios confió?", reverso: "Una forma de servirle.", apoyo: "Cuidar lo que Dios confió también es servirle" },
              { frente: "¿Qué se hizo en el templo después de la orden de Joás?", reverso: "Se revisó y se reparó lo que hacía falta.", apoyo: "Se revisó y se reparó lo que hacía falta" },
              { frente: "¿Qué es más barato que reparar tarde?", reverso: "Cuidar a tiempo.", apoyo: "Cuidar a tiempo es más barato que reparar tarde" },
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
            consigna: "Completa lo que enseñan Joás, los artesanos y el sabio.",
            texto: "Joás mandó reparar las [[grietas]] del templo, los artesanos restituyeron la casa de Dios y la consolidaron, y el sabio conoce el [[estado]] de lo que tiene a su [[cargo]].",
            distractores: ["fiestas", "precio", "favor"],
            errores: {
              fiestas: "Joás mandó reparar las grietas del templo: se revisó y se reparó lo que hacía falta.",
              precio: "El sabio es diligente en conocer el estado de lo que tiene a su cargo.",
              favor: "El que administra conoce el estado de lo que tiene a su cargo.",
            },
            apoyo: "Joás mandó reparar las grietas del templo, los artesanos restituyeron la casa de Dios y la consolidaron, y el sabio conoce el estado de lo que tiene a su cargo",
            explica: "Joás mandó reparar las grietas del templo, los artesanos restituyeron la casa de Dios y la consolidaron, y el que administra conoce el estado de lo que tiene a su cargo: por eso la iglesia cuida a tiempo su edificio.",
          },
          {
            consigna: "Completa por qué la iglesia cuida a tiempo su templo y sus bienes.",
            texto: "Los bienes del templo son [[ofrendas]] del pueblo de Dios. Cuidar a tiempo es más [[barato]] que reparar tarde, y cuidar lo que Dios confió también es [[servirle]].",
            distractores: ["deudas", "caro", "ignorarle"],
            errores: {
              deudas: "Los bienes de la iglesia son ofrendas del pueblo de Dios.",
              caro: "Al revés: cuidar a tiempo es más barato que reparar tarde.",
              ignorarle: "Cuidar lo que Dios confió también es servirle.",
            },
            apoyo: "Cuidar a tiempo es más barato que reparar tarde",
            explica: "El templo es la casa donde la iglesia se reúne, y sus bienes son ofrendas del pueblo de Dios. Cuidar a tiempo es más barato que reparar tarde, y cuidar lo que Dios confió también es servirle.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es parte del mantenimiento, del inventario o de la seguridad? Lleva cada frase a su grupo.",
            grupos: ["El mantenimiento", "El inventario", "La seguridad"],
            frases: [
              { texto: "Revisar el techo y la plomería con un calendario", grupo: 0 },
              { texto: "Revisar a tiempo la electricidad y el aire acondicionado", grupo: 0 },
              { texto: "Anotar el número y el lugar de cada micrófono", grupo: 1 },
              { texto: "Poner el valor aproximado de cada instrumento", grupo: 1 },
              { texto: "Nombrar un responsable para cada mueble", grupo: 1 },
              { texto: "Tener las salidas libres y señaladas", grupo: 2 },
              { texto: "Tener un botiquín a mano", grupo: 2 },
              { texto: "Tener un plan para salir en una emergencia", grupo: 2 },
            ],
            apoyo: "El inventario: cada equipo, instrumento o mueble con su número, su lugar, su valor aproximado y su responsable",
            explica: "El mantenimiento revisa a tiempo el techo, el aire acondicionado, la plomería y la electricidad, con un calendario; el inventario anota cada equipo, instrumento o mueble con su número, su lugar, su valor y su responsable; y la seguridad pide salidas libres y señaladas, extintores revisados, un botiquín y un plan para salir en una emergencia.",
          },
          {
            consigna: "¿Es parte de la limpieza, del acceso para todos o del uso por otros? Lleva cada frase a su grupo.",
            grupos: ["La limpieza y el orden", "El acceso para todos", "El uso por otros"],
            frases: [
              { texto: "Turnos claros para barrer y recoger el templo", grupo: 0 },
              { texto: "Escobas, jabón y bolsas a mano", grupo: 0 },
              { texto: "Rampas para las personas con discapacidad", grupo: 1 },
              { texto: "Asientos pensados para los mayores", grupo: 1 },
              { texto: "Baños pensados para las personas con discapacidad", grupo: 1 },
              { texto: "Un acuerdo escrito con los horarios y las reglas", grupo: 2 },
              { texto: "El depósito que deja quien usa el templo", grupo: 2 },
              { texto: "El seguro de quien usa el salón, si hace falta", grupo: 2 },
            ],
            apoyo: "El uso por otros: un acuerdo escrito con los horarios, las reglas y el depósito, y el seguro de quien lo usa si hace falta",
            explica: "La limpieza y el orden piden turnos claros y los materiales a mano; el acceso, rampas, asientos y baños pensados para las personas con discapacidad y los mayores; y el uso por otros, un acuerdo escrito con los horarios, las reglas y el depósito, y el seguro de quien lo usa si hace falta.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un vecino de la iglesia te escribe: ¿Me prestan el salón el sábado para el cumpleaños de mi hija? Prometo dejarlo limpio.",
            pregunta: "¿Qué haces antes de prestarlo?",
            opciones: [
              { texto: "Firmo con él un acuerdo escrito y consulto a la aseguradora de la iglesia.", bien: true, explica: "Antes de prestar o rentar el templo, se firma un acuerdo escrito y se consulta a la aseguradora de la iglesia." },
              { texto: "Se lo presto de palabra, porque es un buen vecino y todos lo conocemos.", explica: "Aunque sea un buen vecino, antes de prestar el templo se firma un acuerdo escrito y se consulta a la aseguradora." },
              { texto: "Le doy la llave y le digo que la devuelva cuando él pueda, sin más trámites.", explica: "El uso por otros lleva un acuerdo escrito con los horarios, las reglas y el depósito." },
              { texto: "Se lo presto, y si algo se daña, después veremos quién lo paga.", explica: "El uso por otros lleva un acuerdo escrito con los horarios, las reglas y el depósito, y antes se consulta a la aseguradora de la iglesia." },
            ],
            apoyo: "Antes de prestar o rentar el templo, se firma un acuerdo escrito y se consulta a la aseguradora de la iglesia",
            explica: "El uso por otros lleva un acuerdo escrito con los horarios, las reglas y el depósito, y el seguro de quien lo usa si hace falta; antes, se consulta a la aseguradora de la iglesia.",
          },
          {
            caso: "Un hermano voluntario te dice: El enchufe del salón echa chispas; el sábado yo cambio el cableado, aunque nunca lo he hecho.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que la electricidad la arregla un profesional con licencia.", bien: true, explica: "Los trabajos de electricidad, gas o estructura los hacen profesionales con licencia, no voluntarios sin preparación." },
              { texto: "Que sí, que lo haga con cuidado y con la ayuda de otros dos voluntarios.", explica: "Aunque sean varios, los trabajos de electricidad los hacen profesionales con licencia, no voluntarios sin preparación." },
              { texto: "Que lo deje así hasta que se dañe del todo, y entonces se verá qué hacer.", explica: "Cuidar a tiempo es más barato que reparar tarde." },
              { texto: "Que busque un video en internet y lo arregle él mismo ese sábado.", explica: "Los trabajos de electricidad los hacen profesionales con licencia, no voluntarios sin preparación." },
            ],
            apoyo: "Los trabajos de electricidad, gas o estructura los hacen profesionales con licencia, no voluntarios sin preparación",
            explica: "El equipo de voluntarios hace lo sencillo; para la electricidad y el gas se contrata a profesionales con licencia.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "El plan del año revisa, separa lo urgente, programa, pide presupuestos, reparte el trabajo y lo anota",
            situacion: "El consejo te nombra encargado del edificio y te pide un plan de mantenimiento para el año que empieza.",
            escenas: [
              {
                id: "e1",
                narra: "No sabes bien en qué estado está el templo.",
                pregunta: "¿Cómo empiezas?",
                opciones: [
                  { texto: "Recorres el templo con dos personas y anotas cómo está cada parte.", valor: 2, explica: "El plan empieza así: recorrer el templo con dos personas y anotar el estado de cada parte, del techo al estacionamiento.", siguiente: "e2" },
                  { texto: "Esperas a que alguien te avise de lo que se vaya dañando en el año.", valor: 0, explica: "El que administra conoce el estado de lo que tiene a su cargo: no espera a que las cosas se dañen.", siguiente: "e1b" },
                  { texto: "Le preguntas al pastor qué le parece que falta, sin recorrer el templo.", valor: 1, explica: "Escuchar ayuda, pero el primer paso es recorrer el templo con dos personas y anotar el estado de cada parte.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Un domingo de lluvia, una gotera daña el techo y el piso del salón.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Recorres todo el templo con dos personas y anotas cómo está cada parte.", valor: 2, explica: "Cuidar a tiempo es más barato que reparar tarde: se recorre el templo y se anota el estado de cada parte.", siguiente: "e2" },
                  { texto: "Pones un balde debajo de la gotera y sigues esperando a ver qué más pasa.", valor: 0, explica: "Así se repara tarde: la gotera daña el techo y el piso. El que administra conoce el estado de lo que tiene a su cargo.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Tu lista tiene muchas cosas: un enchufe que echa chispas, una pintura vieja y los filtros del aire.",
                pregunta: "¿Qué haces con la lista?",
                opciones: [
                  { texto: "Separas lo urgente, lo que puede esperar y lo que se revisa seguido.", valor: 2, explica: "Es el segundo paso: separar lo urgente, lo que puede esperar y lo que se revisa cada cierto tiempo." },
                  { texto: "Empiezas por la pintura vieja, que es lo que más se nota los domingos.", valor: 0, explica: "Primero se separa lo urgente, como el enchufe que echa chispas, de lo que puede esperar." },
                  { texto: "Arreglas primero el enchufe y dejas lo demás para cuando se dañe.", valor: 1, explica: "El enchufe es urgente y está bien empezar por él, pero el plan también programa lo que puede esperar y lo que se revisa cada cierto tiempo." },
                ],
              },
              {
                id: "e3",
                narra: "Hay que cambiar parte del techo: es un trabajo grande.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Pides dos o tres presupuestos y los presentas al consejo.", valor: 2, explica: "Para los trabajos grandes se piden dos o tres presupuestos y se presentan al consejo." },
                  { texto: "Contratas al primero que encuentres, para no perder más tiempo.", valor: 0, explica: "Para los trabajos grandes se piden dos o tres presupuestos y se presentan al consejo." },
                  { texto: "Pides un solo presupuesto y se lo presentas al consejo esa semana.", valor: 1, explica: "Presentarlo al consejo está bien, pero se piden dos o tres presupuestos." },
                ],
              },
            ],
          },
          {
            apoyo: "Paso 6, anotar cada trabajo hecho, con su fecha y su costo, e informar al consejo cada tres meses",
            situacion: "Eres el encargado del edificio de tu iglesia. Ya recorriste el templo y separaste lo urgente; ahora toca armar y cumplir el plan del año.",
            escenas: [
              {
                id: "e1",
                narra: "Debes decidir cuándo se revisa cada cosa.",
                pregunta: "¿Qué calendario armas?",
                opciones: [
                  { texto: "Filtros cada pocos meses, techo antes de las lluvias y extintores cada año.", valor: 2, explica: "Así es el calendario: los filtros del aire cada pocos meses, el techo antes de la temporada de lluvias y los extintores una vez al año." },
                  { texto: "Revisar cada cosa solo cuando ya se dañe, para no gastar antes de tiempo.", valor: 0, explica: "Cuidar a tiempo es más barato que reparar tarde: el plan arma un calendario de revisiones." },
                  { texto: "Revisar todo junto una sola vez al año, el mismo día, para terminar más rápido.", valor: 1, explica: "Un calendario ayuda, pero cada cosa tiene su tiempo: los filtros cada pocos meses y el techo antes de la temporada de lluvias." },
                ],
              },
              {
                id: "e2",
                narra: "Hay que pintar las bancas y arreglar la conexión de gas de la cocina.",
                pregunta: "¿Quién hace cada trabajo?",
                opciones: [
                  { texto: "Los voluntarios pintan, y un profesional con licencia arregla el gas.", valor: 2, explica: "Se forma un equipo de voluntarios para lo sencillo, y se contrata a profesionales con licencia para la electricidad y el gas." },
                  { texto: "Los voluntarios hacen las dos cosas, para que la iglesia ahorre dinero.", valor: 0, explica: "Los trabajos de electricidad, gas o estructura los hacen profesionales con licencia, no voluntarios sin preparación." },
                  { texto: "Contratas profesionales para las dos cosas, aunque pintar sea sencillo.", valor: 1, explica: "Es seguro, pero el plan forma un equipo de voluntarios para lo sencillo y deja a los profesionales con licencia la electricidad y el gas." },
                ],
              },
              {
                id: "e3",
                narra: "Ya se hicieron varios trabajos en estos tres meses.",
                pregunta: "¿Qué haces con ellos?",
                opciones: [
                  { texto: "Anotas cada uno con su fecha y su costo, e informas al consejo.", valor: 2, explica: "Se anota cada trabajo hecho, con su fecha y su costo, y se informa al consejo cada tres meses." },
                  { texto: "No anotas nada: lo que importa es que los trabajos ya están hechos.", valor: 0, explica: "Cada trabajo se anota con su fecha y su costo, y se informa al consejo cada tres meses." },
                  { texto: "Anotas qué se hizo, pero sin fechas ni costos, porque lleva menos tiempo.", valor: 1, explica: "Anotar ayuda, pero cada trabajo se anota con su fecha y su costo." },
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
            apoyo: "Se revisó y se reparó lo que hacía falta",
            ref: "2 Reyes 12:5; 2 Crónicas 24:13",
            clave: {
              id: "pr-liderazgo-administracion-1-4-a6-1",
              tipo: "corta",
              pregunta: "Con 2 Reyes 12:5 y 2 Crónicas 24:13, explica por qué la iglesia cuida a tiempo su templo y sus bienes.",
              ideas: [
                { id: "joas", peso: 50, texto: "Joás mandó reparar las grietas del templo, y los artesanos restituyeron la casa de Dios y la consolidaron.", formas: ["grietas", "portillos", "restituy*", "consolid*", "antigua condicion", "joas mando", "mando reparar"] },
                { id: "tiempo", peso: 50, texto: "Cuidar a tiempo es más barato que reparar tarde, y cuidar lo que Dios confió también es servirle.", formas: ["a tiempo", "mas barato", "reparar tarde", "lo que dios confio", "lo que dios nos confio", "lo que dios le confio", "servirle", "servir a dios", "ofrendas del pueblo"] },
              ],
              modelo: "Joás mandó reparar las grietas del templo, y los artesanos restituyeron la casa de Dios y la consolidaron. Así también la iglesia cuida a tiempo lo que Dios le confió, porque cuidar a tiempo es más barato que reparar tarde y también es servirle.",
            },
          },
          {
            apoyo: "Cuidar lo que Dios confió también es servirle",
            ref: "2 Reyes 12:5",
            clave: {
              id: "pr-liderazgo-administracion-1-4-a6-2",
              tipo: "corta",
              pregunta: "Un hermano dice que arreglar el templo es gastar en lo material y no en lo espiritual. ¿Qué le respondes?",
              ideas: [
                { id: "ofrendas", peso: 50, texto: "Los bienes son ofrendas del pueblo de Dios, y cuidar lo que Dios confió también es servirle.", formas: ["ofrenda*", "servirle", "servir a dios", "lo que dios confio", "lo que dios nos confio", "lo que dios le confio", "es un servicio"] },
                { id: "joas", peso: 50, texto: "Como Joás, que mandó reparar las grietas del templo: cuidar a tiempo es más barato que reparar tarde.", formas: ["joas", "grietas", "a tiempo", "mas barato", "reparar tarde", "restituy*", "consolid*"] },
              ],
              modelo: "Le respondo que los bienes del templo son ofrendas del pueblo de Dios, y cuidar lo que Dios confió también es servirle. Joás mandó reparar las grietas del templo, y cuidar a tiempo es más barato que reparar tarde.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Los riesgos y los seguros
    "liderazgo-administracion-1-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Qué hace el avisado, según Proverbios 22:3?", reverso: "Ve el mal y se esconde.", apoyo: "El avisado ve el mal y se esconde" },
              { frente: "Según Proverbios 22:3, ¿qué les pasa a los simples?", reverso: "Pasan y reciben el daño.", apoyo: "Mas los simples pasan y reciben el daño" },
              { frente: "¿Qué hace primero el que quiere edificar una torre?", reverso: "Se sienta y calcula los gastos.", apoyo: "el que edifica calcula primero los gastos" },
              { frente: "¿Nos hace descuidados la fe?", reverso: "No: el sabio ve el peligro y se prepara.", apoyo: "La fe no nos hace descuidados: el sabio ve el peligro y se prepara" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Por qué reparte el sabio, según Eclesiastés 11:2?", reverso: "Porque no sabe el mal que vendrá.", apoyo: "el sabio reparte porque no sabe el mal que vendrá" },
              { frente: "¿Qué evita el sabio con lo que tiene?", reverso: "Ponerlo todo en un solo lugar.", apoyo: "El sabio no pone todo en un solo lugar" },
              { frente: "¿Qué es prever los riesgos?", reverso: "Una forma de amar a las personas.", apoyo: "Prever los riesgos es una forma de amar a las personas" },
              { frente: "¿Qué cosas pueden pasar en una iglesia, según la lección?", reverso: "Que un niño se caiga, que un hermano se lastime, un robo o un incendio.", apoyo: "Un niño se cae en el patio, un hermano se lastima al subir una escalera, se roban el equipo o un incendio daña el salón" },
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
            consigna: "Une cada pasaje o idea con lo que enseña sobre prever los riesgos.",
            pares: [
              ["Proverbios 22:3", "El avisado ve el mal y se esconde"],
              ["Lucas 14:28", "El que edifica calcula primero los gastos"],
              ["Eclesiastés 11:2", "El sabio no pone todo en un solo lugar"],
              ["La fe del creyente", "No nos hace descuidados"],
            ],
            apoyo: "El avisado ve el mal y se esconde, el que edifica calcula primero los gastos, y el sabio reparte porque no sabe el mal que vendrá",
            explica: "Proverbios 22:3: el avisado ve el mal y se esconde; Lucas 14:28: el que edifica calcula primero los gastos; Eclesiastés 11:2: el sabio reparte, porque no sabe el mal que vendrá. Y la fe no nos hace descuidados: el sabio ve el peligro y se prepara.",
          },
          {
            consigna: "Une a cada uno con lo que hace, según los pasajes de la lección.",
            pares: [
              ["El avisado", "Ve el mal y se esconde"],
              ["Los simples", "Pasan y reciben el daño"],
              ["El que quiere edificar una torre", "Se sienta primero y calcula los gastos"],
              ["El sabio de Eclesiastés", "Reparte, porque no sabe el mal que vendrá"],
            ],
            apoyo: "Mas los simples pasan y reciben el daño",
            ref: "Proverbios 22:3; Lucas 14:28; Eclesiastés 11:2",
            explica: "El avisado ve el mal y se esconde, pero los simples pasan y reciben el daño; el que quiere edificar una torre se sienta primero y calcula los gastos; y el sabio reparte, porque no sabe el mal que vendrá.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Esto es reducir el riesgo, transferirlo o prepararse para una emergencia? Lleva cada frase a su grupo.",
            grupos: ["Reducir el riesgo", "Transferir el riesgo", "Prepararse para una emergencia"],
            frases: [
              { texto: "Poner dos adultos con los niños", grupo: 0 },
              { texto: "Usar una lista antes de salir de viaje", grupo: 0 },
              { texto: "Capacitar a los voluntarios", grupo: 0 },
              { texto: "Tener un seguro de la propiedad", grupo: 1 },
              { texto: "Firmar un acuerdo escrito con quien usa el salón", grupo: 1 },
              { texto: "Tener un plan con los teléfonos y las tareas de cada uno", grupo: 2 },
              { texto: "Saber quién llama a quién si algo pasa", grupo: 2 },
            ],
            apoyo: "Reducir: con reglas, capacitación y revisiones, como dos adultos con los niños o una lista antes de salir de viaje",
            explica: "Se reduce con reglas, capacitación y revisiones, como dos adultos con los niños; se transfiere con seguros y acuerdos escritos; y uno se prepara con un plan para las emergencias, con los teléfonos y las tareas de cada uno.",
          },
          {
            consigna: "¿Esto es identificar el riesgo, medirlo o revisar lo que se hizo? Lleva cada frase a su grupo.",
            grupos: ["Identificar el riesgo", "Medir el riesgo", "Revisar lo que se hizo"],
            frases: [
              { texto: "Preguntarse qué puede salir mal en el edificio", grupo: 0 },
              { texto: "Pensar qué puede salir mal con los vehículos", grupo: 0 },
              { texto: "Pensar qué puede pasar con el dinero y los datos", grupo: 0 },
              { texto: "Ver qué tan probable es que alguien se caiga", grupo: 1 },
              { texto: "Pensar qué tan grave sería un incendio", grupo: 1 },
              { texto: "Repasar lo que pasó al terminar cada actividad", grupo: 2 },
              { texto: "Volver a mirar los riesgos una vez al año", grupo: 2 },
            ],
            apoyo: "Medir: qué tan probable es y qué tan grave sería",
            explica: "Identificar es preguntarse qué puede salir mal en las personas, el edificio, las actividades, los vehículos, el dinero y los datos; medir es ver qué tan probable es y qué tan grave sería; y se revisa después de cada actividad y una vez al año.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre los seguros que muchas iglesias consideran: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El seguro de la propiedad cubre el edificio y los bienes ante un incendio, una tormenta o un robo.", verdad: true, explica: "Así lo dice la lección: el de la propiedad cubre el edificio y los bienes, ante un incendio, una tormenta o un robo.", apoyo: "El de la propiedad: el edificio y los bienes, ante un incendio, una tormenta o un robo" },
              { texto: "El seguro de responsabilidad general es para cuando alguien se lesiona en el templo o en una actividad.", verdad: true, explica: "Es el seguro para cuando alguien se lesiona en el templo o en una actividad.", apoyo: "El de responsabilidad general: si alguien se lesiona en el templo o en una actividad" },
              { texto: "Los seguros se eligen sin leer las pólizas, porque todas cubren lo mismo.", verdad: false, explica: "Los seguros se eligen con un agente de confianza, leyendo lo que cubre cada póliza y lo que no.", apoyo: "Los seguros se eligen con un agente de confianza, leyendo lo que cubre cada póliza y lo que no" },
            ],
          },
          {
            consigna: "Sobre los seguros y lo que dice la lección de Texas: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "En Texas, todo empleador privado está obligado a tener seguro de compensación laboral.", verdad: false, explica: "En Texas, un empleador privado puede elegir no tenerlo, pero entonces debe avisar a sus empleados y presentar el aviso de no cobertura (formulario DWC-005). Lo legal de la lección es una guía general.", apoyo: "en Texas, un empleador privado puede elegir no tenerlo, pero entonces debe avisar a sus empleados y presentar el aviso de no cobertura (formulario DWC-005)" },
              { texto: "En Texas, un empleador privado puede elegir no tener seguro de compensación laboral si avisa como pide la ley.", verdad: true, explica: "Puede elegir no tenerlo, pero entonces debe avisar a sus empleados y presentar el aviso de no cobertura.", apoyo: "que en Texas un empleador privado puede elegir no tener si avisa como pide la ley" },
              { texto: "El seguro de compensación laboral es para las iglesias que no tienen empleados.", verdad: false, explica: "El de compensación laboral se considera si hay empleados.", apoyo: "El de compensación laboral, si hay empleados" },
              { texto: "Muchas iglesias consideran un seguro para los vehículos de la iglesia.", verdad: true, explica: "Entre los seguros que muchas iglesias consideran está el de los vehículos de la iglesia.", apoyo: "Los seguros que muchas iglesias consideran" },
            ],
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "caso",
        versiones: [
          {
            apoyo: "El ministerio de jóvenes prepara un campamento de tres días a dos horas de la ciudad, con 40 jóvenes y 8 adultos",
            titulo: "El campamento de jóvenes",
            relato: [
              "El ministerio de jóvenes prepara un campamento de tres días a dos horas de la ciudad, con 40 jóvenes y 8 adultos. Habrá un lago y caminatas.",
              "Te piden ayudar a hacer el inventario de riesgos antes de salir.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo empiezas el inventario de riesgos?",
                opciones: [
                  { texto: "Me reúno con los líderes y anotamos todo lo que puede salir mal.", bien: true, explica: "Es el primer paso: reunirse con los líderes y anotar todo lo que puede salir mal: el viaje, el agua, las caminatas, las alergias, la comida y la supervisión." },
                  { texto: "No anoto nada: confío en que Dios nos va a cuidar en todo el viaje.", explica: "La fe no nos hace descuidados: el sabio ve el peligro y se prepara." },
                  { texto: "Anoto solo lo del viaje, porque lo demás casi nunca pasa en un campamento.", explica: "Se anota todo lo que puede salir mal: el viaje, el agua, las caminatas, las alergias, la comida y la supervisión." },
                ],
                apoyo: "Paso 1, reunirse con los líderes y anotar todo lo que puede salir mal: el viaje, el agua, las caminatas, las alergias, la comida y la supervisión",
                explica: "El inventario empieza con los líderes, anotando todo lo que puede salir mal; después se marca qué es más probable y qué sería más grave.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo se reduce el riesgo del agua en el lago?",
                opciones: [
                  { texto: "Nadar solo con un salvavidas presente y con dos adultos mirando.", bien: true, explica: "Así se reduce el riesgo del agua: nadar solo con un salvavidas presente y con dos adultos mirando." },
                  { texto: "Dejar que naden solos los que saben nadar bien, aunque nadie los mire.", explica: "Se nada solo con un salvavidas presente y con dos adultos mirando." },
                  { texto: "Que cada joven decida si se mete al agua, sin reglas para nadie.", explica: "Los riesgos se reducen con reglas, capacitación y revisiones: nadar solo con un salvavidas presente y con dos adultos mirando." },
                ],
                apoyo: "Nadar solo con un salvavidas presente y con dos adultos mirando",
                explica: "El riesgo del agua se reduce con una regla clara: nadar solo con un salvavidas presente y con dos adultos mirando.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué revisas con la aseguradora antes de salir?",
                opciones: [
                  { texto: "Que la actividad esté cubierta, y pido el seguro del lugar.", bien: true, explica: "Se revisa con la aseguradora que la actividad esté cubierta y se pide el seguro del lugar del campamento." },
                  { texto: "Nada: doy por hecho que el seguro del templo cubre cualquier lugar.", explica: "Si no se revisa, se descubre tarde que el seguro no cubría lo que pasó: se revisa con la aseguradora que la actividad esté cubierta." },
                  { texto: "Solo el precio de la póliza, para pagar lo menos que se pueda.", explica: "Los seguros se eligen leyendo lo que cubre cada póliza y lo que no." },
                ],
                apoyo: "Paso 4, revisar con la aseguradora que la actividad esté cubierta y pedir el seguro del lugar del campamento",
                explica: "Antes de salir, se revisa con la aseguradora que la actividad esté cubierta y se pide el seguro del lugar del campamento.",
              },
              {
                tipo: "explica",
                apoyo: "Paso 5, escribir el plan de emergencia: el hospital más cercano, los teléfonos de los padres y quién llama a quién",
                clave: {
                  id: "pr-liderazgo-administracion-1-5-a5-1",
                  tipo: "corta",
                  pregunta: "¿Qué llevará el plan de emergencia del campamento, y qué harás al volver?",
                  ideas: [
                    { id: "plan", peso: 60, texto: "El hospital más cercano, los teléfonos de los padres y quién llama a quién.", formas: ["hospital", "telefonos de los padres", "telefonos", "quien llama a quien", "quien llama"] },
                    { id: "volver", peso: 40, texto: "Al volver, anotar lo que pasó y lo que se debe cambiar para el próximo campamento.", formas: ["al volver", "al regresar", "lo que paso", "lo que se debe cambiar", "que cambiar", "proximo campamento", "siguiente campamento"] },
                  ],
                  modelo: "El plan de emergencia llevará el hospital más cercano, los teléfonos de los padres y quién llama a quién. Al volver, anotaré lo que pasó y lo que se debe cambiar para el próximo campamento.",
                },
              },
            ],
          },
          {
            apoyo: "Hacer el inventario de riesgos de una actividad",
            titulo: "El paseo al río",
            relato: [
              "La escuela dominical prepara un paseo de un día a un parque con un río, con 25 niños. Irán en las camionetas de la iglesia.",
              "Eres el director del paseo, y te toca hacer el inventario de riesgos con los maestros.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Cómo reduces el riesgo del viaje?",
                opciones: [
                  { texto: "Choferes con licencia, vehículos revisados y cinturón para todos.", bien: true, explica: "Así se reduce el riesgo del viaje: choferes con licencia, vehículos revisados y cinturón para todos." },
                  { texto: "Que maneje cualquier padre que tenga ganas de ayudar ese día.", explica: "Prevenir es que el chofer tenga licencia y el vehículo, su revisión; si no, se averigua después del accidente." },
                  { texto: "Llevar más niños en cada camioneta, para hacer un solo viaje y ahorrar.", explica: "El viaje se cuida con choferes con licencia, vehículos revisados y cinturón para todos." },
                ],
                apoyo: "Choferes con licencia, vehículos revisados y cinturón para todos",
                explica: "Prevenir: el chofer tiene licencia y el vehículo, su revisión; reaccionar es averiguarlo después del accidente.",
              },
              {
                tipo: "situacion",
                pregunta: "Un niño es alérgico a una comida. ¿Cómo cuidas su salud?",
                opciones: [
                  { texto: "Con su ficha médica de alergias y el permiso de sus padres.", bien: true, explica: "La salud se cuida con fichas médicas con las alergias y los permisos firmados por los padres." },
                  { texto: "Preguntándole al niño ese día, al llegar al parque, qué no puede comer.", explica: "Prevenir es pedir los permisos médicos antes; no se averigua en el momento." },
                  { texto: "Buscando el teléfono de sus padres solo si algo le pasa en el paseo.", explica: "Prevenir: se piden los permisos médicos antes; reaccionar: se buscan los teléfonos de los padres durante la emergencia." },
                ],
                apoyo: "Fichas médicas con las alergias y los permisos firmados por los padres",
                explica: "Prevenir es pedir antes las fichas médicas con las alergias y los permisos firmados por los padres.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo organizas la supervisión de los niños?",
                opciones: [
                  { texto: "Dos adultos con cada grupo, y nadie a solas con un menor.", bien: true, explica: "Así se cuida la supervisión: dos adultos con cada grupo y nadie a solas con un menor." },
                  { texto: "Un solo adulto para todos, porque estos niños se portan muy bien.", explica: "La supervisión pide dos adultos con cada grupo y nadie a solas con un menor." },
                  { texto: "Que los niños grandes cuiden a los pequeños mientras se hace la comida.", explica: "La supervisión la hacen los adultos: dos con cada grupo y nadie a solas con un menor." },
                ],
                apoyo: "Dos adultos con cada grupo y nadie a solas con un menor",
                explica: "La supervisión pide dos adultos con cada grupo y nadie a solas con un menor.",
              },
              {
                tipo: "explica",
                apoyo: "El plan con el hospital cercano y los teléfonos de los padres",
                clave: {
                  id: "pr-liderazgo-administracion-1-5-a5-2",
                  tipo: "corta",
                  pregunta: "Escribe cómo reducirás el riesgo del río y qué tendrá tu plan de emergencia.",
                  ideas: [
                    { id: "rio", peso: 50, texto: "Entrar al agua solo con un salvavidas presente y con dos adultos mirando.", formas: ["salvavidas", "dos adultos mirando", "adultos mirando", "con dos adultos"] },
                    { id: "plan", peso: 50, texto: "El plan de emergencia, con el hospital más cercano, los teléfonos de los padres y quién llama a quién.", formas: ["hospital", "telefonos de los padres", "telefonos", "quien llama"] },
                  ],
                  modelo: "En el río, los niños solo entrarán al agua con un salvavidas presente y con dos adultos mirando. El plan de emergencia tendrá el hospital más cercano, los teléfonos de los padres y quién llama a quién.",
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
            apoyo: "La fe no nos hace descuidados: el sabio ve el peligro y se prepara",
            ref: "Proverbios 22:3; Lucas 14:28",
            clave: {
              id: "pr-liderazgo-administracion-1-5-a6-1",
              tipo: "corta",
              pregunta: "Con Proverbios 22:3 y Lucas 14:28, explica por qué la iglesia prevé los riesgos.",
              ideas: [
                { id: "avisado", peso: 40, texto: "El avisado ve el mal y se esconde, pero los simples pasan y reciben el daño.", formas: ["el avisado", "avisado ve", "ve el mal", "se esconde", "los simples", "reciben el dano", "ve el peligro"] },
                { id: "calcula", peso: 30, texto: "El que edifica una torre se sienta primero y calcula los gastos.", formas: ["calcul*", "los gastos", "se sienta primero", "una torre"] },
                { id: "amar", peso: 30, texto: "La fe no nos hace descuidados: prever es una forma de amar a las personas.", formas: ["forma de amar", "amar a las personas", "no nos hace descuidados", "no hace descuidados", "se prepara", "prepararse", "nos preparamos"] },
              ],
              modelo: "Porque el avisado ve el mal y se esconde, pero los simples pasan y reciben el daño. El que edifica una torre se sienta primero y calcula los gastos. La fe no nos hace descuidados: prever es una forma de amar a las personas.",
            },
          },
          {
            apoyo: "Prever también es una forma de amar",
            ref: "Proverbios 22:3",
            clave: {
              id: "pr-liderazgo-administracion-1-5-a6-2",
              tipo: "corta",
              pregunta: "Un hermano dice: Si tenemos fe, no hace falta pensar en riesgos ni en seguros. ¿Qué le respondes?",
              ideas: [
                { id: "fe", peso: 50, texto: "La fe no nos hace descuidados: el sabio ve el peligro y se prepara, como el avisado que ve el mal.", formas: ["no nos hace descuidados", "no hace descuidados", "ve el peligro", "ve el mal", "se prepara", "el avisado"] },
                { id: "amar", peso: 50, texto: "Prever los riesgos es una forma de amar a las personas.", formas: ["forma de amar", "amar a las personas", "amor a las personas", "amor por las personas", "cuidar a las personas", "proteger a las personas"] },
              ],
              modelo: "Le respondo que la fe no nos hace descuidados: el sabio ve el peligro y se prepara, como el avisado que ve el mal y se esconde. Prever los riesgos es una forma de amar a las personas.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Los procesos y los manuales
    "liderazgo-administracion-1-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Además de enseñar las leyes, ¿qué le aconsejó Jetro a Moisés mostrarle al pueblo?", reverso: "El camino por donde debían andar y lo que habían de hacer.", apoyo: "Jetro le aconsejó a Moisés enseñar las ordenanzas y mostrar el camino y lo que había que hacer" },
              { frente: "¿Qué refleja el orden en la iglesia?", reverso: "Quién es Dios, que no es Dios de confusión, sino de paz.", apoyo: "El orden en la iglesia refleja quién es Dios" },
              { frente: "¿Qué son los procesos, según la lección?", reverso: "Una forma de edificar con sabiduría.", apoyo: "Los procesos son una forma de edificar con sabiduría" },
              { frente: "¿Qué pasa cuando la única persona que sabe hacer algo se enferma o se muda?", reverso: "Todo se detiene.", apoyo: "Cuando esa persona se enferma, se muda o se cansa, todo se detiene" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué permite un proceso escrito?", reverso: "Que otros sirvan con confianza y que la obra siga.", apoyo: "Un proceso escrito permite que otros sirvan con confianza y que la obra siga" },
              { frente: "¿Por qué funcionan las cosas en muchas iglesias?", reverso: "Porque una persona sabe cómo hacerlas.", apoyo: "En muchas iglesias, las cosas funcionan porque una persona sabe cómo hacerlas" },
              { frente: "¿Qué se hace con un proceso que ya no sirve?", reverso: "Se cambia.", apoyo: "Si un proceso ya no sirve, se cambia" },
              { frente: "¿Qué no reemplaza un procedimiento?", reverso: "Ni el amor ni el buen juicio.", apoyo: "Un procedimiento no reemplaza al amor ni al buen juicio" },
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
            consigna: "Una de estas frases sobre por qué se escriben los procesos tiene un error. Tócala.",
            frases: [
              "Jetro le aconsejó a Moisés mostrar al pueblo el camino y lo que había que hacer.",
              "Dios no es Dios de confusión, sino de paz, y el orden en la iglesia lo refleja.",
              "Con sabiduría se edifica la casa, y los procesos son una forma de hacerlo.",
              "Un proceso escrito hace que todo dependa de una sola persona.",
            ],
            malo: 3,
            correccion: "Un proceso escrito permite que otros sirvan con confianza y que la obra siga aunque falte una persona.",
            apoyo: "Un proceso escrito permite que la obra siga aunque falte una persona",
            ref: "Éxodo 18:20",
            explica: "Jetro aconsejó mostrar el camino y lo que había que hacer; Dios no es Dios de confusión, sino de paz; y con sabiduría se edifica la casa. Un proceso escrito no hace depender todo de una persona: permite que la obra siga aunque falte.",
          },
          {
            consigna: "Una de estas frases sobre los procesos de la iglesia tiene un error. Tócala.",
            frases: [
              "En muchas iglesias, las cosas funcionan porque una persona sabe cómo hacerlas.",
              "Cuando la única persona que sabe hacer una tarea se enferma o se muda, todo se detiene.",
              "Jetro le aconsejó a Moisés guardar en secreto lo que el pueblo debía hacer.",
              "Lo que se escribe, otros lo pueden continuar.",
            ],
            malo: 2,
            correccion: "Jetro le aconsejó a Moisés enseñar las ordenanzas y las leyes, y mostrar al pueblo el camino por donde debía andar y lo que había de hacer.",
            apoyo: "Jetro le aconsejó a Moisés enseñar las ordenanzas y mostrar el camino y lo que había que hacer",
            ref: "Éxodo 18:20",
            explica: "Jetro le aconsejó a Moisés enseñar y mostrar al pueblo lo que había que hacer, no guardarlo en secreto: lo que se escribe, otros lo pueden continuar, y la obra sigue aunque falte una persona.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Cómo se arma y se cuida el manual de la iglesia? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "manual", texto: "El manual de la iglesia", x: 50, y: 45 },
              { id: "contenido", texto: "Funciones, procedimientos y políticas", x: 50, y: 10 },
              { id: "consejo", texto: "El consejo", x: 12, y: 85 },
              { id: "servidores", texto: "Los que sirven", x: 50, y: 90 },
              { id: "anio", texto: "Cada año", x: 88, y: 85 },
            ],
            enlaces: [
              { de: "manual", a: "contenido", relacion: "junta en un solo lugar" },
              { de: "consejo", a: "manual", relacion: "lo aprueba" },
              { de: "manual", a: "servidores", relacion: "se les entrega a" },
              { de: "manual", a: "anio", relacion: "se revisa" },
            ],
            distractores: ["lo esconde", "se oculta a"],
            apoyo: "El manual junta las funciones, los procedimientos y las políticas, lo aprueba el consejo y se revisa cada año",
            explica: "El manual junta en un solo lugar las funciones de cada servidor, los procedimientos y las políticas de la iglesia; lo aprueba el consejo, se les entrega a los que sirven y se revisa cada año.",
          },
          {
            consigna: "¿Cómo se arma el procedimiento para reservar los espacios? Elige cómo se une cada idea con la otra.",
            nodos: [
              { id: "proc", texto: "El procedimiento para reservar", x: 50, y: 45 },
              { id: "problema", texto: "Dos ministerios llegaron el mismo sábado", x: 50, y: 8 },
              { id: "persona", texto: "Una persona y un suplente", x: 12, y: 85 },
              { id: "cultos", texto: "Los cultos y el calendario anual", x: 50, y: 92 },
              { id: "consejo", texto: "El consejo", x: 88, y: 85 },
            ],
            enlaces: [
              { de: "problema", a: "proc", relacion: "por eso se pidió" },
              { de: "proc", a: "persona", relacion: "nombra a" },
              { de: "proc", a: "cultos", relacion: "da prioridad a" },
              { de: "consejo", a: "proc", relacion: "lo aprueba" },
            ],
            distractores: ["lo improvisa", "lo esconde"],
            apoyo: "Paso 4, decidir qué tiene prioridad cuando dos piden lo mismo, como los cultos y las actividades del calendario anual",
            explica: "Dos ministerios llegaron el mismo sábado al salón, y por eso se pidió el procedimiento: nombra a una sola persona que lleva el calendario y a un suplente, da prioridad a los cultos y a las actividades del calendario anual, y lo aprueba el consejo.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que tiene un buen procedimiento.",
            texto: "Un buen procedimiento tiene un nombre y un [[propósito]], dice quién lo hace y quién lo [[aprueba]], y anota la fecha de la última [[revisión]].",
            distractores: ["secreto", "olvida", "excusa"],
            errores: {
              secreto: "Un buen procedimiento tiene un nombre y un propósito: para qué sirve.",
              olvida: "Un buen procedimiento dice quién lo hace y quién lo aprueba.",
              excusa: "Un buen procedimiento anota la fecha de la última revisión.",
            },
            apoyo: "Un buen procedimiento tiene nombre y propósito, responsables, pasos en orden, formularios, qué hacer si algo falla y la fecha de su revisión",
            explica: "Un buen procedimiento tiene un nombre y un propósito, dice quién lo hace y quién lo aprueba, trae los pasos en orden con palabras sencillas, los formularios o las listas que se usan, qué hacer si algo falla y la fecha de la última revisión.",
          },
          {
            consigna: "Completa cómo se escriben los pasos de un procedimiento.",
            texto: "Los pasos van en orden, con palabras [[sencillas]], con los formularios o las [[listas]] que se usan, y el procedimiento dice qué hacer si algo [[falla]] y a quién avisar.",
            distractores: ["difíciles", "excusas", "sobra"],
            errores: {
              "difíciles": "Los pasos se escriben en orden, con palabras sencillas.",
              excusas: "El procedimiento trae los formularios o las listas que se usan.",
              sobra: "El procedimiento dice qué hacer si algo falla y a quién avisar.",
            },
            apoyo: "Qué hacer si algo falla y a quién avisar",
            explica: "Un buen procedimiento trae los pasos en orden, con palabras sencillas, los formularios o las listas que se usan, y qué hacer si algo falla y a quién avisar.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Paso 6, revisarlo a los tres meses y corregir lo que no funcionó",
            situacion: "Eres el encargado de los espacios de tu iglesia. Hace tres meses el consejo aprobó el procedimiento para reservar el salón, y es hora de revisarlo.",
            escenas: [
              {
                id: "e1",
                narra: "Al revisarlo, ves que muchos líderes piden el salón con solo dos días de aviso.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Revisas con los líderes qué falló y corriges el procedimiento.", valor: 2, explica: "A los tres meses se revisa el procedimiento y se corrige lo que no funcionó.", siguiente: "e2" },
                  { texto: "Lo dejas igual: ya lo aprobó el consejo y no se puede cambiar nada.", valor: 0, explica: "Si un proceso ya no sirve, se cambia: se revisa y se corrige lo que no funcionó.", siguiente: "e1b" },
                  { texto: "Les recuerdas la regla a todos, sin preguntar por qué no la cumplen.", valor: 1, explica: "Recordar la regla ayuda, pero al revisar se busca lo que no funcionó y se corrige.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Al mes siguiente, dos ministerios vuelven a llegar al salón el mismo sábado.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Revisas el procedimiento y corriges lo que no funcionó.", valor: 2, explica: "Escrito, un proceso se puede mejorar; en la cabeza, los errores se repiten sin que nadie los vea.", siguiente: "e2" },
                  { texto: "Culpas a los líderes por no haber leído bien el procedimiento.", valor: 0, explica: "Al revisar se busca lo que no funcionó para corregirlo, no culpables.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Descubres que, cuando la encargada viajó, el suplente no tenía el calendario.",
                pregunta: "¿Cómo mejoras el proceso?",
                opciones: [
                  { texto: "Le das al suplente el calendario y los pasos por escrito.", valor: 2, explica: "El procedimiento nombra a una persona y a un suplente, y escrito, cualquier voluntario preparado puede hacerlo." },
                  { texto: "Quitas al suplente: mejor que una sola persona lo sepa todo.", valor: 0, explica: "En la cabeza, solo una persona sabe, y si falta, nadie puede." },
                  { texto: "Le pides a la encargada que no vuelva a viajar en todo el año.", valor: 0, explica: "Un proceso escrito permite que la obra siga aunque falte una persona." },
                ],
              },
              {
                id: "e3",
                narra: "Ya corregiste el procedimiento.",
                pregunta: "¿Qué haces después?",
                opciones: [
                  { texto: "Anotas la fecha de la revisión y lo explicas a los líderes.", valor: 2, explica: "Un buen procedimiento lleva la fecha de la última revisión, y se explica a todos los líderes." },
                  { texto: "Lo guardas en tu computadora, sin avisarle a nadie del cambio.", valor: 0, explica: "Un procedimiento se explica a todos los líderes; si no, cada uno lo hace a su manera." },
                  { texto: "Lo explicas a los líderes, pero sin anotar la fecha de la revisión.", valor: 1, explica: "Explicarlo está bien, pero un buen procedimiento también lleva la fecha de la última revisión." },
                ],
              },
            ],
          },
          {
            apoyo: "Un proceso escrito permite que la obra siga aunque falte una persona",
            situacion: "Solo el hermano Tomás sabía abrir y cerrar el templo: las luces, la alarma y las llaves. Se mudó a otra ciudad, y el domingo nadie sabía qué hacer.",
            escenas: [
              {
                id: "e1",
                narra: "El consejo te pide que esto no vuelva a pasar.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Escribes el procedimiento paso a paso, con palabras sencillas.", valor: 2, explica: "Un proceso escrito permite que la obra siga aunque falte una persona.", siguiente: "e2" },
                  { texto: "Le pides a Tomás que vuelva cada domingo a abrir y cerrar el templo.", valor: 0, explica: "Así todo sigue dependiendo de una persona: cuando esa persona se muda, todo se detiene.", siguiente: "e1b" },
                  { texto: "Buscas a otro hermano que se lo aprenda de memoria, como hacía Tomás.", valor: 1, explica: "Así vuelve a depender de una persona: escrito, cualquier voluntario preparado puede hacerlo.", siguiente: "e2" },
                ],
              },
              {
                id: "e1b",
                narra: "Tomás te dice que no puede viajar cada semana.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le pides que te explique los pasos, y los escribes.", valor: 2, explica: "Lo que se escribe, otros lo pueden continuar.", siguiente: "e2" },
                  { texto: "Dejas el templo abierto toda la semana, para no complicarte.", valor: 0, explica: "Así se pone en riesgo el templo: un proceso escrito permite que otros sirvan con confianza.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Ya tienes los pasos escritos.",
                pregunta: "¿Qué más le pones al procedimiento?",
                opciones: [
                  { texto: "Qué hacer si algo falla y a quién avisar.", valor: 2, explica: "Un buen procedimiento dice qué hacer si algo falla y a quién avisar." },
                  { texto: "Nada más: con los pasos en orden ya es más que suficiente.", valor: 1, explica: "Los pasos son lo central, pero un buen procedimiento también dice qué hacer si algo falla y a quién avisar." },
                  { texto: "Los nombres de los que se equivocaron el domingo pasado.", valor: 0, explica: "El procedimiento no busca culpables: dice quién lo hace, los pasos, qué hacer si algo falla y la fecha de su revisión." },
                ],
              },
              {
                id: "e3",
                narra: "El procedimiento está listo.",
                pregunta: "¿Qué haces con él?",
                opciones: [
                  { texto: "Lo presentas al consejo y preparas a otros voluntarios.", valor: 2, explica: "Se aprueba en el consejo y se explica a los que sirven: así cualquier voluntario preparado puede hacerlo." },
                  { texto: "Lo guardas en un cajón, por si algún día vuelve a hacer falta.", valor: 0, explica: "Un procedimiento sirve si los que sirven lo conocen: se aprueba en el consejo y se explica a todos." },
                  { texto: "Se lo das a un solo voluntario, para que nadie más se confunda.", valor: 1, explica: "Es un comienzo, pero si solo una persona sabe y falta, nadie puede: se prepara a otros voluntarios." },
                ],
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
            caso: "Un líder del consejo te dice: El procedimiento de las llaves ya no funciona, pero así lo aprobamos y no se debe tocar.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que si un proceso ya no sirve, se cambia, y se corrige lo que falló.", bien: true, explica: "Si un proceso ya no sirve, se cambia: se revisa y se corrige lo que no funcionó." },
              { texto: "Que tiene razón: un procedimiento aprobado ya no se puede cambiar nunca.", explica: "Escrito, un proceso se puede mejorar; si ya no sirve, se cambia." },
              { texto: "Que mejor dejen de usarlo, y que cada uno lo haga a su propia manera.", explica: "En la cabeza, cada uno lo hace a su manera; escrito, se hace igual cada vez y se puede mejorar." },
              { texto: "Que lo sigan usando así, aunque falle, y que nadie diga nada.", explica: "En la cabeza, los errores se repiten sin que nadie los vea; escrito, se puede mejorar." },
            ],
            apoyo: "Si un proceso ya no sirve, se cambia",
            explica: "Un procedimiento no reemplaza al buen juicio: escrito, se puede mejorar, y si un proceso ya no sirve, se cambia.",
          },
          {
            caso: "Los voluntarios del sonido te dicen: Cada domingo lo armamos distinto, cada uno a su manera, y siempre falta algo.",
            pregunta: "¿Qué les propones?",
            opciones: [
              { texto: "Escribir los pasos en orden y la lista de lo que se usa.", bien: true, explica: "Escrito, se hace igual cada vez: los pasos en orden y las listas que se usan." },
              { texto: "Que cada uno siga a su manera, porque así todos aprenden algo distinto.", explica: "En la cabeza, cada uno lo hace a su manera; escrito, se hace igual cada vez." },
              { texto: "Que lo arme siempre el mismo hermano, y que los demás solo miren.", explica: "Si solo una persona sabe y falta, nadie puede: un proceso escrito permite que otros sirvan con confianza." },
              { texto: "Que lleguen más temprano, sin cambiar nada de cómo lo hacen ahora.", explica: "Llegar temprano no corrige el problema: escrito, el proceso se hace igual cada vez y se puede mejorar." },
            ],
            apoyo: "Escrito: se hace igual cada vez. En la cabeza: cada uno lo hace a su manera",
            explica: "Un proceso escrito, con los pasos en orden y las listas que se usan, se hace igual cada vez, y si algo falla, se puede mejorar.",
          },
        ],
      },
      {
        id: "a7",
        objetivo: 0,
        pieza: "explica",
        versiones: [
          {
            apoyo: "Jetro le aconsejó a Moisés enseñar las ordenanzas y mostrar el camino y lo que había que hacer; Dios no es Dios de confusión, sino de paz, y con sabiduría se edifica la casa",
            ref: "Éxodo 18:20; 1 Corintios 14:33",
            clave: {
              id: "pr-liderazgo-administracion-1-6-a7-1",
              tipo: "corta",
              pregunta: "Con Éxodo 18:20 y 1 Corintios 14:33, explica por qué la iglesia escribe sus procesos.",
              ideas: [
                { id: "jetro", peso: 40, texto: "Jetro le aconsejó a Moisés enseñar las ordenanzas y mostrar al pueblo el camino y lo que había que hacer.", formas: ["jetro", "mostr* el camino", "mostr* al pueblo", "el camino por donde", "lo que (habia|hay|han|tenian|debian) (que|de) hacer", "ensen* las (ordenanzas|leyes)", "ordenanzas"] },
                { id: "paz", peso: 30, texto: "Dios no es Dios de confusión, sino de paz: el orden en la iglesia refleja quién es Dios.", formas: ["no es dios de confusion", "no es de confusion", "sino de paz", "de paz", "orden refleja", "refleja quien es dios"] },
                { id: "sigue", peso: 30, texto: "Un proceso escrito permite que otros sirvan con confianza y que la obra siga aunque falte una persona.", formas: ["la obra siga", "obra (siga|continue|sigue)", "falte una persona", "otros (sirvan|puedan|continuen|sigan)", "con confianza", "otros lo pueden continuar"] },
              ],
              errores: [
                { id: "confusion", texto: "Dios no es Dios de confusión, sino de paz.", formas: ["es dios de confusion"], anula: "paz" },
              ],
              modelo: "Jetro le aconsejó a Moisés enseñar las ordenanzas y mostrar al pueblo el camino y lo que había que hacer. Dios no es Dios de confusión, sino de paz, y el orden lo refleja. Un proceso escrito permite que la obra siga aunque falte una persona.",
            },
          },
          {
            apoyo: "Lo que se escribe, otros lo pueden continuar",
            ref: "Éxodo 18:20",
            clave: {
              id: "pr-liderazgo-administracion-1-6-a7-2",
              tipo: "corta",
              pregunta: "Una hermana que coordina un ministerio dice que no hace falta escribir nada, porque ella lo sabe hacer todo. ¿Qué le respondes?",
              ideas: [
                { id: "falta", peso: 50, texto: "Si ella se enferma, se muda o se cansa, todo se detiene; un proceso escrito permite que la obra siga.", formas: ["se enferma", "se muda", "se cansa", "todo se detiene", "se detiene", "la obra siga", "si (falta|faltara)", "falte una persona"] },
                { id: "otros", peso: 50, texto: "Lo que se escribe, otros lo pueden continuar: cualquier voluntario preparado puede hacerlo.", formas: ["otros lo pueden continuar", "otros (pueden|podran|puedan) (continuar|seguir|hacerlo|servir)", "cualquier voluntario", "con confianza", "otros sirvan"] },
              ],
              modelo: "Le respondo que si ella se enferma, se muda o se cansa, todo se detiene. Lo que se escribe, otros lo pueden continuar: con un proceso escrito, cualquier voluntario preparado puede hacerlo y la obra sigue.",
            },
          },
        ],
      },
    ],
  },
};
