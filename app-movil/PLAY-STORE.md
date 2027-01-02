# «Avivando el Fuego» en Google Play

La guía para publicar la app de `app-movil` y todo lo que se pega en Play Console. La app abre la web oficial: **misma
cuenta y misma base de datos**, así que lo que se hace en una (también como Administración) se ve en la otra, y cada
cambio de la web llega a la app sin publicar otra versión. Solo hace falta una versión nueva cuando cambia algo de esta
carpeta.

## 1. En qué va

| Paso | Quién | Estado (31-dic-2026) |
|---|---|---|
| Cuenta de desarrollador (25 USD, personal), identidad y teléfonos | Luis | Hecho: Google la verificó el 26-dic |
| Lo que Google exige a la web: bloquear, denunciar, eliminar la cuenta, sin ofrendas dentro de la app | — | En vivo (#397, #398 y #399); revisado el 26-dic, después de la remodelación |
| La app: compila, pasa sus pruebas y se usó de punta a punta en teléfonos simulados con Android 14 y 16 | — | Hecho; repetido el 26-dic con la web remodelada: 36 de 36 pasos |
| La app creada en Play Console, con su ficha en tres idiomas y los formularios (partes 3 a 6) | — | Hecho el 26-dic |
| Prueba interna: para el equipo, sin esperar revisión | — | Publicada, con la versión 1.0.0 firmada |
| El correo público de la ficha y la cuenta de quien revisa, aprobada en la web | Luis | Hecho el 26-dic; Luis entró con ella |
| Prueba cerrada: la revisión de Google (unos 7 días) | Google | Aprobada: la pueden instalar desde el 29-dic quienes están en la lista |
| **Prueba cerrada con 12 personas durante 14 días (parte 7)** | **Luis y el equipo** | **En marcha**: Google contó las 12 el 31-dic; los 14 días se cumplen hacia el 14-ene-2027. Subir una versión nueva no los reinicia: cuentan las personas que siguen dentro |
| Versión 1.1.0 (avisos en el teléfono), «Seguridad de los datos» y la captura nueva del carné | Google | Enviada a revisión el 31-dic |
| Versión 1.2.0 (los widgets de la pantalla de inicio) | Luis | Lista y probada; se sube cuando Google apruebe la 1.1.0 y Luis lo diga |
| Pedir la publicación | Luis | Después de la prueba |

## 2. Lo que solo puede hacer el dueño de la cuenta

En [Play Console](https://play.google.com/console), con la cuenta del servicio técnico. Hecho: la identidad, el teléfono
Android y el teléfono de contacto. Si vuelve a preguntar si es **comerciante**: la app no vende nada, no tiene anuncios y es de
un ministerio, así que corresponde «no comerciante». Es una declaración legal; se puede cambiar después.

También es suyo elegir el **nombre público del desarrollador** (hoy «Lord_Luis.r»; recomendado: «Ministerio Avivando el Fuego»)
y el **correo público** (ya está puesto; se cambia en Configuración de la tienda). En la ficha de una cuenta personal que no
cobra se ven el nombre público, el nombre legal, el país y ese correo. No hace falta poner un teléfono.

## 3. La ficha

- **Nombre** (30): `Avivando el Fuego`
- **Categoría**: Educación. **Etiquetas**: Educación, Religión, Libros de referencia.
- **Correo**: el del ministerio que alguien lea. **Web**: https://ministerioavivandoelfuego.com
- **Idioma principal**: español (Latinoamérica). **Traducciones**: inglés (Estados Unidos) y portugués (Brasil).
- **Países**: todos. **Precio**: gratis.

### Español

**Corta** (80): `Academia bíblica, Biblia, radio en vivo, oración y tu comunidad de fe.`

**Completa**:

```text
Avivando el Fuego reúne en un solo lugar la academia bíblica, la Biblia, la radio y la comunidad del Ministerio Avivando el Fuego. Tu cuenta es la misma de la página web: lo que haces en el teléfono aparece en la web, y al revés.

ACADEMIA BÍBLICA
• Cinco niveles, de los fundamentos de la fe a la preparación para el ministerio, y doce especialidades: pastoral, evangelismo y misiones, alabanza, niñez, juventud, familia y más.
• 105 materias y 614 lecciones para leer o escuchar, a tu ritmo.
• Prácticas cortas que cuentan para tu nota, repasos y exámenes, con un maestro que te acompaña en cada materia.
• Tu salón te dice qué sigue, cómo va tu nota y cuánto te falta para aprobar.
• Carné de estudiante, logros y certificados que cualquiera puede verificar.

LA BIBLIA
• Lee, resalta con colores y guarda tus notas.
• Sigue un plan de lectura, estudia con los recursos y lee en grupo en el club.

RADIO EN VIVO
• Alabanza, Palabra y prédicas, las 24 horas.
• Sigue sonando con la pantalla apagada, con sus botones en la notificación y en la pantalla bloqueada.
• También en el carro, con Android Auto.

COMUNIDAD
• Comparte testimonios y fotos, comenta y di «Amén».
• Muro de oración, y reuniones de oración en vivo por video.
• Grupos, mensajes, eventos y prédicas.
• Encuentra la iglesia del ministerio más cercana.

JUEGOS BÍBLICOS
• «El aprendiz del templo», «¿Quién es sabio?» y juegos de mesa para aprender la Biblia en familia: contra la computadora, con alguien en el mismo teléfono o en línea.

PARA TODOS
• Menús en español, inglés y portugués. Las lecciones y su audio están en español.
• Tema claro y oscuro, y letra más grande en las lecciones.
• Sin anuncios y sin compras. Estudiar no cuesta nada.

TU CUENTA ES TUYA
• Puedes bloquear a una persona, denunciar un mensaje y eliminar tu cuenta cuando quieras.
• Privacidad: https://ministerioavivandoelfuego.com/privacidad
• Eliminar la cuenta: https://ministerioavivandoelfuego.com/eliminar-cuenta

¿Una pregunta? Escríbenos: https://ministerioavivandoelfuego.com/contacto
```

### Inglés

**Corta**: `Bible academy, Bible, live radio, prayer and your community of faith.`

**Completa**:

```text
Avivando el Fuego brings together the Bible academy, the Bible, the radio and the community of Ministerio Avivando el Fuego. It is the same account as on our website: what you do on your phone shows up on the web, and the other way around.

Please note: menus, grades and games are available in English, Spanish and Portuguese. The lessons, their audio and the Bible text are in Spanish.

BIBLE ACADEMY
• Five levels, from the foundations of the faith to preparation for ministry, and twelve specializations: pastoral, evangelism and missions, worship, children, youth, family and more.
• 105 courses and 614 lessons to read or listen to, at your own pace.
• Short practice activities that count toward your grade, reviews and exams, with a teacher who guides you in every course.
• Your classroom tells you what is next, how your grade is going and what you still need to pass.
• Student card, achievements and certificates anyone can verify.

THE BIBLE
• Read, highlight in color and keep your notes.
• Follow a reading plan, study with the resources and read together in the club.

LIVE RADIO
• Worship, the Word and preaching, 24 hours a day.
• Keeps playing with the screen off, with controls in the notification and on the lock screen.
• In your car too, with Android Auto.

COMMUNITY
• Share testimonies and photos, comment and say “Amen”.
• Prayer wall, plus live video prayer meetings.
• Groups, messages, events and sermons.
• Find the ministry's nearest church.

BIBLE GAMES
• “The Temple Apprentice”, “Who Is Wise?” and board games to learn the Bible as a family: against the computer, with someone on the same phone or online.

FOR EVERYONE
• Light and dark theme, and larger text in the lessons.
• No ads and no purchases. Studying costs nothing.

YOUR ACCOUNT IS YOURS
• You can block a person, report a message and delete your account at any time.
• Privacy: https://ministerioavivandoelfuego.com/privacidad
• Delete your account: https://ministerioavivandoelfuego.com/eliminar-cuenta

Any questions? Write to us: https://ministerioavivandoelfuego.com/contacto
```

### Portugués

**Corta**: `Academia bíblica, Bíblia, rádio ao vivo, oração e sua comunidade de fé.`

**Completa**:

```text
O Avivando el Fuego reúne em um só lugar a academia bíblica, a Bíblia, a rádio e a comunidade do Ministerio Avivando el Fuego. A conta é a mesma do site: o que você faz no celular aparece no site, e vice-versa.

Atenção: os menus, as notas e os jogos estão em português, espanhol e inglês. As lições, o áudio e o texto da Bíblia estão em espanhol.

ACADEMIA BÍBLICA
• Cinco níveis, dos fundamentos da fé à preparação para o ministério, e doze especializações: pastoral, evangelismo e missões, louvor, crianças, juventude, família e mais.
• 105 matérias e 614 lições para ler ou ouvir, no seu ritmo.
• Práticas curtas que contam para a sua nota, revisões e exames, com um professor que acompanha você em cada matéria.
• Sua sala diz o que vem a seguir, como está a sua nota e quanto falta para ser aprovado.
• Carteirinha de estudante, conquistas e certificados que qualquer pessoa pode verificar.

A BÍBLIA
• Leia, destaque com cores e guarde suas anotações.
• Siga um plano de leitura, estude com os recursos e leia em grupo no clube.

RÁDIO AO VIVO
• Louvor, Palavra e pregações, 24 horas por dia.
• Continua tocando com a tela apagada, com botões na notificação e na tela de bloqueio.
• Também no carro, com o Android Auto.

COMUNIDADE
• Compartilhe testemunhos e fotos, comente e diga “Amém”.
• Mural de oração e reuniões de oração ao vivo por vídeo.
• Grupos, mensagens, eventos e pregações.
• Encontre a igreja do ministério mais próxima.

JOGOS BÍBLICOS
• “O Aprendiz do Templo”, “Quem é sábio?” e jogos de tabuleiro para aprender a Bíblia em família: contra o computador, com alguém no mesmo celular ou online.

PARA TODOS
• Tema claro e escuro, e letra maior nas lições.
• Sem anúncios e sem compras. Estudar não custa nada.

SUA CONTA É SUA
• Você pode bloquear uma pessoa, denunciar uma mensagem e excluir a sua conta quando quiser.
• Privacidade: https://ministerioavivandoelfuego.com/privacidad
• Excluir a conta: https://ministerioavivandoelfuego.com/eliminar-cuenta

Alguma dúvida? Escreva para nós: https://ministerioavivandoelfuego.com/contacto
```

**Novedades de la versión 1.2.0** (los widgets): `Pon en tu pantalla de inicio la radio, tu próxima lección, el versículo del día y lo que viene. Agrégalos en Mi perfil → Tu pantalla de inicio.` ·
`Put the radio, your next lesson, the verse of the day and what's coming up on your home screen. Add them in My profile → Your home screen.` ·
`Coloque na sua tela inicial a rádio, sua próxima lição, o versículo do dia e o que vem por aí. Adicione em Meu perfil → Sua tela inicial.`

**Novedades de la versión 1.1.0** (los avisos): `Ya puedes recibir avisos en tu teléfono: mensajes, academia, eventos y juegos. Actívalos en Mi perfil → Avisos.` ·
`You can now get notifications on your phone: messages, academy, events and games. Turn them on in My profile → Notifications.` ·
`Agora você pode receber notificações no celular: mensagens, academia, eventos e jogos. Ative em Meu perfil → Notificações.`

**Novedades de la versión 1.0.0**: `La primera versión: la academia bíblica, la Biblia, la radio en vivo y la comunidad, en tu teléfono.` ·
`The first version: the Bible academy, the Bible, live radio and the community, on your phone.` ·
`A primeira versão: a academia bíblica, a Bíblia, a rádio ao vivo e a comunidade, no seu celular.`

## 4. Las imágenes

Están en `play-store/`. Muestran la app real con alumnos inventados; en la de la radio va el nombre de la emisora, no el de
un artista. El ícono y el gráfico son del emblema del ministerio.

**Las que llevan arte hecho con inteligencia artificial van marcadas en Play Console**: el ícono, los tres gráficos y las 18
capturas con pinturas de la academia o del juego. La marca es de cada imagen: al subir una nueva hay que ponérsela (en el
paso de revisión de la ficha, «Etiquetar activos generados por IA»).

Cuando una página de estas cambie de diseño, se toman otra vez con los guiones de la computadora del ministerio
(`repos/herramientas-remodelacion/ficha-tienda`, con su LEEME) y se cambian también en Play Console: Google las revisa en
poco tiempo y no hace falta otra versión de la app.

| Dónde va | Archivos | Medida |
|---|---|---|
| Ícono | `icono-512.png` | 512 × 512 |
| Gráfico de funciones | `<idioma>/grafico-1024x500.jpg` | 1024 × 500 |
| Teléfono | `<idioma>/telefono-*.jpg` (8 en español, 5 en inglés y 5 en portugués) | 1080 × 1920 |
| Tableta de 7 y de 10 pulgadas (las mismas) | `es/tablet-*.jpg` | 1440 × 2560 |

Texto alternativo (hasta 140), en el orden de los archivos:

1. Mi salón: la bienvenida, los días seguidos y la práctica que sigue en la materia
2. Una lección abierta, con su audio sonando y la maestra que acompaña
3. Una práctica: una pregunta con tres respuestas para elegir
4. El Salmo 23 en la Biblia, con versículos resaltados en tres colores
5. La radio en vivo, con su botón para escuchar
6. El muro de oración, con una petición y las personas que oraron
7. La portada del juego «El aprendiz del templo», con el templo al atardecer
8. El carné de estudiante, con el código para verificarlo

## 5. Los formularios («Contenido de la app»)

- **Política de privacidad**: `https://ministerioavivandoelfuego.com/privacidad`
- **Anuncios**: no tiene.
- **Acceso a la app**: una parte pide cuenta → parte 6.
- **Clasificación de contenido** (categoría «Todos los demás tipos de aplicaciones»). Sí: las personas se comunican, con
  bloqueo, denuncias y moderación del chat; hay contenido en línea; y es educativa. Violencia, sexualidad y drogas: solo en
  texto, por lo que cuentan la Biblia y las lecciones (la de drogas es de prevención). No: malas palabras, apuestas, compartir
  la ubicación, compras ni premios. Salió apta para 3 años o más en casi todos los países, PEGI 3, USK 6 y ESRB «Todos 10+».
- **Público objetivo**: 13 a 15, 16 a 17, y 18 o más. No está hecha para menores de 13 (lo dice la política de
  privacidad). ¿Puede atraer sin querer a niños? No.
- **App de noticias**: no. **Gobierno**: no. **Funciones financieras**: ninguna (la app no lleva a las ofrendas).
  **Salud**: ninguna. **Identificador de publicidad**: no lo usa.
- **Servicio en primer plano**: «Reproducción de contenido multimedia» (`mediaPlayback`). Qué hace: «Mantiene sonando la
  radio en vivo y el audio de las lecciones cuando la persona apaga la pantalla o abre otra app; ella misma le da play y
  puede pararlo desde la notificación». Si se interrumpe: «El audio se corta en medio de la canción o de la lección».
  Video: `https://ministerioavivandoelfuego.com/app/radio-en-segundo-plano.mp4`

### Seguridad de los datos

- ¿Recoge o comparte datos? **Recoge; no comparte** (Render, Cloudflare y el servicio de correo solo los guardan o los
  entregan por encargo del ministerio).
- ¿Van cifrados en camino? **Sí.** ¿Se puede pedir que se borren? **Sí**:
  `https://ministerioavivandoelfuego.com/eliminar-cuenta` (también desde Mi perfil, dentro de la app).
- Forma de crear la cuenta: usuario y contraseña.

| Tipo de dato | ¿Obligatorio? | Para qué |
|---|---|---|
| Nombre y correo | Sí | Funciones de la app, comunicaciones, administrar la cuenta |
| Nombre de usuario | Sí | Funciones de la app, administrar la cuenta |
| Teléfono | Sí | Funciones de la app, comunicaciones, administrar la cuenta |
| Otra información personal: país, ciudad, nacimiento, de qué red social o anuncio llegó y quién la invitó (#413) | Sí | Funciones de la app, análisis, publicidad o marketing (propios), administrar la cuenta |
| Interacciones con la app: partes usadas, días y horas en que la abrió y cuánto tiempo estuvo | Sí | Funciones de la app, análisis |
| Otras acciones: respuestas de las lecciones y las prácticas | Sí | Funciones de la app |
| Creencias religiosas (iglesia, tiempo en la fe: la matrícula de la academia) | No | Funciones de la app |
| Mensajes dentro de la app | No | Funciones de la app |
| Fotos | No | Funciones de la app, administrar la cuenta |
| Videos, notas de voz, archivos y lo que se publica en la comunidad (la voz en los juegos en línea solo pasa, sin guardarse) | No | Funciones de la app |
| Registros de fallos: qué se rompió, en qué página y en qué clase de equipo, sin decir a quién (desde el 1-ene-2027) | Sí | Análisis |
| Identificadores del dispositivo: el código que Firebase le da al teléfono (desde la 1.1.0) | No: solo al activar los avisos | Funciones de la app, comunicaciones |

No recoge ubicación, contactos, calendario, pagos, salud ni historial de navegación.

## 6. El acceso para quien revisa

Google necesita una cuenta que funcione siempre, sin código ni segundo paso. La creó Luis en la web («Revisión de Google») y
puso sus datos en Play Console: **aquí no se escriben ni el usuario ni la contraseña**. Tiene que seguir **aprobada como
Miembro** e inscrita en la academia; si se cambia su contraseña, se cambia también en Play Console. Se pega con esto:

```text
The app opens in Spanish. To see it in English, tap the language button (the "A" icon at the top) and choose English.
1. Tap "Entrar" (Log in) at the top right and use the username and password below.
2. Bottom bar: Academia (Bible academy: lessons, practice, exams), Biblia (Bible), Radio (live radio), Juegos (games).
3. "Más" (More) opens the rest: prayer wall, groups, messages, events, sermons and the profile.
4. Background audio: open Radio, tap play and leave the app or turn off the screen. It keeps playing, with controls in the notification.
5. Report or block: open a message or a prayer request and use "Denunciar" (Report) or "Bloquear" (Block).
6. Delete the account: profile > "Eliminar mi cuenta", or https://ministerioavivandoelfuego.com/eliminar-cuenta
No payment is needed and no part of the app is locked behind a purchase.
```

## 7. De la prueba a la tienda

1. **Prueba interna** (publicada): para probarla el equipo en sus teléfonos.
2. **Prueba cerrada** («Alpha»): Google pide **12 personas o más, dentro de la prueba durante 14 días seguidos**. Conviene
   invitar a 15 o 20, por si alguna se sale. Cada una necesita un teléfono Android y su correo de Google.
   - Se anotan solas en `/aplicacion`. En la web, **Administración → Sitio → Aplicación** da los correos para copiar, lleva a la
     lista «Probadores de la app» y deja escrito el correo que les avisa. Ahí está también el mensaje para WhatsApp.
3. **Pedir la publicación**: al cumplirse los 14 días se enciende «Solicitar la producción». Responden en unos 7 días. Pregunta,
   con 300 letras como mucho en cada respuesta:
   - cómo se consiguió a los probadores y si fue fácil; cuánto usaron la app; qué dijeron y cómo se recogió;
   - para quién es la app y qué la hace útil;
   - qué se cambió después de la prueba y por qué está lista.

   Conviene ir guardando lo que digan los probadores (llega por `/contacto`) y qué se arregló.

## 8. Compilar, firmar y subir

- GitHub Actions compila todo (`.github/workflows/app-movil.yml`): en «Artifacts» queda
  `avivando-el-fuego-google-play-sin-firmar` (el `.aab`). **El repositorio es público: ninguna llave ni clave va aquí.**
- La **llave de subida** vive solo en la computadora de Luis (`C:\Users\luis2\firma-app-avivando`, con su LEEME). Se firma
  con `jarsigner`, desde WSL. Con la firma de apps de Google Play, la llave definitiva la guarda Google: si la de subida se
  pierde, se pide otra.
- Cada versión nueva sube `versionCode` y `versionName` en `android/app/build.gradle`.
- Los **avisos** (desde la 1.1.0) salen por Firebase, proyecto «Avivando-el-fuego». `google-services.json` lo pone GitHub al
  compilar (secreto `GOOGLE_SERVICES_JSON`) y la clave con que el servidor los manda está en Render (`FCM_CUENTA`). Cómo
  funcionan: `server/push-app.ts` y `client/src/lib/app-avisos.ts`. Para probar uno de verdad en un teléfono simulado:
  `gh workflow run app-movil.yml --ref <rama> -f trabajo=aviso -f 'equipos=[{"api":36,"parte":1}]'`; el teléfono dice su código
  en el commit («aviso de prueba») y espera siete minutos a que se le mande un aviso con el título «Aviso de prueba» y la
  página `/radio`.

- Los **widgets** (desde la 1.2.0): `docs/widgets-de-la-aplicacion.md`. No piden permisos nuevos ni cambian «Seguridad de los datos»:
  enseñan lo que la persona ya ve en la app y no mandan nada a nadie más.

### Qué llega solo y qué pide una versión nueva

- **La web** (academia, Biblia, oración, comunidad, juegos, panel…): llega sola a la app en cuanto se publica, sin subir
  nada a Google. Vale también para lo que hagan otras sesiones de trabajo a la vez.
- **Esta carpeta** (`app-movil/`: el reproductor, los permisos, Android Auto, los archivos y compartir): pide compilar,
  firmar y subir otra versión, con su `versionCode` más alto.
- Lo que la web no puede perder, porque Google lo revisa: denunciar y bloquear en todo lo que se escribe entre personas,
  `/eliminar-cuenta`, `/privacidad`, el video de la radio y nada de ofrendas dentro de la app (`enLaApp()`).
- Después de un cambio grande de la web, pasar la app por los teléfonos simulados:
  `gh workflow run app-movil.yml -f trabajo=telefono -f 'equipos=[{"api":34,"parte":1},{"api":36,"parte":2}]'`.
  Si el teléfono simulado se atasca, la prueba se repite sola con otro. Si falla las dos veces, mirar las fotos: con «System
  UI isn't responding» o sin señal sigue siendo el simulador (`gh run rerun <número> --failed`); si no, es la app.

## 9. Después de publicar

- La web lo nota sola en una hora: «Descarga nuestra aplicación» pasa a abrir Google Play y los correos cambian
  (docs/aplicacion-en-la-web.md). No hay que tocar nada.
- `/.well-known/assetlinks.json` ya está en la web, con las huellas de las llaves de Google Play: los enlaces del ministerio
  abren la app sin preguntar.
- Android Auto ya está activo («Configuración avanzada → Tipos de dispositivo»).

## 10. Riesgos que decide el ministerio

- **La música de la radio.** Transmite canciones de artistas comerciales. En Estados Unidos una radio por internet necesita
  licencias (ASCAP, BMI, SESAC y GMR por las obras; SoundExchange por las grabaciones) o un proveedor que las incluya. Google
  puede pedir la prueba, y sin ella rechazar o retirar la app.
- **Las versiones de la Biblia.** La Reina-Valera 1909 es de dominio público; la RV1960, la NTV y la LBLA son de sus editores
  y piden permiso. Las imágenes de la ficha usan la 1909.
