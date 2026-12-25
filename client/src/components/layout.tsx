import { Link, useLocation } from "wouter";
import { useCorreoActivo } from "@/lib/correo";
import { InstallAppButton } from "@/components/InstallAppButton";
import { enLaRadio, radioDeOtroSitio, RADIO_OFICIAL_CON_JUEGOS } from "@/lib/incrustado";
import { loginUrl } from "@/lib/login-redirect";
import { useAuth } from "@/hooks/use-auth";
import { useTexto } from "@/hooks/use-textos-web";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "motion/react";
import {
  LogOut,
  User,
  Users,
  Shield,
  Menu,
  X,
  MailWarning,
  Loader2,
  MessageSquare,
  GraduationCap,
  BookOpen,
  Library,
  Bell,
  Heart,
  Globe,
  Mail,
  Award,
  BarChart3,
  DollarSign,
  ChevronDown,
  ChevronRight,
  Home,
  Calendar,
  Video,
  Church,
  MapPin,
  FileText,
  Radio,
  Sparkles,
  Gamepad2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState, useEffect, useRef, useCallback } from "react";
import gsap from "gsap";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ROLES } from "@shared/roles";
import { useAcademiaVisible } from "@/lib/academia-visible";
import { isAdminRole, isTeacherOrAdminRole } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeProvider";
import { SelectorIdioma } from "@/components/SelectorIdioma";
import { GlobalSearch } from "@/components/GlobalSearch";
import { BackToTop } from "@/components/ScrollToTop";
import { useMemoriaDeScroll } from "@/lib/navegacion";
import { LogoIcon } from "@/components/LogoIcon";
import { FlameLogoSVG } from "@/components/FlameLogoSVG";

// Escritorio — VISITANTES. "Conócenos" lleva a la bienvenida. La radio no va aquí: tiene su
// botón propio en la barra (antes salía dos veces). Regiones, Iglesias, Historia y Equipo van
// en "Ministerio": con 8 enlaces sueltos la barra medía ~1.410 px y entre 1.024 y 1.400 px de
// ancho la página se movía de lado. Los enlaces se ven desde 1.280 px; entre 1.024 y 1.279 px
// el visitante usa el botón de menú (por debajo de 1.024 px está la barra inferior).
type PublicDesktopNavItem = { href: string; label: string } | DesktopNavGroupData;

const publicDesktopNavItems: PublicDesktopNavItem[] = [
  { href: "/", label: "Inicio" },
  { href: "/bienvenida", label: "Conócenos" },
  { href: "/biblioteca", label: "Biblia" },
  { href: "/eventos", label: "Eventos" },
  {
    title: "Ministerio",
    links: [
      { href: "/regiones", label: "Regiones", icon: Globe },
      { href: "/iglesias", label: "Iglesias", icon: Church },
      { href: "/historia", label: "Historia", icon: BookOpen },
      { href: "/equipo", label: "Equipo", icon: Users },
    ],
  },
  { href: "/comunidad", label: "Comunidad" },
  { href: "/en-vivo", label: "En Vivo" },
];

/**
 * (24-dic) Con la academia abierta va la segunda, y «Conócenos» pasa a «Ministerio»: con los dos sueltos la barra medía
 * más que la pantalla en 1.280 px, y «Registrarme» quedaba cortado.
 */
const publicDesktopNavItemsAcademia: PublicDesktopNavItem[] = publicDesktopNavItems.flatMap((item): PublicDesktopNavItem[] => {
  if ("links" in item) return [{ ...item, links: [{ href: "/bienvenida", label: "Conócenos", icon: Sparkles }, ...item.links] }];
  if (item.href === "/bienvenida") return [];
  return item.href === "/" ? [item, { href: "/academia", label: "Academia" }] : [item];
});

// Desktop nav bar — MEMBERS (logged in)
// Escritorio — MIEMBROS: los mismos grupos que el menú del celular, como menús
// desplegables. Antes eran 10 enlaces sueltos y la barra medía ~1.600 px: entre 1024 y
// 1.536 px de ancho se salía por la derecha y la página se movía de lado. La radio no
// va aquí porque tiene su botón propio en la barra.
type DesktopNavGroupData = {
  title: string;
  links: { href: string; label: string; icon: typeof Home }[];
};

/**
 * La Academia primero en «Formación», y las clases de la Escuela como «Clases en vivo» (docs/academia.md, «La Academia
 * primero»). Mientras está en vista previa, solo para la administración y los profesores; cuando Luis la abra, para todos.
 */
function conAcademia<G extends { title: string; links: { href: string; label: string; icon: typeof Home }[] }>(grupos: G[], visible: boolean): G[] {
  if (!visible) return grupos;
  return grupos.map((g) =>
    g.title.startsWith("Forma")
      ? {
          ...g,
          links: [
            { href: "/academia", label: "Academia", icon: GraduationCap },
            ...g.links.map((l) => (l.href === "/capacitaciones" ? { ...l, label: "Clases en vivo", icon: Video } : l)),
          ],
        }
      : g,
  );
}

const memberDesktopNavGroups: DesktopNavGroupData[] = [
  {
    title: "Formación",
    links: [
      { href: "/capacitaciones", label: "Capacitaciones", icon: GraduationCap },
      { href: "/biblioteca", label: "Biblioteca", icon: Library },
      { href: "/sermones", label: "Sermones", icon: FileText },
      { href: "/en-vivo", label: "En vivo", icon: Video },
    ],
  },
  {
    title: "Comunidad",
    links: [
      { href: "/comunidad", label: "Comunidad", icon: MessageSquare },
      { href: "/oracion", label: "Oración", icon: Heart },
      { href: "/eventos", label: "Eventos", icon: Calendar },
      { href: "/grupos", label: "Grupos", icon: Users },
      { href: "/calendario", label: "Calendario", icon: Calendar },
      { href: "/perfil?tab=amigos", label: "Amigos", icon: Users },
      { href: "/mensajes", label: "Mensajes", icon: Mail },
      { href: "/juegos", label: "Juegos", icon: Gamepad2 },
    ],
  },
  {
    title: "Ministerio",
    links: [
      { href: "/regiones", label: "Regiones", icon: Globe },
      { href: "/iglesias", label: "Iglesias", icon: Church },
      { href: "/historia", label: "Historia", icon: BookOpen },
      { href: "/equipo", label: "Equipo", icon: Users },
    ],
  },
];

const navSlug = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");

function pathMatches(location: string, href: string) {
  const path = href.split("?")[0];
  return location === path || (path !== "/" && location.startsWith(path + "/"));
}

function DesktopNavGroup({ group, location }: { group: DesktopNavGroupData; location: string }) {
  const active = group.links.some((l) => pathMatches(location, l.href));
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={`nav-link inline-flex items-center gap-1 ${active ? "nav-link-active" : ""}`}
          data-testid={`menu-nav-${navSlug(group.title)}`}
        >
          {group.title}
          <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[13rem]">
        {group.links.map((l) => {
          const Icon = l.icon;
          const isActive = pathMatches(location, l.href);
          return (
            <DropdownMenuItem key={l.href} asChild>
              <Link
                href={l.href}
                className={`flex items-center gap-2 ${isActive ? "text-primary font-medium" : ""}`}
                data-testid={`link-nav-${navSlug(l.label)}`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {l.label}
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Mobile nav — PUBLIC (visitors)
const publicMobileNavGroups = [
  {
    title: "Inicio",
    icon: Home,
    links: [{ href: "/", label: "Inicio", icon: Home }],
    alwaysOpen: true,
  },
  {
    title: "Formación",
    icon: BookOpen,
    links: [{ href: "/biblioteca", label: "Biblia", icon: BookOpen }],
    alwaysOpen: true,
  },
  {
    title: "Eventos",
    icon: Calendar,
    links: [
      { href: "/eventos", label: "Eventos", icon: Calendar },
      { href: "/calendario", label: "Calendario", icon: Calendar },
    ],
    alwaysOpen: true,
  },
  {
    title: "Ministerio",
    icon: Globe,
    links: [
      { href: "/regiones", label: "Regiones", icon: Globe },
      { href: "/iglesias", label: "Iglesias", icon: Church },
      { href: "/comunidad", label: "Comunidad", icon: Heart },
    ],
    alwaysOpen: true,
  },
  {
    title: "Medios",
    icon: Radio,
    links: [
      { href: "/radio", label: "Radio", icon: Radio },
      { href: "/en-vivo", label: "En Vivo", icon: Video },
    ],
    alwaysOpen: true,
  },
  {
    title: "Más",
    icon: MapPin,
    links: [
      { href: "/bienvenida", label: "Conócenos", icon: Sparkles },
      { href: "/contacto", label: "Contacto", icon: MapPin },
      { href: "/historia", label: "Historia", icon: BookOpen },
      { href: "/equipo", label: "Equipo", icon: Users },
      { href: "/juegos", label: "Juegos", icon: Gamepad2 },
    ],
    alwaysOpen: true,
  },
];

// Mobile nav — MEMBERS (logged in)
const memberMobileNavGroups = [
  {
    title: "Inicio",
    icon: Home,
    links: [{ href: "/", label: "Inicio", icon: Home }],
    alwaysOpen: true,
  },
  {
    title: "Formación",
    icon: GraduationCap,
    links: [
      { href: "/capacitaciones", label: "Capacitaciones", icon: GraduationCap },
      { href: "/biblioteca", label: "Biblioteca", icon: Library },
      { href: "/sermones", label: "Sermones", icon: FileText },
      { href: "/radio", label: "Radio", icon: Radio },
      { href: "/en-vivo", label: "En Vivo", icon: Video },
    ],
  },
  {
    title: "Comunidad",
    icon: Heart,
    links: [
      { href: "/comunidad", label: "Comunidad", icon: MessageSquare },
      { href: "/oracion", label: "Oración", icon: Heart },
      { href: "/eventos", label: "Eventos", icon: Calendar },
      { href: "/grupos", label: "Grupos", icon: Users },
      { href: "/calendario", label: "Calendario", icon: Calendar },
      { href: "/juegos", label: "Juegos", icon: Gamepad2 },
    ],
  },
  {
    title: "Ministerio",
    icon: Globe,
    links: [
      { href: "/regiones", label: "Regiones", icon: Globe },
      { href: "/iglesias", label: "Iglesias", icon: Church },
      { href: "/historia", label: "Historia", icon: BookOpen },
      { href: "/equipo", label: "Equipo", icon: Users },
    ],
  },
  {
    title: "Más",
    icon: MapPin,
    links: [{ href: "/contacto", label: "Contacto", icon: MapPin }],
    alwaysOpen: true,
  },
];

type Notification = {
  id: number;
  type: string;
  title: string;
  content: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
};

// ========== MOBILE NAV GROUP COMPONENT ==========
function MobileNavGroup({
  group,
  location,
  onNavigate,
}: {
  group: (typeof memberMobileNavGroups)[number];
  location: string;
  onNavigate: () => void;
}) {
  // Check if any link in this group matches current location
  const isActive = group.links.some(
    (l) => l.href === location || (l.href !== "/" && location.startsWith(l.href))
  );
  const [open, setOpen] = useState(isActive || !!group.alwaysOpen);

  if (group.alwaysOpen) {
    return (
      <div className="space-y-1">
        {group.links.map((link) => {
          const Icon = link.icon;
          return (
            <Link key={link.href} href={link.href} onClick={onNavigate}>
              <Button
                variant={
                  link.href === location ||
                  (link.href !== "/" && location.startsWith(link.href))
                    ? "secondary"
                    : "ghost"
                }
                className="w-full justify-start gap-3 mobile-nav-item"
                size="sm"
              >
                <Icon className="w-4 h-4" />
                {link.label}
              </Button>
            </Link>
          );
        })}
      </div>
    );
  }

  const GroupIcon = group.icon;

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          className={`w-full justify-between gap-2 font-semibold text-xs uppercase tracking-wider ${
            isActive ? "text-primary" : "text-muted-foreground"
          }`}
          size="sm"
        >
          <span className="flex items-center gap-2">
            <GroupIcon className="w-4 h-4" />
            {group.title}
          </span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="pl-3 space-y-1 animate-in slide-in-from-top-2 duration-200">
        {group.links.map((link) => {
          const Icon = link.icon;
          const active =
            link.href === location ||
            (link.href !== "/" && location.startsWith(link.href));
          return (
            <Link key={link.href} href={link.href} onClick={onNavigate}>
              <Button
                variant={active ? "secondary" : "ghost"}
                className="w-full justify-start gap-3 mobile-nav-item"
                size="sm"
              >
                <Icon className="w-4 h-4" />
                {link.label}
                {active && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </Button>
            </Link>
          );
        })}
      </CollapsibleContent>
    </Collapsible>
  );
}

// Globo con el número de avisos sin leer en el ícono de la app instalada (Badging API:
// Windows, macOS, ChromeOS y iPhone con permiso de avisos). Donde no existe, no hace nada.
function setAppIconBadge(count: number) {
  const nav = navigator as Navigator & {
    setAppBadge?: (n?: number) => Promise<void>;
    clearAppBadge?: () => Promise<void>;
  };
  if (count > 0) nav.setAppBadge?.(count).catch(() => {});
  else nav.clearAppBadge?.().catch(() => {});
}

/** «Mi iglesia» (el panel de la iglesia: sus miembros, las solicitudes para unirse y su academia): para quien tiene iglesia,
 * para el administrador de una iglesia y para la Administración. */
const conMiIglesia = (u: { churchId?: number | null; role: string }) => !!u.churchId || u.role === "admin_iglesia" || isAdminRole(u.role);

// ========== NOTIFICATION BELL ==========
function NotificationBell() {
  const [, irA] = useLocation();
  const [abierta, setAbierta] = useState(false);
  const { data: countData } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/unread-count"],
    refetchInterval: 30000,
  });
  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
  });

  const markAllRead = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", "/api/notifications/read-all");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
    },
  });

  const unreadCount = countData?.count || 0;
  const recentNotifs = notifications.slice(0, 8);

  /** Abrir un aviso: se marca leído y, si tiene enlace dentro de la web, lleva ahí. */
  const abrir = (n: Notification) => {
    if (!n.isRead) {
      void apiRequest("PATCH", `/api/notifications/${n.id}/read`)
        .then(() => {
          queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
          queryClient.invalidateQueries({ queryKey: ["/api/notifications/unread-count"] });
        })
        .catch(() => undefined);
    }
    if (n.link && n.link.startsWith("/")) {
      setAbierta(false);
      irA(n.link);
    }
  };

  useEffect(() => {
    setAppIconBadge(unreadCount);
    // si cambia el número de no leídos, la lista se pone al día
    queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
  }, [unreadCount]);

  return (
    <Popover
      open={abierta}
      onOpenChange={(v) => {
        setAbierta(v);
        // al abrirla, la lista se pide de nuevo (pudo llegar un aviso después de cargar la página)
        if (v) queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications" aria-label={`Notificaciones${unreadCount > 0 ? ` - ${unreadCount} sin leer` : ""}`}>
          <Bell className="w-5 h-5" aria-hidden="true" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center" data-testid="badge-unread-count">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[min(20rem,calc(100vw-1.5rem))] p-0" align="end" collisionPadding={12}>
        <div className="flex items-center justify-between gap-2 p-3 border-b">
          <p className="font-semibold text-sm">Notificaciones</p>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={() => markAllRead.mutate()} data-testid="button-mark-all-read">
              Marcar leídas
            </Button>
          )}
        </div>
        <div className="max-h-72 overflow-y-auto">
          {recentNotifs.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">Sin notificaciones</p>
          ) : (
            recentNotifs.map((n) => (
              <button
                type="button"
                key={n.id}
                onClick={() => abrir(n)}
                className={`block w-full text-left p-3 border-b last:border-0 text-sm hover:bg-muted/60 focus-visible:outline-hidden focus-visible:bg-muted/60 transition-colors ${!n.isRead ? "bg-primary/5" : ""}`}
                data-testid={`notification-${n.id}`}
              >
                <span className="flex items-start gap-2">
                  {!n.isRead && <span className="mt-1.5 w-2 h-2 rounded-full bg-orange-500 shrink-0" aria-hidden="true" />}
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{n.title}</span>
                    <span className="block text-muted-foreground text-xs mt-0.5 break-words">{n.content}</span>
                    <span className="block text-muted-foreground text-[10px] mt-1">
                      {new Date(n.createdAt).toLocaleDateString("es", { day: "numeric", month: "short" })}
                      {!n.isRead ? <span className="sr-only"> · sin leer</span> : null}
                    </span>
                  </span>
                  {n.link && n.link.startsWith("/") && <ChevronRight className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" aria-hidden="true" />}
                </span>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function Navbar() {
  const { user, logout, isLoading: authLoading } = useAuth();
  const conLaAcademia = useAcademiaVisible();
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  // Sin sesión no hay avisos: el globo del ícono se borra.
  useEffect(() => {
    if (!user) setAppIconBadge(0);
  }, [user]);

  // "Más" de la barra inferior del celular abre este mismo menú.
  useEffect(() => {
    const open = () => setMenuOpen(true);
    window.addEventListener("avivando:open-menu", open);
    return () => window.removeEventListener("avivando:open-menu", open);
  }, []);
  const menuRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  const roleLabel = user ? (ROLES[user.role as keyof typeof ROLES] || user.role) : "";
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // ── Scroll → intensify glass ──────────────────────────────────────
  useEffect(() => {
    const handleScroll = () => {
      if (navRef.current) {
        navRef.current.classList.toggle("nav-scrolled", window.scrollY > 24);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ── GSAP stagger on mobile menu open ─────────────────────────────
  useEffect(() => {
    if (!menuOpen) return;
    const timer = setTimeout(() => {
      if (typeof window === "undefined") return;
      const items = document.querySelectorAll(".mobile-nav-item");
      if (items.length > 0) {
        gsap.fromTo(items,
          { x: -18, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.3, stagger: 0.035, ease: "power2.out", clearProps: "all" }
        );
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [menuOpen]);

  // Focus trap for mobile menu (accessibility)
  useEffect(() => {
    if (!menuOpen) return;
    const el = menuRef.current;
    if (!el) return;

    const focusable = el.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    function trapFocus(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    }

    document.addEventListener("keydown", trapFocus);
    // Auto-focus first item
    setTimeout(() => first?.focus(), 100);
    return () => document.removeEventListener("keydown", trapFocus);
  }, [menuOpen]);

  return (
    <nav ref={navRef} className="navbar-glass sticky top-0 z-50" role="navigation" aria-label="Navegación principal">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3" data-testid="link-home-logo" aria-label="Ir al inicio - Avivando el Fuego">
          <span className="flame-logo-wrap">
            <FlameLogoSVG className="w-9 h-9" />
          </span>
          <div className="hidden sm:flex flex-col leading-none" translate="no">
            <span className="font-display text-[11px] font-bold tracking-[0.22em] uppercase text-foreground/90">Avivando</span>
            <span className="font-display text-[9px] tracking-[0.35em] uppercase text-primary">El Fuego</span>
          </div>
        </Link>

        {/* Desktop navigation — public or member */}
        <div className={`hidden items-center gap-0.5 ${user ? "lg:flex" : "xl:flex"}`}>
          {user
            ? conAcademia(memberDesktopNavGroups, conLaAcademia).map((group) => (
                <DesktopNavGroup key={group.title} group={group} location={location} />
              ))
            : (conLaAcademia ? publicDesktopNavItemsAcademia : publicDesktopNavItems).map((item) => {
                if ("links" in item) {
                  return <DesktopNavGroup key={item.title} group={item} location={location} />;
                }
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                return (
                  <Link key={item.href} href={item.href}>
                    <span
                      className={`nav-link ${isActive ? "nav-link-active" : ""}`}
                      data-testid={`link-nav-${navSlug(item.label)}`}
                    >
                      {item.label}
                    </span>
                  </Link>
                );
              })}
        </div>

        {/* Right side: Search + Theme + Auth */}
        <div className="flex items-center gap-2">
          <Link href="/radio">
            <Button size="sm" className="hidden lg:inline-flex fire-btn-primary" data-testid="link-radio-quick">
              <Radio className="w-4 h-4" />
              Radio
            </Button>
          </Link>
          <GlobalSearch />
          {user && <NotificationBell />}
          <SelectorIdioma />
          <ThemeToggle />
          {/* (24-dic) en el teléfono, entrar también está a la vista en todas las páginas (antes, solo dentro de «Más») */}
          {!user && !authLoading && (
            <Link href={loginUrl()} className="md:hidden inline-flex min-h-11 items-center rounded-xl border border-primary/50 px-3 text-sm font-bold text-primary" data-testid="link-login-telefono">
              Entrar
            </Link>
          )}

          {/* Desktop auth area */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" data-testid="button-user-menu" aria-label="Menú de usuario">
                      <Avatar className="h-8 w-8">
                        {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.displayName || user.username} />}
                        <AvatarFallback className="bg-primary/10 text-primary text-xs">
                          {(user.displayName || user.username).slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end">
                    <DropdownMenuLabel>
                      <div className="flex flex-col gap-1">
                        <p className="text-sm font-medium">{user.displayName || user.username}</p>
                        <p className="text-xs text-muted-foreground">{roleLabel}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/perfil" className="cursor-pointer">
                        <User className="mr-2 h-4 w-4" aria-hidden="true" />
                        Mi Perfil
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/perfil?tab=amigos" className="cursor-pointer">
                        <Users className="mr-2 h-4 w-4" aria-hidden="true" />
                        Amigos
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/mis-capacitaciones" className="cursor-pointer">
                        <GraduationCap className="mr-2 h-4 w-4" aria-hidden="true" />
                        Mis Capacitaciones
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/comunidad" className="cursor-pointer">
                        <MessageSquare className="mr-2 h-4 w-4" aria-hidden="true" />
                        Comunidad
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/mensajes" className="cursor-pointer">
                        <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                        Mensajes
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/biblioteca" className="cursor-pointer">
                        <Library className="mr-2 h-4 w-4" aria-hidden="true" />
                        Biblioteca
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/oracion" className="cursor-pointer">
                        <Heart className="mr-2 h-4 w-4" aria-hidden="true" />
                        Oración
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/regiones" className="cursor-pointer">
                        <Globe className="mr-2 h-4 w-4" aria-hidden="true" />
                        Regiones
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/certificados" className="cursor-pointer">
                        <Award className="mr-2 h-4 w-4" aria-hidden="true" />
                        Certificados
                      </Link>
                    </DropdownMenuItem>
                    {conMiIglesia(user) && (
                      <DropdownMenuItem asChild>
                        <Link href="/mi-iglesia" className="cursor-pointer" data-testid="link-mi-iglesia">
                          <Church className="mr-2 h-4 w-4" aria-hidden="true" />
                          Mi iglesia
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isTeacherOrAdminRole(user.role) && (
                      <DropdownMenuItem asChild>
                        <Link href="/maestro" className="cursor-pointer">
                          <BookOpen className="mr-2 h-4 w-4" aria-hidden="true" />
                          Panel Maestro
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdminRole(user.role) && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link href="/admin" className="cursor-pointer">
                            <Shield className="mr-2 h-4 w-4" aria-hidden="true" />
                            Panel Admin
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/reportes" className="cursor-pointer">
                            <BarChart3 className="mr-2 h-4 w-4" aria-hidden="true" />
                            Reportes
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/finanzas" className="cursor-pointer">
                            <DollarSign className="mr-2 h-4 w-4" aria-hidden="true" />
                            Finanzas
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive cursor-pointer"
                      onClick={() => logout()}
                      data-testid="button-logout"
                    >
                      <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
                      Cerrar Sesión
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm" data-testid="link-login">
                    Entrar
                  </Button>
                </Link>
                <Link href="/registro">
                  <Button size="sm" className="fire-btn-primary" data-testid="link-register">
                    <LogoIcon className="w-4 h-4 mr-1" />
                    Registrarme
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Botón de menú: solo visitantes entre 1.024 y 1.279 px (ver publicDesktopNavItems).
              Por debajo de 1.024 px el menú se abre con "Más" de la barra inferior. */}
          <Button
            variant="ghost"
            size="icon"
            className={user ? "hidden" : "hidden lg:inline-flex xl:hidden"}
            onClick={() => setMenuOpen(!menuOpen)}
            data-testid="button-mobile-menu"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú de navegación"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* ========== MOBILE SHEET MENU ========== */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="left"
          className="w-[300px] sm:w-[340px] p-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
          ref={menuRef}
        >
          <SheetHeader className="p-4 pb-2 border-b">
            <SheetTitle className="flex items-center gap-2 text-left">
              <FlameLogoSVG className="w-7 h-7" />
              Avivando el Fuego
            </SheetTitle>
            <SheetDescription className="text-left text-xs">
              Ministerio Evangelístico Internacional
            </SheetDescription>
          </SheetHeader>

          <ScrollArea className="h-[calc(100vh-10rem)] px-3 py-3">
            {/* User info card (if logged in) */}
            {user && (
              <div className="mb-4 p-3 rounded-lg bg-muted/50 flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.displayName || user.username} />}
                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                    {(user.displayName || user.username).slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.displayName || user.username}</p>
                  <p className="text-xs text-muted-foreground">{roleLabel}</p>
                </div>
              </div>
            )}

            {/* Grouped navigation — dynamic by auth state */}
            <div className="space-y-1">
              {(user ? conAcademia(memberMobileNavGroups, conLaAcademia) : conAcademia(publicMobileNavGroups, conLaAcademia)).map((group) => (
                <MobileNavGroup
                  key={group.title}
                  group={group}
                  location={location}
                  onNavigate={closeMenu}
                />
              ))}
            </div>

            {/* Authenticated links */}
            {user && (
              <>
                <div className="my-3 border-t" />
                <Collapsible defaultOpen>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full justify-between gap-2 font-semibold text-xs uppercase tracking-wider text-muted-foreground"
                      size="sm"
                    >
                      <span className="flex items-center gap-2">
                        <User className="w-4 h-4" aria-hidden="true" />
                        Mi Cuenta
                      </span>
                      <ChevronDown className="w-4 h-4 transition-transform duration-200 [[data-state=open]>&]:rotate-180" />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pl-3 space-y-1 animate-in slide-in-from-top-2 duration-200">
                    <Link href="/perfil" onClick={closeMenu}>
                      <Button variant="ghost" className="w-full justify-start gap-3" size="sm" data-testid="link-mobile-perfil">
                        <User className="w-4 h-4" aria-hidden="true" /> Mi Perfil
                      </Button>
                    </Link>
                    <Link href="/mis-capacitaciones" onClick={closeMenu}>
                      <Button variant="ghost" className="w-full justify-start gap-3" size="sm" data-testid="link-mobile-mis-capacitaciones">
                        <GraduationCap className="w-4 h-4" aria-hidden="true" /> Mis Capacitaciones
                      </Button>
                    </Link>
                    <Link href="/certificados" onClick={closeMenu}>
                      <Button variant="ghost" className="w-full justify-start gap-3" size="sm">
                        <Award className="w-4 h-4" aria-hidden="true" /> Certificados
                      </Button>
                    </Link>
                    {conMiIglesia(user) && (
                      <Link href="/mi-iglesia" onClick={closeMenu}>
                        <Button variant="ghost" className="w-full justify-start gap-3" size="sm" data-testid="link-mobile-mi-iglesia">
                          <Church className="w-4 h-4" aria-hidden="true" /> Mi iglesia
                        </Button>
                      </Link>
                    )}
                    <Link href="/mensajes" onClick={closeMenu}>
                      <Button variant="ghost" className="w-full justify-start gap-3" size="sm" data-testid="link-mobile-mensajes">
                        <Mail className="w-4 h-4" aria-hidden="true" /> Mensajes
                      </Button>
                    </Link>
                  </CollapsibleContent>
                </Collapsible>

                {/* Admin/Teacher panel links */}
                {isTeacherOrAdminRole(user.role) && (
                  <>
                    <div className="my-2 border-t" />
                    <Link href="/maestro" onClick={closeMenu}>
                      <Button variant="ghost" className="w-full justify-start gap-3" size="sm" data-testid="link-mobile-maestro">
                        <BookOpen className="w-4 h-4" aria-hidden="true" /> Panel Maestro
                      </Button>
                    </Link>
                  </>
                )}
                {isAdminRole(user.role) && (
                  <div className="space-y-1">
                    <Link href="/admin" onClick={closeMenu}>
                      <Button variant="outline" className="w-full justify-start gap-3" size="sm" data-testid="link-mobile-admin">
                        <Shield className="w-4 h-4" aria-hidden="true" /> Panel Admin
                      </Button>
                    </Link>
                    <Link href="/reportes" onClick={closeMenu}>
                      <Button variant="ghost" className="w-full justify-start gap-3" size="sm">
                        <BarChart3 className="w-4 h-4" aria-hidden="true" /> Reportes
                      </Button>
                    </Link>
                    <Link href="/finanzas" onClick={closeMenu}>
                      <Button variant="ghost" className="w-full justify-start gap-3" size="sm">
                        <DollarSign className="w-4 h-4" aria-hidden="true" /> Finanzas
                      </Button>
                    </Link>
                  </div>
                )}
              </>
            )}
          </ScrollArea>

          {/* Bottom action bar */}
          <div className="border-t p-3 space-y-2">
            <InstallAppButton onDone={closeMenu} />
            {user ? (
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 text-destructive hover:text-destructive"
                size="sm"
                onClick={() => { logout(); closeMenu(); }}
                data-testid="button-mobile-logout"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" /> Cerrar Sesión
              </Button>
            ) : (
              <div className="space-y-2">
                <Link href="/login" onClick={closeMenu}>
                  <Button variant="ghost" className="w-full justify-start" size="sm" data-testid="link-mobile-login">
                    Entrar
                  </Button>
                </Link>
                <Link href="/registro" onClick={closeMenu}>
                  <Button className="w-full fire-btn-primary" size="sm" data-testid="link-mobile-register">
                    <LogoIcon className="w-4 h-4 mr-1" /> Crear mi cuenta gratis
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </nav>
  );
}

export function Footer() {
  const ministerio = useTexto("footer_info").texto;
  return (
    <footer className="border-t glass-panel mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="flame-logo-wrap">
                <FlameLogoSVG className="w-7 h-7" />
              </span>
              <div className="flex flex-col leading-none" translate="no">
                <span className="font-display text-sm font-bold tracking-[0.2em] uppercase fire-text">Avivando</span>
                <span className="font-display text-[10px] tracking-[0.3em] uppercase text-primary">El Fuego</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              {ministerio}
            </p>
          </div>
          <div>
            <div className="h-0.5 w-10 bg-primary rounded-full mb-3" />
            <h4 className="font-display text-xs font-semibold mb-3 tracking-widest uppercase text-foreground/80">Sede Principal</h4>
            <p className="text-sm text-muted-foreground">Austin, Texas, USA</p>
            <p className="text-sm text-muted-foreground">Iglesia Casa del Alfarero</p>
            <p className="text-sm text-muted-foreground mt-2">
              Cobertura: Pastores Carlo y Trinibeth Chevez
            </p>
          </div>
          <div>
            <div className="h-0.5 w-10 bg-primary rounded-full mb-3" />
            <h4 className="font-display text-xs font-semibold mb-3 tracking-widest uppercase text-foreground/80">Presencia Internacional</h4>
            <p className="text-sm text-muted-foreground">Venezuela - Perú - USA</p>
            <p className="text-sm text-muted-foreground mt-2 italic">
              "No apaguéis el Espíritu" - 1 Tesalonicenses 5:19
            </p>
          </div>
        </div>
        <div className="border-t border-border/40 mt-8 pt-6 text-center">
          <nav aria-label="Enlaces del pie de página" className="flex flex-wrap justify-center gap-x-5 gap-y-2 mb-3 text-xs">
            <Link href="/bienvenida" className="text-muted-foreground hover:text-primary" data-testid="footer-link-bienvenida">Conócenos</Link>
            <Link href="/sermones" className="text-muted-foreground hover:text-primary" data-testid="footer-link-sermones">Sermones</Link>
            <Link href="/contacto" className="text-muted-foreground hover:text-primary" data-testid="footer-link-contacto">Contacto</Link>
            <Link href="/privacidad" className="text-muted-foreground hover:text-primary" data-testid="footer-link-privacidad">Privacidad</Link>
            <Link href="/terminos" className="text-muted-foreground hover:text-primary" data-testid="footer-link-terminos">Términos</Link>
            <Link href="/eliminar-cuenta" className="text-muted-foreground hover:text-primary" data-testid="footer-link-eliminar">Eliminar mi cuenta</Link>
          </nav>
          <p className="text-xs text-muted-foreground">
            Avivando el Fuego &mdash; Ministerio Evangelístico Internacional
          </p>
        </div>
      </div>
    </footer>
  );
}

// Es un recordatorio: quien lo cierra no lo vuelve a ver por tres días en ese equipo.
const AVISO_CORREO = "aviso-correo:cerrado";
function avisoCorreoCerrado(): boolean {
  try {
    return Date.now() - Number(localStorage.getItem(AVISO_CORREO) ?? 0) < 3 * 86_400_000;
  } catch {
    return false;
  }
}

/** «Confirma tu correo», en un renglón: arriba de cada página no puede quitarle sitio a lo que la persona vino a hacer. */
function EmailVerifyBanner() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [sending, setSending] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [dismissed, setDismissed] = useState(avisoCorreoCerrado);
  const correoActivo = useCorreoActivo();

  // no se muestra sin sesión, ya verificado, sin correo, cerrado, o si la web no puede mandar correos
  if (!user || user.emailVerified || !user.email || dismissed || correoActivo !== true) return null;

  async function handleResend() {
    setSending(true);
    try {
      const res = await fetch("/api/resend-my-verification", {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();
      if (res.ok) {
        toast({ title: "Correo enviado", description: data.message });
        setEnviado(true);
      } else {
        toast({ title: "Error", description: data.message, variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "No se pudo enviar el correo", variant: "destructive" });
    } finally {
      setSending(false);
    }
  }

  const cerrar = () => {
    setDismissed(true);
    try {
      localStorage.setItem(AVISO_CORREO, String(Date.now()));
    } catch {
      /* navegación privada: se cierra solo en esta página */
    }
  };

  return (
    <div className="bg-amber-100/80 dark:bg-amber-950/50 pl-4 pr-1.5" data-testid="aviso-correo">
      <div className="max-w-7xl mx-auto flex items-center gap-2.5 min-h-11 text-[13.5px] font-semibold text-amber-900 dark:text-amber-100">
        <MailWarning className="w-4 h-4 shrink-0" aria-hidden="true" />
        <p className="flex-1 min-w-0 truncate">
          {enviado ? (
            "Te enviamos el enlace: revisa tu correo"
          ) : (
            <>
              <span>Confirma tu correo</span> <span className="hidden font-normal opacity-80 sm:inline">{user.email}</span>
            </>
          )}
        </p>
        {!enviado && (
          <button
            type="button"
            className="shrink-0 inline-flex items-center gap-1.5 min-h-8 rounded-full bg-amber-900 px-3.5 text-[13px] font-bold text-amber-50 disabled:opacity-70 dark:bg-amber-200 dark:text-amber-950"
            onClick={handleResend}
            disabled={sending}
            data-testid="aviso-correo-enviar"
          >
            {sending && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
            Enviar enlace
          </button>
        )}
        <button type="button" className="shrink-0 grid h-11 w-10 place-items-center rounded-full" onClick={cerrar} aria-label="Cerrar el aviso">
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/** Dentro de la radio: solo «Juegos» y la cuenta (la radio pone su barra con la música y el ministerio). */
function BarraDeLaRadio() {
  const { user } = useAuth();
  const otroSitio = radioDeOtroSitio();
  return (
    <header className="sticky top-0 z-40 border-b border-orange-500/30 bg-[#13062a] text-white" data-testid="barra-radio">
      <div className="flex items-center gap-2 px-3 py-2">
        <Link href="/juegos" className="flex min-w-0 items-center gap-1.5 font-bold" data-testid="barra-radio-juegos">
          <Gamepad2 className="h-5 w-5 shrink-0 text-amber-300" />
          <span className="truncate">Juegos · Avivando el Fuego</span>
        </Link>
        <span className="flex-1" />
        {user ? (
          <span className="max-w-[40vw] truncate text-xs text-white/80" data-testid="barra-radio-usuario">
            {user.displayName || user.username}
          </span>
        ) : otroSitio ? null : (
          <Link href={loginUrl()} className="shrink-0 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-amber-950" data-testid="barra-radio-entrar">
            Entrar o crear cuenta
          </Link>
        )}
      </div>
      {otroSitio && (
        // La radio por su dirección antigua: el navegador no guarda aquí la sesión de la web.
        <div className="flex items-center gap-2 bg-amber-300 px-3 py-2 text-xs text-amber-950" data-testid="barra-radio-otro-sitio">
          <span className="min-w-0 flex-1">Esta es la dirección antigua de la radio: aquí no se guardan tu cuenta ni tu avance.</span>
          <a href={RADIO_OFICIAL_CON_JUEGOS} target="_top" className="shrink-0 rounded-full bg-amber-950 px-3 py-1 font-bold text-amber-50" data-testid="barra-radio-oficial">
            Abrir la radio oficial
          </a>
        </div>
      )}
    </header>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  // una página nueva abre arriba; a la que se vuelve, queda donde estaba (lib/navegacion.ts)
  useMemoriaDeScroll();
  const radio = enLaRadio();
  // En /radio la radio original ocupa la pantalla: sin pie ni botón de subir (y dentro de la radio, tampoco).
  const immersive = location === "/radio" || radio;

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans">
      {/* SVG heat-distortion filter — referenced via CSS filter: url(#heat) */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
        aria-hidden="true"
      >
        <defs>
          <filter id="heat-distortion" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.018"
              numOctaves="2"
              seed="7"
              result="noise"
            >
              <animate
                attributeName="baseFrequency"
                values="0.012 0.018;0.018 0.012;0.012 0.018"
                dur="4s"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="7"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Skip to content link for screen readers - 5.5 Accessibility */}
      <a
        href="#main-content"
        className="skip-to-content sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-100 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:text-sm focus:font-medium"
      >
        Saltar al contenido principal
      </a>
      {radio ? <BarraDeLaRadio /> : <Navbar />}
      {!radio && <EmailVerifyBanner />}
      <AnimatePresence mode="wait">
        <motion.main
          key={location}
          id="main-content"
          className="flex-1 focus:outline-hidden"
          tabIndex={-1}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
        >
          {children}
        </motion.main>
      </AnimatePresence>
      {!immersive && <Footer />}
      {!immersive && <BackToTop />}
    </div>
  );
}
