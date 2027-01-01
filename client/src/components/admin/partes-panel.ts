// Las secciones del panel general y sus partes: los nombres sirven en /admin?tab=… (los avisos de la campana llevan ahí).
import { Calendar, GraduationCap, MessageSquare, Radio, Users } from "lucide-react";

/** Las partes del panel (las pestañas de siempre; sus nombres siguen sirviendo en ?tab=). */
export type Parte =
  | "pending" | "users" | "actividad" | "correos" | "alliance" | "courses" | "teacher-requests" | "fichas" | "messages" | "posts" | "avisos" | "denuncias" | "events" | "content" | "app" | "historial" | "fallos" | "radio-library" | "live";
export type Grupo = { id: string; texto: string; icono: typeof Users; /** La que se abre si nada espera; sin esto, la primera. */ principal?: Parte; partes: { id: Parte; texto: string }[] };

export const GRUPOS: Grupo[] = [
  { id: "personas", texto: "Personas", icono: Users, principal: "users", partes: [{ id: "pending", texto: "Solicitudes" }, { id: "users", texto: "Miembros" }, { id: "actividad", texto: "Actividad" }, { id: "correos", texto: "Correos" }, { id: "alliance", texto: "Alianzas" }] },
  { id: "cursos", texto: "Cursos", icono: GraduationCap, partes: [{ id: "courses", texto: "Cursos" }, { id: "teacher-requests", texto: "Maestros" }, { id: "fichas", texto: "Fichas" }] },
  { id: "comunidad", texto: "Comunidad", icono: MessageSquare, partes: [{ id: "messages", texto: "Mensajes" }, { id: "posts", texto: "Publicaciones" }, { id: "avisos", texto: "Avisos" }, { id: "denuncias", texto: "Denuncias" }] },
  { id: "sitio", texto: "Sitio", icono: Calendar, partes: [{ id: "events", texto: "Eventos" }, { id: "content", texto: "Textos" }, { id: "app", texto: "Aplicación" }, { id: "historial", texto: "Historial" }, { id: "fallos", texto: "Fallos" }] },
  { id: "radio", texto: "Radio", icono: Radio, partes: [{ id: "radio-library", texto: "La radio" }, { id: "live", texto: "En vivo" }] },
];
export const PARTES: Parte[] = GRUPOS.flatMap((g) => g.partes.map((p) => p.id));
/** La parte que se abre al tocar una sección: la primera donde algo espera o, si no hay nada, la principal. */
export const alAbrirGrupo = (g: Grupo, avisos: Partial<Record<Parte, number>>): Parte => g.partes.find((p) => (avisos[p.id] ?? 0) > 0)?.id ?? g.principal ?? g.partes[0].id;
export const grupoDe = (parte: string) => GRUPOS.find((g) => g.partes.some((p) => p.id === parte));
