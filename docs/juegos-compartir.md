# Al compartir un juego

Cuando alguien manda el enlace de un juego por WhatsApp o Facebook, la vista previa dice cuál es y enseña su tarjeta
(31-dic-2026). La arma `server/seo-juegos.ts` con la lista de `/juegos` (`client/src/games/catalogo.ts`). Una invitación a
una partida (`/juegos/mesa/sala/CODIGO`) tiene la suya.

- Las tarjetas están en `client/public/arte-juegos/v1/compartir/<id>.jpg`: 1000 × 525, en JPG (WhatsApp no siempre muestra
  WebP) y de menos de 200 KB. Llevan el arte del juego, su carpeta, su nombre y su texto, con las letras de la web.
- **Un juego nuevo** necesita la suya, o `server/seo-juegos.test.ts` no pasa. Se dibujan en el navegador, con la página de
  juegos abierta, a partir del arte de su portada.
- Van en español: quien arma la vista previa no sabe qué lengua lee la persona que la recibe.
