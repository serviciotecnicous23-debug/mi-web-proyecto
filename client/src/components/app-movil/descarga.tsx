// «Descarga nuestra aplicación» (26-dic-2026, pedido de Luis): el botón del pie de página, de las portadas y de «Más». Lleva al
// enlace que le sirve a cada teléfono: con la aplicación publicada y en un Android, directo a Google Play; si no, a /aplicacion,
// que dice cómo tenerla. No sale dentro de la propia aplicación ni si la Administración la quitó. El dibujo es el emblema de la
// aplicación, el mismo que queda en el teléfono: el de Google Play solo se puede usar en su insignia oficial.
import type { ReactNode } from "react";
import { ChevronRight, Download } from "lucide-react";
import { Link } from "wouter";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { useTextosWeb } from "@/hooks/use-textos-web";
import { useIdioma } from "@/idioma/contexto";
import { enLaApp } from "@/lib/en-la-app";
import { aparatoDe, destinoDeDescarga, type Aparato } from "@shared/app-movil";
import "./descarga.css";

export const EMBLEMA = "/icons/icon-192.png?v=6";
/** Las pantallas de la aplicación, en la lengua de la página si las hay. */
export const pantallasEn = (idioma: string): "es" | "en" | "pt" => (idioma === "en" || idioma === "pt" ? idioma : "es");
/** El teléfono (o la computadora) en que se está viendo la web. */
export const esteAparato = (): Aparato => aparatoDe(navigator.userAgent, navigator.maxTouchPoints);

/** Adónde lleva el botón aquí; null si no hay que ofrecerla. Quien la puso en su Android desde el navegador todavía puede bajar la de la tienda. */
export function useDescarga(): { href: string; enLaTienda: boolean } | null {
  const estado = useTextosWeb()?.app;
  const { isInstalled } = usePwaInstall();
  const aparato = esteAparato();
  if (!estado || estado === "apagada" || enLaApp() || (isInstalled && aparato !== "android")) return null;
  const href = destinoDeDescarga(estado, aparato);
  return { href, enLaTienda: href.startsWith("https:") };
}

function Enlace({ href, children, ...resto }: { href: string; className: string; children: ReactNode; "data-testid": string }) {
  return href.startsWith("https:") ? <a href={href} {...resto}>{children}</a> : <Link href={href} {...resto}>{children}</Link>;
}

/** El botón grande, con el emblema. */
export function BotonApp({ className = "" }: { className?: string }) {
  const d = useDescarga();
  if (!d) return null;
  return (
    <Enlace href={d.href} className={`ap-boton ${className}`} data-testid="boton-app">
      <img src={EMBLEMA} width={44} height={44} alt="" loading="lazy" />
      <span><b>Descarga nuestra aplicación</b><small>{d.enLaTienda ? "Gratis en Google Play" : "Gratis, para Android y iPhone"}</small></span>
      <Download aria-hidden="true" />
    </Enlace>
  );
}

/** El renglón del inicio de los miembros (`suelta`: con su tarjeta) y de «Más». */
export function FilaApp({ suelta = false }: { suelta?: boolean }) {
  const d = useDescarga();
  if (!d) return null;
  return (
    <Enlace href={d.href} className={suelta ? "hy-tarjeta hy-fila" : "hy-fila"} data-testid="fila-app">
      <img src={EMBLEMA} width={42} height={42} alt="" className="ap-emblema" loading="lazy" />
      <span><b>Descarga nuestra aplicación</b><small>La academia, la Biblia, la oración y la radio, en tu teléfono.</small></span>
      <ChevronRight aria-hidden="true" />
    </Enlace>
  );
}

/** La franja de la portada de quien visita: dos pantallas de la aplicación y el botón. */
export function FranjaApp() {
  const d = useDescarga();
  const lengua = pantallasEn(useIdioma().idioma);
  if (!d) return null;
  return (
    <section className="ap-franja" aria-labelledby="ap-franja" data-testid="franja-app">
      <div>
        <h2 id="ap-franja">Llévala en tu teléfono</h2>
        <p>La academia, la Biblia, la oración y la radio en una sola aplicación. Es gratis y sin anuncios.</p>
        <BotonApp />
      </div>
      <div className="ap-franja-telefonos" aria-hidden="true">
        <span className="ap-telefono"><img src={`/app/${lengua}/${lengua === "es" ? "radio" : "leccion"}.webp`} width={460} height={800} alt="" loading="lazy" /></span>
        <span className="ap-telefono"><img src={`/app/${lengua}/salon.webp`} width={460} height={800} alt="" loading="lazy" /></span>
      </div>
    </section>
  );
}
