// «Más»: todo lo que no cabe en la barra de abajo, en una página propia (25-dic; antes era un menú que salía de lado y había que
// desplegar grupo por grupo). Arriba la cuenta, después las partes de la web y al final lo de la app.
import { Clock, Download, LogOut } from "lucide-react";
import { Link } from "wouter";
import { InstallAppButton } from "@/components/InstallAppButton";
import { Cara, Fichas } from "@/components/home/piezas";
import { Layout } from "@/components/layout";
import { useAuth } from "@/hooks/use-auth";
import { useMensajesSinLeer } from "@/hooks/use-portada";
import { useAcademiaVisible } from "@/lib/academia-visible";
import { loginUrl } from "@/lib/login-redirect";
import { seccionesDe } from "@/lib/secciones";
import { ROLES } from "@shared/roles";

export default function MasPage() {
  const { user, logout, isLoading } = useAuth();
  const conLaAcademia = useAcademiaVisible();
  const sinLeer = useMensajesSinLeer(!!user?.isActive);
  const nombre = user?.displayName || user?.username || "";
  return (
    <Layout>
      <div className="hy hy-mas" data-testid="pagina-mas">
        <h1 className="sr-only">Más</h1>
        {isLoading ? <div className="hy-hueco" aria-hidden="true" /> : user ? (
          <Link href="/perfil" className="hy-cuenta" data-testid="mas-perfil">
            <Cara nombre={nombre} foto={user.avatarUrl} tam={54} />
            <span><b translate="no">{nombre}</b><small>{ROLES[user.role as keyof typeof ROLES] || user.role}</small></span>
            <em>Mi perfil</em>
          </Link>
        ) : (
          <section className="hy-invita" aria-labelledby="mas-invita">
            <h2 id="mas-invita">Crea tu cuenta gratis</h2>
            <p>Estudia en la academia, guarda tus versículos y participa con la comunidad.</p>
            <div>
              <Link href="/registro" data-testid="link-mobile-register">Crear mi cuenta</Link>
              <Link href={loginUrl("/")} data-testid="link-mobile-login">Ya tengo cuenta</Link>
            </div>
          </section>
        )}
        {user && !user.isActive && (
          <p className="hy-aviso"><Clock aria-hidden="true" /><span>Tu cuenta está en revisión. Mientras la aprueban, ya tienes la academia y la Biblia.</span></p>
        )}

        {!isLoading && seccionesDe(user, conLaAcademia).map((g) => (
          <section key={g.tono} className="hy-columna" data-testid={`mas-${g.tono}`}>
            <h2 className="hy-h2">{g.titulo}</h2>
            <Fichas partes={g.partes} tono={g.tono} nombre={g.titulo} cuentas={{ "/mensajes": sinLeer }} />
          </section>
        ))}

        <div className="hy-tarjeta hy-app">
          <InstallAppButton icono={<i aria-hidden="true"><Download /></i>} />
          {user && (
            <button type="button" className="hy-fila" data-tono="mal" onClick={() => logout()} data-testid="button-mobile-logout">
              <i aria-hidden="true"><LogOut /></i>
              <span><b>Cerrar sesión</b></span>
            </button>
          )}
        </div>
        <p className="hy-pie"><Link href="/privacidad">Privacidad</Link><Link href="/terminos">Términos</Link></p>
      </div>
    </Layout>
  );
}
