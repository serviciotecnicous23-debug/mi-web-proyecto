// «Descarga nuestra aplicación» (26-dic-2026, pedido de Luis): el botón del pie de página, de las portadas y de «Más». Lleva al
// enlace que le sirve a cada teléfono: con la aplicación publicada y en un Android, directo a Google Play; si no, a /aplicacion,
// que dice cómo tenerla. No sale dentro de la propia aplicación ni si la Administración la quitó. El dibujo es el emblema de la
// aplicación, el mismo que queda en el teléfono: el de Google Play solo se puede usar en su insignia oficial.
import type { ReactNode } from "react";
import { ChevronRight, Download } from "lucide-react";
import { Link, useLocation } from "wouter";
import { usePwaInstall } from "@/hooks/use-pwa-install";
import { useTextosWeb } from "@/hooks/use-textos-web";
import { useIdioma } from "@/idioma/contexto";
import { enLaApp } from "@/lib/en-la-app";
import { RUTA_APP, aparatoDe, destinoDeDescarga, type Aparato } from "@shared/app-movil";
import "./descarga.css";

export const EMBLEMA = "/icons/icon-192.png?v=6";
/** Las pantallas de la aplicación (client/public/app), en la lengua de la página si las hay. */
export const pantallasEn = (idioma: string): "es" | "en" | "pt" => (idioma === "en" || idioma === "pt" ? idioma : "es");
/** El teléfono (o la computadora) en que se está viendo la web. */
export const esteAparato = (): Aparato => aparatoDe(navigator.userAgent, navigator.maxTouchPoints);

/** ¿Ya la tiene aquí? Quien la puso en su Android desde el navegador todavía puede bajar la de la tienda. */
export function useYaLaTiene(): boolean {
  const { isInstalled } = usePwaInstall();
  return enLaApp() || (isInstalled && esteAparato() !== "android");
}

const DETALLE: Record<Aparato, string> = { android: "Pruébala antes que nadie", iphone: "Ponla en tu pantalla de inicio", computadora: "Gratis, para Android y iPhone" };

/** Adónde lleva el botón aquí y qué dice debajo; null si no hay que ofrecerla. */
export function useDescarga(): { href: string; detalle: string } | null {
  const estado = useTextosWeb()?.app;
  const yaLaTiene = useYaLaTiene();
  const [ruta] = useLocation();
  if (!estado || estado === "apagada" || yaLaTiene || ruta === RUTA_APP) return null;
  const aparato = esteAparato();
  const href = destinoDeDescarga(estado, aparato);
  return { href, detalle: href === RUTA_APP ? DETALLE[aparato] : "Gratis en Google Play" };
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
      <span><b>Descarga nuestra aplicación</b><small>{d.detalle}</small></span>
      <Download aria-hidden="true" />
    </Enlace>
  );
}

/** El renglón del inicio de los miembros. */
export function FilaApp() {
  const d = useDescarga();
  if (!d) return null;
  return (
    <Enlace href={d.href} className="hy-tarjeta hy-fila" data-testid="fila-app">
      <img src={EMBLEMA} width={42} height={42} alt="" className="ap-emblema" loading="lazy" />
      <span><b>Descarga nuestra aplicación</b><small>{d.detalle}</small></span>
      <ChevronRight aria-hidden="true" />
    </Enlace>
  );
}

/** El de «Más»: si la Administración quitó la aplicación, queda poner la página en la pantalla. */
export function FilaAppEnMas() {
  const d = useDescarga();
  if (useYaLaTiene()) return null;
  return (
    <Enlace href={d?.href ?? RUTA_APP} className="hy-fila" data-testid="fila-app">
      <img src={EMBLEMA} width={42} height={42} alt="" className="ap-emblema" loading="lazy" />
      <span><b>{d ? "Descarga nuestra aplicación" : "Pon la página en tu pantalla"}</b><small>{d?.detalle ?? "Se abre como una aplicación, sin el navegador."}</small></span>
      <ChevronRight aria-hidden="true" />
    </Enlace>
  );
}

/** Dos pantallas de la aplicación, para adornar. */
export function DosTelefonos({ className }: { className: string }) {
  const lengua = pantallasEn(useIdioma().idioma);
  return (
    <div className={className} aria-hidden="true">
      {[lengua === "es" ? "radio" : "leccion", "salon"].map((foto) => (
        <span key={foto} className="ap-telefono"><img src={`/app/${lengua}/${foto}.webp`} width={460} height={800} alt="" loading="lazy" /></span>
      ))}
    </div>
  );
}

/** La franja de la portada de quien visita. */
export function FranjaApp() {
  if (!useDescarga()) return null;
  return (
    <section className="ap-franja" aria-labelledby="ap-franja" data-testid="franja-app">
      <div>
        <h2 id="ap-franja">Llévala en tu teléfono</h2>
        <p>La academia, la Biblia, la oración y la radio en una sola aplicación. Es gratis y sin anuncios.</p>
        <BotonApp />
      </div>
      <DosTelefonos className="ap-franja-telefonos" />
    </section>
  );
}
