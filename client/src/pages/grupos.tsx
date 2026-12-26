// Grupos (rediseñada el 26-dic-2026): los grupos pequeños que se reúnen cada semana. Arriba «Tus grupos», después los demás
// para elegir, cada uno con su día, su hora, su lugar y cuántos son. Cada grupo se abre en su propia vista
// (/grupos?grupo=3, el enlace que se comparte) con su conversación, sus reuniones y sus miembros. Abrir un grupo y
// programar sus reuniones sigue como antes: los maestros y la Administración (lo decide el servidor); unirse, cualquier
// cuenta aprobada.
import { useEffect, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { ChevronDown, ChevronRight, Hourglass, Info, LogIn, Mail, Plus, RefreshCw, UserPlus, UsersRound } from "lucide-react";
import { Layout } from "@/components/layout";
import { Cargando } from "@/components/admin/campos";
import "@/components/comunidad/comunidad.css";
import "@/components/eventos/eventos.css";
import { useGrupos, useMisGrupos, type Grupo } from "@/components/grupos/api-grupos";
import { FormularioGrupo, TarjetaGrupo, type MiradaGrupos } from "@/components/grupos/piezas";
import { VistaGrupo } from "@/components/grupos/vista-grupo";
import "@/components/grupos/grupos.css";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useIdioma } from "@/idioma/contexto";
import { loginUrl } from "@/lib/login-redirect";
import { trasCerrarCapa } from "@/lib/navegacion";
import { isAdminRole, isTeacherOrAdminRole } from "@/lib/utils";

export default function GruposPage() {
  useIdioma(); // las horas y las fechas se vuelven a escribir al cambiar la lengua
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const grupos = useGrupos();
  const mios = useMisGrupos(!!user);
  const miembro = !!user?.isActive;
  const mirada: MiradaGrupos = { user: user ?? null, miembro, admin: isAdminRole(user?.role), abre: miembro && isTeacherOrAdminRole(user?.role) };
  const [editando, setEditando] = useState<Grupo | "nuevo" | null>(null);

  // el grupo abierto va en la dirección (/grupos?grupo=3): se comparte, y «Volver» regresa a la lista
  const [, navegar] = useLocation();
  const busca = useSearch();
  const pedido = Number(new URLSearchParams(busca).get("grupo")) || null;
  const lista = grupos.data ?? [];
  const misIds = new Set(mios.data ?? []);
  const abierto = pedido ? lista.find((g) => g.id === pedido) ?? null : null;
  const abrir = (id: number) => navegar(`/grupos?grupo=${id}`);

  useEffect(() => {
    if (!pedido || !grupos.data || grupos.data.some((g) => g.id === pedido)) return;
    navegar("/grupos", { replace: true });
    toast({ title: "Ese grupo ya no está", description: "Mira los grupos que hay." });
  }, [pedido, grupos.data, navegar, toast]);
  // al abrir un grupo, desde arriba (al volver, la lista queda donde estaba: lo hace «Volver»)
  useEffect(() => {
    if (pedido) window.scrollTo({ top: 0 });
  }, [pedido]);

  const misGrupos = lista.filter((g) => misIds.has(g.id));
  const otros = lista.filter((g) => !misIds.has(g.id));
  const nuevo = editando === "nuevo";

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-4 sm:pt-7">
        <section className="pa pa-sitio ct gr space-y-4" aria-label="Grupos">
          {abierto ? (
            <VistaGrupo
              g={abierto}
              mio={misIds.has(abierto.id)}
              mirada={mirada}
              alEditar={() => setEditando(abierto)}
              alSalir={() => {
                navegar("/grupos", { replace: true });
                window.scrollTo({ top: 0 });
              }}
            />
          ) : (
            <>
              <header className="ps-parte">
                <i aria-hidden="true"><UsersRound /></i>
                <div><h1 data-testid="text-grupos-title">Grupos</h1><p>Grupos pequeños que se reúnen cada semana para crecer juntos</p></div>
              </header>
              {mirada.abre && (
                <div className="ev-acciones">
                  <button type="button" className="ps-boton" onClick={() => setEditando("nuevo")} data-testid="abrir-un-grupo">
                    <Plus aria-hidden="true" />Abrir un grupo
                  </button>
                </div>
              )}
              <div className="ev-dos">
                <div className="ev-principal">
                  {grupos.isLoading || (pedido && !grupos.isError) ? (
                    <Cargando que="los grupos" />
                  ) : grupos.isError ? (
                    <div className="ct-vacio">
                      <RefreshCw aria-hidden="true" />
                      <b>No se pudieron cargar los grupos.</b>
                      <p>{grupos.error.message}</p>
                      <button type="button" className="ps-suave" onClick={() => grupos.refetch()}>Probar otra vez</button>
                    </div>
                  ) : lista.length === 0 ? (
                    <div className="ct-vacio ev-vacio" data-testid="grupos-vacio">
                      <UsersRound aria-hidden="true" />
                      <b>Todavía no hay grupos abiertos</b>
                      <p>Los grupos pequeños se reúnen cada semana, en una casa o por internet, para estudiar la Palabra, orar y acompañarse.</p>
                      {mirada.abre ? (
                        <button type="button" className="ps-boton" onClick={() => setEditando("nuevo")}><Plus aria-hidden="true" />Abrir el primer grupo</button>
                      ) : miembro ? (
                        <Link href="/contacto" className="ps-suave"><Mail aria-hidden="true" />Quiero dirigir un grupo</Link>
                      ) : null}
                    </div>
                  ) : (
                    <>
                      {misGrupos.length > 0 && (
                        <section className="gr-seccion" aria-labelledby="gr-mios-t">
                          <h2 id="gr-mios-t" className="ev-h2">Tus grupos</h2>
                          <ul className="gr-lista">
                            {misGrupos.map((g) => <TarjetaGrupo key={g.id} g={g} mio mirada={mirada} alAbrir={() => abrir(g.id)} />)}
                          </ul>
                        </section>
                      )}
                      {otros.length > 0 && (
                        <section className="gr-seccion" aria-labelledby="gr-otros-t">
                          <h2 id="gr-otros-t" className="ev-h2">{misGrupos.length ? "Otros grupos" : "Elige tu grupo"}</h2>
                          <ul className="gr-lista">
                            {otros.map((g) => <TarjetaGrupo key={g.id} g={g} mio={false} mirada={mirada} alAbrir={() => abrir(g.id)} />)}
                          </ul>
                        </section>
                      )}
                    </>
                  )}
                </div>
                <div className="ev-lado">
                  {!isLoading && !user && (
                    <div className="ev-unete" data-testid="grupos-unete">
                      <b>Únete a un grupo</b>
                      <p>Con tu cuenta gratis entras a un grupo, conversas con ellos y te enteras de cada reunión.</p>
                      <div>
                        <Link href="/registro" className="ps-boton"><UserPlus aria-hidden="true" />Crear cuenta gratis</Link>
                        <Link href={loginUrl("/grupos")} className="ps-suave"><LogIn aria-hidden="true" />Entrar</Link>
                      </div>
                    </div>
                  )}
                  {user && !miembro && (
                    <p className="ev-nota" data-testid="grupos-en-revision">
                      <Hourglass aria-hidden="true" />Tu cuenta está en revisión: ya puedes mirar los grupos, y cuando la aprueben podrás unirte.
                    </p>
                  )}
                  {miembro && !mirada.abre && lista.length > 0 && (
                    <Link href="/contacto" className="ev-ir" data-testid="quiero-dirigir">
                      <i aria-hidden="true"><Mail /></i>
                      <span><b>¿Quieres dirigir un grupo?</b><small>Escríbenos y te ayudamos a empezar uno en tu casa o por internet.</small></span>
                      <ChevronRight aria-hidden="true" />
                    </Link>
                  )}
                  <details className="ct-normas ev-como">
                    <summary><Info aria-hidden="true" />Cómo funciona<ChevronDown aria-hidden="true" /></summary>
                    <ul>
                      <li>Cada grupo se reúne una vez por semana, en una casa o por internet, para estudiar la Palabra, orar y acompañarse.</li>
                      <li>Toca un grupo para ver cuándo y dónde se reúnen y quién lo dirige.</li>
                      <li>Con «Unirme» ya eres parte: ves su conversación, sus reuniones y el enlace para entrar por internet.</li>
                      <li>«Agregar a mi calendario» guarda la reunión de cada semana en el calendario de tu teléfono.</li>
                      <li>Los maestros y la Administración abren los grupos y programan sus reuniones.</li>
                    </ul>
                  </details>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
      {editando && user && (
        <FormularioGrupo
          g={nuevo ? null : (editando as Grupo)}
          lider={user.id}
          alCerrar={() => setEditando(null)}
          // un grupo nuevo se abre cuando la ventana ya salió del historial; uno cambiado ya está abierto
          alGuardar={(id) => nuevo && trasCerrarCapa(() => abrir(id))}
        />
      )}
    </Layout>
  );
}
