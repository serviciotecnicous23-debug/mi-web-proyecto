import { enLaRadio } from "@/lib/incrustado";
import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { BookOpen, Gamepad2, GraduationCap, Home, Menu, Radio, Video } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useAcademiaVisible } from "@/lib/academia-visible";

/**
 * Barra inferior del celular, como en las apps (YouVersion, Hallow, Church Center):
 * los destinos principales a mano del pulgar. "Más" abre el mismo menú lateral de
 * siempre (Navbar escucha el evento "avivando:open-menu"). Solo se ve por debajo de
 * 1024 px; en escritorio está la barra de arriba.
 *
 * Vive en App.tsx, FUERA de las páginas: la transición entre páginas deja un `transform`
 * en el contenedor y, mientras dura, un `position: fixed` de dentro se colocaba al final
 * del contenido (la barra "desaparecía" en cada cambio de página).
 */
// Pantallas de cuenta y la escena para transmisiones: van sin barra.
const SIN_BARRA = ["/login", "/registro", "/forgot-password", "/reset-password", "/verificar-email", "/radio-live-scene"];
type Tab = { href: string; label: string; icon: typeof Home; testId: string; tambien?: string[] };

const VISITOR_TABS: Tab[] = [
  { href: "/", label: "Inicio", icon: Home, testId: "tab-inicio" },
  { href: "/biblioteca", label: "Biblia", icon: BookOpen, testId: "tab-biblia" },
  { href: "/radio", label: "Radio", icon: Radio, testId: "tab-radio" },
  { href: "/juegos", label: "Juegos", icon: Gamepad2, testId: "tab-juegos" },
  { href: "/en-vivo", label: "En vivo", icon: Video, testId: "tab-en-vivo" },
];
// (24-dic) con la academia abierta, quien no tiene cuenta también la tiene a mano; «En vivo» queda en «Más»
const TAB_ACADEMIA_VISITA: Tab = { href: "/academia", label: "Academia", icon: GraduationCap, testId: "tab-academia" };
const VISITOR_TABS_ACADEMIA: Tab[] = [VISITOR_TABS[0], TAB_ACADEMIA_VISITA, ...VISITOR_TABS.slice(1, 4)];

const MEMBER_TABS: Tab[] = [
  { href: "/", label: "Inicio", icon: Home, testId: "tab-inicio" },
  { href: "/biblioteca", label: "Biblia", icon: BookOpen, testId: "tab-biblia" },
  { href: "/capacitaciones", label: "Clases", icon: GraduationCap, testId: "tab-clases" },
  { href: "/radio", label: "Radio", icon: Radio, testId: "tab-radio" },
  { href: "/juegos", label: "Juegos", icon: Gamepad2, testId: "tab-juegos" },
];

// Con la academia visible, «Clases» lleva a la Academia (y las clases en vivo quedan como su segunda pestaña).
const TAB_ACADEMIA: Tab = { href: "/academia", label: "Academia", icon: GraduationCap, testId: "tab-clases", tambien: ["/capacitaciones", "/mis-capacitaciones"] };

function isActive(location: string, href: string) {
  return href === "/" ? location === "/" : location === href || location.startsWith(href + "/");
}

export function MobileTabBar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const conLaAcademia = useAcademiaVisible();
  const tabs = user ? (conLaAcademia ? MEMBER_TABS.map((t) => (t.testId === "tab-clases" ? TAB_ACADEMIA : t)) : MEMBER_TABS) : conLaAcademia ? VISITOR_TABS_ACADEMIA : VISITOR_TABS;
  // dentro de la radio la barra sobra (la radio pone la suya)
  const oculta = enLaRadio() || SIN_BARRA.some((p) => location === p || location.startsWith(p + "/"));

  // html.has-tabbar: la página deja sitio abajo solo cuando la barra se ve.
  useEffect(() => {
    document.documentElement.classList.toggle("has-tabbar", !oculta);
    return () => document.documentElement.classList.remove("has-tabbar");
  }, [oculta]);

  if (oculta) return null;

  return (
    <nav className="tabbar" aria-label="Navegación principal del celular" data-testid="mobile-tabbar">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = isActive(location, tab.href) || !!tab.tambien?.some((h) => isActive(location, h));
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`tabbar__item${active ? " tabbar__item--active" : ""}${tab.href === "/radio" ? " tabbar__item--radio" : ""}`}
            aria-current={active ? "page" : undefined}
            data-testid={tab.testId}
          >
            <span className="tabbar__icon" aria-hidden="true">
              <Icon className="h-5 w-5" />
              {tab.href === "/radio" && <span className="tabbar__live" />}
            </span>
            <span className="tabbar__label">{tab.label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        className="tabbar__item"
        onClick={() => window.dispatchEvent(new CustomEvent("avivando:open-menu"))}
        data-testid="tab-mas"
      >
        <span className="tabbar__icon" aria-hidden="true">
          <Menu className="h-5 w-5" />
        </span>
        <span className="tabbar__label">Más</span>
      </button>
    </nav>
  );
}
