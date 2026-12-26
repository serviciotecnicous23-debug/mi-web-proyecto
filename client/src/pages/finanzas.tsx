// Finanzas: la Administración ve sus cuentas (components/admin/finanzas); los demás, cómo dar. En la aplicación nunca hay ofrendas.
import { Suspense, lazy, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { PublicDonationSection } from "@/components/PublicDonationSection";
import { Volver } from "@/components/volver";
import { useAuth } from "@/hooks/use-auth";
import { enLaApp } from "@/lib/en-la-app";
import { isAdminRole } from "@/lib/utils";

const PanelFinanzas = lazy(() => import("@/components/admin/finanzas/panel-finanzas").then((m) => ({ default: m.PanelFinanzas })));
const CARGANDO = <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-label="Cargando" /></div>;

export default function FinanzasPage() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const administra = isAdminRole(user?.role);
  const nada = !isLoading && !administra && enLaApp();
  useEffect(() => {
    if (nada) setLocation("/");
  }, [nada, setLocation]);
  if (isLoading || nada) return <Layout>{CARGANDO}</Layout>;
  if (!administra) return <Layout><div className="container mx-auto p-4 md:p-6"><PublicDonationSection /></div></Layout>;
  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 pt-4 pb-28 sm:py-8">
        <Volver a="/admin" texto="Administración" />
        <h1 className="mt-2 mb-3 text-2xl sm:mb-5 sm:text-3xl font-bold">Finanzas</h1>
        <Suspense fallback={CARGANDO}><PanelFinanzas /></Suspense>
      </div>
    </Layout>
  );
}
