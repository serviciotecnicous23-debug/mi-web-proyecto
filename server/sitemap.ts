/**
 * /sitemap.xml: la lista de páginas públicas que se les da a Google y a Bing (21-nov-2026). Antes eran 17 páginas
 * fijas, todas con la fecha del día como «última modificación» (Google deja de creerle a esa fecha si siempre es hoy).
 * Ahora:
 * - van las páginas públicas de siempre y la portada de la academia (no las que piden cuenta, como /capacitaciones,
 *   que manda al visitante a entrar);
 * - con la academia abierta (se ve sin cuenta), también su catálogo, sus recursos, el reglamento, la declaración de
 *   fe, cada nivel, cada especialidad y cada materia que ya se puede estudiar;
 * - sin «lastmod»: mejor no decir una fecha que no se sabe.
 * Lo que robots.txt cierra (/admin, /api, /perfil…) nunca entra: lo comprueba server/sitemap.test.ts.
 */
import { ESPECIALIDADES, NIVELES, todasLasMaterias } from "@shared/academia";

type Pagina = { loc: string; prioridad: string; frecuencia: "daily" | "weekly" | "monthly" | "yearly" };

const FIJAS: Pagina[] = [
  { loc: "/", prioridad: "1.0", frecuencia: "weekly" },
  { loc: "/bienvenida", prioridad: "0.8", frecuencia: "monthly" },
  { loc: "/historia", prioridad: "0.8", frecuencia: "monthly" },
  { loc: "/equipo", prioridad: "0.7", frecuencia: "monthly" },
  { loc: "/en-vivo", prioridad: "0.9", frecuencia: "daily" },
  { loc: "/radio", prioridad: "0.9", frecuencia: "daily" },
  { loc: "/eventos", prioridad: "0.9", frecuencia: "weekly" },
  { loc: "/academia", prioridad: "0.9", frecuencia: "weekly" },
  { loc: "/contacto", prioridad: "0.7", frecuencia: "yearly" },
  { loc: "/aplicacion", prioridad: "0.8", frecuencia: "monthly" },
  { loc: "/comunidad", prioridad: "0.7", frecuencia: "daily" },
  { loc: "/biblioteca", prioridad: "0.7", frecuencia: "weekly" },
  { loc: "/oracion", prioridad: "0.8", frecuencia: "weekly" },
  { loc: "/regiones", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/iglesias", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/buscar-iglesia", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/alianza", prioridad: "0.5", frecuencia: "yearly" },
  { loc: "/calendario", prioridad: "0.6", frecuencia: "weekly" },
  { loc: "/sermones", prioridad: "0.6", frecuencia: "weekly" },
  { loc: "/juegos", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mesa", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente", prioridad: "0.7", frecuencia: "weekly" },
  { loc: "/juegos/mente/sopa", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/crucigrama", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/lamparas", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/rollo", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/pared", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/frutos", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/panes", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/piedras", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/redes", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/cordon", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/asientos", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/mosaico", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/mente/rompecabezas", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/biblia", prioridad: "0.7", frecuencia: "weekly" },
  { loc: "/juegos/biblia/soy", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/biblia/donde", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/biblia/trigo", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/biblia/libros", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/biblia/familias", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/preguntas/tribus", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/preguntas/esgrima", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/aventura", prioridad: "0.7", frecuencia: "weekly" },
  { loc: "/juegos/aventura/oveja", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/aventura/graneros", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/aventura/viajes", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/quien-es-sabio", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/accion/jerico", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/accion/honda", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/accion/escol", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/accion/marrojo", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/accion/salterio", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/accion/canaan", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/accion/fuego", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/juegos/accion/carros", prioridad: "0.6", frecuencia: "monthly" },
  { loc: "/privacidad", prioridad: "0.3", frecuencia: "yearly" },
  { loc: "/terminos", prioridad: "0.3", frecuencia: "yearly" },
  { loc: "/eliminar-cuenta", prioridad: "0.3", frecuencia: "yearly" },
  { loc: "/login", prioridad: "0.3", frecuencia: "yearly" },
  { loc: "/registro", prioridad: "0.5", frecuencia: "yearly" },
];

/** Las páginas del mapa del sitio, en orden y sin repetir. */
export function paginasDelSitemap(academiaAbierta: boolean): Pagina[] {
  const paginas = [...FIJAS];
  if (academiaAbierta) {
    paginas.push(
      { loc: "/academia/catalogo", prioridad: "0.8", frecuencia: "weekly" },
      { loc: "/academia/recursos", prioridad: "0.6", frecuencia: "monthly" },
      { loc: "/academia/reglamento", prioridad: "0.4", frecuencia: "yearly" },
      { loc: "/academia/declaracion-de-fe", prioridad: "0.5", frecuencia: "yearly" },
      { loc: "/academia/verificar", prioridad: "0.4", frecuencia: "yearly" },
    );
    for (const n of NIVELES) paginas.push({ loc: `/academia/nivel/${n.n}`, prioridad: "0.7", frecuencia: "monthly" });
    for (const e of ESPECIALIDADES) paginas.push({ loc: `/academia/especialidad/${e.id}`, prioridad: "0.6", frecuencia: "monthly" });
    for (const m of todasLasMaterias()) {
      if (m.disponible) paginas.push({ loc: `/academia/materia/${m.id}`, prioridad: "0.6", frecuencia: "monthly" });
    }
  }
  const vistas = new Set<string>();
  return paginas.filter((p) => (vistas.has(p.loc) ? false : (vistas.add(p.loc), true)));
}

const escapar = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** El XML del mapa del sitio, con las direcciones completas (`siteUrl` sin barra final). */
export function armarSitemap(siteUrl: string, academiaAbierta: boolean): string {
  const base = siteUrl.replace(/\/+$/, "");
  const urls = paginasDelSitemap(academiaAbierta)
    .map(
      (p) => `  <url>
    <loc>${escapar(`${base}${p.loc}`)}</loc>
    <changefreq>${p.frecuencia}</changefreq>
    <priority>${p.prioridad}</priority>
  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}
