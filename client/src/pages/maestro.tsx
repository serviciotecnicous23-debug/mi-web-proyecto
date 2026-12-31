// El panel del maestro (components/maestro): quien enseña y la Administración.
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { PanelMaestro } from "@/components/maestro/panel-maestro";
import { NoLlego, Pagina } from "@/components/pagina/pagina";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";
import { puertaDe } from "@/lib/puerta";
import { isTeacherOrAdminRole } from "@/lib/utils";

export default function MaestroPanel() {
  const { user, isLoading, preguntarOtraVez } = useAuth();
  const [, setLocation] = useLocation();
  const puerta = puertaDe({ user, isLoading, puede: isTeacherOrAdminRole(user?.role) });
  useEffect(() => {
    if (puerta === "entrar") setLocation(loginUrl(), { replace: true });
    else if (puerta === "no-es-suya") setLocation("/");
  }, [puerta, setLocation]);
  if (puerta === "no-llego") return <Pagina><NoLlego alIntentar={preguntarOtraVez} /></Pagina>;
  return (
    <Layout>
      {puerta === "pasa" ? <div className="max-w-6xl mx-auto px-4 pt-4 pb-28 sm:py-8"><PanelMaestro userId={user.id} /></div> : <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-label="Cargando" /></div>}
    </Layout>
  );
}
