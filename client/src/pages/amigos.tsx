// Amigos (26-dic-2026): su propia página, la que abre «Amigos» en el menú de Comunidad. Antes estaba dentro de una
// pestaña del perfil; desde el 26-dic «Mi perfil» trae aquí (también /perfil?tab=amigos). Pide entrar con la cuenta, como Mensajes.
import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Hourglass, MessageCircle, UserRoundPlus } from "lucide-react";
import { Cargando } from "@/components/admin/campos";
import { PanelAmigos } from "@/components/amigos/panel-amigos";
import { Layout } from "@/components/layout";
import { NoLlego, Pagina } from "@/components/pagina/pagina";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";
import { puertaDe } from "@/lib/puerta";

export default function AmigosPage() {
  const { user, isLoading, preguntarOtraVez } = useAuth();
  const [, navegar] = useLocation();

  const puerta = puertaDe({ user, isLoading });
  useEffect(() => {
    if (puerta === "entrar") navegar(loginUrl(), { replace: true });
  }, [puerta, navegar]);
  if (puerta === "no-llego") return <Pagina><NoLlego alIntentar={preguntarOtraVez} /></Pagina>;

  const miembro = !!user?.isActive;
  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 pb-10 pt-4 sm:pt-7">
        <section className="pa pa-sitio ct space-y-4" aria-label="Amigos">
          <div className="am-cabeza">
            <header className="ps-parte">
              <i aria-hidden="true"><UserRoundPlus /></i>
              <div><h1 data-testid="text-amigos-title">Amigos</h1><p>Encuentra a los hermanos que conoces y escríbeles</p></div>
            </header>
            {miembro && (
              <Link href="/mensajes" className="ps-suave" data-testid="ir-a-mensajes"><MessageCircle aria-hidden="true" />Mensajes</Link>
            )}
          </div>
          {puerta !== "pasa" ? (
            <Cargando que="tus amigos" />
          ) : (
            <>
              {!miembro && (
                <p className="am-nota"><Hourglass aria-hidden="true" />Tu cuenta está en revisión: cuando la aprueben, podrás buscar a los hermanos y agregarlos como amigos.</p>
              )}
              <PanelAmigos puedeAgregar={miembro} />
            </>
          )}
        </section>
      </div>
    </Layout>
  );
}
