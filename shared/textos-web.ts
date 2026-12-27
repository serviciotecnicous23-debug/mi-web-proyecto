/**
 * Los textos de la web que la Administración puede cambiar (Sitio → Textos). Aquí, lo que dicen mientras no se cambian (con
 * su traducción, como el resto de la web) y lo que las páginas reciben de `GET /api/textos`. Los nombres y los topes, que
 * solo ve el panel, van en shared/textos-panel.ts.
 */
import type { EstadoApp } from "./app-movil";

export type ParTexto = { titulo?: string; texto?: string };

export const TEXTOS_ORIGINALES = {
  home_hero: { texto: "Somos una familia cristiana que sirve en varios países, con radio, Biblia y formación gratis." },
  home_verso: { titulo: "1 Corintios 2:5", texto: "Para que vuestra fe no esté fundada en la sabiduría de los hombres, sino en el poder de Dios" },
  home_cta: { titulo: "Empieza hoy mismo" },
  historia_intro: { texto: "Desde un pequeño grupo de oración en Venezuela hasta una red internacional de obreros apasionados por el avivamiento." },
  en_vivo_info: { texto: "Cultos, reuniones y eventos en tiempo real — y la radio sonando las 24 horas." },
  footer_info: { texto: "Ministerio evangelístico internacional. Desde 2017, Ciudad Bolívar, Venezuela." },
} satisfies Record<string, ParTexto>;
export type ClaveTexto = keyof typeof TEXTOS_ORIGINALES;

/** El anuncio de arriba de la portada. Con `hasta`, se quita solo al terminar ese día (hora de Texas). */
export type Anuncio = { titulo: string; texto: string; /** La página que abre su botón; vacía, sin botón. */ ruta: string; hasta: string | null };
/** Lo que reciben las páginas: solo lo que se cambió, y en qué va la aplicación del teléfono. */
export type TextosPublicos = { textos: Partial<Record<ClaveTexto, ParTexto>>; anuncio: Anuncio | null; app: EstadoApp };
