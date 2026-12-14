# El cableado de la academia (revisión del 13-dic-2026)

Lo pidió Luis: «verificar todo lo demás en cuanto a la academia y el panel de administración y panel de maestro… todos
los otros cables, botones, que todo funcione bien, que todo se devuelva atrás, que todo tengan la señal, los reportes
correctos… tanto con el sistema que sale de la academia y conecta al panel de administración y viceversa».

## Qué se revisó y cómo

1. **Las llamadas del cliente con el servidor**:
   - El cliente hace 136 llamadas a `/api/academia`, y el servidor tiene 138 rutas de la academia repartidas en 26 archivos.
   - Lo revisa la prueba `server/academia-cableado.test.ts`, que lee el código sin arrancar nada:
     - cada llamada del cliente tiene su ruta en el servidor, con el mismo método;
     - cada enlace a la academia o a sus paneles lleva a una página que existe. Cuenta los enlaces del cliente, los de los avisos del servidor y los de `shared`;
     - cada ruta de la academia se usa, o está en `USO_APARTE` con su motivo.
   - Corre con las demás pruebas. Si falla, dice qué llamada, enlace o ruta y en qué archivo y línea.
2. **Las páginas, con cada rol**:
   - Un recorrido automático en un navegador sin ventana, en 375×812, entró a la copia local con cuatro cuentas de prueba: la alumna, la Administración, un maestro del ministerio y una iglesia.
   - De cada página anotó los errores de la consola, los pedidos que fallaron, las pantallas de error, si tiene «Volver» y su título.
   - Siguió los enlaces de cada página, sin repetir más de dos de la misma clase (dos lecciones, dos alumnos…).
3. **Los avisos de la campana**: a quién le llega cada uno y adónde lleva su enlace.
   - Los del equipo (actividades por confirmar, pedidos de revisión, observaciones del contenido) llegan solo a quien entra por `/admin/academia`, así que sus enlaces están bien.
4. **Las dependencias**:
   - `npm audit` da **0 vulnerabilidades**, tanto las del sitio como las de desarrollo.
   - Hay 73 paquetes con versión nueva: 68 son arreglos o mejoras menores y 5 traen cambios grandes (`motion` 15, `helmet` 9, `web-push` 4, `react-resizable-panels` 4, `@types/node` 26).
   - No se actualizaron aquí: con alumnos estudiando, eso va en un cambio aparte y probado por sí solo, en la copia `mi-web-proyecto-deps`.

## Lo que se encontró y se arregló

- **Una ruta suelta sin el alcance de cada iglesia.**
  - Era `GET /api/academia/direccion/practicas/alumno/:userId/:materiaId`, y el cliente nunca la llamaba.
  - Pedía el permiso de ver el avance, pero no revisaba que el alumno fuera de la iglesia de quien preguntaba.
  - Se quitó. Sus datos ahora van en el informe de la materia, que sí lo revisa.
- **El informe por materia no mostraba las prácticas de cada lección**, aunque valen una parte de la nota. Ahora cada lección muestra:
  - su práctica: la mejor nota, las estrellas y cómo va en cada objetivo (Nuevo, Aprendiendo, Dominado o Firme);
  - arriba de la lista, si las prácticas ya cuentan para la nota y la nota de la misión de la materia.
- **Los mensajes no se veían en el perfil del alumno.**
  - El perfil ahora muestra los últimos mensajes que le escribió la academia: quién, cuándo, si lo leyó o si está programado.
  - Así se sabe si el recordatorio llegó.
- **«Necesitan ayuda» no dejaba escribirle al alumno.**
  - Cada alumno trae ahora el botón «Escribirle», que abre Mensajes con el alumno ya elegido y el mensaje típico que va con su alerta:
    - si dejó de estudiar o no empezó, «Te extrañamos»;
    - si se atoró o le baja el promedio, el de ánimo;
    - si no cumple su meta o su repaso, «No abandones».
  - Está en `plantillaParaAlertas` (`shared/academia-mensajes.ts`).
- **El regreso de los paneles, los exámenes y la verificación.**
  - Los paneles (el principal, el alumno, la materia y la revisión del contenido) y los exámenes (de materia, integral, de suficiencia y diagnóstico) volvían con un enlace chico y gris.
  - Ahora usan el botón «Volver» de todo el sitio: grande para el dedo, y lleva a la página anterior a la misma altura.
  - La verificación de documentos no tenía cómo volver; ahora lleva a la academia.
- **Los títulos de los paneles.**
  - Las secciones del panel tenían todas el mismo título, y el perfil decía solo «Perfil del alumno».
  - Ahora el título nombra la sección («Alumnos · Administración de la academia») y el perfil lleva el nombre del alumno.
  - Así el «Volver» de la página siguiente dice adónde vuelve («Volver · Alumnos», «Volver · Ana Pérez»), y el historial del navegador se entiende.
- **El salón pedía el carné a quien no está inscrito.**
  - Todas las demás consultas del salón ya esperaban la inscripción; el carné no, y el servidor respondía 409.
  - Ahora espera como las demás.

## Lo que salió bien

- **La alumna:** 40 páginas sin errores de consola, sin pedidos fallidos y sin pantallas de error.
  - Unos «429» en una sola página los causó la velocidad del recorrido, no la web: recargaba la página entera cada 4 segundos.
  - El tope es de 120 pedidos por minuto por persona, y una persona que estudia no llega.
- **La Administración:** 54 páginas sin errores, con todas sus secciones, los alumnos, su informe por materia, las materias y la revisión del contenido.
- **El maestro del ministerio:** 39 páginas sin errores. Con el cambio, todas las del panel tienen «Volver».
  - El cuadro de honor le responde 403 a propósito: muestra nombres y fotos, así que lo ven solo los alumnos inscritos y la Administración. La página le explica que debe inscribirse.
- **La iglesia:** su panel con sus alumnos, su informe y sus mensajes, sin errores.
- **El cliente con el servidor:** ninguna llamada a una ruta que no existe, ningún método cruzado y ningún enlace roto.

## Cómo repetir la revisión

- **La prueba del cableado:** `npx tsx --test server/academia-cableado.test.ts`. También va dentro de todas las pruebas.
- **El recorrido:**
  - Necesita la copia local en memoria con las cuentas de prueba: el guion de siembra de siempre más uno que agrega el maestro, la iglesia, un anuncio y un mensaje.
  - Corre `rastreo.py <cuenta> <salida.jsonl> <inicio…>`, una cuenta por vez.
  - En Git Bash hay que usar `MSYS_NO_PATHCONV=1`; si no, convierte las rutas como `/academia/salon` en rutas de Windows.
  - Las herramientas están en la carpeta temporal de la sesión, no en el repositorio, porque usan claves de prueba.
