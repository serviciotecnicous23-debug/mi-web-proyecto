# Restaurador de calzadas

El juego de estrategia pedido el 26-dic-2026: las familias vuelven de Babilonia, encuentran Judá en ruinas y la levantan otra vez, y
entre todos reedifican la casa de Dios (Isaías 58:12, Hageo 1, Nehemías 3). Las reglas, el mapa y los nombres son propios. De 2 a 4
personas: contra la computadora, en el mismo teléfono o en línea. Nadie ataca, roba ni destruye, y no hay dinero.

Están hechas las reglas, la computadora, la historia, las pruebas, las pinturas (portada, tarjeta para compartir, retratos de Hageo y
Zacarías y el fondo de la mesa), la mesa en 3D y el mapa plano: se escoge con el botón redondo del mapa. Faltan las seis lenguas.

## Cómo se juega
- **El mapa** tiene a Jerusalén en el centro y cinco regiones alrededor: Mizpa, Jericó, Tecoa, Bet-sur y Keila. Empieza cubierto:
  nadie sabe qué hay hasta explorarlo, salvo los cinco pueblos caídos, que se ven desde el principio. Con 2 personas son 31 lugares; con 3 o
  4, 41.
- **Los bienes** son madera, piedra y trigo. Se empieza con 2, 2 y 1, con un retoque según el puesto de la primera cosecha, para que a
  todos les vaya parejo (`REGLAS.inicio`): entre tres o cuatro, quien empieza lleva un trigo más; entre dos, el último lleva 3, 1 y 2. La
  partida corta tiene su propio retoque.
- **En tu turno haces cuatro trabajos**, los que quieras, junto a Jerusalén o junto a una calzada, sea de quien sea:

| Trabajo | Cuesta | Da |
|---|---|---|
| Explorar un lugar cubierto | nada | Monte, 1 madera. Ruinas, 1 piedra. Campo, 1 trigo. Fuente, 1 punto y 1 bien del que menos tienes. Desierto, 1 punto. Pueblo caído, 1 piedra |
| Abrir una calzada en un lugar explorado | nada | 1 punto, y desde ahí todos llegan más lejos. En un pueblo caído, además, lo une con Jerusalén |
| Levantar una casa (no sobre una fuente ni en un pueblo caído) | 1 madera y 1 piedra | 2 puntos, o 4 en el desierto |
| Hacer aldea una casa tuya | 1 piedra y 2 trigos | 3 puntos, y desde ahí cosecha y cuenta doble |

- **Los pueblos.** Cada región tiene un pueblo caído. Quien abre su calzada lo une con Jerusalén y gana 5 puntos; cada una de las otras
  calzadas del camino da 2 a quien la abrió. Quien lo une también cobra las suyas. Las calzadas siempre están unidas con Jerusalén, así que
  basta abrir la del lugar del pueblo. Si hay dos caminos igual de cortos, cuenta el que tiene más calzadas de quien lo une.
- Si te falta un bien, 2 del que más tienes valen por 1. La pantalla lo dice antes de confirmar.
- Si levantas tu casa en la calzada de otro, a esa persona le llega 1 bien.
- **La casa de Dios.** Sin gastar trabajo, puedes ayudar con 1 bien. La primera ayuda de cada cosecha da 2 puntos; las demás, ninguno.
- **La cosecha** llega cuando todos jugaron. Cada casa da 1 bien de su terreno, cada aldea 2, y 1 más por cada fuente de al lado. Si
  entre todos completaron la etapa de la casa de Dios, llueve y se recoge todo; si no, la mitad. Después, quien empezó pasa a ser el
  último.
- **Los encargos** son tres por partida, a la vista. Quien cumple uno primero gana 5 puntos; los demás, 3.
- **La última cosecha es fiesta** (Éxodo 23:16): en vez de bienes, da puntos. Cada casa con calzada suma 1 y cada aldea con calzada, 2; si
  en esa cosecha no se completó ninguna etapa, la mitad. Antes, lo que le sobró a cada quien va a la casa de Dios.
- **Al final**, en cada región, quien más tiene gana 5 puntos y el segundo 2 (si empatan arriba, 3 cada uno).
- Gana quien suma más. Si empatan, quien ayudó en más cosechas; si siguen iguales, ganan juntos.

Las etapas de la casa de Dios son el altar, los cimientos, los muros, el techo y la dedicación. Piden un bien por persona y 0, 1, 1, 2 y
2 más. En la partida corta son los cimientos, los muros y la dedicación, con 1, 2 y 2 más. Lo que se lleva de más queda para la que sigue.

## La pantalla
- **Se juega con un dedo.** Brillan los lugares donde se puede trabajar. Al tocar uno, la ficha de abajo dice qué se puede hacer ahí, cuánto
  cuesta y qué da; si solo hay una cosa, el segundo toque la hace. También se puede empezar por el trabajo: al tocar «Casa», se apaga todo lo
  demás. Nada gasta bienes con un solo toque.
- **Los pueblos se conocen de un vistazo**, aunque su lugar siga cubierto: se ven sus muros caídos y, debajo, una piedrita por cada calzada
  del camino más fácil, del color de quien ya la abrió y vacía si falta. Al tocarlo se dibuja ese camino y la ficha dice cuántas faltan o,
  si ya se puede, cuánto gana cada quien. Una calzada que deja un pueblo a una o dos de unirse lo avisa antes de abrirla, y también ahí se
  dibuja el camino (`marcas.camino`): así se descubre la regla en los primeros lugares, sin leer la ayuda. Cuando se une, la luz sube de
  Jerusalén al pueblo, la gente sale a caminarlo, el pueblo se levanta con la bandera de quien lo unió y los puntos vuelan a cada quien
  (1,9 segundos; con «reducir movimiento», todo aparece ya puesto). El aviso dice, con su símbolo, cuánto ganó cada persona, y sale arriba
  si el pueblo está abajo (`data-sube`), para no taparlo.
- **La ficha mide siempre lo mismo** y va cambiando: los cuatro trabajos, un lugar, la obra, la espera, el reparto de la cosecha y, al final,
  de dónde salieron los puntos. Así el mapa no brinca. Con 3 o 4 familias en una región, el lugar lleva tres renglones (nombre, quiénes viven
  ahí y la nota) y tienen que caber encima de los botones.
- **Lo que pasa se cuenta una cosa detrás de otra** (`MS_C`) y los bienes vuelan de su lugar a quien los recibe. Lo que se ve es una «foto»
  que avanza con cada evento; los puntos y los bienes de arriba son los de la foto, no los de la partida. Si la persona juega, lo que falta
  por contar se pone de una vez. La cosecha y la cuenta del final toman la ficha entera, y un toque en el mapa las salta.
- **Se puede apurar.** Mientras juegan los demás, un toque en el mapa o en el botón de la ficha hace que todo pase cuatro veces más rápido, y
  que la computadora no espere a que se vea lo anterior (`apura`, de `motor.ts`), hasta la cosecha o hasta que toque jugar. Con tres
  rivales, de un turno mío al siguiente van unos 13 segundos sin tocar nada y 5 con un toque; antes eran 17.
- **Me toca** cuando la foto llega a mi turno (`mio`), no antes: si no, se vería la ficha de la cosecha siguiente encima de la anterior.
- **La última cosecha no da bienes, sino puntos.** La pantalla lo dice en el marcador, al empezar el turno, en los lugares y en las hojas:
  quien no lo sepa guarda bienes que no sirven. Por eso se cuenta igual que las demás, con su lluvia, y no como algo aparte.
- **Al terminar** la mesa lleva `data-contando` mientras cuenta las regiones y la fiesta, y el cuadro de quién ganó espera a que se quite
  (`Final`, en `juegos-de-mesa.tsx`).
- **Los acomodos** salen del tamaño de la mesa, no del de la pantalla (`@container cz`): el teléfono de pie; poca altura; la ventana de la
  ciudad (323 × 430), sin sitio para decir quiénes viven en la región; y lo ancho, con quienes juegan a la
  izquierda y la ficha a la derecha.
- **Si el mapa no cabe entero** (con 600 o menos de alto, como en 320 × 568), se arrastra, para que cada lugar siga siendo del tamaño de un
  dedo.
- **Con el teclado** hay una lista con los lugares: enfocar uno lo elige y lo trae a la vista, Entrar hace lo único que se puede o pasa a los botones de la ficha,
  y después de cada trabajo el foco vuelve a la lista.
- Los dibujos son propios, en SVG, sin imágenes: las losas con su grueso, las calzadas que se unen con las de al lado, las casas de cada
  familia (espiga, racimo, granada, palmera) y la casa de Dios en cinco etapas. De noche se prenden las ventanas.

## El mensaje
- Ayudar en la casa de Dios no compra nada: solo la primera ayuda da puntos, dar más no da más, y ningún encargo premia la obra.
- «…allanad, allanad la calzada, quitad las piedras…» (Isaías 62:10): el camino a un pueblo se abre entre varios, y cada quien recibe algo por
  lo que puso. Es ayudarse, y también una carrera: lo que abro hoy le puede servir mañana a quien juega después.
- La lluvia llega para todos, también para quien no ayudó (Mateo 5:45).
- No se representa a Jesús, y ningún poste, pozo o adorno puede parecer una cruz.

## Dónde está cada cosa
- `shared/mesa/calzadas-mapa.ts`: el mapa, los terrenos, las regiones, dónde está cada pueblo y las etapas, con su referencia.
- `shared/mesa/calzadas.ts`: las reglas. Los números están juntos en `REGLAS`, y los encargos en `ENCARGOS`. Lo que va pasando queda en
  `eventos`, con lo que dura cada cosa (`MS_C`).
- Para la pantalla: `jugadasDe` (todo lo que se puede), `llega`, `previa` (lo que cuesta, los cambios, los puntos, los encargos que se
  cumplen, a quién le llega un bien y quién gana con el pueblo que se une), `caminoA` (el camino más fácil a un lugar y lo que le falta),
  `porQueNo` («Te falta 1 piedra»), `cupo`, `etapaDe`, `rinde`, `recoge`, `presencia` y `fiestaDe`.
- `shared/mesa/calzadas-bot.ts`: cómo piensa la computadora.
- `client/src/games/mesa3d/calzadas-juego.tsx` y `calzadas.css`: todo lo que rodea al mapa (placas, ficha, hojas, avisos, sonidos, el
  hilo del juego). `useCalzadas` es lo mismo para las dos mesas: lo que se cambie ahí, cambia en las dos.
- `client/src/games/mesa3d/CalzadasPlana.tsx`: el mapa plano, en SVG. Sale si el aparato no puede con el 3D o si la persona lo prefiere
  (`entrada.tsx`, y queda guardado en `calzadas-plana`).
- `client/src/games/mesa3d/Calzadas3D.tsx` y `calzadas-mesa.ts`: la mesa en 3D. Las piezas están en `calzadas-piezas.ts` y
  `calzadas-ciudad.ts` (los pueblos, en las primeras; Jerusalén, la casa de Dios, la gente y lo que hay sobre la mesa); con qué se pintan,
  en `calzadas-tintas.ts`; lo que se mueve solo (gente, palomas, humo, lluvia, fuego), en `calzadas-vida.ts`.
- `client/src/games/mesa3d/calzadas-dibujos.tsx`: los dibujos. Los colores salen de `Moldes`, que va una sola vez en la página.
- `client/src/games/mesa3d/calzadas-foto.ts`: la foto. Un evento nuevo también va aquí; su prueba repite partidas enteras y compara.
- `shared/mesa/hechos.ts` y `shared/mesa/caminos.ts`: lo que se cuenta y la historia con sus cinco capítulos.
- `shared/mesa-calzadas.test.ts`: las pruebas. `scripts/juegos/mide-calzadas.ts`: el simulador, que juega solo miles de partidas.
- El servidor repite cada partida con las reglas que tenía al arrancar: al cambiar `shared/mesa/calzadas*.ts`, hay que reiniciarlo. Si no,
  rechaza la partida y no salen las estrellas de la historia.

## La mesa en 3D
- Todo se mide en lugares: una losa tiene 1 de ancho, el suelo descubierto está en y = 0 y el cubierto, `HUNDE` más abajo.
- Cada pieza se hace con `Barro`, que le pone el color a cada punto. El mismo punto dice de qué es (oro, ventana que alumbra de noche, lo
  que no toma el color de la familia) y cuánto lo mueve el viento. Así casi todo cabe en un material y se dibuja por tandas.
- Lo sembrado en una losa dice quién lo quita (`cede`): una casa, la plazuela o cada calzada. Si algo estorba, se corrige en `siembra`.
- En el teléfono la cámara se para lo justo para que el mapa llene su hueco (de 46 a 57 grados): a 375 × 812 una losa mide de 66 a 74
  puntos de ancho, y a 320 × 640, unos 51. Arrastrando se mira de lado y, al soltar, vuelve. En la ventana de la ciudad no cabe entero:
  se ve una parte, se arrastra hacia arriba o hacia abajo y él solo muestra dónde pasó algo.
- Al completarse una etapa la cámara se acerca a ver crecer la casa de Dios, y vuelve. Por eso la tarjeta va al pie del mapa, y no en
  medio como en la plana.
- El sol va algo de lado, para que se vea el relieve, y algo de frente, para que las casas no den la cara en sombra; cruza el cielo con
  cada cosecha. De noche se encienden las ventanas y la lámpara.
- Lo que se mira para jugar manda sobre el paisaje: el aro de quien vive ahí lleva un filo oscuro y queda por dentro del brillo; nada
  sembrado lo tapa; las casas van un tercio más grandes de lo que les tocaría (`TAMANO`), y en mi turno lo que no se puede tocar se
  oscurece.
- Con la mesa llena (41 lugares con casas, aldeas y calzadas) son 42 dibujos y 152 mil triángulos por cuadro; 68 y 241 mil cuando se
  rehacen las sombras, que es solo cuando algo cambia. El paisaje va a 30 cuadros por segundo, y a 16 si nadie toca nada en medio minuto.
- Hay cuatro calidades (`nivel`): un teléfono sencillo empieza en la segunda, y cualquiera baja otra si los cuadros tardan. Primero se
  pierde nitidez (`NITIDEZ`) y, en la última, también detalle en las sombras.
- Con «reducir movimiento» no hay viento, gente, humo ni lluvia: cada cosa aparece ya puesta.

## Lo medido (1-ene-2027)
Computadora contra computadora, en nivel normal, con `npx tsx scripts/juegos/mide-calzadas.ts <tabla>`.

`puestos`, 6000 partidas por columna (en difícil, de 1800 a 2400):

| | 2 personas | 3 personas | 4 personas |
|---|---|---|---|
| Quién gana, según el orden en que empezaron | 50 / 50 | 33 / 34 / 33 | 27 / 24 / 26 / 23 |
| Lo mismo en nivel difícil | 50 / 50 | 36 / 36 / 28 | 26 / 26 / 24 / 24 |
| En la partida corta | 42 / 58 | 35 / 32 / 34 | 27 / 25 / 24 / 24 |
| En la corta, en nivel difícil | 61 / 39 | 30 / 31 / 38 | 22 / 31 / 27 / 20 |
| Cosechas con lluvia, de 5 | 3,6 | 3,6 | 3,5 |
| La casa de Dios termina con 3, 4 o 5 etapas | 27, 55 y 18 % | 21, 51 y 28 % | 22, 43 y 35 % |
| Puntos de cada quien | 74 | 68 | 67 |
| Distancia entre el primero y el segundo | 9,3 | 6,5 | 5,6 |
| Partidas que terminan a 5 puntos o menos | 36 % | 53 % | 59 % |
| Jugadas por persona | 27 | 27 | 27 |

En la corta de dos, a la normal le conviene jugar de segunda y a la difícil, de primera: no hay un comienzo que les quede parejo a las dos.

De dónde salen los puntos, con 4 personas: pueblos 11,4; casas 10,6; regiones 8,9; aldeas 8,3; la casa de Dios 7,5; fiesta 7,1; calzadas 6,1;
encargos 5,4; explorar 1,3.

`pueblos`, 1200 partidas por columna:

| | 2 personas | 3 personas | 4 personas |
|---|---|---|---|
| Pueblos que se unen en una partida (en la corta) | 3,0 (1,4) | 3,1 (1,9) | 3,9 (2,4) |
| Se unen 2, 3, 4 o 5 | 18, 58, 24 y 0 % | 9, 73, 18 y 0 % | 0, 25, 61 y 13 % |
| Los unen 1, 2, 3 o 4 personas distintas | 14 y 87 % | 6, 56 y 39 % | 1, 25, 59 y 16 % |
| Calzadas del camino, contando la del pueblo | 3,6 | 4,3 | 4,4 |
| De cuántas personas es ese camino | 1,5 | 2,2 | 2,6 |
| Lo une alguien que no tenía ahí ninguna | 10 % | 13 % | 21 % |
| Mizpa, Jericó, Tecoa, Bet-sur y Keila | 55, 54, 49, 70 y 76 % | 97, 53, 27, 32 y 99 % | 100, 78, 52, 57 y 100 % |

Casi nunca se une uno en la primera cosecha ni en la última: se reparten entre la segunda, la tercera y la cuarta.

`niveles`, 400 partidas cada uno:

| | Uno contra uno (lo parejo, 50 %) | Uno contra tres (lo parejo, 25 %) |
|---|---|---|
| Normal contra fácil | 97 % | 91 % |
| Difícil contra normal | 81 % | 59 % |
| Difícil contra fácil | 100 % | 97 % |

La fácil se distrae a propósito (`ruido`, 18). Quien hace una aldea si puede, si no una casa, si no explora y al final abre calzadas, sin
fijarse en el lugar ni en los pueblos, le gana 47 % de las partidas de dos y 62 % de las cortas; si además une un pueblo cuando se puede, 68 %.
Quien juega del todo al azar le gana 6 y 12 %.

La difícil imagina unas 750 mesas por jugada, con un tope de 2500: en una computadora, casi siempre menos de 8 milésimas de segundo. Falta
medirla en un teléfono.

`maneras`: qué tanto gana alguien que juega siempre de una manera, contra rivales que juegan como siempre (1600 partidas cada una, y 400 en
difícil). Lo parejo es 50, 33 y 25 %; hasta 3 puntos de diferencia pueden ser casualidad, y hasta 5 en difícil:

| | Normal, 2 | Normal, 3 | Normal, 4 | Difícil, 2 | Difícil, 4 |
|---|---|---|---|---|---|
| Como los demás | 48 % | 32 % | 25 % | 50 % | 28 % |
| Explora de más | 53 % | 31 % | 21 % | 45 % | 16 % |
| Abre calzadas de más | 28 % | 15 % | 10 % | 38 % | 14 % |
| Abre calzadas a lo loco | 17 % | 7 % | 4 % | 5 % | 1 % |
| Levanta casas de más | 52 % | 27 % | 18 % | 50 % | 23 % |
| Hace aldeas de más | 43 % | 26 % | 20 % | 45 % | 17 % |
| Ayuda de más en la obra | 35 % | 20 % | 16 % | 32 % | 18 % |
| Ayuda una sola vez por cosecha | 54 % | 35 % | 28 % | 55 % | 27 % |
| Nunca ayuda en la obra | 44 % | 25 % | 18 % | 42 % | 16 % |
| Nunca abre calzadas | 33 % | 21 % | 16 % | 28 % | 11 % |
| Nunca hace aldeas | 40 % | 19 % | 9 % | 30 % | 6 % |
| Nunca explora | 20 % | 7 % | 3 % | 38 % | 14 % |

Antes de los pueblos, quien nunca abría calzadas ganaba igual que los demás: 47 % entre dos y 26 % entre cuatro.

`encargos`: cuántas personas de la mesa cumplen cada uno cuando sale (1500 partidas por columna):

| Encargo | 2 personas | 3 personas | 4 personas |
|---|---|---|---|
| Tres casas en el campo | 9 % | 16 % | 17 % |
| Tres casas en el monte | 11 % | 16 % | 15 % |
| Tres casas en una misma región | 34 % | 54 % | 49 % |
| Dos casas junto a una fuente | 41 % | 53 % | 59 % |
| Ocho lugares explorados | 43 % | 46 % | 44 % |
| Cinco casas con calzada | 47 % | 50 % | 52 % |
| Dos aldeas junto a Jerusalén | 47 % | 40 % | 34 % |
| Dos casas en calzadas de otros | 50 % | 48 % | 52 % |
| Una casa en el desierto | 52 % | 53 % | 53 % |
| Tres aldeas | 52 % | 66 % | 65 % |
| Siete calzadas abiertas | 58 % | 49 % | 49 % |
| Casas en cuatro regiones | 61 % | 48 % | 56 % |

Ninguno premia unir pueblos: ya dan bastante por sí solos.

`historia`, 400 partidas por capítulo jugando como la computadora normal:

| Capítulo | Rivales | Gana | Segunda estrella | Tercera estrella |
|---|---|---|---|---|
| Jeremías, «Señales en el camino» | 1 fácil | 94 % | 5 casas (55 %) | 2 pueblos (73 %) |
| Esdras, «Cada uno a su ciudad» | 2 fáciles | 94 % | 3 aldeas (52 %) | 7 lugares (8 %) |
| Hageo, «Subid al monte» | 1 normal | 53 % | 4 etapas (72 %) | 2 encargos (42 %) |
| Nehemías, «Los que se ofrecieron» | 2 normales | 32 % | ayudar en las 5 cosechas (18 %) | primero en 3 regiones (25 %) |
| Zacarías, «Las calles llenas de niños» | 1 difícil | 19 % | 70 puntos (56 %) | terminar la casa de Dios (26 %) |

La computadora no busca las estrellas. Los siete lugares, buscándolos, salen el 93 % de las veces y se gana igual. Ayudar en las cinco cosechas
y terminar la casa de Dios también salen mucho más si uno se lo propone.

## Lo que se probó y no sirvió
- Antes de los pueblos, abrir calzadas no servía de mucho: quien nunca las abría ganaba igual. Se probaron cuatro maneras de unirlos, con la
  computadora enseñada a valorarlos. El pueblo con su lugar ya descubierto: se unían casi todos (de 3,6 a 4,7). Un lugar como los demás:
  de 2,6 a 3,9, pero una casa encima esconde el pueblo. Que bastara una calzada al lado: se unían más de cuatro y, entre dos, el primero
  ganaba 69 %. Quedó el lugar cubierto, a la vista y sin casas.
- Premios más chicos: entre cuatro, nunca abrir calzadas seguía saliendo casi igual (con 5 y 1, 24 contra 25 %; con 3 y 2, 24 contra 27 %).
- Que empiece quien menos puntos lleva, o que cada cosecha se juegue al revés: con 4 personas el segundo ganaba 38 o 40 % y el
  último, 10 %.
- Otras maneras de emparejar los puestos entre cuatro: que la primera cosecha tuviera tres trabajos, que fueran 2, 3, 3 y 4 según el puesto
  (el último ganaba 40 %), que quien juega de último empiece la siguiente (14 %) o no cambiar nunca el orden (37 % el segundo). Un bien más
  o menos al empezar bastó.
- Empezar todos con lo mismo en la partida corta: quien jugaba de segundo ganaba 41 % entre cuatro y 53 % entre tres, porque abre la segunda
  cosecha, que es cuando se unen los pueblos.
- Empezar con 2, 3 o 6 lugares a la vista: con 3 o 4 personas el primero ganaba entre 35 y 50 %. Solo ayuda con 2 personas, y basta uno:
  por eso el mapa chico empieza con las ruinas del norte ya exploradas.
- Etapas que pedían 0, 2, 3, 3 y 2 más: la casa de Dios casi nunca pasaba de los muros.
- El encargo «Completen dos etapas de la obra»: premiaba a quien ponía el último bien.
- «Diez lugares explorados» lo cumplía el 2 %. «Dos casas junto a Jerusalén», el 98 % entre dos; con tres casas, el 1 % entre cuatro.
- Sacar los pesos de la computadora de una cuenta sobre miles de partidas: jugaba peor que con los afinados a mano (36 contra 64 %).
- De antes: un punto por cada lugar explorado, que ayudar gastara un trabajo, puntos por las casas que otros levantan en tu calzada, y
  que las casas también dejaran llegar más lejos.

## Reglas al cambiarlo
- La pantalla se prueba en 375 × 812, 320 × 640, 320 × 568, 812 × 375, 1280 × 800 y 323 × 430, con 2 y con 4 personas, de día y de noche.
- Ninguna etapa de la casa de Dios puede parecer una cruz: los cimientos con el altar delante lo parecían, y por eso llevan un atrio.
- Los números de `REGLAS` y los encargos están parejos entre todos. Si cambias uno, vuelve a correr el simulador y actualiza estas tablas.
- Después de publicarlo, cambiar las reglas invalida las partidas guardadas en los teléfonos, y los capítulos no cambian de orden.
- El terreno cubierto no se guarda en ningún lado: sale de la bolsa al explorar. Si se sorteara al empezar, lo vería quien abra la red, y
  también la computadora.
- Las jugadas son textos cortos (`x12`, `c12`, `k12`, `a12`, `o0`, `f`). `jugadaPorTiempo` termina el turno entero: el reloj vuelve a
  empezar en cada jugada, y una persona ausente frenaría la sala.
- El mapa no va dentro del estado (`mapaPara`): la partida se guarda en el teléfono y viaja por la red.
- La computadora tiene tope de mesas imaginadas, no de tiempo: piensa en el hilo de la página y, en línea, en el del servidor.
- Los pueblos están a tres o cuatro lugares de Jerusalén y lejos unos de otros (`PUEBLOS`), para que ninguno quede de
  paso a otro.
- Nada de números sobre los lugares, ladrón, premio al camino más largo, piezas en las esquinas ni caminos por los bordes: las calzadas van
  dentro del lugar.
