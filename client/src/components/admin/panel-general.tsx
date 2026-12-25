// Las piezas del panel general de administración (pages/admin.tsx), pensadas primero para el teléfono
// (docs/academia-panel.md, parte 4):
// - las secciones agrupadas en una sola fila (Inicio, Personas, Cursos, Comunidad, Sitio y Radio), cada una con sus
//   partes en un selector simple debajo;
// - «Lo que te toca»: lo que espera a la Administración, cada cosa con un toque que lleva a resolverla;
// - las cifras compactas, con el mismo aspecto que los alumnos de la academia (academia/direccion/alumnos.css);
// - la ventana para confirmar lo que no se puede deshacer (borrar, rechazar o desactivar).
import { Link } from "wouter";
import {
  BookOpen, Calendar, CheckCircle2, ChevronRight, Flag, GraduationCap, Inbox, Landmark, LayoutDashboard, Mail, MessageSquare, Radio, UserCheck, UserPlus, Users,
} from "lucide-react";
import { TiraPestanas } from "@/components/academia/direccion/tira";
import "./personas-piezas";

/** Las partes del panel (las pestañas de siempre; sus nombres siguen sirviendo en ?tab=). */
export type Parte =
  | "pending" | "users" | "correos" | "alliance" | "courses" | "teacher-requests" | "fichas" | "messages" | "posts" | "denuncias" | "events" | "content" | "radio-library" | "live";
export type Grupo = { id: string; texto: string; icono: typeof Users; partes: { id: Parte; texto: string }[] };

export const GRUPOS: Grupo[] = [
  { id: "personas", texto: "Personas", icono: Users, partes: [{ id: "pending", texto: "Solicitudes" }, { id: "users", texto: "Miembros" }, { id: "correos", texto: "Correos" }, { id: "alliance", texto: "Alianzas" }] },
  { id: "cursos", texto: "Cursos", icono: GraduationCap, partes: [{ id: "courses", texto: "Cursos" }, { id: "teacher-requests", texto: "Maestros" }, { id: "fichas", texto: "Fichas" }] },
  { id: "comunidad", texto: "Comunidad", icono: MessageSquare, partes: [{ id: "messages", texto: "Mensajes" }, { id: "posts", texto: "Publicaciones" }, { id: "denuncias", texto: "Denuncias" }] },
  { id: "sitio", texto: "Sitio", icono: Calendar, partes: [{ id: "events", texto: "Eventos" }, { id: "content", texto: "Textos de la web" }] },
  { id: "radio", texto: "Radio", icono: Radio, partes: [{ id: "radio-library", texto: "Biblioteca" }, { id: "live", texto: "En vivo" }] },
];
export const PARTES: Parte[] = GRUPOS.flatMap((g) => g.partes.map((p) => p.id));
export const grupoDe = (parte: string) => GRUPOS.find((g) => g.partes.some((p) => p.id === parte));

const PILDORA = "inline-flex items-center gap-2 rounded-full h-11 px-4 text-sm font-medium border whitespace-nowrap transition-colors";

/** La fila de secciones y, debajo, las partes de la sección elegida. `actual` es «inicio» o una parte. */
export function NavPanelGeneral({ actual, alElegir, avisos }: { actual: string; alElegir: (destino: string) => void; avisos: Partial<Record<Parte, number>> }) {
  const grupo = grupoDe(actual);
  const total = (g: Grupo) => g.partes.reduce((s, p) => s + (avisos[p.id] ?? 0), 0);
  return (
    <div id="admin-pestanas" className="scroll-mt-20 space-y-1 mb-5">
      <TiraPestanas activa={grupo?.id ?? actual} aria-label="Secciones del panel">
        <ul className="flex w-max gap-2 pb-3">
          <li>
            <button type="button" onClick={() => alElegir("inicio")} aria-current={actual === "inicio" ? "page" : undefined} className={`${PILDORA} ${actual === "inicio" ? "bg-orange-600 border-orange-600 text-white" : "bg-card border-border hover:border-orange-500"}`} data-testid="seccion-inicio">
              <LayoutDashboard className="w-4 h-4" aria-hidden="true" /> Inicio
            </button>
          </li>
          {GRUPOS.map((g) => {
            const Icono = g.icono;
            const activa = grupo?.id === g.id;
            const n = total(g);
            return (
              <li key={g.id}>
                <button type="button" onClick={() => alElegir(g.partes[0].id)} aria-current={activa ? "page" : undefined} className={`${PILDORA} ${activa ? "bg-orange-600 border-orange-600 text-white" : "bg-card border-border hover:border-orange-500"}`} data-testid={`seccion-${g.id}`}>
                  <Icono className="w-4 h-4" aria-hidden="true" /> {g.texto}
                  {n > 0 && <span className={`rounded-full text-[11px] px-1.5 leading-5 font-semibold ${activa ? "bg-white text-orange-700" : "bg-orange-600 text-white"}`}>{n}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </TiraPestanas>
      {grupo && grupo.partes.length > 1 && (
        <div className={`grid gap-1 rounded-xl bg-muted/60 p-1 ${grupo.partes.length === 4 ? "grid-cols-2 sm:grid-cols-4" : grupo.partes.length === 3 ? "grid-cols-3" : "grid-cols-2"}`} role="group" aria-label={`Partes de ${grupo.texto}`}>
          {grupo.partes.map((p) => (
            <button key={p.id} type="button" onClick={() => alElegir(p.id)} aria-pressed={actual === p.id} className={`h-10 rounded-lg text-sm font-medium transition-colors inline-flex items-center justify-center gap-1.5 ${actual === p.id ? "bg-background shadow" : "text-muted-foreground"}`} data-testid={`parte-${p.id}`}>
              {p.texto}
              {(avisos[p.id] ?? 0) > 0 && <span className="rounded-full bg-orange-600 text-white text-[11px] px-1.5 leading-5 font-semibold">{avisos[p.id]}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type Tarea = { clave: string; icono: typeof Inbox; uno: string; varios: string; detalle: string; destino: Parte; n: number };

/**
 * Lo que espera a la Administración: cuentas por aprobar, solicitudes de alianza, inscripciones, maestros, fichas
 * ministeriales, mensajes, denuncias y, aparte, lo que espera en la academia (que lleva a su panel).
 */
export function LoQueTeTocaGeneral({ avisos, alElegir, academia = 0 }: { avisos: Partial<Record<Parte, number>>; alElegir: (destino: string) => void; academia?: number }) {
  const tareas: Tarea[] = [
    { clave: "cuentas", icono: UserPlus, uno: "cuenta nueva por aprobar", varios: "cuentas nuevas por aprobar", detalle: "Ya estudian en la academia; lo demás se les abre cuando las apruebas.", destino: "pending" as Parte, n: avisos.pending ?? 0 },
    { clave: "alianzas", icono: Landmark, uno: "iglesia que pide ser aliada", varios: "iglesias que piden ser aliadas", detalle: "Llegaron desde la página «Alianza». Escríbele al pastor y decide.", destino: "alliance" as Parte, n: avisos.alliance ?? 0 },
    { clave: "inscripciones", icono: GraduationCap, uno: "inscripción a un curso por aprobar", varios: "inscripciones a cursos por aprobar", detalle: "El curso se abre solo, con los botones para aprobar o rechazar.", destino: "courses" as Parte, n: avisos.courses ?? 0 },
    { clave: "maestros", icono: BookOpen, uno: "obrero que pide enseñar un curso", varios: "obreros que piden enseñar un curso", detalle: "Al aprobar, queda como maestro del curso.", destino: "teacher-requests" as Parte, n: avisos["teacher-requests"] ?? 0 },
    { clave: "fichas", icono: UserCheck, uno: "ficha ministerial por aprobar", varios: "fichas ministeriales por aprobar", detalle: "Al aprobarse, cada ficha aparece en el directorio de maestros.", destino: "fichas" as Parte, n: avisos.fichas ?? 0 },
    { clave: "mensajes", icono: Mail, uno: "mensaje de contacto sin leer", varios: "mensajes de contacto sin leer", detalle: "Lo que escribieron en el formulario de contacto.", destino: "messages" as Parte, n: avisos.messages ?? 0 },
    { clave: "denuncias", icono: Flag, uno: "denuncia por revisar", varios: "denuncias por revisar", detalle: "Lo que los miembros denunciaron en la comunidad.", destino: "denuncias" as Parte, n: avisos.denuncias ?? 0 },
  ].filter((t) => t.n > 0);
  return (
    <section className="space-y-2" data-testid="lo-que-te-toca-general" data-tareas={tareas.length}>
      <h2 className="flex items-center gap-2 text-xl font-bold">
        {tareas.length || academia ? <Inbox className="h-5 w-5 text-[var(--ac-pri-texto)]" aria-hidden="true" /> : <CheckCircle2 className="h-5 w-5 text-ac-bien-b" aria-hidden="true" />}
        {tareas.length || academia ? "Lo que te toca" : "Todo al día"}
      </h2>
      {!tareas.length && !academia && (
        <p className="text-sm text-muted-foreground">No hay cuentas, alianzas, inscripciones, obreros, fichas, mensajes, denuncias ni nada de la academia esperando.</p>
      )}
      <ul className="space-y-2">
        {academia > 0 && (
          <li>
            <Link href="/admin/academia?tab=pendientes" className="pa-tarea" data-testid="tarea-general-academia">
              <i aria-hidden="true"><GraduationCap /></i>
              <span>
                <b>{academia} {academia === 1 ? "cosa espera en la academia" : "cosas esperan en la academia"}</b>
                <small>Respuestas escritas, pedidos de revisión, actividades de los niveles o materias por aprobar.</small>
              </span>
              <ChevronRight aria-hidden="true" />
            </Link>
          </li>
        )}
        {tareas.map((t) => {
          const Icono = t.icono;
          return (
            <li key={t.clave}>
              <button type="button" onClick={() => alElegir(t.destino)} className="pa-tarea" data-testid={`tarea-general-${t.clave}`}>
                <i aria-hidden="true"><Icono /></i>
                <span><b>{t.n} {t.n === 1 ? t.uno : t.varios}</b><small>{t.detalle}</small></span>
                <ChevronRight aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Las cifras del ministerio: pequeñas, y cada una lleva a su lista. Las que esperan algo cambian de color. */
export function CifrasGenerales({ cifras, alElegir }: { cifras: { texto: string; valor: number; nota?: string; destino: Parte; espera?: boolean; testId: string }[]; alElegir: (destino: string) => void }) {
  return (
    <div className="pa-cuadros sm:grid-cols-3! lg:grid-cols-5!">
      {cifras.map((c) => {
        const Icono = ICONO_CIFRA[c.destino] ?? Users;
        return (
          <button key={c.testId} type="button" onClick={() => alElegir(c.destino)} className="pa-cuadro max-sm:last:odd:col-span-2" data-s={c.espera && c.valor > 0 ? "mirar" : undefined} data-testid={c.testId}>
            <i aria-hidden="true"><Icono /></i>
            <span><b>{c.valor}</b><em className="not-italic">{c.texto}</em></span>
            {c.nota && <small>{c.nota}</small>}
          </button>
        );
      })}
    </div>
  );
}
const ICONO_CIFRA: Partial<Record<Parte, typeof Users>> = { users: Users, pending: UserPlus, courses: GraduationCap, events: Calendar, messages: Mail };

// la ventana para confirmar vive en components/confirmar.tsx (la usa también el resto de la web)
export { useConfirmar, type Confirmacion } from "@/components/confirmar";
