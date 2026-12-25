/** Los textos de la web que la Administración puede cambiar (Sitio → Textos): dónde sale cada uno. */
export type TextoWeb = { key: string; nombre: string; donde: string; /** La página donde se ve. */ ruta: string };

export const TEXTOS_WEB: TextoWeb[] = [
  { key: "anuncio_general", nombre: "Anuncio general", donde: "Un aviso arriba en la portada. Vacío, no sale.", ruta: "/" },
  { key: "home_hero", nombre: "Portada: el texto principal", donde: "El título y el versículo con que abre la portada.", ruta: "/" },
  { key: "home_cta", nombre: "Portada: la invitación del final", donde: "La última parte de la portada.", ruta: "/" },
  { key: "historia_intro", nombre: "Historia: la introducción", donde: "El comienzo de la página de la historia del ministerio.", ruta: "/historia" },
  { key: "en_vivo_info", nombre: "En vivo: la información", donde: "Lo que se lee en la página de las transmisiones.", ruta: "/en-vivo" },
  { key: "footer_info", nombre: "El pie de todas las páginas", donde: "La información de abajo, en toda la web.", ruta: "/" },
];
export const nombreDelTexto = (key: string) => TEXTOS_WEB.find((t) => t.key === key)?.nombre ?? key;
