// «Mi perfil» (26-dic-2026, pedido de Luis: «acomoda, acomoda»): una sola pantalla, sin pestañas. Arriba quién eres y
// tu iglesia; después «Lo tuyo» (la academia, tus clases, certificados, amigos y grupos) y «Ajustes» (avisos, cuenta y
// seguridad, cerrar sesión). Lo que se cambia se abre en una ventana de lado («Mis datos», «Avisos», «Cuenta y
// seguridad»), que el botón atrás del teléfono cierra. «Eliminar mi cuenta» va siempre al final: lo prometen la tienda
// y la página de privacidad.
import { useEffect, useRef, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, Loader2, RefreshCw, UserRound } from "lucide-react";
import { Cargando } from "@/components/admin/campos";
import { EliminarCuenta } from "@/components/cuenta/eliminar-cuenta";
import { Layout } from "@/components/layout";
import { VentanaAvisos } from "@/components/perfil/avisos";
import { CabeceraPerfil } from "@/components/perfil/cabecera";
import { VentanaCuenta } from "@/components/perfil/cuenta";
import { Ajustes, LoTuyo } from "@/components/perfil/lo-tuyo";
import { VentanaMisDatos } from "@/components/perfil/mis-datos";
import "@/components/perfil/perfil.css";
import { Volver } from "@/components/volver";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { cuentaRecienEliminada } from "@/lib/cuenta-eliminada";
import { loginUrl } from "@/lib/login-redirect";
import { trasCerrarCapa } from "@/lib/navegacion";
import { destinoDeTab, type CuentaPropia } from "@/lib/perfil";

type Abierta = { cual: "datos"; enfocar?: "email" } | { cual: "avisos" } | { cual: "cuenta" } | null;

export default function Profile() {
  const { user, isLoading, error, logout, isLoggingOut } = useAuth();
  const [, navegar] = useLocation();
  const busqueda = useSearch();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [abierta, setAbierta] = useState<Abierta>(null);
  // tras un error, react-query no vuelve a «cargando» mientras reintenta: esto dice que ya está pidiendo otra vez
  const pidiendo = useIsFetching({ queryKey: ["/api/user"], exact: true }) > 0;
  const saliendo = useRef(false);
  const tabVista = useRef(false);
  const cuenta = user as CuentaPropia | null | undefined;

  // sin sesión: a entrar, y de vuelta aquí (con su ?tab=). A Inicio si la cerró aquí mismo, o si acaba de eliminar su cuenta
  // y volvió aquí con el botón atrás (lib/cuenta-eliminada.ts). Solo cuando el servidor ya dijo que no hay sesión
  // (entonces la cuenta llega en null). Mientras /api/user carga o espera la conexión, la cuenta todavía no está
  // (undefined) y no se sabe: sin internet, react-query deja la consulta en pausa con isLoading en false
  useEffect(() => {
    if (cuenta === null && !error) navegar(saliendo.current || cuentaRecienEliminada() ? "/" : loginUrl(), { replace: true });
  }, [cuenta, error, navegar]);

  // los enlaces viejos con pestañas: el de los correos abre «Avisos» y deja /perfil limpio; amigos y clases tienen su página
  useEffect(() => {
    if (!cuenta || tabVista.current) return;
    tabVista.current = true;
    const destino = destinoDeTab(busqueda);
    if (destino === "avisos") {
      navegar("/perfil", { replace: true });
      setAbierta({ cual: "avisos" });
    } else if (destino) navegar(destino, { replace: true });
  }, [cuenta, busqueda, navegar]);

  const salir = () => {
    saliendo.current = true;
    logout(undefined, {
      onError: () => {
        saliendo.current = false;
        toast({ title: "Error al cerrar sesión", description: "Revisa tu conexión e inténtalo otra vez.", variant: "destructive" });
      },
    });
  };
  const cerrar = () => setAbierta(null);

  return (
    <Layout>
      <div className="pa pa-sitio pf" data-testid="pagina-perfil">
        <Volver a="/" texto="Inicio" className="justify-self-start" />
        <header className="ps-parte">
          <i aria-hidden="true"><UserRound /></i>
          <div><h1 data-testid="text-profile-title">Mi perfil</h1></div>
        </header>

        {cuenta ? (
          <>
            <CabeceraPerfil user={cuenta} alEditar={(enfocar) => setAbierta({ cual: "datos", enfocar })} />
            <LoTuyo user={cuenta} />
            <Ajustes alAbrir={(cual) => setAbierta({ cual })} alSalir={salir} saliendo={isLoggingOut} />
            <EliminarCuenta rol={cuenta.role} />

            {abierta?.cual === "datos" && <VentanaMisDatos user={cuenta} enfocar={abierta.enfocar} alCerrar={cerrar} />}
            {/* «Agregar mi correo»: primero se cierra «Avisos» (y sale su entrada del historial); como su salida dura más que
                esa espera, el foco pasa a su botón antes de abrir «Mis datos», que al cerrarse vuelve ahí */}
            {abierta?.cual === "avisos" && (
              <VentanaAvisos
                user={cuenta}
                alCerrar={cerrar}
                alAgregarCorreo={() => {
                  cerrar();
                  trasCerrarCapa(() => {
                    document.querySelector<HTMLElement>('[data-testid="perfil-avisos"]')?.focus({ preventScroll: true });
                    setAbierta({ cual: "datos", enfocar: "email" });
                  });
                }}
              />
            )}
            {abierta?.cual === "cuenta" && <VentanaCuenta user={cuenta} alCerrar={cerrar} />}
          </>
        ) : error && !isLoading ? (
          <div className="pf-nota" data-tono="mal" data-testid="perfil-error">
            <CircleAlert aria-hidden="true" />
            <div>
              <p>No se pudo cargar.</p>
              <button type="button" className="ps-suave" onClick={() => void qc.invalidateQueries({ queryKey: ["/api/user"] })} disabled={pidiendo} data-testid="perfil-reintentar">
                {pidiendo ? <Loader2 className="animate-spin" aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}Reintentar
              </button>
            </div>
          </div>
        ) : (
          <Cargando que="tu perfil" />
        )}
      </div>
    </Layout>
  );
}
