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

## Los reportes (`/cabina/reportes`)

Todo lo que pasa en la radio, para quien la administra: **Programas** (cada uno con su reporte y su libro de Excel),
**Oyentes**, **La radio** (todo el día; solo dentro de la Cabina) y **Lo que se ha hecho**.

| Parte | Archivos |
|---|---|
| Lo que manda la Cabina, las cuentas, la línea del programa y las frases | `shared/cabina-reportes.ts` |
| Lo que sale del historial de la emisora y las transmisiones de antes | `shared/cabina-reportes-radio.ts` |
| Tablas `radio_programas` y `radio_hechos`, y sus rutas | `server/cabina-reportes.ts` |
| Quién oye: el aviso de la página de la radio y el pase de la cuenta (tabla `radio_escuchas`) | `shared/radio-escucha.ts`, `server/radio-escucha.ts` |
| El país y los ratos de cada persona | `shared/cabina-escuchas.ts` |
| El correo de la Cabina (lo lleva el marco de mensajes) | `client/src/components/cabina/correo.ts` |
| La página | `client/src/pages/cabina-reportes.tsx`, `client/src/components/cabina/reportes/` |

- **Un programa** lo guarda la Cabina al empezar, cada minuto y al terminar (`PUT /api/radio/cabina/programas/:clave`). Si se
  queda sin noticias 10 minutos, se da por acabado en su último dato.
- **Los mensajes** se borran a los 30 días: del programa queda quién escribió y de qué, nunca el texto.
- **Quién oye.** La página de la radio avisa al darle a oír, cada minuto y al parar (`POST /api/radio/escucha`, sin cuenta ni
  cookies). Nunca se guarda la IP; de la clave del aparato, solo su huella. Se borra a los 120 días.

```js
// el correo: la Cabina → marco de mensajes, y su respuesta
{ af: 'cabina', tipo: 'guarda', id, que: 'programa' | 'hechos' | 'invitacion', datos }
{ af: 'mensajes', tipo: 'guardado', id, ok: true, datos }          // o ok: false, motivo: 'sesion' | 'red' | 'no'
// el marco de los reportes → la Cabina, y su respuesta
{ af: 'reportes', tipo: 'hola' }
{ af: 'reportes', tipo: 'pide', id, que: 'historial' | 'transmisiones' | 'oir', datos }
{ af: 'cabina', tipo: 'trae', id, ok: true, datos }                // o ok: false, motivo: 'cerrada' | 'red' | 'no'
// la web → el marco de la radio, a quien entró con su cuenta
{ af: 'web', tipo: 'pase', pase }
```

## El programa entre varios (`/invitado/:codigo`)

Quien transmite toca «Invitar a alguien» en la Cabina y manda un enlace. El invitado lo abre en su teléfono o su computadora, escribe
su nombre y espera a que lo dejen entrar. No necesita cuenta. Caben cuatro. Sirve en vivo, para grabar y para conversar sin que nadie oiga.

| Parte | Archivos |
|---|---|
| El enlace, quién espera, quién está dentro y el recado entre la Cabina y cada invitado (`wss://…/api/radio/juntos`) | `shared/invitado.ts`, `server/invitado.ts` |
| La página del invitado | `client/src/pages/invitado.tsx`, `client/src/components/invitado/` |
| La mesa de sonido, los invitados y el relevo del sonido, en la Cabina | `fuente/juntos.js`, `invitados.js` y `relevo.js` del repositorio de la página de la radio |

**Cómo viaja el sonido.** La Cabina llama a cada invitado y el sonido va directo entre los dos aparatos (WebRTC, sin servidor en medio).
Cada uno recibe la mezcla de todo menos su propia voz, así nadie se oye con retraso. Si las dos redes no dejan el camino directo, el sonido
pasa por el mismo canal de la web en pedazos de 40 ms (Opus; si el navegador no sabe, ADPCM) y llega un poco después. La imagen solo va por
el camino directo y nunca sale en la radio.

**El canal.** Texto JSON, un latido (`"."`) a los 9 s de silencio y, en el relevo, binario `[1, banderas, n, cuenta, datos…]`.

```js
// la Cabina → la web                                    la web → la Cabina
{ t: 'hola', soy: 'cabina', codigo, llave, equipo,        { t: 'hola', pagina }
  toma, dentro: [ids] }                                   { t: 'gente', gente: [{ id, n, nombre, aparato, r, dentro, desde }] }
{ t: 'r', a: id, r }                                      { t: 'r', de: id, r }      // el recado, tal cual
{ t: 'deja', id }   { t: 'saca', id }                     { t: 'salio', id }   { t: 'pagina', si }
{ t: 'ocupada', si }                                      { t: 'no', porque }        // no-existe | llena | fuera | otra | llave | hay-otra
// el invitado → la web                                  la web → el invitado
{ t: 'hola', soy: 'invitado', codigo, clave, nombre,      { t: 'hola', id, cabina, dentro, pagina, quien }
  aparato, r }                                            { t: 'cabina', si }   { t: 'dentro', si }   { t: 'pagina', si }
{ t: 'r', r }   { t: 'adios' }                            { t: 'r', r }   { t: 'no', porque }
```

Dentro del recado (`r`): la Cabina manda `oferta`, `camino`, `estado` (en qué va el programa y quiénes están), `hablan`, `recado` y `mano`; el
invitado, `respuesta`, `camino`, `otra`, `soy`, `mic`, `camara`, `mano` y `pantalla`. Siempre llama la Cabina; un `n` mayor es otra llamada.

- **Al publicar la web** el canal se cierra con 1012 y los dos vuelven solos al servidor nuevo. La llamada directa no se corta: nunca se cuelga
  porque el canal se caiga.
- **El enlace** se cambia cuando se quiera (`POST /api/radio/cabina/invitacion` con `cambiar`) y el de antes deja de servir. Con `quien` lleva el nombre de «Quién habla» («Pastor Luis te invita…»); sin él, el de la cuenta.
- La página del invitado sí se traduce: se puede invitar a alguien que hable otra lengua.
