// Eventos (rediseñada el 26-dic-2026): el próximo encuentro en grande con su cuenta regresiva y «¿Vas a ir?», los que siguen
// en una lista, los pasados plegados y la transmisión en vivo. Cada evento se abre en una ventana de lado (también con el
// enlace /eventos?ver=7, el que se comparte) y se puede agregar al calendario del teléfono. Publicar sigue como antes:
// cualquier cuenta aprobada, con la misma ventana del panel (sin borradores para quien no es de la Administración).
import { lazy, Suspense, useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { CalendarDays, CalendarHeart, CalendarRange, ChevronDown, ChevronRight, Hourglass, Info, LogIn, Plus, Radio, RefreshCw, UserPlus } from "lucide-react";
import LiveRoom from "@/components/LiveRoom";
import { Layout } from "@/components/layout";
import { Cargando } from "@/components/admin/campos";
import { IniciarSala } from "@/components/comunidad/cita";
import "@/components/comunidad/comunidad.css";
import { momentoDe, useEventos, type Evento } from "@/components/eventos/api-eventos";
import { DetalleEvento, Destacado, FilaEvento, type MiradaEventos } from "@/components/eventos/piezas";
import "@/components/eventos/eventos.css";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useLiveRoom } from "@/hooks/use-users";
import { useIdioma } from "@/idioma/contexto";
import { loginUrl } from "@/lib/login-redirect";
import { trasCerrarCapa } from "@/lib/navegacion";
import { isAdminRole } from "@/lib/utils";

// la misma ventana del panel: se carga solo al publicar o editar
const VentanaEvento = lazy(() => import("@/components/admin/sitio/ventana-evento").then((m) => ({ default: m.VentanaEvento })));

export default function Eventos() {
  useIdioma(); // las fechas se vuelven a escribir al cambiar la lengua
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const eventos = useEventos();
  const sala = useLiveRoom("event", "main");
  const enVivo = !!sala.data?.isLive;
  const admin = isAdminRole(user?.role);
  const miembro = !!user?.isActive;
  const mirada: MiradaEventos = { user: user ?? null, miembro, admin };
  const [abierto, setAbierto] = useState<number | null>(null);
  const [editando, setEditando] = useState<Evento | "nuevo" | null>(null);

  // el enlace de un evento (/eventos?ver=7: el que se comparte y el del calendario) abre sus detalles
  const [, navegar] = useLocation();
  const busca = useSearch();
  const pedido = Number(new URLSearchParams(busca).get("ver")) || null;
  useEffect(() => {
    if (!pedido || !eventos.data) return;
    navegar("/eventos", { replace: true });
    if (eventos.data.some((e) => e.id === pedido && e.isPublished)) setAbierto(pedido);
    else toast({ title: "Ese evento ya no está publicado", description: "Mira los que vienen." });
  }, [pedido, eventos.data, navegar, toast]);

  const ahora = Date.now();
  // los borradores se ven solo en el panel
  const publicados = (eventos.data ?? []).filter((e) => e.isPublished).map((e) => ({ e, m: momentoDe(e, ahora) }));
  const fecha = (e: Evento) => new Date(e.eventDate).getTime();
  const vienen = publicados.filter((x) => x.m !== "pasado").sort((a, b) => fecha(a.e) - fecha(b.e));
  const pasados = publicados.filter((x) => x.m === "pasado").sort((a, b) => fecha(b.e) - fecha(a.e));
  const [primero, ...resto] = vienen;
  const uno = (eventos.data ?? []).find((e) => e.id === abierto) ?? null;

  const laSala = user && (
    <LiveRoom
      context="event"
      contextId="main"
      roomTitle="Transmisión en vivo"
      canManage={admin}
      userName={user.displayName || user.username}
      userEmail={user.email ?? undefined}
      startLabel="Iniciar transmisión del evento"
      joinLabel="Unirse a la transmisión"
      startDescription="Se creará una sala de video para transmitir el evento. Todos los usuarios recibirán una notificación."
      compact
    />
  );

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-4 sm:pt-7">
        <section className="pa pa-sitio ct ev space-y-4" aria-label="Eventos">
          <header className="ps-parte">
            <i aria-hidden="true"><CalendarDays /></i>
            <div><h1 data-testid="text-eventos-title">Eventos</h1><p>Encuentros, retiros, vigilias y campañas del ministerio</p></div>
          </header>
          <div className="ev-acciones">
            {miembro && (
              <button type="button" className="ps-boton" onClick={() => setEditando("nuevo")} data-testid="button-create-event">
                <Plus aria-hidden="true" />Publicar un evento
              </button>
            )}
            <Link href="/calendario" className="ps-suave" data-testid="ir-al-calendario"><CalendarRange aria-hidden="true" />Calendario</Link>
          </div>
          <div className="ev-dos">
            <div className="ev-principal">
              {enVivo && (
                laSala ? <div className="ev-sala">{laSala}</div> : (
                  <Link href={loginUrl("/eventos")} className="ev-en-vivo" data-testid="evento-en-vivo-visita">
                    <i aria-hidden="true"><Radio /></i>
                    <span><b>Hay una transmisión en vivo ahora</b><small>Entra con tu cuenta para unirte.</small></span>
                    <LogIn aria-hidden="true" />
                  </Link>
                )
              )}
              {eventos.isLoading ? (
                <Cargando que="los eventos" />
              ) : eventos.isError ? (
                <div className="ct-vacio">
                  <RefreshCw aria-hidden="true" />
                  <b>No se pudieron cargar los eventos.</b>
                  <p>{eventos.error.message}</p>
                  <button type="button" className="ps-suave" onClick={() => eventos.refetch()}>Probar otra vez</button>
                </div>
              ) : primero ? (
                <Destacado e={primero.e} m={primero.m} mirada={mirada} alAbrir={() => setAbierto(primero.e.id)} />
              ) : (
                <div className="ct-vacio ev-vacio" data-testid="eventos-vacio">
                  <CalendarHeart aria-hidden="true" />
                  <b>No hay eventos anunciados por ahora</b>
                  <p>Cuando se anuncie un encuentro, un retiro o una vigilia, saldrá aquí y en el calendario, y te llegará un aviso.</p>
                  {miembro && <button type="button" className="ps-boton" onClick={() => setEditando("nuevo")}><Plus aria-hidden="true" />Publicar un evento</button>}
                </div>
              )}
              {resto.length > 0 && (
                <section className="ev-vienen" aria-labelledby="ev-vienen-t">
                  <h2 id="ev-vienen-t" className="ev-h2">También viene</h2>
                  <ul className="ev-lista">
                    {resto.map(({ e, m }) => <FilaEvento key={e.id} e={e} m={m} conCuenta={!!user} alAbrir={() => setAbierto(e.id)} />)}
                  </ul>
                </section>
              )}
              {pasados.length > 0 && (
                <details className="ev-pasados">
                  <summary>{pasados.length === 1 ? "1 evento pasado" : `${pasados.length} eventos pasados`}<ChevronDown aria-hidden="true" /></summary>
                  <ul className="ev-lista">
                    {pasados.map(({ e, m }) => <FilaEvento key={e.id} e={e} m={m} conCuenta={!!user} alAbrir={() => setAbierto(e.id)} />)}
                  </ul>
                </details>
              )}
            </div>
            <div className="ev-lado">
              {!isLoading && !user && (
                <div className="ev-unete" data-testid="eventos-unete">
                  <b>Avisa que vas y recibe recordatorios</b>
                  <p>Con tu cuenta gratis confirmas tu asistencia y te llega un aviso antes de cada evento.</p>
                  <div>
                    <Link href="/registro" className="ps-boton"><UserPlus aria-hidden="true" />Crear cuenta gratis</Link>
                    <Link href={loginUrl("/eventos")} className="ps-suave"><LogIn aria-hidden="true" />Entrar</Link>
                  </div>
                </div>
              )}
              {user && !miembro && (
                <p className="ev-nota" data-testid="eventos-en-revision">
                  <Hourglass aria-hidden="true" />Tu cuenta está en revisión: ya puedes avisar que vas, y cuando la aprueben podrás publicar eventos.
                </p>
              )}
              {laSala && !enVivo && admin && (
                <IniciarSala
                  contexto="event"
                  titulo="Transmisión en vivo"
                  detalle="Abre la sala de video del evento cuando empiece: se les avisa a todos."
                  tituloVentana="Iniciar transmisión del evento"
                  detalleVentana="Se creará una sala de video para transmitir el evento. Todos los usuarios recibirán una notificación."
                  nombre="Transmisión en vivo"
                />
              )}
              <Link href="/calendario" className="ev-ir" data-testid="tarjeta-calendario">
                <i aria-hidden="true"><CalendarRange /></i>
                <span><b>Calendario del ministerio</b><small>Eventos, reuniones de oración y clases en un solo lugar.</small></span>
                <ChevronRight aria-hidden="true" />
              </Link>
              <details className="ct-normas ev-como">
                <summary><Info aria-hidden="true" />Cómo funciona<ChevronDown aria-hidden="true" /></summary>
                <ul>
                  <li>Toca un evento para ver el día, la hora, el lugar y el enlace si es por internet.</li>
                  <li>Avisa si vas con «Asistiré»: te queda un recordatorio en tus avisos.</li>
                  <li>«Agregar a mi calendario» lo guarda en el calendario de tu teléfono, y «Compartir» manda el enlace por WhatsApp o donde quieras.</li>
                  <li>Cualquier miembro puede publicar un evento: se les avisa a todos.</li>
                </ul>
              </details>
            </div>
          </div>
        </section>
      </div>
      {uno && (
        <DetalleEvento
          e={uno}
          mirada={mirada}
          alCerrar={() => setAbierto(null)}
          // la ventana de los detalles se cierra con su botón y la del formulario se abre cuando ya salió del historial
          alEditar={() => trasCerrarCapa(() => setEditando(uno))}
        />
      )}
      {editando && (
        <Suspense fallback={null}>
          <VentanaEvento
            evento={editando === "nuevo" ? null : editando}
            sinBorrador={!admin}
            alCerrar={() => setEditando(null)}
            alGuardar={(id) => trasCerrarCapa(() => setAbierto(id))}
          />
        </Suspense>
      )}
    </Layout>
  );
}
