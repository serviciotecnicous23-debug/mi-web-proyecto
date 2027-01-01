// Finanzas: la Administración ve sus cuentas (components/admin/finanzas); los demás, cómo dar. En la aplicación nunca hay ofrendas.
import { Suspense, lazy, useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { NoLlego, Pagina } from "@/components/pagina/pagina";
import { PublicDonationSection } from "@/components/PublicDonationSection";
import { Volver } from "@/components/volver";
import { useAuth } from "@/hooks/use-auth";
import { enLaApp } from "@/lib/en-la-app";
import { puertaDe } from "@/lib/puerta";
import { isAdminRole } from "@/lib/utils";

const PanelFinanzas = lazy(() => import("@/components/admin/finanzas/panel-finanzas").then((m) => ({ default: m.PanelFinanzas })));
const CARGANDO = <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-label="Cargando" /></div>;

export default function FinanzasPage() {
  const { user, isLoading, preguntarOtraVez } = useAuth();
  const [, setLocation] = useLocation();
  const puerta = puertaDe({ user, isLoading, puede: isAdminRole(user?.role) });
  const visita = puerta === "entrar" || puerta === "no-es-suya";
  const nada = visita && enLaApp();
  useEffect(() => {
    if (nada) setLocation("/");
  }, [nada, setLocation]);
  if (puerta === "cargando" || nada) return <Layout>{CARGANDO}</Layout>;
  if (puerta === "no-llego") return <Pagina><NoLlego alIntentar={preguntarOtraVez} /></Pagina>;
  if (visita) return <Layout><PublicDonationSection pagina /></Layout>;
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
