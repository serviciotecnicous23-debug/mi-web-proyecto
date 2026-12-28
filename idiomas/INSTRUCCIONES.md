# Cómo traducir un lote

La web es la del **Ministerio Avivando el Fuego**: un ministerio cristiano evangélico con radio, una academia
bíblica en línea (niveles, materias, lecciones, prácticas, exámenes, certificados), comunidad (oración, grupos,
mensajes) y un juego bíblico 3D. Todo está escrito en español; cada lote trae textos de la pantalla para pasarlos a
otra lengua.

## El lote

`idiomas/lotes/<lengua>.<parte>.<n>.tsv` tiene una fila por texto, separada por tabuladores:

```
id	tipo	texto	donde
```

- `texto`: lo que hay que traducir.
- `donde`: el archivo y la línea donde aparece (sirve para entender el contexto: `pages/auth.tsx` es el registro,
  `components/practicas/…` las prácticas, `server/…` un mensaje que llega del servidor, `games/…` el juego).
- `tipo`:
  - `jsx`: un texto de la pantalla;
  - `atributo`: un placeholder, una descripción para lectores de pantalla o un título;
  - `cadena`: un texto del código (botón, aviso, mensaje de error…);
  - `plantilla` / `segmento`: una frase con huecos `{0}`, `{1}`… donde la página pone un número, un nombre, otro
    texto o un elemento (un ícono, un enlace, una palabra en negrita).

## Lo que hay que entregar

Un archivo `idiomas/lotes/<mismo nombre>.listo.tsv` con **una línea por fila del lote**, en el mismo orden:

```
id	traducción
```

Solo el id, un tabulador y la traducción. Sin encabezado, sin comillas, sin comentarios, sin saltos de línea dentro
de la traducción. No hace falta repetir el texto en español.

## Reglas

1. **Huecos**: cada `{0}`, `{1}`… va exactamente igual en la traducción, una vez cada uno. Se pueden cambiar de orden
   si la gramática lo pide. Nunca se traducen, se borran ni se inventan.
2. **Signos y símbolos**: se conservan los del principio y del final (`·`, `→`, `←`, `…`, `:`, `—`, emojis). Las
   comillas se pueden pasar a las de la lengua (en inglés “ ”). Los signos de apertura del español (`¿`, `¡`) se
   quitan donde la lengua no los usa.
3. **Nombres propios, igual**: Avivando el Fuego, Ministerio Avivando el Fuego, nombres de personas, iglesias
   (Iglesia Casa del Alfarero), ciudades, YouTube, Google Drive, AzuraCast, Reina-Valera 1960. Si el texto entero es
   un nombre propio, una sigla o algo que no se traduce, se devuelve igual.
4. **La Biblia**: los libros con su nombre en la lengua (1 Tesalonicenses → 1 Thessalonians) y los números igual. Una
   cita textual de la Reina-Valera 1960 va con las palabras de la traducción clásica de dominio público de esa lengua
   si la conoces (inglés: King James; portugués: Almeida; francés: Louis Segond 1910; alemán: Lutero 1912; italiano:
   Riveduta 1927; criollo haitiano: Bib La 1985), y si no, traducida con fidelidad.
5. **Vocabulario cristiano** de la lengua, el que usa una iglesia evangélica: alabanza, adoración, intercesión,
   discipulado, avivamiento, unción, ministerio, hermanos, pastor, célula, ofrenda, culto/servicio.
6. **El tono**: el de una web cristiana amable y moderna; en las lenguas con tú/usted, el trato que usa una web así en
   esa lengua (francés: vous; alemán: du; portugués: você; italiano: tu; ruso: вы) y siempre el mismo.
7. **Corto como el original**: muchos son botones y etiquetas. No se agregan explicaciones.
8. Si un texto parece código, una clave interna o un pedazo suelto sin sentido, se traduce igual lo mejor posible
   (o se devuelve igual si no tiene palabras que traducir); nunca se deja la fila sin respuesta.

## Glosario (que sea siempre el mismo en todo el sitio)

| español | inglés | portugués |
|---|---|---|
| academia | academy | academia |
| materia | course | matéria |
| lección | lesson | lição |
| nivel | level | nível |
| especialidad | specialization | especialização |
| práctica (de la lección) | practice | prática |
| práctica del día | daily practice | prática do dia |
| repaso | review | revisão |
| repaso del día | daily review | revisão do dia |
| examen integral | comprehensive exam | exame integral |
| prueba de suficiencia | proficiency test | prova de suficiência |
| trabajo final | final project | trabalho final |
| nota | grade | nota |
| aprobada / aprobar | passed / pass | aprovada / ser aprovado |
| inscribirse / inscripción | enroll / enrollment | inscrever-se / inscrição |
| alumno, alumna | student | aluno, aluna |
| maestro (docente) | teacher | professor |
| mentor | mentor | mentor |
| salón | classroom | sala de aula |
| cuaderno | notebook | caderno |
| carné | student ID card | carteirinha de estudante |
| certificado | certificate | certificado |
| constancia | certificate of enrollment | declaração de matrícula |
| cuadro de honor | honor roll | quadro de honra |
| racha | streak | sequência |
| día de gracia | grace day | dia de graça |
| dominio / dominado | mastery / mastered | domínio / dominado |
| reto de dominio | mastery challenge | desafio de domínio |
| Comprobar | Check | Verificar |
| Siguiente | Next | Próximo |
| Volver | Back | Voltar |
| Guardar | Save | Salvar |
| Iniciar sesión | Sign in | Entrar |
| Cerrar sesión | Sign out | Sair |
| Crear cuenta | Create account | Criar conta |
| Unirse | Join | Participar |
| peticiones de oración | prayer requests | pedidos de oração |
| muro de oración | prayer wall | mural de oração |
| la radio / en vivo | the radio / live | a rádio / ao vivo |
| sermones | sermons | sermões |
| célula / grupo | small group | grupo pequeno |
| iglesia | church | igreja |
| hermano, hermana | brother, sister | irmão, irmã |
| la Administración | the Administration | a Administração |
| declaración de fe | statement of faith | declaração de fé |
| reglamento | student handbook | regulamento |
| el juego | the game | o jogo |
| barrio (del juego) | neighborhood | bairro |
| ¿Quién es sabio? | Who Is Wise? | Quem é sábio? |

Para las demás lenguas, los mismos conceptos con la palabra habitual de esa lengua, y siempre la misma.
