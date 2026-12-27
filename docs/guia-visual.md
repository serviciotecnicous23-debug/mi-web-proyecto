# La guía visual de «El aprendiz del templo» y Jerusalén en línea

Pedido de Luis (13 de noviembre de 2026): el juego «está bueno, pero se ve como para niños de 5 años… parece muy 2002».
Hay que subir el nivel de cada área: la animación, el diseño, los personajes, las tablas de texto y los íconos. Esta guía
es **la regla para todo lo visual**: lo que ya existe y lo que se haga después, en cualquier sesión. Si algo nuevo no la
cumple, no está terminado.

## 1. La dirección de arte en una frase
**Jerusalén del siglo VIII a. C. contada como una ilustración cálida y seria**: estilizada (formas simples y legibles en
un teléfono), pero con proporciones creíbles, luz de verdad, materiales con peso y una paleta de tierra, piedra, lino,
cedro y oro. Pensada para adolescentes y adultos de la iglesia, no para niños pequeños. Referencias de oficio: la luz por
capas de *Genshin Impact* (cielo, niebla, resplandor y sombras suaves), la calidez de *Sky: Children of the Light*, la
lectura clara de *Animal Crossing* y la sobriedad de las ilustraciones bíblicas clásicas.

## 2. Lo que no se hace
- Nada que parezca una cruz: ni en adornos, ni en correas, bastidores, herrajes, rejas, ventanas o íconos.
- Emojis como íconos dentro del juego (en botones, listas, tiendas, álbum o estaciones). Los emojis solo pueden quedar en
  texto de conversación o en avisos cortos, nunca como la imagen de una cosa.
- Colores primarios puros y saturados (`#ff0000`, `#00ff00`, azul eléctrico). Todo color sale de la paleta (sección 4).
- Personajes cabezones de 2 a 3 cabezas (el estilo «chibi» lee como infantil). Ver la sección 6.
- Luz plana sin sombras, o escenas sin niebla ni profundidad.
- Animaciones que se mueven todas al mismo tiempo y al mismo ritmo (sin superposición ni seguimiento).
- Texto sobre fondos sin contraste suficiente.

## 3. El motor de imagen (lo que comparten todos los mundos 3D)
Todos los mundos (la ciudad, el templo, la casa y los edificios por dentro, el huerto, el aula, el estudio de «¿Quién es
sabio?», el patio de los juegos) dibujan con la misma tubería de imagen, en `client/src/games/templo/motor/`:
- **Calidad por niveles** (alta, media y baja), elegida sola según el aparato y bajada sola si los cuadros por segundo no
  alcanzan (meta: 60 en computadora, 30 estable en teléfono). Quien juega puede fijarla en los ajustes.
- **Luz por capas**: cielo y suelo (hemisférica, con el tono de la hora), el sol (direccional, sombras suaves), una luz de
  contorno que separa a las personas del fondo y, adentro, el rebote cálido de las lámparas.
- **Oclusión ambiental** para asentar las cosas en el piso: horneada en los colores de cada malla (barata, siempre) y, en
  calidad alta, también en pantalla (N8AO, modo rendimiento en teléfonos).
- **Resplandor** solo para lo que brilla de verdad (fuego, lámparas, oro, el cielo del atardecer), a media resolución.
- **Tono y color**: tono fílmico (AgX) al final, y encima la gradación de color del juego (luces cálidas doradas,
  sombras con un poco de azul pizarra). Nada de colores lavados ni quemados.
- **Niebla y profundidad**: niebla del color del cielo, más densa a lo lejos; en las escenas grandes, un poco de color de
  aire en lo distante.
- **Bordes suaves**: SMAA (no MSAA junto con él).
- **Respeto por el movimiento**: si el aparato pide «reducir el movimiento», se quitan los temblores de cámara, los
  destellos fuertes y el balanceo de más.

## 4. La paleta
Todo color nombrado vive en un solo archivo (`client/src/games/templo/three/paleta.ts` para el 3D y las variables de
`templo.css` para la pantalla). Familias:
- **Piedra de Jerusalén**: crema dorado, arena, piedra caliza en sombra.
- **Tierra y adobe**: ocre, siena tostada, barro cocido.
- **Madera**: cedro claro y oscuro, acacia.
- **Telas**: lino crudo, lana natural, y los tintes de la época: azul jacinto, púrpura, carmesí (grana), ocre y verde
  olivo, siempre un poco apagados.
- **Metales**: bronce, oro viejo (no amarillo de caricatura).
- **Con el sol de este juego lo claro se quema**: la piedra va en tono medio (cerca de `#c4a882`), nunca crema; las telas,
  desteñidas por el sol; los cántaros, terracota apagada.
- **Naturaleza**: verde olivo y salvia, cielo de Judea (azul pálido), atardecer ámbar.
- **Tinta**: casi negro cálido para texto y contornos.
Regla de proporción: 60 % neutros cálidos, 30 % un color de apoyo por escena, 10 % acentos (oro, un tinte fuerte).

## 5. Materiales y formas
- Las mallas se arman con `GeoBuilder`; cada pieza lleva su color de la paleta y, al construirse, su oclusión horneada
  (más oscuro donde toca el piso o en los rincones).
- Biselados y bordes redondeados en lo que se toca (muebles, jarras, columnas): nada de cubos crudos.
- Variación sutil: ninguna pared de un solo color plano; manchas de desgaste, juntas de piedra, vetas de madera.
- **Los materiales son pinturas** (`MATERIALES`, en `three/pinturas.ts`): 26 capas en una sola textura (sillar, campo, revoque,
  tierra, losas, cedro, viga, barro, lana, cesta, metal, alfombras…). La pintura trae la forma (la veta, la junta, la trama) y
  la pieza pone el color. `m.con("cedro")` dice de qué es lo que sigue; sin decirlo se adivina por el color, y los cafés
  oscuros salen de madera: la tierra labrada se pide como `"surco"` y lo brillante se arma con `new GeoBuilder({ capa: "metal" })`.
  `losas` es un enlosado entero, con sus juntas: una losa suelta va con `"sillar"`.
- **Las hojas son racimos pintados** (`m.follaje`, en `three/follaje.ts`): `mata`, `manta`, `copa`, `corona` y `parada`, en una
  malla más por lugar, con el viento de siempre. Ninguna planta se arma con bolas verdes.
- **El metal** refleja el cielo arriba y el piso tibio abajo, con una franja clara en el horizonte, y casi no tiene color
  propio. **El agua** es verde azulada de día y oscura de noche, con ondas en varias direcciones.
- Lo que alumbra (lámparas, fogón, brasero, horno) lleva su llama, su resplandor y una luz cálida en lo que la rodea.
  **La llama va con la pieza**: `v.lumbre(x, y, z, alto, clase)` en el `GeoBuilder` de lo encendido (0, lámpara; 1, fuego de
  leña; 2, una lengua suelta) se mueve y se copia con ella, y `mallaDeLuz(v, …)` (`three/llamas.ts`) devuelve la malla con
  todas sus llamas. Las que cambian en cada cuadro (el altar, las antorchas del templo) se ponen con `fx.flame`. Nada que
  arda se hace con una bola amarilla ni con un brillo pintado.
- **Una pared junto al fuego se tiñe, no se quema**: la luz de los fuegos tiene un tope (`luzDeFuegos`, en `three/luces.ts`).
- **Lo que comparten varios mundos se marca** con `compartido(...)` (`three/dibujantes.ts`), y cada mundo abre y cierra su
  dibujante con `nuevoDibujante` y `cerrarDibujante`, nunca con `new THREE.WebGLRenderer` ni `dispose` a mano: un material
  compartido se acuerda de cada dibujante que lo usó y, sin esto, cada visita a una casa dejaba guardada toda su memoria.
  `liberar` no toca lo compartido. En el teléfono las pinturas van a 384 px y en la computadora a 512.
- **Los botones se acomodan según la caja del juego**, no según la pantalla (`@container hud`, en `templo.css`): dentro de la
  página el juego es más bajo que a pantalla completa. Se revisa en 390×664, 375×812 y acostado.

## 6. Los personajes
- **Son las pinturas mismas** (desde el 26-dic-2026): cada persona es una malla sacada de su pintura, con la pintura encima
  (docs/arte-de-los-juegos.md, «La gente del juego en 3D»). No se arman personas con cajas ni cilindros.
- Un adulto sin tocado mide 1,17 (`ART`, en `three/esqueleto.ts`) y las proporciones son las de las pinturas, de unas 4 cabezas.
  Los asientos y las mesas están a esa medida: un banco, de 0,25 a 0,28; una silla, hasta 0,47; una mesa, 0,5.
- Quien se sienta dice a qué altura (`Rig.asiento`); sin eso, se sienta en el suelo.
- La ropa del mercado tiñe la prenda de la pintura (`tinteDe`): se conservan sus pliegues y su luz. Las franjas, las orlas y los
  bordados los dibuja la tarjeta de video (`ROPA`, en `three/gente.ts`). Lo que se lleva (zurrón, vara, lámpara) cuelga de los huesos.
- **Animación con oficio** (los principios de la animación clásica):
  - superposición y seguimiento: el manto, las mangas, el pelo y las correas siguen al cuerpo con resortes un poco
    blandos (amortiguación de 0,5 a 0,8), no rígidos;
  - el caminar: cadera y hombros en contrapunto, el peso que baja en cada paso, los brazos con codo, la cabeza que
    acompaña el paso;
  - en quietud, respiración y cambio de peso cada tanto; nadie queda congelado;
  - anticipación antes de un gesto (agacharse, levantar, entregar) y asentamiento al terminar;
  - giros con aceleración y frenado (nunca de golpe).
- La ropa ya se mueve sola (`telaMueve`, en `three/gente.ts`): el ruedo sigue al cuerpo con un resorte (se queda atrás, pasa
  de largo al frenar, se abre en las curvas) y la falda acompaña a los muslos.
- Los gestos (caminar, saludar, orar, cargar, sentarse…) son ángulos en `three/pose.ts`; `esqueleto.test.ts` cuida que los pies
  toquen el piso, que quien se sienta quede en su asiento y que las manos lleguen a donde dice el gesto.
- **De noche y bajo techo a la gente siempre se le ve la cara**: su material lleva una luz mínima (`LUZ_MINIMA`, en
  `three/gente.ts`), que de día no agrega nada.
- **La cámara se acerca al quedarse quieto** (`CamaraCerca`, en `motor/camara.ts`): al andar se ve el lugar; parado, a la gente.
  Con movimiento reducido no se mueve. Los nombres y las burbujas van sobre la cabeza (`SOBRE_LA_CABEZA`).
- Quien trabaja lo hace de verdad: la azada se toma con las dos manos (`enLasDosManos`), y arar, segar, regar, sembrar y
  recoger tienen su gesto. Un mueble que se pone delante de alguien (un atril) no le tapa la cara.
- En una foto (`Figure.posando`) la persona no pestañea; la ropa del mercado se retrata de cerca, cada prenda donde va
  (`ENCUADRE`, en `casa/vistas3d.ts`).
- El cuerpo de choque (`PLAYER_R`) no cambia al cambiar el dibujo.

## 7. Los escenarios
- Arquitectura con detalle a tres distancias: la silueta (lejos), los volúmenes y aberturas (media distancia) y los
  detalles de cerca (dinteles, umbrales, juntas, vigas, herrajes).
- Vegetación que se mueve con el viento (olivos, palmeras, parras, hierba), con el mismo viento para todo.
- Agua con brillo y movimiento (fuentes, pozos, el mar de bronce).
- Partículas con sentido: polvo en los rayos de luz, humo del horno, chispas del altar, pétalos en su estación.
- **Los utensilios salen de un solo lugar** (`ciudad/piezas.ts`): cántaro, tinaja, ánfora, olla, maceta, candil, cesta con su
  carga, saco, leña, escalera de mano, tapete, almohadón, puerta de cedro, ventana, portón labrado, columna con capitel de
  lirio (1 Reyes 7:19), brocal, horno, fuente, banco, oveja y árbol. Se ponen con `poner(m, lugar, armar)`; con `clave` se
  arman una vez y se copian. Lo nuevo se agrega ahí, no dentro de una escena.
- **Un edificio que se ve de cerca es hueco**: paredes con sus aberturas de verdad (`paredConHuecos`, `fachada`), marco,
  puerta y, de noche, el cuarto con luz. Nunca un rectángulo oscuro pintado en el muro.
- **Nada tapa a quien juega**: en lo que queda entre la cámara y el jugador se abre un hueco redondo (`three/hueco.ts`). Un
  material nuevo que se mueve o se recorta lleva su pareja en `parejaDeNormales`, o la sombra de contacto sale donde no es.
- **Lo que se moja**: con lluvia, el piso se oscurece y tiene charcos que se secan después (`mojadoMateriales`).
- **Sin repeticiones a la vista**: la tierra y el pasto mezclan dos veces la misma pintura, una girada y más grande. Un piso
  grande nuevo usa esas capas.
- Lo que cambia con el año (los campos, los frutos, los pétalos) se arma una sola vez y la estación solo cambia
  uniformes o lo que se ve (como `Campos.setEstacion` en `ciudad/campos.ts` y la malla «frutos» de cada barrio): nunca
  se vuelve a armar la ciudad porque cambió el mes.
- Lo que ya está hecho, para copiarlo en un lugar nuevo: la hierba con viento por bloques (`ciudad/suelo-vivo.ts`), el
  polvo en la luz (`Polvo`, en `ciudad/clima.ts`), las hortalizas con hojas (`hortaliza`, en `ciudad/escenario.ts`) y la
  animación con resortes (`inercia`, en `three/pose.ts`). Ninguna planta ni mata es un cubo.
- El agua se pinta con `C.agua` (o un celeste parecido) y acostada: así tiene sola sus ondas, el reflejo del cielo y
  el destello del sol (`DETALLE_AGUA`, en `three/builder.ts`). Un agua con su propio material lleva `conOndas`.
- Un piso de piedra se arma con `tiles` (losas trabadas con bisel), nunca con una cuadrícula pareja, y con `tono` lleva
  la sombra junto a los muros y el desgaste de los caminos.
- Lo que crece (un sembrado, una mata) se mueve con el viento: la hierba con `hierbaCon` (en `ciudad/suelo-vivo.ts`) y
  lo sembrado con `matteMatViento` (en `three/builder.ts`), con el pie quieto en la tierra.
- Toda tela (bandera, estandarte, banderín, toldo) se arma con `Telas` (en `three/telas.ts`) y se mece con el viento;
  nunca es una caja quieta.
  Un toldo da sombra con una copia quieta que no se ve (la arma `Telas.toldo`): lo que se mueve no se hace sombra a sí
  mismo.
- Lo nuevo en un lugar que ya existe no gasta el azar compartido (`vary`, `jar`, los árboles): va con colores fijos o con
  su propio azar, así lo demás queda igual.
- Un muro de piedra se arma con `sillares` y uno de barro con `revoque` (en `ciudad/muros-casa.ts`): nunca una caja lisa
  con rayas. La piedra, con hiladas trabadas, bisel y esquinas trabadas; el barro, con manchas de lluvia y lomas suaves.
  Lo grande y antiguo (la muralla, el palacio) lleva piedras grandes almohadilladas; lo que casi no se ve (la muralla
  por fuera) puede quedar lisa. Dos caras que están a la misma altura parpadean: siempre al menos un centímetro aparte.
- Una superficie grande del color de la tela (el revoque del adobe) va con `matteMatLiso`: el relieve fino de la tela
  la arruga como papel con el sol rasante.
- Muchas sombras de contacto de un mismo lugar van en una sola malla (`sombrasDeContacto`, en `three/luces.ts`).
- Un fuego nuevo que alumbra de noche se agrega a la lista de fuegos de su mundo (`ponerFuegos`, en `three/luces.ts`)
  con el rectángulo donde alumbra (y, si hay pisos, las alturas `alto` y su `alcance`); los materiales de siempre ya lo
  reciben (`conFuegos`). Lo que se dibuja aparte con su propia luz (una foto, un muñeco) va dentro de `sinFuegos`.
  Cada mundo pone sus fuegos justo antes de dibujarse y los quita después (`apagarFuegos`): a veces se dibujan dos.
- Un lugar techado que se ve por dentro lleva su sombra de techo (`ponerTecho`, en `three/luces.ts`): bajo techo la luz
  del cielo casi no llega. Si el techo se aclara para ver adentro, igual da sombra.
- Una talla o un adorno sobre un fondo del mismo material (oro sobre oro, piedra sobre piedra) va en un tablero con el
  fondo más oscuro y la talla más clara, para que se lea a la distancia de la cámara.
- Todo mueble o pieza que se apoya en el piso lleva su sombra de contacto (como `sombraDeMueble`, en
  `casa/mundo-casa.ts`), y los pisos, la sombra junto a los muros (`tono`).
- **Lo viejo y lo roto** sale de la pieza entera (`vieja`, en `three/ruinas.ts`): la misma forma con lo que le falta, su polvo
  encima y su cara quebrada. Una piedra suelta lleva la capa `sillar`: la capa `campo` es la pintura de un muro entero y en una
  piedra sola parece un mosaico. El pasto y los cardos son hojas de verdad (`briznas`), no estampas.
- Lo que cae (tablas, vigas, palos) cae hacia un mismo lado: dos maderos atravesados parecen una cruz.
- **Todo lugar donde se camina entra en `shared/pasos-libres.test.ts`**: ninguna pieza delante de una abertura,
  aberturas de dos celdas o más y círculos que no tapan un paso.

- **Los juegos de mesa** se dibujan como los juegos de siempre que más se juegan: la mesa entera a la vista (lo que
  importa, como las puntas del dominó, nunca queda fuera), una señal clara de qué se puede jugar y dónde (que late),
  la sombra de la pieza antes de soltarla, y piezas con volumen (canto y sombra hacia abajo a la derecha). Lo que
  decide dónde va cada pieza es un módulo puro con su prueba (como `shared/mesa/domino-cadena.ts`).
- **En el teléfono**, el tablero y lo que se juega con la mano se ven juntos sin bajar: el tablero se acomoda al alto
  de la ventana (como `useAltoMesa` en `mesa/Domino.tsx`) y la mano, si no alcanza, se queda pegada abajo. Se prueba en
  la ventana de verdad del patio (375 × 812), no solo en `/mesa-prueba`.
- Toda cuadrícula de una pantalla de mesa lleva su columna `minmax(0,1fr)` en el teléfono: la columna implícita crece con
  lo más ancho de adentro (una tira que se desliza, una tabla ancha) y empuja todo fuera de la ventana.
- **Los tableros** son de materiales de verdad: madera con su veta y su canto (luz adentro, oscuro afuera) y su sombra
  en la mesa; los hoyos, taladrados; las fichas y canicas, con su brillo arriba y su sombra. Nada de figuras planas de
  un solo color: las serpientes y las cuerdas tienen grosor (se afinan), y cada pieza que espera tiene su lugar en el
  tablero (nunca medio afuera).

## 8. La cámara
- Sigue al personaje con un resorte críticamente amortiguado (sin tirones), un poco adelantada hacia donde camina.
- Transiciones al entrar o salir de un lugar: fundido corto (unos 300 ms), nunca un corte seco.
- El encuadre no corta cabezas ni deja al personaje tapado por un muro.

## 9. La pantalla: paneles, tablas de texto y botones
- **Sistema de diseño** en `ventanas.css` (clases `tpl-`), `templo.css` y los componentes de `ui.tsx`: los mismos tokens de
  color, radio, sombra y espaciado en toda pantalla del juego.
- **Tipografía**: títulos con una serifa con carácter (Fraunces, ya cargada en la web); texto en una sin serifa legible
  (DM Sans). Mínimo 14 px en el teléfono para leer; los números en tablas, con cifras tabulares.
- **Ventanas** (desde el 26-dic-2026): arriba, la pintura de lo que se abre (`Card arte="…"`) con el título en serifa encima;
  debajo, tarjetas (`tpl-carta`) que se separan por su fondo y una sombra suave, **sin líneas ni marcos**. El tinte de la
  tarjeta dice de qué trata (`tpl-oro`, `tpl-verde`, `tpl-azul`, `tpl-roja`, `tpl-violeta`, `tpl-naranja`, `tpl-apagada`).
  Las opciones de una pregunta, con su letra en un sello (`tpl-opcion` y `tpl-letra`); lo que es solo dato, `tpl-dato`; lo que
  se toca, `tpl-toca`. Ningún botón corta su texto: se reparte en dos renglones.
- **La entrada** de «Jerusalén en línea» (clases `jr-`) siempre lleva los colores del atardecer, también con el tema claro.
- **Botones**: uno principal por pantalla (oro), los secundarios en piedra; estado al tocar (se hunden), al pasar el
  dedo y deshabilitado. Al tocar, respuesta inmediata aunque el servidor tarde.
- **Movimiento**: pocas transiciones y con sentido (aparecer, premio, cambio de estado). Duraciones: 120 ms para
  respuestas, 200 a 300 ms para paneles; curva de salida suave. Se respeta «reducir el movimiento».
- **Contraste**: texto principal con contraste de 4,5 a 1 o más contra su fondo real.

## 10. Los íconos
- **Las cosas** (muebles, ropa, adornos, semillas, comida): su foto 3D (`vistaDe`, `casa/vistas3d.ts`) con la misma luz,
  el mismo ángulo de tres cuartos y el mismo fondo redondo suave. Así se ven en el mercado, el álbum, los regalos, el
  taller, el arcón y el armario.
- **Las acciones y los lugares** (casa, obras, huerto, oficios, álbum, misiones, el templo…): los íconos pintados de
  `iconos.webp` (`Ico`, `ConIcono`), todos con la misma luz y de la misma mano. Donde el texto viene con un emoji (también desde
  el servidor), `ConIcono` lo cambia por su dibujo; un emoji suelto en pantalla es un error.
- Los controles que se usan sin mirar (cerrar, volver, buscar, los botones sobre la ciudad) siguen con íconos de línea
  (lucide), del mismo grosor.
- Prueba de silueta: cada ícono se reconoce aunque se vea solo su sombra, y se lee a 22 px sobre fondo oscuro y claro. Dos
  cosas distintas no comparten silueta. Ninguno parece una cruz.

## 11. Rendimiento (lo que cuesta cada cosa)
- Presupuesto en teléfono: 30 cuadros estables, menos de 150 llamadas de dibujo por cuadro en la ciudad, texturas
  chicas (las mallas usan color por vértice).
- Lo caro (oclusión en pantalla, sombras grandes, resplandor a resolución completa) solo en calidad alta.
- Se juntan las mallas que no se mueven (`meshPair`) y se reutilizan geometrías y materiales.
- La ciudad va repartida por zonas: la cámara descarta las que no ve. Las casas de un barrio que todavía no carga son siluetas
  (`casa-lejos.ts`). Una casa igual a otra ya armada se copia.
- El teléfono baja las pinturas chicas (`materiales-256.webp`, 0,3 MB, y `hojas-512.webp`, 0,4 MB); la computadora, las
  grandes (1,5 y 1 MB). Mientras bajan, todo se ve liso, del color de siempre.
- Calidad alta dibuja la escena dos veces (la segunda, para la sombra de los rincones); en el teléfono, una sola.
- La luz de los fuegos de noche no usa luces de three (cada una le cuesta a todo): va dentro de los materiales
  (`conFuegos`), con hasta 12 fuegos, los más cercanos a la cámara. De día no cuesta nada.
- Todas las llamas de un lugar son un solo dibujo (`Llamas`, en `three/llamas.ts`): cuadros que miran a la cámara y se
  mueven en la tarjeta gráfica con una pintura de ruido de 128 px. El humo y las chispas, igual (`three/fx.ts`).

## 12. Cómo se revisa algo nuevo
1. ¿Usa la paleta, la tubería de imagen y los componentes de la pantalla?
2. ¿Sus íconos son fotos 3D, pintados o de línea (no emojis)? ¿Su ventana lleva pintura y va sin líneas?
3. ¿Sus personajes tienen las proporciones y la animación de la sección 6?
4. ¿Se puede caminar a todo (entra en la prueba de los pasos)?
5. ¿Se ve bien de día, al atardecer y de noche, en teléfono y en computadora, y con «reducir el movimiento»?
6. Captura de pantalla antes y después en el PR.

Fuentes de oficio consultadas: [Stylized Rendering (Real-Time Rendering)](https://www.stylized.realtimerendering.com/intro.pdf),
[sombreado de Genshin Impact](https://bjayers.artstation.com/blog/category/5),
[sombreado toon de Neople](https://www.invenglobal.com/articles/22927/natural-toon-shading-techniques-from-a-dungeon-fighter-technical-artist-at-neople),
[gráficos de Survival Kids (Unity)](https://unity.com/blog/graphics-and-rendering-tips-from-survival-kids),
[N8AO](https://github.com/N8python/n8ao), [postprocessing de pmndrs](https://cdn.jsdelivr.net/npm/postprocessing@6.39.4/README.md),
[íconos de inventario](https://www.chasing-carrots.com/how-to-create-inventory-icons/),
[animación procedural](https://masterallarts.pages.dev/learn/threejs-from-zero/s3-05-procedural-animation/),
[proporciones de personajes](https://inlingogames.com/blog/anatomy-in-art-why-its-important-and-how-game-designers-can-learn-it/),
[biblia de arte de interfaz](https://designcaitlin.substack.com/p/how-to-write-a-ui-art-bible).
