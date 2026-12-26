// El panel del maestro (components/maestro): quien enseña y la Administración.
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { PanelMaestro } from "@/components/maestro/panel-maestro";
import { useAuth } from "@/hooks/use-auth";
import { isTeacherOrAdminRole } from "@/lib/utils";

export default function MaestroPanel() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const puede = !!user && isTeacherOrAdminRole(user.role);
  useEffect(() => {
    if (!isLoading && !puede) setLocation("/");
  }, [isLoading, puede, setLocation]);
  return (
    <Layout>
      {puede ? <div className="max-w-6xl mx-auto px-4 pt-4 pb-28 sm:py-8"><PanelMaestro userId={user.id} /></div> : <div className="flex justify-center py-16"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" aria-label="Cargando" /></div>}
    </Layout>
  );
}
