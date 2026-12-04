/**
 * Las prácticas de la materia `intercesion-4` (especialidad Intercesión y oración): guerra espiritual bíblica y
 * equilibrada. Hechas solo con lo que dice cada lección (server/academia/contenido/intercesion-4.ts), con la guía de
 * docs/academia-practicas.md.
 *
 * Es un tema donde las iglesias difieren, así que solo se pregunta lo que la lección afirma, con su equilibrio. Ninguna
 * actividad pregunta si un creyente puede estar bajo el dominio de un demonio (la lección dice que los evangélicos
 * difieren) ni enseña técnicas de liberación: de esa área solo se practica lo que la lección pide a quien sirve en ella
 * (bajo la dirección de sus pastores, sin espectáculo, con respeto, nunca a solas con un menor y con el permiso de sus
 * padres) y que no todo problema es un demonio (las opciones buenas mandan al médico, a la consejería y al
 * acompañamiento). De los espíritus sobre las ciudades solo se practica el ejemplo de Daniel (no le habló al príncipe de
 * Persia ni trató de nombrarlo o de atarlo: oró a Dios con humildad) y que el modelo bíblico es orar a Dios. Nada toca
 * las maldiciones (la lección no las trata), y orar cada mañana pidiendo la armadura no se presenta como un error: la
 * lección dice que puede ayudar a recordarla, y lo que corrige es tomarla como fórmula.
 */
import type { PracticasMateria } from "./tipos";

export const PRACTICAS_INTERCESION_4: PracticasMateria = {
  materia: "intercesion-4",
  mision: {
    titulo: "Firmes, con los ojos en Cristo",
    intro:
      "Tu pastor te pidió preparar al equipo de intercesión para una vigilia de oración de la iglesia. En el equipo hay de todo: unos nunca piensan en el diablo y otros no piensan en otra cosa; alguien quiere insultar al enemigo, otro recita la armadura como una fórmula, y una madre te pide ayuda porque cree que su hijo tiene un demonio. Vas a enseñarles que la batalla es real pero el enemigo no son las personas, que se pelea desde la victoria de la cruz, que la armadura se vive, que primero hay que someterse a Dios, lo que hicieron Jesús y los apóstoles y los errores que hay que evitar. Repasa las seis lecciones para tener lista cada respuesta.",
    cierre:
      "Ya puedes guiar a tu equipo en una guerra espiritual bíblica y equilibrada: sin negar al enemigo ni obsesionarse con él, amando a las personas, peleando desde la victoria de Cristo, viviendo la armadura y orando en todo tiempo, sometidos a Dios y resistiendo con la Escritura, sin fórmulas ni espectáculo, bajo la dirección de los pastores y con humildad. La guerra espiritual bíblica mira más a Dios que al diablo.",
  },
  lecciones: {
    // ------------------------------------------------------------ 1. Una batalla real
    "intercesion-4-1": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según Efesios 6, ¿en qué fuerza se apoya el creyente para la batalla?", reverso: "En el Señor, y en el poder de su fuerza.", apoyo: "Pablo empieza por la fuerza correcta: «fortaleceos en el Señor, y en el poder de su fuerza»" },
              { frente: "¿Contra quiénes no es nuestra lucha?", reverso: "Contra sangre y carne: el enemigo no son las personas.", apoyo: "El enemigo no son las personas: no tenemos lucha contra sangre y carne" },
              { frente: "¿Cómo describe Pedro al diablo?", reverso: "Como león rugiente, que anda alrededor buscando a quien devorar.", apoyo: "«vuestro adversario el diablo, como león rugiente, anda alrededor buscando a quien devorar»" },
              { frente: "Frente al enemigo, ¿qué pide Pedro en lugar del pánico?", reverso: "Sobriedad y vigilancia.", apoyo: "Se enfrenta con sobriedad y vigilancia, no con pánico" },
            ],
          },
          {
            tarjetas: [
              { frente: "Según Juan 10:10, ¿para qué viene el ladrón?", reverso: "Para hurtar y matar y destruir.", apoyo: "«El ladrón no viene sino para hurtar y matar y destruir; yo he venido para que tengan vida, y para que la tengan en abundancia»" },
              { frente: "¿Quién es el centro de la batalla, según la lección?", reverso: "Cristo, que vino a dar vida en abundancia.", apoyo: "El centro es Cristo, que vino a dar vida en abundancia" },
              { frente: "¿Qué le abre puertas al enemigo, y qué se las cierra?", reverso: "El rencor se las abre; el perdón se las cierra.", apoyo: "El rencor le abre puertas al enemigo; el perdón se las cierra" },
              { frente: "¿Qué dos errores opuestos sobre los demonios señaló C. S. Lewis?", reverso: "No creer que existen, o interesarse en ellos de manera excesiva y malsana.", apoyo: "hay dos errores opuestos sobre los demonios: no creer que existen, o interesarse en ellos de una manera excesiva y malsana" },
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
            consigna: "Pedro describe al enemigo sin exagerar ni minimizar. ¿Qué anda haciendo el adversario? Toca las palabras que lo dicen.",
            texto: "vuestro adversario el diablo, como león rugiente, [[anda alrededor buscando a quien devorar]]",
            apoyo: "Pedro describe al enemigo sin exagerar ni minimizar",
            ref: "1 Pedro 5:8",
            explica: "Pedro describe un enemigo real: el adversario anda alrededor buscando a quien devorar. Por eso pide ser sobrios y velar, sin pánico.",
          },
          {
            consigna: "Jesús muestra el contraste entre el ladrón y él. ¿Para qué viene el ladrón? Toca las palabras que lo dicen.",
            texto: "El ladrón no viene sino para [[hurtar]] y [[matar]] y [[destruir]]; yo he venido para que tengan vida, y para que la tengan en abundancia",
            apoyo: "La batalla espiritual es real",
            ref: "Juan 10:10",
            explica: "El ladrón viene para hurtar y matar y destruir: la batalla es real. Pero el centro no es el ladrón, sino la vida en abundancia que Cristo da.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que enseña la lección sobre el enemigo y cómo se le resiste.",
            texto: "La batalla es [[real]]: el diablo anda como [[león]] rugiente, y se le resiste con [[sobriedad]] y vigilancia, no con pánico.",
            distractores: ["falsa", "cordero", "miedo"],
            errores: {
              falsa: "La Biblia enseña una batalla espiritual real.",
              cordero: "Pedro dice que el adversario anda «como león rugiente».",
              miedo: "Estar alerta no es vivir con miedo: se le resiste con sobriedad y vigilancia.",
            },
            apoyo: "Se enfrenta con sobriedad y vigilancia, no con pánico",
            ref: "1 Pedro 5:8-9",
            explica: "La batalla espiritual es real: el diablo anda como león rugiente. Pero se le resiste con sobriedad, vigilancia y fe, no con pánico.",
          },
          {
            consigna: "Completa el contraste que muestra Jesús en Juan 10:10.",
            texto: "El [[ladrón]] viene para hurtar, matar y [[destruir]], pero el centro no es él: es la [[vida]] que Cristo da.",
            distractores: ["amigo", "sanar", "muerte"],
            errores: {
              amigo: "Jesús habla del ladrón, que no viene sino para hurtar y matar y destruir.",
              sanar: "El ladrón no viene sino «para hurtar y matar y destruir».",
              muerte: "Jesús vino «para que tengan vida, y para que la tengan en abundancia».",
            },
            apoyo: "El centro no es el ladrón: es la vida que Cristo da",
            ref: "Juan 10:10",
            explica: "El ladrón viene para hurtar, matar y destruir, pero el centro no es el ladrón: es la vida en abundancia que Cristo da.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Una hermana del grupo de intercesión te dice: Mi vecina me hizo mucho daño. Quiero que oremos contra ella, porque es mi enemiga.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que su lucha no es contra su vecina: que la ame y la perdone, aunque le dolió.", bien: true, explica: "No tenemos lucha contra sangre y carne: a las personas las amamos, aun cuando nos hacen daño, y el perdón le cierra puertas al enemigo." },
              { texto: "Que tiene razón, y que oren para que a su vecina le vaya mal en todo lo que haga.", explica: "El enemigo no son las personas: no tenemos lucha contra sangre y carne." },
              { texto: "Que no ore por eso, y que mejor deje de hablarle a su vecina para siempre.", explica: "El rencor le abre puertas al enemigo; el perdón se las cierra." },
              { texto: "Que primero espere a que su vecina le pida perdón, y después ore por ella.", explica: "Perdonar es parte de la batalla: el rencor que se guarda mientras tanto le abre puertas al enemigo." },
            ],
            apoyo: "La batalla es real, pero el enemigo no son las personas: a las personas las amamos, aun cuando nos hacen daño",
            ref: "Efesios 6:12",
            explica: "No tenemos lucha contra sangre y carne: el enemigo no son las personas. A las personas las amamos, aun cuando nos hacen daño, y el perdón le cierra puertas al enemigo.",
          },
          {
            caso: "Un joven del equipo de oración te dice: El dueño de la tienda me trató muy mal. Ese hombre es mi enemigo; voy a declararle la guerra en oración.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que su lucha no es contra ese hombre, sino contra principados y potestades.", bien: true, explica: "La batalla es real, pero no tenemos lucha contra sangre y carne: a las personas las amamos, aun cuando nos hacen daño." },
              { texto: "Que sí: que ore contra ese hombre hasta que cierre su tienda y se vaya del barrio.", explica: "El enemigo no son las personas: no tenemos lucha contra sangre y carne." },
              { texto: "Que no lo vuelva a saludar y le guarde rencor, para que no lo trate así otra vez.", explica: "El rencor le abre puertas al enemigo; el perdón se las cierra." },
              { texto: "Que eso no tiene nada que ver con la fe, y que no lo lleve a la oración.", explica: "Perdonar es parte de la batalla espiritual, y a las personas las amamos, aun cuando nos hacen daño." },
            ],
            apoyo: "El enemigo no son las personas: no tenemos lucha contra sangre y carne",
            ref: "Efesios 6:12",
            explica: "La batalla es real, pero no es contra sangre y carne, sino contra principados y potestades. A las personas las amamos, aun cuando nos hacen daño.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es negar al enemigo, obsesionarse con él o vivir despierto y firme? Lleva cada frase a su grupo.",
            grupos: ["Negar al enemigo", "Obsesionarse con él", "Vivir despierto y firme"],
            frases: [
              { texto: "Decir que el diablo es un cuento de antes", grupo: 0 },
              { texto: "Creer que no hay ninguna batalla espiritual", grupo: 0 },
              { texto: "No pensar en otra cosa que en el diablo", grupo: 1 },
              { texto: "Interesarse en los demonios de manera malsana", grupo: 1 },
              { texto: "Hablar del diablo en cada conversación", grupo: 1 },
              { texto: "Ser sobrio y velar, sin pánico", grupo: 2 },
              { texto: "Resistir al diablo firme en la fe", grupo: 2 },
              { texto: "Tener los ojos puestos en Cristo", grupo: 2 },
            ],
            apoyo: "hay dos errores opuestos sobre los demonios: no creer que existen, o interesarse en ellos de una manera excesiva y malsana",
            ref: "1 Pedro 5:8-9",
            explica: "Un error es no creer que el enemigo existe; el otro, interesarse en él de una manera excesiva y malsana. La Biblia nos libra de los dos: estar despiertos y firmes, con los ojos puestos en Cristo.",
          },
          {
            consigna: "¿Es descuido, obsesión o lo que pide la Biblia? Lleva cada frase a su grupo.",
            grupos: ["El descuido", "La obsesión", "Lo que pide la Biblia"],
            frases: [
              { texto: "Creer que los demonios no existen", grupo: 0 },
              { texto: "Vivir como si no hubiera ninguna batalla", grupo: 0 },
              { texto: "Interesarse demasiado en los demonios", grupo: 1 },
              { texto: "Pensar en el diablo más que en Cristo", grupo: 1 },
              { texto: "Estar alerta, sin vivir con miedo", grupo: 2 },
              { texto: "Velar y resistir firmes en la fe", grupo: 2 },
              { texto: "Mirar a Cristo, que vino a dar vida", grupo: 2 },
            ],
            apoyo: "Estar alerta no es vivir con miedo: es vivir despierto",
            ref: "1 Pedro 5:8-9",
            explica: "El descuido niega al enemigo y la obsesión no piensa en otra cosa. La Biblia nos llama a estar despiertos y firmes, con los ojos puestos en Cristo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre cómo se enfrenta al enemigo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Pedro describe al enemigo sin exagerar ni minimizar.", verdad: true, explica: "Lo describe como león rugiente que anda buscando a quien devorar, y pide sobriedad, no pánico.", apoyo: "Pedro describe al enemigo sin exagerar ni minimizar", ref: "1 Pedro 5:8" },
              { texto: "Estar alerta es lo mismo que vivir con miedo.", verdad: false, explica: "Estar alerta no es vivir con miedo: es vivir despierto.", apoyo: "Estar alerta no es vivir con miedo: es vivir despierto" },
              { texto: "La Biblia nos libra de los dos errores opuestos sobre los demonios.", verdad: true, explica: "Ni negar que existen, ni interesarse en ellos de una manera excesiva y malsana: la Biblia nos libra de los dos.", apoyo: "La Biblia nos libra de los dos" },
            ],
          },
          {
            consigna: "Sobre los dos errores opuestos: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Para no obsesionarse con el diablo, lo mejor es negar que existe.", verdad: false, explica: "Negar al enemigo es el otro error: la Biblia enseña una batalla espiritual real.", apoyo: "La batalla espiritual es real" },
              { texto: "Al diablo se le resiste con sobriedad, vigilancia y fe.", verdad: true, explica: "Pedro dice: «Sed sobrios, y velad» y «resistid firmes en la fe».", apoyo: "se le resiste con sobriedad, vigilancia y fe, sin negarlo ni obsesionarse con él", ref: "1 Pedro 5:8-9" },
              { texto: "Interesarse en los demonios de manera excesiva hace más fuerte la fe.", verdad: false, explica: "Interesarse en ellos de una manera excesiva y malsana es uno de los dos errores opuestos.", apoyo: "o interesarse en ellos de una manera excesiva y malsana" },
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
            apoyo: "La batalla es real, pero el enemigo no son las personas: a las personas las amamos, aun cuando nos hacen daño",
            ref: "Efesios 6:12",
            clave: {
              id: "pr-intercesion-4-1-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el creyente no trata a las personas como su enemigo, y qué hace cuando alguien le hace daño?",
              ideas: [
                { id: "sangre", peso: 40, texto: "No tenemos lucha contra sangre y carne, sino contra principados y potestades: el enemigo no son las personas.", formas: ["sangre y carne", "principados", "potestades", "enemigo no (son|es)", "no (son|es) (las|la) persona*", "no es contra (las|la) persona*", "no (luchamos|peleamos) contra (las|la) persona*"] },
                { id: "amar", peso: 30, texto: "A las personas las amamos, aun cuando nos hacen daño.", formas: ["(amamos|amar|ama|amo|aman|amemos|amarl*|amand*)", "con amor", "les (tenemos|tiene) amor"] },
                { id: "perdon", peso: 30, texto: "Las perdona: el perdón le cierra puertas al enemigo, y el rencor se las abre.", formas: ["(perdon|perdonar|perdonamos|perdonarlo|perdonarla|perdonarlos|perdonarlas|perdonarle|perdonan|perdonemos|perdonando)", "cierra* (la|las) puerta*", "le cierra puertas"] },
              ],
              errores: [
                { id: "enemigas", texto: "El enemigo no son las personas: no tenemos lucha contra sangre y carne.", formas: ["(las|esas) personas son (el|nuestro|nuestros|su|sus|mis) enemig*", "orar contra (ella|el|ellos|ellas|esa|ese)", "(son|es) (nuestro|nuestros|su|sus) enemig*"], anula: "sangre" },
                { id: "rencor", texto: "El rencor le abre puertas al enemigo; el perdón se las cierra.", formas: ["guard* rencor", "guardarle rencor", "vengar*", "venganza"], anula: "perdon" },
              ],
              modelo: "Porque no tenemos lucha contra sangre y carne, sino contra principados y potestades: el enemigo no son las personas. Cuando alguien nos hace daño, lo amamos y lo perdonamos, porque el perdón le cierra puertas al enemigo.",
            },
          },
          {
            apoyo: "Pablo enseña algo práctico: perdonar es parte de la batalla",
            ref: "2 Corintios 2:10-11",
            clave: {
              id: "pr-intercesion-4-1-a7-2",
              tipo: "corta",
              pregunta: "Un hermano del equipo de oración guarda rencor contra otro que lo ofendió, y dice que ese hermano es su enemigo. ¿Qué le enseñas?",
              ideas: [
                { id: "sangre", peso: 35, texto: "Su hermano no es el enemigo: no tenemos lucha contra sangre y carne.", formas: ["sangre y carne", "principados", "potestades", "no es (el|su|tu|nuestro) enemigo", "enemigo no (son|es)", "no (son|es) (las|la) persona*"] },
                { id: "perdonar", peso: 35, texto: "Perdonar es parte de la batalla, para que Satanás no gane ventaja.", formas: ["parte de la (batalla|guerra|lucha)", "ventaja", "maquinacion*", "(perdon|perdonar) es (parte|arma)"] },
                { id: "puertas", peso: 30, texto: "El rencor le abre puertas al enemigo; el perdón se las cierra.", formas: ["puerta*", "(da|dar|darle|deja|dejar|abre|abrir) (lugar|terreno)"] },
              ],
              modelo: "Le enseño que su hermano no es el enemigo, porque no tenemos lucha contra sangre y carne. Perdonar es parte de la batalla, para que Satanás no gane ventaja, y el rencor le abre puertas al enemigo.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 2. La victoria de Cristo
    "intercesion-4-2": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Pelea el creyente para ganar la victoria?", reverso: "No: pelea desde la victoria que Cristo ya ganó.", apoyo: "El creyente no pelea para ganar la victoria: pelea desde la victoria que Cristo ya ganó" },
              { frente: "¿Qué hizo Cristo en la cruz con los principados y las potestades?", reverso: "Los despojó, los exhibió públicamente y triunfó sobre ellos.", apoyo: "En la cruz, Cristo despojó a los principados y a las potestades" },
              { frente: "¿Qué fue en realidad lo que parecía la derrota de Jesús?", reverso: "La derrota del enemigo.", apoyo: "Lo que parecía la derrota de Jesús fue la derrota del enemigo" },
              { frente: "Según 1 Juan 3:8, ¿para qué apareció el Hijo de Dios?", reverso: "Para deshacer las obras del diablo.", apoyo: "Jesús vino para deshacer las obras del diablo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Es Satanás un dios igual a Dios?", reverso: "No: es una criatura.", apoyo: "Satanás es una criatura, no un dios igual a Dios" },
              { frente: "¿Por medio de quién fueron creados también los poderes espirituales?", reverso: "Por medio de Cristo: todo fue creado por él y para él.", apoyo: "Todo fue creado por Cristo, también los poderes espirituales" },
              { frente: "¿De qué potestad fue librado el que está en Cristo?", reverso: "De la potestad de las tinieblas.", apoyo: "El creyente fue librado de la potestad de las tinieblas" },
              { frente: "Según 1 Juan 4:4, ¿por qué el creyente no vive con miedo?", reverso: "Porque mayor es el que está en él que el que está en el mundo.", apoyo: "Por eso el creyente no vive con miedo: «mayor es el que está en vosotros, que el que está en el mundo»" },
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
            consigna: "Pablo dice qué hizo Cristo en la cruz con los principados y las potestades. Toca las tres acciones de Cristo.",
            texto: "[[despojando]] a los principados y a las potestades, los [[exhibió]] públicamente, [[triunfando]] sobre ellos en la cruz",
            apoyo: "En la cruz, Cristo los venció",
            ref: "Colosenses 2:15",
            explica: "En la cruz, Cristo despojó a los principados y a las potestades, los exhibió públicamente y triunfó sobre ellos: lo que parecía la derrota de Jesús fue la derrota del enemigo.",
          },
          {
            consigna: "Juan resume para qué vino Jesús. ¿Para qué apareció el Hijo de Dios? Toca las palabras que lo dicen.",
            texto: "Para esto apareció el Hijo de Dios, [[para deshacer las obras del diablo]]",
            apoyo: "Jesús vino para deshacer las obras del diablo",
            ref: "1 Juan 3:8",
            explica: "El Hijo de Dios apareció para deshacer las obras del diablo. Por eso el creyente no pelea para ganar: pelea desde la victoria de Cristo.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que enseña la lección sobre la victoria de la cruz.",
            texto: "En la [[cruz]], Cristo [[despojó]] a los principados y a las potestades, y el creyente ya no pelea para ganar, sino desde su [[victoria]].",
            distractores: ["tumba", "obedeció", "derrota"],
            errores: {
              tumba: "Cristo triunfó sobre ellos «en la cruz».",
              "obedeció": "Cristo no los obedeció: los despojó y triunfó sobre ellos.",
              derrota: "Lo que parecía la derrota de Jesús fue la derrota del enemigo: el creyente pelea desde la victoria.",
            },
            apoyo: "No peleamos para ganar: peleamos desde la victoria de Cristo",
            ref: "Colosenses 2:15",
            explica: "En la cruz, Cristo despojó a los principados y a las potestades y triunfó sobre ellos. Por eso el creyente no pelea para ganar: pelea desde la victoria de Cristo.",
          },
          {
            consigna: "Completa lo que dice Hebreos 2:14-15 sobre la obra de Jesús.",
            texto: "Jesús se hizo [[hombre]] para destruir por medio de la muerte al [[diablo]], y para librar a los que vivían con [[temor]] de la muerte.",
            distractores: ["ángel", "pecador", "gozo"],
            errores: {
              "ángel": "Jesús se hizo hombre (Hebreos 2:14).",
              pecador: "Jesús vino a destruir «al que tenía el imperio de la muerte, esto es, al diablo».",
              gozo: "Jesús vino a librar a los que vivían «sujetos a servidumbre» por el temor de la muerte.",
            },
            apoyo: "Jesús se hizo hombre «para destruir por medio de la muerte al que tenía el imperio de la muerte, esto es, al diablo»",
            ref: "Hebreos 2:14-15",
            explica: "Jesús se hizo hombre para destruir por medio de la muerte al diablo, que tenía el imperio de la muerte, y para librarnos del temor de la muerte.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "error",
        versiones: [
          {
            consigna: "Una de estas frases sobre Satanás tiene un error. Tócala.",
            frases: [
              "Todo fue creado por Cristo, también los poderes espirituales.",
              "Satanás es un dios tan poderoso como Dios.",
              "No hay dos fuerzas iguales en guerra: hay un Creador y criaturas.",
              "Cristo triunfó sobre los principados en la cruz.",
            ],
            malo: 1,
            correccion: "Satanás es una criatura, no un dios igual a Dios.",
            apoyo: "Satanás es una criatura, no un dios igual a Dios",
            ref: "Colosenses 1:16",
            explica: "Todo fue creado por medio de Cristo y para él, también los tronos, los dominios, los principados y las potestades. No hay dos fuerzas iguales en guerra: hay un Creador y criaturas.",
          },
          {
            consigna: "Una de estas frases sobre el Creador y las criaturas tiene un error. Tócala.",
            frases: [
              "Satanás es una criatura.",
              "Los principados y las potestades fueron creados por medio de Cristo.",
              "En la guerra espiritual luchan dos fuerzas iguales.",
              "Mayor es el que está en el creyente que el que está en el mundo.",
            ],
            malo: 2,
            correccion: "No hay dos fuerzas iguales en guerra: hay un Creador y criaturas.",
            apoyo: "No hay dos fuerzas iguales en guerra: hay un Creador y criaturas",
            ref: "Colosenses 1:16",
            explica: "Satanás no es un dios igual a Dios: todo fue creado por medio de Cristo y para él, también los poderes espirituales.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "relaciona",
        versiones: [
          {
            consigna: "Une cada pasaje con lo que le asegura al creyente que está en Cristo.",
            pares: [
              ["Colosenses 1:13", "Dios lo libró de las tinieblas y lo trasladó al reino de su Hijo"],
              ["1 Juan 4:4", "Mayor es el que está en él que el que está en el mundo"],
              ["Hebreos 2:15", "Jesús lo libró de la servidumbre del temor de la muerte"],
              ["Colosenses 2:15", "Cristo ya triunfó sobre los principados en la cruz"],
            ],
            apoyo: "La seguridad del creyente",
            ref: "Colosenses 1:13",
            explica: "El creyente fue librado de la potestad de las tinieblas y trasladado al reino del Hijo; mayor es el que está en él; Jesús lo libró del temor de la muerte; y Cristo ya triunfó en la cruz.",
          },
          {
            consigna: "Une cada miedo con la verdad de la lección que le responde.",
            pares: [
              ["Siento que no salí del reino de las tinieblas", "Dios me trasladó al reino de su amado Hijo"],
              ["Siento que el enemigo es más fuerte que yo", "Mayor es el que está en mí que el que está en el mundo"],
              ["Me da miedo la muerte", "Jesús vino a librar a los que vivían con temor de la muerte"],
              ["Creo que tengo que ganar la batalla por mi cuenta", "Peleo desde la victoria que Cristo ya ganó"],
            ],
            apoyo: "El creyente fue trasladado al reino del Hijo y pelea desde la victoria",
            ref: "1 Juan 4:4",
            explica: "El que está en Cristo cambió de reino; mayor es el que está en él; Jesús vino a librarnos del temor de la muerte; y el creyente pelea desde la victoria de Cristo.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "Por eso el creyente no vive con miedo: «mayor es el que está en vosotros, que el que está en el mundo»",
            ref: "1 Juan 4:4",
            situacion: "Eres parte del equipo de intercesión de tu iglesia. Rosa, una hermana nueva del equipo, llega asustada a la reunión de oración.",
            escenas: [
              {
                id: "e1",
                narra: "Rosa te dice: Tengo miedo de orar contra el mal, porque el diablo se puede vengar de mí.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que Cristo ya triunfó en la cruz, y mayor es el que está en ella.", valor: 2, explica: "En la cruz, Cristo despojó a los principados y a las potestades; por eso el creyente no vive con miedo: mayor es el que está en vosotros.", siguiente: "e2" },
                  { texto: "Que ore con el grupo, aunque no le expliques nada de la victoria de Cristo.", valor: 1, explica: "Orar juntos está bien, pero le falta saber que pelea desde la victoria de Cristo: esa es la diferencia entre el miedo y la firmeza.", siguiente: "e2" },
                  { texto: "Que ore en voz baja, para que el diablo no la escuche ni se dé cuenta.", valor: 0, explica: "El creyente no ora con miedo: pelea desde la victoria que Cristo ya ganó.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Rosa ora en voz baja, pero sigue temblando y dice que el diablo es muy fuerte.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Le lees Colosenses 2:15: en la cruz, Cristo despojó a los principados.", valor: 2, explica: "En la cruz, Cristo los venció: lo que parecía la derrota de Jesús fue la derrota del enemigo.", siguiente: "e2" },
                  { texto: "Le dices que el diablo y Dios son dos fuerzas iguales que están en guerra.", valor: 0, explica: "No hay dos fuerzas iguales en guerra: hay un Creador y criaturas.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Una semana después, Rosa pregunta: ¿Y si el diablo es tan poderoso como Dios?",
                pregunta: "¿Qué le explicas?",
                opciones: [
                  { texto: "Que Satanás es una criatura, y no un dios igual a Dios.", valor: 2, explica: "Todo fue creado por medio de Cristo y para él, también los poderes espirituales: hay un Creador y criaturas." },
                  { texto: "Que Dios es más fuerte, aunque no sabes explicarle bien por qué.", valor: 1, explica: "Es verdad que Dios es mayor, y la lección lo explica: Satanás es una criatura, no un dios igual a Dios." },
                  { texto: "Que nadie sabe cuál de los dos va a ganar la guerra al final.", valor: 0, explica: "No hay dos fuerzas iguales en guerra: Cristo ya triunfó en la cruz." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, Rosa te pregunta cómo orar desde ahora por su familia.",
                pregunta: "¿Qué le aconsejas?",
                opciones: [
                  { texto: "Que ore con firmeza, desde la victoria que Cristo ya ganó.", valor: 2, explica: "El creyente no pelea para ganar la victoria: pelea desde la victoria que Cristo ya ganó." },
                  { texto: "Que ore mucho, como si la victoria dependiera de cuánto ora ella.", valor: 1, explica: "Orar mucho es bueno, pero no peleamos para ganar: peleamos desde la victoria de Cristo." },
                  { texto: "Que ore con miedo, porque nunca se sabe lo que puede pasar.", valor: 0, explica: "El creyente no vive con miedo: mayor es el que está en vosotros." },
                ],
              },
            ],
          },
          {
            apoyo: "El que está en Cristo cambió de reino",
            ref: "Colosenses 1:13",
            situacion: "Diriges la oración de los jóvenes de tu iglesia. Marcos, que conoció a Cristo hace poco, dice que le tiene miedo al diablo y a la muerte.",
            escenas: [
              {
                id: "e1",
                narra: "Marcos te dice: Siento que el diablo es más fuerte que yo.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que mayor es el que está en él que el que está en el mundo.", valor: 2, explica: "Por eso el creyente no vive con miedo: «mayor es el que está en vosotros, que el que está en el mundo».", siguiente: "e2" },
                  { texto: "Que no se preocupe y que no piense más en el diablo ni en la muerte.", valor: 1, explica: "No obsesionarse está bien, pero le falta la razón para no temer: mayor es el que está en vosotros.", siguiente: "e2" },
                  { texto: "Que tiene razón, y que por eso evite orar por cosas difíciles.", valor: 0, explica: "El creyente no vive con miedo: pelea desde la victoria que Cristo ya ganó.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Marcos deja de orar por su familia, porque teme provocar al enemigo.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Le explicas que Jesús vino para deshacer las obras del diablo.", valor: 2, explica: "«Para esto apareció el Hijo de Dios, para deshacer las obras del diablo». El creyente pelea desde esa victoria.", siguiente: "e2" },
                  { texto: "Le dices que hace bien, porque es mejor no molestar nunca al diablo.", valor: 0, explica: "El creyente no pelea para ganar la victoria: pelea desde la victoria que Cristo ya ganó.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Marcos pregunta: ¿Y la muerte? Me da mucho miedo morir.",
                pregunta: "¿Qué le explicas?",
                opciones: [
                  { texto: "Que Jesús vino a librar a los que vivían con temor de la muerte.", valor: 2, explica: "Jesús se hizo hombre para destruir al que tenía el imperio de la muerte y librar a los que vivían «sujetos a servidumbre» por el temor de la muerte." },
                  { texto: "Que mejor no hable de la muerte, porque es un tema que da mucho miedo.", valor: 1, explica: "Es un tema que asusta, pero la lección da la respuesta: Jesús vino a librarnos del temor de la muerte." },
                  { texto: "Que el diablo todavía tiene el imperio de la muerte sobre él.", valor: 0, explica: "Jesús se hizo hombre «para destruir por medio de la muerte al que tenía el imperio de la muerte, esto es, al diablo»." },
                ],
              },
              {
                id: "e3",
                narra: "Marcos pregunta: Entonces, ¿de qué reino soy ahora?",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que Dios lo trasladó al reino de su amado Hijo.", valor: 2, explica: "Dios «nos ha librado de la potestad de las tinieblas, y trasladado al reino de su amado Hijo»." },
                  { texto: "Que sigue en el reino de las tinieblas hasta que gane la batalla.", valor: 0, explica: "El que está en Cristo cambió de reino, y no pelea para ganar: pelea desde la victoria." },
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
            apoyo: "Satanás es una criatura, no un dios igual a Dios",
            ref: "Colosenses 1:16",
            clave: {
              id: "pr-intercesion-4-2-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué decimos que en la guerra espiritual no hay dos fuerzas iguales?",
              ideas: [
                { id: "criatura", peso: 50, texto: "Satanás es una criatura, no un dios igual a Dios.", formas: ["criatura*", "fue creado", "es creado", "creado por (dios|cristo|el)", "no es (un|como) dios", "no es igual a dios"] },
                { id: "creador", peso: 50, texto: "Todo fue creado por medio de Cristo, también los poderes espirituales: hay un Creador y criaturas.", formas: ["todo fue creado", "por medio de (el|cristo)", "creado por (medio|cristo)", "un creador", "el creador", "poderes espirituales", "principados", "potestades", "tronos", "dominios"] },
              ],
              errores: [
                { id: "iguales", texto: "No hay dos fuerzas iguales en guerra: Satanás es una criatura.", formas: ["(son|hay) dos fuerzas iguales", "tan (poderoso|fuerte) como dios", "igual de (poderoso|fuerte)", "(satanas|diablo) es (un|otro) dios"], anula: "criatura" },
              ],
              modelo: "Porque Satanás es una criatura, no un dios igual a Dios. Todo fue creado por medio de Cristo y para él, también los principados y las potestades: no hay dos fuerzas iguales en guerra, sino un Creador y criaturas.",
            },
          },
          {
            apoyo: "No hay dos fuerzas iguales en guerra: hay un Creador y criaturas",
            ref: "Colosenses 1:16",
            clave: {
              id: "pr-intercesion-4-2-a7-2",
              tipo: "corta",
              pregunta: "Un hermano dice que Dios y el diablo son dos poderes iguales que pelean, y que nadie sabe quién ganará. ¿Qué le explicas?",
              ideas: [
                { id: "criatura", peso: 40, texto: "Satanás es una criatura, no un dios igual a Dios.", formas: ["criatura*", "fue creado", "es creado", "creado por (dios|cristo|el)", "no es (un|como) dios", "no es igual a dios"] },
                { id: "creador", peso: 30, texto: "Todo fue creado por Cristo, también los poderes espirituales.", formas: ["todo fue creado", "por medio de (el|cristo)", "creado por (medio|cristo)", "un creador", "el creador", "poderes espirituales", "principados", "potestades", "tronos", "dominios"] },
                { id: "cruz", peso: 30, texto: "Y en la cruz Cristo ya triunfó sobre los principados y las potestades.", formas: ["(en|desde) la cruz", "triunf*", "despoj*", "ya (gano|vencio)", "victoria", "vencio", "derrota del enemigo"] },
              ],
              errores: [
                { id: "iguales", texto: "No hay dos fuerzas iguales en guerra: Satanás es una criatura.", formas: ["(son|hay) dos (fuerzas|poderes) iguales", "tan (poderoso|fuerte) como dios", "igual de (poderoso|fuerte)", "(satanas|diablo) es (un|otro) dios"], anula: "criatura" },
              ],
              modelo: "Le explico que Satanás es una criatura, no un dios igual a Dios: todo fue creado por medio de Cristo, también los principados y las potestades. Y en la cruz Cristo ya triunfó sobre ellos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 3. La armadura de Dios
    "intercesion-4-3": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Para qué sirve la armadura de Dios?", reverso: "Para resistir en el día malo y estar firmes.", apoyo: "La armadura sirve para resistir «en el día malo, y habiendo acabado todo, estar firmes»" },
              { frente: "¿Desde dónde escribió Pablo sobre la armadura?", reverso: "Desde la prisión, quizás mirando a los soldados romanos.", apoyo: "Pablo escribió desde la prisión, quizás mirando a los soldados romanos que lo custodiaban" },
              { frente: "¿Qué significa el cinto de la verdad?", reverso: "Vivir en la verdad y sin mentira.", apoyo: "El cinto de la verdad: vivir en la verdad y sin mentira" },
              { frente: "¿Qué es la espada del Espíritu?", reverso: "La palabra de Dios, la única arma para atacar.", apoyo: "Y la única arma para atacar es «la espada del Espíritu, que es la palabra de Dios»" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué significa la coraza de justicia?", reverso: "Una vida recta, cubierta por la justicia de Cristo.", apoyo: "La coraza de justicia: una vida recta, cubierta por la justicia de Cristo" },
              { frente: "¿Qué significa el calzado del evangelio de la paz?", reverso: "Estar listos para anunciar a Cristo.", apoyo: "El calzado del evangelio de la paz: estar listos para anunciar a Cristo" },
              { frente: "¿Qué apaga el escudo de la fe?", reverso: "Los dardos de fuego del maligno: mentiras, acusaciones y tentaciones.", apoyo: "Con el escudo de la fe podemos «apagar todos los dardos de fuego del maligno»: las mentiras, las acusaciones y las tentaciones" },
              { frente: "¿Qué guarda el yelmo de la salvación?", reverso: "La mente, con la seguridad de ser de Cristo.", apoyo: "El yelmo de la salvación: la seguridad de ser de Cristo, que guarda la mente" },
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
            consigna: "Une cada pieza de la armadura con lo que significa.",
            pares: [
              ["El cinto de la verdad", "Vivir en la verdad y sin mentira"],
              ["La coraza de justicia", "Una vida recta, cubierta por la justicia de Cristo"],
              ["El calzado del evangelio de la paz", "Estar listos para anunciar a Cristo"],
              ["El escudo de la fe", "Confiar en Dios, que apaga los dardos del maligno"],
              ["El yelmo de la salvación", "La seguridad de ser de Cristo, que guarda la mente"],
            ],
            apoyo: "Las piezas de la armadura",
            ref: "Efesios 6:13-18",
            explica: "El cinto es vivir en la verdad; la coraza, una vida recta cubierta por la justicia de Cristo; el calzado, estar listos para anunciar a Cristo; el escudo, confiar en Dios; y el yelmo, la seguridad de ser de Cristo, que guarda la mente.",
          },
          {
            consigna: "Une cada manera de vivir con la pieza de la armadura que muestra.",
            pares: [
              ["Decir la verdad, aunque te cueste", "El cinto de la verdad"],
              ["Confiar en Dios cuando llegan las acusaciones", "El escudo de la fe"],
              ["Estar listo para hablar de Cristo a un vecino", "El calzado del evangelio de la paz"],
              ["Usar la palabra de Dios para atacar", "La espada del Espíritu"],
              ["Guardar la mente con la seguridad de ser de Cristo", "El yelmo de la salvación"],
            ],
            apoyo: "es una vida en Cristo, en la verdad, la justicia, el evangelio, la fe, la salvación y la Palabra",
            ref: "Efesios 6:14-17",
            explica: "Decir la verdad es el cinto; confiar en Dios ante las acusaciones, el escudo; estar listo para anunciar a Cristo, el calzado; la palabra de Dios es la espada; y la seguridad de ser de Cristo, el yelmo que guarda la mente.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que enseña la lección sobre el escudo y la espada.",
            texto: "Con el [[escudo]] de la fe se apagan los dardos del [[maligno]], y la única arma para [[atacar]] es la espada del Espíritu, que es la palabra de Dios.",
            distractores: ["yelmo", "hermano", "huir"],
            errores: {
              yelmo: "El yelmo de la salvación guarda la mente; con el escudo de la fe se apagan los dardos del maligno.",
              hermano: "El escudo de la fe apaga «todos los dardos de fuego del maligno»: las mentiras, las acusaciones y las tentaciones.",
              huir: "La espada del Espíritu es la única arma para atacar.",
            },
            apoyo: "Y la única arma para atacar es «la espada del Espíritu, que es la palabra de Dios»",
            ref: "Efesios 6:16-17",
            explica: "Con el escudo de la fe podemos apagar todos los dardos de fuego del maligno: las mentiras, las acusaciones y las tentaciones. Y la única arma para atacar es la espada del Espíritu, que es la palabra de Dios.",
          },
          {
            consigna: "Completa lo que significan tres piezas de la armadura.",
            texto: "El cinto es vivir en la [[verdad]], la coraza es una vida [[recta]] y el yelmo es la seguridad de ser de Cristo, que guarda la [[mente]].",
            distractores: ["duda", "cómoda", "casa"],
            errores: {
              duda: "El cinto de la verdad: vivir en la verdad y sin mentira.",
              "cómoda": "La coraza de justicia: una vida recta, cubierta por la justicia de Cristo.",
              casa: "El yelmo de la salvación: la seguridad de ser de Cristo, que guarda la mente.",
            },
            apoyo: "El yelmo de la salvación: la seguridad de ser de Cristo, que guarda la mente",
            ref: "Efesios 6:14-17",
            explica: "El cinto de la verdad es vivir en la verdad y sin mentira; la coraza de justicia, una vida recta cubierta por la justicia de Cristo; y el yelmo de la salvación, la seguridad de ser de Cristo, que guarda la mente.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es vivir la armadura o usarla como una fórmula? Lleva cada frase a su grupo.",
            grupos: ["Vivir la armadura", "Usarla como fórmula"],
            frases: [
              { texto: "Decir la verdad y no vivir en la mentira", grupo: 0 },
              { texto: "Llevar una vida recta, cubierta por Cristo", grupo: 0 },
              { texto: "Confiar en Dios cuando llegan las acusaciones", grupo: 0 },
              { texto: "Pedir cada mañana la armadura, y vivirla", grupo: 0, explica: "Orar pidiendo la armadura puede ayudar a recordarla, si se vive." },
              { texto: "Recitar las piezas cada mañana y seguir mintiendo", grupo: 1 },
              { texto: "Creer que las palabras protegen sin una vida en Cristo", grupo: 1 },
              { texto: "Repetir la oración de la armadura como algo mágico", grupo: 1 },
            ],
            apoyo: "Pero la armadura no es una fórmula de palabras: es una vida en Cristo, en la verdad, la justicia, el evangelio, la fe, la salvación y la Palabra",
            ref: "Efesios 6:13-18",
            explica: "Orar por la armadura puede ayudar a recordarla, pero no es una fórmula de palabras: es una vida en Cristo, en la verdad, la justicia, el evangelio, la fe, la salvación y la Palabra.",
          },
          {
            consigna: "¿Se vive la armadura o solo se recita? Lleva cada frase a su grupo.",
            grupos: ["Se vive", "Solo se recita"],
            frases: [
              { texto: "Estar listo para anunciar a Cristo", grupo: 0 },
              { texto: "Responder a la tentación con la palabra de Dios", grupo: 0 },
              { texto: "Guardar la mente en la seguridad de ser de Cristo", grupo: 0 },
              { texto: "Nombrar el cinto de la verdad, pero mentir en casa", grupo: 1 },
              { texto: "Pedir la armadura en voz alta y vivir sin rectitud", grupo: 1 },
              { texto: "Pensar que basta con decir las palabras correctas", grupo: 1 },
            ],
            apoyo: "La armadura no se recita: se vive",
            ref: "Efesios 6:13-18",
            explica: "La armadura no se recita: se vive. No es una fórmula de palabras, sino una vida en Cristo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un hermano del equipo de intercesión te dice: Cada mañana pido la armadura palabra por palabra. Con eso estoy protegido, aunque en el trabajo diga algunas mentiras.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que orar así le ayuda a recordarla, pero la armadura es vivir en Cristo y sin mentira.", bien: true, explica: "Orar por la armadura puede ayudar a recordarla, pero la armadura no es una fórmula de palabras: es una vida en Cristo, en la verdad y sin mentira." },
              { texto: "Que tiene razón: si dice bien todas las palabras, la armadura lo protege de todas formas.", explica: "La armadura no es una fórmula de palabras: es una vida en Cristo, en la verdad." },
              { texto: "Que deje de pedir la armadura cada mañana, porque orar así no sirve para nada en la batalla.", explica: "Orar cada mañana pidiendo la armadura puede ayudar a recordarla: el problema es tomarla como fórmula." },
              { texto: "Que la pida también en la noche, palabra por palabra, para estar todavía más protegido.", explica: "Repetir más las palabras no cambia nada: la armadura no se recita, se vive." },
            ],
            apoyo: "Muchos creyentes oran cada mañana pidiendo a Dios que los vista con su armadura, y eso puede ayudar a recordarla",
            ref: "Efesios 6:14",
            explica: "Orar por la armadura puede ayudar a recordarla, pero la armadura no es una fórmula de palabras: es una vida en Cristo, en la verdad y sin mentira.",
          },
          {
            caso: "Una joven que empieza a interceder te dice: Me enseñaron una oración de la armadura. ¿La tengo que decir exacta para que funcione?",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no es una fórmula: la armadura es una vida en Cristo, no palabras exactas.", bien: true, explica: "La armadura no es una fórmula de palabras: es una vida en Cristo, en la verdad, la justicia, el evangelio, la fe, la salvación y la Palabra." },
              { texto: "Que sí: si se equivoca en una sola palabra, la armadura ya no la va a proteger.", explica: "La armadura no es una fórmula de palabras: no depende de decirlas exactas." },
              { texto: "Que no la diga nunca, porque pedir la armadura en oración es una superstición.", explica: "Pedir a Dios la armadura puede ayudar a recordarla; lo que no es bíblico es tomarla como una fórmula." },
              { texto: "Que la diga tres veces seguidas cada mañana, así queda bien protegida todo el día.", explica: "Repetir las palabras no es la armadura: la armadura no se recita, se vive." },
            ],
            apoyo: "La armadura no se recita: se vive",
            ref: "Efesios 6:13-18",
            explica: "La armadura no es una fórmula de palabras: es una vida en Cristo, en la verdad, la justicia, el evangelio, la fe, la salvación y la Palabra.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre la armadura y la oración: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "La enseñanza de la armadura de Dios termina en la oración en todo tiempo.", verdad: true, explica: "Pablo termina con la oración: «orando en todo tiempo con toda oración y súplica en el Espíritu».", apoyo: "Y todo termina en la oración", ref: "Efesios 6:18" },
              { texto: "La guerra espiritual se pelea, sobre todo, de rodillas y por otros.", verdad: true, explica: "Así lo dice la lección: se pelea, sobre todo, de rodillas y por otros.", apoyo: "La guerra espiritual se pelea, sobre todo, de rodillas y por otros" },
              { texto: "Con la armadura puesta, el creyente ya no necesita orar.", verdad: false, explica: "La armadura se completa con la oración en todo tiempo por todos los santos.", apoyo: "se completa con la oración en todo tiempo por todos los santos" },
            ],
          },
          {
            consigna: "Sobre la oración en la batalla: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Según Efesios 6:18, el creyente ora solo por sí mismo y por su familia.", verdad: false, explica: "Pablo pide velar «con toda perseverancia y súplica por todos los santos».", apoyo: "velando en ello con toda perseverancia y súplica por todos los santos", ref: "Efesios 6:18" },
              { texto: "Pablo pide orar en todo tiempo con toda oración y súplica en el Espíritu.", verdad: true, explica: "Así termina el pasaje de la armadura: «orando en todo tiempo con toda oración y súplica en el Espíritu».", apoyo: "orando en todo tiempo con toda oración y súplica en el Espíritu", ref: "Efesios 6:18" },
              { texto: "La oración es para cuando la armadura ya no alcanza.", verdad: false, explica: "La oración no es lo último que queda: la guerra espiritual se pelea, sobre todo, de rodillas y por otros.", apoyo: "La guerra espiritual se pelea, sobre todo, de rodillas y por otros" },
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
            apoyo: "Y todo termina en la oración",
            ref: "Efesios 6:18",
            clave: {
              id: "pr-intercesion-4-3-a7-1",
              tipo: "corta",
              pregunta: "¿Cómo se relaciona la armadura de Dios con la oración, según Efesios 6:18?",
              ideas: [
                { id: "termina", peso: 40, texto: "La armadura termina y se completa con la oración en todo tiempo.", formas: ["termina (en|con) la oracion", "se completa", "complet*", "todo tiempo", "en todo momento", "siempre", "sin cesar"] },
                { id: "santos", peso: 30, texto: "Se ora por todos los santos: por otros.", formas: ["todos los santos", "por otros", "por los demas", "por (los|mis|sus|nuestros) hermanos", "por la iglesia", "interced*"] },
                { id: "rodillas", peso: 30, texto: "La guerra espiritual se pelea, sobre todo, de rodillas, velando con perseverancia.", formas: ["de rodillas", "rodilla*", "persever*", "velando", "velar"] },
              ],
              modelo: "La armadura termina en la oración: orando en todo tiempo con toda súplica en el Espíritu, y velando con perseverancia por todos los santos. La guerra espiritual se pelea, sobre todo, de rodillas y por otros.",
            },
          },
          {
            apoyo: "La guerra espiritual se pelea, sobre todo, de rodillas y por otros",
            ref: "Efesios 6:18",
            clave: {
              id: "pr-intercesion-4-3-a7-2",
              tipo: "corta",
              pregunta: "Un intercesor piensa que, con la armadura puesta, ya no necesita orar por los demás. ¿Qué le explicas?",
              ideas: [
                { id: "completa", peso: 40, texto: "La armadura se completa con la oración en todo tiempo.", formas: ["termina (en|con) la oracion", "se completa", "complet*", "todo tiempo", "en todo momento", "siempre"] },
                { id: "otros", peso: 30, texto: "Se ora por todos los santos: por otros.", formas: ["todos los santos", "por otros", "por los demas", "por (los|mis|sus|nuestros) hermanos", "por la iglesia"] },
                { id: "rodillas", peso: 30, texto: "La guerra espiritual se pelea, sobre todo, de rodillas, velando con perseverancia.", formas: ["de rodillas", "rodilla*", "persever*", "velando", "velar"] },
              ],
              errores: [
                { id: "basta", texto: "La armadura no reemplaza la oración: se completa con ella.", formas: ["basta con la armadura", "la armadura (basta|alcanza)"], anula: "completa" },
              ],
              modelo: "Le explico que la armadura se completa con la oración en todo tiempo, velando con perseverancia por todos los santos. La guerra espiritual se pelea, sobre todo, de rodillas y por otros.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 4. Someterse a Dios y resistir al diablo
    "intercesion-4-4": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Dónde se pelea la guerra espiritual más común?", reverso: "Cada día, en la mente, en las tentaciones y en las decisiones.", apoyo: "se pelea cada día en la mente, en las tentaciones y en las decisiones" },
              { frente: "Según Santiago 4:7, ¿qué se hace primero?", reverso: "Someterse a Dios; después, resistir al diablo.", apoyo: "Primero someterse a Dios, después resistir" },
              { frente: "¿Qué promete Santiago 4:7 cuando se resiste al diablo?", reverso: "Que el diablo huirá.", apoyo: "«Someteos, pues, a Dios; resistid al diablo, y huirá de vosotros»" },
              { frente: "¿Con qué respondió Jesús cada tentación en el desierto?", reverso: "Con la Escritura.", apoyo: "Respondió cada tentación con la Escritura" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Se puede resistir al diablo mientras se resiste a Dios?", reverso: "No: primero hay que someterse a Dios.", apoyo: "No se puede resistir al diablo mientras se resiste a Dios" },
              { frente: "¿Qué le da terreno al enemigo, según Pablo?", reverso: "El pecado sin resolver.", apoyo: "Pablo advierte que el pecado sin resolver le da terreno al enemigo" },
              { frente: "¿Qué son las fortalezas de 2 Corintios 10?", reverso: "Ideas, que se derriban con la verdad de Dios.", apoyo: "Y las fortalezas son ideas" },
              { frente: "¿Qué hace el creyente con su propio pecado?", reverso: "Asume su responsabilidad, se arrepiente y busca ayuda.", apoyo: "El creyente asume su responsabilidad, se arrepiente y busca ayuda" },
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
            consigna: "Santiago 4:7 tiene un orden. ¿Qué manda hacer primero, antes de resistir al diablo? Toca las palabras que lo dicen.",
            texto: "[[Someteos, pues, a Dios]]; resistid al diablo, y huirá de vosotros",
            apoyo: "Primero someterse a Dios, después resistir",
            ref: "Santiago 4:7",
            explica: "Primero someterse a Dios, después resistir al diablo: no se puede resistir al diablo mientras se resiste a Dios.",
          },
          {
            consigna: "Después de someterse a Dios, ¿qué manda Santiago y qué promete? Toca las palabras que lo dicen.",
            texto: "Someteos, pues, a Dios; [[resistid al diablo]], y [[huirá de vosotros]]",
            apoyo: "Santiago 4:7 tiene un orden: someterse a Dios y después resistir al diablo, que huirá",
            ref: "Santiago 4:7",
            explica: "Después de someterse a Dios, Santiago manda resistir al diablo y promete que huirá. Así pasó con Jesús en el desierto: «El diablo entonces le dejó».",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "ordena",
        versiones: [
          {
            consigna: "Ordena lo que pasó en el desierto, como lo cuenta la lección, del principio al final.",
            pasos: [
              "El diablo tienta a Jesús en el desierto",
              "Jesús responde cada tentación con la Escritura",
              "Jesús termina diciendo: «Vete, Satanás»",
              "El diablo deja a Jesús, como dice Santiago",
            ],
            apoyo: "Jesús lo mostró en el desierto",
            ref: "Mateo 4:10-11",
            explica: "Jesús respondió cada tentación con la Escritura y terminó diciendo: «Vete, Satanás, porque escrito está». Y el resultado fue el de Santiago: «El diablo entonces le dejó».",
          },
          {
            consigna: "Una hermana sigue el ejemplo de Jesús ante una tentación. Ordena lo que hace, del primer paso al último.",
            pasos: [
              "Le llega una tentación a la mente",
              "Recuerda un versículo que responde a la tentación",
              "Responde con la Escritura, como Jesús en el desierto",
              "El diablo huye de ella, como dejó a Jesús",
            ],
            apoyo: "Resistir con la Escritura, como Jesús",
            ref: "Mateo 4:10-11",
            explica: "Como Jesús, el creyente responde a la tentación con la Escritura, y el resultado es el de Santiago: el diablo huye.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 2,
        pieza: "mapa-ideas",
        versiones: [
          {
            consigna: "¿Cómo se pelea la batalla de la mente? Elige la relación de cada enlace.",
            nodos: [
              { id: "arm", texto: "Las armas del creyente", x: 18, y: 18 },
              { id: "for", texto: "Las fortalezas", x: 82, y: 18 },
              { id: "ide", texto: "Ideas y argumentos", x: 82, y: 82 },
              { id: "pen", texto: "Todo pensamiento", x: 18, y: 82 },
              { id: "cri", texto: "La obediencia a Cristo", x: 50, y: 50 },
            ],
            enlaces: [
              { de: "arm", a: "for", relacion: "destruyen" },
              { de: "for", a: "ide", relacion: "son" },
              { de: "pen", a: "cri", relacion: "se lleva cautivo a" },
            ],
            distractores: ["le da lugar a", "huye de"],
            apoyo: "Se gana con la verdad de Dios en la mente",
            ref: "2 Corintios 10:3-5",
            explica: "Las armas del creyente son poderosas en Dios para la destrucción de fortalezas, y las fortalezas son ideas: se derriban argumentos y se lleva cautivo todo pensamiento a la obediencia a Cristo.",
          },
          {
            consigna: "¿Quién responde por el propio pecado? Elige la relación de cada enlace.",
            nodos: [
              { id: "des", texto: "Su propia concupiscencia", x: 18, y: 18 },
              { id: "cad", texto: "Cada uno", x: 82, y: 18 },
              { id: "cre", texto: "El creyente", x: 50, y: 55 },
              { id: "pec", texto: "Su propio pecado", x: 18, y: 88 },
              { id: "dia", texto: "El diablo", x: 82, y: 88 },
            ],
            enlaces: [
              { de: "des", a: "cad", relacion: "atrae y seduce a" },
              { de: "cre", a: "pec", relacion: "asume la responsabilidad de" },
              { de: "cre", a: "dia", relacion: "no le echa la culpa a" },
            ],
            distractores: ["obliga a", "depende de"],
            apoyo: "Y no todo se le puede echar al diablo",
            ref: "Santiago 1:14",
            explica: "Cada uno es tentado cuando de su propia concupiscencia es atraído y seducido. Por eso el creyente asume la responsabilidad de su pecado y no le echa la culpa al diablo.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Le da lugar al diablo o le cierra la puerta? Lleva cada frase a su grupo.",
            grupos: ["Le da lugar al diablo", "Le cierra la puerta"],
            frases: [
              { texto: "Irse a dormir enojado, sin arreglar nada", grupo: 0 },
              { texto: "Seguir en un pecado sin confesarlo", grupo: 0 },
              { texto: "Quedarse cerca de lo que lo hace caer", grupo: 0 },
              { texto: "Arreglar el enojo antes de que se ponga el sol", grupo: 1 },
              { texto: "Confesar el pecado a Dios", grupo: 1 },
              { texto: "Apartarse de lo que lo hace caer", grupo: 1 },
            ],
            apoyo: "Se resiste cerrando puertas: arreglando el enojo, confesando el pecado y apartándose de lo que hace caer",
            ref: "Efesios 4:26-27",
            explica: "El pecado sin resolver le da terreno al enemigo. Se resiste cerrando puertas: arreglando el enojo, confesando el pecado y apartándose de lo que hace caer.",
          },
          {
            consigna: "¿Asume su responsabilidad o le echa la culpa al diablo? Lleva cada frase a su grupo.",
            grupos: ["Asume su responsabilidad", "Le echa la culpa al diablo"],
            frases: [
              { texto: "Pequé, me arrepiento y voy a buscar ayuda", grupo: 0 },
              { texto: "Mi propio deseo me atrajo, y lo confieso", grupo: 0 },
              { texto: "Necesito apartarme de lo que me hace caer", grupo: 0 },
              { texto: "No fue culpa mía: el diablo me hizo caer", grupo: 1 },
              { texto: "Ese pecado no es mío, es un ataque del enemigo", grupo: 1 },
              { texto: "Si peco, es porque el enemigo me obliga", grupo: 1 },
            ],
            apoyo: "El creyente asume su responsabilidad, se arrepiente y busca ayuda",
            ref: "Santiago 1:14",
            explica: "No todo se le puede echar al diablo: cada uno es tentado cuando de su propia concupiscencia es atraído y seducido. El creyente asume su responsabilidad, se arrepiente y busca ayuda.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 1,
        pieza: "caso",
        versiones: [
          {
            apoyo: "Resistir con la Escritura, como Jesús",
            ref: "Mateo 4:10-11; Santiago 4:7",
            titulo: "La tentación de cada noche",
            relato: [
              "Eres parte del equipo de intercesión de tu iglesia. Andrés, un joven del equipo, te pide hablar después de la reunión.",
              "Te cuenta que cada noche lo vence la misma tentación y que se siente derrotado. Quiere orar con más fuerza contra el diablo, pero en lo demás no quiere cambiar nada.",
              "Te pregunta qué puede hacer para salir de esa batalla.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le recuerdas primero?",
                opciones: [
                  { texto: "Que primero se someta a Dios: no se puede resistir al diablo resistiendo a Dios.", bien: true, explica: "Santiago 4:7 tiene un orden: primero someterse a Dios, después resistir al diablo." },
                  { texto: "Que ore cada noche más fuerte contra el diablo, aunque no cambie nada en su vida.", explica: "No se puede resistir al diablo mientras se resiste a Dios: primero hay que someterse a Dios." },
                  { texto: "Que esa tentación es más fuerte que él, y que aprenda a vivir con ella para siempre.", explica: "Santiago promete que, si resiste al diablo, huirá de él." },
                ],
                apoyo: "No se puede resistir al diablo mientras se resiste a Dios",
                explica: "Santiago 4:7 tiene un orden: primero someterse a Dios, después resistir al diablo, que huirá.",
              },
              {
                tipo: "situacion",
                pregunta: "Cuando llega la tentación, ¿cómo puede resistir, como lo hizo Jesús?",
                opciones: [
                  { texto: "Respondiendo con la Escritura, como Jesús en el desierto.", bien: true, explica: "Jesús respondió cada tentación con la Escritura: «escrito está»." },
                  { texto: "Gritándole al diablo hasta que se canse de tentarlo cada noche.", explica: "Jesús no resistió a gritos: respondió cada tentación con la Escritura." },
                  { texto: "Esperando a que la tentación pase sola, sin hacer nada más.", explica: "Jesús resistió: respondió cada tentación con la Escritura." },
                ],
                apoyo: "Respondió cada tentación con la Escritura",
                explica: "Jesús respondió cada tentación con la Escritura, y el resultado fue el de Santiago: «El diablo entonces le dejó».",
              },
              {
                tipo: "situacion",
                pregunta: "Andrés dice: Al final no es culpa mía; el diablo me hace caer. ¿Qué le respondes?",
                opciones: [
                  { texto: "Que cada uno es tentado por su propio deseo: asuma su parte y pida ayuda.", bien: true, explica: "«Cada uno es tentado, cuando de su propia concupiscencia es atraído y seducido»: el creyente asume su responsabilidad." },
                  { texto: "Que tiene razón: todo pecado viene del diablo, y él no tiene ninguna culpa.", explica: "No todo se le puede echar al diablo: «cada uno es tentado, cuando de su propia concupiscencia es atraído y seducido»." },
                  { texto: "Que no se preocupe, porque Dios no le va a pedir cuentas por esa tentación.", explica: "El creyente asume su responsabilidad, se arrepiente y busca ayuda." },
                ],
                apoyo: "El creyente asume su responsabilidad, se arrepiente y busca ayuda",
                explica: "No todo se le puede echar al diablo: el creyente asume su responsabilidad, se arrepiente y busca ayuda.",
              },
              {
                tipo: "explica",
                apoyo: "Resistir con la Escritura, como Jesús",
                clave: {
                  id: "pr-intercesion-4-4-a6-1",
                  tipo: "corta",
                  pregunta: "Escribe en pocas palabras lo que le aconsejas a Andrés, siguiendo el ejemplo de Jesús en el desierto.",
                  ideas: [
                    { id: "someter", peso: 30, texto: "Primero, someterse a Dios.", formas: ["somet*", "rendir*", "rendirse", "rind*", "obedec* a dios"] },
                    { id: "escritura", peso: 40, texto: "Resistir la tentación con la Escritura, como Jesús.", formas: ["escritura*", "escrito esta", "palabra de dios", "la biblia", "versiculo*"] },
                    { id: "responsable", peso: 30, texto: "Asumir su responsabilidad, arrepentirse y buscar ayuda, sin culpar al diablo.", formas: ["responsab*", "arrepent*", "(busc*|busqu*|pid*|ped*) ayuda", "reconoc* (su|tu|la) (culpa|pecado|parte|falta)", "asum* (su|tu) (parte|culpa)", "(sin|no) (culpar|culpe|culpes|echarle|echar|eche|eches)"] },
                  ],
                  errores: [
                    { id: "culpa", texto: "No todo se le puede echar al diablo: el creyente asume su responsabilidad.", formas: ["(es|fue) culpa del diablo", "el diablo (lo|le) obliga", "no es (su|tu) culpa"], anula: "responsable" },
                  ],
                  modelo: "Le aconsejo que primero se someta a Dios. Cuando llegue la tentación, que la resista con la Escritura, como Jesús en el desierto. Y que asuma su responsabilidad, se arrepienta y busque ayuda, sin culpar al diablo.",
                },
              },
            ],
          },
          {
            apoyo: "La victoria de cada día empieza con rendirse a Dios",
            ref: "Mateo 4:10-11; Efesios 4:26-27",
            titulo: "El enojo que no se arregla",
            relato: [
              "Lucía sirve en el ministerio de intercesión. Hace semanas discutió con su hermana y desde entonces no se hablan.",
              "En la reunión de oración, Lucía pide que oren contra el diablo, porque siente que la ataca cada día con pensamientos de rencor y de acusación.",
              "Después te busca para pedirte consejo.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué le ayudas a ver primero?",
                opciones: [
                  { texto: "Que el enojo sin arreglar le da lugar al diablo, y que lo arregle pronto.", bien: true, explica: "«No se ponga el sol sobre vuestro enojo, ni deis lugar al diablo»: se resiste cerrando puertas." },
                  { texto: "Que el problema es solo el diablo, y que no tiene nada que ver con su hermana.", explica: "Pablo advierte que el pecado sin resolver le da terreno al enemigo: «no se ponga el sol sobre vuestro enojo, ni deis lugar al diablo»." },
                  { texto: "Que espere a que su hermana la busque, y mientras tanto ore más fuerte.", explica: "Se resiste cerrando puertas: arreglando el enojo, confesando el pecado y apartándose de lo que hace caer." },
                ],
                apoyo: "Pablo advierte que el pecado sin resolver le da terreno al enemigo",
                explica: "El pecado sin resolver le da terreno al enemigo; por eso se resiste cerrando puertas, arreglando el enojo y confesando el pecado.",
              },
              {
                tipo: "situacion",
                pregunta: "Lucía dice que los pensamientos de rencor no la dejan en paz. ¿Qué le aconsejas?",
                opciones: [
                  { texto: "Que lleve cautivo cada pensamiento a Cristo, con la verdad de Dios en la mente.", bien: true, explica: "Se trata de ir «llevando cautivo todo pensamiento a la obediencia a Cristo»: se gana con la verdad de Dios en la mente." },
                  { texto: "Que deje que esos pensamientos se queden con ella, porque así entenderá mejor su dolor.", explica: "Las fortalezas son ideas: se trata de ir «derribando argumentos» y «llevando cautivo todo pensamiento a la obediencia a Cristo»." },
                  { texto: "Que los ignore y se distraiga con otras cosas, sin pensar en lo que dice Dios.", explica: "La batalla de la mente se gana con la verdad de Dios en la mente." },
                ],
                apoyo: "Se gana con la verdad de Dios en la mente",
                explica: "Las fortalezas son ideas: se trata de ir «derribando argumentos» y «llevando cautivo todo pensamiento a la obediencia a Cristo». Se gana con la verdad de Dios en la mente.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Cómo puede resistir esos pensamientos, como lo hizo Jesús?",
                opciones: [
                  { texto: "Respondiendo con la Escritura, como Jesús ante cada tentación.", bien: true, explica: "Jesús respondió cada tentación con la Escritura, y el diablo le dejó." },
                  { texto: "Repitiendo una fórmula contra el diablo, sin abrir nunca la Biblia.", explica: "Jesús no usó fórmulas: respondió cada tentación con la Escritura, «escrito está»." },
                  { texto: "Contándole a todos lo que su hermana le hizo, para desahogarse.", explica: "Así no se cierra la puerta: se resiste con la Escritura y arreglando el enojo." },
                ],
                apoyo: "Resistir con la Escritura, como Jesús",
                explica: "Jesús respondió cada tentación con la Escritura, y el resultado fue el de Santiago: «El diablo entonces le dejó».",
              },
              {
                tipo: "explica",
                apoyo: "No dar lugar al diablo: arreglar el enojo y confesar el pecado",
                clave: {
                  id: "pr-intercesion-4-4-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué le aconsejas a Lucía para resistir como Jesús, según la lección?",
                  ideas: [
                    { id: "someter", peso: 30, texto: "Que primero se someta a Dios.", formas: ["somet*", "rendir*", "rendirse", "rind*", "obedec* a dios"] },
                    { id: "enojo", peso: 40, texto: "Que no le dé lugar al diablo: que arregle el enojo con su hermana y confiese su pecado.", formas: ["arregl*", "reconcili*", "habl* con (su|tu) hermana", "(perdon|perdonar|perdonarla|perdonarle|perdonando)", "confes*", "puerta*", "no (dar|de|darle|le) lugar"] },
                    { id: "escritura", peso: 30, texto: "Que resista con la Escritura, como Jesús, y lleve cautivo cada pensamiento a Cristo.", formas: ["escritura*", "escrito esta", "palabra de dios", "la biblia", "versiculo*", "cautiv*", "obediencia a cristo"] },
                  ],
                  errores: [
                    { id: "esperar", texto: "«No se ponga el sol sobre vuestro enojo»: el enojo se arregla pronto, sin esperar a que el otro dé el primer paso.", formas: ["(espere|esperar|espera|esperando) (a|que) (que|su|la)"], anula: "enojo" },
                  ],
                  modelo: "Le aconsejo que primero se someta a Dios y que no le dé lugar al diablo: que arregle el enojo con su hermana y confiese su pecado. Y que resista con la Escritura, como Jesús, llevando cautivo cada pensamiento a Cristo.",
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
            apoyo: "No se puede resistir al diablo mientras se resiste a Dios",
            ref: "Santiago 4:7",
            clave: {
              id: "pr-intercesion-4-4-a7-1",
              tipo: "corta",
              pregunta: "¿Qué orden enseña Santiago 4:7, y por qué ese orden importa?",
              ideas: [
                { id: "primero", peso: 40, texto: "Primero someterse a Dios.", formas: ["primero (someter*|somet*|rendir*|rind*|obedecer)", "somet* a dios", "rendir* a dios", "rind* a dios", "obedec* a dios"] },
                { id: "despues", peso: 30, texto: "Después resistir al diablo, y huirá.", formas: ["resist* al diablo", "resistir", "resistid", "huir*", "huye"] },
                { id: "porque", peso: 30, texto: "No se puede resistir al diablo mientras se resiste a Dios.", formas: ["mientras (se|nos|me|te|uno) resist*", "resist* a dios", "no se puede resistir", "sin (someter*|rendir*)", "rebel* contra dios"] },
              ],
              errores: [
                { id: "orden", texto: "El orden es al revés: primero someterse a Dios, después resistir al diablo.", formas: ["primero resist*", "(despues|luego) (someter*|somet*|rendir*|rind*)"], anula: "primero" },
                { id: "orden-razon", texto: "No se puede resistir al diablo mientras se resiste a Dios: someterse a Dios va primero.", formas: ["primero resist*", "(despues|luego) (someter*|somet*|rendir*|rind*)"], anula: "porque" },
              ],
              modelo: "Santiago 4:7 enseña que primero hay que someterse a Dios y después resistir al diablo, que huirá. Ese orden importa porque no se puede resistir al diablo mientras se resiste a Dios.",
            },
          },
          {
            apoyo: "La victoria de cada día empieza con rendirse a Dios",
            ref: "Santiago 4:7",
            clave: {
              id: "pr-intercesion-4-4-a7-2",
              tipo: "corta",
              pregunta: "Un hermano reprende al diablo cada día, pero no quiere dejar un pecado que Dios le muestra. ¿Qué le explicas con Santiago 4:7?",
              ideas: [
                { id: "primero", peso: 40, texto: "Primero someterse a Dios.", formas: ["primero (someter*|somet*|rendir*|rind*|obedecer)", "somet* a dios", "rendir* a dios", "rind* a dios", "obedec* a dios"] },
                { id: "despues", peso: 30, texto: "Después resistir al diablo, y huirá.", formas: ["resist* al diablo", "resistir", "resistid", "huir*", "huye"] },
                { id: "porque", peso: 30, texto: "No se puede resistir al diablo mientras se resiste a Dios: tiene que dejar ese pecado.", formas: ["mientras (se|nos|me|te|uno) resist*", "resist* a dios", "no se puede resistir", "sin (someter*|rendir*)", "dej* (el|su|ese) pecado", "confes*", "arrepent*"] },
              ],
              errores: [
                { id: "orden", texto: "El orden es al revés: primero someterse a Dios, después resistir al diablo.", formas: ["primero resist*", "(despues|luego) (someter*|somet*|rendir*|rind*)"], anula: "primero" },
                { id: "orden-razon", texto: "No se puede resistir al diablo mientras se resiste a Dios: someterse a Dios va primero.", formas: ["primero resist*", "(despues|luego) (someter*|somet*|rendir*|rind*)"], anula: "porque" },
              ],
              modelo: "Le explico que Santiago 4:7 tiene un orden: primero someterse a Dios y después resistir al diablo, que huirá. No se puede resistir al diablo mientras se resiste a Dios: tiene que rendirse a Dios y dejar ese pecado.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 5. Jesús y los apóstoles ante los espíritus malos
    "intercesion-4-5": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "¿Necesitó Jesús rituales para echar fuera espíritus?", reverso: "No: los echó fuera con su sola palabra.", apoyo: "Jesús echó fuera espíritus con su sola palabra" },
              { frente: "¿De qué se asombró la gente en Marcos 1?", reverso: "De su autoridad: aun los espíritus inmundos le obedecen.", apoyo: "La gente se asombró de su autoridad" },
              { frente: "¿De qué les dijo Jesús a los setenta que se alegraran?", reverso: "De que sus nombres están escritos en los cielos.", apoyo: "el gozo mayor es tener el nombre escrito en los cielos" },
              { frente: "¿Cómo enfrentó Pablo al espíritu de adivinación en Filipos?", reverso: "Sin espectáculo, en el nombre de Jesucristo.", apoyo: "Y lo hizo sin espectáculo" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué hacían los exorcistas de Éfeso con el nombre de Jesús?", reverso: "Lo usaban como un conjuro.", apoyo: "En Éfeso, unos exorcistas usaban el nombre de Jesús como un conjuro" },
              { frente: "¿De quiénes es la autoridad del nombre de Jesús?", reverso: "De los que le pertenecen.", apoyo: "la autoridad es de los que le pertenecen" },
              { frente: "¿Qué hicieron en Éfeso los que habían practicado la magia?", reverso: "Trajeron sus libros y los quemaron delante de todos.", apoyo: "los que habían practicado la magia «trajeron los libros y los quemaron delante de todos»" },
              { frente: "¿Es un demonio todo problema?", reverso: "No: hay enfermedades del cuerpo y de la mente, heridas del pasado y pecados.", apoyo: "No todo problema es un demonio" },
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
            consigna: "Une cada pasaje con lo que pasó frente a los espíritus malos.",
            pares: [
              ["Marcos 1", "Jesús reprendió al espíritu: «¡Cállate, y sal de él!»"],
              ["Lucas 10", "Jesús corrigió el gozo de los setenta"],
              ["Hechos 16", "Pablo mandó salir al espíritu de adivinación en Filipos"],
              ["Hechos 19", "Unos exorcistas usaron el nombre de Jesús como un conjuro"],
            ],
            apoyo: "Los evangelios y Hechos muestran a Jesús y a los apóstoles frente a espíritus malos",
            ref: "Marcos 1:23-27; Lucas 10:17-20; Hechos 16:16-18; Hechos 19:13-20",
            explica: "En Marcos 1, Jesús reprendió al espíritu con su sola palabra; en Lucas 10 corrigió el gozo de los setenta; en Hechos 16, Pablo mandó salir al espíritu en Filipos; y en Hechos 19, unos exorcistas usaron el nombre de Jesús como un conjuro.",
          },
          {
            consigna: "Une cada palabra de la Biblia con quien la dijo.",
            pares: [
              ["«¡Cállate, y sal de él!»", "Jesús, al espíritu inmundo"],
              ["«Señor, aun los demonios se nos sujetan en tu nombre»", "Los setenta, al volver felices"],
              ["«Te mando en el nombre de Jesucristo, que salgas de ella»", "Pablo, en Filipos"],
              ["«Os conjuro por Jesús, el que predica Pablo»", "Unos exorcistas, en Éfeso"],
            ],
            apoyo: "Jesús echó fuera espíritus con su sola palabra, y los apóstoles lo hicieron en su nombre, sin espectáculo",
            ref: "Marcos 1:25; Lucas 10:17; Hechos 16:18; Hechos 19:13",
            explica: "Jesús reprendió al espíritu con su sola palabra; los setenta vieron que los demonios se les sujetaban en su nombre; Pablo mandó salir al espíritu en el nombre de Jesucristo; y los exorcistas de Éfeso usaron el nombre de Jesús como un conjuro.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 1,
        pieza: "pasaje",
        versiones: [
          {
            consigna: "En Éfeso, unos exorcistas usaban el nombre de Jesús. ¿Qué palabra muestra que lo usaban como magia? Tócala.",
            texto: "Os [[conjuro]] por Jesús, el que predica Pablo",
            apoyo: "En Éfeso, unos exorcistas usaban el nombre de Jesús como un conjuro",
            ref: "Hechos 19:13",
            explica: "Los exorcistas decían: «Os conjuro por Jesús, el que predica Pablo». Usaban el nombre de Jesús como un conjuro, pero el nombre de Jesús no funciona como magia.",
          },
          {
            consigna: "El espíritu malo les respondió a los exorcistas de Éfeso. ¿Qué les preguntó? Toca las palabras que lo dicen.",
            texto: "A Jesús conozco, y sé quién es Pablo; [[pero vosotros, ¿quiénes sois?]]",
            apoyo: "El nombre de Jesús no funciona como magia: la autoridad es de los que le pertenecen",
            ref: "Hechos 19:15",
            explica: "El espíritu conocía a Jesús y sabía quién era Pablo, pero no a los exorcistas: la autoridad es de los que le pertenecen.",
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "situacion",
        versiones: [
          {
            caso: "Un muchacho que visita el grupo de oración te dice: Me dijeron que basta con decir el nombre de Jesús, como una palabra mágica, y todo espíritu se va.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que no funciona como magia: la autoridad es de los que pertenecen a Jesús.", bien: true, explica: "En Éfeso, unos exorcistas usaron el nombre de Jesús como un conjuro: el nombre de Jesús no funciona como magia, y la autoridad es de los que le pertenecen." },
              { texto: "Que es cierto, siempre que lo diga en voz alta y con mucha seguridad en sí mismo.", explica: "El nombre de Jesús no funciona como magia, por fuerte o seguro que se diga." },
              { texto: "Que funciona mejor si lo repite muchas veces seguidas, sin detenerse.", explica: "Repetirlo no lo vuelve más poderoso: el nombre de Jesús no es una fórmula." },
              { texto: "Que tiene que añadirle un ritual especial para que el nombre tenga poder.", explica: "Jesús no necesitó rituales, y su nombre no es una fórmula mágica." },
            ],
            apoyo: "El nombre de Jesús no funciona como magia: la autoridad es de los que le pertenecen",
            ref: "Hechos 19:13-15",
            explica: "En Éfeso, unos exorcistas usaron el nombre de Jesús como un conjuro, y el espíritu respondió: «A Jesús conozco, y sé quién es Pablo; pero vosotros, ¿quiénes sois?». La autoridad es de los que le pertenecen.",
          },
          {
            caso: "Un joven que empieza a venir a la iglesia te dice: Enséñame las palabras exactas para echar fuera demonios con el nombre de Jesús. Lo demás de la fe no me interesa.",
            pregunta: "¿Qué le respondes?",
            opciones: [
              { texto: "Que el nombre de Jesús no es una fórmula: la autoridad es de los que le pertenecen.", bien: true, explica: "El nombre de Jesús no funciona como magia: la autoridad es de los que le pertenecen, y el centro no es el poder, sino la salvación." },
              { texto: "Que sí: con las palabras exactas, cualquiera puede hacerlo, crea o no crea en Jesús.", explica: "En Éfeso, unos exorcistas usaron el nombre de Jesús como un conjuro, y el espíritu les dijo: «pero vosotros, ¿quiénes sois?»." },
              { texto: "Que primero aprenda un ritual con velas, y después le enseñarás las palabras exactas.", explica: "Jesús no necesitó rituales, y su nombre no es una fórmula." },
              { texto: "Que empiece por ahí, porque el poder sobre los demonios es lo más importante de la fe.", explica: "Jesús corrigió el gozo de los setenta: el centro no es el poder, sino la salvación." },
            ],
            apoyo: "la autoridad es de los que le pertenecen",
            ref: "Hechos 19:13-15",
            explica: "El nombre de Jesús no funciona como magia: la autoridad es de los que le pertenecen. Y el gozo mayor no es el poder, sino tener el nombre escrito en los cielos.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Es una práctica oculta que el creyente rechaza, o es romper con lo oculto? Lleva cada frase a su grupo.",
            grupos: ["Práctica oculta que se rechaza", "Romper con lo oculto"],
            frases: [
              { texto: "La brujería", grupo: 0 },
              { texto: "La adivinación", grupo: 0 },
              { texto: "Que te lean las cartas", grupo: 0 },
              { texto: "Jugar con la ouija", grupo: 0 },
              { texto: "Consultar a los muertos", grupo: 0 },
              { texto: "Quemar los libros de magia, como los de Éfeso", grupo: 1 },
              { texto: "Arrepentirse de lo oculto que se practicó", grupo: 1 },
            ],
            apoyo: "Hoy eso incluye la brujería, la adivinación, las cartas, la ouija y consultar a los muertos",
            ref: "Deuteronomio 18:10-12",
            explica: "Dios prohíbe toda práctica oculta: hoy eso incluye la brujería, la adivinación, las cartas, la ouija y consultar a los muertos. El creyente rompe con esas prácticas, como los de Éfeso, que quemaron sus libros de magia.",
          },
          {
            consigna: "¿Rompe con lo oculto o sigue en lo oculto? Lleva cada frase a su grupo.",
            grupos: ["Rompe con lo oculto", "Sigue en lo oculto"],
            frases: [
              { texto: "Se deshace de la ouija que tenía en su casa", grupo: 0 },
              { texto: "Le confiesa a Dios que consultaba las cartas, y lo deja", grupo: 0 },
              { texto: "Deja de buscar a los adivinos y se arrepiente", grupo: 0 },
              { texto: "Guarda sus libros de brujería por si acaso", grupo: 1 },
              { texto: "Intenta hablar con un familiar que murió", grupo: 1 },
              { texto: "Va a que le adivinen el futuro antes de un viaje", grupo: 1 },
            ],
            apoyo: "El creyente rompe con esas prácticas, como los de Éfeso",
            ref: "Hechos 19:19",
            explica: "Dios prohíbe a su pueblo toda práctica oculta. En Éfeso, el fruto fue el arrepentimiento: los que habían practicado la magia trajeron los libros y los quemaron delante de todos.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 0,
        pieza: "caso",
        versiones: [
          {
            apoyo: "No todo problema es un demonio",
            ref: "Hechos 16:16-18",
            titulo: "La madre que pide ayuda para su hijo",
            relato: [
              "Al terminar la reunión de oración, doña Carmen te busca muy angustiada. Su hijo de quince años está muy triste desde hace meses, casi no duerme y ya no quiere salir de su cuarto.",
              "Ella está segura de que es un demonio. Te pide que vayas esta misma noche a su casa para echarlo fuera, a solas con el muchacho, porque él no quiere ver a nadie más.",
              "Tú sirves en el equipo de intercesión, bajo la dirección de tus pastores.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué tienes en cuenta primero?",
                opciones: [
                  { texto: "Que no todo problema es un demonio: puede ser una enfermedad de la mente.", bien: true, explica: "No todo problema es un demonio: hay enfermedades del cuerpo y de la mente, heridas del pasado y pecados." },
                  { texto: "Que una tristeza tan larga solo puede venir de un demonio, y de ninguna otra cosa.", explica: "No todo problema es un demonio: hay enfermedades del cuerpo y de la mente, heridas del pasado y pecados." },
                  { texto: "Que la tristeza de un joven no es algo serio, y que con el tiempo se le pasará sola.", explica: "Hay enfermedades del cuerpo y de la mente que se tratan con el médico, la consejería y el acompañamiento." },
                ],
                apoyo: "No todo problema es un demonio: hay enfermedades del cuerpo y de la mente, heridas del pasado y pecados que se tratan con el médico, la consejería, el arrepentimiento y el acompañamiento",
                explica: "No todo problema es un demonio: hay enfermedades del cuerpo y de la mente, heridas del pasado y pecados que se tratan con el médico, la consejería, el arrepentimiento y el acompañamiento.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué le aconsejas a doña Carmen para su hijo?",
                opciones: [
                  { texto: "Que lo lleve al médico, que busque consejería y que la iglesia los acompañe.", bien: true, explica: "Las enfermedades del cuerpo y de la mente se tratan con el médico, la consejería y el acompañamiento." },
                  { texto: "Que no lo lleve al médico, porque buscar a un médico sería mostrar que no tiene fe.", explica: "Las enfermedades del cuerpo y de la mente se tratan con el médico, la consejería y el acompañamiento." },
                  { texto: "Que lo deje solo en su cuarto, sin molestarlo, hasta que se le pase la tristeza.", explica: "El acompañamiento es parte de la ayuda: no se deja solo a quien sufre." },
                ],
                apoyo: "se tratan con el médico, la consejería, el arrepentimiento y el acompañamiento",
                explica: "Las enfermedades del cuerpo y de la mente y las heridas del pasado se tratan con el médico, la consejería y el acompañamiento.",
              },
              {
                tipo: "situacion",
                pregunta: "Doña Carmen insiste en que vayas esta noche, a solas con su hijo. ¿Qué haces?",
                opciones: [
                  { texto: "No vas a solas: lo hablas con tus pastores, que dirigen esa área.", bien: true, explica: "Quien sirva en esa área lo hace bajo la dirección de sus pastores, nunca a solas con un menor y siempre con el permiso de sus padres." },
                  { texto: "Vas esta misma noche, tú solo, porque es una emergencia espiritual.", explica: "Quien sirva en esa área lo hace bajo la dirección de sus pastores y nunca a solas con un menor." },
                  { texto: "Vas con todo el grupo de oración, para que vean cómo echas fuera al demonio.", explica: "Quien sirva en esa área lo hace sin espectáculo, con respeto y bajo la dirección de sus pastores." },
                ],
                apoyo: "quien sirva en esa área lo hace bajo la dirección de sus pastores, sin espectáculo, con respeto, nunca a solas con un menor y siempre con el permiso de sus padres",
                explica: "Esta materia no enseña técnicas de liberación: quien sirva en esa área lo hace bajo la dirección de sus pastores, sin espectáculo, con respeto, nunca a solas con un menor y siempre con el permiso de sus padres.",
              },
              {
                tipo: "situacion",
                pregunta: "Tus pastores van a acompañar a la familia, con el permiso de los padres. Un hermano propone grabar la oración para las redes. ¿Qué le dices?",
                opciones: [
                  { texto: "Que no: se sirve sin espectáculo y con respeto, como Pablo en Filipos.", bien: true, explica: "Pablo enfrentó al espíritu de adivinación sin espectáculo, y quien sirve en esa área lo hace con respeto." },
                  { texto: "Que sí, porque así mucha gente verá en las redes el poder que tiene Dios.", explica: "Quien sirva en esa área lo hace sin espectáculo y con respeto: el centro no es el poder." },
                  { texto: "Que la graben, pero que solo se la muestren a los hermanos de la iglesia.", explica: "Se sirve sin espectáculo y con respeto, también dentro de la iglesia." },
                ],
                apoyo: "Y lo hizo sin espectáculo",
                explica: "Jesús y los apóstoles enfrentaron a los espíritus malos sin espectáculo, y quien sirve en esa área lo hace con respeto.",
              },
              {
                tipo: "explica",
                apoyo: "esta materia no enseña técnicas de liberación",
                clave: {
                  id: "pr-intercesion-4-5-a6-1",
                  tipo: "corta",
                  pregunta: "¿Qué cuidados pide la lección a quien sirve cuando alguien dice que tiene un demonio?",
                  ideas: [
                    { id: "noTodo", peso: 35, texto: "No todo problema es un demonio: hay enfermedades que se tratan con el médico y la consejería.", formas: ["no todo (problema|es)", "medico*", "doctor*", "consejeria", "consejer*", "enfermedad*", "salud mental", "psicolog*"] },
                    { id: "pastores", peso: 35, texto: "Servir bajo la dirección de sus pastores, sin espectáculo y con respeto.", formas: ["pastor*", "espectacul*", "respetuos*", "respetar", "respetando", "bajo la direccion"] },
                    { id: "menor", peso: 30, negativa: true, texto: "Nunca a solas con un menor, y siempre con el permiso de sus padres.", formas: ["a solas", "permiso", "sus padres", "los padres", "menor* de edad"] },
                  ],
                  errores: [
                    { id: "solas", texto: "Nunca se sirve a solas con un menor.", formas: ["(ir|ve|va|voy|vaya|irse|estar|quedarse|orar|entrar) a solas"], anula: "menor" },
                    { id: "demonio", texto: "No todo problema es un demonio.", formas: ["todo (problema|es) (un|de) demonio", "siempre es (un|de) demonio", "seguro es un demonio"], anula: "noTodo" },
                  ],
                  modelo: "Primero, recordar que no todo problema es un demonio: hay enfermedades que se tratan con el médico y la consejería. Servir bajo la dirección de los pastores, sin espectáculo y con respeto, nunca a solas con un menor y siempre con el permiso de sus padres.",
                },
              },
            ],
          },
          {
            apoyo: "Jesús no necesitó rituales",
            ref: "Marcos 1:23-27; Hechos 16:16-18",
            titulo: "Una noche de oración diferente",
            relato: [
              "Tu iglesia prepara una noche de oración. Un visitante, que dice tener experiencia, propone una sesión de liberación con velas, sal y gritos, para que todos vean el poder de Dios.",
              "También dice que hay que echar fuera los demonios de cada persona que esté triste o enferma, y que no hace falta avisar a los pastores.",
              "El equipo de intercesión te pide tu opinión.",
            ],
            pasos: [
              {
                tipo: "situacion",
                pregunta: "¿Qué dices de las velas, la sal y los gritos?",
                opciones: [
                  { texto: "Que Jesús no necesitó rituales: echó fuera espíritus con su sola palabra.", bien: true, explica: "Jesús no necesitó rituales: «Pero Jesús le reprendió, diciendo: ¡Cállate, y sal de él!»." },
                  { texto: "Que están bien, porque sin esos rituales el nombre de Jesús no tendría poder.", explica: "Jesús no necesitó rituales, y su nombre no es una fórmula mágica." },
                  { texto: "Que solo usen la sal, porque las velas y los gritos no hacen ninguna falta.", explica: "Jesús echó fuera espíritus con su sola palabra, sin rituales." },
                ],
                apoyo: "Jesús no necesitó rituales",
                explica: "Jesús echó fuera espíritus con su sola palabra: «Pero Jesús le reprendió, diciendo: ¡Cállate, y sal de él!».",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y la idea de hacerlo para que todos vean el poder de Dios?",
                opciones: [
                  { texto: "Que Pablo lo hizo sin espectáculo, y así se hace también hoy.", bien: true, explica: "En Filipos, Pablo enfrentó al espíritu de adivinación sin espectáculo." },
                  { texto: "Que es buena idea, porque el poder atrae a más gente a la iglesia.", explica: "El centro no es el poder, sino la salvación; y los apóstoles actuaron sin espectáculo." },
                  { texto: "Que se puede hacer así, si al final se le da la gloria a Dios.", explica: "Quien sirva en esa área lo hace sin espectáculo y con respeto." },
                ],
                apoyo: "Y lo hizo sin espectáculo",
                explica: "En Filipos, Pablo enfrentó al espíritu de adivinación sin espectáculo: «Te mando en el nombre de Jesucristo, que salgas de ella».",
              },
              {
                tipo: "situacion",
                pregunta: "¿Qué respondes a lo de las personas tristes o enfermas?",
                opciones: [
                  { texto: "Que no todo problema es un demonio: hay enfermedades que trata el médico.", bien: true, explica: "Hay enfermedades del cuerpo y de la mente que se tratan con el médico, la consejería y el acompañamiento." },
                  { texto: "Que tiene razón: toda tristeza y toda enfermedad vienen siempre de un demonio.", explica: "No todo problema es un demonio: hay enfermedades del cuerpo y de la mente." },
                  { texto: "Que las enfermedades de la mente no existen, y que solo hay demonios.", explica: "Hay enfermedades del cuerpo y de la mente que se tratan con el médico y la consejería." },
                ],
                apoyo: "No todo problema es un demonio",
                explica: "No todo problema es un demonio: hay enfermedades del cuerpo y de la mente, heridas del pasado y pecados que se tratan con el médico, la consejería, el arrepentimiento y el acompañamiento.",
              },
              {
                tipo: "situacion",
                pregunta: "¿Y lo de no avisar a los pastores?",
                opciones: [
                  { texto: "Que quien sirve en esa área lo hace bajo la dirección de sus pastores.", bien: true, explica: "Quien sirva en esa área lo hace bajo la dirección de sus pastores." },
                  { texto: "Que tiene razón: el Espíritu guía a cada uno, y no hacen falta los pastores.", explica: "Quien sirva en esa área lo hace bajo la dirección de sus pastores." },
                  { texto: "Que les avisen después, cuando ya esté hecho, para no perder el tiempo.", explica: "Se sirve bajo la dirección de los pastores, no a sus espaldas." },
                ],
                apoyo: "quien sirva en esa área lo hace bajo la dirección de sus pastores",
                explica: "Esta materia no enseña técnicas de liberación: quien sirva en esa área lo hace bajo la dirección de sus pastores, sin espectáculo y con respeto.",
              },
              {
                tipo: "explica",
                apoyo: "Jesús echó fuera espíritus con su sola palabra, y los apóstoles lo hicieron en su nombre, sin espectáculo",
                clave: {
                  id: "pr-intercesion-4-5-a6-2",
                  tipo: "corta",
                  pregunta: "¿Qué le dirías al equipo sobre esa noche de oración, según el ejemplo de Jesús y de los apóstoles?",
                  ideas: [
                    { id: "ritual", peso: 35, negativa: true, texto: "Jesús no necesitó rituales: echó fuera espíritus con su sola palabra.", formas: ["ritual*", "sola palabra", "con su palabra"] },
                    { id: "espectaculo", peso: 35, negativa: true, texto: "Los apóstoles lo hicieron sin espectáculo.", formas: ["espectacul*", "show", "sin mostrar*"] },
                    { id: "pastores", peso: 30, texto: "Bajo la dirección de los pastores, porque no todo problema es un demonio.", formas: ["pastor*", "no todo (problema|es)", "medico*", "consejer*", "enfermedad*"] },
                  ],
                  errores: [
                    { id: "rituales", texto: "Jesús no necesitó rituales.", formas: ["(usar|use|usen|usemos|usaremos) (velas|sal|ritual*)", "con (velas|ritual*)"], anula: "ritual" },
                    { id: "show", texto: "Se sirve sin espectáculo.", formas: ["con espectaculo", "(hacer|hagan|haremos) (un|el) espectaculo"], anula: "espectaculo" },
                  ],
                  modelo: "Les diría que Jesús no necesitó rituales: echó fuera espíritus con su sola palabra, y los apóstoles lo hicieron en su nombre, sin espectáculo. Además, no todo problema es un demonio, y quien sirve en esa área lo hace bajo la dirección de sus pastores.",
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
            apoyo: "El nombre de Jesús no funciona como magia: la autoridad es de los que le pertenecen",
            ref: "Hechos 19:13-15",
            clave: {
              id: "pr-intercesion-4-5-a7-1",
              tipo: "corta",
              pregunta: "¿Por qué el nombre de Jesús no es una fórmula mágica? Usa lo que pasó en Éfeso.",
              ideas: [
                { id: "efeso", peso: 35, texto: "En Éfeso, unos exorcistas usaron el nombre de Jesús como un conjuro, y el espíritu les preguntó quiénes eran.", formas: ["conjuro*", "conjurar*", "conjurab*", "exorcist*", "quienes sois", "quienes son", "a jesus conozco"] },
                { id: "pertenecen", peso: 40, texto: "La autoridad es de los que le pertenecen.", formas: ["le pertenecen", "pertenec*", "son de (cristo|jesus|el)", "hijos de dios", "los suyos"] },
                { id: "magia", peso: 25, negativa: true, texto: "El nombre de Jesús no funciona como magia.", formas: ["magia", "magic*", "formula*"] },
              ],
              errores: [
                { id: "es-magia", texto: "El nombre de Jesús no funciona como magia.", formas: ["(funciona|sirve|actua) como (magia|formula)", "es (una|como) formula", "es (un|como) conjuro"], anula: "magia" },
              ],
              modelo: "Porque la autoridad es de los que le pertenecen. En Éfeso, unos exorcistas usaron el nombre de Jesús como un conjuro, y el espíritu les respondió: ¿quiénes sois? El nombre de Jesús no funciona como magia.",
            },
          },
          {
            apoyo: "Pero el nombre de Jesús no es una fórmula mágica",
            ref: "Hechos 19:13-15; Lucas 10:20",
            clave: {
              id: "pr-intercesion-4-5-a7-2",
              tipo: "corta",
              pregunta: "Un amigo cree que cualquiera que diga el nombre de Jesús tiene poder sobre los espíritus. ¿Qué le explicas?",
              ideas: [
                { id: "pertenecen", peso: 40, texto: "La autoridad es de los que le pertenecen.", formas: ["le pertenecen", "pertenec*", "son de (cristo|jesus|el)", "hijos de dios", "los suyos"] },
                { id: "efeso", peso: 30, texto: "En Éfeso, unos exorcistas lo usaron como un conjuro, y el espíritu les preguntó quiénes eran.", formas: ["conjuro*", "conjurar*", "conjurab*", "exorcist*", "quienes sois", "quienes son", "a jesus conozco"] },
                { id: "gozo", peso: 30, texto: "Y el gozo mayor no es el poder, sino tener el nombre escrito en los cielos.", formas: ["escrito* en (los|el) cielo*", "nombre* escrito*", "salvacion", "regocij*", "gozo"] },
              ],
              errores: [
                { id: "cualquiera", texto: "La autoridad no es de cualquiera: es de los que le pertenecen.", formas: ["cualquiera (tiene|puede)", "todos (tienen|pueden)"], anula: "pertenecen" },
              ],
              modelo: "Le explico que la autoridad es de los que le pertenecen a Jesús. En Éfeso, unos exorcistas lo usaron como un conjuro y el espíritu les dijo: ¿quiénes sois? Además, el gozo mayor es tener el nombre escrito en los cielos.",
            },
          },
        ],
      },
    ],
    // ------------------------------------------------------------ 6. Los errores que hay que evitar
    "intercesion-4-6": [
      {
        id: "a1",
        objetivo: 0,
        pieza: "tarjetas",
        versiones: [
          {
            tarjetas: [
              { frente: "Según la lección, ¿cuál es el primer error en la guerra espiritual?", reverso: "Vivir con miedo, viendo demonios en todo.", apoyo: "El primer error es vivir con miedo, viendo demonios en todo" },
              { frente: "¿Qué espíritu nos dio Dios, según 2 Timoteo 1:7?", reverso: "De poder, de amor y de dominio propio.", apoyo: "Dios nos dio espíritu de poder, de amor y de dominio propio" },
              { frente: "¿En qué consiste la arrogancia en la guerra espiritual?", reverso: "En hablarle al diablo con burla o con insultos.", apoyo: "El segundo es la arrogancia: hablarle al diablo con burla o con insultos" },
              { frente: "¿Qué dijo el arcángel Miguel cuando contendía con el diablo?", reverso: "El Señor te reprenda.", apoyo: "Miguel dijo el Señor te reprenda" },
            ],
          },
          {
            tarjetas: [
              { frente: "¿Qué pide Juan ante toda manifestación?", reverso: "Probar los espíritus, si son de Dios.", apoyo: "Juan pide: «no creáis a todo espíritu, sino probad los espíritus si son de Dios»" },
              { frente: "¿Qué muestra Daniel 10 sobre el mundo espiritual?", reverso: "Que en el mundo espiritual hay conflicto.", apoyo: "Daniel 10 muestra que hay conflicto en el mundo espiritual" },
              { frente: "¿Qué hizo Daniel en vez de hablarle al príncipe de Persia?", reverso: "Oró a Dios con humildad.", apoyo: "oró a Dios con humildad" },
              { frente: "Según Romanos 16:20, ¿con qué termina el creyente?", reverso: "Con confianza: el Dios de paz aplastará en breve a Satanás.", apoyo: "Y el creyente termina con confianza, no con miedo" },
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
            consigna: "Une cada error de la guerra espiritual con lo que enseña la Biblia contra él.",
            pares: [
              ["Vivir con miedo, viendo demonios en todo", "Dios nos dio espíritu de poder, de amor y de dominio propio"],
              ["Hablarle al diablo con burla o con insultos", "Miguel dijo: El Señor te reprenda"],
              ["Creer en toda manifestación", "Probar los espíritus si son de Dios"],
              ["Inventar métodos que la Biblia no enseña", "Orar a Dios con humildad, como Daniel"],
            ],
            apoyo: "Identificar los errores más comunes en la guerra espiritual",
            ref: "2 Timoteo 1:7; Judas 1:9; 1 Juan 4:1; Daniel 10:12",
            explica: "Contra el miedo, Dios nos dio espíritu de poder, de amor y de dominio propio; contra la arrogancia, Miguel dijo: El Señor te reprenda; ante toda manifestación, se prueban los espíritus; y en vez de inventar métodos, Daniel oró a Dios con humildad.",
          },
          {
            consigna: "Une cada ejemplo con el error de la guerra espiritual que muestra.",
            pares: [
              ["Un hermano ve un demonio en cada cosa que le pasa", "Vivir con miedo"],
              ["Una líder se burla del diablo y lo insulta en la oración", "La arrogancia"],
              ["Un grupo acepta toda visión impresionante sin probarla", "Creer en toda manifestación"],
              ["Un maestro enseña un método que la Biblia no enseña", "Inventar métodos"],
            ],
            apoyo: "Los errores de la guerra espiritual son vivir con miedo, hablarle al diablo con arrogancia, creer en toda manifestación e inventar métodos que la Biblia no enseña",
            ref: "2 Timoteo 1:7; Judas 1:9; 1 Juan 4:1",
            explica: "Ver demonios en todo es vivir con miedo; burlarse del diablo es arrogancia; aceptar toda visión sin probarla es creer en toda manifestación; y enseñar métodos que la Biblia no enseña es inventar métodos.",
          },
        ],
      },
      {
        id: "a3",
        objetivo: 0,
        pieza: "escenario",
        versiones: [
          {
            apoyo: "El intercesor necesita discernimiento para no caer en ellas",
            ref: "Judas 1:9; 1 Juan 4:1; Daniel 10:12-13",
            situacion: "Diriges una vigilia de oración de tu iglesia. A lo largo de la noche aparecen varias prácticas que se presentan como guerra espiritual.",
            escenas: [
              {
                id: "e1",
                narra: "Un hermano toma el micrófono y empieza a burlarse del diablo y a insultarlo a gritos.",
                pregunta: "¿Qué haces?",
                opciones: [
                  { texto: "Guías a todos a orar a Dios: aun Miguel dijo: El Señor te reprenda.", valor: 2, explica: "El segundo error es la arrogancia. Aun el arcángel Miguel dijo: El Señor te reprenda. La autoridad es del Señor.", siguiente: "e2" },
                  { texto: "Lo dejas terminar, y después sigues con la vigilia como si nada hubiera pasado.", valor: 1, explica: "No le sigues el juego, pero el grupo necesita ver el ejemplo de Miguel: El Señor te reprenda.", siguiente: "e2" },
                  { texto: "Lo animas a seguir, para que todos vean que en la iglesia no le tienen miedo.", valor: 0, explica: "Hablarle al diablo con burla o con insultos es arrogancia: la autoridad es del Señor.", siguiente: "e1b" },
                ],
              },
              {
                id: "e1b",
                narra: "Otros se suman a los insultos, y la vigilia empieza a volverse un espectáculo.",
                pregunta: "¿Qué haces ahora?",
                opciones: [
                  { texto: "Detienes los gritos con calma, y vuelven a orar a Dios con humildad.", valor: 2, explica: "La guerra espiritual bíblica mira más a Dios que al diablo: la autoridad es del Señor.", siguiente: "e2" },
                  { texto: "Subes el volumen de la música para que los gritos suenen más fuertes.", valor: 0, explica: "Burlarse del diablo e insultarlo es arrogancia, aunque se haga más fuerte.", siguiente: "e2" },
                ],
              },
              {
                id: "e2",
                narra: "Más tarde, una joven cuenta una visión impresionante, pero lo que dice contradice la Biblia.",
                pregunta: "¿Qué haces con esa visión?",
                opciones: [
                  { texto: "La pruebas con la Escritura: lo que no concuerda con ella no viene de Dios.", valor: 2, explica: "Juan pide: «no creáis a todo espíritu, sino probad los espíritus si son de Dios»." },
                  { texto: "Esperas a ver si la visión se cumple, y después decides qué hacer con lo que dijo.", valor: 1, explica: "Esperar parece prudente, pero lo primero es probarla con la Escritura: lo que no concuerda con ella no viene de Dios." },
                  { texto: "La aceptas, porque algo tan impresionante tiene que venir de Dios.", valor: 0, explica: "Lo que no concuerda con la Escritura no viene de Dios, por impresionante que parezca." },
                ],
              },
              {
                id: "e3",
                narra: "Al final, un visitante propone pasar la última hora hablándole al espíritu que, según él, gobierna la ciudad.",
                pregunta: "¿Qué propones?",
                opciones: [
                  { texto: "Orar a Dios con humildad, como Daniel, que no le habló al príncipe de Persia.", valor: 2, explica: "Daniel no le habló a ese príncipe ni trató de nombrarlo o de atarlo: oró a Dios con humildad. El modelo bíblico es orar a Dios." },
                  { texto: "Orar a Dios, pero hablando del enemigo mucho más que del Señor durante la oración.", valor: 1, explica: "Orar a Dios está bien, pero la guerra espiritual bíblica mira más a Dios que al diablo." },
                  { texto: "Dedicar la última hora a ponerle nombre a ese espíritu y a hablarle a él.", valor: 0, explica: "El cuarto error es inventar métodos que la Biblia no enseña: el modelo bíblico es orar a Dios." },
                ],
              },
            ],
          },
          {
            apoyo: "La guerra espiritual bíblica mira más a Dios que al diablo",
            ref: "2 Timoteo 1:7; Daniel 10:12; Romanos 16:20",
            situacion: "Te piden ayudar a un grupo de intercesión nuevo. Sus miembros aprendieron de guerra espiritual en videos y en libros de todo tipo.",
            escenas: [
              {
                id: "e1",
                narra: "Una hermana del grupo dice que ya no sale de noche, porque ve demonios en todas partes.",
                pregunta: "¿Qué le dices?",
                opciones: [
                  { texto: "Que Dios no le dio espíritu de cobardía, sino de poder, de amor y de dominio propio.", valor: 2, explica: "El primer error es vivir con miedo, viendo demonios en todo: «no nos ha dado Dios espíritu de cobardía, sino de poder, de amor y de dominio propio»." },
                  { texto: "Que salga solo de día por un tiempo, hasta que poco a poco se le pase el miedo que siente.", valor: 1, explica: "Cuidarse no está mal, pero el miedo no viene de Dios: él nos dio espíritu de poder, de amor y de dominio propio." },
                  { texto: "Que hace bien en cuidarse, porque los demonios están en todas partes y lo controlan todo.", valor: 0, explica: "Vivir con miedo, viendo demonios en todo, es el primer error." },
                ],
              },
              {
                id: "e2",
                narra: "Un hermano propone un método nuevo que vio en un video: averiguar los nombres de los espíritus del barrio y atarlos.",
                pregunta: "¿Qué le respondes?",
                opciones: [
                  { texto: "Que el modelo bíblico es orar a Dios con humildad, como hizo Daniel.", valor: 2, explica: "Daniel no le habló a ese príncipe ni trató de nombrarlo o de atarlo: oró a Dios con humildad, y sus palabras «fueron oídas» desde el primer día." },
                  { texto: "Que mejor oren por el barrio en general, sin explicarle nada de Daniel.", valor: 1, explica: "Orar es lo correcto, pero conviene mostrarle el ejemplo de Daniel: oró a Dios con humildad." },
                  { texto: "Que es buena idea, porque cuantos más nombres sepan, más poder tendrán.", valor: 0, explica: "El cuarto error es inventar métodos que la Biblia no enseña: el modelo bíblico es orar a Dios." },
                ],
              },
              {
                id: "e3",
                narra: "Al final de la reunión, alguien pregunta: ¿Y quién va a ganar esta guerra?",
                pregunta: "¿Qué respondes?",
                opciones: [
                  { texto: "Que la victoria es de Dios: el Dios de paz aplastará en breve a Satanás.", valor: 2, explica: "El creyente termina con confianza, no con miedo: «Y el Dios de paz aplastará en breve a Satanás bajo vuestros pies»." },
                  { texto: "Que Dios es bueno, y que sigan orando sin preocuparse por la respuesta a eso.", valor: 1, explica: "Seguir orando está bien, pero la respuesta es clara: la victoria es de Dios." },
                  { texto: "Que eso depende de cuántas horas ore el grupo cada semana, y de nada más.", valor: 0, explica: "La victoria es de Dios: el Dios de paz aplastará a Satanás." },
                ],
              },
            ],
          },
        ],
      },
      {
        id: "a4",
        objetivo: 1,
        pieza: "completa",
        versiones: [
          {
            consigna: "Completa lo que enseña el ejemplo del arcángel Miguel.",
            texto: "Cuando contendía con el diablo, el [[arcángel]] Miguel dijo: El Señor te [[reprenda]], porque la [[autoridad]] es del Señor.",
            distractores: ["apóstol", "maldiga", "burla"],
            errores: {
              "apóstol": "Judas 1:9 habla del arcángel Miguel.",
              maldiga: "Miguel «no se atrevió a proferir juicio de maldición contra él, sino que dijo: El Señor te reprenda».",
              burla: "La autoridad es del Señor; hablarle al diablo con burla o con insultos es arrogancia.",
            },
            apoyo: "Aun el arcángel Miguel, cuando contendía con el diablo, «no se atrevió a proferir juicio de maldición contra él, sino que dijo: El Señor te reprenda»",
            ref: "Judas 1:9",
            explica: "Aun el arcángel Miguel, cuando contendía con el diablo, no se atrevió a proferir juicio de maldición contra él, sino que dijo: El Señor te reprenda. La autoridad es del Señor.",
          },
          {
            consigna: "Completa lo que enseña el ejemplo de Daniel.",
            texto: "En Daniel 10, el príncipe de [[Persia]] se opuso, pero Daniel no le habló a él: [[oró]] a Dios con [[humildad]], y sus palabras fueron oídas.",
            distractores: ["Babilonia", "gritó", "orgullo"],
            errores: {
              Babilonia: "Daniel 10 dice: «el príncipe del reino de Persia se me opuso durante veintiún días».",
              "gritó": "Daniel oró a Dios con humildad.",
              orgullo: "Daniel oró a Dios con humildad, y sus palabras «fueron oídas» desde el primer día.",
            },
            apoyo: "Pero Daniel no le habló a ese príncipe ni trató de nombrarlo o de atarlo: oró a Dios con humildad",
            ref: "Daniel 10:12-13",
            explica: "Daniel 10 muestra que hay conflicto en el mundo espiritual. Pero Daniel no le habló a ese príncipe ni trató de nombrarlo o de atarlo: oró a Dios con humildad, y sus palabras fueron oídas desde el primer día.",
          },
        ],
      },
      {
        id: "a5",
        objetivo: 2,
        pieza: "clasifica",
        versiones: [
          {
            consigna: "¿Mira más a Dios o más al diablo? Lleva cada frase a su grupo.",
            grupos: ["Mira más a Dios", "Mira más al diablo"],
            frases: [
              { texto: "Orar a Dios con humildad, como Daniel", grupo: 0 },
              { texto: "Decir, como Miguel: El Señor te reprenda", grupo: 0 },
              { texto: "Confiar en que el Dios de paz aplastará a Satanás", grupo: 0 },
              { texto: "Probar con la Escritura lo que se ve", grupo: 0 },
              { texto: "Hablarle al diablo con burla e insultos", grupo: 1 },
              { texto: "Vivir con miedo, viendo demonios en todo", grupo: 1 },
              { texto: "Pasar la oración hablándole al enemigo", grupo: 1 },
            ],
            apoyo: "La guerra espiritual bíblica mira más a Dios que al diablo",
            ref: "Romanos 16:20",
            explica: "La guerra espiritual bíblica mira más a Dios que al diablo: ora a Dios con humildad, deja la autoridad al Señor y confía en que el Dios de paz aplastará a Satanás.",
          },
          {
            consigna: "¿Es humilde y centrada en Dios, arrogante o con miedo? Lleva cada frase a su grupo.",
            grupos: ["Humilde y centrada en Dios", "Arrogante", "Con miedo"],
            frases: [
              { texto: "Orar a Dios con humildad", grupo: 0 },
              { texto: "Dejar la autoridad al Señor", grupo: 0 },
              { texto: "Confiar en la victoria del Dios de paz", grupo: 0 },
              { texto: "Insultar al diablo a gritos", grupo: 1 },
              { texto: "Burlarse del diablo en la oración", grupo: 1 },
              { texto: "No orar por temor a que el diablo se vengue", grupo: 2 },
              { texto: "Ver demonios en todo lo que pasa", grupo: 2 },
            ],
            apoyo: "Valorar una guerra espiritual centrada en Dios, humilde y sin miedo",
            ref: "2 Timoteo 1:7; Judas 1:9",
            explica: "Burlarse del diablo es arrogancia, y ver demonios en todo es vivir con miedo. La guerra espiritual bíblica es humilde, sin miedo y centrada en Dios: la autoridad es del Señor.",
          },
        ],
      },
      {
        id: "a6",
        objetivo: 2,
        pieza: "verdad",
        versiones: [
          {
            consigna: "Sobre una guerra espiritual humilde y sin miedo: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "El poder va de la mano con el amor y el dominio propio.", verdad: true, explica: "Dios no nos dio espíritu de cobardía, sino de poder, de amor y de dominio propio.", apoyo: "El poder va de la mano con el amor y el dominio propio", ref: "2 Timoteo 1:7" },
              { texto: "Para no descuidarse, el intercesor debe vivir con un poco de miedo.", verdad: false, explica: "Dios no nos ha dado espíritu de cobardía: el creyente termina con confianza, no con miedo.", apoyo: "Y el creyente termina con confianza, no con miedo" },
              { texto: "La victoria en la guerra espiritual es de Dios.", verdad: true, explica: "«Y el Dios de paz aplastará en breve a Satanás bajo vuestros pies». La victoria es de Dios.", apoyo: "La victoria es de Dios", ref: "Romanos 16:20" },
            ],
          },
          {
            consigna: "Sobre la confianza y la humildad del intercesor: ¿es verdad o es un error?",
            afirmaciones: [
              { texto: "Según Romanos 16:20, el Dios de paz aplastará en breve a Satanás.", verdad: true, explica: "Así termina el creyente, con confianza: «Y el Dios de paz aplastará en breve a Satanás bajo vuestros pies».", apoyo: "Confiar: el Dios de paz aplastará a Satanás", ref: "Romanos 16:20" },
              { texto: "Hablarle al diablo con insultos muestra que el creyente tiene autoridad.", verdad: false, explica: "Hablarle al diablo con burla o con insultos es arrogancia: aun Miguel dijo: El Señor te reprenda.", apoyo: "La autoridad es del Señor", ref: "Judas 1:9" },
              { texto: "La guerra espiritual bíblica mira más al diablo que a Dios.", verdad: false, explica: "Es al revés: la guerra espiritual bíblica mira más a Dios que al diablo.", apoyo: "La guerra espiritual bíblica mira más a Dios que al diablo" },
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
            apoyo: "Miguel dijo el Señor te reprenda",
            ref: "Judas 1:9; Daniel 10:12-13",
            clave: {
              id: "pr-intercesion-4-6-a7-1",
              tipo: "corta",
              pregunta: "¿Qué enseñan el arcángel Miguel y Daniel sobre cómo pelear la guerra espiritual?",
              ideas: [
                { id: "miguel", peso: 50, texto: "Miguel no maldijo al diablo: dijo El Señor te reprenda, porque la autoridad es del Señor.", formas: ["te reprenda", "reprend*", "autoridad es del senor", "autoridad es de dios", "no se atrevio"] },
                { id: "daniel", peso: 50, texto: "Daniel no le habló al príncipe de Persia: oró a Dios con humildad.", formas: ["(oro|orando|oraba|orar) a dios", "humild*", "no le hablo", "no (hablo|hablarle) al principe", "no (hablo|hablarle) con el principe"] },
              ],
              errores: [
                { id: "daniel-hablo", texto: "Daniel no le habló a ese príncipe ni trató de nombrarlo o de atarlo: oró a Dios.", formas: ["daniel le hablo al principe", "daniel (ato|reprendio) al principe"], anula: "daniel" },
              ],
              modelo: "Miguel no se atrevió a maldecir al diablo, sino que dijo: El Señor te reprenda, porque la autoridad es del Señor. Daniel no le habló al príncipe de Persia ni trató de atarlo: oró a Dios con humildad.",
            },
          },
          {
            apoyo: "Daniel oró a Dios con humildad",
            ref: "Judas 1:9; Daniel 10:12-13",
            clave: {
              id: "pr-intercesion-4-6-a7-2",
              tipo: "corta",
              pregunta: "Un intercesor quiere insultar al diablo y hablarles a los espíritus de su ciudad. ¿Qué le enseñas con los ejemplos de Miguel y de Daniel?",
              ideas: [
                { id: "miguel", peso: 50, texto: "Aun Miguel no maldijo al diablo: dijo El Señor te reprenda, porque la autoridad es del Señor.", formas: ["te reprenda", "reprend*", "autoridad es del senor", "autoridad es de dios", "no se atrevio", "(sin|no) insult*"] },
                { id: "daniel", peso: 50, texto: "Daniel no le habló al príncipe de Persia: oró a Dios con humildad.", formas: ["(oro|orando|oraba|orar) a dios", "humild*", "no le hablo", "no (hablo|hablarle) al principe", "no (hablo|hablarle) con el principe"] },
              ],
              errores: [
                { id: "daniel-hablo", texto: "Daniel no le habló a ese príncipe ni trató de nombrarlo o de atarlo: oró a Dios.", formas: ["daniel le hablo al principe", "daniel (ato|reprendio) al principe"], anula: "daniel" },
              ],
              modelo: "Le enseño que aun el arcángel Miguel no se atrevió a maldecir al diablo: dijo El Señor te reprenda, porque la autoridad es del Señor. Y Daniel no le habló al príncipe de Persia: oró a Dios con humildad.",
            },
          },
        ],
      },
    ],
  },
};
