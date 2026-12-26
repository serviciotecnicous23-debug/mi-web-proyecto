# Sistema visual de la academia «Fuego y Sabiduría»

Propuesto con ChatGPT a pedido de Luis (18-dic-2026, conversación «Diseño visual de academia») y adoptado completo.
Concepto: la calidez de una biblioteca bíblica, la energía del fuego y la motivación de una práctica interactiva,
sin volverse infantil. Personajes cartoon 2D con acabado 2.5D; interfaz moderna, limpia, cálida y profesional.
Se construye con tokens (variables CSS + Tailwind) bajo `.academia` para no tocar el resto de la web.

## 1. Letras (Google Fonts)

| Uso | Familia | Pesos |
|---|---|---|
| Títulos y encabezados | Plus Jakarta Sans | 600, 700, 800 |
| Interfaz y actividades | Inter | 400, 500, 600, 700 |
| Lectura bíblica y teológica | Source Serif 4 | 400, 500, 600 |
| Puntos, porcentajes y números | Inter (`tabular-nums`) | 700, 800 |

Tamaños en el teléfono (px, peso, interlineado): título de pantalla 26/800/32 · título de resultado 30/800/36 ·
sección 20/700/26 · pregunta de práctica 22/700/29 · título de tarjeta 17/700/23 · respuesta 16/600/22 · texto 15/400/23 ·
lectura 18/400/30 · cita bíblica 19/500/31 · botones 15/700/20 · globo del personaje 14/500/21 · etiquetas 12/600/16 ·
cifras destacadas 28/800/34 · navegación inferior 11/600/14.

## 2. Colores

| Token | Claro | Oscuro |
|---|---|---|
| fondo | #FFF9F1 | #181420 |
| superficie | #FFFFFF | #241D2E |
| superficie elevada | #FFFCF7 | #2B223C |
| superficie secundaria | #F4ECE5 | #31283F |
| borde | #DED3CA | #463A55 |
| borde fuerte | #B9A9C8 | #665477 |
| texto | #231C31 | #F8F2FF |
| texto secundario | #63596E | #C8BDD5 |
| texto tenue | #786D7C | #A69AB5 |
| primario | #6537B3 | #7444CD |
| primario profundo (borde 3D) | #492481 | #50309A |
| primario suave | #F1E8FF | #392752 |
| fuego | #F97316 | #FF9B4A |
| dorado | #E5A11A | #FFC857 |
| foco | #8254D0 | #B9A0FF |

Estados (fondo / texto / borde): acierto claro #E5F6ED / #146044 / #39A875, oscuro #203A30 / #9EE5B9 / #4DB788 ·
casi claro #FFF1D6 / #745015 / #D49A30, oscuro #3B3022 / #E9CB8A / #C99A48 · error claro #FCEAE5 / #8B3B2F / #D87565,
oscuro #412627 / #F4B4A6 / #C66E63 · información claro #E5F1FF / #245C91 / #609BD4, oscuro #223349 / #A7D1FF / #679ED2.

Niveles (claro / oscuro): N1 #386C92 / #8AC5F5 · N2 #2C7469 / #77D4C1 · N3 #926118 / #F4C46C · N4 #9D477A / #E79FCB ·
N5 #713EAF / #C7A5FF. Identifican materias, portadas, insignias y caminos; nunca reemplazan los colores de las respuestas.

Degradados (solo en lo destacado): fuego `135deg #FFDA70 → #FF8A24 → #DE431D` · académico `135deg #9161DA → #6537B3` ·
premio `135deg #FFE9A3 → #E5A11A` · noche `160deg #2B2040 → #181420`.

## 3. Botones

- **Principal**: 56 px de alto, radio 16, relleno 20, borde inferior 3D de 4 px (primario profundo), sombra
  `0 3px 8px #00000014`. Al pasar: sube 1 px y brilla 5 %. Presionado: baja 3 px y el borde inferior queda en 1 px.
  Foco: anillo de 3 px separado 2 px. Cargando: indicador de 20 px sin cambiar el tamaño. Deshabilitado: sin sombra ni
  relieve.
- **Secundario**: 52 px, radio 14, borde de 1.5 px y borde inferior de 3 px, fondo de superficie, texto primario
  (oscuro: #C7A5FF).
- **Opción de respuesta**: ancho completo, mínimo 56 px, radio 14, relleno 14, borde 1.5 px + inferior 3 px,
  10 px entre opciones, letra A/B/C/D en un círculo de 28 px, el texto nunca se corta. Seleccionada: primario suave y
  borde violeta de 2 px. Correcta: verde con marca. Casi: ámbar con aviso. Incorrecta: coral suave con un círculo con
  signo de exclamación (nunca una equis, que parece cruz).

## 4. Piezas

- Rejilla de 4 px; márgenes laterales de 18 px (339 px útiles en 375); 24 px entre secciones, 12 entre tarjetas; toque
  mínimo de 44 × 44.
- Tarjetas: normal radio 16 / relleno 16; materia 20/16; protagonista 24/20; cifra 14/12; ventana 24/24; borde 1 px;
  sombra clara `0 4px 12px #3820440D`, oscura `0 4px 12px #00000026`.
- **Globo del personaje**: radio 16, cola de 10 × 10, relleno 12, borde 1.5 px, máximo 220 px de ancho en el teléfono,
  14 px de letra, hasta tres líneas. Los personajes comparten el espacio: nunca tapan preguntas ni botones.
- **Barra de avance**: 10 px (12 en la práctica), radio total, fondo de superficie secundaria, relleno primario, 300 ms;
  completa en verde. En lo evaluado puede ir por tramos (acierto, casi, error).
- Chips e insignias: nivel 28 px de alto (radio 9) · puntos 32 (radio 12) · insignia 32 / 56 / 80 px (radio 10 / 16 / 20).
  Símbolos: libros, pergaminos, escudos, llamas, coronas, estrellas, hojas y laureles; nunca cruces.
- **Hoja de respuesta**: radio superior 24, relleno 16, mínimo 156 px, borde superior de 2 px del color del estado,
  ícono de 28 px, título 20/800, explicación 14 px, botón de 56 px. Títulos: «¡Excelente!», «¡Estuviste cerca!»,
  «Sigamos aprendiendo». Un error nunca se burla ni avergüenza: el mensaje es aprender.

## 5. Movimiento

| Acción | Duración | Curva |
|---|---|---|
| Presionar botón | 100 ms | ease-out |
| Elegir respuesta | 150 ms | ease-out |
| Cambiar estado | 180 ms | ease-in-out |
| Aparecer globo | 240 ms | cubic-bezier(0.22,1,0.36,1) |
| Entrada de personaje | 400 ms | cubic-bezier(0.34,1.32,0.64,1) |
| Avance | 300 ms | ease-out |
| Hoja de respuesta | 320 ms | cubic-bezier(0.22,1,0.36,1) |
| Celebración | 900 ms | elástica suave |
| Resultado | 450 ms | ease-out |
| Entregar insignia | 700 ms | elástica suave |

Límites: rebote normal 6 px, de celebración 12 px; escala de énfasis 1.04, de celebración hasta 1.08; giro hasta 5°;
confeti hasta 12 piezas en 900 ms. Nada bloquea al alumno. Con «reducir movimiento», solo fundidos.

Papeles: la **llama** es la identidad (bienvenidas, prácticas, hitos; sus puntas oscilan 2 a 4 px); los **animales**
acompañan al alumno y reaccionan a lo mismo sea cual sea; los **maestros** orientan materias y explicaciones, con
gestos un poco más sobrios.

## 6. La práctica en el teléfono (375 × 812)

Encabezado 24–80 (volver de 44 px, nombre corto, «3 de 10») · barra 88–100 · **escena 108–224** (339 × 116: personaje
principal de 88 a 106 px, el compañero del alumno de 60 a 76, globo a un lado, fondo discreto y una base que los une)
· pregunta 240–300 (22/700, sin tarjeta) · respuestas 312–566 · aire · acción 700–792 (Comprobar → hoja → Continuar →
Ver resultados). En juegos grandes la escena baja a una franja de 64 px. Lo largo se desliza; la barra de abajo nunca
tapa una respuesta.

**Las mismas piezas en todas las formas de jugar** (26-dic). Las 33 formas se arman con las piezas comunes de
`client/src/components/practicas/partes.tsx` y los estilos de `practicas.css` (prefijo `fj-`): la opción de un toque, el
espacio de una frase, la ficha, el recuadro de un grupo, la fila que se arrastra, la carta, la tecla y la casilla. Una
forma nueva usa estas piezas; no trae su propia tarjeta ni su propio color. La respuesta buena va siempre en verde con
su marca y lo que el alumno puso mal, en coral con el signo de exclamación. El botón principal («Empezar», «Comprobar»,
«Continuar») está siempre en el mismo lugar, al pie, y se ve sin deslizar.

**El mapa para tocar** («En el mapa», 26-dic): la pregunta, el mapa entero y «Comprobar» caben juntos en 375 × 812 (el alto
del mapa es el 38 % de la pantalla, entre 300 y 440 px). Cada lugar es una marca con su nombre en un letrero blanco de 13
px o más; se toca la marca o el letrero. Al corregir, la página lo deja entero encima de la explicación, con el camino
dibujado si era un viaje. Los colores del mapa son los del atlas; los de la corrección, los de siempre.

## 7. El salón del alumno

Encabezado personal (saludo, su personaje de 44 px) · tres cifras (racha, puntos, nivel) de 58 px · **tarjeta de hoy**
339 × 184, radio 24, con un personaje de unos 112 px, título 20/800, la lección, su avance y «Continuar aprendiendo» ·
avance académico · mis materias (mínimo 88 px, con su nivel, avance, lo que sigue y su maestro) · navegación inferior de
cuatro (Inicio, Materias, Honor, Perfil), 64 px más el área segura, íconos de 24, etiqueta de 11, activo en violeta.

## 8. Las demás pantallas

Catálogo por los cinco niveles con portadas propias · camino vertical con nodos · lectura editorial con serif y
reproductor · resultado con personajes celebrando, puntos y lo que hay que reforzar · cuadro de honor elegante ·
logros en vitrina por categorías · vestidor con vitrina del personaje.

Reglas: tokens centralizados; las mismas piezas para las 20+ actividades; la animación separada de la evaluación;
primero el teléfono; no cambia el contenido, la nota, la evaluación ni el avance; cada alumno conserva lo suyo; los
estados siempre con texto e ícono, no solo color; ninguna cruz.
