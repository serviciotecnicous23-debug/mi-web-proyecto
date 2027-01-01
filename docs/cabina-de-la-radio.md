# La Cabina de la radio: el guion y los mensajes

La Cabina para transmitir es parte de la página de la radio (`https://radio.ministerioavivandoelfuego.com/public/avivando_el_fuego/dj`, otro
repositorio). Dos de sus partes son páginas de esta web, que ella enseña en marcos, y también se abren sueltas desde el panel
(Radio → La radio → «Tu programa en vivo»):

- **`/cabina/guion`**: lo que se va a decir en el programa. Se pega, se escribe o se abre un archivo (Word, LibreOffice, RTF, PDF o texto).
- **`/cabina/mensajes`**: lo que escriben los oyentes con «Escríbenos».

Solo entran quienes administran la web. Se quedan en español (`SOLO_ADMIN` en `scripts/idiomas/extraer.ts`).

## Dónde está cada cosa

| Parte | Archivos |
|---|---|
| Cómo se entiende un guion (partes, notas, tiempos, citas, subrayado, dos aparatos a la vez) | `shared/cabina-guion.ts` |
| Qué se acepta de un oyente, qué parece una emergencia y cómo se dice su nombre al aire | `shared/cabina-mensajes.ts` |
| Los mensajes, para el oyente y para la Cabina | `server/cabina-mensajes.ts` |
| Los guiones | `server/cabina-guiones.ts` |
| El canal en vivo de las dos páginas (`/api/radio/cabina/en-vivo`) | `server/cabina-en-vivo.ts` |
| Las páginas y sus piezas | `client/src/pages/cabina-*.tsx`, `client/src/components/cabina/` |
| Los sonidos de la Cabina | `client/public/radio-sonidos/v1/`: 63 archivos hechos para esta radio, sin grabaciones de otros (el origen de cada uno está en `sonidos/LICENCIAS.md` del repositorio de la página de la radio). Tienen permiso para otros orígenes y un año en la memoria del navegador: si cambia un archivo, va en otra carpeta (`v2`) |

Las tablas (`radio_conversaciones`, `radio_mensajes`, `radio_ajustes`, `radio_guiones`) las crea el arranque (`server/ensure-schema.ts`).

## El guion

- **Un solo texto.** El guion es texto corrido más unas marcas `{d, h, c}` (desde, hasta, qué): los colores del marcador y lo que Luis
  dijo que es un renglón. Las partes, las notas, los minutos y las citas se sacan del texto cada vez: no se guardan.
- **La memoria.** `lugar` es la letra por la que va la lectura. Se guarda en el aparato al momento y en el servidor aparte, sin contar
  como un cambio. Al escribir, las marcas y el lugar se mueven con sus palabras.
- **Sin señal.** Todo queda primero en el aparato (`guion-guardado.ts`) y se manda al volver. La clave del guion la inventa el aparato.
- **Dos aparatos.** Cada envío dice de qué versión partió. Si otro lo cambió, el servidor responde 409 con lo que hay y el aparato los
  junta; si tocaron el mismo sitio, lo de este aparato queda en una copia.
- **El teleprónter** sube solo, a las palabras por minuto que se elijan. Con «Mi voz» avanza solo mientras la Cabina dice que se está
  hablando, y se detiene en las notas.

## «Escríbenos»

- **Cada oyente ve solo su conversación.** No hace falta cuenta: su aparato inventa una clave de 32 bytes y la manda en la cabecera
  `X-Conversacion`. En la base queda solo su huella (SHA-256).
- `/api/radio/escribenos` no lee la sesión ni las cookies, y solo la página de la radio tiene permiso para usarla desde otro origen.
  Va registrada antes de la sesión y de los topes generales.
- Cada mensaje dice si se puede leer al aire: con su nombre, sin decir quién es, o no. Sin permiso claro, no.
- Lo que parece una emergencia se marca para quien transmite y le enseña al oyente los números de ayuda.
- Las conversaciones se borran solas a los 30 días de su último mensaje, y el oyente puede borrar la suya antes.

## Lo que se dicen la Cabina y los marcos

Con `postMessage`, comprobando siempre el origen. Lo que no se conoce se ignora.

```js
// de la Cabina al marco
{ af: 'cabina', tipo: 'hola' }
{ af: 'cabina', tipo: 'estado', alAire, desde, microfono, cancion, quedan }
{ af: 'cabina', tipo: 'visible', si: true }
{ af: 'cabina', tipo: 'voz', hablando: true }
// del marco a la Cabina
{ af: 'guion' | 'mensajes', tipo: 'hola' }
{ af: 'guion', tipo: 'voz', quiero: true }
{ af: 'guion', tipo: 'pantalla', completa: true }
{ af: 'mensajes', tipo: 'sin-leer', cuantos: 3 }
{ af: 'mensajes', tipo: 'ir', parte: 'guion' }
```

Los marcos se crean una vez y después solo se esconden: así no se pierde por dónde iba la lectura. Dentro del marco el fondo es
transparente y la web no pone nada encima (ni barra, ni avisos, ni la animación de entrada).
