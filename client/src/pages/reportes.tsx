// Los reportes del ministerio, solo para la Administración. La pantalla está en components/admin/informe.
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { PanelInforme } from "@/components/admin/informe/panel-informe";
import { Layout } from "@/components/layout";
import { Volver } from "@/components/volver";
import { useAuth } from "@/hooks/use-auth";
import { isAdminRole } from "@/lib/utils";

export default function ReportesPage() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const puede = isAdminRole(user?.role);
  useEffect(() => {
    if (!isLoading && !puede) setLocation("/");
  }, [isLoading, puede, setLocation]);
  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 pt-4 pb-28 sm:py-8">
        <Volver a="/admin" texto="Administración" />
        <h1 className="mt-2 mb-3 text-2xl sm:mb-5 sm:text-3xl font-bold">Reportes</h1>
        {puede ? <PanelInforme /> : <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-label="Cargando" /></div>}
      </div>
    </Layout>
  );
}
