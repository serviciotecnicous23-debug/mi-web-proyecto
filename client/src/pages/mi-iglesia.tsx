// «Mi iglesia» (components/mi-iglesia): cada quien ve la suya; la Administración puede escoger cuál mirar.
import { HouseHeart, LogIn } from "lucide-react";
import "@/components/admin/personas-piezas";
import { Layout } from "@/components/layout";
import { PanelIglesia } from "@/components/mi-iglesia/panel-iglesia";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";

export default function MiIglesiaPage() {
  const { user, isLoading } = useAuth();
  return (
    <Layout>
      <div className="pa pa-sitio max-w-6xl mx-auto px-4 pt-4 pb-28 sm:py-8">
        {user ? <PanelIglesia /> : !isLoading && (
          <div className="ps-tarjeta space-y-4 py-8! text-center">
            <HouseHeart className="mx-auto h-12 w-12 opacity-60" aria-hidden="true" />
            <h1 className="text-xl font-bold">Mi iglesia</h1>
            <p className="text-sm">Entra con tu cuenta para ver tu iglesia.</p>
            <a href={loginUrl("/mi-iglesia")} className="ps-boton mx-auto px-5!"><LogIn aria-hidden="true" />Entrar</a>
          </div>
        )}
      </div>
    </Layout>
  );
}
