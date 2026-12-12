# El personaje de estudio frente a otras apps (el sistema comparativo)

El personaje 3D de la academia (docs/academia-personaje.md) se mejora por versiones, y cada versión se mide contra la
anterior y contra las apps que mejor lo hacen. Este documento explica el sistema, lo que se encontró en la primera
evaluación (10-dic-2026) y el plan por fases.

## 1. El sistema: banco de escenas, fotos guardadas y tarjeta de puntos

Está en el panel: **Administración → Academia → Personaje** (`/admin/academia?tab=personaje`, solo el admin).
El código está en `client/src/components/admin/personaje-banco.tsx`.

- **Escenas fijas** (`ESCENAS_BANCO`): los mismos personajes, con la misma ropa y el mismo encuadre, siempre: el que
  empieza (él y ella), los uniformes del ministerio y de la radio, un legendario y una épica completos, las dos caras,
  la foto de perfil, el pecho con medallas, la mano con lo que sostiene, las piernas y los ojos de color. Una escena
  nueva se agrega al final; las que ya están no se cambian (si no, no se pueden comparar).
- **Fotos guardadas por versión**: `client/public/academia/personaje-banco/<versión>/<escena>.webp`. La página pone a la
  izquierda la foto de la versión anterior y a la derecha cómo se dibuja hoy, con el motor que está en vivo.
- **Tarjeta de puntos** (`EVALUACION_PERSONAJE`): 16 partes, de 0 a 5, cada una comparada con la app que mejor la hace,
  con el puntaje de antes y el de ahora, y lo que todavía falta. Se corrige con cada versión, **con honestidad**: lo
  que no se hizo no sube.
- **Vista viva**: el personaje de cada escena girable, con botones para cada gesto y «Medir», que dice cuántas llamadas
  de dibujo, triángulos, geometrías y texturas usa, y cuánto pesan los modelos descargados.

### Cómo se hace una versión nueva

1. Antes de tocar el motor, en local (`npm run dev`), abrir la pestaña Personaje y tocar **«Descargar las N fotos»**
   (solo aparece en local). Mover las fotos a `client/public/academia/personaje-banco/<versión actual>/`.
   (Desde una consola también sirve `await window.__bancoPersonaje()`, que devuelve las fotos en datos.)
2. Agregar la versión nueva al final de `VERSIONES_PERSONAJE` (fecha y una nota corta).
3. Cambiar el motor. Si cambia el dibujo, subir `VERSION_RETRATO` en `personaje3d/index.tsx` (si no, los teléfonos
   siguen mostrando las fotos viejas que guardaron).
4. Comparar en la pestaña, en el teléfono (375×812), en claro y en oscuro.
5. Corregir la tarjeta de puntos con lo que de verdad cambió.

## 2. Con quién nos comparamos (diciembre de 2026)

| App | Lo que hace bien | Fuente |
| --- | --- | --- |
| Duolingo | Creador sencillo y «trajes» que se ganan en eventos (oct-2026); personajes que hablan con la boca | blog.duolingo.com/avatar-creator, blog.duolingo.com/october-2026-update, blog.duolingo.com/world-character-visemes |
| Bitmoji | Estilo 3D, color pieza por pieza, armario de looks guardados, moda de temporada | newsroom.snap.com/spring-bitmoji-fashion, support.bitmoji.com |
| Roblox | Cabezas dinámicas con expresión (obligatorias desde feb-2026), ropa en capas, maquillaje en prueba | devforum.roblox.com (dynamic head migration, avatar creators) |
| Tomodachi Life: Living the Dream (abr-2026) | 115 peinados nuevos, 19 cejas, 15 ojos y el modo guiado «Ayúdame» | simscommunity.info (release features) |
| Memoji (iOS 26) | La cara que copia la expresión; muchos detalles de cara | appleworld.today (memoji iOS 26) |
| Fortnite | Taquilla con buena luz y estilos por prenda; **quitó los colores de rareza** (v29.20) y hubo quejas | pcgamer.com (rarity removal), dev.epicgames.com (rarities) |
| Habitica | Separa el equipo que da puntos del «disfraz» que solo se ve | habitica.fandom.com (Class System, Market) |
| Finch | La mascota crece con la constancia | help.finchcare.com (New User Guide) |
| Pokémon GO | Tienda de estilo y prendas de eventos | pokemongo.com (style shop) |

Lo que ya no está: **Ready Player Me cerró** el 31-ene-2026 (lo compró Netflix) y **Khan Academy quitó los avatares**
(ahora Khanmigo con accesorios). Lo que no hay que copiar: membresías para vestirse, dos monedas, cajas de botín y
ropa que da ventajas (Prodigy recibió críticas por eso: fairplayforkids.org/prodigy-losing-equation).

## 3. Lo que fallaba en la versión 1 (PR #310)

Visto en las fotos del banco (`personaje-banco/v1/`):

1. **Los ojos**: oscuros y sin blanco. El error: la malla de los ojos de Quaternius trae el material de las cejas, así
   que se pintaban con la textura y el color del pelo.
2. **La mirada al piso**: la animación de reposo baja la cabeza; en la foto de perfil se veían tristes.
3. **Puños cerrados** en todas las poses, y de frente rígido, como en una ficha técnica.
4. **Luz apagada**: una luz de cuarto genérica; la figura no se despegaba del fondo.
5. **El resplandor de fuego legendario encandilaba**: nueve hogueras con sus brillos sumados; un fogonazo blanco.
6. **La rareza casi no se veía**: una rayita de color debajo de cada prenda.
7. **Ropa de fantasía medieval** (capuchas, chalecos acolchados, botas con remaches) que no va con una academia de hoy;
   los uniformes van pintados sobre una chaqueta medieval. «Doce camisas» son 2 o 3 formas con colores distintos.
8. **Pocas opciones de cara y cuerpo**: 2 peinados por base, sin color de ojos, sin estatura ni complexión.
9. **Nada se revela**: lo que se gana aparece en una lista, sin escena.

## 4. Lo que cambió en la versión 2 (10-dic-2026)

- **Ojos vivos** (`personaje3d/cara.ts`): el material correcto, la esclera más clara, parpadeo natural (a veces doble),
  la mirada con saltitos como los de verdad, **8 colores de ojos** (`COLORES_OJOS_3D`; los guardados antes quedan en
  café) y las cejas que suben al celebrar.
- **Mira a quien lo mira**: la cabeza y el cuello giran hacia la cámara, con tope y suave; lo que falta lo hacen los
  ojos. En la foto de perfil mira de frente.
- **Manos abiertas**: los dedos se abren desde el puño de las animaciones (la mano que sostiene algo queda como la
  pide lo que sostiene).
- **Estudio de foto** (`personaje3d/estudio.ts`): luz principal cálida con sombra suave, contorno naranja y frío,
  reflejo de un estudio propio (los ojos y el metal brillan), piel con brillo cálido en los bordes, aro de luz en el
  piso y brasas que suben detrás en la vista viva (nunca con «reducir movimiento»).
- **Tres cuartos**: el personaje se presenta un poco girado, como en las fotos de estudio (el pecho, de frente). La
  cabeza un 7 % más grande.
- **La cámara se acerca a lo que se elige**: en el creador (la cara para piel y ojos, la cabeza para el pelo) y en el
  vestidor (la cabeza para lo de la cabeza, las piernas para pantalones y calzado…), con un viaje suave.
- **La rareza a la vista**: las prendas raras, épicas y legendarias tienen fondo y borde de su color y su nombre
  escrito; las legendarias brillan.
- **El fuego legendario**: un aro de llamas, altas detrás y bajas delante, pintadas con su color.

Tarjeta de puntos: de 27 a 35 sobre 80 (el detalle, en la pestaña).

## 5. Lo que cambió en la versión 3 (10-dic-2026): los gestos hechos a mano

La biblioteca de animaciones (30) no trae orar, saludar ni aplaudir, así que estos gestos se arman en el motor, encima
de la animación de reposo, con los huesos del esqueleto (`personaje3d/gestos.ts`):

- **Saludando** (libre): sube la mano libre y la mueve; si sostiene algo, saluda con la otra.
- **En oración** (libre): las manos juntas frente al pecho, la cabeza baja y los ojos cerrados.
- **Aplaudiendo** (Estrellas, plata): palmas frente al pecho, con sorpresa en la cara.
- **Reverencia** (Lo sabe explicar, oro): la mano derecha al pecho y el tronco inclinado.
- **Alabando** (Fiel en lo poco, oro): los brazos suben por delante hasta arriba, con las palmas al frente, y
  se mecen un poco; la foto de cuerpo entero deja lugar arriba para las manos.

Cómo funciona: cada gesto dice, para cada momento, dónde va cada muñeca (desde el pecho o el hombro), hacia dónde
apuntan los dedos y la palma, hacia dónde sale el codo, cuánto se inclina el tronco y la cabeza, cuánto mira a quien
lo mira y cuánto cierra los ojos. Un "doble hueso" (brazo y antebrazo) calcula el codo, el antebrazo toma casi todo el
giro de la muñeca y todo entra y sale suave sobre la animación. El marco del cuerpo sigue solo el giro del pecho: el
encorvado de la animación de reposo no cuenta (si contara, las manos de la oración quedaban en la barriga).

Algo que hay que saber de three.js: el mezclador de animaciones **solo escribe en un hueso cuando su valor cambia**, y
en los reposos de la biblioteca hay pistas que no cambian nunca (spine_01, las manos, los dedos y, en el reposo con
farol, el brazo derecho). Por eso todo lo que el gesto le suma a un hueso se le quita antes del cuadro siguiente
(`Gestos.quitar`); sin eso, en el vestidor la figura se iba doblando al orar y se quedaba así. La prueba
`gestos.test.ts` lo revisa con un esqueleto de juguete (y también que la muñeca llegue, los dedos, la palma y el codo).

En el banco hay 5 escenas nuevas, una por gesto, retratadas en su mejor momento. Tarjeta de puntos: de 35 a 36 sobre
80 (gestos de 2 a 3; para subir más faltan decenas de gestos: de temporada, en pareja y con sonido).

## 6. Lo que cambió en la versión 4 (11-dic-2026): el revelado

Antes, al ganar una prenda, la celebración mostraba al personaje ya vestido y saltaba: no se veía qué era lo nuevo ni
cuánto valía. Ahora (`CelebracionLogros` en `components/academia/logros.tsx`):

1. **Llega la prenda**: cae su miniatura (la más rara, si el logro abre varias) con el borde, los rayos que giran y el
   nombre de su rareza (Rara, Épica o Legendaria; la común sin rayos), con un soplo y tres notas que suben.
2. **Se la pone**: a los 2 segundos la miniatura se va hacia el personaje, un destello del color de la rareza y un
   acorde que brilla más cuanto más rara es (`sonarLlega` y `sonarPuesta` en `components/practicas/sonido.ts`).
3. **La luce**: da una vuelta entera (`Escenario.vuelta` en el motor; si ya iba girando, termina siempre de frente) y
   salta. Si el logro solo abre un gesto, en vez de saltar hace el gesto nuevo.
4. Abajo, cada cosa nueva lleva el punto del color de su rareza.

Con «reducir movimiento» no hay escena: se ve directamente el personaje con lo nuevo, como antes. Ponérselo con el
botón no repite la escena. Además, en el vestidor las legendarias tienen un **brillo que pasa** cada pocos segundos
(`.brillo-legendario` en `client/src/styles.css`, apagado con «reducir movimiento»).

El dibujo de las escenas del banco no cambió (las fotos de la v3 siguen valiendo para comparar). Tarjeta de puntos: de
36 a 39 sobre 80 (revelado de 2 a 4; rareza de 4 a 5).

## 7. Lo que cambió en la versión 5 (11-dic-2026): el camino

Antes, lo que se podía ganar estaba escondido en cada pestaña del vestidor, cerrado con un candado, y la tarjeta de
«Mis logros» decía el próximo logro sin decir qué se ganaba con él. Ahora:

1. **«Lo próximo que se abre»** en el vestidor (`Camino` en `client/src/pages/academia-personaje.tsx`): una tira que se
   desliza con una parada por cada familia de logros (y una por el fuego), del más cerca al más lejos. Cada parada
   muestra lo más raro que abre (su miniatura con el borde de su rareza, y «y N más» si abre varias cosas), el logro
   que lo abre, lo que pide («Estudia 7 días seguidos»), la barra y cuánto falta («Llevas 5 de 7. Te faltan 2.»).
2. **Probárselo de un toque**: al tocar una parada se abre la pestaña de esa prenda y el personaje se la prueba (un
   gesto, lo hace), con el aviso «Así se vería. Todavía no la tienes.» y la misma barra. La parada que se está
   probando queda marcada.
3. **La tarjeta de «Mis logros»** (salón, «Practicar» y la portada de la academia) dice ahora el premio que viene
   («Lo próximo: Chaleco azul jacinto») con su barra; si ya lo tiene todo, vuelve a decir el próximo logro.
4. El nivel de fuego se mide por puntos (antes, por niveles), igual en el camino y en el aviso de la prueba.

El cálculo es `caminoDe3D` (y `principalDe`, lo que se muestra de cada parada) en `shared/academia-personaje.ts`, con
su prueba. Solo usa lo que ya manda el servidor en `/api/academia/logros` (lo que lleva en cada familia y sus puntos de
fuego): no hay nada nuevo en la base. Los especiales no entran en el camino porque no tienen cuánto falta. El dibujo de
las escenas no cambió (siguen valiendo las fotos de la v3; en el banco, `fotos: "v3"`). Tarjeta de puntos: de 39 a 41
sobre 80 (lo que sigue a la vista, de 2 a 4).

## 8. Lo que cambió en la versión 6 (11-dic-2026): los conjuntos

Antes, cada prenda se ganaba sola y nada invitaba a juntarlas. Ahora hay **conjuntos** (`CONJUNTOS_3D` en
`shared/academia-personaje.ts`): piezas que van juntas y un premio que solo se gana teniéndolas todas.

| Conjunto | Tipo | Piezas | Premio |
| --- | --- | --- | --- |
| Traje de camino | traje | chaleco, pantalón y botas de camino, capucha y cayado | Medalla del caminante (épica) |
| Traje azul jacinto | traje | chaleco y pantalón azul jacinto, lámpara y botón de la llama | Llama azul, un resplandor (épico) |
| Traje grana | traje | chaleco y pantalón grana, hombrera, corona de olivo y pluma | Medalla del vencedor (legendaria) |
| Traje de arena | traje | chaleco, pantalón y botas arena, capucha arena y cántaro | Viento del desierto, un resplandor (legendario) |
| Colección de botones | colección | los 9 botones | Medalla del coleccionista (épica) |
| Los cinco peldaños | colección | las medallas de los 5 niveles | Luz del graduado, un resplandor (legendario) |

1. **El premio no se guarda en ninguna parte**: su requisito es `{ conjunto: "camino" }` (`Requisito3D`) y está abierto
   cuando lo están todas sus piezas (`requisitoCumplido`). Lo decide lo mismo que decide los logros, en el servidor, y
   el servidor no guarda un premio que no se ganó (`normalizarAspecto`). Nada nuevo en la base.
2. **Se celebra con el logro que lo completa**: `conPremiosDeConjuntos` agrega el premio a las prendas del último logro
   nuevo que abrió una de sus piezas, una sola vez; la celebración dice «¡Conjunto completo: Traje azul jacinto!» y
   el revelado muestra el premio (es lo más raro).
3. **La pestaña «Conjuntos»** del vestidor: cada conjunto con su figura vestida entera, cuántas piezas tiene, cuáles
   le faltan (tocándolas se prueban y dice cómo se abren) y su premio. Un traje se pone entero de un toque («Ponerme
   el conjunto», o «Ponerme lo que tengo» si está a medias); uno incompleto se prueba entero («Ver el conjunto
   completo»). Una colección no cabe puesta a la vez: se pone su premio.
4. **El camino** trae el premio en la parada del logro que completa el conjunto (si le falta solo esa pieza), y lo
   muestra primero con «Completa «Traje de camino»»; al tocarla se prueba el conjunto entero. Los conjuntos no tienen
   parada propia: su avance es de piezas y no dice cuánto falta de verdad.
5. **Los premios en el motor** (`accesorios.ts`): la Llama azul es un aro de llamas azules con una columna de luz; el
   Viento del desierto, cintas de arena que giran a tres alturas y granos que suben; la Luz del graduado, rayos de oro
   que giran despacio detrás (muchos y finos, nada que parezca una cruz). Las medallas llevan íconos nuevos: un camino
   entre lomas, tres botones y una corona de olivo con una llama.

Las pruebas de `shared/academia-personaje.test.ts` cuidan que cada pieza exista y se gane con un logro, que un traje
tenga una pieza por ranura, que el premio solo se abra con todas, que se celebre una vez y que el camino lo traiga. El
dibujo de las escenas del banco no cambió (`fotos: "v3"`). Tarjeta de puntos: de 41 a 44 sobre 80 (colecciones, de 0
a 3). Lo que falta en colecciones: la armadura de Dios (piezas nuevas) y conjuntos por temporada.

## 9. Lo que cambió en la versión 7 (11-dic-2026): el marco y el título

Antes, en el cuadro de honor y en las clasificaciones solo se veía la cara y el nombre: nada de lo ganado se lucía
fuera de «Mi personaje». Ahora cada uno lleva un **marco** alrededor de su foto y un **título** debajo de su nombre,
los dos ganados con los logros (como los marcos y los títulos de Roblox, Duolingo o los juegos de cartas).

| Qué | Cuántos | Cómo se ganan |
| --- | --- | --- |
| Marcos | 9 (cedro y cobre, plata, estrellas, corona de olivo, zafiro, oro, llamas y gloria) | 2 con los especiales del primer paso y del día; los demás con rangos altos (Plata a Fuego) |
| Títulos | 41 («Aprendiz», «Siervo fiel», «Más que vencedor», «Sabio y entendido», «Graduado de los cinco niveles»…) | de las cuatro rarezas; casi todos en rangos y especiales que no abrían nada |

1. **Son prendas como las demás**, en dos ranuras nuevas que no se ven en el cuerpo (`RANURAS_FOTO`: `marco` y
   `titulo`, en `PRENDAS_3D`). Así sirve todo lo que ya había: el servidor decide qué tiene abierto
   (`normalizarAspecto`), se visten solos con lo más raro (`vestirSolo3D`), salen en el camino y se celebran con su
   logro. Nada nuevo en la base: el aspecto ya se guardaba entero.
2. **El título va en masculino o femenino** según el personaje (`nombreM` y `textoTitulo`): «Siervo fiel» o «Sierva
   fiel», «Obrero aprobado» u «Obrera aprobada». Varios aluden a la Biblia en la RV1960: «buen siervo y fiel»
   (Mateo 25:21), «más que vencedores» (Romanos 8:37), «sabio y entendido» (1 Reyes 3:12), «escriba diligente»
   (Esdras 7:6) y «oro refinado en fuego» (Apocalipsis 3:18). Son títulos, no citas: no llevan la referencia.
3. **Los marcos se dibujan en SVG** alrededor de la foto (`personaje3d/marcos.ts` y `MarcoDeFoto`): aros con brillo,
   vetas de cedro, estrellas que titilan, la corona de olivo con su cinta, una gema abajo, llamas que se mueven y los
   rayos de la gloria que giran despacio. Nada que parezca una cruz: estrellas y llamas en número impar, los rayos
   fuera de los ejes y la corona abierta arriba (lo cuidan las pruebas de `marcos.test.ts`). Con «reducir
   movimiento», quietos. El retrato guardado no cambia (`huellaAspecto` no los mira).
4. **Dónde se ven**: el podio y la lista del cuadro de honor (con marco, el marco reemplaza el aro del puesto), la
   comunidad, el perfil de cada estudiante y la clasificación de cada materia.
5. **La pestaña «Marco y título»** del vestidor: los marcos con la foto de cada uno puesta y los títulos (los que tiene
   primero; de los que faltan, los más cerca, y «Ver todos»). Encima, «Así te ven en las clasificaciones» con el nombre
   del cuadro, la foto y el título; lo que falta se prueba ahí mismo. Un punto en la pestaña avisa al que ya ganó
   alguno y todavía no lleva ninguno. La celebración muestra «Así te verán en las clasificaciones».

El dibujo de las escenas del banco no cambió (`fotos: "v3"`). Tarjeta de puntos: de 44 a 45 sobre 80 (en las listas y
el perfil, de 3 a 4). Lo que falta ahí: que la foto de las listas lo muestre con su gesto y un fondo que se gana.

## 10. El plan por fases

| Fase | Qué | Partes que suben |
| --- | --- | --- |
| A (v2, hecha) | Estudio de foto, cara viva, manos, rareza, cámara | cara, luz, vida, rareza |
| B | **Ropa de hoy**: polos de los uniformes, camiseta, camisa, suéter, falda, vestido y toga, hechos sobre el cuerpo de los modelos (capas que siguen al esqueleto) en vez de chaquetas medievales; **tintes** que se ganan y se eligen por prenda | ropa, colores |
| C (gestos en v3, revelado en v4, camino en v5, conjuntos en v6, marco y título en v7) | **Gestos** hechos a mano en el motor (saludar, aplaudir, orar, alabar, reverencia); **revelado**: la prenda llega, se la pone y gira; **camino** con lo próximo que se abre; **conjuntos** con su premio; **marco y título** junto a la foto; **tarjeta para compartir** por WhatsApp | gestos, revelado, progreso, colecciones, social, compartir |
| D | Más peinados (y velo o pañuelo), estatura y complexión, forma de ojos y cejas; medir en un teléfono modesto | pelo, cuerpo, cara, teléfono |

Reglas que siguen valiendo en todas las fases: nada que parezca una cruz; nada se compra (todo se gana estudiando);
la ropa no da ventajas; lo que se ve en el teléfono primero; el servidor decide lo que se gana.
