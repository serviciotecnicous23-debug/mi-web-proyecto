import { useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { CerrarConAtras } from "@/components/cerrar-con-atras";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { borrarSinEnviar } from "@/lib/cuaderno-sin-enviar";
import { marcarCuentaEliminada } from "@/lib/cuenta-eliminada";
import { confirmaEliminar } from "@/lib/palabra-eliminar";
import { trasCerrarCapa } from "@/lib/navegacion";
// las piezas del sitio (ps-tarjeta, ps-suave): la tarjeta lleva su propia raíz .pa-sitio, también en /eliminar-cuenta
import "@/components/admin/personas-piezas";

/**
 * «Eliminar mi cuenta» (en el Perfil y en /eliminar-cuenta): lo exigen las tiendas de apps y es un derecho de cada persona.
 * Pide la contraseña y escribir ELIMINAR; el servidor borra lo personal y deja la cuenta
 * anónima (server/account-deletion.ts). La administración no se borra desde aquí.
 * (26-dic-2026) Con el estilo del sitio: el botón con su ícono y su palabra, sin raya roja alrededor.
 * (27-dic-2026) La ventana se cierra con el botón atrás del teléfono, como las otras del perfil, y al terminar Inicio toma
 * el lugar de esta página en el historial: volver atrás no abre la página de una cuenta que ya no existe.
 */
export function EliminarCuenta({ rol, enSuPagina = false }: { rol: string; enSuPagina?: boolean }) {
  const esAdministracion = ["admin", "director", "staff_global"].includes(rol);
  const [abierto, setAbierto] = useState(false);
  const [clave, setClave] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const cuenta = useAuth().user?.id as number | undefined;
  const [, setLocation] = useLocation();
  // el botón que abre la ventana: no es un botón de Radix, así que al cerrarla (sobre todo con el botón atrás) el foco caía al
  // principio de la página; vuelve a él si sigue ahí
  const boton = useRef<HTMLButtonElement>(null);
  // toda forma de cerrar la ventana (Cancelar, la X, Escape, tocar fuera o el botón atrás) borra lo escrito
  const cerrar = () => {
    setAbierto(false);
    setClave("");
    setConfirmacion("");
  };

  const eliminar = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        // (la palabra se escribe en la lengua de la página; el servidor espera siempre la misma)
        body: JSON.stringify({ password: clave, confirm: confirmaEliminar(confirmacion) ? "ELIMINAR" : confirmacion.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "No se pudo eliminar la cuenta.");
      return data;
    },
    onSuccess: () => {
      // si se llegó aquí desde «Mi perfil», el botón atrás vuelve a él: con esta marca manda a Inicio y no a «Entrar»
      marcarCuentaEliminada();
      toast({ title: "Tu cuenta fue eliminada", description: "Gracias por haber sido parte. Esta siempre será tu casa." });
      // La ventana tiene su propia entrada en el historial (CerrarConAtras) y al cerrarse la quita. Cuando ya salió, Inicio
      // toma el lugar de esta página: «atrás» no vuelve al perfil (que mandaría a entrar con la cuenta recién borrada) ni a
      // la ventana cerrada. Lo guardado de la cuenta se borra al final: antes, esta página se quedaría sin cuenta y quitaría
      // la ventana (y su entrada) a destiempo.
      cerrar();
      trasCerrarCapa(() => {
        setLocation("/", { replace: true });
        queryClient.setQueryData(["/api/user"], null);
        queryClient.clear();
        if (cuenta) borrarSinEnviar(cuenta);
      });
    },
    onError: (err: Error) => {
      toast({ title: "No se eliminó la cuenta", description: err.message, variant: "destructive" });
    },
  });

  return (
    // en /eliminar-cuenta va en una rejilla de dos columnas: llena el alto de su fila, como la tarjeta de al lado
    <section className={`pa pa-sitio ${enSuPagina ? "h-full" : ""}`} aria-labelledby="eliminar-cuenta-titulo" data-testid="card-eliminar-cuenta">
      <div className={`ps-tarjeta grid gap-3 ${enSuPagina ? "h-full content-start p-6! md:p-8!" : ""}`}>
        <div className="pa-titulo mb-0!">
          <i aria-hidden="true"><Trash2 /></i>
          <h2 id="eliminar-cuenta-titulo">Eliminar mi cuenta</h2>
        </div>
        <p className="text-[14px] leading-5 text-[var(--ac-texto-2)]">
          <span>Se borra lo tuyo, en la página y en la aplicación, y ya no podrás entrar.</span>
          {!enSuPagina && (
            <>
              {" "}
              <Link href="/eliminar-cuenta" className="font-semibold text-[var(--ac-pri-texto)] underline underline-offset-2">
                Qué se borra y qué queda
              </Link>
            </>
          )}
        </p>
        {esAdministracion ? (
          <p className="text-[14px] leading-5 text-[var(--ac-texto-2)]">
            Una cuenta de administración no se puede eliminar desde aquí: otro administrador debe quitarte el rol
            primero.
          </p>
        ) : (
          <div>
            <button ref={boton} type="button" className="ps-suave h-11!" data-tono="mal" onClick={() => setAbierto(true)} data-testid="button-eliminar-cuenta">
              <Trash2 aria-hidden="true" />
              Eliminar mi cuenta
            </button>
          </div>
        )}
      </div>

      {/* solo mientras está abierta: suma una entrada al historial y el botón atrás cierra la ventana en vez de salir */}
      {abierto && <CerrarConAtras alCerrar={cerrar} />}
      <Dialog open={abierto} onOpenChange={(v) => (v ? setAbierto(true) : cerrar())}>
        <DialogContent
          onCloseAutoFocus={(e) => {
            if (!boton.current?.isConnected) return;
            e.preventDefault();
            boton.current.focus({ preventScroll: true });
          }}
        >
          <DialogHeader>
            <DialogTitle>¿Eliminar tu cuenta para siempre?</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">Esto no se puede deshacer.</p>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="eliminar-clave">Tu contraseña</label>
              <Input id="eliminar-clave" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} data-testid="input-eliminar-clave" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="eliminar-confirmar">Escribe ELIMINAR para confirmar</label>
              <Input id="eliminar-confirmar" value={confirmacion} onChange={(e) => setConfirmacion(e.target.value)} autoCapitalize="characters" data-testid="input-eliminar-confirmar" />
            </div>
          </div>
          {/* en el teléfono van uno sobre otro: con aire entre los dos y de 44 px de alto, lo que pide un dedo */}
          <DialogFooter className="gap-2">
            <Button variant="outline" className="min-h-11" onClick={cerrar}>Cancelar</Button>
            <Button
              variant="destructive"
              className="min-h-11"
              disabled={eliminar.isPending || !clave || !confirmaEliminar(confirmacion)}
              onClick={() => eliminar.mutate()}
              data-testid="button-confirmar-eliminar"
            >
              {eliminar.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              Eliminar mi cuenta
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
