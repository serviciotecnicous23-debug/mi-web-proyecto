import { useEffect, type MouseEvent } from "react";
import { BookOpen, Gamepad2, GraduationCap, Home, LayoutGrid, Radio, Video, type LucideIcon } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useMensajesSinLeer } from "@/hooks/use-portada";
import { useAvisosAlVolver } from "@/hooks/use-push-notifications";
import { useRadioEnVivo } from "@/hooks/use-radio-en-vivo";
import { useAcademiaVisible } from "@/lib/academia-visible";
import { enLaRadio } from "@/lib/incrustado";

/**
 * La barra de abajo del teléfono: los destinos principales a mano del pulgar y «Más» (pages/mas.tsx) con todo lo demás. Solo
 * se ve por debajo de 1024 px; en la computadora está la barra de arriba.
 *   - La parte donde se está queda encendida; en una página que no está en la barra, se enciende «Más».
 *   - Tocar la que ya está encendida sube al comienzo; desde más adentro, vuelve a la portada de esa parte.
 *
 * Vive en App.tsx, FUERA de las páginas: la transición entre páginas deja un `transform` en el contenedor y, mientras dura, un
 * `position: fixed` de dentro se colocaba al final del contenido (la barra «desaparecía» en cada cambio de página).
 */
// Pantallas de cuenta, la escena para transmisiones y la Cabina: van sin barra.
const SIN_BARRA = ["/login", "/registro", "/forgot-password", "/reset-password", "/verificar-email", "/radio-live-scene", "/cabina", "/invitado"];
type Tab = { href: string; label: string; icon: LucideIcon; testId: string; tambien?: string[] };

const INICIO: Tab = { href: "/", label: "Inicio", icon: Home, testId: "tab-inicio" };
const BIBLIA: Tab = { href: "/biblioteca", label: "Biblia", icon: BookOpen, testId: "tab-biblia" };
const RADIO: Tab = { href: "/radio", label: "Radio", icon: Radio, testId: "tab-radio" };
const JUEGOS: Tab = { href: "/juegos", label: "Juegos", icon: Gamepad2, testId: "tab-juegos" };
const EN_VIVO: Tab = { href: "/en-vivo", label: "En vivo", icon: Video, testId: "tab-en-vivo" };
const CLASES: Tab = { href: "/capacitaciones", label: "Clases", icon: GraduationCap, testId: "tab-clases" };
// Con la academia visible, «Clases» lleva a la Academia (y las clases en vivo quedan como su segunda pestaña).
const ACADEMIA: Tab = { href: "/academia", label: "Academia", icon: GraduationCap, testId: "tab-academia", tambien: ["/capacitaciones", "/mis-capacitaciones"] };

/** (24-dic) quien no tiene cuenta también tiene la academia a mano, de segunda; «En vivo» queda en «Más». */
const partesDe = (conCuenta: boolean, conLaAcademia: boolean): Tab[] =>
  conCuenta ? [INICIO, BIBLIA, conLaAcademia ? ACADEMIA : CLASES, RADIO, JUEGOS] : conLaAcademia ? [INICIO, ACADEMIA, BIBLIA, RADIO, JUEGOS] : [INICIO, BIBLIA, RADIO, JUEGOS, EN_VIVO];

const estaEn = (location: string, href: string) => (href === "/" ? location === "/" : location === href || location.startsWith(href + "/"));

export function MobileTabBar() {
  const [location] = useLocation();
  const { user } = useAuth();
  // (27-dic-2026) la barra está en todas las páginas y ya sabe si hay sesión: si esta misma cuenta salió de este aparato
  // con los avisos puestos, aquí se le vuelven a poner, una sola vez (hooks/use-push-notifications.ts)
  useAvisosAlVolver(user?.id);
  const tabs = partesDe(!!user, useAcademiaVisible());
  const sinLeer = useMensajesSinLeer(!!user?.isActive);
  // dentro de la radio la barra sobra (la radio pone la suya)
  const oculta = enLaRadio() || SIN_BARRA.some((p) => estaEn(location, p));
  const vivo = useRadioEnVivo(!oculta);
  // la radio es oscura siempre, y la barra la acompaña
  const oscura = estaEn(location, "/radio");

  // html.has-tabbar: la página deja sitio abajo solo cuando la barra se ve. html.tabbar-oscura: la app pinta igual el borde del
  // teléfono (lib/app-puente.tsx).
  useEffect(() => {
    const { classList } = document.documentElement;
    classList.toggle("has-tabbar", !oculta);
    classList.toggle("tabbar-oscura", !oculta && oscura);
    return () => classList.remove("has-tabbar", "tabbar-oscura");
  }, [oculta, oscura]);

  if (oculta) return null;

  const tocar = (href: string) => (e: MouseEvent) => {
    if (location !== href || window.location.search) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const encendida = tabs.find((t) => estaEn(location, t.href) || t.tambien?.some((h) => estaEn(location, h)))?.href ?? "/mas";

  return (
    <nav className="tabbar" aria-label="Navegación principal del celular" data-testid="mobile-tabbar">
      {[...tabs, { href: "/mas", label: "Más", icon: LayoutGrid, testId: "tab-mas" }].map(({ href, label, icon: Icono, testId }) => (
        <Link key={href} href={href} onClick={tocar(href)} className="tabbar__item" aria-current={encendida === href ? "page" : undefined} data-testid={testId}>
          <span className="tabbar__icon" aria-hidden="true">
            <Icono />
            {href === "/radio" && (vivo ? <span className="tabbar__vivo sello-vivo">EN VIVO</span> : <span className="tabbar__live" />)}
            {href === "/mas" && sinLeer > 0 && <span className="tabbar__punto" />}
          </span>
          <span className="tabbar__label">{label}</span>
          {href === "/radio" && vivo && <span className="sr-only">En vivo ahora</span>}
          {href === "/mas" && sinLeer > 0 && <span className="sr-only">Tienes mensajes sin leer</span>}
        </Link>
      ))}
    </nav>
  );
}
