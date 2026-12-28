// El calendario del ministerio (rediseñado el 26-dic-2026): el mes con un punto de color por cada clase de actividad (eventos,
// reuniones de oración y clases), lo del día que se toca y lo que viene. Cada actividad lleva su icono y su nombre (el color
// solo ayuda) y abre su página: el evento o la reunión con sus detalles, la clase en su aula.
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { CalendarDays, CalendarHeart, ChevronLeft, ChevronRight, GraduationCap, HandHeart, Layers, MapPin, type LucideIcon } from "lucide-react";
import { Layout } from "@/components/layout";
import { Cargando } from "@/components/admin/campos";
import "@/components/comunidad/comunidad.css";
import { esEnLinea } from "@/components/eventos/api-eventos";
import "@/components/eventos/calendario.css";
import { useIdioma } from "@/idioma/contexto";
import { localeFechas } from "@/idioma/fechas";
import { pedir } from "@/lib/pedir";

type Tipo = "evento" | "oracion" | "sesion";
type Actividad = { type: Tipo; id: number; title: string; date: string | null; endDate?: string | null; location?: string | null; link?: string };

const TIPOS: Record<Tipo, { texto: string; uno: string; icono: LucideIcon }> = {
  evento: { texto: "Eventos", uno: "Evento", icono: CalendarHeart },
  oracion: { texto: "Oración", uno: "Reunión de oración", icono: HandHeart },
  sesion: { texto: "Clases", uno: "Clase", icono: GraduationCap },
};
const ORDEN: Tipo[] = ["evento", "oracion", "sesion"];

/** A dónde lleva cada actividad: el evento y la reunión se abren con sus detalles. */
const enlaceDe = (a: Actividad) => (a.type === "evento" ? `/eventos?ver=${a.id}` : a.type === "oracion" ? `/oracion?reunion=${a.id}` : a.link || "/capacitaciones");

const loc = () => localeFechas?.code;
const inicioDelDia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const mismoDia = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const claveDia = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const hora = (f: string) => new Date(f).toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit" });

export default function CalendarioPage() {
  useIdioma(); // los nombres de los meses y los días se vuelven a escribir al cambiar la lengua
  const hoy = inicioDelDia(new Date());
  const [mes, setMes] = useState(() => new Date(hoy.getFullYear(), hoy.getMonth(), 1));
  const [elegido, setElegido] = useState(hoy);
  const [tipo, setTipo] = useState<Tipo | "todo">("todo");
  const actividades = useQuery({ queryKey: ["/api/calendar/events"], queryFn: () => pedir<Actividad[]>("GET", "/api/calendar/events") });

  const visibles = useMemo(
    () => (actividades.data ?? []).filter((a) => a.date && (tipo === "todo" || a.type === tipo)).sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime()),
    [actividades.data, tipo],
  );
  const porDia = useMemo(() => {
    const m = new Map<string, Actividad[]>();
    for (const a of visibles) {
      const k = claveDia(new Date(a.date!));
      m.set(k, [...(m.get(k) ?? []), a]);
    }
    return m;
  }, [visibles]);

  // la cuadrícula del mes, empezando el lunes
  const dias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const antes = (mes.getDay() + 6) % 7;
  const celdas: (Date | null)[] = [...Array(antes).fill(null), ...Array.from({ length: dias }, (_, i) => new Date(mes.getFullYear(), mes.getMonth(), i + 1))];
  while (celdas.length % 7) celdas.push(null);
  const nombresDias = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(loc(), { weekday: "short" }).replace(".", ""));
  const nombreMes = mes.toLocaleDateString(loc(), { month: "long", year: "numeric" });
  const esEsteMes = mes.getFullYear() === hoy.getFullYear() && mes.getMonth() === hoy.getMonth();

  const delDia = porDia.get(claveDia(elegido)) ?? [];
  const ahora = Date.now();
  const vienen = visibles.filter((a) => new Date(a.date!).getTime() >= ahora - 60 * 60 * 1000).slice(0, 8);
  // agrupadas por día: «Hoy», «Mañana», «jue, 31 dic»
  const grupos: { clave: string; dia: Date; lista: Actividad[] }[] = [];
  for (const a of vienen) {
    const dia = inicioDelDia(new Date(a.date!));
    const clave = claveDia(dia);
    const g = grupos.find((x) => x.clave === clave);
    if (g) g.lista.push(a);
    else grupos.push({ clave, dia, lista: [a] });
  }
  const manana = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);

  function mover(n: number) {
    setMes((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));
  }
  function irAHoy() {
    setMes(new Date(hoy.getFullYear(), hoy.getMonth(), 1));
    setElegido(hoy);
  }

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-4 sm:pt-7">
        <section className="pa pa-sitio ct cal space-y-4" aria-label="Calendario">
          <header className="ps-parte">
            <i aria-hidden="true"><CalendarDays /></i>
            <div><h1 data-testid="text-calendario-title">Calendario</h1><p>Eventos, reuniones de oración y clases del ministerio en un solo lugar</p></div>
          </header>
          <nav className="mi-filtros" aria-label="Qué ver">
            <button type="button" className="mi-filtro" data-puesto={tipo === "todo" || undefined} aria-pressed={tipo === "todo"} onClick={() => setTipo("todo")} data-testid="cal-filtro-todo">
              <Layers aria-hidden="true" />Todo
            </button>
            {ORDEN.map((t) => {
              const T = TIPOS[t];
              return (
                <button key={t} type="button" className="mi-filtro" data-tipo={t} data-puesto={tipo === t || undefined} aria-pressed={tipo === t} onClick={() => setTipo(t)} data-testid={`cal-filtro-${t}`}>
                  <T.icono aria-hidden="true" />{T.texto}
                </button>
              );
            })}
          </nav>
          <div className="cal-dos">
            <section className="cal-mes" aria-label={nombreMes}>
              <header>
                <button type="button" onClick={() => mover(-1)} aria-label="Mes anterior" data-testid="cal-anterior"><ChevronLeft aria-hidden="true" /></button>
                <h2 data-testid="cal-nombre-mes">{nombreMes}</h2>
                {!esEsteMes && <button type="button" className="cal-hoy" onClick={irAHoy} data-testid="cal-hoy">Hoy</button>}
                <button type="button" onClick={() => mover(1)} aria-label="Mes siguiente" data-testid="cal-siguiente"><ChevronRight aria-hidden="true" /></button>
              </header>
              <div className="cal-cuadro">
                {nombresDias.map((d) => <span key={d} className="cal-sem" aria-hidden="true">{d}</span>)}
                {celdas.map((d, i) => {
                  if (!d) return <span key={`v${i}`} className="cal-vacia" aria-hidden="true" />;
                  const suyas = porDia.get(claveDia(d)) ?? [];
                  const tipos = ORDEN.filter((t) => suyas.some((a) => a.type === t));
                  const etiqueta = `${d.toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" })}${suyas.length ? `: ${suyas.length === 1 ? "1 actividad" : `${suyas.length} actividades`}` : ""}`;
                  return (
                    <button
                      key={d.getDate()}
                      type="button"
                      className="cal-dia"
                      data-hoy={mismoDia(d, hoy) || undefined}
                      data-elegido={mismoDia(d, elegido) || undefined}
                      data-pasado={d < hoy || undefined}
                      aria-pressed={mismoDia(d, elegido)}
                      aria-current={mismoDia(d, hoy) ? "date" : undefined}
                      aria-label={etiqueta}
                      onClick={() => setElegido(d)}
                      data-testid={`cal-dia-${d.getDate()}`}
                    >
                      <b>{d.getDate()}</b>
                      {tipos.length > 0 && <span className="cal-puntos" aria-hidden="true">{tipos.map((t) => <i key={t} data-tipo={t} />)}</span>}
                    </button>
                  );
                })}
              </div>
              <ul className="cal-leyenda" aria-label="Qué es cada color">
                {ORDEN.map((t) => <li key={t} data-tipo={t}><i aria-hidden="true" />{TIPOS[t].texto}</li>)}
              </ul>
            </section>
            <div className="cal-lado">
              <section className="cal-caja" aria-labelledby="cal-dia-t" data-testid="cal-dia-elegido">
                <h2 id="cal-dia-t">
                  {mismoDia(elegido, hoy) && <span className="cal-chip">Hoy</span>}
                  <span className="cal-fecha">{elegido.toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" })}</span>
                </h2>
                {actividades.isLoading ? (
                  <Cargando que="el calendario" />
                ) : !actividades.data ? (
                  // sin respuesta no se dice «nada programado»
                  <div className="cal-nada" role="alert">
                    <p>No se pudo cargar el calendario. Revisa tu conexión e inténtalo otra vez.</p>
                    <button type="button" className="ps-suave mt-3" onClick={() => void actividades.refetch()}>Probar otra vez</button>
                  </div>
                ) : delDia.length ? (
                  <ul className="cal-lista">{delDia.map((a) => <Fila key={`${a.type}-${a.id}`} a={a} />)}</ul>
                ) : (
                  <p className="cal-nada">Nada programado este día.</p>
                )}
              </section>
              <section className="cal-caja" aria-labelledby="cal-vienen-t" data-testid="cal-lo-que-viene">
                <h2 id="cal-vienen-t">Lo que viene</h2>
                {!actividades.data ? null : grupos.length ? (
                  <ul className="cal-grupos">
                    {grupos.map((g) => (
                      <li key={g.clave}>
                        <p className="cal-cuando">
                          {mismoDia(g.dia, hoy) ? "Hoy" : mismoDia(g.dia, manana) ? "Mañana" : <span className="cal-fecha">{g.dia.toLocaleDateString(loc(), { weekday: "long", day: "numeric", month: "long" })}</span>}
                        </p>
                        <ul className="cal-lista">{g.lista.map((a) => <Fila key={`${a.type}-${a.id}`} a={a} />)}</ul>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="cal-nada">
                    No hay nada programado por ahora. <Link href="/eventos">Ver los eventos</Link>
                  </p>
                )}
              </section>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

/** Una actividad: su clase con icono y su nombre, su hora y, si tiene, el lugar. */
function Fila({ a }: { a: Actividad }) {
  const T = TIPOS[a.type] ?? TIPOS.evento;
  return (
    <li>
      <Link href={enlaceDe(a)} className="cal-fila" data-tipo={a.type} data-testid={`cal-actividad-${a.type}-${a.id}`}>
        <i aria-hidden="true"><T.icono /></i>
        <span>
          <b data-no-traducir>{a.title}</b>
          <small>
            <span>{T.uno}</span>
            <span>{hora(a.date!)}</span>
          </small>
          {a.location && <small className="cal-lugar"><MapPin aria-hidden="true" />{esEnLinea(a.location) ? <span>En línea</span> : <span data-no-traducir>{a.location}</span>}</small>}
        </span>
        <ChevronRight aria-hidden="true" />
      </Link>
    </li>
  );
}
