// Los reportes del ministerio, solo para la Administración. La pantalla está en components/admin/informe.
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { PanelInforme } from "@/components/admin/informe/panel-informe";
import { Layout } from "@/components/layout";
import { NoLlego, Pagina } from "@/components/pagina/pagina";
import { Volver } from "@/components/volver";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";
import { puertaDe } from "@/lib/puerta";
import { isAdminRole } from "@/lib/utils";

export default function ReportesPage() {
  const { user, isLoading, preguntarOtraVez } = useAuth();
  const [, setLocation] = useLocation();
  const puerta = puertaDe({ user, isLoading, puede: isAdminRole(user?.role) });
  useEffect(() => {
    if (puerta === "entrar") setLocation(loginUrl(), { replace: true });
    else if (puerta === "no-es-suya") setLocation("/");
  }, [puerta, setLocation]);
  if (puerta === "no-llego") return <Pagina><NoLlego alIntentar={preguntarOtraVez} /></Pagina>;
  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 pt-4 pb-28 sm:py-8">
        <Volver a="/admin" texto="Administración" />
        <h1 className="mt-2 mb-3 text-2xl sm:mb-5 sm:text-3xl font-bold">Reportes</h1>
        {puerta === "pasa" ? <PanelInforme /> : <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-label="Cargando" /></div>}
      </div>
    </Layout>
  );
}
