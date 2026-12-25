import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

/**
 * «Eliminar mi cuenta» (en el Perfil y en /eliminar-cuenta): lo exigen las tiendas de apps y es un derecho de cada persona.
 * Pide la contraseña y escribir ELIMINAR; el servidor borra lo personal y deja la cuenta
 * anónima (server/account-deletion.ts). La administración no se borra desde aquí.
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
    <Card className="border-destructive/30" data-testid="card-eliminar-cuenta">
      <CardHeader>
        <CardTitle className="text-lg">Eliminar mi cuenta</CardTitle>
        <CardDescription>
          <span>Se borra lo tuyo, en la página y en la aplicación, y ya no podrás entrar.</span>
          {!enSuPagina && (
            <>
              {" "}
              <Link href="/eliminar-cuenta" className="text-primary hover:underline">
                Qué se borra y qué queda
              </Link>
            </>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {esAdministracion ? (
          <p className="text-sm text-muted-foreground">
            Una cuenta de administración no se puede eliminar desde aquí: otro administrador debe quitarte el rol
            primero.
          </p>
        ) : (
          <Button variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/10" onClick={() => setAbierto(true)} data-testid="button-eliminar-cuenta">
            <Trash2 className="mr-2 h-4 w-4" />
            Eliminar mi cuenta
          </Button>
        )}
      </CardContent>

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
    </Card>
  );
}
