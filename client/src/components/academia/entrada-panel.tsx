// La entrada a la academia desde el panel de cada rol de la web: la Administración la maneja desde el panel de
// administración; los maestros, los líderes y las iglesias aliadas entran a su seguimiento, solo para ver. Liviano: los
// paneles no cargan el catálogo de la academia. También la redirección de los enlaces viejos (/academia/direccion).
import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, Eye, GraduationCap, ShieldCheck } from "lucide-react";
import { NoLlego, Pagina } from "@/components/pagina/pagina";
import { useAuth } from "@/hooks/use-auth";
import { loginUrl } from "@/lib/login-redirect";
import { puertaDe } from "@/lib/puerta";
import { rolAcademia } from "@shared/academia-permisos";
import { baseDelRol } from "./area";

/** La tarjeta de la academia en un panel (administración, maestro o «Mi iglesia»). */
export function TarjetaAcademiaPanel({ base, pendientes = 0 }: { base: string; pendientes?: number }) {
  const { user } = useAuth();
  const rol = rolAcademia(user?.role);
  if (!user || rol === "alumno") return null;
  const administra = rol === "direccion";
  const titulo = administra ? "Administración de la Academia" : rol === "iglesia" ? "Los alumnos de tu iglesia en la Academia" : "Seguimiento de la Academia";
  const texto = administra
    ? "Alumnos y su avance, notas y pedidos de revisión, las actividades de los niveles, la revisión doctrinal del contenido, documentos, mentores y la apertura."
    : rol === "iglesia"
      ? "Quiénes de tu iglesia estudian, por dónde va cada uno y sus notas. Solo para ver: la academia la administra la Administración."
      : "Quiénes estudian, por dónde va cada uno y sus notas. Solo para ver: la academia la administra la Administración.";
  return (
    <Link href={administra ? "/admin/academia" : base}>
      <span
        className="mb-4 flex cursor-pointer items-center gap-3 rounded-[20px] bg-[radial-gradient(130%_200%_at_100%_0%,#7a4bd0_0%,#5b33ab_45%,#3b1f7d_100%)] p-3 text-white shadow-[0_14px_26px_-18px_#2c1465] transition hover:-translate-y-0.5 active:scale-[.985] sm:mb-8 sm:gap-4 md:p-5"
        data-testid="panel-academia"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[15px] bg-white/18 sm:h-12 sm:w-12">
          <GraduationCap className="h-6 w-6" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <strong className="block text-[15.5px] leading-tight sm:text-lg">{titulo}</strong>
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/18 px-2 py-0.5 text-xs font-medium">
              {administra ? <ShieldCheck className="h-3 w-3" aria-hidden="true" /> : <Eye className="h-3 w-3" aria-hidden="true" />}
              {administra ? "La administras tú" : "Solo ver"}
            </span>
            {administra && pendientes > 0 && (
              <span className="rounded-full bg-[#ffd166] px-2 py-0.5 text-xs font-bold text-[#3a2100]" data-testid="panel-academia-pendientes">
                {pendientes} {pendientes === 1 ? "espera" : "esperan"}
              </span>
            )}
          </span>
          <span className="mt-1.5 hidden text-sm text-white/85 sm:block">{texto}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/18 p-2.5 text-sm font-semibold sm:px-4"><span className="max-sm:sr-only">Abrir</span> <ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
      </span>
    </Link>
  );
}

/** Los enlaces viejos (/academia/direccion…) llevan al panel del rol, con el resto de la ruta y sus parámetros. */
export function RedirigirPanelAcademia() {
  const { user, isLoading, preguntarOtraVez } = useAuth();
  const [ruta, navegar] = useLocation();
  const puerta = puertaDe({ user, isLoading });
  useEffect(() => {
    if (puerta === "entrar") return navegar(loginUrl(), { replace: true });
    if (puerta !== "pasa") return;
    const resto = ruta.replace(/^\/academia\/direccion/, "");
    navegar(`${baseDelRol(user?.role)}${resto}${window.location.search}`, { replace: true });
  }, [puerta, user?.role]);
  if (puerta === "no-llego") return <Pagina><NoLlego alIntentar={preguntarOtraVez} /></Pagina>;
  return (
    <div className="min-h-[50vh] flex items-center justify-center" role="status" aria-label="Cargando">
      <div className="w-8 h-8 rounded-full border-2 border-ac-pri border-t-transparent animate-spin" />
    </div>
  );
}
