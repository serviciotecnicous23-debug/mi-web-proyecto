# Los juegos de acción (Arcade)

Pedido de Luis, 26 de diciembre de 2026: juegos tipo arcade, con la calidad de sus diseños (`08-arcade`) y tema cristiano. Están en
`/juegos/accion/<juego>`, con su historia, sus misiones, sus medallas y su tabla de récords. No hace falta cuenta para jugarlos.

| Juego | Reglas | Pantalla |
| --- | --- | --- |
| `jerico` · Las murallas de Jericó (rompebloques) | `shared/arcade/jerico.ts` | `client/src/games/accion/Jerico.tsx` y `jerico3d.ts` |
| `honda` · La honda de David (pinball) | `shared/arcade/honda.ts` | `client/src/games/accion/Honda.tsx` y `honda3d.ts` |
| `canaan` · Rumbo a la tierra prometida (minigolf de nueve hoyos, hasta cuatro personas) | `shared/arcade/canaan.ts` | `client/src/games/accion/Canaan.tsx`, `canaan3d.ts` y `campo3d.ts` |
| `marrojo` · En seco (guiar al pueblo por el mar) | `shared/arcade/marrojo.ts` | `client/src/games/accion/Marrojo.tsx` y `marrojo3d.ts` |
| `viajes` · Los viajes de Pablo (llevar el barco y encender cada ciudad; su tarjeta sale en Aventura) | `shared/arcade/viajes.ts` y `viajes-puertos.ts` | `client/src/games/accion/Viajes.tsx`, `viajes3d.ts`, `viajes-mar.ts`, `viajes-barco.ts` y `viajes-costas.ts` |
| `escol` · El racimo de Escol (juntar frutas iguales) | `shared/arcade/escol.ts` | `client/src/games/accion/Escol.tsx` y `escol2d.ts` |
| `salterio` · El salterio (himnos con cuatro cuerdas) | `shared/arcade/salterio.ts` e `himnos.ts` | `client/src/games/accion/Salterio.tsx`, `salterio2d.ts` y `arpa.ts` |
| `fuego` · Atrapa el fuego (recoger lo que cae y encender la noche) | `shared/arcade/fuego.ts` | `client/src/games/accion/Fuego.tsx`, `fuego3d.ts` y `fuego-luces.ts` |
| `carros` · Los carros de Salomón (carreras de cinco vueltas contra tres rivales) | `shared/arcade/carros.ts` y `trazos.ts` | `client/src/games/accion/Carros.tsx`, `carros3d.ts`, `carros-tiro.ts`, `carros-lugar.ts` y `carros-vistas.ts` |

## Cómo está hecho

- **Las reglas** van en `shared/arcade/<juego>.ts`, sin nada del navegador. Cada `cuadro` es 1/60 de segundo y recibe un número entero:
  lo que hizo la mano. Solo se usa suma, resta, multiplicación, división y raíz, y el `seno` y `coseno` de `base.ts`: así un iPhone, un
  Android y el servidor sacan **exactamente** lo mismo. Nunca `Math.sin`, `Math.pow` ni `Math.random` ahí.
- **La cinta** (`Grabadora`) guarda lo que hizo la mano en cada cuadro, muy comprimida (una partida larga pesa unos 20 KB). Al terminar, el
  servidor repite la partida entera con la cinta (`rejuega`) y de ahí saca los puntos: nadie puede inventarse un récord.
- **`bucle.ts`** corre los cuadros fijos aunque la pantalla vaya a 30 o a 120, y dice por dónde va el siguiente para dibujar suave.
- **La escena** (`<juego>3d.ts`) usa el motor de las mesas 3D (`docs/mesas-3d.md`): `Escena`, `Materiales`, `geometria` y `Lienzo`.
  `efectos.ts` trae los pedazos que saltan, el polvo con luz y la estela, cada uno en una sola malla.
- **Los sonidos** se hacen en el momento (`sonido.ts`); la música es la de `client/public/musica`.
- **El camino** (historia, rangos, misiones y medallas) está en `shared/arcade/caminos-accion.ts` y lo mueve el mismo motor que los de mesa
  (`docs/camino-de-los-juegos.md`). El hecho `marca` es el récord: el servidor lo guarda en `juego_avance.marca`.

- **El pinball**: las paredes que se ven salen de las mismas `PIEZAS` con que se juega, y el riel del arroyo, de `RIEL`: si algo se mueve en
  las reglas, se mueve en la mesa. El piso es un dibujo hecho con código sobre la foto del mármol. Goliat, su armadura y las tres medallas
  son figuras talladas (`mesa3d/figuras.ts`), sacadas de pinturas con `figuras-3d.sh` y `empaca-figuras.*`.
- **En seco**: la gente, los animales y las rocas salen de una sola hoja (`accion/mar.webp`) y se dibujan todos en tres mallas (`Figuras`):
  acostados, parados y con luz. `mar-hoja.ts` dice dónde está cada uno y lo escribe `hoja-mar.py`: no se edita a mano. El agua, la arena y
  el cielo son dibujos hechos con código sobre una foto. Quien guía se queda en el centro del mundo; lo demás viene hacia la cámara.
- **Los viajes de Pablo** (1 de enero de 2027; cambia el mapa de antes, que era casi imposible): un dedo lleva el barco, cada luz del mar
  enciende una casa al llegar, y nadie tiene que saberse el mapa: el puerto a donde se va sale con su nombre arriba y sobre el mar.
  - `viajes-puertos.ts` trae los lugares con su cita (`SITIOS`), los trece tramos de mar (`TRAMOS`: cuánto duran, qué hay en cada uno y a qué
    ciudades se sube después, por tierra) y los ocho viajes (`VIAJES`; el último es el entero).
  - El mar de cada tramo sale de trozos puestos uno tras otro (`TROZOS`), y siempre hay por dónde pasar. En Fácil el barco no se rompe; en
    normal la tripulación lo refuerza una vez por tramo, y en cada puerto lo dejan como nuevo.
  - El agua, la estela y las luces son dibujos hechos con código (`viajes-mar.ts`); las costas y las casas (`viajes-costas.ts`) son pocas mallas
    repetidas. El barco, los amigos y la gente, `viajes-barco.ts` y `persona.ts`.
  - Con la pantalla acostada la ciudad se corre al lado que deja libre la tarjeta (`libre`, en `viajes3d.ts`).
  - Si se mueve algo de las reglas, `scripts/juegos/mide-viajes.ts` dice cuántas veces llega cada clase de timonel: el más torpe llega
    siempre a Roma, y lo vigila una prueba.
- **El minigolf**: todo sale de `HOYOS` (`canaan.ts`): el contorno, el agua, la arena, los obstáculos, las cuestas y las provisiones. Con esos
  mismos datos se juega y se pinta, así que mover una esquina la mueve en los dos lados. `LUGARES` (`canaan3d.ts`) pone la luz, el suelo y las
  plantas de cada parada; `campo3d.ts` trae las piezas (césped, orilla, agua, fuego, plantas, bandera). El hoyo se ve de pie y, con el teléfono
  acostado, desde su lado derecho: **ninguna planta puede tapar el césped en ninguna de las dos vistas** (`tapa`, en `siembraSuelta`).
  Los puntos, las misiones y el récord son del primero en tirar; los amigos solo llevan su tarjeta. Los turnos sin prisa pasan de la media
  hora, y por eso el motor lleva su propio `tope`.
- **Atrapa el fuego** (31 de diciembre de 2026; rehace el primer juego de la web, y su dirección vieja lleva a este): la noche es una pintura
  encendida (`accion/fu-<lugar>-alto` y `-ancho`) que un dibujo de la tarjeta de video apaga y va devolviendo alrededor de cada lámpara que se
  prende. `fuego-luces.ts` dice dónde está cada luz en las dos pinturas: si se cambia una pintura, se miden otra vez. Las llamas, el agua, las
  chispas y el humo van todos en una sola malla (`Estampas`), y por eso la escena entera son menos de diez dibujos por cuadro. Lo que cae viene
  en figuras (`FIGURAS`, en `fuego.ts`), nunca suelto al azar, y siempre se puede alcanzar. El récord del juego viejo iba en otra escala: no se
  mezcla, pero se sigue viendo en la página (`antes` en la ficha y `Antes.tsx`).
- **Los carros** (1 de enero de 2027): el suelo, los bordes, el puente de Meguido y el mapa chico salen de las mismas curvas con que se corre
  (`trazos.ts`). `carros3d.ts` lleva la cámara, la mano, la raya que avisa y el polvo; `carros-tiro.ts`, los caballos, los carros y las riendas;
  `carros-lugar.ts`, el mundo; y `carros-vistas.ts` dice qué hay alrededor de cada pista con cada aire (`LUGARES`).
  - El caballo y el auriga son dos figuras con zonas (`marca` y `pesa`, en `mesa3d/figuras.ts`). El galope, lo que se inclinan y el giro de las
    ruedas los hace la tarjeta de video según lo avanzado: los cuatro carros y el transparente de «tu mejor carrera» caben en cuatro dibujos
    (y otros cuatro para su sombra).
  - La gente y las plantas son fotos de figuras 3D en dos hojas (`accion/carros-gente.webp` y `carros-plantas.webp`; `HOJA` y `GENTE` dicen
    dónde está cada una). Se hornean con los guiones de `herramientas-pendientes/carros/hojas`.
  - Polvo, gotas, lluvia, aire, chispas y flores van en una sola malla (`Soplos`). Un cuadro con todo son unos 27 dibujos.
  - Lo que lo hace entretenido, en las reglas: poner el dedo justo con el «¡Corran!» lanza (`DURA.salida`); en Fácil los caballos frenan
    solos, pero quien suelta a tiempo toma la curva más rápido; y el rival más fuerte (`retador`, el azul) no se despega y cierra el paso.
  - Si el teléfono va lento, `cuida` (en `carros3d.ts`) baja la calidad en tres pasos; si no sirvió, porque ese teléfono nunca pasa de 30
    cuadros, la devuelve.
  - La mejor carrera fuera de la historia se guarda en el teléfono (`carros:mejor:<pista>:<nivel>`) y corre al lado. Si cambian las reglas,
    se sube `VERSION` y las viejas se botan solas.
- **Los que no son 3D** (`Lienzo2D.tsx`) reciben los dedos ya medidos y pintan en un lienzo plano: Escol y el salterio.
- **Los himnos** (`himnos.ts`) son de dominio público y se escriben con números: el grado de la escala, `,` octava abajo, `'` octava arriba,
  `-` un tiempo más, `_` medio tiempo, `.` tiempo y medio, `/` fin de frase y `0` silencio; los acordes van aparte. La prueba revisa que cuadren.
  `arpa.ts` hace sonar cada cuerda en el momento (sin grabaciones), afinada a menos de un centésimo de semitono.
- **Escoger algo antes de jugar** (el himno, o quiénes juegan): la ficha lleva `elige`, y la página pone el botón y la ventana sola (`Escoge.tsx`).
- **Cada capítulo con su propia meta**: `gana` en el capítulo dice la primera estrella («Tumba a Goliat»); si no, vale la del camino.

## Cómo termina cada uno

El final de una partida se ve entero antes del cuadro de resultados, y con la cámara puesta donde pasa (1-ene-2027, pedido de Luis). Nada de
esto toca las reglas: la cinta acaba en el mismo cuadro, y un final más lento no cambia los puntos.
- **Cámara lenta**: se le pasan menos milisegundos a `b.corre` (`carros3d.ts` en la meta, `canaan3d.ts` cuando la bola va a entrar).
- **Esperar al final**: la pantalla no abre el resultado mientras la escena diga `contando`. Un toque lo apura.
- **Las murallas de Jericó**: `jerico-murallas.ts` lleva la línea de tiempo (`FINAL`): siete cuernos, el grito, las murallas que caen por
  trozos (`trozos.ts`), el polvo y la casa de Rahab en pie.
- **La honda de David**: la piedra se sigue de cerca y el gigante cae con peso. **En seco**: el mar se cierra detrás del último.
  **Rumbo a la tierra prometida**: la bola entra despacio y, al acabar, la llegada.
- **Los aros de luz** sobre el lienzo transparente se pintan con `aroDeLuz()` y la mezcla `SUMA` (`efectos.ts`): con la mezcla de siempre
  dejan un borde oscuro.
- Con la pantalla acostada manda el alto: en el encuadre hay que poner también lo más alto (la cabeza de Goliat), o se corta.
- Los letreros que flotan duran según su largo (`piezas.tsx`), nunca menos de 1,4 segundos.

## Para agregar uno

1. `shared/arcade/<juego>.ts` con `registra({ id, empezar, cuadro, hechos })`, y su línea en `todos.ts`.
2. Su camino en `caminos-accion.ts` (los versículos, con `versos.py` y `versos-suma.py`).
3. La escena y la pantalla en `client/src/games/accion/`, su ficha en `juegos.ts`, y su tarjeta en `client/src/games/catalogo.ts`.
4. Su fondo en `Lienzo.tsx` (`FONDOS`), su portada `accion-<juego>.webp` (una foto del propio juego o una pintura; el título tapa la mitad
   de abajo, así que lo importante va arriba), su página en `server/sitemap.ts` y su
   novedad en `templo/novedades.tsx`.
5. Una prueba en `shared/arcade-nuevos.test.ts`: con un jugador automático, `recorre` revisa que cada capítulo se gane, que sus tres
   estrellas se alcancen y que la cinta repita lo mismo. En el minigolf ese jugador tira golpes ya encontrados: si un hoyo cambia, se
   buscan otra vez con `npx tsx scripts/juegos/busca-golf.ts <hoyo> <nivel> [golpes]`, que también dice en cuántos golpes se puede ganar.

## Para probarlo a mano (solo en desarrollo)

`window.__m3` es la escena y `window.__ac` trae `{ m, b }`: la mesa y su bucle. `/juegos/accion/jerico?jugar=3` abre de una vez el cuarto
capítulo de la historia; `?jugar=` abre una partida suelta.

En el minigolf, `__ac.m.golpe = 1 + rumbo * 64 + fuerza` tira la bola (rumbo en medios grados, 0 hacia arriba; fuerza de 1 a 63). Para ver otra
parada: `const { m, b } = __ac; b.e.k = 4; m.monta(b.e.hoyos[4])`.

En Atrapa el fuego, `?jugar=` y un lugar escogido en la ventana abren ese lugar; `__ac.b.e.fervor = 100` llena la llama para avivarla.

En Los carros, `__ac.b.e.carros[0].aliento = 1` llena el aliento y `__ac.b.corre(17)` adelanta un cuadro. Para ver otra vez la primera lección,
borra `carros:sabe` de `localStorage`. Si se toca una regla o una pista, se mide con `npx tsx scripts/juegos/mide-carros.ts 40` (o
`capitulos 40`), que corre con cuatro pilotos automáticos, del que empieza al que ya sabe.

## Cuidados

- Nada que parezca una cruz, ni espadas. La casa de Rahab tiene terraza y un cordón rojo.
- La cámara del teléfono: el marcador y los botones respetan `--app-safe-top` y `--app-safe-bottom`.
- Acostado y en la computadora, el marcador va a un lado y lo que se toca al otro, para que el tablero use todo el alto.
