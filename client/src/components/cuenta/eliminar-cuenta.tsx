import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
// las piezas del sitio (ps-tarjeta, ps-suave): la tarjeta lleva su propia raíz .pa-sitio, también en /eliminar-cuenta
import "@/components/admin/personas-piezas";

/**
 * «Eliminar mi cuenta» (en el Perfil y en /eliminar-cuenta): lo exigen las tiendas de apps y es un derecho de cada persona.
 * Pide la contraseña y escribir ELIMINAR; el servidor borra lo personal y deja la cuenta
 * anónima (server/account-deletion.ts). La administración no se borra desde aquí.
 * (26-dic-2026) Con el estilo del sitio: el botón con su ícono y su palabra, sin raya roja alrededor.
 */
export function EliminarCuenta({ rol, enSuPagina = false }: { rol: string; enSuPagina?: boolean }) {
  const esAdministracion = ["admin", "director", "staff_global"].includes(rol);
  const [abierto, setAbierto] = useState(false);
  const [clave, setClave] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const eliminar = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password: clave, confirm: confirmacion.trim().toUpperCase() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "No se pudo eliminar la cuenta.");
      return data;
    },
    onSuccess: () => {
      setAbierto(false);
      queryClient.setQueryData(["/api/user"], null);
      queryClient.clear();
      toast({ title: "Tu cuenta fue eliminada", description: "Gracias por haber sido parte. Esta siempre será tu casa." });
      setLocation("/");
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
            <button type="button" className="ps-suave h-11!" data-tono="mal" onClick={() => setAbierto(true)} data-testid="button-eliminar-cuenta">
              <Trash2 aria-hidden="true" />
              Eliminar mi cuenta
            </button>
          </div>
        )}
      </div>

      <Dialog
        open={abierto}
        onOpenChange={(v) => {
          setAbierto(v);
          if (!v) {
            setClave("");
            setConfirmacion("");
          }
        }}
      >
        <DialogContent>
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
          <DialogFooter>
            <Button variant="outline" onClick={() => setAbierto(false)}>Cancelar</Button>
            <Button
              variant="destructive"
              disabled={eliminar.isPending || !clave || confirmacion.trim().toUpperCase() !== "ELIMINAR"}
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
