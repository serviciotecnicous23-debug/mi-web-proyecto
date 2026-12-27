// Las partes de la web en un solo lugar: las usa «Más» (pages/mas.tsx) y los accesos del inicio (components/home/MemberToday.tsx).
import {
  Award, BookOpen, BookOpenCheck, CalendarCheck2, CalendarDays, CalendarHeart, ChartColumn, ClipboardList, Gamepad2, Globe, GraduationCap, HandCoins,
  HandHeart, HouseHeart, Mail, MapPin, MessageCircle, MessagesSquare, Mic, MonitorPlay, NotebookPen, Presentation, Radio, ScrollText, Search, Shield, Sparkles,
  UserRoundPlus, Users, UsersRound, type LucideIcon,
} from "lucide-react";
import { isAdminRole, isTeacherOrAdminRole } from "@/lib/utils";

export type Seccion = { href: string; label: string; icon: LucideIcon; /** Ya está en la barra de abajo: en el teléfono no se repite. */ enBarra?: true };
export type Tono = "formacion" | "comunidad" | "ministerio" | "administracion";
export type GrupoDeSecciones = { tono: Tono; titulo: string; partes: Seccion[] };
type Cuenta = { churchId?: number | null; role: string } | null | undefined;

/** «Mi iglesia» (el panel de la iglesia: sus miembros, las solicitudes para unirse y su academia): para quien tiene iglesia, para el
 * administrador de una iglesia y para la Administración. */
export const conMiIglesia = (u: { churchId?: number | null; role: string }) => !!u.churchId || u.role === "admin_iglesia" || isAdminRole(u.role);

const ORACION: Seccion = { href: "/oracion", label: "Oración", icon: HandHeart };
const COMUNIDAD: Seccion = { href: "/comunidad", label: "Comunidad", icon: MessagesSquare };
const MENSAJES: Seccion = { href: "/mensajes", label: "Mensajes", icon: MessageCircle };
const EVENTOS: Seccion = { href: "/eventos", label: "Eventos", icon: CalendarHeart };
const CALENDARIO: Seccion = { href: "/calendario", label: "Calendario", icon: CalendarDays };
const EN_VIVO: Seccion = { href: "/en-vivo", label: "En vivo", icon: MonitorPlay };
const SERMONES: Seccion = { href: "/sermones", label: "Sermones", icon: Mic };
const RADIO: Seccion = { href: "/radio", label: "Radio", icon: Radio, enBarra: true };
const JUEGOS: Seccion = { href: "/juegos", label: "Juegos", icon: Gamepad2, enBarra: true };
const BIBLIA: Seccion = { href: "/biblioteca", label: "Biblia", icon: BookOpen, enBarra: true };
const ACADEMIA: Seccion = { href: "/academia", label: "Academia", icon: GraduationCap, enBarra: true };
const IGLESIAS: Seccion = { href: "/iglesias", label: "Iglesias", icon: HouseHeart };
const REGIONES: Seccion = { href: "/regiones", label: "Regiones", icon: Globe };
const HISTORIA: Seccion = { href: "/historia", label: "Historia", icon: ScrollText };
const EQUIPO: Seccion = { href: "/equipo", label: "Equipo", icon: UsersRound };
const CONTACTO: Seccion = { href: "/contacto", label: "Contacto", icon: MapPin };

/** Los accesos del inicio: lo que más se usa y no está en la barra de abajo. */
export const ACCESOS: Seccion[] = [ORACION, COMUNIDAD, MENSAJES, EVENTOS, SERMONES, EN_VIVO];

export function seccionesDe(u: Cuenta, conLaAcademia: boolean): GrupoDeSecciones[] {
  if (!u) {
    return [
      { tono: "comunidad", titulo: "Participa", partes: [...(conLaAcademia ? [ACADEMIA] : []), BIBLIA, RADIO, JUEGOS, EN_VIVO, SERMONES, ORACION, EVENTOS, CALENDARIO, COMUNIDAD] },
      { tono: "ministerio", titulo: "El ministerio", partes: [{ href: "/bienvenida", label: "Conócenos", icon: Sparkles }, HISTORIA, EQUIPO, REGIONES, IGLESIAS, CONTACTO] },
    ];
  }
  const grupos: GrupoDeSecciones[] = [
    {
      tono: "formacion",
      titulo: "Formación",
      partes: [
        ...(conLaAcademia ? [ACADEMIA] : []),
        BIBLIA,
        { href: "/capacitaciones", label: conLaAcademia ? "Clases en vivo" : "Capacitaciones", icon: Presentation, ...(conLaAcademia ? {} : { enBarra: true as const }) },
        { href: "/mis-capacitaciones", label: "Mis clases", icon: ClipboardList },
        { href: "/biblioteca?tab=planes", label: "Planes de lectura", icon: CalendarCheck2 },
        { href: "/biblioteca?tab=cuaderno", label: "Mi cuaderno", icon: NotebookPen },
        SERMONES,
        { href: "/certificados", label: "Certificados", icon: Award },
      ],
    },
    {
      tono: "comunidad",
      titulo: "Comunidad",
      partes: [
        MENSAJES, COMUNIDAD, ORACION,
        { href: "/grupos", label: "Grupos", icon: UsersRound },
        { href: "/amigos", label: "Amigos", icon: UserRoundPlus },
        { href: "/biblioteca?tab=club", label: "Club de lectura", icon: Users },
        EVENTOS, CALENDARIO, EN_VIVO, RADIO, JUEGOS,
      ],
    },
    {
      tono: "ministerio",
      titulo: "El ministerio",
      partes: [conMiIglesia(u) ? { href: "/mi-iglesia", label: "Mi iglesia", icon: HouseHeart } : { href: "/buscar-iglesia", label: "Buscar iglesia", icon: Search }, { ...IGLESIAS, icon: MapPin }, REGIONES, HISTORIA, EQUIPO, { ...CONTACTO, icon: Mail }],
    },
  ];
  if (isTeacherOrAdminRole(u.role)) {
    // los mismos nombres del menú de la foto y de los títulos de las páginas (shared/titulos.ts)
    const maestro: Seccion = { href: "/maestro", label: "Panel del maestro", icon: BookOpenCheck };
    grupos.unshift({
      tono: "administracion",
      titulo: isAdminRole(u.role) ? "Administración" : "Enseñanza",
      partes: isAdminRole(u.role)
        ? [{ href: "/admin", label: "Panel de administración", icon: Shield }, maestro, { href: "/reportes", label: "Reportes", icon: ChartColumn }, { href: "/finanzas", label: "Finanzas", icon: HandCoins }]
        : [maestro],
    });
  }
  return grupos;
}
