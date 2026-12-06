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
- Un nombre de pila solo («Esperanza», «Paz», «Luz»…), aunque también sea una palabra.
- Una palabra partida para darle color («Hable<span>mos</span>») no se puede traducir por pedazos: se usa
  `TituloResaltado`, que en otra lengua traduce la palabra entera y pinta la última.

## Escribir textos que se puedan traducir

El catálogo se busca por la frase en español, así que la frase tiene que llegar entera a la página:

- Arma la frase en una sola plantilla: `` {`Ronda ${n} de ${total}`} ``, `` `Lección ${n} · Reto de dominio` ``. Un pedazo
  suelto como «Lección {0} ·» más otro con el modo no se encuentra.
- Una palabra suelta en una variable dentro de una frase («Para el {documento}: …») no se traduce: escribe cada frase
  entera («Para el certificado:», «Para el diploma:»).
- Una lista unida con « · » va con cada elemento en su propio `<span>`: así cada uno se busca solo.
- Una letra sola no se puede buscar (la «M» de lunes o de martes): las iniciales de los días salen de Intl con
  `useIdioma().info.locale` (`weekday: "narrow"`).
- En las actividades, los contadores van como «1/6»: «{0} de {1}» calzaría con cualquier frase del contenido.

El extractor (`scripts/idiomas/extraer.ts`) no saca: los atributos `on…` (`onClick`), las llamadas que no son texto
(`matchMedia`, `write`, `fetch`, `cn`…), ni una palabra sola en minúscula y sin tilde dentro de una cadena o plantilla
(parece una clave: `"aprobada"`), aunque sí la saca si es texto del JSX. Los dos puntos al final de una palabra
(«Aciertos:») son de una etiqueta para personas; en medio («hover:bg-x») son de una clase de estilos.

## Cómo calza una frase con huecos

- Un espacio entre dos palabras del patrón tiene que estar en el texto: un hueco nunca parte una palabra («{0} {1} de
  {2}» no calza con «El Padre…») ni lo fijo calza dentro de otra palabra («En {0}» no calza con «Enviar…»).
- Una frase **débil** (sin ninguna palabra fija de 4 letras o más: «{0} de {1}», «En {0}») solo se usa cuando lo de sus
  huecos también se traduce o son números («En 2025» → «In 2025»).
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
`LOCALES_DATE_FNS` de `client/src/idioma/fechas.ts`.

## Cómo va

| Lengua | sitio | academia | juego |
|---|---|---|---|
| inglés | completo | completo | falta |
| portugués | completo | completo | falta |
