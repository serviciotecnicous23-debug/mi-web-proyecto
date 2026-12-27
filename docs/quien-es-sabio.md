# «¿Quién es sabio?», un juego propio

Pedido de Luis (26-dic-2026): «que no sea como un juego independiente de Jerusalén, sino un juego propio… con más desarrollo, con su
clasificación y sus cosas como corresponda». Desde el 27-dic-2026 vive en `/juegos/quien-es-sabio` con su historia, sus sabios, sus
implementos, sus misiones, sus medallas y su tabla. Dentro de la ciudad el concurso sigue igual que antes.

## Las partes
| Pestaña (`?ver=`) | Qué trae |
|---|---|
| Jugar | La portada: el rango, la casa de la sabiduría y las cuatro formas de concursar |
| `historia` | La casa en 3D: siete columnas con tres lámparas cada una y, en el centro, la lámpara de la reina |
| `sabios` | Quién cuida cada columna y los implementos que presta |
| `misiones` | Tres misiones al día y las medallas |
| `tabla` | La semana, siempre y las amistades |

Las cuatro formas de concursar (`?modo=atril|duelos|noches|semana`) son las mismas del templo: `SabioView` dentro de
`SabioFuera.Provider`. Lo que solo tiene sentido en la ciudad (gozo, barrio, armario) va dentro de `<Dentro>`; lo de afuera, en
`<Afuera>`. Para que la traducción salga bien, dentro de cada uno va la frase entera, nunca un pedazo.

## La historia: «Las siete columnas»
«La sabiduría edificó su casa, labró sus siete columnas» (Proverbios 9:1). Etán la cuenta y siete sabios la cuidan:

| Columna | Sabio | Libros | Implemento |
|---|---|---|---|
| 1 | José | Génesis | El granero: la primera falta no gasta aceite (trabaja solo) |
| 2 | Bezaleel | Éxodo a Deuteronomio | El cincel: quita dos respuestas |
| 3 | Débora | Josué a Ester | La palmera: detiene el reloj |
| 4 | Hemán | Job a Cantares | Los címbalos: cambian la pregunta |
| 5 | Daniel | Isaías a Malaquías | La ventana: deja probar dos veces |
| 6 | Lucas | Los cuatro evangelios | La pluma: una respuesta menos en las tres últimas (trabaja sola) |
| 7 | Priscila | Hechos a Apocalipsis | La aguja: remienda una falta |

- El rollo de Etán (muestra la cita) se tiene desde el principio. Se llevan dos implementos a cada lámpara.
- Cada lámpara: 7 preguntas y 2 faltas; 30, 28 y 25 segundos. La de la reina de Sabá: 10 preguntas y 3 faltas.
- La primera lámpara de una columna abre la columna que sigue; la segunda y la tercera se abren al encender la anterior; la de la
  reina, con dos lámparas en cada columna.
- Tres estrellas por lámpara: encenderla y sus dos metas. Se juntan entre partidas.
- Los implementos solo sirven en la historia: así la tabla de la semana queda pareja para todos.

## Dónde está cada cosa
| Pieza | Archivo |
|---|---|
| Columnas, reglas, implementos y textos de los sabios | `shared/sabio-columnas.ts` |
| Una lámpara mientras se juega (reloj, faltas, implementos) | `server/sabio-columnas-motor.ts` |
| Las rutas `POST /api/sabio/columnas/{empezar,responder,seguir,implemento}` | `server/sabio-columnas.ts` |
| El sello de lo ganado sin cuenta | `server/sello.ts` |
| Las preguntas (830) | `server/sabio-banco.ts` |
| Las pantallas (clases `sj-`) | `client/src/games/sabio/` |
| La casa en 3D | `client/src/games/sabio/casa3d.ts` |
| Rangos, misiones, medallas y tabla | el camino de los juegos (`docs/camino-de-los-juegos.md`), con el id `sabio` |
| Las pruebas | `shared/sabio-columnas.test.ts` y `shared/mesa-caminos.test.ts` |

## Quién decide
El servidor guarda la respuesta correcta, el reloj y las faltas: el aparato solo recibe las cuatro opciones. Con una cuenta aprobada,
al terminar suma en `juego_avance`. Sin cuenta, el aparato recibe un sello firmado con lo que se ganó y lo entrega al entrar; un
sello vale una vez. El atril, los duelos, las noches y la semana suman desde el servidor, jugando adentro o afuera de la ciudad.

## Agregar preguntas
Al final de `server/sabio-banco.ts`, con su nivel, su cita y su explicación (Reina-Valera 1960, al pie de la letra). La cita decide
a qué columna va (`parteDe`). Las respuestas falsas tienen que ser claramente falsas: si otra versión de la Biblia usa esa palabra,
se cambia. Después, sus traducciones en el catálogo `juego-banco`.
