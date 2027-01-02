# Las mesas de juego en 3D

Los juegos de mesa se están pasando, uno por uno, a mesas en 3D de piedra, madera y metal, como los diseños que mandó Luis el
26-dic-2026. Ya están el **ajedrez**, el **dominó**, el **ludo**, el **parchís**, las **damas**, el **cuatro en raya**, el **tres en raya** y la **memoria**. Las reglas no cambian: siguen en `shared/mesa/` y las usan igual la web, la
ciudad y el servidor. Aquí solo cambia lo que se ve.

## Cómo está hecho (`client/src/games/mesa3d/`)
- `escena.ts`: el escenario común. Cámara, sol con sombra de hojas, reflejos, animaciones, encuadre y toques. `AIRES` son las luces
  de cada lugar (tarde, jardín, mañana, noche). Dibuja solo cuando algo cambia (`pide()`), para no gastar batería.
- `materiales.ts` y `geometria.ts`: la piedra, la madera, el metal y el vidrio, y las formas torneadas, los marcos y las losas.
- `Lienzo.tsx`: pone una mesa en la página, mide el lugar libre entre los botones (`data-orilla`) y pasa los toques.
- `ajedrez-piezas.ts`, `ajedrez-mesa.ts`, `Ajedrez3D.tsx`: los seis juegos de piezas, la mesa y sus botones. Las piezas que pelean y se
  rompen están en `batalla.ts`, `remates.ts`, `pedazos.ts`, `derrumbe.ts` y `polvo.ts` (ver «El ajedrez que se rompe»).
- `domino-mesa.ts`, `Domino3D.tsx`: las fichas, los atriles, el pozo y el marcador.
- `tablero3d.ts`: lo común de las mesas con sitios para tocar (elegir con el dedo, arrastrar, marcas verdes, cámara, saltos).
- `dados.ts`: el dado de marfil. `comun3d.tsx`: los botones y la fila de los que juegan.
- `carrera-mesa.ts`, `Carrera3D.tsx`: el ludo y el parchís. Los dos cuentan lo que pasa con los mismos eventos (`EvParchis`); cada
  uno trae su `Trazado`: dónde está cada casilla y cómo se construye el tablero.
- `fichas-mesas.ts`, `Fichas3D.tsx`: las damas, el cuatro en raya (una mesa parada: se toca cualquier parte de la columna) y el tres
  en raya. `memoria-mesa.ts`, `Memoria3D.tsx`: las cartas, con sus caras dibujadas en el idioma de cada quien.
- `reversi-mesa.ts`, `go-mesa.ts`, `mancala-mesa.ts` (sobre `maderas-vida.ts`, con sus sonidos en `maderas-sonido.ts`), `Maderas3D.tsx`: el reversi, el go y el mancala. `backgammon-mesa.ts`, `Backgammon3D.tsx`: el estuche del
  backgammon. En el teléfono parado, el mancala y el backgammon se giran para que tu lado quede siempre abajo a la derecha.
- `jubileo-mesa.ts`, `Jubileo3D.tsx`, `caminante.ts`: el juego de las tierras de Jerusalén (ver `jubileo.md`).
- `Calzadas3D.tsx`, `calzadas-mesa.ts` y los demás `calzadas-…`: «Restaurador de calzadas», con mesa en 3D y mapa plano a escoger. Lo de
  alrededor del mapa es uno solo para los dos (ver `calzadas.md`).
- `damas-chinas-mesa.ts`, `DamasChinas3D.tsx`: la estrella de madera con canicas de vidrio; tu punta queda siempre cerca de ti.
- `escaleras-mesa.ts`, `escaleras-serpientes.ts`, `Escaleras3D.tsx`: la escalinata de cien losas; las personas (`caminante.ts`) caminan, trepan
  y se resbalan, y la cámara las sigue. Tocar una escalera o una serpiente dice lo que enseña.
- `generala-mesa.ts`, `generala-dados.ts`, `Generala3D.tsx`: el vaso, los dados con peso, la bandeja donde se guardan y la planilla.
- `pool-mesa.ts` y los demás `pool-…`, `Pool3D.tsx`: la mesa de pool, con tres vistas (3D, cenital y detrás del taco). Las bolas corren con la
  física de `shared/mesa/pool-fisica.ts`, que es la misma del servidor (ver `pool.md`).
- `destellos.ts`: las chispas dentro de una mesa. La Lotería no es una mesa en 3D: su pantalla es `templo/mesa/LoteriaUI.tsx` con `loteria.css`.
- Una mesa con muchas cosas repetidas (árboles, piedras, trigo) se hace con `InstancedMesh` y un solo material por puntos de color
  (`calzadas-tintas.ts`), y baja sola la `nitidez` de la `Escena` si los cuadros tardan (`MesaCalzadas.cuida`).
- Si lo de alrededor ya viene armado con su hueco en medio, se marca con `data-hueco` y la mesa se encuadra ahí, en vez de usar `data-orilla`.
- `mesaDePiedra` (`tablero3d.ts`) tiene las caras hacia adentro: se ve el fondo de la mesa, 1 más abajo, y las sombras caen lejos de lo
  que las da. Las mesas de antes están acomodadas a eso; `calzadas-mesa.ts` tornea la suya, con el perfil de abajo hacia arriba.
- **Un solo reloj** (`Escena.cuadro`): mientras se avanza, `raf` sigue puesto. Lo que se pida adentro no debe abrir otro: se acumulaban y trababan la mesa.
- `entrada.tsx`: abre la mesa en 3D cuando hace falta (no pesa en el resto de la web). Si el aparato no puede con el 3D, abre la
  pantalla plana de antes, que por eso sigue en `games/templo/mesa/`.

## Reglas al agregar una mesa
- Tu lado siempre cerca y tus piezas siempre enteras a la vista; nada tapa una casilla que se puede tocar.
- Tocar y también arrastrar. Lo que se puede hacer se ve en verde; lo último que pasó, marcado.
- Vista 3D y vista desde arriba. Todo se puede hacer también con el teclado: hay botones ocultos con nombre para cada casilla o ficha.
- Con «reducir movimiento», las animaciones duran cero.
- Si la mesa cuenta lo que hacen los demás, que se pueda apurar: `apura` (en `PantallaMesaProps`; en línea no viene) hace ya lo que la
  partida estaba esperando. Y si al final cuenta los puntos o cómo fue el mate, lleva `data-contando` mientras tanto: el cuadro de quién
  ganó la espera, afuera y en la ciudad (`useYaConto`, en `templo/mesa/vida.tsx`).
- Si una jugada tarda en verse, la regla lo dice con `esperaMs` (`shared/mesa.ts`): el reloj y la computadora empiezan después.
- Un material con `onBeforeCompile` que lleve un número escrito en su código necesita su `customProgramCacheKey` (como `vidrio`, en
  `materiales.ts`): sin eso, todos salen con el del primero que se dibuje.
- Probar a 375×812, 812×375 y 1280×800.
- En desarrollo, `window.__m3` es la mesa que se ve; con la pestaña oculta, `__m3.avanza(50)` la mueve a mano.

## El ajedrez que se rompe
Pedido de Luis del 1-ene-2027: que al comer se vea el golpe con calma, que la pieza se rompa de verdad, que se entienda el mate y que
todo sea «agresivo y divertido».
- Tres vistas: «Batalla» (la cámara baja y cada pieza ataca a su manera, de 3,5 a 5 s), «3D» y «Cenital» (se rompe de una vez, 1,15 s). Un
  toque en la mesa termina lo que se esté viendo (`Escena.apura`); con «reducir movimiento» no hay duelo. En los dos casos el golpe se
  oye (`resumen` del `Acto`).
- `pedazos.ts` corta la figura en pedazos cerrados, con lo de adentro de otro tono (`tine`), una sola vez por pieza y color. El primer
  corte es el del alfil (`TAJO`, `BAJADA`): por ahí se parte siempre en dos. La madera se abre a lo largo (`veta`).
- `derrumbe.ts` los hace caer: pesan, ruedan sobre sus puntas y se apartan de las vecinas. Un cuerpo de varios pedazos se parte solo si el
  golpe pasa de `dura`. `polvo.ts` es el polvo.
- Cada pieza sabe dos ataques: el de siempre (`batalla.ts`) y el remate (`remates.ts`). El peón embiste o salta tres veces encima; el
  caballo aplasta o cocea; el alfil da un tajo o tres; la torre atropella o se le tira encima; la dama se eleva y la tuerce o la abofetea
  y la revienta en el aire; el rey golpea dos veces o pisa tan fuerte que la hace volar. Cuál toca sale de la posición (`conOtro`, en
  `ajedrez-mesa.ts`): los dos teléfonos y la repetición ven lo mismo.
- `batalla.ts` es la coreografía: `camina`, `duelo`, `rapido`, `corona` y `caida` (el rey). `duelo` arma el `Escenario` (quién, dónde y las
  piezas de siempre: `quiebra`, `revienta`, `arranca`, `raja`, `sacude`, `viento`…) y cada ataque devuelve un `Acto`: cuándo pasa cada cosa
  (`hechos`), qué se mueve (`va`) y cómo queda todo (`cierra`). Al terminar no queda nada suelto en la mesa.
- Lo que le da fuerza a un golpe: el instante congelado (`golpes`), el trozo en cámara lenta (`lentas`: desde, hasta y a qué paso), la cámara
  que se echa encima (`Escena.empuja`, por `sacude`), la losa rajada y las vecinas que brincan. Lo que le da gracia: la víctima se asusta y
  tiembla, sus compañeras también, y la que gana se luce (`GESTOS`, desde `gesto`) mientras las suyas festejan.
- El sonido (`batallaSonido`) se hace para la bocina de un teléfono, que casi no da nada por debajo de 400 Hz: cada golpe lleva su parte
  honda y también su chasquido y su cuerpo entre 400 y 3000 Hz. Que el pico no pase de 1.
- `MesaAjedrez.acerca` escoge el ángulo que menos piezas tapan (`MARCOS`: cuánto abarca cada ataque). Si cambia lo que dura un ataque, se
  cambia también `esperaMs`: el más largo, la dama de punta a punta, aterriza a los 5 s.
- El mate lo cuenta `MesaAjedrez.final` con lo que dice `sinSalida` (`shared/mesa/ajedrez.ts`): quién da el jaque, qué casillas están
  cerradas y quién cierra cada una. Las frases son de `fraseDelFinal`, iguales en la mesa plana. «Ver el mate» lo repite desde la
  última jugada (`antesDeLaUltima`). En la ciudad se cuenta al abrir el resultado (`contar`).
- Pruebas: `pedazos.test.ts` y `shared/mesa-clasicos.test.ts`.

## Las demás mesas que cuentan la jugada
Cada familia tiene su relato (qué se ve, en qué orden y con qué cámara) aparte de la mesa: `relato.ts` con `carrera-actos.ts` y
`backgammon-actos.ts` (ludo, parchís y backgammon), `fichas-viva.ts` (damas, cuatro y tres en raya), `maderas-vida.ts` (reversi, go y
mancala) y `domino-vida.ts`. Todas cumplen lo mismo:
- **Acercarse y volver**: la cámara vuelve a `Escena.casa`, que es adonde iba si todavía se estaba moviendo. Con `Escena.vista` se quedaba
  a medio camino cuando alguien giraba el teléfono justo antes.
- **Cortar a la mitad** (un toque, o llega otra jugada) deja cada pieza en su sitio exacto.
- **El final se cuenta en la mesa** (las fichas una por una, las piedras de cada quien) con `data-contando`, antes del cuadro de resultados.
- **Si la cámara está cerca, un letrero que cambia de tamaño no la devuelve**: el `Lienzo` vuelve a encuadrar cada vez que cambian las
  orillas, así que la mesa que se acerca guarda las orillas nuevas y no se mueve (`cercano`, en `damas-chinas-mesa.ts`).
- **Damas chinas** acerca la cámara en las cadenas de más de tres saltos y en la última canica, y cuenta las diez antes del letrero.
- **Escaleras de Jacob**: quien llega a la 100 se voltea hacia la puerta con los brazos en alto, la puerta se abre y su luz baja por las
  diez terrazas (`gana` y `hazFranjas`); los demás aplauden cuando les pasa por encima.
- **Generala**: los cinco dados vuelven al cubilete, que se sacude, cae boca abajo y los suelta en fila (`remata`). Espera a que se cierre
  la planilla, porque en el teléfono tapa la mesa. Una generala servida se cuenta sola, sin el cubilete.
- **Lotería**: la línea que gana se prende carta por carta, cada una con su nota, y lo demás se apaga (`lt-prende` y `lt-apaga`).
- Con «reducir movimiento» encendido nada de esto se anima: se ve el resultado quieto un momento y sale el cuadro.

## Cómo piensa la computadora
Las reglas y las jugadas de la computadora están en `shared/mesa/`, sin nada de pantalla, y se prueban solas (`shared/mesa-nuevos.test.ts`).
- Reversi y mancala: mira varias jugadas adelante, con tope de posiciones para no trabar un teléfono sencillo.
- Go: juega muchas partidas rápidas en su cabeza (`go-rapido.ts`), con tope de tiempo. Al terminar, así también sabe qué piedras están
  muertas. No vale repetir una posición ni poner una piedra sin lugares libres.
- Backgammon: prueba todas las maneras de usar los dados y se queda con la mejor posición. Los dados los tira el azar de la partida,
  el mismo para todos; no usa el dado de doblar porque es de apuestas.
- Al elegir la primera jugada, no sumar azar a los valores que salen de la poda: hacía perder al nivel difícil contra el fácil.

## La portada
La portada de cada juego es una foto de su propia mesa, para que por fuera se vea igual que por dentro: pestaña a 960×960, partida
empezada, `__m3.encuadra` con la cámara baja (35°) y girada, sin botones. Se guarda a 640×640 como `mesa-<juego>.webp`. Si el juego ya
tenía portada publicada, la nueva lleva otro nombre y se anota en `client/src/games/mesa/portadas.ts`.

Se guarda con `herramientas-remodelacion/portada-foto.py`. El lugar que se ve detrás de cada mesa está en `FONDOS` (`Lienzo.tsx`);
un nombre con «/» (`sabio/f-casa`) sale de esa carpeta de `arte-juegos/v1/`.

## Escenas que no son una mesa
La casa de la sabiduría (`client/src/games/sabio/casa3d.ts`) usa el mismo motor:
- `Escena.alPaso`: una función que corre en cada paso mientras exista (las llamas, un juego de acción). Devuelve si hay que dibujar.
- Un aire con `hojas: false` no pone la sombra de las hojas sobre el piso.
- `<Lienzo espera="…">` cambia lo que se lee mientras carga.

Las dos de los juegos de preguntas (`client/src/games/preguntas/`) también usan `Escena`, y van detrás de la pregunta sin recibir toques:

- `Campamento.tsx` («Las doce tribus»): el reparto está en `campamento-plan.ts` (20 niveles, uno cada 50 puntos, y cuatro repartos según la forma del hueco: `alta`, `media`, `baja` para el teléfono y `franja` para la computadora). Avisa con `lugares` dónde va el letrero de cada tribu. Todo lo repetido sale en pocas llamadas (28 con los cuatro campamentos llenos).
- `Libro.tsx` («Esgrima bíblica»): las hojas se doblan de verdad, calculadas en `libro3d.ts`.
- `Escenario.tsx` las carga aparte y deja un dibujo quieto mientras llegan o si no hay 3D: las fotos `arte-juegos/v1/preguntas/q-*.webp` son de la propia escena. Si cambia la maqueta, se vuelven a tomar.

## Las piezas de colección
`shared/mesa/colecciones.ts` dice qué colecciones hay, en qué orden se ganan sus piezas y desde qué nivel. Solo cambian cómo se ve
tu mesa: no dan gozo ni ventaja.
- **Contra la computadora**, el teléfono manda la partida entera (semilla y jugadas) y el servidor la repite con las mismas reglas
  (`server/mesa-vitrina.ts`, `shared/mesa/repetir.ts`). Si no ganó de verdad, no da nada. La misma partida no cuenta dos veces.
- **En línea**, la da el servidor al cerrar la mesa.
- Tope: `PIEZAS_POR_DIA`. Sin cuenta, lo ganado queda en ese aparato y se comprueba al entrar.

## De dónde sale cada cosa
Las piedras, las maderas y los fondos se pintaron con FLUX.2 Klein 4B y las piezas talladas salieron de esas pinturas con TripoSG,
todo en la computadora de Luis (`docs/arte-de-los-juegos.md`). Se empacan con `arte-mesa3d.py`, `empaca-ajedrez.py` y
`empaca-ajedrez.mjs`, en `herramientas-remodelacion/`. Están en `client/public/arte-juegos/v1/mesa3d/` y, como todo el arte, no se
pisan: una versión nueva lleva otro nombre.

## Dentro de la ciudad
La ventana de la ciudad es más chica que la pantalla: allí la mesa mide lo que queda de ventana (`.mesa-fondo > .m3` en
`templo/mesa/mesa.css`, con `cqh` de `.tpl-capa`), para que el nombre, el reloj y los botones se vean sin bajar y asome la fila
de hablar. Una hoja larga deja sus botones de decidir pegados abajo (`.jb-hoja > .jb-dos:last-child`). Una mesa nueva se prueba
también ahí: nada puede salirse de la mesa a 323 × 430.
