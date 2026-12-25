// Lo último que pasó en toda la web y lo que viene en la agenda. Cada cosa lleva a lo suyo: a la ficha de la persona, al
// mensaje, a la solicitud o a la página del evento.
import { useState } from "react";
import { Link } from "wouter";
import { Award, BookOpen, CalendarCheck, CalendarPlus, ChevronDown, ChevronRight, GraduationCap, HandHeart, History, Landmark, Mail, MapPin, MessageSquare, UserPlus, Users, Video, type LucideIcon } from "lucide-react";
import { GRUPOS_HECHOS, type Cita, type Hecho, type TipoCita, type TipoHecho } from "@shared/admin-resumen";
import { FotoAlumno } from "@/components/academia/direccion/graficos-alumno";
import { TituloCuenta } from "@/components/admin/personas-piezas";

const DE_HECHO: Record<TipoHecho, { icono: LucideIcon; s: string }> = {
  cuenta: { icono: UserPlus, s: "sin-empezar" }, academia: { icono: BookOpen, s: "curso" }, logro: { icono: Award, s: "graduado" }, comunidad: { icono: MessageSquare, s: "sin-empezar" },
  oracion: { icono: HandHeart, s: "curso" }, curso: { icono: GraduationCap, s: "curso" }, evento: { icono: CalendarCheck, s: "al-dia" }, mensaje: { icono: Mail, s: "mirar" }, iglesia: { icono: Landmark, s: "mirar" },
};

/** «hace 5 min», «hace 3 h», «ayer», «hace 4 días» o la fecha. */
export function hacePoco(iso: string, ahora = Date.now()): string {
  const min = Math.max(0, Math.floor((ahora - Date.parse(iso)) / 60_000));
  if (min < 1) return "ahora mismo";
  if (min < 60) return `hace ${min} min`;
  if (min < 24 * 60) return `hace ${Math.floor(min / 60)} h`;
  const dias = Math.floor(min / 1440);
  return dias === 1 ? "ayer" : dias < 7 ? `hace ${dias} días` : new Date(iso).toLocaleDateString("es", { day: "numeric", month: "short" });
}

export function UltimosHechos({ hechos, alAbrir }: { hechos: Hecho[]; alAbrir: (h: Hecho) => void }) {
  const [grupo, setGrupo] = useState("todo");
  const [cuantos, setCuantos] = useState(8);
  const g = GRUPOS_HECHOS.find((x) => x.id === grupo) ?? GRUPOS_HECHOS[0];
  const suyos = g.tipos.length ? hechos.filter((h) => g.tipos.includes(h.tipo)) : hechos;
  return (
    <section className="ps-tarjeta" aria-label="Lo último que pasó" data-testid="ultimos-hechos">
      <TituloCuenta icono={History}>Lo último que pasó</TituloCuenta>
      <div className="ig-chips" role="group" aria-label="Qué ver">
        {GRUPOS_HECHOS.map((x) => {
          const n = x.tipos.length ? hechos.filter((h) => x.tipos.includes(h.tipo)).length : hechos.length;
          return <button key={x.id} type="button" aria-pressed={grupo === x.id} disabled={!n} onClick={() => { setGrupo(x.id); setCuantos(8); }} data-testid={`hechos-${x.id}`}>{x.texto}</button>;
        })}
      </div>
      {!suyos.length && <p className="py-3 text-sm text-muted-foreground">Todavía no hay nada por aquí.</p>}
      <ol className="ig-hechos">
        {suyos.slice(0, cuantos).map((h) => {
          const { icono: Icono, s } = DE_HECHO[h.tipo];
          return (
            <li key={h.id}>
              <button type="button" onClick={() => alAbrir(h)} data-testid={`hecho-${h.id}`}>
                <span className="ig-quien" data-s={s}>
                  {h.userId != null ? <FotoAlumno nombre={h.nombre} foto={h.foto} className="h-10 w-10 text-[13px]" /> : <em aria-hidden="true"><Icono /></em>}
                  {h.userId != null && <i aria-hidden="true"><Icono /></i>}
                </span>
                <span><b>{h.nombre}</b> {h.texto}<small><time dateTime={h.fecha} title={new Date(h.fecha).toLocaleString("es")}>{hacePoco(h.fecha)}</time></small></span>
              </button>
            </li>
          );
        })}
      </ol>
      {suyos.length > cuantos && <button type="button" className="ig-mas" onClick={() => setCuantos((c) => c + 16)} data-testid="hechos-mas">Ver más <ChevronDown aria-hidden="true" /></button>}
    </section>
  );
}

const DE_CITA: Record<TipoCita, { icono: LucideIcon; texto: string }> = {
  evento: { icono: CalendarCheck, texto: "Evento" }, clase: { icono: Video, texto: "Clase" }, oracion: { icono: HandHeart, texto: "Oración" }, grupo: { icono: Users, texto: "Grupo" },
};
/** «hoy», «mañana» o «en 6 días». */
function faltan(iso: string): string {
  const dia = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const n = Math.round((dia(new Date(iso)) - dia(new Date())) / 86_400_000);
  return n <= 0 ? "hoy" : n === 1 ? "mañana" : `en ${n} días`;
}

export function LoQueViene({ agenda, alCrear }: { agenda: Cita[]; alCrear: () => void }) {
  const [todas, setTodas] = useState(false);
  return (
    <section className="ps-tarjeta" aria-label="Lo que viene" data-testid="lo-que-viene">
      <TituloCuenta icono={CalendarCheck} nota={<button type="button" className="ig-enlace" onClick={alCrear} data-testid="viene-crear"><CalendarPlus aria-hidden="true" /> Evento</button>}>Lo que viene</TituloCuenta>
      {!agenda.length && <p className="text-sm text-muted-foreground">No hay eventos, clases ni reuniones de oración en los próximos 60 días.</p>}
      <ol className="ig-agenda">
        {agenda.slice(0, todas ? agenda.length : 4).map((c) => {
          const d = new Date(c.fecha);
          const { icono: Icono, texto } = DE_CITA[c.tipo];
          return (
            <li key={c.id}>
              <Link href={c.enlace} data-testid={`cita-${c.id}`}>
                <span className="ig-dia" aria-hidden="true"><b>{d.getDate()}</b>{d.toLocaleDateString("es", { month: "short" }).replace(".", "")}</span>
                <span>
                  <b>{c.titulo}</b>
                  <small><Icono aria-hidden="true" />{`${texto} · ${faltan(c.fecha)}, ${d.toLocaleTimeString("es", { hour: "numeric", minute: "2-digit", hour12: true })}`}</small>
                  {(c.lugar || !!c.van) && <small>{c.lugar && <><MapPin aria-hidden="true" />{c.lugar}</>}{!!c.van && <span className="ig-van"><Users aria-hidden="true" />{`${c.van} ${c.van === 1 ? "va" : "van"}`}</span>}</small>}
                </span>
                <ChevronRight aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ol>
      {agenda.length > 4 && !todas && <button type="button" className="ig-mas" onClick={() => setTodas(true)}>Ver las otras {agenda.length - 4} <ChevronDown aria-hidden="true" /></button>}
    </section>
  );
}
