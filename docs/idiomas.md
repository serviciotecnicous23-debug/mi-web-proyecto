# Idiomas de la web

La web se escribe en español. El botón de idioma de la barra de arriba (y de la esquina en las pantallas de entrar,
registrarse, la contraseña y el correo) la pasa a otra lengua con un traductor propio, sin Google Translate.

## Por qué un traductor propio

El traductor del navegador cambia los textos de la página por los suyos (`<font>…</font>`). Cuando React quiere
actualizar o quitar uno de esos textos, ya no lo encuentra y la página se cae (le pasó a un hermano que se registraba
con la web traducida). `client/src/idioma/proteccion.ts` evita esa caída, y el traductor propio no la provoca: cambia el
valor de cada nodo de texto **en su lugar**, nunca lo saca ni pone otro, así React sigue con el mismo nodo.

## Las piezas

| Pieza | Qué hace |
|---|---|
| `shared/idioma.ts` | Las lenguas (código, nombre en su lengua, locale, dirección, aviso escrito en esa lengua). |
| `shared/idioma-texto.ts` | La forma de los textos: patrones con huecos (`Tienes {0} materias`), sus piezas y su expresión. La comparten el extractor y el traductor. |
| `client/src/idioma/traductor.ts` | Recorre la página, cambia textos y atributos (`placeholder`, `title`, `aria-label`, `alt`…) y el título de la pestaña (entero o por partes entre « — » y « · »), y sigue lo que aparece después. |
| `client/src/idioma/contexto.tsx` | La lengua elegida (localStorage `avivando:idioma` y cookie `idioma`), los catálogos que se bajan por partes, `t()` para el código y los avisos `confirm`/`alert`. |
| `client/src/idioma/fechas.ts` | Fechas y números en la lengua elegida (Intl, `toLocale…String` y date-fns con `localeFechas`). |
| `client/src/components/SelectorIdioma.tsx` | El botón y la lista. `AvisoIdioma.tsx`: la oferta, una sola vez, a quien llega con el navegador en otra lengua. |
| `client/src/main.tsx` | Espera a la lengua guardada (hasta 2,5 s) antes de dibujar, para que la página no salga primero en español. |

Los catálogos están en `client/src/idioma/catalogos/<lengua>.<parte>.json` («texto en español» → «traducción»):

- `sitio`: todo lo de la web (se baja siempre que hay otra lengua);
- `academia`: lo de la academia (se baja en `/academia`, `/aula`, `/maestro`, `/perfil`, `/certificados`…);
- `juego` y `juego-banco`: el juego (los textos de las pantallas y los bancos de preguntas).

Lo que falta en un catálogo se queda en español. Una lengua sale en la lista cuando tiene su catálogo `sitio`.

La página espera al catálogo de su parte antes de pintarse (`EsperaSuLengua` en `App.tsx`, con `faltaCatalogo`), para no asomarse en
español: una sola vez y 2,5 s a lo más. Una parte nueva con su propio catálogo se suma a `PARTES`. En español no se espera nada.

## Lo que no se traduce

- Lo marcado con `data-no-traducir` o `translate="no"`: el nombre del ministerio en el logo, lo que escribe la gente
  (`RichText`), las letras de los juegos de palabras, la Biblia y **el contenido de las lecciones, las prácticas y los
  exámenes** (vienen de `server/academia/**` y se traducirían aparte, con revisión).
- Dentro de una actividad de las prácticas (una **zona de contenido**, marcada con `data-solo-fijos`) solo se
  traducen sus textos fijos: los de las piezas (`piezas`, `formas`, `piezas-avanzadas`, `dinamicas`) y del motor
  (`shared/practicas.ts`, `server/academia-practicas-calificar.ts`). El extractor arma esa lista sola en
  `client/src/idioma/fijos-practicas.ts`; de ella valen las frases con 8 letras o más (sin contar los huecos), y lo de
  sus huecos se queda como está. Una etiqueta corta («Verdad», «Ronda 1 de 3») entra con `data-fijo` en su propio
  elemento; **nunca** se le pone `data-fijo` a algo que tenga contenido adentro. Las letras de las sopas y crucigramas
  llevan `translate="no"`.
- Las páginas de la Administración (`admin`, `finanzas`, `reportes`, `planillas`, la Dirección académica).
- Un nombre de pila solo («Esperanza», «Paz», «Luz»…), aunque también sea una palabra. Menos en `/juegos`: ahí es una
  respuesta («Dios es ___: amor, luz, justo, fuerte», «Belén») y los nombres de las personas llevan `translate="no"`.
- Una palabra partida para darle color («Hable<span>mos</span>») no se puede traducir por pedazos: se usa
  `TituloResaltado`, que en otra lengua traduce la palabra entera y pinta la última.

## El juego

- Muchos textos del juego se dibujan en un lienzo (el estudio de «¿Quién es sabio?», el aula, los letreros del mapa,
  la foto de la casa, lo que flota en «Atrapa el fuego»). El traductor de la página no los ve: se pasan por `t()`
  (importado como `tr`, porque `t` suele ser el tiempo) al armar el dibujo, **antes** de medir y partir las líneas. Si
  alguien cambia la lengua en medio, lo ya dibujado sigue igual hasta que se vuelve a dibujar.
- Lo que el código junta antes de que llegue a la página (un aviso con varias piezas, un letrero del mundo 3D hecho
  con HTML) se traduce pieza por pieza al armarlo: `tr("¡Párate aquí!")` para una frase y `tf("Jornada {0}: {1}", n,
  metas)` para una con huecos (busca la frase tal como está en el catálogo y pone los valores, que ya van traducidos).
  Un letrero así se marca `translate = false`, para que el traductor de la página no lo vuelva a tocar.
- La pausa tiene su propio «Idioma»: en pantalla completa no se ve la barra de arriba (y una ventana de Radix tampoco).
- La lotería canta con una voz de la lengua elegida (`idiomaActual()`); si el teléfono no tiene, con la que haya.
- Se quedan en español, a propósito y con un aviso en pantalla: «Basta» (las palabras se comparan con la Biblia en
  español) y el versículo para memorizar del club (se compara palabra por palabra con la Reina-Valera 1960). Lo que
  escriben los vecinos en la charla del barrio se queda como lo escribieron; las frases ya hechas y los versículos sí
  se traducen.

## Escribir textos que se puedan traducir

El catálogo se busca por la frase en español, así que la frase tiene que llegar entera a la página:

- Arma la frase en una sola plantilla: `` {`Ronda ${n} de ${total}`} ``, `` `Lección ${n} · Reto de dominio` ``. Un pedazo
  suelto como «Lección {0} ·» más otro con el modo no se encuentra.
- Una palabra suelta en una variable dentro de una frase («Para el {documento}: …») no se traduce: escribe cada frase
  entera («Para el certificado:», «Para el diploma:»).
- Una lista unida con « · » va con cada elemento en su propio `<span>`: así cada uno se busca solo. Si ya viene unida
  (en un aviso, o en lo que cae en un hueco), el traductor prueba pieza por pieza, también con un número o un ícono
  delante («14 lugares», «🌿 abonado»); si alguna pieza no está, deja la lista entera como estaba.
- Un nombre que el código pasa a minúscula para ponerlo en medio de otra frase («¡Terminaron tu obra: casa de
  piedra!») se encuentra igual, si en el catálogo está con mayúscula, y la traducción va también con minúscula.
- Las palabras de un plural (`plural(n, "ofrenda", "ofrendas")` o `n === 1 ? "vecino" : "vecinos"`) entran solas al
  catálogo aunque sean una palabra en minúscula: así «Presenta 5 ofrendas en el altar» se traduce entera. Una palabra
  que no se entiende sola («le», «les») no sirve: escribe las dos frases enteras.
- Un final que a veces va y a veces no (`${hito}`), o una palabra partida para bajarle la mayúscula
  (`${x.charAt(0).toLowerCase()}${x.slice(1)}`), dejan una frase que no calza: escribe las dos frases enteras, y la
  minúscula con una función. Donde el código sigue así, la frase entera se sumó a mano («{0} Terminaron tu obra: {1}»).
- Una frase sin letras no la saca el extractor: `{0}: «{1}» ({2})`, `«{0}» ({1})` y `«{0}» {1}` se sumaron a mano, y con
  ellas sale en cada lengua un versículo con su cita, o con quién lo dice. Ojo: `lotes.ts juntar` deja solo lo que saca
  el extractor; después de usarlo hay que volver a sumar lo que iba a mano.
- Una letra sola no se puede buscar (la «M» de lunes o de martes): las iniciales de los días salen de Intl con
  `useIdioma().info.locale` (`weekday: "narrow"`).
- En las actividades, los contadores van como «1/6»: «{0} de {1}» calzaría con cualquier frase del contenido.

El extractor (`scripts/idiomas/extraer.ts`) no saca: los atributos `on…` (`onClick`), las llamadas que no son texto
(`matchMedia`, `write`, `fetch`, `cn`…), ni una palabra sola en minúscula y sin tilde dentro de una cadena o plantilla
(parece una clave: `"aprobada"`), aunque sí la saca si es texto del JSX o una respuesta de los bancos de preguntas
(`correcta`, `falsas` y las filas: `"sal"`, `"luz"`). Los dos puntos al final de una palabra
(«Aciertos:») son de una etiqueta para personas; en medio («hover:bg-x») son de una clase de estilos.

## Cómo calza una frase con huecos

- Un espacio entre dos palabras del patrón tiene que estar en el texto: un hueco nunca parte una palabra («{0} {1} de
  {2}» no calza con «El Padre…») ni lo fijo calza dentro de otra palabra («En {0}» no calza con «Enviar…»).
- Una frase **débil** (sin ninguna palabra fija de 4 letras o más: «{0} de {1}», «En {0}») solo se usa cuando lo de sus
  huecos también se traduce o son números («En 2025» → «In 2025»).
- Si calzan varias, gana la más precisa (la que trae más letras fijas): «Llevas {0} de 100 puntos» antes que «Llevas {0}
  de {1}», sin importar cuál está primero en el catálogo.
- En un hueco, una lista armada con « y » («una respuesta corta (6 minutos) y un escrito breve») se traduce pieza por
  pieza y se une con el «y» de la lengua, si empieza con minúscula o número; un título («La fe y las obras») no se parte.
- Si al traducir queda en español lo de algún hueco, la frase solo se cambia cuando eso parece un nombre o un dato
  (hasta 4 palabras con mayúscula o números, con «de», «la», «y»… en medio: «Hola, María de la Cruz»). Si no, se deja
  entera en español: mejor eso que una frase a medias («Reply to a tiempo»).
- En una frase repartida en varios nodos, un pedazo que es solo un signo (el «)» final) es parte de la frase, no un
  hueco.

## Traducir lo nuevo o una lengua más

1. `npx tsx scripts/idiomas/extraer.ts`: saca los textos del código a `idiomas/fuente-<parte>.json` (no se suben al repo)
   y rehace `client/src/idioma/fijos-practicas.ts` (esa sí se sube).
2. `npx tsx scripts/idiomas/lotes.ts preparar <parte> 700 <lengua…>`: arma `idiomas/lotes/<lengua>.<parte>.<n>.tsv` con
   lo que **falta** en el catálogo de esa lengua.
3. Traducir cada lote siguiendo `idiomas/INSTRUCCIONES.md` (reglas y glosario) y dejarlo en
   `<mismo nombre>.listo.tsv` (puede ir en partes: `…<n>.parte1.listo.tsv`).
4. `npx tsx scripts/idiomas/lotes.ts juntar <parte> <lengua…>`: lo pasa al catálogo. Rechaza la traducción que cambie
   los huecos `{0}`, `{1}`… o traiga saltos de línea. `estado` dice cuánto lleva cada lengua.
5. Una corrección a mano va en `idiomas/correcciones.<lengua>.tsv` («texto en español<TAB>traducción»): gana siempre.
6. Pruebas: `npx tsx --test shared/idioma-texto.test.ts shared/idioma-catalogos.test.ts client/src/idioma/traductor.test.ts`.

Una lengua nueva se agrega en `shared/idioma.ts` (con su aviso escrito en ella) y, si date-fns la tiene, en
`LOCALES_DATE_FNS` de `client/src/idioma/fechas.ts`. También suma lo suyo en tres listas, y hay una prueba que lo pide:
sus meses y días en `FECHAS` y su «y» en `CONJUNCION` (`client/src/idioma/traductor.ts`), los 66 libros de la Biblia en
`shared/libros-lenguas.ts` (para que «John 3:16» sea un enlace en el cuaderno) y la palabra con la que pide confirmar que
se elimina la cuenta en `client/src/lib/palabra-eliminar.ts`.

## Cómo va

| Lengua | sitio | academia | juego |
|---|---|---|---|
| inglés | completo | completo | completo |
| portugués | completo | completo | completo |
| francés | completo | completo | completo |
| italiano | completo | completo | completo |
| alemán | completo | completo | completo |
| criollo haitiano | completo | completo | completo |

Francés, italiano, alemán y criollo haitiano salieron el 28-dic-2026, y los juegos por dentro el 31-dic-2026. En esas
cuatro, los siete juegos que se arman con letras (sopa, crucigrama, lámparas, rollo, pared, panes y piedras) se juegan en
español, y su portada lo avisa: sus tableros dependen de cada palabra. Los siete de pistas (la red, el cordón, ¿quién
soy?, ¿dónde fue?, el trigo, los libros y las familias) están en las siete lenguas: `CON_PISTAS_EN_TODAS` en
`shared/mente/base.ts` y `shared/mente/datos/<juego>-<lengua>.json`. La Biblia que citan: francés, Louis Segond 1910; italiano, Riveduta 1927;
alemán, Lutero 1912; criollo haitiano, Bib La 1985. No se traducen las lecciones, las prácticas, los exámenes, la Biblia
ni lo que solo ve la Administración. Para cualquier otra lengua, el selector explica cómo usar el traductor del navegador.
