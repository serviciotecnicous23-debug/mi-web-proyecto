// La comunidad (rediseñada el 26-dic-2026, pedido de Luis: «subdesarrolla esa área… innovando todo»): el muro de los hermanos,
// con el tipo de cada publicación (mensaje, testimonio, estudio, pregunta y los anuncios de la Administración), el «Amén», las
// fijadas arriba, los comentarios, el enlace de cada publicación para compartirla (?p=12) y el enlace para invitar. Lo que se
// elige va en la dirección (?tipo=testimonio), para que el botón atrás del teléfono vuelva un paso y se pueda compartir.
// Leer es abierto; escribir, comentar y decir «Amén» piden una cuenta aprobada (las que están en revisión solo leen).
import { useEffect } from "react";
import { ChevronDown, ChevronRight, HandHeart, LayoutList, LogIn, MessagesSquare, RefreshCw, ShieldCheck, UserPlus } from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { TIPOS_PUBLICACION, esTipo, type TipoPublicacion } from "@shared/comunidad";
import { administraWeb } from "@shared/roles";
import { Cargando } from "@/components/admin/campos";
import "@/components/comunidad/comunidad.css";
import { useMuro, usePublicacion } from "@/components/comunidad/api-comunidad";
import { Escribir } from "@/components/comunidad/escribir";
import { Invitar } from "@/components/comunidad/invitar";
import { ICONO_TIPO, TarjetaPublicacion, type Mirada } from "@/components/comunidad/publicacion";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";

const VACIO: Record<TipoPublicacion | "todo", [string, string]> = {
  todo: ["Todavía no hay publicaciones", "Sé el primero en compartir un mensaje con la comunidad."],
  mensaje: ["Todavía no hay mensajes", "Un saludo, una palabra de ánimo o algo que quieras compartir con los hermanos."],
  testimonio: ["Todavía no hay testimonios", "Cuenta lo que Dios hizo en tu vida: tu testimonio anima a los demás."],
  estudio: ["Todavía no hay estudios ni prédicas", "Una prédica, un estudio bíblico o el enlace de un video de YouTube, Facebook, Instagram o TikTok."],
  pregunta: ["Todavía no hay preguntas", "Pregunta algo de la Biblia o de la vida cristiana: los hermanos te ayudan."],
  anuncio: ["Todavía no hay anuncios", "Aquí salen los avisos del ministerio para toda la comunidad."],
};

export default function Comunidad() {
  const { user, isLoading } = useAuth();
  const [, navegar] = useLocation();
  const busca = useSearch();
  const q = new URLSearchParams(busca);
  const tipo = esTipo(q.get("tipo")) ? (q.get("tipo") as TipoPublicacion) : null;
  const pid = /^\d{1,9}$/.test(q.get("p") ?? "") ? Number(q.get("p")) : null;
  const miembro = !!user?.isActive;
  const mirada: Mirada = { user: user ?? null, miembro, administra: miembro && administraWeb(user?.role) };
  const muro = useMuro(tipo);
  const una = usePublicacion(pid);

  /** Cambia lo que se ve sin sumar un paso al botón atrás. */
  function ir(cambio: { tipo?: TipoPublicacion | null; p?: null }) {
    const n = new URLSearchParams(busca);
    if ("tipo" in cambio) {
      if (cambio.tipo) n.set("tipo", cambio.tipo);
      else n.delete("tipo");
    }
    if ("p" in cambio) n.delete("p");
    const s = n.toString();
    navegar(s ? `/comunidad?${s}` : "/comunidad", { replace: true });
  }

  // la que alguien compartió se ve arriba, al llegar
  useEffect(() => {
    if (pid) window.scrollTo({ top: 0 });
  }, [pid]);

  const fijadas = muro.data?.pages[0]?.fijadas ?? [];
  const lista = (muro.data?.pages ?? []).flatMap((m) => m.publicaciones);
  const todas = [...fijadas, ...lista].filter((p) => p.id !== pid);
  const [vacio, queHacer] = VACIO[tipo ?? "todo"];
  const IconoVacio = tipo ? ICONO_TIPO[tipo] : MessagesSquare;

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-4 sm:pt-7">
        <section className="pa pa-sitio ct space-y-4" aria-label="Comunidad">
          <header className="ps-parte">
            <i aria-hidden="true"><MessagesSquare /></i>
            <div><h1 data-testid="text-community-title">Comunidad</h1><p>Testimonios, estudios, preguntas y mensajes de los hermanos del ministerio</p></div>
          </header>
          <div className="ct-dos">
            <div className="ct-principal">
              {pid && (
                <section className="ct-compartida" aria-label="La publicación que te compartieron">
                  <header>
                    <p>Te compartieron esta publicación</p>
                    <button type="button" className="ps-suave" onClick={() => ir({ p: null })}>Ver toda la comunidad</button>
                  </header>
                  {una.isLoading ? <Cargando que="la publicación" />
                    : una.data ? <TarjetaPublicacion p={una.data} mirada={mirada} destacada />
                    : <div className="ct-vacio"><MessagesSquare aria-hidden="true" /><b>Esta publicación ya no está.</b><p>Quizás la borró quien la escribió.</p></div>}
                </section>
              )}
              {!isLoading && (miembro || !user) && (
                <div className="ct-escribir">{miembro ? <Escribir mirada={mirada} alPublicar={(t) => { if (tipo && tipo !== t) ir({ tipo: null }); }} /> : <Unete />}</div>
              )}
              <div className="ct-muro">
                <nav className="mi-filtros" aria-label="Qué publicaciones ver">
                  <button type="button" className="mi-filtro" data-tipo="todo" data-puesto={!tipo || undefined} aria-pressed={!tipo} onClick={() => ir({ tipo: null })} data-testid="filtro-todo">
                    <LayoutList aria-hidden="true" />Todo
                  </button>
                  {TIPOS_PUBLICACION.map((t) => {
                    const Icono = ICONO_TIPO[t.id];
                    return (
                      <button key={t.id} type="button" className="mi-filtro" data-tipo={t.id} data-puesto={tipo === t.id || undefined} aria-pressed={tipo === t.id} onClick={() => ir({ tipo: t.id })} data-testid={`filtro-${t.id}`}>
                        <Icono aria-hidden="true" />{t.plural}
                      </button>
                    );
                  })}
                </nav>
                {muro.isLoading ? <Cargando que="la comunidad" />
                  : muro.isError ? (
                    <div className="ct-vacio">
                      <RefreshCw aria-hidden="true" />
                      <b>No se pudo cargar la comunidad.</b>
                      <p>{muro.error.message}</p>
                      <button type="button" className="ps-suave" onClick={() => muro.refetch()}>Probar otra vez</button>
                    </div>
                  )
                  : !todas.length ? (pid && una.data ? null : (
                    <div className="ct-vacio" data-testid="community-empty">
                      <IconoVacio aria-hidden="true" />
                      <b>{vacio}</b>
                      <p>{queHacer}</p>
                    </div>
                  ))
                  : (
                    <>
                      {todas.map((p) => <TarjetaPublicacion key={p.id} p={p} mirada={mirada} />)}
                      {muro.hasNextPage ? (
                        <button type="button" className="ps-suave ct-ver-mas" disabled={muro.isFetchingNextPage} onClick={() => muro.fetchNextPage()} data-testid="button-ver-mas">
                          {muro.isFetchingNextPage ? "Cargando…" : "Ver más publicaciones"}
                        </button>
                      ) : lista.length > 6 ? <p className="ct-fin">No hay más publicaciones.</p> : null}
                    </>
                  )}
              </div>
            </div>
            <div className="ct-lado">
              {miembro && <Invitar />}
              <Link href="/oracion" className="ct-oracion" data-testid="link-oracion">
                <i aria-hidden="true"><HandHeart /></i>
                <span><b>¿Necesitas oración?</b><small>Pídela en el muro de oración: los hermanos oran por ti.</small></span>
                <ChevronRight aria-hidden="true" />
              </Link>
              <details className="ct-normas">
                <summary><ShieldCheck aria-hidden="true" />Normas de la comunidad<ChevronDown aria-hidden="true" /></summary>
                <p>Trátense con respeto y con amor. No se permite:</p>
                <ul>
                  <li>Insultos, acoso, amenazas, odio o discriminación.</li>
                  <li>Engaños, estafas, cadenas o publicidad (ventas, negocios, pedidos de dinero).</li>
                  <li>Publicar datos personales de otras personas sin su permiso.</li>
                </ul>
                <p>Si ves algo que no debería estar, toca «Denunciar». <Link href="/terminos">Leer todas las normas</Link></p>
              </details>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

/** Para quien llega sin cuenta (desde una red social, por ejemplo): qué es esto y cómo entrar. */
function Unete() {
  return (
    <section className="ct-unete" data-testid="card-unete">
      <MessagesSquare aria-hidden="true" />
      <h2>Únete a la comunidad del ministerio</h2>
      <p>Comparte testimonios y estudios, comenta y di «Amén» con los hermanos. Crear una cuenta es gratis.</p>
      <div>
        <Link href="/registro"><UserPlus aria-hidden="true" />Crear cuenta gratis</Link>
        <Link href={loginUrl("/comunidad")}><LogIn aria-hidden="true" />Iniciar sesión</Link>
      </div>
    </section>
  );
}
