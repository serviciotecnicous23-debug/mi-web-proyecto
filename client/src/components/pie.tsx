// El pie de todas las páginas: quiénes somos en una línea, la aplicación, dónde estamos y los enlaces de siempre. (28-dic-2026)
import { Globe, MapPin } from "lucide-react";
import { Link } from "wouter";
import { BotonApp } from "@/components/app-movil/descarga";
import { FlameLogoSVG } from "@/components/FlameLogoSVG";
import { useTexto } from "@/hooks/use-textos-web";
import "./pie.css";

const ENLACES = [
  { href: "/bienvenida", label: "Conócenos", id: "bienvenida" },
  { href: "/sermones", label: "Sermones", id: "sermones" },
  { href: "/contacto", label: "Contacto", id: "contacto" },
  { href: "/privacidad", label: "Privacidad", id: "privacidad" },
  { href: "/terminos", label: "Términos", id: "terminos" },
  { href: "/eliminar-cuenta", label: "Eliminar mi cuenta", id: "eliminar" },
];

export function Footer() {
  const ministerio = useTexto("footer_info").texto;
  return (
    <footer className="pie">
      <div className="pie-marco">
        <div className="pie-quien">
          <p className="pie-marca" translate="no">
            <span className="flame-logo-wrap"><FlameLogoSVG className="w-8 h-8" /></span>
            <span><b>Avivando</b><small>El Fuego</small></span>
          </p>
          <p>{ministerio}</p>
          <BotonApp className="mt-4" />
        </div>
        <ul className="pie-donde">
          <li>
            <i aria-hidden="true"><MapPin /></i>
            <div><b>Sede principal</b><p>Austin, Texas, USA</p><p>Iglesia Casa del Alfarero</p><p>Cobertura: Pastores Carlo y Trinibeth Chevez</p></div>
          </li>
          <li>
            <i aria-hidden="true"><Globe /></i>
            <div><b>Presencia internacional</b><p>Venezuela · Perú · USA</p></div>
          </li>
        </ul>
        <nav aria-label="Enlaces del pie de página" className="pie-enlaces">
          {ENLACES.map((e) => <Link key={e.id} href={e.href} data-testid={`footer-link-${e.id}`}>{e.label}</Link>)}
        </nav>
        <div className="pie-fin">
          <blockquote><span>«No apaguéis al Espíritu»</span> <cite>1 Tesalonicenses 5:19</cite></blockquote>
          <p><span translate="no">Avivando el Fuego</span> — <span>Ministerio Evangelístico Internacional</span></p>
        </div>
      </div>
    </footer>
  );
}
