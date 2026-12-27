// Oración (rediseñada el 26-dic-2026, pedido de Luis: «subdesarrolles, actualices, acomodes, mejores, reanimes»): el muro de
// peticiones y, a su lado, las reuniones de oración y la sala en vivo. Las reuniones las ve cualquiera; el muro, las cuentas
// aprobadas (server/prayer-wall.ts decide quién ve qué). Lo que se elige va en la dirección (?ver=respondidas), para que el
// botón atrás del teléfono vuelva un paso. Permisos de siempre: pedir y orar, cuentas aprobadas; programar una reunión,
// cualquier cuenta aprobada; editarla o borrarla, quien la creó o la Administración; abrir la sala en vivo, líderes y maestros.
// «Ora por alguien» del Inicio llega con /oracion#muro: la página baja sola hasta el muro (pedir oración queda arriba).
import { ChevronDown, Hourglass, HandHeart, Info, LogIn, PartyPopper, Radio, RefreshCw, UserPlus, UserRound, type LucideIcon } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import LiveRoom from "@/components/LiveRoom";
import { Cargando } from "@/components/admin/campos";
import "@/components/comunidad/comunidad.css";
import "@/components/oracion/oracion.css";
import { usePeticiones, useReuniones } from "@/components/oracion/api-oracion";
import { PedirOracion, TarjetaPeticion, type MiradaOracion } from "@/components/oracion/muro";
import { Reuniones } from "@/components/oracion/reuniones";
import { IniciarSala } from "@/components/comunidad/cita";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { useIdioma } from "@/idioma/contexto";
import { useLiveRoom } from "@/hooks/use-users";
import { loginUrl } from "@/lib/login-redirect";
import { useBajarAlAncla } from "@/lib/navegacion";
import { isTeacherOrAdminRole } from "@/lib/utils";

type Vista = "abiertas" | "respondidas" | "mias";
const VISTAS: { id: Vista; texto: string; icono: LucideIcon }[] = [
  { id: "abiertas", texto: "Por orar", icono: HandHeart },
  { id: "respondidas", texto: "Respondidas", icono: PartyPopper },
  { id: "mias", texto: "Mías", icono: UserRound },
];
const esVista = (v: string | null): v is Vista => VISTAS.some((x) => x.id === v);
const VACIO: Record<Vista, [string, string]> = {
  abiertas: ["No hay peticiones por orar", "Cuando alguien pida oración, aparecerá aquí. ¿Necesitas oración? Escríbela arriba."],
  respondidas: ["Todavía no hay peticiones respondidas", "Cuando Dios responda una petición, quien la pidió puede contarlo aquí."],
  mias: ["No has pedido oración", "Escribe arriba por qué quieres que oremos: los hermanos orarán contigo."],
};

export default function OracionPage() {
  useIdioma(); // las fechas («hace 5 minutos») se vuelven a escribir al cambiar la lengua
  const { user, isLoading } = useAuth();
  const [, navegar] = useLocation();
  const busca = useSearch();
  const pedida = new URLSearchParams(busca).get("ver");
  const ver: Vista = esVista(pedida) ? pedida : "abiertas";
  const miembro = !!user?.isActive;
  const mirada: MiradaOracion = { user: user ?? null, miembro };
  const peticiones = usePeticiones(miembro);
  const sala = useLiveRoom("prayer", "main");
  // con #muro baja cuando ya está lo que va encima del muro en el teléfono (la sala y las reuniones), para no quedar a medias
  const reuniones = useReuniones();
  useBajarAlAncla(miembro && !peticiones.isPending && !sala.isPending && !reuniones.isPending);
  const enVivo = !!sala.data?.isLive;
  const lider = !!user && isTeacherOrAdminRole(user.role);

  function ir(v: Vista) {
    navegar(v === "abiertas" ? "/oracion" : `/oracion?ver=${v}`, { replace: true });
  }

  const todas = peticiones.data ?? [];
  const deVista: Record<Vista, typeof todas> = {
    abiertas: todas.filter((p) => p.status === "abierta"),
    respondidas: todas.filter((p) => p.status === "respondida"),
    mias: todas.filter((p) => p.mine),
  };
  const lista = deVista[ver];
  // las de los demás por las que oró hoy: un empujón para orar por todas
  const deOtros = deVista.abiertas.filter((p) => !p.mine);
  const oradas = deOtros.filter((p) => p.prayedToday).length;
  const [vacio, queHacer] = VACIO[ver];

  const laSala = user && (
    <LiveRoom
      context="prayer"
      contextId="main"
      roomTitle="Sala de oración en vivo"
      canManage={lider}
      userName={user.displayName || user.username}
      userEmail={user.email ?? undefined}
      startLabel="Iniciar sala de oración"
      joinLabel="Unirse a la sala de oración"
      startDescription="Se creará una sala de video para la reunión de oración. Todos los usuarios recibirán una notificación."
      compact
    />
  );

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-4 sm:pt-7">
        <section className="pa pa-sitio ct or space-y-4" aria-label="Oración">
          <header className="ps-parte">
            <i aria-hidden="true"><HandHeart /></i>
            <div><h1 data-testid="text-prayer-title">Oración</h1><p>Pide oración, ora por los hermanos y únete a las reuniones de oración</p></div>
          </header>
          <div className="or-dos">
            <div className="or-principal">
              {enVivo && (
                laSala ? <div className="or-sala">{laSala}</div> : (
                  <Link href={loginUrl("/oracion")} className="or-en-vivo or-sala" data-testid="sala-en-vivo-visita">
                    <i aria-hidden="true"><Radio /></i>
                    <span><b>Hay una reunión de oración en vivo ahora</b><small>Entra con tu cuenta para unirte.</small></span>
                    <LogIn aria-hidden="true" />
                  </Link>
                )
              )}
              {!isLoading && (
                <div className="or-pedir">
                  {miembro ? (
                    <PedirOracion mirada={mirada} alPedir={() => ver === "respondidas" && ir("abiertas")} />
                  ) : user ? (
                    <div className="or-revision" data-testid="oracion-en-revision">
                      <i aria-hidden="true"><Hourglass /></i>
                      <div>
                        <b>Tu cuenta está en revisión</b>
                        <p>Cuando la Administración la apruebe podrás pedir oración y orar por los hermanos. Mientras tanto, ya puedes unirte a las reuniones de oración.</p>
                      </div>
                    </div>
                  ) : (
                    <Unete />
                  )}
                </div>
              )}
              {miembro && (
                <div id="muro" className="or-muro">
                  <nav className="mi-filtros" aria-label="Qué peticiones ver">
                    {VISTAS.map((v) => (
                      <button key={v.id} type="button" className="mi-filtro" data-puesto={ver === v.id || undefined} aria-pressed={ver === v.id} onClick={() => ir(v.id)} data-testid={`filtro-${v.id}`}>
                        <v.icono aria-hidden="true" />{v.texto}
                        {peticiones.data && <span className="or-cuenta">{deVista[v.id].length}</span>}
                      </button>
                    ))}
                  </nav>
                  {ver === "abiertas" && deOtros.length > 0 && (
                    <p className="or-hoy" data-todas={oradas === deOtros.length || undefined} data-testid="oraste-hoy">
                      <HandHeart aria-hidden="true" />
                      {oradas === deOtros.length ? (
                        <span>{deOtros.length === 1 ? "¡Hoy oraste por la petición de la comunidad! Gracias." : `¡Hoy oraste por las ${deOtros.length} peticiones! Gracias.`}</span>
                      ) : oradas === 0 ? (
                        <span>{deOtros.length === 1 ? "Hay 1 petición esperando tu oración." : `Hay ${deOtros.length} peticiones esperando tu oración.`}</span>
                      ) : (
                        <span>{`Hoy oraste por ${oradas} de ${deOtros.length} peticiones.`}</span>
                      )}
                      {oradas < deOtros.length && <i className="or-barra" aria-hidden="true"><i style={{ width: `${Math.round((oradas / deOtros.length) * 100)}%` }} /></i>}
                    </p>
                  )}
                  {peticiones.isLoading ? (
                    <Cargando que="el muro de oración" />
                  ) : peticiones.isError ? (
                    <div className="ct-vacio">
                      <RefreshCw aria-hidden="true" />
                      <b>No se pudo cargar el muro de oración.</b>
                      <p>{peticiones.error.message}</p>
                      <button type="button" className="ps-suave" onClick={() => peticiones.refetch()}>Probar otra vez</button>
                    </div>
                  ) : !lista.length ? (
                    <div className="ct-vacio" data-testid="prayer-empty">
                      <HandHeart aria-hidden="true" />
                      <b>{vacio}</b>
                      <p>{queHacer}</p>
                    </div>
                  ) : (
                    lista.map((p) => <TarjetaPeticion key={p.id} p={p} />)
                  )}
                </div>
              )}
            </div>
            <div className="or-lado">
              <Reuniones mirada={mirada} />
              {laSala && !enVivo && (lider ? (
                <IniciarSala
                  contexto="prayer"
                  titulo="Sala de oración en vivo"
                  detalle="Ábrela cuando quieras orar con los hermanos por video: se les avisa a todos."
                  tituloVentana="Iniciar sala de oración"
                  detalleVentana="Se creará una sala de video para la reunión de oración. Todos los usuarios recibirán una notificación."
                  nombre="Sala de oración en vivo"
                />
              ) : (
                <p className="or-sala-aviso"><Radio aria-hidden="true" />Cuando un líder abra la sala de oración en vivo, aparecerá aquí y te llegará un aviso.</p>
              ))}
              <details className="ct-normas or-como">
                <summary><Info aria-hidden="true" />Cómo funciona<ChevronDown aria-hidden="true" /></summary>
                <ul>
                  <li>Pide oración: elige el motivo y si la ve toda la comunidad o solo los líderes y maestros. Puedes pedirla sin tu nombre.</li>
                  <li>Cuando ores por una petición, toca «Oré por esto»: a quien la pidió le llega un aviso, sin nombres.</li>
                  <li>Cuando Dios responda, márcala como respondida y cuenta tu testimonio: se les avisa a quienes oraron.</li>
                  <li>Únete a las reuniones de oración por video o programa una: se les avisa a todos los miembros.</li>
                </ul>
                <p>Si ves algo que no debería estar, toca «Denunciar». <Link href="/terminos">Leer las normas</Link></p>
              </details>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

/** Para quien llega sin cuenta: qué es esto y cómo entrar. */
function Unete() {
  return (
    <section className="ct-unete" data-testid="card-unete">
      <HandHeart aria-hidden="true" />
      <h2>Oremos juntos</h2>
      <p>Pide oración y ora por los hermanos del ministerio. Crear una cuenta es gratis.</p>
      <div>
        <Link href="/registro"><UserPlus aria-hidden="true" />Crear cuenta gratis</Link>
        <Link href={loginUrl("/oracion")}><LogIn aria-hidden="true" />Iniciar sesión</Link>
      </div>
    </section>
  );
}
