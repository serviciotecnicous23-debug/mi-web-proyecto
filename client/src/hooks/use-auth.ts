import { useQuery, useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { RUTAS } from "@shared/rutas-livianas";
import type { InsertUser } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { mandarAntesDeSalir } from "@/lib/antes-de-salir";
import { anotarSalida, direccionParaSalir } from "@/lib/avisos-telefono";
import { recordarCuenta } from "@/lib/cuaderno-sin-enviar";
import { olvidarCuentaEliminada } from "@/lib/cuenta-eliminada";
import { invitacionGuardada, llegadaGuardada, olvidarLlegada } from "@/lib/de-donde-viene";
import { enLaRadio } from "@/lib/incrustado";
import { preguntarAlMontar } from "@/lib/puerta";

/**
 * Dentro de la radio: ¿el navegador guardó la sesión? Si la radio está en otro sitio (su dirección
 * antigua) o el navegador bloquea las cookies del marco, la cuenta no quedaría guardada y el juego
 * cargaría sin avance ni Jerusalén en línea: se avisa en vez de mostrar una sesión que no existe.
 */
async function comprobarSesionEnLaRadio(queryClient: QueryClient, toast: ReturnType<typeof useToast>["toast"]) {
  if (!enLaRadio()) return;
  try {
    const res = await fetch(RUTAS.auth.me, { credentials: "include", cache: "no-store" });
    if (res.status !== 401) return;
  } catch {
    return;
  }
  queryClient.setQueryData([RUTAS.auth.me], null);
  toast({
    title: "Tu navegador no guardó la sesión aquí",
    description: "Abre los juegos desde la radio oficial (radio.ministerioavivandoelfuego.com) o desde la web del ministerio: ahí sí se guardan tu cuenta y tu avance.",
    variant: "destructive",
    duration: 12000,
  });
}

/** Lo que se cargó sin cuenta no es de quien entra: una lección abierta antes seguía como para un visitante (27-dic); una sala de video, sin el botón para entrar. */
const deVisitante = (queryClient: QueryClient) => {
  for (const lo of ["academia", RUTAS.liveRoom.get]) void queryClient.resetQueries({ queryKey: [lo] });
};

/** Sin conexión, el navegador avisa en inglés («Failed to fetch», «Load failed»…): aquí, siempre en español. */
const sinConexion = (): never => {
  throw new Error("Revisa tu conexión e inténtalo otra vez.");
};

/** Lo que no dejó crear la cuenta. Con `campo`, el formulario lo dice ahí mismo; `sugerencia` es un usuario libre
 * y `ocupado` dice que el que se pidió ya lo tiene una cuenta. */
export class ErrorRegistro extends Error {
  constructor(mensaje: string, readonly campo?: string, readonly sugerencia?: string, readonly ocupado = false) {
    super(mensaje);
  }
}

export function useAuth() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // `null`: el servidor contestó que no hay sesión. `undefined`: todavía no se sabe (carga, no hay señal o el servidor no pudo).
  const { data: user, isLoading, error, refetch } = useQuery({
    queryKey: [RUTAS.auth.me],
    queryFn: async () => {
      const res = await fetch(RUTAS.auth.me, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Error al obtener usuario");
      return res.json();
    },
    // un tropiezo (el servidor reiniciándose al publicar, demasiados pedidos) no saca a nadie: se pregunta otra vez
    retry: 2,
    retryDelay: (n) => 800 * 2 ** n,
    retryOnMount: (consulta) => preguntarAlMontar(consulta.state),
  });

  const loginMutation = useMutation({
    // remember=false: la sesión dura hasta cerrar el navegador.
    mutationFn: async (credentials: { username: string; password: string; remember?: boolean }) => {
      const res = await fetch(RUTAS.auth.login, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
        credentials: "include",
      }).catch(sinConexion);
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Error al iniciar sesión");
      }
      return res.json();
    },
    onSuccess: (data) => {
      olvidarCuentaEliminada();
      deVisitante(queryClient);
      queryClient.setQueryData([RUTAS.auth.me], data);
      toast({ title: "¡Hola de nuevo!", description: `Entraste como ${data.username}.` });
      void comprobarSesionEnLaRadio(queryClient, toast);
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: Partial<InsertUser> & { username: string; password: string }) => {
      const res = await fetch(RUTAS.auth.register, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // con la red o el anuncio por el que llegó y el enlace para invitar con el que vino, si se saben (lib/de-donde-viene.ts)
        body: JSON.stringify({ ...data, llegada: llegadaGuardada() ?? undefined, invita: invitacionGuardada() ?? undefined }),
        credentials: "include",
      }).catch(sinConexion);
      const responseData = await res.json().catch(sinConexion);
      if (!res.ok) {
        throw new ErrorRegistro(responseData.message || "Error en el registro", responseData.campo, responseData.sugerencia, responseData.ocupado === true);
      }
      return responseData;
    },
    onSuccess: (data) => {
      olvidarLlegada();
      olvidarCuentaEliminada();
      deVisitante(queryClient);
      queryClient.setQueryData([RUTAS.auth.me], data);
      toast({
        title: "¡Tu cuenta está lista!",
        description: `Tu usuario es ${data.username}. También puedes entrar con tu correo.`,
        duration: 8000,
      });
      void comprobarSesionEnLaRadio(queryClient, toast);
    },
    onError: (error) => {
      if (error instanceof ErrorRegistro && error.campo) return;
      toast({ title: "No se pudo crear la cuenta", description: error.message, variant: "destructive" });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      // (27-dic-2026) Al cerrar la sesión, el servidor también deja de mandar a este aparato los avisos de la cuenta que sale
      // (en un teléfono que usan varios, seguían saliendo sus mensajes privados en la pantalla bloqueada): se le pasa la
      // dirección de la suscripción de este navegador y la quita en el mismo pedido (server/avisos-al-salir.ts). Leer la
      // dirección espera como mucho 1,5 s y nunca frena la salida (lib/avisos-telefono.ts). Lo usan el perfil, «Más» y el
      // menú de la foto.
      const mandado = mandarAntesDeSalir();
      const endpoint = await direccionParaSalir().catch(() => null);
      await mandado;
      const res = await fetch(RUTAS.auth.logout, {
        method: "POST",
        credentials: "include",
        ...(endpoint ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint }) } : {}),
      }).catch(() => null);
      // si eran de la cuenta que salió, se anota cuál, para devolvérselos si vuelve a entrar en este aparato. También si la
      // sesión no se pudo cerrar: el servidor los quita igual, y si la cuenta sigue adentro, vuelven al abrir otra vez
      anotarSalida((await res?.json().catch(() => null))?.avisos);
      if (!res?.ok) throw new Error("Error al cerrar sesión");
    },
    onSuccess: () => {
      queryClient.setQueryData([RUTAS.auth.me], null);
      queryClient.clear();
      recordarCuenta(null);
      toast({ title: "Hasta pronto", description: "Sesión cerrada" });
    },
  });

  return {
    user,
    isLoading,
    error,
    preguntarOtraVez: refetch,
    login: loginMutation.mutate,
    register: registerMutation.mutateAsync,
    logout: logoutMutation.mutate,
    isLoggingIn: loginMutation.isPending,
    isRegistering: registerMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    registerData: registerMutation.data,
  };
}
