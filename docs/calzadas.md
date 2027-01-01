# Restaurador de calzadas

El juego de estrategia pedido el 26-dic-2026: las familias vuelven de Babilonia, encuentran Judá en ruinas y la levantan otra vez, y
entre todos reedifican la casa de Dios (Isaías 58:12, Hageo 1, Nehemías 3). Las reglas, el mapa y los nombres son propios. De 2 a 4
personas: contra la computadora, en el mismo teléfono o en línea. Nadie ataca, roba ni destruye, y no hay dinero.

Están hechas las reglas, la computadora, la historia, las pruebas y la pantalla plana, que ya se juega. Faltan la pantalla en 3D, la portada
(usa prestada `juego-muro`), la tarjeta para compartir, los retratos de Hageo y Zacarías, y las seis lenguas.

## Cómo se juega
- **El mapa** tiene a Jerusalén en el centro y cinco regiones alrededor: Mizpa, Jericó, Tecoa, Bet-sur y Keila. Empieza cubierto:
  nadie sabe qué hay hasta explorarlo. Con 2 personas son 31 lugares; con 3 o 4, 41.
- **Los bienes** son madera, piedra y trigo. Cada quien empieza con 2, 2 y 1. Quien juega de último, con un trigo más.
- **En tu turno haces cuatro trabajos**, los que quieras, junto a Jerusalén o junto a una calzada, sea de quien sea:

| Trabajo | Cuesta | Da |
|---|---|---|
| Explorar un lugar cubierto | nada | Monte, 1 madera. Ruinas, 1 piedra. Campo, 1 trigo. Fuente, 1 punto y 1 bien del que menos tienes. Desierto, 1 punto |
| Abrir una calzada en un lugar explorado | nada | 1 punto, y desde ahí todos llegan más lejos |
| Levantar una casa (no sobre una fuente) | 1 madera y 1 piedra | 2 puntos, o 4 en el desierto |
| Hacer aldea una casa tuya | 1 piedra y 2 trigos | 3 puntos, y desde ahí cosecha y cuenta doble |

- Si te falta un bien, 2 del que más tienes valen por 1. La pantalla lo dice antes de confirmar.
- Si levantas tu casa en la calzada de otro, a esa persona le llega 1 bien.
- **La casa de Dios.** Sin gastar trabajo, puedes ayudar con 1 bien. La primera ayuda de cada cosecha da 2 puntos; las demás, ninguno.
- **La cosecha** llega cuando todos jugaron. Cada casa da 1 bien de su terreno, cada aldea 2, y 1 más por cada fuente de al lado. Si
  entre todos completaron la etapa de la casa de Dios, llueve y se recoge todo; si no, la mitad. Después, quien empezó pasa a ser el
  último.
- **Los encargos** son tres por partida, a la vista. Quien cumple uno primero gana 5 puntos; los demás, 3.
- **Al final**, a las cinco cosechas (o tres, en la corta), lo que le sobró a cada quien va a la casa de Dios. Luego, en cada región,
  quien más tiene gana 5 puntos y el segundo 2 (si empatan arriba, 3 cada uno). Y en la fiesta cada casa con calzada da 1 punto y cada
  aldea 2; si en la última cosecha no se completó ninguna etapa, la mitad.
- Gana quien suma más. Si empatan, quien ayudó en más cosechas; si siguen iguales, ganan juntos.

Las etapas de la casa de Dios son el altar, los cimientos, los muros, el techo y la dedicación. Piden un bien por persona y 0, 1, 1, 2 y
2 más. En la partida corta son los cimientos, los muros y la dedicación, con 1, 2 y 2 más. Lo que se lleva de más queda para la que sigue.

## La pantalla
- **Se juega con un dedo.** Brillan los lugares donde se puede trabajar. Al tocar uno, la ficha de abajo dice qué se puede hacer ahí, cuánto
  cuesta y qué da; si solo hay una cosa, el segundo toque la hace. También se puede empezar por el trabajo: al tocar «Casa», se apaga todo lo
  demás. Nada gasta bienes con un solo toque.
- **La ficha mide siempre lo mismo** y va cambiando: los cuatro trabajos, un lugar, la obra, la espera, el reparto de la cosecha y, al final,
  de dónde salieron los puntos. Así el mapa no brinca.
- **Lo que pasa se cuenta una cosa detrás de otra** (`MS_C`) y los bienes vuelan de su lugar a quien los recibe. Lo que se ve es una «foto»
  que avanza con cada evento; los puntos y los bienes de arriba son los de la foto, no los de la partida. Si la persona juega, lo que falta
  por contar se pone de una vez. La cosecha y la cuenta del final toman la ficha entera, y un toque en el mapa las salta.
- **Me toca** cuando la foto llega a mi turno (`mio`), no antes: si no, se vería la ficha de la cosecha siguiente encima de la anterior.
- **La última ronda no tiene cosecha.** La pantalla lo dice en el marcador, al empezar el turno, en los lugares y en las hojas: quien no lo
  sepa guarda bienes que no sirven.
- **Al terminar** la mesa lleva `data-contando` mientras cuenta las regiones y la fiesta, y el cuadro de quién ganó espera a que se quite
  (`Final`, en `juegos-de-mesa.tsx`).
- **Los acomodos** salen del tamaño de la mesa, no del de la pantalla (`@container cz`): el teléfono de pie; poca altura; la ventana de la
  ciudad (323 × 430), donde el mapa se arrastra para que cada lugar siga siendo del tamaño de un dedo; y lo ancho, con quienes juegan a la
  izquierda y la ficha a la derecha.
- **Con el teclado** hay una lista con los lugares: enfocar uno lo elige, Entrar hace lo único que se puede o pasa a los botones de la ficha,
  y después de cada trabajo el foco vuelve a la lista.
- Los dibujos son propios, en SVG, sin imágenes: las losas con su grueso, las calzadas que se unen con las de al lado, las casas de cada
  familia (espiga, racimo, granada, palmera) y la casa de Dios en cinco etapas. De noche se prenden las ventanas.

## El mensaje
- Ayudar en la casa de Dios no compra nada: solo la primera ayuda da puntos, dar más no da más, y ningún encargo premia la obra.
- La lluvia llega para todos, también para quien no ayudó (Mateo 5:45).
- No se representa a Jesús, y ningún poste, pozo o adorno puede parecer una cruz.

## Dónde está cada cosa
- `shared/mesa/calzadas-mapa.ts`: el mapa, los terrenos, las regiones y las etapas, con su referencia.
- `shared/mesa/calzadas.ts`: las reglas. Los números están juntos en `REGLAS`, y los encargos en `ENCARGOS`. Lo que va pasando queda en
  `eventos`, con lo que dura cada cosa (`MS_C`).
- Para la pantalla: `jugadasDe` (todo lo que se puede), `llega`, `previa` (lo que cuesta, los cambios, los puntos, los encargos que se
  cumplen y a quién le llega un bien), `porQueNo` («Te falta 1 piedra»), `cupo`, `etapaDe`, `rinde`, `recoge`, `presencia` y `fiestaDe`.
- `shared/mesa/calzadas-bot.ts`: cómo piensa la computadora.
- `client/src/games/mesa3d/CalzadasPlana.tsx` y `calzadas.css`: la pantalla plana. Cuando esté la de 3D, entra en el primer lugar de
  `conPlana(…)`, en `entrada.tsx`, y esta queda para los teléfonos que no puedan con ella.
- `client/src/games/mesa3d/calzadas-dibujos.tsx`: los dibujos. Los colores salen de `Moldes`, que va una sola vez en la página.
- `client/src/games/mesa3d/calzadas-foto.ts`: la foto. Un evento nuevo también va aquí; su prueba repite partidas enteras y compara.
- `shared/mesa/hechos.ts` y `shared/mesa/caminos.ts`: lo que se cuenta y la historia con sus cinco capítulos.
- `shared/mesa-calzadas.test.ts`: las pruebas. `scripts/juegos/mide-calzadas.ts`: el simulador, que juega solo miles de partidas.

## Lo medido (1-ene-2027)
Computadora contra computadora, en nivel normal, con `npx tsx scripts/juegos/mide-calzadas.ts <tabla>`.

`puestos`, 2000 partidas de cinco cosechas por columna y 1500 de tres:

| | 2 personas | 3 personas | 4 personas |
|---|---|---|---|
| Quién gana, según el orden en que empezaron | 50 / 50 | 29 / 37 / 35 | 23 / 32 / 26 / 19 |
| Lo mismo en la partida corta | 47 / 53 | 31 / 42 / 28 | 26 / 33 / 20 / 22 |
| Cosechas con lluvia, de 5 | 3,5 | 3,6 | 3,3 |
| La casa de Dios termina con 3, 4 o 5 etapas | 40, 45 y 13 % | 25, 52 y 23 % | 35, 43 y 21 % |
| Puntos de cada quien | 63 | 59 | 57 |
| Distancia entre el primero y el segundo | 9,6 | 6,9 | 5,7 |
| Partidas que terminan a 5 puntos o menos | 36 % | 49 % | 58 % |
| Jugadas por persona (en la corta) | 27 (17) | 27 (16) | 27 (16) |

De dónde salen los puntos, con 4 personas: casas 11,8; aldeas 8,8; regiones 8,6; fiesta 7,9; la casa de Dios 7; encargos 5,7;
calzadas 5,6; explorar 1,2. En nivel difícil (300 partidas), los puestos quedan 51 / 49, 26 / 40 / 34 y 18 / 31 / 27 / 25.

En 22 500 turnos nadie se quedó sin un trabajo posible. En cada jugada hay unas 14 opciones.

`niveles`, 400 partidas cada uno:

| | Uno contra uno (lo parejo, 50 %) | Uno contra tres (lo parejo, 25 %) |
|---|---|---|
| Normal contra fácil | 89 % | 82 % |
| Difícil contra normal | 70 % | 52 % |
| Difícil contra fácil | 99 % | 94 % |

La fácil se distrae a propósito (`ruido`, 18). Con 9 le ganaba casi siempre a quien empieza. Ahora, quien hace una aldea si puede, si no una
casa, si no explora y al final abre calzadas, sin fijarse en el lugar, le gana 58 % de las partidas de dos y 69 % de las cortas (antes, 43 y
53 %). Quien juega del todo al azar le gana 8 y 19 %.

La difícil imagina unas 750 mesas por jugada, con un tope de 2500: en una computadora, casi siempre menos de 8 milésimas de segundo. Falta
medirla en un teléfono.

`maneras`: qué tanto gana alguien que juega siempre de una manera, contra rivales que juegan como siempre (400 partidas cada una, y 200 en
la última columna). Lo parejo es 50 % con 2 personas y 25 % con 4; hasta 5 puntos de diferencia pueden ser casualidad:

| | Normal, 2 | Normal, 4 | Difícil, 2 | Difícil, 4 |
|---|---|---|---|---|
| Como los demás | 50 % | 22 % | 51 % | 21 % |
| Explora de más | 49 % | 24 % | 40 % | 15 % |
| Abre calzadas de más | 19 % | 3 % | 34 % | 8 % |
| Levanta casas de más | 47 % | 21 % | 48 % | 19 % |
| Hace aldeas de más | 47 % | 18 % | 48 % | 18 % |
| Ayuda de más en la obra | 37 % | 13 % | 42 % | 18 % |
| Ayuda una sola vez por cosecha | 55 % | 27 % | 53 % | 25 % |
| Nunca ayuda en la obra | 46 % | 19 % | 43 % | 14 % |
| Nunca abre calzadas | 47 % | 26 % | 52 % | 21 % |
| Nunca hace aldeas | 32 % | 10 % | 29 % | 7 % |
| Nunca explora | 8 % | 0 % | 46 % | 12 % |

`encargos`: cuántas personas de la mesa cumplen cada uno cuando sale (1500 partidas por columna):

| Encargo | 2 personas | 3 personas | 4 personas |
|---|---|---|---|
| Dos casas en calzadas de otros | 12 % | 19 % | 24 % |
| Tres casas en el monte | 20 % | 27 % | 26 % |
| Tres casas en el campo | 25 % | 19 % | 20 % |
| Siete calzadas abiertas | 42 % | 40 % | 43 % |
| Ocho lugares explorados | 48 % | 46 % | 40 % |
| Una casa en el desierto | 49 % | 50 % | 50 % |
| Dos casas junto a una fuente | 55 % | 56 % | 61 % |
| Tres casas en una misma región | 64 % | 66 % | 68 % |
| Tres aldeas | 67 % | 69 % | 71 % |
| Casas en cuatro regiones | 69 % | 62 % | 58 % |
| Cinco casas con calzada | 84 % | 78 % | 76 % |
| Dos aldeas junto a Jerusalén | 87 % | 59 % | 47 % |

`historia`, 400 partidas por capítulo jugando como la computadora normal:

| Capítulo | Rivales | Gana | Segunda estrella | Tercera estrella |
|---|---|---|---|---|
| Jeremías, «Señales en el camino» | 1 fácil | 90 % | 5 casas (90 %) | 6 calzadas (42 %) |
| Esdras, «Cada uno a su ciudad» | 2 fáciles | 86 % | 3 aldeas (62 %) | 7 lugares (38 %) |
| Hageo, «Subid al monte» | 1 normal | 50 % | 4 etapas (60 %) | 2 encargos (52 %) |
| Nehemías, «Los que se ofrecieron» | 2 normales | 32 % | ayudar en las 5 cosechas (19 %) | primero en 3 regiones (25 %) |
| Zacarías, «Las calles llenas de niños» | 1 difícil | 27 % | 60 puntos (59 %) | terminar la casa de Dios (16 %) |

La computadora no busca las estrellas. Ayudar en las cinco cosechas y terminar la casa de Dios salen mucho más si uno se lo propone.

## Lo que se probó y no sirvió
- Que empiece quien menos puntos lleva, o que cada cosecha se juegue al revés: con 4 personas el segundo ganaba 38 o 40 % y el
  último, 10 %.
- Empezar con 2, 3 o 6 lugares a la vista: con 3 o 4 personas el primero ganaba entre 35 y 50 %. Solo ayuda con 2 personas, y basta uno:
  por eso el mapa chico empieza con las ruinas del norte ya exploradas.
- Etapas que pedían 0, 2, 3, 3 y 2 más: la casa de Dios casi nunca pasaba de los muros.
- El encargo «Completen dos etapas de la obra»: premiaba a quien ponía el último bien.
- «Diez lugares explorados» lo cumplía el 2 %. «Dos casas junto a Jerusalén», el 98 % entre dos; con tres casas, el 1 % entre cuatro.
- Sacar los pesos de la computadora de una cuenta sobre miles de partidas: jugaba peor que con los afinados a mano (36 contra 64 %).
- De antes: un punto por cada lugar explorado, que ayudar gastara un trabajo, puntos por las casas que otros levantan en tu calzada, y
  que las casas también dejaran llegar más lejos.

## Reglas al cambiarlo
- La pantalla se prueba en 375 × 812, 320 × 640, 812 × 375, 1280 × 800 y 323 × 430, con 2 y con 4 personas, de día y de noche.
- Ninguna etapa de la casa de Dios puede parecer una cruz: los cimientos con el altar delante lo parecían, y por eso llevan un atrio.
- Los números de `REGLAS` y los encargos están parejos entre todos. Si cambias uno, vuelve a correr el simulador y actualiza estas tablas.
- Después de publicarlo, cambiar las reglas invalida las partidas guardadas en los teléfonos, y los capítulos no cambian de orden.
- El terreno cubierto no se guarda en ningún lado: sale de la bolsa al explorar. Si se sorteara al empezar, lo vería quien abra la red, y
  también la computadora.
- Las jugadas son textos cortos (`x12`, `c12`, `k12`, `a12`, `o0`, `f`). `jugadaPorTiempo` termina el turno entero: el reloj vuelve a
  empezar en cada jugada, y una persona ausente frenaría la sala.
- El mapa no va dentro del estado (`mapaPara`): la partida se guarda en el teléfono y viaja por la red.
- La computadora tiene tope de mesas imaginadas, no de tiempo: piensa en el hilo de la página y, en línea, en el del servidor.
- Nada de números sobre los lugares, ladrón, premio al camino más largo, piezas en las esquinas ni caminos por los bordes: las calzadas van
  dentro del lugar.
